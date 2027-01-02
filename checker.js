/* Duplicate Invoice Checker: the rules of checker.py, run on the sample table.
   https://github.com/ahnafbarizeenan/duplicate-invoice-checker */
(function () {
  'use strict';

  // Ignore case, spaces and punctuation, so 'INV-001' matches 'inv 001'
  function clean(text) { return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''); }

  // Compare amounts as written, so no rounding: '12,500.0' equals '12500.00'
  function amountKey(text) {
    const m = /^([+-]?)(\d+)(?:\.(\d*))?$/.exec(text.replace(/,/g, '').trim());
    if (!m) return null;
    const key = m[2].replace(/^0+(?=\d)/, '') + '.' + (m[3] || '').replace(/0+$/, '');
    return (m[1] === '-' && key !== '0.' ? '-' : '') + key;
  }

  function dayNumber(text) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(text.trim());
    if (!m) return null;
    const date = new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
    return date.toISOString().slice(0, 10) === m[0] ? date / 864e5 : null;
  }

  function findDuplicates(invoices, days) {
    const found = [];
    invoices.forEach(function (a, i) {
      invoices.slice(i + 1).forEach(function (b) {
        if (clean(a.vendor) !== clean(b.vendor)) return;
        const number = clean(a.invoice_no) && clean(a.invoice_no) === clean(b.invoice_no);
        const amount = amountKey(a.amount) === amountKey(b.amount);
        const close = Math.abs(dayNumber(a.date) - dayNumber(b.date)) <= days;
        if (number && amount) found.push({ reason: 'Same invoice number and amount', a: a, b: b, keys: ['invoice_no', 'amount'] });
        else if (number) found.push({ reason: 'Same invoice number, different amount', a: a, b: b, keys: ['invoice_no'] });
        else if (amount && close) found.push({ reason: 'Same amount within ' + plural(days, 'day'), a: a, b: b, keys: ['date', 'amount'] });
      });
    });
    return found;
  }

  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  if (typeof document === 'undefined') { module.exports = { findDuplicates: findDuplicates, amountKey: amountKey, dayNumber: dayNumber }; return; }

  window.findDuplicates = findDuplicates; // scene.js asks the same rules who is right

  const root = document.getElementById('invoice-checker');
  if (!root) return;
  const rows = Array.from(root.querySelectorAll('tbody tr'));
  const list = document.getElementById('found-list');
  const count = document.getElementById('found-count');
  const days = document.getElementById('found-days');
  const daysOut = document.getElementById('found-days-out');

  function line(vendor, reason, where) {
    const li = document.createElement('li');
    [['strong', vendor], ['span', reason], ['span', where]].forEach(function (part, i) {
      const el = document.createElement(part[0]);
      el.textContent = part[1];
      if (i === 2) el.className = 'found-lines';
      li.appendChild(el);
    });
    list.appendChild(li);
  }

  function check() {
    const good = [], problems = [];
    rows.forEach(function (row) {
      const item = { line: row.querySelector('.line-no').textContent, vendor: row.querySelector('th').textContent, row: row };
      row.querySelectorAll('[data-key]').forEach(function (td) {
        const input = td.firstElementChild, key = td.dataset.key;
        item[key] = input.value.trim();
        const bad = (key === 'amount' && amountKey(input.value) === null) || (key === 'date' && dayNumber(input.value) === null);
        td.classList.remove('is-match');
        input.setAttribute('aria-invalid', String(bad));
        if (bad) item.bad = true;
      });
      (item.bad ? problems : good).push(item);
    });

    const found = findDuplicates(good, Number(days.value));
    list.textContent = '';
    problems.forEach(function (p) {
      line(p.vendor, 'Not checked. Write the date as YYYY-MM-DD and the amount as a number.', 'Line ' + p.line);
    });
    found.forEach(function (f) {
      line(f.a.vendor, f.reason, 'Lines ' + f.a.line + ' and ' + f.b.line);
      f.keys.forEach(function (key) {
        [f.a, f.b].forEach(function (item) { item.row.querySelector('[data-key="' + key + '"]').classList.add('is-match'); });
      });
    });
    daysOut.textContent = plural(Number(days.value), 'day');
    const summary = plural(good.length, 'invoice') + ' checked, ' + plural(found.length, 'possible duplicate') + ' found.';
    if (count.textContent !== summary) count.textContent = summary;
  }

  root.addEventListener('input', check);
  document.getElementById('found-reset').addEventListener('click', function () {
    root.querySelectorAll('input').forEach(function (input) { input.value = input.defaultValue; });
    check();
  });
  check(); // the browser may have kept edits from before a reload
})();
