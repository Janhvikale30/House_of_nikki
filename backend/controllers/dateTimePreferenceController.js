
const { db } = require("../config/db");

const DEFAULTS = {
  timezone: "Asia/Kolkata",
  time_format: "24H",
  date_format: "DD/MM/YYYY"
};

function validTimezone(value) {
  if (typeof value !== "string" || value.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

async function getPreferences(req, res) {
  try {
    const [rows] = await db.execute(
      `SELECT timezone, time_format, date_format
       FROM user_datetime_preferences
       WHERE tenant_id = ? AND user_id = ? LIMIT 1`,
      [req.user.tenant_id, req.user.user_id]
    );

    return res.json({
      success: true,
      preferences: rows[0] || DEFAULTS
    });
  } catch (error) {
    console.error("Date/time preferences read error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load date and time preferences."
    });
  }
}

async function updatePreferences(req, res) {
  const { timezone, time_format, date_format } = req.body || {};

  if (!validTimezone(timezone)) {
    return res.status(400).json({ success: false, message: "Select a valid timezone." });
  }
  if (!["12H", "24H"].includes(time_format)) {
    return res.status(400).json({ success: false, message: "Select a valid time format." });
  }
  if (!["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].includes(date_format)) {
    return res.status(400).json({ success: false, message: "Select a valid date format." });
  }

  try {
    await db.execute(
      `INSERT INTO user_datetime_preferences
        (tenant_id, user_id, timezone, time_format, date_format)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        timezone = VALUES(timezone),
        time_format = VALUES(time_format),
        date_format = VALUES(date_format)`,
      [req.user.tenant_id, req.user.user_id, timezone, time_format, date_format]
    );

    return res.json({
      success: true,
      message: "Date and time preferences saved.",
      preferences: { timezone, time_format, date_format }
    });
  } catch (error) {
    console.error("Date/time preferences update error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save date and time preferences."
    });
  }
}

module.exports = { getPreferences, updatePreferences };
