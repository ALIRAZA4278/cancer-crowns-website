import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import site from './site.config.mjs';
import { products, PRICES, CAPS, CUSTOMIZATION, TEXTURES } from './data/catalog.mjs';

const root = import.meta.dirname, dist = path.join(root, 'dist');
const photos = JSON.parse(fs.readFileSync(path.join(root, 'data/photos.json'), 'utf8'));
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const img = (p, n = 1, sm = false) => `/img/${p.img}-${n}${sm ? '-sm' : ''}.webp`;
const $ = n => '$' + n.toLocaleString('en-US');

const missing = products.filter(p => !photos[p.img]);
if (missing.length) throw new Error('No photo for ' + missing.map(p => p.img));

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), dist, { recursive: true });

const catalog = { custom: CUSTOMIZATION, caps: CAPS, prices: PRICES,
  items: Object.fromEntries(products.map(p => [p.slug, { n: p.name, i: img(p, 1, true), t: p.table, k: p.type }])) };
const js = `window.CC=${JSON.stringify(catalog)};\n${read('src/app.js')}`, css = read('src/styles.css');
const v = createHash('sha1').update(js + css).digest('hex').slice(0, 8);
fs.writeFileSync(path.join(dist, 'app.js'), js);
fs.writeFileSync(path.join(dist, 'styles.css'), css);

const icon = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 12.5H4zM8.5 8V7a3.5 3.5 0 0 1 7 0v1"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5h17M3.5 16.5h17"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
};
const NAV = [['/wigs/', 'Wigs'], ['/bundles/', 'Bundles'], ['/closures/', 'Closures'], ['/fit-and-care/', 'Fit and care'], ['/about/', 'About'], ['/contact/', 'Contact']];
const pages = [];

function page(url, { title, desc, body, ld = [], noindex = false, image = '/img/og.jpg', cls = '' }) {
  const nav = NAV.map(([h, t]) => `<a href="${h}"${url.startsWith(h) ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const full = title.includes(site.name) ? title : `${title} | ${site.name}`;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(desc)}">${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
${site.url ? `<link rel="canonical" href="${site.url}${url}"><meta property="og:url" content="${site.url}${url}"><meta property="og:image" content="${site.url}${image}">` : ''}
<meta name="theme-color" content="#fbe7eb"><link rel="icon" href="/img/favicon.png">
<link rel="preload" href="/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/young-serif.woff2" as="font" type="font/woff2" crossorigin>${cls === 'home' ? '<link rel="preload" href="/fonts/cormorant-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/cormorant-italic.woff2" as="font" type="font/woff2" crossorigin>' : ''}
<link rel="stylesheet" href="/styles.css?v=${v}"><script src="/app.js?v=${v}" defer></script>
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('')}
</head><body class="${cls}" data-email="${esc(site.email)}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap top-in">
<button class="ib menu-btn" aria-expanded="false" aria-controls="nav" aria-label="Menu">${icon.menu}</button>
<a class="logo" href="/"><img src="/img/logo.png" alt="Cancer Crowns" width="720" height="275"></a>
<nav id="nav" aria-label="Main">${nav}</nav>
<div class="top-act"><a class="ib" href="/shop/?focus=search" aria-label="Search">${icon.search}</a>
<button class="ib bag-btn" aria-label="Open bag">${icon.bag}<span class="count" hidden></span></button></div>
</div></header>
<main id="main">${body}</main>
<footer><div class="wrap foot"><div><img src="/img/logo-white.png" alt="Cancer Crowns" width="720" height="275" loading="lazy"><p>${esc(site.tagline)}</p></div>
<nav aria-label="Shop"><h2>Shop</h2><a href="/wigs/">Wigs</a><a href="/bundles/">Bundles</a><a href="/closures/">Closures</a><a href="/shop/">All hair</a></nav>
<nav aria-label="Help"><h2>Help</h2><a href="/fit-and-care/">Fit and care</a><a href="/faqs/">FAQs</a><a href="/about/">About</a><a href="/contact/">Contact</a></nav>
<div><h2>Questions?</h2><p>Not sure what to choose? Write to us before you order.</p>${site.email ? `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>` : ''}</div></div>
<div class="wrap legal">© ${new Date().getFullYear()} ${esc(site.name)}</div></footer>
<dialog class="bag" aria-label="Your bag"><div class="bag-head"><h2>Your bag</h2><button class="ib" data-close aria-label="Close bag">${icon.close}</button></div><div class="bag-body"></div><div class="bag-foot"></div></dialog>
</body></html>`;
  const out = url === '/404' ? path.join(dist, '404.html') : path.join(dist, url, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  if (!noindex) pages.push(url);
}

const kind = { wig: 'closure wig', bundle: 'hair bundle', closure: 'closure' };
const card = (p, eager = false) => `<a class="card" href="/product/${p.slug}/" data-type="${p.type}" data-line="${esc(p.line)}" data-family="${p.family}" data-from="${p.from}" data-name="${esc(p.name.toLowerCase())}">
<span class="shot"><img src="${img(p, 1, true)}" alt="${esc(p.name)}" width="520" height="520"${eager ? '' : ' loading="lazy"'}>${photos[p.img] > 1 ? `<img class="alt" src="${img(p, p.type === 'wig' ? 3 : 2, true)}" alt="" width="520" height="520" loading="lazy">` : ''}</span>
<span class="nm">${esc(p.texture)}</span><span class="ln">${esc(p.line)} ${kind[p.type]}</span><span class="pr">From ${$(p.from)}</span></a>`;
const of = (type, line) => products.filter(p => p.type === type && (!line || p.line === line));
const low = list => Math.min(...list.map(p => p.from));

/* ---------- home ---------- */
const order = ['body-wave', 'straight', 'latin-wave', 'deep-wave', 'messy-curl', 'deep-curly', 'afro-kinky-curly', 'kinky-straight', 'yaki-straight'];
const nine = order.map(t => products.find(p => p.key === 'w26' && p.textureKey === t));
const start = nine[2];
page('/', { title: 'Cancer Crowns | Human hair wigs, bundles and closures', cls: 'home',
  desc: 'Human hair wigs in twelve styles, plus bundles and lace closures. Choose your texture, length and cap size and see the price straight away.',
  ld: [{ '@context': 'https://schema.org', '@type': 'Organization', name: site.name, ...(site.url && { url: site.url, logo: site.url + '/img/logo.png' }) }],
  body: `
<section class="hero"><img class="hero-bg" src="/img/hero.webp" srcset="/img/hero-sm.webp 1100w, /img/hero.webp 1920w" sizes="(max-width:720px) 720px, 100vw" alt="Four women wearing a sleek straight style, full curls, long golden waves and a burgundy bob" width="1920" height="1200" fetchpriority="high">
<div class="wrap hero-copy"><p class="eyebrow">Healing with grace</p><h1>A crown for every <em>woman, every chapter.</em></h1>
<p class="lede">Human hair wigs, bundles and closures. Pick your texture, length and cap size, and see the price as you choose.</p>
<div class="hero-btns"><a class="btn" href="/wigs/">Shop wigs</a><a class="btn ghost" href="/shop/">Shop everything</a></div>
<dl class="stats"><div><dt>${of('wig').length}</dt><dd>Wig styles</dd></div><div><dt>${CAPS.length}</dt><dd>Cap sizes</dd></div><div><dt>100%</dt><dd>Human hair</dd></div></dl></div></section>

<section class="tex"><div class="wrap hero-in"><div class="tex-copy"><h2>Find the hair that feels like you</h2>
<p class="lede">Glueless human hair wigs in nine textures. Tap one to see it, then choose your length and cap size.</p>
<div class="pick" role="group" aria-label="Choose a texture">${nine.map(p => `<button type="button" aria-pressed="${p === start}" data-img="${img(p)}" data-href="/product/${p.slug}/" data-name="${esc(p.texture)}" data-from="${p.from}" data-blurb="${esc(p.blurb)}">${esc(p.texture)}</button>`).join('')}</div>
<div class="hero-now" aria-live="polite"><p class="blurb">${esc(start.blurb)}</p><a class="btn" href="/product/${start.slug}/">Shop <span class="n">${esc(start.texture)}</span> from <span class="p">${$(start.from)}</span></a></div></div>
<div class="hero-img"><img src="${img(start)}" alt="${esc(start.texture)} wig" width="823" height="823" loading="lazy"></div></div></section>

<section class="wrap sec"><h2>Shop the collection</h2><div class="cats">
<a class="cat big" href="/wigs/"><span class="cat-img"><img src="/img/w55-dark-root-highlight-1.webp" alt="" loading="lazy" width="823" height="823"><img src="/img/w26-deep-curly-1.webp" alt="" loading="lazy" width="823" height="823"></span><span class="cat-t"><b>Wigs</b><span>Ready to wear, 2x6 and 5x5 HD lace. From ${$(low(of('wig')))}</span></span></a>
<a class="cat" href="/bundles/"><span class="cat-img"><img src="/img/virgin-body-wave-1.webp" alt="" loading="lazy" width="900" height="900"></span><span class="cat-t"><b>Bundles</b><span>Virgin and raw hair. From ${$(low(of('bundle')))}</span></span></a>
<a class="cat" href="/closures/"><span class="cat-img"><img src="/img/c44tr-deep-wave-1.webp" alt="" loading="lazy" width="900" height="900"></span><span class="cat-t"><b>Closures</b><span>HD and transparent lace. From ${$(low(of('closure')))}</span></span></a></div></section>

<section class="wrap sec"><div class="sec-h"><h2>2x6 HD closure wigs</h2><a href="/wigs/">See all ${of('wig').length} wigs</a></div><p class="sub">A deep middle part on a narrow strip of HD lace, at 180% density. No glue needed.</p><div class="grid">${nine.slice(0, 8).map(p => card(p)).join('')}</div></section>

<section class="band"><div class="wrap band-in"><div><h2>If this is your first wig</h2><p>Maybe you are losing your hair to treatment, or planning ahead. Maybe you just want a change. Either way, there are only three things to decide.</p><a class="btn light" href="/fit-and-care/">Read the fit guide</a></div>
<ol class="steps"><li><h3>Measure your head</h3><p>Run a soft tape around your hairline, behind your ears and across the nape. Caps come in ${CAPS.map(c => `${c[1].toLowerCase()} (${esc(c[2])})`).join(', ')}.</p></li><li><h3>Pick a length</h3><p>14" sits near the collarbone and 22" reaches the lower back. Curly hair looks shorter than straight hair of the same length.</p></li><li><h3>Decide on customization</h3><p>For $${CUSTOMIZATION.price} more, your wig arrives with bleached knots, pre-cut lace and a secure band, so there is less for you to do at home.</p></li></ol></div></section>

<section class="wrap sec"><h2>5x5 HD closure wigs</h2><p class="sub">More lace means more room to move your part. Choose 150% or 180% density.</p><div class="grid three">${of('wig', '5x5 HD').map(p => card(p)).join('')}</div></section>
<section class="wrap sec ask"><h2>Talk it through first</h2><p>Tell us what your hair was like, or what you would love it to be, and we will help you choose.</p><a class="btn" href="/contact/">Contact us</a></section>` });

/* ---------- listings ---------- */
const fam = { straight: 'Straight', wavy: 'Wavy', curly: 'Curly' };
function listing(url, title, desc, intro, list, types) {
  const lines = [...new Set(list.map(p => p.line))];
  const chips = (name, opts) => `<div class="chips" role="group" aria-label="${name}" data-filter="${name.toLowerCase()}"><button type="button" aria-pressed="true" data-v="">All</button>${opts.map(([val, t]) => `<button type="button" aria-pressed="false" data-v="${esc(val)}">${esc(t)}</button>`).join('')}</div>`;
  page(url, { title, desc, body: `<div class="wrap list"><h1>${title}</h1><p class="lede">${intro}</p>
<div class="tools"><label class="find"><span class="vh">Search by name</span><input type="search" id="q" placeholder="Search, e.g. body wave" autocomplete="off"></label>
${types ? chips('Type', [['wig', 'Wigs'], ['bundle', 'Bundles'], ['closure', 'Closures']]) : chips('Line', lines.map(l => [l, l]))}${chips('Family', Object.entries(fam))}
<label class="sort">Sort <select id="sort"><option value="">Featured</option><option value="lo">Price, low to high</option><option value="hi">Price, high to low</option><option value="az">Name</option></select></label></div>
<p class="found" aria-live="polite">${list.length} styles</p><div class="grid" id="grid">${list.map((p, i) => card(p, i < 4)).join('')}</div>
<div class="none" hidden><p>Nothing matches those choices.</p><button class="btn ghost" id="clear">Clear filters</button></div></div>` });
}
listing('/wigs/', 'Wigs', 'Human hair closure wigs in 2x6 and 5x5 HD lace, 14 to 30 inches, in small, medium and large caps.', 'Human hair on HD lace closures, from 14 to 30 inches.', of('wig'));
listing('/bundles/', 'Hair bundles', 'Virgin and raw human hair bundles in straight, wavy and curly textures. Priced per bundle.', 'Virgin and raw human hair, priced per bundle.', of('bundle'));
listing('/closures/', 'Closures', '2x6 and 4x4 lace closures in HD and transparent lace.', '2x6 and 4x4 closures in HD and transparent lace, to finish a sew-in or a custom wig.', of('closure'));
listing('/shop/', 'All hair', 'Every wig, bundle and closure from Cancer Crowns.', 'Every wig, bundle and closure in one place.', products, true);

/* ---------- shared guides ---------- */
const rows = r => r.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('');
const lengths = `<table><caption>Where each length falls on straight hair. Waves and curls sit a few inches higher.</caption><tbody>${rows([['10" to 12"', 'Chin to shoulder'], ['14" to 16"', 'Collarbone to just below the shoulder'], ['18" to 20"', 'Bust to mid-back'], ['22" to 24"', 'Lower back'], ['26" to 30"', 'Waist to hip']])}</tbody></table>`;
const caps = `<table><caption>Match your head measurement to the closest cap.</caption><tbody>${rows(CAPS.map(c => [c[1], c[2] + ' around']))}</tbody></table>`;
const care = `<ul><li>Detangle with a wide-tooth comb, starting at the ends and working up.</li><li>Wash with a sulfate-free shampoo, smoothing in one direction, then condition the lengths.</li><li>Let it air-dry on a stand where you can. Use a heat protectant before any hot tool.</li><li>Store it on a stand or in a satin bag, away from direct sun.</li></ul>`;

/* ---------- products ---------- */
const span = p => { const l = Object.keys(Object.values(PRICES[p.table])[0]); return `${l[0]}" to ${l.at(-1)}"`; };
const facts = p => ({
  wig: [p.key === 'w26' ? '2x6 HD lace closure, glueless' : '5x5 HD lace closure', `100% human hair, ${span(p)}`, p.key === 'w26' ? '180% density' : '150% or 180% density'],
  bundle: [`${p.line} 100% human hair`, `Lengths ${span(p)}`, 'Priced per bundle'],
  closure: [`${p.line} lace closure`, '100% human hair', `Lengths ${span(p)}`],
}[p.type]);
const aboutLine = {
  w26: 'The 2x6 closure gives you a long, narrow part down the middle, and the glueless cap goes on and comes off without adhesive.',
  w55: 'The 5x5 closure leaves room to wear your part in the middle or off to one side. Pick 150% density for a lighter feel or 180% for more fullness.',
  virgin: 'Virgin human hair, sewn on a weft.',
  raw: 'Raw human hair, sewn on a weft.',
  c26hd: 'HD lace is the finest, most sheer option. The 2x6 shape gives a deep middle part.',
  c26tr: 'Transparent lace is a little sturdier than HD. The 2x6 shape gives a deep middle part.',
  c44hd: 'HD lace is the finest, most sheer option. The 4x4 shape lets you part in the middle or to the side.',
  c44tr: 'Transparent lace is a little sturdier than HD. The 4x4 shape lets you part in the middle or to the side.',
};
const pair = p => (p.type === 'wig'
  ? [...of('wig').filter(q => q !== p && q.family === p.family), ...of('wig').filter(q => q.family !== p.family)]
  : [...products.filter(q => q.textureKey === p.textureKey && q.type !== p.type), ...products.filter(q => q.key === p.key && q !== p && q.family === p.family), ...products.filter(q => q.key === p.key && q.family !== p.family)]).slice(0, 4);

for (const p of products) {
  const tables = PRICES[p.table], ds = Object.keys(tables), d0 = ds.at(-1), lens = Object.keys(tables[d0]), l0 = lens[0], n = photos[p.img];
  const cat = { wig: ['/wigs/', 'Wigs'], bundle: ['/bundles/', 'Bundles'], closure: ['/closures/', 'Closures'] }[p.type];
  const alt = p.type === 'wig' ? ['front view', 'parting and hairline', 'texture at the ends'] : [];
  const sel = (id, label, opts, hint = '') => `<div class="f"><label for="${id}">${label}</label>${hint}<select id="${id}" name="${id}">${opts}</select></div>`;
  page(`/product/${p.slug}/`, { title: p.name, desc: `${p.name}. ${p.blurb} ${span(p)}, from ${$(p.from)}.`, image: img(p), cls: 'pdp',
    ld: [{ '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.blurb, brand: { '@type': 'Brand', name: site.name }, ...(site.url && { image: site.url + img(p) }), offers: { '@type': 'AggregateOffer', priceCurrency: 'USD', lowPrice: p.from, highPrice: p.to + (p.type === 'wig' ? CUSTOMIZATION.price : 0), offerCount: lens.length * ds.length } }],
    body: `<div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><a href="${cat[0]}">${cat[1]}</a><span aria-current="page">${esc(p.name)}</span></nav>
<div class="prod"><div class="gal"><div class="main"><img id="main-img" src="${img(p)}" alt="${esc(p.name)}" width="900" height="900" fetchpriority="high"></div>
${n > 1 ? `<div class="thumbs">${Array.from({ length: n }, (_, i) => `<button type="button" aria-pressed="${i === 0}" data-src="${img(p, i + 1)}" aria-label="Show photo ${i + 1}${alt[i] ? ', ' + alt[i] : ''}"><img src="${img(p, i + 1, true)}" alt="" width="520" height="520"></button>`).join('')}</div>` : ''}</div>
<form class="buy" data-slug="${p.slug}"><h1>${esc(p.name)}</h1><p class="price" aria-live="polite"><output>${$(tables[d0][l0])}</output>${p.type === 'bundle' ? '<span> per bundle</span>' : ''}</p>
<ul class="facts">${facts(p).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
${sel('length', 'Length', lens.map(l => `<option value="${l}">${l} inch, ${$(tables[d0][l])}</option>`).join(''), '<button type="button" class="lk" data-open="guide">Length guide</button>')}
${p.type === 'wig' ? sel('density', 'Density', ds.map(d => `<option value="${d}"${d === d0 ? ' selected' : ''}>${d}%</option>`).join('')) + sel('cap', 'Cap size', CAPS.map(c => `<option value="${c[0]}"${c[0] === 'M' ? ' selected' : ''}>${c[1]}, ${esc(c[2])}</option>`).join(''), '<button type="button" class="lk" data-open="guide">How to measure</button>') + sel('custom', 'Customization', `<option value="">None</option><option value="1">${CUSTOMIZATION.label}, +$${CUSTOMIZATION.price}</option>`) : ''}
<div class="go"><div class="qty"><button type="button" data-step="-1" aria-label="One fewer">−</button><input id="qty" name="qty" type="number" inputmode="numeric" min="1" max="20" value="1" aria-label="Quantity"><button type="button" data-step="1" aria-label="One more">+</button></div><button class="btn" type="submit">Add to bag</button></div>
<div class="acc"><details open><summary>About this ${p.type}</summary><p>${esc(p.blurb)} ${aboutLine[p.key]}</p></details>
${p.type === 'wig' ? `<details><summary>What customization includes</summary><p><b>Bleached knots</b> lighten the tiny knots where hair meets lace, so they look more like scalp. <b>Pre-cut lace</b> means the front edge is already trimmed. The <b>secure band</b> is an elastic strap that holds the cap in place.</p></details>` : ''}
${p.type === 'bundle' ? '<details><summary>How many bundles do I need?</summary><p>Three bundles is usual for a full head up to about 18 inches. Longer hair spreads thinner, so most people add a fourth.</p></details>' : ''}
<details><summary>Care</summary>${care}</details>${site.shipping ? `<details><summary>Shipping</summary><p>${esc(site.shipping)}</p></details>` : ''}${site.returns ? `<details><summary>Returns</summary><p>${esc(site.returns)}</p></details>` : ''}</div></form></div></div>
<section class="wrap sec"><h2>${p.type === 'wig' ? 'More wigs to compare' : 'Goes well with'}</h2><div class="grid">${pair(p).map(q => card(q)).join('')}</div></section>
<div class="stick" aria-hidden="true" inert><div><b>${esc(p.name)}</b><span class="sp"></span></div><button class="btn" type="button">Add to bag</button></div>
<dialog class="guide" id="guide" aria-label="Size guide"><button class="ib" data-close aria-label="Close guide">${icon.close}</button><h2>Length guide</h2>${lengths}${p.type === 'wig' ? `<h2>Cap size</h2><p>Wrap a soft tape around your hairline, behind your ears and across the nape of your neck. Measure with your hair flat, or on your scalp if you have lost your hair.</p>${caps}` : ''}</dialog>` });
}

/* ---------- information pages ---------- */
page('/fit-and-care/', { title: 'Fit and care', desc: 'How to measure for a wig cap, choose a length, and look after human hair.', body: `<article class="wrap read"><h1>Fit and care</h1><p class="lede">A few minutes with a soft tape measure is all you need before you order.</p>
<h2>Measure for your cap</h2><p>Start at the middle of your front hairline. Take the tape behind one ear, across the nape of your neck, behind the other ear and back to where you began. Keep it flat and snug, not tight.</p><p>If you still have hair, braid it or smooth it flat first. If you expect to lose it during treatment, measure again afterwards, because your head can measure smaller.</p>${caps}
<h2>Choose a length</h2>${lengths}
<h2>2x6 or 5x5 closure?</h2><p>The closure is the panel of lace where your part sits. A 2x6 closure is narrow and deep, so it suits a long middle part. A 5x5 closure is wider, so you can move the part to the side. Our 2x6 wigs are glueless.</p>
<h2>If your scalp is tender</h2><p>Skip adhesive, and try a soft cotton or bamboo liner under the cap. Wear it for short spells at first. If your scalp is sore or broken, or you are in treatment, check with your care team before wearing a wig.</p>
<h2>Look after the hair</h2>${care}</article>` });

const faqs = [
  ['Is it real hair?', 'Yes. Every wig, bundle and closure we list is 100% human hair.'],
  ['Which wig is easiest if I have never worn one?', 'Start with a 2x6 HD closure wig and add customization. It is glueless, the lace arrives already cut, and the secure band holds it in place.'],
  ['How do I know my cap size?', `Measure around your hairline and the nape of your neck. Small is ${CAPS[0][2]}, medium is ${CAPS[1][2]} and large is ${CAPS[2][2]}. If you are between sizes, write to us.`],
  ['What does density mean?', 'It describes how full the hair is. 150% is the lighter of our two options, and 180% is fuller.'],
  ['What is the difference between HD and transparent lace?', 'HD lace is finer and more sheer. Transparent lace is slightly thicker and a little sturdier.'],
  ['How many bundles do I need?', 'Three for most full installs up to about 18 inches, and usually four for longer lengths.'],
  ...(site.shipping ? [['When will my order arrive?', site.shipping]] : []), ...(site.returns ? [['Can I return something?', site.returns]] : []),
];
page('/faqs/', { title: 'FAQs', desc: 'Answers about cap sizes, density, lace types and choosing a first wig.', ld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  body: `<article class="wrap read"><h1>Questions, answered</h1><div class="acc big">${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div><p>Something else? <a href="/contact/">Write to us</a>.</p></article>` });

page('/about/', { title: 'About', desc: 'Cancer Crowns sells human hair wigs, bundles and closures, with people facing hair loss in mind.', body: `<article class="wrap read"><h1>Hair for every chapter</h1><p class="lede">Cancer Crowns sells human hair wigs, bundles and closures, with people facing hair loss in mind.</p>
<p>Losing your hair can feel like losing a piece of yourself. Choosing new hair should be the gentle part. So we keep it simple: clear photos, caps in three sizes, and a price you can see before you decide.</p>
<p>You will find coily and curly textures here as well as sleek ones, from afro kinky curly to straight. Some people want the hair they had before. Some want something completely different. Both are good reasons.</p>
<div class="trio">${['afro-kinky-curly', 'latin-wave', 'straight'].map(t => { const p = nine.find(x => x.textureKey === t); return `<a href="/product/${p.slug}/"><img src="${img(p, 1, true)}" alt="${esc(p.name)}" width="520" height="520" loading="lazy"></a>`; }).join('')}</div><p><a class="btn" href="/wigs/">See the wigs</a></p></article>` });

page('/contact/', { title: 'Contact', desc: 'Ask Cancer Crowns about textures, cap sizes or an order.', body: `<article class="wrap read"><h1>Contact us</h1><p class="lede">Tell us a little about what you are looking for. Questions about size, texture or an order are all welcome.</p>
<form class="contact"><div class="f"><label for="cn">Your name</label><input id="cn" name="name" autocomplete="name" required></div><div class="f"><label for="ct">What is it about?</label><select id="ct" name="topic"><option>Choosing a wig</option><option>Cap size and fit</option><option>Bundles and closures</option><option>An order</option><option>Something else</option></select></div><div class="f"><label for="cm">Message</label><textarea id="cm" name="message" rows="6" required></textarea></div><button class="btn">Write the email</button><p class="note">This opens your email app with the message filled in. You can also write to <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>.</p></form></article>` });

page('/thank-you/', { title: 'Thank you', desc: 'Your order is confirmed.', noindex: true, cls: 'thanks', body: `<article class="wrap read"><h1>Thank you</h1><p class="lede">Your order is in.</p><p>If you need to change the length or cap size, write to us as soon as you can.</p><p><a class="btn" href="/contact/">Contact us</a></p></article>` });
page('/404', { title: 'Page not found', desc: 'Page not found.', noindex: true, body: `<article class="wrap read"><h1>We can't find that page</h1><p class="lede">It may have moved. Everything we sell is one step away.</p><p><a class="btn" href="/shop/">See all hair</a></p></article>` });

fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n${site.url ? `Sitemap: ${site.url}/sitemap.xml\n` : ''}`);
if (site.url) fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(u => `<url><loc>${site.url}${u}</loc></url>`).join('')}</urlset>`);
console.log(`Built ${pages.length} pages, ${products.length} products`);
