<?php
/**
 * Update Application Status API
 */

require_once 'api_response.php';

try {
    $conn = getDBConnection();
    
    // Get POST data
    $application_id = isset($_POST['application_id']) ? trim($_POST['application_id']) : '';
    $status = isset($_POST['status']) ? trim($_POST['status']) : '';
    
    if (empty($application_id)) {
        errorResponse('Application ID is required', 400);
        exit;
    }
    
    if (empty($status)) {
        errorResponse('Status is required', 400);
        exit;
    }
    
    // Validate status
    $valid_statuses = ['Pending', 'Approved', 'Investigation', 'Rejected'];
    if (!in_array($status, $valid_statuses)) {
        errorResponse('Invalid status. Must be one of: ' . implode(', ', $valid_statuses), 400);
        exit;
    }
    
    // Update status
    $application_id = $conn->real_escape_string($application_id);
    $status = $conn->real_escape_string($status);
    
    $sql = "UPDATE nid_applications 
            SET status = '$status'
            WHERE application_id = '$application_id'
            LIMIT 1";
    
    if (!$conn->query($sql)) {
        throw new Exception('Update failed: ' . $conn->error);
    }
    
    if ($conn->affected_rows === 0) {
        notFoundResponse('Application not found');
    } else {
        successResponse(['application_id' => $application_id, 'status' => $status], 'Status updated successfully');
    }
    
    $conn->close();
    
} catch (Exception $e) {
    errorResponse($e->getMessage(), 500);
}
?>
