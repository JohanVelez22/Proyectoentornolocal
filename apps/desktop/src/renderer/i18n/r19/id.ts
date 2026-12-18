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
    seguirAyuda: 'Ikuti repositori apa pun: ketik pemilik/nama atau tempel alamatnya.',
    dejar: 'Berhenti mengikuti',
    siguiendo: 'Diikuti',
    perdido: (repo: string): string =>
      `GitHub tidak lagi menemukan ${repo}: mungkin diganti nama, dijadikan privat, atau dihapus.`,
    vacio: 'Belum ada repositori. Publikasikan proyek dari Proyek atau ikuti satu.',
    volver: 'Semua repositori',
    privado: 'Privat',
    publico: 'Publik',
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
};
