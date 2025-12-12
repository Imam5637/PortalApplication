<?php
/**
 * Replit Database Configuration
 * Using Replit's built-in PostgreSQL database
 */

// Get database connection string from environment
$db_url = getenv('DATABASE_URL');

if (!$db_url) {
    die(json_encode(['status' => 'error', 'message' => 'DATABASE_URL not configured']));
}

// Parse the connection string
$parsed_url = parse_url($db_url);

define('DB_HOST', $parsed_url['host']);
define('DB_PORT', $parsed_url['port'] ?? 5432);
define('DB_USER', $parsed_url['user']);
define('DB_PASS', $parsed_url['pass']);
define('DB_NAME', ltrim($parsed_url['path'], '/'));

define('BASE_URL', 'https://bangladesh-election-commission.great-site.net/');

header('Content-Type: application/json; charset=utf-8');
?>
