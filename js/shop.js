/* ============================================================
   CURREASE BY CARIL CO. — Shop Page (plain script, no modules)
   Uses globals: PRODUCTS, filterProducts, sortProducts,
                 formatPrice, cart, showToast, openQuickView,
                 initScrollReveal, initNavbar
   ============================================================ */

var currentCategory = 'all';
var currentSort     = 'default';

/* ── Boot ──────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  if (typeof initNavbar === 'function') initNavbar();

  var yr = document.getElementById('footer-year');
  if (yr) yr.textContent = new Date().getFullYear();

  readUrlParams();
  setupToolbar();
  renderGrid();

  if (typeof initScrollReveal === 'function') initScrollReveal();
});

/* ── Read URL params ───────────────────────────────────────── */
function readUrlParams() {
  var params   = new URLSearchParams(window.location.search);
  var category = params.get('category');
  if (category) {
    var valid = ['all','chicken','beef','seafood','pork','mutton','duck','egg'];
    if (valid.indexOf(category) !== -1) currentCategory = category;
  }
}

/* ── Toolbar ────────────────────────────────────────────────── */
function setupToolbar() {
  var tabs = document.querySelectorAll('.shop-tab');

  tabs.forEach(function (tab) {
    if (tab.dataset.category === currentCategory) {
      tabs.forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
    }
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      currentCategory = tab.dataset.category;
      renderGrid();
      var url = new URL(window.location.href);
      if (currentCategory === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', currentCategory);
      history.replaceState(null, '', url.toString());
    });
  });

  var sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', function () { currentSort = sortSelect.value; renderGrid(); });
  }

  var resetBtn = document.getElementById('reset-filters-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      currentCategory = 'all';
      currentSort     = 'default';
      tabs.forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
      var allTab = document.querySelector('.shop-tab[data-category="all"]');
      if (allTab) { allTab.classList.add('active'); allTab.setAttribute('aria-selected','true'); }
      if (sortSelect) sortSelect.value = 'default';
      var si = document.getElementById('shop-search');
      var cb = document.getElementById('shop-search-clear');
      if (si) si.value = '';
      if (cb) cb.hidden = true;
      renderGrid();
    });
  }

  /* ── Search ──────────────────────────────────────────────── */
  var searchInput = document.getElementById('shop-search');
  var clearBtn    = document.getElementById('shop-search-clear');

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      if (clearBtn) clearBtn.hidden = !searchInput.value;
      renderGrid();
    });
    searchInput.addEventListener('search', function () {
      if (clearBtn) clearBtn.hidden = !searchInput.value;
      renderGrid();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      if (searchInput) searchInput.value = '';
      clearBtn.hidden = true;
      if (searchInput) searchInput.focus();
      renderGrid();
    });
  }
}

/* ── Render grid ────────────────────────────────────────────── */
function renderGrid() {
  var grid       = document.getElementById('product-grid');
  var emptyState = document.getElementById('shop-empty');
  var resultNum  = document.getElementById('result-num');
  if (!grid) return;

  if (typeof PRODUCTS === 'undefined') {
    console.error('[shop.js] PRODUCTS not loaded — check data.js script tag');
    return;
  }

  var products = typeof filterProducts === 'function'
    ? filterProducts(currentCategory)
    : PRODUCTS.slice();

  /* Apply search filter */
  var searchInput = document.getElementById('shop-search');
  var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  if (query) {
    products = products.filter(function (p) {
      var priceStr = typeof formatPrice === 'function' ? formatPrice(p.price) : String(p.price);
      return (
        p.name.toLowerCase().indexOf(query) !== -1 ||
        (p.category  && p.category.toLowerCase().indexOf(query)  !== -1) ||
        (p.shortDesc && p.shortDesc.toLowerCase().indexOf(query) !== -1) ||
        priceStr.toLowerCase().indexOf(query) !== -1
      );
    });
  }

  if (typeof sortProducts === 'function') products = sortProducts(products, currentSort);

  if (resultNum) resultNum.textContent = products.length;

  if (products.length === 0) {
    grid.innerHTML = '';
    if (emptyState) { emptyState.hidden = false; emptyState.removeAttribute('aria-hidden'); }
    return;
  }

  if (emptyState) { emptyState.hidden = true; emptyState.setAttribute('aria-hidden', 'true'); }

  grid.innerHTML = '';
  requestAnimationFrame(function () {
    grid.innerHTML = products.map(function (p, i) { return buildCard(p, i); }).join('');
    wireCards(grid, products);
    if (typeof initScrollReveal === 'function') initScrollReveal();
  });
}

/* ── Build card HTML ────────────────────────────────────────── */
function buildCard(product, index) {
  var price = typeof formatPrice === 'function' ? formatPrice(product.price) : '₹' + product.price;

  var badgeHTML  = product.badge ? '<div class="product-card__badge"><span class="badge badge-' + product.badge + '">' + product.badge.replace('-', ' ') + '</span></div>' : '';
  var outOfStock = !product.inStock ? '<div class="product-card__badge"><span class="badge badge-out-of-stock">Out of Stock</span></div>' : '';
  var actionBtn  = product.inStock
    ? '<button class="btn btn-primary btn-sm add-to-cart-btn" data-id="' + product.id + '" aria-label="Add ' + product.name + ' to cart">Add to Cart</button>'
    : '<button class="btn btn-ghost btn-sm" disabled aria-disabled="true">Out of Stock</button>';
  var quickView  = product.inStock
    ? '<div class="product-card__quick-view"><button class="btn btn-ghost btn-sm quick-view-btn" data-id="' + product.id + '" aria-label="Quick view ' + product.name + '">Quick View</button></div>'
    : '';

  return '<article class="product-card reveal' + (!product.inStock ? ' out-of-stock' : '') + '" data-slug="' + product.slug + '" aria-label="' + product.name + ' — ' + price + '" tabindex="0" role="article">' +
    '<div class="product-card__image-wrap">' +
      '<img src="' + product.image + '" alt="' + product.name + '" width="360" height="360" loading="' + (index < 4 ? 'eager' : 'lazy') + '" onerror="this.src=\'assets/images/ui/product-placeholder.jpg\'" />' +
      (product.badge ? badgeHTML : '') + (!product.inStock ? outOfStock : '') + quickView +
    '</div>' +
    '<div class="product-card__body">' +
      '<h3 class="product-card__name">' + product.name + '</h3>' +
      '<p class="product-card__desc">' + product.shortDesc + '</p>' +
      '<div class="product-card__footer">' +
        '<span class="product-card__price">' + price + '<span> / pouch</span></span>' + actionBtn +
      '</div>' +
    '</div>' +
  '</article>';
}

/* ── Wire card events ───────────────────────────────────────── */
function wireCards(container, products) {
  container.querySelectorAll('.add-to-cart-btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var product = products.find(function (p) { return p.id === btn.dataset.id; });
      if (!product) return;
      if (typeof cart !== 'undefined') cart.addItem(product);
      if (typeof showToast === 'function') showToast(product.name + ' added to cart!');
      var orig = btn.textContent;
      btn.textContent = '✓ Added';
      btn.disabled = true;
      setTimeout(function () { btn.textContent = orig; btn.disabled = false; }, 1500);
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
    card.addEventListener('click', function (e) {
      if (e.target.closest('button')) return;
      window.location.href = 'product.html?slug=' + card.dataset.slug;
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.location.href = 'product.html?slug=' + card.dataset.slug;
      }
    });
  });
}
