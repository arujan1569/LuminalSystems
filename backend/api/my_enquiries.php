
<?php

// CORS configuration
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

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

// Check customer authentication
if (!isset($_SESSION["user_id"])) {

    http_response_code(401);

    echo json_encode([
        "success" => false,
        "authenticated" => false,
        "message" => "Please log in to view your enquiries."
    ]);

    exit;
}

// Get authenticated customer ID from session
$userId = (int) $_SESSION["user_id"];

// Database connection
require_once __DIR__ . "/../config/db.php";

try {

    // Retrieve only this customer's enquiries
    $sql = "SELECT
                enquiry_id,
                full_name,
                email,
                subject,
                message,
                status,
                created_at
            FROM enquiries
            WHERE user_id = ?
            ORDER BY created_at DESC";

    $stmt = $conn->prepare($sql);

    $stmt->bind_param("i", $userId);

    $stmt->execute();

    $result = $stmt->get_result();

    $enquiries = [];

    while ($row = $result->fetch_assoc()) {

        $enquiries[] = $row;

    }

    // Close database connections
    $stmt->close();
    $conn->close();

    // Successful response
    http_response_code(200);

    echo json_encode([
        "success" => true,
        "authenticated" => true,
        "total" => count($enquiries),
        "data" => $enquiries
    ]);

} catch (Throwable $e) {

    error_log("My Enquiries API error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve enquiries."
    ]);

}

?>
