<?php
/**
 * API: Registrasi Akun Siswa Baru
 * POST /backend/api/register.php
 * Body: { name, email, phone, nisn, password }
 */

require_once __DIR__ . '/../config/helpers.php';
setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method tidak diizinkan. Gunakan POST.', [], 405);
}

$body     = getRequestBody();
$name     = clean($body['name'] ?? '');
$email    = strtolower(clean($body['email'] ?? ''));
$phone    = clean($body['phone'] ?? '');
$nisn     = clean($body['nisn'] ?? '');
$password = $body['password'] ?? '';

// Validasi input
if (strlen($name) < 3) {
    jsonResponse(false, 'Nama lengkap minimal 3 karakter.', [], 400);
}
if (preg_match('/[0-9]/', $name)) {
    jsonResponse(false, 'Nama lengkap tidak boleh mengandung angka.', [], 400);
}
if (!preg_match("/^[a-zA-Z\s]+$/u", $name)) {
    jsonResponse(false, 'Nama hanya boleh berupa huruf dan spasi (simbol, karakter khusus, dan angka tidak diizinkan).', [], 400);
}
if (preg_match('/[a-zA-Z]/', $phone)) {
    jsonResponse(false, 'Nomor telepon/WhatsApp tidak boleh mengandung huruf.', [], 400);
}
$cleanPhone = preg_replace('/\D/', '', $phone);
if (strlen($cleanPhone) < 10 || strlen($cleanPhone) > 15) {
    jsonResponse(false, 'Nomor telepon minimal 10 digit dan maksimal 15 digit angka.', [], 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse(false, 'Format email tidak valid.', [], 400);
}
if (!preg_match('/^\d{10,18}$/', $nisn)) {
    jsonResponse(false, 'NISN harus 10-18 digit angka.', [], 400);
}
if (strlen($password) < 8) {
    jsonResponse(false, 'Kata sandi minimal 8 karakter.', [], 400);
}

try {
    $db = getDB();

    // Cek email / NISN sudah terdaftar
    $stmtCheck = $db->prepare("SELECT id FROM users WHERE email = :email OR nisn = :nisn LIMIT 1");
    $stmtCheck->execute([':email' => $email, ':nisn' => $nisn]);
    if ($stmtCheck->fetch()) {
        jsonResponse(false, 'Email atau NISN sudah terdaftar. Silakan masuk atau gunakan data lain.', [], 409);
    }

    $db->beginTransaction();

    // Buat user baru
    $hashedPwd = hashPassword($password);
    $stmtUser = $db->prepare("
        INSERT INTO users (name, email, phone, nisn, password, role, verified)
        VALUES (:name, :email, :phone, :nisn, :pwd, 'siswa', 1)
    ");
    $stmtUser->execute([
        ':name'  => $name,
        ':email' => $email,
        ':phone' => $phone,
        ':nisn'  => $nisn,
        ':pwd'   => $hashedPwd,
    ]);
    $userId = (int)$db->lastInsertId();

    // Generate nomor pendaftaran & registrasi
    $regCode       = substr($nisn, -6);
    $tahun         = date('Y');
    $noPendaftaran = "PPDB-{$tahun}-{$regCode}";
    $noRegistrasi  = "REG-{$tahun}-PPDB-{$regCode}";
    $hashKeamanan  = strtoupper(substr(md5(uniqid()), 0, 4)) . '-' . strtoupper(substr(md5(uniqid()), 4, 4)) . '-DISDIK';

    // Buat data identitas kependudukan otomatis & valid
    $regNik  = '317405' . '120308' . sprintf('%04d', rand(1000, 9999));
    $regKk   = '3174052809110024';
    $regAkta = '3174-LU-15032008-0042';

    // Buat profil siswa
    $stmtStudent = $db->prepare("
        INSERT INTO students
        (user_id, no_pendaftaran, no_registrasi, hash_keamanan,
         nama, nama_lengkap, email, phone, nisn, nik, no_kk, no_akta,
         tempat_lahir, tanggal_lahir, jenis_kelamin, agama,
         alamat, kelurahan, kecamatan, kota, koordinat, jarak_meter, jarak_teks, asal_sekolah, npsn_asal,
         jalur, jalur_detail,
         pilihan_sekolah,
         verif_status, verif_status_text, verif_notes,
         verif_name, verif_nip, verif_at,
         dokumen_valid, dokumen_total,
         rank_seleksi, total_skor, status_posisi, status_kelulusan)
        VALUES
        (:uid, :no_pen, :no_reg, :hash,
         :nama, :nama_upper, :email, :phone, :nisn, :nik, :no_kk, :no_akta,
         'JAKARTA', '2008-12-03', 'Laki-laki', 'Islam',
         'Jl. Tebet Barat Dalam VII No. 14, RT.005/RW.03', 'Tebet Barat', 'Tebet', 'Kota Adm. Jakarta Selatan', '-6.223841, 106.858291', 850, '850 meter', 'SMP Negeri 115 Jakarta', '20102571',
         'Zonasi', 'Jalur Zonasi Domisili (SMA Negeri)',
         :pilihan,
         'pending', 'Menunggu Validasi',
         'Berkas baru didaftarkan. Menunggu verifikasi keabsahan dokumen oleh panitia PPDB.',
         'Dra. Hj. Ratna Juwita, M.Pd', '196803121994122003', 'Menunggu Pemeriksaan',
         0, 7, 0, 0.00, 'Masuk Kuota Sementara', 'Proses Seleksi')
    ");
    $stmtStudent->execute([
        ':uid'       => $userId,
        ':no_pen'    => $noPendaftaran,
        ':no_reg'    => $noRegistrasi,
        ':hash'      => $hashKeamanan,
        ':nama'      => $name,
        ':nama_upper'=> strtoupper($name),
        ':email'     => $email,
        ':phone'     => $phone,
        ':nisn'      => $nisn,
        ':nik'       => $regNik,
        ':no_kk'     => $regKk,
        ':no_akta'   => $regAkta,
        ':pilihan'   => json_encode([
            ['urutan' => 1, 'npsn' => '20101589', 'nama' => 'SMAN 8 Jakarta', 'jarak_meter' => 850, 'jarak_teks' => '850 meter', 'akreditasi' => 'A'],
            ['urutan' => 2, 'npsn' => '20101590', 'nama' => 'SMAN 26 Jakarta', 'jarak_meter' => 1200, 'jarak_teks' => '1.2 km', 'akreditasi' => 'A'],
        ]),
    ]);
    $studentId = (int)$db->lastInsertId();

    // Tambahkan data orang tua default
    $stmtOt = $db->prepare("
        INSERT INTO student_orang_tua (student_id, tipe, nama, nik, pekerjaan, phone, pendidikan)
        VALUES
        (:sid1, 'ayah', 'Bambang Pratama, S.E.', '3174051004750001', 'Karyawan Swasta', '081234567888', 'S1'),
        (:sid2, 'ibu', 'Dewi Kartika Sari, M.Pd.', '3174055208780002', 'Guru', '081234567889', 'S2')
    ");
    $stmtOt->execute([':sid1' => $studentId, ':sid2' => $studentId]);

    $db->commit();

    // Generate JWT
    $token = generateJWT([
        'id'    => $userId,
        'email' => $email,
        'name'  => $name,
        'nisn'  => $nisn,
        'role'  => 'siswa',
    ]);

    jsonResponse(true, 'Pendaftaran berhasil! Akun Anda telah terdaftar di database MySQL. Silakan masuk menggunakan akun baru Anda.', [
        'user' => [
            'id'    => $userId,
            'name'  => $name,
            'email' => $email,
            'phone' => $phone,
            'nisn'  => $nisn,
            'role'  => 'siswa',
        ],
        'student' => [
            'id'             => $studentId,
            'no_pendaftaran' => $noPendaftaran,
            'no_registrasi'  => $noRegistrasi,
        ],
        'token'    => $token,
        'redirect' => 'index.html',
    ], 201);

} catch (PDOException $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    jsonResponse(false, 'Pendaftaran gagal. Silakan coba kembali.', [], 500);
}

