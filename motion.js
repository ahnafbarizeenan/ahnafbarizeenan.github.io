/* Motion layer: original effects, no libraries. Must load before script.js,
   which observes the .reveal elements prepared here. */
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

  const $$ = function (sel) { return Array.from(document.querySelectorAll(sel)); };
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Wrap each word of an element, keeping spaces and nested tags as they are */
  function splitWords(el, wrap) {
    let i = 0;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        frag.appendChild(part.trim() ? wrap(part, i++) : document.createTextNode(part));
      });
      node.replaceWith(frag);
    });
  }

  function span(cls, text) {
    const s = document.createElement('span');
    if (cls) s.className = cls;
    if (text) s.textContent = text;
    return s;
  }

  /* 1. Rows and columns reveal individually instead of as one block */
  $$('.ledger.reveal, .record-stats.reveal, .pillars.reveal').forEach(function (group) {
    group.classList.remove('reveal');
    const sideBySide = !group.classList.contains('ledger');
    Array.from(group.children).forEach(function (child, i) {
      child.classList.add('reveal', 'stagger');
      if (sideBySide) child.style.setProperty('--delay', i * 110 + 'ms');
    });
  });

  /* 2. Closing headline rises word by word */
  $$('.connect-heading').forEach(function (el) {
    splitWords(el, function (word, i) {
      const mask = span('rise');
      const inner = span('', word);
      inner.style.setProperty('--i', i);
      mask.appendChild(inner);
      return mask;
    });
  });

  /* 3. About statement inks in with scroll */
  const statement = document.querySelector('.pull-statement');
  const words = [];
  if (statement) {
    splitWords(statement, function (word) {
      const s = span('ink-word', word);
      words.push(s);
      return s;
    });
  }
  function inkStatement() {
    const box = statement.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = (vh * 0.88 - box.top) / (vh * 0.45);
    words.forEach(function (w, i) {
      const v = Math.min(1, Math.max(0.22, p * (words.length + 4) - i));
      w.style.setProperty('--ink-in', v.toFixed(2));
    });
  }
  let queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; inkStatement(); });
  }
  if (words.length) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    inkStatement();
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

  /* Grey shapes: the hero picture holds a placeholder until it has loaded */
  const photo = document.querySelector('.hero-frame img');
  if (photo && !photo.complete) {
    const box = photo.parentNode;
    box.classList.add('is-loading');
    const done = function () { box.classList.remove('is-loading'); };
    photo.addEventListener('load', done);
    photo.addEventListener('error', done);
  }

  /* 4. Pointer effects */
  const pointer = { x: -9999, y: -9999 };
  if (mouse) {
    $$('.ledger-row, .record-row').forEach(function (row) {
      row.addEventListener('pointermove', function (e) {
        const r = row.getBoundingClientRect();
        row.style.setProperty('--mx', e.clientX - r.left + 'px');
        row.style.setProperty('--my', e.clientY - r.top + 'px');
      });
    });

    $$('.btn-primary').forEach(function (btn) {
      btn.classList.add('is-magnetic');
      btn.addEventListener('pointermove', function (e) {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5) * 10 + 'px');
        btn.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5) * 8 + 'px');
      });
      btn.addEventListener('pointerleave', function () {
        btn.style.setProperty('--tx', '0px');
        btn.style.setProperty('--ty', '0px');
      });
    });

    const visual = document.querySelector('.hero-visual');
    const frame = document.querySelector('.hero-frame');
    if (visual && frame) {
      visual.addEventListener('pointermove', function (e) {
        const r = visual.getBoundingClientRect();
        frame.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 7 + 'deg');
        frame.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 7 + 'deg');
      });
      visual.addEventListener('pointerleave', function () {
        frame.style.setProperty('--rx', '0deg');
        frame.style.setProperty('--ry', '0deg');
      });
    }
  }

  /* 5. Ledger lines behind the hero: they ripple on load and bend round the
        pointer, then the loop stops until the pointer moves again. */
  const hero = document.querySelector('.hero');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!hero || !ctx) return;
  canvas.className = 'hero-lines';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);

  const GAP = 34;
  let w = 0, h = 0, pull = 0, wantPull = 0, start = performance.now(), raf = 0, stroke = '';

  function readTheme() {
    stroke = getComputedStyle(document.documentElement).getPropertyValue('--rule').trim();
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wake();
  }
  function frameLoop(now) {
    raf = 0;
    const t = (now - start) / 1000;
    const wave = Math.max(0, 1 - t / 3.5);
    pull += (wantPull - pull) * 0.1;
    if (Math.abs(wantPull - pull) < 0.01) pull = wantPull;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = stroke;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = GAP; y < h; y += GAP) {
      for (let x = 0; x <= w + 12; x += 12) {
        const dx = x - pointer.x, dy = y - pointer.y;
        const bump = pull ? Math.exp(-(dx * dx + dy * dy) / 16000) * 20 * pull * (dy < 0 ? -1 : 1) : 0;
        const yy = y + Math.sin(x * 0.011 + y * 0.02 + t * 2.2) * 11 * wave * wave + bump;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
    }
    ctx.stroke();
    if (wave > 0 || pull !== wantPull) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frameLoop); }

  readTheme();
  resize();
  new ResizeObserver(resize).observe(hero);
  new MutationObserver(function () { readTheme(); wake(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if (mouse) {
    hero.addEventListener('pointermove', function (e) {
      const r = hero.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      wantPull = 1;
      wake();
    });
    hero.addEventListener('pointerleave', function () { wantPull = 0; wake(); });
  }
})();
