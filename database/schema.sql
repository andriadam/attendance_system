-- ============================================
-- FINAL MERGED DATABASE SCHEMA
-- Save this as: database/schema.sql
-- ============================================

-- Create database
CREATE DATABASE IF NOT EXISTS attendance_system;
USE attendance_system;

-- Drop existing tables if they exist (for fresh install)
DROP TABLE IF EXISTS attendances;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS users;

-- Table: users
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('employee', 'hrd_admin') DEFAULT 'employee',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: employees
CREATE TABLE employees (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE,
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    position VARCHAR(50),
    department VARCHAR(50),
    join_date DATE,
    status ENUM('active', 'inactive', 'resigned') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: attendances
CREATE TABLE attendances (
    id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT NOT NULL,
    date DATE NOT NULL,
    check_in_time TIMESTAMP NOT NULL,
    check_out_time TIMESTAMP NULL,
    photo_url VARCHAR(255),
    check_out_photo_url VARCHAR(255), 
    notes TEXT,                      
    check_in_notes TEXT,
    check_out_notes TEXT,
    status ENUM('present', 'late', 'absent') DEFAULT 'present',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    UNIQUE KEY unique_employee_date (employee_id, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Indexes for performance
CREATE INDEX idx_attendances_employee ON attendances(employee_id);
CREATE INDEX idx_attendances_date ON attendances(date);
CREATE INDEX idx_employees_status ON employees(status);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_employees_code ON employees(employee_code);

-- ============================================
-- INSERT DEFAULT DATA
-- ============================================

-- Insert admin user
-- Username: admin
-- Password: admin123
INSERT INTO users (username, password, role, is_active) VALUES
('admin', '$2b$10$CvOTgQKfgPOFCTq5x3nFCeoechnohPKy4teXwV5c.b7fZgNQAGbua', 'hrd_admin', true);

-- Get the inserted user id (will be 1 for fresh install)
SET @admin_user_id = LAST_INSERT_ID();

-- Username: andriadam
-- Password: password123
INSERT INTO users (username, password, role, is_active) VALUES
('andriadam', '$2b$10$JyQhb8wxz1BbgDq7vxoqhuP6on9mDbYDgoWv8uETVvPwYoUmpHN7q', 'employee', true);

-- Get the inserted user id (will be 1 for fresh install)
SET @last_user_id = LAST_INSERT_ID();

-- Insert employee record for admin
INSERT INTO employees (user_id, employee_code, full_name, email, phone, position, department, join_date, status) VALUES
(@admin_user_id, 'ADM001', 'System Administrator', 'admin@company.com', '08123456789', 'System Administrator', 'IT Department', CURDATE(), 'active'),
(@last_user_id, 'EMP001', 'Andri Adam', 'andriadam.work@gmail.com', '089602748612', 'Software Engineer', 'IT Department', CURDATE(), 'active');

-- Insert sample employees (without user accounts)
INSERT INTO employees (employee_code, full_name, email, phone, position, department, join_date, status) VALUES
('EMP002', 'John Doe', 'john.doe@company.com', '08123456790', 'Software Engineer', 'Engineering', '2024-01-15', 'active'),
('EMP003', 'Jane Smith', 'jane.smith@company.com', '08123456791', 'HR Manager', 'Human Resources', '2024-02-01', 'active'),
('EMP004', 'Bob Johnson', 'bob.johnson@company.com', '08123456792', 'Marketing Lead', 'Marketing', '2024-03-01', 'active'),
('EMP005', 'Alice Williams', 'alice.williams@company.com', '08123456793', 'Product Manager', 'Product', '2024-03-15', 'active'),
('EMP006', 'Charlie Brown', 'charlie.brown@company.com', '08123456794', 'DevOps Engineer', 'Engineering', '2024-04-01', 'active');

-- Insert sample attendance records (last 7 days for admin employee)
SET @admin_employee_id = 1;

INSERT INTO attendances (employee_id, date, check_in_time, check_out_time, photo_url, check_out_photo_url, check_in_notes, check_out_notes, status, notes) VALUES
(@admin_employee_id, DATE_SUB(CURDATE(), INTERVAL 6 DAY),
    CONCAT(DATE_SUB(CURDATE(), INTERVAL 6 DAY), ' 08:30:00'),
    CONCAT(DATE_SUB(CURDATE(), INTERVAL 6 DAY), ' 17:30:00'),
    NULL, NULL, 'On time', NULL, 'present', NULL),
(@admin_employee_id, DATE_SUB(CURDATE(), INTERVAL 5 DAY),
    CONCAT(DATE_SUB(CURDATE(), INTERVAL 5 DAY), ' 08:45:00'),
    CONCAT(DATE_SUB(CURDATE(), INTERVAL 5 DAY), ' 17:15:00'),
    NULL, NULL, 'Good day', NULL, 'present', NULL),
(@admin_employee_id, DATE_SUB(CURDATE(), INTERVAL 4 DAY),
    CONCAT(DATE_SUB(CURDATE(), INTERVAL 4 DAY), ' 09:15:00'),
    CONCAT(DATE_SUB(CURDATE(), INTERVAL 4 DAY), ' 18:00:00'),
    NULL, NULL, 'Traffic jam', NULL, 'late', NULL),
(@admin_employee_id, DATE_SUB(CURDATE(), INTERVAL 3 DAY),
    CONCAT(DATE_SUB(CURDATE(), INTERVAL 3 DAY), ' 08:20:00'),
    CONCAT(DATE_SUB(CURDATE(), INTERVAL 3 DAY), ' 17:45:00'),
    NULL, NULL, 'Productive day', NULL, 'present', NULL),
(@last_user_id, DATE_SUB(CURDATE(), INTERVAL 2 DAY),
    CONCAT(DATE_SUB(CURDATE(), INTERVAL 2 DAY), ' 08:35:00'),
    CONCAT(DATE_SUB(CURDATE(), INTERVAL 2 DAY), ' 17:30:00'),
    NULL, NULL, NULL, NULL, 'present', NULL);

-- Display success message
SELECT 'Database setup completed successfully!' AS Message;
SELECT 'Default Admin Credentials:' AS '';
SELECT 'Username: admin' AS '';
SELECT 'Password: admin123' AS '';
SELECT '' AS '';
SELECT 'Database Statistics:' AS '';
SELECT COUNT(*) AS 'Total Users' FROM users;
SELECT COUNT(*) AS 'Total Employees' FROM employees;
SELECT COUNT(*) AS 'Total Attendances' FROM attendances;