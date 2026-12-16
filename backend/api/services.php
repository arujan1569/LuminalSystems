
<?php

// Allow React frontend to access this API
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Handle browser preflight requests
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

// Connect to database
require_once __DIR__ . "/../config/db.php";

try {

    // Retrieve active services
    $sql = "SELECT service_id, service_name, slug, description
            FROM services
            WHERE status = 'active'
            ORDER BY service_id ASC";

    $result = $conn->query($sql);

    $services = $result->fetch_all(MYSQLI_ASSOC);

    // Return JSON response
    echo json_encode([
        "success" => true,
        "data" => $services
    ]);

    $conn->close();

} catch (Throwable $e) {

    error_log("Services API error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve services"
    ]);

}
