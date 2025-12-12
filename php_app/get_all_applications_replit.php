<?php
/**
 * Get All Applications API for Replit PostgreSQL
 */

require_once 'api_response.php';
require_once 'config_replit.php';

try {
    // Connect using PDO for PostgreSQL
    $conn_string = "pgsql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME;
    $pdo = new PDO($conn_string, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $sql = "SELECT 
                id,
                application_id,
                applicant_name,
                applicant_name_bangla,
                nid,
                application_type,
                status,
                created_at
            FROM nid_applications
            ORDER BY created_at DESC
            LIMIT 100";
    
    $result = $pdo->query($sql);
    $applications = [];
    
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        $applications[] = [
            'application_id' => $row['application_id'],
            'applicant_name' => $row['applicant_name_bangla'] ?: $row['applicant_name'],
            'nid' => $row['nid'],
            'application_type' => $row['application_type'],
            'status' => $row['status'],
            'created_at' => $row['created_at']
        ];
    }
    
    successResponse($applications, 'Applications retrieved successfully');
    
} catch (Exception $e) {
    errorResponse($e->getMessage(), 500);
}
?>
