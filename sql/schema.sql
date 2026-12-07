-- Create Database
CREATE DATABASE IF NOT EXISTS student_management_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_management_db;

-- Create Students Table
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
);

-- Optional Sample Records
INSERT IGNORE INTO students
  (roll_number, full_name, email, phone, department, semester, cgpa, status)
VALUES
  ('CS2026001', 'Saipavithran MD', 'saipavithran.md@college.edu', '9876543210', 'Computer Science', 6, 8.90, 'Active'),
  ('IT2026014', 'Ananya Krishnan', 'ananya.k@college.edu', '9845012345', 'Information Technology', 4, 9.20, 'Active');
