const { db } = require("../config/db");

const getMySessions = async (req, res) => {
  try {
    const { tenant_id, user_id, session_id } = req.user || {};

    if (!tenant_id || !user_id || !session_id) {
      return res.status(401).json({
        success: false,
        message: "Invalid session. Please login again."
      });
    }

    const [sessions] = await db.execute(
      `SELECT
         session_id,
         device_name,
         browser_name,
         operating_system,
         ip_address,
         login_at,
         last_activity_at,
         expires_at,
         logout_at,
         revoked_at,
         logout_reason,
         login_location_permission,

         CASE
           WHEN login_location_permission = 'GRANTED'
           THEN login_latitude
           ELSE NULL
         END AS login_latitude,

         CASE
           WHEN login_location_permission = 'GRANTED'
           THEN login_longitude
           ELSE NULL
         END AS login_longitude,

         CASE
           WHEN login_location_permission = 'GRANTED'
           THEN login_location_accuracy
           ELSE NULL
         END AS login_accuracy,

         CASE
           WHEN session_id = ? THEN 1
           ELSE 0
         END AS is_current,

         CASE
           WHEN logout_at IS NULL
            AND revoked_at IS NULL
            AND expires_at > UTC_TIMESTAMP(3)
           THEN 1
           ELSE 0
         END AS is_active

       FROM user_sessions
       WHERE tenant_id = ?
         AND user_id = ?
       ORDER BY login_at DESC
       LIMIT 50`,
      [session_id, tenant_id, user_id]
    );

    return res.status(200).json({
      success: true,
      message: "Session history retrieved successfully.",
      count: sessions.length,
      sessions
    });

  } catch (error) {
    console.error("Get My Sessions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve session history."
    });
  }
};

module.exports = {
  getMySessions
};
