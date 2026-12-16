
<?php

// Get requested URL path
$path = parse_url(
    $_SERVER['REQUEST_URI'],
    PHP_URL_PATH
);

// Allowed API endpoints
$allowedRoutes = [

    // Authentication
    '/api/login.php',
    '/api/register.php',
    '/api/logout.php',
    '/api/check_session.php',

    // Pricing and services
    '/api/pricing.php',
    '/api/services.php',

    // Customer enquiries
    '/api/contact.php',
    '/api/my_enquiries.php',

    // Payment endpoints
    '/api/create_payment.php',
    '/api/create_epay_payment.php',
    '/api/epay_webhook.php',

    // Health check
    '/api/tunnel-health.php',

    '/api/payment_status.php',

    '/api/create_firebase_customer.php',

];

// JSON response header
header('Content-Type: application/json; charset=UTF-8');

// Check allowed route
if (!in_array($path, $allowedRoutes, true)) {

    http_response_code(404);

    echo json_encode([
        'success' => false,
        'message' => 'Endpoint not allowed'
    ]);

    exit;
}

// Build safe local file path
$file = __DIR__ . DIRECTORY_SEPARATOR .
        str_replace('/', DIRECTORY_SEPARATOR, ltrim($path, '/'));

// Check file exists
if (!is_file($file)) {

    http_response_code(404);

    echo json_encode([
        'success' => false,
        'message' => 'Endpoint file not found'
    ]);

    exit;
}

// Execute requested PHP endpoint
require $file;
