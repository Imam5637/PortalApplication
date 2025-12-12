<?php
/**
 * Application Verification API for Replit PostgreSQL
 */

require_once 'api_response.php';
require_once 'config_replit.php';

try {
    // Connect using PDO for PostgreSQL
    $conn_string = "pgsql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME;
    $pdo = new PDO($conn_string, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $search_query = isset($_POST['query']) ? trim($_POST['query']) : '';
    
    if (empty($search_query)) {
        errorResponse('Search query cannot be empty', 400);
        exit;
    }
    
    // Search by application_id or nid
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
            WHERE application_id = :query 
            OR nid = :query
            ORDER BY created_at DESC
            LIMIT 1";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['query' => $search_query]);
    
    if ($stmt->rowCount() === 0) {
        notFoundResponse('No application found with the provided Application ID or NID');
    } else {
        $app = $stmt->fetch(PDO::FETCH_ASSOC);
        
        successResponse([
            'application_id' => $app['application_id'],
            'applicant_name' => $app['applicant_name_bangla'] ?: $app['applicant_name'],
            'nid' => $app['nid'],
            'application_type' => $app['application_type'],
            'status' => $app['status'],
            'created_at' => $app['created_at']
        ], 'Application found');
    }
    
} catch (Exception $e) {
    errorResponse($e->getMessage(), 500);
}
?>
