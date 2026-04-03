-- Run this entire file in your Supabase SQL Editor

-- Owners table (restaurant owners)
CREATE TABLE owners (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  phone TEXT,
  is_subscribed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Restaurants table
CREATE TABLE restaurants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES owners(id),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'Restaurant',
  cuisine TEXT,
  address TEXT,
  latitude FLOAT,
  longitude FLOAT,
  phone TEXT,
  opening_time TEXT,
  closing_time TEXT,
  price_range TEXT DEFAULT '€€',
  is_featured BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  rating FLOAT DEFAULT 0,
  review_count INT DEFAULT 0,
  cover_image TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Menu items table
CREATE TABLE menu_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price FLOAT NOT NULL,
  category TEXT DEFAULT 'Main',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Reviews table
CREATE TABLE reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  reviewer_name TEXT DEFAULT 'Anonymous',
  rating INT CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Restaurant photos table
CREATE TABLE restaurant_photos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Analytics tables
CREATE TABLE restaurant_views (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE direction_clicks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable public read access on restaurants
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read" ON restaurants FOR SELECT USING (true);
CREATE POLICY "Owner write" ON restaurants FOR ALL USING (true);

ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read menu" ON menu_items FOR SELECT USING (true);
CREATE POLICY "Owner write menu" ON menu_items FOR ALL USING (true);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read reviews" ON reviews FOR SELECT USING (true);
CREATE POLICY "Public write reviews" ON reviews FOR INSERT WITH CHECK (true);

ALTER TABLE restaurant_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read photos" ON restaurant_photos FOR SELECT USING (true);
CREATE POLICY "Owner write photos" ON restaurant_photos FOR ALL USING (true);

-- Insert sample Limassol restaurants to get started
INSERT INTO restaurants (name, description, category, cuisine, address, latitude, longitude, phone, opening_time, closing_time, price_range, is_featured, rating, review_count, cover_image) VALUES
('Meze Garden', 'Authentic Cypriot meze in the heart of Limassol', 'Restaurant', 'Cypriot, Mediterranean', 'Anexartisias St, Limassol', 34.6786, 33.0413, '+357 25 123 456', '12:00', '23:00', '€€', TRUE, 4.8, 128, NULL),
('Harbour Fish Tavern', 'Fresh seafood by the Limassol marina', 'Restaurant', 'Seafood, Grills', 'Marina Promenade, Limassol', 34.6723, 33.0511, '+357 25 234 567', '12:00', '00:00', '€€€', TRUE, 4.9, 94, NULL),
('Napoli Limassol', 'Wood-fired Italian pizza and pasta', 'Restaurant', 'Italian', 'Makarios Ave, Limassol', 34.6801, 33.0389, '+357 25 345 678', '11:00', '22:00', '€€', FALSE, 4.5, 67, NULL),
('Old Vine Kafeneion', 'Traditional Cypriot coffee house', 'Cafe', 'Cypriot', 'Old Town, Limassol', 34.6712, 33.0445, '+357 25 456 789', '07:00', '20:00', '€', FALSE, 4.3, 45, NULL),
('Breeze Rooftop Bar', 'Cocktails and views over Limassol beach', 'Bar', 'International', 'Enaerios Beach, Limassol', 34.6698, 33.0378, '+357 25 567 890', '18:00', '02:00', '€€€', TRUE, 4.7, 112, NULL);
