-- ==============================================================================
-- Flyway Migration V16: Immutable Audit Logs and Algorithm Evaluation Runs
-- Part of RentWise Master Expansion (Phases 6 & 8)
-- ==============================================================================

-- 1. Immutable Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    actor_email VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(100),
    details JSONB,
    ip_address VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- 2. Algorithm Evaluation Runs Table (for Academic Evaluation Lab)
CREATE TABLE IF NOT EXISTS evaluation_runs (
    id BIGSERIAL PRIMARY KEY,
    run_name VARCHAR(255) NOT NULL,
    algorithm_a VARCHAR(100) NOT NULL DEFAULT 'MCDA_BASELINE',
    algorithm_b VARCHAR(100) NOT NULL DEFAULT 'PARETO_TOPSIS',
    sample_size INTEGER NOT NULL DEFAULT 100,
    seed INTEGER NOT NULL DEFAULT 42,
    metrics JSONB NOT NULL,
    created_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_evaluation_runs_created_at ON evaluation_runs(created_at DESC);
