
<?php

// CORS configuration
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight requests
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// Only GET requests
if ($_SERVER["REQUEST_METHOD"] !== "GET") {

    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed"
    ]);

    exit;
}

// Start PHP session
session_start();

// Check whether customer is logged in
if (!isset($_SESSION["user_id"])) {

    http_response_code(401);

    echo json_encode([
        "success" => false,
        "authenticated" => false,
        "message" => "User is not logged in."
    ]);

    exit;
}

// Return authenticated user information
echo json_encode([
    "success" => true,
    "authenticated" => true,
    "user" => [
        "user_id" => $_SESSION["user_id"],
        "full_name" => $_SESSION["full_name"],
        "email" => $_SESSION["email"],
        "role" => $_SESSION["role"]
    ]
]);

?>
