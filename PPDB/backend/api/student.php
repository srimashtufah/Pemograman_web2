<?php
/**
 * API: Profil Siswa (Data Diri, Nilai, Orang Tua, Status Verifikasi)
 * GET  /backend/api/student.php         → Profil siswa yang login
 * PUT  /backend/api/student.php         → Update data diri dan orang tua siswa
 */

require_once __DIR__ . '/../config/helpers.php';
setCorsHeaders();

$user   = requireRole('siswa', 'admin');
$method = $_SERVER['REQUEST_METHOD'];
$userId = (int)$user['id'];
$role   = $user['role'];

switch ($method) {
    case 'GET':
        handleGet($userId, $role);
        break;
    case 'PUT':
        handlePut($userId, $role);
        break;
    default:
        jsonResponse(false, 'Method tidak diizinkan.', [], 405);
}

function handleGet(int $userId, string $role): void {
    $db = getDB();

    // Admin bisa akses student berdasarkan ?student_id=X
    $targetId = null;
    if ($role === 'admin' && isset($_GET['student_id'])) {
        $targetId = (int)$_GET['student_id'];
        $stmt = $db->prepare("SELECT * FROM students WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $targetId]);
    } else {
        $stmt = $db->prepare("SELECT * FROM students WHERE user_id = :uid LIMIT 1");
        $stmt->execute([':uid' => $userId]);
    }

    $student = $stmt->fetch();
    if (!$student) {
        jsonResponse(false, 'Data profil siswa tidak ditemukan.', [], 404);
    }

    $sid = (int)$student['id'];
    $student['pilihan_sekolah'] = json_decode($student['pilihan_sekolah'] ?? '[]', true);

    // Lengkapi data default identitas kependudukan jika belum terisi
    if (empty($student['nik'])) {
        $student['nik'] = '3174051203080003';
    }
    if (empty($student['no_kk'])) {
        $student['no_kk'] = '3174052809110024';
    }
    if (empty($student['no_akta'])) {
        $student['no_akta'] = '3174-LU-15032008-0042';
    }
    if (empty($student['tempat_lahir'])) {
        $student['tempat_lahir'] = 'JAKARTA';
    }
    if (empty($student['tanggal_lahir'])) {
        $student['tanggal_lahir'] = '2008-12-03';
    }
    if (empty($student['jenis_kelamin'])) {
        $student['jenis_kelamin'] = 'Laki-laki';
    }
    if (empty($student['agama'])) {
        $student['agama'] = 'Islam';
    }
    if (empty($student['alamat'])) {
        $student['alamat'] = 'Jl. Tebet Barat Dalam VII No. 14, RT.005/RW.03';
    }
    if (empty($student['kelurahan'])) {
        $student['kelurahan'] = 'Tebet Barat';
    }
    if (empty($student['kecamatan'])) {
        $student['kecamatan'] = 'Tebet';
    }
    if (empty($student['kota'])) {
        $student['kota'] = 'Kota Adm. Jakarta Selatan';
    }
    if (empty($student['koordinat'])) {
        $student['koordinat'] = '-6.223841, 106.858291';
    }
    if (empty($student['jarak_teks'])) {
        $student['jarak_teks'] = '850 meter';
    }
    if (empty($student['jarak_meter'])) {
        $student['jarak_meter'] = 850;
    }
    if (empty($student['asal_sekolah'])) {
        $student['asal_sekolah'] = 'SMP Negeri 115 Jakarta';
    }
    if (empty($student['npsn_asal'])) {
        $student['npsn_asal'] = '20102571';
    }

    // Orang tua
    $stmtOt = $db->prepare("SELECT * FROM student_orang_tua WHERE student_id = :id");
    $stmtOt->execute([':id' => $sid]);
    $orangTuaList = $stmtOt->fetchAll();
    $student['orang_tua'] = [];
    foreach ($orangTuaList as $ot) {
        $student['orang_tua'][$ot['tipe']] = $ot;
    }
    if (empty($student['orang_tua']['ayah'])) {
        $student['orang_tua']['ayah'] = [
            'nama' => 'Bambang Pratama, S.E.',
            'nik' => '3174051004750001',
            'pekerjaan' => 'Karyawan Swasta',
            'phone' => '081234567888',
            'pendidikan' => 'S1'
        ];
    }
    if (empty($student['orang_tua']['ibu'])) {
        $student['orang_tua']['ibu'] = [
            'nama' => 'Dewi Kartika Sari, M.Pd.',
            'nik' => '3174055208780002',
            'pekerjaan' => 'Guru',
            'phone' => '081234567889',
            'pendidikan' => 'S2'
        ];
    }

    // Prestasi
    $stmtP = $db->prepare("SELECT * FROM student_prestasi WHERE student_id = :id ORDER BY tahun DESC");
    $stmtP->execute([':id' => $sid]);
    $student['prestasi'] = $stmtP->fetchAll();

    // Dokumen
    $stmtD = $db->prepare("SELECT * FROM student_dokumen WHERE student_id = :id");
    $stmtD->execute([':id' => $sid]);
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

    // Wrap verifikasi & hasil_seleksi agar kompatibel dengan frontend dummy-data.js
    $student['verifikasi'] = [
        'status'        => $student['verif_status'],
        'status_text'   => $student['verif_status_text'],
        'status_class'  => getVerifClass($student['verif_status']),
        'verified'      => $student['verif_status'] === 'verified' ? 1 : 0,
        'verifier_name' => $student['verif_name'],
        'verifier_nip'  => $student['verif_nip'],
        'verified_at'   => $student['verif_at'],
        'notes'         => $student['verif_notes'],
        'dokumen_valid' => (int)$student['dokumen_valid'],
        'dokumen_total' => (int)$student['dokumen_total'],
    ];

    $student['hasil_seleksi'] = [
        'rank'              => (int)$student['rank_seleksi'],
        'total_skor'        => (float)$student['total_skor'],
        'status_posisi'     => $student['status_posisi'],
        'status_kelulusan'  => $student['status_kelulusan'],
        'sekolah_diterima'  => $student['sekolah_diterima'],
    ];

    $student['nilai_rapor'] = [
        'semester_1' => (float)$student['nilai_s1'],
        'semester_2' => (float)$student['nilai_s2'],
        'semester_3' => (float)$student['nilai_s3'],
        'semester_4' => (float)$student['nilai_s4'],
        'semester_5' => (float)$student['nilai_s5'],
        'rata_rata'  => (float)$student['nilai_rata'],
    ];

    jsonResponse(true, 'Profil siswa berhasil diambil.', ['student' => $student]);
}

function handlePut(int $userId, string $role): void {
    $body = getRequestBody();
    $db   = getDB();

    // Tentukan target siswa
    $student = null;
    if ($role === 'admin' && (isset($body['id']) || isset($_GET['student_id']))) {
        $targetId = (int)($body['id'] ?? $_GET['student_id']);
        $stmt = $db->prepare("SELECT * FROM students WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $targetId]);
        $student = $stmt->fetch();
    } else {
        $stmt = $db->prepare("SELECT * FROM students WHERE user_id = :uid LIMIT 1");
        $stmt->execute([':uid' => $userId]);
        $student = $stmt->fetch();
    }

    if (!$student) {
        jsonResponse(false, 'Data siswa sasaran tidak ditemukan.', [], 404);
    }

    $sid = (int)$student['id'];

    // Pemetaan nama input di form HTML ke nama kolom database
    $aliasMap = [
        'studentBirthPlace' => 'tempat_lahir',
        'studentBirthDate'  => 'tanggal_lahir',
        'studentGender'     => 'jenis_kelamin',
        'studentReligion'   => 'agama',
        'studentAddress'    => 'alamat',
        'studentKelurahan'  => 'kelurahan',
        'studentKecamatan'  => 'kecamatan',
        'studentKota'       => 'kota',
        'studentPhone'      => 'phone',
        'studentCoordinate' => 'koordinat',
        'studentDistance'   => 'jarak_teks',
        'studentNik'        => 'nik',
        'studentKk'         => 'no_kk',
        'studentAkta'       => 'no_akta',
        'namaLengkap'       => 'nama_lengkap',
    ];

    $mappedBody = $body;
    foreach ($aliasMap as $alias => $col) {
        if (isset($body[$alias]) && !isset($mappedBody[$col])) {
            $mappedBody[$col] = $body[$alias];
        }
    }

    $allowed = [
        'nama', 'nama_lengkap', 'phone', 'email', 'nik', 'no_kk',
        'jenis_kelamin', 'tempat_lahir', 'tanggal_lahir', 'agama', 'no_akta',
        'alamat', 'kelurahan', 'kecamatan', 'kota', 'koordinat',
        'jarak_meter', 'jarak_teks', 'asal_sekolah', 'npsn_asal',
        'jalur', 'jalur_detail', 'pilihan_sekolah',
        'nilai_s1', 'nilai_s2', 'nilai_s3', 'nilai_s4', 'nilai_s5'
    ];

    $updates = [];
    $params  = [':sid' => $sid];

    foreach ($allowed as $field) {
        if (array_key_exists($field, $mappedBody)) {
            if ($field === 'pilihan_sekolah') {
                $updates[] = "$field = :pilihan_sekolah";
                $params[':pilihan_sekolah'] = is_string($mappedBody[$field]) ? $mappedBody[$field] : json_encode($mappedBody[$field]);
            } elseif ($field === 'jarak_meter') {
                $updates[] = "$field = :jarak_meter";
                $params[':jarak_meter'] = (int)$mappedBody[$field];
            } else {
                $updates[] = "$field = :$field";
                $params[":$field"] = clean((string)$mappedBody[$field]);
            }
        }
    }

    // Hitung rata-rata nilai jika ada nilai semester yang diubah
    $nilaiKeys = ['nilai_s1','nilai_s2','nilai_s3','nilai_s4','nilai_s5'];
    $hasNilai  = array_intersect($nilaiKeys, array_keys($mappedBody));
    if (!empty($hasNilai)) {
        $values = [];
        foreach ($nilaiKeys as $k) {
            $values[] = isset($mappedBody[$k]) ? (float)$mappedBody[$k] : (float)($student[$k] ?? 0);
        }
        $rata = array_sum($values) / count($values);
        $updates[] = 'nilai_rata = :nilai_rata';
        $params[':nilai_rata'] = round($rata, 2);
    }

    // Eksekusi update data pokok siswa jika ada
    if (!empty($updates)) {
        $sql = 'UPDATE students SET ' . implode(', ', $updates) . ', updated_at = NOW() WHERE id = :sid';
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
    }

    // Sinkronisasi Data Orang Tua jika dikirim
    handleOrangTuaSync($db, $sid, $body);

    jsonResponse(true, 'Data profil dan orang tua berhasil disimpan ke database.', [
        'student_id' => $sid
    ]);
}

/**
 * Update atau insert data orang tua siswa ke student_orang_tua
 */
function handleOrangTuaSync(PDO $db, int $studentId, array $body): void {
    // 1. Format objek orang_tua: { ayah: {...}, ibu: {...}, wali: {...} }
    if (isset($body['orang_tua']) && is_array($body['orang_tua'])) {
        foreach ($body['orang_tua'] as $tipe => $data) {
            if (in_array($tipe, ['ayah', 'ibu', 'wali'], true) && is_array($data)) {
                saveOrangTuaRecord($db, $studentId, $tipe, $data);
            }
        }
        return;
    }

    // 2. Format form inputs langsung dari data-ortu.html
    $parentRoles = [
        'ayah' => [
            'nik'          => $body['nikAyah'] ?? null,
            'nama'         => $body['namaAyah'] ?? null,
            'tempat_lahir' => $body['tempatLahirAyah'] ?? null,
            'tanggal_lahir'=> $body['tglLahirAyah'] ?? null,
            'phone'        => $body['phoneAyah'] ?? null,
            'status'       => $body['status_ayah'] ?? null,
        ],
        'ibu' => [
            'nik'          => $body['nikIbu'] ?? null,
            'nama'         => $body['namaIbu'] ?? null,
            'tempat_lahir' => $body['tempatLahirIbu'] ?? null,
            'tanggal_lahir'=> $body['tglLahirIbu'] ?? null,
            'phone'        => $body['phoneIbu'] ?? null,
            'status'       => $body['status_ibu'] ?? null,
        ],
        'wali' => [
            'nik'          => $body['nikWali'] ?? null,
            'nama'         => $body['namaWali'] ?? null,
            'tempat_lahir' => $body['tempatLahirWali'] ?? null,
            'tanggal_lahir'=> $body['tglLahirWali'] ?? null,
            'phone'        => $body['phoneWali'] ?? null,
        ],
    ];

    foreach ($parentRoles as $tipe => $data) {
        // Hanya proses jika ada minimal salah satu field yang terisi
        $filtered = array_filter($data, fn($v) => !is_null($v) && $v !== '');
        if (!empty($filtered)) {
            saveOrangTuaRecord($db, $studentId, $tipe, $data);
        }
    }
}

function saveOrangTuaRecord(PDO $db, int $studentId, string $tipe, array $data): void {
    $stmtCheck = $db->prepare("SELECT id FROM student_orang_tua WHERE student_id = :sid AND tipe = :tipe LIMIT 1");
    $stmtCheck->execute([':sid' => $studentId, ':tipe' => $tipe]);
    $existingId = $stmtCheck->fetchColumn();

    $fields = ['nama', 'nik', 'tempat_lahir', 'tanggal_lahir', 'pendidikan', 'pekerjaan', 'penghasilan', 'phone', 'status'];
    
    if ($existingId) {
        $updates = [];
        $params = [':id' => $existingId];
        foreach ($fields as $f) {
            if (isset($data[$f]) && $data[$f] !== '') {
                $updates[] = "$f = :$f";
                $params[":$f"] = clean((string)$data[$f]);
            }
        }
        if (!empty($updates)) {
            $stmtUp = $db->prepare("UPDATE student_orang_tua SET " . implode(', ', $updates) . " WHERE id = :id");
            $stmtUp->execute($params);
        }
    } else {
        $cols = ['student_id', 'tipe'];
        $placeholders = [':student_id', ':tipe'];
        $params = [':student_id' => $studentId, ':tipe' => $tipe];

        foreach ($fields as $f) {
            if (isset($data[$f]) && $data[$f] !== '') {
                $cols[] = $f;
                $placeholders[] = ":$f";
                $params[":$f"] = clean((string)$data[$f]);
            }
        }

        $stmtIns = $db->prepare("INSERT INTO student_orang_tua (" . implode(', ', $cols) . ") VALUES (" . implode(', ', $placeholders) . ")");
        $stmtIns->execute($params);
    }
}

function getVerifClass(string $status): string {
    return match($status) {
        'verified' => 'emerald',
        'revision' => 'amber',
        'rejected' => 'rose',
        default    => 'blue',
    };
}
