<?php
/**
 * Unified API Response Handler
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Include config
require_once 'config.php';

// Database connection
function getDBConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Database connection failed']);
        exit;
    }
    $conn->set_charset("utf8mb4");
    return $conn;
}

// Success response
function successResponse($data, $message = 'Success') {
    echo json_encode([
        'status' => 'success',
        'message' => $message,
        'data' => $data
    ]);
}

// Error response
function errorResponse($message, $code = 400) {
    http_response_code($code);
    echo json_encode([
        'status' => 'error',
        'message' => $message
    ]);
}

// Not found response
function notFoundResponse($message = 'Resource not found') {
    http_response_code(404);
    echo json_encode([
        'status' => 'not_found',
        'message' => $message,
        'data' => null
    ]);
}
?>
