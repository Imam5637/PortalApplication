<?php
require_once 'db.php';

$db = getDB();
$conn = $db->getConnection();

$sampleApplications = [
    [
        'applicant_name_bn' => 'সাবা ইমরান',
        'nid' => '3736304662',
        'serial_number' => 'NIDCA21482000',
        'type' => 'NID_INFO',
        'status' => 'Pending'
    ],
    [
        'applicant_name_bn' => 'মোহাম্মদ করিম',
        'nid' => '9876543210',
        'serial_number' => 'NIDCA21482001',
        'type' => 'NID_INFO',
        'status' => 'Pending'
    ],
    [
        'applicant_name_bn' => 'ফাতিমা আক্তার',
        'nid' => '5432109876',
        'serial_number' => 'NIDCA21482002',
        'type' => 'NID_INFO',
        'status' => 'Investigation'
    ],
    [
        'applicant_name_bn' => 'আব্দুল হামিদ',
        'nid' => '1122334455',
        'serial_number' => 'NIDCA21482003',
        'type' => 'NID_INFO',
        'status' => 'Approved'
    ],
    [
        'applicant_name_bn' => 'রহিমা বেগম',
        'nid' => '6677889900',
        'serial_number' => 'NIDCA21482004',
        'type' => 'NID_INFO',
        'status' => 'Rejected'
    ],
    [
        'applicant_name_bn' => 'করিম সাহেব',
        'nid' => '1234567899',
        'serial_number' => 'NIDCA21482005',
        'type' => 'NID_INFO',
        'status' => 'Pending'
    ],
    [
        'applicant_name_bn' => 'নাজমা খাতুন',
        'nid' => '9988776655',
        'serial_number' => 'NIDCA21482006',
        'type' => 'NID_INFO',
        'status' => 'Pending'
    ]
];

$sql = "INSERT INTO applications (applicant_name_bn, nid, serial_number, type, status) VALUES (?, ?, ?, ?, ?)";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    die(json_encode(['status' => 'error', 'message' => 'Prepare error: ' . $conn->error]));
}

$count = 0;
$errors = [];

foreach ($sampleApplications as $app) {
    $stmt->bind_param('sssss', $app['applicant_name_bn'], $app['nid'], $app['serial_number'], $app['type'], $app['status']);
    
    if ($stmt->execute()) {
        $count++;
    } else {
        $errors[] = "Error inserting " . $app['nid'] . ": " . $stmt->error;
    }
}

$stmt->close();

echo json_encode([
    'status' => 'success',
    'message' => "Sample data inserted successfully",
    'inserted' => $count,
    'errors' => $errors
]);
?>
