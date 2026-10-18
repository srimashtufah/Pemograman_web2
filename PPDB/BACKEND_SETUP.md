# 🏫 PPDB Online — Panduan Setup Backend

## 📁 Struktur Backend

```
PPDB/
├── assets/
│   └── js/
│       ├── api-client.js    ← ✅ BARU: JS client ke backend real (ganti dummy-data.js)
│       ├── dummy-data.js    ← (tetap ada sebagai fallback offline)
│       └── main.js
├── backend/
│   ├── api/
│   │   ├── login.php        ← POST /api/login.php
│   │   ├── register.php     ← POST /api/register.php
│   │   ├── pendaftar.php    ← GET/PUT/POST /api/pendaftar.php
│   │   ├── dashboard.php    ← GET /api/dashboard.php
│   │   ├── student.php      ← GET/PUT /api/student.php
│   │   ├── prestasi.php     ← GET/POST/PUT/DELETE /api/prestasi.php
│   │   ├── jurnal.php       ← GET /api/jurnal.php
│   │   ├── master.php       ← GET/PUT /api/master.php
│   │   └── upload.php       ← POST /api/upload.php
│   ├── config/
│   │   ├── database.php     ← Konfigurasi koneksi PDO MySQL
│   │   └── helpers.php      ← JWT, CORS, password, sanitasi
│   └── database/
│       └── schema.sql       ← Schema + seed data MySQL
└── uploads/
    └── dokumen/             ← Direktori upload file siswa
```

---

## 🚀 Langkah Setup

### 1. Prasyarat
- **XAMPP** (Apache + MySQL) atau **Laragon**
- PHP 8.0+
- MySQL 5.7+ / MariaDB 10.3+

### 2. Letakkan Proyek di XAMPP
Salin folder `PPDB` ke:
```
C:\xampp\htdocs\PPDB\
```

### 3. Buat Database MySQL (`ppdb_db`)
Terdapat 2 opsi mudah:

**Opsi A — Melalui Web Setup (Paling Cepat / 1-Klik):**
1. Buka browser: `http://localhost/PPDB/backend/setup.php`
2. Klik tombol **"Eksekusi / Import `schema.sql` ke MySQL"**. Database `ppdb_db` dan seluruh tabel serta data real akan dibuat otomatis.

**Opsi B — Melalui phpMyAdmin:**
1. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`)
2. Klik tab **Import**
3. Pilih file: `PPDB/backend/database/schema.sql`
4. Klik **Go** / **Kirim**

Atau via command-line MySQL:
```bash
mysql -u root -p < backend/database/schema.sql
```

### 4. Sesuaikan Konfigurasi Database
Edit file `backend/config/database.php`:
```php
define('DB_HOST', 'localhost');  // host MySQL Anda
define('DB_USER', 'root');       // username MySQL
define('DB_PASS', '');           // password MySQL (kosong di XAMPP default)
define('DB_NAME', 'ppdb_db');    // nama database
```

### 5. Buat Folder Upload
```
mkdir PPDB/uploads/dokumen
```
Atau buat manual folder `uploads/dokumen/` di root proyek.

### 6. Akses Aplikasi
Buka browser:
```
http://localhost/PPDB/pages/index.html
```

---

## 🔑 Akun Demo (Data Nyata dari Database)

| Role  | Email                  | Password   |
|-------|------------------------|------------|
| Admin | admin@ppdb.sch.id      | admin123   |
| Siswa | siswa@ppdb.sch.id      | siswa123   |
| Siswa | siti.aisyah@mail.com   | siswa123   |
| Siswa | fajar.h@mail.com       | siswa123   |

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/backend/api/login.php` | Login (email/NISN + password) |
| POST | `/backend/api/register.php` | Registrasi siswa baru |

### Pendaftar (Admin)
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/backend/api/pendaftar.php` | Daftar semua pendaftar |
| GET | `/backend/api/pendaftar.php?id=X` | Detail siswa |
| GET | `/backend/api/pendaftar.php?stats=1` | KPI statistik |
| PUT | `/backend/api/pendaftar.php` | Update status verifikasi |
| POST | `/backend/api/pendaftar.php` | Tambah pendaftar manual |

### Siswa
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/backend/api/student.php` | Profil siswa yang login |
| PUT | `/backend/api/student.php` | Update data diri |
| GET | `/backend/api/prestasi.php` | Daftar prestasi |
| POST | `/backend/api/prestasi.php` | Tambah prestasi |
| DELETE | `/backend/api/prestasi.php?id=X` | Hapus prestasi |
| POST | `/backend/api/upload.php` | Upload dokumen |

### Dashboard & Laporan
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/backend/api/dashboard.php` | Data dashboard admin |
| GET | `/backend/api/jurnal.php` | Jurnal seleksi & ranking |
| GET | `/backend/api/master.php?type=all` | Data master jalur/sekolah/jadwal |

---

## 🔄 Mode Offline / Fallback

Jika backend **tidak tersedia** (server mati, belum dikonfigurasi), aplikasi otomatis menggunakan data dari **localStorage** (warisan `dummy-data.js`) sehingga tampilan tetap berfungsi sebagai demo.

---

## 🔐 Autentikasi

Backend menggunakan **JWT (JSON Web Token)** yang disimpan di `localStorage['ppdbSession'].token` dan dikirim via header `Authorization: Bearer <token>` di setiap request.

---

## 📝 Catatan

- Password di database disimpan sebagai **plaintext** untuk seed data awal agar mudah login. Di produksi, jalankan script migrasi untuk hash semua password dengan `password_hash()`.
- Folder `uploads/dokumen/` perlu writable oleh PHP (`chmod 755` di Linux).

