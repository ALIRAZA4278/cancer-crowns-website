import test from 'node:test';
import assert from 'node:assert/strict';
import { products, PRICES, unitPrice } from './data/catalog.mjs';
import { createCheckout } from './api/checkout.mjs';

const wig = { slug: 'body-wave-2x6-hd-closure-wig', length: '20', density: '180', cap: 'M', custom: true, qty: 2 };
const call = async (items, key = 'sk_test_x') => {
  let sent;
  const r = await createCheckout(items, 'https://x.test', key, async (u, o) => { sent = o.body; return { ok: true, json: async () => ({ url: 'https://checkout' }) }; });
  return [...r, sent];
};

test('prices match samples from the client price lists', () => {
  const at = (slug, length, density) => unitPrice(slug, { length, density, cap: 'S' });
  for (const [slug, length, density, want] of [
    ['straight-2x6-hd-closure-wig', 18, 180, 223], ['latin-wave-2x6-hd-closure-wig', 30, 180, 387], ['yaki-straight-2x6-hd-closure-wig', 24, 180, 289],
    ['jet-black-body-wave-5x5-hd-closure-wig', 16, 150, 298], ['dark-root-highlight-5x5-hd-closure-wig', 16, 180, 237], ['water-wave-5x5-hd-closure-wig', 30, 180, 383],
    ['loose-wave-virgin-hair-bundle', 26, '', 128], ['yaki-straight-raw-hair-bundle', 28, '', 206], ['straight-2x6-transparent-closure', 14, '', 67],
    ['straight-2x6-hd-closure', 14, '', 72], ['jerry-curl-4x4-transparent-closure', 20, '', 114], ['straight-4x4-hd-closure', 20, '', 127],
  ]) assert.equal(at(slug, length, density), want, slug);
});
test('customization adds 15 to wigs only', () => {
  assert.equal(unitPrice(wig.slug, wig), 256);
  assert.equal(unitPrice('straight-raw-hair-bundle', { length: 12, custom: true }), 127);
});
test('slugs are unique and prices are sane', () => {
  assert.equal(new Set(products.map(p => p.slug)).size, products.length);
  for (const t of Object.values(PRICES)) for (const d of Object.values(t)) for (const n of Object.values(d)) assert.ok(Number.isInteger(n) && n > 50 && n < 420);
});
test('checkout uses its own prices, not the browser price', async () => {
  const [s, b, body] = await call([{ ...wig, price: 1 }]);
  assert.equal(s, 200); assert.equal(b.url, 'https://checkout');
  assert.equal(body.get('line_items[0][price_data][unit_amount]'), '25600');
  assert.equal(body.get('line_items[0][quantity]'), '2');
  assert.match(body.get('line_items[0][price_data][product_data][description]'), /Medium cap/);
});
test('bad bags are refused', async () => {
  for (const bad of [null, [], [null], [{ ...wig, qty: -1 }], [{ ...wig, qty: 1.5 }], [{ ...wig, length: '13' }], [{ ...wig, cap: 'XL' }], [{ ...wig, slug: '__proto__' }], [{ ...wig, density: 'toString' }]])
    assert.equal((await call(bad))[0], 400, JSON.stringify(bad));
});
test('without a Stripe key checkout answers 503', async () => assert.equal((await call([wig], ''))[0], 503));
