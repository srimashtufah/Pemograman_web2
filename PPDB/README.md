# PPDB Online SMAN 8 Jakarta (Tahun Ajaran 2025/2026)

Proyek Portal Penerimaan Peserta Didik Baru (PPDB) Online berbasis **HTML5, Tailwind CSS, JavaScript (ES6+), PHP, dan MySQL** yang dirancang dengan standar UI/UX modern tingkat enterprise (Civic Horizon Design System) untuk tugas besar Pemrograman Web Semester 7.

---

## 🌟 Fitur Utama & Penyempurnaan UI/UX

### 1. Desain Konsisten & Responsif (Dual Role Architecture)
- **Portal Calon Siswa (Civic Clean Theme)**:
  - Alur pendaftaran multi-tahap (*Multi-step Wizard*) berurutan dan terverifikasi:
    `Dashboard Siswa` ➔ `Data Diri` ➔ `Data Orang Tua` ➔ `Nilai & Prestasi` ➔ `Unggah Dokumen` ➔ `Pilihan Sekolah & Jalur` ➔ `Status Verifikasi` ➔ `Cetak Bukti Pendaftaran`.
  - Dilengkapi fitur *Auto-save draft*, *Dynamic validation*, dan cetak bukti tanda pendaftaran formal berstandar Pemprov DKI Jakarta (dengan watermark digital dan barcode BSrE BSSN).
- **Portal Admin & Panitia Seleksi (Civic Horizon Dark Theme)**:
  - Desain dashboard *dark theme* seragam (7 Halaman Panel Admin) dengan sidebar navigasi presisi, status NTP Pusdatin, live search, serta kontrol operasional terintegrasi.
  - Halaman mencakup: *Dashboard Panitia, Data Pendaftar, Kelola Kuota, Jurnal Seleksi Geospasial, Data Master, Pengaturan Jadwal Tahapan, dan Laporan Rekapitulasi*.

### 2. Notifikasi Modern (Floating Toast System)
- Seluruh dialog `alert()` bawaan browser telah digantikan dengan sistem *floating toasts* (`showToast()`) yang elegan dan informatif dengan 4 varian: `success`, `error`, `warning`, dan `info`.

### 3. Akses Demo Cepat (1-Click Examiner Mode)
- Pada halaman masuk (`pages/index.html`), penguji/dosen dapat langsung beralih peran antara **Calon Siswa** dan **Admin Panitia** dengan 1 klik tanpa perlu mengetik manual kredensial.
- Fitur *Show/Hide Password* (toggle intip kata sandi) dengan ikon Material Symbols.
- Link langsung ke Portal Informasi Publik & Brosur PPDB SMAN 8 Jakarta.

---

## 📂 Struktur Direktori Proyek

```text
PPDB/
├── index.html                   # Auto-redirect root ke pages/index.html
├── README.md                    # Dokumentasi resmi proyek
├── PERANCANGAN.md               # Dokumen spesifikasi perancangan sistem
├── assets/
│   ├── css/style.css            # Stylesheet global, scrollbar custom, efek glassmorphism
│   ├── js/main.js               # State manager, floating toast system, auth & demo engine
│   └── img/default-user.png     # Asset placeholder
├── pages/
│   ├── index.html               # Halaman Login Terpadu (Siswa & Admin)
│   ├── register.html            # Registrasi Akun Calon Siswa Baru
│   ├── verify-otp.html          # Verifikasi 6-Digit OTP Email
│   ├── forgot-password.html     # Permintaan Reset Sandi
│   ├── reset-password.html      # Form Perubahan Sandi Baru
│   ├── layout.html              # Redirect otomatis ke Portal Informasi
│   ├── Siswa/                   # Portal Calon Siswa (8 Modul Lengkap)
│   │   ├── dashboard-siswa.html
│   │   ├── data-diri.html
│   │   ├── data-ortu.html
│   │   ├── nilai-prestasi.html
│   │   ├── unggah-dokumen.html
│   │   ├── pilihan-sekolah-jalur.html
│   │   ├── status-verifikasi.html
│   │   └── cetak-bukti.html
│   └── Admin/                   # Portal Panitia PPDB (Civic Horizon Dark)
│       ├── layout.html          # Portal Informasi Publik & Helpdesk SMAN 8
│       ├── dashboard.html       # Overview & Metrik PPDB Real-Time
│       ├── data-pendaftar.html  # Verifikasi Berkas Fisik & Digital
│       ├── kelola-kuota.html    # Alokasi & Pengaturan Daya Tampung
│       ├── jurnal-seleksi.html  # Live Ranking Zonasi & Afirmasi
│       ├── data-master.html     # Sinkronisasi Data Wilayah & Zonasi
│       ├── pengaturan-jadwal.html # Manajemen Timeline Tahapan Seleksi
│       └── laporan.html         # Ekspor Data & Rekapitulasi Statistik
└── backend/                     # API PHP & MySQL Database
    ├── config.php               # Konfigurasi database PDO
    ├── db.php                   # Inisialisasi koneksi PDO
    ├── helpers.php              # Helper respon JSON & sanitasi input
    ├── schema.sql               # Skema tabel MySQL (users, applicants, logs)
    ├── test-connection.php      # Skrip uji konektivitas database
    └── api/
        ├── login.php
        ├── register.php
        ├── send-otp.php
        ├── verify-otp.php
        ├── reset-password.php
        ├── admin-dashboard.php
        ├── admin-users.php
        └── update-verification-status.php
```

---

## 🚀 Panduan Menjalankan Proyek

### A. Mode Demo Langsung (Tanpa Server / Standalone)
Aplikasi memiliki mesin *smart fallback* berbasis *LocalStorage*. Anda dapat langsung membuka file berikut di browser apa pun:
1. Klik dua kali pada file `index.html` atau buka di Live Server VS Code.
2. Pilih peran yang diinginkan:
   - **Mode Calon Siswa**: Klik tombol tab "Calon Siswa" (`siswa@ppdb.sch.id` / `siswa123`).
   - **Mode Admin Panitia**: Klik tombol tab "Admin Panitia" (`admin@ppdb.sch.id` / `admin123`).
3. Tekan **Masuk ke Dashboard** untuk langsung mengeksplorasi seluruh fitur secara interaktif.

### B. Mode Full-Stack dengan Server (XAMPP / WAMP)
1. Salin folder proyek ke direktori server:
   - `C:\xampp\htdocs\ppdb`
2. Aktifkan modul **Apache** dan **MySQL** pada XAMPP Control Panel.
3. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`), buat database baru bernama `ppdb_online`.
4. Import file SQL:
   - `backend/schema.sql`
5. Uji koneksi database di browser:
   - `http://localhost/ppdb/backend/test-connection.php`
6. Buka aplikasi di browser:
   - `http://localhost/ppdb/`

---

## 🔒 Kredensial Pengujian (Demo Accounts)

| Peran Akun | Email | Kata Sandi | Akses Portal |
| :--- | :--- | :--- | :--- |
| **Calon Siswa** | `siswa@ppdb.sch.id` | `siswa123` | Formulir Pendaftaran, Status Verifikasi, & Cetak Bukti |
| **Admin Panitia** | `admin@ppdb.sch.id` | `admin123` | Dashboard Panitia, Verifikasi Berkas, Kuota, & Jurnal |

---

## 💡 Hak Cipta & Lisensi
Dikembangkan untuk keperluan perkuliahan mata kuliah **Pemrograman Web - Semester 7**. Seluruh hak cipta dilindungi undang-undang. Dilengkapi verifikasi standar Dinas Pendidikan Provinsi DKI Jakarta.
