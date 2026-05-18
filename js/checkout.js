/* ============================================================
   CURREASE BY CARIL CO. — Checkout
   checkout.js — multi-step form, validation, confirmation
   ============================================================ */

import { loadNavbar }          from './navbar.js';
import { showToast }           from './ui.js';
import { cart }                from './cart.js';
import { formatPrice }         from './data.js';

/* ── State ────────────────────────────────────────────────── */
let currentStep  = 1;
const TOTAL_STEPS = 4;

/** Captured delivery data from step 1 */
let deliveryData = {};

/* ── Boot ─────────────────────────────────────────────────── */
async function init() {
  // Redirect to shop if cart is empty
  if (cart.isEmpty) {
    showToast('Your cart is empty. Add some products first!', 'info');
    setTimeout(() => { window.location.href = 'shop.html'; }, 1800);
    return;
  }

  await Promise.all([loadNavbar(), loadFooter()]);

  setupStep1();
  setupStep2();
  setupStep3();
  setupStep4();
  renderSummary('checkout-summary-1');
  renderSummary('checkout-summary-2');
  renderSummary('checkout-summary-3');
  goToStep(1);
}

/* ── Footer ───────────────────────────────────────────────── */
async function loadFooter() {
  try {
    const res  = await fetch('components/footer.html');
    const html = await res.text();
    const el   = document.getElementById('footer-placeholder');
    if (el) el.outerHTML = html;
  } catch (e) {
    console.warn('[checkout.js] Footer load failed:', e);
  }
}

/* ══════════════════════════════════════════════════════════
   STEP NAVIGATION
   ══════════════════════════════════════════════════════════ */

function goToStep(n) {
  currentStep = n;

  // Show/hide step panels
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const panel = document.getElementById(`step-${i}`);
    if (panel) {
      panel.classList.toggle('hidden', i !== n);
    }
  }

  updateStepIndicator(n);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateStepIndicator(activeStep) {
  const progress = document.getElementById('step-progress');

  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const item = document.getElementById(`step-ind-${i}`);
    if (!item) continue;

    item.classList.remove('active', 'completed');
    item.removeAttribute('aria-current');

    if (i < activeStep) {
      item.classList.add('completed');
    } else if (i === activeStep) {
      item.classList.add('active');
      item.setAttribute('aria-current', 'step');
    }
  }

  // Progress bar width
  if (progress) {
    const pct = ((activeStep - 1) / (TOTAL_STEPS - 1)) * 100;
    progress.style.width = `${pct}%`;
  }
}

/* ══════════════════════════════════════════════════════════
   STEP 1 — DELIVERY DETAILS
   ══════════════════════════════════════════════════════════ */

function setupStep1() {
  const form = document.getElementById('delivery-form');
  if (!form) return;

  // Real-time validation feedback (on blur)
  const fields = form.querySelectorAll('input, select');
  fields.forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) validateField(field);
    });
  });

  // Phone — digits only
  const phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
    });
  }

  // Pincode — digits only
  const pincodeInput = document.getElementById('pincode');
  if (pincodeInput) {
    pincodeInput.addEventListener('input', () => {
      pincodeInput.value = pincodeInput.value.replace(/\D/g, '').slice(0, 6);
    });
  }

  // Submit
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (validateStep1()) {
      captureDeliveryData();
      goToStep(2);
      renderReviewItems();
      renderSummary('checkout-summary-2');
    }
  });
}

function validateField(field) {
  const id    = field.id;
  const value = field.value.trim();
  let   error = '';

  switch (id) {
    case 'full-name':
      if (!value) error = 'Please enter your full name.';
      else if (value.length < 2) error = 'Name must be at least 2 characters.';
      break;

    case 'phone':
      if (!value) error = 'Please enter your phone number.';
      else if (!/^[6-9]\d{9}$/.test(value)) error = 'Enter a valid 10-digit Indian mobile number.';
      break;

    case 'email':
      if (!value) error = 'Please enter your email address.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Please enter a valid email address.';
      break;

    case 'address1':
      if (!value) error = 'Please enter your address.';
      else if (value.length < 5) error = 'Please enter a complete address.';
      break;

    case 'city':
      if (!value) error = 'Please enter your city.';
      break;

    case 'state':
      if (!value) error = 'Please select your state.';
      break;

    case 'pincode':
      if (!value) error = 'Please enter your pincode.';
      else if (!/^\d{6}$/.test(value)) error = 'Enter a valid 6-digit pincode.';
      break;
  }

  const errorEl = document.getElementById(`${id}-error`);
  if (errorEl) {
    errorEl.textContent = error;
    errorEl.classList.toggle('visible', !!error);
  }
  field.classList.toggle('error', !!error);

  return !error;
}

function validateStep1() {
  const fieldIds = ['full-name','phone','email','address1','city','state','pincode'];
  let allValid = true;

  fieldIds.forEach(id => {
    const field = document.getElementById(id);
    if (field && !validateField(field)) {
      allValid = false;
    }
  });

  if (!allValid) {
    // Focus first error
    const firstError = document.querySelector('.form-input.error, .form-select.error');
    if (firstError) firstError.focus();
    showToast('Please fix the errors before continuing.', 'error');
  }

  return allValid;
}

function captureDeliveryData() {
  deliveryData = {
    fullName: document.getElementById('full-name')?.value.trim()  || '',
    phone:    document.getElementById('phone')?.value.trim()       || '',
    email:    document.getElementById('email')?.value.trim()       || '',
    address1: document.getElementById('address1')?.value.trim()    || '',
    address2: document.getElementById('address2')?.value.trim()    || '',
    city:     document.getElementById('city')?.value.trim()        || '',
    state:    document.getElementById('state')?.value              || '',
    pincode:  document.getElementById('pincode')?.value.trim()     || '',
  };
}

/* ══════════════════════════════════════════════════════════
   STEP 2 — ORDER REVIEW
   ══════════════════════════════════════════════════════════ */

function setupStep2() {
  const backBtn = document.getElementById('step2-back');
  const nextBtn = document.getElementById('step2-next');

  backBtn?.addEventListener('click', () => goToStep(1));
  nextBtn?.addEventListener('click', () => {
    if (cart.isEmpty) {
      showToast('Your cart is empty!', 'error');
      return;
    }
    goToStep(3);
    renderSummary('checkout-summary-3');
  });
}

function renderReviewItems() {
  const container = document.getElementById('review-items');
  if (!container) return;

  const items = cart.items;

  if (items.length === 0) {
    container.innerHTML = `<p class="text-muted" style="text-align:center;padding:2rem;">Your cart is empty.</p>`;
    return;
  }

  container.innerHTML = items.map(item => `
    <div class="review-item" data-id="${item.id}">
      <div class="review-item__img">
        <img
          src="${item.image}"
          alt="${item.name}"
          width="64"
          height="64"
          loading="lazy"
          onerror="this.src='assets/images/ui/product-placeholder.jpg'"
        />
      </div>
      <div class="review-item__info">
        <p class="review-item__name">${item.name}</p>
        <p class="review-item__unit">${formatPrice(item.price)} per pouch</p>
      </div>
      <div class="review-item__controls">
        <div class="qty-stepper" aria-label="Quantity for ${item.name}">
          <button class="qty-btn review-decrement" data-id="${item.id}" aria-label="Decrease quantity">−</button>
          <span class="qty-value" aria-label="Quantity: ${item.qty}">${item.qty}</span>
          <button class="qty-btn review-increment" data-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
        <p class="review-item__price">${formatPrice(item.price * item.qty)}</p>
      </div>
    </div>
  `).join('');

  // Wire qty buttons — re-render on change
  container.querySelectorAll('.review-increment').forEach(btn => {
    btn.addEventListener('click', () => {
      cart.incrementQty(btn.dataset.id);
      renderReviewItems();
      renderSummary('checkout-summary-2');
    });
  });

  container.querySelectorAll('.review-decrement').forEach(btn => {
    btn.addEventListener('click', () => {
      cart.decrementQty(btn.dataset.id);
      renderReviewItems();
      renderSummary('checkout-summary-2');
    });
  });
}

/* ══════════════════════════════════════════════════════════
   STEP 3 — PAYMENT
   ══════════════════════════════════════════════════════════ */

function setupStep3() {
  // Back button
  document.getElementById('step3-back')?.addEventListener('click', () => goToStep(2));

  // Payment method switching
  const options = document.querySelectorAll('.payment-method-option');
  const panels  = document.querySelectorAll('.payment-panel');

  options.forEach(option => {
    option.addEventListener('click', () => {
      const radio  = option.querySelector('.payment-radio');
      const method = radio?.value;

      options.forEach(o => o.classList.remove('active'));
      option.classList.add('active');
      if (radio) radio.checked = true;

      panels.forEach(p => p.classList.remove('active'));
      const target = document.getElementById(`panel-${method}`);
      if (target) target.classList.add('active');
    });
  });

  // Card number — auto-space every 4 digits
  const cardNum = document.getElementById('card-number');
  if (cardNum) {
    cardNum.addEventListener('input', () => {
      let val = cardNum.value.replace(/\D/g, '').slice(0, 16);
      cardNum.value = val.replace(/(.{4})/g, '$1 ').trim();
    });
  }

  // Card expiry — auto MM / YY format
  const cardExp = document.getElementById('card-expiry');
  if (cardExp) {
    cardExp.addEventListener('input', () => {
      let val = cardExp.value.replace(/\D/g, '').slice(0, 4);
      if (val.length >= 3) {
        val = val.slice(0, 2) + ' / ' + val.slice(2);
      }
      cardExp.value = val;
    });
  }

  // CVV — digits only
  const cardCvv = document.getElementById('card-cvv');
  if (cardCvv) {
    cardCvv.addEventListener('input', () => {
      cardCvv.value = cardCvv.value.replace(/\D/g, '').slice(0, 4);
    });
  }

  // Pay buttons
  document.getElementById('upi-pay-btn')?.addEventListener('click', () => {
    if (validateUpi()) processPayment();
  });

  document.getElementById('card-pay-btn')?.addEventListener('click', () => {
    if (validateCard()) processPayment();
  });

  document.getElementById('nb-pay-btn')?.addEventListener('click', () => {
    if (validateNetBanking()) processPayment();
  });

  document.getElementById('cod-pay-btn')?.addEventListener('click', () => {
    processPayment();
  });
}

/* ── Payment validators ───────────────────────────────────── */
function validateUpi() {
  const input = document.getElementById('upi-id');
  const error = document.getElementById('upi-id-error');
  const val   = input?.value.trim() || '';
  const valid = /^[\w.\-+]+@[\w]+$/.test(val);

  if (!valid) {
    showFieldError(input, error, 'Enter a valid UPI ID (e.g. name@upi or name@okaxis).');
    return false;
  }
  clearFieldError(input, error);
  return true;
}

function validateCard() {
  let allValid = true;

  const numInput  = document.getElementById('card-number');
  const numError  = document.getElementById('card-number-error');
  const expInput  = document.getElementById('card-expiry');
  const expError  = document.getElementById('card-expiry-error');
  const cvvInput  = document.getElementById('card-cvv');
  const cvvError  = document.getElementById('card-cvv-error');

  const numVal = numInput?.value.replace(/\s/g, '') || '';
  if (!/^\d{16}$/.test(numVal)) {
    showFieldError(numInput, numError, 'Enter a valid 16-digit card number.');
    allValid = false;
  } else clearFieldError(numInput, numError);

  const expVal = expInput?.value.replace(/\s/g, '') || '';
  if (!/^\d{2}\/\d{2}$/.test(expVal)) {
    showFieldError(expInput, expError, 'Enter a valid expiry date (MM / YY).');
    allValid = false;
  } else clearFieldError(expInput, expError);

  const cvvVal = cvvInput?.value || '';
  if (!/^\d{3,4}$/.test(cvvVal)) {
    showFieldError(cvvInput, cvvError, 'Enter a valid 3 or 4-digit CVV.');
    allValid = false;
  } else clearFieldError(cvvInput, cvvError);

  return allValid;
}

function validateNetBanking() {
  const select = document.getElementById('bank-select');
  const error  = document.getElementById('bank-select-error');
  if (!select?.value) {
    showFieldError(select, error, 'Please select your bank.');
    return false;
  }
  clearFieldError(select, error);
  return true;
}

function showFieldError(field, errorEl, msg) {
  if (field)   field.classList.add('error');
  if (errorEl) { errorEl.textContent = msg; errorEl.classList.add('visible'); }
}

function clearFieldError(field, errorEl) {
  if (field)   field.classList.remove('error');
  if (errorEl) { errorEl.textContent = ''; errorEl.classList.remove('visible'); }
}

/* ── Process payment → Step 4 ─────────────────────────────── */
function processPayment() {
  // Simulate processing
  const payBtns = document.querySelectorAll('.pay-btn');
  payBtns.forEach(btn => {
    btn.disabled = true;
    btn.textContent = 'Processing…';
  });

  setTimeout(() => {
    goToStep(4);
    renderConfirmation();
    cart.clearCart();
  }, 1200);
}

/* ══════════════════════════════════════════════════════════
   STEP 4 — CONFIRMATION
   ══════════════════════════════════════════════════════════ */

function setupStep4() {
  document.getElementById('track-order-btn')?.addEventListener('click', () => {
    showToast('Order tracking coming soon! We\'ll email you updates.', 'info');
  });

  document.getElementById('continue-shopping-confirm')?.addEventListener('click', () => {
    window.location.href = 'shop.html';
  });
}

function renderConfirmation() {
  // Generate order ID
  const orderId = '#CUR-' + Math.floor(10000 + Math.random() * 90000);
  const orderIdEl = document.getElementById('order-id-display');
  if (orderIdEl) orderIdEl.textContent = orderId;

  // Render ordered items (snapshot before cart.clearCart)
  const items     = cart.items; // still available before clear in this tick
  const container = document.getElementById('confirmation-items');
  if (container && items.length) {
    container.innerHTML = items.map(item => `
      <div class="confirmation__item">
        <div class="confirmation__item-img">
          <img
            src="${item.image}"
            alt="${item.name}"
            width="44"
            height="44"
            loading="lazy"
            onerror="this.src='assets/images/ui/product-placeholder.jpg'"
          />
        </div>
        <span class="confirmation__item-name">${item.name}</span>
        <span class="confirmation__item-detail">Qty: ${item.qty} · ${formatPrice(item.price * item.qty)}</span>
      </div>
    `).join('');
  }
}

/* ══════════════════════════════════════════════════════════
   ORDER SUMMARY (shared across steps)
   ══════════════════════════════════════════════════════════ */

function renderSummary(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const s = cart.getSummary();

  const itemsHTML = s.items.map(item => `
    <div class="checkout-summary__item">
      <div class="checkout-summary__item-img">
        <img
          src="${item.image}"
          alt="${item.name}"
          width="48"
          height="48"
          loading="lazy"
          onerror="this.src='assets/images/ui/product-placeholder.jpg'"
        />
      </div>
      <div class="checkout-summary__item-info">
        <p class="checkout-summary__item-name">${item.name}</p>
        <p class="checkout-summary__item-qty">× ${item.qty}</p>
      </div>
      <span class="checkout-summary__item-price">${formatPrice(item.price * item.qty)}</span>
    </div>
  `).join('');

  const discountRow = s.hasPromo
    ? `<div class="checkout-summary__row checkout-summary__row--discount">
         <span>Discount (${s.promoCode})</span>
         <span>−${s.fmt.discount}</span>
       </div>`
    : '';

  const deliveryClass = s.freeDelivery ? 'checkout-summary__row--free' : '';

  container.innerHTML = `
    <div class="checkout-summary">
      <h3 class="checkout-summary__heading">
        Order Summary
        <span style="font-family:var(--font-body);font-size:var(--text-xs);font-weight:500;color:var(--muted);margin-left:0.5rem;">
          (${s.itemCount} ${s.itemCount === 1 ? 'item' : 'items'})
        </span>
      </h3>
      <div class="checkout-summary__items">${itemsHTML}</div>
      <div class="checkout-summary__rows">
        <div class="checkout-summary__row">
          <span>Subtotal</span>
          <span>${s.fmt.subtotal}</span>
        </div>
        <div class="checkout-summary__row">
          <span>GST (18%)</span>
          <span>${s.fmt.gst}</span>
        </div>
        <div class="checkout-summary__row ${deliveryClass}">
          <span>Delivery</span>
          <span>${s.fmt.deliveryFee}</span>
        </div>
        ${discountRow}
        <div class="checkout-summary__row checkout-summary__row--total">
          <span>Total</span>
          <span>${s.fmt.grandTotal}</span>
        </div>
      </div>
    </div>
  `;
}

/* ── Run ──────────────────────────────────────────────────── */
init().catch(console.error);
