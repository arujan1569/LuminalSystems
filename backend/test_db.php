
<?php

require_once __DIR__ . "/config/db.php";

// Retrieve the number of services
$sql = "SELECT COUNT(*) AS total FROM services";

$result = $conn->query($sql);

$row = $result->fetch_assoc();

echo "Database connection successful!<br>";

echo "Total services: " . $row["total"];

$conn->close();

?>
