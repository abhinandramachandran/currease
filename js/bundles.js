/* ============================================================
   CURREASE BY CARIL CO. — Bundles
   bundles.js — render bundle cards, add all products to cart
   ============================================================ */

document.addEventListener('DOMContentLoaded', function() {
  if (typeof initNavbar === 'function') initNavbar();
  
  var yr = document.getElementById('footer-year');
  if (yr) yr.textContent = new Date().getFullYear();

  renderBundles();
  if (typeof initScrollReveal === 'function') initScrollReveal();
});

/* ── Render ───────────────────────────────────────────────── */
function renderBundles() {
  var grid = document.getElementById('bundles-grid');
  if (!grid || typeof BUNDLES === 'undefined') return;

  grid.innerHTML = BUNDLES.map(function(bundle, i) {
    return buildBundleCard(bundle, i === 1);
  }).join('');

  grid.querySelectorAll('.bundle-add-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      addBundleToCart(btn.dataset.bundleId, btn);
    });
  });
}

/* ── Build card HTML ──────────────────────────────────────── */
function buildBundleCard(bundle, featured) {
  var products = [];
  if (typeof getProductById === 'function') {
    bundle.productIds.forEach(function(id) {
      var p = getProductById(id);
      if (p) products.push(p);
    });
  }

  var productListHTML = products.map(function(p) {
    return '<li>' + p.name + '</li>';
  }).join('');

  var savings = bundle.originalPrice - bundle.salePrice;
  var formattedSalePrice = typeof formatPrice === 'function' ? formatPrice(bundle.salePrice) : '₹' + bundle.salePrice;
  var formattedOrigPrice = typeof formatPrice === 'function' ? formatPrice(bundle.originalPrice) : '₹' + bundle.originalPrice;
  var formattedSavings = typeof formatPrice === 'function' ? formatPrice(savings) : '₹' + savings;

  return '<article class="bundle-card' + (featured ? ' bundle-card--featured' : '') + '" aria-label="' + bundle.name + '">' +
    '<span class="bundle-card__badge">' + bundle.badge + '</span>' +
    '<div class="bundle-card__header">' +
      '<h2 class="bundle-card__name">' + bundle.name + '</h2>' +
      '<p class="bundle-card__subtitle">' + bundle.subtitle + '</p>' +
    '</div>' +
    '<p class="bundle-card__desc">' + bundle.description + '</p>' +
    '<div class="bundle-card__includes">' +
      '<span class="bundle-card__includes-label">Includes ' + products.length + ' products</span>' +
      '<ul class="bundle-card__product-list" aria-label="Products included">' +
        productListHTML +
      '</ul>' +
    '</div>' +
    '<div class="bundle-card__pricing">' +
      '<span class="bundle-card__sale-price">' + formattedSalePrice + '</span>' +
      '<span class="bundle-card__original-price">' + formattedOrigPrice + '</span>' +
      '<span class="bundle-card__savings">Save ' + formattedSavings + '</span>' +
    '</div>' +
    '<div class="bundle-card__cta">' +
      '<button class="btn btn-primary btn-lg bundle-add-btn" data-bundle-id="' + bundle.id + '" aria-label="Add ' + bundle.name + ' to cart">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>' +
          '<path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>' +
        '</svg> Add Bundle to Cart' +
      '</button>' +
      '<div class="bundle-card__free-delivery">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">' +
          '<polyline points="20 6 9 17 4 12"/>' +
        '</svg> Free delivery included' +
      '</div>' +
    '</div>' +
  '</article>';
}

/* ── Add bundle to cart ───────────────────────────────────── */
function addBundleToCart(bundleId, btn) {
  var bundle = BUNDLES.find(function(b) { return b.id === bundleId; });
  if (!bundle) return;

  var products = [];
  if (typeof getProductById === 'function') {
    bundle.productIds.forEach(function(id) {
      var p = getProductById(id);
      if (p && p.inStock) products.push(p);
    });
  }

  if (!products.length) {
    if (typeof showToast === 'function') showToast('All products in this bundle are currently out of stock.', 'error');
    return;
  }

  if (typeof cart !== 'undefined') {
    products.forEach(function(p) { cart.addItem(p); });
  }

  if (typeof showToast === 'function') {
    showToast(bundle.name + ' added to cart! (' + products.length + ' items)', 'success');
  }

  var orig = btn.innerHTML;
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Bundle Added!';
  btn.disabled = true;
  setTimeout(function() { btn.innerHTML = orig; btn.disabled = false; }, 2200);
}
