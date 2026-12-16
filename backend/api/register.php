
<?php

// CORS configuration
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Credentials: true");
header("Vary: Origin");

// Handle preflight requests
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// Only POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed"
    ]);

    exit;
}

// Read JSON data
$input = json_decode(file_get_contents("php://input"), true);

if (!is_array($input)) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Invalid request data"
    ]);

    exit;
}

// Get customer information
$fullName = trim($input["full_name"] ?? "");
$email = trim($input["email"] ?? "");
$phone = trim($input["phone"] ?? "");
$password = $input["password"] ?? "";

// Validate name
if (strlen($fullName) < 2 || strlen($fullName) > 120) {

    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Enter a valid full name."
    ]);

    exit;
}

// Validate email
if (
    strlen($email) > 190 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL)
) {

    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Enter a valid email address."
    ]);

    exit;
}

// Validate phone
if (strlen($phone) > 30) {

    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Phone number is too long."
    ]);

    exit;
}

// Validate password
if (
    !is_string($password) ||
    strlen($password) < 8 ||
    strlen($password) > 72
) {

    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Password must contain at least 8 characters and no more than 72 bytes."
    ]);

    exit;
}

// Connect to database
require_once __DIR__ . "/../config/db.php";

try {

    // Hash the password
    $passwordHash = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    // Insert customer account
    $sql = "INSERT INTO users
            (full_name, email, phone, password_hash)
            VALUES (?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);

    $stmt->bind_param(
        "ssss",
        $fullName,
        $email,
        $phone,
        $passwordHash
    );

    $stmt->execute();

    $userId = $conn->insert_id;

    $stmt->close();
    $conn->close();

    // Successful registration
    http_response_code(201);

    echo json_encode([
        "success" => true,
        "message" => "Account created successfully.",
        "user_id" => $userId
    ]);

} catch (mysqli_sql_exception $e) {

    if ($e->getCode() === 1062) {

        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "This email address is already registered."
        ]);

    } else {

        error_log("Registration error: " . $e->getMessage());

        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => "Registration failed. Please try again."
        ]);

    }

} catch (Throwable $e) {

    error_log("Registration error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Registration failed. Please try again."
    ]);

}

?>
