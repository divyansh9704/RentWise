-- Seed Noida / Delhi NCR Listings
INSERT INTO listings (title, description, price, address, neighbourhood, latitude, longitude, type, image_url, electricity_avg, food_avg, internet_avg, safety_score, amenities, room_type, food_included, internet_included)
SELECT * FROM (VALUES
  ('Luxury PG in Sector 128', 'Premium PG with resort-like amenities in Noida Sector 128.', 15000, 'Sector 128, Noida Expressway', 'Sector 128', 28.5135, 77.3620, 'RENTAL', 'https://images.pexels.com/photos/279719/pexels-photo-279719.jpeg', 1200, 4500, 600, 4.8, '["AC", "Wi-Fi", "Laundry", "Pool", "Gym"]'::jsonb, 'single', true, true),
  ('Student Co-living Sector 128', 'Affordable double sharing near universities.', 8500, 'Sector 128', 'Sector 128', 28.5140, 77.3635, 'RENTAL', 'https://images.pexels.com/photos/1743227/pexels-photo-1743227.jpeg', 800, 3000, 500, 4.2, '["Wi-Fi", "Food"]'::jsonb, 'double', true, true),
  ('3BHK Family Apartment', 'Spacious semi-furnished apartment in Jaypee Wisetown.', 28000, 'Sector 128, Noida', 'Sector 128', 28.5110, 77.3600, 'RENTAL', 'https://images.pexels.com/photos/2599600/pexels-photo-2599600.jpeg', 2000, 0, 1000, 4.9, '["AC", "Parking", "Security"]'::jsonb, 'flat', false, false),
  ('Budget Triple PG Sector 62', 'Economical PG for IT professionals.', 6000, 'Sector 62, Noida', 'Sector 62', 28.6208, 77.3639, 'RENTAL', 'https://images.pexels.com/photos/2724748/pexels-photo-2724748.jpeg', 500, 2500, 400, 3.8, '["Wi-Fi"]'::jsonb, 'triple', false, true),
  ('Premium Studio Sector 15', 'Modern studio apartment near metro.', 18000, 'Sector 15, Noida', 'Sector 15', 28.5833, 77.3150, 'RENTAL', 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg', 1200, 0, 800, 4.5, '["AC", "Wi-Fi", "Metro"]'::jsonb, 'flat', false, false)
) AS v(title, description, price, address, neighbourhood, latitude, longitude, type, image_url, electricity_avg, food_avg, internet_avg, safety_score, amenities, room_type, food_included, internet_included)
WHERE NOT EXISTS (
    SELECT 1 FROM listings WHERE title = v.title
);

-- Seed some reviews
INSERT INTO reviews (listing_id, user_id, rating, comment)
SELECT l.id, NULL, v.rating, v.comment
FROM listings l
JOIN (VALUES
    ('Luxury PG in Sector 128', 5, 'Incredible stay, food is amazing and pool is clean!'),
    ('Luxury PG in Sector 128', 4, 'Very good but slightly far from metro.'),
    ('Student Co-living Sector 128', 3, 'Average place, good for the price.')
) AS v(title, rating, comment) ON l.title = v.title
WHERE NOT EXISTS (
    SELECT 1 FROM reviews r WHERE r.listing_id = l.id AND r.comment = v.comment
);
