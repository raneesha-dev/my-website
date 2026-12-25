/* =====================================================================
   NATURACHEM — SITE CONFIG   (the ONE file you edit for website content)
   ---------------------------------------------------------------------
   HOW TO EDIT (no coding needed — only change text inside "quotes" and numbers):
     1. brand ........ brand statement (big text under the banner)
     2. whatsapp ..... order numbers + WhatsApp group link
     3. social ....... Facebook / Instagram / YouTube / TikTok / LinkedIn links
     4. promo ........ top rotating banner messages + seconds between messages
     5. categories ... category names + icons
     6. budgets ...... Low / High budget price ranges
     7. discount ..... quantity discount rules (Low Budget items only)
     8. curated ...... "Curated Authenticity" cards
     9. tamil ........ Tamil words used on product pages and pop-up
    10. products ..... EVERY product: name, price, sale price, delivery, category
   Save the file, upload it to your website host, refresh the page. Done.
   Tip: keep commas "," at the end of every line, and keep quotes "" balanced.
   ===================================================================== */
window.SITE = {
  currency: "Rs.",

  /* 1. BRAND MESSAGE (shown in the green identity section) */
  brand: {
    name: "NaturaChem",
    statement: "Science-Based Skincare. Inspired by Chemistry.",
    subline: "Nature inspires. Chemistry explains."
  },

  /* 2. WHATSAPP — numbers are digits only, country code first (94 = Sri Lanka, no +) */
  whatsapp: {
    orderNumbers: [
      { label: "WhatsApp 1 (+94 78 152 6479)", number: "94781526479" },  // first number = used by Buy Now
      { label: "WhatsApp 2 (+94 71 211 4883)", number: "94712114883" }
    ],
    groupUrl: "https://chat.whatsapp.com/I3kVFzYcOfK53YrMUdc1Sy",
    chatMessage: "Hello NaturaChem! I’d like some help choosing products.",   // first message when someone taps a Chat on WhatsApp button
    floatLabel: "Chat with us"                                                  // text on the floating green WhatsApp button
  },

  /* 3. SOCIAL ICONS — paste a link in url:"" and the icon becomes clickable.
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
        intervalSeconds = time each message stays (5 = exactly 5 seconds)
        icon = any name from icons.js (truck, tag, percent, flask, leaf, shield ...) */
  promo: {
    intervalSeconds: 5,
    joinLabel: "Join WhatsApp",
    messages: [
      { icon: "truck",   text: "Islandwide Fast Delivery" },
      { icon: "tag",     text: "Delivery from Rs. 250" },
      { icon: "percent", text: "Buy 2 & Save Rs. 200", note: "Low Budget items" },
      { icon: "flask",   text: "Science-Inspired Formulas from Authentic Brands" }
      // To use your original wording, change the line above to: "Clinically Proven Formulas for Effective Results"
    ]
  },

  /* 5. CATEGORIES — id is used by products below; name is what customers see.
        Add image:"assets/categories/serum.jpg" to use a picture instead of an icon. */
  categories: [
    { id: "bath-body",   name: "Bath & Body Care", icon: "bath",    image: "assets/categories/cat-bath-body.jpg" },
    { id: "cleanser",    name: "Cleanser",         icon: "face",    image: "assets/categories/cat-cleanser.jpg" },
    { id: "face-wash",   name: "Face Wash",        icon: "pump",    image: "assets/categories/cat-face-wash.jpg" },
    { id: "daily",       name: "Daily Skincare",   icon: "clock",   image: "assets/categories/cat-daily-skincare.jpg" },
    { id: "serum",       name: "Serum",            icon: "dropper", image: "assets/categories/cat-serum.jpg" },
    { id: "hair",        name: "Hair Care",        icon: "waves",   image: "assets/categories/cat-hair-care.jpg" },
    { id: "lip",         name: "Lip Balm",         icon: "lips",    image: "assets/categories/cat-lip-care.jpg" },
    { id: "moisturiser", name: "Moisturiser",      icon: "jar",     image: "assets/categories/cat-moisturizer.jpg" },
    { id: "sunscreen",   name: "Sunscreen",        icon: "sun",     image: "assets/categories/cat-sunscreen.jpg" },
    { id: "wellness",    name: "Wellness",         icon: "heart",   image: "assets/categories/cat-wellness.jpg" }
  ],

  /* 6. BUDGET FILTERS — a product belongs to a budget when its price (sale price if set)
        is between min and max. Change the numbers any time. */
  budgetTitle: "Shop by Budget",
  budgets: [
    { id: "low",  label: "Low Budget",  note: "Under Rs. 3,000",    min: 0,    max: 2999 },
    { id: "high", label: "High Budget", note: "Rs. 3,000 and above", min: 3000, max: 999999 }
  ],

  /* 7. QUANTITY DISCOUNT in the Buy Now pop-up.
        Only products in budgetId get it (High Budget products get NO discount).
        tiers: from this quantity, take this % off the product total.
        Delivery is charged once per order (the product's delivery number). */
  discount: {
    budgetId: "low",
    maxQuantity: 10,
    tiers: [ { qty: 2, percent: 10 }, { qty: 3, percent: 10 } ]
  },

  /* 8. CURATED AUTHENTICITY cards. icon = name from icons.js, or image:"assets/..." for your own icon file.
        Leave icon:"" to keep an empty icon space. */
  curated: [
    { icon: "shield",  image: "", title: "Authentic Products",          text: "Genuine products from the brands we carry." },
    { icon: "leaf",    image: "", title: "Carefully Selected Ingredients", text: "We choose products with clear ingredient lists and well-known actives." },
    { icon: "flask",   image: "", title: "Science-Inspired Formulations",  text: "Actives like niacinamide, vitamin C and salicylic acid, explained honestly." },
    { icon: "award",   image: "", title: "Quality-Focused Skincare",       text: "Picked for quality, with honest claims and no miracles." }
  ],

  /* 9. TAMIL WORDS (used on product pages and the Buy Now pop-up) */
  tamil: {
    description: "விளக்கம்",
    buyNow: "இப்போதே வாங்கவும்",
    addToBag: "பையில் சேர்க்கவும்",
    quantity: "எண்ணிக்கை",
    discount: "தள்ளுபடி",
    delivery: "டெலிவரி கட்டணம்",
    total: "மொத்தத் தொகை",
    price: "விலை",
    orderWhatsApp: "WhatsApp மூலம் ஆர்டர் செய்யுங்கள்"
  },

  /* Homepage banner slides — product = a product id from the list below. image:"" = plain green. */
  heroBanners: [
    { product: "nr-17", image: "" },
    { product: "nr-20", image: "" },
    { product: "nr-32", image: "" },
    { product: "nr-38", image: "" }
  ],

  /* HERO BANNER SLIDES (top of the homepage, 5 seconds each, in this order).
        type: "intro" | "video" | "image"       src: file inside assets/banners/
        link: "#brands" (scroll to a section)   filter: "serum" (open that category in the shop)
        ratio: shape of the picture, "16/9" or "4/5"
        To hide a slide: delete its line or add hidden:true is NOT supported — just remove the line. */
  heroSlides: [
    { type: "intro", ratio: "16/9" },
    { type: "video", src: "assets/banners/banner6.mp4", poster: "assets/banners/banner6-poster.jpg", alt: "Skin care selected by science, not by trends. Shop science led brands", ratio: "16/9", link: "#brands" },
    { type: "image", src: "assets/banners/banner3.jpeg", alt: "Clinical-grade skincare: shop serums", ratio: "16/9", filter: "serum" },
    { type: "image", src: "assets/banners/banner2.jpeg", alt: "Welcome to the NaturaChem trust circle: shop daily skin care", ratio: "16/9", filter: "daily" },
    { type: "image", src: "assets/banners/banner5.jpeg", alt: "Bath and Body: glow from head to toe", ratio: "16/9", filter: "bath-body" },
    { type: "image", src: "assets/banners/banner4.jpeg", alt: "Beauty meets your budget: affordable picks", ratio: "16/9", link: "#affordable" }
  ],

  /* FREE DELIVERY — minItems = how many items (quantities count) in the bag or Buy Now.
        barText is the scrolling green bar. Keep barText in step with minItems. */
  freeDelivery: {
    minItems: 4,
    barText: "Buy 4 items = completely free delivery",
    unlockedText: "FREE delivery unlocked!",
    popupTitle: "Congratulations!",
    popupText: "You’ve unlocked completely FREE delivery.",
    standardText: "from Rs. 250"
  },

  /* SHOP BY CONCERN tiles. image = your picture (blank tile if the file is missing).
        guide: 0-3 opens the routine builder (0 pimples, 1 dark spots, 2 tanning, 3 dryness)
        category: opens that category    search: shows products matching a word    soon:true = "Coming soon" */
  concerns: [
    { name: "Uneven Tone", image: "assets/concerns/concern-uneven-tone.jpg", guide: 1 },
    { name: "Acne & Pimple Control", image: "assets/concerns/concern-acne-pimple.jpg", guide: 0 },
    { name: "Dryness & Dull Skin", image: "assets/concerns/concern-dry-dull.jpg", guide: 3 },
    { name: "Oiliness", image: "assets/concerns/concern-oiliness.jpg", guide: 0 },
    { name: "Hair Fall", image: "assets/concerns/concern-hairfall.jpg", category: "hair" },
    { name: "Anti-Dandruff", image: "assets/concerns/concern-anti-dandruff.jpg", soon: true },
    { name: "Fine Lines & Wrinkles", image: "assets/concerns/concern-fine-lines.jpg", soon: true },
    { name: "Pigmentation & Dark Spots", image: "assets/concerns/concern-dark-spots.jpg", guide: 1 },
    { name: "Open Pores", image: "assets/concerns/concern-open-pores.jpg", search: "toner" }
  ],

  /* SHOP BY BRAND — name must match the brand written on the products below.
        A brand with no products shows "Coming soon". logo = your logo file (name shows if missing). */
  brands: [
    { name: "Minimalist", logo: "assets/brands/minimalist.png" },
    { name: "The Derma Co", logo: "assets/brands/derma-co.png" },
    { name: "Plum", logo: "assets/brands/plum.png" },
    { name: "CeraVe", logo: "assets/brands/cerave.png" },
    { name: "Cetaphil", logo: "assets/brands/cetaphil.png" },
    { name: "The Ordinary", logo: "assets/brands/the-ordinary.png" },
    { name: "Deconstruct", logo: "assets/brands/deconstruct.png" },
    { name: "Chemist at Play", logo: "assets/brands/chemist-at-play.png" },
    { name: "Lotus", logo: "assets/brands/lotus.png" },
    { name: "Olay", logo: "assets/brands/olay.png" },
    { name: "Bare Anatomy", logo: "assets/brands/bare-anatomy.png" },
    { name: "Plix", logo: "assets/brands/plix.png" }
  ],
  /* AFFORDABLE PICKS — budget brands (same rules as brands above) */
  affordablePicks: [
    { name: "Nature’s Secret", logo: "assets/brands/natures-secret.png" },
    { name: "Dr. Rashel", logo: "assets/brands/dr-rashel.png" }
  ],

  /* About page text (English / Sinhala / Tamil) — fill in later */
  about: {
    story: { en: "", si: "", ta: "" },
    founders: [
      { name: "", role: { en: "Founder", si: "", ta: "" }, bio: { en: "", si: "", ta: "" }, photo: "" },
      { name: "", role: { en: "Co-Founder", si: "", ta: "" }, bio: { en: "", si: "", ta: "" }, photo: "" }
    ]
  },

  /* SKIN QUIZ — askWhatsApp: true = customers type their WhatsApp number (and tick consent) before they see their routine.
        Numbers are saved in your Supabase table "quiz_leads" (see supabase-leads.sql). Set to false to show results straight away. */
  quiz: { askWhatsApp: true, consentVersion: "v1" },

  /* Database (Supabase). false = the website uses ONLY this file for products and prices (recommended). */
  database: {
    useDatabase: false,
    saveLeads: true,            // true = save quiz WhatsApp numbers to Supabase
    leadsTable: "quiz_leads",
    supabaseUrl: "https://dzugbmeqmbtbzjngvfbi.supabase.co",
    supabaseAnonKey: "sb_publishable_y4DPb_3wa3uRNca9z5ltng_Z4lYQ8B6"
  },

  /* 10. PRODUCTS — one line per product.
        price      = normal price                      salePrice = discounted price (or null = no sale)
        delivery   = delivery charge for this product  category  = id from the categories list above
        image      = "assets/products/xyz.jpg" (or "")  url      = "" (auto: its own product page) or a full link
        Brand must match a name in "brands" above to appear under that brand.
        To ADD a product: copy a line, give it a NEW id (nr-48 ...), change the values. */
  products: [
    {"id":"nr-01","brand":"Plum","name":"Plum Niacinamide SPF 50","category":"sunscreen","price":3000,"salePrice":null,"delivery":250,"badge":"SPF 50","description":"Daily broad-spectrum sun protection enriched with Niacinamide.","image":"","url":""},
    {"id":"nr-02","brand":"Plum","name":"Plum Green Tea SPF 50","category":"sunscreen","price":3150,"salePrice":null,"delivery":450,"badge":"SPF 50","description":"Lightweight antioxidant sunscreen for oily & acne-prone skin.","image":"","url":""},
    {"id":"nr-03","brand":"Plum","name":"Plum Hyaluronic Acid SPF 50","category":"sunscreen","price":2950,"salePrice":null,"delivery":250,"badge":"SPF 50","description":"Hydrating SPF 50 formula with no white cast.","image":"","url":""},
    {"id":"nr-04","brand":"Plum","name":"Plum Vitamin E SPF 50","category":"sunscreen","price":3400,"salePrice":null,"delivery":450,"badge":"SPF 50","description":"Nourishing daily sun protection with Vitamin E.","image":"","url":""},
    {"id":"nr-05","brand":"The Derma Co","name":"The Derma Co Vitamin C Moisturizer","category":"moisturiser","price":2750,"salePrice":null,"delivery":250,"badge":"Glow","description":"Brightening daily moisturizer for radiant, even-toned skin.","image":"assets/DermaCo%20brand%20products%20for%20webpage/5%25%20Vitamin%20C%20Oil-Free%20Daily%20Face%20Moisturizer%20for%20Skin%20Radiance%20-%20100g.png","url":""},
    {"id":"nr-06","brand":"The Derma Co","name":"The Derma Co Niacinamide Ceramide Moisturizer","category":"moisturiser","price":3200,"salePrice":null,"delivery":450,"badge":"Barrier Care","description":"Repairs skin barrier and locks in lasting hydration.","image":"assets/DermaCo%20brand%20products%20for%20webpage/4%25%20Ceramide%20Barrier%20Repair%20Moisturizer%20with%20Ceramide,%20Niacinamide,%20and%20Oxylance%20-%20100gm.png","url":""},
    {"id":"nr-07","brand":"The Derma Co","name":"The Derma Co Salicylic Moisturizer","category":"moisturiser","price":2750,"salePrice":null,"delivery":250,"badge":"Oil Control","description":"Lightweight oil-free moisturizer for blemish-prone skin.","image":"assets/DermaCo%20brand%20products%20for%20webpage/1%25%20Salicylic%20Acid%20Oil-Free%20Moisturizer%20For%20Face%20with%20Oat%20Extract%20-%2050g.png","url":""},
    {"id":"nr-08","brand":"Plum","name":"Plum Toner","category":"daily","price":3150,"salePrice":null,"delivery":450,"badge":"","description":"Alcohol-free balancing toner to tighten pores and refresh skin.","image":"","url":""},
    {"id":"nr-09","brand":"The Derma Co","name":"The Derma Co Toner","category":"daily","price":3350,"salePrice":null,"delivery":450,"badge":"","description":"Clarifying daily toner for smooth, refined skin texture.","image":"","url":""},
    {"id":"nr-10","brand":"Minimalist","name":"Minimalist Toner","category":"daily","price":2950,"salePrice":null,"delivery":250,"badge":"","description":"Gentle exfoliating & hydrating PHA toner for daily use.","image":"","url":""},
    {"id":"nr-11","brand":"The Derma Co","name":"The Derma Co Oil-Free Face Wash","category":"face-wash","price":2650,"salePrice":null,"delivery":250,"badge":"Cleanser","description":"Removes excess sebum without stripping natural moisture.","image":"assets/DermaCo%20brand%20products%20for%20webpage/The%20Derma%20Co%20-%20Oil-Free%20Daily%20Face%20Wash%20with%20hyluronic,glycolic.png","url":""},
    {"id":"nr-12","brand":"The Derma Co","name":"The Derma Co 2% Niacinamide Gentle Skin Cleanser","category":"cleanser","price":3000,"salePrice":null,"delivery":250,"badge":"Gentle","description":"Soothing daily cleanser for sensitive and dry skin.","image":"assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Niacinamide%20Gentle%20Skin%20Cleanser%20for%20Sensitive,%20Dry%20&%20Normal%20Skin%20-%20125%20ml.png","url":""},
    {"id":"nr-13","brand":"The Derma Co","name":"The Derma Co 2% Niacinamide Oily Cleanser","category":"cleanser","price":3000,"salePrice":null,"delivery":250,"badge":"Oily Skin","description":"Deep-cleansing formula tailored for oily & combination skin.","image":"assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Niacinamide%20Oily%20Skin%20Cleanser%20for%20Sensitive,%20Oily%20&%20Combination%20Skin%20125%20ml%20Non-Irritant%20_%20100%25%20Soap-Free%20_%20Non-Drying%20_%20Gently%20Cleanses%20Makeup.png","url":""},
    {"id":"nr-14","brand":"Deconstruct","name":"Deconstruct Moisturizer","category":"moisturiser","price":2750,"salePrice":null,"delivery":250,"badge":"","description":"Soothing, non-greasy daily hydration for all skin types.","image":"","url":""},
    {"id":"nr-15","brand":"Minimalist","name":"Minimalist Marula Oil Moisturizer","category":"moisturiser","price":2400,"salePrice":null,"delivery":250,"badge":"Hydrating","description":"Deeply nourishing 5% Marula Oil moisturizer for dry skin.","image":"assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Marula%20Oil%2005%25%20Moisturiser.png","url":""},
    {"id":"nr-16","brand":"Minimalist","name":"Minimalist SPF 60 Sunscreen","category":"sunscreen","price":3700,"salePrice":null,"delivery":450,"badge":"SPF 60","description":"High-protection broad-spectrum sunscreen with silymarin.","image":"","url":""},
    {"id":"nr-17","brand":"The Derma Co","name":"The Derma Co 1% Hyaluronic Long-Lasting Sunscreen","category":"sunscreen","price":3950,"salePrice":null,"delivery":450,"badge":"Bestseller","description":"Ultra-lightweight hyaluronic sunscreen with 6-hour protection.","image":"assets/DermaCo%20brand%20products%20for%20webpage/1%20hyluronic%20long%20lasting%20sunscreen.png","url":""},
    {"id":"nr-18","brand":"The Derma Co","name":"The Derma Co Hyaluronic Tinted Sunscreen","category":"sunscreen","price":3750,"salePrice":null,"delivery":450,"badge":"Tinted","description":"Sheer universal tint with 1% Hyaluronic Acid & SPF 60.","image":"","url":""},
    {"id":"nr-19","brand":"Minimalist","name":"Minimalist Alpha Serum","category":"serum","price":3750,"salePrice":null,"delivery":450,"badge":"Serum","description":"Alpha Arbutin 2% serum for fading dark spots and hyperpigmentation.","image":"","url":""},
    {"id":"nr-20","brand":"Minimalist","name":"Minimalist Vitamin C Serum","category":"serum","price":4450,"salePrice":null,"delivery":450,"badge":"Bestseller","description":"10% Vitamin C serum for brighter, firmer, glowing skin.","image":"","url":""},
    {"id":"nr-21","brand":"Plum","name":"Plum 10% Vitamin C Serum","category":"serum","price":3900,"salePrice":null,"delivery":450,"badge":"Glow","description":"Mandarin-infused 10% Vitamin C serum for daily radiance.","image":"","url":""},
    {"id":"nr-22","brand":"Plum","name":"Plum Vitamin C 15% Serum","category":"serum","price":4450,"salePrice":null,"delivery":450,"badge":"Intense Glow","description":"High-potency 15% Vitamin C serum for stubborn dullness.","image":"","url":""},
    {"id":"nr-23","brand":"Plum","name":"Plum Niacinamide Serum","category":"serum","price":4000,"salePrice":null,"delivery":450,"badge":"Serum","description":"10% Niacinamide + Rice Water serum for glass-like skin.","image":"","url":""},
    {"id":"nr-24","brand":"Minimalist","name":"Minimalist Niacinamide Serum 60ml","category":"serum","price":5100,"salePrice":null,"delivery":450,"badge":"Value 60ml","description":"Value-size 10% Niacinamide + Zinc serum for pore & oil care.","image":"assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Niacinamide%2010%25%20+%20Zinc%20Face%20Serum.png","url":""},
    {"id":"nr-25","brand":"Minimalist","name":"Minimalist Niacinamide Serum 30ml","category":"serum","price":3750,"salePrice":null,"delivery":450,"badge":"Serum","description":"5% / 10% Niacinamide daily serum for clear, balanced skin.","image":"assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Niacinamide%2010%25%20+%20Zinc%20Face%20Serum.png","url":""},
    {"id":"nr-26","brand":"The Derma Co","name":"The Derma Co AHA BHA Serum","category":"serum","price":3950,"salePrice":null,"delivery":450,"badge":"Exfoliant","description":"Weekly chemical exfoliant for unclogged pores & smooth texture.","image":"assets/DermaCo%20brand%20products%20for%20webpage/15__aha_1__bha_peeling_solution_colored_bg.png","url":""},
    {"id":"nr-27","brand":"The Derma Co","name":"The Derma Co Kojic Acid Serum","category":"serum","price":3950,"salePrice":null,"delivery":450,"badge":"Spot Care","description":"2% Kojic Acid serum targeting dark spots and pigmentation.","image":"assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Kojic%20Acid%20Face%20Serum%20with%201%25%20Alpha%20Arbutin%20&%20Niacinamide%20-%2030%20ml.png","url":""},
    {"id":"nr-28","brand":"The Derma Co","name":"The Derma Co Vitamin C Serum","category":"serum","price":4500,"salePrice":null,"delivery":450,"badge":"Glow","description":"10% Vitamin C + Niacinamide serum for luminous skin.","image":"assets/DermaCo%20brand%20products%20for%20webpage/10%25%20Vitamin%20C%20Face%20Serum%20with%205%25%20Niacinamide%20&%20Hyaluronic%20Acid%20-%2030ml.png","url":""},
    {"id":"nr-29","brand":"Plum","name":"Plum Green Tea Face Wash","category":"face-wash","price":2000,"salePrice":null,"delivery":250,"badge":"Cleanser","description":"Gentle foaming cleanser with green tea extracts for clear skin.","image":"","url":""},
    {"id":"nr-30","brand":"Plum","name":"Plum Niacinamide Face Wash","category":"face-wash","price":2400,"salePrice":null,"delivery":250,"badge":"Cleanser","description":"Brightening rice water & niacinamide daily face wash.","image":"","url":""},
    {"id":"nr-31","brand":"Plum","name":"Plum Saffron Face Wash","category":"face-wash","price":2400,"salePrice":null,"delivery":250,"badge":"Cleanser","description":"Glow-boosting saffron & papaya gentle face wash.","image":"","url":""},
    {"id":"nr-32","brand":"The Derma Co","name":"The Derma Co Salicylic Face Serum","category":"serum","price":3550,"salePrice":null,"delivery":450,"badge":"Acne Care","description":"2% Salicylic Acid serum for active acne and blackheads.","image":"assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Salicylic%20Acid%20Face%20Serum%20for%20Active%20Acne%20-%2030ml.png","url":""},
    {"id":"nr-33","brand":"The Derma Co","name":"The Derma Co Niacinamide Face Serum","category":"serum","price":3550,"salePrice":null,"delivery":450,"badge":"Serum","description":"10% Niacinamide serum for acne marks and oil control.","image":"assets/DermaCo%20brand%20products%20for%20webpage/The%20Derma%20Co%20-%205%25%20Niacinamide%20Daily%20Face%20Serum%20(30%20ml).png","url":""},
    {"id":"nr-34","brand":"Chemist at Play","name":"Chemist at Play Salicylic Face Serum","category":"serum","price":2450,"salePrice":null,"delivery":250,"badge":"Acne Care","description":"Gentle salicylic acid serum to decongest pores.","image":"","url":""},
    {"id":"nr-35","brand":"Plix","name":"Plix Apple Cider","category":"wellness","price":2550,"salePrice":null,"delivery":250,"badge":"Wellness","description":"Effervescent Apple Cider Vinegar for daily wellness & glow.","image":"","url":""},
    {"id":"nr-36","brand":"Cetaphil","name":"Cetaphil Oily Cleanser","category":"cleanser","price":3800,"salePrice":null,"delivery":450,"badge":"Dermatologist","description":"Low-foaming gentle cleanser for oily and sensitive skin.","image":"assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Oily%20Skin%20Cleanser%20%E2%80%93%20236ml.png","url":""},
    {"id":"nr-37","brand":"Cetaphil","name":"Cetaphil Moisturizing Lotion","category":"moisturiser","price":3500,"salePrice":null,"delivery":450,"badge":"Body & Face","description":"Lightweight everyday lotion for long-lasting skin comfort.","image":"assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Moisturizing%20Lotion%20100ml.png","url":""},
    {"id":"nr-38","brand":"Cetaphil","name":"Cetaphil Moisturizing Cream","category":"moisturiser","price":3700,"salePrice":null,"delivery":450,"badge":"Rich Moisture","description":"Intense barrier-restoring cream for dry to very dry skin.","image":"assets/Cetephil%20Brand%20products%20for%20webpage/CETAPHIL%20MOISTURISING%20CREAM%2080g.png","url":""},
    {"id":"nr-39","brand":"Lotus","name":"Lotus Papaya Blemish Cream","category":"daily","price":3350,"salePrice":null,"delivery":450,"badge":"Herbal","description":"Anti-blemish herbal cream with papaya extracts.","image":"","url":""},
    {"id":"nr-40","brand":"Lotus","name":"Lotus Niacinamide Gel Cream","category":"daily","price":3350,"salePrice":null,"delivery":450,"badge":"Gel Cream","description":"Cooling niacinamide gel cream for radiant hydration.","image":"","url":""},
    {"id":"nr-41","brand":"Lotus","name":"Lotus Night Cream 40g","category":"daily","price":2850,"salePrice":null,"delivery":250,"badge":"Night Care","description":"Nourishing overnight repair cream (40g).","image":"","url":""},
    {"id":"nr-42","brand":"Lotus","name":"Lotus Niacinamide Gel Cream 35g","category":"daily","price":2550,"salePrice":null,"delivery":250,"badge":"35g","description":"Travel-friendly 35g brightening niacinamide gel cream.","image":"","url":""},
    {"id":"nr-43","brand":"Olay","name":"Olay Day Cream","category":"daily","price":2300,"salePrice":null,"delivery":250,"badge":"Day Care","description":"Classic daily moisturizing cream for soft, smooth skin.","image":"","url":""},
    {"id":"nr-44","brand":"Olay","name":"Olay Night Cream","category":"daily","price":2300,"salePrice":null,"delivery":250,"badge":"Night Care","description":"Restorative night cream for overnight skin renewal.","image":"","url":""},
    {"id":"nr-45","brand":"Bare Anatomy","name":"Bare Anatomy Hair Growth Serum","category":"hair","price":3750,"salePrice":null,"delivery":450,"badge":"Hair Care","description":"Concentrated scalp serum to reduce hair fall and boost density.","image":"","url":""},
    {"id":"nr-46","brand":"Minimalist","name":"Minimalist Lip Balm","category":"lip","price":2150,"salePrice":null,"delivery":250,"badge":"","description":"Lip balm from Minimalist.","image":"assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Lip%20balm%20spf%2030.png","url":""},
    {"id":"nr-47","brand":"The Derma Co","name":"The Derma Co Lip Balm","category":"lip","price":2300,"salePrice":null,"delivery":250,"badge":"","description":"Lip balm from The Derma Co.","image":"assets/DermaCo%20brand%20products%20for%20webpage/1%20kojic%20acid%20lip%20balm.png","url":""},
    {"id":"nr-48","brand":"Nature’s Secret","name":"Nature's Secret Aloe Vera Gel","category":"daily","price":1450,"salePrice":null,"delivery":250,"badge":"Natural","description":"Soothing herbal aloe vera gel for daily hydration.","image":"","url":""},
    {"id":"nr-49","brand":"Nature’s Secret","name":"Nature's Secret Carrot Face Wash","category":"face-wash","price":1250,"salePrice":null,"delivery":250,"badge":"Herbal","description":"Gentle brightening carrot & herbal face wash.","image":"","url":""},
    {"id":"nr-50","brand":"Dr. Rashel","name":"Dr. Rashel Vitamin C Face Serum","category":"serum","price":2200,"salePrice":null,"delivery":250,"badge":"Bestseller","description":"Brightening Vitamin C serum for radiant, even-toned skin.","image":"","url":""},
    {"id":"nr-51","brand":"Dr. Rashel","name":"Dr. Rashel Hyaluronic Acid Serum","category":"serum","price":2450,"salePrice":null,"delivery":250,"badge":"Hydrating","description":"Deep-hydrating hyaluronic acid serum for plump skin.","image":"","url":""},
    {"id":"nr-52","brand":"Aroma Magic","name":"Aroma Magic - White Tea & Chamomile Face Wash (100 ml)","category":"face-wash","price":2150,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: White Tea Extract, Chamomile.","image":"","url":""},
    {"id":"nr-53","brand":"Bare Anatomy","name":"Bare Anatomy - Anti-Dandruff Shampoo Salicylic Acid/Biotin (2","category":"hair","price":3400,"salePrice":null,"delivery":450,"badge":"Anti-Dandruff","description":"Cleanses scalp gently. Lifts flakes and soothes an itchy scalp. Key ingredients: Salicylic Acid, Biotin.","image":"","url":""},
    {"id":"nr-54","brand":"Aroma Magic","name":"Blossom Kochhar Aroma Magic - Reviving Oxy Pack (100 g)","category":"daily","price":2150,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: Hydrating Actives, Soothing Extracts.","image":"","url":""},
    {"id":"nr-55","brand":"Cetaphil","name":"Cetaphil - Gentle Skin Cleanser","category":"cleanser","price":3450,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Niacinamide, Panthenol.","image":"assets/Cetephil%20Brand%20products%20for%20webpage/CETAPHIL%20GENTLE%20SKIN%20CLEANSER%20125ml.png","url":""},
    {"id":"nr-56","brand":"Cetaphil","name":"Cetaphil - Moisturising Lotion (Pump) (236 ml)","category":"moisturiser","price":6400,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Niacinamide, Panthenol.","image":"assets/Cetephil%20Brand%20products%20for%20webpage/Cetaphil%20Moisturising%20Lotion%20236ml.png","url":""},
    {"id":"nr-57","brand":"Chemist at Play","name":"Chemist at Play - 1% Salicylic Acid+1% Zinc PCA Acne Control","category":"daily","price":2600,"salePrice":null,"delivery":250,"badge":"Acne & Pimple","description":"Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid, Zinc PCA.","image":"","url":""},
    {"id":"nr-58","brand":"Chemist at Play","name":"Chemist at Play - 2% Salicylic Acid+1% Zinc PCA+Ceramides Acn","category":"daily","price":2450,"salePrice":null,"delivery":250,"badge":"Acne & Pimple","description":"Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid, Zinc PCA, Ceramides.","image":"","url":""},
    {"id":"nr-59","brand":"Chemist at Play","name":"Chemist at Play - 5% AHAs+Vitamin C Underarm Roll-On (Aqua Fragrance, 40 ml)","category":"bath-body","price":2850,"salePrice":null,"delivery":250,"badge":"Dark Spots","description":"Gently exfoliates underarms, controls odor, and evens dark patches. Key ingredients: AHAs, Vitamin C.","image":"","url":""},
    {"id":"nr-60","brand":"Chemist at Play","name":"Chemist at Play - 5% AHAs+Vitamin C Underarm Roll-On (Fragran","category":"bath-body","price":2000,"salePrice":null,"delivery":250,"badge":"Dark Spots","description":"Gently exfoliates underarms, controls odor, and evens dark patches. Key ingredients: AHAs, Vitamin C.","image":"","url":""},
    {"id":"nr-61","brand":"Deconstruct","name":"Deconstruct SPF 50","category":"sunscreen","price":2950,"salePrice":null,"delivery":250,"badge":"SPF 50","description":"Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Broad-Spectrum UV Filters, Glycerin.","image":"","url":""},
    {"id":"nr-62","brand":"Dabur Vatika","name":"Dabur Vatika - Almond/Honey Moisture Treatment Shampoo (400 ml)","category":"hair","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Sweet Almond Oil, Honey.","image":"","url":""},
    {"id":"nr-63","brand":"Dabur Vatika","name":"Dabur Vatika - Cactus Enriched Hair Oil / Almond Hair Oil (200 ml)","category":"hair","price":2150,"salePrice":null,"delivery":250,"badge":"Hairfall","description":"Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Cactus Extract, Sweet Almond Oil.","image":"","url":""},
    {"id":"nr-64","brand":"Dabur Vatika","name":"Dabur Vatika - Coconut Enriched Hair Oil / Rosemary (200 ml)","category":"hair","price":2150,"salePrice":null,"delivery":250,"badge":"Hairfall","description":"Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Rosemary Extract, Coconut Oil, Rose Water.","image":"","url":""},
    {"id":"nr-65","brand":"Dabur Vatika","name":"Dabur Vatika - Coconut/Castor Volume/Thickness Shampoo (400 ml)","category":"hair","price":1700,"salePrice":null,"delivery":250,"badge":"Hairfall","description":"Cleanses scalp gently. Strengthens strands from the root to reduce breakage. Key ingredients: Coconut Oil, Castor Oil.","image":"","url":""},
    {"id":"nr-66","brand":"Dabur Vatika","name":"Dabur Vatika - Garlic Enriched Hair Oil (200 ml)","category":"hair","price":2800,"salePrice":null,"delivery":250,"badge":"Hairfall","description":"Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Garlic Extract.","image":"","url":""},
    {"id":"nr-67","brand":"Dabur Vatika","name":"Dabur Vatika - Hot Oil Hair Mask / Olive Hair Treatment (500 g)","category":"hair","price":2450,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Olive Oil.","image":"","url":""},
    {"id":"nr-68","brand":"Dabur Vatika","name":"Dabur Vatika - Mexican Avocado Enriched Hair Oil (200 ml)","category":"hair","price":2150,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Avocado Oil.","image":"","url":""},
    {"id":"nr-69","brand":"Dabur Vatika","name":"Dabur Vatika - Naturals Shampoo (Garlic Repair / Dandruff Gua","category":"hair","price":2300,"salePrice":null,"delivery":250,"badge":"Anti-Dandruff","description":"Cleanses scalp gently. Lifts flakes and soothes an itchy scalp. Key ingredients: Garlic Extract.","image":"","url":""},
    {"id":"nr-70","brand":"Bare Anatomy","name":"Bare Anatomy Hair Growth Spray","category":"hair","price":3450,"salePrice":null,"delivery":450,"badge":"Hair Care","description":"Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-71","brand":"Dabur Vatika","name":"Dabur Vatika - Almond / Honey Moisture Treatment Shampoo (200 ml)","category":"hair","price":1700,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Sweet Almond Oil, Honey.","image":"","url":""},
    {"id":"nr-72","brand":"Vaseline","name":"Vaseline - Gluta-Hya Serum Burst Lotion - Dewy Radiance (Pink)","category":"bath-body","price":4300,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glutathione, Hyaluron.","image":"","url":""},
    {"id":"nr-73","brand":"Vaseline","name":"Vaseline - Gluta-Hya Serum Burst Lotion - Flawless Bright (Gold)","category":"bath-body","price":4300,"salePrice":null,"delivery":450,"badge":"Uneven Tone","description":"Locks in all-day body moisture. Brightens dull skin and helps even out tone. Key ingredients: Glutathione, Hyaluron.","image":"","url":""},
    {"id":"nr-74","brand":"Vaseline","name":"Vaseline - Intensive Care Deep Restore / Aloe Soothe Lotion","category":"bath-body","price":1350,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Aloe Vera.","image":"","url":""},
    {"id":"nr-75","brand":"WishCare","name":"WishCare - Niacinamide Oil Balance Fluid Sunscreen SPF 50+ PA","category":"sunscreen","price":3450,"salePrice":null,"delivery":450,"badge":"SPF 50","description":"Protects against UVA/UVB rays. Balances excess sebum and keeps shine in check. Key ingredients: Niacinamide.","image":"","url":""},
    {"id":"nr-76","brand":"YC (Yoko)","name":"YC (Yoko) - Whitening Face Wash - Lemon (100 ml)","category":"face-wash","price":1600,"salePrice":null,"delivery":250,"badge":"Uneven Tone","description":"Brightens dull skin and helps even out tone. Key ingredients: Lemon Extract.","image":"","url":""},
    {"id":"nr-77","brand":"YC (Yoko)","name":"YC (Yoko) - Whitening Face Wash - Neem / Mint (100 ml)","category":"face-wash","price":1600,"salePrice":null,"delivery":250,"badge":"Acne & Pimple","description":"Clears clogged pores and calms active breakouts. Key ingredients: Neem Extract, Mint Extract.","image":"","url":""},
    {"id":"nr-78","brand":"YC (Yoko)","name":"YC (Yoko) - Whitening Face Wash - Vitamin C (100 ml)","category":"face-wash","price":1600,"salePrice":null,"delivery":250,"badge":"Uneven Tone","description":"Brightens dull skin and helps even out tone. Key ingredients: Vitamin C.","image":"","url":""},
    {"id":"nr-79","brand":"Dove","name":"Dove Soap","category":"bath-body","price":850,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Cleanses body skin without stripping natural moisture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-80","brand":"Kojie","name":"Kojie Soap","category":"bath-body","price":1150,"salePrice":null,"delivery":250,"badge":"Dark Spots","description":"Cleanses body skin without stripping natural moisture. Key ingredients: Kojic Acid.","image":"","url":""},
    {"id":"nr-81","brand":"Dr. Rashel","name":"Dr. Rashel Whitening Fade Soap","category":"bath-body","price":1550,"salePrice":null,"delivery":250,"badge":"Dark Spots","description":"Cleanses body skin without stripping natural moisture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-82","brand":"Lafresh","name":"Lafresh Hair Removal Cream","category":"bath-body","price":1600,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Removes unwanted body hair quickly and leaves skin smooth. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-83","brand":"Lotus","name":"Lotus Herbals Night Cream (60 g)","category":"moisturiser","price":3400,"salePrice":null,"delivery":450,"badge":"Night Care","description":"Smooths fine lines and supports firmer-looking skin. Key ingredients: Glycerin, Emollients.","image":"","url":""},
    {"id":"nr-84","brand":"Lotus","name":"Lotus Herbals Day Cream (60 g)","category":"moisturiser","price":3400,"salePrice":null,"delivery":450,"badge":"Day Care","description":"Brightens dull skin and helps even out tone. Key ingredients: Glycerin, Emollients.","image":"","url":""},
    {"id":"nr-85","brand":"Lotus","name":"Lotus Herbals Papaya Cream","category":"moisturiser","price":3400,"salePrice":null,"delivery":450,"badge":"Uneven Tone","description":"Brightens dull skin and helps even out tone. Key ingredients: Papaya Extract.","image":"","url":""},
    {"id":"nr-86","brand":"Dove","name":"Dove Body Lotion - Invigorating Care","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-87","brand":"Dove","name":"Dove Body Lotion - Glowing Care","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-88","brand":"Dove","name":"Dove Body Lotion - Radiant Glow","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-89","brand":"Dove","name":"Dove Body Lotion - Restoring Care","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-90","brand":"Dove","name":"Dove Body Lotion - Essential Care","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-91","brand":"Dove","name":"Dove Color Protect Shampoo","category":"hair","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-92","brand":"Dove","name":"Dove Nourishing Oil Care Shampoo","category":"hair","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-93","brand":"Dove","name":"Dove Daily Care Shampoo","category":"hair","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-94","brand":"Nivea","name":"Nivea Cocoa Nourish Body Lotion","category":"bath-body","price":3350,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Cocoa Butter.","image":"","url":""},
    {"id":"nr-95","brand":"Nivea","name":"Nivea Express Hydration Body Lotion","category":"bath-body","price":3350,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-96","brand":"Nivea","name":"Nivea Q10 Firming Body Lotion","category":"bath-body","price":3500,"salePrice":null,"delivery":450,"badge":"Fine Lines","description":"Locks in all-day body moisture. Smooths fine lines and supports firmer-looking skin. Key ingredients: Coenzyme Q10.","image":"","url":""},
    {"id":"nr-97","brand":"St. Ives","name":"St. Ives Softening Body Lotion","category":"bath-body","price":4450,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-98","brand":"St. Ives","name":"St. Ives Smoothing Body Lotion","category":"bath-body","price":4450,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-99","brand":"Dabur Vatika","name":"Dabur Vatika - Olive Enriched Hair Oil (Nourish/Protect) (200","category":"hair","price":2150,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Olive Oil.","image":"","url":""},
    {"id":"nr-100","brand":"Dot & Key","name":"Dot & Key SPF 50+ PA++++","category":"sunscreen","price":3500,"salePrice":null,"delivery":450,"badge":"SPF 50","description":"Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Broad-Spectrum UV Filters, Glycerin.","image":"","url":""},
    {"id":"nr-101","brand":"Dot & Key","name":"Dot & Key - Vitamin C+E Super Bright Sunscreen Water-Light Flui","category":"sunscreen","price":3500,"salePrice":null,"delivery":450,"badge":"Uneven Tone","description":"Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Vitamin C.","image":"","url":""},
    {"id":"nr-102","brand":"Dove","name":"Dove - Beauty Bar Soap (Original, Pink & Shea Butter)","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Cleanses body skin without stripping natural moisture. Key ingredients: Shea Butter.","image":"","url":""},
    {"id":"nr-103","brand":"Dove","name":"Dove - Body Love Body Lotion - Care+Radiant Glow (Pink) (400 ml)","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-104","brand":"Dove","name":"Dove - Body Love Body Lotion - Essential Care (Blue) (400 ml)","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-105","brand":"Dove","name":"Dove - Body Love Body Lotion - Glowing Care Lotus (Purple) (4","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-106","brand":"Dove","name":"Dove - Body Love Body Lotion - Invigorating Care Avocado (Gre","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Avocado Oil.","image":"","url":""},
    {"id":"nr-107","brand":"Dove","name":"Dove - Body Love Body Lotion - Restoring Care Coconut (Brown)","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Coconut Oil.","image":"","url":""},
    {"id":"nr-108","brand":"Dove","name":"Dove - Body Wash (Deep Moisture, Gentle Exfoliate, Sensitive,","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Cleanses body skin without stripping natural moisture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-109","brand":"Dove","name":"Dove - Refreshing Beauty Cream Bar (Cucumber/Green Tea) (135 g)","category":"bath-body","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Cleanses body skin without stripping natural moisture. Key ingredients: Green Tea Extract, Cucumber Extract.","image":"","url":""},
    {"id":"nr-110","brand":"Dr. Rashel","name":"Dr. Rashel - 24K Gold Anti-Aging Face Wash (100 g)","category":"face-wash","price":1850,"salePrice":null,"delivery":250,"badge":"Fine Lines","description":"Smooths fine lines and supports firmer-looking skin. Key ingredients: 24K Gold.","image":"","url":""},
    {"id":"nr-111","brand":"Dr. Rashel","name":"Dr. Rashel - Aloe Vera Pore Refining Face Wash (100 g)","category":"face-wash","price":1850,"salePrice":null,"delivery":250,"badge":"Open Pores","description":"Refines pore appearance and smooths rough texture. Key ingredients: Aloe Vera.","image":"","url":""},
    {"id":"nr-112","brand":"Dr. Rashel","name":"Dr. Rashel - Arbutin / Even Tone Face Wash (100 g)","category":"face-wash","price":1850,"salePrice":null,"delivery":250,"badge":"Uneven Tone","description":"Brightens dull skin and helps even out tone. Key ingredients: Arbutin.","image":"","url":""},
    {"id":"nr-113","brand":"Dr. Rashel","name":"Dr. Rashel - Black Charcoal Purifying Face Wash (100 g)","category":"face-wash","price":1850,"salePrice":null,"delivery":250,"badge":"Open Pores","description":"Refines pore appearance and smooths rough texture. Key ingredients: Activated Charcoal.","image":"","url":""},
    {"id":"nr-114","brand":"Dr. Rashel","name":"Dr. Rashel - Hyaluronic Acid Moisturizing Face Wash (100 g)","category":"face-wash","price":1850,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: Hyaluronic Acid.","image":"","url":""},
    {"id":"nr-115","brand":"Dr. Rashel","name":"Dr. Rashel - Salicylic Acid Renewal Face Wash (100 g)","category":"face-wash","price":1850,"salePrice":null,"delivery":250,"badge":"Acne & Pimple","description":"Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid.","image":"","url":""},
    {"id":"nr-116","brand":"Dr. Rashel","name":"Dr. Rashel - Vitamin C Brightening Face Wash (100 g)","category":"face-wash","price":1900,"salePrice":null,"delivery":250,"badge":"Uneven Tone","description":"Brightens dull skin and helps even out tone. Key ingredients: Vitamin C.","image":"","url":""},
    {"id":"nr-117","brand":"Garnier","name":"Garnier Body - Bright Complete Vitamin C Body Serum Lotion (4","category":"bath-body","price":3850,"salePrice":null,"delivery":450,"badge":"Uneven Tone","description":"Locks in all-day body moisture. Brightens dull skin and helps even out tone. Key ingredients: Vitamin C.","image":"","url":""},
    {"id":"nr-118","brand":"Garnier","name":"Garnier Skin Naturals - Bright Complete Vitamin C Booster Ser","category":"serum","price":3950,"salePrice":null,"delivery":450,"badge":"Dark Spots","description":"Fades dark spots and post-blemish marks gradually. Key ingredients: Vitamin C.","image":"","url":""},
    {"id":"nr-119","brand":"Garnier","name":"Garnier Skin Naturals - Bright Complete Vitamin C Face Wash","category":"face-wash","price":2050,"salePrice":null,"delivery":250,"badge":"Uneven Tone","description":"Brightens dull skin and helps even out tone. Key ingredients: Vitamin C.","image":"","url":""},
    {"id":"nr-120","brand":"Garnier","name":"Garnier Skin Naturals - Micellar Cleansing Water (Pink/Yellow","category":"cleanser","price":3100,"salePrice":null,"delivery":450,"badge":"Oiliness","description":"Balances excess sebum and keeps shine in check. Key ingredients: Mild Surfactants, Glycerin.","image":"","url":""},
    {"id":"nr-121","brand":"Garnier","name":"Garnier Skin Naturals - Super UV Invisible Serum Sunscreen SP","category":"sunscreen","price":2650,"salePrice":null,"delivery":250,"badge":"Uneven Tone","description":"Protects against UVA/UVB rays. Brightens dull skin and helps even out tone. Key ingredients: Broad-Spectrum UV Filters, Glycerin.","image":"","url":""},
    {"id":"nr-122","brand":"Head & Shoulders","name":"Head/Shoulders - Classic Clean / Smooth/Silky / Charcoal Deto","category":"hair","price":2450,"salePrice":null,"delivery":250,"badge":"Anti-Dandruff","description":"Cleanses scalp gently. Lifts flakes and soothes an itchy scalp. Key ingredients: Activated Charcoal.","image":"","url":""},
    {"id":"nr-123","brand":"Himalaya Herbals","name":"Himalaya Herbals - Natural Glow Kesar Face Cream / Face Wash (50 ml)","category":"daily","price":1100,"salePrice":null,"delivery":250,"badge":"Uneven Tone","description":"Brightens dull skin and helps even out tone. Key ingredients: Saffron (Kesar).","image":"","url":""},
    {"id":"nr-124","brand":"Himalaya Herbals","name":"Himalaya Herbals - Natural Glow Kesar Face Cream / Face Wash (100 ml)","category":"daily","price":1850,"salePrice":null,"delivery":250,"badge":"Uneven Tone","description":"Brightens dull skin and helps even out tone. Key ingredients: Saffron (Kesar).","image":"","url":""},
    {"id":"nr-125","brand":"Johnson's Baby","name":"Johnson's Baby - Baby Shampoo","category":"hair","price":1850,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-126","brand":"Junsui","name":"Junsui - Face Wash - Oil Control Charcoal (100 ml)","category":"face-wash","price":1700,"salePrice":null,"delivery":250,"badge":"Oiliness","description":"Balances excess sebum and keeps shine in check. Key ingredients: Activated Charcoal.","image":"","url":""},
    {"id":"nr-127","brand":"Junsui","name":"Junsui - Face Washes","category":"face-wash","price":1700,"salePrice":null,"delivery":250,"badge":"Oiliness","description":"Balances excess sebum and keeps shine in check. Key ingredients: Gentle Cleansing Agents, Glycerin.","image":"","url":""},
    {"id":"nr-128","brand":"Junsui","name":"Junsui - Face Wash - Whitening / Anti-Acne (100 ml)","category":"face-wash","price":1700,"salePrice":null,"delivery":250,"badge":"Acne & Pimple","description":"Clears clogged pores and calms active breakouts. Key ingredients: Gentle Cleansing Agents, Glycerin.","image":"","url":""},
    {"id":"nr-129","brand":"L'Oréal Paris","name":"L'Oréal Paris (Elvive) - Color Protect / Color Vibrancy Shamp","category":"hair","price":3800,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-130","brand":"L'Oréal Paris","name":"L'Oréal Paris (Elvive) - Dream Lengths Shampoo & Conditioner","category":"hair","price":3800,"salePrice":null,"delivery":450,"badge":"Hairfall","description":"Deeply conditions dry strands, cuts frizz, and boosts shine. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-131","brand":"L'Oréal Paris","name":"L'Oréal Paris (Elvive) - Hyaluron Moisture 72H Rehydr. Shampo","category":"hair","price":3800,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Hyaluronic Acid.","image":"","url":""},
    {"id":"nr-132","brand":"L'Oréal Paris","name":"L'Oréal Paris (Elvive) - Total Repair 5 Shampoo & Conditioner","category":"hair","price":3800,"salePrice":null,"delivery":450,"badge":"Hairfall","description":"Deeply conditions dry strands, cuts frizz, and boosts shine. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-133","brand":"L'Oréal Professionnel","name":"L'Oréal Professionnel - Série Expert Absolut Repair Shampoo (","category":"hair","price":6700,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-134","brand":"L'Oréal Professionnel","name":"L'Oréal Professionnel - Série Expert Liss Unlimited Shampoo (","category":"hair","price":6200,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-135","brand":"L'Oréal Professionnel","name":"L'Oréal Professionnel - Série Expert Scalp Advanced Shampoo (","category":"hair","price":7200,"salePrice":null,"delivery":450,"badge":"Anti-Dandruff","description":"Cleanses scalp gently. Lifts flakes and soothes an itchy scalp. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-136","brand":"L'Oréal Professionnel","name":"L'Oréal Professionnel - Série Expert Vitamino Color Shampoo (","category":"hair","price":6700,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Conditioning Agents, Botanical Oils.","image":"","url":""},
    {"id":"nr-137","brand":"Mamaearth","name":"Mamaearth - Beetroot Hydraful Face Wash (100 ml)","category":"face-wash","price":2100,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: Beetroot Extract.","image":"","url":""},
    {"id":"nr-138","brand":"Mamaearth","name":"Mamaearth - Multani Mitti Oil Balance Face Wash (100 ml)","category":"face-wash","price":2100,"salePrice":null,"delivery":250,"badge":"Oiliness","description":"Balances excess sebum and keeps shine in check. Key ingredients: Multani Mitti Clay.","image":"","url":""},
    {"id":"nr-139","brand":"Mamaearth","name":"Mamaearth - Onion Hair Fall Control Conditioner (250 ml)","category":"hair","price":3450,"salePrice":null,"delivery":450,"badge":"Hair Care","description":"Deeply conditions dry strands, cuts frizz, and boosts shine. Key ingredients: Onion Extract.","image":"","url":""},
    {"id":"nr-140","brand":"Mamaearth","name":"Mamaearth - Onion Hair Fall Control Shampoo (250 ml)","category":"hair","price":3450,"salePrice":null,"delivery":450,"badge":"Hair Care","description":"Cleanses scalp gently. Strengthens strands from the root to reduce breakage. Key ingredients: Onion Extract.","image":"","url":""},
    {"id":"nr-141","brand":"Mamaearth","name":"Mamaearth - Onion Hair Oil with Onion Oil & Redensyl (100 ml)","category":"hair","price":2700,"salePrice":null,"delivery":250,"badge":"Hairfall","description":"Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Redensyl, Onion Extract.","image":"","url":""},
    {"id":"nr-142","brand":"Mamaearth","name":"Mamaearth - Rice Dewy Bright Face Wash (100 ml)","category":"face-wash","price":2100,"salePrice":null,"delivery":250,"badge":"Uneven Tone","description":"Brightens dull skin and helps even out tone. Key ingredients: Rice Extract.","image":"","url":""},
    {"id":"nr-143","brand":"Mamaearth","name":"Mamaearth - Rosemary Hair Growth Oil Rosemary/Methi Dana (150","category":"hair","price":3000,"salePrice":null,"delivery":250,"badge":"Hair Care","description":"Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Rosemary Extract, Fenugreek (Methi Dana), Rose Water.","image":"","url":""},
    {"id":"nr-144","brand":"Minimalist","name":"Minimalist - Aquaporin Booster 05% Cleanser (100 ml)","category":"cleanser","price":2550,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: Glyceryl Glucoside (Aquaporin Booster).","image":"assets/Minimalist%20brand%20products%20for%20webpage/Minimalist%20Aquaporin%20Booster%2005%25%20Cleanser.png","url":""},
    {"id":"nr-145","brand":"Himalaya","name":"Himalaya Face Cream","category":"moisturiser","price":2650,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Emollients.","image":"","url":""},
    {"id":"nr-146","brand":"Minimalist","name":"Minimalist - Retinol 0.3% Face Serum (30 ml)","category":"serum","price":3800,"salePrice":null,"delivery":450,"badge":"Fine Lines","description":"Smooths fine lines and supports firmer-looking skin. Key ingredients: Retinol.","image":"","url":""},
    {"id":"nr-147","brand":"Nivea","name":"Nivea - Express Hydration Body Lotion (Light Blue) (400 ml)","category":"bath-body","price":3500,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Locks in all-day body moisture. Hydrates deeply and restores soft, smooth texture. Key ingredients: Glycerin, Skin Softeners.","image":"","url":""},
    {"id":"nr-148","brand":"Nivea","name":"Nivea - Q10 Firming Body Lotion (400 ml)","category":"bath-body","price":3500,"salePrice":null,"delivery":450,"badge":"Fine Lines","description":"Locks in all-day body moisture. Smooths fine lines and supports firmer-looking skin. Key ingredients: Coenzyme Q10.","image":"","url":""},
    {"id":"nr-149","brand":"Plix","name":"Plix - Neem Anti-Dandruff Advanced Hair Oil (100 ml)","category":"hair","price":2900,"salePrice":null,"delivery":250,"badge":"Anti-Dandruff","description":"Nourishes scalp and lengths. Lifts flakes and soothes an itchy scalp. Key ingredients: Neem Extract.","image":"","url":""},
    {"id":"nr-150","brand":"Plix","name":"Plix - Rosemary Hair Growth Advanced Hair Spray (100 ml)","category":"hair","price":2150,"salePrice":null,"delivery":250,"badge":"Hair Care","description":"Nourishes scalp and lengths. Strengthens strands from the root to reduce breakage. Key ingredients: Rosemary Extract, Rose Water.","image":"","url":""},
    {"id":"nr-151","brand":"Plum","name":"Plum - Bulgarian Rose/Hyaluronic Acid Dew-It-Light Gel Moisturizer","category":"moisturiser","price":3450,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: Hyaluronic Acid, Rose Water.","image":"","url":""},
    {"id":"nr-152","brand":"Plum","name":"Plum - CeraSense Moisturizing Crème with Acai & NMF (50 g)","category":"moisturiser","price":3450,"salePrice":null,"delivery":450,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: Ceramides, Acai Extract.","image":"","url":""},
    {"id":"nr-153","brand":"Plum","name":"Plum - Mandarin & Vitamin C Glow Boost Toner (100 ml)","category":"daily","price":3100,"salePrice":null,"delivery":450,"badge":"Uneven Tone","description":"Brightens dull skin and helps even out tone. Key ingredients: Vitamin C, Mandarin Vitamin C.","image":"","url":""},
    {"id":"nr-154","brand":"Plum","name":"Plum - Rice Water & Niacinamide Clear Moisture Gel Cream (50 g)","category":"moisturiser","price":3750,"salePrice":null,"delivery":450,"badge":"Oiliness","description":"Balances excess sebum and keeps shine in check. Key ingredients: Niacinamide, Rice Water, Rice Extract.","image":"","url":""},
    {"id":"nr-155","brand":"Roushun","name":"Roushun - Aloe Vera 99% Soothing Gel (300 ml)","category":"moisturiser","price":1750,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Hydrates deeply and restores soft, smooth texture. Key ingredients: Aloe Vera.","image":"assets/other%20products/ROUSHUN%20Aloe%20Vera%20Gel%20Product%20Shot.png","url":""},
    {"id":"nr-156","brand":"Roushun","name":"Roushun - Olive Oil Hair Treatment Nourish Repair Mask (500 ml)","category":"hair","price":2450,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Nourishes scalp and lengths. Hydrates deeply and restores soft, smooth texture. Key ingredients: Olive Oil.","image":"","url":""},
    {"id":"nr-157","brand":"Roushun","name":"Roushun - Olives 2-in-1 Express Hair Shampoo/Cond. (430 ml)","category":"hair","price":1850,"salePrice":null,"delivery":250,"badge":"Dry & Dull","description":"Cleanses scalp gently. Hydrates deeply and restores soft, smooth texture. Key ingredients: Olive Oil.","image":"","url":""},
    {"id":"nr-158","brand":"St. Ives","name":"St. Ives - Renewing Collagen & Elastin Body Lotion (621 ml)","category":"bath-body","price":4450,"salePrice":null,"delivery":450,"badge":"Fine Lines","description":"Locks in all-day body moisture. Smooths fine lines and supports firmer-looking skin. Key ingredients: Collagen, Elastin.","image":"","url":""},
    {"id":"nr-159","brand":"The Derma Co","name":"The Derma Co - 1% Hyaluronic Sunscreen Aqua Gel SPF 50 PA++++","category":"sunscreen","price":3950,"salePrice":null,"delivery":450,"badge":"SPF 50","description":"Protects against UVA/UVB rays. Balances excess sebum and keeps shine in check. Key ingredients: Hyaluronic Acid.","image":"assets/DermaCo%20brand%20products%20for%20webpage/1%20hyluronic%20sunscreen%20aqua%20gel.png","url":""},
    {"id":"nr-160","brand":"The Derma Co","name":"The Derma Co - 2% Sali-Cinamide Anti-Acne Face Wash (80 ml)","category":"face-wash","price":2850,"salePrice":null,"delivery":250,"badge":"Acne & Pimple","description":"Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid, Niacinamide.","image":"assets/DermaCo%20brand%20products%20for%20webpage/2%25%20Sali-Cinamide%20Blemish%20Face%20Wash%20with%202%25%20Salicylic%20Acid%20%26%202%25%20Niacinamide%20-%2080ml.png","url":""},
    {"id":"nr-161","brand":"The Derma Co","name":"The Derma Co - 2% Salicylic Acid Gel Face Wash (100 ml)","category":"face-wash","price":2700,"salePrice":null,"delivery":250,"badge":"Acne & Pimple","description":"Clears clogged pores and calms active breakouts. Key ingredients: Salicylic Acid.","image":"assets/DermaCo%20brand%20products%20for%20webpage/The%20Derma%20Co%20-%202%25%20Salicylic%20Acid%20Gel%20Face%20Wash%20(100%20ml).png","url":""},
    {"id":"nr-162","brand":"The Derma Co","name":"The Derma Co - 20% Vitamin C Face Serum (30 ml)","category":"serum","price":6000,"salePrice":null,"delivery":450,"badge":"Dark Spots","description":"Fades dark spots and post-blemish marks gradually. Key ingredients: Vitamin C.","image":"assets/DermaCo%20brand%20products%20for%20webpage/20%25%20Vitamin%20C%20Face%20Serum%20-%2020ml.png","url":""},
    {"id":"nr-163","brand":"The Derma Co","name":"The Derma Co - 5% Niacinamide Daily Face Serum (30 ml)","category":"serum","price":3500,"salePrice":null,"delivery":450,"badge":"Oiliness","description":"Balances excess sebum and keeps shine in check. Key ingredients: Niacinamide.","image":"assets/DermaCo%20brand%20products%20for%20webpage/The%20Derma%20Co%20-%205%25%20Niacinamide%20Daily%20Face%20Serum%20(30%20ml).png","url":""}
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
