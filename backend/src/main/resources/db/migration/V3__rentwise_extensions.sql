-- RentWise extensions
ALTER TABLE listings ADD COLUMN IF NOT EXISTS electricity_avg NUMERIC(10,2);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS food_avg NUMERIC(10,2);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS internet_avg NUMERIC(10,2);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS safety_score NUMERIC(3,1);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS amenities JSONB DEFAULT '[]';
ALTER TABLE listings ADD COLUMN IF NOT EXISTS room_type VARCHAR(50);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS food_included BOOLEAN DEFAULT FALSE;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS internet_included BOOLEAN DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS reviews (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reviews_listing ON reviews(listing_id);

CREATE TABLE IF NOT EXISTS search_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) DEFAULT 'My Preferences',
    budget NUMERIC(10,2),
    college_address TEXT,
    college_lat NUMERIC(10,7),
    college_lng NUMERIC(10,7),
    max_distance_km NUMERIC(5,1),
    food_preference VARCHAR(50),
    amenities JSONB DEFAULT '[]',
    room_type VARCHAR(50),
    transport_mode VARCHAR(50) DEFAULT 'bus',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_search_profiles_user ON search_profiles(user_id);

CREATE TABLE IF NOT EXISTS transport_costs (
    id BIGSERIAL PRIMARY KEY,
    mode VARCHAR(50) UNIQUE NOT NULL,
    cost_per_km NUMERIC(6,2) NOT NULL,
    label VARCHAR(100)
);
INSERT INTO transport_costs (mode, cost_per_km, label) VALUES
    ('walk', 0, 'Walking'),
    ('bike', 1.5, 'Bike/Scooter'),
    ('bus', 2.0, 'Bus'),
    ('metro', 3.0, 'Metro'),
    ('cab', 12.0, 'Cab/Auto')
ON CONFLICT (mode) DO NOTHING;

CREATE TABLE IF NOT EXISTS review_summaries (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    review_hash VARCHAR(64) NOT NULL,
    summary_json JSONB NOT NULL,
    model_used VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(listing_id, review_hash)
);

CREATE TABLE IF NOT EXISTS suitability_scores (
    id BIGSERIAL PRIMARY KEY,
    profile_hash VARCHAR(64) NOT NULL,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    score NUMERIC(5,2),
    breakdown JSONB,
    explanation TEXT,
    model_used VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(profile_hash, listing_id)
);

CREATE TABLE IF NOT EXISTS distance_cache (
    id BIGSERIAL PRIMARY KEY,
    origin_lat NUMERIC(10,7) NOT NULL,
    origin_lng NUMERIC(10,7) NOT NULL,
    dest_lat NUMERIC(10,7) NOT NULL,
    dest_lng NUMERIC(10,7) NOT NULL,
    transport_mode VARCHAR(50) NOT NULL,
    distance_km NUMERIC(8,2),
    duration_min NUMERIC(8,2),
    source VARCHAR(20) DEFAULT 'ors',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(origin_lat, origin_lng, dest_lat, dest_lng, transport_mode)
);
