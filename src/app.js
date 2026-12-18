(() => {
  const q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
  const usd = n => '$' + n.toLocaleString('en-US'), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const email = document.body.dataset.email, KEY = 'cc-bag';

  /* menu */
  const mb = q('.menu-btn');
  mb.onclick = () => mb.setAttribute('aria-expanded', document.body.classList.toggle('nav-open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { mb.click(); mb.focus(); } });

  /* dialogs */
  qa('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
  qa('[data-open]').forEach(b => b.onclick = () => document.getElementById(b.dataset.open).showModal());

  /* bag */
  const price = l => {
    const p = CC.items[l.slug], t = p && CC.prices[p.t], d = t && t[p.k === 'wig' ? l.density : '-'];
    return d && d[l.length] ? d[l.length] + (p.k === 'wig' && l.custom ? CC.custom.price : 0) : null;
  };
  const same = (a, b) => ['slug', 'length', 'density', 'cap', 'custom'].every(k => a[k] === b[k]);
  let mem = [];
  const load = () => {
    try { mem = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
    return (Array.isArray(mem) ? mem : []).filter(l => l && price(l) !== null && l.qty > 0);
  };
  const save = b => { mem = b; try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {} draw(); };
  const opts = l => {
    const o = [`${l.length} inch`];
    if (CC.items[l.slug].k === 'wig') { o.push(`${l.density}% density`, `${CC.caps.find(c => c[0] === l.cap)?.[1]} cap`); if (l.custom) o.push('customized'); }
    return o.join(', ');
  };
  const sum = b => b.reduce((s, l) => s + price(l) * l.qty, 0);
  const bag = q('.bag'), body = q('.bag-body'), foot = q('.bag-foot'), count = q('.count'), bagBtn = q('.bag-btn');
  function draw() {
    const b = load(), n = b.reduce((s, l) => s + l.qty, 0);
    count.hidden = !n; count.textContent = n;
    bagBtn.setAttribute('aria-label', `Open bag, ${n} item${n === 1 ? '' : 's'}`);
    body.innerHTML = b.length ? b.map((l, i) => `<div class="li"><img src="${CC.items[l.slug].i}" alt="" width="88" height="88"><div><a href="/product/${l.slug}/">${esc(CC.items[l.slug].n)}</a><p>${esc(opts(l))}</p><div class="li-b"><div class="qty"><button data-i="${i}" data-d="-1" aria-label="One fewer">−</button><span>${l.qty}</span><button data-i="${i}" data-d="1" aria-label="One more"${l.qty >= 20 ? ' disabled' : ''}>+</button></div><button class="lk" data-i="${i}" data-d="x">Remove</button></div></div><b>${usd(price(l) * l.qty)}</b></div>`).join('')
      : '<div class="empty"><p>Your bag is empty.</p><a class="btn" href="/wigs/">See the wigs</a></div>';
    foot.innerHTML = b.length ? `<p class="tot"><span>Subtotal</span><b>${usd(sum(b))}</b></p><button class="btn" id="pay">Check out</button><div class="msg" role="status"></div>` : '';
  }
  bagBtn.onclick = () => { draw(); bag.showModal(); };
  body.onclick = e => {
    const t = e.target.closest('[data-d]'); if (!t) return;
    const b = load(), i = +t.dataset.i, d = t.dataset.d;
    if (d === 'x') b.splice(i, 1); else { b[i].qty += +d; if (b[i].qty < 1) b.splice(i, 1); }
    save(b);
    (q(`[data-i="${Math.min(i, b.length - 1)}"][data-d="${d}"]:not(:disabled)`, body) || q('[data-close]', bag)).focus();
  };
  foot.onclick = async e => {
    if (e.target.id !== 'pay') return;
    const b = load(), btn = e.target, msg = q('.msg', foot);
    btn.disabled = true; btn.textContent = 'Opening checkout…'; msg.textContent = '';
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: b }) });
      const d = await r.json();
      if (!r.ok || !d.url) throw new Error(d.error);
      location.href = d.url;
    } catch {
      const text = 'Hello, I would like to order:\n\n' + b.map(l => `${l.qty} x ${CC.items[l.slug].n} (${opts(l)}) ${usd(price(l) * l.qty)}`).join('\n') + `\n\nSubtotal: ${usd(sum(b))}`;
      msg.innerHTML = `<p>Card checkout isn't available right now. Your bag is saved.${email ? ' You can send us the order by email instead.' : ''}</p>${email ? `<a class="btn ghost" href="mailto:${email}?subject=${encodeURIComponent('Order from the website')}&body=${encodeURIComponent(text)}">Email this order</a>` : ''}`;
      btn.disabled = false; btn.textContent = 'Check out';
    }
  };
  if (document.body.classList.contains('thanks') && new URLSearchParams(location.search).has('session_id')) save([]);
  addEventListener('storage', e => { if (e.key === KEY) draw(); });
  addEventListener('pageshow', draw);
  draw();

  /* home: texture picker */
  const pick = q('.pick');
  if (pick) {
    const im = q('.hero-img img'), a = q('.hero-now .btn');
    pick.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      qa('button', pick).forEach(x => x.setAttribute('aria-pressed', x === b));
      const next = new Image();
      next.onload = () => {
        if (b.getAttribute('aria-pressed') !== 'true') return;
        im.src = next.src; im.alt = b.dataset.name + ' wig';
        im.classList.remove('in'); void im.offsetWidth; im.classList.add('in');
      };
      next.src = b.dataset.img;
      a.href = b.dataset.href; q('.n', a).textContent = b.dataset.name; q('.p', a).textContent = '$' + b.dataset.from;
      q('.hero-now .blurb').textContent = b.dataset.blurb;
    };
  }

  /* listings */
  const grid = q('#grid');
  if (grid) {
    const cards = qa('.card', grid), inp = q('#q'), sort = q('#sort'), ps = new URLSearchParams(location.search), st = {};
    const apply = () => {
      const w = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const show = cards.filter(c => w.every(x => c.dataset.name.includes(x)) && Object.entries(st).every(([k, v]) => !v || c.dataset[k] === v));
      const by = { lo: (a, b) => a.dataset.from - b.dataset.from, hi: (a, b) => b.dataset.from - a.dataset.from, az: (a, b) => a.dataset.name.localeCompare(b.dataset.name) }[sort.value];
      grid.replaceChildren(...(by ? [...show].sort(by) : show));
      q('.found').textContent = `${show.length} style${show.length === 1 ? '' : 's'}`;
      q('.none').hidden = !!show.length;
      const u = new URLSearchParams();
      if (inp.value.trim()) u.set('q', inp.value.trim());
      if (sort.value) u.set('sort', sort.value);
      Object.entries(st).forEach(([k, v]) => v && u.set(k, v));
      history.replaceState(null, '', location.pathname + (u.size ? '?' + u : ''));
    };
    const set = (g, v) => {
      const bs = qa('button', g), hit = bs.find(b => b.dataset.v === v) || bs[0];
      bs.forEach(b => b.setAttribute('aria-pressed', b === hit)); st[g.dataset.filter] = hit.dataset.v;
    };
    qa('.chips').forEach(g => { set(g, ps.get(g.dataset.filter) || ''); g.onclick = e => { const b = e.target.closest('button'); if (b) { set(g, b.dataset.v); apply(); } }; });
    inp.value = ps.get('q') || '';
    if ([...sort.options].some(o => o.value === ps.get('sort'))) sort.value = ps.get('sort');
    inp.oninput = apply; sort.onchange = apply;
    q('#clear').onclick = () => { inp.value = ''; sort.value = ''; qa('.chips').forEach(g => set(g, '')); apply(); inp.focus(); };
    apply();
    if (ps.get('focus') === 'search') inp.focus();
  }

  /* product page */
  const f = q('.buy');
  if (f) {
    const el = n => q(`[name="${n}"]`, f), out = q('.price output'), sp = q('.stick .sp'), item = CC.items[f.dataset.slug];
    const line = () => ({ slug: f.dataset.slug, length: el('length').value, density: el('density')?.value || '', cap: el('cap')?.value || '', custom: el('custom')?.value === '1', qty: Math.min(20, Math.max(1, parseInt(el('qty').value, 10) || 1)) });
    const upd = () => {
      const l = line(), t = CC.prices[item.t][l.density || '-'];
      [...el('length').options].forEach(o => { o.textContent = `${o.value} inch, ${usd(t[o.value])}`; });
      out.textContent = usd(price(l)); sp.textContent = `${usd(price(l))}, ${opts(l)}`;
    };
    f.addEventListener('change', e => { if (e.target.name === 'qty') el('qty').value = line().qty; upd(); });
    qa('[data-step]', f).forEach(b => b.onclick = () => { el('qty').value = Math.min(20, Math.max(1, line().qty + +b.dataset.step)); });
    const add = () => {
      const l = line(), b = load(), x = b.find(y => same(y, l));
      if (x) x.qty = Math.min(20, x.qty + l.qty); else b.push(l);
      save(b); bag.showModal();
    };
    f.onsubmit = e => { e.preventDefault(); add(); };
    const stick = q('.stick'); q('.btn', stick).onclick = add;
    new IntersectionObserver(([e]) => {
      const on = !e.isIntersecting;
      stick.classList.toggle('on', on); stick.inert = !on; stick.setAttribute('aria-hidden', !on);
    }, { rootMargin: '0px 0px 99999px 0px' }).observe(q('.go', f)); // only "above the screen" counts as out of view
    qa('.thumbs button').forEach(b => b.onclick = () => { qa('.thumbs button').forEach(x => x.setAttribute('aria-pressed', x === b)); q('#main-img').src = b.dataset.src; });
    addEventListener('pageshow', upd);
    upd();
  }

  /* contact */
  const c = q('.contact');
  if (c) c.onsubmit = e => {
    e.preventDefault();
    const d = new FormData(c);
    location.href = `mailto:${email}?subject=${encodeURIComponent(d.get('topic') + ', from ' + d.get('name'))}&body=${encodeURIComponent(d.get('message') + '\n\n' + d.get('name'))}`;
  };
})();
