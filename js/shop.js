/* SHOP — product pages (#p-<id>) and the Buy Now pop-up. Loaded AFTER app.js.
   Prices, delivery and discounts all come from site-config.js. You normally never edit this file. */
(() => {
  const S = window.SITE, U = window.SITE_UI, NR = window.NR, T = S.tamil, $ = (i) => document.getElementById(i);
  const P = (id) => window.PRODUCTS.find((p) => p.id === id), esc = U.esc, money = U.money;
  const wa = (t) => `https://wa.me/${S.whatsapp.orderNumbers[0].number}?text=${encodeURIComponent(t)}`;
  const tiers = [...S.discount.tiers].sort((a, b) => a.qty - b.qty);

  // ---- Buy Now pop-up (slides up like a bottom sheet on phones) ----
  // Shows: product, quantity, savings, free-delivery progress, price summary, customer details, WhatsApp order.
  const F0 = S.freeDelivery, free = (q) => q >= F0.minItems;
  const saved = () => { try { return JSON.parse(localStorage.getItem("nr_checkout") || "{}"); } catch (e) { return {}; } };
  const dlg = document.createElement("div"); dlg.className = "order-modal"; dlg.hidden = true;
  dlg.innerHTML = `<div class="order-box" role="dialog" aria-modal="true" aria-labelledby="ordTitle" tabindex="-1">
    <button type="button" class="order-close" aria-label="Close">&times;</button>
    <div class="ord-head"><div class="ord-img" id="ordImg"></div><div class="ord-meta"><span class="ord-brand" id="ordBrand"></span><h3 id="ordTitle"></h3><div class="ord-price" id="ordPrice"></div></div></div>
    <p class="guest-note">✓ Guest checkout · no account or login needed</p>
    <div class="ord-row"><span>Quantity <small lang="ta">${T.quantity}</small></span><div class="qty"><button type="button" data-oq="-1" aria-label="Decrease quantity">−</button><input id="ordQty" type="number" inputmode="numeric" min="1" max="${S.discount.maxQuantity}" value="1" aria-label="Quantity"><button type="button" data-oq="1" aria-label="Increase quantity">+</button></div></div>
    <div class="ord-tiers" id="ordTiers"></div>
    <div class="ord-progress"><div class="ord-bar"><i id="ordFill"></i></div><p id="ordProg"></p></div>
    <div class="ord-summary" aria-live="polite">
      <div><span>Subtotal</span><b id="ordSub"></b></div>
      <div id="ordDiscRow"><span>Discount <small lang="ta">${T.discount}</small></span><b id="ordDisc" class="ord-green"></b></div>
      <div><span>Delivery <small lang="ta">${T.delivery}</small></span><b id="ordDel"></b></div>
      <div class="ord-total"><span>Total <small lang="ta">${T.total}</small></span><b id="ordTotal"></b></div>
      <p class="ord-save" id="ordSave" hidden></p>
    </div>
    <div class="ord-fields">
      <label>Your name<input id="ordName" autocomplete="name"></label>
      <label>Phone (optional)<input id="ordPhone" type="tel" autocomplete="tel"></label>
      <label>Delivery address / city<input id="ordAddr" autocomplete="street-address"></label>
      <label class="ord-check"><input type="checkbox" id="ordRemember" checked> Remember my details on this device</label>
      <p class="ord-err" id="ordErr" role="alert" hidden></p>
    </div>
    <p class="ord-trust"><span>✓ Authentic products</span><span>✓ Islandwide delivery</span><span>✓ Confirmed on WhatsApp</span></p>
    <div class="ord-actions"><button type="button" class="btn btn-secondary" id="ordBag">Add to Bag</button><button type="button" class="btn btn-primary" id="ordGo">Order on WhatsApp</button></div></div>`;
  document.body.appendChild(dlg);
  const g = (i) => dlg.querySelector("#" + i);
  let cur = null;
  const calc = (p, q) => {
    const unit = p.salePrice ?? p.price, sub = unit * q; let pct = 0;
    if (U.discountEligible(p)) tiers.forEach((t) => { if (q >= t.qty) pct = t.percent; });
    const disc = Math.round((sub * pct) / 100), del = free(q) ? 0 : p.delivery;
    return { unit, sub, pct, disc, del, total: sub - disc + del, saved: disc + (free(q) ? p.delivery : 0) };
  };
  const qtyVal = () => Math.min(S.discount.maxQuantity, Math.max(1, Math.round(Number(g("ordQty").value)) || 1));
  const refresh = () => {
    const q = qtyVal(), c = calc(cur, q), elig = U.discountEligible(cur);
    g("ordQty").value = q;
    g("ordPrice").innerHTML = U.priceHtml(cur) + " <small>each</small>";
    g("ordSub").textContent = money(c.sub);
    g("ordDiscRow").hidden = !elig; g("ordDisc").textContent = c.pct ? `− ${money(c.disc)} (${c.pct}%)` : "—";
    g("ordDel").innerHTML = c.del ? money(c.del) : `<s>${money(cur.delivery)}</s> FREE`;
    const tot = g("ordTotal"), tx = money(c.total);
    if (tot.textContent !== tx) { tot.textContent = tx; tot.classList.remove("bump"); void tot.offsetWidth; tot.classList.add("bump"); }
    g("ordSave").hidden = !c.saved; g("ordSave").textContent = `🎉 You save ${money(c.saved)} on this order`;
    const chips = elig ? tiers.filter((t, i) => i === 0 || t.percent !== tiers[i - 1].percent) : [];
    g("ordTiers").innerHTML = chips.map((t) => `<span class="${q >= t.qty ? "on" : ""}">Buy ${t.qty}+: ${t.percent}% off</span>`).join("") + `<span class="${free(q) ? "on" : ""}">Buy ${F0.minItems}+: FREE delivery</span>`;
    g("ordFill").style.width = Math.min(100, (q / F0.minItems) * 100) + "%";
    g("ordProg").textContent = free(q) ? "🎉 " + F0.unlockedText : `Add ${F0.minItems - q} more for FREE delivery`;
    return { q, c };
  };
  const change = () => { const { q } = refresh(); if (!cur._cele && free(q)) { cur._cele = true; congrats(); } };
  const closeOrder = () => { dlg.hidden = true; document.body.classList.remove("no-scroll"); };
  const openOrder = (id, q0 = 1) => {
    cur = P(id); if (!cur || !U.isPriced(cur)) return;
    const hasImg = /^(https:\/\/|assets\/|images\/|data:image\/)/.test(cur.image || "");
    g("ordImg").innerHTML = hasImg ? `<img src="${esc(cur.image)}" alt="">` : `<span>${esc(cur.brand)}</span>`;
    g("ordBrand").textContent = cur.brand; g("ordTitle").textContent = cur.name;
    const sv = saved(); g("ordName").value = sv.name || ""; g("ordPhone").value = sv.phone || ""; g("ordAddr").value = sv.addr || "";
    g("ordQty").value = Math.min(Math.max(1, q0), S.discount.maxQuantity); g("ordErr").hidden = true; cur._cele = false;
    refresh(); dlg.hidden = false; document.body.classList.add("no-scroll"); dlg.querySelector(".order-box").focus();
    if (free(qtyVal())) { cur._cele = true; congrats(); }
  };
  dlg.addEventListener("click", (e) => {
    const s = e.target.closest("[data-oq]");
    if (s) { g("ordQty").value = qtyVal() + Number(s.dataset.oq); change(); return; }
    if (e.target === dlg || e.target.closest(".order-close")) closeOrder();
  });
  g("ordQty").addEventListener("change", change);
  g("ordBag").onclick = () => { NR.addToCart(cur.id, qtyVal()); closeOrder(); NR.setCartOpen(true); };
  g("ordGo").onclick = () => {
    const name = g("ordName").value.trim(), addr = g("ordAddr").value.trim(), phone = g("ordPhone").value.trim(), err = g("ordErr");
    if (!name || !addr) { err.textContent = "Please enter your name and delivery address / city."; err.hidden = false; (name ? g("ordAddr") : g("ordName")).focus(); return; }
    try { if (g("ordRemember").checked) localStorage.setItem("nr_checkout", JSON.stringify({ name, phone, addr })); else localStorage.removeItem("nr_checkout"); } catch (e) { /* ignore */ }
    const { q, c } = refresh();
    const msg = ["Hello NaturaChem! I’d like to order:", `Product: ${cur.name}`, `Quantity: ${q}`, `Price each: ${money(c.unit)}`, `Subtotal: ${money(c.sub)}`, ...(c.pct ? [`Discount: ${c.pct}% (− ${money(c.disc)})`] : []), `Delivery: ${c.del ? money(c.del) : "FREE"}`, `Total: ${money(c.total)}`, "", `Name: ${name}`, ...(phone ? [`Phone: ${phone}`] : []), `Delivery address: ${addr}`].join("\n");
    window.open(wa(msg), "_blank", "noopener");
  };
  dlg.addEventListener("keydown", (e) => {   // keep Tab inside the pop-up
    if (e.key !== "Tab") return;
    const f = [...dlg.querySelectorAll("button,input")].filter((x) => !x.closest("[hidden]") && !x.disabled), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeOrder(); });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-buy-id]"); if (b) { e.preventDefault(); const qi = b.closest(".product-card, .pv-info"), qv = qi && qi.querySelector(".qty input"); openOrder(b.dataset.buyId, qv ? Number(qv.value) || 1 : 1); } });

  // ---- Individual product pages: #p-nr-01, #p-nr-02 ... ----
  const main = $("top"), page = $("productPage"), baseTitle = document.title;
  const render = (p) => {
    const img = /^(https:\/\/|assets\/|images\/|data:image\/)/.test(p.image || "") ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : `<div class="product-placeholder-bottle"><span>${esc(p.brand)}</span></div>`;
    const priced = U.isPriced(p);
    page.innerHTML = `<div class="container product-view"><a class="back-link" href="#shop">← Back to shop</a><div class="pv-grid"><div class="pv-media">${img}</div><div class="pv-info">
      <span class="eyebrow">${esc(p.brand)} · ${esc(U.catName(p.category))}</span><h1>${esc(p.name)}</h1>
      <p class="pv-price">${U.priceHtml(p)}</p>${priced ? `<p class="pv-delivery">Delivery: ${money(p.delivery)}</p>` : ""}
      ${priced && U.discountEligible(p) ? `<p class="pv-save">${esc(tiers.map((t) => `Buy ${t.qty}+: ${t.percent}% off`).join(" · "))}</p>` : ""}
      ${priced ? `${U.qtyHtml()}<div class="pv-actions"><button type="button" class="btn btn-primary" data-buy-id="${esc(p.id)}">Buy Now <span lang="ta">· ${T.buyNow}</span></button><button type="button" class="btn btn-secondary" id="pvAdd">Add to Bag <span lang="ta">· ${T.addToBag}</span></button></div>` : ""}
      <a class="btn btn-whatsapp btn-full pv-chat" target="_blank" rel="noopener" href="${esc(wa(priced ? `Hello NaturaChem! I have a question about ${p.name}.` : `Hello NaturaChem! Please share the price for ${p.name}.`))}">${U.icon("whatsapp")} ${priced ? "Chat on WhatsApp about this product" : "Ask Price on WhatsApp"}</a>
      <h2 class="pv-h">Description <span lang="ta">· ${T.description}</span></h2><p>${esc(p.description)}</p></div></div></div>`;
    if (priced && $("pvAdd")) $("pvAdd").onclick = () => { NR.addToCart(p.id, Number(page.querySelector(".qty input").value) || 1); NR.setCartOpen(true); };
  };
  const route = () => {
    const m = location.hash.match(/^#p-(.+)$/), p = m && P(decodeURIComponent(m[1]));
    [...main.children].forEach((c) => { if (c !== page) c.hidden = !!p; });
    page.hidden = !p;
    if (p) { render(p); document.title = `${p.name} — ${S.brand.name}`; window.scrollTo(0, 0); return; }
    document.title = baseTitle;
    try { const t = location.hash.length > 1 && document.querySelector(location.hash); if (t) t.scrollIntoView(); } catch (e) { /* ignore */ }
  };
  window.addEventListener("hashchange", route); route();

  // ---- Quantity buttons (+ / -) on every product card and product page ----
  document.addEventListener("click", (e) => {
    const q = e.target.closest("[data-q]"); if (!q) return;
    const inp = q.parentElement.querySelector("input"), max = S.discount.maxQuantity;
    inp.value = Math.min(max, Math.max(1, (Number(inp.value) || 1) + Number(q.dataset.q)));
  });
  document.addEventListener("change", (e) => { if (e.target.matches(".qty input")) e.target.value = Math.min(S.discount.maxQuantity, Math.max(1, Math.round(Number(e.target.value)) || 1)); });

  // ---- "Congratulations" pop-up with confetti (free delivery unlocked) ----
  const F = S.freeDelivery, cg = document.createElement("div"); cg.className = "congrats"; cg.hidden = true;
  cg.innerHTML = `<div class="cg-box" role="alertdialog" aria-labelledby="cgT"><div class="cg-confetti" aria-hidden="true"></div><div class="cg-emoji" aria-hidden="true">🎉</div><h3 id="cgT">${esc(F.popupTitle)}</h3><p>${esc(F.popupText)}</p><button type="button" class="btn btn-primary">Continue</button></div>`;
  document.body.appendChild(cg);
  let cgTimer;
  function congrats() {
    const box = cg.querySelector(".cg-confetti"); box.innerHTML = "";
    const colors = ["#e8c98f", "#2f6a3c", "#ffffff", "#7fb77e", "#f2b5c4"];
    for (let i = 0; i < 46; i++) { const p = document.createElement("i"); p.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${Math.random() * 0.6}s;animation-duration:${1.6 + Math.random() * 1.4}s`; box.appendChild(p); }
    cg.hidden = false; clearTimeout(cgTimer); cgTimer = setTimeout(() => (cg.hidden = true), 5000);
  }
  cg.addEventListener("click", (e) => { if (e.target === cg || e.target.closest("button")) cg.hidden = true; });
  let prev = 0; try { prev = JSON.parse(localStorage.getItem("nr_cart") || "[]").reduce((a, i) => a + i.qty, 0); } catch (e) { /* ignore */ }
  document.addEventListener("nr:cart", (e) => { const n = e.detail.count; if (prev < F.minItems && n >= F.minItems) congrats(); prev = n; });

  // ---- WhatsApp: floating chat button on every page + "Chat on WhatsApp" button in the hero ----
  const chatText = S.whatsapp.chatMessage || "Hello NaturaChem!";
  const fl = document.createElement("a"); fl.className = "wa-float"; fl.target = "_blank"; fl.rel = "noopener"; fl.setAttribute("aria-label", S.whatsapp.floatLabel || "Chat on WhatsApp");
  fl.innerHTML = `${U.icon("whatsapp")}<span>${esc(S.whatsapp.floatLabel || "Chat with us")}</span>`;
  document.body.appendChild(fl);
  const setChat = () => { const m = location.hash.match(/^#p-(.+)$/), p = m && P(decodeURIComponent(m[1])); fl.href = wa(p ? `Hello NaturaChem! I have a question about ${p.name}.` : chatText); };
  setChat(); window.addEventListener("hashchange", setChat);
  document.querySelectorAll("[data-wa-chat]").forEach((a) => { a.href = wa(chatText); a.innerHTML = `${U.icon("whatsapp")} Chat on WhatsApp`; });
})();
