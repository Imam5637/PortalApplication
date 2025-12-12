<?php
/**
 * Get All Applications API
 */

require_once 'api_response.php';

try {
    $conn = getDBConnection();
    
    // Get all applications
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
    
    $result = $conn->query($sql);
    
    if (!$result) {
        throw new Exception('Query failed: ' . $conn->error);
    }
    
    $applications = [];
    while ($row = $result->fetch_assoc()) {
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
    $conn->close();
    
} catch (Exception $e) {
    errorResponse($e->getMessage(), 500);
}
?>
