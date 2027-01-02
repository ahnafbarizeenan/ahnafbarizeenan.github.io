/* The opening. The first screen is a book cover that turns as you scroll. Under it are eight sample
   invoices and a game: spot the pairs that look paid twice. The rules in checker.js decide who is right.
   Keep scrolling, or press the button, and the tool sorts the pairs itself.
   With reduced motion nothing moves with the scrollbar, and the game is played on a plain grid. */
(function () {
  'use strict';
  const clamp = function (x) { return Math.min(1, Math.max(0, x)); };
  const part = function (p, from, to) { return clamp((p - from) / (to - from)); };
  const ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const mix = function (a, b, t) { return a + (b - a) * t; };

  const scene = document.getElementById('scene');
  const stage = scene.querySelector('.scene-stage');
  const words = scene.querySelector('.scene-words');
  const slips = Array.from(scene.querySelectorAll('.slip'));
  const whys = Array.from(scene.querySelectorAll('.why'));
  const status = document.getElementById('scene-status');
  const ending = document.getElementById('scene-end');
  const solve = document.getElementById('scene-solve');
  const solveLabel = Array.from(solve.querySelectorAll('*')).reverse().find(function (e) { return e.textContent.trim(); }) || solve;
  const cover = document.getElementById('cover');
  const root = document.documentElement;
  let live = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ORDER = [0, 5, 2, 7, 4, 1, 6, 3];           // mixed up, so no pair starts together

  /* ---- The game ---- */
  const bills = slips.map(function (el) {
    const v = Array.from(el.querySelectorAll('b')).map(function (b) { return b.textContent.trim(); });
    return { vendor: el.querySelector('strong').textContent, invoice_no: v[0], date: new Date(v[1] + ' UTC').toISOString().slice(0, 10), amount: v[2], el: el };
  });
  const answers = window.findDuplicates(bills, 7);
  const pairOf = function (el) { return slips.indexOf(el) >> 1; };
  const isAnswer = function (k) { return answers.some(function (f) { return pairOf(f.a.el) === k; }); };
  const speed = (function () {                        // how long the real rules take on these eight
    const t = performance.now();
    for (let i = 0; i < 50; i++) window.findDuplicates(bills, 7);
    const ms = (performance.now() - t) / 50;
    return ms < 1 ? 'less than a millisecond' : 'about ' + Math.ceil(ms) + ' milliseconds';
  })();
  const START = 'Can you spot them? Pick two that match.';
  let found = [], picked = null, began = 0, took = 0, solved = 0, solving = false, done = false;

  function say(text) { if (status.textContent !== text) status.textContent = text; }
  function pick(el, on) { el.setAttribute('aria-pressed', String(on)); picked = on ? el : null; }

  function setDone(on) {
    if (on === done) return;
    done = on;
    scene.classList.toggle('is-done', on);
    solveLabel.textContent = on ? 'Play again' : 'Let my tool do it';
    if (picked) pick(picked, false);
    if (!on) { say(found.length ? left() : START); return; }
    const all = found.length === answers.length;
    ending.textContent = all ? 'You found all three.' : 'My tool found all three.';
    say((all ? 'It took you ' + took + (took === 1 ? ' second. ' : ' seconds. ') : found.length ? 'You found ' + found.length + ' of 3. ' : '') + 'My tool checks all eight in ' + speed + '.');
  }

  function left() { const n = answers.length - found.length; return n === 1 ? 'One more to find.' : 'Two more to find.'; }

  function choose(el) {
    if (done || solving || el.classList.contains('is-found')) return;
    if (!began) began = performance.now();
    if (picked === el) { pick(el, false); return; }
    if (!picked) { pick(el, true); return; }
    const first = picked, k = pairOf(el);
    pick(first, false);
    if (pairOf(first) !== k) { say('Different companies. Look for the same name twice.'); wrong([first, el]); return; }
    if (!isAnswer(k)) { say('Same amount, but two months apart. They could both be real.'); wrong([first, el]); return; }
    found.push(k);
    [first, el].forEach(function (s) { s.classList.add('is-found'); s.setAttribute('aria-disabled', 'true'); });
    rings();
    if (found.length === answers.length) { took = Math.max(1, Math.round((performance.now() - began) / 1000)); say('That’s all three.'); setTimeout(finish, live ? 900 : 0); }
    else say(whys[k].textContent + '. ' + left());
  }

  function wrong(els) {
    els.forEach(function (s) { s.classList.remove('is-wrong'); void s.offsetWidth; s.classList.add('is-wrong'); });
  }

  function finish() {
    if (done || solving) return;
    if (!live) { solved = 1; setDone(true); rings(); return; }
    solving = true; wake();
  }

  function again() {
    found = []; began = 0; solved = 0; solving = false;
    slips.forEach(function (s) { s.classList.remove('is-found', 'is-wrong'); s.removeAttribute('aria-disabled'); });
    setDone(false); say(START); rings();
    if (live) { shown = -1; if (scrolled > 0) toTable(); wake(); }
  }

  let ringT = 0;                                     // how far the tool has drawn its own rings
  function rings() {
    slips.forEach(function (s, i) { s.style.setProperty('--ring', found.includes(i >> 1) ? 1 : (live ? ringT : done ? 1 : 0).toFixed(3)); });
  }

  slips.forEach(function (s, i) {
    s.setAttribute('aria-pressed', 'false');
    s.style.order = ORDER[i];
    s.setAttribute('aria-label', bills[i].vendor + ', number ' + bills[i].invoice_no + ', ' + s.querySelectorAll('b')[1].textContent.trim() + ', total ' + bills[i].amount);
    s.addEventListener('click', function () { choose(s); });
  });
  solve.addEventListener('click', function () { if (done) again(); else finish(); });
  solve.hidden = false;
  scene.classList.add('is-game');
  say(START);
  // Keyboard and screen reader order follows the shuffled table, not the answers
  const holder = slips[0].parentNode;
  slips.map(function (s, i) { return [ORDER[i], s]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x) { holder.appendChild(x[1]); });
  whys.forEach(function (w) { holder.appendChild(w); });

  let scrolled = 0, shown = -1;
  if (!live) { scene.classList.add('is-still'); rings(); return; }

  /* ---- The motion ---- */
  const TILT = [-11, 7, 15, -6, 9, -16, 4, -9];
  const PILE = [[-.3, .1], [.34, .24], [-.12, .34], [.14, .05], [-.42, .42], [.02, .18], [.44, .5], [.24, .44]];
  let spots = [], scale = 1, covered = false, vh = innerHeight;

  function still() {
    live = covered = false;
    root.classList.remove('has-cover');
    scene.classList.remove('is-live', 'is-compact');
    scene.classList.add('is-still');
    slips.concat(whys).forEach(function (el) { el.style.transform = el.style.width = el.style.opacity = ''; });
    solved = done ? 1 : 0; solving = false;
    rings();
  }

  function measure() {
    vh = innerHeight;
    live = true;
    scene.classList.add('is-live');
    scene.classList.remove('is-still');
    root.classList.remove('has-cover');
    cover.style.transform = '';
    covered = cover.offsetHeight <= stage.offsetHeight + 2;  // a cover taller than the screen just scrolls
    root.classList.toggle('has-cover', covered);

    const W = stage.clientWidth, H = stage.clientHeight;
    const pad = parseFloat(getComputedStyle(words).left);
    const wide = W > 960;                            // wide: a pair per column. Phones: a pair per row
    const top = words.offsetTop + words.offsetHeight + (wide ? 32 : 16);
    const small = !wide && H - top < 560;             // a short phone screen: no room for the reasons
    scene.classList.toggle('is-compact', small);
    const sw = slips[0].offsetWidth, sh = slips[0].offsetHeight;
    const cols = wide ? 4 : 2, rows = wide ? 2 : 4, gap = wide ? 32 : 8, whyH = wide ? 64 : small ? 8 : 32;
    const roomW = Math.min(W - 2 * pad, 1184), roomH = H - top - 16;
    const whyAll = wide ? whyH + 8 : whyH * 4;
    scale = Math.min(1.25, (roomW - gap * (cols - 1)) / cols / sw, (roomH - whyAll) / rows / sh);
    const w = sw * scale, h = sh * scale;
    const rest = Math.max(0, roomH - whyAll - rows * h) * .4;  // share out spare height
    const stepX = wide ? (roomW - w) / 3 : w + gap, stepY = h + (wide ? 8 : whyH);
    const from = (W - roomW) / 2;
    const cell = function (col, row, apart) { return { x: from + col * stepX, y: top + rest + row * (stepY + (apart || 0)) }; };

    if (scale < .7) { still(); return; }              // too little room to read moving bills: play on the plain grid

    spots = slips.map(function (_, i) {
      const pair = i >> 1, slot = ORDER[i];
      return {
        pile: { x: W / 2 + PILE[i][0] * Math.min(W, 1280) - w / 2, y: top + PILE[i][1] * 2 * Math.max(0, H - top - h - 16) },
        grid: cell(slot % cols, Math.floor(slot / cols), wide ? 24 : 0),
        pair: wide ? cell(pair, i % 2) : cell(i % 2, pair)
      };
    });
    whys.forEach(function (el, k) {
      const s = spots[k * 2 + (wide ? 1 : 0)].pair;
      el.style.width = (wide ? w : roomW) + 'px';
      el.style.transform = 'translate(' + s.x + 'px,' + (s.y + h + (wide ? 12 : 4)) + 'px)';
    });
    shown = -1;
  }

  /* Scroll in screens: 0 to 0.9 the cover opens, then time to play, then the tool takes over */
  const lead = function () { return covered ? .9 : 0; };
  const top0 = function () { return scene.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top); };
  function toTable() { scrollTo({ top: top0() + (lead() + (covered ? .2 : .4)) * vh, behavior: 'smooth' }); }

  function draw(v) {
    const open = covered ? part(v, 0, .9) : 1;
    if (covered) {
      const turn = ease(open) * 100;
      cover.style.transform = open ? 'perspective(3600px) rotateY(-' + turn.toFixed(2) + 'deg)' : '';
      cover.style.filter = open ? 'brightness(' + (1 - .4 * open).toFixed(3) + ')' : '';
      cover.classList.toggle('is-open', open === 1);
    }
    const q = v - lead();
    scrolled = part(q, .55, 1.2);
    const t = Math.max(scrolled, solved);
    slips.forEach(function (el, i) {
      const s = spots[i], late = ORDER[i] * .015;
      const a = ease(covered ? part(open, .2 + late, .8 + late) : part(q, .02 + late, .25 + late)), b = ease(part(t, (i >> 1) * .06, .5 + (i >> 1) * .06));
      const x = mix(mix(s.pile.x, s.grid.x, a), s.pair.x, b), y = mix(mix(s.pile.y, s.grid.y, a), s.pair.y, b);
      const lift = Math.sin(Math.PI * b) * (i % 2 ? 5 : -5);
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (TILT[i] * (1 - a) + lift).toFixed(2) + 'deg) scale(' + scale.toFixed(4) + ')';
    });
    ringT = ease(part(t, .68, .92));
    rings();
    whys.forEach(function (el, k) { el.style.opacity = part(t, .7 + k * .05, .8 + k * .05); });
    setDone(t > .6);
  }

  /* The pencil ring and the Humanizer edit draw themselves */
  const edit = document.getElementById('edit-text');

  /* How far an element has come up the screen: 0 at the bottom edge, 1 at `end` */
  function risen(el, end) {
    const r = el.getBoundingClientRect();
    return clamp((innerHeight * .92 - r.top) / (innerHeight * (.92 - end)));
  }

  let current = 0, running = false;
  function frame() {
    const target = Math.max(0, Math.min(scrollY - top0(), scene.offsetHeight - stage.offsetHeight)) / vh;
    current += (target - current) * .16;              // a little weight, so a wheel click doesn't jerk
    if (Math.abs(target - current) < .0005) current = target;
    if (solving) { solved = Math.min(1, solved + .012); if (solved === 1) solving = false; shown = -1; }
    if (live && current !== shown) { draw(current); shown = current; }
    edit.style.setProperty('--strike', ease(risen(edit, .4)).toFixed(3));
    running = current !== target || solving;
    if (running) requestAnimationFrame(frame);
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }

  document.getElementById('cta-work').addEventListener('click', function (e) { if (live) { e.preventDefault(); toTable(); } slips[ORDER.indexOf(0)].focus({ preventScroll: true }); });
  // Tabbing to something under the cover opens it, and tabbing back closes it
  stage.addEventListener('focusin', function (e) { if (covered && scrollY < top0() + .9 * vh && e.target.matches(':focus-visible')) toTable(); });
  cover.addEventListener('focusin', function (e) { if (covered && scrollY > top0() + .3 * vh && e.target.matches(':focus-visible')) scrollTo({ top: 0 }); });

  measure(); frame();
  addEventListener('scroll', wake, { passive: true });
  let width = innerWidth;
  addEventListener('resize', function () {
    // Phone browsers resize as their address bar hides; only re-measure real changes
    if (innerWidth === width && matchMedia('(pointer: coarse)').matches) return;
    width = innerWidth; measure(); wake();
  });
  if (document.fonts) document.fonts.ready.then(function () { measure(); wake(); });
})();
