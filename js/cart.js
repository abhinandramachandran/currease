/* ============================================================
   CURREASE BY CARIL CO. — Cart Manager
   cart.js — CartManager class with localStorage persistence
   ============================================================ */

/* data.js globals: PROMO_CODES, CONFIG, formatPrice */

/* ── CartItem shape ───────────────────────────────────────── */
// {
//   id:       string          ← product.id
//   name:     string
//   price:    number
//   image:    string
//   slug:     string
//   qty:      number
// }

/* ── Constants ────────────────────────────────────────────── */
const STORAGE_KEY    = 'currease_cart';  /* internal only */
const PROMO_KEY      = 'currease_promo'; /* internal only */
var   EVENT_UPDATED  = 'cart:updated';   /* global — used by ui.js, navbar.js */
var   MAX_QTY        = 20;               /* global — used externally */
var   MIN_QTY        = 1;               /* global — used externally */

/* ── CartManager ──────────────────────────────────────────── */
class CartManager {
  #items       = [];
  #promoCode   = null;
  #promoRate   = 0;

  constructor() {
    this.#load();
  }

  /* ── Public Accessors ─────────────────────────────────── */

  /** @returns {CartItem[]} — shallow copy */
  get items() {
    return [...this.#items];
  }

  /** @returns {number} total individual units across all items */
  get itemCount() {
    return this.#items.reduce((sum, item) => sum + item.qty, 0);
  }

  /** @returns {number} line-item total before tax/delivery */
  get subtotal() {
    return this.#items.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  /** @returns {number} GST (18%) on subtotal */
  get gst() {
    return this.subtotal * CONFIG.GST;
  }

  /** @returns {number} delivery fee — free above threshold */
  get deliveryFee() {
    return this.subtotal >= CONFIG.FREE_DELIVERY_ABOVE ? 0 : CONFIG.DELIVERY_FEE;
  }

  /** @returns {number} promo discount on subtotal */
  get discount() {
    return this.subtotal * this.#promoRate;
  }

  /** @returns {number} grand total after all charges */
  get grandTotal() {
    return this.subtotal + this.gst + this.deliveryFee - this.discount;
  }

  /** @returns {string|null} applied promo code */
  get promoCode() {
    return this.#promoCode;
  }

  /** @returns {number} promo discount rate (0 – 1) */
  get promoRate() {
    return this.#promoRate;
  }

  /** @returns {boolean} whether a promo is active */
  get hasPromo() {
    return this.#promoRate > 0;
  }

  /** @returns {boolean} true when cart is empty */
  get isEmpty() {
    return this.#items.length === 0;
  }

  /* ── Mutations ────────────────────────────────────────── */

  /**
   * Add product to cart. If already present, increment qty.
   * @param {Object} product — a PRODUCTS entry (or subset with id/name/price/image/slug)
   */
  addItem(product) {
    if (!product?.id) {
      console.warn('[CartManager] addItem: invalid product', product);
      return;
    }

    const existing = this.#items.find(i => i.id === product.id);

    if (existing) {
      existing.qty = Math.min(existing.qty + 1, MAX_QTY);
    } else {
      this.#items.push({
        id:    product.id,
        name:  product.name,
        price: product.price,
        image: product.image  || 'assets/images/ui/product-placeholder.jpg',
        slug:  product.slug   || product.id,
        qty:   1
      });
    }

    this.#save();
    this.#dispatch();
  }

  /**
   * Remove a product from the cart entirely.
   * @param {string} id — product.id
   */
  removeItem(id) {
    const before = this.#items.length;
    this.#items = this.#items.filter(i => i.id !== id);

    if (this.#items.length !== before) {
      this.#save();
      this.#dispatch();
    }
  }

  /**
   * Set the quantity of a cart item.
   * Removes the item if qty drops to 0.
   * @param {string} id — product.id
   * @param {number} qty — new quantity (1 – MAX_QTY)
   */
  updateQuantity(id, qty) {
    const item = this.#items.find(i => i.id === id);
    if (!item) return;

    const clamped = Math.max(0, Math.min(qty, MAX_QTY));

    if (clamped === 0) {
      this.removeItem(id);
      return;
    }

    item.qty = clamped;
    this.#save();
    this.#dispatch();
  }

  /**
   * Increment quantity by 1.
   * @param {string} id
   */
  incrementQty(id) {
    const item = this.#items.find(i => i.id === id);
    if (!item) return;
    this.updateQuantity(id, item.qty + 1);
  }

  /**
   * Decrement quantity by 1.
   * Removes item if it reaches 0.
   * @param {string} id
   */
  decrementQty(id) {
    const item = this.#items.find(i => i.id === id);
    if (!item) return;
    this.updateQuantity(id, item.qty - 1);
  }

  /**
   * Empty the cart entirely and clear promo.
   */
  clearCart() {
    this.#items     = [];
    this.#promoCode = null;
    this.#promoRate = 0;
    this.#save();
    this.#dispatch();
  }

  /**
   * Validate and apply a promo code.
   * @param {string} code
   * @returns {boolean} true if valid and applied
   */
  applyPromoCode(code) {
    if (!code || typeof code !== 'string') return false;

    const normalised = code.trim().toUpperCase();
    const rate = PROMO_CODES[normalised];

    if (rate === undefined) {
      return false;
    }

    this.#promoCode = normalised;
    this.#promoRate = rate;
    this.#save();
    this.#dispatch();
    return true;
  }

  /**
   * Remove any applied promo code.
   */
  removePromoCode() {
    this.#promoCode = null;
    this.#promoRate = 0;
    this.#save();
    this.#dispatch();
  }

  /**
   * Check if a product is in the cart.
   * @param {string} id
   * @returns {boolean}
   */
  hasItem(id) {
    return this.#items.some(i => i.id === id);
  }

  /**
   * Get the current quantity of a product in the cart.
   * @param {string} id
   * @returns {number} 0 if not in cart
   */
  getQty(id) {
    return this.#items.find(i => i.id === id)?.qty ?? 0;
  }

  /* ── Summary ──────────────────────────────────────────── */

  /**
   * Returns a structured summary object for rendering order summaries.
   * @returns {Object}
   */
  getSummary() {
    const s = this.subtotal;
    return {
      items:       this.items,
      itemCount:   this.itemCount,
      subtotal:    s,
      gst:         this.gst,
      deliveryFee: this.deliveryFee,
      discount:    this.discount,
      grandTotal:  this.grandTotal,
      promoCode:   this.promoCode,
      promoRate:   this.promoRate,
      hasPromo:    this.hasPromo,
      freeDelivery: s >= CONFIG.FREE_DELIVERY_ABOVE,
      amountToFreeDelivery: Math.max(0, CONFIG.FREE_DELIVERY_ABOVE - s),
      // formatted strings
      fmt: {
        subtotal:    formatPrice(s),
        gst:         formatPrice(this.gst),
        deliveryFee: this.deliveryFee === 0 ? 'FREE' : formatPrice(this.deliveryFee),
        discount:    formatPrice(this.discount),
        grandTotal:  formatPrice(this.grandTotal)
      }
    };
  }

  /* ── Private ──────────────────────────────────────────── */

  /**
   * Persist cart state to localStorage.
   */
  #save() {
    try {
      const state = {
        items:     this.#items,
        promoCode: this.#promoCode,
        promoRate: this.#promoRate
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('[CartManager] Could not save to localStorage:', err);
    }
  }

  /**
   * Load cart state from localStorage.
   */
  #load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;

      const state = JSON.parse(raw);

      if (Array.isArray(state.items)) {
        // Validate & sanitise each item
        this.#items = state.items
          .filter(i => i?.id && typeof i.price === 'number' && typeof i.qty === 'number')
          .map(i => ({
            id:    String(i.id),
            name:  String(i.name  || ''),
            price: Number(i.price),
            image: String(i.image || 'assets/images/ui/product-placeholder.jpg'),
            slug:  String(i.slug  || i.id),
            qty:   Math.min(Math.max(1, Math.floor(i.qty)), MAX_QTY)
          }));
      }

      if (typeof state.promoCode === 'string' && typeof state.promoRate === 'number') {
        // Re-validate promo on load (code may have been deactivated)
        const rate = PROMO_CODES[state.promoCode];
        if (rate !== undefined) {
          this.#promoCode = state.promoCode;
          this.#promoRate = rate;
        }
      }
    } catch (err) {
      console.warn('[CartManager] Could not load from localStorage:', err);
      this.#items     = [];
      this.#promoCode = null;
      this.#promoRate = 0;
    }
  }

  /**
   * Dispatch the custom "cart:updated" event on window.
   * All pages listen to this to sync UI.
   */
  #dispatch() {
    const summary = this.getSummary();
    window.dispatchEvent(new CustomEvent(EVENT_UPDATED, { detail: summary }));
  }
}

/* ── Singleton ────────────────────────────────────────────── */
var cart = new CartManager();
// EVENT_UPDATED, MAX_QTY, MIN_QTY already declared as const above
