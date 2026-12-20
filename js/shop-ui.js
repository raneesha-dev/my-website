/* =====================================================================
   SHOP-UI — builds the parts of the page that come from site-config.js:
   promo banner, categories, filter pills, budget buttons, social icons,
   WhatsApp links, brand identity and Curated Authenticity.
   It also holds the ONE price calculator used by the pop-up, the bag and
   the guide:   total = (price x qty) - discount + delivery
   (discount is taken from the product price only; delivery is added after.)
   You normally never edit this file. Loaded BEFORE app.js.
   ===================================================================== */
(() => {
  const S = window.SITE, IC = window.ICONS || {}, $ = (id) => document.getElementById(id);

  /* ---------- small helpers ---------- */
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => `${S.currency} ${Number(n).toLocaleString("en-US")}`;
  const icon = (n) => (IC[n] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>` : '<span class="icon-slot" aria-hidden="true"></span>');
  const unitPrice = (p) => p.salePrice ?? p.price;                       // price the customer really pays
  const inBudget = (p, id) => { const b = S.budgets.find((x) => x.id === id); const v = unitPrice(p); return !b || (v >= b.min && v <= b.max); };
  const discountEligible = (p) => inBudget(p, S.discount.budgetId);      // Low Budget products only
  const minQty = S.discount.minQty || 2;
  const perItemAmount = S.discount.perItemAmount || 100;
  const discountFor = (p, q) => (discountEligible(p) && q >= minQty ? q * perItemAmount : 0);

  /* One product line: product price x qty -> discount -> (delivery added by the caller) */
  const line = (p, q) => {
    const unit = unitPrice(p), sub = unit * q, disc = discountFor(p, q);
    return { unit, qty: q, sub, disc, delivery: Number(p.delivery) || 0, total: sub - disc + (Number(p.delivery) || 0) };
  };
  /* A whole bag: items = [{ p: product, q: quantity }] */
  const bag = (items) => {
    const lines = items.map(({ p, q }) => ({ p, ...line(p, q) }));
    const sub = lines.reduce((a, l) => a + l.sub, 0), disc = lines.reduce((a, l) => a + l.disc, 0);
    const dels = lines.map((l) => l.delivery);
    const delivery = !dels.length ? 0 : S.delivery && S.delivery.bagRule === "sum" ? dels.reduce((a, b) => a + b, 0) : Math.max(...dels);
    return { lines, sub, disc, delivery, total: sub - disc + delivery };
  };
  const tierText = () => `Buy 2: Save ${money(2 * perItemAmount)} · Buy 3: Save ${money(3 * perItemAmount)}`;

  window.SITE_UI = {
    money, icon, esc, inBudget, unitPrice, discountEligible, discountFor, line, bag, tierText,
    catName: (id) => (S.categories.find((c) => c.id === id) || { name: id }).name,
    url: (p) => p.url || `#p-${p.id}`,
    priceHtml: (p) => (p.salePrice != null ? `<s class="price-old">${money(p.price)}</s> <span class="price-now">${money(p.salePrice)}</span>` : money(p.price))
  };
  const cats = S.categories, all = window.PRODUCTS;

  /* ---------- Rotating promo banner (messages + seconds come from site-config.js) ---------- */
  const bar = $("promoBar");
  if (bar) {
    const P = S.promo, secs = Math.max(1, Number(P.intervalSeconds) || 5);
    bar.style.setProperty("--promo-secs", secs + "s");
    bar.innerHTML = `<div class="promo-inner">
      <div class="promo-msgs" aria-live="off">${P.messages.map((m) => `<div class="promo-msg"><span class="promo-ico">${icon(m.icon)}</span><span class="promo-text">${esc(m.text)}${m.note ? ` <small>${esc(m.note)}</small>` : ""}</span></div>`).join("")}</div>
      <a class="promo-join" href="${esc(S.whatsapp.groupUrl)}" target="_blank" rel="noopener">${icon("whatsapp")}<span>${esc(P.joinLabel)}</span></a></div>
      <div class="promo-dots">${P.messages.map(() => "<i></i>").join("")}</div><div class="promo-progress"><b></b></div>`;
    const msgs = [...bar.querySelectorAll(".promo-msg")], dots = [...bar.querySelectorAll(".promo-dots i")], prog = bar.querySelector(".promo-progress b");
    let i = 0;
    const paint = () => {
      msgs.forEach((m, k) => m.classList.toggle("on", k === i));
      dots.forEach((d, k) => d.classList.toggle("on", k === i));
      prog.style.animation = "none"; void prog.offsetWidth; prog.style.animation = "";   // restart the progress line
    };
    paint();
    if (msgs.length > 1) setInterval(() => { i = (i + 1) % msgs.length; paint(); }, secs * 1000);   // exactly intervalSeconds
  }

  /* ---------- WhatsApp links + numbers (all from site-config.js) ---------- */
  document.querySelectorAll("[data-wa-group]").forEach((a) => { a.href = S.whatsapp.groupUrl; });
  document.querySelectorAll("[data-order-numbers]").forEach((b) => {
    b.innerHTML = S.whatsapp.orderNumbers.map((o) => `<a href="https://wa.me/${esc(o.number)}" target="_blank" rel="noopener">+${esc(o.number.replace(/^94(\d{2})(\d{3})(\d{4})$/, "94 $1 $2 $3"))}</a>`).join(" / ");
  });
  const wsel = $("whatsappSelect");
  if (wsel) wsel.innerHTML = S.whatsapp.orderNumbers.map((o) => `<option value="${esc(o.number)}">Send to: ${esc(o.label)}</option>`).join("");

  /* ---------- Mobile menu category links, category tiles, filter pills ---------- */
  document.querySelectorAll('[data-render="category-links"]').forEach((b) => { b.innerHTML = cats.map((c) => `<a href="#shop" data-filter="${esc(c.id)}">${esc(c.name)}</a>`).join(""); });
  const n = (id) => all.filter((p) => p.category === id).length;
  const grid = $("categoryGrid");
  if (grid) grid.innerHTML = cats.map((c) => `<button type="button" class="category-card" data-filter="${esc(c.id)}"><span class="cat-ico">${c.image ? `<img src="${esc(c.image)}" alt="">` : icon(c.icon)}</span><span class="cat-name">${esc(c.name)}</span>${c.note ? `<span class="cat-note">${esc(c.note)}</span>` : ""}<span class="cat-count">${n(c.id) ? n(c.id) + " products" : "Coming soon"}</span></button>`).join("");
  const pills = $("filterPills");
  if (pills) pills.innerHTML = `<button type="button" class="pill active" data-category="all">All (${all.length})</button>` + cats.map((c) => `<button type="button" class="pill" data-category="${esc(c.id)}">${esc(c.name)}</button>`).join("");

  /* ---------- Budget buttons (ranges come from S.budgets) ---------- */
  const budgetNote = (b) => b.note || (b.max >= 999999 ? `${money(b.min)} and above` : b.min <= 0 ? `Under ${money(b.max + 1)}` : `${money(b.min)} – ${money(b.max)}`);
  const bb = $("budgetBar");
  if (bb) {
    bb.innerHTML = `<span class="budget-title">${esc(S.budgetTitle)}</span><button type="button" class="budget-chip" data-budget="" aria-pressed="true"><strong>All</strong></button>` + S.budgets.map((b) => `<button type="button" class="budget-chip" data-budget="${esc(b.id)}" aria-pressed="false"><strong>${esc(b.label)}</strong><small>${esc(budgetNote(b))}</small></button>`).join("");
    bb.addEventListener("click", (e) => { const b = e.target.closest("[data-budget]"); if (!b) return; bb.querySelectorAll(".budget-chip").forEach((x) => x.setAttribute("aria-pressed", x === b)); window.NR.setBudget(b.dataset.budget); });
  }

  /* ---------- Social icons (footer + Follow section) ---------- */
  const soc = S.social.map((s) => (s.url ? `<a class="social-icon" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.name)}" title="${esc(s.name)}">${icon(s.icon)}</a>` : S.showEmptySocial ? `<span class="social-icon is-empty" title="${esc(s.name)}: add the link in site-config.js">${icon(s.icon)}</span>` : "")).join("");
  document.querySelectorAll("[data-social]").forEach((b) => { b.innerHTML = soc; });

  /* ---------- Brand identity + Curated Authenticity ---------- */
  const idn = $("identityBox");
  if (idn) idn.innerHTML = `<svg class="identity-mark" viewBox="0 0 120 60" aria-hidden="true"><path d="M10 40c0-18 12-28 32-28 0 20-12 30-30 30"/><path d="M10 40l16-16"/><circle cx="72" cy="22" r="5"/><circle cx="92" cy="34" r="5"/><circle cx="76" cy="46" r="5"/><circle cx="108" cy="22" r="4"/><path d="M76 25l12 6M90 38l-10 6M96 31l8-6"/></svg><p class="identity-kicker">${esc(S.brand.name)}</p><h2 class="identity-line">${esc(S.brand.statement).replace(/\.\s+/g, ".<br>")}</h2><p class="identity-sub">${esc(S.brand.subline)}</p>`;
  const cg = $("curatedGrid");
  if (cg) cg.innerHTML = S.curated.map((c) => `<article class="curated-card"><span class="curated-ico">${c.image ? `<img src="${esc(c.image)}" alt="">` : icon(c.icon)}</span><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></article>`).join("");
})();
