-- ====================================================================
-- SMART LIBRARY MANAGEMENT SYSTEM (LMS)
-- Initial Seed Data
-- ====================================================================

USE smart_lms_db;

-- 1. Insert Roles
INSERT INTO roles (id, name, description) VALUES
(1, 'ROLE_ADMIN', 'System Administrator with full access to all resources and settings'),
(2, 'ROLE_LIBRARIAN', 'Librarian with circulation, cataloging, and member management privileges'),
(3, 'ROLE_MEMBER', 'Library Member (Student, Faculty, Staff) with borrowing privileges')
ON DUPLICATE KEY UPDATE description=VALUES(description);

-- 2. Insert Library Settings
INSERT INTO library_settings (setting_key, setting_value, description) VALUES
('LIBRARY_NAME', 'Apex University Smart Central Library', 'Official Library Institution Name'),
('DEFAULT_LOAN_PERIOD_DAYS', '14', 'Standard borrowing duration in days'),
('FINE_PER_DAY', '5.00', 'Overdue fine rate per day in currency units'),
('MAX_FINE_AMOUNT', '500.00', 'Maximum cap for individual overdue fine'),
('MAX_BOOKS_STUDENT', '4', 'Default maximum books a student can borrow at once'),
('MAX_BOOKS_FACULTY', '8', 'Default maximum books a faculty member can borrow at once'),
('MAX_RENEWALS_ALLOWED', '2', 'Maximum number of times a loan can be renewed'),
('RESERVATION_EXPIRY_DAYS', '3', 'Days reserved book is held for pickup once available'),
('ALLOW_RENEWAL_IF_OVERDUE', 'false', 'Whether overdue books can be renewed'),
('ALLOW_RENEWAL_IF_RESERVED', 'false', 'Whether reserved books can be renewed by borrower'),
('CURRENCY_SYMBOL', '₹', 'Currency symbol used for displaying fines and prices'),
('CONTACT_EMAIL', 'library-support@apexuniv.edu', 'Library official contact email')
ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value);

-- 3. Insert Categories
INSERT INTO categories (id, name, code, description) VALUES
(1, 'Computer Science', 'CS', 'Algorithms, Data Structures, Operating Systems, Networks, and Programming'),
(2, 'Artificial Intelligence', 'AI', 'Machine Learning, Deep Learning, NLP, Robotics, and Computer Vision'),
(3, 'Software Engineering', 'SE', 'Software Architecture, Agile methodologies, Design Patterns, and Testing'),
(4, 'Mathematics & Statistics', 'MATH', 'Linear Algebra, Calculus, Discrete Mathematics, and Probability'),
(5, 'Physics & Electronics', 'PHY', 'Classical Mechanics, Electromagnetism, Quantum Computing, and Digital Logic'),
(6, 'Business & Management', 'MGMT', 'Project Management, Leadership, Entrepreneurship, and Economics'),
(7, 'Literature & Humanities', 'LIT', 'Classic Literature, Philosophy, History, and Academic Writing')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 4. Insert Authors
INSERT INTO authors (id, name, biography, email, nationality) VALUES
(1, 'Robert C. Martin', 'Known affectionately as "Uncle Bob", author of Clean Code and Clean Architecture.', 'unclebob@cleancoder.com', 'American'),
(2, 'Joshua Bloch', 'Author of Effective Java and chief architect of several Java platform libraries.', 'josh@effectivejava.com', 'American'),
(3, 'Martin Fowler', 'Chief Scientist at ThoughtWorks, author of Refactoring and Enterprise Architecture.', 'fowler@martinfowler.com', 'British'),
(4, 'Thomas H. Cormen', 'Co-author of Introduction to Algorithms (CLRS), professor emeritus of computer science.', 'clrs@dartmouth.edu', 'American'),
(5, 'Stuart Russell', 'Professor of Computer Science at UC Berkeley, author of Artificial Intelligence: A Modern Approach.', 'russell@berkeley.edu', 'British'),
(6, 'Peter Norvig', 'Director of Research at Google, co-author of AI: A Modern Approach.', 'norvig@google.com', 'American'),
(7, 'Andrew S. Tanenbaum', 'Professor emeritus of Computer Science, creator of MINIX, author of Modern Operating Systems.', 'ast@cs.vu.nl', 'Dutch/American'),
(8, 'Eric Evans', 'Author of Domain-Driven Design: Tackling Complexity in the Heart of Software.', 'eric@domainlanguage.com', 'American')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 5. Insert Publishers
INSERT INTO publishers (id, name, address, contact_email, phone, website) VALUES
(1, 'Prentice Hall / Pearson', 'One Lake Street, Upper Saddle River, NJ 07458, USA', 'info@pearson.com', '+1-800-848-9500', 'https://www.pearson.com'),
(2, 'Addison-Wesley Professional', '75 Arlington St., Suite 300, Boston, MA 02116, USA', 'aw.support@aw.com', '+1-617-848-6000', 'https://www.informit.com/aw'),
(3, 'MIT Press', 'One Rogers Street, Cambridge, MA 02142, USA', 'mitpress-orders@mit.edu', '+1-617-253-5646', 'https://mitpress.mit.edu'),
(4, 'O''Reilly Media', '1005 Gravenstein Highway North, Sebastopol, CA 95472, USA', 'support@oreilly.com', '+1-707-827-7000', 'https://www.oreilly.com'),
(5, 'McGraw Hill', '1325 Avenue of the Americas, New York, NY 10019, USA', 'orders@mheducation.com', '+1-800-338-3987', 'https://www.mheducation.com')
ON DUPLICATE KEY UPDATE name=VALUES(name);
