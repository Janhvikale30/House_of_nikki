const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { db } = require("./config/db");

const BASE_URL = "http://localhost:5001/api";

const run = async () => {
  const uniqueId = crypto.randomUUID();
  const email = `session-test-${uniqueId}@example.com`;
  const password = crypto.randomBytes(24).toString("hex");
  const fullName = "Temporary Session Test";

  let userId = null;
  let token = null;
  let connection = null;

  const check = (condition, message) => {
    if (!condition) throw new Error(message);
    console.log(`PASS: ${message}`);
  };

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const passwordHash = await bcrypt.hash(password, 12);

    const [userResult] = await connection.execute(
      `INSERT INTO users
       (full_name, email, password_hash, is_platform_admin)
       VALUES (?, ?, ?, FALSE)`,
      [fullName, email, passwordHash]
    );

    userId = userResult.insertId;

    await connection.execute(
      `INSERT INTO memberships
       (tenant_id, user_id, role_id, data_scope, account_status)
       VALUES (1, ?, 2, 'SELF', 'ACTIVE')`,
      [userId]
    );

    await connection.commit();
    console.log("Temporary test membership created.");

    const loginResponse = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const loginData = await loginResponse.json();

    check(
      loginResponse.status === 200 && loginData.success && loginData.token,
      "Login creates an authenticated session."
    );

    token = loginData.token;

    const sessionResponse = await fetch(`${BASE_URL}/auth/sessions`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const sessionData = await sessionResponse.json();

    console.log("SESSION API HTTP STATUS:", sessionResponse.status);
    console.log("SESSION API RESPONSE:", JSON.stringify(sessionData, null, 2));

    check(
      sessionResponse.status === 200 && sessionData.success,
      "Authenticated session history endpoint works."
    );

    const currentSession = sessionData.sessions.find(
      (session) => session.is_current === 1 || session.is_current === true
    );

    check(
      Boolean(currentSession),
      "Current session appears in session history."
    );

    check(
      currentSession.is_active === 1 || currentSession.is_active === true,
      "New session is marked active."
    );

    const logoutResponse = await fetch(`${BASE_URL}/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    });

    const logoutData = await logoutResponse.json();

    check(
      logoutResponse.status === 200 && logoutData.success,
      "Logout successfully closes the session."
    );

    const afterLogoutResponse = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    check(
      afterLogoutResponse.status === 401,
      "Logged-out token is rejected by authentication middleware."
    );

    console.log("\nAll session flow tests passed.");

  } catch (error) {
    console.error("\nSESSION TEST FAILED:", error.message);
    process.exitCode = 1;

  } finally {
    if (connection) {
      connection.release();
    }

    if (userId !== null) {
      let cleanupConnection;

      try {
        cleanupConnection = await db.getConnection();
        await cleanupConnection.beginTransaction();

        await cleanupConnection.execute(
          "DELETE FROM user_sessions WHERE user_id = ? AND tenant_id = 1",
          [userId]
        );

        await cleanupConnection.execute(
          "DELETE FROM memberships WHERE user_id = ? AND tenant_id = 1",
          [userId]
        );

        await cleanupConnection.execute(
          "DELETE FROM users WHERE id = ?",
          [userId]
        );

        await cleanupConnection.commit();
        console.log("Temporary test data cleaned up.");

      } catch (cleanupError) {
        if (cleanupConnection) {
          try {
            await cleanupConnection.rollback();
          } catch (_) {}
        }

        console.error("CLEANUP FAILED:", cleanupError.message);
        process.exitCode = 1;

      } finally {
        if (cleanupConnection) cleanupConnection.release();
      }
    }

    await db.end();
  }
};

run();
