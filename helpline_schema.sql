-- =========================================================
-- Scamtrana - Helpline / Questionnaire module
-- Run this on your scamtrana1 database (phpMyAdmin or CLI)
-- =========================================================

USE scamtrana1;

-- 1. Master list of scam types shown in the questionnaire dropdown
CREATE TABLE IF NOT EXISTS scam_types (
    scam_type_id INT AUTO_INCREMENT PRIMARY KEY,
    scam_name VARCHAR(100) NOT NULL UNIQUE,
    scam_description VARCHAR(255)
);

-- 2. Helpline directory (cybercrime, bank, RBI, etc.)
CREATE TABLE IF NOT EXISTS helplines (
    helpline_id INT AUTO_INCREMENT PRIMARY KEY,
    helpline_name VARCHAR(150) NOT NULL,
    category ENUM('cybercrime', 'bank', 'general', 'women_child', 'financial_fraud') NOT NULL,
    phone_number VARCHAR(50),
    website VARCHAR(255),
    description VARCHAR(255),
    is_active TINYINT(1) DEFAULT 1
);

-- 3. Mapping table: which helpline(s) to recommend for which scam type
CREATE TABLE IF NOT EXISTS scam_helpline_map (
    map_id INT AUTO_INCREMENT PRIMARY KEY,
    scam_type_id INT NOT NULL,
    helpline_id INT NOT NULL,
    priority INT DEFAULT 1, -- 1 = show first
    FOREIGN KEY (scam_type_id) REFERENCES scam_types(scam_type_id) ON DELETE CASCADE,
    FOREIGN KEY (helpline_id) REFERENCES helplines(helpline_id) ON DELETE CASCADE
);

-- 4. Stores each user's questionnaire submission + what was recommended
CREATE TABLE IF NOT EXISTS helpline_queries (
    query_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,                -- nullable: works even if user isn't logged in
    scam_type_id INT NOT NULL,
    additional_details TEXT,
    money_lost TINYINT(1) DEFAULT 0,
    amount_lost DECIMAL(12,2) NULL,
    recommended_helpline_ids VARCHAR(100), -- comma-separated snapshot, e.g. "1,4"
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scam_type_id) REFERENCES scam_types(scam_type_id)
);

-- =========================================================
-- SEED DATA
-- =========================================================

INSERT IGNORE INTO scam_types (scam_name, scam_description) VALUES
('Phishing / Fake Link', 'Clicked a fraudulent link or entered details on a fake site'),
('OTP Fraud', 'Shared or was tricked into sharing an OTP'),
('UPI / Payment App Fraud', 'Unauthorized transaction via UPI, Paytm, PhonePe, GPay etc.'),
('Job Scam', 'Fake job offer asking for registration/training fees'),
('Investment / Trading Scam', 'Fake investment scheme, stock tips, or crypto scam'),
('Loan App Scam', 'Harassment or fraud via an instant loan app'),
('Matrimonial / Romance Scam', 'Fraud through a dating or matrimonial platform'),
('Lottery / Prize Scam', 'Fake lottery, KBC, or prize-winning message'),
('Social Media Account Hack', 'Account hacked or impersonated on social media'),
('Digital Arrest / Fake Officer Call', 'Threatened by someone posing as police/CBI/customs on a video call'),
('SIM Swap Fraud', 'SIM deactivated/swapped without consent'),
('Other', 'Scam type not listed above');

INSERT IGNORE INTO helplines (helpline_name, category, phone_number, website, description) VALUES
('National Cyber Crime Helpline', 'cybercrime', '1930', 'https://cybercrime.gov.in', 'Report any cyber/financial fraud, 24x7 toll-free. Immediate reporting helps freeze the fraud transaction.'),
('National Cyber Crime Reporting Portal', 'cybercrime', NULL, 'https://cybercrime.gov.in', 'File a detailed online complaint and track investigation status.'),
('Cyber Crime - Women & Child Focus', 'women_child', '1930', 'https://cybercrime.gov.in', 'Special reporting stream for cyber crimes against women and children.'),
('RBI Sachet (Illegal Investment/Loan Apps)', 'financial_fraud', NULL, 'https://sachet.rbi.org.in', 'Report illegal digital lending apps and unregistered investment schemes.'),
('RBI Banking Ombudsman', 'bank', '14448', 'https://cms.rbi.org.in', 'Escalate unresolved banking/UPI complaints against your bank.'),
('National Consumer Helpline', 'general', '1915', 'https://consumerhelpline.gov.in', 'Consumer grievance redressal for fraudulent purchases/services.'),
('Women Helpline (National)', 'women_child', '181', 'https://wcd.nic.in', 'For harassment linked to romance/matrimonial scams.');

-- Generic per-bank contacts (replace with the specific banks you want to support)
INSERT IGNORE INTO helplines (helpline_name, category, phone_number, website, description) VALUES
('SBI Card/Account Block & Fraud', 'bank', '1930 / 1800-1234', 'https://sbi.co.in', 'Report unauthorized SBI transactions and block card/account.'),
('HDFC Bank Fraud Helpline', 'bank', '1800-202-6161', 'https://hdfcbank.com', 'Report unauthorized HDFC transactions.'),
('ICICI Bank Fraud Helpline', 'bank', '1800-1080', 'https://icicibank.com', 'Report unauthorized ICICI transactions.'),
('Axis Bank Fraud Helpline', 'bank', '1800-419-5959', 'https://axisbank.com', 'Report unauthorized Axis transactions.');

-- Example mappings (scam_type_id order follows insert order above: 1..12)
-- Adjust helpline_id values by checking your actual auto-increment IDs after seeding.
INSERT INTO scam_helpline_map (scam_type_id, helpline_id, priority) VALUES
(1, 1, 1), (1, 2, 2),                      -- Phishing -> 1930, Portal
(2, 1, 1), (2, 2, 2),                      -- OTP Fraud -> 1930, Portal
(3, 1, 1), (3, 5, 2), (3, 8, 3),           -- UPI Fraud -> 1930, Ombudsman, bank
(4, 1, 1), (4, 6, 2),                      -- Job Scam -> 1930, Consumer Helpline
(5, 1, 1), (5, 4, 2),                      -- Investment Scam -> 1930, RBI Sachet
(6, 1, 1), (6, 4, 2),                      -- Loan App Scam -> 1930, RBI Sachet
(7, 1, 1), (7, 7, 2),                      -- Matrimonial Scam -> 1930, Women Helpline
(8, 1, 1), (8, 2, 2),                      -- Lottery Scam -> 1930, Portal
(9, 1, 1), (9, 2, 2),                      -- Social Media Hack -> 1930, Portal
(10, 1, 1), (10, 3, 2),                    -- Digital Arrest -> 1930, Women & Child stream
(11, 1, 1), (11, 5, 2),                    -- SIM Swap -> 1930, Ombudsman
(12, 1, 1), (12, 2, 2);                    -- Other -> 1930, Portal
