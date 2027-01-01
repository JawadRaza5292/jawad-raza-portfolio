'use strict';
const input = document.getElementById('owner-password');
const toggle = document.querySelector('.password-toggle');
if (input && toggle) {
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const visible = input.type === 'password';
    input.type = visible ? 'text' : 'password';
    toggle.textContent = visible ? 'Hide' : 'Show';
    toggle.setAttribute('aria-pressed', String(visible));
  });
  input.form?.addEventListener('submit', () => {
    input.type = 'password';
    toggle.textContent = 'Show';
    toggle.setAttribute('aria-pressed', 'false');
  });
}
