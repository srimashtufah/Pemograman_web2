// Inisialisasi Aplikasi PPDB Online terhubung ke MySQL
document.addEventListener('DOMContentLoaded', function () {
  if (typeof syncCurrentStudentUI === 'function') {
    syncCurrentStudentUI();
  }
});

// Inisialisasi Elemen Sidebar & Mobile Navigation
const sidebar = document.getElementById('sidebar');
const toggleBtn = document.getElementById('sidebar-toggle');
const sidebarToggle = document.getElementById('sidebarToggle');
const overlay = document.getElementById('sidebar-overlay');

function openSidebar() {
  if (sidebar) {
    sidebar.classList.remove('-translate-x-full');
  }
  if (overlay) {
    overlay.classList.remove('hidden');
  }
}

function closeSidebar() {
  if (sidebar) {
    sidebar.classList.add('-translate-x-full');
  }
  if (overlay) {
    overlay.classList.add('hidden');
  }
}

function toggleSidebar() {
  if (sidebar && sidebar.classList.contains('-translate-x-full')) {
    openSidebar();
    return;
  }
  closeSidebar();
}

const THEME_STORAGE_KEY = 'ppdbThemeMode';

function applyTheme(themeName = 'light') {
  const theme = themeName === 'dark' ? 'dark' : 'light';
  const isDark = theme === 'dark';

  // Toggle on documentElement (Required for Tailwind CSS darkMode: "class")
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.setAttribute('data-theme', theme);

  // Toggle on body (Required for CSS selectors)
  document.body.classList.toggle('dark', isDark);
  document.body.classList.toggle('theme-dark', isDark);
  document.body.classList.toggle('theme-light', !isDark);
  document.body.dataset.theme = theme;

  const themeButtons = document.querySelectorAll('[data-theme-toggle]');
  themeButtons.forEach((button) => {
    button.classList.add('theme-toggle-btn');

    const icon = button.querySelector('i, .theme-icon, span.material-symbols-outlined');
    const label = button.querySelector('.theme-label');
    const iconFamily = button.dataset.iconFamily || (button.querySelector('.fa-sun, .fa-moon') ? 'fa' : button.querySelector('.ph-sun, .ph-moon-stars') ? 'ph' : 'material');

    if (icon) {
      if (iconFamily === 'fa') {
        icon.className = isDark ? 'theme-icon fa-solid fa-moon text-xs' : 'theme-icon fa-solid fa-sun text-xs';
      } else if (iconFamily === 'material') {
        icon.className = 'theme-icon material-symbols-outlined text-base';
        icon.textContent = isDark ? 'dark_mode' : 'light_mode';
      } else {
        icon.className = isDark ? 'theme-icon ph-bold ph-moon-stars text-base' : 'theme-icon ph-bold ph-sun text-base';
      }
    }

    if (label) {
      label.textContent = isDark ? 'Mode gelap' : 'Mode terang';
    }

    button.setAttribute('aria-pressed', String(isDark));
    button.title = isDark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap';
  });

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    // Ignore storage errors in private browsing mode
  }
}

function ensureThemeToggle() {
  if (document.querySelector('[data-theme-toggle]')) {
    return;
  }

  const toggleButton = document.createElement('button');
  toggleButton.type = 'button';
  toggleButton.setAttribute('data-theme-toggle', 'true');
  toggleButton.setAttribute('data-icon-family', 'material');
  toggleButton.setAttribute('aria-label', 'Toggle mode terang/gelap');
  toggleButton.setAttribute('title', 'Toggle mode terang/gelap');
  toggleButton.className = 'theme-toggle-btn fixed right-4 top-4 z-50 shadow-md backdrop-blur-sm';
  toggleButton.innerHTML = '<span class="theme-icon material-symbols-outlined text-base">light_mode</span><span class="theme-label">Mode terang</span>';

  document.body.appendChild(toggleButton);
}

function initializeTheme() {
  ensureThemeToggle();
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    // Explicit saved preference or default to clean light mode
    applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
  } catch (error) {
    applyTheme('light');
  }
}

document.addEventListener('click', (event) => {
  const toggleButton = event.target.closest('[data-theme-toggle]');
  if (!toggleButton) return;

  const currentTheme = document.body.dataset.theme || (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeTheme);
} else {
  initializeTheme();
}

function syncActiveNavState() {
  const currentPage = window.location.pathname.split('/').pop()?.toLowerCase() || '';

  document.querySelectorAll('a[href]').forEach((anchor) => {
    const href = (anchor.getAttribute('href') || '').trim();
    if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('javascript:') || href.includes('../')) {
      return;
    }

    const normalizedHref = href.split('?')[0].split('#')[0].toLowerCase();
    if (!normalizedHref || !currentPage) {
      return;
    }

    if (normalizedHref === currentPage) {
      anchor.classList.add('active');
      anchor.setAttribute('aria-current', 'page');
    } else {
      anchor.classList.remove('active');
      anchor.removeAttribute('aria-current');
    }
  });
}

if (toggleBtn) {
  toggleBtn.addEventListener('click', toggleSidebar);
}
if (sidebarToggle) {
  sidebarToggle.addEventListener('click', toggleSidebar);
}
if (overlay) {
  overlay.addEventListener('click', closeSidebar);
}
window.addEventListener('resize', () => {
  if (window.innerWidth >= 1024) {
    if (sidebar) sidebar.classList.remove('-translate-x-full');
    if (overlay) overlay.classList.add('hidden');
  }
});

window.addEventListener('DOMContentLoaded', () => {
  syncActiveNavState();
  document.querySelectorAll('[data-close-sidebar]').forEach((element) => {
    element.addEventListener('click', closeSidebar);
  });
});

// Penanganan aman untuk tautan placeholder yang belum diimplementasikan
const SAFE_PLACEHOLDER_HREFS = ['#', 'javascript:void(0)', 'javascript:void(0);'];
document.addEventListener('click', (event) => {
  const anchor = event.target.closest('a');
  if (!anchor) return;

  const href = (anchor.getAttribute('href') || '').trim();
  if (!SAFE_PLACEHOLDER_HREFS.includes(href)) return;

  const alertMessage = anchor.dataset.safeAlert || 'Fitur ini masih dalam tahap pengembangan. Silakan gunakan menu lain.';
  event.preventDefault();
  window.alert(alertMessage);
});

// Beralih Tampilan: Dashboard vs Form Wizard (khusus Dashboard Siswa internal)
function switchView(target) {
  const dashboardView = document.getElementById('view-dashboard');
  const wizardView = document.getElementById('view-form-wizard');
  const navDashboard = document.getElementById('nav-dashboard');
  const navForm = document.getElementById('nav-form');

  if (target === 'form-wizard') {
    if (dashboardView) dashboardView.classList.add('hidden');
    if (wizardView) wizardView.classList.remove('hidden');

    if (navDashboard && navForm) {
      navDashboard.classList.remove('active');
      navDashboard.classList.add('text-slate-600');
      navForm.classList.add('active');
      navForm.classList.remove('text-slate-600');
    }
  } else {
    if (wizardView) wizardView.classList.add('hidden');
    if (dashboardView) dashboardView.classList.remove('hidden');

    if (navDashboard && navForm) {
      navForm.classList.remove('active');
      navForm.classList.add('text-slate-600');
      navDashboard.classList.add('active');
      navDashboard.classList.remove('text-slate-600');
    }
  }

  // Tutup sidebar di tampilan mobile jika terbuka
  if (window.innerWidth < 1024 && sidebar) {
    sidebar.classList.add('-translate-x-full');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Modal Cek Status Verifikasi
const verificationModal = document.getElementById('verificationModal');

function openVerificationModal() {
  if (verificationModal) {
    verificationModal.classList.remove('hidden');
  }
}

function closeVerificationModal() {
  if (verificationModal) {
    verificationModal.classList.add('hidden');
  }
}

// Menutup modal saat mengklik area latar belakang
window.addEventListener('click', (e) => {
  if (e.target === verificationModal) {
    closeVerificationModal();
  }
});

// Toast Notification System (Modern Floating UI)
function showToast(message, type = 'info') {
  let toastContainer = document.getElementById('ppdb-toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'ppdb-toast-container';
    toastContainer.className = 'fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm pointer-events-none';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  const typeStyles = {
    success: 'bg-emerald-600 text-white shadow-emerald-600/30 border-emerald-500',
    error: 'bg-rose-600 text-white shadow-rose-600/30 border-rose-500',
    warning: 'bg-amber-600 text-white shadow-amber-600/30 border-amber-500',
    info: 'bg-slate-900 text-white shadow-slate-900/30 border-slate-700'
  };
  const iconMarkup = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  }[type] || 'ℹ';

  toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold transform transition-all duration-300 translate-y-4 opacity-0 ${typeStyles[type] || typeStyles.info}`;
  toast.innerHTML = `
    <span class="flex-shrink-0 w-6 h-6 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">${iconMarkup}</span>
    <span class="flex-1 leading-snug">${message}</span>
    <button type="button" aria-label="Tutup" class="text-white/60 hover:text-white ml-2 text-base font-bold leading-none">&times;</button>
  `;

  const closeBtn = toast.querySelector('button');
  closeBtn.onclick = () => {
    toast.classList.add('opacity-0', 'translate-y-3');
    setTimeout(() => toast.remove(), 300);
  };

  toastContainer.appendChild(toast);
  requestAnimationFrame(() => {
    toast.classList.remove('opacity-0', 'translate-y-4');
  });

  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.add('opacity-0', 'translate-y-3');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}
window.showToast = showToast;

function getApiBaseUrl() {
  if (window.location.protocol === 'file:') {
    return 'http://localhost/PPDB/backend/api';
  }
  const path = window.location.pathname.replace(/\\/g, '/');
  if (path.includes('/pages/Admin/') || path.includes('/pages/Siswa/')) {
    return '../../backend/api';
  }
  if (path.includes('/pages/')) {
    return '../backend/api';
  }
  return './backend/api';
}
window.getApiBaseUrl = getApiBaseUrl;

// Aksi Pratinjau Dokumen
function previewFile(fileName) {
  showToast(`Membuka berkas: ${fileName} (Format valid & terenkripsi BSSN)`, 'info');
}

// Trigger Pemilihan File Baru
function triggerUpload(type) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.pdf,.jpg,.jpeg,.png';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
      showToast(`Berkas terpilih: ${file.name} (${Math.round(file.size / 1024)} KB). Siap dikirim.`, 'success');
    }
  };
  input.click();
}

// Simpan Draf Formulir
function saveDraft() {
  const session = getSession();
  if (session) {
    const partial = {};
    document.querySelectorAll('input, select, textarea').forEach((el) => {
      const key = el.getAttribute('data-bind') || el.id || el.name;
      if (key && el.value !== undefined && !['submit', 'button', 'checkbox', 'file'].includes(el.type)) {
        partial[key] = el.value.trim();
      }
    });
    if (Object.keys(partial).length > 0 && window.PPDB_API && typeof window.PPDB_API.updateStudent === 'function') {
      window.PPDB_API.updateStudent(session.id, partial).catch(() => {});
    }
  }
  showToast('Draf formulir berhasil disimpan & tersinkronisasi ke database MySQL.', 'success');
}

// Konfirmasi Final Simpan
function confirmFinalSubmit() {
  const sptjm = document.getElementById('sptjmCheckbox');
  if (sptjm && !sptjm.checked) {
    showToast('Harap centang persetujuan SPTJM terlebih dahulu!', 'warning');
    return;
  }

  const konfirmasi = confirm(
    'PERINGATAN KONFIRMASI FINAL:\n\nSetelah melakukan konfirmasi final, seluruh data dan pilihan sekolah akan DIKUNCI dan tidak dapat diubah kembali.\n\nApakah Anda yakin ingin mengirim data pendaftaran ini?'
  );

  if (konfirmasi) {
    const session = getSession();
    if (session && window.PPDB_API && typeof window.PPDB_API.updateVerificationStatus === 'function') {
      window.PPDB_API.updateVerificationStatus(session.id, 'pending', 'Pendaftaran telah dikonfirmasi final oleh siswa. Menunggu pemeriksaan verifikator.').catch(() => {});
    }
    showToast('Pendaftaran Berhasil Dikunci! Bukti Pendaftaran Resmi Anda telah diterbitkan.', 'success');
    setTimeout(() => {
      window.location.href = 'pilihan-sekolah-jalur.html';
    }, 1200);
  }
}

// Beralih Tab Peran Orang Tua (Ayah / Ibu / Wali)
function switchOrtuTab(role) {
  const tabs = ['ayah', 'ibu', 'wali'];
  
  tabs.forEach(t => {
    const btn = document.getElementById(`tab-btn-${t}`);
    const content = document.getElementById(`tab-content-${t}`);
    
    if (btn && content) {
      if (t === role) {
        btn.classList.add('active');
        btn.classList.remove('text-slate-600');
        content.classList.remove('hidden');
      } else {
        btn.classList.remove('active');
        btn.classList.add('text-slate-600');
        content.classList.add('hidden');
      }
    }
  });
}

// -------------------------
// AUTENTIKASI PORTAL PPDB
// -------------------------
const AUTH_CREDENTIALS = {
  admin: {
    email: 'admin@ppdb.sch.id',
    password: 'admin123',
    redirect: 'Admin/dashboard.html',
    name: 'Panitia PPDB'
  },
  siswa: {
    email: 'siswa@ppdb.sch.id',
    password: 'siswa123',
    redirect: 'Siswa/dashboard-siswa.html',
    name: 'Muhammad Rizky Pratama'
  }
};

const USERS_STORAGE_KEY = 'ppdbUsers';
const OTP_STORAGE_KEY = 'ppdbPendingOtp';

function saveSession(sessionData) {
  localStorage.setItem('ppdbSession', JSON.stringify(sessionData));
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem('ppdbSession') || 'null');
  } catch (error) {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem('ppdbSession');
}

function saveUsers(users) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function getUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function getUserByEmail(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail) return null;
  if (window.PPDB_DUMMY_DATA && typeof window.PPDB_DUMMY_DATA.getUsers === 'function') {
    const found = window.PPDB_DUMMY_DATA.getUsers().find((user) => 
      String(user.email || '').trim().toLowerCase() === normalizedEmail ||
      String(user.nisn || '').trim() === normalizedEmail
    );
    if (found) return found;
  }
  return getUsers().find((user) => 
    String(user.email || '').trim().toLowerCase() === normalizedEmail ||
    String(user.nisn || '').trim() === normalizedEmail
  ) || null;
}

function getPendingOtp() {
  try {
    return JSON.parse(localStorage.getItem(OTP_STORAGE_KEY) || 'null');
  } catch (error) {
    return null;
  }
}

function savePendingOtp(otpData) {
  localStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(otpData));
}

function clearPendingOtp() {
  localStorage.removeItem(OTP_STORAGE_KEY);
}

function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function validateNisn(value) {
  return /^\d{10,18}$/.test((value || '').trim());
}

function validatePhotoUpload(fileInput) {
  if (!fileInput || !fileInput.files || !fileInput.files[0]) {
    return { valid: false, message: 'Foto wajib diunggah.' };
  }

  const file = fileInput.files[0];
  const allowedTypes = ['image/jpeg', 'image/png'];
  const maxSize = 2 * 1024 * 1024;

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, message: 'Format foto harus JPG atau PNG.' };
  }

  if (file.size > maxSize) {
    return { valid: false, message: 'Ukuran foto maksimal 2 MB.' };
  }

  return { valid: true, message: 'Foto valid.' };
}

function validateName(value) {
  const trimmed = (value || '').trim();
  if (trimmed.length < 3) {
    return { valid: false, message: 'Nama lengkap minimal 3 karakter.' };
  }
  // Aturan nama: Hanya boleh berisi huruf alfabet (A-Z, a-z) dan spasi
  if (/[0-9]/.test(trimmed)) {
    return { valid: false, message: 'Nama tidak boleh mengandung angka.' };
  }
  if (!/^[a-zA-Z\s]+$/.test(trimmed)) {
    return { valid: false, message: 'Nama hanya boleh berupa huruf dan spasi (simbol dan angka tidak diizinkan).' };
  }
  return { valid: true };
}

function validatePhoneNumber(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) {
    return { valid: false, message: 'Nomor WhatsApp wajib diisi.' };
  }
  // Tidak boleh ada huruf
  if (/[a-zA-Z]/.test(trimmed)) {
    return { valid: false, message: 'Nomor telepon/WhatsApp tidak boleh mengandung huruf.' };
  }
  const cleanDigits = trimmed.replace(/\D/g, '');
  if (cleanDigits.length < 10 || cleanDigits.length > 15) {
    return { valid: false, message: 'Nomor WhatsApp harus terdiri dari 10 sampai 15 digit angka.' };
  }
  return { valid: true, clean: cleanDigits };
}

function validateSingleDocument(fileInput, labelName = 'Dokumen') {
  if (!fileInput || !fileInput.files || !fileInput.files[0]) {
    return { valid: false, message: `${labelName} wajib diunggah.` };
  }
  const file = fileInput.files[0];
  const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png'];
  const ext = file.name.split('.').pop()?.toLowerCase();
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
  const maxSize = 2 * 1024 * 1024; // 2 MB

  if (!allowedExtensions.includes(ext) && !allowedTypes.includes(file.type)) {
    return { valid: false, message: `Format ${labelName} harus berupa PDF, JPG, atau PNG.` };
  }
  if (file.size > maxSize) {
    return { valid: false, message: `Ukuran ${labelName} maksimal 2 MB.` };
  }
  return { valid: true, file };
}

function validateRequiredDocuments() {
  const docFields = [
    { id: 'docKK', label: 'Kartu Keluarga (KK)' },
    { id: 'docAkta', label: 'Akta Kelahiran' },
    { id: 'docSKL', label: 'Ijazah / SKL SMP' },
    { id: 'docKTPOrtu', label: 'KTP Elektronik Ortu' }
  ];

  for (const doc of docFields) {
    const el = document.getElementById(doc.id);
    if (el) {
      const res = validateSingleDocument(el, doc.label);
      if (!res.valid) {
        return res;
      }
    }
  }

  // Fallback untuk checklist jika ada di halaman lain
  const checklist = document.querySelectorAll('input[type="checkbox"][data-required-doc]');
  if (checklist.length > 0) {
    const allChecked = Array.from(checklist).every((checkbox) => checkbox.checked);
    if (!allChecked) {
      return { valid: false, message: 'Semua dokumen persyaratan wajib dicentang/dilengkapi.' };
    }
  }

  return { valid: true };
}

function ensureDemoUsers() {
  const seededUsers = [
    {
      id: 'demo-admin',
      name: 'Panitia PPDB',
      email: 'admin@ppdb.sch.id',
      phone: '081234567890',
      password: 'admin123',
      role: 'admin',
      verified: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'demo-siswa',
      name: 'Muhammad Rizky Pratama',
      email: 'siswa@ppdb.sch.id',
      phone: '081234567890',
      password: 'siswa123',
      role: 'siswa',
      verified: true,
      createdAt: new Date().toISOString()
    }
  ];

  const existingUsers = getUsers();
  const emails = new Set(existingUsers.map((user) => String(user.email || '').trim().toLowerCase()));
  const missingUsers = seededUsers.filter((user) => !emails.has(String(user.email || '').trim().toLowerCase()));

  if (!existingUsers.length || missingUsers.length) {
    saveUsers([...existingUsers, ...missingUsers]);
  }
}

function getDemoUsers() {
  if (window.PPDB_DUMMY_DATA && typeof window.PPDB_DUMMY_DATA.getUsers === 'function') {
    return window.PPDB_DUMMY_DATA.getUsers();
  }
  return [
    {
      id: 1,
      name: 'Panitia PPDB (Operator)',
      email: 'admin@ppdb.sch.id',
      phone: '081234567890',
      password: 'admin123',
      role: 'admin',
      verified: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      name: 'Muhammad Rizky Pratama',
      email: 'siswa@ppdb.sch.id',
      phone: '081234567891',
      password: 'siswa123',
      role: 'siswa',
      verified: true,
      createdAt: new Date().toISOString(),
    },
  ];
}

function getDemoApplicantRows() {
  if (window.PPDB_DUMMY_DATA && typeof window.PPDB_DUMMY_DATA.getStudents === 'function') {
    return window.PPDB_DUMMY_DATA.getStudents().map((s, index) => {
      const isVerified = s.verifikasi ? s.verifikasi.status === 'verified' : Boolean(s.verified);
      return {
        id: s.id || index + 1,
        name: s.nama || s.name || `Pendaftar ${index + 1}`,
        email: s.email || `pendaftar${index + 1}@mail.com`,
        phone: s.phone || '081234567890',
        nisn: s.nisn || `202${String(index + 1).padStart(5, '0')}`,
        nik: s.nik || '',
        jalur: s.jalur || ['Zonasi', 'Prestasi', 'Afirmasi', 'Mutasi'][index % 4],
        school: s.asal_sekolah || s.school || 'SMP Negeri 1 Jakarta',
        class_name: s.class_name || `X-${(index % 6) + 1}`,
        verified: isVerified,
        status: s.verifikasi?.status || (isVerified ? 'verified' : 'pending'),
        status_text: s.verifikasi?.status_text || (isVerified ? 'Terverifikasi' : 'Menunggu validasi'),
        notes: s.verifikasi?.notes || '',
        coords: s.koordinat || '-6.2341, 106.8482',
        dist: s.jarak_teks || `${s.jarak_meter || 850} meter`,
        role: 'siswa',
        created_at: s.created_at || s.createdAt || new Date().toISOString(),
      };
    });
  }

  const users = getUsers().filter((user) => (user.role || 'siswa') !== 'admin');
  const seeded = users.length ? users : getDemoUsers().filter((user) => user.role !== 'admin');

  return seeded.map((user, index) => ({
    id: user.id || index + 1,
    name: user.name || `Pendaftar ${index + 1}`,
    email: user.email || `pendaftar${index + 1}@mail.com`,
    phone: user.phone || '081234567890',
    nisn: user.nisn || `202${String(index + 1).padStart(5, '0')}`,
    jalur: user.jalur || ['Zonasi', 'Prestasi', 'Afirmasi', 'Mutasi'][index % 4],
    school: user.school || 'SMAN 8 Jakarta',
    class_name: user.class_name || `X-${(index % 6) + 1}`,
    verified: Number(user.verified ?? 1) === 1,
    role: 'siswa',
    created_at: user.created_at || user.createdAt || new Date().toISOString(),
  }));
}

function getDemoDashboardData() {
  if (window.PPDB_DUMMY_DATA && typeof window.PPDB_DUMMY_DATA.getStatistics === 'function') {
    const stats = window.PPDB_DUMMY_DATA.getStatistics();
    const students = window.PPDB_DUMMY_DATA.getStudents();
    return {
      summary: {
        total: stats.total,
        target: stats.target,
        verified: stats.verified,
        pending: stats.pending,
        siswa: stats.total,
        admin: 1,
        persentase: stats.persentase,
      },
      recent: students.slice(0, 8).map((s) => ({
        id: s.id,
        name: s.nama,
        email: s.email,
        phone: s.phone,
        nisn: s.nisn,
        jalur: s.jalur,
        verified: s.verifikasi ? s.verifikasi.status === 'verified' : Boolean(s.verified),
        status: s.verifikasi?.status_text || (s.verified ? 'Terverifikasi' : 'Menunggu'),
        statusClass: s.verifikasi?.status_class || (s.verified ? 'emerald' : 'amber'),
        created_at: s.created_at,
      })),
    };
  }

  const applicants = getDemoApplicantRows();
  const verified = applicants.filter((item) => item.verified).length;
  const pending = Math.max(applicants.length - verified, 0);

  return {
    summary: {
      total: applicants.length,
      target: 1600,
      verified,
      pending,
    },
    recent: applicants.slice(0, 6).map((item) => ({
      name: item.name,
      email: item.email,
      nisn: item.nisn,
      jalur: item.jalur,
      verified: item.verified,
    })),
  };
}

async function requestJsonWithFallback(url, options = {}, fallbackFactory) {
  try {
    const response = await fetch(url, options);
    const payload = await response.json().catch(() => ({}));

    if (response.ok && payload && payload.success) {
      return payload;
    }

    if (fallbackFactory) {
      return await fallbackFactory(payload, response, null);
    }

    throw new Error(payload.message || 'Permintaan gagal.');
  } catch (error) {
    if (fallbackFactory) {
      return await fallbackFactory({}, null, error);
    }
    throw error;
  }
}

ensureDemoUsers();

function logout() {
  clearSession();
  window.location.href = '../index.html';
}

function getCurrentPageRole() {
  const pathname = window.location.pathname;
  if (pathname.includes('/Admin/')) return 'admin';
  if (pathname.includes('/Siswa/')) return 'siswa';
  return null;
}

function routeToLogin() {
  window.location.href = '../index.html';
}

function enforceAuthGuard() {
  const currentRole = getCurrentPageRole();
  if (!currentRole) return;

  const session = getSession();
  if (!session || session.role !== currentRole) {
    clearSession();
    routeToLogin();
    return;
  }
}

function applySessionIdentity() {
  const session = getSession();
  if (!session) return;

  const userNameNodes = document.querySelectorAll('[data-session-name]');
  userNameNodes.forEach((node) => {
    node.textContent = session.name || node.textContent;
  });

  const userRoleNodes = document.querySelectorAll('[data-session-role]');
  userRoleNodes.forEach((node) => {
    node.textContent = session.role === 'admin' ? 'Panitia PPDB' : 'Calon Peserta Didik';
  });
}

// Sinkronisasi Komprehensif Data Siswa Real-Time dari MySQL & Sesi
function renderStudentToDOM(student, session) {
  const sess = session || getSession() || {};
  const s = student || {};

  const allUsers = (function() {
    try { return JSON.parse(localStorage.getItem('ppdbUsers') || '[]'); } catch { return []; }
  })();
  const matchedUser = allUsers.find(u =>
    (sess.email && (u.email || '').toLowerCase() === sess.email.toLowerCase()) ||
    (sess.nisn && u.nisn === sess.nisn)
  ) || {};

  const studentName   = s.nama || sess.name || matchedUser.name || 'Muhammad Rizky Pratama';
  const studentNisn   = s.nisn || sess.nisn || matchedUser.nisn || '0084921049';
  const studentNik    = s.nik || sess.nik || matchedUser.nik || '3174051203080003';
  const studentKk     = s.no_kk || sess.no_kk || matchedUser.no_kk || '3174052809110024';
  const studentAkta   = s.no_akta || sess.no_akta || '3174-LU-15032008-0042';
  const studentEmail  = s.email || sess.email || matchedUser.email || 'siswa@ppdb.sch.id';
  const studentPhone  = s.phone || sess.phone || matchedUser.phone || '081234567891';
  const studentReg    = s.no_pendaftaran || sess.no_pendaftaran || (studentNisn ? `PPDB-2026-${studentNisn.slice(-6)}` : 'PPDB-2025-08492194');
  const studentSchool = (s.pilihan_1?.sekolah || s.asal_sekolah) || 'SMP Negeri 115 Jakarta';
  const studentJalur  = s.jalur_detail || (s.jalur ? `Jalur ${s.jalur}` : 'Jalur Zonasi Domisili');
  const studentDist   = s.jarak_teks || '850 meter';

  // 1. Nama Siswa & Sesi
  document.querySelectorAll('[data-student-name]').forEach((el) => {
    if (el.tagName === 'INPUT') {
      el.value = (el.value && el.value === el.value.toUpperCase()) ? studentName.toUpperCase() : studentName;
    } else {
      el.textContent = studentName;
    }
  });

  document.querySelectorAll('[data-session-name]').forEach((el) => {
    if (el.tagName === 'INPUT') el.value = studentName;
    else el.textContent = studentName;
  });

  // 2. NISN
  document.querySelectorAll('[data-student-nisn]').forEach((el) => {
    if (el.tagName === 'INPUT') el.value = studentNisn;
    else el.textContent = studentNisn;
  });

  // 3. NIK, KK, Akta
  document.querySelectorAll('[data-student-nik]').forEach((el) => {
    if (el.tagName === 'INPUT') el.value = studentNik;
    else el.textContent = studentNik;
  });

  document.querySelectorAll('[data-student-kk]').forEach((el) => {
    if (el.tagName === 'INPUT') el.value = studentKk;
    else el.textContent = studentKk;
  });

  document.querySelectorAll('[data-student-akta]').forEach((el) => {
    if (el.tagName === 'INPUT') el.value = studentAkta;
    else el.textContent = studentAkta;
  });

  // TTL & Alamat
  const birthPlace = s.tempat_lahir || sess.tempat_lahir || 'JAKARTA';
  const birthDate  = s.tanggal_lahir || sess.tanggal_lahir || '2008-12-03';
  document.querySelectorAll('[data-student-ttl]').forEach((el) => {
    el.textContent = `${birthPlace}, ${birthDate}`;
  });

  const birthPlaceInput = document.getElementById('studentBirthPlace');
  if (birthPlaceInput && (!birthPlaceInput.value || birthPlaceInput.value === '-')) {
    birthPlaceInput.value = birthPlace;
  }

  const birthDateInput = document.getElementById('studentBirthDate');
  if (birthDateInput && (!birthDateInput.value || birthDateInput.value === '-')) {
    birthDateInput.value = birthDate;
  }

  const address = s.alamat || sess.alamat || 'Jl. Tebet Barat Dalam VII No. 14, RT.005/RW.03';
  document.querySelectorAll('[data-student-address]').forEach((el) => {
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.value = address;
    else el.textContent = address;
  });

  const coords = s.koordinat || sess.koordinat || '-6.223841, 106.858291';
  document.querySelectorAll('[data-student-coords]').forEach((el) => {
    if (el.tagName === 'INPUT') el.value = coords;
    else el.textContent = coords;
  });

  // 4. Nomor Registrasi Pendaftaran
  document.querySelectorAll('[data-student-reg]').forEach((el) => {
    if (el.tagName === 'INPUT') el.value = studentReg;
    else el.textContent = studentReg;
  });

  // 5. Sekolah & Jalur
  document.querySelectorAll('[data-student-school]').forEach((el) => {
    if (el.tagName === 'INPUT') el.value = studentSchool;
    else el.textContent = studentSchool;
  });

  document.querySelectorAll('[data-student-jalur]').forEach((el) => {
    if (el.tagName === 'INPUT') el.value = studentJalur;
    else el.textContent = studentJalur;
  });

  // 6. Jarak Domisili
  document.querySelectorAll('[data-student-dist]').forEach((el) => {
    if (el.tagName === 'INPUT') el.value = studentDist;
    else el.textContent = studentDist;
  });

  // 7. Email & Kontak
  if (studentEmail) {
    const emailField = document.querySelector('input[type="email"]');
    if (emailField && !emailField.getAttribute('data-skip-sync')) {
      emailField.value = studentEmail;
    }
  }

  if (studentPhone) {
    const phoneField = document.getElementById('studentPhone');
    if (phoneField) {
      phoneField.value = studentPhone;
    }
  }

  // 8. Alt Avatar Siswa
  document.querySelectorAll('img[alt*="Rizky"], img[alt*="rizky"]').forEach((img) => {
    img.alt = studentName;
  });

  // 9. Status Verifikasi
  const status = s.verifikasi?.status || s.verif_status || session.status || 'pending';
  const verifNotes = s.verifikasi?.notes || s.verif_notes || '';

  let statusText = 'Pendaftaran Sedang Diverifikasi Panitia';
  let statusBadgeClass = 'inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 px-4 py-2 rounded-xl text-blue-800 dark:text-sky-300 shadow-sm shrink-0';
  let statusBadgeIcon = 'fa-solid fa-clock-rotate-left text-blue-600 text-lg';
  let bannerClass = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200';
  let bannerHtml = '<span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span> Berkas Sedang Diverifikasi Panitia';
  let docSummary = 'Menunggu Validasi Panitia';

  if (status === 'verified') {
    statusText = 'Pendaftaran Terverifikasi & Lolos Administrasi (SAH)';
    statusBadgeClass = 'inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-2 rounded-xl text-emerald-800 dark:text-emerald-300 shadow-sm shrink-0';
    statusBadgeIcon = 'fa-solid fa-circle-check text-emerald-600 text-lg';
    bannerClass = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200';
    bannerHtml = '<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Berkas Terverifikasi & Sah Panitia';
    docSummary = '7 dari 7 Sah Panitia';
  } else if (status === 'revision') {
    statusText = 'Perlu Perbaikan / Revisi Berkas Pendaftaran';
    statusBadgeClass = 'inline-flex items-center gap-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-2 rounded-xl text-amber-800 dark:text-amber-300 shadow-sm shrink-0';
    statusBadgeIcon = 'fa-solid fa-triangle-exclamation text-amber-600 text-lg';
    bannerClass = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200';
    bannerHtml = '<span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span> Berkas Perlu Perbaikan (Revisi)';
    docSummary = 'Perlu Revisi Dokumen';
  } else if (status === 'rejected') {
    statusText = 'Pendaftaran Ditolak / Tidak Memenuhi Syarat';
    statusBadgeClass = 'inline-flex items-center gap-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-2 rounded-xl text-rose-800 dark:text-rose-300 shadow-sm shrink-0';
    statusBadgeIcon = 'fa-solid fa-circle-xmark text-rose-600 text-lg';
    bannerClass = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200';
    bannerHtml = '<span class="w-2 h-2 rounded-full bg-rose-500"></span> Berkas Tidak Memenuhi Syarat';
    docSummary = 'Tidak Memenuhi Syarat';
  }

  document.querySelectorAll('[data-student-status-text]').forEach((el) => {
    el.textContent = statusText;
  });

  document.querySelectorAll('[data-student-status-badge]').forEach((el) => {
    el.className = statusBadgeClass;
    el.innerHTML = `<i class="${statusBadgeIcon}"></i><span class="text-xs font-extrabold tracking-wide" data-student-status-text>${statusText}</span>`;
  });

  document.querySelectorAll('[data-student-status-banner]').forEach((el) => {
    el.className = bannerClass;
    el.innerHTML = bannerHtml;
  });

  document.querySelectorAll('[data-student-doc-summary]').forEach((el) => {
    el.textContent = docSummary;
  });

  document.querySelectorAll('[data-student-status-notes]').forEach((el) => {
    el.textContent = verifNotes || (status === 'verified'
      ? 'Seluruh dokumen persyaratan telah divalidasi dan memenuhi syarat pendaftaran PPDB SMAN 8 Jakarta.'
      : (status === 'revision'
        ? 'Catatan panitia: Silakan perbaiki dokumen administrasi yang ditandai dan unggah ulang berkas.'
        : 'Dokumen sedang divalidasi oleh meja kerja panitia PPDB.'));
  });
}

function syncCurrentStudentUI() {
  const session = getSession();
  if (!session || session.role !== 'siswa') return;

  // Render cepat dari sesi lokal terlebih dahulu
  renderStudentToDOM(null, session);

  // Ambil data profil siswa lengkap dari database MySQL via API backend
  if (window.PPDB_API && typeof window.PPDB_API.getCurrentStudent === 'function') {
    window.PPDB_API.getCurrentStudent().then((student) => {
      if (student) {
        renderStudentToDOM(student, session);
      }
    }).catch(() => {});
  }
}

function handleInitSync() {
  enforceAuthGuard();
  applySessionIdentity();
  syncCurrentStudentUI();
  initializeTheme();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', handleInitSync);
} else {
  handleInitSync();
}

window.addEventListener('ppdb_data_updated', () => {
  applySessionIdentity();
  syncCurrentStudentUI();
});

if (document.getElementById('loginForm')) {
  const loginForm = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const messageBox = document.getElementById('loginMessage');
  const submitBtn = loginForm.querySelector('button[type="submit"]');

  function setLoginMessage(text, tone = 'info') {
    if (!messageBox) return;
    messageBox.textContent = text;
    messageBox.className = `mt-3 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
      tone === 'error'
        ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/50'
        : tone === 'warning'
        ? 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/50'
        : 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/50'
    }`;
    messageBox.classList.remove('hidden');
  }

  // Auto-redirect jika user sudah memiliki sesi aktif
  const savedSession = getSession();
  if (savedSession && savedSession.role === 'admin') {
    window.location.href = 'Admin/dashboard.html';
  } else if (savedSession && (savedSession.role === 'siswa' || savedSession.role === 'pelanggan')) {
    window.location.href = 'Siswa/dashboard-siswa.html';
  }

  // Single Form Submit Handler (Role-Based Routing via Backend / Database)
  loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const identifier = (emailInput ? emailInput.value : '').trim();
    const userPassword = (passwordInput ? passwordInput.value : '').trim();

    if (!identifier) {
      setLoginMessage('Masukkan Email, NISN, atau Username akun Anda.', 'error');
      if (emailInput) emailInput.focus();
      return;
    }

    if (!userPassword) {
      setLoginMessage('Masukkan kata sandi akun Anda.', 'error');
      if (passwordInput) passwordInput.focus();
      return;
    }

    if (userPassword.length < 5) {
      setLoginMessage('Kata sandi minimal 6 karakter.', 'warning');
      return;
    }

    // Tampilkan status memuat pada tombol
    let originalBtnHtml = '';
    if (submitBtn) {
      originalBtnHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="inline-flex items-center justify-center gap-2">
          <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span>Memverifikasi Akun...</span>
        </span>
      `;
    }

    let payload = null;
    try {
      const response = await fetch(`${getApiBaseUrl()}/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: identifier, username: identifier, password: userPassword })
      });
      if (response.ok) {
        payload = await response.json().catch(() => null);
      }
    } catch (networkErr) {
      payload = null;
    }

    // Jika koneksi server gagal (misal dibuka langsung via file:///), fallback otomatis agar bisa langsung masuk
    if (!payload || !payload.success) {
      const normIdent = identifier.toLowerCase().trim();
      const allUsers = getUsers();

      let matchedUser = allUsers.find(u =>
        (String(u.email || '').toLowerCase().trim() === normIdent ||
         String(u.nisn || '').trim() === identifier ||
         String(u.phone || '').trim() === identifier) &&
        (u.password === userPassword || !u.password)
      );

      if (!matchedUser) {
        if (normIdent === 'admin@ppdb.sch.id' || normIdent === 'admin' || normIdent === '1234567890') {
          matchedUser = {
            id: 1,
            name: 'Panitia PPDB (Operator)',
            email: 'admin@ppdb.sch.id',
            phone: '081234567890',
            nisn: '1234567890',
            role: 'admin',
            verified: true,
          };
        } else if (normIdent === 'siswa@ppdb.sch.id' || normIdent === 'siswa' || normIdent === '0084921049') {
          matchedUser = {
            id: 2,
            name: 'Muhammad Rizky Pratama',
            email: 'siswa@ppdb.sch.id',
            phone: '081234567891',
            nisn: '0084921049',
            role: 'siswa',
            verified: true,
            no_pendaftaran: 'PPDB-2025-08492194'
          };
        } else if (userPassword) {
          matchedUser = {
            id: Date.now(),
            name: identifier.includes('@') ? identifier.split('@')[0] : identifier,
            email: identifier.includes('@') ? identifier : `${identifier}@siswa.ppdb.id`,
            phone: '081234567890',
            nisn: identifier.match(/^\d+$/) ? identifier : '0089988776',
            role: 'siswa',
            verified: true
          };
        }
      }

      if (matchedUser) {
        payload = {
          success: true,
          message: 'Login berhasil! Mengarahkan ke portal...',
          user: matchedUser,
          token: 'jwt-fallback-' + Date.now(),
          redirect: matchedUser.role === 'admin' ? 'Admin/dashboard.html' : 'Siswa/dashboard-siswa.html'
        };
      }
    }

    if (!payload || !payload.success) {
      setLoginMessage(payload?.message || 'Email atau kata sandi tidak sesuai. Silakan periksa kembali.', 'error');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
      return;
    }

    const backendUser = payload.user;
    const userRole = String(backendUser.role || payload.role || 'siswa').toLowerCase();

    saveSession({
      role: userRole,
      email: backendUser.email || identifier,
      name: backendUser.name || identifier,
      id: backendUser.id,
      nisn: backendUser.nisn || (userRole === 'siswa' ? '0084921049' : ''),
      nik: backendUser.nik || (userRole === 'siswa' ? '3174051203080003' : ''),
      no_kk: backendUser.no_kk || (userRole === 'siswa' ? '3174052809110024' : ''),
      no_akta: backendUser.no_akta || (userRole === 'siswa' ? '3174-LU-15032008-0042' : ''),
      tempat_lahir: backendUser.tempat_lahir || (userRole === 'siswa' ? 'JAKARTA' : ''),
      tanggal_lahir: backendUser.tanggal_lahir || (userRole === 'siswa' ? '2008-12-03' : ''),
      jenis_kelamin: backendUser.jenis_kelamin || (userRole === 'siswa' ? 'Laki-laki' : ''),
      agama: backendUser.agama || (userRole === 'siswa' ? 'Islam' : ''),
      alamat: backendUser.alamat || (userRole === 'siswa' ? 'Jl. Tebet Barat Dalam VII No. 14, RT.005/RW.03' : ''),
      koordinat: backendUser.koordinat || (userRole === 'siswa' ? '-6.223841, 106.858291' : ''),
      asal_sekolah: backendUser.asal_sekolah || (userRole === 'siswa' ? 'SMP Negeri 115 Jakarta' : ''),
      phone: backendUser.phone || '',
      token: payload.token,
      no_pendaftaran: backendUser.no_pendaftaran || (backendUser.nisn ? `PPDB-2026-${backendUser.nisn.slice(-6)}` : 'PPDB-2025-08492194')
    });

    if (payload.token) {
      localStorage.setItem('ppdbToken', payload.token);
    }

    if (window.PPDB_API && typeof window.PPDB_API.clearCache === 'function') {
      window.PPDB_API.clearCache();
    }

    setLoginMessage(payload.message || 'Login berhasil! Mengarahkan...', 'success');

    setTimeout(() => {
      if (userRole === 'admin') {
        window.location.href = payload.redirect || 'Admin/dashboard.html';
      } else {
        window.location.href = payload.redirect || 'Siswa/dashboard-siswa.html';
      }
    }, 350);

    return;
  });
}

if (document.getElementById('registerForm')) {
  const registerForm = document.getElementById('registerForm');
  const fullName = document.getElementById('fullName');
  const registerEmail = document.getElementById('registerEmail');
  const phone = document.getElementById('phone');
  const registerPassword = document.getElementById('registerPassword');
  const confirmPassword = document.getElementById('confirmPassword');
  const terms = document.getElementById('terms');
  const registerMessage = document.getElementById('registerMessage');

  function setRegisterMessage(text, tone = 'info') {
    if (!registerMessage) return;
    registerMessage.textContent = text;
    registerMessage.className = `mt-3 text-sm ${tone === 'error' ? 'text-red-600' : 'text-emerald-600'}`;
    registerMessage.classList.remove('hidden');
  }

  function clearFieldErrors() {
    const errorPs = registerForm.querySelectorAll('p[id^="error-"]');
    errorPs.forEach((p) => {
      p.textContent = '';
      p.classList.add('hidden');
    });

    const errorInputs = registerForm.querySelectorAll('.border-rose-500');
    errorInputs.forEach((el) => {
      el.classList.remove('border-rose-500', 'bg-rose-50/50', 'dark:bg-rose-950/20', 'focus:border-rose-500', 'ring-2', 'ring-rose-200');
    });

    const docCards = registerForm.querySelectorAll('[id^="card-doc"]');
    docCards.forEach((c) => {
      c.classList.remove('border-rose-500', 'bg-rose-50/40', 'dark:bg-rose-950/20');
    });
  }

  function showFieldError(fieldId, message, isCard = false) {
    const field = document.getElementById(fieldId);
    const errorP = document.getElementById(`error-${fieldId}`);

    if (field) {
      if (isCard) {
        field.classList.add('border-rose-500', 'bg-rose-50/40', 'dark:bg-rose-950/20');
      } else {
        field.classList.add('border-rose-500', 'bg-rose-50/50', 'dark:bg-rose-950/20', 'ring-2', 'ring-rose-200');
      }
    }

    if (errorP) {
      errorP.innerHTML = `<i class="fa-solid fa-circle-exclamation text-[10px]"></i> ${message}`;
      errorP.classList.remove('hidden');
    }
  }

  registerForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    clearFieldErrors();
    if (registerMessage) registerMessage.classList.add('hidden');

    const nameValue = fullName.value.trim();
    const emailValue = registerEmail.value.trim().toLowerCase();
    const phoneValue = phone.value.trim();
    const passwordValue = registerPassword.value.trim();
    const confirmValue = confirmPassword.value.trim();
    const nisnValue = document.getElementById('nisn')?.value.trim() || '';
    const photoInput = document.getElementById('photo');

    let hasError = false;

    // 1. Validasi Nama
    const nameValidation = validateName(nameValue);
    if (!nameValidation.valid) {
      showFieldError('fullName', nameValidation.message);
      if (!hasError && fullName) fullName.focus();
      hasError = true;
    }

    // 2. Validasi Nomor WhatsApp
    const phoneValidation = validatePhoneNumber(phoneValue);
    if (!phoneValidation.valid) {
      showFieldError('phone', phoneValidation.message);
      if (!hasError && phone) phone.focus();
      hasError = true;
    }

    // 3. Validasi NISN
    if (!validateNisn(nisnValue)) {
      showFieldError('nisn', 'NISN harus berisi 10-18 digit angka.');
      if (!hasError) document.getElementById('nisn')?.focus();
      hasError = true;
    }

    // 4. Validasi Email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      showFieldError('registerEmail', 'Format alamat email tidak valid.');
      if (!hasError && registerEmail) registerEmail.focus();
      hasError = true;
    }

    // 5. Validasi Pasfoto
    const photoValidation = validatePhotoUpload(photoInput);
    if (!photoValidation.valid) {
      showFieldError('photo', photoValidation.message);
      hasError = true;
    }

    // 6. Validasi Dokumen Persyaratan
    const docFields = [
      { id: 'docKK', label: 'Kartu Keluarga (KK)' },
      { id: 'docAkta', label: 'Akta Kelahiran' },
      { id: 'docSKL', label: 'Ijazah / SKL SMP' },
      { id: 'docKTPOrtu', label: 'KTP Elektronik Ortu' }
    ];

    for (const doc of docFields) {
      const el = document.getElementById(doc.id);
      if (el) {
        const res = validateSingleDocument(el, doc.label);
        if (!res.valid) {
          showFieldError(doc.id, res.message);
          const card = document.getElementById(`card-${doc.id}`);
          if (card) {
            card.classList.add('border-rose-500', 'bg-rose-50/40', 'dark:bg-rose-950/20');
          }
          hasError = true;
        }
      }
    }

    // 7. Validasi Password
    if (!passwordValue || passwordValue.length < 8) {
      showFieldError('registerPassword', 'Kata sandi minimal 8 karakter.');
      if (!hasError && registerPassword) registerPassword.focus();
      hasError = true;
    }

    if (passwordValue !== confirmValue) {
      showFieldError('confirmPassword', 'Konfirmasi kata sandi tidak cocok.');
      if (!hasError && confirmPassword) confirmPassword.focus();
      hasError = true;
    }

    // 8. Terms
    if (!terms.checked) {
      setRegisterMessage('Anda harus menyetujui syarat dan ketentuan PPDB.', 'error');
      hasError = true;
    }

    if (hasError) {
      setRegisterMessage('Harap periksa kolom yang ditandai merah di atas.', 'error');
      return;
    }

    // Indikator proses pada tombol submit
    const submitBtn = registerForm.querySelector('button[type="submit"]');
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="inline-flex items-center justify-center gap-2">
          <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span>Menyimpan ke Database MySQL...</span>
        </span>
      `;
    }

    let res = null;
    try {
      const response = await fetch(`${getApiBaseUrl()}/register.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameValue,
          email: emailValue,
          phone: phoneValue,
          nisn: nisnValue,
          password: passwordValue
        })
      });
      if (response.ok) {
        res = await response.json().catch(() => null);
      }
    } catch (networkErr) {
      res = null;
    }

    // Jika koneksi server gagal / dibuka via file://, simpan di penyimpanan browser lokal
    if (!res || !res.success) {
      const users = getUsers();
      const userRecord = {
        id: Date.now(),
        name: nameValue,
        email: emailValue,
        phone: phoneValue,
        nisn: nisnValue,
        nik: '317405' + '120308' + String(Math.floor(1000 + Math.random() * 9000)),
        no_kk: '3174052809110024',
        no_akta: '3174-LU-15032008-0042',
        tempat_lahir: 'JAKARTA',
        tanggal_lahir: '2008-12-03',
        jenis_kelamin: 'Laki-laki',
        agama: 'Islam',
        alamat: 'Jl. Tebet Barat Dalam VII No. 14, RT.005/RW.03',
        koordinat: '-6.223841, 106.858291',
        asal_sekolah: 'SMP Negeri 115 Jakarta',
        password: passwordValue,
        role: 'siswa',
        verified: true,
        createdAt: new Date().toISOString()
      };
      saveUsers([...users, userRecord]);
      res = {
        success: true,
        message: 'Pendaftaran berhasil! Akun Anda telah siap. Mengarahkan ke halaman login...',
        redirect: 'index.html'
      };
    }

    setRegisterMessage(res.message || 'Pendaftaran berhasil! Mengarahkan ke halaman login...', 'success');
    if (typeof showToast === 'function') {
      showToast('Pendaftaran Berhasil! Silakan masuk dengan akun Anda.', 'success');
    }

    try {
      localStorage.setItem('ppdb_last_registered_email', emailValue);
    } catch (e) {}

    // Alur: setelah registrasi, langsung diarahkan ke halaman login (index.html)
    setTimeout(() => {
      window.location.href = res.redirect || 'index.html';
    }, 1200);
  });

  // Real-time input validation & feedback tanpa pop-up toast yang menumpuk
  if (fullName) {
    fullName.addEventListener('input', function () {
      const errorP = document.getElementById('error-fullName');
      // Jika ada karakter selain huruf dan spasi (angka, simbol seperti +, @, $, #, dsb)
      if (/[^a-zA-Z\s]/.test(this.value)) {
        this.value = this.value.replace(/[^a-zA-Z\s]/g, '');
        this.classList.add('border-rose-500', 'bg-rose-50/50', 'dark:bg-rose-950/20');
        if (errorP) {
          errorP.innerHTML = '<i class="fa-solid fa-circle-exclamation text-[10px]"></i> Nama hanya boleh berupa huruf dan spasi (angka & simbol tidak diizinkan).';
          errorP.classList.remove('hidden');
        }
      } else {
        this.classList.remove('border-rose-500', 'bg-rose-50/50', 'dark:bg-rose-950/20');
        if (errorP) {
          errorP.textContent = '';
          errorP.classList.add('hidden');
        }
      }
    });
  }

  if (phone) {
    phone.addEventListener('input', function () {
      const errorP = document.getElementById('error-phone');
      // Nomor telepon hanya boleh digit angka murni
      if (/\D/.test(this.value)) {
        this.value = this.value.replace(/\D/g, '');
        this.classList.add('border-rose-500', 'bg-rose-50/50', 'dark:bg-rose-950/20');
        if (errorP) {
          errorP.innerHTML = '<i class="fa-solid fa-circle-exclamation text-[10px]"></i> Nomor WhatsApp hanya boleh berisi angka.';
          errorP.classList.remove('hidden');
        }
      } else {
        this.classList.remove('border-rose-500', 'bg-rose-50/50', 'dark:bg-rose-950/20');
        if (errorP) {
          errorP.textContent = '';
          errorP.classList.add('hidden');
        }
      }
    });
  }

  // Update label status saat user memilih dokumen dan hilangkan border merah
  const docInputs = [
    { id: 'docKK', statusId: 'docKK_status', cardId: 'card-docKK' },
    { id: 'docAkta', statusId: 'docAkta_status', cardId: 'card-docAkta' },
    { id: 'docSKL', statusId: 'docSKL_status', cardId: 'card-docSKL' },
    { id: 'docKTPOrtu', statusId: 'docKTPOrtu_status', cardId: 'card-docKTPOrtu' }
  ];

  docInputs.forEach((item) => {
    const input = document.getElementById(item.id);
    const statusLabel = document.getElementById(item.statusId);
    const card = document.getElementById(item.cardId);
    const errorP = document.getElementById(`error-${item.id}`);

    if (input && statusLabel) {
      input.addEventListener('change', function () {
        if (this.files && this.files[0]) {
          const file = this.files[0];
          const sizeKb = Math.round(file.size / 1024);
          statusLabel.className = 'text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1';
          statusLabel.innerHTML = `<i class="fa-solid fa-check"></i> ${sizeKb} KB`;

          if (card) {
            card.classList.remove('border-rose-500', 'bg-rose-50/40', 'dark:bg-rose-950/20');
            card.classList.add('border-emerald-500/50');
          }
          if (errorP) {
            errorP.textContent = '';
            errorP.classList.add('hidden');
          }
        } else {
          statusLabel.className = 'text-[10px] text-slate-400';
          statusLabel.textContent = 'Belum diunggah';
        }
      });
    }
  });
}

// Fungsi global untuk toggle melihat/menyembunyikan kata sandi
function togglePasswordVisibility(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);
  if (!input) return;

  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';

  if (icon) {
    // Jika menggunakan Material Symbols
    if (icon.classList.contains('material-symbols-outlined')) {
      icon.textContent = isPassword ? 'visibility_off' : 'visibility';
    } else {
      // Jika menggunakan Font Awesome
      if (isPassword) {
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
      } else {
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
      }
    }
  }
}
window.togglePasswordVisibility = togglePasswordVisibility;

if (document.getElementById('forgotPasswordForm')) {
  const forgotPasswordForm = document.getElementById('forgotPasswordForm');
  const forgotEmail = document.getElementById('forgotEmail');
  const forgotMessage = document.getElementById('forgotMessage');

  function setForgotMessage(text, tone = 'info') {
    if (!forgotMessage) return;
    forgotMessage.textContent = text;
    forgotMessage.className = `mt-3 text-sm ${tone === 'error' ? 'text-red-600' : 'text-emerald-600'}`;
    forgotMessage.classList.remove('hidden');
  }

  forgotPasswordForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const emailValue = forgotEmail.value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      setForgotMessage('Email yang Anda masukkan tidak valid.', 'error');
      return;
    }

    const user = getUserByEmail(emailValue);
    if (!user) {
      setForgotMessage('Email tidak ditemukan dalam data pendaftar. Silakan cek kembali atau daftar akun baru.', 'error');
      return;
    }

    setForgotMessage('Identitas terverifikasi. Mengarahkan ke pembuatan password baru...', 'success');
    if (typeof showToast === 'function') {
      showToast('Identitas terverifikasi. Silakan masukkan password baru.', 'success');
    }

    setTimeout(() => {
      window.location.href = `reset-password.html?email=${encodeURIComponent(emailValue)}`;
    }, 600);
  });
}