/* =====================================================================
   NATURACHEM — SITE CONFIG   (THE ONE FILE YOU EDIT FOR WEBSITE CONTENT)
   ---------------------------------------------------------------------
   How to edit (no coding needed): change only the text inside "quotes"
   and the numbers. Keep every comma "," and keep quotes balanced.
   Save the file, upload it to your website host, refresh the page. Done.

   WHERE TO FIND EACH THING IN THIS FILE
     1. brand ........ big brand statement (green identity section)
     2. whatsapp ..... order numbers + WhatsApp group link (used everywhere)
     3. social ....... WhatsApp / Facebook / Instagram / YouTube / TikTok / LinkedIn links
     4. promo ........ top rotating banner messages + seconds between messages
     5. categories ... category names + icons (or your own images)
     6. budgets ...... Low / High budget price ranges
     7. discount ..... quantity discount rules (Low Budget items only)
     8. delivery ..... how delivery is charged when the bag has several products
     9. curated ...... "Curated Authenticity" cards (icons + text)
    10. products ..... EVERY product: name, price, sale price, delivery, category, link
   ===================================================================== */
window.SITE = {
  currency: "Rs.",

  /* 1. BRAND MESSAGE (shown in the green identity section) */
  brand: {
    name: "NaturaChem",
    statement: "Science-Based Skincare. Inspired by Chemistry.",
    subline: "Nature inspires. Chemistry explains."
  },

  /* 2. WHATSAPP — numbers are digits only, country code first (94 = Sri Lanka, no +).
        The FIRST number receives Buy Now orders. All numbers appear in the bag and the footer.
        groupUrl = the "Join WhatsApp" button (top banner, hero, footer icon). */
  whatsapp: {
    orderNumbers: [
      { label: "WhatsApp 1 (+94 78 152 6479)", number: "94781526479" },  // first number = used by Buy Now
      { label: "WhatsApp 2 (+94 71 211 4883)", number: "94712114883" }
    ],
    groupUrl: "https://chat.whatsapp.com/I3kVFzYcOfK53YrMUdc1Sy"
  },

  /* 3. SOCIAL ICONS (footer + "Follow NaturaChem") — paste a link in url:"" and the icon becomes clickable.
        To add one more network: add a line here and (if the icon is new) a line in icons.js.
        showEmptySocial: true  = icons without a link are shown dimmed (for you to see them)
        showEmptySocial: false = icons without a link are hidden (use this when you launch) */
  showEmptySocial: true,
  social: [
    { name: "WhatsApp",  icon: "whatsapp",  url: "https://chat.whatsapp.com/I3kVFzYcOfK53YrMUdc1Sy" },
    { name: "Facebook",  icon: "facebook",  url: "https://www.facebook.com/share/1QqJv4KTM7/" },
    { name: "Instagram", icon: "instagram", url: "https://www.instagram.com/natu_rachem/" },
    { name: "YouTube",   icon: "youtube",   url: "" },
    { name: "TikTok",    icon: "tiktok",    url: "" },
    { name: "LinkedIn",  icon: "linkedin",  url: "" }
  ],

  /* 4. TOP PROMO BANNER — messages rotate automatically.
        intervalSeconds = how long each message stays (5 = exactly 5 seconds)
        icon = a name from icons.js (truck, tag, percent, flask, leaf, shield ...)
        note = optional small text after the message (delete the note part if not needed)
        To add / remove a message, add / remove one line. */
  promo: {
    intervalSeconds: 5,
    joinLabel: "Join WhatsApp",
    messages: [
      { icon: "truck",   text: "Islandwide Fast Delivery" },
      { icon: "tag",     text: "Delivery Only Rs. 250" },
      { icon: "percent", text: "Buy 2 & Save Rs. 200", note: "Low Budget items" },
      { icon: "flask",   text: "Clinically Proven Formulas for Effective Results" }
    ]
  },

  /* 5. CATEGORIES — id is used by products below; name is what customers see.
        Add image:"assets/categories/serum.jpg" to use a picture instead of an icon. */
  categories: [
    { id: "bath-body",  name: "Bath & Body Care",     note: "Soaps, scrubs & body lotions",   icon: "bath",     image: "" },
    { id: "body-wash",  name: "Body Wash",            note: "Gentle daily shower gels",       icon: "pump",     image: "" },
    { id: "cleanser",   name: "Cleanser / Face Wash", note: "Deep pore & acne cleansers",     icon: "face",     image: "" },
    { id: "daily",      name: "Daily Skincare",       note: "Everyday hydration & care",      icon: "clock",    image: "" },
    { id: "toner",      name: "Toner",                note: "Pore-tightening & pH balance",   icon: "spray",    image: "" },
    { id: "serum",      name: "Serum",                note: "Targeted active treatments",     icon: "dropper",  image: "" },
    { id: "peeling",    name: "Peeling Solution",     note: "AHA/BHA chemical exfoliants",    icon: "sparkles", image: "" },
    { id: "hair",       name: "Hair Care",            note: "Oils, serums & scalp care",      icon: "waves",    image: "" },
    { id: "lip",        name: "Lip Balm",             note: "Nourishing lip hydration",       icon: "lips",     image: "" },
    { id: "moisturiser",name: "Moisturiser",          note: "Barrier-repair creams & gels",   icon: "jar",      image: "" },
    { id: "sunscreen",  name: "Sunscreen",            note: "Broad-spectrum UV protection",   icon: "sun",      image: "" },
    { id: "wellness",   name: "Wellness",             note: "Supplements & self-care",        icon: "heart",    image: "" }
  ],

  /* 6. BUDGET FILTERS — a product belongs to a budget when its price (the sale price if it has one)
        is between min and max. Change the numbers any time; the website filters by them.
        note = small text under the label. Leave note:"" and it is written for you from min / max. */
  budgetTitle: "Shop by Budget",
  budgets: [
    { id: "low",  label: "Low Budget",  note: "Under Rs. 3,000",     min: 0,    max: 2999 },
    { id: "high", label: "High Budget", note: "Rs. 3,000 and above", min: 3000, max: 999999 }
  ],

  /* 7. QUANTITY DISCOUNT (Buy Now pop-up and the shopping bag)
        - Only products inside budgetId get a discount. High Budget products get NO discount and NO discount bar.
        - The discount is taken off the PRODUCT PRICE ONLY (price x quantity). Delivery is never discounted.
        - tiers: "from this quantity, this % off". Add / change lines freely, e.g. { qty: 5, percent: 15 }
        - maxQuantity = highest quantity in the drop-down. */
  discount: {
    budgetId: "low",
    maxQuantity: 10,
    minQty: 2,
    perItemAmount: 100
  },

  /* 8. DELIVERY — each product has its own delivery number (see products below).
        The pop-up (one product) adds that number AFTER the discount, as its own line.
        When the shopping bag has several products, delivery is charged ONCE:
          "highest" = the highest delivery number among the products in the bag (default)
          "sum"     = add up each product's delivery number                                  */
  delivery: { bagRule: "highest" },

  /* 9. CURATED AUTHENTICITY cards (title: "Curated Authenticity"). icon = name from icons.js, or image:"assets/..." for your own icon file.
        Leave icon:"" (and image:"") to keep an empty round space ready for an icon.
        To add a 5th card, copy one line. */
  curated: [
    { icon: "shield",  image: "", title: "Authentic Products",          text: "Genuine products from the brands we carry." },
    { icon: "leaf",    image: "", title: "Carefully Selected Ingredients", text: "We choose products with clear ingredient lists and well-known actives." },
    { icon: "flask",   image: "", title: "Science-Inspired Formulations",  text: "Actives like niacinamide, vitamin C and salicylic acid, explained honestly." },
    { icon: "award",   image: "", title: "Quality-Focused Skincare",       text: "Picked for quality, with honest claims and no miracles." }
  ],

  /* Homepage banner slides — product = a product id from the list below. image:"" = plain green. */
  heroBanners: [
    { product: "nr-17", image: "" },
    { product: "nr-20", image: "" },
    { product: "nr-32", image: "" },
    { product: "nr-38", image: "" }
  ],

  /* About page text (English) */
  about: {
    story: { en: "" },
    founders: [
      { name: "", role: { en: "Founder" }, bio: { en: "" }, photo: "" },
      { name: "", role: { en: "Co-Founder" }, bio: { en: "" }, photo: "" }
    ]
  },

  /* Database (Supabase). false = the website uses ONLY this file for products and prices (recommended). */
  database: {
    useDatabase: false,
    supabaseUrl: "https://dzugbmeqmbtbzjngvfbi.supabase.co",
    supabaseAnonKey: "sb_publishable_y4DPb_3wa3uRNca9z5ltng_Z4lYQ8B6"
  },

  /* 11. PRODUCTS — one line per product.
        price      = normal (original) price          salePrice = discounted price, or null for no sale
                     (when a salePrice is set, the website shows the old price crossed out + the new price)
        delivery   = delivery charge for this product  category  = id from the categories list above
        image      = "assets/products/xyz.jpg" (or "")  url      = "" (auto = its own product page #p-nr-01)
                     or a full web link to send customers somewhere else
        badge      = small label on the photo ("" for none)
        Product page links, the Buy Now pop-up and the Skin Guide all read these same lines.
        To ADD a product: copy a line, give it a NEW id (nr-48 ...), change the values. */
  products: [
    { id: "nr-01", brand: "Plum", name: "Plum Niacinamide SPF 50", category: "sunscreen", price: 3000, salePrice: null, delivery: 250, badge: "SPF 50", description: "Daily broad-spectrum sun protection enriched with Niacinamide.", image: "", url: "" },
    { id: "nr-02", brand: "Plum", name: "Plum Green Tea SPF 50", category: "sunscreen", price: 3150, salePrice: null, delivery: 450, badge: "SPF 50", description: "Lightweight antioxidant sunscreen for oily & acne-prone skin.", image: "", url: "" },
    { id: "nr-03", brand: "Plum", name: "Plum Hyaluronic Acid SPF 50", category: "sunscreen", price: 2950, salePrice: null, delivery: 250, badge: "SPF 50", description: "Hydrating SPF 50 formula with no white cast.", image: "", url: "" },
    { id: "nr-04", brand: "Plum", name: "Plum Vitamin E SPF 50", category: "sunscreen", price: 3400, salePrice: null, delivery: 450, badge: "SPF 50", description: "Nourishing daily sun protection with Vitamin E.", image: "", url: "" },
    { id: "nr-05", brand: "The Derma Co", name: "The Derma Co Vitamin C Moisturizer", category: "moisturiser", price: 2750, salePrice: null, delivery: 250, badge: "Glow", description: "Brightening daily moisturizer for radiant, even-toned skin.", image: "assets/DermaCo%20brand%20products%20for%20webpage/5%25%20Vitamin%20C%20Oil-Free%20Daily%20Face%20Moisturizer%20for%20Skin%20Radiance%20-%20100g.png", url: "" },
    { id: "nr-06", brand: "The Derma Co", name: "The Derma Co Niacinamide Ceramide Moisturizer", category: "moisturiser", price: 3200, salePrice: null, delivery: 450, badge: "Barrier Care", description: "Repairs skin barrier and locks in lasting hydration.", image: "assets/DermaCo%20brand%20products%20for%20webpage/4%25%20Ceramide%20Barrier%20Repair%20Moisturizer%20with%20Ceramide,%20Niacinamide,%20and%20Oxylance%20-%20100gm.png", url: "" },
    { id: "nr-07", brand: "The Derma Co", name: "The Derma Co Salicylic Moisturizer", category: "moisturiser", price: 2750, salePrice: null, delivery: 250, badge: "Oil Control", description: "Lightweight oil-free moisturizer for blemish-prone skin.", image: "assets/DermaCo%20brand%20products%20for%20webpage/1%25%20Salicylic%20Acid%20Oil-Free%20Moisturizer%20For%20Face%20with%20Oat%20Extract%20-%2050g.png", url: "" },
    { id: "nr-08", brand: "Plum", name: "Plum Toner", category: "toner", price: 3150, salePrice: null, delivery: 450, badge: "", description: "Alcohol-free balancing toner to tighten pores and refresh skin.", image: "", url: "" },
    { id: "nr-09", brand: "The Derma Co", name: "The Derma Co Toner", category: "toner", price: 3350, salePrice: null, delivery: 450, badge: "", description: "Clarifying daily toner for smooth, refined skin texture.", image: "", url: "" },
    { id: "nr-10", brand: "Minimalist", name: "Minimalist Toner", category: "toner", price: 2950, salePrice: null, delivery: 250, badge: "", description: "Gentle exfoliating & hydrating PHA toner for daily use.", image: "", url: "" },
    { id: "nr-11", brand: "The Derma Co", name: "The Derma Co Oil-Free Face Wash", category: "cleanser", price: 2650, salePrice: null, delivery: 250, badge: "Cleanser", description: "Removes excess sebum without stripping natural moisture.", image: "assets/DermaCo%20brand%20products%20for%20webpage/The%20Derma%20Co%20-%20Oil-Free%20Daily%20Face%20Wash%20with%20hyluronic,glycolic.png", url: "" },
    { id: "nr-12", brand: "The Derma Co", name: "The Derma Co 2% Niacinamide Gentle Skin Cleanser", category: "cleanser", price: 3000, salePrice: null, delivery: 250, badge: "Gentle", description: "Soothing daily cleanser for sensitive and dry skin.", image: "assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Niacinamide%20Gentle%20Skin%20Cleanser%20for%20Sensitive,%20Dry%20&%20Normal%20Skin%20-%20125%20ml.png", url: "" },
    { id: "nr-13", brand: "The Derma Co", name: "The Derma Co 2% Niacinamide Oily Cleanser", category: "cleanser", price: 3000, salePrice: null, delivery: 250, badge: "Oily Skin", description: "Deep-cleansing formula tailored for oily & combination skin.", image: "assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Niacinamide%20Oily%20Skin%20Cleanser%20for%20Sensitive,%20Oily%20&%20Combination%20Skin%20125%20ml%20Non-Irritant%20_%20100%25%20Soap-Free%20_%20Non-Drying%20_%20Gently%20Cleanses%20Makeup.png", url: "" },
    { id: "nr-14", brand: "Deconstruct", name: "Deconstruct Moisturizer", category: "moisturiser", price: 2750, salePrice: null, delivery: 250, badge: "", description: "Soothing, non-greasy daily hydration for all skin types.", image: "", url: "" },
    { id: "nr-15", brand: "Minimalist", name: "Minimalist Marula Oil Moisturizer", category: "moisturiser", price: 2400, salePrice: null, delivery: 250, badge: "Hydrating", description: "Deeply nourishing 5% Marula Oil moisturizer for dry skin.", image: "assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Marula%20Oil%2005%25%20Moisturiser.png", url: "" },
    { id: "nr-16", brand: "Minimalist", name: "Minimalist SPF 60 Sunscreen", category: "sunscreen", price: 3700, salePrice: null, delivery: 450, badge: "SPF 60", description: "High-protection broad-spectrum sunscreen with silymarin.", image: "", url: "" },
    { id: "nr-17", brand: "The Derma Co", name: "The Derma Co 1% Hyaluronic Long-Lasting Sunscreen", category: "sunscreen", price: 3950, salePrice: null, delivery: 450, badge: "Bestseller", description: "Ultra-lightweight hyaluronic sunscreen with 6-hour protection.", image: "assets/DermaCo%20brand%20products%20for%20webpage/1%20hyluronic%20long%20lasting%20sunscreen.png", url: "" },
    { id: "nr-18", brand: "The Derma Co", name: "The Derma Co Hyaluronic Tinted Sunscreen", category: "sunscreen", price: 3750, salePrice: null, delivery: 450, badge: "Tinted", description: "Sheer universal tint with 1% Hyaluronic Acid & SPF 60.", image: "", url: "" },
    { id: "nr-19", brand: "Minimalist", name: "Minimalist Alpha Serum", category: "serum", price: 3750, salePrice: null, delivery: 450, badge: "Serum", description: "Alpha Arbutin 2% serum for fading dark spots and hyperpigmentation.", image: "", url: "" },
    { id: "nr-20", brand: "Minimalist", name: "Minimalist Vitamin C Serum", category: "serum", price: 4450, salePrice: null, delivery: 450, badge: "Bestseller", description: "10% Vitamin C serum for brighter, firmer, glowing skin.", image: "", url: "" },
    { id: "nr-21", brand: "Plum", name: "Plum 10% Vitamin C Serum", category: "serum", price: 3900, salePrice: null, delivery: 450, badge: "Glow", description: "Mandarin-infused 10% Vitamin C serum for daily radiance.", image: "", url: "" },
    { id: "nr-22", brand: "Plum", name: "Plum Vitamin C 15% Serum", category: "serum", price: 4450, salePrice: null, delivery: 450, badge: "Intense Glow", description: "High-potency 15% Vitamin C serum for stubborn dullness.", image: "", url: "" },
    { id: "nr-23", brand: "Plum", name: "Plum Niacinamide Serum", category: "serum", price: 4000, salePrice: null, delivery: 450, badge: "Serum", description: "10% Niacinamide + Rice Water serum for glass-like skin.", image: "", url: "" },
    { id: "nr-24", brand: "Minimalist", name: "Minimalist Niacinamide Serum 60ml", category: "serum", price: 5100, salePrice: null, delivery: 450, badge: "Value 60ml", description: "Value-size 10% Niacinamide + Zinc serum for pore & oil care.", image: "assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Niacinamide%2010%25%20+%20Zinc%20Face%20Serum.png", url: "" },
    { id: "nr-25", brand: "Minimalist", name: "Minimalist Niacinamide Serum 30ml", category: "serum", price: 3750, salePrice: null, delivery: 450, badge: "Serum", description: "5% / 10% Niacinamide daily serum for clear, balanced skin.", image: "assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Niacinamide%2010%25%20+%20Zinc%20Face%20Serum.png", url: "" },
    { id: "nr-26", brand: "The Derma Co", name: "The Derma Co AHA BHA Serum", category: "peeling", price: 3950, salePrice: null, delivery: 450, badge: "Exfoliant", description: "Weekly chemical exfoliant for unclogged pores & smooth texture.", image: "assets/DermaCo%20brand%20products%20for%20webpage/15__aha_1__bha_peeling_solution_colored_bg.png", url: "" },
    { id: "nr-27", brand: "The Derma Co", name: "The Derma Co Kojic Acid Serum", category: "serum", price: 3950, salePrice: null, delivery: 450, badge: "Spot Care", description: "2% Kojic Acid serum targeting dark spots and pigmentation.", image: "assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Kojic%20Acid%20Face%20Serum%20with%201%25%20Alpha%20Arbutin%20&%20Niacinamide%20-%2030%20ml.png", url: "" },
    { id: "nr-28", brand: "The Derma Co", name: "The Derma Co Vitamin C Serum", category: "serum", price: 4500, salePrice: null, delivery: 450, badge: "Glow", description: "10% Vitamin C + Niacinamide serum for luminous skin.", image: "assets/DermaCo%20brand%20products%20for%20webpage/10%25%20Vitamin%20C%20Face%20Serum%20with%205%25%20Niacinamide%20&%20Hyaluronic%20Acid%20-%2030ml.png", url: "" },
    { id: "nr-29", brand: "Plum", name: "Plum Green Tea Face Wash", category: "cleanser", price: 2400, salePrice: null, delivery: 250, badge: "Cleanser", description: "Gentle foaming cleanser with green tea extracts for clear skin.", image: "", url: "" },
    { id: "nr-30", brand: "Plum", name: "Plum Niacinamide Face Wash", category: "cleanser", price: 2400, salePrice: null, delivery: 250, badge: "Cleanser", description: "Brightening rice water & niacinamide daily face wash.", image: "", url: "" },
    { id: "nr-31", brand: "Plum", name: "Plum Saffron Face Wash", category: "cleanser", price: 2400, salePrice: null, delivery: 250, badge: "Cleanser", description: "Glow-boosting saffron & papaya gentle face wash.", image: "", url: "" },
    { id: "nr-32", brand: "The Derma Co", name: "The Derma Co Salicylic Face Serum", category: "serum", price: 3550, salePrice: null, delivery: 450, badge: "Acne Care", description: "2% Salicylic Acid serum for active acne and blackheads.", image: "assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Salicylic%20Acid%20Face%20Serum%20for%20Active%20Acne%20-%2030ml.png", url: "" },
    { id: "nr-33", brand: "The Derma Co", name: "The Derma Co Niacinamide Face Serum", category: "serum", price: 3550, salePrice: null, delivery: 450, badge: "Serum", description: "10% Niacinamide serum for acne marks and oil control.", image: "assets/DermaCo%20brand%20products%20for%20webpage/The%20Derma%20Co%20-%205%25%20Niacinamide%20Daily%20Face%20Serum%20(30%20ml).png", url: "" },
    { id: "nr-34", brand: "Chemist at Play", name: "Chemist at Play Salicylic Face Serum", category: "serum", price: 2450, salePrice: null, delivery: 250, badge: "Acne Care", description: "Gentle salicylic acid serum to decongest pores.", image: "", url: "" },
    { id: "nr-35", brand: "Plix", name: "Plix Apple Cider", category: "wellness", price: 2550, salePrice: null, delivery: 250, badge: "Wellness", description: "Effervescent Apple Cider Vinegar for daily wellness & glow.", image: "", url: "" },
    { id: "nr-36", brand: "Cetaphil", name: "Cetaphil Oily Cleanser", category: "cleanser", price: 3850, salePrice: null, delivery: 450, badge: "Dermatologist", description: "Low-foaming gentle cleanser for oily and sensitive skin.", image: "", url: "" },
    { id: "nr-37", brand: "Cetaphil", name: "Cetaphil Moisturizing Lotion", category: "moisturiser", price: 3550, salePrice: null, delivery: 450, badge: "Body & Face", description: "Lightweight everyday lotion for long-lasting skin comfort.", image: "", url: "" },
    { id: "nr-38", brand: "Cetaphil", name: "Cetaphil Moisturizing Cream", category: "moisturiser", price: 3700, salePrice: null, delivery: 450, badge: "Rich Moisture", description: "Intense barrier-restoring cream for dry to very dry skin.", image: "", url: "" },
    { id: "nr-39", brand: "Lotus", name: "Lotus Papaya Blemish Cream", category: "daily", price: 3350, salePrice: null, delivery: 450, badge: "Herbal", description: "Anti-blemish herbal cream with papaya extracts.", image: "", url: "" },
    { id: "nr-40", brand: "Lotus", name: "Lotus Niacinamide Gel Cream", category: "daily", price: 3350, salePrice: null, delivery: 450, badge: "Gel Cream", description: "Cooling niacinamide gel cream for radiant hydration.", image: "", url: "" },
    { id: "nr-41", brand: "Lotus", name: "Lotus Night Cream 40g", category: "daily", price: 2850, salePrice: null, delivery: 250, badge: "Night Care", description: "Nourishing overnight repair cream (40g).", image: "", url: "" },
    { id: "nr-42", brand: "Lotus", name: "Lotus Niacinamide Gel Cream 35g", category: "daily", price: 2550, salePrice: null, delivery: 250, badge: "35g", description: "Travel-friendly 35g brightening niacinamide gel cream.", image: "", url: "" },
    { id: "nr-43", brand: "Olay", name: "Olay Day Cream", category: "daily", price: 2300, salePrice: null, delivery: 250, badge: "Day Care", description: "Classic daily moisturizing cream for soft, smooth skin.", image: "", url: "" },
    { id: "nr-44", brand: "Olay", name: "Olay Night Cream", category: "daily", price: 2300, salePrice: null, delivery: 250, badge: "Night Care", description: "Restorative night cream for overnight skin renewal.", image: "", url: "" },
    { id: "nr-45", brand: "Bare Anatomy", name: "Bare Anatomy Hair Growth Serum", category: "hair", price: 3750, salePrice: null, delivery: 450, badge: "Hair Care", description: "Concentrated scalp serum to reduce hair fall and boost density.", image: "", url: "" },
    { id: "nr-46", brand: "Minimalist", name: "Minimalist Lip Balm", category: "lip", price: 2150, salePrice: null, delivery: 250, badge: "", description: "Lip balm from Minimalist.", image: "assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Lip%20balm%20spf%2030.png", url: "" },
    { id: "nr-47", brand: "The Derma Co", name: "The Derma Co Lip Balm", category: "lip", price: 2300, salePrice: null, delivery: 250, badge: "", description: "Lip balm from The Derma Co.", image: "assets/DermaCo%20brand%20products%20for%20webpage/1%20kojic%20acid%20lip%20balm.png", url: "" },
    { id: "nr-48", brand: "Nature's Secret", name: "Nature's Secret Aloe Vera Gel", category: "daily", price: 1450, salePrice: null, delivery: 250, badge: "Natural", description: "Soothing herbal aloe vera gel for daily hydration.", image: "", url: "" },
    { id: "nr-49", brand: "Nature's Secret", name: "Nature's Secret Carrot Face Wash", category: "cleanser", price: 1250, salePrice: null, delivery: 250, badge: "Herbal", description: "Gentle brightening carrot & herbal face wash.", image: "", url: "" },
    { id: "nr-50", brand: "Dr. Rashel", name: "Dr. Rashel Vitamin C Face Serum", category: "serum", price: 2450, salePrice: null, delivery: 250, badge: "Bestseller", description: "Brightening Vitamin C serum for radiant, even-toned skin.", image: "", url: "" },
    { id: "nr-51", brand: "Dr. Rashel", name: "Dr. Rashel Hyaluronic Acid Serum", category: "serum", price: 2450, salePrice: null, delivery: 250, badge: "Hydrating", description: "Deep-hydrating hyaluronic acid serum for plump skin.", image: "", url: "" }
  ]
};

/* ---------- Do not edit below: connects this file to the website ---------- */
window.STORE_CONFIG = {
  brandName: SITE.brand.name, currency: SITE.currency,
  whatsappNumber: SITE.whatsapp.orderNumbers[0].number, whatsappNumbers: SITE.whatsapp.orderNumbers,
  whatsappGroupUrl: SITE.whatsapp.groupUrl,
  supabaseUrl: SITE.database.supabaseUrl, supabaseAnonKey: SITE.database.supabaseAnonKey, useDatabase: SITE.database.useDatabase,
  banners: SITE.heroBanners, about: SITE.about
};
window.PRODUCTS = SITE.products.map((p) => ({ ...p, url: p.url || "#p-" + p.id }));
