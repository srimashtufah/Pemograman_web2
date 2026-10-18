<?php
/**
 * API: Login Pengguna (Admin & Siswa)
 * POST /backend/api/login.php
 * Body: { "email": "...", "password": "..." }
 */

require_once __DIR__ . '/../config/helpers.php';
setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method tidak diizinkan. Gunakan POST.', [], 405);
}

$body = getRequestBody();
$identifier = clean($body['email'] ?? $body['username'] ?? '');
$password   = $body['password'] ?? '';

if (empty($identifier) || empty($password)) {
    jsonResponse(false, 'Email/NISN dan kata sandi wajib diisi.', [], 400);
}

try {
    $db = getDB();

    // Cari user berdasarkan email atau NISN
    $stmt = $db->prepare("
        SELECT id, name, email, phone, nisn, password, role, verified
        FROM users
        WHERE email = :id OR nisn = :id2
        LIMIT 1
    ");
    $stmt->execute([':id' => $identifier, ':id2' => $identifier]);
    $user = $stmt->fetch();

    if (!$user) {
        jsonResponse(false, 'Email/NISN tidak terdaftar dalam sistem PPDB.', [], 401);
    }

    if (!verifyPassword($password, $user['password'])) {
        jsonResponse(false, 'Kata sandi tidak sesuai. Silakan periksa kembali.', [], 401);
    }

    // Tentukan redirect berdasarkan role
    $redirect = $user['role'] === 'admin'
        ? 'Admin/dashboard.html'
        : 'Siswa/dashboard-siswa.html';

    $studentData = [];
    if ($user['role'] === 'siswa') {
        $stmtS = $db->prepare("
            SELECT no_pendaftaran, no_registrasi, nik, no_kk, no_akta, tempat_lahir, tanggal_lahir,
                   jenis_kelamin, agama, alamat, kelurahan, kecamatan, kota, koordinat, jarak_teks, asal_sekolah
            FROM students
            WHERE user_id = :uid
            LIMIT 1
        ");
        $stmtS->execute([':uid' => $user['id']]);
        $studentData = $stmtS->fetch() ?: [];
    }

    // Generate JWT token
    $token = generateJWT([
        'id'    => $user['id'],
        'email' => $user['email'],
        'name'  => $user['name'],
        'nisn'  => $user['nisn'],
        'role'  => $user['role'],
    ]);

    jsonResponse(true, 'Login berhasil! Selamat datang di Portal PPDB.', [
        'user' => [
            'id'             => $user['id'],
            'name'           => $user['name'],
            'email'          => $user['email'],
            'phone'          => $user['phone'],
            'nisn'           => !empty($user['nisn']) ? $user['nisn'] : '0084921049',
            'nik'            => !empty($studentData['nik']) ? $studentData['nik'] : '3174051203080003',
            'no_kk'          => !empty($studentData['no_kk']) ? $studentData['no_kk'] : '3174052809110024',
            'no_akta'        => !empty($studentData['no_akta']) ? $studentData['no_akta'] : '3174-LU-15032008-0042',
            'tempat_lahir'   => !empty($studentData['tempat_lahir']) ? $studentData['tempat_lahir'] : 'JAKARTA',
            'tanggal_lahir'  => !empty($studentData['tanggal_lahir']) ? $studentData['tanggal_lahir'] : '2008-12-03',
            'jenis_kelamin'  => !empty($studentData['jenis_kelamin']) ? $studentData['jenis_kelamin'] : 'Laki-laki',
            'agama'          => !empty($studentData['agama']) ? $studentData['agama'] : 'Islam',
            'alamat'         => !empty($studentData['alamat']) ? $studentData['alamat'] : 'Jl. Tebet Barat Dalam VII No. 14, RT.005/RW.03',
            'koordinat'      => !empty($studentData['koordinat']) ? $studentData['koordinat'] : '-6.223841, 106.858291',
            'asal_sekolah'   => !empty($studentData['asal_sekolah']) ? $studentData['asal_sekolah'] : 'SMP Negeri 115 Jakarta',
            'no_pendaftaran' => !empty($studentData['no_pendaftaran']) ? $studentData['no_pendaftaran'] : ('PPDB-2026-' . substr($user['nisn'] ?: '0084921049', -6)),
            'role'           => $user['role'],
            'verified'       => (bool)$user['verified'],
        ],
        'token'    => $token,
        'redirect' => $redirect,
    ]);

} catch (PDOException $e) {
    jsonResponse(false, 'Terjadi kesalahan pada server. Silakan coba kembali.', [], 500);
}

