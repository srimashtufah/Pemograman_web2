/**
 * ============================================================
 * utils.js — Helper Functions, Validator, Toast, LocalStorage & PDF
 * ============================================================
 */

const STORAGE_KEYS = {
  BALANCE: "gasbayar_balance_v1",
  HISTORY: "gasbayar_history_v1",
  BILLS: "gasbayar_bills_v1",
  USER: "gasbayar_user_v1",
  THEME: "gasbayar_theme_v1"
};

/** Deep clone aman untuk data JSON */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** Format angka ke format Rupiah Indonesia */
function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return "Rp " + num.toLocaleString("id-ID");
}

/** Format timestamp ke format tanggal & jam Indonesia */
function formatDateTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }) + " WIB";
}

/** Escape HTML agar input user aman dari XSS */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Generate ID Transaksi unik */
function generateTxId() {
  const now = new Date();
  const ymd = now.toISOString().slice(2, 10).replace(/-/g, "");
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `GB-${ymd}-${rand}`;
}

/** Generate Nomor Virtual Account sesuai bank */
function generateVANumber(bankCode) {
  const cfg = VA_BANK_CONFIG[bankCode] || VA_BANK_CONFIG.BCA;
  const suffix = String(Math.floor(1000000000 + Math.random() * 9000000000));
  return `${cfg.prefix}${suffix}`;
}

/** Generate Kode Pembayaran Teller / Kasir */
function generateTellerCode() {
  const p1 = Math.floor(1000 + Math.random() * 9000);
  const p2 = Math.floor(1000 + Math.random() * 9000);
  const p3 = Math.floor(1000 + Math.random() * 9000);
  return `GBCS-${p1}-${p2}-${p3}`;
}

/** Validasi nomor pelanggan sesuai kategori */
function validateBillNumber(category, value) {
  const clean = value.trim();
  if (!clean) return { valid: false, message: "Nomor pelanggan / referensi wajib diisi." };

  if (category === "seminar") {
    if (!/^[A-Za-z0-9-]{8,16}$/.test(clean)) {
      return { valid: false, message: "Kode Seminar harus 8–16 karakter huruf/angka (alphanumeric)." };
    }
    return { valid: true };
  }

  if (!/^\d+$/.test(clean)) {
    return { valid: false, message: "Nomor pelanggan hanya boleh berisi angka." };
  }
  if (clean.length < 8 || clean.length > 12) {
    return { valid: false, message: "Nomor pelanggan harus terdiri dari 8 hingga 12 digit angka." };
  }
  return { valid: true };
}

/** Validasi NIM (tepat 12 digit angka) */
function validateNIM(nim) {
  const clean = nim.trim();
  if (!clean) return { valid: false, message: "NIM wajib diisi." };
  if (!/^\d{12}$/.test(clean)) {
    return { valid: false, message: "Format NIM tidak valid. Masukkan tepat 12 digit angka." };
  }
  return { valid: true };
}

/** Validasi Nomor HP Indonesia (10–13 digit, mulai 08) */
function validatePhoneNumber(phone) {
  const clean = phone.trim();
  if (!clean) return { valid: false, message: "Nomor HP wajib diisi." };
  if (!/^08\d{8,11}$/.test(clean)) {
    return { valid: false, message: "Nomor HP harus diawali '08' dan berjumlah 10–13 digit angka." };
  }
  return { valid: true };
}

/** Deteksi provider otomatis dari 4 digit prefix nomor HP */
function detectProviderByPhone(phone) {
  const clean = phone.trim();
  if (clean.length < 4) return null;
  const prefix = clean.slice(0, 4);
  return PROVIDERS.find((p) => p.prefixes.includes(prefix)) || null;
}

/** Simpan & baca JSON di LocalStorage dengan aman */
function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn("Gagal membaca localStorage:", err);
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("Gagal menyimpan localStorage:", err);
  }
}

/** Toast Notification (sukses, error, info) */
function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const styles = {
    success: {
      bg: "bg-emerald-600 text-white",
      icon: "fa-circle-check"
    },
    error: {
      bg: "bg-rose-600 text-white",
      icon: "fa-circle-exclamation"
    },
    info: {
      bg: "bg-slate-900 dark:bg-brand-600 text-white",
      icon: "fa-circle-info"
    }
  };
  const cfg = styles[type] || styles.info;

  const toast = document.createElement("div");
  toast.className = `toast-item pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-xs font-semibold ${cfg.bg}`;
  toast.innerHTML = `
    <i class="fa-solid ${cfg.icon} text-base shrink-0"></i>
    <span class="flex-1 leading-snug">${escapeHtml(message)}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(20px)";
    toast.style.transition = "all 220ms ease";
    setTimeout(() => toast.remove(), 240);
  }, 3200);
}

/** Copy teks ke clipboard */
async function copyText(text, label = "Kode") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`${label} berhasil disalin: ${text}`, "success");
  } catch {
    showToast("Gagal menyalin otomatis, silakan salin manual.", "error");
  }
}

/** Generate & Download Struk PDF menggunakan jsPDF */
function downloadReceiptPDF(tx) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showToast("Library jsPDF belum termuat. Cek koneksi internet Anda.", "error");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: [105, 165] });

  doc.setFillColor(67, 56, 202);
  doc.rect(0, 0, 105, 24, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("GasBayar", 52.5, 11, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("BUKTI PEMBAYARAN SIMULASI RESMI", 52.5, 17, { align: "center" });

  doc.setTextColor(30, 41, 59);
  let y = 33;
  const line = (label, value, bold = false) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(label, 10, y);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setTextColor(15, 23, 42);
    const wrapped = doc.splitTextToSize(String(value), 50);
    doc.text(wrapped, 95, y, { align: "right" });
    y += Math.max(6, wrapped.length * 4.5 + 2);
  };

  line("ID Transaksi", tx.id, true);
  line("Tanggal", formatDateTime(tx.date));
  line("Status", "BERHASIL (LUNAS)", true);
  line("Pembayar", tx.payerName || "Tamu Simulasi");

  doc.setDrawColor(203, 213, 225);
  doc.line(10, y, 95, y);
  y += 6;

  line("Kategori", tx.category, true);
  line("Layanan", tx.title);
  line("No. Tujuan / ID", tx.target);
  if (tx.detail) line("Keterangan", tx.detail);
  line("Metode Bayar", tx.methodLabel);
  if (tx.paymentCode) line("Kode / No. VA", tx.paymentCode);

  doc.line(10, y, 95, y);
  y += 6;

  line("Subtotal", formatRupiah(tx.subtotal));
  line("Biaya Admin", formatRupiah(tx.adminFee || 0));
  line("TOTAL BAYAR", formatRupiah(tx.total), true);

  y += 6;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("Terima kasih telah menggunakan GasBayar.", 52.5, y, { align: "center" });
  doc.text("Simpan dokumen ini sebagai arsip simulasi transaksi.", 52.5, y + 4.5, { align: "center" });

  doc.save(`Struk-${tx.id}.pdf`);
  showToast(`Struk PDF (${tx.id}) berhasil diunduh!`, "success");
}
