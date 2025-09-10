-- =====================================================
-- 01-CORE-USERS.SQL
-- =====================================================
-- Foundation: User profiles, authentication, and basic user management
-- Dependencies: None (this is the base layer)
-- Run Order: 1st (before all other modules)

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLES
-- =====================================================

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  name TEXT,
  bio TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  
  -- Profile type
  user_type TEXT CHECK (user_type IN ('user', 'designer', 'brand', 'admin')) DEFAULT 'user',
  is_verified BOOLEAN DEFAULT false,
  
  -- Personal info
  email TEXT,
  phone_number TEXT,
  phone_country_code TEXT DEFAULT '+44',
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  
  -- Fashion preferences
  outfit_style TEXT,
  sizes JSONB DEFAULT '{}',
  
  -- Location
  country TEXT,
  city TEXT,
  region TEXT,
  
  -- Stats (denormalized for performance)
  followers_count INTEGER DEFAULT 0,
  following_count INTEGER DEFAULT 0,
  posts_count INTEGER DEFAULT 0,
  likes_count INTEGER DEFAULT 0,
  
  -- Settings
  is_private BOOLEAN DEFAULT false,
  allow_messages_from TEXT CHECK (allow_messages_from IN ('everyone', 'followers', 'none')) DEFAULT 'everyone',
  push_notifications JSONB DEFAULT '{"likes": true, "comments": true, "follows": true, "messages": true}',
  email_notifications JSONB DEFAULT '{"weekly_digest": true, "promotions": false}',
  
  -- Onboarding
  onboarding_completed BOOLEAN DEFAULT false,
  onboarding_step TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ DEFAULT NOW()
);

-- Mandatory sizes table (for tracking required sizes per gender)
CREATE TABLE IF NOT EXISTS public.mandatory_sizes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  category TEXT NOT NULL,
  is_mandatory BOOLEAN DEFAULT true,
  display_order INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- SEED DATA
-- =====================================================

-- Insert mandatory sizes
INSERT INTO public.mandatory_sizes (gender, category, is_mandatory, display_order) VALUES
-- Women's mandatory sizes
('female', 'T-Shirt', true, 1),
('female', 'Pullover', true, 2),
('female', 'Jacket', true, 3),
('female', 'Jeans', true, 4),
('female', 'Tops', true, 5),
('female', 'Shoes', true, 6),
('female', 'Leggings', true, 7),
-- Men's mandatory sizes
('male', 'T-Shirt', true, 1),
('male', 'Pullover', true, 2),
('male', 'Jacket', true, 3),
('male', 'Jeans', true, 4),
('male', 'Shoes', true, 5),
('male', 'Underwear', true, 6),
('male', 'Business Shirts', true, 7),
('male', 'Casual Shirts', true, 8)
ON CONFLICT DO NOTHING;

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, username)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger to auto-create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =====================================================
-- INDEXES
-- =====================================================

-- Profiles indexes
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON profiles(user_type);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON profiles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_onboarding_completed ON profiles(onboarding_completed);

-- Mandatory sizes indexes
CREATE INDEX IF NOT EXISTS idx_mandatory_sizes_gender ON mandatory_sizes(gender);
CREATE INDEX IF NOT EXISTS idx_mandatory_sizes_category ON mandatory_sizes(category);

-- =====================================================
-- RLS POLICIES
-- =====================================================

-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Anyone can view public profiles
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Enable RLS on mandatory_sizes
ALTER TABLE mandatory_sizes ENABLE ROW LEVEL SECURITY;

-- Anyone can view mandatory sizes (public reference data)
CREATE POLICY "Mandatory sizes are viewable by everyone"
  ON mandatory_sizes FOR SELECT
  USING (true);

-- =====================================================
-- STORAGE BUCKETS
-- =====================================================

-- Create avatars bucket for profile pictures
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for avatars
CREATE POLICY "Avatar images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

