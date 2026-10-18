<?php
/**
 * ==============================================================================
 * PPDB ONLINE - MYSQL DATABASE SETUP & MIGRATION TOOL
 * ==============================================================================
 * Buka di browser: http://localhost/PPDB/backend/setup.php
 * Tool ini mempermudah pembuatan database `ppdb_db` dan eksekusi schema.sql.
 * ==============================================================================
 */

require_once __DIR__ . '/config/database.php';

$action = $_GET['action'] ?? '';
$message = null;
$messageType = 'info';

// Eksekusi Migrasi / Import schema.sql
if ($action === 'migrate') {
    $schemaFile = __DIR__ . '/database/schema.sql';
    if (!file_exists($schemaFile)) {
        $message = "File schema.sql tidak ditemukan di: " . htmlspecialchars($schemaFile);
        $messageType = 'error';
    } else {
        $host = DB_HOST;
        $port = DB_PORT;
        $user = DB_USER;
        $pass = DB_PASS;
        $dbname = DB_NAME;
        $charset = DB_CHARSET;

        try {
            // 1. Hubungkan ke server MySQL
            $pdoRoot = new PDO("mysql:host={$host};port={$port};charset={$charset}", $user, $pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
            ]);

            // 2. Buat database jika belum ada
            $pdoRoot->exec("CREATE DATABASE IF NOT EXISTS `{$dbname}` CHARACTER SET {$charset} COLLATE utf8mb4_unicode_ci");

            // 3. Hubungkan ke database target
            $pdo = new PDO("mysql:host={$host};port={$port};dbname={$dbname};charset={$charset}", $user, $pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
            ]);

            // 4. Baca dan bersihkan perintah SQL
            $sqlContent = file_get_contents($schemaFile);
            
            // Eksekusi SQL multi-query
            $pdo->exec($sqlContent);

            $message = "Database `{$dbname}` dan seluruh tabel berhasil diinisialisasi dengan data real!";
            $messageType = 'success';
        } catch (Throwable $e) {
            $message = "Gagal menjalankan migrasi MySQL: " . $e->getMessage();
            $messageType = 'error';
        }
    }
}

// Cek status MySQL saat ini
$mysqlConnected = false;
$tablesCount = 0;
$studentsCount = 0;
$usersCount = 0;
$errorDetails = null;

try {
    $pdo = getDB();
    $mysqlConnected = true;

    // Hitung tabel
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    $tablesCount = count($tables);

    if (in_array('students', $tables)) {
        $studentsCount = (int)$pdo->query("SELECT COUNT(*) FROM students")->fetchColumn();
    }
    if (in_array('users', $tables)) {
        $usersCount = (int)$pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
    }
} catch (Throwable $e) {
    $errorDetails = $e->getMessage();
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Setup Database MySQL - PPDB Online</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>body { font-family: 'Plus Jakarta Sans', sans-serif; }</style>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen p-4 sm:p-8 flex flex-col justify-center items-center">

    <div class="max-w-2xl w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 sm:p-8">
            <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-2xl backdrop-blur-sm">
                    <i class="fa-solid fa-database"></i>
                </div>
                <div>
                    <h1 class="text-xl sm:text-2xl font-extrabold tracking-tight">Setup Database MySQL PPDB</h1>
                    <p class="text-xs text-blue-100 mt-1">Konfigurasi & Inisialisasi Database Real MySQL (XAMPP / Laragon)</p>
                </div>
            </div>
        </div>

        <div class="p-6 sm:p-8 space-y-6">

            <!-- Alert Notifikasi -->
            <?php if ($message): ?>
                <div class="p-4 rounded-xl border flex items-start gap-3 <?php echo $messageType === 'success' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-rose-50 border-rose-300 text-rose-800'; ?>">
                    <i class="fa-solid <?php echo $messageType === 'success' ? 'fa-circle-check text-emerald-600' : 'fa-circle-exclamation text-rose-600'; ?> mt-0.5 text-base"></i>
                    <div>
                        <h4 class="text-xs font-bold"><?php echo $messageType === 'success' ? 'Berhasil!' : 'Terjadi Kesalahan:'; ?></h4>
                        <p class="text-xs mt-0.5"><?php echo htmlspecialchars($message); ?></p>
                    </div>
                </div>
            <?php endif; ?>

            <!-- Status Kartu Ringkasan -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <span class="block text-[11px] font-bold text-slate-400 uppercase">Status MySQL</span>
                    <div class="flex items-center gap-2 mt-1">
                        <span class="w-2.5 h-2.5 rounded-full <?php echo $mysqlConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'; ?>"></span>
                        <strong class="text-sm font-extrabold <?php echo $mysqlConnected ? 'text-emerald-700' : 'text-rose-700'; ?>">
                            <?php echo $mysqlConnected ? 'Terhubung' : 'Tidak Terhubung'; ?>
                        </strong>
                    </div>
                </div>

                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <span class="block text-[11px] font-bold text-slate-400 uppercase">Jumlah Tabel</span>
                    <strong class="text-sm font-extrabold text-slate-900 mt-1 block">
                        <?php echo $tablesCount; ?> Tabel Terdata
                    </strong>
                </div>

                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <span class="block text-[11px] font-bold text-slate-400 uppercase">Data Siswa Real</span>
                    <strong class="text-sm font-extrabold text-blue-600 mt-1 block">
                        <?php echo $studentsCount; ?> Calon Siswa
                    </strong>
                </div>
            </div>

            <!-- Detail Konfigurasi -->
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
                <h3 class="font-extrabold text-slate-900 flex items-center gap-2">
                    <i class="fa-solid fa-sliders text-blue-600"></i>
                    <span>Parameter Koneksi (backend/config/database.php):</span>
                </h3>
                <div class="grid grid-cols-2 gap-2 text-slate-600 font-mono text-[11px]">
                    <div>Host: <strong><?php echo DB_HOST . ':' . DB_PORT; ?></strong></div>
                    <div>Database: <strong><?php echo DB_NAME; ?></strong></div>
                    <div>User: <strong><?php echo DB_USER; ?></strong></div>
                    <div>Password: <strong><?php echo DB_PASS === '' ? '(kosong / default XAMPP)' : '********'; ?></strong></div>
                </div>
            </div>

            <!-- Tombol Aksi -->
            <div class="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <a href="?action=migrate" onclick="return confirm('Apakah Anda ingin menginisialisasi database ppdb_db dari file schema.sql?')" class="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-blue-500/20">
                    <i class="fa-solid fa-play"></i>
                    <span>Eksekusi / Import `schema.sql` ke MySQL</span>
                </a>

                <a href="../pages/index.html" class="w-full sm:w-auto px-5 py-3 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2">
                    <i class="fa-solid fa-arrow-up-right-from-square"></i>
                    <span>Buka Portal PPDB Online</span>
                </a>
            </div>

            <!-- Akun Pengguna Siap Pakai -->
            <div class="pt-4 border-t border-slate-100 text-xs">
                <h4 class="font-bold text-slate-900 mb-2">Akun Demo yang Siap Digunakan (Setelah Migrasi):</h4>
                <div class="space-y-1.5 font-mono text-[11px] text-slate-600">
                    <div class="p-2 bg-slate-100 rounded-lg flex justify-between items-center">
                        <span><strong>Admin:</strong> admin@ppdb.sch.id</span>
                        <span>Password: <code class="bg-white px-1.5 py-0.5 rounded border border-slate-200">admin123</code></span>
                    </div>
                    <div class="p-2 bg-slate-100 rounded-lg flex justify-between items-center">
                        <span><strong>Siswa:</strong> siswa@ppdb.sch.id (NISN: 0084921049)</span>
                        <span>Password: <code class="bg-white px-1.5 py-0.5 rounded border border-slate-200">siswa123</code></span>
                    </div>
                </div>
            </div>

        </div>
    </div>

</body>
</html>

