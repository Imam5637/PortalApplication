<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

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

$db = getDB();
$conn = $db->getConnection();

$applicant_name = $db->escape($input['applicant_name'] ?? '');
$nid = $db->escape($input['nid'] ?? '');
$serial_number = $db->escape($input['serial_number'] ?? '');

if (empty($applicant_name) || empty($nid) || empty($serial_number)) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Required fields: applicant_name, nid, serial_number']);
    exit;
}

$fields = [
    'applicant_name', 'nid', 'serial_number',
    'name_bn_current', 'name_bn_wanted',
    'name_en_current', 'name_en_wanted',
    'dob_current', 'dob_wanted',
    'birth_reg_current', 'birth_reg_wanted',
    'father_name_current', 'father_name_wanted',
    'mother_name_current', 'mother_name_wanted',
    'marital_status_current', 'marital_status_wanted',
    'spouse_name_current', 'spouse_name_wanted',
    'mobile_current', 'mobile_wanted',
    'blood_group_current', 'blood_group_wanted',
    'father_nid_current', 'father_nid_wanted',
    'mother_nid_current', 'mother_nid_wanted',
    'distinguishing_mark_current', 'distinguishing_mark_wanted'
];

$values = [];
$placeholders = [];

foreach ($fields as $field) {
    $values[$field] = $db->escape($input[$field] ?? '');
    $placeholders[] = '?';
}

$values['status'] = 'Pending';

$columnNames = implode(',', $fields) . ',status';
$questionMarks = implode(',', $placeholders) . ',?';

$sql = "INSERT INTO applications ($columnNames) VALUES ($questionMarks)";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database prepare error: ' . $conn->error]);
    exit;
}

$types = str_repeat('s', count($fields)) . 's';
$bindValues = [];

foreach ($fields as $field) {
    $bindValues[] = &$values[$field];
}
$bindValues[] = &$values['status'];

$stmt->bind_param($types, ...$bindValues);

if ($stmt->execute()) {
    $applicationId = $conn->insert_id;
    http_response_code(201);
    echo json_encode([
        'status' => 'success',
        'message' => 'Application saved successfully',
        'id' => $applicationId,
        'data' => $values
    ]);
} else {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Error executing query: ' . $stmt->error]);
}

$stmt->close();
?>
