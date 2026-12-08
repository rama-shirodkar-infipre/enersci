<?php
$role = 1;
// Function to extract the page type from the URL
function getPageTypeFromUrl($currentUrl)
{
    $requestUri = trim(parse_url($currentUrl, PHP_URL_PATH), '/');
    $urlArr = explode('/', $requestUri);
    return end($urlArr);
}


// Page mappings for simple routes
$pageMapping = [
    'sign-in' => 'static/sign-in',
    'logout' => 'static/logout',
    'delete-accounts' => 'static/delete-accounts',
    'privacy-policy' => 'static/privacy-policy',
    'terms-and-conditions' => 'static/terms-and-conditions',
    'forgot-password' => 'static/forgot-password',
    'change-password' => 'static/change-password',
    'login-change-password' => 'static/login-change-password',
    'profile' => 'static/profile',
    'dashboard' => 'dashboard/dashboard',
    'analytics' => 'analytics/analytics',
    'patients' => 'patients/patients',
    'cardiologists' => 'cardiologists/cardiologists',
    'ecg' => 'ecg/ecg',
    'consultations' => 'consultations/consultations',
    'emergency' => 'emergency/emergency',
    'specialists' => 'specialists/specialists',
    'payments' => 'payments/payments',
    'reports' => 'reports/reports',
    'notifications' => 'notifications/notifications',
    'support' => 'support/support',
    'facilities' => 'facilities/facilities',
    'fieldnetwork' => 'fieldnetwork/fieldnetwork',
    'users' => 'users/users',
    'infrastructure' => 'infrastructure/infrastructure',
    'settings' => 'settings/settings'
];

// Management page paths with possible actions for each entity
$managementPages = [
    'hospital-management' => [
        'hospital' => ['list', 'view', 'add', 'edit', 'add-doctor'],

    ],
    'patient-management' => [
        'patient' => ['list', 'view', 'edit']
    ],
    'medical-professional-management' => [
        'medical-professional' => ['list', 'view', 'add']
    ],
    'manage-medical-care-options' => [
        'medical-care' => ['list', 'add']
    ],
    'role-access' => [
        'role-access' => ['view']
    ],
    'rating-management' => [
        'rating' => ['list']
    ],
    'config-management' => [
        'config' => ['view']
    ],
    'commission-management' => [
        'commission' => ['list', 'view', 'transaction-view', 'payout-view']
    ],
    'transaction' => [
        'transaction' => ['list', 'view']
    ],
    'appointment-management' => [
        'appointment' => ['list', 'view']
    ],
    'user-management' => [
        'user' => ['list', 'add', 'view']
    ],
    'radiologytest' => [
        'radiologytest' => ['list', 'view', 'edit']
    ],
    'diagnosis' => [
        'diagnosis' => ['list', 'view', 'edit']
    ],
    'medicines' => [
        'medicines' => ['list', 'view', 'edit']
    ],
    'lab-test' => [
        'lab-test' => ['list', 'view', 'edit']
    ],
    'faq-management' => [
        'faq' => ['list', 'view', 'edit', 'add']
    ],
    'delete-account' => [
        'deleteAccount' => ['list']
    ],
    'media-master' => [
        'media' => ['list', 'add',]
    ],
    'speciality-master' => [
        'speciality' => ['list']
    ],
    'pages-master' => [
        'pages' => ['list']
    ],
];

if (isset($_SESSION['token']) && $_SESSION['token'] !== 'demo-session') {
    $api_url_config = $apiCallUrl . "config/view";
    $configData = curlOperation($api_url_config, $_SESSION['token'], "GET");
    // DFA($configData);
    if ($configData['status'] == 1) {
        $dataOfConfig = $configData['data'];
        $configMap = [
            "debug_flag" => "debug_flag",
        ];

        foreach ($dataOfConfig as $config) {
            if (isset($configMap[$config['config_code']])) {
                $configValue = $config['config_value']; // Prevent XSS
                if ($configValue == 1) {
                    header("Location: " . $siteUrl . "modules/maintenance/error-maintenance.php");
                    exit();
                }
            }
        }
    }

    $api_url_config_user = $apiCallUrl . "config/get/user_for_approval";
    $configUserData = curlOperation($api_url_config_user, $_SESSION['token'], "GET");
    if ($configUserData['status']) {
        $dataOfConfigUser = $configUserData['data'];
        $get_user_for_approval_id = $dataOfConfigUser['config_value'];
    }
}

// Get current page from URL and action if available
$currentUrl = $_SERVER['REQUEST_URI'];
$pageType = getPageTypeFromUrl($currentUrl);
$urlActionType = isset($_GET['action']) ? $_GET['action'] : '';
$pageJsPath = '';
// echo $pageType; 
// DFA($managementPages);
// Handling dynamic management pages
if (array_key_exists($pageType, $managementPages)) {
    // Get the entity (e.g., 'hospital', 'patient') from the management type
    $entity = key($managementPages[$pageType]);

    // Get the available actions for this entity
    $availableActions = $managementPages[$pageType][$entity];

    // Default to 'list' if no action is provided
    $action = empty($urlActionType) ? $availableActions[0] : $urlActionType;

    // DFA($urlActionType); exit;
    // Validate that the action exists, otherwise default to 'list'
    if (!in_array($action, $availableActions)) {
        $action = $availableActions[0]; // Default to 'list' if invalid action
    }
    //  print_r([0]);
    // Build the path for the page based on the entity and action
    $pagePath = 'modules/' . $pageType . '/' . $entity . '-' . $action . '.php';
    $managementJsFile = 'modules/' . $pageType . '/js/' . $entity . '-' . $action . '.js';
    if (file_exists(__DIR__ . '/../' . $managementJsFile)) {
        $pageJsPath = $managementJsFile;
    }
} else {
    // For non-management pages, use the simple mapping
    $pagePath = isset($pageMapping[$pageType]) ? 'modules/' . $pageMapping[$pageType] . '.php' : 'modules/dashboard/dashboard.php';

    // Replace ".php" with ".js" and insert "js/" after "static/"
    $pagePathOnlyJs = str_replace('static/', 'static/js/', $pagePath);
    $pagePathOnlyJs = str_replace('.php', '.js', $pagePathOnlyJs);
    if (preg_match('#^modules/([^/]+)/([^/]+)\.php$#', $pagePath, $templateRoute)) {
        $templateJsPath = 'modules/' . $templateRoute[1] . '/js/' . $templateRoute[2] . '.js';
        if (file_exists(__DIR__ . '/../' . $templateJsPath)) {
            $pageJsPath = $templateJsPath;
        } else {
            $pageJsPath = $pagePathOnlyJs;
        }
    } else {
        $pageJsPath = $pagePathOnlyJs;
    }
}
