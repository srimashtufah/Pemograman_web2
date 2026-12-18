/**
 * ============================================================
 * data.js — Data Simulasi (Hardcode) untuk GasBayar
 * Mencakup: 6 PLN, 4 PDAM, 4 Internet, 3 Seminar, 3 NIM SPP (6-8 cicilan),
 * 3 Kode Tagihan SPP, Mapping Prefix 6 Provider, Paket Data, Bank VA, Gerai, FAQ
 * ============================================================
 */

const INITIAL_BILL_DATA = {
  // Minimal 5 nomor pelanggan PLN (tersedia 6, termasuk 1 status lunas untuk edge case)
  pln: {
    "512345678901": {
      name: "Ahmad Fauzi",
      address: "Jl. Melati Indah No. 14, Tangerang Selatan",
      period: "Desember 2026",
      power: "1300 VA (R1M)",
      amount: 245000,
      penalty: 0,
      adminFee: 2500,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "512345678902": {
      name: "Siti Rahmawati",
      address: "Perum Griya Asri Blok C4, Depok",
      period: "Desember 2026",
      power: "2200 VA (R1)",
      amount: 482500,
      penalty: 15000,
      adminFee: 2500,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "512345678903": {
      name: "Hendrawan Wijaya",
      address: "Jl. Sudirman Kav. 22, Jakarta Selatan",
      period: "Desember 2026",
      power: "3500 VA (R2)",
      amount: 915000,
      penalty: 0,
      adminFee: 2500,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "512345678904": {
      name: "Nurul Hidayah",
      address: "Jl. Raya Serpong Km. 7, Banten",
      period: "Desember 2026",
      power: "900 VA (R1)",
      amount: 138000,
      penalty: 5000,
      adminFee: 2500,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "512345678905": {
      name: "Dimas Pratama",
      address: "Komplek Bintang Residence No. 9, Bekasi",
      period: "Desember 2026",
      power: "2200 VA (R1)",
      amount: 367000,
      penalty: 0,
      adminFee: 2500,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "512345678906": {
      name: "Rina Kartika (Contoh Lunas)",
      address: "Jl. Kenanga No. 88, Bogor",
      period: "Desember 2026",
      power: "1300 VA (R1)",
      amount: 210000,
      penalty: 0,
      adminFee: 2500,
      dueDate: "20 Desember 2026",
      status: "paid"
    }
  },

  // Minimal 3 nomor pelanggan PDAM
  pdam: {
    "1002345678": {
      name: "Bambang Sutrisno",
      address: "PDAM Tirta Benteng — Tangerang",
      period: "Desember 2026 (24 m³)",
      amount: 112000,
      penalty: 0,
      adminFee: 2500,
      dueDate: "25 Desember 2026",
      status: "unpaid"
    },
    "1002345679": {
      name: "Dewi Lestari",
      address: "PDAM PAM Jaya — Jakarta Barat",
      period: "Desember 2026 (31 m³)",
      amount: 168500,
      penalty: 10000,
      adminFee: 2500,
      dueDate: "25 Desember 2026",
      status: "unpaid"
    },
    "1002345680": {
      name: "Agus Salim",
      address: "PDAM Tirta Pakuan — Kota Bogor",
      period: "Desember 2026 (18 m³)",
      amount: 89000,
      penalty: 0,
      adminFee: 2500,
      dueDate: "25 Desember 2026",
      status: "unpaid"
    },
    "1002345681": {
      name: "Lina Marlina",
      address: "PDAM Tirta Patriot — Bekasi",
      period: "Desember 2026 (20 m³)",
      amount: 95000,
      penalty: 0,
      adminFee: 2500,
      dueDate: "25 Desember 2026",
      status: "paid"
    }
  },

  // Minimal 3 nomor pelanggan Internet
  internet: {
    "122400889901": {
      name: "Reza Mahendra",
      address: "IndiHome 100 Mbps + TV Interaktif",
      period: "Desember 2026",
      amount: 385000,
      penalty: 0,
      adminFee: 3000,
      dueDate: "20 Desember 2026",
      status: "unpaid"
    },
    "122400889902": {
      name: "Putri Amelia",
      address: "Biznet Home Internet 150 Mbps",
      period: "Desember 2026",
      amount: 425000,
      penalty: 20000,
      adminFee: 3000,
      dueDate: "18 Desember 2026",
      status: "unpaid"
    },
    "122400889903": {
      name: "Fajar Nugroho",
      address: "MyRepublic Jet 50 Mbps",
      period: "Desember 2026",
      amount: 299000,
      penalty: 0,
      adminFee: 3000,
      dueDate: "22 Desember 2026",
      status: "unpaid"
    },
    "122400889904": {
      name: "Candra Kusuma",
      address: "First Media Stream Value",
      period: "Desember 2026",
      amount: 340000,
      penalty: 0,
      adminFee: 3000,
      dueDate: "24 Desember 2026",
      status: "unpaid"
    }
  },

  // Seminar / Event (Kode Alphanumeric)
  seminar: {
    "SEM2026WEB01": {
      name: "Peserta: Nabila Azzahra",
      address: "Seminar Nasional Frontend & Web Architecture 2026 (Hybrid)",
      period: "Sabtu, 27 Desember 2026 — 09.00 WIB",
      amount: 75000,
      penalty: 0,
      adminFee: 0,
      dueDate: "26 Desember 2026",
      status: "unpaid"
    },
    "CONF2026AI99": {
      name: "Peserta: Yoga Permana",
      address: "Indonesia AI & Cloud Developer Summit 2026",
      period: "Minggu, 28 Desember 2026 — 08.30 WIB",
      amount: 150000,
      penalty: 0,
      adminFee: 2500,
      dueDate: "27 Desember 2026",
      status: "unpaid"
    },
    "WKSPUIUX2026": {
      name: "Peserta: Tiara Kusuma",
      address: "Bootcamp Intensif UI/UX Design System & Figma",
      period: "Sabtu, 10 Januari 2027 — 10.00 WIB",
      amount: 120000,
      penalty: 0,
      adminFee: 0,
      dueDate: "09 Januari 2027",
      status: "unpaid"
    }
  },

  // Fitur Khusus: Cicilan Biaya Kuliah / SPP (Minimal 3 NIM, 6-8 cicilan per semester)
  sppByNim: {
    "231011400001": {
      studentName: "Aulia Rahma Putri",
      faculty: "Ilmu Komputer — Teknik Informatika",
      campus: "Universitas Nusantara Mandiri",
      semester: "Ganjil 2026/2027",
      installments: [
        { id: "SPP-01-1", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-1", amount: 550000, dueDate: "10 Sep 2026", status: "paid" },
        { id: "SPP-01-2", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-2", amount: 550000, dueDate: "10 Okt 2026", status: "paid" },
        { id: "SPP-01-3", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-3", amount: 550000, dueDate: "10 Nov 2026", status: "unpaid" },
        { id: "SPP-01-4", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-4", amount: 550000, dueDate: "10 Des 2026", status: "unpaid" },
        { id: "SPP-01-5", desc: "Biaya Praktikum Laboratorium Pemrograman", amount: 250000, dueDate: "15 Des 2026", status: "unpaid" },
        { id: "SPP-01-6", desc: "Biaya Ujian Tengah Semester (UTS)", amount: 300000, dueDate: "20 Des 2026", status: "unpaid" },
        { id: "SPP-01-7", desc: "Biaya Ujian Akhir Semester (UAS)", amount: 300000, dueDate: "10 Jan 2027", status: "unpaid" }
      ]
    },
    "231011400002": {
      studentName: "Rizky Ramadhan",
      faculty: "Ekonomi & Bisnis — Manajemen",
      campus: "Universitas Nusantara Mandiri",
      semester: "Ganjil 2026/2027",
      installments: [
        { id: "SPP-02-1", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-1", amount: 600000, dueDate: "10 Sep 2026", status: "paid" },
        { id: "SPP-02-2", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-2", amount: 600000, dueDate: "10 Okt 2026", status: "unpaid" },
        { id: "SPP-02-3", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-3", amount: 600000, dueDate: "10 Nov 2026", status: "unpaid" },
        { id: "SPP-02-4", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-4", amount: 600000, dueDate: "10 Des 2026", status: "unpaid" },
        { id: "SPP-02-5", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-5", amount: 600000, dueDate: "10 Jan 2027", status: "unpaid" },
        { id: "SPP-02-6", desc: "Biaya Seminar Wajib Kewirausahaan", amount: 150000, dueDate: "25 Jan 2027", status: "unpaid" }
      ]
    },
    "231011400003": {
      studentName: "Salsabila Khairunnisa",
      faculty: "Ilmu Komputer — Sistem Informasi",
      campus: "Universitas Nusantara Mandiri",
      semester: "Ganjil 2026/2027",
      installments: [
        { id: "SPP-03-1", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-1", amount: 500000, dueDate: "10 Sep 2026", status: "paid" },
        { id: "SPP-03-2", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-2", amount: 500000, dueDate: "10 Okt 2026", status: "paid" },
        { id: "SPP-03-3", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-3", amount: 500000, dueDate: "10 Nov 2026", status: "paid" },
        { id: "SPP-03-4", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-4", amount: 500000, dueDate: "10 Des 2026", status: "unpaid" },
        { id: "SPP-03-5", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-5", amount: 500000, dueDate: "10 Jan 2027", status: "unpaid" },
        { id: "SPP-03-6", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-6", amount: 500000, dueDate: "10 Feb 2027", status: "unpaid" },
        { id: "SPP-03-7", desc: "Biaya UTS & UAS Terpadu", amount: 450000, dueDate: "20 Des 2026", status: "unpaid" },
        { id: "SPP-03-8", desc: "Biaya Kemahasiswaan & Perpustakaan Digital", amount: 175000, dueDate: "28 Des 2026", status: "unpaid" }
      ]
    }
  },

  // Fitur Khusus: Input No Tagihan (Kode Tagihan Kuliah)
  sppByCode: {
    "986248962486438": {
      code: "986248962486438",
      studentName: "Aulia Rahma Putri",
      nim: "231011400001",
      desc: "Tagihan UTS",
      semester: "Semester 20252",
      amount: 350000,
      dueDate: "22 Desember 2026",
      status: "unpaid"
    },
    "986248962486439": {
      code: "986248962486439",
      studentName: "Rizky Ramadhan",
      nim: "231011400002",
      desc: "Tagihan UAS & Praktikum",
      semester: "Semester 20252",
      amount: 525000,
      dueDate: "28 Desember 2026",
      status: "unpaid"
    },
    "986248962486440": {
      code: "986248962486440",
      studentName: "Salsabila Khairunnisa",
      nim: "231011400003",
      desc: "Tagihan Herregistrasi Semester",
      semester: "Semester 20252",
      amount: 400000,
      dueDate: "15 Desember 2026",
      status: "paid"
    }
  }
};

// Mapping 6 Provider + Prefix Nomor HP Indonesia
const PROVIDERS = [
  {
    id: "telkomsel",
    name: "Telkomsel",
    short: "TSEL",
    color: "bg-red-600",
    badge: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    prefixes: ["0811", "0812", "0813", "0821", "0822", "0823", "0851", "0852", "0853"]
  },
  {
    id: "xl",
    name: "XL Axiata",
    short: "XL",
    color: "bg-blue-600",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"]
  },
  {
    id: "indosat",
    name: "Indosat Ooredoo",
    short: "IM3",
    color: "bg-amber-500",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"]
  },
  {
    id: "tri",
    name: "Tri (3)",
    short: "3",
    color: "bg-fuchsia-600",
    badge: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/40 dark:text-fuchsia-300",
    prefixes: ["0895", "0896", "0897", "0898", "0899"]
  },
  {
    id: "smartfren",
    name: "Smartfren",
    short: "SF",
    color: "bg-rose-600",
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
    prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"]
  },
  {
    id: "axis",
    name: "Axis",
    short: "AXIS",
    color: "bg-purple-600",
    badge: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
    prefixes: ["0831", "0832", "0833", "0838"]
  }
];

const PULSA_NOMINALS = [
  { nominal: 10000, price: 11500, label: "Pulsa Rp10.000" },
  { nominal: 25000, price: 26500, label: "Pulsa Rp25.000" },
  { nominal: 50000, price: 51000, label: "Pulsa Rp50.000" },
  { nominal: 100000, price: 100500, label: "Pulsa Rp100.000" },
  { nominal: 200000, price: 199500, label: "Pulsa Rp200.000" }
];

const DATA_PACKAGES = [
  { id: "pkt-1", name: "Combo Harian 5 GB", validity: "7 Hari • Semua Jaringan", price: 22000 },
  { id: "pkt-2", name: "Freedom Internet 15 GB", validity: "30 Hari • Kuota Utama 24 Jam", price: 55000 },
  { id: "pkt-3", name: "Super Kuota 35 GB", validity: "30 Hari • Bonus Streaming 5 GB", price: 89000 },
  { id: "pkt-4", name: "Unlimited Max 70 GB", validity: "30 Hari • FUP + Telepon Sepuasnya", price: 145000 }
];

const VA_BANK_CONFIG = {
  BCA: {
    prefix: "80777",
    instructions: [
      "Buka aplikasi BCA Mobile (m-BCA) atau myBCA.",
      "Pilih menu m-Transfer → BCA Virtual Account.",
      "Masukkan Nomor Virtual Account di atas lalu klik Send.",
      "Pastikan nama tagihan & nominal sesuai, lalu masukkan PIN m-BCA."
    ]
  },
  BNI: {
    prefix: "88080",
    instructions: [
      "Buka aplikasi BNI Mobile Banking / wondr by BNI.",
      "Pilih menu Transfer → Virtual Account Billing.",
      "Input Nomor Virtual Account lalu lanjutkan ke konfirmasi.",
      "Masukkan password transaksi untuk menyelesaikan pembayaran."
    ]
  },
  Mandiri: {
    prefix: "89012",
    instructions: [
      "Buka aplikasi Livin' by Mandiri.",
      "Pilih menu Bayar → Multipayment → cari 'GasBayar'.",
      "Masukkan Nomor Virtual Account, cek nominal, lalu konfirmasi PIN."
    ]
  },
  BRI: {
    prefix: "12800",
    instructions: [
      "Buka aplikasi BRImo di ponsel Anda.",
      "Pilih menu BRIVA → Tambah Transaksi Baru.",
      "Masukkan Nomor BRIVA di atas, periksa nominal, lalu bayar dengan PIN."
    ]
  }
};

const TELLER_BRANCHES = [
  { name: "Alfamart / Alfamidi (Seluruh Gerai Nasional)", address: "Tunjukkan kode pembayaran ke kasir & sebutkan 'GasBayar'." },
  { name: "Indomaret / Ceriamart (Seluruh Gerai Nasional)", address: "Layanan pembayaran tagihan 24 jam via kasir." },
  { name: "Kantor Layanan GasBayar — Cabang Tangerang Selatan", address: "Jl. Raya Puspiptek No. 45, Pamulang (Senin–Sabtu 08.00–17.00)." },
  { name: "Teller Bank Mitra (BCA / BNI / Mandiri)", address: "Isi slip setoran pembayaran multipayment dengan kode di atas." }
];

const FAQ_ITEMS = [
  {
    q: "Apakah transaksi di GasBayar memotong uang sungguhan?",
    a: "Tidak. GasBayar adalah aplikasi web frontend simulasi (client-side). Semua saldo, tagihan, dan pembayaran bersifat simulasi dan disimpan di LocalStorage browser Anda."
  },
  {
    q: "Bagaimana cara membayar lebih dari satu cicilan SPP sekaligus?",
    a: "Buka menu Biaya Kuliah / SPP → tab Cek via NIM → masukkan NIM 12 digit (misal: 231011400001) → centang beberapa cicilan yang berstatus 'Belum Lunas'. Total akan terhitung otomatis dan bisa langsung dibayar sekaligus."
  },
  {
    q: "Mengapa tagihan yang sudah saya bayar tidak bisa dibayar lagi?",
    a: "Untuk mencegah pembayaran ganda (edge case), status tagihan otomatis berubah menjadi 'Lunas' dan tersimpan di LocalStorage. Anda dapat mereset data demo melalui menu Profil & Akun jika ingin mengulang simulasi."
  },
  {
    q: "Bagaimana cara mencetak atau menyimpan bukti transaksi?",
    a: "Setelah pembayaran berhasil, modal struk akan muncul dengan tombol 'Cetak Struk' (window.print) dan 'Unduh PDF' (jsPDF). Anda juga dapat membuka kembali struk kapan saja dari halaman Riwayat Transaksi."
  }
];
