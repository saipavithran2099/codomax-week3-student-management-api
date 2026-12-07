import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const DB_NAME = process.env.DB_NAME || "student_management_db";

async function initDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await connection.query(`USE \`${DB_NAME}\``);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        roll_number VARCHAR(20) NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(120) NOT NULL,
        phone VARCHAR(15) NOT NULL,
        department VARCHAR(80) NOT NULL,
        semester TINYINT UNSIGNED NOT NULL,
        cgpa DECIMAL(4, 2) NOT NULL DEFAULT 0.00,
        status ENUM('Active', 'Graduating', 'On Leave') NOT NULL DEFAULT 'Active',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_students_roll_number (roll_number),
        UNIQUE KEY uq_students_email (email)
      )
    `);

    console.log(`Database "${DB_NAME}" and table "students" are ready.`);
  } finally {
    await connection.end();
  }
}

initDatabase().catch((error) => {
  console.error("Failed to initialize MySQL database:", error.message);
  process.exit(1);
});
