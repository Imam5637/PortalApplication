<?php
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: nid_dashboard.php');
    exit;
}

$id = isset($_POST['id']) ? intval($_POST['id']) : 0;
$status = isset($_POST['status']) ? trim($_POST['status']) : '';

if ($id <= 0 || empty($status)) {
    header('Location: nid_dashboard.php');
    exit;
}

$allowedStatuses = ['Pending', 'Approved', 'Investigation', 'Rejected'];
if (!in_array($status, $allowedStatuses)) {
    header('Location: nid_dashboard.php');
    exit;
}

$db = getDB();
$conn = $db->getConnection();

// Verify application exists
$checkSQL = "SELECT id FROM nid_applications WHERE id = ?";
$checkStmt = $conn->prepare($checkSQL);
$checkStmt->bind_param('i', $id);
$checkStmt->execute();
$checkResult = $checkStmt->get_result();

if ($checkResult->num_rows === 0) {
    $checkStmt->close();
    header('Location: nid_dashboard.php');
    exit;
}

$checkStmt->close();

// Update status
$updateSQL = "UPDATE nid_applications SET status = ? WHERE id = ?";
$updateStmt = $conn->prepare($updateSQL);

if (!$updateStmt) {
    header('Location: nid_view.php?id=' . $id . '&error=1');
    exit;
}

$updateStmt->bind_param('si', $status, $id);

if ($updateStmt->execute()) {
    $updateStmt->close();
    header('Location: nid_view.php?id=' . $id . '&success=1');
} else {
    header('Location: nid_view.php?id=' . $id . '&error=1');
}
?>
