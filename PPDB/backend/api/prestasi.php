<?php
/**
 * API: Prestasi Siswa
 * GET    /backend/api/prestasi.php            → Daftar prestasi siswa login
 * POST   /backend/api/prestasi.php            → Tambah prestasi baru
 * PUT    /backend/api/prestasi.php?id=X       → Update prestasi
 * DELETE /backend/api/prestasi.php?id=X       → Hapus prestasi
 */

require_once __DIR__ . '/../config/helpers.php';
setCorsHeaders();

$user   = requireRole('siswa', 'admin');
$method = $_SERVER['REQUEST_METHOD'];
$userId = (int)$user['id'];

function getStudentId(PDO $db, int $userId): int {
    $stmt = $db->prepare("SELECT id FROM students WHERE user_id = :uid LIMIT 1");
    $stmt->execute([':uid' => $userId]);
    $row = $stmt->fetch();
    return $row ? (int)$row['id'] : 0;
}

function calculatePoin(string $tingkat, string $juara): int {
    $tk = strtolower($tingkat);
    $jr = strtolower($juara);
    $base = str_contains($tk, 'internasional') ? 25
          : (str_contains($tk, 'nasional') ? 18
          : (str_contains($tk, 'provinsi') ? 12 : 6));
    if (str_contains($jr, '1') || str_contains($jr, 'emas') || str_contains($jr, 'pertama')) return $base + 3;
    if (str_contains($jr, '2') || str_contains($jr, 'perak') || str_contains($jr, 'kedua'))  return $base + 1;
    if (str_contains($jr, '3') || str_contains($jr, 'perunggu') || str_contains($jr, 'ketiga')) return $base;
    return max($base - 2, 3);
}

switch ($method) {

    case 'GET':
        $db  = getDB();
        $sid = getStudentId($db, $userId);
        if (!$sid) jsonResponse(false, 'Profil siswa tidak ditemukan.', [], 404);
        $stmt = $db->prepare("SELECT * FROM student_prestasi WHERE student_id = :sid ORDER BY tahun DESC, id DESC");
        $stmt->execute([':sid' => $sid]);
        jsonResponse(true, 'Data prestasi berhasil diambil.', ['prestasi' => $stmt->fetchAll()]);
        break;

    case 'POST':
        $body = getRequestBody();
        $db   = getDB();
        $sid  = getStudentId($db, $userId);
        if (!$sid) jsonResponse(false, 'Profil siswa tidak ditemukan.', [], 404);

        $nama     = clean($body['nama']          ?? '');
        $kategori = clean($body['kategori']      ?? 'Akademik');
        $tingkat  = clean($body['tingkat']       ?? 'Tingkat Kota / Kab');
        $juara    = clean($body['juara']         ?? 'Juara 1');
        $penyelenggara = clean($body['penyelenggara'] ?? '');
        $tahun    = (int)($body['tahun']         ?? date('Y'));
        $noSert   = clean($body['no_sertifikat'] ?? '');
        $poin     = isset($body['poin']) ? (int)$body['poin'] : calculatePoin($tingkat, $juara);

        if (empty($nama)) jsonResponse(false, 'Nama prestasi wajib diisi.', [], 400);

        $stmt = $db->prepare("
            INSERT INTO student_prestasi
            (student_id, nama, kategori, bidang, tingkat, juara, penyelenggara, tahun, no_sertifikat, file_name, poin, status)
            VALUES (:sid, :nama, :kat, :kat, :tkt, :jr, :pnyl, :thn, :nsrt, :fn, :poin, 'pending')
        ");
        $stmt->execute([
            ':sid'  => $sid, ':nama' => $nama, ':kat' => $kategori,
            ':tkt'  => $tingkat, ':jr'  => $juara, ':pnyl' => $penyelenggara,
            ':thn'  => $tahun, ':nsrt' => $noSert,
            ':fn'   => "SERTIFIKAT_" . strtoupper(str_replace(' ', '_', $nama)) . ".pdf",
            ':poin' => $poin,
        ]);
        $newId = $db->lastInsertId();
        jsonResponse(true, 'Prestasi berhasil ditambahkan.', ['id' => $newId, 'poin' => $poin], 201);
        break;

    case 'PUT':
        $prestasiId = (int)($_GET['id'] ?? 0);
        if (!$prestasiId) jsonResponse(false, 'ID prestasi wajib disertakan.', [], 400);
        $body = getRequestBody();
        $db   = getDB();

        $updates = [];
        $params  = [':id' => $prestasiId];
        $updateFields = ['nama','kategori','tingkat','juara','penyelenggara','tahun','no_sertifikat','poin','status'];
        foreach ($updateFields as $f) {
            if (isset($body[$f])) {
                $updates[]     = "$f = :$f";
                $params[":$f"] = $f === 'poin' ? (int)$body[$f] : clean((string)$body[$f]);
            }
        }
        if (empty($updates)) jsonResponse(false, 'Tidak ada data yang diperbarui.', [], 400);
        $db->prepare("UPDATE student_prestasi SET " . implode(', ', $updates) . " WHERE id = :id")->execute($params);
        jsonResponse(true, 'Prestasi berhasil diperbarui.');
        break;

    case 'DELETE':
        $prestasiId = (int)($_GET['id'] ?? 0);
        if (!$prestasiId) jsonResponse(false, 'ID prestasi wajib disertakan.', [], 400);
        $db   = getDB();
        $db->prepare("DELETE FROM student_prestasi WHERE id = :id")->execute([':id' => $prestasiId]);
        jsonResponse(true, 'Prestasi berhasil dihapus.');
        break;

    default:
        jsonResponse(false, 'Method tidak diizinkan.', [], 405);
}

