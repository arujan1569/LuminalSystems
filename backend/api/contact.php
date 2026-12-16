<?php

declare(strict_types=1);

// ==========================================
// CORS CONFIGURATION
// ==========================================

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// ==========================================
// JSON RESPONSE HELPER
// ==========================================

function respond(int $status, array $data): never
{
    http_response_code($status);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE |
        JSON_UNESCAPED_SLASHES
    );

    exit;
}

// Handle preflight requests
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

// ==========================================
// CUSTOMER SESSION
// ==========================================

session_start();

$userId = isset($_SESSION["user_id"])
    ? (int) $_SESSION["user_id"]
    : null;

// Read authenticated customer details
$sessionName = $_SESSION["full_name"] ?? "";
$sessionEmail = $_SESSION["email"] ?? "";

session_write_close();

// ==========================================
// READ REQUEST DATA
// ==========================================

$input = json_decode(
    file_get_contents("php://input"),
    true
);

if (!is_array($input)) {

    respond(400, [
        "success" => false,
        "message" => "Invalid request data."
    ]);

}

// Safely retrieve string fields
function readField(array $input, string $key): string
{
    return is_string($input[$key] ?? null)
        ? trim($input[$key])
        : "";
}

$fullName = readField($input, "name");
$email = readField($input, "email");
$subject = readField($input, "subject");
$message = readField($input, "message");

// Use authenticated customer's details
if ($userId !== null) {

    $fullName = is_string($sessionName)
        ? trim($sessionName)
        : "";

    $email = is_string($sessionEmail)
        ? trim($sessionEmail)
        : "";

}

// ==========================================
// INPUT VALIDATION
// ==========================================

if (
    $fullName === "" ||
    $email === "" ||
    $subject === "" ||
    $message === ""
) {

    respond(422, [
        "success" => false,
        "message" => "All fields are required."
    ]);

}

// Validate name
if (
    strlen($fullName) < 2 ||
    strlen($fullName) > 120
) {

    respond(422, [
        "success" => false,
        "message" => "Invalid name."
    ]);

}

// Validate email
if (
    strlen($email) > 190 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL)
) {

    respond(422, [
        "success" => false,
        "message" => "Invalid email address."
    ]);

}

// Validate subject
if (strlen($subject) > 200) {

    respond(422, [
        "success" => false,
        "message" => "Subject is too long."
    ]);

}

// Validate message
if (
    strlen($message) < 10 ||
    strlen($message) > 5000
) {

    respond(422, [
        "success" => false,
        "message" =>
            "Message must contain between 10 and 5000 characters."
    ]);

}

// ==========================================
// SAVE ENQUIRY TO MYSQL
// ==========================================

try {

    mysqli_report(
        MYSQLI_REPORT_ERROR |
        MYSQLI_REPORT_STRICT
    );

    require_once __DIR__ . "/../config/db.php";

    $sql = "INSERT INTO enquiries
            (
                user_id,
                full_name,
                email,
                subject,
                message
            )
            VALUES (?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);

    $stmt->bind_param(
        "issss",
        $userId,
        $fullName,
        $email,
        $subject,
        $message
    );

    $stmt->execute();

    $enquiryId = $conn->insert_id;

    $stmt->close();

    $conn->close();

} catch (Throwable $e) {

    error_log(
        "Contact database error: " .
        get_class($e)
    );

    respond(500, [
        "success" => false,
        "message" => "Unable to submit your enquiry."
    ]);

}

// ==========================================
// EMAIL NOTIFICATIONS
// ==========================================

$adminEmailSent = false;

$customerEmailSent = false;

try {

    require_once __DIR__ . "/../config/mailer.php";

} catch (Throwable $e) {

    error_log(
        "Mailer initialization error: " .
        get_class($e)
    );

    // The enquiry is already saved successfully
    respond(201, [
        "success" => true,
        "message" =>
            "Your enquiry has been submitted successfully.",
        "enquiry_id" => $enquiryId,
        "user_id" => $userId,
        "admin_email_sent" => false,
        "customer_email_sent" => false
    ]);

}

// ==========================================
// SEND ADMIN NOTIFICATION
// ==========================================

try {

    // Mailtrap development test recipient
    $adminEmail = "admin@luminal.example";

    $adminSubject =
        "New Website Enquiry #" . $enquiryId;

    $adminMessage =
        "New enquiry received from Luminal Systems website.\n\n" .
        "Enquiry ID: " . $enquiryId . "\n" .
        "Customer Name: " . $fullName . "\n" .
        "Email: " . $email . "\n" .
        "Subject: " . $subject . "\n\n" .
        "Message:\n" . $message . "\n\n" .
        "Luminal Systems Contact Service";

    sendContactEmail(
        $adminEmail,
        $adminSubject,
        $adminMessage,
        $email
    );

    $adminEmailSent = true;

} catch (Throwable $e) {

    error_log(
        "Admin enquiry email error: " .
        get_class($e)
    );

}

// ==========================================
// SEND CUSTOMER CONFIRMATION
// ==========================================

try {

    $customerSubject =
        "Thank You for Contacting Luminal Systems";

    $customerMessage =
        "Dear " . $fullName . ",\n\n" .
        "Thank you for contacting Luminal Systems.\n\n" .
        "We have received your enquiry successfully.\n\n" .
        "Enquiry ID: " . $enquiryId . "\n" .
        "Subject: " . $subject . "\n\n" .
        "Our team will review your message and respond soon.\n\n" .
        "Best regards,\n" .
        "Luminal Systems Team";

    sendContactEmail(
        $email,
        $customerSubject,
        $customerMessage
    );

    $customerEmailSent = true;

} catch (Throwable $e) {

    error_log(
        "Customer confirmation email error: " .
        get_class($e)
    );

}

// ==========================================
// SUCCESS RESPONSE
// ==========================================

respond(201, [
    "success" => true,
    "message" =>
        "Your enquiry has been submitted successfully.",
    "enquiry_id" => $enquiryId,
    "user_id" => $userId,
    "admin_email_sent" => $adminEmailSent,
    "customer_email_sent" => $customerEmailSent
]);