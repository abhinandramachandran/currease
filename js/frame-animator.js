/**
 * ============================================================
 * SCROLL-DRIVEN FRAME ANIMATION ENGINE
 * frame-animator.js
 *
 * WHY THIS IS FASTER THAN THE STANDARD SLIDING-WINDOW APPROACH:
 *
 * 1. createImageBitmap() vs new Image()
 *    new Image() decodes on the main thread, causing frame drops.
 *    createImageBitmap() decodes OFF the main thread via the browser's
 *    worker pool. By the time we need to draw, the frame is already
 *    decoded and GPU-uploaded. This is the #1 performance gain.
 *
 * 2. Priority Queue (min-distance heap)
 *    Frames closest to the current position load first. If the user
 *    jumps to frame 500, we load 499, 501, 498, 502... not 0,1,2,3.
 *    This eliminates the "blank canvas while seeking" problem.
 *
 * 3. Progressive / Tiered Loading
 *    Phase 1: Load 1 frame per ~50-frame interval immediately (keyframes).
 *    Phase 2: Fill in around the scroll position in real time.
 *    The user sees rough-but-working animation within ~1 second.
 *
 * 4. bitmap.close() on prune
 *    Not just deleting from the Map, but calling .close() which explicitly
 *    releases the GPU texture memory. Prevents VRAM bloat on long sequences.
 *
 * 5. Scroll → RAF decoupling
 *    Scroll events fire at 60–120Hz unpredictably. We capture scroll into
 *    a raw variable and only read it inside requestAnimationFrame, which
 *    fires at exactly the monitor's refresh rate. No missed frames,
 *    no wasted renders.
 * ============================================================
 */

/* ── Configuration ────────────────────────────────────────── */

const DEFAULT_CONFIG = {
  totalFrames: 2874,    // Total number of frames in the sequence
  frameUrl: (i) => `assets/images/frames/frame_${String(i + 1).padStart(5, '0')}.webp`,

  // Scroll behavior
  scrollHeight: 5,       // Multiplier: total scroll = N × viewport height
  lerpFactor: 0.10,    // Frame smoothing (0.05 = very smooth, 0.2 = snappy)

  // Sliding window bounds
  preloadAhead: 35,      // Frames to fetch AHEAD of current position
  preloadBehind: 18,      // Frames to keep BEHIND current position
  pruneDistance: 28,      // Frames behind which we close() and delete bitmaps

  // Network throttle
  maxConcurrent: 8,       // Max simultaneous fetch() calls

  // Progressive loading
  keyframeInterval: 60,      // Load 1 frame per N frames on init (keyframe phase)
  initialBuffer: 45,      // Load these many frames from frame-0 before animating

  // Canvas rendering
  objectFit: 'cover', // 'cover' | 'contain'

  // Callbacks
  onProgress: null,    // ({loaded, total, phase}) => void
  onReady: null,    // () => void — called when initial buffer is ready
  onError: null,    // (frameIndex, err) => void
};

/* ── FrameAnimator Class ──────────────────────────────────── */

export class FrameAnimator {

  /**
   * @param {HTMLCanvasElement} canvas  — The canvas to render onto
   * @param {Partial<DEFAULT_CONFIG>} config
   */
  constructor(canvas, config = {}) {
    // Merge user config with defaults
    this.cfg = { ...DEFAULT_CONFIG, ...config };

    // Canvas & context
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', {
      alpha: false,    // Opaque canvas — skips alpha compositing
      desynchronized: true,     // Allow async GPU presentation
      willReadFrequently: false,    // We only draw, never readback
    });

    // ── Frame cache ──────────────────────────────────────────
    // Map<frameIndex, ImageBitmap>
    // ImageBitmap is a decoded, GPU-ready image handle.
    this._cache = new Map();

    // ── Loading state ────────────────────────────────────────
    // Set<frameIndex> — frames currently being fetched (avoid duplicate requests)
    this._loading = new Set();

    // ── Priority queue ───────────────────────────────────────
    // Sorted array of {index, priority} where priority = distance from current frame.
    // Lower priority number = closer to current frame = fetched first.
    this._queue = [];

    // Set<frameIndex> — frames already in queue (avoid queue duplicates)
    this._queued = new Set();

    // Number of active fetch() calls right now
    this._activeFetches = 0;

    // ── Scroll / animation state ─────────────────────────────
    this._rawScroll = 0;     // Latest scroll position (updated on scroll event)
    this._displayFrame = 0;     // Lerped fractional frame index (what we actually draw)
    this._targetFrame = 0;     // Where the scroll says we should be
    this._lastRendered = -1;    // Last frame index we actually drew to canvas
    this._lastWindowFrame = -1; // Last frame index we updated the window for
    this._rafId = null;

    // ── Progress tracking ────────────────────────────────────
    this._loadedCount = 0;
    this._phase = 'keyframe'; // 'keyframe' | 'buffer' | 'window'
    this._isReady = false;

    // ── Scroll container ─────────────────────────────────────
    this._scrollEl = null;   // Set in init()
    this._scrollHeight = 0;      // Total scrollable distance in px

    // Bind for removeEventListener
    this._onScroll = this._onScroll.bind(this);
    this._onResize = this._onResize.bind(this);
  }

  /* ══════════════════════════════════════════════════════════
     PUBLIC API
     ══════════════════════════════════════════════════════════ */

  /**
   * init() — Call once to start the engine.
   * Creates the scroll container, wires events, begins loading.
   */
  async init() {
    this._buildScrollContainer();
    this._resizeCanvas();
    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('scroll', this._onScroll, { passive: true });

    // Phase 1: Load keyframes (every Nth frame) immediately.
    // This gives the user a low-res but working animation in ~1s.
    await this._loadKeyframes();

    // Phase 2: Load the first `initialBuffer` frames for a smooth start.
    this._phase = 'buffer';
    this._queueRange(0, this.cfg.initialBuffer, true); // high priority
    await this._waitForBuffer(this.cfg.initialBuffer);

    // We now have enough to start — fire onReady and begin the RAF loop
    this._isReady = true;
    this.cfg.onReady?.();
    this._startRAF();
  }

  /** Tear down listeners and release all GPU memory */
  destroy() {
    cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('scroll', this._onScroll);

    // Explicitly close every ImageBitmap to free GPU textures
    for (const [, bitmap] of this._cache) bitmap.close();
    this._cache.clear();
    this._queue = [];
    this._queued = new Set();
    this._loading = new Set();
  }

  /* ══════════════════════════════════════════════════════════
     SCROLL CONTAINER SETUP
     ══════════════════════════════════════════════════════════ */

  _buildScrollContainer() {
    // Wrap the canvas in a scroll-driving container.
    // The canvas is sticky so it stays in view while the container scrolls.
    const wrapper = document.createElement('div');
    wrapper.id = 'frame-animator-wrapper';
    wrapper.style.cssText = `
      position: relative;
      width: 100%;
    `;

    // Sticky canvas holder
    const sticky = document.createElement('div');
    sticky.style.cssText = `
      position: sticky;
      top: 0;
      width: 100%;
      height: 100vh;
      overflow: hidden;
      z-index: 1;
    `;

    // The canvas fills the sticky area
    this.canvas.style.cssText = `
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    `;

    // Scroll-height spacer — this is what makes the page scrollable
    this._scrollHeight = window.innerHeight * this.cfg.scrollHeight;
    const spacer = document.createElement('div');
    spacer.style.height = `${this._scrollHeight}px`;
    spacer.setAttribute('aria-hidden', 'true');

    sticky.appendChild(this.canvas);
    wrapper.appendChild(sticky);
    wrapper.appendChild(spacer);

    // Insert wrapper before the canvas in the DOM
    this.canvas.parentNode?.insertBefore(wrapper, this.canvas);
    wrapper.querySelector('div').appendChild(this.canvas); // move canvas into sticky

    this._scrollEl = wrapper;
  }

  /* ══════════════════════════════════════════════════════════
     PROGRESSIVE LOADING — PHASE 1: KEYFRAMES
     Load 1 frame every `keyframeInterval` frames across the whole
     sequence. This covers the full timeline at low resolution so
     any scroll position has something to show immediately.
     ══════════════════════════════════════════════════════════ */

  async _loadKeyframes() {
    const { totalFrames, keyframeInterval, maxConcurrent } = this.cfg;
    const keyframes = [];

    for (let i = 0; i < totalFrames; i += keyframeInterval) {
      keyframes.push(i);
    }
    keyframes.push(totalFrames - 1); // Always include last frame

    // Load keyframes in batches of maxConcurrent
    for (let i = 0; i < keyframes.length; i += maxConcurrent) {
      const batch = keyframes.slice(i, i + maxConcurrent);
      await Promise.allSettled(batch.map(idx => this._fetchFrame(idx)));
    }

    this._phase = 'keyframe_done';
  }

  /* ══════════════════════════════════════════════════════════
     FETCH ENGINE
     ══════════════════════════════════════════════════════════ */

  /**
   * _fetchFrame(index) — Fetch one frame and decode it off-thread.
   *
   * The critical difference from new Image():
   * createImageBitmap(blob) runs in the browser's decode worker pool.
   * The main thread is free to handle scroll/RAF the entire time.
   * When we call ctx.drawImage(bitmap), there is zero decode cost —
   * the frame is already GPU-ready.
   */
  async _fetchFrame(index) {
    // Guard: skip if already cached, loading, or out of bounds
    if (
      this._cache.has(index) ||
      this._loading.has(index) ||
      index < 0 ||
      index >= this.cfg.totalFrames
    ) return;

    this._loading.add(index);
    this._activeFetches++;

    try {
      const url = this.cfg.frameUrl(index);
      const response = await fetch(url, {
        // 'high' priority for frames near the current position,
        // 'low' for speculative preloads far ahead.
        // We set 'high' for all fetches here; the queue order
        // handles the actual priority (closest frames dequeued first).
        priority: 'high',
        cache: 'force-cache', // Aggressively use browser HTTP cache
      });

      if (!response.ok) throw new Error(`HTTP ${response.status} for frame ${index}`);

      const blob = await response.blob();

      // ── OFF-THREAD DECODE ───────────────────────────────────
      // createImageBitmap resolves with a fully decoded ImageBitmap.
      // Resize to canvas dimensions during decode — saves work at draw time.
      const bitmap = await createImageBitmap(blob, {
        resizeWidth: this.canvas.width,
        resizeHeight: this.canvas.height,
        resizeQuality: 'medium', // 'pixelated'|'low'|'medium'|'high'
      });
      // ────────────────────────────────────────────────────────

      this._cache.set(index, bitmap);
      this._loadedCount++;

      // Report progress to caller
      this.cfg.onProgress?.({
        loaded: this._loadedCount,
        total: this.cfg.totalFrames,
        phase: this._phase,
        index,
      });

    } catch (err) {
      this.cfg.onError?.(index, err);
      // Don't throw — allow other frames to continue loading
    } finally {
      this._loading.delete(index);
      this._queued.delete(index);
      this._activeFetches--;
      // Immediately process the next item in the queue
      this._processQueue();
    }
  }

  /* ══════════════════════════════════════════════════════════
     PRIORITY QUEUE ENGINE
     Frames are sorted by their distance from the current frame.
     This ensures that when the user scrolls to frame 1500,
     we load 1500, 1499, 1501, 1498, 1502… not 0, 1, 2, 3…
     ══════════════════════════════════════════════════════════ */

  /**
   * _queueRange(start, end, highPriority)
   * Add a range of frame indices to the priority queue.
   * Rebuilds sort order so nearest frames bubble to the front.
   */
  _queueRange(start, end, highPriority = false) {
    const { totalFrames } = this.cfg;
    const safeStart = Math.max(0, start);
    const safeEnd = Math.min(totalFrames - 1, end);

    let added = false;
    for (let i = safeStart; i <= safeEnd; i++) {
      if (!this._cache.has(i) && !this._loading.has(i) && !this._queued.has(i)) {
        this._queue.push(i);
        this._queued.add(i);
        added = true;
      }
    }

    if (added) {
      // Re-sort by distance from current frame (ascending = higher priority)
      const cur = Math.round(this._targetFrame);
      this._queue.sort((a, b) => Math.abs(a - cur) - Math.abs(b - cur));
    }

    this._processQueue();
  }

  /**
   * _processQueue()
   * Dequeue and fetch frames while under the concurrency limit.
   * Called after every fetch completes so the pipeline stays full.
   */
  _processQueue() {
    while (
      this._activeFetches < this.cfg.maxConcurrent &&
      this._queue.length > 0
    ) {
      const index = this._queue.shift();
      // Double-check — might have been cached by another path since queuing
      if (!this._cache.has(index) && !this._loading.has(index)) {
        this._fetchFrame(index); // intentionally not awaited — fire and forget
      } else {
        this._queued.delete(index);
      }
    }
  }

  /* ══════════════════════════════════════════════════════════
     SLIDING WINDOW MANAGEMENT
     Called every frame in the RAF loop.
     Determines which frames to load and which to evict.
     ══════════════════════════════════════════════════════════ */

  /**
   * _updateWindow(currentFrame)
   *
   * Memory model:
   *
   *  [pruned zone] [behind zone] [WINDOW] [ahead zone] [unprefetched]
   *      ↑               ↑         ↑           ↑
   *   bitmap.close()  keepalive  current   preloadAhead
   *
   * The window slides with the user's scroll position.
   * Frames falling into the "pruned zone" are explicitly closed
   * to free their GPU texture memory — not just JS references.
   */
  _updateWindow(currentFrame) {
    const { preloadAhead, preloadBehind, pruneDistance } = this.cfg;

    // ── STEP 1: GARBAGE COLLECT ──────────────────────────────
    // Evict frames that are too far behind the current position.
    for (const [index, bitmap] of this._cache) {
      if (index < currentFrame - pruneDistance) {
        // .close() is the critical call — it releases the GPU texture,
        // not just the JS object reference. Without this, VRAM grows
        // monotonically as the user scrolls through the sequence.
        bitmap.close();
        this._cache.delete(index);
      }
    }

    // Also remove queued items that have been scrolled past
    // (no point fetching frames we're about to prune anyway)
    this._queue = this._queue.filter(i => {
      if (i < currentFrame - pruneDistance) {
        this._queued.delete(i);
        return false; // remove from queue
      }
      return true;
    });

    // ── STEP 2: QUEUE THE LOOK-AHEAD WINDOW ──────────────────
    // Add all frames in the upcoming window to the priority queue.
    // Frames behind are included too (user might scroll back).
    const windowStart = currentFrame - preloadBehind;
    const windowEnd = currentFrame + preloadAhead;
    this._queueRange(windowStart, windowEnd);
  }

  /* ══════════════════════════════════════════════════════════
     RENDER LOOP
     ══════════════════════════════════════════════════════════ */

  _startRAF() {
    const loop = () => {
      this._tick();
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  /**
   * _tick() — Called once per monitor refresh (60/120/144Hz).
   *
   * Scroll events are NOT used directly for rendering.
   * _onScroll() only updates this._rawScroll.
   * _tick() reads it here, safely on the animation frame,
   * preventing torn frames and wasted renders.
   */
  _tick() {
    // Map raw scroll to target frame index
    this._targetFrame = this._mapScrollToFrame(this._rawScroll);

    // ── LERP ─────────────────────────────────────────────────
    // Smoothly interpolate the displayed frame toward the target.
    // lerpFactor of 0.10 means each frame we close 10% of the gap.
    // This creates fluid easing even if the user scrolls erratically.
    this._displayFrame = this._lerp(
      this._displayFrame,
      this._targetFrame,
      this.cfg.lerpFactor
    );

    const frameIndex = Math.round(this._displayFrame);

    // ── RENDER ───────────────────────────────────────────────
    // Only redraw if the integer frame index has changed
    if (frameIndex !== this._lastRendered) {
      this._render(frameIndex);
      this._lastRendered = frameIndex;
    }

    // ── WINDOW UPDATE ────────────────────────────────────────
    // Update the sliding window based on TARGET (not lerped) position.
    // This gives maximum look-ahead — we start loading where the user
    // is GOING, not where the animation currently IS.
    const targetInt = Math.round(this._targetFrame);
    if (Math.abs(targetInt - this._lastWindowFrame) >= 2) {
      this._updateWindow(targetInt);
      this._lastWindowFrame = targetInt;
    }
  }

  /**
   * _render(frameIndex) — Draw a frame to the canvas.
   * Falls back to the nearest available keyframe if the exact frame
   * isn't cached yet (prevents blank flashes during rapid scrolling).
   */
  _render(frameIndex) {
    const bitmap = this._getBestAvailableFrame(frameIndex);
    if (!bitmap) return; // Nothing available — don't clear the last frame

    const { canvas, ctx } = this;
    const { width: cw, height: ch } = canvas;
    const { width: iw, height: ih } = bitmap;

    // Because we pre-resized in createImageBitmap, iw/ih ≈ cw/ch
    // but we still apply cover/contain logic for correctness
    if (this.cfg.objectFit === 'cover') {
      const scale = Math.max(cw / iw, ch / ih);
      const dx = (cw - iw * scale) / 2;
      const dy = (ch - ih * scale) / 2;
      ctx.drawImage(bitmap, dx, dy, iw * scale, ih * scale);
    } else {
      // contain
      const scale = Math.min(cw / iw, ch / ih);
      const dx = (cw - iw * scale) / 2;
      const dy = (ch - ih * scale) / 2;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(bitmap, dx, dy, iw * scale, ih * scale);
    }
  }

  /**
   * _getBestAvailableFrame(index)
   * Returns the cached frame at `index`, OR the nearest cached frame
   * (searching outward in both directions). This is the "fallback" that
   * prevents blank canvas during rapid scrubbing before frames load.
   */
  _getBestAvailableFrame(index) {
    if (this._cache.has(index)) return this._cache.get(index);

    // Search outward: check index+1, index-1, index+2, index-2 ...
    const { keyframeInterval, totalFrames } = this.cfg;
    const maxSearch = keyframeInterval; // keyframes guarantee coverage every N frames

    for (let offset = 1; offset <= maxSearch; offset++) {
      if (this._cache.has(index + offset)) return this._cache.get(index + offset);
      if (this._cache.has(index - offset)) return this._cache.get(index - offset);
    }

    return null; // Truly nothing available
  }

  /* ══════════════════════════════════════════════════════════
     UTILITY
     ══════════════════════════════════════════════════════════ */

  /**
   * _mapScrollToFrame(scrollY)
   * Convert a raw scrollY value to a frame index [0, totalFrames-1].
   */
  _mapScrollToFrame(scrollY) {
    const maxScroll = this._scrollHeight - window.innerHeight;
    const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
    return progress * (this.cfg.totalFrames - 1);
  }

  /**
   * _lerp(a, b, t) — Linear interpolation.
   * Returns the value t-fraction of the way from a to b.
   * At t=0.10: each tick we move 10% closer to the target.
   */
  _lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /** _onScroll — Passive scroll handler. Only updates raw value. */
  _onScroll() {
    this._rawScroll = window.scrollY;
  }

  /** _resizeCanvas — Match canvas pixel dimensions to display size */
  _resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2); // cap at 2x
    this.canvas.width = this.canvas.offsetWidth * dpr;
    this.canvas.height = this.canvas.offsetHeight * dpr;
    this.ctx.scale(dpr, dpr);
    // Re-render current frame at new size
    if (this._lastRendered >= 0) this._render(this._lastRendered);
  }

  _onResize() {
    this._resizeCanvas();
    // Scroll height may have changed
    this._scrollHeight = window.innerHeight * this.cfg.scrollHeight;
    if (this._scrollEl) {
      const spacer = this._scrollEl.querySelector('div:last-child');
      if (spacer) spacer.style.height = `${this._scrollHeight}px`;
    }
  }

  /**
   * _waitForBuffer(count)
   * Returns a promise that resolves once at least `count` frames are
   * cached (used to hold off the RAF loop until the initial buffer fills).
   */
  _waitForBuffer(count) {
    return new Promise(resolve => {
      const check = () => {
        if (this._cache.size >= count) {
          resolve();
        } else {
          // Poll every 80ms — lightweight
          setTimeout(check, 80);
        }
      };
      check();
    });
  }
}

/* ══════════════════════════════════════════════════════════
   FACTORY FUNCTION — Quick setup for standard usage
   ══════════════════════════════════════════════════════════ */

/**
 * createFrameAnimator(canvasId, config)
 * Drop-in factory. Handles canvas lookup, creates animator, calls init().
 *
 * @param {string} canvasId — ID of the <canvas> element
 * @param {object} config   — Partial config overrides
 * @returns {Promise<FrameAnimator>}
 *
 * Usage:
 *   const animator = await createFrameAnimator('hero-canvas', {
 *     totalFrames:     2874,
 *     scrollHeight:    6,
 *     onProgress: ({loaded, total}) =>
 *       console.log(`${Math.round(loaded/total*100)}%`),
 *   });
 */
export async function createFrameAnimator(canvasId, config = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) throw new Error(`Canvas #${canvasId} not found`);

  // Check browser support
  if (!window.createImageBitmap) {
    console.warn('[FrameAnimator] createImageBitmap not supported — falling back to Image()');
    // Monkey-patch a basic fallback
    window.createImageBitmap = (blob) => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = URL.createObjectURL(blob);
    });
  }

  const animator = new FrameAnimator(canvas, config);
  await animator.init();
  return animator;
}
