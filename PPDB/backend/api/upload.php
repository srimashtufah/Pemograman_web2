<?php
/**
 * API: Upload Dokumen Siswa
 * POST /backend/api/upload.php
 * Form-data: file, jenis (kk|akta|skl|ktp_ortu|pasfoto|sptjm|piagam|kjp|sk_mutasi)
 * Header: Authorization: Bearer <token>
 */

require_once __DIR__ . '/../config/helpers.php';
setCorsHeaders();

$user = requireRole('siswa', 'admin');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method tidak diizinkan. Gunakan POST dengan multipart/form-data.', [], 405);
}

$jenis          = clean($_POST['jenis'] ?? '');
$validJenis     = ['kk','akta','skl','ktp_ortu','pasfoto','sptjm','piagam','kjp','sk_mutasi'];
$validMime      = ['application/pdf','image/jpeg','image/jpg','image/png'];
$maxSize        = 5 * 1024 * 1024; // 5 MB

if (!in_array($jenis, $validJenis, true)) {
    jsonResponse(false, 'Jenis dokumen tidak valid. Pilih: ' . implode(', ', $validJenis), [], 400);
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    $errMsg = [
        UPLOAD_ERR_INI_SIZE   => 'Ukuran file melampaui batas server.',
        UPLOAD_ERR_FORM_SIZE  => 'Ukuran file melampaui batas formulir.',
        UPLOAD_ERR_PARTIAL    => 'File hanya terunggah sebagian.',
        UPLOAD_ERR_NO_FILE    => 'Tidak ada file yang diunggah.',
    ][$_FILES['file']['error'] ?? -1] ?? 'Terjadi kesalahan upload.';
    jsonResponse(false, $errMsg, [], 400);
}

$file     = $_FILES['file'];
$finfo    = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if (!in_array($mimeType, $validMime, true)) {
    jsonResponse(false, 'Format file tidak valid. Gunakan PDF, JPG, atau PNG.', [], 400);
}
if ($file['size'] > $maxSize) {
    jsonResponse(false, 'Ukuran file maksimal 5 MB.', [], 400);
}

// Tentukan student_id
$db = getDB();
$stmtS = $db->prepare("SELECT id FROM students WHERE user_id = :uid LIMIT 1");
$stmtS->execute([':uid' => $user['id']]);
$stRow = $stmtS->fetch();
if (!$stRow) jsonResponse(false, 'Profil siswa tidak ditemukan.', [], 404);
$studentId = (int)$stRow['id'];

// Buat direktori upload
$uploadDir = __DIR__ . '/../../uploads/dokumen/' . $studentId . '/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$ext      = pathinfo($file['name'], PATHINFO_EXTENSION);
$safeName = $jenis . '_' . $studentId . '_' . time() . '.' . strtolower($ext);
$destPath = $uploadDir . $safeName;

if (!move_uploaded_file($file['tmp_name'], $destPath)) {
    jsonResponse(false, 'Gagal menyimpan file. Coba kembali.', [], 500);
}

$sizeHuman = number_format($file['size'] / 1024, 0) . ' KB';
if ($file['size'] >= 1024 * 1024) {
    $sizeHuman = number_format($file['size'] / (1024 * 1024), 1) . ' MB';
}

// Simpan/update record di database
try {
    $stmtDoc = $db->prepare("
        INSERT INTO student_dokumen (student_id, jenis, nama_file, ukuran, status)
        VALUES (:sid, :jenis, :nama, :ukuran, 'uploaded')
        ON DUPLICATE KEY UPDATE
            nama_file    = VALUES(nama_file),
            ukuran       = VALUES(ukuran),
            status       = 'uploaded',
            uploaded_at  = NOW()
    ");
    $stmtDoc->execute([
        ':sid'    => $studentId,
        ':jenis'  => $jenis,
        ':nama'   => $safeName,
        ':ukuran' => $sizeHuman,
    ]);

    jsonResponse(true, 'Dokumen berhasil diunggah.', [
        'file'      => $safeName,
        'jenis'     => $jenis,
        'ukuran'    => $sizeHuman,
        'status'    => 'uploaded',
    ]);

} catch (PDOException $e) {
    jsonResponse(false, 'Gagal menyimpan informasi dokumen.', [], 500);
}

