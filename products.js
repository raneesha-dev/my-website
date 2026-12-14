/**
 * NATURACHEM Storefront Configuration & 45-Product Catalog
 * Imported from your Google Sheet (NATURACHEM PRODUCT PRICE LIST).
 *
 * To add your WhatsApp order number: set `whatsappNumber` (e.g. "94771234567").
 * To update product photos: use the "Manage Photos" button in the site footer,
 * upload your images, and click "Download products.js" to save permanently.
 */
window.STORE_CONFIG = {
  brandName: "NatureChem",
  currency: "Rs.",
  whatsappNumber: "94781526479",
  whatsappNumbers: [
    { label: "WhatsApp 1 (+94 78 152 6479)", number: "94781526479" },
    { label: "WhatsApp 2 (+94 72 885 1032)", number: "94728851032" }
  ],
  creatorWhatsapp: "94767282653",
  adminKeys: [
    { role: "Owner", hash: "1fb6e1f82f3f0c" },
    { role: "Manager", hash: "1faede7eb17b1e" },
    { role: "Catalog Editor", hash: "1db2021fcb3b0" },
    { role: "Media & Photos", hash: "7b039bc0379a6" }
  ],
  whatsappGroupUrl: "https://chat.whatsapp.com/IQQZy2FXBxwIiaoILegsLw",
  instagramUrl: "https://www.instagram.com/natu_rachem/",
  facebookUrl: "https://www.facebook.com/share/1QqJv4KTM7/",
  supabaseUrl: "https://dzugbmeqmbtbzjngvfbi.supabase.co",
  supabaseAnonKey: "sb_publishable_y4DPb_3wa3uRNca9z5ltng_Z4lYQ8B6"
};

window.PRODUCTS = [
  { id: "nr-01", brand: "Plom", name: "Plom Niacinamide SPF 50", category: "Sunscreen", price: 3000, badge: "SPF 50", description: "Daily broad-spectrum sun protection enriched with Niacinamide.", image: "" },
  { id: "nr-02", brand: "Plom", name: "Plom Green Tea SPF 50", category: "Sunscreen", price: 3150, badge: "SPF 50", description: "Lightweight antioxidant sunscreen for oily & acne-prone skin.", image: "" },
  { id: "nr-03", brand: "Plom", name: "Plom Hyaluronic Acid SPF 50", category: "Sunscreen", price: 2950, badge: "SPF 50", description: "Hydrating SPF 50 formula with no white cast.", image: "" },
  { id: "nr-04", brand: "Plom", name: "Plom Vitamin E SPF 50", category: "Sunscreen", price: 3400, badge: "SPF 50", description: "Nourishing daily sun protection with Vitamin E.", image: "" },
  { id: "nr-05", brand: "The Derma Co", name: "The Derma Co Vitamin C Moisturizer", category: "Face", price: 2750, badge: "Glow", description: "Brightening daily moisturizer for radiant, even-toned skin.", image: "" },
  { id: "nr-06", brand: "The Derma Co", name: "The Derma Co Niacinamide Ceramide Moisturizer", category: "Face", price: 3200, badge: "Barrier Care", description: "Repairs skin barrier and locks in lasting hydration.", image: "" },
  { id: "nr-07", brand: "The Derma Co", name: "The Derma Co Salicylic Moisturizer", category: "Face", price: 2750, badge: "Oil Control", description: "Lightweight oil-free moisturizer for blemish-prone skin.", image: "" },
  { id: "nr-08", brand: "Plom", name: "Plom Toner", category: "Face", price: 3150, badge: "", description: "Alcohol-free balancing toner to tighten pores and refresh skin.", image: "" },
  { id: "nr-09", brand: "The Derma Co", name: "The Derma Co Toner", category: "Face", price: 3350, badge: "", description: "Clarifying daily toner for smooth, refined skin texture.", image: "" },
  { id: "nr-10", brand: "Minimalist", name: "Minimalist Toner", category: "Face", price: 2950, badge: "", description: "Gentle exfoliating & hydrating PHA toner for daily use.", image: "" },
  { id: "nr-11", brand: "The Derma Co", name: "The Derma Co Oil-Free Face Wash", category: "Face", price: 2650, badge: "Cleanser", description: "Removes excess sebum without stripping natural moisture.", image: "" },
  { id: "nr-12", brand: "The Derma Co", name: "The Derma Co 2% Niacinamide Gentle Skin Cleanser", category: "Face", price: 3000, badge: "Gentle", description: "Soothing daily cleanser for sensitive and dry skin.", image: "" },
  { id: "nr-13", brand: "The Derma Co", name: "The Derma Co 2% Niacinamide Oily Cleanser", category: "Face", price: 3000, badge: "Oily Skin", description: "Deep-cleansing formula tailored for oily & combination skin.", image: "" },
  { id: "nr-14", brand: "Deconstruct", name: "Deconstruct Moisturizer", category: "Face", price: 2750, badge: "", description: "Soothing, non-greasy daily hydration for all skin types.", image: "" },
  { id: "nr-15", brand: "Minimalist", name: "Minimalist Marula Oil Moisturizer", category: "Face", price: 2450, badge: "Hydrating", description: "Deeply nourishing 5% Marula Oil moisturizer for dry skin.", image: "" },
  { id: "nr-16", brand: "Minimalist", name: "Minimalist SPF 60 Sunscreen", category: "Sunscreen", price: 3700, badge: "SPF 60", description: "High-protection broad-spectrum sunscreen with silymarin.", image: "" },
  { id: "nr-17", brand: "The Derma Co", name: "The Derma Co 1% Hyaluronic Long-Lasting Sunscreen", category: "Sunscreen", price: 3950, badge: "Bestseller", description: "Ultra-lightweight hyaluronic sunscreen with 6-hour protection.", image: "" },
  { id: "nr-18", brand: "The Derma Co", name: "The Derma Co Hyaluronic Tinted Sunscreen", category: "Sunscreen", price: 3750, badge: "Tinted", description: "Sheer universal tint with 1% Hyaluronic Acid & SPF 60.", image: "" },
  { id: "nr-19", brand: "Minimalist", name: "Minimalist Alpha Serum", category: "Face", price: 3750, badge: "Serum", description: "Alpha Arbutin 2% serum for fading dark spots and hyperpigmentation.", image: "" },
  { id: "nr-20", brand: "Minimalist", name: "Minimalist Vitamin C Serum", category: "Face", price: 4250, badge: "Bestseller", description: "10% Vitamin C serum for brighter, firmer, glowing skin.", image: "" },
  { id: "nr-21", brand: "Plom", name: "Plom 10% Vitamin C Serum", category: "Face", price: 3900, badge: "Glow", description: "Mandarin-infused 10% Vitamin C serum for daily radiance.", image: "" },
  { id: "nr-22", brand: "Plom", name: "Plom Vitamin C 15% Serum", category: "Face", price: 4250, badge: "Intense Glow", description: "High-potency 15% Vitamin C serum for stubborn dullness.", image: "" },
  { id: "nr-23", brand: "Plom", name: "Plom Niacinamide Serum", category: "Face", price: 4000, badge: "Serum", description: "10% Niacinamide + Rice Water serum for glass-like skin.", image: "" },
  { id: "nr-24", brand: "Minimalist", name: "Minimalist Niacinamide Serum 60ml", category: "Face", price: 4900, badge: "Value 60ml", description: "Value-size 10% Niacinamide + Zinc serum for pore & oil care.", image: "" },
  { id: "nr-25", brand: "Minimalist", name: "Minimalist Niacinamide Serum 30ml", category: "Face", price: 3750, badge: "Serum", description: "5% / 10% Niacinamide daily serum for clear, balanced skin.", image: "" },
  { id: "nr-26", brand: "The Derma Co", name: "The Derma Co AHA BHA Serum", category: "Face", price: 3950, badge: "Exfoliant", description: "Weekly chemical exfoliant for unclogged pores & smooth texture.", image: "" },
  { id: "nr-27", brand: "The Derma Co", name: "The Derma Co Kojic Acid Serum", category: "Face", price: 3950, badge: "Spot Care", description: "2% Kojic Acid serum targeting dark spots and pigmentation.", image: "" },
  { id: "nr-28", brand: "The Derma Co", name: "The Derma Co Vitamin C Serum", category: "Face", price: 4300, badge: "Glow", description: "10% Vitamin C + Niacinamide serum for luminous skin.", image: "" },
  { id: "nr-29", brand: "Plom", name: "Plom Green Tea Face Wash", category: "Face", price: 2450, badge: "Cleanser", description: "Gentle foaming cleanser with green tea extracts for clear skin.", image: "" },
  { id: "nr-30", brand: "Plom", name: "Plom Niacinamide Face Wash", category: "Face", price: 2450, badge: "Cleanser", description: "Brightening rice water & niacinamide daily face wash.", image: "" },
  { id: "nr-31", brand: "Plom", name: "Plom Saffron Face Wash", category: "Face", price: 2450, badge: "Cleanser", description: "Glow-boosting saffron & papaya gentle face wash.", image: "" },
  { id: "nr-32", brand: "The Derma Co", name: "The Derma Co Salicylic Face Serum", category: "Face", price: 3550, badge: "Acne Care", description: "2% Salicylic Acid serum for active acne and blackheads.", image: "" },
  { id: "nr-33", brand: "The Derma Co", name: "The Derma Co Niacinamide Face Serum", category: "Face", price: 3550, badge: "Serum", description: "10% Niacinamide serum for acne marks and oil control.", image: "" },
  { id: "nr-34", brand: "Chemist at Play", name: "Chemist at Play Salicylic Face Serum", category: "Face", price: 2500, badge: "Acne Care", description: "Gentle salicylic acid serum to decongest pores.", image: "" },
  { id: "nr-35", brand: "Plix", name: "Plix Apple Cider", category: "Wellness", price: 2550, badge: "Wellness", description: "Effervescent Apple Cider Vinegar for daily wellness & glow.", image: "" },
  { id: "nr-36", brand: "Cetaphil", name: "Cetaphil Oily Cleanser", category: "Face", price: 3850, badge: "Dermatologist", description: "Low-foaming gentle cleanser for oily and sensitive skin.", image: "" },
  { id: "nr-37", brand: "Cetaphil", name: "Cetaphil Moisturizing Lotion", category: "Body", price: 3550, badge: "Body & Face", description: "Lightweight everyday lotion for long-lasting skin comfort.", image: "" },
  { id: "nr-38", brand: "Cetaphil", name: "Cetaphil Moisturizing Cream", category: "Body", price: 3700, badge: "Rich Moisture", description: "Intense barrier-restoring cream for dry to very dry skin.", image: "" },
  { id: "nr-39", brand: "Lotus", name: "Lotus Papaya Blemish Cream", category: "Face", price: 3350, badge: "Herbal", description: "Anti-blemish herbal cream with papaya extracts.", image: "" },
  { id: "nr-40", brand: "Lotus", name: "Lotus Niacinamide Gel Cream", category: "Face", price: 3350, badge: "Gel Cream", description: "Cooling niacinamide gel cream for radiant hydration.", image: "" },
  { id: "nr-41", brand: "Lotus", name: "Lotus Night Cream 40g", category: "Face", price: 2850, badge: "Night Care", description: "Nourishing overnight repair cream (40g).", image: "" },
  { id: "nr-42", brand: "Lotus", name: "Lotus Niacinamide Gel Cream 35g", category: "Face", price: 2550, badge: "35g", description: "Travel-friendly 35g brightening niacinamide gel cream.", image: "" },
  { id: "nr-43", brand: "Olay", name: "Olay Day Cream", category: "Face", price: 2350, badge: "Day Care", description: "Classic daily moisturizing cream for soft, smooth skin.", image: "" },
  { id: "nr-44", brand: "Olay", name: "Olay Night Cream", category: "Face", price: 2350, badge: "Night Care", description: "Restorative night cream for overnight skin renewal.", image: "" },
  { id: "nr-45", brand: "Bare Anatomy", name: "Bare Anatomy Hair Growth Serum", category: "Hair", price: 3750, badge: "Hair Care", description: "Concentrated scalp serum to reduce hair fall and boost density.", image: "" }
];
