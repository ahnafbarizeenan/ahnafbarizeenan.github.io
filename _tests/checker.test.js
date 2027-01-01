// The invoice checker's rules, on the same sample list the home page shows.
const assert = require('node:assert/strict');
const test = require('node:test');
const { findDuplicates, amountKey, dayNumber } = require('../checker.js');

const sample = [
  ['Sample Paper Ltd', 'INV-001', '2026-01-05', '12500.00'],
  ['Sample Paper Ltd', 'inv 001', '2026-01-19', '12500.00'],
  ['Example Transport', 'T-210', '2026-01-08', '4300.00'],
  ['Example Transport', 'T-214', '2026-01-11', '4300.00'],
  ['Demo Office Supplies', 'D-77', '2026-02-02', '980.50'],
  ['Demo Office Supplies', 'D-77', '2026-02-03', '890.50'],
  ['Test Catering', 'C-15', '2026-01-10', '6000.00'],
  ['Test Catering', 'C-31', '2026-03-10', '6000.00'],
].map(([vendor, invoice_no, date, amount]) => ({ vendor, invoice_no, date, amount }));
const reasons = days => findDuplicates(sample, days).map(f => f.reason);

test('sample list', () => {
  assert.deepEqual(reasons(7), ['Same invoice number and amount', 'Same amount within 7 days', 'Same invoice number, different amount']);
});

test('the day limit is inclusive', () => {
  assert.equal(reasons(3).length, 3);
  assert.equal(reasons(2).length, 2);
  assert.equal(reasons(59).length, 4);
});

test('amounts and dates', () => {
  assert.equal(amountKey('12,500.0'), amountKey('12500.00'));
  assert.notEqual(amountKey('12500.01'), amountKey('12500.00'));
  assert.equal(amountKey('abc'), null);
  assert.equal(dayNumber('2026-02-30'), null);
});
