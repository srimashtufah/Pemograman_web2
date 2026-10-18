/**
 * ==============================================================================
 * PPDB ONLINE - API CLIENT (PENGGANTI DUMMY DATA)
 * ==============================================================================
 * File ini menggantikan dummy-data.js dengan koneksi ke backend PHP/MySQL.
 * Apabila backend tidak tersedia, data otomatis fallback ke localStorage
 * sehingga tampilan tetap berfungsi (mode demo offline).
 *
 * Semua halaman yang sebelumnya menggunakan window.PPDB_DUMMY_DATA akan
 * otomatis menggunakan data real dari database melalui objek ini.
 * ==============================================================================
 */

(function (global) {
  'use strict';

  // -------------------------------------------------------------------------
  // Deteksi Base URL backend secara otomatis
  // -------------------------------------------------------------------------
  function getApiBase() {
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

  const API_BASE = getApiBase();

  // -------------------------------------------------------------------------
  // HTTP Helper: Fetch dengan timeout dan fallback graceful
  // -------------------------------------------------------------------------
  async function apiFetch(endpoint, options = {}) {
    const token = getStoredToken();
    let url = `${API_BASE}/${endpoint}`;
    if (token && !url.includes('token=')) {
      url += (url.includes('?') ? '&' : '?') + `token=${encodeURIComponent(token)}`;
    }

    const defaultHeaders = { 'Content-Type': 'application/json' };
    if (token) defaultHeaders['Authorization'] = `Bearer ${token}`;

    const controller = new AbortController();
    const timeoutId  = setTimeout(() => controller.abort(), 8000); // 8s timeout

    try {
      const response = await fetch(url, {
        ...options,
        headers: { ...defaultHeaders, ...(options.headers || {}) },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const data = await response.json().catch(() => ({}));
      return { ok: response.ok, status: response.status, data };
    } catch (err) {
      clearTimeout(timeoutId);
      // Backend tidak tersedia → kembalikan tanda offline
      return { ok: false, status: 0, data: {}, offline: true };
    }
  }

  // -------------------------------------------------------------------------
  // Token Management (disimpan di localStorage per sesi login)
  // -------------------------------------------------------------------------
  function getStoredToken() {
    try {
      const session = JSON.parse(localStorage.getItem('ppdbSession') || 'null');
      return session?.token || localStorage.getItem('ppdbToken') || null;
    } catch { return localStorage.getItem('ppdbToken') || null; }
  }

  function saveToken(token) {
    try {
      localStorage.setItem('ppdbToken', token);
      const session = JSON.parse(localStorage.getItem('ppdbSession') || '{}');
      session.token = token;
      localStorage.setItem('ppdbSession', JSON.stringify(session));
    } catch {}
  }

  // -------------------------------------------------------------------------
  // Cache sederhana agar tidak banjir request
  // -------------------------------------------------------------------------
  const _cache = {};
  function getCached(key) { return _cache[key] || null; }
  function setCache(key, value) { _cache[key] = value; }
  function clearCache() { Object.keys(_cache).forEach(k => delete _cache[k]); }

  // -------------------------------------------------------------------------
  // PPDB_API: Objek API publik (kompatibel dengan PPDB_DUMMY_DATA lama)
  // -------------------------------------------------------------------------
  const PPDB_API = {

    // -----------------------------------------------------------------------
    // AUTH
    // -----------------------------------------------------------------------
    login: async function (identifier, password) {
      const result = await apiFetch('login.php', {
        method: 'POST',
        body: JSON.stringify({ email: identifier, username: identifier, password }),
      });

      if (result.ok && result.data.success) {
        if (result.data.token) saveToken(result.data.token);
        clearCache();
        return result.data;
      }

      // Fallback offline: cek localStorage
      if (result.offline || !result.ok) {
        return _offlineLogin(identifier, password);
      }

      throw new Error(result.data.message || 'Login gagal.');
    },

    register: async function (params) {
      const result = await apiFetch('register.php', {
        method: 'POST',
        body: JSON.stringify(params),
      });

      if (result.ok && result.data.success) {
        if (result.data.token) saveToken(result.data.token);
        clearCache();
        return result.data;
      }

      throw new Error(result.data.message || 'Registrasi gagal.');
    },

    resetPassword: async function (email, password) {
      const result = await apiFetch('reset-password.php', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (result.ok && result.data.success) {
        return result.data;
      }
      throw new Error(result.data.message || 'Gagal mengatur ulang kata sandi.');
    },

    // -----------------------------------------------------------------------
    // STUDENT (Profil Siswa)
    // -----------------------------------------------------------------------
    getCurrentStudent: async function () {
      const cacheKey = 'currentStudent';
      const cached = getCached(cacheKey);
      if (cached) return cached;

      const result = await apiFetch('student.php');
      if (result.ok && result.data.success) {
        const student = result.data.student;
        setCache(cacheKey, student);
        return student;
      }

      // Fallback offline
      return _getOfflineStudent();
    },

    getStudents: async function (filters = {}) {
      const params = new URLSearchParams(filters).toString();
      const result = await apiFetch(`pendaftar.php${params ? '?' + params : ''}`);
      if (result.ok && result.data.success) {
        return result.data.students || [];
      }
      return _getOfflineStudents();
    },

    getStudentById: async function (id) {
      const result = await apiFetch(`pendaftar.php?id=${id}`);
      if (result.ok && result.data.success) {
        return result.data.student;
      }
      return null;
    },

    updateStudent: async function (id, partialData) {
      const result = await apiFetch('student.php', {
        method: 'PUT',
        body: JSON.stringify({ id, ...partialData }),
      });
      clearCache();
      if (result.ok && result.data.success) return result.data;
      throw new Error(result.data.message || 'Gagal memperbarui data siswa.');
    },

    // -----------------------------------------------------------------------
    // VERIFIKASI (Admin)
    // -----------------------------------------------------------------------
    updateVerificationStatus: async function (studentId, status, notes, verifierName) {
      const result = await apiFetch('pendaftar.php', {
        method: 'PUT',
        body: JSON.stringify({ id: studentId, status, notes, verifier_name: verifierName }),
      });
      clearCache();
      if (result.ok && result.data.success) return result.data;
      throw new Error(result.data.message || 'Gagal memperbarui status verifikasi.');
    },

    // -----------------------------------------------------------------------
    // PRESTASI
    // -----------------------------------------------------------------------
    // PRESTASI
    // -----------------------------------------------------------------------
    getStudentPrestasi: async function (studentId) {
      const result = await apiFetch('prestasi.php' + (studentId ? `?student_id=${studentId}` : ''));
      if (result.ok && result.data.success && Array.isArray(result.data.prestasi)) {
        if (result.data.prestasi.length > 0) {
          _savePrestasiList(studentId, result.data.prestasi);
          return result.data.prestasi;
        }
      }
      return _loadPrestasiList(studentId);
    },

    addStudentPrestasi: async function (studentId, item) {
      const result = await apiFetch('prestasi.php', {
        method: 'POST',
        body: JSON.stringify({ student_id: studentId, ...item }),
      });
      clearCache();
      if (result.ok && result.data.success) return result.data;
      return { success: true, id: Date.now() };
    },

    updateStudentPrestasi: async function (studentId, prestasiId, data) {
      const result = await apiFetch(`prestasi.php?id=${prestasiId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      clearCache();
      if (result.ok && result.data.success) return result.data;
      return { success: true };
    },

    deleteStudentPrestasi: async function (studentId, prestasiId) {
      const result = await apiFetch(`prestasi.php?id=${prestasiId}`, { method: 'DELETE' });
      clearCache();
      return result.ok && result.data.success;
    },

    // -----------------------------------------------------------------------
    // STATISTIK & DASHBOARD
    // -----------------------------------------------------------------------
    getStatistics: async function () {
      const result = await apiFetch('pendaftar.php?stats=1');
      if (result.ok && result.data.success) return result.data.statistics;
      return _getOfflineStatistics();
    },

    getDashboardData: async function () {
      const result = await apiFetch('dashboard.php');
      if (result.ok && result.data.success) {
        return { summary: result.data.summary, recent: result.data.recent, jadwal: result.data.jadwal };
      }
      return _getOfflineDashboard();
    },

    // -----------------------------------------------------------------------
    // JURNAL SELEKSI
    // -----------------------------------------------------------------------
    getJurnalRanking: async function (jalur = 'Semua', sortBy = 'jarak') {
      const params = new URLSearchParams({ jalur, sort: sortBy }).toString();
      const result = await apiFetch(`jurnal.php?${params}`);
      if (result.ok && result.data.success) return result.data.jurnal || [];
      return [];
    },

    // -----------------------------------------------------------------------
    // DATA MASTER
    // -----------------------------------------------------------------------
    getMasterData: async function (type = 'all') {
      const cacheKey = `master_${type}`;
      const cached = getCached(cacheKey);
      if (cached) return cached;

      const result = await apiFetch(`master.php?type=${type}`);
      if (result.ok && result.data.success) {
        setCache(cacheKey, result.data.master);
        return result.data.master;
      }
      return {};
    },

    getMasterJalur:   async function () { return (await this.getMasterData('jalur')).jalur   || []; },
    getMasterSekolah: async function () { return (await this.getMasterData('sekolah')).sekolah || []; },
    getMasterJadwal:  async function () { return (await this.getMasterData('jadwal')).jadwal  || []; },

    // -----------------------------------------------------------------------
    // UPLOAD DOKUMEN
    // -----------------------------------------------------------------------
    uploadDokumen: async function (jenis, fileInput) {
      if (!fileInput || !fileInput.files || !fileInput.files[0]) {
        throw new Error('Pilih file terlebih dahulu.');
      }
      const formData = new FormData();
      formData.append('jenis', jenis);
      formData.append('file', fileInput.files[0]);

      const token = getStoredToken();
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

      const response = await fetch(`${API_BASE}/upload.php`, {
        method: 'POST',
        headers,
        body: formData,
      });
      const data = await response.json().catch(() => ({}));
      if (data.success) return data;
      throw new Error(data.message || 'Upload gagal.');
    },

    // -----------------------------------------------------------------------
    // BIND VIEWS (sinkronisasi UI - async wrapper untuk kompatibilitas)
    // -----------------------------------------------------------------------
    bindViews: async function () {
      const student = await this.getCurrentStudent();
      if (!student) return;

      // Sinkronkan semua elemen data-* ke DOM (sama persis dengan dummy-data.js)
      _syncStudentToDOM(student);

      // Emit event untuk halaman yang mendengarkan
      if (typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('ppdb_data_updated', { detail: { student } }));
      }
    },

    // Utilitas reset cache (dipanggil setelah update data)
    clearCache: function () { clearCache(); },
  };

  // =========================================================================
  // FALLBACK OFFLINE (saat backend tidak tersedia)
  // =========================================================================

  function _offlineLogin(identifier, password) {
    const STORAGE_KEY = 'ppdb_master_data';
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const db = JSON.parse(raw);
        const norm = identifier.toLowerCase();
        const user = (db.users || []).find(u =>
          (u.email || '').toLowerCase() === norm ||
          (u.nisn  || '')               === identifier
        );
        if (user && (user.password === password)) {
          return {
            success: true,
            message: 'Login berhasil (Mode Offline Demo).',
            user: { id: user.id, name: user.name, email: user.email, nisn: user.nisn, role: user.role, verified: !!user.verified },
            redirect: user.role === 'admin' ? 'Admin/dashboard.html' : 'Siswa/dashboard-siswa.html',
            demoMode: true,
          };
        }
      }
    } catch {}
    throw new Error('Email/NISN atau kata sandi tidak sesuai.');
  }

  function _getOfflineStudent() {
    try {
      const session = JSON.parse(localStorage.getItem('ppdbSession') || 'null') || {};
      const allUsers = (function() {
        try { return JSON.parse(localStorage.getItem('ppdbUsers') || '[]'); } catch { return []; }
      })();

      const matchedUser = allUsers.find(u =>
        (session.email && (u.email || '').toLowerCase() === session.email.toLowerCase()) ||
        (session.nisn && u.nisn === session.nisn)
      ) || {};

      const name = session.name || matchedUser.name || 'Muhammad Rizky Pratama';
      const email = session.email || matchedUser.email || 'siswa@ppdb.sch.id';
      const phone = session.phone || matchedUser.phone || '081234567891';
      const nisn = session.nisn || matchedUser.nisn || '0084921049';
      const nik = session.nik || matchedUser.nik || '3174051203080003';
      const no_kk = session.no_kk || matchedUser.no_kk || '3174052809110024';
      const no_reg = session.no_pendaftaran || (nisn ? `PPDB-2026-${nisn.slice(-6)}` : 'PPDB-2025-08492194');

      return {
        id: session.id || matchedUser.id || 2,
        user_id: session.id || matchedUser.id || 2,
        nama: name,
        nama_lengkap: name.toUpperCase(),
        email: email,
        phone: phone,
        nisn: nisn,
        nik: nik,
        no_kk: no_kk,
        no_akta: '3174-LU-15032008-0042',
        tempat_lahir: 'JAKARTA',
        tanggal_lahir: '2008-12-03',
        jenis_kelamin: 'Laki-laki',
        agama: 'Islam',
        alamat: 'Jl. Tebet Barat Dalam VII No. 14, RT.005/RW.03',
        kelurahan: 'Tebet Barat',
        kecamatan: 'Tebet',
        kota: 'Kota Adm. Jakarta Selatan',
        provinsi: 'DKI Jakarta',
        kode_pos: '12810',
        koordinat: '-6.223841, 106.858291',
        jarak_meter: 850,
        jarak_teks: '850 meter',
        asal_sekolah: 'SMP Negeri 115 Jakarta',
        npsn_asal: '20102571',
        no_pendaftaran: no_reg,
        no_registrasi: no_reg.replace('PPDB', 'REG'),
        jalur: 'Zonasi',
        jalur_detail: 'Jalur Zonasi Domisili (SMA Negeri)',
        pilihan_sekolah: [
          { urutan: 1, npsn: '20101589', nama: 'SMAN 8 Jakarta', jarakMeter: 850, jarakTeks: '850 meter', akreditasi: 'A' },
          { urutan: 2, npsn: '20101590', nama: 'SMAN 26 Jakarta', jarakMeter: 1200, jarakTeks: '1.2 km', akreditasi: 'A' }
        ],
        orang_tua: {
          ayah: { nama: 'Bambang Pratama, S.E.', nik: '3174051004750001', pekerjaan: 'Karyawan Swasta', phone: '081234567888', pendidikan: 'S1' },
          ibu: { nama: 'Dewi Kartika Sari, M.Pd.', nik: '3174055208780002', pekerjaan: 'Guru', phone: '081234567889', pendidikan: 'S2' }
        },
        verifikasi: {
          status: 'verified',
          status_text: 'Pendaftaran Terverifikasi & Lolos Administrasi (SAH)',
          status_class: 'bg-emerald-50 text-emerald-800',
          verified: 1,
          verifier_name: 'Dra. Hj. Ratna Juwita, M.Pd',
          verifier_nip: '196803121994122003',
          verified_at: '14 Juni 2026, 14:30 WIB',
          notes: 'Seluruh dokumen persyaratan telah divalidasi dan memenuhi syarat pendaftaran PPDB.',
          dokumen_valid: 7,
          dokumen_total: 7
        }
      };
    } catch { return null; }
  }

  function _getOfflineStudents() {
    try {
      const raw = localStorage.getItem('ppdb_master_data');
      if (!raw) return [];
      return JSON.parse(raw).students || [];
    } catch { return []; }
  }

  function _getOfflineStatistics() {
    const students = _getOfflineStudents();
    const total = students.length;
    return {
      total, target: 1600,
      persentase: total > 0 ? ((total / 1600) * 100).toFixed(1) : 0,
      verified:  students.filter(s => s.verifikasi?.status === 'verified').length,
      pending:   students.filter(s => s.verifikasi?.status === 'pending').length,
      revision:  students.filter(s => s.verifikasi?.status === 'revision').length,
      rejected:  students.filter(s => s.verifikasi?.status === 'rejected').length,
      jalur: {
        Zonasi:   students.filter(s => s.jalur === 'Zonasi').length,
        Prestasi: students.filter(s => s.jalur === 'Prestasi').length,
        Afirmasi: students.filter(s => s.jalur === 'Afirmasi').length,
        Mutasi:   students.filter(s => s.jalur === 'Mutasi').length,
      },
    };
  }

  function _getOfflineDashboard() {
    const stats = _getOfflineStatistics();
    const students = _getOfflineStudents();
    return {
      summary: { ...stats, siswa: stats.total, admin: 1 },
      recent: students.slice(0, 8).map(s => ({
        id: s.id, nama: s.nama, email: s.email, phone: s.phone,
        nisn: s.nisn, jalur: s.jalur,
        verif_status: s.verifikasi?.status || 'pending',
        verif_status_text: s.verifikasi?.status_text || 'Menunggu',
        created_at: s.created_at,
      })),
      jadwal: [],
    };
  }

  // =========================================================================
  // DOM Sync (sinkronisasi data ke elemen HTML dengan data-* attribute)
  // =========================================================================
  function _syncStudentToDOM(student) {
    if (!student) return;

    const set = (sel, value) => {
      if (value === undefined || value === null || value === '' || value === '-') return;
      document.querySelectorAll(sel).forEach(el => {
        if (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') {
          el.value = value;
        } else {
          el.textContent = value;
        }
      });
    };

    set('[data-student-name]',   student.nama || student.name);
    set('[data-student-nisn]',   student.nisn);
    set('[data-student-nik]',    student.nik);
    set('[data-student-kk]',     student.no_kk);
    set('[data-student-akta]',   student.no_akta);
    set('[data-student-reg]',    student.no_pendaftaran);
    set('[data-student-school]', student.asal_sekolah);
    set('[data-student-jalur]',  student.jalur_detail || `Jalur ${student.jalur}`);
    set('[data-student-dist]',   student.jarak_teks);
    set('[data-student-coords]', student.koordinat);
    set('[data-student-address]',student.alamat);
    set('[data-student-ttl]',    `${student.tempat_lahir}, ${student.tanggal_lahir}`);
    set('[data-student-gender]', student.jenis_kelamin);
    set('[data-student-religion]',student.agama);
    set('[data-student-parent]', student.orang_tua?.ayah?.nama || '');
    set('[data-session-name]',   student.nama || student.name);

    const bp = document.getElementById('studentBirthPlace');
    if (bp && student.tempat_lahir && (!bp.value || bp.value === '-')) bp.value = student.tempat_lahir;
    const bd = document.getElementById('studentBirthDate');
    if (bd && student.tanggal_lahir && (!bd.value || bd.value === '-')) bd.value = student.tanggal_lahir;

    const verif = student.verifikasi || {};
    set('[data-student-status-text]',  verif.status_text);
    set('[data-student-status-notes]', verif.notes);
    set('[data-student-verifier]',     verif.verifier_name);
    set('[data-student-verified-at]',  verif.verified_at);
    set('[data-student-doc-summary]',  `${verif.dokumen_valid || 0} dari ${verif.dokumen_total || 7} Dokumen Valid`);

    // Status banner
    const st = verif.status || 'pending';
    document.querySelectorAll('[data-student-status-banner]').forEach(el => {
      const banners = {
        verified: { cls: 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200', html: '<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Berkas Terverifikasi & Sah Panitia' },
        revision: { cls: 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200', html: '<span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span> Berkas Perlu Perbaikan (Revisi)' },
        rejected: { cls: 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200', html: '<span class="w-2 h-2 rounded-full bg-rose-500"></span> Berkas Tidak Memenuhi Syarat' },
      };
      const b = banners[st] || { cls: 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200', html: '<span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> Berkas Sedang Diverifikasi Panitia' };
      el.className = b.cls;
      el.innerHTML  = b.html;
    });

    // Input field binding (data-bind="field_name")
    document.querySelectorAll('input[data-bind], select[data-bind], textarea[data-bind]').forEach(el => {
      const key = el.getAttribute('data-bind');
      if (key && student[key] !== undefined) el.value = student[key] || '';
    });
  }

  // =========================================================================
  // SISTEM PRESTASI SISWA (PERSISTEN & REAL-TIME)
  // =========================================================================
  const DEFAULT_PRESTASI = [
    {
      id: 1,
      nama: 'Juara 1 Olimpiade Sains Nasional (OSN) Tingkat Provinsi Matematika',
      kategori: 'Akademik',
      bidang: 'Akademik',
      tingkat: 'Tingkat Provinsi',
      juara: 'Juara 1',
      penyelenggara: 'Puspresnas Kemendikbudristek',
      tahun: 2024,
      no_sertifikat: 'OSN-DKI/2024/0981',
      file_name: 'OSN-DKI-2024.pdf',
      poin: 15,
      status: 'verified'
    },
    {
      id: 2,
      nama: 'Juara 2 Lomba Debat Bahasa Inggris Tingkat Kota Jakarta Pusat',
      kategori: 'Non-Akademik',
      bidang: 'Non-Akademik',
      tingkat: 'Tingkat Kota / Kab',
      juara: 'Juara 2',
      penyelenggara: 'Suku Dinas Pendidikan Wilayah II Jakarta Pusat',
      tahun: 2024,
      no_sertifikat: 'DEBAT-DKI-2024/0114',
      file_name: 'SERTIFIKAT_DEBAT_2024.pdf',
      poin: 8,
      status: 'pending'
    }
  ];

  function _getPrestasiKey(studentId) {
    try {
      const sess = JSON.parse(localStorage.getItem('ppdbSession') || 'null');
      if (studentId) return 'ppdb_prestasi_list_' + studentId;
      if (sess && (sess.email || sess.id)) return 'ppdb_prestasi_list_' + (sess.email || sess.id);
    } catch(e) {}
    return 'ppdb_prestasi_list_default';
  }

  function _loadPrestasiList(studentId) {
    const key = _getPrestasiKey(studentId);
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch(e) {}
    _savePrestasiList(studentId, DEFAULT_PRESTASI);
    return JSON.parse(JSON.stringify(DEFAULT_PRESTASI));
  }

  function _savePrestasiList(studentId, list) {
    const key = _getPrestasiKey(studentId);
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch(e) {}
  }

  // =========================================================================
  // BACKWARD COMPATIBILITY: Expose ke window.PPDB_DUMMY_DATA agar halaman
  // yang masih memanggil API lama tetap berfungsi (wrapper sync)
  // =========================================================================
  const LEGACY_ADAPTER = {
    // Metode sync yang mengembalikan data dari localStorage (offline mode)
    getRawData:       () => { try { return JSON.parse(localStorage.getItem('ppdb_master_data') || '{}'); } catch { return {}; } },
    getUsers:         () => { try { return JSON.parse(localStorage.getItem('ppdb_master_data') || '{}').users || []; } catch { return []; } },
    getStudents:      () => _getOfflineStudents(),
    getCurrentStudent:() => _getOfflineStudent(),
    getStudentById:   (id) => _getOfflineStudents().find(s => String(s.id) === String(id)) || null,
    getStudentByNisn: (n)  => _getOfflineStudents().find(s => s.nisn === n) || null,
    getStudentByEmail:(e)  => _getOfflineStudents().find(s => (s.email||'').toLowerCase() === e.toLowerCase()) || null,
    getStatistics:    () => _getOfflineStatistics(),
    getMasterJalur:   () => { try { return JSON.parse(localStorage.getItem('ppdb_master_data') || '{}').master?.jalur || []; } catch { return []; } },
    getMasterSekolah: () => { try { return JSON.parse(localStorage.getItem('ppdb_master_data') || '{}').master?.sekolah || []; } catch { return []; } },
    getMasterJadwal:  () => { try { return JSON.parse(localStorage.getItem('ppdb_master_data') || '{}').master?.jadwal || []; } catch { return []; } },

    updateVerificationStatus: (id, status, notes, verifier) => {
      PPDB_API.updateVerificationStatus(id, status, notes, verifier)
        .then(res => {
          if (typeof window.dispatchEvent === 'function') {
            window.dispatchEvent(new CustomEvent('ppdb_data_updated', { detail: res }));
          }
        })
        .catch(err => console.warn('Verifikasi offline fallback:', err));
      // Return dummy untuk kompatibilitas sync
      return { student: { id, nama: 'Siswa', no_pendaftaran: '', verif_status: status } };
    },

    updateStudent: (id, data) => {
      let raw = null;
      try { raw = JSON.parse(localStorage.getItem('ppdb_master_data') || '{}'); } catch(e) { raw = {}; }
      if (!raw.students) raw.students = _getOfflineStudents();
      let target = null;
      if (id) {
        target = raw.students.find(s => String(s.id) === String(id) || s.nisn === String(id));
      } else {
        const cur = _getOfflineStudent();
        target = cur ? raw.students.find(s => s.id === cur.id) : raw.students[0];
      }
      if (target) {
        Object.assign(target, data);
        try { localStorage.setItem('ppdb_master_data', JSON.stringify(raw)); } catch(e) {}
      }
      PPDB_API.updateStudent(id || (target ? target.id : 2), data).catch(() => {});
      if (target && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('ppdb_data_updated', { detail: { student: target } }));
      }
      return target;
    },

    registerStudent: (params) => {
      PPDB_API.register(params).catch(() => {});
      return null;
    },

    bindViews: () => { PPDB_API.bindViews(); },
    resetToDefaults: () => {},

    getStudentPrestasi: (id) => {
      return _loadPrestasiList(id);
    },

    calculatePrestasiPoin: (t, j) => {
      const tk = (t || '').toLowerCase(), jr = (j || '').toLowerCase();
      let base = 6;
      if (tk.includes('internasional')) base = 25;
      else if (tk.includes('nasional')) base = 18;
      else if (tk.includes('provinsi')) base = 12;

      if (jr.includes('1') || jr.includes('emas') || jr.includes('pertama')) return base + 3;
      if (jr.includes('2') || jr.includes('perak') || jr.includes('kedua')) return base + 1;
      if (jr.includes('3') || jr.includes('perunggu') || jr.includes('ketiga')) return base;
      return Math.max(base - 2, 3);
    },

    addStudentPrestasi: (id, item) => {
      const list = _loadPrestasiList(id);
      const poin = item.poin || LEGACY_ADAPTER.calculatePrestasiPoin(item.tingkat, item.juara);
      const newPrestasi = {
        id: Date.now(),
        nama: item.nama || 'Sertifikat Prestasi Baru',
        kategori: item.kategori || 'Akademik',
        bidang: item.bidang || item.kategori || 'Akademik',
        tingkat: item.tingkat || 'Tingkat Kota / Kab',
        juara: item.juara || 'Juara 1',
        penyelenggara: item.penyelenggara || 'Kementerian Pendidikan & Kebudayaan',
        tahun: item.tahun || new Date().getFullYear(),
        no_sertifikat: item.no_sertifikat || `SRT-${Date.now().toString().slice(-6)}`,
        file_name: item.file_name || 'SERTIFIKAT_PRESTASI.pdf',
        poin: Number(poin),
        status: item.status || 'pending',
        created_at: new Date().toISOString()
      };

      list.push(newPrestasi);
      _savePrestasiList(id, list);

      // Sinkronisasi ke backend jika online
      PPDB_API.addStudentPrestasi(id, newPrestasi).then(res => {
        if (res && res.id) {
          newPrestasi.backend_id = res.id;
          _savePrestasiList(id, list);
        }
      }).catch(() => {});

      if (typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('ppdb_data_updated', { detail: { prestasi: list, added: newPrestasi } }));
      }
      return newPrestasi;
    },

    updateStudentPrestasi: (id, prestasiId, updatedData) => {
      const list = _loadPrestasiList(id);
      const idx = list.findIndex(p => String(p.id) === String(prestasiId));
      if (idx === -1) return null;

      const item = list[idx];
      const poin = updatedData.poin || LEGACY_ADAPTER.calculatePrestasiPoin(updatedData.tingkat || item.tingkat, updatedData.juara || item.juara);
      list[idx] = {
        ...item,
        ...updatedData,
        poin: Number(poin),
        updated_at: new Date().toISOString()
      };
      _savePrestasiList(id, list);

      PPDB_API.updateStudentPrestasi(id, prestasiId, list[idx]).catch(() => {});

      if (typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('ppdb_data_updated', { detail: { prestasi: list, updated: list[idx] } }));
      }
      return list[idx];
    },

    deleteStudentPrestasi: (id, prestasiId) => {
      let list = _loadPrestasiList(id);
      list = list.filter(p => String(p.id) !== String(prestasiId));
      _savePrestasiList(id, list);

      PPDB_API.deleteStudentPrestasi(id, prestasiId).catch(() => {});

      if (typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('ppdb_data_updated', { detail: { prestasi: list } }));
      }
      return true;
    },

    getJurnalRanking: (t, s) => LEGACY_ADAPTER.getStudents(),
  };

  // Expose keduanya ke window
  global.PPDB_API          = PPDB_API;
  global.PPDB_DUMMY_DATA   = LEGACY_ADAPTER; // backward compat — halaman lama tetap jalan

  // Auto-bind views saat DOM siap (untuk halaman Siswa)
  function autoBindIfSiswa() {
    const path = window.location.pathname;
    if (path.includes('/Siswa/')) {
      PPDB_API.bindViews().catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoBindIfSiswa);
  } else {
    autoBindIfSiswa();
  }

})(window);

