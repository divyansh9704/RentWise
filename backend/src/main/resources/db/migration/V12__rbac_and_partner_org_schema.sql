-- V12__rbac_and_partner_org_schema.sql
-- Additive migration for Shared Identity, RBAC, Partner Organizations, and Memberships

-- 1. Add legacy role column (required by backfill below and seed insert) plus status/invalidation tracking
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS roles_invalidated_before TIMESTAMP WITH TIME ZONE;

-- 2. Create user_roles join table
CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_name VARCHAR(50) NOT NULL,
    PRIMARY KEY (user_id, role_name)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(user_id);

-- 3. Explicit safe backfill for existing users into user_roles
INSERT INTO user_roles (user_id, role_name)
SELECT id, 
       CASE 
           WHEN UPPER(TRIM(role)) = 'USER' THEN 'ROLE_RENTER'
           WHEN UPPER(TRIM(role)) LIKE 'ROLE_%' THEN UPPER(TRIM(role))
           ELSE 'ROLE_' || UPPER(TRIM(role))
       END
FROM users
WHERE role IS NOT NULL AND TRIM(role) <> ''
ON CONFLICT (user_id, role_name) DO NOTHING;

INSERT INTO user_roles (user_id, role_name)
SELECT id, 'ROLE_RENTER'
FROM users
WHERE role IS NULL OR TRIM(role) = ''
ON CONFLICT (user_id, role_name) DO NOTHING;

-- 4. Seed initial Platform Administrator account (admin@rentwise.in / Password123!)
INSERT INTO users (name, email, password_hash, role, is_active, created_at)
VALUES ('RentWise Administrator', 'admin@rentwise.in', '$2a$10$KdbXeSXpfyRbhJjrPgOsT.HKsRIIqw1X.Z3XV3JgKXzElyE4axfWu', 'ADMIN', TRUE, CURRENT_TIMESTAMP)
ON CONFLICT (email) DO NOTHING;

INSERT INTO user_roles (user_id, role_name)
SELECT id, 'ROLE_ADMIN' FROM users WHERE email = 'admin@rentwise.in'
ON CONFLICT (user_id, role_name) DO NOTHING;

INSERT INTO user_roles (user_id, role_name)
SELECT id, 'ROLE_SUPER_ADMIN' FROM users WHERE email = 'admin@rentwise.in'
ON CONFLICT (user_id, role_name) DO NOTHING;

-- 5. Create partner_organizations table
CREATE TABLE IF NOT EXISTS partner_organizations (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    business_type VARCHAR(50) NOT NULL,
    gst_pan_encrypted VARCHAR(255),
    operating_cities VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(50),
    contact_email VARCHAR(255),
    verification_status VARCHAR(50) NOT NULL DEFAULT 'PENDING_APPROVAL',
    admin_notes TEXT,
    reviewed_by BIGINT REFERENCES users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_by_user_id BIGINT NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_partner_org_status ON partner_organizations(verification_status);

-- 6. Create partner_memberships table (multi-member organization support)
CREATE TABLE IF NOT EXISTS partner_memberships (
    id BIGSERIAL PRIMARY KEY,
    organization_id BIGINT NOT NULL REFERENCES partner_organizations(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    member_role VARCHAR(50) NOT NULL,
    permissions VARCHAR(255) NOT NULL DEFAULT 'CREATE_LISTINGS,EDIT_LISTINGS,VIEW_FINANCES,MANAGE_MEMBERS',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_partner_membership UNIQUE (organization_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_partner_mem_user ON partner_memberships(user_id);
