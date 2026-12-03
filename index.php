<?php
// Set the X-Frame-Options header to DENY (or SAMEORIGIN)
header('X-Frame-Options: DENY');
include(__DIR__ . "/config/config.php");
include(__DIR__ . "/config/phpfunction.php");
include(__DIR__ . '/config/route.php');

include "includes/headerStyle.php";

if (isset($_SESSION['token'])) {
    $token_value = $_SESSION['token'];
    $loginRoleId = $_SESSION['loginUserRole'];
    if (!in_array($pageType, ['privacy-policy', 'terms-and-conditions', 'support', 'delete-accounts'])) {
        include "includes/header.php";
    }
} else {
    if (!in_array($pageType, ['forgot-password', 'sign-in', 'change-password', 'privacy-policy', 'terms-and-conditions', 'support', 'delete-accounts'])) {
        header("location: " . $siteUrl . "sign-in");
        exit();
    }
}
?>



<?php
// Include the corresponding page
include $pagePath;

?>



<?php include "includes/footer.php"; ?>
