/* ============================================================
   CURREASE BY CARIL CO. — Contact
   contact.js — form validation and submit
   ============================================================ */

import { loadNavbar }       from './navbar.js';
import { initScrollReveal,
         showToast }        from './ui.js';

async function init() {
  await Promise.all([loadNavbar(), loadFooter()]);
  setupForm();
  initScrollReveal();
}

async function loadFooter() {
  try {
    const res  = await fetch('components/footer.html');
    const html = await res.text();
    const el   = document.getElementById('footer-placeholder');
    if (el) el.outerHTML = html;
  } catch (e) {
    console.warn('[contact.js] Footer load failed:', e);
  }
}

/* ── Form ─────────────────────────────────────────────────── */
function setupForm() {
  const form      = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit-btn');
  const successEl = document.getElementById('contact-success');
  if (!form) return;

  // Real-time validation on blur
  ['contact-name', 'contact-email', 'contact-message'].forEach(id => {
    const field = document.getElementById(id);
    field?.addEventListener('blur',  () => validateField(field));
    field?.addEventListener('input', () => {
      if (field.classList.contains('error')) validateField(field);
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    const nameField    = document.getElementById('contact-name');
    const emailField   = document.getElementById('contact-email');
    const messageField = document.getElementById('contact-message');

    const nameOk    = validateField(nameField);
    const emailOk   = validateField(emailField);
    const messageOk = validateField(messageField);

    if (!nameOk || !emailOk || !messageOk) {
      showToast('Please fix the errors and try again.', 'error');
      const firstError = form.querySelector('.form-input.error, .form-textarea.error');
      firstError?.focus();
      return;
    }

    // Simulate send
    submitBtn.disabled   = true;
    submitBtn.textContent = 'Sending…';

    setTimeout(() => {
      // Show success state
      form.querySelectorAll('.form-group').forEach(g => g.style.display = 'none');
      if (submitBtn) submitBtn.style.display = 'none';
      if (successEl) successEl.removeAttribute('hidden');

      showToast('Message sent! We\'ll be in touch.', 'success');
    }, 900);
  });
}

function validateField(field) {
  if (!field) return true;
  const id    = field.id;
  const value = field.value.trim();
  let   error = '';

  if (id === 'contact-name') {
    if (!value)        error = 'Please enter your name.';
    else if (value.length < 2) error = 'Name must be at least 2 characters.';
  } else if (id === 'contact-email') {
    if (!value)        error = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Please enter a valid email address.';
  } else if (id === 'contact-message') {
    if (!value)        error = 'Please enter your message.';
    else if (value.length < 10) error = 'Message must be at least 10 characters.';
  }

  const errorEl = document.getElementById(`${id}-error`);
  if (errorEl) { errorEl.textContent = error; errorEl.classList.toggle('visible', !!error); }
  field.classList.toggle('error', !!error);
  return !error;
}

init().catch(console.error);
