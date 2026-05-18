/* ============================================================
   CURREASE BY CARIL CO. — Our Story
   our-story.js
   ============================================================ */

import { loadNavbar }       from './navbar.js';
import { initScrollReveal } from './ui.js';

async function init() {
  await Promise.all([loadNavbar(), loadFooter()]);
  initScrollReveal();
}

async function loadFooter() {
  try {
    const res  = await fetch('components/footer.html');
    const html = await res.text();
    const el   = document.getElementById('footer-placeholder');
    if (el) el.outerHTML = html;
  } catch (e) {
    console.warn('[our-story.js] Footer load failed:', e);
  }
}

init().catch(console.error);
