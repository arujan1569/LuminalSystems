<?php
declare(strict_types=1);

use Kreait\Firebase\Exception\Auth\UserNotFound;

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

function respond(int $status, array $data): never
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

// Allow POST requests only
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(405, [
        "success" => false,
        "message" => "Method not allowed."
    ]);
}

// Restrict requests to the local React application
if (
    ($_SERVER["HTTP_ORIGIN"] ?? "") !==
    "http://localhost:5173"
) {
    respond(403, [
        "success" => false,
        "message" => "Invalid request origin."
    ]);
}

// Require JSON requests
if (
    !str_starts_with(
        strtolower($_SERVER["CONTENT_TYPE"] ?? ""),
        "application/json"
    )
) {
    respond(415, [
        "success" => false,
        "message" => "JSON request required."
    ]);
}

// Check authenticated customer
if (!session_start()) {
    respond(500, [
        "success" => false,
        "message" => "Unable to start session."
    ]);
}

$userId = (int)($_SESSION["user_id"] ?? 0);

session_write_close();

if ($userId <= 0) {
    respond(401, [
        "success" => false,
        "message" => "Please log in."
    ]);
}

// Read JSON request
$input = json_decode(
    file_get_contents("php://input"),
    true
);

$orderReference = $input["order_reference"] ?? "";

if (
    !is_array($input) ||
    !is_string($orderReference) ||
    !preg_match(
        '/^LS-[0-9]{8}-[A-F0-9]{8}$/',
        $orderReference
    )
) {
    respond(422, [
        "success" => false,
        "message" => "Invalid order reference."
    ]);
}

$transactionStarted = false;

try {

    mysqli_report(
        MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT
    );

    require_once __DIR__ . "/../config/db.php";

    $conn->begin_transaction();
    $transactionStarted = true;

    // Retrieve the customer's verified order
    $stmt = $conn->prepare(
        "SELECT
            o.order_id,
            o.order_status,
            o.create_firebase_account,
            o.firebase_account_status,
            o.firebase_uid,
            u.full_name,
            u.email
         FROM orders o
         INNER JOIN users u
            ON o.user_id = u.user_id
         WHERE o.order_reference = ?
           AND o.user_id = ?
           AND EXISTS (
               SELECT 1
               FROM payments p
               WHERE p.order_id = o.order_id
                 AND p.payment_provider = 'epay'
                 AND p.payment_status = 'successful'
           )
         LIMIT 1
         FOR UPDATE"
    );

    $stmt->bind_param(
        "si",
        $orderReference,
        $userId
    );

    $stmt->execute();

    $order = $stmt->get_result()->fetch_assoc();

    $stmt->close();

    // Verify successful payment
    if (!$order || $order["order_status"] !== "paid") {

        $conn->rollback();

        respond(409, [
            "success" => false,
            "message" => "Paid order not found."
        ]);
    }

    // Check account creation preference
    if ((int)$order["create_firebase_account"] !== 1) {

        $conn->commit();

        respond(200, [
            "success" => true,
            "account_status" => "not_requested",
            "message" => "Account creation was not requested."
        ]);
    }

    // Prevent repeated processing
    if (
        in_array(
            $order["firebase_account_status"],
            ["setup_email_sent", "existing"],
            true
        )
    ) {

        $conn->commit();

        respond(200, [
            "success" => true,
            "account_status" =>
                $order["firebase_account_status"],
            "message" => "Account request already processed."
        ]);
    }

    $orderId = (int)$order["order_id"];

    // Use authenticated customer's email
    $email = trim($order["email"]);

    $fullName = $order["full_name"];

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new RuntimeException(
            "Invalid customer email."
        );
    }

    require_once __DIR__ . "/../config/firebase_admin.php";

    $auth = getFirebaseAuth();

    // Stable identifier for this checkout
    $expectedUid = "luminal-" .
        strtolower($orderReference);

    $firebaseUser = null;

    // Check for an existing Firebase account
    try {

        $firebaseUser = $auth->getUserByEmail($email);

    } catch (UserNotFound $e) {

        // Account does not exist yet.
    }

    if (
        $firebaseUser !== null &&
        $firebaseUser->uid !== $expectedUid
    ) {

        // Never overwrite another existing Firebase account
        $stmt = $conn->prepare(
            "UPDATE orders
             SET firebase_account_status = 'existing'
             WHERE order_id = ?"
        );

        $stmt->bind_param("i", $orderId);
        $stmt->execute();
        $stmt->close();

        $conn->commit();

        respond(200, [
            "success" => true,
            "account_status" => "existing",
            "message" => "A Firebase account already exists."
        ]);
    }

    // Create an account only when necessary
    if ($firebaseUser === null) {

        $firebaseUser = $auth->createUser([
            "uid" => $expectedUid,
            "email" => $email,
            "displayName" => $fullName,
            "password" => bin2hex(random_bytes(32)),
            "emailVerified" => false,
            "disabled" => false
        ]);
    }

    $firebaseUid = $firebaseUser->uid;

    // Record account creation
    $stmt = $conn->prepare(
        "UPDATE orders
         SET firebase_uid = ?,
             firebase_account_status = 'created'
         WHERE order_id = ?"
    );

    $stmt->bind_param(
        "si",
        $firebaseUid,
        $orderId
    );

    $stmt->execute();
    $stmt->close();

    // Send password setup email
    $accountStatus = "created";

    try {

        $auth->sendPasswordResetLink($email);

        $stmt = $conn->prepare(
            "UPDATE orders
             SET firebase_account_status = 'setup_email_sent'
             WHERE order_id = ?"
        );

        $stmt->bind_param("i", $orderId);
        $stmt->execute();
        $stmt->close();

        $accountStatus = "setup_email_sent";

    } catch (Throwable $emailError) {

        error_log(
            "Firebase setup email error: " .
            get_class($emailError)
        );
    }

    $conn->commit();
    $transactionStarted = false;

    respond(200, [
        "success" => true,
        "account_status" => $accountStatus,
        "setup_email_sent" =>
            $accountStatus === "setup_email_sent",
        "message" =>
            $accountStatus === "setup_email_sent"
                ? "Welcome! Your account has been created. Check your email to set your password."
                : "Your account has been created, but the setup email could not be sent."
    ]);

} catch (Throwable $e) {

    if (
        $transactionStarted &&
        isset($conn) &&
        $conn instanceof mysqli
    ) {
        $conn->rollback();
    }

    error_log(
    "Firebase customer creation error: " .
    get_class($e) .
    " | File: " . basename($e->getFile()) .
    " | Line: " . $e->getLine()
);

if (in_array($e->getMessage(), [
    "Firebase credentials are missing.",
    "Invalid customer email."
], true)) {
    error_log("Firebase failure reason: " . $e->getMessage());
}

    respond(500, [
        "success" => false,
        "message" => "Unable to complete account setup."
    ]);
}