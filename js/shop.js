/* =====================================================================
   SHOP — individual product pages (#p-<id>) and the Buy Now pop-up.
   Price rule everywhere:  total = (price x quantity) - discount + delivery
   The discount is taken from the PRODUCT PRICE ONLY. Delivery is added
   afterwards as its own line. All numbers come from site-config.js.
   You normally never edit this file. Loaded AFTER app.js.
   ===================================================================== */
(() => {
  const S = window.SITE, U = window.SITE_UI, NR = window.NR, $ = (i) => document.getElementById(i);
  const P = (id) => window.PRODUCTS.find((p) => p.id === id), esc = U.esc, money = U.money;
  const wa = (t) => `https://wa.me/${S.whatsapp.orderNumbers[0].number}?text=${encodeURIComponent(t)}`;

  /* ---------- Quick Order pop-up ---------- */
  const dlg = document.createElement("div"); dlg.className = "order-modal"; dlg.hidden = true;
  dlg.innerHTML = `<div class="order-box" role="dialog" aria-modal="true" aria-labelledby="ordTitle">
    <button type="button" class="order-close" aria-label="Close">&times;</button>
    <h3 id="ordTitle">Quick Order</h3>
    <label>Product<input id="ordName" readonly></label>
    <label>Price each<input id="ordPrice" readonly></label>
    <label>Quantity<select id="ordQty"></select></label>
    <label>Product total<input id="ordSub" readonly></label>
    <label id="ordDiscRow">Discount<input id="ordDisc" readonly></label>
    <p class="order-hint" id="ordHint"></p>
    <label>Delivery (added separately)<input id="ordDel" readonly></label>
    <p class="order-total">Total: <strong id="ordTotal"></strong></p>
    <a class="btn btn-primary btn-full" id="ordGo" target="_blank" rel="noopener">Order on WhatsApp</a></div>`;
  document.body.appendChild(dlg);

  let cur = null;
  const refresh = () => {
    const q = Number($("ordQty").value), c = U.line(cur, q), elig = U.discountEligible(cur);
    $("ordPrice").value = money(c.unit);
    $("ordSub").value = money(c.sub);
    $("ordDiscRow").hidden = !elig; $("ordHint").hidden = !elig;           // High Budget: no discount bar at all
    $("ordDisc").value = c.disc ? `− ${money(c.disc)}` : "No discount yet";
    $("ordDel").value = money(c.delivery);
    $("ordTotal").textContent = money(c.total);
    $("ordGo").href = wa(
      `Hello NaturaChem! I’d like to order:\nProduct: ${cur.name}\nQuantity: ${q}\nPrice each: ${money(c.unit)}\nProduct total: ${money(c.sub)}` +
      (c.disc ? `\nDiscount: − ${money(c.disc)}` : "") + `\nDelivery: ${money(c.delivery)}\nTotal: ${money(c.total)}`);
  };
  const openOrder = (id) => {
    cur = P(id); if (!cur) return;
    $("ordName").value = cur.name;                                          // product name is pre-filled
    $("ordQty").innerHTML = Array.from({ length: S.discount.maxQuantity }, (_, i) => `<option>${i + 1}</option>`).join("");
    $("ordHint").textContent = U.tierText();
    refresh(); dlg.hidden = false; $("ordQty").focus();
  };
  $("ordQty").addEventListener("change", refresh);
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest(".order-close")) dlg.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") dlg.hidden = true; });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-buy-id]"); if (b) { e.preventDefault(); openOrder(b.dataset.buyId); } });

  /* ---------- Individual product pages: #p-nr-01, #p-nr-02 ... ---------- */
  const main = $("top"), page = $("productPage"), baseTitle = document.title;
  const render = (p) => {
    const img = /^(https:\/\/|assets\/|images\/|data:image\/)/.test(p.image || "") ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : `<div class="product-placeholder-bottle"><span>${esc(p.brand)}</span></div>`;
    page.innerHTML = `<div class="container product-view"><a class="back-link" href="#shop">← Back to shop</a><div class="pv-grid"><div class="pv-media">${img}</div><div class="pv-info">
      <span class="eyebrow">${esc(p.brand)} · ${esc(U.catName(p.category))}</span><h1>${esc(p.name)}</h1>
      <p class="pv-price">${U.priceHtml(p)}</p><p class="pv-delivery">Delivery: ${money(p.delivery)} (added separately at checkout)</p>
      ${U.discountEligible(p) ? `<p class="pv-save">${esc(U.tierText())}</p>` : ""}
      <div class="pv-actions"><button type="button" class="btn btn-primary" data-buy-id="${esc(p.id)}">Buy Now</button><button type="button" class="btn btn-secondary" id="pvAdd">Add to Bag</button></div>
      <h2 class="pv-h">Description</h2><p>${esc(p.description)}</p></div></div></div>`;
    $("pvAdd").onclick = () => { NR.addToCart(p.id); NR.setCartOpen(true); };
  };
  const route = () => {
    const m = location.hash.match(/^#p-(.+)$/), p = m && P(decodeURIComponent(m[1]));
    [...main.children].forEach((c) => { if (c !== page) c.hidden = !!p; });
    page.hidden = !p;
    if (p) {
      render(p);
      document.title = `${p.name} — ${S.brand.name}`;
      let ld = document.getElementById("productJsonLd");
      if (!ld) { ld = document.createElement("script"); ld.id = "productJsonLd"; ld.type = "application/ld+json"; document.head.appendChild(ld); }
      const imgUrl = p.image ? (p.image.startsWith("http") ? p.image : `https://naturachem.lk/${p.image}`) : "https://naturachem.lk/assets/logo.jpg";
      ld.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        brand: { "@type": "Brand", name: p.brand },
        description: p.description,
        image: imgUrl,
        offers: {
          "@type": "Offer",
          priceCurrency: "LKR",
          price: String(U.unitPrice(p)),
          availability: "https://schema.org/InStock",
          url: `https://naturachem.lk/#p-${p.id}`
        }
      });
      window.scrollTo(0, 0);
      return;
    }
    const oldLd = document.getElementById("productJsonLd"); if (oldLd) oldLd.remove();
    document.title = baseTitle;
    try { const t = location.hash.length > 1 && document.querySelector(location.hash); if (t) t.scrollIntoView(); } catch (e) { /* ignore */ }
  };
  window.addEventListener("hashchange", route); route();
})();
