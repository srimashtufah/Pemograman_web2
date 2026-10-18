-- ==============================================================================
-- SCHEMA DATABASE PPDB ONLINE
-- Sistem Penerimaan Peserta Didik Baru - SMAN 8 Jakarta
-- Dibuat sesuai data dummy di dummy-data.js
-- Jalankan di MySQL/MariaDB sebelum menggunakan backend PHP
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS ppdb_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ppdb_db;

-- ------------------------------------------------
-- Tabel: users (Akun Login)
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255)        NOT NULL,
    email       VARCHAR(255)        NOT NULL UNIQUE,
    phone       VARCHAR(20)         NOT NULL,
    nisn        VARCHAR(20)         NOT NULL DEFAULT '',
    password    VARCHAR(255)        NOT NULL,
    role        ENUM('admin','siswa') NOT NULL DEFAULT 'siswa',
    verified    TINYINT(1)          NOT NULL DEFAULT 0,
    created_at  DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME            ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_nisn  (nisn),
    INDEX idx_role  (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------
-- Tabel: master_jalur
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS master_jalur (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama            VARCHAR(100)  NOT NULL,
    kuota_persen    INT           NOT NULL DEFAULT 0,
    kuota_kursi     INT           NOT NULL DEFAULT 0,
    deskripsi       TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------
-- Tabel: master_sekolah
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS master_sekolah (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    npsn        VARCHAR(20)   NOT NULL UNIQUE,
    nama        VARCHAR(255)  NOT NULL,
    alamat      TEXT,
    akreditasi  VARCHAR(5)    NOT NULL DEFAULT 'A',
    kuota       INT           NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------
-- Tabel: master_jadwal
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS master_jadwal (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tahap       VARCHAR(255)  NOT NULL,
    tanggal     VARCHAR(100)  NOT NULL,
    status      ENUM('Selesai','Sedang Berjalan','Akan Datang') NOT NULL DEFAULT 'Akan Datang',
    urutan      INT           NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------
-- Tabel: students (Data Pokok Siswa)
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
    id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id             INT UNSIGNED NOT NULL,
    no_pendaftaran      VARCHAR(50)  NOT NULL UNIQUE,
    no_registrasi       VARCHAR(50)  NOT NULL UNIQUE,
    hash_keamanan       VARCHAR(50),
    nama                VARCHAR(255) NOT NULL,
    nama_lengkap        VARCHAR(255) NOT NULL,
    email               VARCHAR(255) NOT NULL,
    phone               VARCHAR(20)  NOT NULL,
    nisn                VARCHAR(20)  NOT NULL,
    nik                 VARCHAR(20),
    no_kk               VARCHAR(20),
    jenis_kelamin       ENUM('Laki-laki','Perempuan') NOT NULL DEFAULT 'Laki-laki',
    tempat_lahir        VARCHAR(100),
    tanggal_lahir       DATE,
    agama               VARCHAR(50)  NOT NULL DEFAULT 'Islam',
    no_akta             VARCHAR(50),
    alamat              TEXT,
    kelurahan           VARCHAR(100),
    kecamatan           VARCHAR(100),
    kota                VARCHAR(100),
    koordinat           VARCHAR(50),
    jarak_meter         INT          DEFAULT 0,
    jarak_teks          VARCHAR(50),
    asal_sekolah        VARCHAR(255),
    npsn_asal           VARCHAR(20),
    jalur               ENUM('Zonasi','Prestasi','Afirmasi','Mutasi') NOT NULL DEFAULT 'Zonasi',
    jalur_detail        VARCHAR(255),
    -- Pilihan sekolah (disimpan sebagai JSON)
    pilihan_sekolah     JSON,
    -- Nilai rapor
    nilai_s1            DECIMAL(5,2) DEFAULT 0,
    nilai_s2            DECIMAL(5,2) DEFAULT 0,
    nilai_s3            DECIMAL(5,2) DEFAULT 0,
    nilai_s4            DECIMAL(5,2) DEFAULT 0,
    nilai_s5            DECIMAL(5,2) DEFAULT 0,
    nilai_rata          DECIMAL(5,2) DEFAULT 0,
    -- Status verifikasi
    verif_status        ENUM('pending','verified','revision','rejected') NOT NULL DEFAULT 'pending',
    verif_status_text   VARCHAR(100),
    verif_notes         TEXT,
    verif_name          VARCHAR(255),
    verif_nip           VARCHAR(30),
    verif_at            VARCHAR(100),
    dokumen_valid       INT          DEFAULT 0,
    dokumen_total       INT          DEFAULT 7,
    -- Hasil seleksi
    rank_seleksi        INT          DEFAULT 0,
    total_skor          DECIMAL(5,2) DEFAULT 0,
    status_posisi       VARCHAR(100),
    status_kelulusan    VARCHAR(100),
    sekolah_diterima    VARCHAR(255),
    -- Timestamps
    created_at          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME     ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_nisn          (nisn),
    INDEX idx_email         (email),
    INDEX idx_jalur         (jalur),
    INDEX idx_verif_status  (verif_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------
-- Tabel: student_orang_tua
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS student_orang_tua (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id      INT UNSIGNED NOT NULL,
    tipe            ENUM('ayah','ibu','wali') NOT NULL,
    nama            VARCHAR(255),
    nik             VARCHAR(20),
    tempat_lahir    VARCHAR(100),
    tanggal_lahir   DATE,
    pendidikan      VARCHAR(100),
    pekerjaan       VARCHAR(100),
    penghasilan     VARCHAR(100),
    phone           VARCHAR(20),
    status          VARCHAR(50) DEFAULT 'Masih Hidup',
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    INDEX idx_student (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------
-- Tabel: student_prestasi
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS student_prestasi (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id      INT UNSIGNED NOT NULL,
    nama            VARCHAR(500) NOT NULL,
    kategori        VARCHAR(100),
    bidang          VARCHAR(100),
    tingkat         VARCHAR(100),
    juara           VARCHAR(50),
    penyelenggara   VARCHAR(255),
    tahun           YEAR,
    no_sertifikat   VARCHAR(100),
    file_name       VARCHAR(255),
    poin            INT DEFAULT 0,
    status          ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    INDEX idx_student (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------
-- Tabel: student_dokumen
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS student_dokumen (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id  INT UNSIGNED NOT NULL,
    jenis       VARCHAR(50)  NOT NULL,  -- kk, akta, skl, ktp_ortu, pasfoto, sptjm, piagam, kjp, sk_mutasi
    nama_file   VARCHAR(255) NOT NULL,
    ukuran      VARCHAR(20),
    status      ENUM('uploaded','verified','revision','rejected') NOT NULL DEFAULT 'uploaded',
    uploaded_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    INDEX idx_student (student_id),
    UNIQUE KEY uniq_student_jenis (student_id, jenis)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------
-- Tabel: otp_codes (Verifikasi OTP)
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS otp_codes (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email       VARCHAR(255) NOT NULL,
    otp_code    VARCHAR(10)  NOT NULL,
    used        TINYINT(1)   NOT NULL DEFAULT 0,
    expires_at  DATETIME     NOT NULL,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================
-- SEED DATA MASTER
-- ================================================

-- Jalur Seleksi
INSERT IGNORE INTO master_jalur (id, nama, kuota_persen, kuota_kursi, deskripsi) VALUES
(1, 'Zonasi',   50, 180, 'Berdasarkan jarak titik domisili Kartu Keluarga (KK) ke sekolah terdekat.'),
(2, 'Prestasi', 25,  90, 'Berdasarkan akumulasi nilai rata-rata rapor semester 1-5 dan sertifikat kejuaraan.'),
(3, 'Afirmasi', 20,  72, 'Khusus bagi calon siswa pemegang KJP Plus, PIP/KIP, dan terdaftar DTKS Kemensos.'),
(4, 'Mutasi',    5,  18, 'Bagi calon siswa yang mengikuti perpindahan tugas orang tua/wali atau anak guru.');

-- Sekolah Tujuan
INSERT IGNORE INTO master_sekolah (id, npsn, nama, alamat, akreditasi, kuota) VALUES
(1, '20101589', 'SMAN 8 Jakarta',  'Jl. Taman Bukit Duri No.2, Tebet, Jakarta Selatan',            'A', 360),
(2, '20101590', 'SMAN 26 Jakarta', 'Jl. Tebet Barat IV, Tebet, Jakarta Selatan',                   'A', 288),
(3, '20101591', 'SMAN 3 Jakarta',  'Jl. Setiabudi II, Setiabudi, Jakarta Selatan',                 'A', 324),
(4, '20101592', 'SMAN 28 Jakarta', 'Jl. Ragunan No.3, Pasar Minggu, Jakarta Selatan',              'A', 288),
(5, '20101593', 'SMAN 70 Jakarta', 'Jl. Bulungan Blok C No.1, Kebayoran Baru, Jakarta Selatan',   'A', 360);

-- Jadwal PPDB
INSERT IGNORE INTO master_jadwal (urutan, tahap, tanggal, status) VALUES
(1, 'Sosialisasi & Pembuatan Akun',        '20 Mei - 09 Juni 2026',  'Selesai'),
(2, 'Pendaftaran & Verifikasi Dokumen',    '10 Juni - 18 Juni 2026', 'Sedang Berjalan'),
(3, 'Proses Seleksi & Pemeringkatan',      '19 Juni - 21 Juni 2026', 'Akan Datang'),
(4, 'Pengumuman Hasil Resmi',              '22 Juni 2026',           'Akan Datang'),
(5, 'Lapor Diri / Daftar Ulang Online',   '23 Juni - 25 Juni 2026', 'Akan Datang');

-- ================================================
-- SEED DATA USERS
-- ================================================
INSERT IGNORE INTO users (id, name, email, phone, nisn, password, role, verified, created_at) VALUES
(1,  'Panitia PPDB (Operator)', 'admin@ppdb.sch.id',           '081234567890', '1234567890', 'admin123',   'admin', 1, '2026-05-01 08:00:00'),
(2,  'Muhammad Rizky Pratama',  'siswa@ppdb.sch.id',           '081234567891', '0084921049', 'siswa123',   'siswa', 1, '2026-06-12 09:30:00'),
(3,  'Siti Aisyah Nur',         'siti.aisyah@mail.com',        '081298765432', '0089105374', 'siswa123',   'siswa', 1, '2026-06-14 08:14:00'),
(4,  'Fajar Hidayatullah',      'fajar.h@mail.com',            '081377889900', '0092314589', 'siswa123',   'siswa', 1, '2026-06-14 08:35:00'),
(5,  'Nabila Putri Cahyani',    'nabila.putri@mail.com',       '081512345678', '0087459123', 'siswa123',   'siswa', 1, '2026-06-14 09:05:00'),
(6,  'Ahmad Rayhan',            'ahmad.rayhan@mail.com',       '081234567805', '0091823746', 'siswa123',   'siswa', 0, '2026-06-14 09:22:00'),
(7,  'Kenzo Bramantyo',         'kenzo.b@mail.com',            '081234567806', '0086742549', 'siswa123',   'siswa', 0, '2026-06-14 09:41:00'),
(8,  'Dinda Larasati',          'dinda.larasati@mail.com',     '081234567807', '0085123987', 'siswa123',   'siswa', 1, '2026-06-14 10:15:00'),
(9,  'Bagus Wicaksono',         'bagus.w@mail.com',            '081234567808', '0093847261', 'siswa123',   'siswa', 0, '2026-06-14 10:45:00'),
(10, 'Zahra Amelia',            'zahra.amelia@mail.com',       '081234567809', '0086291435', 'siswa123',   'siswa', 1, '2026-06-14 11:20:00'),
(11, 'Rafi Pratama Yudha',      'rafi.pratama@mail.com',       '081234567810', '0094721839', 'siswa123',   'siswa', 0, '2026-06-14 11:55:00');

-- ================================================
-- SEED DATA STUDENTS
-- ================================================
INSERT IGNORE INTO students
(id, user_id, no_pendaftaran, no_registrasi, hash_keamanan,
 nama, nama_lengkap, email, phone, nisn, nik, no_kk,
 jenis_kelamin, tempat_lahir, tanggal_lahir, agama, no_akta,
 alamat, kelurahan, kecamatan, kota, koordinat, jarak_meter, jarak_teks,
 asal_sekolah, npsn_asal, jalur, jalur_detail, pilihan_sekolah,
 nilai_s1, nilai_s2, nilai_s3, nilai_s4, nilai_s5, nilai_rata,
 verif_status, verif_status_text, verif_notes, verif_name, verif_nip, verif_at,
 dokumen_valid, dokumen_total,
 rank_seleksi, total_skor, status_posisi, status_kelulusan, sekolah_diterima,
 created_at)
VALUES
-- 1. Muhammad Rizky Pratama
(1, 2, 'PPDB-2025-08492194', 'REG-2025-PPDB-084921', '8F2A-91BC-77E0-DISDIK',
 'Muhammad Rizky Pratama', 'MUHAMMAD RIZKY PRATAMA', 'siswa@ppdb.sch.id', '081234567891',
 '0084921049', '3174051203080003', '3174052809110024',
 'Laki-laki', 'Jakarta', '2008-12-03', 'Islam', '3174-LU-15032008-0042',
 'Jl. Tebet Barat Dalam VII No. 14, RT 005/RW 003, Kel. Tebet Barat, Kec. Tebet, Kota Jakarta Selatan',
 'Tebet Barat', 'Tebet', 'Jakarta Selatan', '-6.2341, 106.8482', 850, '850 meter',
 'SMP Negeri 1 Jakarta', '20101452', 'Zonasi', 'Jalur Zonasi Domisili (SMA Negeri)',
 '[{"urutan":1,"npsn":"20101589","nama":"SMAN 8 Jakarta","jarak_meter":850,"akreditasi":"A"},{"urutan":2,"npsn":"20101590","nama":"SMAN 26 Jakarta","jarak_meter":1200,"akreditasi":"A"},{"urutan":3,"npsn":"20101591","nama":"SMAN 3 Jakarta","jarak_meter":2400,"akreditasi":"A"}]',
 89.5, 90.2, 91.8, 92.4, 94.1, 91.6,
 'verified', 'Terverifikasi',
 'Seluruh berkas persyaratan calon siswa telah diteliti dan terbukti otentik. Data domisili KK sinkron dengan titik koordinat peta zonasi sekolah (850 meter).',
 'Dra. Hj. Ratna Juwita, M.Pd', '196803121994122003', '18 Juni 2026, 09:42 WIB',
 7, 7, 1, 95.8, 'Masuk Kuota Aman', 'Lolos Tahap 1', 'SMAN 8 Jakarta', '2026-06-12 09:30:00'),

-- 2. Siti Aisyah Nur
(2, 3, 'PPDB-2025-08910537', 'REG-2025-PPDB-089105', '4D7E-82FA-19A0-DISDIK',
 'Siti Aisyah Nur', 'SITI AISYAH NUR', 'siti.aisyah@mail.com', '081298765432',
 '0089105374', '3174055208080005', '3174051906100018',
 'Perempuan', 'Jakarta', '2008-08-15', 'Islam', '3174-LU-20082008-0112',
 'Jl. Bukit Duri Selatan No. 8, RT 003/RW 003, Kel. Bukit Duri, Kec. Tebet, Jakarta Selatan',
 'Bukit Duri', 'Tebet', 'Jakarta Selatan', '-6.2215, 106.8551', 510, '510 meter',
 'SMPN 19 Jakarta', '20101460', 'Zonasi', 'Jalur Zonasi Domisili (SMA Negeri)',
 '[{"urutan":1,"npsn":"20101589","nama":"SMAN 8 Jakarta","jarak_meter":510,"akreditasi":"A"},{"urutan":2,"npsn":"20101590","nama":"SMAN 26 Jakarta","jarak_meter":980,"akreditasi":"A"}]',
 92.0, 93.1, 93.5, 94.0, 94.5, 93.4,
 'verified', 'Terverifikasi',
 'Titik koordinat domisili KK sangat dekat (510 meter). Berkas sah.',
 'Dra. Hj. Ratna Juwita, M.Pd', '196803121994122003', '18 Juni 2026, 10:15 WIB',
 7, 7, 2, 94.5, 'Masuk Kuota Aman', 'Lolos Tahap 1', 'SMAN 8 Jakarta', '2026-06-14 08:14:00'),

-- 3. Fajar Hidayatullah
(3, 4, 'PPDB-2025-09231458', 'REG-2025-PPDB-092314', '1B9C-73FE-44D1-DISDIK',
 'Fajar Hidayatullah', 'FAJAR HIDAYATULLAH', 'fajar.h@mail.com', '081377889900',
 '0092314589', '3174061205080007', '3174061002110045',
 'Laki-laki', 'Jakarta', '2008-05-12', 'Islam', '3174-LU-12052008-0091',
 'Jl. Kramat Pela No. 45, Kebayoran Baru, Jakarta Selatan',
 'Kramat Pela', 'Kebayoran Baru', 'Jakarta Selatan', '-6.2412, 106.7951', 1650, '1.650 meter',
 'SMP Labschool Kebayoran', '20101472', 'Prestasi', 'Jalur Prestasi Akademik & Kejuaraan',
 '[{"urutan":1,"npsn":"20101589","nama":"SMAN 8 Jakarta","jarak_meter":1650,"akreditasi":"A"},{"urutan":2,"npsn":"20101593","nama":"SMAN 70 Jakarta","jarak_meter":900,"akreditasi":"A"}]',
 94.5, 95.0, 95.2, 95.5, 96.0, 95.2,
 'verified', 'Terverifikasi',
 'Sertifikat kejuaraan terverifikasi Puspresnas Kemendikbudristek. Nilai rapor istimewa.',
 'Dra. Hj. Ratna Juwita, M.Pd', '196803121994122003', '18 Juni 2026, 10:45 WIB',
 7, 7, 1, 98.2, 'Masuk Kuota Aman', 'Lolos Tahap 1', 'SMAN 8 Jakarta', '2026-06-14 08:35:00'),

-- 4. Nabila Putri Cahyani
(4, 5, 'PPDB-2025-08745912', 'REG-2025-PPDB-087459', '9E4A-12CD-55F8-DISDIK',
 'Nabila Putri Cahyani', 'NABILA PUTRI CAHYANI', 'nabila.putri@mail.com', '081512345678',
 '0087459123', '3174044507080002', '3174041203090033',
 'Perempuan', 'Jakarta', '2008-07-15', 'Islam', '3174-LU-15072008-0056',
 'Jl. Manggarai Utara II No. 19, RT 004/RW 001, Manggarai, Jakarta Selatan',
 'Manggarai', 'Tebet', 'Jakarta Selatan', '-6.2089, 106.8504', 720, '720 meter',
 'SMPN 115 Jakarta', '20101480', 'Afirmasi', 'Jalur Afirmasi KJP Plus / DTKS Kemensos',
 '[{"urutan":1,"npsn":"20101589","nama":"SMAN 8 Jakarta","jarak_meter":720,"akreditasi":"A"},{"urutan":2,"npsn":"20101590","nama":"SMAN 26 Jakarta","jarak_meter":1100,"akreditasi":"A"}]',
 88.0, 88.5, 89.0, 88.8, 89.2, 88.7,
 'verified', 'Terverifikasi',
 'Status kepesertaan KJP Plus padan dengan data Pusdatin Kesos Disdik DKI Jakarta. Sah.',
 'Dra. Hj. Ratna Juwita, M.Pd', '196803121994122003', '18 Juni 2026, 11:10 WIB',
 7, 7, 1, 92.4, 'Masuk Kuota Aman', 'Lolos Tahap 1', 'SMAN 8 Jakarta', '2026-06-14 09:05:00'),

-- 5. Ahmad Rayhan
(5, 6, 'PPDB-2025-09182374', 'REG-2025-PPDB-091823', '2C8D-99BE-33A4-DISDIK',
 'Ahmad Rayhan', 'AHMAD RAYHAN', 'ahmad.rayhan@mail.com', '081234567805',
 '0091823746', '3174031502080001', '3174031001090012',
 'Laki-laki', 'Jakarta', '2008-02-15', 'Islam', '3174-LU-15022008-0022',
 'Jl. Kebon Baru Blok C No. 5, RT 002/RW 004, Kebon Baru, Tebet, Jakarta Selatan',
 'Kebon Baru', 'Tebet', 'Jakarta Selatan', '-6.2301, 106.8584', 640, '640 meter',
 'SMPN 115 Jakarta', '20101480', 'Zonasi', 'Jalur Zonasi Domisili (SMA Negeri)',
 '[{"urutan":1,"npsn":"20101589","nama":"SMAN 8 Jakarta","jarak_meter":640,"akreditasi":"A"}]',
 88.5, 89.0, 89.2, 89.5, 89.5, 89.1,
 'pending', 'Menunggu Validasi',
 'Berkas dalam antrean verifikator Meja 2 Operator.',
 NULL, NULL, NULL,
 5, 7, 3, 91.2, 'Masuk Kuota Aman', 'Proses Verifikasi', NULL, '2026-06-14 09:22:00'),

-- 6. Kenzo Bramantyo
(6, 7, 'PPDB-2025-08674254', 'REG-2025-PPDB-086742', '7A1B-55CD-88E2-DISDIK',
 'Kenzo Bramantyo', 'KENZO BRAMANTYO', 'kenzo.b@mail.com', '081234567806',
 '0086742549', '3174022806080004', '3174021405100021',
 'Laki-laki', 'Jakarta', '2008-06-28', 'Islam', '3174-LU-28062008-0078',
 'Jl. Tebet Barat Raya No. 88, RT 001/RW 002, Tebet Barat, Jakarta Selatan',
 'Tebet Barat', 'Tebet', 'Jakarta Selatan', '-6.2365, 106.8458', 845, '845 meter',
 'SMP Islam Al-Azhar 1', '20101490', 'Zonasi', 'Jalur Zonasi Domisili (SMA Negeri)',
 '[{"urutan":1,"npsn":"20101589","nama":"SMAN 8 Jakarta","jarak_meter":845,"akreditasi":"A"}]',
 89.0, 90.0, 90.5, 90.8, 91.2, 90.3,
 'revision', 'Perlu Revisi',
 'Scan berkas SPTJM bermaterai buram dan tanda tangan terpotong. Harap unggah ulang berkas PDF yang jelas.',
 'Dra. Hj. Ratna Juwita, M.Pd', '196803121994122003', '18 Juni 2026, 11:35 WIB',
 4, 7, 4, 89.8, 'Ambang Batas Kritis', 'Menunggu Revisi Dokumen', NULL, '2026-06-14 09:41:00'),

-- 7. Dinda Larasati
(7, 8, 'PPDB-2025-08512398', 'REG-2025-PPDB-085123', '3D9F-44AA-12B6-DISDIK',
 'Dinda Larasati', 'DINDA LARASATI', 'dinda.larasati@mail.com', '081234567807',
 '0085123987', '3174015609080006', '3174011204090014',
 'Perempuan', 'Jakarta', '2008-09-16', 'Islam', '3174-LU-16092008-0045',
 'Jl. Tebet Timur Dalam III No. 22, RT 007/RW 006, Tebet Timur, Jakarta Selatan',
 'Tebet Timur', 'Tebet', 'Jakarta Selatan', '-6.2378, 106.8532', 920, '920 meter',
 'SMPN 115 Jakarta', '20101480', 'Zonasi', 'Jalur Zonasi Domisili (SMA Negeri)',
 '[{"urutan":1,"npsn":"20101589","nama":"SMAN 8 Jakarta","jarak_meter":920,"akreditasi":"A"},{"urutan":2,"npsn":"20101590","nama":"SMAN 26 Jakarta","jarak_meter":1350,"akreditasi":"A"}]',
 90.0, 90.5, 91.0, 91.5, 92.0, 91.0,
 'verified', 'Terverifikasi',
 'Berkas lengkap dan sesuai regulasi zonasi domisili Tebet Timur.',
 'Dra. Hj. Ratna Juwita, M.Pd', '196803121994122003', '18 Juni 2026, 12:05 WIB',
 7, 7, 5, 90.5, 'Masuk Kuota Aman', 'Lolos Tahap 1', 'SMAN 8 Jakarta', '2026-06-14 10:15:00'),

-- 8. Bagus Wicaksono
(8, 9, 'PPDB-2025-09384726', 'REG-2025-PPDB-093847', '5B1C-88DE-99F3-DISDIK',
 'Bagus Wicaksono', 'BAGUS WICAKSONO', 'bagus.w@mail.com', '081234567808',
 '0093847261', '3174071904080008', '3174071501110019',
 'Laki-laki', 'Surabaya', '2008-04-19', 'Islam', '3578-LU-19042008-0019',
 'Jl. Kalibata Tengah No. 12, Pancoran, Jakarta Selatan',
 'Kalibata', 'Pancoran', 'Jakarta Selatan', '-6.2512, 106.8521', 2100, '2.100 meter',
 'SMPN 41 Jakarta', '20101500', 'Mutasi', 'Jalur Perpindahan Tugas Orang Tua / Wali',
 '[{"urutan":1,"npsn":"20101589","nama":"SMAN 8 Jakarta","jarak_meter":2100,"akreditasi":"A"}]',
 86.5, 87.0, 87.5, 88.0, 88.5, 87.5,
 'pending', 'Menunggu Validasi',
 'Menunggu surat keterangan domisili kantor dinas orang tua.',
 NULL, NULL, NULL,
 4, 6, 1, 88.0, 'Masuk Kuota Aman', 'Proses Validasi', NULL, '2026-06-14 10:45:00'),

-- 9. Zahra Amelia
(9, 10, 'PPDB-2025-08629143', 'REG-2025-PPDB-086291', '6C2D-11FE-77A9-DISDIK',
 'Zahra Amelia', 'ZAHRA AMELIA', 'zahra.amelia@mail.com', '081234567809',
 '0086291435', '3174086401080003', '3174081105090022',
 'Perempuan', 'Jakarta', '2008-01-24', 'Islam', '3174-LU-24012008-0012',
 'Jl. Otista III No. 50, Jatinegara, Jakarta Timur',
 'Cipinang Cempedak', 'Jatinegara', 'Jakarta Timur', '-6.2290, 106.8710', 1890, '1.890 meter',
 'SMPN 9 Jakarta', '20101510', 'Prestasi', 'Jalur Prestasi Akademik',
 '[{"urutan":1,"npsn":"20101589","nama":"SMAN 8 Jakarta","jarak_meter":1890,"akreditasi":"A"}]',
 93.0, 93.5, 94.0, 94.0, 94.5, 93.8,
 'verified', 'Terverifikasi',
 'Prestasi OSN IPA terverifikasi Puspresnas. Sah.',
 'Dra. Hj. Ratna Juwita, M.Pd', '196803121994122003', '18 Juni 2026, 12:40 WIB',
 7, 7, 2, 96.5, 'Masuk Kuota Aman', 'Lolos Tahap 1', 'SMAN 8 Jakarta', '2026-06-14 11:20:00'),

-- 10. Rafi Pratama Yudha
(10, 11, 'PPDB-2025-09472183', 'REG-2025-PPDB-094721', '8F3E-22BB-00C1-DISDIK',
 'Rafi Pratama Yudha', 'RAFI PRATAMA YUDHA', 'rafi.pratama@mail.com', '081234567810',
 '0094721839', '3174092203080002', '3174091001100034',
 'Laki-laki', 'Jakarta', '2008-03-22', 'Islam', '3174-LU-22032008-0067',
 'Jl. Pasar Minggu Raya No. 102, Pejaten Timur, Pasar Minggu, Jakarta Selatan',
 'Pejaten Timur', 'Pasar Minggu', 'Jakarta Selatan', '-6.2845, 106.8450', 3850, '3.850 meter',
 'SMPN 12 Jakarta', '20101520', 'Zonasi', 'Jalur Zonasi Domisili (SMA Negeri)',
 '[{"urutan":1,"npsn":"20101589","nama":"SMAN 8 Jakarta","jarak_meter":3850,"akreditasi":"A"}]',
 83.5, 84.0, 84.5, 84.0, 85.0, 84.2,
 'rejected', 'Ditolak',
 'Titik koordinat domisili Kartu Keluarga (KK) berada di luar batas administrasi wilayah zonasi kelurahan SMAN 8 Jakarta (jarak 3.85 km > batas 3.0 km). Disarankan memilih SMAN 28 Jakarta.',
 'Dra. Hj. Ratna Juwita, M.Pd', '196803121994122003', '18 Juni 2026, 13:00 WIB',
 3, 6, 99, 78.5, 'Tergeser Kuota', 'Tidak Lolos Zonasi', NULL, '2026-06-14 11:55:00');

-- ================================================
-- SEED DATA ORANG TUA
-- ================================================
INSERT IGNORE INTO student_orang_tua (student_id, tipe, nama, nik, tempat_lahir, tanggal_lahir, pendidikan, pekerjaan, penghasilan, phone, status) VALUES
(1, 'ayah', 'BAMBANG PRATAMA, S.T.', '3174051004780002', 'Semarang', '1978-04-10', 'S1 / D4 Sederajat', 'Karyawan Swasta', 'Rp 5.000.000 - Rp 10.000.000', '+62 813-1122-3344', 'Masih Hidup'),
(1, 'ibu',  'SITI NURHALIZA, S.Pd.', '3174055208800004', 'Bandung',  '1980-08-12', 'S1 / D4 Sederajat', 'Guru / Tenaga Pendidik', 'Rp 3.000.000 - Rp 5.000.000', '+62 813-5566-7788', 'Masih Hidup'),
(2, 'ayah', 'H. AHMAD FAUZI',  '3174051103750001', NULL, NULL, NULL, 'Wiraswasta', NULL, '081288990011', 'Masih Hidup'),
(2, 'ibu',  'HJ. NURAINI',     '3174055106770003', NULL, NULL, NULL, 'Ibu Rumah Tangga', NULL, '081288990022', 'Masih Hidup'),
(3, 'ayah', 'DR. IR. HENDRA HIDAYAT', '3174060809720002', NULL, NULL, NULL, 'Dosen / Peneliti', NULL, '081122334455', 'Masih Hidup'),
(3, 'ibu',  'DRG. RINA MARDIANA',    '3174064501760004', NULL, NULL, NULL, 'Dokter Gigi', NULL, '081122334466', 'Masih Hidup'),
(4, 'ayah', 'SURYA WIJAYA',  '3174041005700001', NULL, NULL, NULL, 'Buruh Harian Lepas', NULL, '081599887766', 'Masih Hidup'),
(4, 'ibu',  'SUMARNI',       '3174045508740003', NULL, NULL, NULL, 'Pedagang Kecil', NULL, '081599887755', 'Masih Hidup'),
(5, 'ayah', 'GUNAWAN', '3174031004730005', NULL, NULL, NULL, 'Karyawan BUMN', NULL, '081233445566', 'Masih Hidup'),
(5, 'ibu',  'FARIDAH',  '3174035008760002', NULL, NULL, NULL, 'Wiraswasta', NULL, '081233445577', 'Masih Hidup'),
(6, 'ayah', 'BRAMANTYO SETIADI', '3174021102710003', NULL, NULL, NULL, 'Pengusaha', NULL, '081244556677', 'Masih Hidup'),
(6, 'ibu',  'MAYA ANGGRAENI',   '3174025107750001', NULL, NULL, NULL, 'Wiraswasta', NULL, '081244556688', 'Masih Hidup'),
(7, 'ayah', 'AGUS PRASETYO', '3174011003720004', NULL, NULL, NULL, 'PNS', NULL, '081255667788', 'Masih Hidup'),
(7, 'ibu',  'RATNA DEWI',    '3174015206760002', NULL, NULL, NULL, 'Karyawan Swasta', NULL, '081255667799', 'Masih Hidup'),
(8, 'ayah', 'KOLONEL (INF) WICAKSONO', '3174071008700001', NULL, NULL, NULL, 'TNI / POLRI', NULL, '081388990011', 'Masih Hidup'),
(8, 'ibu',  'ENDANG SURYANI',          '3174075102740003', NULL, NULL, NULL, 'PNS', NULL, '081388990022', 'Masih Hidup'),
(9, 'ayah', 'IR. LUKMAN HAKIM', '3174081001710005', NULL, NULL, NULL, 'BUMN', NULL, '081299887711', 'Masih Hidup'),
(9, 'ibu',  'DRA. MARLINA',     '3174085004750002', NULL, NULL, NULL, 'PNS', NULL, '081299887722', 'Masih Hidup'),
(10,'ayah', 'YUDHA PRATAMA',   '3174091002700004', NULL, NULL, NULL, 'Karyawan Swasta', NULL, '081311002233', 'Masih Hidup'),
(10,'ibu',  'YULIANTI',        '3174095006740001', NULL, NULL, NULL, 'Ibu Rumah Tangga', NULL, '081311002244', 'Masih Hidup');

-- ================================================
-- SEED DATA PRESTASI
-- ================================================
INSERT IGNORE INTO student_prestasi (student_id, nama, kategori, bidang, tingkat, juara, penyelenggara, tahun, no_sertifikat, file_name, poin, status) VALUES
(1, 'Juara 1 Olimpiade Sains Nasional (OSN) Tingkat Provinsi Matematika', 'Akademik', 'Akademik', 'Tingkat Provinsi', 'Juara 1', 'Puspresnas Kemendikbudristek', 2024, 'OSN-DKI/2024/0981', 'OSN-DKI-2024.pdf', 15, 'verified'),
(1, 'Juara 2 Lomba Debat Bahasa Inggris Tingkat Kota Jakarta Pusat', 'Non-Akademik', 'Non-Akademik', 'Tingkat Kota / Kab', 'Juara 2', 'Suku Dinas Pendidikan Wilayah II Jakarta Pusat', 2024, 'DEBAT-DKI-2024/0114', 'SERTIFIKAT_DEBAT_2024.pdf', 8, 'pending'),
(3, 'Juara 1 FLS2N Musik Tradisional Tingkat Nasional', 'Non-Akademik', 'Non-Akademik', 'Nasional', 'Juara 1', 'Kemendikbudristek', 2024, 'FLS2N-2024/001', 'FLS2N_2024.pdf', 25, 'verified'),
(3, 'Medali Perak OSN Matematika Tk. Nasional', 'Akademik', 'Akademik', 'Nasional', 'Juara 2', 'Puspresnas Kemendikbudristek', 2023, 'OSN-NAS/2023/0042', 'OSN_MTK_2023.pdf', 20, 'verified'),
(9, 'Medali Perunggu OSN IPA Tingkat Nasional', 'Akademik', 'Akademik', 'Nasional', 'Juara 3', 'Puspresnas Kemendikbudristek', 2024, 'OSN-IPA/2024/0233', 'OSN_IPA_2024.pdf', 18, 'verified');

-- ================================================
-- SEED DATA DOKUMEN
-- ================================================
INSERT IGNORE INTO student_dokumen (student_id, jenis, nama_file, ukuran, status) VALUES
(1, 'kk',       'KK_Muhammad_Rizky.pdf',       '1.4 MB', 'verified'),
(1, 'akta',     'Akta_Lahir_00849.pdf',         '820 KB', 'verified'),
(1, 'skl',      'SKL_SMPN1JKT_Rizky.pdf',       '1.8 MB', 'verified'),
(1, 'ktp_ortu', 'KTP_OrangTua_Rizky.pdf',       '950 KB', 'verified'),
(1, 'pasfoto',  'Pasfoto_Rizky_3x4.jpg',        '640 KB', 'verified'),
(1, 'sptjm',    'SPTJM_Bermaterai_Rizky.pdf',   '1.1 MB', 'verified'),
(1, 'piagam',   'Sertifikat_OSN_Matematika.pdf','1.3 MB', 'verified'),
(2, 'kk',       'KK_Siti_Aisyah.pdf',           '1.2 MB', 'verified'),
(2, 'akta',     'Akta_Aisyah.pdf',              '890 KB', 'verified'),
(2, 'skl',      'SKL_SMPN19_Aisyah.pdf',        '1.5 MB', 'verified'),
(3, 'kk',       'KK_Fajar.pdf',                 '1.1 MB', 'verified'),
(3, 'akta',     'Akta_Fajar.pdf',               '840 KB', 'verified'),
(3, 'skl',      'SKL_Labschool_Fajar.pdf',      '1.6 MB', 'verified'),
(4, 'kk',       'KK_Nabila.pdf',                '1.3 MB', 'verified'),
(4, 'akta',     'Akta_Nabila.pdf',              '780 KB', 'verified'),
(4, 'kjp',      'Kartu_KJP_Plus_Nabila.pdf',    '920 KB', 'verified'),
(5, 'kk',       'KK_Rayhan.pdf',                '1.4 MB', 'uploaded'),
(5, 'akta',     'Akta_Rayhan.pdf',              '810 KB', 'uploaded'),
(5, 'skl',      'SKL_SMPN115_Rayhan.pdf',       '1.7 MB', 'uploaded'),
(6, 'kk',       'KK_Kenzo.pdf',                 '1.5 MB', 'verified'),
(6, 'akta',     'Akta_Kenzo.pdf',               '920 KB', 'verified'),
(6, 'sptjm',    'SPTJM_Kenzo_buram.pdf',        '540 KB', 'revision'),
(7, 'kk',       'KK_Dinda.pdf',                 '1.2 MB', 'verified'),
(7, 'akta',     'Akta_Dinda.pdf',               '870 KB', 'verified'),
(8, 'kk',       'KK_Bagus.pdf',                 '1.4 MB', 'uploaded'),
(8, 'sk_mutasi','SK_Pindah_Mabes_TNI_2026.pdf', '1.8 MB', 'uploaded'),
(9, 'kk',       'KK_Zahra.pdf',                 '1.3 MB', 'verified'),
(10,'kk',       'KK_Rafi.pdf',                  '1.1 MB', 'rejected');

