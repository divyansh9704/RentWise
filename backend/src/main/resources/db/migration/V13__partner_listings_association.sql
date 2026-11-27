-- V13__partner_listings_association.sql
-- Additive migration for Partner Listings Management and Publication Lifecycle

ALTER TABLE listings ADD COLUMN IF NOT EXISTS partner_organization_id BIGINT REFERENCES partner_organizations(id);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS publication_status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE listings ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS deposit_amount NUMERIC(12, 2);

CREATE INDEX IF NOT EXISTS idx_listings_publication_status ON listings(publication_status);
CREATE INDEX IF NOT EXISTS idx_listings_partner_org ON listings(partner_organization_id);

-- Ensure all existing 178 listings remain active and visible to renters
UPDATE listings SET publication_status = 'ACTIVE' WHERE publication_status IS NULL OR publication_status = '';
