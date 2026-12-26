
const { db } = require("../config/db");

const logoutUser = async (req, res) => {
  try {
    if (
      !req.user ||
      !req.user.session_id ||
      !req.user.tenant_id ||
      !req.user.user_id
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid session. Please login again."
      });
    }

    const [result] = await db.execute(
      `UPDATE user_sessions
       SET
         logout_at = UTC_TIMESTAMP(3),
         last_activity_at = UTC_TIMESTAMP(3),
         logout_reason = 'USER_LOGOUT'
       WHERE session_id = ?
         AND tenant_id = ?
         AND user_id = ?
         AND logout_at IS NULL
         AND revoked_at IS NULL`,
      [
        req.user.session_id,
        req.user.tenant_id,
        req.user.user_id
      ]
    );

    if (result.affectedRows !== 1) {
      return res.status(401).json({
        success: false,
        message: "Session is already closed or invalid."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Logout successful."
    });

  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to logout. Please try again."
    });
  }
};

module.exports = { logoutUser };
