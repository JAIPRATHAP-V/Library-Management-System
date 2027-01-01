-- ====================================================================
-- SMART LIBRARY MANAGEMENT SYSTEM (LMS)
-- Complete Production Relational Database Schema for MySQL 8.0
-- ====================================================================

CREATE DATABASE IF NOT EXISTS smart_lms_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_lms_db;

-- 1. Roles table
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    status ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
    avatar_url VARCHAR(500),
    reset_token VARCHAR(255),
    reset_token_expiry DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_username (username),
    INDEX idx_user_email (email),
    INDEX idx_user_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. User Roles mapping table
CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Categories table
CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(30) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Authors table
CREATE TABLE IF NOT EXISTS authors (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    biography TEXT,
    email VARCHAR(100),
    nationality VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_author_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Publishers table
CREATE TABLE IF NOT EXISTS publishers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    address TEXT,
    contact_email VARCHAR(100),
    phone VARCHAR(30),
    website VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_publisher_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Books table
CREATE TABLE IF NOT EXISTS books (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    isbn VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    publisher_id BIGINT,
    category_id BIGINT,
    publication_year INT,
    language VARCHAR(50) DEFAULT 'English',
    edition VARCHAR(50),
    description TEXT,
    cover_image VARCHAR(500),
    shelf_location VARCHAR(100),
    price DECIMAL(10, 2) DEFAULT 0.00,
    total_copies INT DEFAULT 0,
    available_copies INT DEFAULT 0,
    status ENUM('AVAILABLE', 'OUT_OF_STOCK', 'ARCHIVED') DEFAULT 'AVAILABLE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_book_publisher FOREIGN KEY (publisher_id) REFERENCES publishers (id) ON DELETE SET NULL,
    CONSTRAINT fk_book_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL,
    INDEX idx_book_isbn (isbn),
    INDEX idx_book_title (title),
    INDEX idx_book_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Book Authors mapping table (Many-to-Many)
CREATE TABLE IF NOT EXISTS book_authors (
    book_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    PRIMARY KEY (book_id, author_id),
    CONSTRAINT fk_ba_book FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE,
    CONSTRAINT fk_ba_author FOREIGN KEY (author_id) REFERENCES authors (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Book Copies table (Physical inventory)
CREATE TABLE IF NOT EXISTS book_copies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    book_id BIGINT NOT NULL,
    accession_number VARCHAR(50) NOT NULL UNIQUE,
    shelf_location VARCHAR(100),
    purchase_date DATE,
    price DECIMAL(10, 2) DEFAULT 0.00,
    book_condition ENUM('NEW', 'GOOD', 'FAIR', 'POOR', 'DAMAGED') DEFAULT 'GOOD',
    status ENUM('AVAILABLE', 'ISSUED', 'RESERVED', 'LOST', 'DAMAGED', 'UNDER_MAINTENANCE') DEFAULT 'AVAILABLE',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_copy_book FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE,
    INDEX idx_copy_accession (accession_number),
    INDEX idx_copy_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. Members table (Students, Faculty, Staff)
CREATE TABLE IF NOT EXISTS members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    member_id VARCHAR(50) NOT NULL UNIQUE,
    department VARCHAR(100),
    course_designation VARCHAR(100),
    member_type ENUM('STUDENT', 'FACULTY', 'GENERAL') DEFAULT 'STUDENT',
    max_books_allowed INT DEFAULT 3,
    registration_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    status ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'EXPIRED') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_member_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_member_code (member_id),
    INDEX idx_member_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 11. Librarians table
CREATE TABLE IF NOT EXISTS librarians (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    employee_id VARCHAR(50) NOT NULL UNIQUE,
    department VARCHAR(100) DEFAULT 'Library Services',
    qualification VARCHAR(100),
    joining_date DATE,
    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_librarian_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_lib_employee_id (employee_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 12. Book Issues table (Circulation)
CREATE TABLE IF NOT EXISTS book_issues (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_number VARCHAR(50) NOT NULL UNIQUE,
    book_copy_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    issued_by_user_id BIGINT NOT NULL,
    issue_date DATETIME NOT NULL,
    due_date DATETIME NOT NULL,
    return_date DATETIME NULL,
    status ENUM('ISSUED', 'RETURNED', 'OVERDUE') DEFAULT 'ISSUED',
    renewal_count INT DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_issue_copy FOREIGN KEY (book_copy_id) REFERENCES book_copies (id),
    CONSTRAINT fk_issue_member FOREIGN KEY (member_id) REFERENCES members (id),
    CONSTRAINT fk_issue_user FOREIGN KEY (issued_by_user_id) REFERENCES users (id),
    INDEX idx_issue_number (issue_number),
    INDEX idx_issue_status (status),
    INDEX idx_issue_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 13. Book Returns table
CREATE TABLE IF NOT EXISTS book_returns (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_id BIGINT NOT NULL UNIQUE,
    returned_by_user_id BIGINT NOT NULL,
    return_date DATETIME NOT NULL,
    overdue_days INT DEFAULT 0,
    fine_amount DECIMAL(10, 2) DEFAULT 0.00,
    condition_on_return ENUM('GOOD', 'FAIR', 'DAMAGED', 'LOST') DEFAULT 'GOOD',
    return_receipt_number VARCHAR(50) NOT NULL UNIQUE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_return_issue FOREIGN KEY (issue_id) REFERENCES book_issues (id),
    CONSTRAINT fk_return_user FOREIGN KEY (returned_by_user_id) REFERENCES users (id),
    INDEX idx_return_receipt (return_receipt_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 14. Renewals table
CREATE TABLE IF NOT EXISTS renewals (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    renewal_number VARCHAR(50) NOT NULL UNIQUE,
    issue_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    request_date DATETIME NOT NULL,
    old_due_date DATETIME NOT NULL,
    new_due_date DATETIME NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    processed_by_user_id BIGINT NULL,
    processed_date DATETIME NULL,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_renewal_issue FOREIGN KEY (issue_id) REFERENCES book_issues (id),
    CONSTRAINT fk_renewal_member FOREIGN KEY (member_id) REFERENCES members (id),
    CONSTRAINT fk_renewal_user FOREIGN KEY (processed_by_user_id) REFERENCES users (id),
    INDEX idx_renewal_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 15. Reservations table
CREATE TABLE IF NOT EXISTS reservations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reservation_number VARCHAR(50) NOT NULL UNIQUE,
    book_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    reservation_date DATETIME NOT NULL,
    expiry_date DATETIME NOT NULL,
    queue_position INT DEFAULT 1,
    status ENUM('PENDING', 'APPROVED', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED', 'EXPIRED') DEFAULT 'PENDING',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_res_book FOREIGN KEY (book_id) REFERENCES books (id),
    CONSTRAINT fk_res_member FOREIGN KEY (member_id) REFERENCES members (id),
    INDEX idx_res_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 16. Fines table
CREATE TABLE IF NOT EXISTS fines (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fine_number VARCHAR(50) NOT NULL UNIQUE,
    member_id BIGINT NOT NULL,
    issue_id BIGINT NULL,
    fine_type ENUM('OVERDUE', 'DAMAGE', 'LOST', 'OTHER') DEFAULT 'OVERDUE',
    amount DECIMAL(10, 2) NOT NULL,
    paid_amount DECIMAL(10, 2) DEFAULT 0.00,
    balance_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('PENDING', 'PARTIALLY_PAID', 'PAID', 'WAIVED') DEFAULT 'PENDING',
    waived_by_user_id BIGINT NULL,
    waived_reason TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_fine_member FOREIGN KEY (member_id) REFERENCES members (id),
    CONSTRAINT fk_fine_issue FOREIGN KEY (issue_id) REFERENCES book_issues (id),
    CONSTRAINT fk_fine_waived_user FOREIGN KEY (waived_by_user_id) REFERENCES users (id),
    INDEX idx_fine_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 17. Fine Payments table
CREATE TABLE IF NOT EXISTS fine_payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    receipt_number VARCHAR(50) NOT NULL UNIQUE,
    fine_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    amount_paid DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('CASH', 'CARD', 'UPI', 'NET_BANKING') DEFAULT 'CASH',
    transaction_reference VARCHAR(100),
    received_by_user_id BIGINT NOT NULL,
    payment_date DATETIME NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fp_fine FOREIGN KEY (fine_id) REFERENCES fines (id),
    CONSTRAINT fk_fp_member FOREIGN KEY (member_id) REFERENCES members (id),
    CONSTRAINT fk_fp_user FOREIGN KEY (received_by_user_id) REFERENCES users (id),
    INDEX idx_payment_receipt (receipt_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 18. Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('ISSUE', 'DUE_SOON', 'OVERDUE', 'RETURN', 'RESERVATION', 'RENEWAL', 'FINE', 'GENERAL') NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    read_at DATETIME NULL,
    link VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_notif_user (user_id),
    INDEX idx_notif_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 19. Library Settings table
CREATE TABLE IF NOT EXISTS library_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value VARCHAR(255) NOT NULL,
    description VARCHAR(255),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 20. Audit Logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(100),
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
    INDEX idx_audit_action (action),
    INDEX idx_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
