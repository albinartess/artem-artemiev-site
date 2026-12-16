const toggle = document.querySelector('.menu-toggle');
const bar = document.querySelector('.topbar');
const closeMenu = () => toggle.setAttribute('aria-expanded', 'false');
toggle.hidden = false;
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) closeMenu();
});
document.addEventListener('focusin', event => {
  if (!bar.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    toggle.focus();
  }
});
matchMedia('(max-width: 960px)').addEventListener('change', closeMenu);
