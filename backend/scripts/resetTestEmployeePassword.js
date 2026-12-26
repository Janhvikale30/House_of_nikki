
const bcrypt = require("bcryptjs");
const readline = require("readline");
const { db } = require("../config/db");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

async function resetPassword() {
  try {
    const email = "testemployee@example.com";

    const password = await ask("Enter your new test employee password: ");
    const confirmPassword = await ask("Confirm your new password: ");

    if (password.length < 12) {
      throw new Error("Password must contain at least 12 characters.");
    }

    if (password !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }

    const [users] = await db.execute(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (users.length !== 1) {
      throw new Error("Test employee account not found.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await db.execute(
      "UPDATE users SET password_hash = ? WHERE id = ?",
      [passwordHash, users[0].id]
    );

    if (result.affectedRows !== 1) {
      throw new Error("Password update could not be confirmed.");
    }

    console.log("Test employee password updated successfully.");
  } catch (error) {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await db.end();
  }
}

resetPassword();
