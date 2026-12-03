<?php
function curlOperation($url, $token, $method, $vars = array())
{
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_URL, $url);

    if ($method == "POST") {
        curl_setopt($ch, CURLOPT_POST, 1);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($vars));
    }

    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

    // Adding the Authorization header for Bearer Token
    $headers = [
        "Authorization: Bearer " . $token,  // Ensure this is uncommented
        "Accept: application/json",
        "Content-Type: application/json"
    ];

    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    $response = curl_exec($ch);
    if (curl_errno($ch)) {
        echo 'Curl error: ' . curl_error($ch);
    }

    curl_close($ch);
    return datajson_to_array_curl($response);
}

function datajson_to_array_curl($data)
{
    return json_decode($data, true);
}
// for pass body 
function DFA($data)
{
    echo "<pre>";
    print_r($data);
    exit;
}



function getContent($content_key, $apiCallUrl, $lang = 'en')
{
    $url = $apiCallUrl . 'translate/' . urlencode($content_key) . '/' . $lang;
    $CMSFooterMenus = curlOperation($url, '', "GET");
    return $CMSFooterMenus;
}


function isBase64($string)
{
    // Check if the string is base64 encoded using regex
    return (bool) preg_match('/^[a-zA-Z0-9\/\r\n+]*={0,2}$/', $string);
}

function getSpecialityNames($specialities)
{
    return implode(', ', array_column($specialities, 'speciality_name'));
}

function getServiceNames($service)
{
    return implode(', ', array_column($service, 'service_name'));
}


function getConfig($apiCallUrl, $code)
{
    $ConfigSettings = [];
    if (isset($_SESSION['token'])) {
        $url = $apiCallUrl . 'config/get/' . $code;
        $ConfigSettings = curlOperation($url, $_SESSION['token'], "GET");
    }
    return $ConfigSettings;
}
