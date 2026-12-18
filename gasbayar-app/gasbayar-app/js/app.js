/**
 * ============================================================
 * app.js — Main Application State, SPA Router & Business Logic
 * ============================================================
 */

// ==================== GLOBAL APPLICATION STATE ====================
const appState = {
  currentSection: "dashboard",
  balance: loadStorage(STORAGE_KEYS.BALANCE, 5000000), // Saldo simulasi awal Rp 5.000.000
  history: loadStorage(STORAGE_KEYS.HISTORY, []),
  bills: loadStorage(STORAGE_KEYS.BILLS, deepClone(INITIAL_BILL_DATA)),
  user: loadStorage(STORAGE_KEYS.USER, null),

  // State halaman Tagihan Umum
  activeBillCategory: "pln",
  currentBillInquiry: null,

  // State halaman SPP
  sppMode: "nim",
  activeSppNim: null,
  selectedSppIds: [],

  // State halaman Pulsa & Paket Data
  pulsa: {
    providerId: "telkomsel",
    phone: "",
    type: "pulsa", // 'pulsa' | 'data'
    selectedItem: null // { label, price, nominal }
  },

  // State Checkout Modal
  pendingOrder: null,
  selectedPayMethod: null, // 'va' | 'qris' | 'teller'
  generatedVA: "",
  generatedTellerCode: "",
  qrisInterval: null,
  qrisSecondsLeft: 300,
  lastReceiptTx: null
};

let expenseChartInstance = null;
let confirmCallback = null;

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNavigation();
  initTopupModal();
  initConfirmModal();
  initBillSection();
  initSppSection();
  initPulsaSection();
  initCheckoutModal();
  initReceiptModal();
  initHistorySection();
  initProfileSection();
  initHelpSection();

  updateUserUI();
  updateBalanceUI();
  renderDashboard();
  navigateTo("dashboard");
});

// ==================== THEME (DARK / LIGHT MODE) ====================
function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  const isDark = saved === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  updateThemeIcon(isDark);

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    const nowDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem(STORAGE_KEYS.THEME, nowDark ? "dark" : "light");
    updateThemeIcon(nowDark);
    if (appState.currentSection === "riwayat") renderHistoryChart();
  });
}

function updateThemeIcon(isDark) {
  const icon = document.getElementById("themeIcon");
  icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
}

// ==================== SPA NAVIGATION & SIDEBAR ====================
const SECTION_META = {
  dashboard: { title: "Dashboard", subtitle: "Ringkasan saldo simulasi, akses cepat layanan, dan aktivitas terakhir." },
  tagihan: { title: "Bayar Tagihan", subtitle: "Cek dan lunasi tagihan Listrik PLN, PDAM, Internet, serta Seminar/Event." },
  spp: { title: "Biaya Kuliah / SPP", subtitle: "Cek cicilan semester dengan NIM 12 digit atau nomor kode tagihan." },
  pulsa: { title: "Isi Pulsa & Paket Data", subtitle: "Deteksi otomatis 6 provider Indonesia dengan nominal standar & custom." },
  riwayat: { title: "Riwayat Transaksi", subtitle: "Pantau histori pembayaran, statistik pengeluaran, dan cetak ulang struk." },
  profil: { title: "Profil & Akun Simulasi", subtitle: "Kelola identitas pembayar pada struk dan pengaturan data demo." },
  bantuan: { title: "Bantuan, FAQ & Data Uji", subtitle: "Panduan singkat dan daftar nomor pelanggan siap pakai untuk demo." }
};

function initNavigation() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");

  const closeMobileSidebar = () => {
    sidebar.classList.add("-translate-x-full");
    overlay.classList.add("hidden");
  };

  document.getElementById("openSidebarBtn").addEventListener("click", () => {
    sidebar.classList.remove("-translate-x-full");
    overlay.classList.remove("hidden");
  });
  document.getElementById("closeSidebarBtn").addEventListener("click", closeMobileSidebar);
  overlay.addEventListener("click", closeMobileSidebar);

  // Nav buttons & shortcut buttons
  document.querySelectorAll(".nav-item, .nav-shortcut").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.section;
      if (target) {
        navigateTo(target);
        closeMobileSidebar();
      }
    });
  });

  // Quick access bill category from Dashboard
  document.querySelectorAll("[data-quick-bill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectBillCategory(btn.dataset.quickBill);
      navigateTo("tagihan");
    });
  });

  // Accessibility: Escape menutup modal aktif
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCheckoutModal();
      closeReceiptModal();
      document.getElementById("topupModal").classList.add("hidden");
      document.getElementById("topupModal").classList.remove("flex");
      closeConfirmModal();
    }
  });
}

function navigateTo(sectionId) {
  appState.currentSection = sectionId;

  document.querySelectorAll(".app-section").forEach((sec) => {
    sec.classList.toggle("hidden", sec.id !== `section-${sectionId}`);
  });

  document.querySelectorAll(".nav-item").forEach((item) => {
    const isActive = item.dataset.section === sectionId;
    item.classList.toggle("active", isActive);
    item.setAttribute("aria-current", isActive ? "page" : "false");
  });

  const meta = SECTION_META[sectionId] || SECTION_META.dashboard;
  document.getElementById("pageTitle").textContent = meta.title;
  document.getElementById("pageSubtitle").textContent = meta.subtitle;

  if (sectionId === "dashboard") renderDashboard();
  if (sectionId === "riwayat") renderHistorySection();
  if (sectionId === "profil") updateUserUI();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==================== BALANCE & TOP-UP SIMULASI ====================
function updateBalanceUI() {
  const formatted = formatRupiah(appState.balance);
  document.getElementById("headerBalance").textContent = formatted;
  document.getElementById("dashBalance").textContent = formatted;
  const profBal = document.getElementById("profileBalanceDisplay");
  if (profBal) profBal.textContent = formatted;
  saveStorage(STORAGE_KEYS.BALANCE, appState.balance);
}

function initTopupModal() {
  const modal = document.getElementById("topupModal");
  const open = () => {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.getElementById("topupAmountInput").value = "";
  };
  const close = () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  };

  document.getElementById("openTopupBtn").addEventListener("click", open);
  document.getElementById("quickTopupBtn").addEventListener("click", open);
  document.getElementById("btnCloseTopup").addEventListener("click", close);

  document.querySelectorAll(".topup-quick-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("topupAmountInput").value = btn.dataset.amount;
    });
  });

  document.getElementById("topupForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = Number(document.getElementById("topupAmountInput").value);
    if (!val || val < 10000) {
      showToast("Minimal isi saldo simulasi adalah Rp 10.000.", "error");
      return;
    }
    appState.balance += val;
    updateBalanceUI();
    close();
    showToast(`Saldo simulasi bertambah ${formatRupiah(val)}!`, "success");
  });
}

// ==================== DASHBOARD ====================
function renderDashboard() {
  const totalSpent = appState.history.reduce((sum, tx) => sum + tx.total, 0);
  document.getElementById("dashTxCount").textContent = appState.history.length;
  document.getElementById("dashTotalSpent").textContent = formatRupiah(totalSpent);
  document.getElementById("dashActiveUser").textContent = appState.user ? appState.user.name.split(" ")[0] : "Tamu";

  const recentBox = document.getElementById("dashRecentList");
  if (appState.history.length === 0) {
    recentBox.innerHTML = `
      <div class="py-8 text-center text-slate-400 text-xs">
        Belum ada transaksi tercatat. Coba bayar tagihan PLN, SPP, atau isi pulsa!
      </div>
    `;
    return;
  }

  recentBox.innerHTML = appState.history.slice(0, 5).map((tx) => `
    <div class="py-3.5 flex items-center justify-between gap-4">
      <div class="min-w-0">
        <p class="font-bold text-sm truncate">${escapeHtml(tx.title)}</p>
        <p class="text-xs text-slate-500">${escapeHtml(tx.category)} • ${formatDateTime(tx.date)}</p>
      </div>
      <div class="text-right shrink-0">
        <p class="font-extrabold text-sm text-slate-900 dark:text-white">${formatRupiah(tx.total)}</p>
        <button onclick="openReceiptById('${tx.id}')" class="text-[11px] font-bold text-brand-600 dark:text-brand-400 hover:underline">Lihat Struk</button>
      </div>
    </div>
  `).join("");
}

// ==================== SECTION 2: BAYAR TAGIHAN UMUM ====================
const BILL_CAT_META = {
  pln: {
    label: "ID Pelanggan PLN",
    placeholder: "Masukkan 12 digit ID Pelanggan PLN",
    hint: "Wajib 8–12 digit angka. Contoh: 512345678901",
    displayName: "PLN"
  },
  pdam: {
    label: "Nomor Pelanggan PDAM",
    placeholder: "Masukkan 8–10 digit Nomor PDAM",
    hint: "Wajib 8–12 digit angka. Contoh: 1002345678",
    displayName: "PDAM"
  },
  internet: {
    label: "ID Pelanggan Internet / TV Kabel",
    placeholder: "Masukkan 10–12 digit ID Internet",
    hint: "Wajib 8–12 digit angka. Contoh: 122400889901",
    displayName: "Internet"
  },
  seminar: {
    label: "Kode Referensi Seminar / Event",
    placeholder: "Masukkan Kode Tiket (Alphanumeric)",
    hint: "Boleh huruf & angka (8–16 karakter). Contoh: SEM2026WEB01",
    displayName: "Seminar"
  }
};

function initBillSection() {
  document.querySelectorAll(".bill-cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => selectBillCategory(btn.dataset.category));
  });

  const input = document.getElementById("billCustomerInput");
  const errorEl = document.getElementById("billErrorMsg");

  // Real-time validation
  input.addEventListener("input", () => {
    const res = validateBillNumber(appState.activeBillCategory, input.value);
    if (!input.value.trim()) {
      errorEl.classList.add("hidden");
      return;
    }
    if (!res.valid) {
      errorEl.textContent = res.message;
      errorEl.classList.remove("hidden");
    } else {
      errorEl.classList.add("hidden");
    }
  });

  document.getElementById("billForm").addEventListener("submit", (e) => {
    e.preventDefault();
    handleBillInquiry();
  });

  selectBillCategory("pln");
}

function selectBillCategory(category) {
  appState.activeBillCategory = category;
  appState.currentBillInquiry = null;

  document.querySelectorAll(".bill-cat-btn").forEach((btn) => {
    const active = btn.dataset.category === category;
    btn.classList.toggle("border-brand-500", active);
    btn.classList.toggle("bg-brand-50/70", active);
    btn.classList.toggle("dark:bg-brand-900/20", active);
    btn.classList.toggle("border-slate-200", !active);
    btn.classList.toggle("dark:border-slate-800", !active);
    btn.classList.toggle("bg-white", !active);
    btn.classList.toggle("dark:bg-slate-900", !active);
  });

  const meta = BILL_CAT_META[category];
  document.getElementById("billCustomerLabel").textContent = meta.label;
  const input = document.getElementById("billCustomerInput");
  input.value = "";
  input.placeholder = meta.placeholder;
  document.getElementById("billInputHint").textContent = meta.hint;
  document.getElementById("billErrorMsg").classList.add("hidden");

  // Render quick dummy chips
  const chipsContainer = document.getElementById("billDummyChips");
  const keys = Object.keys(appState.bills[category]);
  chipsContainer.innerHTML = keys.map((key) => {
    const item = appState.bills[category][key];
    const isPaid = item.status === "paid";
    return `
      <button type="button" data-fill-bill="${key}" class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition ${
        isPaid
          ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
          : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-brand-500"
      }">
        ${key}${isPaid ? " ✓" : ""}
      </button>
    `;
  }).join("");

  chipsContainer.querySelectorAll("[data-fill-bill]").forEach((chip) => {
    chip.addEventListener("click", () => {
      input.value = chip.dataset.fillBill;
      document.getElementById("billErrorMsg").classList.add("hidden");
    });
  });

  // Reset result panel
  document.getElementById("billResultCard").innerHTML = `
    <i class="fa-solid fa-receipt text-4xl mb-3 opacity-50"></i>
    <p class="font-semibold text-sm text-slate-600 dark:text-slate-300">Rincian tagihan ${meta.displayName} akan muncul di sini</p>
    <p class="text-xs mt-1">Masukkan nomor pelanggan lalu klik <strong>Cek Tagihan</strong>.</p>
  `;
  document.getElementById("billResultCard").className = "bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-400";
}

function handleBillInquiry() {
  const cat = appState.activeBillCategory;
  const rawVal = document.getElementById("billCustomerInput").value.trim().toUpperCase();
  const errorEl = document.getElementById("billErrorMsg");

  const validation = validateBillNumber(cat, rawVal);
  if (!validation.valid) {
    errorEl.textContent = validation.message;
    errorEl.classList.remove("hidden");
    showToast(validation.message, "error");
    return;
  }
  errorEl.classList.add("hidden");

  const loadingEl = document.getElementById("billLoading");
  const resultEl = document.getElementById("billResultCard");
  loadingEl.classList.remove("hidden");
  resultEl.classList.add("hidden");

  // Simulasi latency API (850ms)
  setTimeout(() => {
    loadingEl.classList.add("hidden");
    resultEl.classList.remove("hidden");

    const record = appState.bills[cat][rawVal];
    if (!record) {
      resultEl.className = "bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-800 p-8 text-center";
      resultEl.innerHTML = `
        <div class="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/40 text-rose-600 flex items-center justify-center text-xl mx-auto mb-3">
          <i class="fa-solid fa-triangle-exclamation"></i>
        </div>
        <h4 class="font-bold text-base">Data Pelanggan Tidak Ditemukan</h4>
        <p class="text-xs text-slate-500 mt-1">Nomor <strong>${escapeHtml(rawVal)}</strong> tidak terdaftar pada sistem simulasi ${BILL_CAT_META[cat].displayName}. Silakan gunakan nomor uji cepat di sebelah kiri.</p>
      `;
      showToast("Nomor pelanggan tidak ditemukan.", "error");
      return;
    }

    const total = record.amount + (record.penalty || 0) + (record.adminFee || 0);
    const isPaid = record.status === "paid";

    resultEl.className = "bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-left shadow-sm space-y-5 fade-in";
    resultEl.innerHTML = `
      <div class="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">Tagihan ${BILL_CAT_META[cat].displayName}</span>
          <h3 class="text-lg font-extrabold mt-0.5">${escapeHtml(record.name)}</h3>
          <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(record.address)}</p>
        </div>
        <span class="px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
          isPaid
            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
            : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
        }">${isPaid ? "SUDAH LUNAS" : "BELUM LUNAS"}</span>
      </div>

      <div class="grid grid-cols-2 gap-3 text-sm">
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <p class="text-[11px] text-slate-400">No. Pelanggan / Referensi</p>
          <p class="font-mono font-bold mt-0.5">${escapeHtml(rawVal)}</p>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <p class="text-[11px] text-slate-400">Periode / Jadwal</p>
          <p class="font-bold mt-0.5">${escapeHtml(record.period)}</p>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <p class="text-[11px] text-slate-400">Jatuh Tempo</p>
          <p class="font-bold mt-0.5">${escapeHtml(record.dueDate)}</p>
        </div>
        ${record.power ? `
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <p class="text-[11px] text-slate-400">Tarif / Daya</p>
          <p class="font-bold mt-0.5">${escapeHtml(record.power)}</p>
        </div>` : `
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <p class="text-[11px] text-slate-400">Status</p>
          <p class="font-bold mt-0.5">${isPaid ? "Terbayar" : "Menunggu Pembayaran"}</p>
        </div>`}
      </div>

      <div class="space-y-2 text-sm pt-2 border-t border-slate-100 dark:border-slate-800">
        <div class="flex justify-between"><span class="text-slate-500">Tagihan Pokok</span><span class="font-semibold">${formatRupiah(record.amount)}</span></div>
        <div class="flex justify-between"><span class="text-slate-500">Denda Keterlambatan</span><span class="font-semibold ${record.penalty > 0 ? "text-rose-600" : ""}">${formatRupiah(record.penalty || 0)}</span></div>
        <div class="flex justify-between"><span class="text-slate-500">Biaya Admin</span><span class="font-semibold">${formatRupiah(record.adminFee || 0)}</span></div>
        <div class="flex justify-between text-base pt-2 border-t border-dashed border-slate-200 dark:border-slate-700">
          <span class="font-bold">Total Harus Dibayar</span>
          <span class="font-extrabold text-brand-600 dark:text-brand-400">${formatRupiah(total)}</span>
        </div>
      </div>

      ${isPaid ? `
        <div class="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <i class="fa-solid fa-circle-check text-base"></i> Tagihan ini sudah berstatus LUNAS dan tidak dapat dibayar ulang.
        </div>
      ` : `
        <button id="btnPayGeneralBill" type="button" class="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md shadow-brand-600/20 transition">
          Pilih Metode & Bayar Sekarang (${formatRupiah(total)})
        </button>
      `}
    `;

    if (!isPaid) {
      document.getElementById("btnPayGeneralBill").addEventListener("click", () => {
        openCheckoutModal({
          type: "general_bill",
          billCat: cat,
          billKey: rawVal,
          category: BILL_CAT_META[cat].displayName,
          title: `Tagihan ${BILL_CAT_META[cat].displayName} — ${record.name}`,
          target: rawVal,
          detail: `${record.period} • ${record.address}`,
          subtotal: record.amount + (record.penalty || 0),
          adminFee: record.adminFee || 0,
          total
        });
      });
    }
  }, 850);
}

// ==================== SECTION 3: BIAYA KULIAH / SPP ====================
function initSppSection() {
  // Tab switcher: NIM vs Kode Tagihan
  document.querySelectorAll(".spp-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchSppMode(btn.dataset.mode));
  });

  // Render dummy NIM chips
  const nimChips = document.getElementById("sppNimDummyChips");
  nimChips.innerHTML = Object.keys(appState.bills.sppByNim).map((nim) => `
    <button type="button" data-fill-nim="${nim}" class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 hover:bg-brand-100 dark:hover:bg-brand-900/40 transition">${nim}</button>
  `).join("");
  nimChips.querySelectorAll("[data-fill-nim]").forEach((c) => {
    c.addEventListener("click", () => {
      document.getElementById("sppNimInput").value = c.dataset.fillNim;
      document.getElementById("sppNimError").classList.add("hidden");
    });
  });

  // Render dummy Kode Tagihan chips
  const kodeChips = document.getElementById("sppKodeDummyChips");
  kodeChips.innerHTML = Object.keys(appState.bills.sppByCode).map((code) => `
    <button type="button" data-fill-kode="${code}" class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 hover:bg-brand-100 dark:hover:bg-brand-900/40 transition">${code}</button>
  `).join("");
  kodeChips.querySelectorAll("[data-fill-kode]").forEach((c) => {
    c.addEventListener("click", () => {
      document.getElementById("sppKodeInput").value = c.dataset.fillKode;
      document.getElementById("sppKodeError").classList.add("hidden");
    });
  });

  // Form NIM submit
  document.getElementById("sppNimForm").addEventListener("submit", (e) => {
    e.preventDefault();
    handleSppNimLookup();
  });

  // Form Kode Tagihan submit
  document.getElementById("sppKodeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    handleSppKodeLookup();
  });

  switchSppMode("nim");
}

function switchSppMode(mode) {
  appState.sppMode = mode;
  document.querySelectorAll(".spp-mode-btn").forEach((btn) => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle("bg-brand-600", active);
    btn.classList.toggle("text-white", active);
    btn.classList.toggle("text-slate-600", !active);
    btn.classList.toggle("dark:text-slate-300", !active);
  });
  document.getElementById("sppNimPanel").classList.toggle("hidden", mode !== "nim");
  document.getElementById("sppKodePanel").classList.toggle("hidden", mode !== "kode");
}

function handleSppNimLookup() {
  const nim = document.getElementById("sppNimInput").value.trim();
  const errorEl = document.getElementById("sppNimError");
  const check = validateNIM(nim);

  if (!check.valid) {
    errorEl.textContent = check.message;
    errorEl.classList.remove("hidden");
    showToast(check.message, "error");
    return;
  }
  errorEl.classList.add("hidden");

  const loading = document.getElementById("sppNimLoading");
  const result = document.getElementById("sppNimResult");
  loading.classList.remove("hidden");
  result.innerHTML = "";

  setTimeout(() => {
    loading.classList.add("hidden");
    const student = appState.bills.sppByNim[nim];
    if (!student) {
      result.innerHTML = `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-800 p-8 text-center">
          <i class="fa-solid fa-user-xmark text-3xl text-rose-500 mb-2"></i>
          <h4 class="font-bold">NIM Tidak Terdaftar</h4>
          <p class="text-xs text-slate-500 mt-1">NIM <strong>${escapeHtml(nim)}</strong> tidak ditemukan dalam data mahasiswa simulasi. Coba salah satu NIM Demo di atas.</p>
        </div>
      `;
      showToast("NIM tidak terdaftar di sistem akademik.", "error");
      return;
    }

    appState.activeSppNim = nim;
    appState.selectedSppIds = [];
    renderSppInstallmentTable(nim);
  }, 900);
}

function renderSppInstallmentTable(nim) {
  const student = appState.bills.sppByNim[nim];
  const container = document.getElementById("sppNimResult");
  if (!student) return;

  const unpaidItems = student.installments.filter((i) => i.status === "unpaid");
  const paidCount = student.installments.length - unpaidItems.length;

  container.innerHTML = `
    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden fade-in">
      <!-- Student Info Banner -->
      <div class="p-6 bg-gradient-to-r from-brand-50 to-cyan-50 dark:from-brand-900/30 dark:to-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">${escapeHtml(student.campus)}</span>
          <h3 class="text-xl font-extrabold mt-0.5">${escapeHtml(student.studentName)} <span class="text-sm font-mono font-semibold text-slate-500">(${nim})</span></h3>
          <p class="text-xs text-slate-600 dark:text-slate-300 mt-0.5">${escapeHtml(student.faculty)} • ${escapeHtml(student.semester)}</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
            <span class="text-slate-400">Progress:</span> <strong class="text-emerald-600">${paidCount}/${student.installments.length} Lunas</strong>
          </div>
          ${unpaidItems.length > 0 ? `
            <button id="btnSelectAllSpp" type="button" class="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold transition">
              Pilih Semua Belum Lunas
            </button>
          ` : ""}
        </div>
      </div>

      <!-- Installments Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 dark:bg-slate-800/70 text-xs uppercase text-slate-500">
            <tr>
              <th class="px-5 py-3.5 w-12 text-center">Pilih</th>
              <th class="px-5 py-3.5 w-12">No</th>
              <th class="px-5 py-3.5">Deskripsi Tagihan</th>
              <th class="px-5 py-3.5">Jatuh Tempo</th>
              <th class="px-5 py-3.5 text-right">Jumlah</th>
              <th class="px-5 py-3.5 text-center">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            ${student.installments.map((item, idx) => {
              const isPaid = item.status === "paid";
              const checked = appState.selectedSppIds.includes(item.id);
              return `
                <tr class="${isPaid ? "opacity-65 bg-slate-50/40 dark:bg-slate-900" : "hover:bg-brand-50/40 dark:hover:bg-slate-800/50"} transition">
                  <td class="px-5 py-3.5 text-center">
                    <input type="checkbox" data-spp-id="${item.id}" ${isPaid ? "disabled" : ""} ${checked ? "checked" : ""} class="spp-checkbox w-4 h-4 accent-brand-600 cursor-pointer disabled:cursor-not-allowed" />
                  </td>
                  <td class="px-5 py-3.5 font-mono text-xs text-slate-500">${idx + 1}</td>
                  <td class="px-5 py-3.5 font-semibold">${escapeHtml(item.desc)}</td>
                  <td class="px-5 py-3.5 text-xs text-slate-500">${escapeHtml(item.dueDate)}</td>
                  <td class="px-5 py-3.5 text-right font-bold">${formatRupiah(item.amount)}</td>
                  <td class="px-5 py-3.5 text-center">
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      isPaid
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                    }">${isPaid ? "Lunas" : "Belum Lunas"}</span>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>

      <!-- Sticky Checkout Footer for SPP -->
      <div class="p-5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p class="text-xs text-slate-500"><span id="sppSelectedCount">0</span> cicilan dipilih • Bebas Biaya Admin</p>
          <p id="sppSelectedTotal" class="text-2xl font-extrabold text-brand-600 dark:text-brand-400">Rp 0</p>
        </div>
        <button id="btnPaySelectedSpp" type="button" ${unpaidItems.length === 0 ? "disabled" : ""} class="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-brand-600 disabled:bg-slate-300 dark:disabled:bg-slate-700 hover:bg-brand-700 text-white font-bold text-sm shadow-md shadow-brand-600/20 transition">
          ${unpaidItems.length === 0 ? "Semua Tagihan Sudah Lunas ✓" : "Bayar Cicilan Terpilih"}
        </button>
      </div>
    </div>
  `;

  const syncSelectionSummary = () => {
    const selected = student.installments.filter((i) => appState.selectedSppIds.includes(i.id));
    const total = selected.reduce((sum, i) => sum + i.amount, 0);
    document.getElementById("sppSelectedCount").textContent = selected.length;
    document.getElementById("sppSelectedTotal").textContent = formatRupiah(total);
  };

  container.querySelectorAll(".spp-checkbox").forEach((cb) => {
    cb.addEventListener("change", () => {
      const id = cb.dataset.sppId;
      if (cb.checked) {
        if (!appState.selectedSppIds.includes(id)) appState.selectedSppIds.push(id);
      } else {
        appState.selectedSppIds = appState.selectedSppIds.filter((x) => x !== id);
      }
      syncSelectionSummary();
    });
  });

  const btnSelectAll = document.getElementById("btnSelectAllSpp");
  if (btnSelectAll) {
    btnSelectAll.addEventListener("click", () => {
      const allSelected = appState.selectedSppIds.length === unpaidItems.length;
      appState.selectedSppIds = allSelected ? [] : unpaidItems.map((i) => i.id);
      container.querySelectorAll(".spp-checkbox:not(:disabled)").forEach((cb) => {
        cb.checked = !allSelected;
      });
      btnSelectAll.textContent = allSelected ? "Pilih Semua Belum Lunas" : "Batalkan Pilihan";
      syncSelectionSummary();
    });
  }

  document.getElementById("btnPaySelectedSpp").addEventListener("click", () => {
    if (appState.selectedSppIds.length === 0) {
      showToast("Centang minimal 1 cicilan yang belum lunas terlebih dahulu.", "error");
      return;
    }
    const items = student.installments.filter((i) => appState.selectedSppIds.includes(i.id));
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    openCheckoutModal({
      type: "spp_nim",
      nim,
      installmentIds: [...appState.selectedSppIds],
      category: "SPP",
      title: `SPP Kuliah (${items.length} Cicilan) — ${student.studentName}`,
      target: `NIM ${nim}`,
      detail: items.map((i) => i.desc).join("; "),
      subtotal: total,
      adminFee: 0,
      total
    });
  });

  syncSelectionSummary();
}

function handleSppKodeLookup() {
  const code = document.getElementById("sppKodeInput").value.trim();
  const errorEl = document.getElementById("sppKodeError");
  if (!/^\d{10,18}$/.test(code)) {
    errorEl.textContent = "Kode tagihan harus berupa 10–18 digit angka (contoh: 986248962486438).";
    errorEl.classList.remove("hidden");
    return;
  }
  errorEl.classList.add("hidden");

  const loading = document.getElementById("sppKodeLoading");
  const result = document.getElementById("sppKodeResult");
  loading.classList.remove("hidden");
  result.innerHTML = "";

  setTimeout(() => {
    loading.classList.add("hidden");
    const rec = appState.bills.sppByCode[code];
    if (!rec) {
      result.innerHTML = `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-800 p-8 text-center">
          <i class="fa-solid fa-circle-xmark text-3xl text-rose-500 mb-2"></i>
          <h4 class="font-bold">Kode Tagihan Tidak Ditemukan</h4>
          <p class="text-xs text-slate-500 mt-1">Kode <strong>${escapeHtml(code)}</strong> tidak tersedia. Coba gunakan <strong>986248962486438</strong>.</p>
        </div>
      `;
      showToast("Kode tagihan tidak ditemukan.", "error");
      return;
    }

    const isPaid = rec.status === "paid";
    result.innerHTML = `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 fade-in">
        <div class="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs sm:text-sm flex flex-wrap items-center gap-2">
          <span class="text-cyan-400 font-bold">${rec.code}</span>
          <span class="text-slate-500">|</span>
          <span>${escapeHtml(rec.desc)}</span>
          <span class="text-slate-500">|</span>
          <span>${escapeHtml(rec.semester)}</span>
          <span class="text-slate-500">|</span>
          <span class="font-bold ${isPaid ? "text-emerald-400" : "text-amber-400"}">${isPaid ? "Lunas" : "Belum Lunas"}</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <p class="text-[11px] text-slate-400">Nama Mahasiswa</p>
            <p class="font-bold mt-0.5">${escapeHtml(rec.studentName)}</p>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <p class="text-[11px] text-slate-400">NIM / Jatuh Tempo</p>
            <p class="font-bold mt-0.5">${rec.nim} • ${rec.dueDate}</p>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <p class="text-[11px] text-slate-400">Nominal Tagihan</p>
            <p class="text-lg font-extrabold text-brand-600 dark:text-brand-400 mt-0.5">${formatRupiah(rec.amount)}</p>
          </div>
        </div>

        ${isPaid ? `
          <div class="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            <i class="fa-solid fa-circle-check mr-1.5"></i> Tagihan dengan kode ini sudah LUNAS.
          </div>
        ` : `
          <button id="btnPaySppCode" type="button" class="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm transition">
            Bayar Tagihan Ini (${formatRupiah(rec.amount)})
          </button>
        `}
      </div>
    `;

    if (!isPaid) {
      document.getElementById("btnPaySppCode").addEventListener("click", () => {
        openCheckoutModal({
          type: "spp_code",
          sppCode: rec.code,
          category: "SPP",
          title: `${rec.desc} (${rec.semester}) — ${rec.studentName}`,
          target: `Kode ${rec.code}`,
          detail: `NIM ${rec.nim} • ${rec.desc} ${rec.semester}`,
          subtotal: rec.amount,
          adminFee: 0,
          total: rec.amount
        });
      });
    }
  }, 850);
}

// ==================== SECTION 4: PULSA & PAKET DATA ====================
function initPulsaSection() {
  renderProviderGrid();
  renderPulsaProducts();

  const phoneInput = document.getElementById("pulsaPhoneInput");
  const phoneErr = document.getElementById("pulsaPhoneError");
  const badge = document.getElementById("detectedProviderBadge");

  phoneInput.addEventListener("input", () => {
    const clean = phoneInput.value.replace(/\D/g, "");
    phoneInput.value = clean;
    appState.pulsa.phone = clean;

    const detected = detectProviderByPhone(clean);
    if (detected) {
      appState.pulsa.providerId = detected.id;
      renderProviderGrid();
      badge.textContent = `Terdeteksi: ${detected.name}`;
      badge.className = `text-xs font-bold px-2.5 py-0.5 rounded-full ${detected.badge}`;
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }

    if (clean.length > 0) {
      const check = validatePhoneNumber(clean);
      if (!check.valid) {
        phoneErr.textContent = check.message;
        phoneErr.classList.remove("hidden");
      } else if (!detected) {
        phoneErr.textContent = "Prefix nomor HP tidak dikenali oleh 6 provider utama.";
        phoneErr.classList.remove("hidden");
      } else {
        phoneErr.classList.add("hidden");
      }
    } else {
      phoneErr.classList.add("hidden");
    }

    updatePulsaPreview();
  });

  // Switch Pulsa vs Paket Data
  document.querySelectorAll(".pulsa-type-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      appState.pulsa.type = btn.dataset.type;
      appState.pulsa.selectedItem = null;
      syncPulsaTabs();
      renderPulsaProducts();
      updatePulsaPreview();
    });
  });

  // Custom nominal pulsa
  document.getElementById("btnApplyCustomPulsa").addEventListener("click", () => {
    const val = Number(document.getElementById("pulsaCustomInput").value);
    if (!val || val < 5000 || val > 1000000 || val % 1000 !== 0) {
      showToast("Nominal custom harus antara Rp5.000 – Rp1.000.000 (kelipatan Rp1.000).", "error");
      return;
    }
    appState.pulsa.selectedItem = {
      id: `custom-${val}`,
      label: `Pulsa Custom ${formatRupiah(val)}`,
      nominal: val,
      price: val + 1500
    };
    renderPulsaProducts();
    updatePulsaPreview();
    showToast(`Nominal custom ${formatRupiah(val)} diterapkan.`, "info");
  });

  document.getElementById("btnProceedPulsa").addEventListener("click", () => {
    const check = validatePhoneNumber(appState.pulsa.phone);
    if (!check.valid) {
      showToast(check.message, "error");
      return;
    }
    const detected = detectProviderByPhone(appState.pulsa.phone);
    if (!detected) {
      showToast("Prefix nomor HP tidak sesuai dengan provider yang didukung.", "error");
      return;
    }
    if (!appState.pulsa.selectedItem) {
      showToast("Pilih nominal pulsa atau paket data terlebih dahulu.", "error");
      return;
    }

    const item = appState.pulsa.selectedItem;
    openCheckoutModal({
      type: "pulsa",
      category: "Pulsa & Data",
      title: `${item.label} (${detected.name})`,
      target: appState.pulsa.phone,
      detail: `Provider ${detected.name} • Nomor ${appState.pulsa.phone}`,
      subtotal: item.price,
      adminFee: 0,
      total: item.price
    });
  });

  syncPulsaTabs();
}

function syncPulsaTabs() {
  document.querySelectorAll(".pulsa-type-btn").forEach((btn) => {
    const active = btn.dataset.type === appState.pulsa.type;
    btn.classList.toggle("bg-brand-600", active);
    btn.classList.toggle("text-white", active);
    btn.classList.toggle("bg-slate-100", !active);
    btn.classList.toggle("dark:bg-slate-800", !active);
  });
  document.getElementById("pulsaNominalPanel").classList.toggle("hidden", appState.pulsa.type !== "pulsa");
  document.getElementById("pulsaDataPanel").classList.toggle("hidden", appState.pulsa.type !== "data");
}

function renderProviderGrid() {
  const grid = document.getElementById("providerGrid");
  grid.innerHTML = PROVIDERS.map((p) => {
    const selected = appState.pulsa.providerId === p.id;
    return `
      <button type="button" data-provider="${p.id}" class="p-3 rounded-2xl border-2 text-center transition ${
        selected
          ? "border-brand-500 bg-brand-50/70 dark:bg-brand-900/30 shadow-sm"
          : "border-slate-200 dark:border-slate-800 hover:border-slate-300"
      }">
        <div class="w-10 h-10 rounded-xl ${p.color} text-white font-extrabold text-xs flex items-center justify-center mx-auto mb-2">${p.short}</div>
        <p class="text-xs font-bold truncate">${p.name}</p>
      </button>
    `;
  }).join("");

  grid.querySelectorAll("[data-provider]").forEach((btn) => {
    btn.addEventListener("click", () => {
      appState.pulsa.providerId = btn.dataset.provider;
      renderProviderGrid();
      updatePulsaPreview();
    });
  });
}

function renderPulsaProducts() {
  const nomGrid = document.getElementById("pulsaNominalGrid");
  nomGrid.innerHTML = PULSA_NOMINALS.map((item) => {
    const isSel = appState.pulsa.selectedItem && appState.pulsa.selectedItem.nominal === item.nominal;
    return `
      <button type="button" data-nom="${item.nominal}" class="p-4 rounded-2xl border-2 text-left transition ${
        isSel
          ? "border-brand-500 bg-brand-50/70 dark:bg-brand-900/30"
          : "border-slate-200 dark:border-slate-700 hover:border-brand-300"
      }">
        <p class="font-extrabold text-base">${formatRupiah(item.nominal)}</p>
        <p class="text-xs text-slate-500 mt-1">Harga: <strong class="text-brand-600 dark:text-brand-400">${formatRupiah(item.price)}</strong></p>
      </button>
    `;
  }).join("");

  nomGrid.querySelectorAll("[data-nom]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const found = PULSA_NOMINALS.find((x) => x.nominal === Number(btn.dataset.nom));
      appState.pulsa.selectedItem = { ...found };
      document.getElementById("pulsaCustomInput").value = "";
      renderPulsaProducts();
      updatePulsaPreview();
    });
  });

  const dataGrid = document.getElementById("pulsaDataGrid");
  dataGrid.innerHTML = DATA_PACKAGES.map((pkg) => {
    const isSel = appState.pulsa.selectedItem && appState.pulsa.selectedItem.id === pkg.id;
    return `
      <button type="button" data-pkg="${pkg.id}" class="p-4 rounded-2xl border-2 text-left transition ${
        isSel
          ? "border-brand-500 bg-brand-50/70 dark:bg-brand-900/30"
          : "border-slate-200 dark:border-slate-700 hover:border-brand-300"
      }">
        <p class="font-bold text-sm">${pkg.name}</p>
        <p class="text-[11px] text-slate-500 mt-0.5">${pkg.validity}</p>
        <p class="text-sm font-extrabold text-brand-600 dark:text-brand-400 mt-2">${formatRupiah(pkg.price)}</p>
      </button>
    `;
  }).join("");

  dataGrid.querySelectorAll("[data-pkg]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const found = DATA_PACKAGES.find((x) => x.id === btn.dataset.pkg);
      appState.pulsa.selectedItem = { id: found.id, label: found.name, price: found.price };
      renderPulsaProducts();
      updatePulsaPreview();
    });
  });
}

function updatePulsaPreview() {
  const box = document.getElementById("pulsaPreviewContent");
  const btn = document.getElementById("btnProceedPulsa");
  const phone = appState.pulsa.phone;
  const provider = PROVIDERS.find((p) => p.id === appState.pulsa.providerId);
  const item = appState.pulsa.selectedItem;
  const phoneCheck = validatePhoneNumber(phone);
  const detected = detectProviderByPhone(phone);

  if (!phone && !item) {
    box.innerHTML = `<p class="text-slate-400 text-xs text-center py-4">Lengkapi nomor HP dan pilih nominal/paket untuk melihat ringkasan.</p>`;
    btn.disabled = true;
    return;
  }

  box.innerHTML = `
    <div class="flex justify-between"><span class="text-slate-500">Nomor Tujuan</span><span class="font-mono font-bold">${phone || "-"}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">Provider</span><span class="font-bold">${provider ? provider.name : "-"}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">Produk</span><span class="font-bold text-right">${item ? item.label : "-"}</span></div>
    <div class="flex justify-between pt-3 border-t border-dashed border-slate-200 dark:border-slate-700 text-base">
      <span class="font-bold">Total Bayar</span>
      <span class="font-extrabold text-brand-600 dark:text-brand-400">${item ? formatRupiah(item.price) : "Rp 0"}</span>
    </div>
  `;

  btn.disabled = !(phoneCheck.valid && detected && item);
}

// ==================== CHECKOUT MODAL (VA, QRIS 5-MIN, TELLER) ====================
function initCheckoutModal() {
  document.getElementById("btnCancelCheckout").addEventListener("click", closeCheckoutModal);

  // Pilih salah satu dari 3 metode pembayaran
  document.querySelectorAll(".pay-method-card").forEach((card) => {
    card.addEventListener("click", () => selectPaymentMethod(card.dataset.method));
  });

  // Ganti bank VA -> regenerate nomor VA & instruksi
  document.getElementById("vaBankSelect").addEventListener("change", (e) => {
    renderVADetails(e.target.value);
  });

  document.getElementById("btnCopyVA").addEventListener("click", () => {
    copyText(appState.generatedVA, "Nomor VA");
  });

  document.getElementById("btnCopyTeller").addEventListener("click", () => {
    copyText(appState.generatedTellerCode, "Kode Pembayaran");
  });

  document.getElementById("btnRegenQR").addEventListener("click", () => {
    renderQRISDetails();
  });

  document.getElementById("useBalanceToggle").addEventListener("change", updateCheckoutBalanceStatus);

  // Klik "Bayar Sekarang"
  document.getElementById("btnConfirmPay").addEventListener("click", processPayment);
}

function openCheckoutModal(order) {
  appState.pendingOrder = order;
  appState.selectedPayMethod = null;
  stopQrisTimer();

  document.getElementById("checkoutSummaryBox").innerHTML = `
    <div class="flex justify-between"><span class="text-slate-500">Layanan</span><span class="font-bold text-right">${escapeHtml(order.title)}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">Tujuan / ID</span><span class="font-mono font-bold">${escapeHtml(order.target)}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">Subtotal</span><span class="font-semibold">${formatRupiah(order.subtotal)}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">Biaya Admin</span><span class="font-semibold">${formatRupiah(order.adminFee)}</span></div>
  `;
  document.getElementById("checkoutTotalDisplay").textContent = formatRupiah(order.total);

  // Reset payment cards & panels
  document.querySelectorAll(".pay-method-card").forEach((c) => c.classList.remove("selected"));
  document.getElementById("payDetailVA").classList.add("hidden");
  document.getElementById("payDetailQRIS").classList.add("hidden");
  document.getElementById("payDetailTeller").classList.add("hidden");
  document.getElementById("payMethodError").classList.add("hidden");
  document.getElementById("checkoutProcessing").classList.add("hidden");
  document.getElementById("btnConfirmPay").disabled = false;

  document.getElementById("useBalanceToggle").checked = true;
  updateCheckoutBalanceStatus();

  const modal = document.getElementById("checkoutModal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeCheckoutModal() {
  stopQrisTimer();
  const modal = document.getElementById("checkoutModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function updateCheckoutBalanceStatus() {
  if (!appState.pendingOrder) return;
  const useBalance = document.getElementById("useBalanceToggle").checked;
  const enough = appState.balance >= appState.pendingOrder.total;
  document.getElementById("checkoutBalanceInfo").textContent = `Saldo tersedia: ${formatRupiah(appState.balance)}`;
  document.getElementById("checkoutBalanceWarning").classList.toggle("hidden", !(useBalance && !enough));
}

function selectPaymentMethod(method) {
  appState.selectedPayMethod = method;
  document.getElementById("payMethodError").classList.add("hidden");

  document.querySelectorAll(".pay-method-card").forEach((c) => {
    c.classList.toggle("selected", c.dataset.method === method);
  });

  document.getElementById("payDetailVA").classList.toggle("hidden", method !== "va");
  document.getElementById("payDetailQRIS").classList.toggle("hidden", method !== "qris");
  document.getElementById("payDetailTeller").classList.toggle("hidden", method !== "teller");

  stopQrisTimer();
  if (method === "va") {
    renderVADetails(document.getElementById("vaBankSelect").value);
  } else if (method === "qris") {
    renderQRISDetails();
  } else if (method === "teller") {
    renderTellerDetails();
  }
}

function renderVADetails(bankCode) {
  appState.generatedVA = generateVANumber(bankCode);
  document.getElementById("vaNumberDisplay").textContent = appState.generatedVA;
  const cfg = VA_BANK_CONFIG[bankCode] || VA_BANK_CONFIG.BCA;
  document.getElementById("vaInstructionsList").innerHTML = cfg.instructions.map((s) => `<li>${s}</li>`).join("");
}

function renderQRISDetails() {
  stopQrisTimer();
  appState.qrisSecondsLeft = 300; // 5 menit
  document.getElementById("qrisExpiredAlert").classList.add("hidden");

  const qrBox = document.getElementById("qrisCanvasBox");
  qrBox.innerHTML = "";
  const payload = `GASBAYAR-QRIS|${appState.pendingOrder.target}|RP${appState.pendingOrder.total}|${Date.now()}`;

  if (typeof QRCode !== "undefined") {
    new QRCode(qrBox, {
      text: payload,
      width: 164,
      height: 164,
      colorDark: "#0f172a",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M
    });
  } else {
    qrBox.innerHTML = `<div class="w-40 h-40 bg-slate-200 flex items-center justify-center text-xs text-slate-600 rounded-xl">QR Simulasi</div>`;
  }

  const updateTimerText = () => {
    const mins = String(Math.floor(appState.qrisSecondsLeft / 60)).padStart(2, "0");
    const secs = String(appState.qrisSecondsLeft % 60).padStart(2, "0");
    document.getElementById("qrisTimerDisplay").textContent = `${mins}:${secs}`;
  };
  updateTimerText();

  appState.qrisInterval = setInterval(() => {
    appState.qrisSecondsLeft -= 1;
    if (appState.qrisSecondsLeft <= 0) {
      stopQrisTimer();
      document.getElementById("qrisTimerDisplay").textContent = "00:00";
      document.getElementById("qrisExpiredAlert").classList.remove("hidden");
    } else {
      updateTimerText();
    }
  }, 1000);
}

function stopQrisTimer() {
  if (appState.qrisInterval) {
    clearInterval(appState.qrisInterval);
    appState.qrisInterval = null;
  }
}

function renderTellerDetails() {
  appState.generatedTellerCode = generateTellerCode();
  document.getElementById("tellerCodeDisplay").textContent = appState.generatedTellerCode;
  document.getElementById("tellerBranchList").innerHTML = TELLER_BRANCHES.map((b) => `
    <li class="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
      <p class="font-bold text-slate-800 dark:text-slate-100">${b.name}</p>
      <p class="text-[11px] text-slate-500 mt-0.5">${b.address}</p>
    </li>
  `).join("");
}

function processPayment() {
  const order = appState.pendingOrder;
  if (!order) return;

  // Edge Case: Klik bayar tanpa memilih metode pembayaran
  if (!appState.selectedPayMethod) {
    document.getElementById("payMethodError").classList.remove("hidden");
    showToast("Pilih metode pembayaran (VA, QRIS, atau Teller) terlebih dahulu!", "error");
    return;
  }

  // Edge Case: QRIS sudah expired
  if (appState.selectedPayMethod === "qris" && appState.qrisSecondsLeft <= 0) {
    showToast("Kode QRIS sudah kedaluwarsa. Klik 'Buat QR Baru' terlebih dahulu.", "error");
    return;
  }

  // Cek Saldo Simulasi jika toggle aktif
  const useBalance = document.getElementById("useBalanceToggle").checked;
  if (useBalance && appState.balance < order.total) {
    showToast("Saldo simulasi tidak mencukupi. Isi saldo terlebih dahulu atau matikan opsi potong saldo.", "error");
    return;
  }

  // Tampilkan Loading State realistis (1.2 detik)
  const btn = document.getElementById("btnConfirmPay");
  btn.disabled = true;
  document.getElementById("checkoutProcessing").classList.remove("hidden");

  setTimeout(() => {
    // 1. Potong saldo simulasi jika aktif
    if (useBalance) {
      appState.balance -= order.total;
      updateBalanceUI();
    }

    // 2. Tandai tagihan / SPP menjadi LUNAS di state & LocalStorage
    if (order.type === "general_bill") {
      appState.bills[order.billCat][order.billKey].status = "paid";
    } else if (order.type === "spp_nim") {
      const student = appState.bills.sppByNim[order.nim];
      student.installments.forEach((inst) => {
        if (order.installmentIds.includes(inst.id)) inst.status = "paid";
      });
      appState.selectedSppIds = [];
    } else if (order.type === "spp_code") {
      appState.bills.sppByCode[order.sppCode].status = "paid";
    }
    saveStorage(STORAGE_KEYS.BILLS, appState.bills);

    // 3. Susun objek transaksi & simpan ke riwayat
    const methodMap = {
      va: { group: "Virtual Account", label: `Virtual Account (${document.getElementById("vaBankSelect").value})`, code: appState.generatedVA },
      qris: { group: "QRIS", label: "QRIS Nasional", code: "QRIS-INSTANT" },
      teller: { group: "Teller / Kasir", label: "Bayar di Teller / Kasir", code: appState.generatedTellerCode }
    };
    const mInfo = methodMap[appState.selectedPayMethod];

    const tx = {
      id: generateTxId(),
      date: new Date().toISOString(),
      category: order.category,
      title: order.title,
      target: order.target,
      detail: order.detail,
      subtotal: order.subtotal,
      adminFee: order.adminFee,
      total: order.total,
      methodGroup: mInfo.group,
      methodLabel: mInfo.label,
      paymentCode: mInfo.code,
      paidWithBalance: useBalance,
      payerName: appState.user ? appState.user.name : "Tamu Simulasi",
      status: "Berhasil"
    };

    appState.history.unshift(tx);
    saveStorage(STORAGE_KEYS.HISTORY, appState.history);

    // 4. Refresh UI halaman terkait
    closeCheckoutModal();
    renderDashboard();
    if (order.type === "general_bill") selectBillCategory(order.billCat);
    if (order.type === "spp_nim") renderSppInstallmentTable(order.nim);
    if (order.type === "spp_code") document.getElementById("sppKodeResult").innerHTML = "";

    showToast("Pembayaran berhasil! Bukti transaksi telah diterbitkan.", "success");
    openReceiptModal(tx);
  }, 1200);
}

// ==================== RECEIPT MODAL (PRINT & PDF) ====================
function initReceiptModal() {
  document.getElementById("btnCloseReceipt").addEventListener("click", closeReceiptModal);
  document.getElementById("btnPrintReceipt").addEventListener("click", () => window.print());
  document.getElementById("btnDownloadPdf").addEventListener("click", () => {
    if (appState.lastReceiptTx) downloadReceiptPDF(appState.lastReceiptTx);
  });
}

function openReceiptModal(tx) {
  appState.lastReceiptTx = tx;
  document.getElementById("receiptBody").innerHTML = `
    <div class="flex justify-between"><span class="text-slate-500">ID Transaksi</span><span class="font-mono font-bold">${tx.id}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">Waktu</span><span class="font-semibold">${formatDateTime(tx.date)}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">Pembayar</span><span class="font-semibold">${escapeHtml(tx.payerName)}</span></div>
    <hr class="border-dashed border-slate-200 dark:border-slate-700 my-2" />
    <div class="flex justify-between"><span class="text-slate-500">Kategori</span><span class="font-bold">${escapeHtml(tx.category)}</span></div>
    <div class="flex justify-between gap-4"><span class="text-slate-500 shrink-0">Layanan</span><span class="font-semibold text-right">${escapeHtml(tx.title)}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">No. Tujuan / ID</span><span class="font-mono font-bold">${escapeHtml(tx.target)}</span></div>
    <div class="flex justify-between gap-4"><span class="text-slate-500 shrink-0">Metode</span><span class="font-semibold text-right">${escapeHtml(tx.methodLabel)}</span></div>
    ${tx.paymentCode ? `<div class="flex justify-between"><span class="text-slate-500">Ref / VA</span><span class="font-mono font-semibold">${escapeHtml(tx.paymentCode)}</span></div>` : ""}
    <hr class="border-dashed border-slate-200 dark:border-slate-700 my-2" />
    <div class="flex justify-between"><span class="text-slate-500">Subtotal</span><span>${formatRupiah(tx.subtotal)}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">Biaya Admin</span><span>${formatRupiah(tx.adminFee)}</span></div>
    <div class="flex justify-between text-sm font-extrabold pt-1 text-brand-600 dark:text-brand-400">
      <span>TOTAL BAYAR</span><span>${formatRupiah(tx.total)}</span>
    </div>
  `;

  const modal = document.getElementById("receiptModal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeReceiptModal() {
  const modal = document.getElementById("receiptModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

/** Dipanggil dari tombol tabel riwayat / dashboard */
window.openReceiptById = function (txId) {
  const found = appState.history.find((t) => t.id === txId);
  if (found) openReceiptModal(found);
};

// ==================== SECTION 5: RIWAYAT TRANSAKSI & CHART.JS ====================
function initHistorySection() {
  ["historySearch", "historyFilterCat", "historyFilterMethod"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderHistoryTable);
  });

  document.getElementById("btnClearHistory").addEventListener("click", () => {
    if (appState.history.length === 0) {
      showToast("Riwayat transaksi sudah kosong.", "info");
      return;
    }
    openConfirmModal(
      "Hapus Semua Riwayat?",
      "Seluruh catatan histori transaksi yang tersimpan di browser akan dihapus permanen.",
      () => {
        appState.history = [];
        saveStorage(STORAGE_KEYS.HISTORY, []);
        renderHistorySection();
        renderDashboard();
        showToast("Riwayat transaksi berhasil dikosongkan.", "success");
      }
    );
  });
}

function renderHistorySection() {
  const total = appState.history.reduce((s, t) => s + t.total, 0);
  const count = appState.history.length;
  const avg = count > 0 ? Math.round(total / count) : 0;

  document.getElementById("historyTotalSpent").textContent = formatRupiah(total);
  document.getElementById("historySuccessCount").textContent = `${count} Transaksi`;
  document.getElementById("historyAvgTx").textContent = formatRupiah(avg);

  renderHistoryTable();
  renderHistoryChart();
}

function renderHistoryTable() {
  const query = document.getElementById("historySearch").value.trim().toLowerCase();
  const cat = document.getElementById("historyFilterCat").value;
  const method = document.getElementById("historyFilterMethod").value;

  const filtered = appState.history.filter((tx) => {
    const matchQuery = !query || tx.id.toLowerCase().includes(query) || tx.title.toLowerCase().includes(query) || tx.target.toLowerCase().includes(query);
    const matchCat = cat === "all" || tx.category === cat;
    const matchMethod = method === "all" || tx.methodGroup === method;
    return matchQuery && matchCat && matchMethod;
  });

  const tbody = document.getElementById("historyTableBody");
  const empty = document.getElementById("historyEmptyState");

  if (filtered.length === 0) {
    tbody.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");

  tbody.innerHTML = filtered.map((tx) => `
    <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
      <td class="px-5 py-3.5">
        <p class="font-mono font-bold text-xs">${tx.id}</p>
        <p class="text-[11px] text-slate-400">${formatDateTime(tx.date)}</p>
      </td>
      <td class="px-5 py-3.5">
        <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-300 mb-0.5">${escapeHtml(tx.category)}</span>
        <p class="font-semibold text-xs sm:text-sm">${escapeHtml(tx.title)}</p>
        <p class="text-[11px] text-slate-500 font-mono">${escapeHtml(tx.target)}</p>
      </td>
      <td class="px-5 py-3.5 text-xs font-medium">${escapeHtml(tx.methodLabel)}</td>
      <td class="px-5 py-3.5 text-right font-extrabold">${formatRupiah(tx.total)}</td>
      <td class="px-5 py-3.5 text-center">
        <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">${tx.status}</span>
      </td>
      <td class="px-5 py-3.5 text-center">
        <button onclick="openReceiptById('${tx.id}')" class="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-600 hover:text-white text-xs font-bold transition">
          <i class="fa-solid fa-receipt mr-1"></i> Struk
        </button>
      </td>
    </tr>
  `).join("");
}

function renderHistoryChart() {
  const canvas = document.getElementById("expenseChart");
  if (!canvas || typeof Chart === "undefined") return;

  if (expenseChartInstance) {
    expenseChartInstance.destroy();
  }

  const grouped = {};
  appState.history.forEach((tx) => {
    grouped[tx.category] = (grouped[tx.category] || 0) + tx.total;
  });

  const labels = Object.keys(grouped);
  const data = Object.values(grouped);
  const isDark = document.documentElement.classList.contains("dark");

  expenseChartInstance = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: labels.length ? labels : ["Belum Ada Transaksi"],
      datasets: [{
        data: data.length ? data : [1],
        backgroundColor: labels.length
          ? ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"]
          : [isDark ? "#1e293b" : "#e2e8f0"],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "65%",
      plugins: {
        legend: {
          position: "right",
          labels: {
            color: isDark ? "#cbd5e1" : "#334155",
            font: { family: "Plus Jakarta Sans", size: 11, weight: "600" },
            boxWidth: 12
          }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => labels.length ? ` ${ctx.label}: ${formatRupiah(ctx.raw)}` : " Belum ada data"
          }
        }
      }
    }
  });
}

// ==================== SECTION 6: PROFIL & FAKE LOGIN ====================
function initProfileSection() {
  document.getElementById("loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("loginName").value.trim();
    const email = document.getElementById("loginEmail").value.trim();
    if (!name || !email) {
      showToast("Nama dan email wajib diisi.", "error");
      return;
    }
    appState.user = { name, email };
    saveStorage(STORAGE_KEYS.USER, appState.user);
    updateUserUI();
    renderDashboard();
    showToast(`Selamat datang, ${name}!`, "success");
  });

  document.getElementById("btnLogout").addEventListener("click", () => {
    appState.user = null;
    localStorage.removeItem(STORAGE_KEYS.USER);
    updateUserUI();
    renderDashboard();
    showToast("Anda telah keluar dari akun simulasi.", "info");
  });

  document.getElementById("btnResetAllData").addEventListener("click", () => {
    openConfirmModal(
      "Reset Semua Data Demo?",
      "Saldo akan kembali ke Rp 5.000.000, status tagihan & SPP kembali seperti awal, dan riwayat dikosongkan.",
      () => {
        appState.balance = 5000000;
        appState.history = [];
        appState.bills = deepClone(INITIAL_BILL_DATA);
        appState.selectedSppIds = [];
        saveStorage(STORAGE_KEYS.BALANCE, appState.balance);
        saveStorage(STORAGE_KEYS.HISTORY, []);
        saveStorage(STORAGE_KEYS.BILLS, appState.bills);
        updateBalanceUI();
        renderDashboard();
        selectBillCategory(appState.activeBillCategory);
        document.getElementById("sppNimResult").innerHTML = "";
        document.getElementById("sppKodeResult").innerHTML = "";
        showToast("Semua data simulasi telah direset ke kondisi awal.", "success");
      }
    );
  });
}

function updateUserUI() {
  const user = appState.user;
  const initial = user ? user.name.charAt(0).toUpperCase() : "G";

  document.getElementById("sidebarAvatar").textContent = initial;
  document.getElementById("sidebarUserName").textContent = user ? user.name : "Tamu Simulasi";
  document.getElementById("sidebarUserStatus").textContent = user ? user.email : "Klik untuk Login";

  document.getElementById("profileLoggedOutView").classList.toggle("hidden", !!user);
  document.getElementById("profileLoggedInView").classList.toggle("hidden", !user);

  if (user) {
    document.getElementById("profileAvatarDisplay").textContent = initial;
    document.getElementById("profileNameDisplay").textContent = user.name;
    document.getElementById("profileEmailDisplay").textContent = user.email;
    document.getElementById("profileBalanceDisplay").textContent = formatRupiah(appState.balance);
  }
}

// ==================== SECTION 7: BANTUAN / FAQ & REFERENSI DUMMY ====================
function initHelpSection() {
  const faqEl = document.getElementById("faqContainer");
  faqEl.innerHTML = FAQ_ITEMS.map((item) => `
    <details class="group rounded-xl border border-slate-200 dark:border-slate-800 p-4 open:bg-slate-50 dark:open:bg-slate-800/40">
      <summary class="font-bold text-sm cursor-pointer flex items-center justify-between list-none">
        <span>${item.q}</span>
        <i class="fa-solid fa-chevron-down text-xs text-slate-400 group-open:rotate-180 transition"></i>
      </summary>
      <p class="text-xs text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">${item.a}</p>
    </details>
  `).join("");

  const refEl = document.getElementById("dummyReferenceTable");
  refEl.innerHTML = `
    <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
      <p class="font-bold text-brand-600 dark:text-brand-400">Listrik PLN (6 Data)</p>
      <p class="font-mono">512345678901 – 512345678905 (Belum Lunas)</p>
      <p class="font-mono text-emerald-600">512345678906 (Contoh Sudah Lunas)</p>
    </div>
    <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
      <p class="font-bold text-brand-600 dark:text-brand-400">PDAM & Internet</p>
      <p class="font-mono">PDAM: 1002345678, 1002345679, 1002345680</p>
      <p class="font-mono">Internet: 122400889901 – 122400889904</p>
    </div>
    <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
      <p class="font-bold text-brand-600 dark:text-brand-400">Seminar / Event (Alphanumeric)</p>
      <p class="font-mono">SEM2026WEB01, CONF2026AI99, WKSPUIUX2026</p>
    </div>
    <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
      <p class="font-bold text-brand-600 dark:text-brand-400">Biaya Kuliah / SPP (NIM & Kode Tagihan)</p>
      <p class="font-mono">NIM: 231011400001, 231011400002, 231011400003</p>
      <p class="font-mono">Kode: 986248962486438, 986248962486439</p>
    </div>
  `;
}

// ==================== CONFIRM MODAL HELPER ====================
function initConfirmModal() {
  document.getElementById("btnConfirmCancel").addEventListener("click", closeConfirmModal);
  document.getElementById("btnConfirmOk").addEventListener("click", () => {
    if (typeof confirmCallback === "function") confirmCallback();
    closeConfirmModal();
  });
}

function openConfirmModal(title, message, onConfirm) {
  document.getElementById("confirmTitle").textContent = title;
  document.getElementById("confirmMessage").textContent = message;
  confirmCallback = onConfirm;
  const modal = document.getElementById("confirmModal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeConfirmModal() {
  const modal = document.getElementById("confirmModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  confirmCallback = null;
}
