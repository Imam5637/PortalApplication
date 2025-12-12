<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'db.php';

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($id <= 0) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Invalid application ID']);
    exit;
}

$db = getDB();
$conn = $db->getConnection();

$sql = "SELECT * FROM applications WHERE id = ?";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database prepare error: ' . $conn->error]);
    exit;
}

$stmt->bind_param('i', $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['status' => 'error', 'message' => 'Application not found']);
    exit;
}

$application = $result->fetch_assoc();

$stmt->close();

http_response_code(200);
echo json_encode([
    'status' => 'success',
    'data' => [
        'id' => intval($application['id']),
        'applicant_name' => $application['applicant_name'],
        'nid' => $application['nid'],
        'serial_number' => $application['serial_number'],
        'current_information' => [
            'name_bn' => $application['name_bn_current'],
            'name_en' => $application['name_en_current'],
            'dob' => $application['dob_current'],
            'birth_registration' => $application['birth_reg_current'],
            'father_name' => $application['father_name_current'],
            'father_nid' => $application['father_nid_current'],
            'mother_name' => $application['mother_name_current'],
            'mother_nid' => $application['mother_nid_current'],
            'marital_status' => $application['marital_status_current'],
            'spouse_name' => $application['spouse_name_current'],
            'mobile' => $application['mobile_current'],
            'blood_group' => $application['blood_group_current'],
            'distinguishing_mark' => $application['distinguishing_mark_current']
        ],
        'wanted_information' => [
            'name_bn' => $application['name_bn_wanted'],
            'name_en' => $application['name_en_wanted'],
            'dob' => $application['dob_wanted'],
            'birth_registration' => $application['birth_reg_wanted'],
            'father_name' => $application['father_name_wanted'],
            'father_nid' => $application['father_nid_wanted'],
            'mother_name' => $application['mother_name_wanted'],
            'mother_nid' => $application['mother_nid_wanted'],
            'marital_status' => $application['marital_status_wanted'],
            'spouse_name' => $application['spouse_name_wanted'],
            'mobile' => $application['mobile_wanted'],
            'blood_group' => $application['blood_group_wanted'],
            'distinguishing_mark' => $application['distinguishing_mark_wanted']
        ],
        'status' => $application['status'],
        'created_at' => $application['created_at'],
        'updated_at' => $application['updated_at'],
        'note' => 'All data is permanently stored and never deleted, even after approval'
    ]
]);
?>
