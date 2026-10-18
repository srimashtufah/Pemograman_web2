<?php
/**
 * ==============================================================================
 * HELPER FUNCTIONS - PPDB BACKEND
 * ==============================================================================
 */

require_once __DIR__ . '/../config/database.php';

// Pastikan header CORS dan JSON selalu dikirim
function setCorsHeaders(): void {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('Content-Type: application/json; charset=UTF-8');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

/**
 * Kirim response JSON standar dan akhiri eksekusi
 */
function jsonResponse(bool $success, string $message, array $data = [], int $httpCode = 200): void {
    http_response_code($httpCode);
    echo json_encode(array_merge(
        ['success' => $success, 'message' => $message],
        $data
    ), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Ambil body JSON dari request
 */
function getRequestBody(): array {
    $raw = file_get_contents('php://input');
    if (empty($raw)) return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

/**
 * Hash password menggunakan bcrypt
 */
function hashPassword(string $password): string {
    return password_hash($password, PASSWORD_BCRYPT);
}

/**
 * Verifikasi password terhadap hash
 */
function verifyPassword(string $password, string $hash): bool {
    // Dukung password plaintext legacy (untuk seed data demo)
    if ($hash === $password) return true;
    return password_verify($password, $hash);
}

/**
 * Generate JWT token sederhana (HS256)
 */
function generateJWT(array $payload): string {
    $header  = base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload['iat'] = time();
    $payload['exp'] = time() + (60 * 60 * 24 * 7); // 7 hari
    $payloadB64 = base64_encode(json_encode($payload));
    $signature  = hash_hmac('sha256', "$header.$payloadB64", JWT_SECRET, true);
    $sigB64     = base64_encode($signature);
    return "$header.$payloadB64.$sigB64";
}

/**
 * Verifikasi dan decode JWT token
 */
function verifyJWT(string $token): ?array {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;

    [$headerB64, $payloadB64, $sigB64] = $parts;
    $expectedSig = base64_encode(hash_hmac('sha256', "$headerB64.$payloadB64", JWT_SECRET, true));
    if (!hash_equals($expectedSig, $sigB64)) return null;

    $payload = json_decode(base64_decode($payloadB64), true);
    if (!$payload || (isset($payload['exp']) && $payload['exp'] < time())) return null;

    return $payload;
}

/**
 * Ambil user dari token Authorization header
 */
function getAuthUser(): ?array {
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    
    if (empty($authHeader) && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }
    if (empty($authHeader) && function_exists('getallheaders')) {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }
    if (empty($authHeader) && !empty($_GET['token'])) {
        $authHeader = 'Bearer ' . $_GET['token'];
    }
    if (empty($authHeader) && !empty($_POST['token'])) {
        $authHeader = 'Bearer ' . $_POST['token'];
    }
    if (empty($authHeader)) {
        $body = getRequestBody();
        if (!empty($body['token'])) {
            $authHeader = 'Bearer ' . $body['token'];
        }
    }

    if (strpos($authHeader, 'Bearer ') === 0) {
        $token = trim(substr($authHeader, 7));
        return verifyJWT($token);
    }
    return null;
}

/**
 * Guard: hanya izinkan role tertentu
 */
function requireRole(string ...$roles): array {
    $user = getAuthUser();
    if (!$user) {
        jsonResponse(false, 'Sesi tidak ditemukan atau token tidak valid. Silakan masuk kembali.', [], 401);
    }
    if (!in_array($user['role'] ?? '', $roles, true)) {
        jsonResponse(false, 'Akses ditolak. Anda tidak memiliki izin untuk mengakses resource ini.', [], 403);
    }
    return $user;
}

/**
 * Sanitasi input string
 */
function clean(string $value): string {
    return htmlspecialchars(strip_tags(trim($value)), ENT_QUOTES, 'UTF-8');
}

/**
 * Format tanggal Indonesia
 */
function formatTanggalIndo(string $dateStr): string {
    $bulan = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
              'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    $ts = strtotime($dateStr);
    if (!$ts) return $dateStr;
    return date('d', $ts) . ' ' . $bulan[(int)date('m', $ts)] . ' ' . date('Y', $ts);
}

