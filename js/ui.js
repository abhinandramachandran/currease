/* ============================================================
   CURREASE BY CARIL CO. — UI Helpers
   ui.js — Toast, Modal, Cart Sidebar
   ============================================================ */

/* uses globals: cart, EVENT_UPDATED, formatPrice from data.js/cart.js */

/* ── Toast ────────────────────────────────────────────────── */

let toastContainer = null;
let toastQueue     = [];

/**
 * Ensure the toast container exists in the DOM.
 * @returns {HTMLElement}
 */
function getToastContainer() {
  if (!toastContainer) {
    toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'toast-container';
      document.body.appendChild(toastContainer);
    }
  }
  return toastContainer;
}

/**
 * SVG icons for toast types
 */
const TOAST_ICONS = {
  success: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>`,
  error: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </svg>`,
  info: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>`
};

const TOAST_TITLES = {
  success: 'Done!',
  error:   'Oops!',
  info:    'Note'
};

/**
 * Show a toast notification.
 * @param {string} message  — Main message text
 * @param {'success'|'error'|'info'} type
 * @param {number} duration — Auto-dismiss ms (default 3500)
 */
function showToast(message, type, duration) {
  type = type || 'success';
  duration = duration || 3500;
  const container = getToastContainer();
  const safeType  = ['success', 'error', 'info'].includes(type) ? type : 'info';

  const toast = document.createElement('div');
  toast.className = `toast ${safeType}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');

  toast.innerHTML = `
    ${TOAST_ICONS[safeType]}
    <div class="toast-body">
      <div class="toast-title">${TOAST_TITLES[safeType]}</div>
      <div class="toast-message">${message}</div>
    </div>
    <button class="toast-close" aria-label="Dismiss notification">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
  `;

  container.appendChild(toast);

  // Close button
  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => dismissToast(toast));

  // Auto-dismiss
  const timer = setTimeout(() => dismissToast(toast), duration);

  // Pause timer on hover
  toast.addEventListener('mouseenter', () => clearTimeout(timer));
  toast.addEventListener('mouseleave', () => {
    setTimeout(() => dismissToast(toast), 1500);
  });
}

/**
 * Remove a toast with exit animation.
 * @param {HTMLElement} toast
 */
function dismissToast(toast) {
  if (!toast || !toast.isConnected) return;
  toast.classList.add('removing');
  toast.addEventListener('animationend', () => toast.remove(), { once: true });
  // Fallback
  setTimeout(() => toast.isConnected && toast.remove(), 400);
}

/* ── Modal ────────────────────────────────────────────────── */

let modalOverlay  = null;
let modalBox      = null;
let modalPrevFocus = null;

/**
 * Ensure the modal infrastructure exists.
 */
function ensureModal() {
  if (modalOverlay) return;

  modalOverlay = document.getElementById('modal-overlay');
  modalBox     = document.getElementById('modal-box');

  if (!modalOverlay) {
    modalOverlay = document.createElement('div');
    modalOverlay.id = 'modal-overlay';
    modalOverlay.setAttribute('role', 'dialog');
    modalOverlay.setAttribute('aria-modal', 'true');

    modalBox = document.createElement('div');
    modalBox.id = 'modal-box';

    modalOverlay.appendChild(modalBox);
    document.body.appendChild(modalOverlay);
  }

  // Close on backdrop click
  modalOverlay.addEventListener('click', e => {
    if (e.target === modalOverlay) closeModal();
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });
}

/**
 * Open the modal with given HTML content.
 * @param {string} contentHTML — inner HTML to render
 * @param {string} [ariaLabel] — accessible label for the dialog
 */
function openModal(contentHTML, ariaLabel) {
  ariaLabel = ariaLabel || 'Dialog';
  ensureModal();

  modalOverlay.setAttribute('aria-label', ariaLabel);
  modalPrevFocus = document.activeElement;

  // Close button
  const closeBtn = `
    <button class="modal-close-btn" aria-label="Close dialog">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
  `;

  modalBox.innerHTML = closeBtn + `<div class="modal-content">${contentHTML}</div>`;

  // Wire close button
  modalBox.querySelector('.modal-close-btn').addEventListener('click', closeModal);

  // Activate
  document.body.style.overflow = 'hidden';
  modalOverlay.classList.add('active');

  // Focus first focusable element
  requestAnimationFrame(() => {
    const focusable = modalBox.querySelector(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable) focusable.focus();
  });

  // Trap focus inside modal
  modalBox.addEventListener('keydown', trapFocus);
}

/**
 * Close the modal.
 */
function closeModal() {
  if (!modalOverlay) return;
  modalOverlay.classList.remove('active');
  document.body.style.overflow = '';
  modalBox.removeEventListener('keydown', trapFocus);

  // Restore focus
  if (modalPrevFocus && modalPrevFocus.focus) {
    requestAnimationFrame(() => modalPrevFocus.focus());
  }
}

/**
 * Focus trap handler for the modal.
 * @param {KeyboardEvent} e
 */
function trapFocus(e) {
  if (e.key !== 'Tab') return;
  const focusable = [...modalBox.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )].filter(el => !el.disabled);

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

/* ── Quick View Modal ─────────────────────────────────────── */

/**
 * Open a "Quick View" modal for a product.
 * @param {Object} product — a PRODUCTS entry
 */
function openQuickView(product) {
  const badgeHTML = product.badge
    ? `<span class="badge badge-${product.badge}">${product.badge.replace('-', ' ')}</span>`
    : '';

  const stockHTML = product.inStock
    ? `<span class="quick-view__stock in-stock">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>
        In Stock
       </span>`
    : `<span class="quick-view__stock out-of-stock">Out of Stock</span>`;

  const html = `
    <div class="quick-view">
      <div class="quick-view__image-wrap">
        <img
          src="${product.image}"
          alt="${product.name}"
          width="480"
          height="360"
          loading="lazy"
          onerror="this.src='assets/images/ui/product-placeholder.jpg'"
        />
      </div>
      <div class="quick-view__info">
        ${badgeHTML}
        <h2 class="quick-view__name">${product.name}</h2>
        ${stockHTML}
        <p class="quick-view__desc">${product.shortDesc || product.description.slice(0, 180) + '...'}</p>
        <div class="quick-view__meta">
          <span><strong>Weight:</strong> ${product.netWeight || '200 g'}</span>
          <span><strong>Serves:</strong> ${product.servings || '2–3 persons'}</span>
        </div>
        <div class="quick-view__footer">
          <span class="quick-view__price">${formatPrice(product.price)}</span>
          ${product.inStock
            ? `<button
                 class="btn btn-primary"
                 onclick="cart.addItem(this.__p); showToast(this.__p.name+' added to cart!'); closeModal();"
                 data-qv-add="${product.id}"
               >
                 Add to Cart
               </button>`
            : `<button class="btn btn-ghost" disabled>Out of Stock</button>`
          }
          <a href="product.html?slug=${product.slug}" class="btn btn-secondary">View Full Details</a>
        </div>
      </div>
    </div>
  `;

  openModal(html, `Quick view: ${product.name}`);

  // Wire the add to cart button properly (avoid inline import hack)
  requestAnimationFrame(function() {
    var addBtn = modalBox ? modalBox.querySelector('[data-qv-add]') : null;
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        cart.addItem(product);
        showToast(`${product.name} added to cart!`);
        closeModal();
      });
    }
  });
}

/* ── Cart Sidebar ─────────────────────────────────────────── */

let cartOverlay  = null;
let cartSidebar  = null;
let cartIsOpen   = false;

/**
 * Ensure the cart sidebar infrastructure exists.
 */
function ensureCartSidebar() {
  if (cartSidebar) return;

  cartOverlay = document.getElementById('cart-overlay');
  cartSidebar = document.getElementById('cart-sidebar');

  if (!cartSidebar) {
    // Inject sidebar and overlay into DOM
    cartOverlay = document.createElement('div');
    cartOverlay.id = 'cart-overlay';

    cartSidebar = document.createElement('div');
    cartSidebar.id = 'cart-sidebar';
    cartSidebar.setAttribute('role', 'complementary');
    cartSidebar.setAttribute('aria-label', 'Shopping cart');

    document.body.appendChild(cartOverlay);
    document.body.appendChild(cartSidebar);
  }

  // Overlay click closes sidebar
  cartOverlay.addEventListener('click', closeCartSidebar);

  // Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && cartIsOpen) closeCartSidebar();
  });

  // Re-render on cart updates
  window.addEventListener(EVENT_UPDATED, () => {
    if (cartIsOpen) renderCartSidebar();
  });
}

/**
 * Open the cart sidebar.
 */
function openCartSidebar() {
  ensureCartSidebar();
  renderCartSidebar();

  cartIsOpen = true;
  document.body.style.overflow = 'hidden';
  cartOverlay.classList.add('active');
  cartSidebar.classList.add('active');

  // Focus the sidebar for a11y
  requestAnimationFrame(() => {
    const focusTarget = cartSidebar.querySelector('button, [href]');
    if (focusTarget) focusTarget.focus();
  });
}

/**
 * Close the cart sidebar.
 */
function closeCartSidebar() {
  if (!cartSidebar) return;
  cartIsOpen = false;
  document.body.style.overflow = '';
  cartOverlay.classList.remove('active');
  cartSidebar.classList.remove('active');
}

/**
 * Render / re-render the full cart sidebar HTML from cart.items.
 * Wires all event listeners.
 */
function renderCartSidebar() {
  ensureCartSidebar();

  const summary = cart.getSummary();
  const { items, fmt, hasPromo, promoCode, promoRate,
          freeDelivery, amountToFreeDelivery } = summary;

  /* ── Header ── */
  const headerHTML = `
    <div class="cart-header">
      <div class="cart-header__left">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
        <span>Your Cart</span>
        <span class="cart-header__count">${cart.itemCount}</span>
      </div>
      <button class="cart-close-btn" aria-label="Close cart">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
  `;

  /* ── Delivery progress bar ── */
  const progressPct = Math.min((summary.subtotal / 999) * 100, 100);
  const deliveryBannerHTML = `
    <div class="cart-delivery-banner">
      ${freeDelivery
        ? `<span class="delivery-msg free">🎉 You've unlocked free delivery!</span>`
        : `<span class="delivery-msg">Add <strong>${formatPrice(amountToFreeDelivery)}</strong> more for free delivery</span>`
      }
      <div class="delivery-progress">
        <div class="delivery-progress__bar" style="width: ${progressPct}%"></div>
      </div>
    </div>
  `;

  /* ── Empty state ── */
  if (items.length === 0) {
    cartSidebar.innerHTML = `
      ${headerHTML}
      <div class="cart-body">
        ${deliveryBannerHTML}
        <div class="cart-empty">
          <div class="cart-empty__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
          </div>
          <p class="cart-empty__title">Your cart is empty</p>
          <p class="cart-empty__text">Discover the flavours of Kerala — add a curry base to get started.</p>
          <a href="shop.html" class="btn btn-primary btn-sm cart-empty__cta">Start Shopping</a>
        </div>
      </div>
    `;
    wireCartEvents();
    return;
  }

  /* ── Cart items list ── */
  const itemsHTML = items.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <a href="product.html?slug=${item.slug}" class="cart-item__image">
        <img
          src="${item.image}"
          alt="${item.name}"
          width="72"
          height="72"
          loading="lazy"
          onerror="this.src='assets/images/ui/product-placeholder.jpg'"
        />
      </a>
      <div class="cart-item__body">
        <a href="product.html?slug=${item.slug}" class="cart-item__name">${item.name}</a>
        <span class="cart-item__unit-price">${formatPrice(item.price)} each</span>
        <div class="cart-item__controls">
          <div class="qty-stepper">
            <button class="qty-btn cart-decrement" data-id="${item.id}" aria-label="Decrease quantity">−</button>
            <span class="qty-value" aria-label="Quantity: ${item.qty}">${item.qty}</span>
            <button class="qty-btn cart-increment" data-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>
          <span class="cart-item__line-price">${formatPrice(item.price * item.qty)}</span>
          <button class="cart-remove" data-id="${item.id}" aria-label="Remove ${item.name} from cart">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `).join('');

  /* ── Promo code ── */
  const promoHTML = `
    <div class="cart-promo">
      ${hasPromo
        ? `<div class="cart-promo__applied">
             <span>
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                 <polyline points="20 6 9 17 4 12"/>
               </svg>
               <strong>${promoCode}</strong> — ${Math.round(promoRate * 100)}% off applied
             </span>
             <button class="cart-promo__remove" id="remove-promo-btn">Remove</button>
           </div>`
        : `<div class="cart-promo__input-row">
             <input
               type="text"
               id="promo-code-input"
               class="form-input"
               placeholder="Promo code"
               maxlength="20"
               autocomplete="off"
               aria-label="Enter promo code"
             />
             <button class="btn btn-secondary btn-sm" id="apply-promo-btn">Apply</button>
           </div>
           <p class="cart-promo__hint" id="promo-error" aria-live="polite"></p>`
      }
    </div>
  `;

  /* ── Order summary ── */
  const discountRow = hasPromo
    ? `<div class="cart-summary__row cart-summary__row--discount">
         <span>Discount (${promoCode})</span>
         <span>−${fmt.discount}</span>
       </div>`
    : '';

  const summaryHTML = `
    <div class="cart-summary">
      <div class="cart-summary__row">
        <span>Subtotal (${cart.itemCount} ${cart.itemCount === 1 ? 'item' : 'items'})</span>
        <span>${fmt.subtotal}</span>
      </div>
      <div class="cart-summary__row">
        <span>GST (18%)</span>
        <span>${fmt.gst}</span>
      </div>
      <div class="cart-summary__row">
        <span>Delivery</span>
        <span class="${freeDelivery ? 'text-gold' : ''}">${fmt.deliveryFee}</span>
      </div>
      ${discountRow}
      <div class="cart-summary__row cart-summary__row--total">
        <span>Grand Total</span>
        <span>${fmt.grandTotal}</span>
      </div>
    </div>
  `;

  /* ── Footer CTAs ── */
  const footerHTML = `
    <div class="cart-footer">
      <a href="checkout.html" class="btn btn-primary btn-full">
        Proceed to Checkout
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="5" y1="12" x2="19" y2="12"/>
          <polyline points="12 5 19 12 12 19"/>
        </svg>
      </a>
      <button class="btn btn-ghost btn-full" id="continue-shopping-btn">Continue Shopping</button>
    </div>
  `;

  /* ── Assemble ── */
  cartSidebar.innerHTML = `
    ${headerHTML}
    <div class="cart-body">
      ${deliveryBannerHTML}
      <div class="cart-items">${itemsHTML}</div>
      ${promoHTML}
      ${summaryHTML}
    </div>
    ${footerHTML}
  `;

  wireCartEvents();
}

/**
 * Wire all interactive event listeners inside the cart sidebar.
 * Called every time the sidebar is re-rendered.
 */
function wireCartEvents() {
  if (!cartSidebar) return;

  // Close button
  const closeBtn = cartSidebar.querySelector('.cart-close-btn');
  closeBtn?.addEventListener('click', closeCartSidebar);

  // Continue shopping
  const continueBtn = cartSidebar.querySelector('#continue-shopping-btn');
  continueBtn?.addEventListener('click', closeCartSidebar);

  // Increment quantity
  cartSidebar.querySelectorAll('.cart-increment').forEach(btn => {
    btn.addEventListener('click', () => {
      cart.incrementQty(btn.dataset.id);
      // renderCartSidebar is called by cart:updated event listener
    });
  });

  // Decrement quantity
  cartSidebar.querySelectorAll('.cart-decrement').forEach(btn => {
    btn.addEventListener('click', () => {
      cart.decrementQty(btn.dataset.id);
    });
  });

  // Remove item
  cartSidebar.querySelectorAll('.cart-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const item = cart.items.find(i => i.id === id);
      cart.removeItem(id);
      showToast(`${item?.name || 'Item'} removed from cart`, 'info');
    });
  });

  // Apply promo code
  const promoInput = cartSidebar.querySelector('#promo-code-input');
  const applyBtn   = cartSidebar.querySelector('#apply-promo-btn');
  const promoError = cartSidebar.querySelector('#promo-error');

  applyBtn?.addEventListener('click', () => {
    const code = promoInput?.value?.trim();
    if (!code) return;

    const valid = cart.applyPromoCode(code);
    if (valid) {
      showToast(`Promo code "${cart.promoCode}" applied! ${Math.round(cart.promoRate * 100)}% off.`, 'success');
    } else {
      if (promoError) {
        promoError.textContent = 'Invalid promo code. Try CURREASE10.';
        promoError.style.color = 'var(--red-light)';
      }
      showToast('Invalid promo code', 'error');
    }
  });

  // Enter key on promo input
  promoInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') applyBtn?.click();
  });

  // Remove promo
  const removePromoBtn = cartSidebar.querySelector('#remove-promo-btn');
  removePromoBtn?.addEventListener('click', () => {
    cart.removePromoCode();
    showToast('Promo code removed', 'info');
  });
}

/* ── Cart Sidebar CSS (injected if not in separate file) ──── */
/* These styles ensure the sidebar works even before cart.css
   is loaded. Full styles live in css/cart.css. */

(function injectCartBaseStyles() {
  if (document.getElementById('cart-base-styles')) return;
  const style = document.createElement('style');
  style.id = 'cart-base-styles';
  style.textContent = `
    .cart-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--glass-border);
      flex-shrink: 0;
    }
    .cart-header__left {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-family: var(--font-display);
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--cream);
    }
    .cart-header__count {
      background: var(--gold);
      color: #0E0E0E;
      font-size: 0.7rem;
      font-weight: 700;
      font-family: var(--font-body);
      padding: 0.1em 0.5em;
      border-radius: 9999px;
      min-width: 1.4em;
      text-align: center;
    }
    .cart-close-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 2rem;
      height: 2rem;
      background: var(--glass-bg);
      border: 1px solid var(--glass-border);
      border-radius: 6px;
      color: var(--muted);
      cursor: pointer;
      transition: all var(--transition);
    }
    .cart-close-btn:hover {
      background: var(--glass-hover);
      color: var(--cream);
    }
    .cart-body {
      flex: 1;
      overflow-y: auto;
      padding: 1rem 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .cart-body::-webkit-scrollbar { width: 3px; }
    .cart-body::-webkit-scrollbar-track { background: transparent; }
    .cart-body::-webkit-scrollbar-thumb { background: var(--glass-border); border-radius: 2px; }
    .cart-delivery-banner {
      background: var(--glass-bg);
      border: 1px solid var(--glass-border);
      border-radius: var(--radius-sm);
      padding: 0.65rem 1rem;
      font-size: var(--text-xs);
    }
    .delivery-msg { color: var(--muted-light); display: block; margin-bottom: 0.5rem; }
    .delivery-msg.free { color: var(--gold); }
    .delivery-progress {
      height: 3px;
      background: rgba(255,255,255,0.08);
      border-radius: 2px;
      overflow: hidden;
    }
    .delivery-progress__bar {
      height: 100%;
      background: linear-gradient(90deg, var(--gold), var(--gold-light));
      border-radius: 2px;
      transition: width 0.5s ease;
    }
    .cart-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      padding: 3rem 1rem;
      text-align: center;
    }
    .cart-empty__icon {
      width: 56px;
      height: 56px;
      color: var(--muted);
      opacity: 0.35;
    }
    .cart-empty__title {
      font-family: var(--font-display);
      font-size: 1.15rem;
      color: var(--cream);
    }
    .cart-empty__text {
      font-size: var(--text-xs);
      color: var(--muted);
      max-width: 220px;
    }
    .cart-items {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .cart-item {
      display: flex;
      gap: 0.875rem;
      align-items: flex-start;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border);
    }
    .cart-item:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    .cart-item__image {
      width: 72px;
      height: 72px;
      flex-shrink: 0;
      border-radius: var(--radius-sm);
      overflow: hidden;
      background: var(--bg-card);
      display: block;
    }
    .cart-item__image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .cart-item__body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
    }
    .cart-item__name {
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--cream);
      text-decoration: none;
      line-height: 1.3;
      transition: color var(--transition);
    }
    .cart-item__name:hover { color: var(--gold); }
    .cart-item__unit-price {
      font-size: var(--text-xs);
      color: var(--muted);
    }
    .cart-item__controls {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 0.25rem;
    }
    .cart-item__line-price {
      font-size: var(--text-sm);
      font-weight: 700;
      color: var(--gold);
      margin-left: auto;
    }
    .cart-remove {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 1.75rem;
      height: 1.75rem;
      background: none;
      border: 1px solid var(--glass-border);
      border-radius: 4px;
      color: var(--muted);
      cursor: pointer;
      transition: all var(--transition);
      flex-shrink: 0;
    }
    .cart-remove:hover { border-color: var(--red-light); color: var(--red-light); background: var(--red-dim); }
    .cart-promo { display: flex; flex-direction: column; gap: 0.5rem; }
    .cart-promo__input-row { display: flex; gap: 0.5rem; }
    .cart-promo__input-row .form-input { flex: 1; padding: 0.6rem 0.875rem; }
    .cart-promo__hint { font-size: var(--text-xs); min-height: 1.2em; }
    .cart-promo__applied {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: rgba(245,166,35,0.08);
      border: 1px solid rgba(245,166,35,0.2);
      border-radius: var(--radius-sm);
      padding: 0.6rem 1rem;
      font-size: var(--text-xs);
      color: var(--gold);
    }
    .cart-promo__applied span { display: flex; align-items: center; gap: 0.4rem; }
    .cart-promo__remove { background: none; border: none; color: var(--muted); font-size: var(--text-xs); cursor: pointer; text-decoration: underline; }
    .cart-promo__remove:hover { color: var(--red-light); }
    .cart-summary { display: flex; flex-direction: column; gap: 0.6rem; }
    .cart-summary__row {
      display: flex;
      justify-content: space-between;
      font-size: var(--text-sm);
      color: var(--muted-light);
    }
    .cart-summary__row--discount { color: var(--gold); }
    .cart-summary__row--total {
      font-size: var(--text-md);
      font-weight: 700;
      color: var(--cream);
      padding-top: 0.75rem;
      border-top: 1px solid var(--glass-border);
      margin-top: 0.25rem;
    }
    .cart-footer {
      padding: 1rem 1.5rem 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
      border-top: 1px solid var(--glass-border);
      flex-shrink: 0;
    }
    .quick-view {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }
    @media (max-width: 560px) {
      .quick-view { grid-template-columns: 1fr; }
    }
    .quick-view__image-wrap {
      border-radius: var(--radius-sm);
      overflow: hidden;
      background: var(--bg-card);
      aspect-ratio: 4/3;
    }
    .quick-view__image-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .quick-view__info {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .quick-view__name {
      font-family: var(--font-display);
      font-size: 1.4rem;
      font-weight: 700;
      color: var(--cream);
    }
    .quick-view__stock {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: var(--text-xs);
      font-weight: 600;
    }
    .quick-view__stock.in-stock { color: #4CAF50; }
    .quick-view__stock.out-of-stock { color: var(--muted); }
    .quick-view__desc {
      font-size: var(--text-sm);
      color: var(--muted-light);
      line-height: 1.6;
    }
    .quick-view__meta {
      display: flex;
      gap: 1rem;
      font-size: var(--text-xs);
      color: var(--muted);
    }
    .quick-view__meta strong { color: var(--cream); }
    .quick-view__footer {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: auto;
    }
    .quick-view__price {
      font-family: var(--font-display);
      font-size: 1.6rem;
      font-weight: 700;
      color: var(--gold);
    }
  `;
  document.head.appendChild(style);
})();

/* ── Intersection Observer Utility ───────────────────────── */

/**
 * Attach Intersection Observer to all .reveal elements.
 * Adds .visible class once when element enters viewport.
 * Call this from each page's JS after DOM is ready.
 */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
}

/* ── Number Counter Utility ───────────────────────────────── */

/**
 * Animate a number counter from 0 to target.
 * Uses requestAnimationFrame for smooth performance.
 * @param {HTMLElement} el     — element with data-target attribute
 * @param {number} duration    — animation duration ms (default 2000)
 */
function animateCounter(el, duration) {
  duration = duration || 2000;
  const target = parseFloat(el.dataset.target || el.textContent);
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const decimals = (String(target).split('.')[1] || '').length;
  const start = performance.now();

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function tick(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const current  = target * easeOut(progress);

    el.textContent = prefix + current.toFixed(decimals) + suffix;

    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = prefix + target.toFixed(decimals) + suffix;
  }

  requestAnimationFrame(tick);
}

/**
 * Observe all [data-counter] elements and animate them on scroll.
 */
function initCounters() {
  const elements = document.querySelectorAll('[data-counter]');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  elements.forEach(el => observer.observe(el));
}
