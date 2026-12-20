/* =====================================================================
   APP — the shop engine: product grid, search, category + budget filters,
   sorting, the shopping bag and the WhatsApp bag order.
   Products, prices, delivery and discounts all come from site-config.js
   (through window.PRODUCTS and SITE_UI). You normally never edit this file.
   Loaded AFTER shop-ui.js.
   ===================================================================== */
(() => {
  const config = window.STORE_CONFIG;
  const products = window.PRODUCTS || [];
  const U = window.SITE_UI;

  /* ---------- helpers ---------- */
  const esc = U.esc;
  const formatPrice = U.money;
  const safeImg = (u) =>
    /^(https:\/\/|assets\/|images\/|data:image\/(jpeg|png|webp);base64,)/.test(String(u || "")) ? String(u) : "";
  const byId = (id) => products.find((p) => p.id === id);

  /* ---------- state (the bag keeps only product id + quantity, so prices are always read fresh from the config) ---------- */
  let savedCart = [];
  try { savedCart = JSON.parse(localStorage.getItem("nr_cart") || "[]"); } catch (e) { savedCart = []; }
  const state = {
    category: "all",
    budget: "",
    search: "",
    sort: "featured",
    cart: savedCart.filter((i) => i && i.id && i.qty > 0).map((i) => ({ id: i.id, qty: Number(i.qty) }))
  };

  /* ---------- elements ---------- */
  const $ = (id) => document.getElementById(id);
  const productGrid = $("productGrid"), emptyState = $("emptyState"), emptyText = emptyState.querySelector("p");
  const catalogSearch = $("catalogSearch"), headerSearchInput = $("headerSearchInput"), sortSelect = $("sortSelect");
  const filterPills = document.querySelectorAll(".pill");
  const cartCountEl = $("cartCount"), cartDrawer = $("cartDrawer"), cartBackdrop = $("cartBackdrop");
  const cartItemsContainer = $("cartItemsContainer"), cartFooter = $("cartFooter"), bagSum = $("bagSum");
  const customerNameInput = $("customerName"), customerAddressInput = $("customerAddress");
  const whatsappSelect = $("whatsappSelect"), whatsappOrderBtn = $("whatsappOrderBtn"), toastEl = $("toast");

  /* ---------- toast ---------- */
  let toastTimer;
  const showToast = (msg) => {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2400);
  };

  /* ---------- filter + sort ---------- */
  const getFilteredProducts = () => {
    const q = state.search.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchesCategory = state.category === "all" || p.category === state.category;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        U.catName(p.category).toLowerCase().includes(q);
      return matchesCategory && matchesQuery && (!state.budget || U.inBudget(p, state.budget));
    });
    if (state.sort === "price-asc") list = [...list].sort((a, b) => U.unitPrice(a) - U.unitPrice(b));
    else if (state.sort === "price-desc") list = [...list].sort((a, b) => U.unitPrice(b) - U.unitPrice(a));
    else if (state.sort === "name-asc") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  };

  /* ---------- product grid ---------- */
  const renderProducts = () => {
    const list = getFilteredProducts();
    if (!list.length) {
      productGrid.innerHTML = "";
      const cat = state.category !== "all" && !products.some((p) => p.category === state.category);
      emptyText.textContent = cat
        ? `Products for “${U.catName(state.category)}” are coming soon. Message us on WhatsApp if you need something from this category.`
        : "No products matched your search. Try another keyword or clear filters.";
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;

    const fragment = document.createDocumentFragment();
    list.forEach((p) => {
      const card = document.createElement("article");
      card.className = "product-card";
      const mediaHtml = safeImg(p.image)
        ? `<img src="${esc(safeImg(p.image))}" alt="${esc(p.name)}" loading="lazy" decoding="async" />`
        : `<div class="product-placeholder-bottle"><span>${esc(p.brand)}</span></div>`;
      /* The photo, the name and the empty part of the card all open THIS product's own page (its url in site-config.js) */
      card.innerHTML = `
        <a class="product-media" href="${esc(U.url(p))}" aria-label="${esc(p.name)}">
          ${p.badge ? `<span class="product-badge">${esc(p.badge)}</span>` : ""}
          ${mediaHtml}
        </a>
        <div class="product-info">
          <span class="product-brand">${esc(p.brand)} &middot; ${esc(U.catName(p.category))}</span>
          <h3 class="product-title"><a href="${esc(U.url(p))}">${esc(p.name)}</a></h3>
          <p class="product-desc">${esc(p.description)}</p>
          <div class="product-bottom">
            <span class="product-price">${U.priceHtml(p)}</span>
            <button type="button" class="add-btn" data-add-id="${esc(p.id)}">Add to Bag</button>
          </div>
        </div>`;
      fragment.appendChild(card);
    });
    productGrid.innerHTML = "";
    productGrid.appendChild(fragment);
  };

  /* ---------- shopping bag ---------- */
  const saveCart = () => {
    try { localStorage.setItem("nr_cart", JSON.stringify(state.cart)); } catch (e) { /* private mode: ignore */ }
    renderCart();
  };
  const addToCart = (id, qty = 1) => {
    const product = byId(id);
    if (!product) return;
    const existing = state.cart.find((item) => item.id === id);
    if (existing) existing.qty += qty; else state.cart.push({ id, qty });
    saveCart();
    showToast(`Added "${product.name}" · Buy 2 get exclusive offer, save Rs. 200!`);
  };
  const updateQty = (id, delta) => {
    const item = state.cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.cart = state.cart.filter((i) => i.id !== id);
    saveCart();
  };
  const bagItems = () => state.cart.filter((i) => byId(i.id)).map((i) => ({ p: byId(i.id), q: i.qty }));

  const renderCart = () => {
    const items = bagItems();
    cartCountEl.textContent = items.reduce((s, i) => s + i.q, 0);
    if (!items.length) {
      cartItemsContainer.innerHTML = `<p style="color: var(--muted); text-align:center; margin-top: 2rem;">Your shopping bag is empty.</p>`;
      cartFooter.hidden = true;
      return;
    }
    cartFooter.hidden = false;
    const b = U.bag(items);
    cartItemsContainer.innerHTML = b.lines.map((l) => `
      <div class="cart-item">
        <div>
          <div class="cart-item-title"><a href="${esc(U.url(l.p))}" data-close-bag>${esc(l.p.name)}</a></div>
          <div class="cart-item-meta">${U.priceHtml(l.p)} each${l.pct ? ` · <span class="cart-save">${l.pct}% off</span>` : ""}</div>
        </div>
        <div class="qty-controls">
          <button type="button" data-qty-id="${esc(l.p.id)}" data-delta="-1" aria-label="Decrease quantity">&minus;</button>
          <span>${l.qty}</span>
          <button type="button" data-qty-id="${esc(l.p.id)}" data-delta="1" aria-label="Increase quantity">+</button>
        </div>
      </div>`).join("");
    /* products -> discount (products only) -> delivery (separate) -> total */
    bagSum.innerHTML =
      `<div class="sum-row"><span>Products</span><span>${formatPrice(b.sub)}</span></div>` +
      (b.disc ? `<div class="sum-row sum-disc"><span>Discount</span><span>− ${formatPrice(b.disc)}</span></div>` : "") +
      `<div class="sum-row"><span>Delivery</span><span>${formatPrice(b.delivery)}</span></div>` +
      `<div class="sum-row sum-total"><strong>Total</strong><strong>${formatPrice(b.total)}</strong></div>`;
  };

  const setCartOpen = (open) => { cartDrawer.hidden = !open; cartBackdrop.hidden = !open; };

  /* ---------- filters ---------- */
  const setCategory = (category) => {
    state.category = category;
    if (category === "all" && state.budget) {
      state.budget = "";
      document.querySelectorAll(".budget-chip").forEach((x) => x.setAttribute("aria-pressed", x.dataset.budget === ""));
    }
    filterPills.forEach((pill) => pill.classList.toggle("active", pill.dataset.category === category));
    renderProducts();
  };
  const setBudget = (b) => { state.budget = b; renderProducts(); };

  /* ---------- events ---------- */
  productGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add-id]");
    if (btn) { addToCart(btn.dataset.addId); return; }
    /* click anywhere else on a card (not a button/link) = open that product's page */
    const card = e.target.closest(".product-card");
    if (card && !e.target.closest("a, button")) { const a = card.querySelector(".product-title a"); if (a) a.click(); }
  });

  cartItemsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qty-id]");
    if (btn) updateQty(btn.dataset.qtyId, Number(btn.dataset.delta));
    else if (e.target.closest("[data-close-bag]")) setCartOpen(false);
  });

  filterPills.forEach((pill) => pill.addEventListener("click", () => setCategory(pill.dataset.category)));

  document.querySelectorAll("[data-filter]").forEach((el) => {
    el.addEventListener("click", () => {
      setCategory(el.dataset.filter);
      if (location.hash.startsWith("#p-")) location.hash = "#shop";           // leave a product page first
      $("shop").scrollIntoView({ behavior: "smooth" });
      $("mobileNavDrawer").hidden = true;
    });
  });

  let searchTimer;
  const handleSearchInput = (val) => {
    state.search = val;
    catalogSearch.value = val;
    headerSearchInput.value = val;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderProducts, 100);
  };
  catalogSearch.addEventListener("input", (e) => handleSearchInput(e.target.value));
  headerSearchInput.addEventListener("input", (e) => handleSearchInput(e.target.value));
  sortSelect.addEventListener("change", (e) => { state.sort = e.target.value; renderProducts(); });
  $("resetFiltersBtn").addEventListener("click", () => {
    handleSearchInput("");
    state.budget = "";
    document.querySelectorAll(".budget-chip").forEach((x) => x.setAttribute("aria-pressed", x.dataset.budget === ""));
    setCategory("all");
  });

  $("cartOpenBtn").addEventListener("click", () => setCartOpen(true));
  $("cartCloseBtn").addEventListener("click", () => setCartOpen(false));
  cartBackdrop.addEventListener("click", () => setCartOpen(false));

  const headerSearchBar = $("headerSearchBar");
  $("searchToggleBtn").addEventListener("click", () => {
    headerSearchBar.hidden = !headerSearchBar.hidden;
    if (!headerSearchBar.hidden) headerSearchInput.focus();
  });
  $("closeSearchBtn").addEventListener("click", () => { headerSearchBar.hidden = true; });

  const mobileNavDrawer = $("mobileNavDrawer");
  $("mobileMenuBtn").addEventListener("click", () => { mobileNavDrawer.hidden = false; });
  $("closeMobileMenuBtn").addEventListener("click", () => { mobileNavDrawer.hidden = true; });
  mobileNavDrawer.addEventListener("click", (e) => { if (e.target === mobileNavDrawer || e.target.closest("a")) mobileNavDrawer.hidden = true; });

  /* ---------- WhatsApp order from the bag ---------- */
  whatsappOrderBtn.addEventListener("click", () => {
    const items = bagItems();
    if (!items.length) return;
    const targetNumber = (whatsappSelect && whatsappSelect.value) || config.whatsappNumber;
    const b = U.bag(items);
    const lines = b.lines.map((l, idx) =>
      `${idx + 1}. ${l.p.name} x${l.qty} — ${formatPrice(l.sub)}` + (l.pct ? ` (${l.pct}% off: − ${formatPrice(l.disc)})` : ""));
    const message = [
      `Hello ${config.brandName}! I'd like to place an order:`, "",
      ...lines, "",
      `Products: ${formatPrice(b.sub)}`,
      ...(b.disc ? [`Discount: − ${formatPrice(b.disc)}`] : []),
      `Delivery: ${formatPrice(b.delivery)}`,
      `Total: ${formatPrice(b.total)}`, "",
      `Name: ${customerNameInput.value.trim() || "Customer"}`,
      `Delivery address: ${customerAddressInput.value.trim() || "Not provided"}`
    ].join("\n");
    window.open(`https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  });

  /* ---------- optional database (OFF by default: useDatabase:false in site-config.js) ---------- */
  const loadProductsFromSupabase = async () => {
    if (!config.useDatabase || !config.supabaseUrl || !config.supabaseAnonKey) return;
    try {
      const headers = { apikey: config.supabaseAnonKey };
      if (!config.supabaseAnonKey.startsWith("sb_publishable_")) headers.Authorization = `Bearer ${config.supabaseAnonKey}`;
      const res = await fetch(`${config.supabaseUrl.replace(/\/$/, "")}/rest/v1/products?select=*&order=id.asc`, { headers });
      if (!res.ok) return;
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length) {
        /* database columns are snake_case (sale_price); the site uses salePrice */
        products.splice(0, products.length, ...rows.filter((r) => r.active !== false).map((r) => {
          const base = byId(r.id) || {};
          return { ...base, ...r, salePrice: r.sale_price ?? r.salePrice ?? null, url: r.url || base.url || "#p-" + r.id };
        }));
        renderProducts(); renderCart();
      }
    } catch (e) { /* fall back silently to site-config.js */ }
  };

  window.NR = { addToCart, setCartOpen, handleSearchInput, setCategory, setBudget };

  /* ---------- start ---------- */
  renderProducts();
  renderCart();
  loadProductsFromSupabase();
})();

/* ---------- Product Detail Page Modal (#p-<id>) ---------- */
(() => {
  const U = window.SITE_UI;
  if (!U) return;
  const overlay = document.createElement("div");
  overlay.className = "product-detail-overlay";
  overlay.hidden = true;
  overlay.innerHTML = `<div class="product-detail-card" role="dialog" aria-modal="true"><button type="button" class="product-detail-close" aria-label="Close">&times;</button><div class="product-detail-media"></div><div class="product-detail-body"></div></div>`;
  document.body.appendChild(overlay);

  const close = () => {
    overlay.hidden = true;
    if (location.hash.startsWith("#p-")) history.replaceState(null, "", "#shop");
  };
  overlay.querySelector(".product-detail-close").addEventListener("click", close);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });

  const openFromHash = () => {
    if (!location.hash.startsWith("#p-")) return;
    const id = location.hash.slice(3);
    const p = (window.PRODUCTS || []).find((x) => x.id === id);
    if (!p) return;
    const media = overlay.querySelector(".product-detail-media");
    const body = overlay.querySelector(".product-detail-body");
    media.innerHTML = p.image
      ? `<img src="${U.esc(p.image)}" alt="${U.esc(p.name)}" />`
      : `<div class="product-placeholder-bottle"><span>${U.esc(p.brand)}</span></div>`;
    body.innerHTML = `
      <span class="product-brand">${U.esc(p.brand)} &middot; ${U.esc(U.catName(p.category))}</span>
      <h2 style="margin:0.35rem 0 0.5rem;">${U.esc(p.name)}</h2>
      <p style="color:var(--muted); margin:0 0 0.75rem;">${U.esc(p.description)}</p>
      <div class="product-price" style="font-size:1.25rem; font-weight:700;">${U.priceHtml(p)}</div>
      ${U.discountEligible(p) ? `<div class="product-detail-offer">Buy 2 get exclusive offer — save Rs. 200 (Buy 3 save Rs. 300)</div>` : ""}
      <div style="display:flex; gap:0.75rem; align-items:center; margin-top:1rem;">
        <button type="button" class="add-btn" id="pdAddBtn">Add to Bag</button>
      </div>`;
    body.querySelector("#pdAddBtn").addEventListener("click", () => {
      const btn = document.querySelector(`[data-add-id="${p.id}"]`);
      if (btn) btn.click();
    });
    overlay.hidden = false;
  };
  window.addEventListener("hashchange", openFromHash);
  if (location.hash.startsWith("#p-")) openFromHash();
})();

/* ---------- Sync site_settings from Supabase when useDatabase is true ---------- */
(() => {
  const S = window.SITE;
  if (!S || !S.database || !S.database.useDatabase || !S.database.supabaseUrl || !S.database.supabaseAnonKey) return;
  fetch(`${S.database.supabaseUrl}/rest/v1/site_settings?id=eq.main&select=data`, {
    headers: { apikey: S.database.supabaseAnonKey, Authorization: `Bearer ${S.database.supabaseAnonKey}` }
  })
    .then((r) => (r.ok ? r.json() : []))
    .then((rows) => {
      const d = rows && rows[0] && rows[0].data;
      if (!d || typeof d !== "object") return;
      if (Array.isArray(d.orderNumbers) && d.orderNumbers.length) S.whatsapp.orderNumbers = d.orderNumbers;
      if (d.whatsappGroupUrl) S.whatsapp.groupUrl = d.whatsappGroupUrl;
      if (Array.isArray(d.heroBanners) && d.heroBanners.length) S.heroBanners = d.heroBanners;
      if (d.brandName) S.brand.name = d.brandName;
      if (d.brandStatement) S.brand.statement = d.brandStatement;
    })
    .catch(() => { /* safe fallback to site-config.js */ });
})();
