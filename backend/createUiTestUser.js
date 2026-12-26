require("dotenv").config({
  path: require("path").join(__dirname, ".env")
});

const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { db } = require("./config/db");

async function main() {
  const email = `ui-test-${crypto.randomUUID()}@example.com`;
  const password = crypto.randomBytes(9).toString("hex");
  const passwordHash = await bcrypt.hash(password, 12);

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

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

    console.log("\nTEMPORARY UI TEST ACCOUNT CREATED");
    console.log("Email:", email);
    console.log("Password:", password);
    console.log("User ID:", user.insertId);

  } catch (error) {
    await connection.rollback();
    console.error("ACCOUNT CREATION FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    connection.release();
    await db.end();
  }
}

main();
