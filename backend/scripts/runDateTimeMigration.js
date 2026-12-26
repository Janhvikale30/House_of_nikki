
const fs = require("fs");
const path = require("path");
require("dotenv").config();
const mysql = require("mysql2/promise");

(async () => {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      timezone: "Z",
      allowPublicKeyRetrieval: true
    });
    const file = path.join(__dirname, "../../database/migrations/002_create_user_datetime_preferences.sql");
    await connection.query(fs.readFileSync(file, "utf8"));
    console.log("Date/time preferences migration completed successfully.");
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
})();
