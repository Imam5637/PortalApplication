<?php
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: dashboard.php');
    exit;
}

$id = isset($_POST['id']) ? intval($_POST['id']) : 0;
$status = isset($_POST['status']) ? trim($_POST['status']) : '';

if ($id <= 0 || empty($status)) {
    header('Location: dashboard.php');
    exit;
}

$allowedStatuses = ['Pending', 'Approved', 'Investigation', 'Rejected'];
if (!in_array($status, $allowedStatuses)) {
    header('Location: dashboard.php');
    exit;
}

$db = getDB();
$conn = $db->getConnection();

$checkSQL = "SELECT id FROM applications WHERE id = ?";
$checkStmt = $conn->prepare($checkSQL);
$checkStmt->bind_param('i', $id);
$checkStmt->execute();
$checkResult = $checkStmt->get_result();

if ($checkResult->num_rows === 0) {
    header('Location: dashboard.php');
    exit;
}

$checkStmt->close();

$updateSQL = "UPDATE applications SET status = ? WHERE id = ?";
$updateStmt = $conn->prepare($updateSQL);

if (!$updateStmt) {
    header('Location: dashboard.php?error=update_failed');
    exit;
}

$updateStmt->bind_param('si', $status, $id);

if ($updateStmt->execute()) {
    header('Location: view.php?id=' . $id . '&success=1');
} else {
    header('Location: view.php?id=' . $id . '&error=1');
}

$updateStmt->close();
?>
