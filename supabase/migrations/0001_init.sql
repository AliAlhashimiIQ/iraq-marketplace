-- Iraq Marketplace MVP - Initial Migration
-- This creates all tables, indexes, RLS policies, and triggers

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- ============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  city TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Public can read name and city only
CREATE POLICY "Public can view profile name and city"
  ON public.profiles FOR SELECT
  USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Users can insert their own profile (on signup)
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE public.categories (
  id BIGSERIAL PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  parent_id BIGINT REFERENCES public.categories(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories RLS (public read)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories are publicly readable"
  ON public.categories FOR SELECT
  USING (true);

-- ============================================
-- LISTINGS TABLE
-- ============================================
CREATE TABLE public.listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL CHECK (price >= 0),
  currency TEXT NOT NULL DEFAULT 'IQD' CHECK (currency IN ('IQD', 'USD')),
  category_id BIGINT REFERENCES public.categories(id) ON DELETE SET NULL,
  city TEXT NOT NULL,
  neighborhood TEXT,
  condition TEXT CHECK (condition IN ('new', 'used')),
  negotiable BOOLEAN DEFAULT FALSE,
  contact_phone TEXT,
  contact_chat BOOLEAN DEFAULT TRUE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'sold', 'deleted', 'pending')),
  bumped_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Listings Indexes
CREATE INDEX idx_listings_category ON public.listings(category_id);
CREATE INDEX idx_listings_city ON public.listings(city);
CREATE INDEX idx_listings_status ON public.listings(status);
CREATE INDEX idx_listings_created_at ON public.listings(created_at DESC);
CREATE INDEX idx_listings_price ON public.listings(price);
CREATE INDEX idx_listings_user ON public.listings(user_id);

-- Listings RLS
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

-- Public can view active listings
CREATE POLICY "Public can view active listings"
  ON public.listings FOR SELECT
  USING (status = 'active' OR auth.uid() = user_id);

-- Users can insert their own listings
CREATE POLICY "Users can insert own listings"
  ON public.listings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own listings
CREATE POLICY "Users can update own listings"
  ON public.listings FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own listings
CREATE POLICY "Users can delete own listings"
  ON public.listings FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_listings_updated_at
  BEFORE UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- LISTING IMAGES TABLE
-- ============================================
CREATE TABLE public.listing_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  path TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_listing_images_listing ON public.listing_images(listing_id);

-- Listing Images RLS
ALTER TABLE public.listing_images ENABLE ROW LEVEL SECURITY;

-- Public can view images of active listings
CREATE POLICY "Public can view listing images"
  ON public.listing_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.listings 
      WHERE listings.id = listing_images.listing_id 
      AND (listings.status = 'active' OR listings.user_id = auth.uid())
    )
  );

-- Only listing owner can insert images
CREATE POLICY "Listing owner can insert images"
  ON public.listing_images FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.listings 
      WHERE listings.id = listing_images.listing_id 
      AND listings.user_id = auth.uid()
    )
  );

-- Only listing owner can delete images
CREATE POLICY "Listing owner can delete images"
  ON public.listing_images FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.listings 
      WHERE listings.id = listing_images.listing_id 
      AND listings.user_id = auth.uid()
    )
  );

-- ============================================
-- FAVORITES TABLE
-- ============================================
CREATE TABLE public.favorites (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, listing_id)
);

-- Favorites RLS
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- Users can only read their own favorites
CREATE POLICY "Users can view own favorites"
  ON public.favorites FOR SELECT
  USING (auth.uid() = user_id);

-- Users can add to their own favorites
CREATE POLICY "Users can add to own favorites"
  ON public.favorites FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can remove from their own favorites
CREATE POLICY "Users can remove from own favorites"
  ON public.favorites FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- REPORTS TABLE
-- ============================================
CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reports RLS
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Authenticated users can create reports
CREATE POLICY "Authenticated users can create reports"
  ON public.reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

-- Users can view their own reports
CREATE POLICY "Users can view own reports"
  ON public.reports FOR SELECT
  USING (auth.uid() = reporter_id);

-- ============================================
-- CONVERSATIONS TABLE
-- ============================================
CREATE TABLE public.conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(buyer_id, listing_id)
);

CREATE INDEX idx_conversations_buyer ON public.conversations(buyer_id);
CREATE INDEX idx_conversations_seller ON public.conversations(seller_id);

-- Conversations RLS
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- Only participants can view conversations
CREATE POLICY "Participants can view conversations"
  ON public.conversations FOR SELECT
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- Buyers can create conversations
CREATE POLICY "Users can create conversations as buyer"
  ON public.conversations FOR INSERT
  WITH CHECK (auth.uid() = buyer_id);

-- ============================================
-- MESSAGES TABLE
-- ============================================
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  read_at TIMESTAMPTZ
);

CREATE INDEX idx_messages_conversation ON public.messages(conversation_id, created_at);

-- Messages RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Only conversation participants can view messages
CREATE POLICY "Participants can view messages"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations
      WHERE conversations.id = messages.conversation_id
      AND (conversations.buyer_id = auth.uid() OR conversations.seller_id = auth.uid())
    )
  );

-- Only conversation participants can send messages
CREATE POLICY "Participants can send messages"
  ON public.messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM public.conversations
      WHERE conversations.id = messages.conversation_id
      AND (conversations.buyer_id = auth.uid() OR conversations.seller_id = auth.uid())
    )
  );

-- Trigger to update conversation last_message_at
CREATE OR REPLACE FUNCTION update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.conversations
  SET last_message_at = NOW()
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_conversation_last_message_trigger
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION update_conversation_last_message();

-- ============================================
-- CATEGORY ATTRIBUTES TABLE (for future Sahibinden-like features)
-- ============================================
CREATE TABLE public.category_attributes (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  label_ar TEXT NOT NULL,
  label_en TEXT NOT NULL,
  data_type TEXT NOT NULL CHECK (data_type IN ('text', 'number', 'select', 'boolean')),
  is_required BOOLEAN DEFAULT FALSE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_category_attributes_category ON public.category_attributes(category_id);

-- Category Attributes RLS (public read)
ALTER TABLE public.category_attributes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Category attributes are publicly readable"
  ON public.category_attributes FOR SELECT
  USING (true);

-- ============================================
-- ATTRIBUTE OPTIONS TABLE (for select-type attributes)
-- ============================================
CREATE TABLE public.attribute_options (
  id BIGSERIAL PRIMARY KEY,
  attribute_id BIGINT NOT NULL REFERENCES public.category_attributes(id) ON DELETE CASCADE,
  value TEXT NOT NULL,
  label_ar TEXT NOT NULL,
  label_en TEXT NOT NULL,
  sort_order INT DEFAULT 0
);

CREATE INDEX idx_attribute_options_attribute ON public.attribute_options(attribute_id);

-- Attribute Options RLS (public read)
ALTER TABLE public.attribute_options ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Attribute options are publicly readable"
  ON public.attribute_options FOR SELECT
  USING (true);

-- ============================================
-- LISTING ATTRIBUTE VALUES TABLE
-- ============================================
CREATE TABLE public.listing_attribute_values (
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  attribute_id BIGINT NOT NULL REFERENCES public.category_attributes(id) ON DELETE CASCADE,
  value_text TEXT,
  value_number NUMERIC,
  value_boolean BOOLEAN,
  option_id BIGINT REFERENCES public.attribute_options(id) ON DELETE SET NULL,
  PRIMARY KEY (listing_id, attribute_id)
);

-- Listing Attribute Values RLS
ALTER TABLE public.listing_attribute_values ENABLE ROW LEVEL SECURITY;

-- Public can view attribute values of active listings
CREATE POLICY "Public can view listing attribute values"
  ON public.listing_attribute_values FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.listings 
      WHERE listings.id = listing_attribute_values.listing_id 
      AND (listings.status = 'active' OR listings.user_id = auth.uid())
    )
  );

-- Only listing owner can insert attribute values
CREATE POLICY "Listing owner can insert attribute values"
  ON public.listing_attribute_values FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.listings 
      WHERE listings.id = listing_attribute_values.listing_id 
      AND listings.user_id = auth.uid()
    )
  );

-- Only listing owner can update attribute values
CREATE POLICY "Listing owner can update attribute values"
  ON public.listing_attribute_values FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.listings 
      WHERE listings.id = listing_attribute_values.listing_id 
      AND listings.user_id = auth.uid()
    )
  );

-- Only listing owner can delete attribute values
CREATE POLICY "Listing owner can delete attribute values"
  ON public.listing_attribute_values FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.listings 
      WHERE listings.id = listing_attribute_values.listing_id 
      AND listings.user_id = auth.uid()
    )
  );

-- ============================================
-- Enable Realtime for messages
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
