
<?php

// Database configuration

$host = "localhost";
$username = "root";
$password = "";
$database = "luminal_systems";

// Enable MySQLi error reporting
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {

    // Create database connection
    $conn = new mysqli(
        $host,
        $username,
        $password,
        $database
    );

    // Set character encoding
    $conn->set_charset("utf8mb4");

} catch (mysqli_sql_exception $e) {

    // Log the actual error privately
    error_log("Database connection error: " . $e->getMessage());

    http_response_code(500);

    exit("Database connection failed.");

}
