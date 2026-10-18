# Dokumen Perancangan Sistem PPDB Online

Dokumen ini memuat perancangan navigasi menu, tata kelola data (ER-D), dan spesifikasi Design System untuk aplikasi Penerimaan Peserta Didik Baru (PPDB Online).

---

## 1. Tautan Rancangan Antarmuka

- **Figma (Design System & High-Fidelity UI):**  
  `https://www.figma.com/file/GANTI_DENGAN_LINK_FIGMA_ANDA`
- **Stitch / Wireframe Low-Fidelity:**  
  `https://stitch.withgoogle.com/GANTI_DENGAN_LINK_WIREFRAME_ANDA`

> Tangkapan layar antarmuka:
> 
> ![Wireframe Dashboard](../assets/img/wireframe-dashboard.png)
> ![Wireframe Data Master](../assets/img/wireframe-data-master.png)

---

## 2. Hirarki Menu Navigasi

### A. Sisi Administrator
* **Dashboard** (`pages/dashboard.html`): Metrik kuota pendaftaran, grafik pendaftar harian, dan log ringkas pendaftar baru.
* **Data Master** (`pages/data-master.html`): Tabel calon siswa, penyaringan jalur pendaftaran, status seleksi, dan tombol aksi (verifikasi, edit, hapus).
* **Pendaftaran Baru** (`pages/form.html`): Formulir entri data pendaftar baru atau pendaftaran manual/offline.
* **Laporan & Rekap** (`pages/laporan.html`): Rekapitulasi pendaftar per jalur seleksi serta fungsi cetak dokumen.

### B. Sisi Calon Siswa / Wali Murid
* **Beranda / Info PPDB** (`index.html`)
* **Alur & Syarat Pendaftaran**
* **Formulir Registrasi Online**
* **Cek Hasil Seleksi**

---

## 3. Konsep ER-D Sederhana (Mermaid.js)

```mermaid
erDiagram
    USERS ||--o{ CALON_SISWA : "memiliki"
    JALUR_PENDAFTARAN ||--o{ CALON_SISWA : "dipilih_oleh"
    CALON_SISWA ||--o{ BERKAS_DOKUMEN : "mengunggah"
    CALON_SISWA ||--|| HASIL_SELEKSI : "menerima"

    USERS {
        int id_user PK
        string email
        string password
        string role "Admin / Siswa"
    }

    JALUR_PENDAFTARAN {
        int id_jalur PK
        string nama_jalur "Zonasi / Prestasi / Afirmasi"
        int kuota
    }

    CALON_SISWA {
        int id_siswa PK
        int id_user FK
        int id_jalur FK
        string nisn
        string nama_lengkap
        string asal_sekolah
        float nilai_rata_rata
        string status_verifikasi "Pending / Terverifikasi / Ditolak"
    }

    BERKAS_DOKUMEN {
        int id_berkas PK
        int id_siswa FK
        string jenis_dokumen
        string file_path
    }

    HASIL_SELEKSI {
        int id_seleksi PK
        int id_siswa FK
        string status_akhir "Lolos / Tidak Lolos"
        datetime tanggal_pengumuman
    }
```

---

## 4. Spesifikasi Komponen (Design Tokens)

* **Palet Warna:**
  * Primary: `#1E40AF` (Blue 800)
  * Success / Terverifikasi: `#16A34A` (Green 600)
  * Warning / Pending: `#D97706` (Amber 600)
  * Danger / Ditolak: `#DC2626` (Red 600)
  * Neutral Dark: `#0F172A` (Slate 900)
  * Neutral Light: `#F8FAFC` (Slate 50)
* **Tipografi:** Plus Jakarta Sans / Inter
* **Komponen:** Tombol aksi, input form, badge status verifikasi, dan kartu metrik ringkasan.