/* ============================================================
   CURREASE BY CARIL CO. — Product Detail
   product.js — slug read, render, tabs, qty, cart, related
   (Plain script, no modules)
   ============================================================ */

var product  = null;
var quantity = 1;

/* ── Boot ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  if (typeof initNavbar === 'function') initNavbar();

  /* Footer year */
  var yr = document.getElementById('footer-year');
  if (yr) yr.textContent = new Date().getFullYear();

  var slug = new URLSearchParams(window.location.search).get('slug');
  product  = slug && typeof getProductBySlug === 'function' ? getProductBySlug(slug) : null;

  if (!product) {
    showNotFound();
    return;
  }

  renderProduct(product);
  renderTabs(product);
  renderRelated(product);
  setupInteractions(product);

  if (typeof initScrollReveal === 'function') initScrollReveal();
});

/* ══════════════════════════════════════════════════════════
   RENDER PRODUCT
   ══════════════════════════════════════════════════════════ */

function renderProduct(p) {
  document.title = p.name + ' — Currease by Caril Co.';
  var metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', p.shortDesc || p.description.slice(0, 160));

  var bcName = document.getElementById('breadcrumb-name');
  if (bcName) bcName.textContent = p.name;

  var mainImg = document.getElementById('gallery-main-img');
  if (mainImg) {
    mainImg.src = p.image;
    mainImg.alt = p.name;
  }

  var badgeEl = document.getElementById('gallery-badge');
  if (badgeEl && p.badge) {
    badgeEl.innerHTML = '<span class="badge badge-' + p.badge + '">' + p.badge.replace('-', ' ') + '</span>';
  }

  var catEl = document.getElementById('product-category');
  if (catEl) catEl.textContent = p.category.charAt(0).toUpperCase() + p.category.slice(1);

  var stockEl = document.getElementById('product-stock');
  if (stockEl) {
    stockEl.textContent = p.inStock ? 'In Stock' : 'Out of Stock';
    stockEl.className = 'product-info__stock ' + (p.inStock ? 'in-stock' : 'out-of-stock');
  }

  var nameEl = document.getElementById('product-name');
  if (nameEl) nameEl.textContent = p.name;

  var shortEl = document.getElementById('product-short-desc');
  if (shortEl) shortEl.textContent = p.shortDesc || '';

  var specsEl = document.getElementById('product-specs');
  if (specsEl) {
    var specs = [
      { label: 'Net Weight',   value: p.netWeight   || '200 g' },
      { label: 'Shelf Life',   value: p.shelfLife   || '18 months' },
      { label: 'Serves',       value: p.servings    || '2–3 persons' },
    ];
    specsEl.innerHTML = specs.map(function(s) {
      return '<div class="product-spec">' +
               '<span class="product-spec__label">' + s.label + '</span>' +
               '<span class="product-spec__value">' + s.value + '</span>' +
             '</div>';
    }).join('');
  }

  var priceEl = document.getElementById('product-price');
  if (priceEl) priceEl.textContent = typeof formatPrice === 'function' ? formatPrice(p.price) : '₹' + p.price;

  var actionsIn  = document.getElementById('product-actions-instock');
  var actionsOos = document.getElementById('product-actions-oos');

  if (p.inStock) {
    if (actionsIn)  actionsIn.removeAttribute('hidden');
    if (actionsOos) actionsOos.setAttribute('hidden', '');
  } else {
    if (actionsIn)  actionsIn.setAttribute('hidden', '');
    if (actionsOos) actionsOos.removeAttribute('hidden');
  }

  var skel = document.getElementById('product-skeleton');
  if (skel) skel.setAttribute('hidden', '');
  
  var content = document.getElementById('product-content');
  if (content) {
    content.removeAttribute('hidden');
    content.style.animation = 'fadeIn 0.4s ease';
  }

  var tabsSec = document.getElementById('product-tabs-section');
  if (tabsSec) tabsSec.removeAttribute('hidden');
  
  var relSec = document.getElementById('related-section');
  if (relSec) relSec.removeAttribute('hidden');
}

/* ══════════════════════════════════════════════════════════
   TABS
   ══════════════════════════════════════════════════════════ */

function renderTabs(p) {
  renderIngredients(p);
  renderCookSteps(p);
  renderServing(p);
  setupTabs();
}

function renderIngredients(p) {
  var list = document.getElementById('ingredients-list');
  if (!list || !p.ingredients || !p.ingredients.length) return;

  list.innerHTML = p.ingredients.map(function(ing) {
    return '<li>' + ing + '</li>';
  }).join('');
}

function renderCookSteps(p) {
  var ol = document.getElementById('cook-steps');
  if (!ol || !p.howToCook || !p.howToCook.length) return;

  ol.innerHTML = p.howToCook.map(function(step) {
    return '<li><p>' + step + '</p></li>';
  }).join('');
}

function renderServing(p) {
  var el = document.getElementById('serving-content');
  if (!el) return;

  var text = p.servingSuggestion || 'Serve hot and enjoy the authentic taste of Kerala.';
  el.innerHTML = '<p>' + text + '</p>';
}

function setupTabs() {
  var tabs   = document.querySelectorAll('.product-tab');
  var panels = document.querySelectorAll('.product-tab-panel');

  tabs.forEach(function(tab) {
    tab.addEventListener('click', function() {
      tabs.forEach(function(t) {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(function(p) {
        p.classList.remove('active');
        p.setAttribute('hidden', '');
      });

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      var panelId = tab.getAttribute('aria-controls');
      var panel   = document.getElementById(panelId);
      if (panel) {
        panel.classList.add('active');
        panel.removeAttribute('hidden');
      }
    });
  });
}

/* ══════════════════════════════════════════════════════════
   RELATED PRODUCTS
   ══════════════════════════════════════════════════════════ */

function renderRelated(p) {
  var grid = document.getElementById('related-grid');
  if (!grid) return;

  var related = typeof getRelatedProducts === 'function' ? getRelatedProducts(p, 3) : [];
  if (!related.length) {
    var relSec = document.getElementById('related-section');
    if (relSec) relSec.setAttribute('hidden', '');
    return;
  }

  grid.innerHTML = related.map(function(rp, i) {
    var price = typeof formatPrice === 'function' ? formatPrice(rp.price) : '₹' + rp.price;
    var badgeHTML = rp.badge
      ? '<div class="product-card__badge"><span class="badge badge-' + rp.badge + '">' + rp.badge.replace('-', ' ') + '</span></div>'
      : '';
    var quickView = rp.inStock
      ? '<div class="product-card__quick-view"><button class="btn btn-ghost btn-sm related-quick-view" data-id="' + rp.id + '" aria-label="Quick view ' + rp.name + '">Quick View</button></div>'
      : '';
    var addBtn = rp.inStock
      ? '<button class="btn btn-primary btn-sm related-add-cart" data-id="' + rp.id + '" aria-label="Add ' + rp.name + ' to cart">Add to Cart</button>'
      : '<button class="btn btn-ghost btn-sm" disabled>Out of Stock</button>';

    return '<article class="product-card reveal reveal-delay-' + (i + 1) + '" data-slug="' + rp.slug + '" tabindex="0" aria-label="' + rp.name + ', ' + price + '">' +
      '<div class="product-card__image-wrap">' +
        '<img src="' + rp.image + '" alt="' + rp.name + '" width="360" height="360" loading="lazy" onerror="this.src=\'assets/images/ui/product-placeholder.jpg\'" />' +
        badgeHTML +
        quickView +
      '</div>' +
      '<div class="product-card__body">' +
        '<h3 class="product-card__name">' + rp.name + '</h3>' +
        '<p class="product-card__desc">' + rp.shortDesc + '</p>' +
        '<div class="product-card__footer">' +
          '<span class="product-card__price">' + price + '<span> / pouch</span></span>' +
          addBtn +
        '</div>' +
      '</div>' +
    '</article>';
  }).join('');

  grid.querySelectorAll('.related-add-cart').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      var rp = PRODUCTS.find(function(p2) { return p2.id === btn.dataset.id; });
      if (!rp) return;
      if (typeof cart !== 'undefined') cart.addItem(rp);
      if (typeof showToast === 'function') showToast(rp.name + ' added to cart!');
      var orig = btn.textContent;
      btn.textContent = '✓ Added';
      btn.disabled = true;
      setTimeout(function() { btn.textContent = orig; btn.disabled = false; }, 1500);
    });
  });

  grid.querySelectorAll('.related-quick-view').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      var rp = PRODUCTS.find(function(p2) { return p2.id === btn.dataset.id; });
      if (rp && typeof openQuickView === 'function') openQuickView(rp);
    });
  });

  grid.querySelectorAll('.product-card').forEach(function(card) {
    card.addEventListener('click', function(e) {
      if (e.target.closest('button')) return;
      window.location.href = 'product.html?slug=' + card.dataset.slug;
    });
    card.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.location.href = 'product.html?slug=' + card.dataset.slug;
      }
    });
  });
}

/* ══════════════════════════════════════════════════════════
   INTERACTIONS
   ══════════════════════════════════════════════════════════ */

function setupInteractions(p) {
  setupQtyStepper();
  if (p.inStock) {
    setupAddToCart(p);
  } else {
    setupNotifyMe(p);
  }
}

function setupQtyStepper() {
  var decBtn = document.getElementById('qty-dec');
  var incBtn = document.getElementById('qty-inc');
  var input  = document.getElementById('qty-stepper-input');

  if (!decBtn || !incBtn || !input) return;

  var minQty = typeof MIN_QTY !== 'undefined' ? MIN_QTY : 1;
  var maxQty = typeof MAX_QTY !== 'undefined' ? MAX_QTY : 20;

  function updateQty(n) {
    quantity = Math.min(Math.max(n, minQty), maxQty);
    input.value = quantity;
    decBtn.disabled = quantity <= minQty;
    incBtn.disabled = quantity >= maxQty;
    input.setAttribute('aria-label', 'Quantity: ' + quantity);
  }

  updateQty(1);

  decBtn.addEventListener('click', function() { updateQty(quantity - 1); });
  incBtn.addEventListener('click', function() { updateQty(quantity + 1); });

  input.addEventListener('change', function() {
    var val = parseInt(input.value, 10);
    updateQty(isNaN(val) ? 1 : val);
  });
}

function setupAddToCart(p) {
  var btn = document.getElementById('add-to-cart-btn');
  if (!btn) return;

  btn.addEventListener('click', function() {
    for (var i = 0; i < quantity; i++) {
      if (typeof cart !== 'undefined') cart.addItem(p);
    }

    var label = quantity > 1
      ? quantity + ' × ' + p.name + ' added to cart!'
      : p.name + ' added to cart!';

    if (typeof showToast === 'function') showToast(label);

    var origContent = btn.innerHTML;
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Added to Cart!';
    btn.disabled = true;

    setTimeout(function() {
      btn.innerHTML = origContent;
      btn.disabled  = false;
    }, 2000);
  });
}

function setupNotifyMe(p) {
  var btn      = document.getElementById('notify-btn');
  var emailIn  = document.getElementById('notify-email');
  var errorEl  = document.getElementById('notify-email-error');
  if (!btn || !emailIn) return;

  btn.addEventListener('click', function() {
    var email = emailIn.value.trim();
    var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!valid) {
      emailIn.classList.add('error');
      if (errorEl) {
        errorEl.textContent = 'Please enter a valid email address.';
        errorEl.classList.add('visible');
      }
      emailIn.focus();
      return;
    }

    emailIn.classList.remove('error');
    if (errorEl) { errorEl.textContent = ''; errorEl.classList.remove('visible'); }

    btn.textContent = 'Registered!';
    btn.disabled    = true;
    emailIn.disabled = true;

    if (typeof showToast === 'function') {
      showToast('We\'ll notify ' + email + ' when ' + (p ? p.name : 'product') + ' is back in stock.', 'success');
    }
  });

  emailIn.addEventListener('input', function() {
    if (emailIn.classList.contains('error')) {
      emailIn.classList.remove('error');
      if (errorEl) { errorEl.textContent = ''; errorEl.classList.remove('visible'); }
    }
  });
}

function showNotFound() {
  document.title = 'Product Not Found — Currease by Caril Co.';
  var skel = document.getElementById('product-skeleton');
  if (skel) skel.setAttribute('hidden', '');
  var content = document.getElementById('product-content');
  if (content) content.setAttribute('hidden', '');
  var nf = document.getElementById('product-not-found');
  if (nf) nf.removeAttribute('hidden');
}
