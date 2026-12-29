import type { TextosR21 } from './es';

export const r21Id: TextosR21 = {
  terminal: {
    lista: {
      nombre: 'Rekam terminal',
      descripcion:
        'Rekam yang Anda lakukan di konsol komputer ini, simpan, dan bagikan dengan tautan asciinema.',
    },
    claves: 'rekam konsol tutorial demo tautan bagikan video',
    pestanas: {
      grabar: 'Rekam',
      mias: 'Rekaman saya',
      reproductor: 'Pemutar',
      cuenta: 'Akun',
    },
    consola: 'Konsol',
    titulo: 'Judul (opsional)',
    tituloEjemplo: 'Memasang Laravel langkah demi langkah',
    donde: 'Buka di',
    lugares: { inicio: 'Folder saya', proyecto: 'Sebuah proyek', otra: 'Folder lain' },
    elegirCarpeta: 'Pilih folder…',
    faltaConsola: 'Pilih konsol.',
    faltaProyecto: 'Pilih proyek.',
    faltaCarpeta: 'Pilih folder.',
    faltaNombre: 'Tulis nama.',
    aviso:
      'Semua yang muncul di konsol direkam, termasuk kunci yang ditampilkan. Rekaman tetap di komputer ini: hanya dipublikasikan jika Anda mengeklik “Unggah ke asciinema”.',
    empezar: 'Buka dan rekam',
    abriendo: 'Membuka konsol…',
    grabandoAyuda:
      'Ketik perintah Anda. Saat mengeklik “Berhenti dan simpan”, atau mengetik exit, rekaman tersimpan sendiri.',
    detener: 'Berhenti dan simpan',
    guardando: 'Menyimpan rekaman…',
    guardada: 'Rekaman tersimpan',
    vacia: 'Tidak ada yang disimpan: konsol belum menampilkan teks.',
    reintentar: 'Coba lagi',
    otra: 'Rekam lagi',
    importar: 'Impor .cast',
    abrirCarpeta: 'Buka folder',
    sinGrabaciones: 'Belum ada rekaman. Yang Anda buat di “Rekam” akan muncul di sini.',
    origenes: { local: 'Komputer ini', remota: 'Server', importada: 'Diimpor' },
    exportar: 'Simpan salinan',
    renombrar: 'Ganti nama',
    borrar: 'Hapus',
    borrarTitulo: 'Hapus rekaman ini?',
    borrarTexto: (n) =>
      `“${n}” akan dihapus dari komputer ini. Jika sudah diunggah ke asciinema, di sana tetap terbit.`,
    pegarTexto: (n) =>
      `Anda akan menempel ${n} baris. Setiap ganti baris dapat menjalankan perintah di komputer ini.`,
    guardarEnMias: 'Simpan di Rekaman saya',
    cuentaTexto:
      'Anda bisa merekam dan menyimpan tanpa akun. Tautkan akun jika ingin menerbitkan tautan yang tidak kedaluwarsa dan mengelolanya di asciinema.',
    cuentaPasos: [
      'Klik “Tautkan dengan akun saya”: asciinema terbuka di peramban.',
      'Masuk dengan email Anda; asciinema mengirim tautan, tanpa kata sandi.',
      'Kembali ke sini: yang Anda unggah dari komputer ini akan ada di akun Anda.',
    ],
    cuentaNota:
      'WolfCore Dev tidak melihat email maupun sesi Anda: hanya menyimpan pengenal komputer ini secara terenkripsi. Untuk melepasnya, hapus di pengaturan akun asciinema Anda.',
  },
  voz: {
    lista: {
      nombre: 'Perekam suara',
      descripcion:
        'Rekam suara atau buka audio, potong, hilangkan derau, atur ekualiser, lalu simpan. Semuanya di komputer ini.',
    },
    claves: 'rekam suara audio mikrofon ekualiser potong derau catatan podcast narasi',
    nombreInicial: 'Rekaman saya',
    grabar: 'Rekam',
    detener: 'Berhenti',
    pausar: 'Jeda',
    seguir: 'Lanjutkan',
    abrir: 'Buka audio',
    microfono: 'Mikrofon',
    microfonoSistema: 'Bawaan sistem',
    limpiarAlGrabar: 'Kurangi gema dan derau saat merekam',
    nivel: 'Tingkat mikrofon',
    ayuda: 'Hingga 20 menit. Anda juga bisa menjatuhkan berkas audio di sini.',
    grabandoAyuda: 'Bicaralah saat bilah hijau. Jika memerah, menjauhlah sedikit dari mikrofon.',
    sinPermiso:
      'Sistem tidak mengizinkan penggunaan mikrofon. Aktifkan di pengaturan privasi komputer lalu coba lagi.',
    sinMicrofono: 'Mikrofon tidak ditemukan. Sambungkan satu lalu coba lagi.',
    falloMicrofono: 'Mikrofon tidak dapat dibuka. Pastikan tidak dipakai program lain.',
    falloAudio: 'Berkas itu bukan audio yang dapat dibuka.',
    archivoGrande: 'Berkas melebihi 200 MB.',
    abriendo: 'Membuka audio…',
    limpiando: 'Menghilangkan derau…',
    sinRuido: 'Tidak ditemukan derau latar untuk dihilangkan.',
    onda: 'Bentuk gelombang audio',
    seleccion: 'Bagian terpilih',
    elegido: (a, b) => `Terpilih dari ${a} sampai ${b}`,
    comoElegir: 'Seret di atas gelombang untuk memilih bagian.',
    sinSeleccion: 'Pilih dulu satu bagian gelombang.',
    mientrasGraba: 'Hentikan dulu rekaman.',
    escuchar: 'Dengarkan',
    parar: 'Berhenti',
    recortar: 'Sisakan ini saja',
    quitar: 'Buang ini',
    silenciar: 'Bisukan',
    fundidoEntrada: 'Awal halus',
    fundidoSalida: 'Akhir halus',
    quitarRuido: 'Hilangkan derau latar',
    normalizar: 'Sesuaikan volume',
    deshacer: 'Urungkan',
    rehacer: 'Ulangi',
    nadaQueDeshacer: 'Tidak ada perubahan untuk diurungkan.',
    nadaQueRehacer: 'Tidak ada perubahan untuk diulangi.',
    descartar: 'Buang',
    descartarTitulo: 'Buang audio ini?',
    descartarTexto: 'Yang belum disimpan akan hilang.',
    ecualizador: 'Ekualiser',
    ecualizadorAyuda: 'Geser sambil mendengarkan: yang terdengar itulah yang disimpan.',
    preajuste: 'Gaya',
    propio: 'Sesuai selera',
    preajustes: {
      natural: 'Alami',
      clara: 'Suara jernih',
      podcast: 'Podcast',
      radio: 'Radio',
      calida: 'Hangat',
      telefono: 'Telepon',
    },
    bandas: ['Bas', 'Isi', 'Tengah', 'Kehadiran', 'Kecerahan', 'Udara'],
    cortarGraves: 'Hilangkan hentakan dan dengung',
    nivelar: 'Suara merata',
    volumen: 'Volume',
    nombre: 'Nama berkas',
    formato: 'Format',
    formatoWav: 'WAV: tanpa kehilangan mutu, cocok untuk disunting lagi. Sekitar 6 MB per menit.',
    formatoOgg: 'OGG (Opus): sekitar delapan kali lebih kecil, cocok dikirim lewat obrolan.',
    guardar: 'Simpan…',
    guardado: (ruta) => `Tersimpan di ${ruta}`,
  },
  acciones: {
    pinTitulo: 'Masukkan PIN Anda',
    pinTexto: 'Untuk menyalakan tindakan jarak jauh perlu PIN Anda, di sini juga.',
    pinCampo: 'PIN',
    activar: 'Nyalakan',
  },
  nube: {
    asistente: {
      nubeComo: 'Cara mengunggah',
      nubeDirecta: 'Langsung',
      nubeDirectaAyuda:
        'WolfCore Dev mengunggah tiap cadangan ke cloud dengan akun Anda, tanpa memasang apa pun lagi.',
      nubeApp: 'Dengan aplikasi',
      nubeAppAyuda:
        'WolfCore Dev menaruh tiap cadangan di folder yang disinkronkan aplikasi layanan itu.',
      nubeAppEncontrada: (s: string): string => `Aplikasi ${s} ditemukan`,
      nubeAppFalta: (s: string): string =>
        `Aplikasi ${s} tidak ditemukan di komputer ini. Unduh dari halaman resminya, masuk, lalu cari lagi, atau pilih foldernya.`,
      nubeAppDescargar: (s: string): string => `Unduh ${s}`,
      nubeAppBuscar: 'Cari lagi',
      nubeAppElegir: 'Pilih foldernya…',
      nube: 'Unggah ke cloud',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud, atau Box: langsung dengan akun Anda atau lewat aplikasi desktopnya.',
      nubeServicio: 'Layanan',
      nubeCarpeta: 'Folder di cloud',
      nubePrograma:
        'Untuk mengunggah langsung ke cloud diperlukan rclone, program gratis dan terbuka (sekitar 30 MB). Diunduh dari halaman resminya dan sidik jarinya diperiksa sebelum dipakai.',
      nubeProgramaAlterado: 'Program rclone berubah sejak diunduh dan tidak dipakai. Unduh lagi.',
      nubeInstalar: 'Unduh rclone',
      nubeReinstalar: 'Unduh lagi',
      nubeCuentaLista: (s: string): string => `Akun ${s} terhubung`,
      nubeDesconectar: 'Putuskan',
      nubeCorreo: 'Email akun',
      nubeClave: 'Kata sandi',
      nubeAyudaClave:
        'Diperiksa sebelum disimpan dan dienkripsi oleh sistem. Akun MEGA dengan verifikasi dua langkah tidak bisa dihubungkan dengan cara ini.',
      nubeAyudaNavegador: (s: string): string =>
        `${s} akan terbuka di browser agar Anda masuk dan memberi izin. WolfCore Dev tidak melihat kata sandi Anda; sesi disimpan terenkripsi di komputer ini.`,
      nubeConectar: (s: string): string => `Hubungkan ${s}`,
      nubeCancelar: 'Batal',
      nubeEsperando: 'Selesaikan proses masuk di browser; jendela ini lanjut sendiri setelahnya.',
      nubeFaltaClave: 'Tulis email dan kata sandi.',
      nubeConectada: (s: string): string => `${s} terhubung.`,
      nubeNota:
        'MediaFire dan TeleDrive tidak bisa dipakai: keduanya tidak punya koneksi yang didukung rclone.',
      ningunaDetectada:
        'OneDrive, Google Drive, atau Dropbox tidak ditemukan di komputer ini. Pilih “Cloud dengan akun Anda”, folder lain, atau penyimpanan S3.',
    },
    descripcion:
      'Cadangan proyek, basis data WolfCore Dev, dan pengaturan Anda di folder tersinkron, langsung di cloud Anda (Google Drive, OneDrive, Dropbox, MEGA, pCloud, atau Box), atau di penyimpanan yang kompatibel S3. Tidak pernah berisi .env, kunci, atau node_modules.',
  },
  portapapeles: {
    lista: {
      nombre: 'Papan klip',
      descripcion:
        'Riwayat yang Anda salin (teks dan gambar) untuk ditempel lagi dengan pintasan, di Windows, Linux, dan macOS.',
    },
    nombre: 'Papan klip',
    cerrar: 'Tutup',
    contador: (n: number): string => `${n} dari 15`,
    inactivo: 'Riwayat mati. Nyalakan di Alat › Papan klip.',
    vacio: 'Belum ada apa-apa. Salin teks atau gambar dan akan muncul di sini.',
    imagen: (a: number, b: number): string => `Gambar ${a} × ${b}`,
    eliminar: 'Hapus',
    arrastrar: 'Seret untuk mengubah urutan (di jendela kecil juga Alt+↑ dan Alt+↓)',
    pie: (p: string): string => `Pilih dengan panah dan Enter: tersalin, lalu tempel dengan ${p}.`,
    activar: 'Simpan yang saya salin',
    activarAyuda: (n: number, a: string): string =>
      `Menyimpan ${n} teks dan gambar terakhir yang Anda salin di program apa pun. Buka dengan ${a} lalu pilih satu untuk ditempel lagi.`,
    atajoOcupado: (a: string): string =>
      `${a} sudah dipakai program lain: buka riwayat dengan tombol di sini.`,
    noPersistente: 'Enkripsi sistem tidak tersedia: riwayat terhapus saat WolfCore Dev ditutup.',
    privacidad:
      'Disimpan terenkripsi di komputer ini dan tidak pernah keluar. Yang ditandai tersembunyi oleh pengelola kata sandi tidak disimpan.',
    abrirVentana: 'Buka jendela kecil',
    copiar: 'Salin',
    copiado: (p: string): string => `Tersalin. Tempel dengan ${p}.`,
    vaciar: 'Kosongkan semua',
    vaciarTitulo: 'Kosongkan riwayat?',
    vaciarTexto: 'Seluruh riwayat tersimpan dihapus. Yang sedang tersalin tetap di papan klip.',
    caracteres: (n: number): string => `${n} karakter`,
  },
  certificadosVista: {
    descripcion: 'Gembok https:// di proyek Anda: apa itu, gunanya, dan di mana dipercaya.',
    queEsTitulo: 'Apa ini?',
    queEs:
      'Saat HTTPS aktif, WolfCore Dev membuat otoritas sertifikatnya sendiri di komputer ini dan menandatangani sertifikat setiap proyek, misalnya toko.test. Browser hanya menampilkan gembok jika mempercayai otoritas itu.',
    porQueTitulo: 'Untuk apa?',
    porQue:
      'Tanpa kepercayaan itu muncul “Koneksi Anda tidak pribadi” dan hal yang butuh HTTPS berhenti bekerja: login Google, cookie aman, kamera, notifikasi, atau pembayaran uji.',
    seguroTitulo: 'Apakah aman?',
    seguro:
      'Ya. Otoritas hanya ada di komputer ini, kunci privatnya tidak pernah keluar dan hanya menandatangani domain lokal. Anda bisa menghapusnya kapan saja di Pengaturan.',
    dondeTitulo: 'Di mana dipercaya?',
    donde:
      'Sistem (dan juga Chrome serta Edge) mempercayainya saat dibuat. Firefox, Node.js, dan Python memakai daftar sendiri: aktifkan di sini hanya jika proyek Anda memakainya.',
    falta:
      'Gembok belum berfungsi: sistem masih harus mempercayai otoritas WolfCore Dev. Saat diaktifkan, sistem akan meminta konfirmasi.',
    activar: 'Aktifkan sertifikat',
    listo: 'Otoritas sudah dibuat dan sistem mempercayainya.',
    revisar: 'Periksa dengan Doctor',
  },
  letsEncrypt: {
    titulo: 'Sertifikat untuk domain Anda sendiri (Let’s Encrypt)',
    descripcion:
      'Jika Anda punya domain internet, dapatkan di sini sertifikat wildcard asli *.domainanda dari Let’s Encrypt, berlaku di semua peramban, lewat cara manual (tanpa memberikan kunci penyedia DNS Anda).',
    queEs:
      'Otoritas lokal di atas untuk domain .test di komputer ini. Domain internet asli memerlukan sertifikat dari otoritas publik seperti Let’s Encrypt.',
    comodinNota:
      'Diminta wildcard *.domainanda (dan domainanda sendiri), sehingga satu sertifikat mencakup semua subdomain Anda.',
    pruebas: 'Lingkungan uji (disarankan untuk pertama kali)',
    pruebasNota:
      'Lingkungan uji Let’s Encrypt tidak punya batas, tetapi peramban tidak memercayai sertifikatnya. Gunakan untuk berlatih dan matikan untuk sertifikat final.',
    dominio: 'Domain Anda',
    pedir: 'Minta sertifikat',
    aceptoTerminos: 'Saya menerima ketentuan Let’s Encrypt',
    verTerminos: 'Baca ketentuan',
    paso1: 'Langkah 1: buat catatan ini di DNS domain Anda',
    paso1Nota:
      'Buka panel tempat Anda mengelola domain dan buat catatan TXT yang ditunjukkan. Perambatannya bisa beberapa menit.',
    nombre: 'Nama',
    valor: 'Nilai',
    paso2: 'Langkah 2: periksa dan terbitkan',
    paso2Nota:
      'Setelah catatan dibuat di DNS Anda, klik agar Let’s Encrypt memeriksanya dan menerbitkan sertifikat.',
    emitir: 'Periksa dan terbitkan',
    emitido: 'Sertifikat diterbitkan dan disimpan di komputer ini.',
    guardados: 'Sertifikat tersimpan',
    sinGuardados: 'Belum ada sertifikat Let’s Encrypt.',
    caducado: 'Kedaluwarsa',
    renovarPronto: 'Segera perbarui',
    vencePronto: (dias: number) => `Kedaluwarsa dalam ${dias} hari — perbarui sekarang`,
    borrarConfirma:
      'Hapus salinan tersimpan sertifikat ini? Tidak memengaruhi domain Anda maupun Let’s Encrypt; hanya menghapus salinan di komputer ini.',
    claveNota: 'Kunci privat sertifikat disimpan di komputer ini dan tidak pernah keluar.',
    guiaTitulo: 'Cara kerjanya',
    guia1:
      'Anda perlu domain internet sendiri (misalnya domainku.com) dan akses ke panel tempat DNS-nya dikelola.',
    guia2:
      'WolfCore Dev meminta sertifikat ke Let’s Encrypt dan menampilkan catatan TXT «_acme-challenge» yang Anda buat di DNS; begitulah Let’s Encrypt memeriksa bahwa domain itu milik Anda.',
    guia3:
      'Setelah diperiksa, ia menerbitkan sertifikat wildcard *.domainanda yang berlaku di semua peramban dan memperingatkan sebelum kedaluwarsa untuk diperbarui.',
    caducaEn: (dias: number) => `Kedaluwarsa dalam ${dias} hari`,
  },
  doctorAyuda: {
    antivirusAbrir: 'Buka pengecualian',
    antivirusNota:
      'WolfCore Dev tidak punya antivirus sendiri dan tidak membutuhkannya: maksudnya antivirus komputer Anda (di Windows, Microsoft Defender). Mengecualikan folder WolfCore Dev membuat PHP dan basis data mulai lebih cepat.',
    antivirusPasos:
      'Di jendela yang terbuka, tekan “Tambahkan pengecualian” › “Folder” lalu pilih:',
    antivirusCarpeta: 'Salin folder',
    recomprobar: 'Periksa lagi',
  },
  reglasEditor: {
    suyas: 'Disesuaikan oleh Anda',
    titulo: 'Isi berkas',
    ayuda:
      'Tulis di sini apa yang perlu diketahui AI tentang proyek ini. Saat menyimpan, perubahan ditampilkan dan salinan sebelumnya disimpan.',
    ejemplo: 'Berkas belum ada: tekan “Tambahkan info proyek” atau tulis aturan Anda.',
    avisoSuyas:
      'Anda mengubah aturan WolfCore Dev. Setelah disimpan, aturan itu milik Anda dan WolfCore Dev tidak lagi memperbaruinya.',
    ficha: 'Tambahkan info proyek',
    descartar: 'Buang perubahan',
    releer: 'Baca lagi',
  },
  habilidades: {
    pestana: 'Keahlian',
    intro:
      'Panduan yang diikuti AI sesuai pertanyaan Anda agar menjawab dengan metode dan tidak mengarang. Dipakai oleh Chat.',
    nueva: 'Keahlian baru',
    importar: 'Impor SKILL.md',
    descubrir: 'Temukan di GitHub',
    siempre: 'Selalu gunakan',
    incluida: 'Bawaan',
    nombre: 'Nama',
    cuando: 'Kapan digunakan',
    instrucciones: 'Instruksi',
    copiar: 'Salin dan edit',
    borrarTitulo: 'Hapus keahlian ini?',
    importada: 'Periksa teks sebelum menyimpan: AI akan mengikutinya apa adanya.',
    contexto: 'Konteks bersama',
    contextoAyuda:
      'Hal yang selalu perlu diketahui AI. Dibaca oleh Chat dan Zen-Pas. Dengan model cloud, ini dikirim ke penyedia tersebut: jangan tulis kunci.',
    contextoEjemplo:
      'Saya bekerja dengan Laravel dan MySQL. Saya suka jawaban singkat dengan contoh.',
    guardado: 'Tersimpan.',
    conectar: 'Alat MCP',
    conectarAyuda:
      'Hubungkan Claude Code, Codex, Cursor, dan lainnya ke proyek dan layanan WolfCore Dev Anda.',
    conectarBoton: 'Lihat koneksi',
    editarTitulo: 'Edit keahlian',
    incluidas: {
      'wc-sin-inventar': { nombre: 'Tanpa mengarang', descripcion: 'Di semua jawaban.' },
      'wc-programar': {
        nombre: 'Pemrograman',
        descripcion: 'Menulis atau mengubah kode, skrip, dan halaman web.',
      },
      'wc-depurar': {
        nombre: 'Menemukan kesalahan',
        descripcion: 'Pesan kesalahan dan hal yang tidak berfungsi.',
      },
      'wc-sql': { nombre: 'Basis data', descripcion: 'Kueri SQL, tabel, dan rancangan data.' },
      'wc-redactar': {
        nombre: 'Menulis dan mengoreksi',
        descripcion: 'Email, surat, laporan, dan koreksi teks.',
      },
      'wc-explicar': { nombre: 'Penjelasan mudah', descripcion: 'Memahami topik dari nol.' },
    },
  },
  extensiones: {
    plugins: 'Plugin',
    pluginsAyuda:
      'Menggabungkan keahlian dan hook dalam format Claude Code. Anda melihat semua isinya sebelum memasang.',
    pluginsVacio: 'Belum ada plugin.',
    deCarpeta: 'Buka folder',
    deGithub: 'Dari GitHub',
    repoAyuda:
      'Salinan diunduh agar bisa dilihat. Tidak ada yang dipasang atau dijalankan sebelum Anda memutuskan.',
    elegirUno: 'Repositori ini berisi beberapa plugin. Pilih satu.',
    verContenido: 'Lihat isi',
    trae: (h: number, g: number): string => `Keahlian: ${h} · Hook: ${g}`,
    noSirve: 'Tidak didukung',
    mcp: (x: string): string =>
      `Menyatakan server MCP (${x}). Server itu dipakai dari Claude Code atau agen lain, bukan dari sini.`,
    instalado: 'Plugin terpasang.',
    instaladoHooks: 'Plugin terpasang. Hook-nya menunggu izin Anda.',
    alterado: 'Berkas berubah: dihentikan',
    quitarPlugin: 'Hapus plugin ini?',
    quitarHook: 'Hapus hook ini?',
    hooks: 'Hook',
    hooksAyuda:
      'Program yang berjalan sendiri pada saat tertentu di Chat atau Edit dengan AI. Masing-masing memerlukan izin Anda dan dapat melakukan apa pun yang Anda bisa di komputer ini: setujui hanya yang Anda pahami.',
    hooksVacio: 'Belum ada hook.',
    encender: 'Izinkan hook',
    nuevo: 'Tambah hook',
    archivo: 'Pilih berkas .js, .php, atau .py',
    cambioNota:
      'Jika hook mengubah berkas, perubahan itu tidak bisa lagi dibatalkan dari Edit dengan AI.',
    revisar: 'Tinjau dan setujui',
    retirar: 'Cabut izin',
    aprobar: 'Setujui',
    aprobarTitulo: 'Inilah yang akan dijalankan',
    aprobarNota:
      'Baca sebelum menyetujui. Jika berkas berubah kemudian, hook berhenti dan Anda ditanya lagi.',
    ultimaBien: 'Terakhir kali selesai dengan baik',
    ultimaMal: (s: string): string => `Terakhir kali gagal: ${s}`,
    cuando: {
      pregunta: 'Sebelum mengirim pertanyaan di Chat',
      respuesta: 'Saat jawaban Chat selesai',
      cambio: 'Saat menerima perubahan dari Edit dengan AI',
    },
    permiso: {
      pendiente: 'Tanpa izin',
      aprobado: 'Disetujui',
      cambio: 'Berubah: tinjau',
      falta: 'Tidak ditemukan',
    },
  },
  revisionArreglo: {
    conIa: 'Perbaiki dengan AI',
    guia: 'WolfCore Dev memperbaiki yang dikenalnya dengan satu klik (layanan, dependensi, basis data). Yang ada di kode diusulkan AI: setiap perubahan ditampilkan dan Anda yang memutuskan.',
  },
  pruebasProyecto: {
    que: 'Mencari tes di proyek (berkas dan perintah yang memeriksa apakah kode berfungsi) dan menjalankannya untuk Anda.',
    archivosTxt: (n: number): string => `${n} berkas tes`,
    vacioTitulo: 'Proyek ini belum memiliki tes',
    vacio:
      'Tes adalah berkas kecil yang memeriksa apakah sesuatu berfungsi. Dengan tes, Anda langsung tahu jika perubahan merusak sesuatu.',
    faltaComposer: 'Dependensi PHP (Composer) belum ada: pasang dulu untuk menjalankan tes.',
    faltaNode: 'Dependensi Node belum ada: pasang dulu untuk menjalankan tes.',
    instalar: 'Pasang dependensi',
    memoria: 'Data Anda aman: tes memakai basis data sementara di memori, bukan milik proyek.',
    bloqueada:
      'Tidak dapat dijalankan: tes akan memakai basis data asli dan bisa mengosongkannya. Bersihkan cache konfigurasi (php artisan config:clear) atau tentukan basis data lain di phpunit.xml.',
    crear: 'Buat contoh tes',
    creada: (x: string): string => `Tes dibuat: ${x}. Sekarang bisa dijalankan.`,
    crearIa: 'Buat tes dengan AI',
    encargoCrear:
      'Buat tes otomatis untuk bagian terpenting proyek ini dengan alat yang sudah dipakai. Jangan ubah kode yang ada, gunakan data uji, dan jangan sentuh basis data asli.',
    fallaron: 'Tes yang gagal',
    corregirIa: 'Perbaiki dengan AI',
    encargoCorregir: 'Perbaiki proyek agar tes berikut lulus, tanpa menghapus atau melemahkan tes:',
    verMas: (n: number): string => `dan ${n} lagi`,
  },
  buscadorServicios: {
    buscar: 'Cari layanan atau bahasa',
    nada: (x: string): string => `Tidak ada yang cocok dengan “${x}”.`,
  },
  gitTarjeta: {
    guardarSubir: 'Simpan dan kirim',
    guardarSubirAyuda: 'Lihat perubahan, simpan dengan commit, lalu kirim ke repositori',
    alDia: 'Sama dengan repositori',
    comprobado: (x: string): string => `Diperiksa: ${x}`,
    traerAyuda: 'Lihat apa yang masuk ke repositori dan ambil ke folder ini',
    unir: {
      abrir: 'Gabungkan keduanya…',
      titulo: 'Gabungkan perubahan Anda dengan repositori',
      mirando: 'Memeriksa apakah bisa digabungkan…',
      limpia: (a: number, b: number): string =>
        `Bisa bergabung sendiri: ${a} dari sini dan ${b} dari repositori. Tidak ada yang hilang dari kedua sisi.`,
      sinGuardar:
        'Ada perubahan yang belum disimpan di komputer ini. Simpan dulu dengan commit, lalu gabungkan lagi.',
      choques: (n: number): string =>
        `Kedua sisi mengubah baris yang sama di ${n} berkas. Pilih mana yang dipertahankan untuk masing-masing.`,
      todoMio: 'Semua milik saya',
      todoSuyo: 'Semua dari repositori',
      mio: 'Milik saya',
      suyo: 'Dari repositori',
      nota: 'Anda hanya memutuskan yang berbenturan: perubahan lain dari kedua sisi tetap ada. Jika gagal, semuanya kembali seperti semula.',
      faltan: (n: number): string => `Belum dipilih: ${n}`,
      boton: 'Gabungkan',
      hecho: 'Perubahan digabungkan. Sekarang bisa dikirim ke repositori.',
    },
    ramas: {
      cambiar: 'Pindah',
      nueva: 'Buat cabang',
      ejemplo: 'Nama cabang baru, misalnya payment-fix',
    },
    falsas: {
      boton: 'Ini bukan kunci asli…',
      titulo: 'Yakin ini bukan kunci?',
      texto: (r: string): string =>
        `Periksa berkas ini sebelum lanjut: ${r}. Jika ada kunci asli, siapa pun yang melihat repositori bisa memakainya.`,
      si: 'Sudah diperiksa, sertakan',
    },
  },
  desechable: {
    nombre: 'Mesin sekali pakai',
    intro:
      'Linux lengkap di dalam sebuah jendela: coba penginstal, skrip, atau berkas mencurigakan, dan saat ditutup, semua yang terjadi di dalamnya terhapus.',
    pasos: {
      equipo: {
        titulo: 'Periksa komputer',
        explicacion: 'Mesin ini memakai virtualisasi prosesor dan membutuhkan memori minimal 6 GB.',
        hecho: 'Komputer ini memenuhi syarat.',
      },
      programa: {
        titulo: 'Instal QEMU',
        explicacion: 'Ini program bebas yang menjalankan mesin. Cukup diinstal sekali.',
        hecho: 'QEMU sudah terinstal.',
      },
      imagen: {
        titulo: 'Pilih sistem',
        explicacion:
          'Diunduh sekali dari situs resmi dan diperiksa agar dipastikan tidak ada yang mengubahnya.',
      },
      abrir: {
        titulo: 'Buka',
        explicacion:
          'Pilih apakah salah satu folder Anda terlihat di dalam dan apakah mesin mendapat jaringan.',
      },
    },
    sinKvm:
      'Sistem ini tidak menyediakan KVM, virtualisasi Linux. Perbarui kernel atau aktifkan di BIOS/UEFI, lalu periksa lagi.',
    sinPermiso:
      'Pengguna Anda belum punya izin memakai virtualisasi. Tempel perintah ini di terminal, keluar dari sesi, lalu masuk lagi:',
    sinOrden: 'Instal QEMU dari pengelola perangkat lunak distribusi Anda, lalu periksa lagi.',
    noArm: 'Tidak menerbitkan citra untuk prosesor komputer ini.',
    verificar: 'Memeriksa apakah citra ini resmi…',
    seguir: 'Lanjutkan unduhan',
    descargada: 'Sudah diunduh',
    borrar: 'Hapus citra ini? Ruang kembali kosong dan Anda bisa mengunduhnya lagi.',
    vacia: 'Tanpa folder Anda',
    carpetaAyuda:
      'Di dalam, folder tampil sebagai USB hanya-baca: salinan tanpa node_modules, vendor, dan .git, maksimal 450 MB.',
    redAyuda:
      'Dengan jaringan aktif, yang disajikan komputer ini terlihat di dalam pada http://10.0.2.2.',
    abierta: 'Mesin terbuka di jendela lain. Tutup untuk menghapusnya.',
    mostrar: 'Tampilkan berkas',
    otros: 'Program mesin virtual lain',
    proyecto: 'Buka di mesin sekali pakai',
    incorporada: 'Bawaan PHP',
    memoria: (gb: number): string =>
      `Komputer ini memiliki memori ${gb} GB, sedangkan yang dibutuhkan 6 GB.`,
    descargar: (tam: string): string => `Unduh (${tam})`,
    sistemas: {
      fedora: 'Desktop GNOME dengan perangkat lunak terbaru.',
      ubuntu: 'Yang paling dikenal, versi dukungan jangka panjang.',
      debian: 'Stabil dan sederhana, dengan desktop GNOME.',
      arch: 'Hanya konsol: untuk yang sudah mengenal Linux.',
    },
    utm: {
      titulo: 'Gunakan dengan UTM',
      pasos: [
        'Unduh citra di sini lalu tekan “Tampilkan berkas”.',
        'Di UTM pilih “Buat mesin virtual baru”, “Virtualisasi”, dan “Linux”.',
        'Di “Citra ISO boot”, pilih berkas yang diunduh dengan memori 4 GB.',
        'Agar tidak menyimpan apa pun, buka dengan “Jalankan tanpa menyimpan perubahan”.',
      ],
    },
  },
  unix: {
    terminalAbierta:
      'Terminal dengan perintahnya telah terbuka. Ketik kata sandi Anda di sana dan, setelah selesai, tekan «{boton}».',
    sinPaquete:
      'Sistem ini tidak memiliki paket untuk memasangnya dari sini. Unduh dari halaman resminya:',
    noDisponibles: 'Tidak ada versi resmi untuk {sistema}: {nombres}.',
    pgIncluido:
      'Sudah termasuk dalam PostgreSQL. Jika versi Anda tidak memuatnya, pasang yang lebih baru di Layanan › Versi.',
    hosts: 'Buka terminal, tempel perintah ini, lalu tekan Enter. Kata sandi Anda akan diminta.',
    terminalSistema: 'Bawaan sistem',
    terminalAyuda: 'Yang dibuka «Terminal» di proyek, dengan PHP dan variabel masing-masing.',
    cortafuegos:
      'WolfCore Dev tidak mengubah firewall. Jika firewall Anda memblokir koneksi, jalankan perintah ini di terminal: hanya port ini yang dibuka.',
    cli: 'Kendalikan WolfCore Dev dari terminal: wolf status, wolf use php@8.4, wolf share, wolf logs. Hanya berfungsi saat aplikasi terbuka.',
    fuenteTerm:
      'Terminal tidak mengganti fon sendiri. Di sini fon dipasang di VS Code dengan mengubah satu kunci pengaturannya. Di terminal Anda, pilih melalui preferensinya.',
    descomprimir:
      'Membuka ZIP, 7z, RAR, tar.gz (tgz), tar.bz2, dan tar.xz. Di Linux, 7z dan RAR memerlukan «bsdtar»: paketnya libarchive-tools di Debian dan Ubuntu, bsdtar di Fedora, dan libarchive di Arch.',
    ruby: 'Ruby dipasang di foldernya sendiri tanpa menyentuh PATH. Gem dengan ekstensi native memerlukan alat kompilasi sistem Anda.',
    podmanSin:
      'Podman menjalankan kontainer di dalam mesin virtual ringan. Komputer ini belum memilikinya; karena itu Podman tidak merespons.',
    podmanCrear: 'Image resmi mesin Podman diunduh (sekitar 1 GB) dan dibuat sekali saja.',
    gestor:
      'Dipasang dengan pengelola paket sistem Anda. Anda akan melihat perintah persisnya terlebih dahulu.',
    hermes:
      'Hermes Agent tidak memiliki aplikasi desktop dan penginstalnya berupa skrip tanpa hash yang dipublikasikan: WolfCore Dev tidak menjalankannya. Ikuti panduan resminya.',
    posh: 'Oh My Posh menampilkan prompt berwarna dengan data Git di Bash dan Zsh. WolfCore Dev mengunduhnya dengan hash terverifikasi dan hanya menulis satu blok bertanda di berkas awal Anda, dengan pratinjau dan salinan.',
    poshPerfil: 'Berkas awal shell Anda',
    poshFuente:
      'Jika ingin melakukannya sendiri, jalankan perintah ini di terminal atau unduh fon dari nerdfonts.com. Lalu pilih di preferensi terminal Anda.',
    poshLista: 'Fon Nerd Font dan tema Oh My Posh untuk Bash dan Zsh.',
  },
  codigos: {
    'desechable.no_cumple':
      'Ada langkah yang belum selesai sebelum membuka mesin. Periksa lagi di Alat › Mesin sekali pakai.',
    'desechable.ocupada':
      'Mesin itu sedang terbuka atau diunduh. Tutup atau tunggu hingga selesai.',
    'desechable.sin_espacio':
      'Ruang untuk citra tidak cukup: perlu {necesarios} GB dan tersisa {libres} GB.',
    'desechable.carpeta_grande':
      'Folder melebihi {maximo} MB, batas maksimal mesin. Pilih yang lebih kecil.',
    'desechable.no_abrio': 'Mesin tidak dapat dibuka. {detalle}',
    'extensiones.no_valido':
      'Folder itu bukan plugin yang bisa dipakai: tidak ada keahlian, hook, atau server MCP.',
    'extensiones.con_enlaces':
      'Plugin berisi tautan ({ruta}) yang bisa mengarah ke luar foldernya. Tidak dibuka.',
    'extensiones.muy_grande': 'Plugin terlalu besar (maksimal {archivos} berkas dan {megas} MB).',
    'extensiones.sin_confirmar': 'Konfirmasikan dulu sebelum melanjutkan.',
    'extensiones.cambio': 'Isinya berubah. Tinjau lagi sebelum menyetujui.',
    'extensiones.bloqueado': 'Hook “{nombre}” menghentikan pertanyaan. {detalle}',
    'git.unir_fallo': 'Gagal menggabungkan. Proyek tetap seperti semula. {detalle}',
    'git.sin_identidad':
      'Tentukan dulu siapa yang menandatangani commit: tulis nama dan email di Lihat repositori › Perubahan.',
    'git.rama_invalida': 'Nama cabang itu tidak valid: gunakan huruf, angka, tanda hubung, atau /.',
    'git.rama_existe': 'Sudah ada cabang dengan nama itu.',
    'git.rama_fallo': 'Gagal berpindah cabang. {detalle}',
    'pruebas.base_real':
      'Tes akan memakai basis data asli dan bisa mengosongkannya: tidak dijalankan.',
    'copias.nube_sin_programa':
      'rclone, program pengunggah ke cloud, belum ada. Unduh di Cadangan › Atur › Cloud dengan akun Anda.',
    'copias.nube_sin_cuenta': 'Hubungkan dulu akun cloud Anda di Cadangan › Atur.',
    'copias.nube_sesion':
      'Cloud menolak sesi (kedaluwarsa, izin dicabut, atau kata sandi salah). Hubungkan akun lagi.',
    'copias.nube_sin_espacio':
      'Cloud Anda tidak punya ruang untuk cadangan. Kosongkan ruang atau simpan lebih sedikit cadangan.',
    'copias.nube_red': 'Tidak bisa terhubung ke cloud. Periksa koneksi internet lalu coba lagi.',
    'copias.nube_fallo': 'Cloud membalas dengan galat. Coba lagi beberapa menit lagi.',
    'copias.nube_sin_respuesta':
      'Proses masuk di browser tidak selesai dalam 5 menit. Tekan Hubungkan lagi dan setujui izin di halaman yang terbuka.',
    'ia.bloqueada':
      'Penyedia memblokir jawaban dengan filter kontennya. Tulis permintaan dengan cara lain atau gunakan model lain.',
    'escritorio.sin_cliente':
      'Tidak ada program Desktop Jarak Jauh di komputer ini. Di Linux pasang FreeRDP atau Remmina; di Mac pasang “Windows App” dari App Store. Lalu tekan Hubungkan lagi.',
    'escritorio.no_abrio':
      'Desktop Jarak Jauh langsung tertutup: periksa pengguna dan kata sandi, serta apakah pengguna itu boleh masuk lewat Desktop Jarak Jauh.',
    'sftp.nombre_invalido':
      'Nama itu tidak berlaku di server: jangan pakai garis miring dan jangan dikosongkan.',
    'sftp.cancelado': 'Transfer dibatalkan.',
    'sftp.no_existe': 'Itu sudah tidak ada di server: baca ulang folder.',
    'sftp.sin_permiso':
      'Pengguna Anda tidak punya izin untuk itu di server. Coba di folder pribadi Anda atau masuk dengan pengguna lain.',
    'sftp.disco_lleno': 'Ruang disk habis: kosongkan ruang lalu coba lagi.',
    'sftp.fallo': 'Server tidak dapat menyelesaikan operasi. Baca ulang folder dan coba lagi.',
    'sftp.solo_archivos':
      'Hanya berkas satuan yang dapat ditransfer. Kompres folder untuk mentransfer semuanya.',
    'sftp.ya_existe': 'Sudah ada “{nombre}” di server: pilih nama lain.',
    'sftp.no_reemplazable':
      '“{nombre}” adalah folder di server dan tidak dapat diganti dengan berkas.',
    'sftp.carpeta_no_vacia': 'Folder tidak kosong: hapus dulu isinya.',
    'sftp.no_disponible':
      'Server ini tidak mengizinkan berkasnya dilihat lewat SSH (SFTP nonaktif). Terminal tetap berfungsi.',
    'sftp.ocupado': 'Sudah ada transfer yang berjalan: tunggu selesai atau batalkan.',
    'proyectos.destino_no_elegido':
      'Kloning di dalam folder proyek Anda atau folder yang dipilih dengan “Pilih folder”.',
    'copias.nube_cancelada': 'Proses masuk dibatalkan.',
    'copias.nube_carpeta':
      'Nama folder cloud tidak valid: gunakan huruf, angka, spasi, titik, tanda hubung, atau tanda kurung.',
    'cast.no_existe': 'Rekaman itu sudah tidak ada di folder.',
    'cast.no_guardada':
      'Rekaman tidak dapat disimpan. Periksa ruang kosong dan izin folder data, lalu klik “Coba lagi”.',
    'telegram.cambio_no_guardado':
      'Perubahan tidak dapat disimpan ke disk: semuanya tetap seperti semula. Periksa ruang dan izin folder data, lalu coba lagi.',
    'telegram.espera_sin_aviso':
      'Masa tunggu 24 jam perlu seseorang untuk diberi tahu: tautkan dulu obrolan Telegram atau WhatsApp, atau gunakan kode pemulihan atau kode email.',
  },
};
