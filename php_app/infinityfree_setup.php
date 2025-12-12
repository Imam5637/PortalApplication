<?php
/**
 * InfinityFree সম্পূর্ণ সেটআপ উইজার্ড
 * এই ফাইলটি একটি নতুন ব্রাউজার উইন্ডোতে খুলুন
 * এবং সমস্ত ফাইল স্বয়ংক্রিয়ভাবে প্রস্তুত হবে
 */

session_start();

// Step 1: Database Export
if (!isset($_POST['step'])) {
    $_POST['step'] = 1;
}

$step = isset($_POST['step']) ? intval($_POST['step']) : 1;

// ======= STEP 1: ডাটাবেস এক্সপোর্ট =======
if ($step == 1 && isset($_POST['export_db'])) {
    require_once 'config.php';
    
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        die('❌ ডাটাবেস সংযোগ ব্যর্থ: ' . $conn->connect_error);
    }
    
    $conn->set_charset("utf8mb4");
    
    $tables = array();
    $result = $conn->query("SHOW TABLES");
    while ($row = $result->fetch_row()) {
        $tables[] = $row[0];
    }
    
    $sql = "-- NID Application Server Database Backup\n";
    $sql .= "-- Generated: " . date('Y-m-d H:i:s') . "\n";
    $sql .= "-- MySQL Database Dump\n\n";
    
    $sql .= "SET FOREIGN_KEY_CHECKS=0;\n";
    $sql .= "SET SQL_MODE='NO_AUTO_VALUE_ON_ZERO';\n\n";
    
    foreach ($tables as $table) {
        $create = $conn->query("SHOW CREATE TABLE `$table`")->fetch_row();
        $sql .= "DROP TABLE IF EXISTS `$table`;\n";
        $sql .= $create[1] . ";\n\n";
        
        $result = $conn->query("SELECT * FROM `$table`");
        while ($row = $result->fetch_assoc()) {
            $columns = implode('`,`', array_keys($row));
            $values = array_map(function($v) use ($conn) {
                if ($v === null) return 'NULL';
                return "'" . $conn->real_escape_string($v) . "'";
            }, array_values($row));
            $values = implode(',', $values);
            $sql .= "INSERT INTO `$table` (`$columns`) VALUES ($values);\n";
        }
        $sql .= "\n";
    }
    
    $sql .= "SET FOREIGN_KEY_CHECKS=1;\n";
    
    // সংরক্ষণ করুন
    $filename = 'nid_applications_backup_' . date('Y-m-d_H-i-s') . '.sql';
    file_put_contents($filename, $sql);
    
    $_SESSION['db_exported'] = true;
    $_SESSION['db_file'] = $filename;
}

// ======= STEP 2: তথ্য সংগ্রহ =======
if ($step == 2 && isset($_POST['save_config'])) {
    $hostname = sanitize($_POST['hostname']);
    $username = sanitize($_POST['username']);
    $password = sanitize($_POST['password']);
    $database = sanitize($_POST['database']);
    $domain = sanitize($_POST['domain']);
    
    $_SESSION['infinity_config'] = array(
        'hostname' => $hostname,
        'username' => $username,
        'password' => $password,
        'database' => $database,
        'domain' => rtrim($domain, '/') . '/'
    );
}

// ======= STEP 3: ফাইল তৈরি =======
if ($step == 3 && isset($_POST['generate_files'])) {
    $config = $_SESSION['infinity_config'];
    
    // config.php তৈরি করুন
    $config_content = "<?php\n";
    $config_content .= "// InfinityFree Configuration - Auto Generated\n";
    $config_content .= "define('DB_HOST', '" . $config['hostname'] . "');\n";
    $config_content .= "define('DB_USER', '" . $config['username'] . "');\n";
    $config_content .= "define('DB_PASS', '" . $config['password'] . "');\n";
    $config_content .= "define('DB_NAME', '" . $config['database'] . "');\n";
    $config_content .= "define('BASE_URL', '" . $config['domain'] . "');\n";
    $config_content .= "header('Content-Type: application/json; charset=utf-8');\n";
    $config_content .= "?>\n";
    
    file_put_contents('config_infinityfree.php', $config_content);
    
    $_SESSION['files_ready'] = true;
}

// Utility function
function sanitize($str) {
    return htmlspecialchars(trim($str), ENT_QUOTES, 'UTF-8');
}

?>
<!DOCTYPE html>
<html lang="bn">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>InfinityFree সেটআপ উইজার্ড</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .container {
            background: white;
            border-radius: 15px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            max-width: 600px;
            width: 100%;
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        .header h1 {
            font-size: 28px;
            margin-bottom: 10px;
        }
        .header p {
            opacity: 0.9;
            font-size: 14px;
        }
        .content {
            padding: 40px;
        }
        .step-indicator {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
        }
        .step-item {
            flex: 1;
            text-align: center;
            position: relative;
        }
        .step-item:not(:last-child)::after {
            content: '';
            position: absolute;
            top: 20px;
            right: -50%;
            width: 100%;
            height: 2px;
            background: #ddd;
            z-index: -1;
        }
        .step-num {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: #ddd;
            color: #666;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .step-item.active .step-num {
            background: #667eea;
            color: white;
        }
        .step-item.completed .step-num {
            background: #4caf50;
            color: white;
        }
        .step-name {
            font-size: 12px;
            color: #666;
        }
        .step-content {
            display: none;
        }
        .step-content.active {
            display: block;
        }
        .form-group {
            margin-bottom: 20px;
        }
        label {
            display: block;
            margin-bottom: 8px;
            color: #333;
            font-weight: 500;
        }
        input[type="text"],
        input[type="email"],
        input[type="password"],
        textarea {
            width: 100%;
            padding: 12px;
            border: 2px solid #ddd;
            border-radius: 8px;
            font-size: 14px;
            font-family: Arial, sans-serif;
            transition: border-color 0.3s;
        }
        input[type="text"]:focus,
        input[type="email"]:focus,
        input[type="password"]:focus,
        textarea:focus {
            outline: none;
            border-color: #667eea;
        }
        .help-text {
            font-size: 12px;
            color: #999;
            margin-top: 5px;
        }
        .button-group {
            display: flex;
            gap: 10px;
            margin-top: 30px;
        }
        button {
            flex: 1;
            padding: 12px 20px;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
        }
        .btn-primary {
            background: #667eea;
            color: white;
        }
        .btn-primary:hover {
            background: #764ba2;
            transform: translateY(-2px);
        }
        .btn-primary:disabled {
            background: #ccc;
            cursor: not-allowed;
            transform: none;
        }
        .btn-secondary {
            background: #f0f0f0;
            color: #333;
        }
        .btn-secondary:hover {
            background: #e0e0e0;
        }
        .success-message {
            background: #4caf50;
            color: white;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        .info-box {
            background: #e3f2fd;
            border-left: 4px solid #667eea;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            font-size: 14px;
            color: #1565c0;
        }
        .code-box {
            background: #f5f5f5;
            padding: 15px;
            border-radius: 8px;
            font-family: 'Courier New', monospace;
            font-size: 12px;
            overflow-x: auto;
            margin: 15px 0;
            border: 1px solid #ddd;
        }
        textarea {
            resize: vertical;
            min-height: 100px;
            font-family: 'Courier New', monospace;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 InfinityFree সেটআপ উইজার্ড</h1>
            <p>আপনার NID অ্যাপ্লিকেশন স্থানান্তর করুন - সবকিছু স্বয়ংক্রিয়</p>
        </div>

        <div class="content">
            <!-- Step Indicator -->
            <div class="step-indicator">
                <div class="step-item <?php echo $step >= 1 ? 'active' : ''; ?><?php echo $step > 1 ? 'completed' : ''; ?>">
                    <div class="step-num">1</div>
                    <div class="step-name">ডাটাবেস</div>
                </div>
                <div class="step-item <?php echo $step >= 2 ? 'active' : ''; ?><?php echo $step > 2 ? 'completed' : ''; ?>">
                    <div class="step-num">2</div>
                    <div class="step-name">তথ্য</div>
                </div>
                <div class="step-item <?php echo $step >= 3 ? 'active' : ''; ?><?php echo $step > 3 ? 'completed' : ''; ?>">
                    <div class="step-num">3</div>
                    <div class="step-name">সম্পূর্ণ</div>
                </div>
            </div>

            <!-- STEP 1 -->
            <div class="step-content <?php echo $step == 1 ? 'active' : ''; ?>">
                <h2>ধাপ 1: ডাটাবেস এক্সপোর্ট করুন</h2>
                <p style="margin: 15px 0; color: #666;">আপনার সমস্ত আবেদন ব্যাকআপ করা হবে।</p>
                
                <div class="info-box">
                    ✓ এই ধাপে আপনার সম্পূর্ণ ডাটাবেস একটি ফাইলে সংরক্ষিত হবে যা InfinityFree এ ইমপোর্ট করা যাবে।
                </div>

                <form method="POST">
                    <input type="hidden" name="step" value="1">
                    <button type="submit" name="export_db" class="btn-primary">📥 ডাটাবেস এক্সপোর্ট করুন</button>
                </form>

                <?php if (isset($_SESSION['db_exported']) && $_SESSION['db_exported']): ?>
                    <div class="success-message" style="margin-top: 20px;">
                        ✅ ডাটাবেস এক্সপোর্ট সম্পন্ন!<br>
                        ফাইল: <strong><?php echo $_SESSION['db_file']; ?></strong>
                    </div>
                    <p style="color: #666; margin: 15px 0;">এই ফাইলটি ডাউনলোড করুন এবং InfinityFree phpMyAdmin এ ইমপোর্ট করুন।</p>
                    <form method="POST">
                        <input type="hidden" name="step" value="2">
                        <button type="submit" class="btn-primary">পরবর্তী ধাপ →</button>
                    </form>
                <?php endif; ?>
            </div>

            <!-- STEP 2 -->
            <div class="step-content <?php echo $step == 2 ? 'active' : ''; ?>">
                <h2>ধাপ 2: InfinityFree তথ্য পূরণ করুন</h2>
                <p style="margin: 15px 0; color: #666;">InfinityFree ড্যাশবোর্ড থেকে এই তথ্য কপি করে এখানে পেস্ট করুন।</p>

                <form method="POST">
                    <input type="hidden" name="step" value="2">
                    
                    <div class="form-group">
                        <label>MySQL Hostname</label>
                        <input type="text" name="hostname" placeholder="sql1.infinityfree.com" required>
                        <div class="help-text">Dashboard → MySQL Databases → Hostname কলাম দেখুন</div>
                    </div>

                    <div class="form-group">
                        <label>Database Username</label>
                        <input type="text" name="username" placeholder="if0_xxxxx_niduser" required>
                        <div class="help-text">আপনি নিজে তৈরি করেছেন</div>
                    </div>

                    <div class="form-group">
                        <label>Database Password</label>
                        <input type="password" name="password" placeholder="আপনার পাসওয়ার্ড" required>
                        <div class="help-text">আপনি নিজে তৈরি করেছেন</div>
                    </div>

                    <div class="form-group">
                        <label>Database Name</label>
                        <input type="text" name="database" placeholder="nid_applications" value="nid_applications" required>
                        <div class="help-text">সাধারণত: nid_applications</div>
                    </div>

                    <div class="form-group">
                        <label>আপনার Domain</label>
                        <input type="text" name="domain" placeholder="https://mynidapp.ml/" required>
                        <div class="help-text">আপনার InfinityFree ডোমেইন (সম্পূর্ণ URL)</div>
                    </div>

                    <div class="button-group">
                        <button type="submit" name="save_config" class="btn-primary">তথ্য সংরক্ষণ করুন</button>
                    </div>
                </form>

                <?php if (isset($_SESSION['infinity_config'])): ?>
                    <div class="success-message" style="margin-top: 20px;">
                        ✅ তথ্য সংরক্ষিত হয়েছে!
                    </div>
                    <form method="POST">
                        <input type="hidden" name="step" value="3">
                        <button type="submit" class="btn-primary">পরবর্তী ধাপ →</button>
                    </form>
                <?php endif; ?>
            </div>

            <!-- STEP 3 -->
            <div class="step-content <?php echo $step == 3 ? 'active' : ''; ?>">
                <h2>ধাপ 3: ফাইল প্রস্তুত করুন</h2>
                <p style="margin: 15px 0; color: #666;">আপনার config.php ফাইল তৈরি করা হচ্ছে...</p>

                <form method="POST">
                    <input type="hidden" name="step" value="3">
                    <button type="submit" name="generate_files" class="btn-primary">⚙️ ফাইল তৈরি করুন</button>
                </form>

                <?php if (isset($_SESSION['files_ready']) && $_SESSION['files_ready']): ?>
                    <div class="success-message" style="margin-top: 20px;">
                        ✅ সবকিছু প্রস্তুত!
                    </div>

                    <div class="info-box" style="margin-top: 20px;">
                        <strong>এখন করার কাজ:</strong><br>
                        1. <code>config_infinityfree.php</code> ফাইল ডাউনলোড করুন<br>
                        2. নাম পরিবর্তন করুন: <code>config.php</code><br>
                        3. FileZilla দিয়ে InfinityFree এ আপলোড করুন<br>
                        4. Dashboard খুলুন এবং পরীক্ষা করুন
                    </div>

                    <h3 style="margin: 20px 0 10px;">ডাউনলোড করুন:</h3>
                    <div class="code-box">
                        <a href="config_infinityfree.php" download style="color: #667eea; text-decoration: none;">📥 config_infinityfree.php ডাউনলোড করুন</a>
                    </div>

                    <h3 style="margin: 20px 0 10px;">পরবর্তী ধাপ:</h3>
                    <div class="info-box">
                        <strong>FileZilla এ:</strong><br>
                        1. public_html ফোল্ডারে যান<br>
                        2. এই ফাইলগুলি আপলোড করুন: init_nid_system.php, submit_form.html, submit_application.php, nid_dashboard.php, nid_view.php, nid_update_status.php, db.php, nid_index.html<br>
                        3. config_infinityfree.php (নাম পরিবর্তন করে config.php হিসেবে) আপলোড করুন
                    </div>

                    <form method="POST" style="margin-top: 30px;">
                        <button type="button" onclick="location.href='nid_dashboard.php'" class="btn-secondary" style="flex: 1;">← ড্যাশবোর্ডে ফিরুন</button>
                    </form>
                <?php endif; ?>
            </div>
        </div>
    </div>
</body>
</html>
