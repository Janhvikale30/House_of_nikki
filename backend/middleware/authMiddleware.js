
const jwt = require("jsonwebtoken");
const { db } = require("../config/db");
const { checkModuleAccess } = require("../utils/moduleAccess");

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (
    typeof authHeader !== "string" ||
    !authHeader.startsWith("Bearer ")
  ) {
    return res.status(401).json({
      success: false,
      message: "Access denied. Please login first."
    });
  }

  if (
    typeof process.env.JWT_SECRET !== "string" ||
    process.env.JWT_SECRET.length < 32
  ) {
    console.error("JWT_SECRET is missing or too short.");

    return res.status(500).json({
      success: false,
      message: "Server authentication configuration error."
    });
  }

  let decoded;

  try {
    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing."
      });
    }

    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
        maxAge: "1d"
      }
    );

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token."
    });
  }

  const validId = (value) => {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0;
  };

  const validSessionId =
    typeof decoded?.jti === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(decoded.jti);

  if (
    !decoded ||
    typeof decoded !== "object" ||
    !validId(decoded.user_id) ||
    !validId(decoded.tenant_id) ||
    !validId(decoded.role_id) ||
    !validSessionId
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication token."
    });
  }

  const userId = Number(decoded.user_id);
  const tenantId = Number(decoded.tenant_id);
  const roleId = Number(decoded.role_id);

  try {
    const [rows] = await db.execute(
      `SELECT
         u.id AS user_id,
         u.full_name,
         u.email,
         u.is_platform_admin,
         m.tenant_id,
         m.role_id,
         m.data_scope,
         m.account_status,
         r.role_name,
         t.status AS tenant_status
       FROM users u
       INNER JOIN memberships m
         ON m.user_id = u.id
       INNER JOIN roles r
         ON r.id = m.role_id
         AND r.tenant_id = m.tenant_id
       INNER JOIN tenants t
         ON t.id = m.tenant_id
       WHERE u.id = ?
         AND m.tenant_id = ?
         AND m.role_id = ?
       LIMIT 1`,
      [userId, tenantId, roleId]
    );

    if (rows.length !== 1) {
      return res.status(401).json({
        success: false,
        message: "Your account access is no longer valid."
      });
    }

    const user = rows[0];

    if (
      user.account_status !== "ACTIVE" ||
      user.tenant_status !== "ACTIVE"
    ) {
      return res.status(403).json({
        success: false,
        message: "Your account or organization is not active."
      });
    }

    // Verify database session and reject logged-out,
    // revoked or expired sessions.
    const [sessions] = await db.execute(
      `SELECT id
       FROM user_sessions
       WHERE session_id = ?
         AND tenant_id = ?
         AND user_id = ?
         AND logout_at IS NULL
         AND revoked_at IS NULL
         AND expires_at > UTC_TIMESTAMP(3)
       LIMIT 1`,
      [decoded.jti, tenantId, userId]
    );

    if (sessions.length !== 1) {
      return res.status(401).json({
        success: false,
        message: "Your session is no longer active. Please login again."
      });
    }

    // Update session activity timestamp.
    await db.execute(
      `UPDATE user_sessions
       SET last_activity_at = UTC_TIMESTAMP(3)
       WHERE session_id = ?
         AND tenant_id = ?
         AND user_id = ?
         AND logout_at IS NULL
         AND revoked_at IS NULL`,
      [decoded.jti, tenantId, userId]
    );

    const moduleEnabled = await checkModuleAccess(
      tenantId,
      "employee"
    );

    if (!moduleEnabled) {
      return res.status(403).json({
        success: false,
        message: "Employee Management is not enabled or has expired."
      });
    }

    req.user = {
      id: user.user_id,
      user_id: user.user_id,
      full_name: user.full_name,
      email: user.email,
      tenant_id: user.tenant_id,
      role_id: user.role_id,
      role: user.role_name,
      role_name: user.role_name,
      data_scope: user.data_scope,
      is_platform_admin: Boolean(user.is_platform_admin),
      session_id: decoded.jti
    };

    return next();

  } catch (error) {
    console.error("Authentication Database Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify account access."
    });
  }
};

const verifyAdmin = (req, res, next) => {
  if (
    !req.user ||
    req.user.role_name !== "Administrator"
  ) {
    return res.status(403).json({
      success: false,
      message: "Access denied. Administrator permission required."
    });
  }

  return next();
};

module.exports = {
  verifyToken,
  verifyAdmin
};
