<?php

declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

require_once __DIR__ . "/../vendor/autoload.php";

/**
 * Initialize PHPMailer with Mailtrap SMTP.
 */
function getMailer(): PHPMailer
{
    // Read SMTP configuration path
    $configPath = getenv("LUMINAL_SMTP_CONFIG", true);

    // Local development fallback
    if (
        !$configPath &&
        in_array(PHP_SAPI, ["cli", "cli-server"], true)
    ) {
        $configPath =
            "C:/Users/user/LuminalSecrets/mailtrap.json";
    }

    // Validate configuration file
    if (
        !$configPath ||
        !is_file($configPath) ||
        !is_readable($configPath)
    ) {
        throw new RuntimeException(
            "SMTP configuration is missing."
        );
    }

    // Read SMTP configuration
    $config = json_decode(
        file_get_contents($configPath),
        true
    );

    // Validate SMTP configuration
    if (
        !is_array($config) ||
        empty($config["host"]) ||
        empty($config["username"]) ||
        empty($config["password"]) ||
        empty($config["port"])
    ) {
        throw new RuntimeException(
            "Invalid SMTP configuration."
        );
    }

    // Allow only Mailtrap Sandbox servers
    if (!in_array($config["host"], [
        "sandbox.smtp.mailtrap.io",
        "sandbox.smtp.eu.mailtrap.io"
    ], true)) {
        throw new RuntimeException(
            "Invalid Mailtrap Sandbox host."
        );
    }

    // Initialize PHPMailer
    $mail = new PHPMailer(true);

    // Enable SMTP
    $mail->isSMTP();

    // SMTP server settings
    $mail->Host = $config["host"];

    $mail->SMTPAuth = true;

    $mail->Username = $config["username"];

    $mail->Password = $config["password"];

    $mail->SMTPSecure =
        PHPMailer::ENCRYPTION_STARTTLS;

    $mail->Port = (int) $config["port"];

    // Additional settings
    $mail->CharSet = "UTF-8";

    $mail->Timeout = 15;

    $mail->SMTPDebug = 0;

    // Sandbox sender information
    $mail->setFrom(
        "no-reply@luminal.example",
        "Luminal Systems"
    );

    return $mail;
}

/**
 * Send an email using Mailtrap SMTP.
 */
function sendContactEmail(
    string $recipient,
    string $subject,
    string $message,
    ?string $replyTo = null
): void
{
    // Initialize mailer
    $mail = getMailer();

    // Set recipient
    $mail->addAddress($recipient);

    // Optional reply-to address
    if ($replyTo !== null) {
        $mail->addReplyTo($replyTo);
    }

    // Plain text email
    $mail->isHTML(false);

    // Email subject
    $mail->Subject = $subject;

    // Email content
    $mail->Body = $message;

    // Send email
    $mail->send();
}