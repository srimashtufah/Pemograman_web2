<?php
/**
 * API: Jurnal Seleksi & Ranking PPDB
 * GET /backend/api/jurnal.php
 * GET /backend/api/jurnal.php?jalur=Zonasi&sort=jarak
 */

require_once __DIR__ . '/../config/helpers.php';
setCorsHeaders();

requireRole('admin', 'siswa');

try {
    $db    = getDB();
    $jalur = clean($_GET['jalur'] ?? '');
    $sort  = clean($_GET['sort']  ?? 'jarak');

    $where  = ["s.verif_status != 'rejected'"];
    $params = [];

    if (!empty($jalur) && $jalur !== 'Semua') {
        $where[]         = 's.jalur = :jalur';
        $params[':jalur'] = $jalur;
    }

    $whereSQL = implode(' AND ', $where);

    $orderBy = match($sort) {
        'nilai'  => 's.nilai_rata DESC',
        'waktu'  => 's.created_at ASC',
        default  => 's.jarak_meter ASC',
    };

    $stmt = $db->prepare("
        SELECT
            s.id, s.no_pendaftaran, s.nama, s.nisn, s.jalur, s.jalur_detail,
            s.jarak_meter, s.jarak_teks, s.nilai_rata,
            s.verif_status, s.verif_status_text,
            s.rank_seleksi, s.total_skor,
            s.status_posisi, s.status_kelulusan, s.sekolah_diterima,
            s.pilihan_sekolah, s.asal_sekolah,
            s.created_at
        FROM students s
        WHERE $whereSQL
        ORDER BY $orderBy
    ");
    $stmt->execute($params);
    $students = $stmt->fetchAll();

    // Hitung rank real-time berdasarkan urutan query
    foreach ($students as $idx => &$s) {
        $s['rank']          = $idx + 1;
        $s['is_safe_rank']  = ($idx + 1) <= 170;
        $s['pilihan_sekolah'] = json_decode($s['pilihan_sekolah'] ?? '[]', true);
    }
    unset($s);

    jsonResponse(true, 'Jurnal seleksi berhasil diambil.', [
        'jurnal'  => $students,
        'total'   => count($students),
        'filter'  => ['jalur' => $jalur, 'sort' => $sort],
    ]);

} catch (PDOException $e) {
    jsonResponse(false, 'Gagal mengambil data jurnal seleksi.', [], 500);
}

