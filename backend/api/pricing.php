
<?php

// CORS configuration
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Vary: Origin");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// Allow GET requests only
if ($_SERVER["REQUEST_METHOD"] !== "GET") {

    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed"
    ]);

    exit;
}

// Database connection
require_once __DIR__ . "/../config/db.php";

try {

    // Retrieve active pricing plans
    $sql = "SELECT plan_id, plan_name, price,
                   description, billing_type
            FROM pricing_plans
            WHERE status = 'active'
            ORDER BY plan_id ASC";

    $result = $conn->query($sql);

    $plans = $result->fetch_all(MYSQLI_ASSOC);

    // Return JSON response
    echo json_encode([
        "success" => true,
        "data" => $plans
    ]);

    $conn->close();

} catch (Throwable $e) {

    error_log("Pricing API error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve pricing plans"
    ]);

}
