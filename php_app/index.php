<?php
// ডাশবোর্ড অথবা সেটআপ উইজার্ড দেখান
if (file_exists('config.php')) {
    header('Location: nid_dashboard.php');
} else {
    // প্রথমবার - সেটআপ দেখান
    header('Location: infinityfree_setup.php');
}
?>
