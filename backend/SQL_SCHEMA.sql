-- DriveTribe Tyres Database Schema
-- Note: Adjust storage engine and charset as needed for your MySQL setup

CREATE DATABASE IF NOT EXISTS drivetribe_tyres CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE drivetribe_tyres;

-- Users table for admin accounts
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  width VARCHAR(50) NOT NULL,
  size VARCHAR(50) NOT NULL,
  aspect_ratio VARCHAR(50) NOT NULL,
  rim_size VARCHAR(50) NOT NULL,
  load_index VARCHAR(50) NOT NULL,
  speed_index VARCHAR(50) NOT NULL,
  warranty VARCHAR(100) NOT NULL,
  brand ENUM('METZELER', 'MICHELIN', 'PIRELLI') NOT NULL,
  category ENUM('Supersports Tyres', 'Sport Touring Tyres', 'Dual Sport Tyres', 'Cruiser Tyres', 'Racing Slick', 'Knobby Tyres') NOT NULL,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0,
  image_url VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
);

-- Contact form submissions
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: seed initial admin user
-- Replace the password hash with output from bcrypt-hashed value of your desired password
-- Example hash for password 'Admin@123'
-- $2a$10$gNJVzsuYOPDwm5.DR1cN5.oWf5XHZoYJZoCDdVI1BGHsfOz4WTRnC
INSERT INTO users (name, email, password_hash)
VALUES ('Administrator', 'admin@drivetribe.com', '$2a$10$gNJVzsuYOPDwm5.DR1cN5.oWf5XHZoYJZoCDdVI1BGHsfOz4WTRnC')
ON DUPLICATE KEY UPDATE email = email;