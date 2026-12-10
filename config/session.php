<?php
include(__DIR__ . "/config.php");

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'POST' && !empty($_POST['token'])) {
    session_regenerate_id(true);
    $_SESSION['token']         = $_POST['token'];
    $_SESSION['loginUserId']   = $_POST['loginUserId'] ?? '';
    $_SESSION['loginUserRole'] = $_POST['loginUserRole'] ?? '';
    $_SESSION['loginUserName'] = $_POST['loginUserName'] ?? '';
    $_SESSION['roleName']      = $_POST['roleName'] ?? 'Administrator';
    $_SESSION['hospitalId']    = '';

    echo json_encode(['status' => true, 'redirect' => $siteUrl . 'dashboard']);
    exit();
}

http_response_code(400);
echo json_encode(['status' => false, 'message' => 'Invalid request']);