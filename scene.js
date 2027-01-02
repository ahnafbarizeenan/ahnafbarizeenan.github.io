/* Scroll motion. Each piece follows the scrollbar, so scrolling back rewinds it.
   1. Eight sample invoices land in a pile, line up, then the duplicates pair off.
   2. Red pencil rings and the crossed-out words in the Humanizer edit draw as they are read.
   With reduced motion nothing here runs and the page shows the finished state. */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const clamp = function (x) { return Math.min(1, Math.max(0, x)); };
  const part = function (p, from, to) { return clamp((p - from) / (to - from)); };
  const ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const mix = function (a, b, t) { return a + (b - a) * t; };

  const scene = document.getElementById('scene');
  const stage = scene.querySelector('.scene-stage');
  const slips = Array.from(scene.querySelectorAll('.slip'));
  const whys = Array.from(scene.querySelectorAll('.why'));
  const lines = Array.from(scene.querySelectorAll('.scene-line'));
  const ORDER = [0, 5, 2, 7, 4, 1, 6, 3];           // mixed up, so no pair starts together
  const TILT = [-11, 7, 15, -6, 9, -16, 4, -9];
  const PILE = [[-.3, .1], [.34, .24], [-.12, .34], [.14, .05], [-.42, .42], [.02, .18], [.44, .5], [.24, .44]];
  let spots = [], scale = 1, shown = -1;

  scene.classList.add('is-live');

  function measure() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const pad = parseFloat(getComputedStyle(lines[0].parentNode).left);
    const top = parseFloat(getComputedStyle(lines[0].parentNode).top) + Math.max.apply(null, lines.map(function (l) { return l.offsetHeight; })) + 24;
    const wide = W > 960;                            // wide: a pair per column. Phones: a pair per row
    const sw = slips[0].offsetWidth, sh = slips[0].offsetHeight;
    const cols = wide ? 4 : 2, rows = wide ? 2 : 4, gap = wide ? 32 : 8, whyH = wide ? 64 : 32;
    const roomW = Math.min(W - 2 * pad, 1184), roomH = H - top - 16;
    const whyAll = wide ? whyH + 8 : whyH * 4;
    scale = Math.min(1.25, (roomW - gap * (cols - 1)) / cols / sw, (roomH - whyAll) / rows / sh);
    const w = sw * scale, h = sh * scale;
    const rest = Math.max(0, roomH - whyAll - rows * h) * .4;  // share out spare height
    const stepX = wide ? (roomW - w) / 3 : w + gap, stepY = h + (wide ? 8 : whyH);
    const left = (W - roomW) / 2;
    const cell = function (col, row) { return { x: left + col * stepX, y: top + rest + row * stepY }; };

    spots = slips.map(function (_, i) {
      const pair = i >> 1, slot = ORDER[i];
      return {
        pile: { x: W / 2 + PILE[i][0] * Math.min(W, 1280) - w / 2, y: top + PILE[i][1] * 2 * Math.max(0, H - top - h - 16) },
        grid: cell(slot % cols, Math.floor(slot / cols)),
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

  function draw(p) {
    slips.forEach(function (el, i) {
      const s = spots[i], late = ORDER[i] * .012;
      const a = ease(part(p, .02 + late, .24 + late)), b = ease(part(p, .38 + (i >> 1) * .03, .56 + (i >> 1) * .03));
      const x = mix(mix(s.pile.x, s.grid.x, a), s.pair.x, b), y = mix(mix(s.pile.y, s.grid.y, a), s.pair.y, b);
      const lift = Math.sin(Math.PI * b) * (i % 2 ? 5 : -5);
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (TILT[i] * (1 - a) + lift).toFixed(2) + 'deg) scale(' + scale.toFixed(4) + ')';
    });
    scene.style.setProperty('--ring', ease(part(p, .7, .84)).toFixed(3));
    whys.forEach(function (el, k) { el.style.opacity = part(p, .72 + k * .025, .78 + k * .025); });
    [[-2, -1, .3, .35], [.35, .4, .58, .63], [.63, .68, 2, 3]].forEach(function (t, k) {
      const o = Math.min(part(p, t[0], t[1]), 1 - part(p, t[2], t[3]));
      lines[k].style.opacity = o;
      lines[k].style.transform = 'translateY(' + ((1 - o) * (p < t[1] ? 16 : -16)).toFixed(1) + 'px)';
    });
  }

  /* The pencil ring and the Humanizer edit draw themselves */
  const edit = document.getElementById('edit-text');
  const ringed = document.querySelector('.ringed');

  /* How far an element has come up the screen: 0 at the bottom edge, 1 at `end` */
  function risen(el, end) {
    const r = el.getBoundingClientRect();
    return clamp((innerHeight * .92 - r.top) / (innerHeight * (.92 - end)));
  }

  let current = 0, running = false;
  function frame() {
    const r = scene.getBoundingClientRect(), head = parseFloat(getComputedStyle(stage).top);
    const target = clamp((head - r.top) / (r.height - stage.offsetHeight));
    current += (target - current) * .16;              // a little weight, so a wheel click doesn't jerk
    if (Math.abs(target - current) < .0005) current = target;
    if (current !== shown) { draw(current); shown = current; }
    edit.style.setProperty('--strike', ease(risen(edit, .4)).toFixed(3));
    ringed.style.setProperty('--ring', ease(risen(ringed, .55)).toFixed(3));
    running = current !== target;
    if (running) requestAnimationFrame(frame);
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }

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
