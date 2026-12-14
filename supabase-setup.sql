-- NATURACHEM Free Supabase Database Setup
-- 1. Create a free project at https://supabase.com
-- 2. Open SQL Editor -> New Query -> Paste this entire file -> Click Run

-- Create products table
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  brand TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Face',
  price INTEGER NOT NULL DEFAULT 0,
  badge TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (read-only for public visitors)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Secure Admin Update RPC (verifies one of the 4 Admin Key hashes before updating)
CREATE OR REPLACE FUNCTION public.admin_update_product(
  p_key_hash TEXT,
  p_id TEXT,
  p_name TEXT,
  p_price INTEGER,
  p_image TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_key_hash NOT IN (
    '1fb6e1f82f3f0c', -- Owner
    '1faede7eb17b1e',  -- Manager
    '1db2021fcb3b0',  -- Catalog Editor
    '7b039bc0379a6'   -- Media & Photos
  ) THEN
    RAISE EXCEPTION 'Unauthorized admin key';
  END IF;

  UPDATE public.products
  SET
    name = COALESCE(NULLIF(TRIM(p_name), ''), name),
    price = GREATEST(0, COALESCE(p_price, price)),
    image = COALESCE(p_image, image),
    updated_at = NOW()
  WHERE id = p_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_update_product(TEXT, TEXT, TEXT, INTEGER, TEXT) TO anon, authenticated;

-- Seed all 45 NATURACHEM products
INSERT INTO public.products (id, brand, name, category, price, badge, description, image) VALUES
('nr-01', 'Plom', 'Plom Niacinamide SPF 50', 'Sunscreen', 3000, 'SPF 50', 'Daily broad-spectrum sun protection enriched with Niacinamide.', ''),
('nr-02', 'Plom', 'Plom Green Tea SPF 50', 'Sunscreen', 3150, 'SPF 50', 'Lightweight antioxidant sunscreen for oily & acne-prone skin.', ''),
('nr-03', 'Plom', 'Plom Hyaluronic Acid SPF 50', 'Sunscreen', 2950, 'SPF 50', 'Hydrating SPF 50 formula with no white cast.', ''),
('nr-04', 'Plom', 'Plom Vitamin E SPF 50', 'Sunscreen', 3400, 'SPF 50', 'Nourishing daily sun protection with Vitamin E.', ''),
('nr-05', 'The Derma Co', 'The Derma Co Vitamin C Moisturizer', 'Face', 2750, 'Glow', 'Brightening daily moisturizer for radiant, even-toned skin.', ''),
('nr-06', 'The Derma Co', 'The Derma Co Niacinamide Ceramide Moisturizer', 'Face', 3200, 'Barrier Care', 'Repairs skin barrier and locks in lasting hydration.', ''),
('nr-07', 'The Derma Co', 'The Derma Co Salicylic Moisturizer', 'Face', 2750, 'Oil Control', 'Lightweight oil-free moisturizer for blemish-prone skin.', ''),
('nr-08', 'Plom', 'Plom Toner', 'Face', 3150, '', 'Alcohol-free balancing toner to tighten pores and refresh skin.', ''),
('nr-09', 'The Derma Co', 'The Derma Co Toner', 'Face', 3350, '', 'Clarifying daily toner for smooth, refined skin texture.', ''),
('nr-10', 'Minimalist', 'Minimalist Toner', 'Face', 2950, '', 'Gentle exfoliating & hydrating PHA toner for daily use.', ''),
('nr-11', 'The Derma Co', 'The Derma Co Oil-Free Face Wash', 'Face', 2650, 'Cleanser', 'Removes excess sebum without stripping natural moisture.', ''),
('nr-12', 'The Derma Co', 'The Derma Co 2% Niacinamide Gentle Skin Cleanser', 'Face', 3000, 'Gentle', 'Soothing daily cleanser for sensitive and dry skin.', ''),
('nr-13', 'The Derma Co', 'The Derma Co 2% Niacinamide Oily Cleanser', 'Face', 3000, 'Oily Skin', 'Deep-cleansing formula tailored for oily & combination skin.', ''),
('nr-14', 'Deconstruct', 'Deconstruct Moisturizer', 'Face', 2750, '', 'Soothing, non-greasy daily hydration for all skin types.', ''),
('nr-15', 'Minimalist', 'Minimalist Marula Oil Moisturizer', 'Face', 2450, 'Hydrating', 'Deeply nourishing 5% Marula Oil moisturizer for dry skin.', ''),
('nr-16', 'Minimalist', 'Minimalist SPF 60 Sunscreen', 'Sunscreen', 3700, 'SPF 60', 'High-protection broad-spectrum sunscreen with silymarin.', ''),
('nr-17', 'The Derma Co', 'The Derma Co 1% Hyaluronic Long-Lasting Sunscreen', 'Sunscreen', 3950, 'Bestseller', 'Ultra-lightweight hyaluronic sunscreen with 6-hour protection.', ''),
('nr-18', 'The Derma Co', 'The Derma Co Hyaluronic Tinted Sunscreen', 'Sunscreen', 3750, 'Tinted', 'Sheer universal tint with 1% Hyaluronic Acid & SPF 60.', ''),
('nr-19', 'Minimalist', 'Minimalist Alpha Serum', 'Face', 3750, 'Serum', 'Alpha Arbutin 2% serum for fading dark spots and hyperpigmentation.', ''),
('nr-20', 'Minimalist', 'Minimalist Vitamin C Serum', 'Face', 4250, 'Bestseller', '10% Vitamin C serum for brighter, firmer, glowing skin.', ''),
('nr-21', 'Plom', 'Plom 10% Vitamin C Serum', 'Face', 3900, 'Glow', 'Mandarin-infused 10% Vitamin C serum for daily radiance.', ''),
('nr-22', 'Plom', 'Plom Vitamin C 15% Serum', 'Face', 4250, 'Intense Glow', 'High-potency 15% Vitamin C serum for stubborn dullness.', ''),
('nr-23', 'Plom', 'Plom Niacinamide Serum', 'Face', 4000, 'Serum', '10% Niacinamide + Rice Water serum for glass-like skin.', ''),
('nr-24', 'Minimalist', 'Minimalist Niacinamide Serum 60ml', 'Face', 4900, 'Value 60ml', 'Value-size 10% Niacinamide + Zinc serum for pore & oil care.', ''),
('nr-25', 'Minimalist', 'Minimalist Niacinamide Serum 30ml', 'Face', 3750, 'Serum', '5% / 10% Niacinamide daily serum for clear, balanced skin.', ''),
('nr-26', 'The Derma Co', 'The Derma Co AHA BHA Serum', 'Face', 3950, 'Exfoliant', 'Weekly chemical exfoliant for unclogged pores & smooth texture.', ''),
('nr-27', 'The Derma Co', 'The Derma Co Kojic Acid Serum', 'Face', 3950, 'Spot Care', '2% Kojic Acid serum targeting dark spots and pigmentation.', ''),
('nr-28', 'The Derma Co', 'The Derma Co Vitamin C Serum', 'Face', 4300, 'Glow', '10% Vitamin C + Niacinamide serum for luminous skin.', ''),
('nr-29', 'Plom', 'Plom Green Tea Face Wash', 'Face', 2450, 'Cleanser', 'Gentle foaming cleanser with green tea extracts for clear skin.', ''),
('nr-30', 'Plom', 'Plom Niacinamide Face Wash', 'Face', 2450, 'Cleanser', 'Brightening rice water & niacinamide daily face wash.', ''),
('nr-31', 'Plom', 'Plom Saffron Face Wash', 'Face', 2450, 'Cleanser', 'Glow-boosting saffron & papaya gentle face wash.', ''),
('nr-32', 'The Derma Co', 'The Derma Co Salicylic Face Serum', 'Face', 3550, 'Acne Care', '2% Salicylic Acid serum for active acne and blackheads.', ''),
('nr-33', 'The Derma Co', 'The Derma Co Niacinamide Face Serum', 'Face', 3550, 'Serum', '10% Niacinamide serum for acne marks and oil control.', ''),
('nr-34', 'Chemist at Play', 'Chemist at Play Salicylic Face Serum', 'Face', 2500, 'Acne Care', 'Gentle salicylic acid serum to decongest pores.', ''),
('nr-35', 'Plix', 'Plix Apple Cider', 'Wellness', 2550, 'Wellness', 'Effervescent Apple Cider Vinegar for daily wellness & glow.', ''),
('nr-36', 'Cetaphil', 'Cetaphil Oily Cleanser', 'Face', 3850, 'Dermatologist', 'Low-foaming gentle cleanser for oily and sensitive skin.', ''),
('nr-37', 'Cetaphil', 'Cetaphil Moisturizing Lotion', 'Body', 3550, 'Body & Face', 'Lightweight everyday lotion for long-lasting skin comfort.', ''),
('nr-38', 'Cetaphil', 'Cetaphil Moisturizing Cream', 'Body', 3700, 'Rich Moisture', 'Intense barrier-restoring cream for dry to very dry skin.', ''),
('nr-39', 'Lotus', 'Lotus Papaya Blemish Cream', 'Face', 3350, 'Herbal', 'Anti-blemish herbal cream with papaya extracts.', ''),
('nr-40', 'Lotus', 'Lotus Niacinamide Gel Cream', 'Face', 3350, 'Gel Cream', 'Cooling niacinamide gel cream for radiant hydration.', ''),
('nr-41', 'Lotus', 'Lotus Night Cream 40g', 'Face', 2850, 'Night Care', 'Nourishing overnight repair cream (40g).', ''),
('nr-42', 'Lotus', 'Lotus Niacinamide Gel Cream 35g', 'Face', 2550, '35g', 'Travel-friendly 35g brightening niacinamide gel cream.', ''),
('nr-43', 'Olay', 'Olay Day Cream', 'Face', 2350, 'Day Care', 'Classic daily moisturizing cream for soft, smooth skin.', ''),
('nr-44', 'Olay', 'Olay Night Cream', 'Face', 2350, 'Night Care', 'Restorative night cream for overnight skin renewal.', ''),
('nr-45', 'Bare Anatomy', 'Bare Anatomy Hair Growth Serum', 'Hair', 3750, 'Hair Care', 'Concentrated scalp serum to reduce hair fall and boost density.', '')
ON CONFLICT (id) DO NOTHING;
