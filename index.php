<?php
// Set the X-Frame-Options header to DENY (or SAMEORIGIN)
header('X-Frame-Options: DENY');
include(__DIR__ . "/config/config.php");
include(__DIR__ . "/config/phpfunction.php");
include(__DIR__ . '/config/route.php');


// logout 

if ($pageType === 'logout') {
    include __DIR__ . '/logout.php';
    exit();
}


// Use the template login screen for the existing sign-in route.

if ($pagePath === 'modules/static/sign-in.php') {

     if (!empty($_SESSION['token'])) {           
        header('Location: ' . $siteUrl . 'dashboard');
        exit();
    }
    
    $templatePage = 'sign-in';
    include __DIR__ . '/includes/template-headerStyle.php';
    echo '<body class="template-login">';
    include __DIR__ . '/modules/static/sign-in.php';
    include __DIR__ . '/includes/template-footer.php';
    exit();
}

// Password setup and recovery pages must remain standalone even when an admin
// session exists in this browser (for example, when opening an invite email).
if (in_array($pageType, ['forgot-password', 'change-password'], true)) {
    $templatePage = 'sign-in';
    include __DIR__ . '/includes/template-headerStyle.php';
    echo '<body class="template-login">';
    include __DIR__ . '/' . $pagePath;
    include __DIR__ . '/includes/template-footer.php';
    exit();
}

$isTemplateRoute = $pagePath === 'modules/dashboard/dashboard.php' || in_array($pageType, [
    'dashboard', 'analytics', 'patients', 'cardiologists', 'ecg', 'consultations',
    'emergency', 'specialists', 'payments', 'reports', 'notifications', 'support',
    'facilities', 'fieldnetwork', 'users', 'access-control', 'module-master', 'infrastructure', 'coremaster', 'settings'
], true);

if ($isTemplateRoute && !isset($_SESSION['token'])) {
    header('Location: ' . $siteUrl . 'sign-in');
    exit();
}
if ($isTemplateRoute) {
    $templateActivePage = basename(dirname($pagePath));
    $templatePage = 'authenticated';
    include __DIR__ . '/includes/template-headerStyle.php';
    echo '<body class="template-authenticated" data-authenticated="true" data-active-page="' . htmlspecialchars($templateActivePage, ENT_QUOTES, 'UTF-8') . '">';
    echo '<div class="app visible" id="app">';
    include __DIR__ . '/includes/template-menu.php';
    echo '<main class="main">';
    include __DIR__ . '/includes/template-header.php';
    include __DIR__ . '/' . $pagePath;
    echo '</main></div>';
    include __DIR__ . '/includes/template-footer.php';
    exit();
}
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
