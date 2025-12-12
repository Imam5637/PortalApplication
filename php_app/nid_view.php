<?php
require_once 'db.php';

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($id <= 0) {
    die('Invalid application ID');
}

$db = getDB();
$conn = $db->getConnection();

$sql = "SELECT * FROM nid_applications WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param('i', $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    die('Application not found');
}

$app = $result->fetch_assoc();
$stmt->close();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>View Application - NID Server</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <style>
        :root {
            --primary: #667eea;
            --secondary: #764ba2;
        }

        body {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        .navbar {
            background: rgba(255, 255, 255, 0.95);
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            padding: 1rem 0;
            margin-bottom: 30px;
        }

        .navbar-brand {
            color: var(--primary) !important;
            font-weight: 700;
            font-size: 1.5rem;
        }

        .container-main {
            max-width: 900px;
            margin: 0 auto;
            padding: 0 20px;
        }

        .card {
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            border: none;
            border-radius: 10px;
            margin-bottom: 30px;
        }

        .card-header {
            background: var(--primary);
            color: white;
            border-radius: 10px 10px 0 0 !important;
            padding: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .card-title {
            color: white;
            margin: 0;
            font-weight: 700;
        }

        .back-btn {
            background: rgba(255, 255, 255, 0.2);
            border: none;
            color: white;
            padding: 8px 16px;
            border-radius: 5px;
            cursor: pointer;
            text-decoration: none;
            transition: all 0.3s;
        }

        .back-btn:hover {
            background: rgba(255, 255, 255, 0.3);
            text-decoration: none;
            color: white;
        }

        .info-group {
            margin-bottom: 25px;
        }

        .info-label {
            color: var(--primary);
            font-weight: 700;
            margin-bottom: 8px;
            font-size: 0.95rem;
        }

        .info-value {
            color: #333;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 5px;
            border-left: 4px solid var(--primary);
        }

        .status-badge {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: 600;
            font-size: 0.95rem;
        }

        .status-pending {
            background: rgba(255, 193, 7, 0.2);
            color: #cc8800;
        }

        .status-approved {
            background: rgba(40, 167, 69, 0.2);
            color: #155724;
        }

        .status-investigation {
            background: rgba(23, 162, 184, 0.2);
            color: #0c5460;
        }

        .status-rejected {
            background: rgba(220, 53, 69, 0.2);
            color: #721c24;
        }

        .actions {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }

        .btn-action {
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            text-decoration: none;
            transition: all 0.3s;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            font-size: 0.95rem;
        }

        .btn-approve {
            background: #28a745;
            color: white;
        }

        .btn-approve:hover {
            background: #218838;
        }

        .btn-investigation {
            background: #17a2b8;
            color: white;
        }

        .btn-investigation:hover {
            background: #138496;
        }

        .btn-reject {
            background: #dc3545;
            color: white;
        }

        .btn-reject:hover {
            background: #c82333;
        }

        .section-title {
            color: var(--primary);
            font-weight: 700;
            margin-top: 30px;
            margin-bottom: 20px;
            border-bottom: 2px solid var(--primary);
            padding-bottom: 10px;
        }

        @media (max-width: 768px) {
            .card-header {
                flex-direction: column;
                gap: 15px;
                align-items: flex-start;
            }

            .actions {
                flex-direction: column;
            }

            .btn-action {
                width: 100%;
                justify-content: center;
            }
        }
    </style>
</head>
<body>
    <nav class="navbar">
        <div class="container-main">
            <a class="navbar-brand" href="nid_dashboard.php">
                <i class="fas fa-server"></i> NID Application Server
            </a>
        </div>
    </nav>

    <div class="container-main">
        <div class="card">
            <div class="card-header">
                <h5 class="card-title"><i class="fas fa-file-alt"></i> Application Details</h5>
                <a href="nid_dashboard.php" class="back-btn"><i class="fas fa-arrow-left"></i> Back</a>
            </div>
            <div class="card-body" style="padding: 30px;">
                <div class="row">
                    <div class="col-md-6">
                        <div class="info-group">
                            <div class="info-label"><i class="fas fa-id-card"></i> Application ID</div>
                            <div class="info-value"><?php echo htmlspecialchars($app['application_id']); ?></div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="info-group">
                            <div class="info-label"><i class="fas fa-check-circle"></i> Status</div>
                            <div class="info-value">
                                <span class="status-badge status-<?php echo strtolower($app['status']); ?>">
                                    <?php echo htmlspecialchars($app['status']); ?>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row">
                    <div class="col-md-6">
                        <div class="info-group">
                            <div class="info-label"><i class="fas fa-user"></i> Applicant Name (Bangla)</div>
                            <div class="info-value" style="text-align: right; direction: rtl;">
                                <?php echo htmlspecialchars($app['applicant_name_bangla']); ?>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="info-group">
                            <div class="info-label"><i class="fas fa-number"></i> NID Number</div>
                            <div class="info-value"><?php echo htmlspecialchars($app['nid']); ?></div>
                        </div>
                    </div>
                </div>

                <div class="row">
                    <div class="col-md-6">
                        <div class="info-group">
                            <div class="info-label"><i class="fas fa-tag"></i> Application Type</div>
                            <div class="info-value"><?php echo htmlspecialchars($app['application_type']); ?></div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="info-group">
                            <div class="info-label"><i class="fas fa-calendar"></i> Submitted</div>
                            <div class="info-value"><?php echo date('d M Y - H:i:s', strtotime($app['created_at'])); ?></div>
                        </div>
                    </div>
                </div>

                <div class="info-group">
                    <div class="info-label"><i class="fas fa-history"></i> Last Updated</div>
                    <div class="info-value"><?php echo date('d M Y - H:i:s', strtotime($app['updated_at'])); ?></div>
                </div>

                <hr style="margin: 30px 0;">

                <h5 class="section-title"><i class="fas fa-cogs"></i> Update Status</h5>
                <div class="actions">
                    <?php if ($app['status'] !== 'Approved'): ?>
                        <form method="POST" action="nid_update_status.php" style="display: inline;">
                            <input type="hidden" name="id" value="<?php echo $app['id']; ?>">
                            <input type="hidden" name="status" value="Approved">
                            <button type="submit" class="btn-action btn-approve" onclick="return confirm('Approve this application?')">
                                <i class="fas fa-check"></i> Approve
                            </button>
                        </form>
                    <?php endif; ?>

                    <?php if ($app['status'] !== 'Investigation'): ?>
                        <form method="POST" action="nid_update_status.php" style="display: inline;">
                            <input type="hidden" name="id" value="<?php echo $app['id']; ?>">
                            <input type="hidden" name="status" value="Investigation">
                            <button type="submit" class="btn-action btn-investigation" onclick="return confirm('Send for investigation?')">
                                <i class="fas fa-search"></i> Investigation
                            </button>
                        </form>
                    <?php endif; ?>

                    <?php if ($app['status'] !== 'Rejected'): ?>
                        <form method="POST" action="nid_update_status.php" style="display: inline;">
                            <input type="hidden" name="id" value="<?php echo $app['id']; ?>">
                            <input type="hidden" name="status" value="Rejected">
                            <button type="submit" class="btn-action btn-reject" onclick="return confirm('Reject this application?')">
                                <i class="fas fa-times"></i> Reject
                            </button>
                        </form>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
