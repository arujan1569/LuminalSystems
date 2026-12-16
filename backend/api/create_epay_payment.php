
<?php

// CORS configuration
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

function respond($status, $data) {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

// Start authenticated customer session
session_start();

// Retrieve logged-in customer ID
$userId = filter_var(
    $_SESSION["user_id"] ?? null,
    FILTER_VALIDATE_INT
);

// Reject unauthenticated requests
if (!$userId || $userId <= 0) {
    respond(401, [
        "success" => false,
        "message" => "Please log in before making a payment."
    ]);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(405, [
        "success" => false,
        "message" => "Method not allowed."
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

// Receive billing details
$planId = filter_var(
    $input["plan_id"] ?? null,
    FILTER_VALIDATE_INT
);

$fullName = trim($input["full_name"] ?? "");
$email = trim($input["email"] ?? "");
$phone = trim($input["phone"] ?? "");
$address = trim($input["address"] ?? "");

// Receive Firebase account creation preference
$createFirebaseAccount = (
    ($input["create_firebase_account"] ?? false) === true
) ? 1 : 0;

// Validate fields
if (
    !$planId ||
    strlen($fullName) < 2 ||
    strlen($fullName) > 120 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 190 ||
    $phone === "" ||
    strlen($phone) > 30 ||
    $address === "" ||
    strlen($address) > 255
) {
    respond(422, [
        "success" => false,
        "message" => "Please provide valid billing details."
    ]);
}

// ePay sandbox configuration
$secretKey = getenv("EPAY_SECRET_KEY");

$apiUrl = "https://sandbox-api.epay.lk";

if (!$secretKey || !str_starts_with($secretKey, "sk_test_")) {
    respond(500, [
        "success" => false,
        "message" => "ePay sandbox configuration is missing."
    ]);
}

// Load database
require_once __DIR__ . "/../config/db.php";

try {

    // Retrieve actual package price from database
    $stmt = $conn->prepare(
        "SELECT plan_id, plan_name, price, description,
                billing_type, status
         FROM pricing_plans
         WHERE plan_id = ?
         LIMIT 1"
    );

    $stmt->bind_param("i", $planId);
    $stmt->execute();

    $result = $stmt->get_result();
    $plan = $result->fetch_assoc();

    $stmt->close();

    if (!$plan || strtolower($plan["status"]) !== "active") {
        respond(404, [
            "success" => false,
            "message" => "Selected pricing plan is unavailable."
        ]);
    }

    if (strtolower($plan["billing_type"]) !== "one_time") {
        respond(422, [
            "success" => false,
            "message" => "Only one-time packages are supported."
        ]);
    }

    // Never trust the price sent by React
    $amountLkr = round((float)$plan["price"], 2);

    // ePay requires integer minor units
    $amountMinor = (int) round($amountLkr * 100);

    if ($amountMinor <= 0) {
        respond(422, [
            "success" => false,
            "message" => "Invalid package price."
        ]);
    }

    // Generate unique order reference
    $orderReference = "LS-" . date("Ymd") . "-" .
                      strtoupper(bin2hex(random_bytes(4)));

    // Start database transaction
    $conn->begin_transaction();

// Create pending order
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
        order_status,
        created_at,
        updated_at
    )
    VALUES
    (?, ?, ?, ?, ?, 'LKR', ?, ?, ?, ?,
     'pending', NOW(), NOW())"
);

$orderStmt->bind_param(
    "siisdssss",
    $orderReference,
    $userId,
    $planId,
    $plan["plan_name"],
    $amountLkr,
    $fullName,
    $email,
    $phone,
    $address
);

// Execute order creation
$orderStmt->execute();

// Retrieve newly created order ID
$orderId = $conn->insert_id;

$orderStmt->close();

// Save Firebase account creation preference
$accountStmt = $conn->prepare(
    "UPDATE orders
     SET create_firebase_account = ?
     WHERE order_id = ?"
);

$accountStmt->bind_param(
    "ii",
    $createFirebaseAccount,
    $orderId
);

$accountStmt->execute();

$accountStmt->close();

// Create pending payment record
$paymentStmt = $conn->prepare(
    "INSERT INTO payments
    (
        order_id,
        payment_provider,
        provider_payment_id,
        amount,
        currency,
        payment_status,
        checkout_url,
        created_at,
        updated_at
    )
    VALUES
    (?, 'epay', NULL, ?, 'LKR',
     'pending', NULL, NOW(), NOW())"
);

$paymentStmt->bind_param(
    "id",
    $orderId,
    $amountLkr
);

$paymentStmt->execute();

$paymentId = $conn->insert_id;

$paymentStmt->close();

$conn->commit();

    // Prepare ePay payment request
    $payload = [
        "amount" => $amountMinor,
        "currency" => "LKR",
        "order_id" => $orderReference,
        "description" => "Luminal Systems - " . $plan["plan_name"],
        "customer" => [
            "name" => $fullName,
            "email" => $email,
            "phone" => $phone
        ],
        "metadata" => [
            "local_order_id" => (string)$orderId,
            "plan_id" => (string)$planId
        ],
        "return_url" => getenv("EPAY_RETURN_URL")
            ?: "http://localhost:5173/checkout/return",
        "cancel_url" => getenv("EPAY_CANCEL_URL")
            ?: "http://localhost:5173/pricing?payment=cancelled"
    ];

    // Connect to ePay API
    $ch = curl_init($apiUrl . "/v1/payments");

    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            "Authorization: Bearer " . $secretKey,
            "Content-Type: application/json",
            "Idempotency-Key: luminal-" . $orderReference
        ],
        CURLOPT_POSTFIELDS => json_encode(
            $payload,
            JSON_UNESCAPED_SLASHES
        ),
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 30
    ]);

    $responseBody = curl_exec($ch);

    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    $curlError = curl_error($ch);

    curl_close($ch);

    if ($responseBody === false) {
        error_log("ePay cURL error: " . $curlError);

        respond(502, [
            "success" => false,
            "message" => "Unable to connect to ePay. Order remains pending."
        ]);
    }

    $epayResponse = json_decode($responseBody, true);

    if (
        $httpCode < 200 ||
        $httpCode >= 300 ||
        !is_array($epayResponse) ||
        empty($epayResponse["id"]) ||
        empty($epayResponse["checkout_url"])
    ) {
        error_log(
            "ePay API error: HTTP " . $httpCode .
            " Response: " . $responseBody
        );

        respond(502, [
            "success" => false,
            "message" => "ePay could not create the payment session."
        ]);
    }

    // Validate hosted checkout destination
    $checkoutUrl = $epayResponse["checkout_url"];

    $checkoutHost = parse_url($checkoutUrl, PHP_URL_HOST);

    if (
        parse_url($checkoutUrl, PHP_URL_SCHEME) !== "https" ||
        $checkoutHost !== "sandbox-pay.epay.lk"
    ) {
        error_log("Unexpected ePay checkout URL.");

        respond(502, [
            "success" => false,
            "message" => "Invalid ePay checkout destination."
        ]);
    }

    // Update payment record
    $updateStmt = $conn->prepare(
        "UPDATE payments
         SET provider_payment_id = ?,
             checkout_url = ?,
             updated_at = NOW()
         WHERE payment_id = ?"
    );

    $updateStmt->bind_param(
        "ssi",
        $epayResponse["id"],
        $checkoutUrl,
        $paymentId
    );

    $updateStmt->execute();
    $updateStmt->close();

    // Return checkout URL to React
    respond(201, [
        "success" => true,
        "message" => "ePay payment session created successfully.",
        "order_id" => $orderId,
        "order_reference" => $orderReference,
        "payment_id" => $epayResponse["id"],
        "checkout_url" => $checkoutUrl
    ]);

} catch (Throwable $e) {

    $conn->rollback();

    error_log("ePay payment creation error: " . $e->getMessage());

    respond(500, [
        "success" => false,
        "message" => "Unable to create payment. Please try again."
    ]);
}