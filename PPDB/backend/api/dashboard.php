<?php
/**
 * API: Dashboard Admin & Analitik Panitia
 * GET /backend/api/dashboard.php
 * Header: Authorization: Bearer <token> (opsional jika request lokal)
 */

require_once __DIR__ . '/../config/helpers.php';
setCorsHeaders();

$authUser = getAuthUser();
if ($authUser && isset($authUser['role']) && $authUser['role'] === 'siswa') {
    jsonResponse(false, 'Akses ditolak. Dashboard hanya untuk panitia/admin.', [], 403);
}

try {
    $db = getDB();

    // KPI Summary
    $stmtKpi = $db->query("
        SELECT
            COUNT(*) AS total,
            SUM(verif_status = 'verified')  AS verified,
            SUM(verif_status = 'pending')   AS pending,
            SUM(verif_status = 'revision')  AS revision,
            SUM(verif_status = 'rejected')  AS rejected,
            SUM(jalur = 'Zonasi')   AS zonasi,
            SUM(jalur = 'Prestasi') AS prestasi,
            SUM(jalur = 'Afirmasi') AS afirmasi,
            SUM(jalur = 'Mutasi')   AS mutasi
        FROM students
    ");
    $kpi = $stmtKpi->fetch();

    // 8 pendaftar terbaru
    $stmtRecent = $db->query("
        SELECT id, nama, email, phone, nisn, jalur,
               verif_status, verif_status_text,
               sekolah_diterima, created_at
        FROM students
        ORDER BY created_at DESC
        LIMIT 8
    ");
    $recent = $stmtRecent->fetchAll();

    // Map format recent agar kompatibel dengan tabel dashboard (name, nisn, jalur, verified)
    $formattedRecent = array_map(function($r) {
        return [
            'id'       => $r['id'],
            'name'     => $r['nama'],
            'nama'     => $r['nama'],
            'email'    => $r['email'],
            'phone'    => $r['phone'],
            'nisn'     => $r['nisn'],
            'jalur'    => $r['jalur'],
            'status'   => $r['verif_status'],
            'status_text' => $r['verif_status_text'],
            'verified' => ($r['verif_status'] === 'verified') ? 1 : 0,
            'sekolah_diterima' => $r['sekolah_diterima'],
            'created_at' => $r['created_at'],
        ];
    }, $recent);

    // Jadwal PPDB
    $stmtJadwal = $db->query("SELECT * FROM master_jadwal ORDER BY urutan ASC");
    $jadwal = $stmtJadwal->fetchAll();

    // Jumlah users admin
    $stmtAdmin = $db->query("SELECT COUNT(*) FROM users WHERE role='admin'");
    $adminCount = (int)$stmtAdmin->fetchColumn();

    $total = (int)($kpi['total'] ?? 0);

    $summaryData = [
        'total'      => $total,
        'target'     => 1600,
        'verified'   => (int)($kpi['verified'] ?? 0),
        'pending'    => (int)($kpi['pending'] ?? 0),
        'revision'   => (int)($kpi['revision'] ?? 0),
        'rejected'   => (int)($kpi['rejected'] ?? 0),
        'siswa'      => $total,
        'admin'      => $adminCount,
        'persentase' => $total > 0 ? round(($total / 1600) * 100, 1) : 0,
    ];

    $jalurData = [
        'Zonasi'   => (int)($kpi['zonasi'] ?? 0),
        'Prestasi' => (int)($kpi['prestasi'] ?? 0),
        'Afirmasi' => (int)($kpi['afirmasi'] ?? 0),
        'Mutasi'   => (int)($kpi['mutasi'] ?? 0),
    ];

    $outputData = [
        'summary' => $summaryData,
        'jalur'   => $jalurData,
        'recent'  => $formattedRecent,
        'jadwal'  => $jadwal,
    ];

    // Sertakan juga key 'data' agar kompatibel dengan pemanggil payload.data
    $outputData['data'] = [
        'summary' => $summaryData,
        'jalur'   => $jalurData,
        'recent'  => $formattedRecent,
        'jadwal'  => $jadwal,
    ];

    jsonResponse(true, 'Data dashboard berhasil diambil.', $outputData);

} catch (PDOException $e) {
    jsonResponse(false, 'Gagal mengambil data dashboard: ' . $e->getMessage(), [], 500);
}
