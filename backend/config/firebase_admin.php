<?php

declare(strict_types=1);

use Kreait\Firebase\Factory;
use Kreait\Firebase\Contract\Auth;

require_once __DIR__ . "/../vendor/autoload.php";

/**
 * Initialize Firebase Admin Authentication.
 */
function getFirebaseAuth(): Auth
{
    static $auth = null;

    // Reuse the initialized Firebase Auth instance
    if ($auth !== null) {
        return $auth;
    }

    // Read credentials path from the environment
    $credentialsPath = getenv(
        "GOOGLE_APPLICATION_CREDENTIALS",
        true
    );

    // Local development fallback
    if (
        PHP_SAPI === "cli-server" &&
        (
            !$credentialsPath ||
            !is_file($credentialsPath) ||
            !is_readable($credentialsPath)
        )
    ) {
        $credentialsPath =
            "C:/Users/user/LuminalSecrets/firebase-service-account.json";
    }

    // Validate credentials file
    if (
        !$credentialsPath ||
        !is_file($credentialsPath) ||
        !is_readable($credentialsPath)
    ) {
        throw new RuntimeException(
            "Firebase credentials are missing."
        );
    }

    // Initialize Firebase Admin SDK
    $factory = (new Factory())
        ->withServiceAccount($credentialsPath);

    $auth = $factory->createAuth();

    return $auth;
}