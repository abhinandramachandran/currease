/* ============================================================
   CURREASE BY CARIL CO. — About Page (Plain Script)
   about.js — scroll reveals, stat counters
   ============================================================ */

document.addEventListener('DOMContentLoaded', function() {
  if (typeof initNavbar === 'function') initNavbar();
  
  var yr = document.getElementById('footer-year');
  if (yr) yr.textContent = new Date().getFullYear();

  if (typeof initScrollReveal === 'function') initScrollReveal();
  if (typeof initCounters === 'function') initCounters();
});
