/* ============================================================
   CURREASE BY CARIL CO. — Recipes
   recipes.js — filter, render, watch links
   ============================================================ */

import { loadNavbar }       from './navbar.js';
import { initScrollReveal } from './ui.js';
import { RECIPES }          from './data.js';

let currentCategory = 'all';

async function init() {
  await Promise.all([loadNavbar(), loadFooter()]);
  setupFilter();
  renderRecipes();
  initScrollReveal();
}

async function loadFooter() {
  try {
    const res  = await fetch('components/footer.html');
    const html = await res.text();
    const el   = document.getElementById('footer-placeholder');
    if (el) el.outerHTML = html;
  } catch (e) {
    console.warn('[recipes.js] Footer load failed:', e);
  }
}

/* ── Filter ───────────────────────────────────────────────── */
function setupFilter() {
  const tabs     = document.querySelectorAll('.shop-tab');
  const resetBtn = document.getElementById('recipes-reset-btn');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      currentCategory = tab.dataset.category;
      renderRecipes();
    });
  });

  resetBtn?.addEventListener('click', () => {
    currentCategory = 'all';
    tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
    const allTab = document.querySelector('.shop-tab[data-category="all"]');
    if (allTab) { allTab.classList.add('active'); allTab.setAttribute('aria-selected','true'); }
    renderRecipes();
  });
}

/* ── Render ───────────────────────────────────────────────── */
function renderRecipes() {
  const grid     = document.getElementById('recipes-grid');
  const emptyEl  = document.getElementById('recipes-empty');
  if (!grid) return;

  const filtered = currentCategory === 'all'
    ? RECIPES
    : RECIPES.filter(r => r.category === currentCategory);

  if (!filtered.length) {
    grid.innerHTML = '';
    if (emptyEl) { emptyEl.hidden = false; emptyEl.removeAttribute('aria-hidden'); }
    return;
  }

  if (emptyEl) { emptyEl.hidden = true; emptyEl.setAttribute('aria-hidden','true'); }

  grid.innerHTML = '';
  requestAnimationFrame(() => {
    grid.innerHTML = filtered.map((r, i) => buildCard(r, i)).join('');
  });
}

function buildCard(recipe, index) {
  const catLabel = recipe.category.charAt(0).toUpperCase() + recipe.category.slice(1);

  return `
    <article
      class="recipe-card"
      aria-label="${recipe.name}"
      style="animation-delay:${index * 0.05}s"
    >
      <div class="recipe-card__thumb">
        <img
          src="${recipe.thumbnail}"
          alt="${recipe.name} recipe thumbnail"
          width="480"
          height="270"
          loading="${index < 4 ? 'eager' : 'lazy'}"
          onerror="this.src='assets/images/ui/recipe-placeholder.jpg'"
        />
        <div class="recipe-card__cat-badge">${catLabel}</div>
        <div class="recipe-card__play" aria-hidden="true">
          <div class="recipe-card__play-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </div>
        </div>
      </div>
      <div class="recipe-card__body">
        <h3 class="recipe-card__name">${recipe.name}</h3>
        <p class="recipe-card__desc">${recipe.description}</p>
        <div class="recipe-card__meta">
          <span class="recipe-card__meta-item">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            ${recipe.duration}
          </span>
          <span class="recipe-card__meta-item">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            ${recipe.difficulty}
          </span>
          <a
            href="${recipe.youtubeUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="recipe-card__watch-btn"
            aria-label="Watch ${recipe.name} recipe on YouTube"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            Watch
          </a>
        </div>
      </div>
    </article>
  `;
}

init().catch(console.error);
