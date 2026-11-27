-- Migration V17: Support Live Chat Messages, AI Conversation Transcript, Role Column Expansion and Internal Escalations

-- 0. Expand users.role column to accommodate longer role names like ROLE_SUPPORT_SUPERVISOR
ALTER TABLE users ALTER COLUMN role TYPE VARCHAR(50);

-- 1. Extend support_tickets with AI transcript, priority, and resolution details
ALTER TABLE support_tickets 
    ADD COLUMN IF NOT EXISTS ai_transcript TEXT,
    ADD COLUMN IF NOT EXISTS priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS resolution_summary TEXT;

-- 2. Create support_messages table for persistent 2-way real-time chat between renter and agent
CREATE TABLE IF NOT EXISTS support_messages (
    id BIGSERIAL PRIMARY KEY,
    ticket_id BIGINT NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender_role VARCHAR(50) NOT NULL,
    message_text TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_support_msgs_ticket ON support_messages(ticket_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_support_msgs_sender ON support_messages(sender_id);

-- 3. Create ticket_escalations table for internal employee-to-supervisor/admin escalations
CREATE TABLE IF NOT EXISTS ticket_escalations (
    id BIGSERIAL PRIMARY KEY,
    ticket_id BIGINT NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    escalated_by_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    supervisor_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    reason TEXT NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'HIGH',
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    supervisor_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_escalations_ticket ON ticket_escalations(ticket_id);
CREATE INDEX IF NOT EXISTS idx_escalations_status ON ticket_escalations(status);
CREATE INDEX IF NOT EXISTS idx_escalations_created ON ticket_escalations(created_at DESC);
