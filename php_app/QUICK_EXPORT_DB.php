<?php
/**
 * ডাটাবেস দ্রুত এক্সপোর্ট টুল
 * 
 * ব্যবহার:
 * 1. এই ফাইলটি এই ফোল্ডারে রাখুন
 * 2. ব্রাউজারে খুলুন: http://localhost/php_app/QUICK_EXPORT_DB.php
 * 3. "এক্সপোর্ট" বাটন ক্লিক করুন
 * 4. SQL ফাইল ডাউনলোড হবে
 * 5. InfinityFree এ ইমপোর্ট করুন
 */

require_once 'config.php';

if (isset($_GET['export'])) {
    header('Content-Type: application/sql');
    header('Content-Disposition: attachment; filename="nid_applications_' . date('Y-m-d_H-i-s') . '.sql"');
    
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    
    if ($conn->connect_error) {
        die('Connection failed: ' . $conn->connect_error);
    }
    
    $conn->set_charset("utf8mb4");
    
    // Get all table names
    $tables = array();
    $result = $conn->query("SHOW TABLES");
    while ($row = $result->fetch_row()) {
        $tables[] = $row[0];
    }
    
    $sql = '';
    
    // Export each table
    foreach ($tables as $table) {
        // Get CREATE TABLE statement
        $create = $conn->query("SHOW CREATE TABLE `$table`")->fetch_row();
        $sql .= "DROP TABLE IF EXISTS `$table`;\n";
        $sql .= $create[1] . ";\n\n";
        
        // Get all data
        $result = $conn->query("SELECT * FROM `$table`");
        while ($row = $result->fetch_assoc()) {
            $columns = implode('`,`', array_keys($row));
            $values = array_map(function($v) use ($conn) {
                return "'" . $conn->real_escape_string($v) . "'";
            }, array_values($row));
            $values = implode(',', $values);
            
            $sql .= "INSERT INTO `$table` (`$columns`) VALUES ($values);\n";
        }
        
        $sql .= "\n";
    }
    
    $conn->close();
    echo $sql;
    exit;
}
?>
<!DOCTYPE html>
<html lang="bn">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ডাটাবেস এক্সপোর্ট</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #f5f5f5;
            padding: 50px 20px;
        }
        .container {
            max-width: 500px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            text-align: center;
        }
        h1 {
            color: #667eea;
            margin-bottom: 20px;
        }
        p {
            color: #666;
            line-height: 1.6;
            margin-bottom: 30px;
        }
        .btn {
            background: #667eea;
            color: white;
            border: none;
            padding: 12px 40px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            text-decoration: none;
            display: inline-block;
            transition: all 0.3s;
        }
        .btn:hover {
            background: #764ba2;
            transform: translateY(-2px);
        }
        .info {
            background: #f0f0f0;
            padding: 15px;
            border-radius: 5px;
            text-align: left;
            margin: 20px 0;
        }
        .info strong {
            color: #667eea;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🗄️ ডাটাবেস এক্সপোর্ট</h1>
        
        <p>আপনার NID Applications ডাটাবেস এক্সপোর্ট করতে এই বাটন ক্লিক করুন।</p>
        
        <div class="info">
            <strong>এটি কি করবে:</strong>
            <ul style="margin: 10px 0 0 0; padding-left: 20px;">
                <li>সম্পূর্ণ ডাটাবেস স্ট্রাকচার (টেবিল)</li>
                <li>সমস্ত অ্যাপ্লিকেশন ডাটা</li>
                <li>সবকিছু একটি SQL ফাইলে</li>
            </ul>
        </div>
        
        <p><strong>পরবর্তী ধাপ:</strong> এই ফাইল InfinityFree phpMyAdmin এ ইমপোর্ট করুন।</p>
        
        <a href="?export=1" class="btn">📥 এক্সপোর্ট এবং ডাউনলোড করুন</a>
    </div>
</body>
</html>
