<?php
/**
 * Replit PostgreSQL Database Setup
 */

require_once 'config_replit.php';

$response = [
    'status' => 'processing',
    'steps' => [],
    'errors' => []
];

try {
    // Connect to database
    $conn_string = "pgsql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME;
    $pdo = new PDO($conn_string, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $response['steps'][] = '✅ Database connected successfully';
    
    // Create nid_applications table if not exists
    $createTableSQL = "CREATE TABLE IF NOT EXISTS nid_applications (
        id SERIAL PRIMARY KEY,
        application_id VARCHAR(50) UNIQUE NOT NULL,
        applicant_name VARCHAR(255) NOT NULL,
        applicant_name_bangla VARCHAR(255),
        nid VARCHAR(20) NOT NULL UNIQUE,
        email VARCHAR(255),
        phone VARCHAR(20),
        application_type VARCHAR(50),
        status VARCHAR(50) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE INDEX IF NOT EXISTS idx_application_id ON nid_applications(application_id);
    CREATE INDEX IF NOT EXISTS idx_nid ON nid_applications(nid);
    CREATE INDEX IF NOT EXISTS idx_status ON nid_applications(status);";
    
    $statements = explode(';', $createTableSQL);
    foreach ($statements as $statement) {
        $statement = trim($statement);
        if (!empty($statement)) {
            $pdo->exec($statement);
        }
    }
    
    $response['steps'][] = '✅ Table nid_applications created/verified';
    
    // Check if table has data
    $checkResult = $pdo->query("SELECT COUNT(*) as total FROM nid_applications");
    $row = $checkResult->fetch(PDO::FETCH_ASSOC);
    $totalRecords = $row['total'];
    $response['steps'][] = '✅ Current records in table: ' . $totalRecords;
    
    // Add sample data if table is empty
    if ($totalRecords === 0) {
        $sampleData = [
            ['NIDCA00001', 'Md. Rahat Ahmed', 'মোঃ রাহাত আহমেদ', '5106303695', 'rahat@email.com', '01912345678', 'New Issue', 'Approved'],
            ['NIDCA00002', 'Nasreen Sultana', 'নাসরিন সুলতানা', '5106303696', 'nasreen@email.com', '01987654321', 'Correction', 'Pending'],
            ['NIDCA00003', 'Karim Uddin', 'করিম উদ্দিন', '5106303697', 'karim@email.com', '01912340000', 'Re-issue', 'Investigation'],
            ['NIDCA00004', 'Jamal Hossain', 'জামাল হোসেন', '5106303698', 'jamal@email.com', '01987650000', 'New Issue', 'Approved'],
            ['NIDCA00005', 'Salma Begum', 'সালমা বেগম', '5106303699', 'salma@email.com', '01912349999', 'Correction', 'Rejected']
        ];
        
        $stmt = $pdo->prepare("INSERT INTO nid_applications (application_id, applicant_name, applicant_name_bangla, nid, email, phone, application_type, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        
        foreach ($sampleData as $data) {
            $stmt->execute($data);
        }
        $response['steps'][] = '✅ Sample data inserted (5 records)';
    }
    
    $response['status'] = 'success';
    $response['message'] = 'Database setup completed successfully';
    $response['database_info'] = [
        'host' => DB_HOST,
        'database' => DB_NAME,
        'total_records' => (int)$totalRecords + (count($sampleData ?? []) > 0 ? count($sampleData) : 0),
        'ready_for_use' => true
    ];
    
} catch (Exception $e) {
    $response['status'] = 'error';
    $response['message'] = $e->getMessage();
    $response['errors'][] = $e->getMessage();
}

echo json_encode($response, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
?>
