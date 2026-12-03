<?php
include(__DIR__ . "/config/config.php");
session_unset();     // Remove session variables
session_destroy();
header("location:".$siteUrl."sign-in");
exit;
?>