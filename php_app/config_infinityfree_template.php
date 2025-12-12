<?php
// ============================================================
// InfinityFree Configuration Template
// ============================================================
// নিচের মান গুলি আপনার InfinityFree তথ্য দিয়ে পরিবর্তন করুন
// ============================================================

// ধাপ 3 থেকে পান (MySQL Database Settings)
define('DB_HOST', 'sql304.infinityfree.com'); // <-- আপনারHosname দিন
define('DB_USER', 'if0_40561514');           // <-- আপনার Username দিন
define('DB_PASS', 'hasmGKNHFvH');           // <-- আপনার Password দিন
define('DB_NAME', 'if0_40561514_nid_applications');             // <-- আপনার Database Name দিন

// ধাপ 2 থেকে পান (আপনার Domain)
define('BASE_URL', 'https://bangladesh-election-commission.great-site.net/');      // <-- আপনার Domain দিন

// JSON Header
header('Content-Type: application/json; charset=utf-8');

// ============================================================
// উদাহরণ (পূর্ণ করা):
// ============================================================
/*
define('DB_HOST', 'sql1.infinityfree.com');
define('DB_USER', 'if0_12345_niduser');
define('DB_PASS', 'MySecurePass@123');
define('DB_NAME', 'if0_12345_nidapp');
define('BASE_URL', 'https://mynidapp.ml/');
*/

// ============================================================
// নিয়ম:
// 1. উপরের মান গুলি আপনার মান দিয়ে পরিবর্তন করুন
// 2. এই ফাইল বাঁচান
// 3. ফাইলটির নাম পরিবর্তন করুন: config_infinityfree.php → config.php
// 4. FileZilla দিয়ে public_html এ আপলোড করুন
// ============================================================
?>
