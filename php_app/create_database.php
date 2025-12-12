<?php
require_once 'config.php';

$conn = new mysqli(sql304.infinityfree.com, if0_40561514, hasmGKNHFvH);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$conn->set_charset("utf8mb4");

$sql = "CREATE DATABASE IF NOT EXISTS " .if0_40561514_nid_applications;
$conn->query($sql);

$conn->select_db(if0_40561514_nid_applications);

$createTableSQL = "CREATE TABLE IF NOT EXISTS applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    applicant_name VARCHAR(255) NOT NULL,
    nid VARCHAR(50) NOT NULL,
    serial_number VARCHAR(100) NOT NULL,
    name_bn_current VARCHAR(255),
    name_bn_wanted VARCHAR(255),
    name_en_current VARCHAR(255),
    name_en_wanted VARCHAR(255),
    dob_current VARCHAR(20),
    dob_wanted VARCHAR(20),
    birth_reg_current VARCHAR(100),
    birth_reg_wanted VARCHAR(100),
    father_name_current VARCHAR(255),
    father_name_wanted VARCHAR(255),
    mother_name_current VARCHAR(255),
    mother_name_wanted VARCHAR(255),
    marital_status_current VARCHAR(50),
    marital_status_wanted VARCHAR(50),
    spouse_name_current VARCHAR(255),
    spouse_name_wanted VARCHAR(255),
    mobile_current VARCHAR(20),
    mobile_wanted VARCHAR(20),
    blood_group_current VARCHAR(10),
    blood_group_wanted VARCHAR(10),
    father_nid_current VARCHAR(50),
    father_nid_wanted VARCHAR(50),
    mother_nid_current VARCHAR(50),
    mother_nid_wanted VARCHAR(50),
    distinguishing_mark_current TEXT,
    distinguishing_mark_wanted TEXT,
    status VARCHAR(20) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_nid (nid),
    INDEX idx_status (status),
    INDEX idx_applicant_name (applicant_name),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

if ($conn->query($createTableSQL) === TRUE) {
    echo json_encode(['status' => 'success', 'message' => 'Database and table created successfully']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Error creating table: ' . $conn->error]);
}

$conn->close();
?>
