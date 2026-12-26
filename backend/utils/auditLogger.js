
const { db } = require("../config/db");

const logAudit = async ({
  tenantId,
  userId = null,
  moduleCode = "employee",
  action,
  entityType,
  entityId = null,
  oldValues = null,
  newValues = null,
  ipAddress = null,
  connection = db
}) => {
  if (!tenantId || !action || !entityType) {
    throw new Error("Required audit log fields are missing.");
  }

  await connection.query(
    `INSERT INTO audit_logs (
      tenant_id,
      user_id,
      module_code,
      action,
      entity_type,
      entity_id,
      old_values,
      new_values,
      ip_address
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tenantId,
      userId,
      moduleCode,
      action,
      entityType,
      entityId,
      oldValues === null ? null : JSON.stringify(oldValues),
      newValues === null ? null : JSON.stringify(newValues),
      ipAddress
    ]
  );
};

module.exports = { logAudit };
