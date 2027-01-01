/* Theme choice, and closing the phone menu after a tap. The browser opens both menus. */
(function () {
  'use strict';
  const root = document.documentElement;
  const themes = document.getElementById('theme-menu');
  const current = themes.querySelector('[value="' + root.dataset.theme + '"]');
  if (current) current.checked = true;
  themes.addEventListener('change', function (e) {
    root.dataset.theme = e.target.value;
    try { localStorage.setItem('abz-theme', e.target.value); } catch (err) {}
  });

  const nav = document.getElementById('nav-links');
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) nav.hidePopover(); });
})();
