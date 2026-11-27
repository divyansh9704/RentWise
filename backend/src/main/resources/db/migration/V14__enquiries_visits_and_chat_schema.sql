-- Migration V14: Enquiries, Visit Requests, Conversations and Native WebSocket Chat Schema

CREATE TABLE IF NOT EXISTS enquiries (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    renter_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    partner_organization_id BIGINT REFERENCES partner_organizations(id) ON DELETE SET NULL,
    move_in_date VARCHAR(50),
    message TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_enquiries_renter ON enquiries(renter_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_partner ON enquiries(partner_organization_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_listing ON enquiries(listing_id);

CREATE TABLE IF NOT EXISTS visit_requests (
    id BIGSERIAL PRIMARY KEY,
    listing_id BIGINT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    renter_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    partner_organization_id BIGINT REFERENCES partner_organizations(id) ON DELETE SET NULL,
    preferred_date VARCHAR(50) NOT NULL,
    preferred_time_slot VARCHAR(50) NOT NULL,
    notes TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'REQUESTED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_visits_renter ON visit_requests(renter_id);
CREATE INDEX IF NOT EXISTS idx_visits_partner ON visit_requests(partner_organization_id);
CREATE INDEX IF NOT EXISTS idx_visits_listing ON visit_requests(listing_id);

CREATE TABLE IF NOT EXISTS conversations (
    id VARCHAR(64) PRIMARY KEY,
    listing_id BIGINT REFERENCES listings(id) ON DELETE SET NULL,
    renter_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    partner_organization_id BIGINT REFERENCES partner_organizations(id) ON DELETE SET NULL,
    title VARCHAR(255),
    last_message_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_conv_renter ON conversations(renter_id);
CREATE INDEX IF NOT EXISTS idx_conv_partner ON conversations(partner_organization_id);

CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGSERIAL PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender_role VARCHAR(50) NOT NULL,
    message_text TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_messages_conv ON chat_messages(conversation_id, created_at ASC);
