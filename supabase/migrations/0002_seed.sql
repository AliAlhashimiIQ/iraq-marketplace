-- Iraq Marketplace MVP - Seed Data
-- Categories and sample attributes for Cars

-- ============================================
-- CATEGORIES (Iraqi context)
-- ============================================
INSERT INTO public.categories (name_ar, name_en, slug, parent_id) VALUES
  ('سيارات', 'Cars', 'cars', NULL),
  ('إلكترونيات', 'Electronics', 'electronics', NULL),
  ('عقارات', 'Real Estate', 'real-estate', NULL),
  ('أثاث', 'Furniture', 'furniture', NULL),
  ('وظائف', 'Jobs', 'jobs', NULL),
  ('خدمات', 'Services', 'services', NULL),
  ('أزياء', 'Fashion', 'fashion', NULL),
  ('أخرى', 'Other', 'other', NULL);

-- Sub-categories for Cars
INSERT INTO public.categories (name_ar, name_en, slug, parent_id)
SELECT 'سيارات للبيع', 'Cars for Sale', 'cars-for-sale', id FROM public.categories WHERE slug = 'cars';

INSERT INTO public.categories (name_ar, name_en, slug, parent_id)
SELECT 'قطع غيار', 'Car Parts', 'car-parts', id FROM public.categories WHERE slug = 'cars';

-- Sub-categories for Electronics
INSERT INTO public.categories (name_ar, name_en, slug, parent_id)
SELECT 'هواتف', 'Phones', 'phones', id FROM public.categories WHERE slug = 'electronics';

INSERT INTO public.categories (name_ar, name_en, slug, parent_id)
SELECT 'أجهزة كمبيوتر', 'Computers', 'computers', id FROM public.categories WHERE slug = 'electronics';

-- Sub-categories for Real Estate
INSERT INTO public.categories (name_ar, name_en, slug, parent_id)
SELECT 'للبيع', 'For Sale', 'real-estate-sale', id FROM public.categories WHERE slug = 'real-estate';

INSERT INTO public.categories (name_ar, name_en, slug, parent_id)
SELECT 'للإيجار', 'For Rent', 'real-estate-rent', id FROM public.categories WHERE slug = 'real-estate';

-- ============================================
-- SAMPLE CATEGORY ATTRIBUTES FOR CARS (Proof of concept)
-- ============================================

-- Get the cars-for-sale category ID
DO $$
DECLARE
  cars_category_id BIGINT;
BEGIN
  SELECT id INTO cars_category_id FROM public.categories WHERE slug = 'cars-for-sale';
  
  -- Mileage attribute (number)
  INSERT INTO public.category_attributes (category_id, key, label_ar, label_en, data_type, is_required, sort_order)
  VALUES (cars_category_id, 'mileage_km', 'المسافة المقطوعة (كم)', 'Mileage (km)', 'number', false, 1);
  
  -- Model Year attribute (number)
  INSERT INTO public.category_attributes (category_id, key, label_ar, label_en, data_type, is_required, sort_order)
  VALUES (cars_category_id, 'model_year', 'سنة الصنع', 'Model Year', 'number', false, 2);
  
  -- Transmission attribute (select)
  INSERT INTO public.category_attributes (category_id, key, label_ar, label_en, data_type, is_required, sort_order)
  VALUES (cars_category_id, 'transmission', 'ناقل الحركة', 'Transmission', 'select', false, 3);
END $$;

-- Add options for transmission
INSERT INTO public.attribute_options (attribute_id, value, label_ar, label_en, sort_order)
SELECT id, 'automatic', 'أوتوماتيك', 'Automatic', 1
FROM public.category_attributes WHERE key = 'transmission';

INSERT INTO public.attribute_options (attribute_id, value, label_ar, label_en, sort_order)
SELECT id, 'manual', 'عادي', 'Manual', 2
FROM public.category_attributes WHERE key = 'transmission';

INSERT INTO public.attribute_options (attribute_id, value, label_ar, label_en, sort_order)
SELECT id, 'cvt', 'CVT', 'CVT', 3
FROM public.category_attributes WHERE key = 'transmission';
