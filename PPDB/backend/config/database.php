<?php
/**
 * ==============================================================================
 * KONFIGURASI DATABASE PPDB ONLINE
 * ==============================================================================
 * Sesuaikan HOST, USER, PASS, dan DB_NAME dengan environment server Anda.
 * Untuk XAMPP default: host=localhost, user=root, pass=''
 * ==============================================================================
 */

define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_PORT', getenv('DB_PORT') ?: '3306');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') !== false ? getenv('DB_PASS') : '');
define('DB_NAME', getenv('DB_NAME') ?: 'ppdb_db');
define('DB_CHARSET', 'utf8mb4');

define('JWT_SECRET', 'ppdb_secret_key_2026_dki_jakarta');
define('APP_URL', 'http://localhost/PPDB');

/**
 * Buat koneksi PDO ke database MySQL
 */
function getDB(): PDO {
    static $pdo = null;
    if ($pdo !== null) return $pdo;

    $host = DB_HOST;
    $port = DB_PORT;
    $user = DB_USER;
    $pass = DB_PASS;
    $dbname = DB_NAME;
    $charset = DB_CHARSET;

    $dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset={$charset}";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $pdo = new PDO($dsn, $user, $pass, $options);
    } catch (PDOException $e) {
        // Jika database belum dibuat (error 1049 Unknown database), coba buat otomatis di MySQL
        if ($e->getCode() == 1049 || stripos($e->getMessage(), 'Unknown database') !== false) {
            try {
                $rootPdo = new PDO("mysql:host={$host};port={$port};charset={$charset}", $user, $pass, $options);
                $rootPdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbname}` CHARACTER SET {$charset} COLLATE utf8mb4_unicode_ci");
                $pdo = new PDO($dsn, $user, $pass, $options);
                return $pdo;
            } catch (Throwable $ex) {
                // Lanjut ke error handler di bawah
            }
        }

        http_response_code(503);
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode([
            'success' => false,
            'message' => 'Koneksi database MySQL gagal. Pastikan service MySQL (XAMPP/Laragon) aktif.',
            'error'   => $e->getMessage()
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    return $pdo;
}

