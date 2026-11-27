-- Migration V19: Support Soft Deletion, Complaint Lifecycle and Audit Visibility

-- 1. Soft deletion flags on support_tickets
ALTER TABLE support_tickets
    ADD COLUMN IF NOT EXISTS hidden_by_renter BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS hidden_by_renter_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS hidden_by_employee BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS hidden_by_employee_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS archived_by_supervisor BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS archived_by_supervisor_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_tickets_soft_delete ON support_tickets(hidden_by_renter, hidden_by_employee, archived_by_supervisor);

-- 2. Soft deletion flags on support_complaints
ALTER TABLE support_complaints
    ADD COLUMN IF NOT EXISTS hidden_by_renter BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS hidden_by_renter_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS archived_by_supervisor BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS archived_by_supervisor_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS renter_visible_update TEXT;

CREATE INDEX IF NOT EXISTS idx_complaints_soft_delete ON support_complaints(hidden_by_renter, archived_by_supervisor);
