(() => {
  const config = window.STORE_CONFIG;
  const products = window.PRODUCTS || [];
  const productOverrides = JSON.parse(localStorage.getItem("nr_product_overrides") || "{}");

  // Apply saved local overrides (photos, names, prices) on load
  products.forEach((p) => {
    const ov = productOverrides[p.id];
    if (ov) {
      if (typeof ov.image === "string") p.image = ov.image;
      if (typeof ov.name === "string" && ov.name) p.name = ov.name;
      if (typeof ov.price === "number" && !Number.isNaN(ov.price)) p.price = ov.price;
    }
  });

  const hashKey = (str) => {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  };

  const state = {
    category: "all",
    search: "",
    sort: "featured",
    cart: JSON.parse(localStorage.getItem("nr_cart") || "[]"),
    user: JSON.parse(localStorage.getItem("nr_user") || "null")
  };

  // Elements
  const productGrid = document.getElementById("productGrid");
  const emptyState = document.getElementById("emptyState");
  const catalogSearch = document.getElementById("catalogSearch");
  const headerSearchInput = document.getElementById("headerSearchInput");
  const sortSelect = document.getElementById("sortSelect");
  const filterPills = document.querySelectorAll(".pill");
  const cartCountEl = document.getElementById("cartCount");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const cartFooter = document.getElementById("cartFooter");
  const customerNameInput = document.getElementById("customerName");
  const customerAddressInput = document.getElementById("customerAddress");
  const whatsappSelect = document.getElementById("whatsappSelect");
  const whatsappOrderBtn = document.getElementById("whatsappOrderBtn");
  const whatsappNote = document.getElementById("whatsappNote");
  const toastEl = document.getElementById("toast");

  // Format currency
  const formatPrice = (amount) =>
    `${config.currency} ${Number(amount).toLocaleString("en-US")}`;

  // Show toast
  let toastTimer;
  const showToast = (msg) => {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  };

  // Save cart
  const saveCart = () => {
    localStorage.setItem("nr_cart", JSON.stringify(state.cart));
    renderCart();
  };

  // Filter + Sort products
  const getFilteredProducts = () => {
    const q = state.search.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchesCategory =
        state.category === "all" || p.category === state.category;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    if (state.sort === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (state.sort === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (state.sort === "name-asc") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  };

  // Render products using DocumentFragment for lag-free mobile rendering
  const renderProducts = () => {
    const list = getFilteredProducts();

    if (!list.length) {
      productGrid.innerHTML = "";
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;

    const fragment = document.createDocumentFragment();
    list.forEach((p) => {
      const card = document.createElement("article");
      card.className = "product-card";
      const mediaHtml = p.image
        ? `<img src="${p.image}" alt="${p.name}" loading="lazy" decoding="async" />`
        : `<div class="product-placeholder-bottle"><span>${p.brand}</span></div>`;

      card.innerHTML = `
        <div class="product-media">
          ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
          ${mediaHtml}
        </div>
        <div class="product-info">
          <span class="product-brand">${p.brand} &middot; ${p.category}</span>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-desc">${p.description}</p>
          <div class="product-bottom">
            <span class="product-price">${formatPrice(p.price)}</span>
            <button class="add-btn" data-add-id="${p.id}">Add to Bag</button>
          </div>
        </div>
      `;
      fragment.appendChild(card);
    });

    productGrid.innerHTML = "";
    productGrid.appendChild(fragment);
  };

  // Add to cart
  const addToCart = (id) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    const existing = state.cart.find((item) => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    }
    saveCart();
    showToast(`Added "${product.name}" to bag`);
  };

  // Update cart item qty
  const updateQty = (id, delta) => {
    const item = state.cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart = state.cart.filter((i) => i.id !== id);
    }
    saveCart();
  };

  // Render cart
  const renderCart = () => {
    const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCountEl.textContent = totalCount;
    cartSubtotalEl.textContent = formatPrice(subtotal);

    if (!state.cart.length) {
      cartItemsContainer.innerHTML = `<p style="color: var(--muted); text-align:center; margin-top: 2rem;">Your shopping bag is empty.</p>`;
      cartFooter.hidden = true;
      return;
    }

    cartFooter.hidden = false;
    cartItemsContainer.innerHTML = state.cart
      .map(
        (item) => `
      <div class="cart-item">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-meta">${formatPrice(item.price)} each</div>
        </div>
        <div class="qty-controls">
          <button type="button" data-qty-id="${item.id}" data-delta="-1" aria-label="Decrease quantity">&minus;</button>
          <span>${item.qty}</span>
          <button type="button" data-qty-id="${item.id}" data-delta="1" aria-label="Increase quantity">+</button>
        </div>
      </div>
    `
      )
      .join("");
  };

  // Open / close cart
  const setCartOpen = (open) => {
    cartDrawer.hidden = !open;
    cartBackdrop.hidden = !open;
  };

  // Set category filter and sync UI
  const setCategory = (category) => {
    state.category = category;
    filterPills.forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.category === category);
    });
    renderProducts();
  };

  // Event listeners
  productGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add-id]");
    if (btn) addToCart(btn.dataset.addId);
  });

  cartItemsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qty-id]");
    if (btn) updateQty(btn.dataset.qtyId, Number(btn.dataset.delta));
  });

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => setCategory(pill.dataset.category));
  });

  document.querySelectorAll("[data-filter]").forEach((el) => {
    el.addEventListener("click", () => {
      setCategory(el.dataset.filter);
      document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
      document.getElementById("mobileNavDrawer").hidden = true;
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

  sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  document.getElementById("resetFiltersBtn").addEventListener("click", () => {
    handleSearchInput("");
    setCategory("all");
  });

  // Cart drawer toggles
  document.getElementById("cartOpenBtn").addEventListener("click", () => setCartOpen(true));
  document.getElementById("cartCloseBtn").addEventListener("click", () => setCartOpen(false));
  cartBackdrop.addEventListener("click", () => setCartOpen(false));

  // Header search toggle
  const headerSearchBar = document.getElementById("headerSearchBar");
  document.getElementById("searchToggleBtn").addEventListener("click", () => {
    headerSearchBar.hidden = !headerSearchBar.hidden;
    if (!headerSearchBar.hidden) headerSearchInput.focus();
  });
  document.getElementById("closeSearchBtn").addEventListener("click", () => {
    headerSearchBar.hidden = true;
  });

  // Mobile menu
  const mobileNavDrawer = document.getElementById("mobileNavDrawer");
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    mobileNavDrawer.hidden = false;
  });
  document.getElementById("closeMobileMenuBtn").addEventListener("click", () => {
    mobileNavDrawer.hidden = true;
  });
  mobileNavDrawer.addEventListener("click", (e) => {
    if (e.target === mobileNavDrawer) mobileNavDrawer.hidden = true;
  });

  // WhatsApp Order Checkout
  whatsappOrderBtn.addEventListener("click", () => {
    if (!state.cart.length) return;
    const targetNumber = (whatsappSelect && whatsappSelect.value) || config.whatsappNumber;
    if (!targetNumber) {
      showToast("Please add your WhatsApp number in products.js first.");
      return;
    }

    const lines = state.cart.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} x${item.qty} — ${formatPrice(item.price * item.qty)}`
    );
    const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const name = customerNameInput.value.trim() || "Customer";
    const address = customerAddressInput.value.trim() || "Not provided";

    const message = [
      `Hello ${config.brandName}! I'd like to place an order:`,
      "",
      ...lines,
      "",
      `Total: ${formatPrice(total)}`,
      `Name: ${name}`,
      `Delivery: ${address}`
    ].join("\n");

    const url = `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener");
  });

  // Account & Role-Based Admin Modal
  const accountModal = document.getElementById("accountModal");
  const accountTabs = document.querySelectorAll(".account-tab");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const adminKeyForm = document.getElementById("adminKeyForm");
  const adminFeedback = document.getElementById("adminFeedback");
  const accountProfile = document.getElementById("accountProfile");
  const profileRoleBadge = document.getElementById("profileRoleBadge");
  const profileSavedNote = document.getElementById("profileSavedNote");
  const adminOpenManagerBtn = document.getElementById("adminOpenManagerBtn");

  const isAdmin = () => state.user && state.user.role === "admin";

  const setAccountTab = (tabName) => {
    accountTabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === tabName));
    loginForm.hidden = tabName !== "login";
    registerForm.hidden = tabName !== "register";
    adminKeyForm.hidden = tabName !== "admin";
    adminFeedback.textContent = "";
  };

  const syncAccountUI = () => {
    if (state.user) {
      document.querySelector(".account-tabs").hidden = true;
      loginForm.hidden = true;
      registerForm.hidden = true;
      adminKeyForm.hidden = true;
      accountProfile.hidden = false;
      document.getElementById("profileName").textContent = state.user.name;
      document.getElementById("profileEmail").textContent = state.user.email;

      if (isAdmin()) {
        profileRoleBadge.textContent = `Admin · ${state.user.adminRole}`;
        profileSavedNote.textContent = "You have admin access to update product photos, names, and prices.";
        adminOpenManagerBtn.hidden = false;
      } else {
        profileRoleBadge.textContent = "Customer";
        profileSavedNote.textContent = "Your name is saved for faster WhatsApp checkout.";
        adminOpenManagerBtn.hidden = true;
        if (!customerNameInput.value) customerNameInput.value = state.user.name;
      }
    } else {
      document.querySelector(".account-tabs").hidden = false;
      accountProfile.hidden = true;
      setAccountTab("login");
    }
  };

  document.getElementById("accountBtn").addEventListener("click", () => {
    syncAccountUI();
    accountModal.hidden = false;
  });
  document.getElementById("closeAccountModal").addEventListener("click", () => {
    accountModal.hidden = true;
  });
  accountModal.addEventListener("click", (e) => {
    if (e.target === accountModal) accountModal.hidden = true;
  });

  accountTabs.forEach((tab) => {
    tab.addEventListener("click", () => setAccountTab(tab.dataset.tab));
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    state.user = { role: "customer", name: email.split("@")[0], email };
    localStorage.setItem("nr_user", JSON.stringify(state.user));
    syncAccountUI();
    showToast("Signed in as Customer");
  });

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    state.user = { role: "customer", name, email };
    localStorage.setItem("nr_user", JSON.stringify(state.user));
    syncAccountUI();
    showToast("Customer account created");
  });

  adminKeyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const rawKey = document.getElementById("adminKeyInput").value.trim();
    const hashed = hashKey(rawKey);
    const match = (config.adminKeys || []).find((k) => k.hash === hashed);
    if (!match) {
      adminFeedback.textContent = "Invalid Admin Key. Access denied.";
      return;
    }
    state.user = {
      role: "admin",
      adminRole: match.role,
      keyHash: hashed,
      name: match.role,
      email: "Admin Session Active"
    };
    localStorage.setItem("nr_user", JSON.stringify(state.user));
    document.getElementById("adminKeyInput").value = "";
    syncAccountUI();
    showToast(`Unlocked Admin (${match.role})`);
  });

  document.getElementById("logoutBtn").addEventListener("click", () => {
    state.user = null;
    localStorage.removeItem("nr_user");
    syncAccountUI();
    showToast("Signed out");
  });

  // Store Manager (Admin-Only)
  const photoManagerModal = document.getElementById("photoManagerModal");
  const managerList = document.getElementById("managerList");
  const managerSearch = document.getElementById("managerSearch");
  const managerRoleEyebrow = document.getElementById("managerRoleEyebrow");

  const openStoreManager = () => {
    if (!isAdmin()) {
      syncAccountUI();
      if (!state.user) setAccountTab("admin");
      accountModal.hidden = false;
      showToast("Enter an Admin Key to unlock Store Manager");
      return;
    }
    managerRoleEyebrow.textContent = `Admin Access · ${state.user.adminRole}`;
    renderManagerList();
    photoManagerModal.hidden = false;
  };

  const hasSupabase = () =>
    Boolean(config.supabaseUrl && config.supabaseAnonKey);

  const getSupabaseHeaders = (includeJson = false) => {
    const headers = { apikey: config.supabaseAnonKey };
    if (!config.supabaseAnonKey.startsWith("sb_publishable_")) {
      headers.Authorization = `Bearer ${config.supabaseAnonKey}`;
    }
    if (includeJson) headers["Content-Type"] = "application/json";
    return headers;
  };

  const loadProductsFromSupabase = async () => {
    if (!hasSupabase()) return;
    try {
      const res = await fetch(
        `${config.supabaseUrl.replace(/\/$/, "")}/rest/v1/products?select=*&order=id.asc`,
        { headers: getSupabaseHeaders(false) }
      );
      if (!res.ok) return;
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length) {
        products.splice(0, products.length, ...rows);
        renderProducts();
      }
    } catch {
      // Fallback silently to local window.PRODUCTS
    }
  };

  const syncProductToSupabase = async (prod) => {
    if (!hasSupabase() || !isAdmin() || !state.user.keyHash) return false;
    try {
      const res = await fetch(
        `${config.supabaseUrl.replace(/\/$/, "")}/rest/v1/rpc/admin_update_product`,
        {
          method: "POST",
          headers: getSupabaseHeaders(true),
          body: JSON.stringify({
            p_key_hash: state.user.keyHash,
            p_id: prod.id,
            p_name: prod.name,
            p_price: Number(prod.price),
            p_image: prod.image || ""
          })
        }
      );
      return res.ok;
    } catch {
      return false;
    }
  };

  const saveProductOverride = async (id, changes) => {
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    Object.assign(prod, changes);
    productOverrides[id] = { ...(productOverrides[id] || {}), ...changes };
    localStorage.setItem("nr_product_overrides", JSON.stringify(productOverrides));
    renderProducts();

    if (hasSupabase()) {
      const synced = await syncProductToSupabase(prod);
      if (synced) showToast("Saved to live database");
    }
  };

  const resizeImageFile = (file, maxDim = 600) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = reject;
        img.src = ev.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const renderManagerList = () => {
    const q = managerSearch.value.trim().toLowerCase();
    const filtered = products.filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    );

    managerList.innerHTML = filtered
      .map(
        (p) => `
      <div class="manager-row" data-id="${p.id}">
        <div class="manager-thumb">
          ${p.image ? `<img src="${p.image}" alt="${p.name}" />` : `<span>No photo</span>`}
        </div>
        <div class="manager-meta">
          <div class="manager-edit-row">
            <input type="text" class="manager-name-input" data-name-id="${p.id}" value="${p.name.replace(/"/g, "&quot;")}" aria-label="Product name" />
            <input type="number" class="manager-price-input" data-price-id="${p.id}" value="${p.price}" min="0" step="50" aria-label="Price LKR" />
          </div>
          <input type="url" class="manager-url-input" data-url-id="${p.id}" placeholder="Paste image URL (https://... or images/photo.jpg)" value="${p.image.startsWith("data:") ? "" : p.image}" />
        </div>
        <div class="manager-actions">
          <label class="upload-label">
            Upload
            <input type="file" accept="image/*" data-file-id="${p.id}" />
          </label>
          <button type="button" class="clear-photo-btn" data-clear-id="${p.id}">Clear</button>
        </div>
      </div>
    `
      )
      .join("");
  };

  document.getElementById("openPhotoManagerBtn").addEventListener("click", openStoreManager);
  adminOpenManagerBtn.addEventListener("click", () => {
    accountModal.hidden = true;
    openStoreManager();
  });

  document.getElementById("closePhotoManagerBtn").addEventListener("click", () => {
    photoManagerModal.hidden = true;
  });

  photoManagerModal.addEventListener("click", (e) => {
    if (e.target === photoManagerModal) photoManagerModal.hidden = true;
  });

  managerSearch.addEventListener("input", renderManagerList);

  managerList.addEventListener("change", async (e) => {
    const fileInput = e.target.closest("input[type='file']");
    if (fileInput && fileInput.files[0]) {
      const id = fileInput.dataset.fileId;
      try {
        const dataUrl = await resizeImageFile(fileInput.files[0]);
        saveProductOverride(id, { image: dataUrl });
        renderManagerList();
        showToast("Photo updated");
      } catch {
        showToast("Could not read image file");
      }
      return;
    }

    const urlInput = e.target.closest(".manager-url-input");
    if (urlInput) {
      saveProductOverride(urlInput.dataset.urlId, { image: urlInput.value.trim() });
      renderManagerList();
      showToast("Photo URL updated");
      return;
    }

    const nameInput = e.target.closest(".manager-name-input");
    if (nameInput && nameInput.value.trim()) {
      saveProductOverride(nameInput.dataset.nameId, { name: nameInput.value.trim() });
      showToast("Product name updated");
      return;
    }

    const priceInput = e.target.closest(".manager-price-input");
    if (priceInput) {
      const nextPrice = Number(priceInput.value);
      if (!Number.isNaN(nextPrice) && nextPrice >= 0) {
        saveProductOverride(priceInput.dataset.priceId, { price: nextPrice });
        showToast("Price updated");
      }
    }
  });

  managerList.addEventListener("click", (e) => {
    const clearBtn = e.target.closest("[data-clear-id]");
    if (clearBtn) {
      saveProductOverride(clearBtn.dataset.clearId, { image: "" });
      renderManagerList();
      showToast("Photo cleared");
    }
  });

  document.getElementById("downloadProductsJsBtn").addEventListener("click", () => {
    const fileContent = [
      "window.STORE_CONFIG = " + JSON.stringify(config, null, 2) + ";",
      "",
      "window.PRODUCTS = " + JSON.stringify(products, null, 2) + ";",
      ""
    ].join("\n");

    const blob = new Blob([fileContent], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products.js";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded updated products.js");
  });

  // Initial render
  renderProducts();
  renderCart();
  syncAccountUI();
  loadProductsFromSupabase();
})();
