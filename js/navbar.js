/* ============================================================
   CURREASE BY CARIL CO. — Navbar JS
   navbar.js — scroll shrink, mobile menu, cart badge
   ============================================================ */

/* uses globals: cart, EVENT_UPDATED, openCartSidebar */

/* ── Init ─────────────────────────────────────────────────── */
function initNavbar() {
  setupScrollShrink();
  highlightActivePage();
  setupCartBadge();
  setupCartButton();
  setupMobileMenu();
}

/* ── Scroll Shrink ────────────────────────────────────────── */
function setupScrollShrink() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const THRESHOLD = 80; // px before shrink triggers

  // Set initial state (in case page loads mid-scroll)
  if (window.scrollY > THRESHOLD) {
    navbar.classList.add('scrolled');
  }

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        navbar.classList.toggle('scrolled', window.scrollY > THRESHOLD);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ── Active Page Highlight ────────────────────────────────── */
function highlightActivePage() {
  // Determine current page key from pathname
  const path     = window.location.pathname;
  const filename = path.split('/').pop() || 'index.html';
  const pageKey  = filename.replace('.html', '') || 'index';

  // Desktop links
  document.querySelectorAll('.navbar__link[data-page]').forEach(link => {
    if (link.dataset.page === pageKey) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // Mobile links
  document.querySelectorAll('.mobile-menu__link[data-page]').forEach(link => {
    if (link.dataset.page === pageKey) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* ── Cart Badge ───────────────────────────────────────────── */
function setupCartBadge() {
  const badge   = document.getElementById('cart-badge');
  const cartBtn = document.getElementById('navbar-cart-btn');
  if (!badge) return;

  function updateBadge(count) {
    const prev = parseInt(badge.textContent, 10) || 0;
    badge.textContent = count;

    if (count === 0) {
      badge.setAttribute('data-count', '0');
      badge.classList.add('hidden');
    } else {
      badge.removeAttribute('data-count');
      badge.classList.remove('hidden');
      // Pop animation on increment
      if (count > prev) {
        badge.classList.remove('pop');
        void badge.offsetWidth; // reflow to restart animation
        badge.classList.add('pop');
        badge.addEventListener('animationend', () => badge.classList.remove('pop'), { once: true });
      }
    }

    if (cartBtn) {
      cartBtn.setAttribute('aria-label', `Open cart (${count} ${count === 1 ? 'item' : 'items'})`);
    }
  }

  // Set initial badge
  updateBadge(cart.itemCount);

  // Update on cart changes
  window.addEventListener(EVENT_UPDATED, (e) => {
    updateBadge(e.detail.itemCount);
  });
}

/* ── Cart Button ──────────────────────────────────────────── */
function setupCartButton() {
  const cartBtn = document.getElementById('navbar-cart-btn');
  if (!cartBtn) return;

  cartBtn.addEventListener('click', () => {
    openCartSidebar();
    cartBtn.setAttribute('aria-expanded', 'true');
  });

  // Reset aria-expanded when sidebar closes
  document.addEventListener('cartSidebarClosed', () => {
    cartBtn.setAttribute('aria-expanded', 'false');
  });
}

/* ── Mobile Menu ──────────────────────────────────────────── */
function setupMobileMenu() {
  const hamburger    = document.getElementById('navbar-hamburger');
  const mobileMenu   = document.getElementById('mobile-menu');
  const closeBtn     = document.getElementById('mobile-menu-close');
  const backdrop     = document.getElementById('mobile-menu-backdrop');
  const mobileLinks  = document.querySelectorAll('.mobile-menu__link');

  if (!hamburger || !mobileMenu) return;

  let isOpen        = false;
  let prevFocusEl   = null;

  function openMenu() {
    isOpen = true;
    prevFocusEl = document.activeElement;

    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');

    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');

    backdrop.classList.add('active');

    document.body.style.overflow = 'hidden';

    // Focus first link
    requestAnimationFrame(() => {
      const firstLink = mobileMenu.querySelector('.mobile-menu__link, .mobile-menu__close');
      if (firstLink) firstLink.focus();
    });

    // Trap focus
    mobileMenu.addEventListener('keydown', handleMenuKeydown);
  }

  function closeMenu() {
    if (!isOpen) return;
    isOpen = false;

    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');

    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');

    backdrop.classList.remove('active');

    document.body.style.overflow = '';

    mobileMenu.removeEventListener('keydown', handleMenuKeydown);

    // Restore focus
    if (prevFocusEl && prevFocusEl.focus) {
      requestAnimationFrame(() => prevFocusEl.focus());
    }
  }

  function handleMenuKeydown(e) {
    if (e.key === 'Escape') {
      closeMenu();
      return;
    }

    if (e.key !== 'Tab') return;

    const focusable = [...mobileMenu.querySelectorAll(
      'a, button, input, [tabindex]:not([tabindex="-1"])'
    )].filter(el => !el.disabled && el.offsetParent !== null);

    if (!focusable.length) { e.preventDefault(); return; }

    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // Open on hamburger click
  hamburger.addEventListener('click', () => {
    isOpen ? closeMenu() : openMenu();
  });

  // Close on X button
  closeBtn?.addEventListener('click', closeMenu);

  // Close on backdrop click
  backdrop.addEventListener('click', closeMenu);

  // Close on any nav link click (navigation happens)
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

/* ── Navbar Loader ────────────────────────────────────────── */
/**
 * Fetch and inject the navbar component into the page.
 * Automatically called when this module loads.
 *
 * Expects a <div id="navbar-placeholder"></div> in each page,
 * OR injects into document.body as the first child.
 *
 * @returns {Promise<void>}
 */
async function loadNavbar() {
  try {
    const response = await fetch('components/navbar.html');
    if (!response.ok) throw new Error(`Navbar fetch failed: ${response.status}`);

    const html = await response.text();

    // Find placeholder or create one at top of body
    let placeholder = document.getElementById('navbar-placeholder');

    if (!placeholder) {
      placeholder = document.createElement('div');
      document.body.insertBefore(placeholder, document.body.firstChild);
    }

    placeholder.outerHTML = html;

    // Now that DOM is in place, run all navbar logic
    initNavbar();

  } catch (err) {
    console.error('[Navbar] Failed to load component:', err);
    // Fallback: still run navbar logic in case HTML is static
    initNavbar();
  }
}

/* ── Auto-init ────────────────────────────────────────────── */
// If navbar HTML is already in the page (not fetched), init immediately
if (document.getElementById('navbar')) {
  initNavbar();
}
