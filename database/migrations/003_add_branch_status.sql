ALTER TABLE branches
ADD COLUMN status ENUM('ACTIVE', 'INACTIVE')
NOT NULL DEFAULT 'ACTIVE'
AFTER address;

CREATE INDEX idx_branches_tenant_status
ON branches (tenant_id, status);
