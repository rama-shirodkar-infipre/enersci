<?php
include(__DIR__ . "/config.php");
// Start the session and set the Secure and HttpOnly flags on the cookie
// session_set_cookie_params([
//     'lifetime' => 0,  // Session cookie that expires when the browser is closed
//     'path' => '/',
//     'domain' => '', // set a proper domain if required
//     'secure' => true,  // ensure cookie is sent over HTTPS
//     'httponly' => true, // restrict access to cookies from JavaScript
//     'samesite' => 'Strict', // Enforce same-site cookies policy
//   ]);

//   // Regenerate the session ID to prevent session fixation attacks
//   session_regenerate_id(true); 

if (isset($_POST['token'])) {
    $_SESSION['token'] = $_POST['token'];
    $_SESSION['loginUserId'] = $_POST['loginUserId'];
    $_SESSION['loginUserRole'] =  $_POST['loginUserRole'];
    $_SESSION['loginUserName'] =  $_POST['loginUserName'];
    $_SESSION['roleName'] =  $_POST['roleName'];
    $_SESSION['hospitalId'] =  isset($_POST['hospitalId'])?$_POST['hospitalId']:'';
    header("location: " . $siteUrl);
    exit();
}
