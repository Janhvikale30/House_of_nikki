
const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  // Local MySQL development connection
  allowPublicKeyRetrieval: true
});

async function connectDB() {
  try {
    const connection = await db.getConnection();

    const [rows] = await connection.query("SELECT DATABASE() AS db_name");
console.log("MySQL Connected Database:", rows[0].db_name);

    connection.release();
  } catch (error) {
    console.error("MySQL Connection Failed:", error.message);
    process.exit(1);
  }
}

module.exports = { db, connectDB };
