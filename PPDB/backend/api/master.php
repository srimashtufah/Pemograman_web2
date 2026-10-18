<?php
/**
 * API: Data Master (Jalur, Sekolah, Jadwal)
 * GET /backend/api/master.php?type=jalur|sekolah|jadwal|all
 * PUT /backend/api/master.php?type=jadwal (Admin only)
 */

require_once __DIR__ . '/../config/helpers.php';
setCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'];
$type   = clean($_GET['type'] ?? 'all');

if ($method === 'PUT') {
    requireRole('admin');
    handlePut($type);
} elseif ($method === 'GET') {
    handleGet($type);
} else {
    jsonResponse(false, 'Method tidak diizinkan.', [], 405);
}

function handleGet(string $type): void {
    $db   = getDB();
    $data = [];

    if ($type === 'jalur' || $type === 'all') {
        $data['jalur'] = $db->query("SELECT * FROM master_jalur ORDER BY id")->fetchAll();
    }
    if ($type === 'sekolah' || $type === 'all') {
        $data['sekolah'] = $db->query("SELECT * FROM master_sekolah ORDER BY id")->fetchAll();
    }
    if ($type === 'jadwal' || $type === 'all') {
        $data['jadwal'] = $db->query("SELECT * FROM master_jadwal ORDER BY urutan")->fetchAll();
    }

    jsonResponse(true, 'Data master berhasil diambil.', ['master' => $data]);
}

function handlePut(string $type): void {
    $db   = getDB();
    $body = getRequestBody();

    if ($type === 'jadwal') {
        $id     = (int)($body['id'] ?? 0);
        $status = clean($body['status'] ?? '');
        if (!$id || !in_array($status, ['Selesai', 'Sedang Berjalan', 'Akan Datang'], true)) {
            jsonResponse(false, 'ID dan status jadwal tidak valid.', [], 400);
        }
        $db->prepare("UPDATE master_jadwal SET status = :s WHERE id = :id")->execute([':s' => $status, ':id' => $id]);
        jsonResponse(true, 'Status jadwal berhasil diperbarui.');
    }

    if ($type === 'kuota') {
        $jalurId = (int)($body['jalur_id'] ?? 0);
        $kursi   = (int)($body['kuota_kursi'] ?? 0);
        if (!$jalurId || $kursi < 0) jsonResponse(false, 'Data tidak valid.', [], 400);
        $db->prepare("UPDATE master_jalur SET kuota_kursi = :k WHERE id = :id")->execute([':k' => $kursi, ':id' => $jalurId]);
        jsonResponse(true, 'Kuota jalur berhasil diperbarui.');
    }

    jsonResponse(false, 'Tipe update tidak dikenal.', [], 400);
}

