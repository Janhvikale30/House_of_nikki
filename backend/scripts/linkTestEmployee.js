const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const readline = require("readline");
require("dotenv").config();

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(resolve => rl.question(q, resolve));

(async () => {
  let connection;
  try {
    const password = await ask("Aarav test password (minimum 12 characters): ");
    const confirm = await ask("Confirm password: ");
    if (password.length < 12 || password !== confirm) throw new Error("Password mismatch or too short.");

    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    await connection.beginTransaction();

    const [employees] = await connection.execute(
      "SELECT id, full_name, user_id FROM employees WHERE tenant_id=1 AND employee_code=? FOR UPDATE",
      ["HN-TEST-001"]
    );
    if (employees.length !== 1 || employees[0].user_id !== null) throw new Error("Employee missing or already linked.");

    const [roles] = await connection.execute(
      "SELECT id FROM roles WHERE tenant_id=1 AND role_name='Employee' LIMIT 1"
    );
    if (!roles.length) throw new Error("Employee role missing.");

    const email = "aarav.sharma.test@example.com";
    const [existing] = await connection.execute("SELECT id FROM users WHERE email=?", [email]);
    if (existing.length) throw new Error("Email already exists.");

    const hash = await bcrypt.hash(password, 12);
    const [user] = await connection.execute(
      "INSERT INTO users (full_name,email,password_hash) VALUES (?,?,?)",
      [employees[0].full_name, email, hash]
    );

    await connection.execute(
      "INSERT INTO memberships (tenant_id,user_id,role_id,data_scope,account_status) VALUES (1,?,?,'SELF','ACTIVE')",
      [user.insertId, roles[0].id]
    );

    const [updated] = await connection.execute(
      "UPDATE employees SET user_id=? WHERE id=? AND tenant_id=1 AND user_id IS NULL",
      [user.insertId, employees[0].id]
    );
    if (updated.affectedRows !== 1) throw new Error("Employee link failed.");

    await connection.commit();
    console.log("\nSUCCESS: Aarav account created and linked.");
    console.log("Login email:", email);
  } catch (error) {
    if (connection) await connection.rollback();
    console.error("\nFAILED:", error.message);
  } finally {
    if (connection) await connection.end();
    rl.close();
  }
})();
