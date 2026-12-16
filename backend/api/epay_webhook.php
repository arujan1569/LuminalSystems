<?php
declare(strict_types=1);

header("Content-Type: application/json; charset=UTF-8");

// --------------------------------------------------
// RESPONSE HELPER
// --------------------------------------------------

function respond(int $status, array $data): never
{
    http_response_code($status);

    echo json_encode(
        $data,
        JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
    );

    exit;
}

// --------------------------------------------------
// REQUEST VALIDATION
// --------------------------------------------------

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(405, [
        "success" => false,
        "message" => "Method not allowed"
    ]);
}

// --------------------------------------------------
// READ WEBHOOK SECRET
// --------------------------------------------------

$secret = getenv("EPAY_WEBHOOK_SECRET");

if (!$secret) {
    error_log("ePay webhook secret is not configured.");

    respond(500, [
        "success" => false,
        "message" => "Webhook configuration is missing"
    ]);
}

// --------------------------------------------------
// READ ORIGINAL REQUEST BODY
// --------------------------------------------------

$rawBody = file_get_contents("php://input");

if ($rawBody === false || $rawBody === "") {
    respond(400, [
        "success" => false,
        "message" => "Empty webhook request"
    ]);
}

// --------------------------------------------------
// READ SIGNATURE HEADER
// Expected format: t=timestamp,v1=signature
// --------------------------------------------------

$signatureHeader = $_SERVER["HTTP_EPAY_SIGNATURE"] ?? "";

if ($signatureHeader === "") {
    respond(401, [
        "success" => false,
        "message" => "Webhook signature missing"
    ]);
}

$parts = [];

foreach (explode(",", $signatureHeader) as $part) {

    $pair = explode("=", trim($part), 2);

    if (count($pair) === 2) {
        $parts[trim($pair[0])] = trim($pair[1]);
    }
}

$timestampText = $parts["t"] ?? "";
$signature = $parts["v1"] ?? "";

// --------------------------------------------------
// VALIDATE SIGNATURE FORMAT
// --------------------------------------------------

if (
    !ctype_digit($timestampText) ||
    !preg_match('/^[a-f0-9]{64}$/i', $signature)
) {
    respond(400, [
        "success" => false,
        "message" => "Invalid signature header"
    ]);
}

// --------------------------------------------------
// PREVENT REPLAY ATTACKS
// --------------------------------------------------

$timestampAge = abs(time() - (int)$timestampText);

if ($timestampAge > 300) {

    error_log("ePay webhook timestamp expired.");

    respond(400, [
        "success" => false,
        "message" => "Webhook timestamp expired"
    ]);
}

// --------------------------------------------------
// Verify HMAC-SHA256 signature.
$expectedSignature = hash_hmac(
    "sha256",
    $timestampText . "." . $rawBody,
    $secret
);

$signatureMatches = hash_equals(
    $expectedSignature,
    strtolower($signature)
);

// Log signature verification result.
error_log(
    "ePay HMAC verification: " .
    ($signatureMatches ? "SUCCESS" : "FAILED")
);

// Reject invalid signatures.
if (!$signatureMatches) {
    respond(400, [
        "success" => false,
        "message" => "Invalid webhook signature"
    ]);
}

// Decode event JSON only after signature verification.
$event = json_decode($rawBody, true);

if (!is_array($event)) {

    respond(400, [
        "success" => false,
        "message" => "Invalid JSON payload"
    ]);
}

// --------------------------------------------------
// EVENT INFORMATION
// --------------------------------------------------

$eventId = trim(
    (string)($event["id"] ?? ($_SERVER["HTTP_EPAY_EVENT_ID"] ?? ""))
);

$eventType = trim(
    (string)($event["type"] ?? ($_SERVER["HTTP_EPAY_EVENT_TYPE"] ?? ""))
);

if (
    $eventId === "" ||
    strlen($eventId) > 150 ||
    $eventType === "" ||
    strlen($eventType) > 100
) {
    respond(400, [
        "success" => false,
        "message" => "Invalid event information"
    ]);
}

// --------------------------------------------------
// SUPPORTED EVENT TYPES
// --------------------------------------------------

$allowedEvents = [
    "payment.succeeded",
    "payment.failed",
    "payment.canceled",
    "payment.expired"
];

if (!in_array($eventType, $allowedEvents, true)) {

    respond(200, [
        "success" => true,
        "message" => "Event ignored"
    ]);
}

// --------------------------------------------------
// PAYMENT INFORMATION
// --------------------------------------------------

$payment = $event["data"]["object"] ?? null;

if (!is_array($payment)) {

    respond(400, [
        "success" => false,
        "message" => "Payment data missing"
    ]);
}

$providerPaymentId = trim(
    (string)($payment["id"] ?? "")
);

$orderReference = trim(
    (string)($payment["order_id"] ?? "")
);

$amountMinor = filter_var(
    $payment["amount"] ?? null,
    FILTER_VALIDATE_INT
);

$currency = strtoupper(
    (string)($payment["currency"] ?? "")
);

// Optional local order ID from signed metadata.
$metadata = $payment["metadata"] ?? [];

$localOrderId = filter_var(
    is_array($metadata)
        ? ($metadata["local_order_id"] ?? null)
        : null,
    FILTER_VALIDATE_INT
);

if ($localOrderId === false) {
    $localOrderId = null;
}

// --------------------------------------------------
// VALIDATE PAYMENT INFORMATION
// --------------------------------------------------

if (
    $providerPaymentId === "" ||
    ($orderReference === "" && !$localOrderId) ||
    $amountMinor === false ||
    $amountMinor <= 0 ||
    $currency !== "LKR"
) {

    respond(400, [
        "success" => false,
        "message" => "Invalid payment information"
    ]);
}

// --------------------------------------------------
// DATABASE CONNECTION
// --------------------------------------------------

mysqli_report(
    MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT
);

$conn = null;

try {

    require_once __DIR__ . "/../config/db.php";

    if (!isset($conn) || !($conn instanceof mysqli)) {
        throw new RuntimeException(
            "Database connection unavailable"
        );
    }

    // --------------------------------------------------
    // START DATABASE TRANSACTION
    // --------------------------------------------------

    $conn->begin_transaction();

    // --------------------------------------------------
    // STORE EVENT TO PREVENT DUPLICATE PROCESSING
    // Requires a UNIQUE index on event_id.
    // --------------------------------------------------

    $eventStmt = $conn->prepare(
        "INSERT INTO epay_webhook_events
         (event_id, event_type)
         VALUES (?, ?)"
    );

    $eventStmt->bind_param(
        "ss",
        $eventId,
        $eventType
    );

    $eventStmt->execute();
    $eventStmt->close();

    // --------------------------------------------------
    // FIND PAYMENT AND RELATED ORDER
    // --------------------------------------------------

    $stmt = $conn->prepare(
        "SELECT
            p.payment_id,
            p.order_id,
            p.amount,
            p.currency,
            p.payment_status,
            o.order_reference,
            o.order_status

         FROM payments p

         INNER JOIN orders o
            ON p.order_id = o.order_id

         WHERE p.provider_payment_id = ?

         LIMIT 1

         FOR UPDATE"
    );

    $stmt->bind_param(
        "s",
        $providerPaymentId
    );

    $stmt->execute();

    $result = $stmt->get_result();

    $record = $result->fetch_assoc();

    $stmt->close();

    if (!$record) {

        $conn->rollback();

        respond(404, [
            "success" => false,
            "message" => "Payment record not found"
        ]);
    }

    // --------------------------------------------------
    // VERIFY ORDER REFERENCE AND LOCAL ORDER ID
    // --------------------------------------------------

    if (
        ($orderReference !== "" &&
         $record["order_reference"] !== $orderReference) ||

        ($localOrderId !== null &&
         (int)$record["order_id"] !== (int)$localOrderId)
    ) {

        $conn->rollback();

        respond(400, [
            "success" => false,
            "message" => "Order verification failed"
        ]);
    }

    // --------------------------------------------------
    // VERIFY AMOUNT AND CURRENCY
    // Webhook amount is assumed to be in minor units.
    // --------------------------------------------------

    $expectedAmountMinor = (int)round(
        (float)$record["amount"] * 100
    );

    if (
        $expectedAmountMinor !== $amountMinor ||
        strtoupper($record["currency"]) !== $currency
    ) {

        $conn->rollback();

        respond(400, [
            "success" => false,
            "message" => "Payment verification failed"
        ]);
    }

    $paymentDbId = (int)$record["payment_id"];

    $orderDbId = (int)$record["order_id"];

    // --------------------------------------------------
    // SUCCESSFUL PAYMENT
    // --------------------------------------------------

    if ($eventType === "payment.succeeded") {

        if (($payment["status"] ?? "") !== "succeeded") {

            $conn->rollback();

            respond(400, [
                "success" => false,
                "message" => "Invalid successful payment status"
            ]);
        }

        // Update payments table.

        $stmt = $conn->prepare(
            "UPDATE payments

             SET
                payment_status = 'successful',
                paid_at = COALESCE(paid_at, NOW()),
                updated_at = NOW()

             WHERE payment_id = ?

             AND payment_status <> 'refunded'"
        );

        $stmt->bind_param(
            "i",
            $paymentDbId
        );

        $stmt->execute();
        $stmt->close();

        // Update orders table.

        $stmt = $conn->prepare(
            "UPDATE orders

             SET
                order_status = 'paid',
                paid_at = COALESCE(paid_at, NOW()),
                updated_at = NOW()

             WHERE order_id = ?

             AND order_status <> 'refunded'"
        );

        $stmt->bind_param(
            "i",
            $orderDbId
        );

        $stmt->execute();
        $stmt->close();
    }

    // --------------------------------------------------
    // CANCELLED PAYMENT
    // --------------------------------------------------

    elseif ($eventType === "payment.canceled") {

        $stmt = $conn->prepare(
            "UPDATE payments

             SET
                payment_status = 'cancelled',
                updated_at = NOW()

             WHERE payment_id = ?

             AND payment_status IN ('initiated', 'pending')"
        );

        $stmt->bind_param(
            "i",
            $paymentDbId
        );

        $stmt->execute();
        $stmt->close();

        $stmt = $conn->prepare(
            "UPDATE orders

             SET
                order_status = 'cancelled',
                updated_at = NOW()

             WHERE order_id = ?

             AND order_status = 'pending'"
        );

        $stmt->bind_param(
            "i",
            $orderDbId
        );

        $stmt->execute();
        $stmt->close();
    }

    // --------------------------------------------------
    // EXPIRED PAYMENT
    // Keep order pending so another payment can be tried.
    // --------------------------------------------------

    elseif ($eventType === "payment.expired") {

        $stmt = $conn->prepare(
            "UPDATE payments

             SET
                payment_status = 'failed',
                updated_at = NOW()

             WHERE payment_id = ?

             AND payment_status IN ('initiated', 'pending')"
        );

        $stmt->bind_param(
            "i",
            $paymentDbId
        );

        $stmt->execute();
        $stmt->close();
    }

    // --------------------------------------------------
    // FAILED PAYMENT
    // Keep order pending to allow payment retry.
    // --------------------------------------------------

    elseif ($eventType === "payment.failed") {

        if (($payment["status"] ?? "") !== "failed") {

            $conn->rollback();

            respond(400, [
                "success" => false,
                "message" => "Invalid failed payment status"
            ]);
        }

        $stmt = $conn->prepare(
            "UPDATE payments

             SET
                payment_status = 'failed',
                updated_at = NOW()

             WHERE payment_id = ?

             AND payment_status IN ('initiated', 'pending')"
        );

        $stmt->bind_param(
            "i",
            $paymentDbId
        );

        $stmt->execute();
        $stmt->close();
    }

    // --------------------------------------------------
    // COMMIT DATABASE CHANGES
    // --------------------------------------------------

    $conn->commit();

    respond(200, [
        "success" => true,
        "message" => "Webhook processed successfully",
        "event_id" => $eventId,
        "event_type" => $eventType
    ]);

} catch (Throwable $e) {

    // Roll back failed database transactions.

    if (
        isset($conn) &&
        $conn instanceof mysqli &&
        $conn->errno >= 0
    ) {
        try {
            $conn->rollback();
        } catch (Throwable $rollbackError) {
            error_log(
                "ePay rollback error: " .
                $rollbackError->getMessage()
            );
        }
    }

    // Duplicate event protection.

    if ((int)$e->getCode() === 1062) {

        respond(200, [
            "success" => true,
            "message" => "Duplicate event ignored"
        ]);
    }

    // Log internal error without exposing details.

    error_log(
        "ePay webhook processing error: " .
        $e->getMessage()
    );

    respond(500, [
        "success" => false,
        "message" => "Webhook processing failed"
    ]);
}
