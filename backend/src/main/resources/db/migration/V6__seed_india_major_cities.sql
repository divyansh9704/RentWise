-- V6: Seed listings across major Indian rental hubs (Bangalore, Mumbai, Delhi/Gurgaon, Hyderabad, Chennai)

INSERT INTO listings (
    title, description, address, neighbourhood, price, bedrooms, bathrooms, sqft,
    type, latitude, longitude, source, external_id, image_url,
    electricity_avg, food_avg, internet_avg, safety_score, amenities, room_type,
    food_included, internet_included
)
SELECT * FROM (VALUES
    -- BENGALURU
    ('Luxury 1BHK Studio in Koramangala 4th Block', 'Modern fully furnished studio with high-speed WiFi, power backup, and modern kitchen. Walk to Sony World Signal & tech parks.', '4th Block, Koramangala, Bengaluru', 'Koramangala', 18000.00, 1, 1.0, 550, 'RENTAL', 12.9352, 77.6245, 'rentiq', 'blr-kor-01', 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg', 800.00, 4500.00, 600.00, 4.8, '["Wi-Fi", "AC", "Power Backup", "Gym", "CCTV"]'::jsonb, 'single', false, true),
    ('Premium 2BHK Flat in Indiranagar 100ft Road', 'Spacious 2BHK near metro station, 100ft Road cafes, and shopping. Gated society with 24/7 security & covered parking.', '100 Feet Rd, Indiranagar, Bengaluru', 'Indiranagar', 32000.00, 2, 2.0, 1100, 'RENTAL', 12.9784, 77.6408, 'rentiq', 'blr-ind-02', 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg', 1200.00, 5000.00, 700.00, 4.9, '["Wi-Fi", "AC", "Security", "Lift", "Parking"]'::jsonb, 'flat', false, false),
    ('Zolo Co-living Single Room in HSR Sector 2', 'Managed student & techie PG with 3 times food, daily housekeeping, biometric access, and community lounge.', 'Sector 2, HSR Layout, Bengaluru', 'HSR Layout', 14000.00, 1, 1.0, 300, 'RENTAL', 12.9121, 77.6446, 'rentiq', 'blr-hsr-03', 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg', 0.00, 0.00, 0.00, 4.7, '["Wi-Fi", "Food Included", "Daily Housekeeping", "Laundry", "Gaming Zone"]'::jsonb, 'single', true, true),
    ('Executive 3BHK Apartment in Whitefield ITPL', 'Walk to ITPL and Prestige Shantiniketan. Swimming pool, club house, supermarket inside campus.', 'ITPB Main Rd, Whitefield, Bengaluru', 'Whitefield', 45000.00, 3, 3.0, 1650, 'RENTAL', 12.9698, 77.7499, 'rentiq', 'blr-wtf-04', 'https://images.pexels.com/photos/1571458/pexels-photo-1571458.jpeg', 1500.00, 6000.00, 800.00, 4.6, '["Swimming Pool", "Gym", "Clubhouse", "24/7 Power", "Tennis Court"]'::jsonb, 'flat', false, false),

    -- MUMBAI
    ('Cozy 1RK Studio in Andheri West near Metro', 'Compact and vibrant 1RK close to DN Nagar Metro Station and Lokhandwala market. Semi-furnished with AC.', 'Lokhandwala, Andheri West, Mumbai', 'Andheri West', 22000.00, 1, 1.0, 350, 'RENTAL', 19.1363, 72.8277, 'rentiq', 'mum-and-01', 'https://images.pexels.com/photos/276724/pexels-photo-276724.jpeg', 1000.00, 4500.00, 500.00, 4.5, '["AC", "Wi-Fi", "Gas Pipeline", "Security"]'::jsonb, 'single', false, false),
    ('Sea Breeze 2BHK Apartment in Bandra West', 'Boutique apartment in prime Bandra West, walking distance to Carter Road and Hill Road cafes.', 'Pali Hill, Bandra West, Mumbai', 'Bandra West', 65000.00, 2, 2.0, 950, 'RENTAL', 19.0596, 72.8295, 'rentiq', 'mum-ban-02', 'https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg', 1800.00, 7000.00, 800.00, 4.9, '["Sea View", "AC", "Modular Kitchen", "Concierge"]'::jsonb, 'flat', false, true),
    ('Lake View 1BHK in Hiranandani Powai', 'Modern high-rise flat in prestigious Hiranandani Gardens, close to IIT Bombay and Powai Lake promenade.', 'Hiranandani Gardens, Powai, Mumbai', 'Powai', 38000.00, 1, 1.0, 600, 'RENTAL', 19.1176, 72.9060, 'rentiq', 'mum-pow-03', 'https://images.pexels.com/photos/279719/pexels-photo-279719.jpeg', 1200.00, 5000.00, 600.00, 4.8, '["Gym", "Clubhouse", "24/7 Security", "Garden", "Wi-Fi"]'::jsonb, 'flat', false, false),

    -- DELHI / GURGAON (NCR)
    ('Heritage 1BHK Terrace Flat in Hauz Khas Village', 'Stunning lake view apartment in trendy Hauz Khas Village with rooftop deck, private kitchen and artistic decor.', 'Hauz Khas Village, New Delhi', 'Hauz Khas', 26000.00, 1, 1.0, 650, 'RENTAL', 28.5494, 77.2001, 'rentiq', 'del-hkv-01', 'https://images.pexels.com/photos/2635038/pexels-photo-2635038.jpeg', 1100.00, 4500.00, 600.00, 4.6, '["Lake View", "Rooftop", "AC", "Wi-Fi", "Fully Furnished"]'::jsonb, 'single', false, true),
    ('Corporate 2BHK in DLF Phase 2 Cyber City Gurgaon', 'Walk to DLF Cyber Hub and Rapid Metro. Luxury interiors, Italian marble flooring, and assigned basement parking.', 'DLF Phase 2, Cyber City, Gurugram', 'DLF Cyber City', 42000.00, 2, 2.0, 1250, 'RENTAL', 28.4950, 77.0895, 'rentiq', 'gur-dlf-02', 'https://images.pexels.com/photos/1571463/pexels-photo-1571463.jpeg', 1600.00, 5500.00, 750.00, 4.8, '["Walk to Metro", "AC", "Modular Kitchen", "Power Backup", "Gym"]'::jsonb, 'flat', false, false),
    ('Stanza Living PG for Techies in Sector 56 Gurgaon', 'Fully managed youth living with gourmet dining, high speed fiber internet, laundry and community events.', 'Sector 56, Golf Course Extension Rd, Gurugram', 'Sector 56 Gurgaon', 16500.00, 1, 1.0, 320, 'RENTAL', 28.4285, 77.1005, 'rentiq', 'gur-s56-03', 'https://images.pexels.com/photos/271618/pexels-photo-271618.jpeg', 0.00, 0.00, 0.00, 4.7, '["Meals Included", "High Speed WiFi", "Daily Cleaning", "Gym", "Gaming"]'::jsonb, 'single', true, true),

    -- HYDERABAD
    ('Smart 2BHK Flat in Hitec City Mindspace', 'Next to Raheja Mindspace and Cyber Towers. Smart automation, high ceiling, modular kitchen and high-speed elevator.', 'Hitec City, Hyderabad', 'Hitec City', 28000.00, 2, 2.0, 1200, 'RENTAL', 17.4435, 78.3772, 'rentiq', 'hyd-htc-01', 'https://images.pexels.com/photos/2082087/pexels-photo-2082087.jpeg', 1000.00, 4500.00, 600.00, 4.8, '["Walk to Cyber Towers", "AC", "Power Backup", "Security", "Gym"]'::jsonb, 'flat', false, false),
    ('Gated Community 3BHK in Gachibowli Financial District', 'Upscale high-rise near Microsoft & Amazon campus. Swimming pool, badminton court, crèche, and organic store inside.', 'Financial District, Gachibowli, Hyderabad', 'Gachibowli', 48000.00, 3, 3.0, 1800, 'RENTAL', 17.4401, 78.3489, 'rentiq', 'hyd-gac-02', 'https://images.pexels.com/photos/1571470/pexels-photo-1571470.jpeg', 1400.00, 6000.00, 800.00, 4.9, '["Clubhouse", "Swimming Pool", "Badminton", "Gated Security", "EV Charging"]'::jsonb, 'flat', false, false),

    -- CHENNAI
    ('Sea Facing 2BHK Apartment in OMR Thoraipakkam', 'Panoramic sea breeze apartment on OMR IT Corridor. Close to TIDEL Park, restaurants, and top colleges.', 'OMR, Thoraipakkam, Chennai', 'OMR', 24000.00, 2, 2.0, 1050, 'RENTAL', 12.9348, 80.2312, 'rentiq', 'chn-omr-01', 'https://images.pexels.com/photos/1457847/pexels-photo-1457847.jpeg', 1100.00, 4200.00, 500.00, 4.6, '["Sea Breeze", "AC", "Lift", "Covered Parking", "24/7 Security"]'::jsonb, 'flat', false, false)
) AS v (
    title, description, address, neighbourhood, price, bedrooms, bathrooms, sqft,
    type, latitude, longitude, source, external_id, image_url,
    electricity_avg, food_avg, internet_avg, safety_score, amenities, room_type,
    food_included, internet_included
)
WHERE NOT EXISTS (
    SELECT 1 FROM listings WHERE listings.external_id = v.external_id
);