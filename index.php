<?php
// Set the X-Frame-Options header to DENY (or SAMEORIGIN)
header('X-Frame-Options: DENY');
include(__DIR__ . "/config/config.php");
include(__DIR__ . "/config/phpfunction.php");
include(__DIR__ . '/config/route.php');
$publicLanguageControl = '<label class="public-language-control" data-no-i18n><span>Language</span><select id="platformLanguageSelector" aria-label="Language"><option value="en">EN · English</option><option value="sv">SV · Svenska</option></select></label><style>.public-language-control{position:fixed;z-index:20;top:18px;right:22px;display:flex;align-items:center;gap:8px;padding:8px 12px;background:#fff;border:1px solid #dbe4ef;border-radius:10px;color:#526780;font:600 12px Arial,sans-serif;box-shadow:0 5px 18px #17314a12}.public-language-control select{border:0;background:transparent;color:#18324e;font:inherit;cursor:pointer}</style>';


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
    echo $publicLanguageControl;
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
    echo $publicLanguageControl;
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
    $sidebarPermissionData = null;
    $sidebarPermissionLoadFailed = false;
    $sidebarVisibleModules = [];
    $sidebarPermissionContext = stream_context_create([
        'http' => [
            'method' => 'GET',
            'header' => "Accept: application/json\r\nAuthorization: Bearer " . (string) $_SESSION['token'] . "\r\n",
            'timeout' => 8,
            'ignore_errors' => true,
        ],
    ]);
    $sidebarPermissionResponse = @file_get_contents(rtrim($apiCallUrl, '/') . '/me/permissions', false, $sidebarPermissionContext);
    if ($sidebarPermissionResponse === false) {
        $sidebarPermissionLoadFailed = true;
    } else {
        $sidebarResponseStatus = $http_response_header[0] ?? '';
        if (preg_match('/\s401\s/', $sidebarResponseStatus)) {
            header('Location: ' . $siteUrl . 'sign-in');
            exit();
        }        $sidebarPermissionPayload = json_decode($sidebarPermissionResponse, true);
        if (is_array($sidebarPermissionPayload['data'] ?? null)) {
            $sidebarPermissionData = $sidebarPermissionPayload['data'];
            $sidebarPermissions = $sidebarPermissionData['permissions'] ?? [];
            $sidebarVisibleModules = array_values(array_filter($sidebarPermissionData['modules'] ?? [], static function (array $module) use ($sidebarPermissions): bool {
                $permission = $sidebarPermissions[$module['key'] ?? ''] ?? [];
                return !empty($module['is_active']) && !empty($module['is_navigation'])
                    && !empty($module['page_key']) && !empty($permission['can_view']);
            }));
            $sidebarSeenPages = [];
            $sidebarVisibleModules = array_values(array_filter($sidebarVisibleModules, static function (array $module) use (&$sidebarSeenPages): bool {
                $pageKey = (string) $module['page_key'];
                if (isset($sidebarSeenPages[$pageKey])) { return false; }
                $sidebarSeenPages[$pageKey] = true;
                return true;
            }));
            $sidebarRoleCodes = array_column($sidebarPermissionData['roles'] ?? [], 'code');
            $sidebarCanRecoverPermissions = in_array('admin', $sidebarRoleCodes, true) || in_array('super_admin', $sidebarRoleCodes, true);
            $sidebarIsPermissionRecoveryPage = in_array($templateActivePage, ['access-control', 'module-master'], true);
            $sidebarActivePageAllowed = in_array($templateActivePage, array_column($sidebarVisibleModules, 'page_key'), true);
            if (!$sidebarActivePageAllowed && !($sidebarCanRecoverPermissions && $sidebarIsPermissionRecoveryPage)) {
                if (!empty($sidebarVisibleModules[0]['page_key'])) {
                    header('Location: ' . $siteUrl . rawurlencode((string) $sidebarVisibleModules[0]['page_key']));
                    exit();
                }
                http_response_code(403);
                exit('No sidebar modules are assigned to this account. Contact an administrator.');
            }
        } else {
            $sidebarPermissionLoadFailed = true;
        }
    }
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



