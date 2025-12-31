-- ============================================
-- FINAL DATABASE SCHEMA (PostgreSQL - FIXED)
-- ============================================

-- CREATE DATABASE
CREATE DATABASE attendance_system;
\c attendance_system;

-- ============================================
-- ENUM TYPES
-- ============================================

CREATE TYPE user_role AS ENUM ('employee', 'hrd_admin');
CREATE TYPE employee_status AS ENUM ('active', 'inactive', 'resigned');
CREATE TYPE attendance_status AS ENUM ('present', 'late', 'absent');

-- ============================================
-- DROP TABLES (FRESH INSTALL)
-- ============================================

DROP TABLE IF EXISTS attendances CASCADE;
DROP TABLE IF EXISTS employees CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================
-- TABLE: users
-- ============================================

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'employee',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE: employees
-- ============================================

CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    user_id INT UNIQUE,
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    position VARCHAR(50),
    department VARCHAR(50),
    join_date DATE,
    status employee_status DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_employees_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- ============================================
-- TABLE: attendances
-- ============================================

CREATE TABLE attendances (
    id SERIAL PRIMARY KEY,
    employee_id INT NOT NULL,
    date DATE NOT NULL,
    check_in_time TIMESTAMP NOT NULL,
    check_out_time TIMESTAMP,
    photo_url VARCHAR(255),
    check_out_photo_url VARCHAR(255),
    notes TEXT,
    check_in_notes TEXT,
    check_out_notes TEXT,
    status attendance_status DEFAULT 'present',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_attendances_employee
        FOREIGN KEY (employee_id)
        REFERENCES employees(id)
        ON DELETE CASCADE,
    CONSTRAINT unique_employee_date UNIQUE (employee_id, date)
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_employees_status ON employees(status);
CREATE INDEX idx_employees_code ON employees(employee_code);
CREATE INDEX idx_attendances_employee ON attendances(employee_id);
CREATE INDEX idx_attendances_date ON attendances(date);

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_employees_updated
BEFORE UPDATE ON employees
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_attendances_updated
BEFORE UPDATE ON attendances
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================
-- INSERT USERS (STEP-BY-STEP, NO CTE)
-- ============================================

-- ADMIN
INSERT INTO users (username, password, role, is_active)
VALUES (
    'admin',
    '$2b$10$CvOTgQKfgPOFCTq5x3nFCeoechnohPKy4teXwV5c.b7fZgNQAGbua',
    'hrd_admin',
    TRUE
);

-- EMPLOYEE
INSERT INTO users (username, password, role, is_active)
VALUES (
    'andriadam',
    '$2b$10$JyQhb8wxz1BbgDq7vxoqhuP6on9mDbYDgoWv8uETVvPwYoUmpHN7q',
    'employee',
    TRUE
);

-- ============================================
-- INSERT EMPLOYEES
-- ============================================

INSERT INTO employees (
    user_id,
    employee_code,
    full_name,
    email,
    phone,
    position,
    department,
    join_date,
    status
) VALUES
(
    (SELECT id FROM users WHERE username = 'admin'),
    'ADM001',
    'System Administrator',
    'admin@company.com',
    '08123456789',
    'System Administrator',
    'IT Department',
    CURRENT_DATE,
    'active'
),
(
    (SELECT id FROM users WHERE username = 'andriadam'),
    'EMP001',
    'Andri Adam',
    'andriadam.work@gmail.com',
    '089602748612',
    'Software Engineer',
    'IT Department',
    CURRENT_DATE,
    'active'
);

-- ============================================
-- SAMPLE EMPLOYEES (NO USER ACCOUNT)
-- ============================================

INSERT INTO employees (employee_code, full_name, email, phone, position, department, join_date, status) VALUES
('EMP002', 'John Doe', 'john.doe@company.com', '08123456790', 'Software Engineer', 'Engineering', '2024-01-15', 'active'),
('EMP003', 'Jane Smith', 'jane.smith@company.com', '08123456791', 'HR Manager', 'Human Resources', '2024-02-01', 'active'),
('EMP004', 'Bob Johnson', 'bob.johnson@company.com', '08123456792', 'Marketing Lead', 'Marketing', '2024-03-01', 'active'),
('EMP005', 'Alice Williams', 'alice.williams@company.com', '08123456793', 'Product Manager', 'Product', '2024-03-15', 'active'),
('EMP006', 'Charlie Brown', 'charlie.brown@company.com', '08123456794', 'DevOps Engineer', 'Engineering', '2024-04-01', 'active');

-- ============================================
-- INSERT ATTENDANCES
-- ============================================

INSERT INTO attendances (
    employee_id,
    date,
    check_in_time,
    check_out_time,
    status
)
VALUES
(
    (SELECT id FROM employees WHERE employee_code = 'ADM001'),
    CURRENT_DATE - INTERVAL '2 days',
    (CURRENT_DATE - INTERVAL '2 days') + TIME '08:30',
    (CURRENT_DATE - INTERVAL '2 days') + TIME '17:30',
    'present'
),
(
    (SELECT id FROM employees WHERE employee_code = 'EMP001'),
    CURRENT_DATE - INTERVAL '1 day',
    (CURRENT_DATE - INTERVAL '1 day') + TIME '08:45',
    (CURRENT_DATE - INTERVAL '1 day') + TIME '17:15',
    'present'
);

-- ============================================
-- CHECK DATA
-- ============================================

SELECT 'USERS' AS table, COUNT(*) FROM users;
SELECT 'EMPLOYEES' AS table, COUNT(*) FROM employees;
SELECT 'ATTENDANCES' AS table, COUNT(*) FROM attendances;
