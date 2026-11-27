-- Migration V18: Support System Overhaul - Ratings, Complaints, Incidents, Idempotency & Message Deduplication

-- 1. Extend support_tickets with idempotency_key, satisfaction_score, reopened_at, closed_at
ALTER TABLE support_tickets
    ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(64),
    ADD COLUMN IF NOT EXISTS satisfaction_score INTEGER,
    ADD COLUMN IF NOT EXISTS reopened_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS closed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_tickets_renter_status ON support_tickets(renter_id, status);
CREATE INDEX IF NOT EXISTS idx_tickets_idempotency ON support_tickets(idempotency_key);

-- 2. Extend support_messages with client_message_id for message deduplication
ALTER TABLE support_messages
    ADD COLUMN IF NOT EXISTS client_message_id VARCHAR(64);

CREATE INDEX IF NOT EXISTS idx_support_msgs_client_id ON support_messages(ticket_id, client_message_id);

-- 3. Create support_ratings table for smiley-based feedback (1 to 5)
CREATE TABLE IF NOT EXISTS support_ratings (
    id BIGSERIAL PRIMARY KEY,
    ticket_id BIGINT NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    renter_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    agent_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    score INTEGER NOT NULL CHECK (score BETWEEN 1 AND 5),
    feedback TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_ticket_rating UNIQUE (ticket_id)
);

CREATE INDEX IF NOT EXISTS idx_ratings_ticket ON support_ratings(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ratings_agent ON support_ratings(agent_id);
CREATE INDEX IF NOT EXISTS idx_ratings_renter ON support_ratings(renter_id);

-- 4. Create support_complaints table for dedicated renter complaints
CREATE TABLE IF NOT EXISTS support_complaints (
    id BIGSERIAL PRIMARY KEY,
    complaint_reference VARCHAR(32) NOT NULL UNIQUE,
    renter_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    target_type VARCHAR(50) NOT NULL DEFAULT 'SERVICE',
    target_id VARCHAR(100),
    related_ticket_id BIGINT REFERENCES support_tickets(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
    supervisor_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    investigation_notes TEXT,
    resolution_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_complaints_renter ON support_complaints(renter_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON support_complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_supervisor ON support_complaints(supervisor_id);

-- 5. Create incident_reports table for customer and staff conduct escalation to Admin
CREATE TABLE IF NOT EXISTS incident_reports (
    id BIGSERIAL PRIMARY KEY,
    incident_reference VARCHAR(32) NOT NULL UNIQUE,
    incident_type VARCHAR(50) NOT NULL, -- CUSTOMER_CONDUCT, STAFF_MISCONDUCT, PARTNER_MISCONDUCT, PLATFORM_AI_FAILURE
    reported_by_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    related_ticket_id BIGINT REFERENCES support_tickets(id) ON DELETE SET NULL,
    related_complaint_id BIGINT REFERENCES support_complaints(id) ON DELETE SET NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    reason TEXT NOT NULL,
    evidence TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'REPORTED', -- REPORTED, UNDER_ADMIN_REVIEW, ACTION_TAKEN, DISMISSED
    admin_notes TEXT,
    admin_action VARCHAR(50) DEFAULT 'NO_ACTION', -- NO_ACTION, INTERNAL_WARNING, FORMAL_ACCOUNT_WARNING, TEMPORARY_RESTRICTION, SUSPENSION, DEACTIVATION
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_incidents_status ON incident_reports(status);
CREATE INDEX IF NOT EXISTS idx_incidents_type ON incident_reports(incident_type);
CREATE INDEX IF NOT EXISTS idx_incidents_subject ON incident_reports(subject_user_id);
