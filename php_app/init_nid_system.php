<?php
require_once 'config.php';

$conn = new mysqli(DB_HOST, DB_USER, DB_PASS);

if ($conn->connect_error) {
    die(json_encode(['status' => 'error', 'message' => 'Connection failed: ' . $conn->connect_error]));
}

$conn->set_charset("utf8mb4");

// Create database
$sql = "CREATE DATABASE IF NOT EXISTS " . DB_NAME;
if (!$conn->query($sql)) {
    die(json_encode(['status' => 'error', 'message' => 'Database creation failed: ' . $conn->error]));
}

$conn->select_db(DB_NAME);

// Create NID applications table
$createTableSQL = "CREATE TABLE IF NOT EXISTS nid_applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    application_id VARCHAR(20) NOT NULL UNIQUE,
    applicant_name_bangla VARCHAR(255) NOT NULL,
    nid VARCHAR(50) NOT NULL,
    application_type VARCHAR(50) DEFAULT 'NID_INFO',
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_nid (nid),
    INDEX idx_application_id (application_id),
    INDEX idx_created_at (created_at),
    INDEX idx_nid_created (nid, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

if ($conn->query($createTableSQL) === TRUE) {
    echo json_encode([
        'status' => 'success',
        'message' => 'NID Applications table created successfully',
        'table' => 'nid_applications',
        'fields' => [
            'id' => 'int (auto)',
            'application_id' => 'NIDCA + 10 digits',
            'applicant_name_bangla' => 'varchar(255)',
            'nid' => 'varchar(50)',
            'application_type' => 'varchar(50) - default: NID_INFO',
            'status' => 'varchar(50) - default: Pending',
            'created_at' => 'timestamp',
            'updated_at' => 'timestamp'
        ]
    ]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Table creation failed: ' . $conn->error]);
}

$conn->close();
?>
