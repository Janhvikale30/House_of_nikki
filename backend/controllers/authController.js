
const bcrypt = require("bcryptjs");
const { db } = require("../config/db");
const { checkModuleAccess } = require("../utils/moduleAccess");

const registerEmployee = async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    const { full_name, email, password } = req.body || {};

    // Required fields validation
    if (
      typeof full_name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !full_name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    const name = full_name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    // Name validation
    if (name.length < 2 || name.length > 150) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 150 characters."
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      normalizedEmail.length > 190 ||
      !emailRegex.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    // Password validation
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must contain 8 to 128 characters."
      });
    }

    const tenantId = 1;
    const employeeRoleId = 2;

    // Check Employee module before registration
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

    // Check existing email
    const [existingUsers] = await db.execute(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [normalizedEmail]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    connection = await db.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    // Recheck module inside transaction
    const moduleStillEnabled = await checkModuleAccess(
      tenantId,
      "employee",
      connection
    );

    if (!moduleStillEnabled) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(403).json({
        success: false,
        message: "Employee Management is not enabled or has expired."
      });
    }

    // Create user
    const [userResult] = await connection.execute(
      `INSERT INTO users
       (full_name, email, password_hash)
       VALUES (?, ?, ?)`,
      [name, normalizedEmail, hashedPassword]
    );

    // Create pending employee membership
    await connection.execute(
      `INSERT INTO memberships
       (tenant_id, user_id, role_id, data_scope, account_status)
       VALUES (?, ?, ?, 'SELF', 'PENDING')`,
      [tenantId, userResult.insertId, employeeRoleId]
    );

    await connection.commit();
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: "Registration submitted successfully. Please wait for admin approval."
    });

  } catch (error) {
    if (connection && transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Registration Rollback Error:", rollbackError);
      }
    }

    console.error("Employee Registration Error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "An account with this email or registration details already exists."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong during registration."
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

module.exports = {
  registerEmployee
};
