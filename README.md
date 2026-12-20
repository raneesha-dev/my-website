# NaturaChem website

Static website (plain HTML / CSS / JavaScript — no build step, no framework).
Open `index.html` in a browser, or upload the whole folder to any host.
`preview.html` is the same site in ONE file for quick sharing (rebuild it with `node build-preview.js`).

## 1. Where do I edit things?  → `site-config.js` (almost always the only file)

| I want to change…                         | Section in `site-config.js`          |
|-------------------------------------------|--------------------------------------|
| Top banner messages / seconds per message | `promo` (`intervalSeconds: 5`)       |
| WhatsApp numbers, "Join WhatsApp" link    | `whatsapp`                           |
| Facebook / Instagram / YouTube / TikTok / LinkedIn links | `social` (paste link in `url`) |
| Category names and icons (or images)      | `categories`                         |
| Low / High budget ranges                  | `budgets` (`min`, `max`)             |
| Buy 2 / Buy 3 discount %                  | `discount.tiers`                     |
| Delivery rule for a bag with many items   | `delivery.bagRule`                   |
| Brand statement                           | `brand`                              |
| Curated Authenticity cards + icons        | `curated`                            |
| Tamil words                               | `tamil`                              |
| Product name, price, sale price, delivery, category, photo, link | `products` (one line each) |
| Home banner slides                        | `heroBanners`                        |

Add a product: copy one line in `products`, give it a **new id** (`nr-48`), change the values.
Sale: set `salePrice: 2500` — the site shows the old price crossed out and the new price.
Product page address is automatic: `index.html#p-nr-01`. Buy Now, cards, the bag and the Skin Guide all use it.

### How prices are calculated (same everywhere)
```
Product total = price (or sale price) × quantity
Discount      = % off the PRODUCT total only   (Low Budget products only)
Delivery      = added separately afterwards    (never discounted)
TOTAL         = Product total − Discount + Delivery
```
Low Budget = price under Rs. 3,000 (edit in `budgets`). High Budget products show no discount bar.

## 2. Image sizes (for team members)

| Image                        | Size (px)      | Format        | Where it goes                         | Notes |
|------------------------------|----------------|---------------|---------------------------------------|-------|
| Home banner (desktop+mobile) | **2400 × 1040**| JPG, <300 KB  | `assets/banners/…` → `heroBanners[].image` | Keep the subject on the RIGHT; the title sits bottom-left. On phones the centre is shown, keep important parts in the middle 60%. |
| Product photo                | **800 × 840**  | JPG/WebP, <120 KB | `assets/products/…` → product `image` | Ratio 4 : 4.2, plain light background. |
| Category image (optional)    | 200 × 200      | PNG/JPG       | `assets/categories/…` → category `image` | Shown as a circle. |
| Curated icon image (optional)| 128 × 128      | PNG (transparent) | `assets/icons/…` → curated `image` | Or just use `icon:"leaf"` from `js/icons.js`. |
| Brand logo tiles             | 300 × 128      | PNG (transparent) | `assets/brands/derma-co.png` etc.   | File names: derma-co, minimalist, plum, cetaphil, deconstruct, chemist-at-play, lotus, olay, bare-anatomy, plix. |
| Concern tiles                | 600 × 400      | JPG           | `assets/concerns/acne.jpg`, `dark-spots.jpg`, `tanning.jpg`, `dryness.jpg` | |
| Logo / favicon               | 512 × 512      | JPG/PNG       | `assets/logo.jpg`, `assets/favicon.jpg` | |
Compress images first (squoosh.app) so the site stays fast on mobile data.

## 3. Architecture (how the site is built)

```
index.html          page skeleton (empty containers: #promoBar, #categoryGrid, #productGrid …)
site-config.js      ALL content (window.SITE) + connects it to the code (window.PRODUCTS)
js/icons.js         SVG icon library (window.ICONS)
js/shop-ui.js       builds banner, categories, budgets, social icons, brand, curated cards
                    + the ONE price calculator (SITE_UI.line / SITE_UI.bag)
js/app.js           shop engine: grid, search, category + budget filters, sort, shopping bag, WhatsApp order
js/guide.js         Skin Guide (EN/SI/TA) + home slider + brand/concern tiles
js/shop.js          product pages (#p-id) + Buy Now pop-up
css/styles.css      all styling (colour variables at the top)
admin/index.html    team panel (products, sales, member gains) — not linked from the site
supabase/schema.sql database tables + security rules
```
Flow: `site-config.js` → `shop-ui.js` draws the page → `app.js` makes it interactive → `shop.js` handles product pages and pop-up.
Orders are sent as a WhatsApp message (no payment processing, no server).
Script order in `index.html` matters — do not reorder.

## 4. Database + team panel (optional)
1. Supabase → SQL Editor → run `supabase/schema.sql`.
2. Create users (Authentication → Users), then make yourself admin (instructions at the bottom of the SQL file).
3. Open `yoursite/admin/`, sign in, press **Import products from site-config.js**.
4. **Admins**: edit price / sale price / delivery / cost, add members, see everyone's gains.
   **Members**: record sales and see **their own gains** (profit × share %).
5. The public site still reads `site-config.js`. To read prices from the database instead set `database.useDatabase: true`.
   Or edit in the panel and press **Copy lines for site-config.js**, paste, commit.
The admin panel has not been tested against your live Supabase project yet — test with a throw-away product first.
Costs are admin-only (`product_costs`); customers can never read them.

## 5. Git / Antigravity
```
git init && git add . && git commit -m "NaturaChem website v3"
git branch -M main && git remote add origin <your-repo-url> && git push -u origin main
```
Team members only need to edit `site-config.js` + add images in `assets/`, then commit.
Never put a Supabase **service_role** key in any file here; the publishable key in `site-config.js` is safe because the database rules protect the data.

## 6. Future development (suggested order)
1. Real product photos for all 47 items (biggest visual win).
2. Order log: save every WhatsApp order to the `sales` table automatically (Buy Now → record sale), so gains update without manual entry.
3. Stock counts + "sold out" badge + low-stock alerts.
4. Order status / delivery tracking page for customers.
5. Reviews with photos (moderated), wishlist.
6. Online payment (PayHere is common in Sri Lanka) and invoice PDFs.
7. Sinhala / Tamil for the whole shop, not just the guide.
8. Content for the empty categories (Body Wash, Bath & Body Care) and the About/founders text.
9. Analytics (page views, which products get Buy Now clicks) to decide what to stock.
