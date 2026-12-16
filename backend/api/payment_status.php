<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

function respond($status, $data)
{
    http_response_code($status);
    echo json_encode($data);
    exit;
}

// Handle preflight request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// Allow GET requests only
if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    respond(405, [
        "success" => false,
        "message" => "Method not allowed."
    ]);
}

// Start PHP session
if (session_status() !== PHP_SESSION_ACTIVE) {

    if (!session_start()) {
        error_log("Payment status: session start failed.");

        respond(500, [
            "success" => false,
            "message" => "Unable to start session."
        ]);
    }
}

// Check authenticated customer
if (!isset($_SESSION["user_id"])) {

    error_log("Payment status: user session missing.");

    respond(401, [
        "success" => false,
        "message" => "Please log in."
    ]);
}

// Retrieve authenticated customer ID
$userId = (int) $_SESSION["user_id"];

if ($userId <= 0) {
    respond(401, [
        "success" => false,
        "message" => "Invalid customer session."
    ]);
}

session_write_close();

// Get order reference
$orderReference = $_GET["order_reference"] ?? "";

if (
    !is_string($orderReference) ||
    !preg_match('/^LS-[0-9]{8}-[A-F0-9]{8}$/', $orderReference)
) {
    respond(422, [
        "success" => false,
        "message" => "Invalid order reference."
    ]);
}

try {

    require_once __DIR__ . "/../config/db.php";

    // Retrieve only the logged-in customer's order
    $stmt = $conn->prepare(
        "SELECT
            o.order_id,
            o.order_reference,
            o.plan_name,
            o.amount,
            o.currency,
            o.order_status,
            p.payment_status
         FROM orders o
         INNER JOIN payments p
            ON o.order_id = p.order_id
         WHERE o.order_reference = ?
           AND o.user_id = ?
           AND p.payment_provider = 'epay'
         ORDER BY p.payment_id DESC
         LIMIT 1"
    );

    $stmt->bind_param(
        "si",
        $orderReference,
        $userId
    );

    $stmt->execute();

    $result = $stmt->get_result();
    $order = $result->fetch_assoc();

    $stmt->close();

    if (!$order) {
        respond(404, [
            "success" => false,
            "message" => "Order not found."
        ]);
    }

    $verified =
        $order["order_status"] === "paid" &&
        $order["payment_status"] === "successful";

    respond(200, [
        "success" => true,
        "payment_verified" => $verified,
        "data" => $order
    ]);

} catch (Throwable $e) {

    error_log(
        "Payment status error: " . $e->getMessage()
    );

    respond(500, [
        "success" => false,
        "message" => "Unable to retrieve payment status."
    ]);
}