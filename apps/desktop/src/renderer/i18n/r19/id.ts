/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19Id: TextosR19 = {
  avisos: {
    filtrar: 'Saring notifikasi',
    todos: 'Semua',
    error: 'Galat',
    aviso: 'Peringatan',
    info: 'Informasi',
    sinLeer: 'Belum dibaca',
    nada: 'Tidak ada notifikasi jenis ini.',
  },
  tonos: {
    elegir: 'Pilih nada',
    fuerte: 'keras',
    probar: 'Coba',
    detener: 'Hentikan',
  },
  hora: {
    formato: 'Format waktu',
    formatoAyuda: 'Cara waktu ditampilkan di seluruh program: 5:00 PM atau 17:00.',
    automatico: 'Otomatis',
    doce: '12 jam',
    veinticuatro: '24 jam',
    horas: 'Jam',
    minutos: 'Menit',
  },
  cercanos: {
    titulo: 'Segera datang',
    ver: 'Lihat di Agenda',
    tarde: 'Ingatkan nanti',
    hora: 'Sembunyikan hingga waktunya',
    insistir: 'Ingatkan sejak sebelumnya',
    insistirAyuda:
      'Dua hari sebelumnya, muncul saat program dibuka dan setiap empat jam, hanya siang hari, sampai Anda menanggapi atau waktunya tiba.',
    evento: 'Ingatkan acara ini',
    eventoAyuda: 'Dua hari sebelumnya dan, jika ada jamnya, juga 1 jam dan 10 menit sebelumnya.',
  },
  bot: {
    reservado:
      'Informasi itu tidak diizinkan demi menjaga keutuhan proyek. Dengan senang hati saya jelaskan cara memakai bagian mana pun dari WolfCore Dev.',
    esto: 'Inilah yang sudah Anda catat:',
    nada: 'Belum ada yang dicatat.',
    mas: (n: number): string => `dan ${n} lagi`,
    abrir: 'Buka',
    apagada: 'nonaktif',
    yaTieneAntes: 'Sebelum membuatnya saya memeriksa yang sudah ada, dan ada yang sangat mirip:',
    yaTiene: 'Sudah ada',
    deTodosModos: 'Tetap buat',
    yaEnMarcha: 'Sudah berjalan.',
    yaDetenido: 'Sudah berhenti.',
    alModelo: 'Bukan itu maksudnya: kirim ke model',
  },
  chat: {
    guardarTodos: (n: number): string => `Simpan ${n} file`,
    guardarTodosAyuda: 'Pilih folder: semua disimpan dengan namanya dan tidak ada yang diganti.',
    guardados: (n: number): string => `${n} file tersimpan`,
    guardarRespuesta: 'Simpan sebagai…',
    guardado: 'Tersimpan',
    formatos: {
      docx: 'Dokumen Word',
      pdf: 'PDF',
      xlsx: 'Excel (tabel)',
      html: 'Halaman web (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'Bintang, masalah yang dilaporkan, komentar, perubahan, cabang, dan unduhan repositori Anda, tanpa membuka situs.',
  },
  github: {
    conectar:
      'Hubungkan akun Anda untuk melihat kondisi repositori. Hanya membaca: tidak ada yang dipublikasikan tanpa konfirmasi Anda.',
    buscar: 'Cari repositori',
    seguir: 'Ikuti',
    seguirAyuda:
      'Cari repositori apa pun: ketik pemilik/nama, tempel alamatnya atau beberapa kata, lalu pilih mana yang diikuti.',
    dejar: 'Berhenti mengikuti',
    siguiendo: 'Diikuti',
    perdido: (repo: string): string =>
      `GitHub tidak lagi menemukan ${repo}: mungkin diganti nama, dijadikan privat, atau dihapus.`,
    vacio: 'Belum ada repositori. Publikasikan proyek dari Proyek atau ikuti satu.',
    volver: 'Semua repositori',
    privado: 'Privat',
    publico: 'Publik',
    sugerencias: {
      tema: (x: string): string =>
        `«${x}» adalah halaman topik GitHub, bukan repositori. Ini yang paling populer di topik itu; pilih satu untuk diikuti:`,
      cuenta: (x: string): string =>
        `«${x}» adalah akun GitHub, bukan repositori. Ini repositorinya:`,
      busqueda: (x: string): string => `«${x}» bukan repositori. Ini yang cocok dengan pencarian:`,
      noEncontrado: (x: string): string =>
        `GitHub tidak menemukan «${x}»: tidak ada, sudah berganti nama, atau privat dan akun Anda tidak bisa melihatnya. Mungkin maksud Anda salah satu ini:`,
      invalido: 'Itu bukan repositori GitHub.',
      ninguno: 'Tidak ada repositori yang muncul.',
      ejemplos:
        'Bentuk yang valid: vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: 'Tutup',
      titulo: 'Bukan repositori',
    },
    visibilidad: {
      titulo: 'Tampilkan',
      todos: 'Semua',
      publicos: 'Publik',
      privados: 'Privat',
      seguidos: 'Diikuti',
    },
    abrir: 'Buka di GitHub',
    consultado: (cuando: string): string => `Diperiksa: ${cuando}`,
    cifras: {
      estrellas: 'Bintang',
      descargas: 'Unduhan',
      problemas: 'Masalah terbuka',
      propuestas: 'Usulan terbuka',
      copias: 'Salinan (fork)',
      observadores: 'Pengamat',
      visitas: 'Kunjungan (14 hari)',
    },
    visitantes: (n: number): string => `${n} orang berbeda`,
    cifraAyuda: {
      estrellas: 'Lihat siapa yang memberi bintang',
      descargas: 'Lihat rilis dan unduhannya',
      problemas: 'Lihat masalah yang terbuka',
      propuestas: 'Lihat usulan yang terbuka',
      copias: 'Lihat fork di GitHub',
      observadores: 'Lihat siapa yang memantaunya di GitHub',
      visitas: 'Lihat lalu lintas di GitHub',
    },
    tipoFiltro: {
      titulo: 'Jenis',
      todos: 'Semua',
      problemas: 'Masalah',
      propuestas: 'Usulan',
    },
    buscarRepo: 'Cari',
    encontrado: {
      titulo: 'Repositori ditemukan',
      texto: 'Inilah repositorinya. Tekan «Ikuti» untuk menambahkannya ke daftar Anda:',
      resultados: 'Hasil',
    },
    pestanas: {
      conversaciones: 'Masalah dan usulan',
      cambios: 'Perubahan',
      ramas: 'Cabang',
      versiones: 'Rilis',
      estrellas: 'Bintang terbaru',
    },
    filtro: {
      titulo: 'Yang ditampilkan',
      abiertos: 'Terbuka',
      cerrados: 'Ditutup',
      todos: 'Semua',
    },
    tipo: {
      problema: 'Masalah',
      propuesta: 'Usulan',
    },
    estado: {
      abierto: 'Terbuka',
      cerrado: 'Ditutup',
      fusionado: 'Digabungkan',
    },
    sinConversaciones: 'Tidak ada apa-apa: belum ada yang melaporkan.',
    sinVersiones: 'Repositori ini belum merilis versi.',
    sinEstrellas: 'Belum ada yang memberi bintang, atau GitHub tidak menampilkan siapa.',
    principal: 'Utama',
    previa: 'Uji coba',
    descargas: (n: string): string => `${n} unduhan`,
    comentarios: (n: number): string => `${n} komentar`,
    anteriores: (n: number): string => `Ada ${n} komentar sebelumnya: lihat di GitHub.`,
    sinTexto: 'Tanpa deskripsi.',
    responder: 'Balasan Anda',
    publicar: 'Kirim balasan',
    confirmar: (repo: string, usuario: string): string =>
      `Akan dikirim ke ${repo} dengan akun Anda (${usuario}) dan terlihat oleh siapa pun yang dapat melihat repositori.`,
    publicada: 'Balasan terkirim',
    bloqueada: 'Percakapan ini ditutup untuk komentar.',
    verTodo: 'Lihat bintang, cabang, dan rilis',
    deOtros: 'Tulisan orang lain di GitHub ditampilkan apa adanya; tidak ada yang terbuka sendiri.',
    archivos: 'Berkas',
  },
  ia: {
    pensar: 'Berpikir lebih dalam',
    pensarSi:
      'Berpikir lebih dalam aktif: model bernalar sebelum menjawab dan lebih lama. Klik agar menjawab langsung.',
    pensarNo:
      'Model menjawab langsung (tercepat). Klik agar berpikir lebih dalam untuk pertanyaan sulit.',
    masModelos: 'Model lainnya',
    claveGratis: 'Gunakan kunci gratis…',
    respaldo: (p: string): string => `Model di komputer ini menjawab karena ${p} tidak bisa.`,
    suscripcion: (donde: string): string =>
      `Sudah berlangganan Claude, ChatGPT, atau Gemini? Langganan itu dipakai dengan program resminya, di ${donde}. Obrolan dan asisten memakai kunci API (ada yang gratis) atau model di komputer ini.`,
    supertonic: (i: string): string =>
      `4 suara dalam ${i}. Kurang dari separuh ukuran Kokoro dan lebih cepat.`,
    geminiGratis:
      'Suara sangat alami dan gratis dengan kunci Google AI Studio, dengan batas harian. Di paket gratis, Google dapat memakai teks untuk meningkatkan produknya.',
    lecturaIntro:
      'Secara bawaan, jawaban dibacakan di komputer ini. Jika Anda lebih suka suara Google Gemini (gratis dengan kunci Anda), OpenAI, atau penyedia kompatibel lain, pilih di sini. Bot Telegram tetap menjawab dengan suara komputer ini.',
    lecturaSinProveedor:
      'Belum ada penyedia dengan suara. Tambahkan Google Gemini (gratis dengan kunci AI Studio), OpenAI, atau penyedia kompatibel yang menawarkan /audio/speech.',
    lecturaAgregar:
      'Google Gemini punya suara gratis dan OpenAI menawarkan suaranya sendiri (gpt-4o-mini-tts): di «Tambah penyedia» pilih salah satunya.',
  },
  raiz: {
    etiqueta: 'Folder yang dibuka di browser',
    misma: 'Folder proyek',
    ayuda: 'Dikenali otomatis. Ubah hanya jika halaman kosong atau muncul 404.',
    subio: (carpeta: string): string =>
      `Anda memilih folder publik proyek. Folder proyek lengkap yang dipakai: ${carpeta}`,
    bajo: (carpeta: string): string =>
      `Proyek ada di dalam folder yang dipilih. Yang dipakai: ${carpeta}`,
  },
  permiso: {
    titulo: 'Izin untuk domain',
    dado: 'Windows tidak lagi bertanya',
    falta: 'Windows bertanya setiap kali',
    dar: 'Jangan tanya lagi',
    quitar: 'Tanya lagi',
    ayuda:
      'Windows meminta izin saat domain ditambahkan. Terima sekali saja dan situs berikutnya dibuat tanpa jendela. Hanya berlaku untuk domain lokal seperti .test.',
    hecho: 'Selesai: situs berikutnya dibuat tanpa jendela Windows.',
    retirado: 'Windows akan meminta izin lagi saat domain ditambahkan.',
    fallo: 'Izin tidak diberikan. Tidak apa-apa: Windows akan bertanya bila perlu.',
  },
  abre: {
    reparar: 'Perbaiki semua',
    repararAyuda:
      'Memasang versi yang kurang, menyalakan yang dibutuhkan proyek, dan memulai ulang prosesnya.',
    errorComprobar: 'Tidak dapat memeriksa proyek',
    reparando: 'Memperbaiki…',
    nadaQueReparar: 'Tidak ada yang perlu diperbaiki: proyek sudah punya yang dibutuhkan.',
    informe: {
      titulo: 'Laporan perbaikan',
      intro: 'Inilah yang ditemukan «Perbaiki semua» dan yang dilakukannya, langkah demi langkah.',
      hecho: {
        instalar: (x: string) => `${x} belum ada: sudah dipasang.`,
        configuracion: 'Konfigurasi Nginx situs Anda dibuat ulang.',
        encender: (x: string) => `${x} mati: sudah dinyalakan.`,
        proceso: (x: string) => `${x} berhenti: sudah dijalankan lagi.`,
      },
      fallo: {
        instalar: (x: string) => `${x} belum ada dan tidak bisa dipasang.`,
        configuracion: 'Konfigurasi Nginx tidak bisa dibuat ulang.',
        encender: (x: string) => `${x} mati dan tidak bisa dinyalakan.`,
        proceso: (x: string) => `${x} berhenti dan tidak bisa dijalankan.`,
      },
      abre: (x: string) => `Hasil: proyek kini terbuka di ${x}`,
      noAbre: 'Hasil: masih ada yang menghalangi proyek terbuka:',
      puertoAjeno:
        'Perbaikan tidak menutup program di luar WolfCore: tutup sendiri atau ganti port di Pengaturan.',
      entendido: 'Mengerti',
      copiar: 'Salin laporan',
      copiado: 'Laporan disalin',
    },
    hecho: 'Inilah yang dilakukan:',
    pasos: {
      instalar: 'Terpasang',
      configuracion: 'Konfigurasi dibuat ulang',
      encender: 'Dinyalakan',
      proceso: 'Dimulai',
    },
    porReparar: {
      instalar: 'Pasang',
      encender: 'Nyalakan',
      iniciar: 'Jalankan',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `Proyek meminta ${nombre} ${pide}, yang belum terpasang.`,
    faltaPista: 'Tekan «Perbaiki semua» di kanan untuk memasangnya.',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `Proyek meminta ${nombre} ${pide}, yang belum terpasang; sementara itu dipakai ${usa}.`,
    instalar: 'Pasang',
    instalando: 'Memasang…',
    sinVersion: (nombre: string, pide: string): string =>
      `Tidak ada versi ${nombre} ${pide} dengan checksum resmi. Pilih yang lain di Layanan › Versi.`,
    noInstalado: 'Belum terpasang',
    sinProyecto: (dominio: string): string => `Tidak ada proyek dengan domain ${dominio}.`,
    menu: 'Periksa apakah terbuka',
    titulo: (sitio: string): string => `Apakah ${sitio} terbuka?`,
    codigo: (codigo: number): string => `Browser menampilkan kesalahan ${codigo}.`,
    causas: {
      carpeta:
        'Folder yang dipilih tidak punya halaman utama. Pilih folder proyek atau folder publiknya.',
      sitio_desconocido:
        'Server web belum mengenal situs ini. Buka lewat Edit lalu simpan untuk mendaftarkannya lagi.',
      host_rechazado:
        'Proyek tidak menerima domain ini. Tambahkan .test ke host yang diizinkan di pengaturannya (di Django, ALLOWED_HOSTS pada settings.py).',
      proceso: 'Server proyek mati atau masih memulai. Nyalakan lalu periksa lagi.',
      php: 'PHP tidak merespons. Mulai ulang di Layanan.',
      dependencias: 'Dependensi proyek belum ada. Ulangi persiapan untuk memasangnya.',
      clave_app: 'Kunci aplikasi (APP_KEY) belum ada. Ulangi persiapan untuk membuatnya.',
      base_apagada:
        'Basis data mati atau memakai port lain. Nyalakan di Layanan dan periksa DB_PORT di .env.',
      base_falta:
        'Basis data di .env tidak ada. Ulangi persiapan: basis data dibuat atau cadangan Anda dipulihkan.',
      base_clave:
        'Basis data menolak pengguna atau kata sandi. Periksa DB_USERNAME dan DB_PASSWORD di .env.',
      base_tablas:
        'Ada tabel yang kurang di basis data. Ulangi persiapan: tabel dibuat atau cadangan Anda dipulihkan.',
      base_controlador:
        'PHP tidak memiliki ekstensi untuk basis data ini. Aktifkan di Layanan, pada pengaturan PHP.',
      compilar: 'Gaya dan skrip hasil kompilasi belum ada. Ulangi persiapan untuk membuatnya.',
      sin_portada:
        'Proyek berjalan, tetapi tidak punya halaman di alamat utama. Coba alamat lain, seperti /admin atau /api.',
      tarda:
        'Proyek terlalu lama merespons. Pertama kali ini bisa wajar: tunggu satu menit lalu periksa lagi.',
      error_proyecto: 'Server berjalan, tetapi kode proyek gagal. Alasan tepatnya ada di log.',
    },
    acciones: {
      editar: 'Edit situs',
      preparar: 'Ulangi persiapan',
      env: 'Buka .env',
      registros: 'Lihat log',
      servicios: 'Ke Layanan',
    },
  },
  doctor: {
    buscarCausa: 'Cari penyebab dengan Doctor',
  },
  red: {
    sinConexion:
      'Tidak dapat terhubung ke server. Periksa koneksi Internet Anda lalu coba lagi. Jika koneksi baik, tunggu sebentar: layanan mungkin sedang mati, atau diblokir antivirus, VPN, atau proxy.',
  },
  revision: {
    titulo: (dominio: string): string => `Periksa ${dominio}`,
    menu: 'Periksa proyek',
    etiqueta: 'Pemeriksaan',
    sinHacer: 'Belum diperiksa',
    intro:
      'WolfCore menelusuri proyek Anda seperti pengunjung lalu memberi tahu apa yang gagal dan cara memperbaikinya. Dengan izin Anda, masalah yang dikenal diperbaiki. Saat memeriksa, ia tidak mengirim formulir atau menghapus apa pun.',
    limite:
      'Tidak memeriksa pembayaran, perhitungan, atau formulir: uji sendiri sebelum menerbitkan.',
    paginas: 'Halaman yang diperiksa',
    hasta: (n: number): string => `Hingga ${n}`,
    externos: 'Periksa juga tautan ke situs lain',
    externosAyuda: 'Menanyakan ke situs itu apakah halamannya ada. Perlu Internet.',
    capturas: 'Simpan tangkapan layar bukti',
    capturasAyuda: 'Gambar halaman depan dan halaman bermasalah. Disimpan di perangkat Anda.',
    evidenciaTitulo: 'Bukti',
    borrarCapturas: 'Hapus tangkapan layar',
    capturasBorradas: 'Tangkapan layar dihapus.',
    sesion: 'Masuk sebelum memeriksa',
    sesionAyuda:
      'Jendela proyek Anda terbuka agar Anda dapat masuk dan halaman privat ikut diperiksa. Sesi dilupakan setelah selesai.',
    empezar: 'Periksa sekarang',
    otraVez: 'Periksa lagi',
    detener: 'Hentikan',
    continuar: 'Saya sudah masuk, lanjutkan',
    ventanaSesion: 'Masuk lalu tutup jendela ini untuk memulai pemeriksaan',
    esperandoSesion: 'Masuk di jendela yang terbuka. Pemeriksaan dimulai saat Anda menutupnya.',
    mirando: (ruta: string): string => `Melihat ${ruta}`,
    comprobando: 'Memeriksa tautan dan berkas…',
    bien: 'Semua beres: tidak ada yang perlu diperbaiki.',
    nivel: {
      grave: 'Perlu diperbaiki',
      aviso: 'Sebaiknya dilihat',
      sugerencia: 'Bisa ditingkatkan',
    },
    vistas: (n: number): string => `Halaman diperiksa: ${n}`,
    ultima: (fecha: string): string => `Pemeriksaan terakhir: ${fecha}`,
    resueltos: (n: number): string => `Diperbaiki sejak terakhir: ${n}`,
    pendientes: (n: number): string =>
      `Halaman tak dikunjungi karena batas: ${n}. Pilih lebih banyak halaman.`,
    omitidos: (n: number): string =>
      `Tautan yang tidak dibuka karena bisa menghapus, mengirim, atau keluar: ${n}`,
    pidenSesion: (n: number): string =>
      `Halaman yang meminta masuk: ${n}. Centang “Masuk sebelum memeriksa” untuk menyertakannya.`,
    cancelada: 'Pemeriksaan dihentikan: ini baru sebagian.',
    verPaginas: 'Lihat halaman yang diperiksa',
    mas: (n: number): string => `dan ${n} lagi`,
    copiar: 'Salin laporan',
    copiado: 'Laporan disalin',
    abrir: 'Buka halaman',
    sinProblemas: 'Tanpa masalah',
    tipo: {
      no_abre: 'Halaman tidak terbuka',
      error_servidor: 'Halaman gagal di dalam',
      error_visible: 'Galat terlihat di halaman',
      archivo_expuesto: 'Berkas privat terlihat dari web',
      enlace_roto: 'Tautan yang tidak mengarah ke mana pun',
      pagina_vacia: 'Halaman kosong',
      recurso_falta: 'Berkas yang diperlukan halaman tidak ada',
      imagen_rota: 'Gambar tidak tampil',
      error_js: 'Galat JavaScript',
      lenta: 'Terlalu lama dimuat',
      movil_desborda: 'Keluar dari layar di ponsel',
      movil_sin_ajuste: 'Tidak menyesuaikan ponsel',
      contenido_mixto: 'Konten tidak aman di halaman aman',
      certificado: 'Peramban tidak memercayai gembok',
      externo_roto: 'Tautan ke situs lain yang sudah tidak ada',
      pesada: 'Berkas terlalu besar',
      sin_titulo: 'Halaman tanpa judul',
      imagen_sin_texto: 'Gambar tanpa deskripsi',
      sin_nombre: 'Kolom atau tombol tanpa nama',
      sin_idioma: 'Tidak menyebut bahasanya',
    },
    ayuda: {
      no_abre:
        'Proyek tidak merespons semestinya. Pastikan layanannya menyala di Layanan, atau biarkan Doctor mencari penyebabnya.',
      error_servidor:
        'Kode proyek berhenti karena galat dan pengunjung tidak melihat halaman. Lihat lognya: baris pertama menyebut yang kurang, sering kali basis data atau nilai di .env.',
      error_visible:
        'Halaman terbuka tetapi menampilkan galat kode. Di situ tertulis berkas dan barisnya: perbaiki di sana.',
      archivo_expuesto:
        'Siapa pun yang membuka alamat itu akan melihat data internal, bahkan kunci. Sajikan hanya folder publiknya (public di Laravel) dan jangan terbitkan sebelum diperbaiki.',
      enlace_roto:
        'Yang mengeklik akan melihat “tidak ditemukan”. Perbaiki alamat di halaman itu atau buat halaman yang kurang.',
      pagina_vacia:
        'Halaman merespons tetapi tidak menampilkan apa pun. Biasanya galat JavaScript atau belum di-build: jalankan npm run build atau nyalakan proses pengembangannya.',
      recurso_falta:
        'Tanpanya halaman bisa tampil tanpa gaya atau tidak berfungsi. Periksa nama berkas; jika memakai Vite, jalankan npm run build.',
      imagen_rota:
        'Pastikan berkasnya ada dan namanya cocok, termasuk huruf besar. Di Laravel, jika diunggah pengguna, jalankan php artisan storage:link.',
      error_js:
        'Tidak langsung terlihat, tetapi tombol, menu, atau daftar mungkin tidak merespons. Pesannya menyebut apa yang gagal.',
      lenta:
        'Lebih dari 3 detik meski diulang. Biasanya daftar sangat panjang tanpa halaman, banyak kueri basis data, atau gambar berat.',
      movil_desborda:
        'Harus digeser ke samping untuk membacanya. Detail menyebut elemennya: beri lebar maksimum 100% atau, jika tabel, taruh di kotak yang bisa digulir.',
      movil_sin_ajuste:
        'Di ponsel akan tampak sangat kecil. Tambahkan di dalam <head>: <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'Peramban bisa memblokirnya. Ganti http:// menjadi https:// di alamat itu; di Laravel, periksa juga APP_URL.',
      certificado:
        'Saat dibuka akan muncul “tidak aman”. Buka HTTPS dan pasang sertifikat lokal WolfCore.',
      externo_roto: 'Halaman tujuannya tidak ada. Perbarui alamatnya atau hapus tautan.',
      pesada:
        'Dengan koneksi lambat akan lama. Jika gambar, perkecil atau ubah ke WebP di Alat › Gambar.',
      sin_titulo: 'Ini nama yang tampil di tab dan Google. Tulis di <title>, di dalam <head>.',
      imagen_sin_texto:
        'Tunanetra dan Google tidak tahu isinya. Tambahkan alt="yang terlihat", atau alt="" jika hanya hiasan.',
      sin_nombre:
        'Tidak jelas apa yang diminta atau dilakukannya. Beri <label> pada kolom, atau aria-label="fungsinya" jika tombol hanya berikon.',
      sin_idioma:
        'Peramban bisa menawarkan terjemahan yang salah. Tulis bahasanya di awal: <html lang="id">',
    },
    reales:
      'Proyek ini memakai data nyata. Pemeriksaan hanya membuka halaman, tetapi cadangkan basis data dulu kalau-kalau ada yang mengubah data saat dibuka.',
    arreglo: {
      encender_base: 'Nyalakan basis data',
      dependencias: 'Pasang yang kurang',
      clave_app: 'Buat kunci proyek',
      base: 'Buat basis data',
      tablas: 'Buat tabel yang kurang',
      compilar: 'Bangun gaya tampilan',
      imagenes: 'Tautkan gambar unggahan',
    },
    arreglarTodo: (n: number): string => `Perbaiki yang bisa (${n})`,
    arreglar: 'Perbaiki',
    confirmar: (nombre: string): string => `Perbaiki ${nombre}?`,
    seHara: 'Inilah yang akan dilakukan di proyek Anda. Kode Anda tidak diubah.',
    conCopia: 'Salinan basis data disimpan dulu. Jika gagal, tidak ada yang diubah.',
    arreglando: 'Memperbaiki… Bisa memakan beberapa menit.',
    hecho: 'Perbaikan diterapkan. Diperiksa lagi untuk memastikan.',
    sinArreglar: 'Perbaikan tidak dapat diselesaikan.',
    copiaEn: (ruta: string): string => `Salinan basis data: ${ruta}`,
    preguntarTodo: 'Tanyakan semuanya ke Zen-Pas',
    pregunta: (nombre: string): string =>
      `Saya memeriksa proyek ${nombre} dan hasilnya ini. Apa yang diperbaiki dulu dan bagaimana, langkah demi langkah?`,
    doctorTitulo: 'Proyek yang perlu diperbaiki',
    verYArreglar: 'Lihat dan perbaiki',
    aplicado: 'Perbaikan diterapkan.',
  },
  temas: {
    propios: 'Tema Anda',
    crear: 'Buat tema',
    editar: (nombre: string): string => `Edit “${nombre}”`,
    tituloNuevo: 'Tema baru',
    tituloEditar: 'Edit tema',
    ayuda:
      'Ubah warna dan lihat hasilnya seketika. Tidak ada yang diterapkan sebelum Anda menyimpan.',
    nombre: 'Nama tema',
    nombreInicial: 'Tema saya',
    nombreFalta: 'Tulis nama untuk tema.',
    partir: 'Mulai dari warna',
    fondo: 'Latar',
    degradado: 'Latar bergradasi',
    fondo2: 'Warna latar kedua',
    tarjeta: 'Kartu dan menu',
    acento: 'Warna utama',
    texto: 'Teks',
    vista: 'Beginilah tampilannya',
    modoClaro: 'Tema terang',
    modoOscuro: 'Tema gelap',
    legible: 'Semuanya mudah dibaca dengan warna ini.',
    ajustado: (colores: string): string =>
      `Agar semuanya mudah dibaca, ini sedikit disesuaikan saat ditampilkan: ${colores}.`,
    guardar: 'Simpan dan gunakan',
    borrar: 'Hapus tema',
    borrarAviso: (nombre: string): string =>
      `Hapus “${nombre}”? Tema ini tidak dapat dipulihkan. Jika sedang dipakai, tema WolfCore akan kembali.`,
    lleno: (max: number): string =>
      `Anda sudah punya ${max} tema jenis ini. Hapus satu untuk menyimpan yang lain.`,
    creado: 'Buatan Anda',
    acentoAqui: 'Tema ini memakai warna utamanya sendiri: Anda dapat mengubahnya saat mengedit.',
  },
  avance: {
    corregir: (nombre: string): string =>
      `Perbaiki di kode “${nombre}” masalah yang ditemukan pemeriksaan ini, tanpa mengubah hal lain:`,
    restante: (x: string): string => `Sekitar ${x} lagi`,
    paso: (a: number, b: number): string => `Langkah ${a} dari ${b}`,
    memoria: {
      medir: 'Mengukur memori',
      elegir: 'Memilih program',
      vaciar: (n: number): string => `Membebaskan memori ${n} program`,
      cache: 'Mengosongkan cache: setujui permintaan Windows',
      comprobar: 'Memeriksa hasil',
    },
  },
  revisarFicha: {
    nombre: 'Periksa proyek',
    descripcion:
      'Menguji proyek Anda seperti pengunjung: menemukan halaman rusak, kesalahan, dan masalah keamanan, lalu menjelaskan cara memperbaikinya.',
  },
  revisarHerr: {
    elegir: 'Pilih proyek yang ingin Anda uji.',
    sinProyectos: 'Anda belum punya proyek. Tambahkan satu lalu kembali untuk memeriksanya.',
    revisar: 'Periksa',
    irProyectos: 'Buka Proyek',
  },
  gitRepo: {
    nota: 'Lihat apa yang berubah, simpan dengan commit, dan kirim dari sini. Tidak ada yang dikirim tanpa konfirmasi Anda.',
    botonAyuda: 'Perubahan, commit, cabang, dan aktivitas proyek ini',
    subir: 'Kirim',
    subirTitulo: 'Kirim commit Anda?',
    subirTexto: (rama: string): string =>
      `Commit di cabang “${rama}” akan dikirim ke repositori jarak jauh. Yang sudah ada di sana tidak dihapus atau diganti.`,
    subido: (n: number, destino: string): string => `Commit terkirim ke ${destino}: ${n}`,
    alDia: 'Semuanya sudah terkirim.',
    traerPrimero:
      'Tidak ada yang dikirim: repositori jarak jauh punya commit yang belum Anda miliki. Tarik perubahannya lalu kirim lagi.',
    sinRemoto: 'Proyek ini belum ada di GitHub. Terbitkan dari kartunya.',
    sinCommits:
      'Tidak ada yang diunggah: proyek ini belum punya commit sama sekali. Buat setidaknya satu lalu unggah lagi.',
    nadaQueSubir: 'Tidak ada yang baru untuk diunggah.',
    bloqueadoSubir:
      'Tidak ada yang dikirim: berkas ini berisi kunci atau data pribadi yang akan terlihat.',
    bloqueadoPreparar: 'Dikecualikan demi keamanan: tampaknya berisi kunci atau salinan data.',
    consejoClaves:
      'Simpan kunci di berkas .env dan tambahkan ke .gitignore. Jika sebuah kunci pernah terkirim, gantilah.',
    incluir: (ruta: string): string => `Sertakan ${ruta} dalam commit`,
    ejemplo: 'Tulis apa yang berubah, mis.: Perbaiki formulir kontak',
    seGuardan: (n: number): string => `Berkas yang akan disimpan: ${n}`,
    marque: 'Centang berkas yang ingin disimpan.',
    firmaTitulo: 'Nama apa yang menandai perubahan Anda?',
    firmaTexto:
      'Git meminta nama dan email untuk setiap commit. Keduanya hanya disimpan di proyek ini. Jika Anda menerbitkannya, siapa pun yang melihat repositori dapat melihat emailnya.',
    firmaNombre: 'Nama',
    firmaCorreo: 'Email',
    actividad: 'Aktivitas',
    actividadAyuda:
      'Yang terjadi di proyek ini, terbaru lebih dulu: commit, pengiriman, GitHub, kesalahan, dan pemeriksaan.',
    filtroTodo: 'Semua',
    filtroCambios: 'Perubahan',
    filtroErrores: 'Kesalahan dan pemeriksaan',
    subida: (destino: string): string => `Perubahan dikirim ke ${destino}`,
    recibido: (destino: string): string => `Perubahan diterima dari ${destino}`,
    veces: (n: number): string => `Terlihat ${n} kali`,
    revisionBien: 'Pemeriksaan proyek: semuanya baik',
    revisionMal: (n: number): string => `Pemeriksaan proyek: ${n} perlu diperbaiki`,
    sinActividad: 'Belum ada yang ditampilkan di sini.',
    copiar: 'Salin laporan',
    deshacer: 'Urungkan',
    deshacerArchivo: (r: string): string => `Urungkan perubahan ${r}`,
    deshacerGrupo: 'Urungkan semua',
    deshacerGrupoAyuda: 'Mengembalikan berkas ini seperti pada commit terakhir',
    deshacerTitulo: 'Urungkan perubahan?',
    deshacerTexto: (n: number, l: string): string =>
      `Berkas kembali seperti pada commit terakhir; berkas baru dihapus. Berkas: ${n} (${l}). Salinan disimpan lebih dulu dan dapat dipulihkan dengan «Pulihkan yang diurungkan».`,
    deshecho: (n: number): string => `Perubahan diurungkan: ${n}`,
    recuperar: (n: number): string => `Pulihkan yang diurungkan (${n})`,
    recuperarAyuda: 'Ada perubahan yang diurungkan dan disimpan dalam salinan.',
    recuperado: 'Yang diurungkan telah dipulihkan.',
  },
  crearImagenesFicha: {
    nombre: 'Buat gambar',
    descripcion:
      'Hasilkan gambar dengan AI dari deskripsi, atau edit gambar yang Anda unggah; dengan Gemini, OpenAI, atau server lokal.',
  },
  editarIaFicha: {
    nombre: 'Edit dengan AI',
    descripcion:
      'Minta perubahan pada proyek Anda dan lihat dalam merah dan hijau sebelum menerimanya, dengan halaman langsung di sampingnya.',
  },
  editarIa: {
    proyecto: 'Proyek',
    quien: 'Siapa yang mengubah',
    conModelo: 'Model AI',
    conAsistente: 'Langganan',
    elegirAsistente: 'Pilih asisten',
    sinInstalar: 'belum terpasang',
    sinAsistentes: 'Untuk memakai langganan Anda, pasang dulu salah satu asisten ini lalu masuk.',
    irAgentes: 'Pasang asisten',
    notaAsistente:
      'Bekerja pada salinan proyek, tanpa .env atau kunci. Kode Anda dikirim ke penyedia langganan Anda.',
    vacioTitulo: 'Apa yang ingin Anda ubah?',
    vacioTexto:
      'Minta dengan kata-kata Anda. Tidak ada yang ditulis ke proyek sampai Anda menerimanya, dan selalu bisa diurungkan.',
    ejemplo1: 'Ubah warna tombol utama dan bulatkan sudutnya',
    ejemplo2: 'Tambahkan formulir kontak dengan nama, email, dan pesan',
    ejemplo3: 'Cari kesalahan dalam kode dan perbaiki',
    pedir: 'Tulis perubahan yang Anda inginkan…',
    seguir: 'Minta penyesuaian lain…',
    archivos: 'Berkas yang diperhatikan (opsional)',
    enviar: 'Usulkan perubahan',
    detener: 'Hentikan',
    trabajando: 'Sedang mengerjakan proyek Anda…',
    fasePensando: 'Berpikir…',
    faseEscribiendo: 'Menulis jawaban…',
    faseEditando: (archivo: string): string => `Mengedit ${archivo}…`,
    faseRevisando: 'Memeriksa hasil…',
    plan: 'Rencana',
    sinPropuesta: 'Tidak ada perubahan berkas yang diusulkan.',
    sinPropuestaPista:
      'Model yang sangat kecil kadang mengaku sudah mengubah sesuatu padahal belum: coba model yang lebih besar atau asisten berlangganan.',
    editar: 'Edit',
    editarAyuda: 'Rapikan usulan secara manual (teks, emoji…) sebelum menerimanya.',
    guardarEdicion: 'Simpan perubahan',
    editado: 'Tersimpan: periksa lalu terima agar ditulis ke proyek.',
    descartado: 'Perubahan ditolak: berkas tetap seperti semula.',
    proponiendo: 'Mengusulkan…',
    faseLeyendo: 'Membaca berkas…',
    nueva: 'Percakapan baru',
    cambios: 'Perubahan',
    vista: 'Tampilan langsung',
    historial: 'Riwayat',
    pasos: (n: number): string => `Langkah: ${n}`,
    pasoLeer: 'Membaca',
    pasoBuscar: 'Mencari',
    pasoEditar: 'Mengusulkan mengubah',
    pasoCrear: 'Mengusulkan membuat',
    pasoBorrar: 'Mengusulkan menghapus',
    pasoCorregir: 'Memperbaiki usulan untuk',
    pasoOmitir: 'Tidak dibagikan',
    sinCambios: 'Setiap usulan perubahan tampil di sini: merah yang dihapus, hijau yang ditambah.',
    aMedias: 'Berhenti sebelum selesai. Anda bisa memintanya melanjutkan.',
    nada: 'Tidak berhasil mengusulkan perubahan. Minta lebih rinci atau pilih model yang lebih mampu.',
    aceptar: 'Terima',
    rechazar: 'Tolak',
    deshacer: 'Urungkan',
    aceptarTodo: 'Terima semua',
    rechazarTodo: 'Tolak semua',
    deshacerTodo: 'Urungkan semua',
    aceptado: 'Diterima',
    rechazado: 'Ditolak',
    nuevo: 'Baru',
    seBorra: 'Dihapus',
    quedan: (n: number): string => `Belum diputuskan: ${n}`,
    decidido: 'Semua diputuskan',
    iguales: (n: number): string => `Baris tanpa perubahan: ${n}`,
    seQuita: 'Dihapus',
    sePone: 'Ditambah',
    ajeno:
      'Berkas ini berubah di tempat lain. Agar tidak menimpa apa pun, minta lagi perubahannya.',
    fallos: (lista: string): string => `Tidak ditulis karena berubah di tempat lain: ${lista}`,
    enProyecto: 'Sudah ada di proyek Anda',
    historialVacio:
      'Percakapan tentang proyek ini tersimpan di sini, untuk dilanjutkan atau mengurungkan perubahan di lain hari.',
    resumen: (n: number, a: number, p: number): string =>
      `Berkas: ${n} · Diterima: ${a} · Belum: ${p}`,
    abrir: 'Buka',
    borrar: 'Hapus',
    borrarTexto:
      'Percakapan ini dihapus dan perubahannya tidak bisa lagi diurungkan dari sini. Berkas proyek tidak disentuh.',
    movil: 'Ponsel',
    tableta: 'Tablet',
    escritorio: 'Penuh',
    ancho: 'Lebar halaman',
    atras: 'Kembali',
    recargar: 'Muat ulang',
    navegador: 'Buka di peramban',
    vistaFallo: 'Halaman tidak terbuka. Periksa di sini apa yang kurang:',
    errores: (n: number): string => `Kesalahan di halaman: ${n}`,
    sinErrores: 'Tidak ada kesalahan di halaman',
    corregir: 'Minta diperbaiki',
    corregirTexto: (url: string): string =>
      `Halaman ${url} menampilkan kesalahan ini. Temukan penyebabnya dan perbaiki:`,
    sinProyectos:
      'Anda belum punya proyek. Tambahkan satu lalu kembali untuk mengeditnya dengan AI.',
    secretos: 'Sesuatu yang mirip kunci dihapus dari pesan Anda sebelum dikirim.',
    origen: 'Edit dengan AI',
  },
  versiones: {
    titulo: 'Versi',
    cambiar: 'Ubah',
    ocultar: 'Sembunyikan',
    verResumen: 'PHP, Python, Node…',
    resumenVacio: 'Belum ada versi dipilih',
    explicacion:
      'Pilih versi setiap bahasa untuk proyek ini. Saat diterapkan, konfigurasi diperbarui, prosesnya dimulai ulang, dan yang dibutuhkan dijalankan.',
    ninguna: 'Proyek ini tidak memakai bahasa dengan versi yang bisa dipilih.',
    automatica: 'Otomatis (yang diminta proyek)',
    elegir: (n: string): string => `Versi ${n}`,
    sinInstaladas: (n: string): string => `Belum ada versi ${n} yang terpasang`,
    instalarOtra: 'Pasang yang lain',
    aplicar: 'Terapkan',
    elijaOtra: 'Pilih versi lain dari daftar untuk menerapkan.',
    aplicado: 'Versi diubah.',
    fallo: 'Tidak dapat mengubah versi',
    falta: (n: string, v: string): string => `${n} ${v} (belum terpasang)`,
    puertosPhp: 'Internal PHP (FastCGI), tetap per versi',
  },
};
