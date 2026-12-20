(() => {
/* Skin guide + hero slider. Product names here link to each product's own page; prices come from site-config.js. */
const C = window.STORE_CONFIG, PR = window.PRODUCTS, NR = window.NR, up = window.SITE_UI.unitPrice;
const $ = (i) => document.getElementById('g-' + i), id = (i) => document.getElementById(i);
const el = (t, x, p) => { const e = document.createElement(t); e.textContent = x; p.appendChild(e); return e; };
const md = (e, t) => { e.textContent = ''; String(t).split('**').forEach((x, i) => { if (!x) return; if (i % 2) el('strong', x, e); else e.appendChild(document.createTextNode(x)); }); return e; };
const fmt = (n) => `${C.currency} ${Number(n).toLocaleString('en-US')}`;
const wa = (t) => `https://wa.me/${(C.whatsappNumbers && C.whatsappNumbers[0] ? C.whatsappNumbers[0].number : C.whatsappNumber)}?text=${encodeURIComponent(t)}`;
const LG = ['en'], NAMES = ['English'];
const L={
en:{dm:'Want our manual guide? Please DM the NaturaChem community.',ol:'Other concern? Type it here',ob:'Check',un:'We could not match this concern. Please message NaturaChem on Instagram so our team can help.',se:'Please see a dermatologist or doctor about this before trying new products.',a:'1. Your skin type',b:'2. Your concern',s:['Oily','Dry','Combination','Sensitive','Normal'],c:['Pimples','Dark spots','Tanning','Dryness'],pl:'I am pregnant, breastfeeding or have allergies',pick:'Choose your skin type and concern to see your products and guide.',prod:'Your products',guide:'Your guide',am:'Morning',pm:'Night',n2:'2 nights a week',warn:'⚠️ Please check with a doctor or pharmacist before using these products.',tips:'**Do a patch test behind the ear first.** Add one new product at a time. Results can take 4 to 12 weeks and vary.',derm:'For painful, deep or spreading skin problems, see a dermatologist.',d:'General skincare information, not medical advice.',u:{cl:'Cleans your skin gently.',se:'Niacinamide helps with oil, pimples and dark marks.',ex:'Helps remove dull, tanned layers. Use 2 nights a week only.',mo:'Keeps skin soft and supports the skin barrier.',su:'Use every morning. Reapply every 2 to 3 hours outdoors.'}}};
Object.assign(L.en, { add: 'Add routine to bag', ord: 'Order this routine on WhatsApp', tot: 'Routine total', dm: 'Want a personal routine? Message us on WhatsApp.' });
const AB = {
  en: [['Why NaturaChem?', '**Nature inspires. Chemistry explains.** We bring you both.'], ['Is 100% natural always safe?', '**No.** Poison ivy is natural too. Safety depends on the ingredient, the dose and your skin.'], ['What is a chemical?', 'Water. Oxygen. Vitamin C. All matter is chemistry, so **“chemical-free” skincare doesn’t exist.**'], ['Our standard', 'Clear ingredients. Honest claims. **Patch test first. No miracles.**']]
};
let lg = 'en', s = -1, c = -1;
const chips = (box, names, sel, fn) => { box.textContent = ''; names.forEach((n, i) => { const b = el('button', n, box); b.type = 'button'; b.setAttribute('aria-pressed', i === sel); b.onclick = () => { fn(i); show(); }; }); };
function pick(s, c, care) {
  const gentle = s === 1 || s === 3 || c === 3;
  const cl = ['cl', s === 0 && c !== 3 ? 'nr-13' : 'nr-12'];
  let t = null; if (!care) { if (c === 2 && !gentle) t = ['ex', 'nr-26']; else if (c !== 3) t = ['se', 'nr-33']; }
  const mo = s === 3 ? ['mo', 'nr-38'] : (gentle || s === 2 || care || (t && t[0] === 'ex')) ? ['mo', 'nr-06'] : null;
  const su = ['su', c === 2 ? 'nr-16' : s === 3 ? 'nr-17' : gentle ? 'nr-03' : s === 0 ? 'nr-02' : 'nr-17'];
  return { cl, t, mo, su };
}
const SERIOUS=/pain|rash|itch|burn|swell|swollen|bleed|cyst|allerg|eczema|psoria|infect|fung|wound|sore|blister|spreading/i;
const KEYS=[/pimple|acne|breakout|blackhead|oily/i,/dark ?spot|mark|pigment|blemish/i,/\btan(ned|ning)?\b|sun ?burn/i,/\bdry|dryness|flak/i];
function match(x){return SERIOUS.test(x)?-3:(i=>i<0?-2:i)(KEYS.findIndex(k=>k.test(x)))}
function typed(){const x=$('o').value.trim();if(!x)return;c=match(x);if(/pregnan|breast ?feed|allerg/i.test(x))$('pg').checked=true;show()}

function renderAbout() {
  const abL = id('ab-l'); if (abL) { abL.textContent = ''; abL.hidden = true; }
  const qa = id('chemQA'); qa.textContent = '';
  AB[lg].forEach(([q, a]) => { const d = document.createElement('details'); d.open = true; el('summary', q, d); md(el('p', '', d), a); qa.appendChild(d); });
  const A = C.about || {}, st = id('storyBox'); st.textContent = '';
  const story = (A.story && (A.story[lg] || A.story.en)) || '';
  md(el('p', '', st), story || 'Our story will appear here.').className = story ? '' : 'ph';
  const fg = id('founderGrid'); fg.textContent = '';
  (A.founders || []).forEach((f) => {
    const d = el('div', '', fg); d.className = 'founder' + (f.name ? '' : ' ph');
    if (f.photo) { const im = document.createElement('img'); im.src = f.photo; im.alt = f.name || ''; d.appendChild(im); }
    el('h3', f.name || 'Name', d); el('span', (f.role && (f.role[lg] || f.role.en)) || '', d);
    md(el('p', '', d), (f.bio && (f.bio[lg] || f.bio.en)) || 'Short bio goes here.');
  });
}
function show() {
  const u = L[lg], P = (k) => PR.find((p) => p.id === k);
  renderAbout();
  const gl = $('l'); if (gl) { gl.textContent = ''; gl.hidden = true; }
  $('h1').textContent = u.a; $('h2').textContent = u.b; $('pl').textContent = u.pl; $('d').textContent = u.d;
  $('dm').textContent = u.dm; $('dm').href = wa('Hello NaturaChem! I’d like help choosing a routine.');
  chips($('s'), u.s, s, (i) => (s = i)); chips($('c'), u.c, c, (i) => (c = i));
  $('ol').textContent = u.ol; $('ob').textContent = u.ob;
  const r = $('r'); r.textContent = '';
  if (c === -3) { md(el('p', '', r), '**' + u.se + '**'); return; }
  if (c === -2) { el('p', u.un, r); return; }
  if (s < 0 || c < 0) { el('p', u.pick, r); return; }
  const care = $('pg').checked, { cl, t, mo, su } = pick(s, c, care);
  const items = [cl, t, mo, su].filter((x) => x && P(x[1]));
  if (care) md(el('p', '', r), '**' + u.warn + '**');
  el('h3', u.prod, r);
  items.forEach(([k, pid]) => { const p = P(pid), d = el('div', '', r); d.className = 'g-p'; const sg = el('strong', '', d), ln = document.createElement('a'); ln.href = p.url; ln.textContent = p.name; sg.appendChild(ln); sg.appendChild(document.createTextNode(' — ' + fmt(up(p)))); el('p', u.u[k], d); });
  const rl = (pre, a) => { const q = el('p', pre, r); a.filter((x) => x && P(x[1])).forEach((x, i) => { if (i) q.appendChild(document.createTextNode(' → ')); const l = document.createElement('a'); l.href = P(x[1]).url; l.textContent = P(x[1]).name; q.appendChild(l); }); };
  const se = t && t[0] === 'se' ? t : null;
  el('h3', u.guide, r);
  rl('☀️ ' + u.am + ': ', [cl, se, mo, su]);
  rl('🌙 ' + u.pm + ': ', [cl, se, mo]);
  if (t && t[0] === 'ex') rl(u.n2 + ': ', [cl, t, mo]);
  md(el('p', '', r), u.tips); md(el('p', '', r), u.derm);
  const total = items.reduce((a, x) => a + up(P(x[1])), 0);
  el('p', u.tot + ': ' + fmt(total), r).className = 'g-total';
  const row = el('div', '', r); row.className = 'g-actions';
  const add = el('button', u.add, row); add.type = 'button'; add.className = 'btn btn-primary';
  add.onclick = () => { items.forEach((x) => NR.addToCart(x[1])); NR.setCartOpen(true); };
  const o = el('a', u.ord, row); o.className = 'btn btn-secondary'; o.target = '_blank'; o.rel = 'noopener';
  o.href = wa(`Hello NaturaChem! I’d like this routine (skin: ${L.en.s[s]}, concern: ${L.en.c[c]}):\n` + items.map((x, i) => `${i + 1}. ${P(x[1]).name} — ${fmt(up(P(x[1])))}`).join('\n') + `\nTotal: ${fmt(total)}` + (care ? '\nNote: pregnancy / breastfeeding / allergies' : ''));
}
function banners() {
  const box = id('slides'), dots = id('dots'), list = C.banners || [], sec = id('bannerSlider');
  let i = 0, timer, x0 = null, moved = false;
  const go = (n) => { i = (n + list.length) % list.length; box.style.transform = `translateX(-${i * 100}%)`; [...dots.children].forEach((d, k) => d.setAttribute('aria-current', k === i)); };
  const stop = () => clearInterval(timer);
  const play = () => { stop(); if (list.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => go(i + 1), 5000); };
  list.forEach((b, n) => {
    const p = b.product && PR.find((x) => x.id === b.product), img = b.image || (p && p.image);
    const a = document.createElement('div'); a.className = 'nr-slide';
    if (img) a.style.backgroundImage = `url("${img}")`;
    el('span', b.eyebrow || (p && p.badge) || '', a).className = 'eyebrow'; el('h2', b.title || (p && p.name) || '', a); el('p', b.text || (p && p.description) || '', a);
    box.appendChild(a);
    const d = el('button', '', dots); d.type = 'button'; d.setAttribute('aria-label', 'Slide ' + (n + 1)); d.onclick = () => { go(n); play(); };
  });
  sec.addEventListener('mouseenter', stop); sec.addEventListener('mouseleave', play);
  sec.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; moved = false; stop(); }, { passive: true });
  sec.addEventListener('touchend', (e) => { if (x0 !== null) { const dx = e.changedTouches[0].clientX - x0; moved = Math.abs(dx) > 40; if (moved) go(i + (dx < 0 ? 1 : -1)); } x0 = null; play(); });
  sec.addEventListener('click', (e) => { if (e.target.closest('.nr-dots button')) return; if (moved) { moved = false; return; } go(i + 1); play(); });
  go(0); play();
}
function tiles() {
  const ct = id('concernTiles'), bt = id('brandTiles');
  [['Acne & Oil', 'acne'], ['Dark Spots', 'dark-spots'], ['Tanning', 'tanning'], ['Dryness & Barrier', 'dryness']].forEach(([n, f], k) => {
    const b = el('button', '', ct); b.type = 'button'; b.className = 'tile';
    const im = new Image(); im.alt = ''; im.onerror = () => im.remove(); im.src = `assets/concerns/${f}.jpg`; b.appendChild(im);
    el('span', n, b); b.onclick = () => { c = k; show(); id('guide').scrollIntoView({ behavior: 'smooth' }); };
  });
  [['The Derma Co', 'derma-co'], ['Minimalist', 'minimalist'], ['Plum', 'plum'], ['Cetaphil', 'cetaphil'], ['Deconstruct', 'deconstruct'], ['Chemist at Play', 'chemist-at-play'], ['Lotus', 'lotus'], ['Olay', 'olay'], ['Bare Anatomy', 'bare-anatomy'], ['Plix', 'plix']].forEach(([n, f]) => {
    const b = el('button', '', bt); b.type = 'button'; b.className = 'tile'; b.setAttribute('aria-label', n);
    const im = new Image(); im.alt = n; im.onerror = () => { im.remove(); el('span', n, b); }; im.src = `assets/brands/${f}.png`; b.appendChild(im);
    b.onclick = () => { NR.handleSearchInput(n); NR.setCategory('all'); id('shop').scrollIntoView({ behavior: 'smooth' }); };
  });
}
$('pg').onchange = show; $('ob').onclick = typed; $('o').onkeydown = (e) => { if (e.key === 'Enter') typed(); };
banners(); tiles(); show();
})();
