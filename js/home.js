/* ============================================================
   CURREASE BY CARIL CO. — Home Page (plain script, no modules)
   Works on file:// AND localhost — no import/export
   ============================================================ */

var FEATURED_IDS = [
  'chicken-roast',
  'beef-roast',
  'fish-curry',
  'prawn-masala',
];

/* ── Boot ──────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  // Navbar is now static HTML — just init the JS behaviour
  if (typeof initNavbar === 'function') initNavbar();

  // Frame animation (scrollFrames.js loaded before this)
  if (typeof window.initScrollFrameAnimation === 'function') {
    window.initScrollFrameAnimation();
  }

  renderFeaturedProducts();

  if (typeof initScrollReveal === 'function') initScrollReveal();
  if (typeof initCounters    === 'function') initCounters();

  // Footer year
  var yr = document.getElementById('footer-year');
  if (yr) yr.textContent = new Date().getFullYear();
});

/* ── Featured Products ──────────────────────────────────────── */
function renderFeaturedProducts() {
  var grid = document.getElementById('featured-grid');
  if (!grid || typeof PRODUCTS === 'undefined') return;

  var featured = FEATURED_IDS
    .map(function (id) { return PRODUCTS.find(function (p) { return p.id === id; }); })
    .filter(Boolean);

  grid.innerHTML = featured.map(function (p, i) { return buildProductCard(p, i); }).join('');
  wireProductCards(grid, featured);
}

function buildProductCard(product, index) {
  var badgeHTML = product.badge
    ? '<div class="product-card__badge"><span class="badge badge-' + product.badge + '">' + product.badge.replace('-', ' ') + '</span></div>'
    : '';

  var stockBtn = product.inStock
    ? '<button class="btn btn-primary btn-sm add-to-cart-btn" data-id="' + product.id + '" aria-label="Add ' + product.name + ' to cart">Add to Cart</button>'
    : '<button class="btn btn-ghost btn-sm" disabled>Out of Stock</button>';

  var loadAttr = index < 2 ? 'eager' : 'lazy';

  return '<article class="product-card reveal reveal-delay-' + Math.min(index + 1, 5) + '" data-slug="' + product.slug + '" aria-label="' + product.name + '">' +
    '<div class="product-card__image-wrap">' +
      '<img src="' + product.image + '" alt="' + product.name + '" width="400" height="300" loading="' + loadAttr + '" onerror="this.src=\'assets/images/ui/product-placeholder.jpg\'" />' +
      badgeHTML +
      '<div class="product-card__quick-view">' +
        '<button class="btn btn-ghost btn-sm quick-view-btn" data-id="' + product.id + '" aria-label="Quick view ' + product.name + '">Quick View</button>' +
      '</div>' +
    '</div>' +
    '<div class="product-card__body">' +
      '<h3 class="product-card__name">' + product.name + '</h3>' +
      '<p class="product-card__desc">' + product.shortDesc + '</p>' +
      '<div class="product-card__footer">' +
        '<span class="product-card__price">' + (typeof formatPrice === 'function' ? formatPrice(product.price) : '₹' + product.price) + '<span>/ pouch</span></span>' +
        stockBtn +
      '</div>' +
    '</div>' +
  '</article>';
}

function wireProductCards(container, products) {
  container.querySelectorAll('.add-to-cart-btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var product = products.find(function (p) { return p.id === btn.dataset.id; });
      if (!product) return;
      if (typeof cart !== 'undefined') cart.addItem(product);
      if (typeof showToast === 'function') showToast(product.name + ' added to cart!');
      btn.textContent = '✓ Added';
      btn.disabled = true;
      setTimeout(function () { btn.textContent = 'Add to Cart'; btn.disabled = false; }, 1500);
    });
  });

  container.querySelectorAll('.quick-view-btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var product = products.find(function (p) { return p.id === btn.dataset.id; });
      if (product && typeof openQuickView === 'function') openQuickView(product);
    });
  });

  container.querySelectorAll('.product-card').forEach(function (card) {
    card.setAttribute('tabindex', '0');
    card.addEventListener('click', function (e) {
      if (e.target.closest('button')) return;
      window.location.href = 'product.html?slug=' + card.dataset.slug;
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') window.location.href = 'product.html?slug=' + card.dataset.slug;
    });
  });
}
