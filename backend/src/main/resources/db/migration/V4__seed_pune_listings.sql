-- Seed Pune Listings
INSERT INTO listings (title, description, price, address, neighbourhood, latitude, longitude, type, image_url, electricity_avg, food_avg, internet_avg, safety_score, amenities, room_type, food_included, internet_included)
SELECT * FROM (VALUES
  ('Cozy Single PG near COEP', 'A perfect single room PG for students near COEP.', 8000, 'Shivajinagar', 'Shivajinagar', 18.5314, 73.8446, 'RENTAL', 'https://images.pexels.com/photos/2724749/pexels-photo-2724749.jpeg', 800, 3000, 500, 4.5, '["AC", "Wi-Fi", "Laundry"]'::jsonb, 'single', true, true),
  ('Double Sharing PG Deccan', 'Spacious double sharing PG in Deccan.', 6000, 'Deccan Gymkhana', 'Deccan', 18.5158, 73.8415, 'RENTAL', 'https://images.pexels.com/photos/1743227/pexels-photo-1743227.jpeg', 600, 3500, 400, 4.0, '["Wi-Fi", "Food"]'::jsonb, 'double', true, false),
  ('Premium Flat in Viman Nagar', 'Fully furnished flat near Symbiosis.', 22000, 'Viman Nagar', 'Viman Nagar', 18.5679, 73.9143, 'RENTAL', 'https://images.pexels.com/photos/2599600/pexels-photo-2599600.jpeg', 1500, 0, 1000, 4.8, '["AC", "Wi-Fi", "Gym", "Pool"]'::jsonb, 'flat', false, false),
  ('Triple Sharing PG Kothrud', 'Budget friendly PG in Kothrud.', 5000, 'Kothrud', 'Kothrud', 18.5074, 73.8077, 'RENTAL', 'https://images.pexels.com/photos/2724748/pexels-photo-2724748.jpeg', 500, 2500, 300, 3.8, '["Wi-Fi"]'::jsonb, 'triple', false, true),
  ('Luxury PG Koregaon Park', 'High-end PG for professionals and students.', 15000, 'Koregaon Park', 'Koregaon Park', 18.5362, 73.8930, 'RENTAL', 'https://images.pexels.com/photos/279719/pexels-photo-279719.jpeg', 1000, 4000, 600, 4.7, '["AC", "Wi-Fi", "Laundry", "Food"]'::jsonb, 'single', true, true),
  ('Budget Flat in Aundh', 'Unfurnished flat in Aundh area.', 12000, 'Aundh', 'Aundh', 18.5616, 73.8043, 'RENTAL', 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg', 1200, 0, 800, 4.2, '["Parking"]'::jsonb, 'flat', false, false),
  ('Shared Flat Wakad', 'Sharing flat in Wakad near Hinjewadi.', 8500, 'Wakad', 'Wakad', 18.5987, 73.7686, 'RENTAL', 'https://images.pexels.com/photos/1648776/pexels-photo-1648776.jpeg', 800, 0, 600, 4.0, '["Wi-Fi", "Parking"]'::jsonb, 'double', false, false),
  ('Modern PG in Baner', 'Well maintained PG in Baner.', 11000, 'Baner', 'Baner', 18.5590, 73.7868, 'RENTAL', 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg', 900, 3500, 500, 4.5, '["AC", "Wi-Fi", "Laundry"]'::jsonb, 'single', true, false),
  ('2BHK Flat Hadapsar', 'Spacious 2BHK flat in Hadapsar.', 18000, 'Hadapsar', 'Hadapsar', 18.5089, 73.9259, 'RENTAL', 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg', 1300, 0, 800, 4.1, '["Security", "Parking"]'::jsonb, 'flat', false, false),
  ('Affordable PG Kondhwa', 'PG for students in Kondhwa.', 5500, 'Kondhwa', 'Kondhwa', 18.4771, 73.8860, 'RENTAL', 'https://images.pexels.com/photos/271816/pexels-photo-271816.jpeg', 600, 3000, 400, 3.5, '["Wi-Fi", "Food"]'::jsonb, 'double', true, false),
  ('Single Room Karve Nagar', 'Independent single room in Karve Nagar.', 7000, 'Karve Nagar', 'Karve Nagar', 18.4912, 73.8184, 'RENTAL', 'https://images.pexels.com/photos/1668928/pexels-photo-1668928.jpeg', 700, 0, 450, 4.0, '["Wi-Fi"]'::jsonb, 'single', false, false),
  ('Co-living Space Warje', 'Modern co-living space in Warje.', 9000, 'Warje', 'Warje', 18.4764, 73.7997, 'RENTAL', 'https://images.pexels.com/photos/276724/pexels-photo-276724.jpeg', 800, 3200, 500, 4.3, '["AC", "Wi-Fi", "Laundry", "Gym"]'::jsonb, 'double', true, true),
  ('1BHK Flat Shivajinagar', 'Perfect for couple or single student.', 16000, 'Shivajinagar', 'Shivajinagar', 18.5310, 73.8440, 'RENTAL', 'https://images.pexels.com/photos/2121121/pexels-photo-2121121.jpeg', 1000, 0, 800, 4.6, '["AC", "Parking"]'::jsonb, 'flat', false, false),
  ('Student PG Viman Nagar', 'Located very close to college.', 10500, 'Viman Nagar', 'Viman Nagar', 18.5685, 73.9150, 'RENTAL', 'https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg', 850, 3500, 550, 4.4, '["Wi-Fi", "Food", "Laundry"]'::jsonb, 'double', true, true),
  ('Studio Apartment Koregaon Park', 'Beautiful studio apartment.', 25000, 'Koregaon Park', 'Koregaon Park', 18.5360, 73.8925, 'RENTAL', 'https://images.pexels.com/photos/2635038/pexels-photo-2635038.jpeg', 1500, 0, 1000, 4.9, '["AC", "Wi-Fi", "Pool"]'::jsonb, 'flat', false, false),
  ('Triple Room PG Aundh', 'Very affordable triple room.', 4800, 'Aundh', 'Aundh', 18.5610, 73.8040, 'RENTAL', 'https://images.pexels.com/photos/280232/pexels-photo-280232.jpeg', 400, 2800, 300, 3.7, '["Wi-Fi"]'::jsonb, 'triple', true, false),
  ('2BHK Flat Baner', 'Large flat suitable for families or group of friends.', 20000, 'Baner', 'Baner', 18.5585, 73.7865, 'RENTAL', 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg', 1400, 0, 900, 4.5, '["Security", "Parking"]'::jsonb, 'flat', false, false),
  ('PG with Food Wakad', 'Excellent food quality PG.', 12000, 'Wakad', 'Wakad', 18.5990, 73.7690, 'RENTAL', 'https://images.pexels.com/photos/1080721/pexels-photo-1080721.jpeg', 800, 4000, 500, 4.2, '["Wi-Fi", "Food", "Laundry"]'::jsonb, 'single', true, false),
  ('Flat in Kothrud', 'Old but well maintained flat.', 14000, 'Kothrud', 'Kothrud', 18.5070, 73.8070, 'RENTAL', 'https://images.pexels.com/photos/2462015/pexels-photo-2462015.jpeg', 1100, 0, 700, 4.1, '["Parking"]'::jsonb, 'flat', false, false),
  ('Single PG Hadapsar', 'Close to IT park.', 9500, 'Hadapsar', 'Hadapsar', 18.5085, 73.9255, 'RENTAL', 'https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg', 900, 3500, 600, 4.3, '["AC", "Wi-Fi"]'::jsonb, 'single', false, true)
) AS v(title, description, price, address, neighbourhood, latitude, longitude, type, image_url, electricity_avg, food_avg, internet_avg, safety_score, amenities, room_type, food_included, internet_included)
WHERE NOT EXISTS (
    SELECT 1 FROM listings WHERE title = v.title
);

-- Seed some reviews
INSERT INTO reviews (listing_id, user_id, rating, comment)
SELECT l.id, NULL, v.rating, v.comment
FROM listings l
JOIN (VALUES
    ('Cozy Single PG near COEP', 5, 'Excellent place to stay, very near to college.'),
    ('Cozy Single PG near COEP', 4, 'Good amenities but a bit noisy.'),
    ('Premium Flat in Viman Nagar', 5, 'Loved the flat, perfectly located!'),
    ('Triple Sharing PG Kothrud', 3, 'Decent for the price, food could be better.'),
    ('Luxury PG Koregaon Park', 4, 'Great luxury, but slightly expensive.')
) AS v(title, rating, comment) ON l.title = v.title
WHERE NOT EXISTS (
    SELECT 1 FROM reviews r WHERE r.listing_id = l.id AND r.comment = v.comment
);
