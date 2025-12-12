<?php
/**
 * Database Status Checker
 * Check if InfinityFree database is set up correctly
 */

require_once 'api_response.php';

try {
    $conn = getDBConnection();
    
    // Check if tables exist
    $sql = "SHOW TABLES LIKE 'nid_applications'";
    $result = $conn->query($sql);
    
    if (!$result) {
        throw new Exception('Query failed: ' . $conn->error);
    }
    
    if ($result->num_rows === 0) {
        echo json_encode([
            'status' => 'warning',
            'message' => 'Table nid_applications does not exist yet',
            'connected' => true,
            'database' => DB_NAME,
            'host' => DB_HOST,
            'tables_exist' => false,
            'next_step' => 'Run init_nid_system.php to create the database structure'
        ]);
    } else {
        // Get record count
        $countSql = "SELECT COUNT(*) as total FROM nid_applications";
        $countResult = $conn->query($countSql);
        $countRow = $countResult->fetch_assoc();
        $totalRecords = $countRow['total'];
        
        // Get table info
        $infoSql = "SHOW CREATE TABLE nid_applications";
        $infoResult = $conn->query($infoSql);
        
        echo json_encode([
            'status' => 'success',
            'message' => 'Database is properly configured and connected',
            'connected' => true,
            'database' => DB_NAME,
            'host' => DB_HOST,
            'tables_exist' => true,
            'total_records' => $totalRecords,
            'table_created' => true,
            'base_url' => BASE_URL
        ]);
    }
    
    $conn->close();
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database connection failed: ' . $e->getMessage(),
        'connected' => false,
        'database' => DB_NAME,
        'host' => DB_HOST,
        'error_details' => $e->getMessage()
    ]);
}
?>
