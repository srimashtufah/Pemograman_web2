<?php
/**
 * API: Data Pendaftar (Admin - Data Pendaftar Page)
 * GET  /backend/api/pendaftar.php          → Daftar semua pendaftar
 * GET  /backend/api/pendaftar.php?id=X     → Detail siswa by ID
 * GET  /backend/api/pendaftar.php?stats=1  → Statistik KPI
 * PUT  /backend/api/pendaftar.php          → Update status verifikasi (Admin)
 * POST /backend/api/pendaftar.php          → Tambah pendaftar manual (Admin)
 */

require_once __DIR__ . '/../config/helpers.php';
setCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGet();
        break;
    case 'PUT':
        requireRole('admin');
        handlePut();
        break;
    case 'POST':
        requireRole('admin');
        handlePost();
        break;
    default:
        jsonResponse(false, 'Method tidak diizinkan.', [], 405);
}

// -----------------------------------------------------------------------
// GET: Ambil daftar atau detail pendaftar
// -----------------------------------------------------------------------
function handleGet(): void {
    $db = getDB();

    // GET ?stats=1 → KPI statistics
    if (isset($_GET['stats'])) {
        $stats = getStatistics($db);
        jsonResponse(true, 'Statistik berhasil diambil.', ['statistics' => $stats]);
    }

    // GET ?id=X → Detail single student
    if (isset($_GET['id'])) {
        $id = (int)$_GET['id'];
        $student = getStudentDetail($db, $id);
        if (!$student) {
            jsonResponse(false, 'Data siswa tidak ditemukan.', [], 404);
        }
        jsonResponse(true, 'Data siswa berhasil diambil.', ['student' => $student]);
    }

    // GET dengan filter opsional
    $jalur   = $_GET['jalur']   ?? '';
    $status  = $_GET['status']  ?? '';
    $search  = $_GET['search']  ?? '';
    $school  = $_GET['school']  ?? '';
    $page    = max(1, (int)($_GET['page'] ?? 1));
    $limit   = min(100, max(5, (int)($_GET['limit'] ?? 50)));
    $offset  = ($page - 1) * $limit;

    $where  = ['1=1'];
    $params = [];

    if (!empty($jalur)) {
        $where[]        = 's.jalur = :jalur';
        $params[':jalur'] = ucfirst($jalur);
    }
    if (!empty($status)) {
        $where[]          = 's.verif_status = :status';
        $params[':status'] = $status;
    }
    if (!empty($school)) {
        $where[]           = 's.asal_sekolah LIKE :school';
        $params[':school'] = "%$school%";
    }
    if (!empty($search)) {
        $where[]           = '(s.nama LIKE :q OR s.nisn LIKE :q2 OR s.nik LIKE :q3 OR s.no_pendaftaran LIKE :q4)';
        $params[':q']      = "%$search%";
        $params[':q2']     = "%$search%";
        $params[':q3']     = "%$search%";
        $params[':q4']     = "%$search%";
    }

    $whereSQL = implode(' AND ', $where);

    // Count total
    $stmtCount = $db->prepare("SELECT COUNT(*) FROM students s WHERE $whereSQL");
    $stmtCount->execute($params);
    $total = (int)$stmtCount->fetchColumn();

    // Query data
    $stmt = $db->prepare("
        SELECT 
            s.id, s.no_pendaftaran, s.no_registrasi,
            s.nama, s.nisn, s.nik, s.email, s.phone,
            s.jenis_kelamin, s.tempat_lahir, s.tanggal_lahir, s.agama,
            s.asal_sekolah, s.npsn_asal,
            s.jalur, s.jalur_detail,
            s.pilihan_sekolah,
            s.kelurahan, s.kecamatan, s.kota, s.koordinat,
            s.jarak_meter, s.jarak_teks,
            s.nilai_rata, s.nilai_s1, s.nilai_s2, s.nilai_s3, s.nilai_s4, s.nilai_s5,
            s.verif_status, s.verif_status_text, s.verif_notes,
            s.verif_name, s.verif_at,
            s.dokumen_valid, s.dokumen_total,
            s.rank_seleksi, s.total_skor, s.status_posisi, s.status_kelulusan, s.sekolah_diterima,
            s.created_at
        FROM students s
        WHERE $whereSQL
        ORDER BY s.created_at ASC
        LIMIT $limit OFFSET $offset
    ");
    $stmt->execute($params);
    $students = $stmt->fetchAll();

    // Decode JSON pilihan_sekolah
    foreach ($students as &$s) {
        $s['pilihan_sekolah'] = json_decode($s['pilihan_sekolah'] ?? '[]', true);
    }
    unset($s);

    jsonResponse(true, 'Daftar pendaftar berhasil diambil.', [
        'students'   => $students,
        'total'      => $total,
        'page'       => $page,
        'limit'      => $limit,
        'total_pages'=> ceil($total / $limit),
    ]);
}

// -----------------------------------------------------------------------
// GET detail siswa lengkap (dengan orang tua, prestasi, dokumen)
// -----------------------------------------------------------------------
function getStudentDetail(PDO $db, int $id): ?array {
    $stmt = $db->prepare("SELECT * FROM students WHERE id = :id LIMIT 1");
    $stmt->execute([':id' => $id]);
    $student = $stmt->fetch();
    if (!$student) return null;

    $student['pilihan_sekolah'] = json_decode($student['pilihan_sekolah'] ?? '[]', true);

    // Orang tua
    $stmtOt = $db->prepare("SELECT * FROM student_orang_tua WHERE student_id = :id");
    $stmtOt->execute([':id' => $id]);
    $orangTuaRows = $stmtOt->fetchAll();
    $student['orang_tua'] = [];
    foreach ($orangTuaRows as $ot) {
        $student['orang_tua'][$ot['tipe']] = $ot;
    }

    // Prestasi
    $stmtP = $db->prepare("SELECT * FROM student_prestasi WHERE student_id = :id ORDER BY tahun DESC");
    $stmtP->execute([':id' => $id]);
    $student['prestasi'] = $stmtP->fetchAll();

    // Dokumen
    $stmtD = $db->prepare("SELECT * FROM student_dokumen WHERE student_id = :id");
    $stmtD->execute([':id' => $id]);
    $dokRows = $stmtD->fetchAll();
    $student['dokumen'] = [];
    foreach ($dokRows as $d) {
        $student['dokumen'][$d['jenis']] = [
            'nama'   => $d['nama_file'],
            'size'   => $d['ukuran'],
            'status' => $d['status'],
            'date'   => $d['uploaded_at'],
        ];
    }

    // Wrap verifikasi sebagai objek agar kompatibel dengan frontend
    $student['verifikasi'] = [
        'status'        => $student['verif_status'],
        'status_text'   => $student['verif_status_text'],
        'status_class'  => getVerifClass($student['verif_status']),
        'verified'      => $student['verif_status'] === 'verified' ? 1 : 0,
        'verifier_name' => $student['verif_name'],
        'verifier_nip'  => $student['verif_nip'],
        'verified_at'   => $student['verif_at'],
        'notes'         => $student['verif_notes'],
        'dokumen_valid' => $student['dokumen_valid'],
        'dokumen_total' => $student['dokumen_total'],
    ];

    $student['hasil_seleksi'] = [
        'rank'              => $student['rank_seleksi'],
        'total_skor'        => $student['total_skor'],
        'status_posisi'     => $student['status_posisi'],
        'status_kelulusan'  => $student['status_kelulusan'],
        'sekolah_diterima'  => $student['sekolah_diterima'],
    ];

    return $student;
}

// -----------------------------------------------------------------------
// PUT: Update status verifikasi (Admin)
// Body: { id, status, notes, verifier_name }
// -----------------------------------------------------------------------
function handlePut(): void {
    $body    = getRequestBody();
    $id      = (int)($body['id'] ?? 0);
    $status  = clean($body['status'] ?? '');
    $notes   = clean($body['notes'] ?? '');
    $verifier= clean($body['verifier_name'] ?? 'Dra. Hj. Ratna Juwita, M.Pd');

    if (!$id || !in_array($status, ['pending', 'verified', 'revision', 'rejected'], true)) {
        jsonResponse(false, 'Parameter tidak valid. Pastikan id dan status terisi.', [], 400);
    }

    $statusMap = [
        'verified' => ['Terverifikasi', 1, 7],
        'pending'  => ['Menunggu Validasi', 0, 5],
        'revision' => ['Perlu Revisi', 0, 4],
        'rejected' => ['Ditolak', 0, 2],
    ];
    [$statusText, $verified, $dokValid] = $statusMap[$status];

    $now = (new DateTime('now', new DateTimeZone('Asia/Jakarta')))->format('d F Y, H:i') . ' WIB';

    try {
        $db = getDB();
        $stmt = $db->prepare("
            UPDATE students SET
                verif_status      = :status,
                verif_status_text = :status_text,
                verif_notes       = :notes,
                verif_name        = :verifier,
                verif_nip         = '196803121994122003',
                verif_at          = :verified_at,
                dokumen_valid     = :dok_valid,
                updated_at        = NOW()
            WHERE id = :id
        ");
        $stmt->execute([
            ':status'      => $status,
            ':status_text' => $statusText,
            ':notes'       => $notes,
            ':verifier'    => $verifier,
            ':verified_at' => $now,
            ':dok_valid'   => $dokValid,
            ':id'          => $id,
        ]);

        if ($stmt->rowCount() === 0) {
            jsonResponse(false, 'Siswa tidak ditemukan.', [], 404);
        }

        // Fetch updated student for response
        $stmtFetch = $db->prepare("SELECT id, nama, no_pendaftaran, verif_status, verif_status_text FROM students WHERE id = :id");
        $stmtFetch->execute([':id' => $id]);
        $updated = $stmtFetch->fetch();

        jsonResponse(true, "Status verifikasi pendaftar berhasil diubah menjadi: $statusText", ['student' => $updated]);

    } catch (PDOException $e) {
        jsonResponse(false, 'Gagal memperbarui status. Coba kembali.', [], 500);
    }
}

// -----------------------------------------------------------------------
// POST: Tambah pendaftar manual (Admin)
// -----------------------------------------------------------------------
function handlePost(): void {
    $body  = getRequestBody();
    $name  = clean($body['name']  ?? '');
    $email = strtolower(clean($body['email'] ?? ''));
    $phone = clean($body['phone'] ?? '');
    $nisn  = clean($body['nisn']  ?? '');
    $jalur = clean($body['jalur'] ?? 'Zonasi');

    if (!$name || !$email || !$nisn) {
        jsonResponse(false, 'Nama, email, dan NISN wajib diisi.', [], 400);
    }

    try {
        $db = getDB();
        $db->beginTransaction();

        // Buat user
        $stmtU = $db->prepare("INSERT INTO users (name, email, phone, nisn, password, role, verified) VALUES (:n, :e, :p, :nisn, :pwd, 'siswa', 1)");
        $stmtU->execute([':n' => $name, ':e' => $email, ':p' => $phone, ':nisn' => $nisn, ':pwd' => hashPassword('siswa123')]);
        $uid = $db->lastInsertId();

        $regCode = substr($nisn, -6) ?: rand(100000, 999999);
        $tahun   = date('Y');

        $stmtS = $db->prepare("
            INSERT INTO students
            (user_id, no_pendaftaran, no_registrasi, hash_keamanan,
             nama, nama_lengkap, email, phone, nisn,
             jalur, jalur_detail, pilihan_sekolah,
             verif_status, verif_status_text)
            VALUES
            (:uid, :nopen, :noreg, :hash,
             :nama, :namaup, :email, :phone, :nisn,
             :jalur, :jalurd, :pilihan,
             'pending', 'Menunggu Validasi')
        ");
        $stmtS->execute([
            ':uid'    => $uid,
            ':nopen'  => "PPDB-{$tahun}-{$regCode}",
            ':noreg'  => "REG-{$tahun}-PPDB-{$regCode}",
            ':hash'   => strtoupper(substr(md5(uniqid()), 0, 4)) . '-' . strtoupper(substr(md5(uniqid()), 4, 4)) . '-DISDIK',
            ':nama'   => $name,
            ':namaup' => strtoupper($name),
            ':email'  => $email,
            ':phone'  => $phone,
            ':nisn'   => $nisn,
            ':jalur'  => $jalur,
            ':jalurd' => "Jalur $jalur",
            ':pilihan'=> json_encode([['urutan' => 1, 'npsn' => '20101589', 'nama' => 'SMAN 8 Jakarta']]),
        ]);

        $db->commit();
        jsonResponse(true, 'Pendaftar manual berhasil ditambahkan.', [], 201);

    } catch (PDOException $e) {
        if (isset($db) && $db->inTransaction()) $db->rollBack();
        jsonResponse(false, 'Gagal menambahkan pendaftar. ' . $e->getMessage(), [], 500);
    }
}

// -----------------------------------------------------------------------
// Statistik KPI
// -----------------------------------------------------------------------
function getStatistics(PDO $db): array {
    $stmt = $db->query("
        SELECT
            COUNT(*) AS total,
            SUM(verif_status = 'verified')  AS verified,
            SUM(verif_status = 'pending')   AS pending,
            SUM(verif_status = 'revision')  AS revision,
            SUM(verif_status = 'rejected')  AS rejected,
            SUM(jalur = 'Zonasi')           AS zonasi,
            SUM(jalur = 'Prestasi')         AS prestasi,
            SUM(jalur = 'Afirmasi')         AS afirmasi,
            SUM(jalur = 'Mutasi')           AS mutasi
        FROM students
    ");
    $row = $stmt->fetch();
    $total = (int)$row['total'];

    return [
        'total'     => $total,
        'target'    => 1600,
        'persentase'=> $total > 0 ? round(($total / 1600) * 100, 1) : 0,
        'verified'  => (int)$row['verified'],
        'pending'   => (int)$row['pending'],
        'revision'  => (int)$row['revision'],
        'rejected'  => (int)$row['rejected'],
        'jalur'     => [
            'Zonasi'   => (int)$row['zonasi'],
            'Prestasi' => (int)$row['prestasi'],
            'Afirmasi' => (int)$row['afirmasi'],
            'Mutasi'   => (int)$row['mutasi'],
        ],
    ];
}

function getVerifClass(string $status): string {
    return match($status) {
        'verified' => 'emerald',
        'revision' => 'amber',
        'rejected' => 'rose',
        default    => 'blue',
    };
}

