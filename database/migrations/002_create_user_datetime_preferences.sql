
CREATE TABLE IF NOT EXISTS user_datetime_preferences (
  tenant_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
  time_format ENUM('12H','24H') NOT NULL DEFAULT '24H',
  date_format ENUM('DD/MM/YYYY','MM/DD/YYYY','YYYY-MM-DD') NOT NULL DEFAULT 'DD/MM/YYYY',
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (tenant_id, user_id),
  CONSTRAINT fk_datetime_preferences_membership
    FOREIGN KEY (tenant_id, user_id)
    REFERENCES memberships(tenant_id, user_id)
    ON DELETE CASCADE
);
