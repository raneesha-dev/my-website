/* SHOP-UI — builds the parts of the page that come from site-config.js
   (promo banner, categories, filters, budget buttons, social icons, brand sections).
   Loaded BEFORE app.js. You normally never edit this file. */
(() => {
  const S = window.SITE, IC = window.ICONS || {}, $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => { const s = String(u || "").trim(); return /^(https?:\/\/|#|assets\/|images\/)/.test(s) ? s : ""; };
  const money = (n) => `${S.currency} ${Number(n).toLocaleString("en-US")}`;
  const icon = (n) => (IC[n] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>` : '<span class="icon-slot" aria-hidden="true"></span>');
  const isPriced = (p) => Number(p.salePrice ?? p.price) > 0;
  const inBudget = (p, id) => { const b = S.budgets.find((x) => x.id === id); const v = p.salePrice ?? p.price; return isPriced(p) && (!b || (v >= b.min && v <= b.max)); };
  window.SITE_UI = {
    money, icon, esc, safeUrl, inBudget, isPriced,
    catName: (id) => (S.categories.find((c) => c.id === id) || { name: id }).name,
    url: (p) => safeUrl(p.url) || `#p-${p.id}`,
    qtyHtml: () => `<div class="qty"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><input type="number" inputmode="numeric" min="1" max="${S.discount.maxQuantity}" value="1" aria-label="Quantity"><button type="button" data-q="1" aria-label="Increase quantity">+</button></div>`,
    freeNote: (count, short) => { const F = S.freeDelivery, left = F.minItems - count; return count >= F.minItems ? (short ? `FREE (${F.minItems}+ items)` : "🎉 " + F.unlockedText) : (short ? F.standardText + ", confirmed on WhatsApp" : `Add ${left} more item${left > 1 ? "s" : ""} for FREE delivery`); },
    discountEligible: (p) => inBudget(p, S.discount.budgetId),
    offer: (lowQty, totalQty) => (totalQty >= S.freeDelivery.minItems ? 0 : S.discount.tiers.reduce((off, t) => (lowQty >= t.qty ? Math.max(off, t.off) : off), 0)),
    priceHtml: (p) => (!isPriced(p) ? `<span class="price-pending">Pending</span>` : p.salePrice != null ? `<s class="price-old">${money(p.price)}</s> <span class="price-now">${money(p.salePrice)}</span>` : money(p.price))
  };
  const cats = S.categories, all = window.PRODUCTS;

  // Rotating promo banner (interval from site-config.js)
  const bar = $("promoBar");
  if (bar) {
    const P = S.promo;
    bar.innerHTML = `<div class="promo-inner"><div class="promo-msgs">${P.messages.map((m) => `<div class="promo-msg">${icon(m.icon)}<span>${esc(m.text)}${m.note ? ` <small>${esc(m.note)}</small>` : ""}</span></div>`).join("")}</div><a class="promo-join" href="${esc(S.whatsapp.groupUrl)}" target="_blank" rel="noopener">${icon("whatsapp")}${esc(P.joinLabel)}</a></div>`;
    const msgs = [...bar.querySelectorAll(".promo-msg")]; let i = 0;
    const paint = () => msgs.forEach((m, k) => m.classList.toggle("on", k === i));
    paint();
    if (msgs.length > 1) setInterval(() => { i = (i + 1) % msgs.length; paint(); }, P.intervalSeconds * 1000);
  }
  // Mobile menu category links, category tiles, filter pills
  document.querySelectorAll('[data-render="category-links"]').forEach((b) => { b.innerHTML = cats.map((c) => `<a href="#shop" data-filter="${esc(c.id)}">${esc(c.name)}</a>`).join(""); });
  const n = (id) => all.filter((p) => p.category === id).length;
  const grid = $("categoryGrid");
  if (grid) grid.innerHTML = cats.map((c) => `<button class="category-card" data-filter="${esc(c.id)}"><span class="cat-ico cat-media">${icon(c.icon)}${c.image ? `<img src="${esc(c.image)}" alt="">` : ""}</span><span class="cat-name">${esc(c.name)}</span><span class="cat-count">${n(c.id) ? n(c.id) + (n(c.id) === 1 ? " product" : " products") : "Coming soon"}</span></button>`).join("");
  if (grid) grid.querySelectorAll("img").forEach((im) => im.addEventListener("error", () => im.remove()));
  const pills = $("filterPills");
  if (pills) pills.innerHTML = `<button class="pill active" data-category="all">All (${all.length})</button>` + cats.map((c) => `<button class="pill" data-category="${esc(c.id)}">${esc(c.name)}</button>`).join("");
  // Budget buttons
  const bb = $("budgetBar");
  if (bb) {
    bb.innerHTML = `<span class="budget-title">${esc(S.budgetTitle)}</span><button type="button" class="budget-chip" data-budget="" aria-pressed="true"><strong>All</strong></button>` + S.budgets.map((b) => `<button type="button" class="budget-chip" data-budget="${esc(b.id)}" aria-pressed="false"><strong>${esc(b.label)}</strong><small>${esc(b.note)}</small></button>`).join("");
    bb.addEventListener("click", (e) => { const b = e.target.closest("[data-budget]"); if (!b) return; bb.querySelectorAll(".budget-chip").forEach((x) => x.setAttribute("aria-pressed", x === b)); window.NR.setBudget(b.dataset.budget); });
  }
  // Concern, brand and Affordable Picks tiles (all from site-config.js; missing pictures just disappear)
  const imgFx = (root) => root.querySelectorAll("img").forEach((im) => im.addEventListener("error", () => im.remove()));
  const ct = $("concernTiles");
  if (ct) {
    ct.innerHTML = (S.concerns || []).map((c, k) => `<button type="button" class="tile${c.soon ? " is-soon" : ""}" data-k="${k}"><img src="${esc(c.image)}" alt=""><span>${esc(c.name)}${c.soon ? "<small>Coming soon</small>" : ""}</span></button>`).join("");
    imgFx(ct);
    ct.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"); if (!b) return; const c = S.concerns[b.dataset.k]; if (c.soon) return;
      if (c.guide != null) { window.NRGuide.setConcern(c.guide); $("guide").scrollIntoView({ behavior: "smooth" }); return; }
      $("catalogSearch").value = c.search || ""; window.NR.handleSearchInput(c.search || ""); window.NR.setCategory(c.category || "all"); $("shop").scrollIntoView({ behavior: "smooth" });
    });
  }
  const brandTile = (b) => { const has = all.some((p) => p.brand === b.name); return `<button type="button" class="tile${has ? "" : " is-soon"}" data-brand="${esc(b.name)}" aria-label="${esc(b.name)}"><img src="${esc(b.logo)}" alt="${esc(b.name)}"><span class="tile-name">${esc(b.name)}</span>${has ? "" : "<small>Coming soon</small>"}</button>`; };
  [["brandTiles", S.brands], ["affordableTiles", S.affordablePicks]].forEach(([i, list]) => {
    const el = $(i); if (!el) return;
    el.innerHTML = (list || []).map(brandTile).join(""); imgFx(el);
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-brand]"); if (!b || b.classList.contains("is-soon")) return; $("catalogSearch").value = b.dataset.brand; window.NR.handleSearchInput(b.dataset.brand); window.NR.setCategory("all"); $("shop").scrollIntoView({ behavior: "smooth" }); });
  });
  // Social icons
  const soc = S.social.map((s) => (s.url ? `<a class="social-icon" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.name)}" title="${esc(s.name)}">${icon(s.icon)}</a>` : S.showEmptySocial ? `<span class="social-icon is-empty" title="${esc(s.name)}: add the link in site-config.js">${icon(s.icon)}</span>` : "")).join("");
  document.querySelectorAll("[data-social]").forEach((b) => { b.innerHTML = soc; });
  // Brand identity + Curated Authenticity
  const idn = $("identityBox");
  if (idn) idn.innerHTML = `<svg class="identity-mark" viewBox="0 0 120 60" aria-hidden="true"><path d="M10 40c0-18 12-28 32-28 0 20-12 30-30 30"/><path d="M10 40l16-16"/><circle cx="72" cy="22" r="5"/><circle cx="92" cy="34" r="5"/><circle cx="76" cy="46" r="5"/><circle cx="108" cy="22" r="4"/><path d="M76 25l12 6M90 38l-10 6M96 31l8-6"/></svg><p class="identity-kicker">${esc(S.brand.name)}</p><h2 class="identity-line">${esc(S.brand.statement).replace(". ", ".<br>")}</h2><p class="identity-sub">${esc(S.brand.subline)}</p>`;
  const cg = $("curatedGrid");
  if (cg) cg.innerHTML = S.curated.map((c) => `<article class="curated-card"><span class="curated-ico">${c.image ? `<img src="${esc(c.image)}" alt="">` : icon(c.icon)}</span><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></article>`).join("");

  // Horizontal rail controls (< [===] >) for Category, Concern, and 2-row Product rails
  const initRail = (el) => {
    if (!el || el.dataset.railReady) return;
    el.dataset.railReady = "1";
    const nav = document.createElement("div");
    nav.className = "rail-nav";
    nav.innerHTML = `<button type="button" class="rail-btn" data-dir="-1" aria-label="Previous">&#8249;</button><div class="rail-track"><div class="rail-thumb"></div></div><button type="button" class="rail-btn" data-dir="1" aria-label="Next">&#8250;</button>`;
    el.insertAdjacentElement("afterend", nav);
    const thumb = nav.querySelector(".rail-thumb");
    const sync = () => {
      const max = Math.max(0, el.scrollWidth - el.clientWidth);
      nav.hidden = max < 8;
      if (max >= 8) {
        const ratio = Math.min(1, Math.max(0.18, el.clientWidth / el.scrollWidth));
        const pct = el.scrollLeft / max;
        thumb.style.width = `${Math.round(ratio * 100)}%`;
        thumb.style.left = `${Math.round(pct * (100 - ratio * 100))}%`;
      }
      if (el.id === "productGrid") {
        el.classList.toggle("is-single-row", el.children.length <= 4);
      }
    };
    nav.addEventListener("click", (e) => {
      const b = e.target.closest("[data-dir]");
      if (!b) return;
      const step = Math.max(220, el.clientWidth * 0.8);
      el.scrollBy({ left: Number(b.dataset.dir) * step, behavior: "smooth" });
    });
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    new MutationObserver(() => requestAnimationFrame(sync)).observe(el, { childList: true });
    requestAnimationFrame(sync);
  };
  ["categoryGrid", "concernTiles", "brandTiles", "affordableTiles", "productGrid"].forEach((id) => initRail($(id)));
})();
