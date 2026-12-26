CREATE TABLE user_sessions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    session_id CHAR(36) NOT NULL UNIQUE,
    tenant_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,

    ip_address VARCHAR(45),
    user_agent TEXT,
    device_name VARCHAR(150),
    browser_name VARCHAR(100),
    operating_system VARCHAR(100),

    login_at DATETIME(3) NOT NULL,
    last_activity_at DATETIME(3) NOT NULL,
    expires_at DATETIME(3) NOT NULL,

    logout_at DATETIME(3),
    revoked_at DATETIME(3),

    logout_reason ENUM(
        'USER_LOGOUT',
        'SESSION_EXPIRED',
        'ADMIN_REVOKED',
        'SECURITY_REVOKED'
    ) DEFAULT NULL,

    login_location_permission ENUM(
        'GRANTED',
        'DENIED',
        'NOT_ASKED'
    ) NOT NULL DEFAULT 'NOT_ASKED',

    login_latitude DECIMAL(10,7),
    login_longitude DECIMAL(10,7),
    login_location_accuracy DECIMAL(10,2),

    logout_latitude DECIMAL(10,7),
    logout_longitude DECIMAL(10,7),
    logout_location_accuracy DECIMAL(10,2),

    revoked_by BIGINT UNSIGNED,
    created_at DATETIME(3) NOT NULL,

    INDEX idx_sessions_tenant_user (tenant_id, user_id, login_at),
    INDEX idx_sessions_active (tenant_id, user_id, logout_at, revoked_at),
    INDEX idx_sessions_expiry (expires_at),

    CONSTRAINT fk_sessions_membership
        FOREIGN KEY (tenant_id, user_id)
        REFERENCES memberships (tenant_id, user_id),

    CONSTRAINT fk_sessions_revoked_by
        FOREIGN KEY (tenant_id, revoked_by)
        REFERENCES memberships (tenant_id, user_id)
);
