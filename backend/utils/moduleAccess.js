
const { db } = require("../config/db");

const checkModuleAccess = async (
  tenantId,
  moduleCode,
  connection = db
) => {
  if (
    !Number.isSafeInteger(Number(tenantId)) ||
    Number(tenantId) <= 0 ||
    typeof moduleCode !== "string" ||
    !moduleCode.trim()
  ) {
    return false;
  }

  const [rows] = await connection.query(
    `SELECT is_enabled
     FROM tenant_modules
     WHERE tenant_id = ?
       AND module_code = ?
       AND is_enabled = 1
       AND (
         expires_at IS NULL
         OR expires_at > UTC_TIMESTAMP()
       )
     LIMIT 1`,
    [Number(tenantId), moduleCode.trim()]
  );

  return rows.length > 0;
};

module.exports = { checkModuleAccess };
