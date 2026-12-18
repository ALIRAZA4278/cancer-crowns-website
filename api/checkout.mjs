// Creates a Stripe Checkout session. Runs as a Vercel function, and inside server.mjs locally.
// Needs STRIPE_SECRET_KEY in the environment. Prices sent by the browser are ignored and worked out again here.
import { bySlug, unitPrice, describe } from '../data/catalog.mjs';

export async function createCheckout(items, origin, key = process.env.STRIPE_SECRET_KEY, send = fetch) {
  if (!Array.isArray(items) || !items.length || items.length > 50) return [400, { error: 'Your bag is empty or too large.' }];
  const f = new URLSearchParams({
    mode: 'payment',
    success_url: `${origin}/thank-you/?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/shop/`,
    'shipping_address_collection[allowed_countries][0]': 'US',
    'phone_number_collection[enabled]': 'true',
  });
  for (const [i, it] of items.entries()) {
    const price = it && typeof it === 'object' ? unitPrice(it.slug, it) : null, qty = it?.qty;
    if (price === null || !Number.isInteger(qty) || qty < 1 || qty > 20) return [400, { error: 'One of the items is no longer available.' }];
    const k = `line_items[${i}]`;
    f.set(`${k}[quantity]`, qty);
    f.set(`${k}[price_data][currency]`, 'usd');
    f.set(`${k}[price_data][unit_amount]`, price * 100);
    f.set(`${k}[price_data][product_data][name]`, bySlug[it.slug].name);
    f.set(`${k}[price_data][product_data][description]`, describe(it.slug, it));
  }
  if (!key) return [503, { error: 'Card checkout is not set up yet.' }];
  try {
    const r = await send('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/x-www-form-urlencoded' },
      body: f,
    });
    const d = await r.json();
    if (!r.ok) { console.error('Stripe error:', d.error?.message); return [502, { error: 'Checkout could not be opened.' }]; }
    return [200, { url: d.url }];
  } catch (e) {
    console.error('Stripe request failed:', e.message);
    return [502, { error: 'Checkout could not be opened.' }];
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const origin = process.env.SITE_URL || `https://${req.headers.host}`;
  const [status, body] = await createCheckout(req.body?.items, origin);
  res.status(status).json(body);
}
