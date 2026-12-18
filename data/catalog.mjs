// Single source of truth for products and prices.
// Used by the site build AND by the checkout function, so the two can never disagree.
// Prices are US dollars, copied from the client's "Prices - CC" and "closures.docx".

const L = (start, prices) => Object.fromEntries(prices.map((p, i) => [start + i * 2, p]));

export const CUSTOMIZATION = { price: 15, label: 'Bleached knots, pre-cut lace and secure band' };
export const CAPS = [['S', 'Small', '21.5"'], ['M', 'Medium', '22.5"'], ['L', 'Large', '23.5"']];

// length -> price. Wigs with a density choice have one table per density.
export const PRICES = {
  w26_straight: { 180: L(14, [171, 187, 223, 241, 268, 286, 335, 360, 380]) },
  w26_wave:     { 180: L(14, [179, 194, 220, 249, 276, 294, 344, 368, 387]) },
  w26_textured: { 180: L(14, [184, 200, 226, 254, 281, 289, 350, 373, 393]) },
  // 16" is dearer than 18" in the client's sheet (298/305 v 259/266). Kept as written; confirm with client.
  w55_jet:      { 150: L(14, [227, 298, 259, 276, 306, 316, 364, 382, 400]), 180: L(14, [232, 305, 266, 284, 314, 325, 376, 394, 413]) },
  w55_water:    { 150: L(14, [188, 200, 219, 235, 264, 289, 321, 344, 365]), 180: L(14, [194, 206, 230, 244, 272, 294, 334, 361, 383]) },
  w55_highlight:{ 150: L(14, [218, 232, 250, 267, 297, 308, 355, 374, 391]), 180: L(14, [223, 237, 257, 275, 305, 316, 367, 386, 404]) },

  virgin_a: { '-': L(10, [54, 55, 61, 65, 75, 82, 91, 110, 125, 130, 135]) },
  virgin_b: { '-': L(10, [55, 58, 62, 66, 76, 83, 93, 110, 128, 133, 138]) },
  virgin_c: { '-': L(10, [63, 64, 70, 74, 84, 91, 100, 111, 123, 128, 136]) },
  raw_a: { '-': L(12, [127, 137, 150, 159, 167, 180, 188, 196, 202]) },
  raw_b: { '-': L(12, [125, 130, 140, 155, 160, 175, 185, 190, 195]) },
  raw_c: { '-': L(12, [131, 141, 154, 163, 171, 185, 195, 201, 206]) },

  c26hd_body:   { '-': L(14, [70, 80, 90, 100]) },
  c26hd_jet:    { '-': L(14, [90, 97, 102, 105]) },
  c26hd_wave:   { '-': L(14, [70, 80, 90, 100]) },
  c26hd_tex:    { '-': L(14, [72, 82, 92, 102]) },
  c26tr_body:   { '-': L(12, [63, 65, 70, 75, 80]) },
  c26tr_str:    { '-': L(12, [61, 67, 71, 73, 78]) },
  c26tr_wave:   { '-': L(12, [63, 65, 70, 75, 80]) },
  c26tr_tex:    { '-': L(12, [65, 69, 75, 80, 85]) },
  c44tr_wave:   { '-': L(12, [66, 72, 79, 85, 95]) },
  c44tr_tex:    { '-': L(12, [74, 84, 94, 104, 114]) },
  c44tr_str:    { '-': L(12, [64, 75, 85, 95, 105]) },
  // The client's sheet says 27" for the last 4x4 HD row. The supplier's fourth length is 20", so 20" is used.
  c44hd_wave:   { '-': L(14, [99, 109, 119, 129]) },
  c44hd_str:    { '-': L(14, [97, 107, 117, 127]) },
  c44hd_jet:    { '-': L(14, [116, 122, 126, 129]) },
};

export const TEXTURES = {
  'straight': ['Straight', 'straight', 'Smooth and sleek from root to end.'],
  'yaki-straight': ['Yaki Straight', 'straight', 'Straight with the light texture of freshly relaxed hair.'],
  'kinky-straight': ['Kinky Straight', 'straight', 'Full and blown-out, like natural hair pressed with a little body left in.'],
  'body-wave': ['Body Wave', 'wavy', 'Loose S-shaped waves with soft movement.'],
  'loose-wave': ['Loose Wave', 'wavy', 'Round, open waves, a little more defined than body wave.'],
  'deep-wave': ['Deep Wave', 'wavy', 'Close, ripple-like waves that hold their shape to the ends.'],
  'latin-wave': ['Latin Wave', 'wavy', 'Waves at the crown that loosen into spiral ends.'],
  'water-wave': ['Water Wave', 'wavy', 'Small, springy waves with a wet-set look.'],
  'natural-wave': ['Natural Wave', 'wavy', 'An easy, barely-there wave.'],
  'beach-wave': ['Beach Wave', 'wavy', 'Undone waves with separated ends.'],
  'ocean-wave': ['Ocean Wave', 'wavy', 'Tight waves with plenty of volume.'],
  'deep-curly': ['Deep Curly', 'curly', 'Defined ringlets from mid-length down.'],
  'messy-curl': ['Messy Curl', 'curly', 'Loose, mixed curls that fall a little differently each time.'],
  'loose-curl': ['Loose Curl', 'curly', 'Big, soft barrel curls.'],
  'italian-curl': ['Italian Curl', 'curly', 'Bouncy curls with lots of separation.'],
  'jerry-curl': ['Jerry Curl', 'curly', 'Small, even spiral curls.'],
  'tight-curl': ['Tight Curl', 'curly', 'Compact curls with strong definition.'],
  'kinky-curly': ['Kinky Curly', 'curly', 'Full, coiled curls.'],
  'extra-kinky-curl': ['Extra Kinky Curly', 'curly', 'Dense coils with maximum fullness.'],
  'afro-kinky-curly': ['Afro Kinky Curly', 'curly', 'Soft, tightly coiled hair with natural volume.'],
  'jet-black-body-wave': ['Jet Black Body Wave', 'wavy', 'Loose S-shaped waves in a deep #1 jet black.'],
  'dark-root-highlight': ['Dark Root Highlight', 'straight', 'Sleek and straight, dark at the root with honey highlights throughout.'],
};

const GROUPS = [
  ['wig', '2x6 HD', 'w26', '2x6 HD Closure Wig', { w26_straight: 'straight body-wave', w26_wave: 'deep-wave latin-wave', w26_textured: 'kinky-straight afro-kinky-curly deep-curly messy-curl yaki-straight' }],
  ['wig', '5x5 HD', 'w55', '5x5 HD Closure Wig', { w55_jet: 'jet-black-body-wave', w55_water: 'water-wave', w55_highlight: 'dark-root-highlight' }],
  ['bundle', 'Virgin', 'virgin', 'Virgin Hair Bundle', { virgin_a: 'straight body-wave', virgin_b: 'deep-wave latin-wave loose-wave', virgin_c: 'deep-curly afro-kinky-curly kinky-straight loose-curl extra-kinky-curl' }],
  ['bundle', 'Raw', 'raw', 'Raw Hair Bundle', { raw_a: 'straight body-wave', raw_b: 'deep-wave loose-wave water-wave natural-wave beach-wave ocean-wave latin-wave', raw_c: 'kinky-curly tight-curl jerry-curl italian-curl messy-curl afro-kinky-curly kinky-straight yaki-straight extra-kinky-curl' }],
  ['closure', '2x6 HD', 'c26hd', '2x6 HD Closure', { c26hd_body: 'body-wave', c26hd_jet: 'jet-black-body-wave', c26hd_wave: 'deep-wave loose-wave', c26hd_tex: 'straight kinky-curly yaki-straight jerry-curl afro-kinky-curly' }],
  ['closure', '2x6 Transparent', 'c26tr', '2x6 Transparent Closure', { c26tr_body: 'body-wave', c26tr_str: 'straight', c26tr_wave: 'deep-wave loose-wave', c26tr_tex: 'yaki-straight jerry-curl afro-kinky-curly' }],
  ['closure', '4x4 HD', 'c44hd', '4x4 HD Closure', { c44hd_wave: 'body-wave deep-wave loose-wave', c44hd_str: 'straight', c44hd_jet: 'jet-black-body-wave' }],
  ['closure', '4x4 Transparent', 'c44tr', '4x4 Transparent Closure', { c44tr_str: 'straight', c44tr_wave: 'body-wave latin-wave deep-wave loose-wave beach-wave water-wave natural-wave ocean-wave', c44tr_tex: 'deep-curly extra-kinky-curl tight-curl yaki-straight kinky-straight loose-curl italian-curl messy-curl jerry-curl afro-kinky-curly' }],
];

const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const products = GROUPS.flatMap(([type, line, key, suffix, tables]) =>
  Object.entries(tables).flatMap(([table, list]) => list.split(' ').map(t => {
    const [texture, family, blurb] = TEXTURES[t];
    const all = Object.values(PRICES[table]).flatMap(x => Object.values(x));
    return { type, line, key, img: `${key}-${t}`, textureKey: t, texture, family, blurb, table,
      name: `${texture} ${suffix}`, slug: slugify(`${texture} ${suffix}`), from: Math.min(...all), to: Math.max(...all) };
  })));

export const bySlug = Object.fromEntries(products.map(p => [p.slug, p]));

/** Price of one unit, or null when the combination does not exist. */
export function unitPrice(slug, { length, density, cap, custom } = {}) {
  const p = Object.hasOwn(bySlug, slug) ? bySlug[slug] : null;
  if (!p) return null;
  const tables = PRICES[p.table];
  const d = p.type === 'wig' ? String(density) : '-';
  if (!Object.hasOwn(tables, d) || !Object.hasOwn(tables[d], String(length))) return null;
  if (p.type === 'wig' && !CAPS.some(c => c[0] === cap)) return null;
  return tables[d][length] + (p.type === 'wig' && custom === true ? CUSTOMIZATION.price : 0);
}

export function describe(slug, { length, density, cap, custom } = {}) {
  const p = bySlug[slug];
  const out = [`${length}"`];
  if (p.type === 'wig') {
    out.push(`${density}% density`, `${CAPS.find(c => c[0] === cap)[1]} cap`);
    if (custom === true) out.push(CUSTOMIZATION.label);
  }
  return out.join(', ');
}
