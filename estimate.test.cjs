// Run with node --test estimate.test.cjs (Node 20 or newer).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

// Load the exact standalone calculator script. No second pricing implementation.
const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1];
function load() {
  const fields = [20, 42, 180, 48, 0, 240, 20].map(valueAsNumber =>
    ({ valueAsNumber, validity: { valid: true } }));
  const nodes = {};
  const document = {
    getElementById: name => nodes[name] ??= {},
    querySelectorAll: selector => selector === 'input' ? fields : []
  };
  const estimate = runInNewContext(source + '\nestimate', { document });
  return { estimate, nodes, fields };
}
const { estimate } = load();
const example = n => estimate(n, 4200, 18000, 4800, 0, 24000, 2000);

test('20, 30 and 40 trees reproduce the published example in cents', () => {
  for (const [n, a, b] of [[20,102000,96000], [30,144000,144000], [40,186000,192000]]) {
    const quote = example(n);
    assert.deepEqual([quote.A, quote.B], [a, b]);
    assert.match(quote.note, /tie at 30 trees/);
  }
  assert.equal(example(20).bid, 150000);
  assert.equal(example(20).profit, 30000);
});

test('fractional crossover switches at the first whole tree above it', () => {
  const quote = n => estimate(n, 200, 1000, 500, 0, 0, 0);
  assert.ok(quote(3).A > quote(3).B);
  assert.ok(quote(4).A < quote(4).B);
  assert.match(quote(3).note, /4 trees, A/);
});

test('equal unit prices with and without a delivery difference', () => {
  assert.match(estimate(3, 500, 0, 500, 0, 0, 0).note, /identical/);
  assert.match(estimate(3, 500, 1, 500, 0, 0, 0).note, /B costs less/);
});

test('reversing suppliers preserves the bid and reverses the winner', () => {
  const reversed = estimate(20, 4800, 0, 4200, 18000, 24000, 2000);
  assert.equal(example(20).B, reversed.A);
  assert.equal(example(20).bid, reversed.bid);
  assert.match(reversed.note, /B costs less/);
});

test('rounding gives the lowest whole cent that meets the margin', () => {
  for (const cost of [0, 1, 2, 99, 100, 10001, 99999999]) {
    for (const margin of [0, 1, 2000, 3333, 999, 9900]) {
      const { bid } = estimate(1, cost, 0, cost, 0, 0, margin);
      assert.ok(Number.isSafeInteger(bid));
      assert.ok(bid * (10000 - margin) >= cost * 10000);
      assert.ok((bid - 1) * (10000 - margin) < cost * 10000);
    }
  }
});

test('invalid delivery hides stale results and zero restores them', () => {
  const { fields, nodes } = load();
  const delivery = fields[4];
  delivery.labels = [{ textContent: 'Delivery B' }];
  delivery.validationMessage = 'Required';
  delivery.validity.valid = false;
  nodes.bid.oninput();
  assert.equal(nodes.results.hidden, true);
  assert.match(nodes.difference.textContent, /Delivery B/);
  delivery.validity.valid = true;
  nodes.bid.oninput();
  assert.equal(nodes.results.hidden, false);
  assert.equal(nodes.price.textContent, '$1,500.00');
});

