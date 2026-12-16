
<?php

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed'
    ]);

    exit;
}

echo json_encode([
    'success' => true,
    'message' => 'Luminal Systems PHP server is reachable.',
    'service' => 'PayHere development callback'
]);
