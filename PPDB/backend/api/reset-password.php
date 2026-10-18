<?php
/**
 * API: Reset Password Pengguna (MySQL)
 * POST /backend/api/reset-password.php
 * Body: { "email": "...", "password": "..." }
 */

require_once __DIR__ . '/../config/helpers.php';
setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method tidak diizinkan. Gunakan POST.', [], 405);
}

$body = getRequestBody();
$identifier = clean($body['email'] ?? $body['username'] ?? '');
$newPassword = $body['password'] ?? $body['newPassword'] ?? '';

if (empty($identifier) || empty($newPassword)) {
    jsonResponse(false, 'Email/NISN dan kata sandi baru wajib diisi.', [], 400);
}

if (strlen($newPassword) < 6) {
    jsonResponse(false, 'Kata sandi baru minimal 6 karakter.', [], 400);
}

try {
    $db = getDB();

    // Cek apakah user ada di tabel users
    $stmt = $db->prepare("SELECT id, name, email FROM users WHERE email = :id OR nisn = :id2 LIMIT 1");
    $stmt->execute([':id' => $identifier, ':id2' => $identifier]);
    $user = $stmt->fetch();

    if (!$user) {
        jsonResponse(false, 'Akun dengan Email atau NISN tersebut tidak ditemukan.', [], 404);
    }

    // Update password dengan bcrypt hash
    $hashedPassword = hashPassword($newPassword);
    $updateStmt = $db->prepare("UPDATE users SET password = :pwd, updated_at = NOW() WHERE id = :uid");
    $updateStmt->execute([':pwd' => $hashedPassword, ':uid' => $user['id']]);

    jsonResponse(true, 'Kata sandi berhasil diperbarui. Silakan login kembali.', [
        'email' => $user['email']
    ]);

} catch (PDOException $e) {
    jsonResponse(false, 'Terjadi kesalahan basis data saat memperbarui kata sandi.', [
        'debug' => $e->getMessage()
    ], 500);
}

