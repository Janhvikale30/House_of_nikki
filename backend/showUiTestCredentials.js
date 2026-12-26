const path = require("path");
const os = require("os");
const fs = require("fs");
const crypto = require("crypto");
const { execFile } = require("child_process");

require("dotenv").config({
  path: path.join(__dirname, ".env")
});

const bcrypt = require("bcryptjs");
const { db } = require("./config/db");

async function main() {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Remove only temporary UI test accounts created by this script.
    const [oldUsers] = await connection.execute(
      `SELECT id FROM users
       WHERE full_name = 'Temporary UI Test Employee'
       AND email LIKE 'ui-test-%@example.com'`
    );

    for (const user of oldUsers) {
      await connection.execute(
        "DELETE FROM user_sessions WHERE user_id = ? AND tenant_id = 1",
        [user.id]
      );

      await connection.execute(
        "DELETE FROM memberships WHERE user_id = ? AND tenant_id = 1",
        [user.id]
      );

      await connection.execute(
        "DELETE FROM users WHERE id = ?",
        [user.id]
      );
    }

    const email = `ui-test-${crypto.randomUUID()}@example.com`;
    const password = crypto.randomBytes(12).toString("hex");
    const passwordHash = await bcrypt.hash(password, 12);

    const [user] = await connection.execute(
      `INSERT INTO users
       (full_name, email, password_hash, is_platform_admin)
       VALUES (?, ?, ?, FALSE)`,
      ["Temporary UI Test Employee", email, passwordHash]
    );

    await connection.execute(
      `INSERT INTO memberships
       (tenant_id, user_id, role_id, data_scope, account_status)
       VALUES (1, ?, 2, 'SELF', 'ACTIVE')`,
      [user.insertId]
    );

    await connection.commit();

    const file = path.join(os.homedir(), "ems-ui-test-credentials.txt");

    fs.writeFileSync(
      file,
      `Email: ${email}\nPassword: ${password}\nUser ID: ${user.insertId}\n`,
      { mode: 0o600 }
    );

    console.log("Temporary UI test account ready.");
    console.log("Credentials saved in your home folder.");
    execFile("open", ["-a", "TextEdit", file]);

  } catch (error) {
    await connection.rollback();
    console.error("FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    connection.release();
    await db.end();
  }
}

main();
