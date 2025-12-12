<?php
/**
 * InfinityFree Database Setup Script
 * Creates all necessary tables and structure
 */

header('Content-Type: application/json; charset=utf-8');

define('DB_HOST', 'sql304.infinityfree.com');
define('DB_USER', 'if0_40561514');
define('DB_PASS', 'hasmGKNHFvH');
define('DB_NAME', 'if0_40561514_nid_applications');

$response = [
    'status' => 'processing',
    'steps' => [],
    'errors' => []
];

try {
    // Step 1: Connect to database
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        throw new Exception('Connection failed: ' . $conn->connect_error);
    }
    $conn->set_charset("utf8mb4");
    $response['steps'][] = '✅ Database connected successfully';
    
    // Step 2: Create nid_applications table if not exists
    $createTableSQL = "CREATE TABLE IF NOT EXISTS nid_applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        application_id VARCHAR(50) UNIQUE NOT NULL,
        applicant_name VARCHAR(255) NOT NULL,
        applicant_name_bangla VARCHAR(255),
        nid VARCHAR(20) NOT NULL UNIQUE,
        email VARCHAR(255),
        phone VARCHAR(20),
        application_type VARCHAR(50),
        status VARCHAR(50) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_application_id (application_id),
        INDEX idx_nid (nid),
        INDEX idx_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    if (!$conn->query($createTableSQL)) {
        throw new Exception('Create table failed: ' . $conn->error);
    }
    $response['steps'][] = '✅ Table nid_applications created/verified';
    
    // Step 3: Check if table has data
    $checkResult = $conn->query("SELECT COUNT(*) as total FROM nid_applications");
    $row = $checkResult->fetch_assoc();
    $totalRecords = $row['total'];
    $response['steps'][] = '✅ Current records in table: ' . $totalRecords;
    
    // Step 4: Add sample data if table is empty
    if ($totalRecords === 0) {
        $sampleData = [
            ['NIDCA00001', 'Md. Rahat Ahmed', 'মোঃ রাহাত আহমেদ', '5106303695', 'rahat@email.com', '01912345678', 'New Issue', 'Approved'],
            ['NIDCA00002', 'Nasreen Sultana', 'নাসরিন সুলতানা', '5106303696', 'nasreen@email.com', '01987654321', 'Correction', 'Pending'],
            ['NIDCA00003', 'Karim Uddin', 'করিম উদ্দিন', '5106303697', 'karim@email.com', '01912340000', 'Re-issue', 'Investigation'],
            ['NIDCA00004', 'Jamal Hossain', 'জামাল হোসেন', '5106303698', 'jamal@email.com', '01987650000', 'New Issue', 'Approved'],
            ['NIDCA00005', 'Salma Begum', 'সালমা বেগম', '5106303699', 'salma@email.com', '01912349999', 'Correction', 'Rejected']
        ];
        
        foreach ($sampleData as $data) {
            $sql = "INSERT INTO nid_applications (application_id, applicant_name, applicant_name_bangla, nid, email, phone, application_type, status) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param("ssssssss", $data[0], $data[1], $data[2], $data[3], $data[4], $data[5], $data[6], $data[7]);
            if (!$stmt->execute()) {
                throw new Exception('Insert failed: ' . $stmt->error);
            }
        }
        $response['steps'][] = '✅ Sample data inserted (5 records)';
    }
    
    $response['status'] = 'success';
    $response['message'] = 'Database setup completed successfully';
    $response['database_info'] = [
        'host' => DB_HOST,
        'database' => DB_NAME,
        'total_records' => $totalRecords + (count($sampleData) ?? 0),
        'ready_for_use' => true
    ];
    
    $conn->close();
    
} catch (Exception $e) {
    $response['status'] = 'error';
    $response['message'] = $e->getMessage();
    $response['errors'][] = $e->getMessage();
}

echo json_encode($response, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
?>
