
<?php

// CORS configuration
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

function respond($status, $data) {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

// Only POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(405, [
        "success" => false,
        "message" => "Method not allowed"
    ]);
}

// Start authenticated session
session_start();

$userId = (int)($_SESSION["user_id"] ?? 0);

if ($userId <= 0) {
    respond(401, [
        "success" => false,
        "message" => "Please log in first."
    ]);
}

// Read JSON
$input = json_decode(file_get_contents("php://input"), true);

if (!is_array($input)) {
    respond(400, [
        "success" => false,
        "message" => "Invalid request data."
    ]);
}

// Validate plan
$planId = filter_var(
    $input["plan_id"] ?? null,
    FILTER_VALIDATE_INT
);

if (!$planId || $planId <= 0) {
    respond(422, [
        "success" => false,
        "message" => "Invalid pricing plan."
    ]);
}

// Database connection
require_once __DIR__ . "/../config/db.php";

try {

    // Retrieve actual customer information
    $userStmt = $conn->prepare(
        "SELECT full_name, email, phone
         FROM users
         WHERE user_id = ?
         LIMIT 1"
    );

    $userStmt->bind_param("i", $userId);
    $userStmt->execute();

    $user = $userStmt->get_result()->fetch_assoc();
    $userStmt->close();

    if (!$user) {
        respond(401, [
            "success" => false,
            "message" => "Customer account not found."
        ]);
    }

    // Get phone and address
    $phone = trim(
        $input["billing_phone"]
        ?? $input["phone"]
        ?? $user["phone"]
        ?? ""
    );

    $address = trim(
        $input["billing_address"]
        ?? $input["address"]
        ?? ""
    );

    if (strlen($phone) < 7 || strlen($phone) > 30) {
        respond(422, [
            "success" => false,
            "message" => "Please enter a valid phone number."
        ]);
    }

    if (strlen($address) > 255) {
        respond(422, [
            "success" => false,
            "message" => "Address is too long."
        ]);
    }

    // Retrieve plan and price from database
    // Never trust a price sent by React
    $planStmt = $conn->prepare(
        "SELECT plan_id, plan_name, price
         FROM pricing_plans
         WHERE plan_id = ? AND status = 'active'
         LIMIT 1"
    );

    $planStmt->bind_param("i", $planId);
    $planStmt->execute();

    $plan = $planStmt->get_result()->fetch_assoc();
    $planStmt->close();

    if (!$plan) {
        respond(404, [
            "success" => false,
            "message" => "Pricing plan not found."
        ]);
    }

    // Format LKR amount
    $price = number_format(
        (float)$plan["price"],
        2,
        ".",
        ""
    );

    // ePay requires integer minor units
    $amountMinor = (int)str_replace(".", "", $price);

    // Environment secret
    $secretKey = getenv("EPAY_SECRET_KEY");

    if (
        !$secretKey ||
        strpos($secretKey, "sk_test_") !== 0
    ) {
        respond(500, [
            "success" => false,
            "message" => "Sandbox payment configuration missing."
        ]);
    }

    // Generate unique order reference
    $orderReference =
        "LS-" . strtoupper(bin2hex(random_bytes(8)));

    // Create order and initial payment record
    $conn->begin_transaction();

    $orderStmt = $conn->prepare(
        "INSERT INTO orders
        (
            order_reference,
            user_id,
            plan_id,
            plan_name,
            amount,
            currency,
            billing_name,
            billing_email,
            billing_phone,
            billing_address,
            order_status
        )
        VALUES (?, ?, ?, ?, ?, 'LKR', ?, ?, ?, ?, 'pending')"
    );

    $orderStmt->bind_param(
        "siissssss",
        $orderReference,
        $userId,
        $planId,
        $plan["plan_name"],
        $price,
        $user["full_name"],
        $user["email"],
        $phone,
        $address
    );

    $orderStmt->execute();

    $orderId = $conn->insert_id;
    $orderStmt->close();

    // Create payment record
    $paymentStmt = $conn->prepare(
        "INSERT INTO payments
        (order_id, payment_provider, amount, currency, payment_status)
        VALUES (?, 'epay', ?, 'LKR', 'initiated')"
    );

    $paymentStmt->bind_param("is", $orderId, $price);
    $paymentStmt->execute();

    $paymentId = $conn->insert_id;
    $paymentStmt->close();

    $conn->commit();

    // ePay payment request
    $payload = [
        "amount" => $amountMinor,
        "currency" => "LKR",
        "description" => "Luminal Systems - " . $plan["plan_name"],
        "order_id" => $orderReference,
        "customer" => [
            "name" => $user["full_name"],
            "email" => $user["email"]
        ],
        "return_url" => "http://localhost:5173/checkout/return",
        "cancel_url" => "http://localhost:5173/pricing"
    ];

    // Connect to ePay Sandbox
    $curl = curl_init(
        "https://sandbox-api.epay.lk/v1/payments"
    );

    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => [
            "Authorization: Bearer " . $secretKey,
            "Content-Type: application/json",
            "Idempotency-Key: luminal-" . $orderReference
        ],
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 30
    ]);

    $response = curl_exec($curl);
    $curlError = curl_error($curl);
    $httpCode = curl_getinfo(
        $curl,
        CURLINFO_HTTP_CODE
    );

    curl_close($curl);

    if ($curlError) {
        error_log("ePay connection error: " . $curlError);

        respond(502, [
            "success" => false,
            "message" => "Payment request could not be confirmed. Check payment status before retrying."
        ]);
    }

    $result = json_decode($response, true);

    if ($httpCode < 200 || $httpCode >= 300) {

        error_log("ePay API error: HTTP " . $httpCode . " " . $response);

        if ($httpCode >= 400 && $httpCode < 500) {
            $failedStmt = $conn->prepare(
                "UPDATE payments
                 SET payment_status = 'failed'
                 WHERE payment_id = ?"
            );

            $failedStmt->bind_param("i", $paymentId);
            $failedStmt->execute();
            $failedStmt->close();

            $orderFailStmt = $conn->prepare(
                "UPDATE orders
                 SET order_status = 'failed'
                 WHERE order_id = ?"
            );

            $orderFailStmt->bind_param("i", $orderId);
            $orderFailStmt->execute();
            $orderFailStmt->close();
        }

        respond(502, [
            "success" => false,
            "message" => "ePay could not create the payment. Please check server logs."
        ]);
    }

    // Validate ePay response
    $checkoutUrl = $result["checkout_url"] ?? "";
    $checkoutHost = parse_url($checkoutUrl, PHP_URL_HOST);

    if (
        empty($result["id"]) ||
        $checkoutHost !== "sandbox-pay.epay.lk" ||
        parse_url($checkoutUrl, PHP_URL_SCHEME) !== "https"
    ) {
        error_log("Invalid ePay payment response.");

        respond(502, [
            "success" => false,
            "message" => "Invalid payment gateway response."
        ]);
    }

    // Update payment record
    $providerPaymentId = $result["id"];

    $updateStmt = $conn->prepare(
        "UPDATE payments
         SET provider_payment_id = ?,
             checkout_url = ?,
             payment_status = 'pending'
         WHERE payment_id = ?"
    );

    $updateStmt->bind_param(
        "ssi",
        $providerPaymentId,
        $checkoutUrl,
        $paymentId
    );

    $updateStmt->execute();
    $updateStmt->close();

    // Return checkout URL to React
    respond(201, [
        "success" => true,
        "message" => "Payment created successfully.",
        "order_reference" => $orderReference,
        "checkout_url" => $checkoutUrl
    ]);

} catch (Throwable $e) {

    if ($conn->errno || $conn->connect_errno === 0) {
        try {
            $conn->rollback();
        } catch (Throwable $ignored) {
        }
    }

    error_log("Create payment error: " . $e->getMessage());

    respond(500, [
        "success" => false,
        "message" => "Unable to create payment. Check server logs."
    ]);
}

