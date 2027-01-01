// Loads Astryx only when a visitor needs it: a tap on the header buttons, the
// debate results coming into view, or the questions page. The HTML keeps every
// word and link, so search engines and the blog generator need no React.
const controls = document.getElementById('site-controls');
if (controls) {
  const load = () => import('./Controls.jsx');
  controls.addEventListener('pointerover', load, {once: true});
  controls.addEventListener('focusin', load, {once: true});
  const open = e => {
    const button = e.target.closest('[data-open]');
    if (!button) return;
    controls.removeEventListener('click', open);
    load().then(m => m.mount(controls, button.dataset.open));
  };
  controls.addEventListener('click', open);
}

const debate = document.getElementById('debate-table');
// Phones keep the plain list, which reads better than a table that scrolls sideways
if (debate && matchMedia('(min-width: 961px)').matches) {
  new IntersectionObserver((entries, observer) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    import('./DebateTable.jsx').then(m => m.mount(debate));
  }, {rootMargin: '1200px'}).observe(debate.parentNode);
}

const search = document.getElementById('qa-search');
if (search) import('./QuestionSearch.jsx').then(m => m.mount(search));
