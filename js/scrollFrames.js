/* ============================================================
   CURREASE — Frame Scroll Engine v7 (Clean & Fast)
   Fix: O(1) queue dedup, no double-decode, proper drain chain
   Works on file:// AND localhost. No ES modules. No fetch.
   ============================================================ */
(function () {
  'use strict';

  var TOTAL      = 749;
  var CONCURRENT = 30;  /* parallel loads */
  var LERP       = 0.22; /* scroll momentum — raise for snappier feel */

  function path(i) {
    return 'assets/images/frames/frame_' + String(i + 1).padStart(5, '0') + '.jpg';
  }

  window.initScrollFrameAnimation = function () {
    var canvas = document.getElementById('hero-canvas');
    var heroEl = document.getElementById('hero');
    if (!canvas || !heroEl) return function () {};

    var ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });

    /* ── Storage ──────────────────────────────────────────── */
    var imgs      = new Array(TOTAL); /* decoded HTMLImageElement per frame */
    var loaded    = new Uint8Array(TOTAL); /* 1 = ready                    */
    var isLoading = new Uint8Array(TOTAL); /* 1 = in-flight                */
    var inQueue   = new Uint8Array(TOTAL); /* 1 = in priority queue        */
    var queue     = [];                    /* ordered indices to load       */
    var active    = 0;                     /* current in-flight count       */

    var smooth    = 0, lastDrawn = -1, rafId = null;
    var shown     = false; /* overlay hidden?                               */

    /* ── Overlay ──────────────────────────────────────────── */
    var ov = document.createElement('div');
    ov.id  = 'sf-overlay';
    Object.assign(ov.style, {
      position: 'fixed', inset: '0', zIndex: '9999',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#0A0808', opacity: '1', transition: 'opacity 0.3s',
    });
    /* Spinning logo */
    ov.innerHTML =
      '<svg width="44" height="44" viewBox="0 0 44 44" fill="none">' +
        '<circle cx="22" cy="22" r="20" stroke="#F5A623" stroke-width="1.5" opacity=".2"/>' +
        '<circle cx="22" cy="22" r="20" stroke="#F5A623" stroke-width="1.5"' +
          ' stroke-dasharray="30 100" opacity=".9">' +
          '<animateTransform attributeName="transform" type="rotate"' +
            ' from="0 22 22" to="360 22 22" dur="0.9s" repeatCount="indefinite"/>' +
        '</circle>' +
      '</svg>';
    document.body.appendChild(ov);

    function hideOverlay() {
      if (shown) return;
      shown = true;
      ov.style.opacity = '0';
      ov.style.pointerEvents = 'none';
      setTimeout(function () { try { ov.remove(); } catch (_) {} }, 350);
    }

    /* ── Canvas sizing ────────────────────────────────────── */
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width  = window.innerWidth  * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width  = window.innerWidth  + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawn = -1;
    }
    window.addEventListener('resize', resize, { passive: true });
    resize();

    /* ── Draw cover-fit ───────────────────────────────────── */
    function draw(img) {
      var cw = window.innerWidth, ch = window.innerHeight;
      var iw = img.naturalWidth  || cw;
      var ih = img.naturalHeight || ch;
      var s  = Math.max(cw / iw, ch / ih);
      ctx.drawImage(img, (cw - iw * s) / 2, (ch - ih * s) / 2, iw * s, ih * s);
    }

    /* ── Nearest loaded frame (fast, bounded) ─────────────── */
    function nearest(idx) {
      if (loaded[idx]) return imgs[idx];
      var max = 120; /* search radius */
      for (var d = 1; d <= max; d++) {
        var a = idx - d, b = idx + d;
        if (a >= 0    && loaded[a]) return imgs[a];
        if (b < TOTAL && loaded[b]) return imgs[b];
      }
      return null;
    }

    /* ── Loader pipeline ──────────────────────────────────── */
    function drain() {
      while (active < CONCURRENT && queue.length > 0) {
        var i = queue.shift();
        inQueue[i] = 0;
        if (loaded[i] || isLoading[i]) continue;
        isLoading[i] = 1;
        active++;

        /* IIFE to capture frame index */
        (function (fi) {
          var img = new Image();
          img.onload = function () {
            active--;
            isLoading[fi] = 0;
            imgs[fi]      = img;
            loaded[fi]    = 1;
            /* Show page on very first frame ready */
            if (!shown) hideOverlay();
            drain(); /* keep pipeline full */
          };
          img.onerror = function () {
            active--;
            isLoading[fi] = 0;
            drain();
          };
          img.src = path(fi);
        })(i);
      }
    }

    /* Add indices to front of queue (high priority) or back (low priority) */
    function enqueueFront(indices) {
      /* Build prefix: new items not already queued/loaded/loading */
      var prefix = [];
      for (var j = 0; j < indices.length; j++) {
        var k = indices[j];
        if (k < 0 || k >= TOTAL || loaded[k] || isLoading[k] || inQueue[k]) continue;
        inQueue[k] = 1;
        prefix.push(k);
      }
      if (prefix.length) {
        queue = prefix.concat(queue);
        drain();
      }
    }

    function enqueueBack(start, end) {
      for (var i = start; i < end; i++) {
        if (loaded[i] || isLoading[i] || inQueue[i]) continue;
        inQueue[i] = 1;
        queue.push(i);
      }
      drain();
    }

    /* ── RAF render loop ──────────────────────────────────── */
    function renderLoop() {
      rafId = requestAnimationFrame(renderLoop);

      /* Scroll → target frame */
      var rect   = heroEl.getBoundingClientRect();
      var height = heroEl.offsetHeight - window.innerHeight;
      var prog   = height > 0 ? Math.min(1, Math.max(0, -rect.top / height)) : 0;
      var target = prog * (TOTAL - 1);

      /* Smooth lerp */
      smooth += (target - smooth) * LERP;
      var idx = Math.max(0, Math.min(TOTAL - 1, Math.round(smooth)));

      /* Preload ±50 frames around where scroll is headed */
      var t   = Math.round(target);
      var pre = [];
      for (var j = 0; j <= 50; j++) {
        if (t + j < TOTAL) pre.push(t + j);
        if (t - j >= 0)    pre.push(t - j);
      }
      enqueueFront(pre);

      /* Draw if frame changed */
      if (idx !== lastDrawn) {
        var img = nearest(idx);
        if (img) { draw(img); lastDrawn = idx; }
      }
    }

    /* ── Text fade ────────────────────────────────────────── */
    function initTextFade() {
      var el = heroEl.querySelector('.hero__content');
      if (!el) return;
      var cur = 1, tgt = 1;
      window.addEventListener('scroll', function () {
        var r = heroEl.getBoundingClientRect();
        tgt = 1 - Math.max(0, Math.min(1, (-r.top) / (window.innerHeight * 0.55)));
      }, { passive: true });
      (function loop() {
        requestAnimationFrame(loop);
        cur += (tgt - cur) * 0.08;
        el.style.opacity   = cur.toFixed(3);
        el.style.transform = 'translateY(' + ((1 - cur) * -25).toFixed(1) + 'px)';
      })();
    }

    /* ── Scroll indicator ─────────────────────────────────── */
    function initScrollBar() {
      var tr = document.createElement('div');
      Object.assign(tr.style, {
        position: 'fixed', right: '1rem', top: '50%',
        transform: 'translateY(-50%)', width: '2px', height: '60px',
        background: 'rgba(245,166,35,0.1)', borderRadius: '2px',
        zIndex: '500', pointerEvents: 'none', opacity: '0', transition: 'opacity 0.4s',
      });
      var fi = document.createElement('div');
      Object.assign(fi.style, { width: '100%', height: '0%', background: '#F5A623', borderRadius: '2px' });
      tr.appendChild(fi);
      document.body.appendChild(tr);
      if (window.IntersectionObserver) {
        new IntersectionObserver(function (e) {
          tr.style.opacity = e[0].isIntersecting ? '1' : '0';
        }).observe(heroEl);
      }
      (function loop() {
        requestAnimationFrame(loop);
        fi.style.height = ((smooth / (TOTAL - 1)) * 100).toFixed(2) + '%';
      })();
    }

    /* ── Start ────────────────────────────────────────────── */
    /* 1. Frame 0 first → overlay hides the moment it arrives */
    enqueueFront([0]);

    /* 2. Load all remaining frames in background */
    enqueueBack(1, TOTAL);

    /* 3. Start RAF and UI immediately — no waiting */
    renderLoop();
    initTextFade();
    initScrollBar();

    /* 4. Hard limit: hide overlay after 2 s max */
    setTimeout(hideOverlay, 2000);

    return function () {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  };

})();