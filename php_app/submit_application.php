<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method Not Allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Invalid JSON input']);
    exit;
}

$applicant_name_bangla = isset($input['applicant_name_bangla']) ? trim($input['applicant_name_bangla']) : '';
$nid = isset($input['nid']) ? trim($input['nid']) : '';

if (empty($applicant_name_bangla) || empty($nid)) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'Required fields: applicant_name_bangla, nid'
    ]);
    exit;
}

$db = getDB();
$conn = $db->getConnection();

// Check for duplicate within 1 second
$checkDuplicateSQL = "SELECT id FROM nid_applications 
                      WHERE nid = ? 
                      AND created_at > DATE_SUB(NOW(), INTERVAL 1 SECOND)
                      ORDER BY created_at DESC LIMIT 1";

$checkStmt = $conn->prepare($checkDuplicateSQL);
if (!$checkStmt) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error']);
    exit;
}

$checkStmt->bind_param('s', $nid);
$checkStmt->execute();
$checkResult = $checkStmt->get_result();

if ($checkResult->num_rows > 0) {
    $checkStmt->close();
    http_response_code(409);
    echo json_encode([
        'status' => 'error',
        'message' => 'Duplicate submission detected. Same NID submitted within 1 second. Please wait before resubmitting.',
        'nid' => $nid
    ]);
    exit;
}

$checkStmt->close();

// Generate application_id: NIDCA + 10 random digits
$application_id = 'NIDCA' . str_pad(mt_rand(0, 9999999999), 10, '0', STR_PAD_LEFT);

$application_type = 'NID_INFO';
$status = 'Pending';

$insertSQL = "INSERT INTO nid_applications (application_id, applicant_name_bangla, nid, application_type, status) 
              VALUES (?, ?, ?, ?, ?)";

$insertStmt = $conn->prepare($insertSQL);
if (!$insertStmt) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database prepare error']);
    exit;
}

$insertStmt->bind_param('sssss', $application_id, $applicant_name_bangla, $nid, $application_type, $status);

if ($insertStmt->execute()) {
    $applicationId = $conn->insert_id;
    $insertStmt->close();
    
    http_response_code(201);
    echo json_encode([
        'status' => 'success',
        'message' => 'Application submitted successfully',
        'data' => [
            'id' => $applicationId,
            'application_id' => $application_id,
            'applicant_name_bangla' => $applicant_name_bangla,
            'nid' => $nid,
            'application_type' => $application_type,
            'status' => $status,
            'created_at' => date('Y-m-d H:i:s')
        ]
    ]);
} else {
    $insertStmt->close();
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Failed to save application']);
}
?>
