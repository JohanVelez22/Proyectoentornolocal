import type { TextosPiezasTerminal } from './es';

export const piezasTerminalId: TextosPiezasTerminal = {
  lista: {
    nombre: 'Utilitas terminal',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta, dan lainnya, beserta integrasi shell, plus efek seru untuk dicoba.',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      'Item tersebut tidak tersedia di sistem ini atau dengan pengelola tersebut.',
    'herramientas.pieza_gestor_ausente':
      '{gestor} tidak ditemukan di komputer ini: instal atau pilih pengelola lain.',
    'herramientas.pieza_requiere_terminal':
      'Ini memerlukan izin (sudo): buka di terminal dengan perintahnya dan jalankan sendiri.',
    'herramientas.pieza_instalacion_fallo': 'Instalasi tidak selesai dengan benar (kode {codigo}).',
    'herramientas.pieza_no_instalada': 'Instal terlebih dahulu untuk mencobanya.',
    'herramientas.pieza_ocupado': 'Instalasi lain sedang berjalan: tunggu hingga selesai.',
  },
  ui: {
    introPersonalizar:
      'Pelengkapan otomatis, ikon saat menampilkan daftar, dan riwayat untuk PowerShell, Zsh, dan Bash. Setiap item diinstal dengan pengelola resmi dan diaktifkan dengan blok bertanda di file konfigurasinya, dengan pratinjau dan cadangan.',
    introUtilidades:
      'Alat baris perintah yang sangat berguna dan beberapa efek seru. Semuanya diinstal dengan pengelola resmi yang memverifikasi integritas; yang memerlukan izin Anda jalankan sendiri di terminal.',
    titulo: 'Pelengkapan otomatis, ikon, dan riwayat',
    destino: 'Lokasi',
    esteEquipo: 'Komputer ini',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'Di Windows, Zsh, Bash, dan efek berjalan di dalam WSL. Instal distribusi dengan alat WSL untuk menggunakannya di sini.',
    usuarioWsl: (usuario: string) => `Pengguna distribusi: ${usuario}`,
    cargando: 'Memeriksa apa yang sudah terinstal…',
    seccionInstalar: 'Instal',
    seccionConfigurar: 'Aktifkan di shell',
    seccionUtilidades: 'Utilitas',
    seccionIntegracion: 'Integrasi shell (opsional)',
    seccionEfectos: 'Efek seru',
    funcionaEn: 'Berjalan di:',
    soloWslChip: 'Windows (hanya WSL)',
    avisoSoloWsl:
      'Di Windows hanya berjalan di dalam WSL: pilih distribusi di “Lokasi” untuk menginstalnya.',
    noDisponible: 'Tidak tersedia di sistem ini.',
    instalado: (version: string) => `Terinstal (versi ${version})`,
    instaladoSinVersion: 'Terinstal',
    noInstalado: 'Belum terinstal',
    instalarCon: (gestor: string) => `Instal dengan ${gestor}`,
    sinGestor: 'Tidak ada pengelola resmi untuk menginstalnya di sini: lihat halaman proyek.',
    paginaOficial: 'Halaman resmi',
    asiSeVe: 'Tampilannya',
    probar: 'Coba',
    probarAyuda: 'Terbuka di terminal terpisah. Untuk keluar, tekan q atau Ctrl+C.',
    probando: 'Terminal dengan efek tersebut telah dibuka.',
    comandoApp: 'Perintah ini akan dijalankan persis seperti ini, tanpa izin administrator:',
    comandoTerminal:
      'Ini memerlukan izin (sudo): terminal akan terbuka dengan perintah ini dan Anda menjalankannya di sana.',
    comandoCopiar: 'Salin dan jalankan sendiri di terminal Anda (aplikasi tidak menjalankannya).',
    acuerdosWinget: (nombre: string, id: string) =>
      `Perjanjian lisensi ${nombre} (${id}) dan sumber winget akan diterima.`,
    comandoExacto: 'Perintah persis yang akan dijalankan:',
    instalarAhora: 'Instal',
    instalando: 'Menginstal…',
    abrirTerminal: 'Buka terminal dengan perintahnya',
    terminalAbierta: 'Terminal dengan perintahnya telah dibuka. Periksa lagi setelah selesai.',
    instaladoOk: 'Instalasi selesai. Buka terminal baru untuk menggunakannya.',
    comprobar: 'Periksa lagi',
    archivo: 'File',
    activo: 'Aktif',
    vistaPrevia: 'Pratinjau',
    quitar: 'Hapus',
    aplicarPoner: 'Aktifkan',
    aplicarQuitar: 'Hapus blok',
    sinCambios: 'Tidak ada perubahan: file sudah seperti ini.',
    aplicado: 'File diperbarui. Buka terminal baru untuk melihatnya.',
    copia: (ruta: string) => `Cadangan file sebelumnya: ${ruta}`,
    modoNoRestaurado: 'Izin file di dalam WSL tidak dapat dikembalikan: periksa dengan ls -l.',
    usa: (nombres: string) => `Memerlukan: ${nombres}`,
    nota: 'WolfCore Dev hanya menulis satu blok di antara penanda “# >>> WolfCore Dev” dan sisanya tetap sama. Menghapusnya mengembalikan file seperti semula.',
    esteEquipoWindows: 'Windows (komputer ini)',
    destinoAyuda: 'Pilih lokasi pemasangan: di Windows ini atau di dalam distribusi Linux WSL.',
    instalarEnWsl: (distro: string) => `Pasang di WSL (${distro})`,
    instalarWslPrimero: 'Pasang WSL terlebih dahulu',
    scriptOficial: 'Skrip resmi',
  },
  piezas: {
    psreadline: 'Prediksi dari riwayat saat Anda mengetik, menu Tab, dan pencarian.',
    terminalIcons: 'Ikon dan warna sesuai jenis file saat menampilkan folder di PowerShell.',
    psfzf: 'Menghubungkan fzf dengan PowerShell: Ctrl+R untuk riwayat dan Ctrl+T untuk file.',
    poshGit: 'Status Git di prompt dan pelengkapan Tab untuk perintah git.',
    completionPredictor:
      'Prediksi dari pelengkapan bawaan PowerShell, di daftar PSReadLine (PowerShell 7.2 atau lebih baru).',
    zsh: 'Shell modern dengan pelengkapan otomatis canggih; dasar dari Oh My Zsh.',
    ohmyzsh: 'Kerangka konfigurasi untuk Zsh dengan tema dan plugin.',
    zshAutosuggestions: 'Menyarankan perintah berwarna abu-abu dari riwayat Anda; terima dengan →.',
    zshSyntaxHighlighting: 'Mewarnai perintah saat Anda mengetik dan menandai kesalahan.',
    bashCompletion: 'Pelengkapan dengan Tab untuk ratusan program di Bash.',
    lsd: 'ls dengan ikon dan warna (alternatif untuk eza).',
    fzf: 'Pencari fuzzy untuk file, riwayat, dan daftar apa pun.',
    zoxide: 'cd yang lebih cerdas: z proyek melompat ke folder yang paling sering Anda gunakan.',
    bat: 'cat dengan penyorotan sintaks dan nomor baris.',
    ripgrep: 'Pencarian teks yang sangat cepat di dalam folder (rg).',
    fd: 'Cari file berdasarkan nama, lebih sederhana dan cepat daripada find.',
    eza: 'ls modern dengan ikon, warna, dan status Git.',
    delta: 'Perbedaan Git yang mudah dibaca, dengan warna dan penyorotan.',
    lazygit: 'Antarmuka Git di terminal yang dioperasikan dengan keyboard.',
    tealdeer: 'tldr: contoh singkat dan praktis untuk setiap perintah.',
    fastfetch: 'Ringkasan sistem dengan logo sistem operasi.',
    btop: 'Pemantau CPU, memori, disk, jaringan, dan proses (btop4win di Windows).',
    atuin:
      'Riwayat dengan pencarian teks lengkap di SQLite; di sini hanya lokal, tanpa sinkronisasi.',
    pipes: 'Pipa warna-warni yang tumbuh di seluruh layar.',
    cbonsai: 'Pohon bonsai yang tumbuh di terminal.',
    asciiquarium: 'Akuarium ASCII beranimasi.',
    ttyClock: 'Jam digital besar di terminal.',
    cmatrix: 'Hujan hijau ala Matrix.',
    lavat: 'Lampu lava beranimasi.',
  },
  integraciones: {
    'ps-autocompletado':
      'Prediksi dalam daftar saat Anda mengetik dan menu Tab (PSReadLine 2.2 atau lebih baru).',
    'ps-historial':
      'Riwayat tanpa duplikat yang langsung disimpan; tombol panah mencari berdasarkan yang sudah diketik.',
    'ps-iconos': 'Memuat Terminal-Icons saat PowerShell dibuka.',
    'ps-git':
      'Memuat posh-git saat PowerShell dibuka (jika memakai Oh My Posh, prompt-nya tetap berlaku).',
    'ps-predictor':
      'Memuat CompletionPredictor dan menyalakan prediksi plugin (hanya PowerShell 7).',
    autocompletado:
      'Zsh: menu pelengkapan dan zsh-autosuggestions. Bash: bash-completion dan Tab yang tidak membedakan huruf besar-kecil.',
    resaltado: 'Memuat zsh-syntax-highlighting (ditempatkan di akhir file).',
    historial:
      'Riwayat besar, dibagikan antarterminal dan tanpa duplikat; tombol panah mencari berdasarkan yang sudah diketik.',
    'iconos-ls': 'ls, ll, dan lt dengan ikon menggunakan eza (atau lsd jika eza tidak ada).',
    fzf: 'Ctrl+R mencari di riwayat dan Ctrl+T di file.',
    zoxide: 'Mengaktifkan perintah z untuk berpindah antarfolder.',
    bat: 'cat menggunakan bat (di Debian dan Ubuntu namanya batcat).',
    delta: 'Git menggunakan delta untuk menampilkan perbedaan (di .gitconfig).',
    atuin:
      'Ctrl+R dengan atuin, hanya lokal: tidak ada yang disinkronkan kecuali Anda membuat akun.',
  },
};
