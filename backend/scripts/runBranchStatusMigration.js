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

    const file = path.join(
      __dirname,
      "../../database/migrations/003_add_branch_status.sql"
    );

    await connection.query(fs.readFileSync(file, "utf8"));

    console.log("Branch status migration completed successfully.");
  } catch (error) {
    console.error("Branch migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
})();
