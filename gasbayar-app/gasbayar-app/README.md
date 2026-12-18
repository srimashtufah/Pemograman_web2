# GasBayar — Aplikasi Web Pembayaran Tagihan Multi-Layanan & Pengisian Pulsa

**GasBayar** adalah aplikasi web frontend (*client-side SPA*) yang mensimulasikan pembayaran tagihan rutin masyarakat Indonesia, cicilan biaya kuliah/SPP, serta pengisian pulsa & paket data tanpa memerlukan backend server nyata. Dirancang dengan fokus optimasi **tampilan Desktop** yang modern, bersih, dan tetap responsif di perangkat tablet maupun mobile.

## Cara Menjalankan Aplikasi

Aplikasi ini tidak memerlukan instalasi *build tool* atau database:
1. Ekstrak file `gasbayar-app.zip`.
2. Buka file `index.html` langsung di browser modern (Chrome, Edge, atau Firefox) — pastikan terkoneksi internet untuk memuat CDN Tailwind CSS, Font Awesome, QRCode.js, jsPDF, dan Chart.js.

## Struktur Folder

```text
gasbayar-app/
├── index.html          # Kerangka SPA Desktop-first + modal pembayaran, struk, top-up
├── README.md           # Dokumentasi proyek untuk GitHub & penilaian
├── css/
│   └── style.css       # Custom styling, animasi halus, dan CSS print struk
└── js/
    ├── data.js         # Data dummy (PLN, PDAM, Internet, Seminar, SPP, Pulsa, FAQ)
    ├── utils.js        # Validasi, format Rupiah, toast, localStorage, generator PDF
    └── app.js          # State management, SPA router, logika bisnis & Chart.js
```

## Fitur yang Diimplementasikan

- **Dashboard & Saldo Simulasi Otomatis:** Ringkasan saldo awal Rp 5.000.000 yang otomatis berkurang saat transaksi berhasil, fitur **Isi Saldo Simulasi**, akses cepat layanan, promo banner, dan ringkasan aktivitas terakhir.
- **Bayar Tagihan Umum (PLN, PDAM, Internet, Seminar/Event):** Validasi *real-time* (8–12 digit angka & alphanumeric khusus Seminar), *loading state* simulasi, deteksi tagihan lunas/belum lunas, serta *quick-fill data dummy*.
- **Fitur Unggulan Biaya Kuliah / SPP:**
  - **Cek via NIM (12 digit):** Menampilkan 6–8 item cicilan per semester dengan *multi-select checkbox*, hitung total otomatis, dan proteksi agar cicilan lunas tidak bisa dibayar ulang.
  - **Cek via Kode Tagihan:** Menampilkan detail kode tagihan (contoh: `986248962486438 | Tagihan UTS | Semester 20252 | Belum Lunas`).
- **Pengisian Pulsa & Paket Data:** Grid 6 provider (Telkomsel, XL, Indosat, Tri, Smartfren, Axis), deteksi provider otomatis dari prefix nomor HP (`08xx`), nominal standar + *custom nominal*, paket data, dan *preview* pesanan.
- **3 Metode Pembayaran Realistis:**
  - **Virtual Account** (BCA, BNI, Mandiri, BRI) dengan nomor VA unik & instruksi transfer.
  - **QRIS** menggunakan `qrcode.js` lengkap dengan *countdown timer* 5 menit.
  - **Teller / Kasir** dengan kode pembayaran unik dan daftar lokasi gerai/kantor.
- **Bukti Transaksi / Struk:** Cetak langsung (`window.print()` dengan `@media print` khusus struk) dan **Unduh PDF** (`jsPDF`).
- **Riwayat Transaksi & Analitik:** Tersimpan di `localStorage`, dilengkapi grafik distribusi pengeluaran (`Chart.js`), pencarian, filter kategori/metode, dan fitur hapus riwayat.
- **Fitur Nilai Tambah:** **Dark/Light Mode Toggle**, **Profil & Fake Login**, **Halaman Bantuan/FAQ**, serta tombol **Reset Data Demo**.

## Data Uji Cepat (Dummy)

| Layanan | Nomor / Kode Uji | Keterangan |
| :--- | :--- | :--- |
| **PLN** | `512345678901` – `512345678905` | Belum Lunas (`512345678906` = Sudah Lunas) |
| **PDAM** | `1002345678`, `1002345679`, `1002345680` | Belum Lunas (`1002345681` = Sudah Lunas) |
| **Internet** | `122400889901` – `122400889904` | IndiHome, Biznet, MyRepublic, FirstMedia |
| **Seminar** | `SEM2026WEB01`, `CONF2026AI99`, `WKSPUIUX2026` | Kode Alphanumeric |
| **SPP (NIM)** | `231011400001`, `231011400002`, `231011400003` | 6–8 cicilan per NIM |
| **SPP (Kode)** | `986248962486438`, `986248962486439` | `986248962486440` = Sudah Lunas |
| **Pulsa/Data** | `0812...`, `0817...`, `0857...`, `0896...`, `0881...`, `0838...` | 10–13 digit, auto-detect provider |

## Teknologi yang Digunakan

- HTML5 (Semantic HTML & ARIA), CSS3 (Custom Properties & Print Media Query), Vanilla JavaScript (ES6+)
- Tailwind CSS, Font Awesome 6, QRCode.js, jsPDF, Chart.js (seluruhnya via CDN)

## Screenshot & Demo

- **Screenshot Desktop:** *(Tambahkan gambar di `docs/desktop.png`)*
- **Screenshot Mobile:** *(Tambahkan gambar di `docs/mobile.png`)*
- **Link Demo:** *(Tambahkan URL GitHub Pages / Netlify setelah deploy)*
- **Video Tutorial (YouTube ≤ 5 Menit):** *(Tambahkan link YouTube Anda di sini)*
