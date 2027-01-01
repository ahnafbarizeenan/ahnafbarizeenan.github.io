/* Tracker demo size, shrinking headline and menu underline. No libraries. */
(function () {
  'use strict';

  /* Growing card: the tracker demo widens to the full row and back. Works
     with reduced motion too; it then simply switches size. */
  const grow = document.getElementById('terminal-grow');
  if (grow) {
    const feature = grow.closest('.work-feature');
    grow.hidden = false;
    grow.addEventListener('click', function () {
      function toggle() {
        const big = feature.classList.toggle('is-grown');
        grow.setAttribute('aria-pressed', String(big));
        grow.querySelector('.terminal-grow-label').textContent = big ? 'Shrink' : 'Expand';
      }
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !still) document.startViewTransition(toggle);
      else toggle();
    });
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function span(cls, text) {
    const s = document.createElement('span');
    if (cls) s.className = cls;
    if (text) s.textContent = text;
    return s;
  }

  /* Shrinking headline: scales down with scroll while the header takes the name */
  const title = document.querySelector('.hero-title');
  const header = document.querySelector('.site-header');
  if (title && header) {
    let waiting = false;
    const shrink = function () {
      waiting = false;
      const p = Math.min(1, Math.max(0, window.scrollY / (title.offsetTop + title.offsetHeight - header.offsetHeight)));
      title.style.setProperty('--shrink', (1 - p * 0.55).toFixed(3));
      header.classList.toggle('has-name', p >= 1);
    };
    window.addEventListener('scroll', function () {
      if (!waiting) { waiting = true; requestAnimationFrame(shrink); }
    }, { passive: true });
    shrink();
  }

  /* Tab glide: one underline slides between the menu links */
  const menu = document.querySelector('.nav-links');
  if (menu) {
    const glide = span('nav-glide');
    glide.setAttribute('aria-hidden', 'true');
    menu.parentNode.appendChild(glide);
    menu.parentNode.classList.add('has-glide');
    let hovered = null;
    const place = function () {
      const link = hovered || menu.querySelector('.is-active');
      glide.style.opacity = link ? 1 : 0;
      if (!link) return;
      const a = link.getBoundingClientRect(), b = menu.getBoundingClientRect();
      glide.style.transform = 'translateX(' + (a.left - b.left) + 'px) scaleX(' + a.width / 100 + ')';
    };
    menu.querySelectorAll('.nav-link').forEach(function (link) {
      const on = function () { hovered = link; place(); };
      const off = function () { hovered = null; place(); };
      link.addEventListener('pointerenter', on);
      link.addEventListener('pointerleave', off);
      link.addEventListener('focus', on);
      link.addEventListener('blur', off);
      new MutationObserver(place).observe(link, { attributes: true, attributeFilter: ['class'] });
    });
    window.addEventListener('resize', place);
    if (document.fonts) document.fonts.ready.then(place);
  }

})();
