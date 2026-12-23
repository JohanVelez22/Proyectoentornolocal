import type { TextosR20 } from './es';

export const r20Id: TextosR20 = {
  pin: {
    recTitulo: 'Kode pemulihan',
    recTexto:
      'Simpan di luar komputer ini: di kertas atau di pengelola kata sandi Anda. Kode hanya ditampilkan sekali dan berguna untuk membuat PIN baru jika Anda lupa PIN saat ini.',
    recGuardado: 'Sudah saya simpan',
    recHay: 'Anda punya kode pemulihan yang tersimpan.',
    recFalta: 'Anda belum punya kode pemulihan.',
    recCrear: 'Buat kode baru',
    recCrearTexto: 'Kode sebelumnya tidak berlaku lagi. Ketik PIN Anda saat ini.',
    olvidoAyuda:
      'Hanya dapat disetel ulang di komputer ini dan dengan bukti bahwa itu Anda. Obrolan Anda akan diberi tahu.',
    como: 'Cara membuktikan bahwa itu Anda',
    porCodigo: 'Kode pemulihan',
    porCorreo: 'Kode lewat email',
    porEspera: 'Tunggu 24 jam',
    esperaTexto:
      'Jika Anda tidak punya kode maupun email, mintalah masa tunggu 24 jam. Obrolan Anda diberi tahu dan dapat membatalkannya dengan /cancelar_espera, kalau-kalau orang lain yang memintanya. Setelah selesai Anda dapat membuat PIN baru; tindakan jarak jauh akan dimatikan.',
    esperaPedir: 'Mulai masa tunggu',
    esperaCancelar: 'Batalkan masa tunggu',
    esperaHasta: 'Anda dapat membuat PIN baru mulai {fecha}.',
    esperaLista: 'Masa tunggu selesai: sekarang Anda dapat membuat PIN baru.',
    correoPin: 'Ketik PIN Anda saat ini untuk menautkan email.',
    correoCuales:
      'Kode dapat dikirim ke alamat mana pun, termasuk Outlook atau Hotmail. Untuk mengirimnya, gunakan Gmail dengan sandi aplikasi; Microsoft tidak lagi mengizinkan pengiriman dengan kata sandi dari Outlook maupun Hotmail.',
    quitarCorreoTexto:
      'Jika lupa PIN, Anda hanya dapat menyetel ulangnya dengan kode pemulihan atau menunggu 24 jam.',
    sinProveedorGuia:
      'Untuk mengirim kode, aplikasi perlu akun yang mengirim email. Yang paling mudah adalah Gmail Anda: siap dalam semenit. Kode bisa sampai ke alamat mana pun, termasuk Outlook atau Hotmail.',
    configurarGmail: 'Atur dengan Gmail',
  },
  gmail: {
    titulo: 'Cara mengirim dengan Gmail Anda',
    paso1: 'Aktifkan Verifikasi 2 Langkah di akun Google Anda, jika belum.',
    paso2: 'Buat sandi aplikasi (16 huruf). Itu bukan sandi akun Anda dan bisa dihapus kapan saja.',
    paso3:
      'Ketik alamat Gmail Anda di bawah sebagai pengguna dan tempel sandi aplikasi itu. Pengirim terisi sendiri.',
    boton: 'Buat sandi aplikasi',
  },
  comandos: {
    proyectos: 'Proyek Anda dan apakah sedang menyala',
    cancelar_espera: 'Menghentikan masa tunggu 24 jam untuk menyetel ulang PIN',
    git: 'Branch, perubahan yang belum di-commit, dan commit terakhir',
    captura: 'Gambar layar komputer ini',
    tunel: 'Membuka atau menutup tautan publik sebuah proyek',
    compartidas: 'Perintah, izin, dan PIN ini berlaku juga untuk WhatsApp.',
  },
  wa: {
    resumen:
      'Terima pemberitahuan dan mengobrol dengan komputer Anda lewat WhatsApp. Ada dua cara: WAHA, yang ditautkan dengan kode QR, dan cara resmi dari Meta.',
    titulo: 'Mengobrol lewat WhatsApp',
    texto:
      'Mintalah hal yang sama seperti di Telegram: status layanan, proyek, tangkapan layar, tautan publik, perubahan Git, dan pertanyaan kepada Zen-Pas, juga dengan pesan suara. PIN dan izinnya sama.',
    permisos: 'Izin dan PIN',
    via: 'Cara terhubung',
    viaWaha: 'Kode QR (WAHA)',
    viaMeta: 'Resmi dari Meta',
    wahaTexto:
      'Gratis dan tanpa akun Meta. WAHA bersumber terbuka, berjalan di kontainer Docker atau Podman di komputer ini, dan ditautkan seperti WhatsApp Web.',
    wahaRiesgo:
      'WAHA bukan jalur resmi dari Meta: WhatsApp bisa menangguhkan nomor. Dengan perlindungan aplikasi, risikonya rendah: hanya membalas nomor Anda, tidak pernah menulis duluan atau ke orang lain, tidak mengirim pesan massal, dan membalas dengan tempo manusia (menandai dibaca, menampilkan "sedang mengetik…", dan memberi jeda antar balasan). Pilihan paling aman adalah menautkan nomor kedua.',
    metaTexto:
      'Tidak membahayakan nomor Anda. Perlu langkah 1 dan 2 dari asisten pemberitahuan di bawah, serta App Secret. Meta hanya mengizinkan balasan dalam 24 jam setelah pesan terakhir Anda.',
    telefono: 'Nomor WhatsApp Anda',
    telefonoAyuda:
      'Dengan kode negara (misalnya 57 300 123 4567). Aplikasi hanya melayani nomor ini.',
    motor: 'Kontainer dengan',
    tunel: 'Tautan publik dengan',
    encender: 'Nyalakan',
    apagar: 'Matikan',
    encenderTitulo: 'Nyalakan obrolan lewat WhatsApp?',
    encenderBaja:
      'WAHA akan diunduh (sekitar {mb} MB, hanya pertama kali) dan dijalankan di komputer ini.',
    encenderWaha: 'WAHA akan dijalankan di komputer ini.',
    encenderMeta: 'Akan dibuka tautan publik yang hanya menerima pesan bertanda tangan Meta.',
    fases: {
      apagado: 'Mati',
      descargando: 'Mengunduh WAHA…',
      arrancando: 'Memulai…',
      qr: 'Menunggu Anda memindai kode',
      telefono: 'Konfirmasikan penautan di ponsel Anda',
      conectado: 'Terhubung',
      tunel: 'Membuka tautan…',
      registrando: 'Mengirim alamat ke Meta…',
      error: 'Tidak dapat terhubung',
    },
    qrTexto:
      'Di ponsel, buka WhatsApp › Perangkat tertaut › Tautkan perangkat, lalu pindai kode ini. Kode berubah setiap beberapa detik.',
    qrAlt: 'Kode QR untuk menautkan WhatsApp',
    otroQr: 'Buat kode lain',
    vinculadoOtro: 'Tertaut: +{numero}. Kirim /ayuda kepadanya dari WhatsApp Anda.',
    vinculadoPropio:
      'Nomor Anda sendiri yang tertaut: tulis /ayuda di obrolan dengan diri sendiri.',
    listoMeta: 'Kirim /ayuda ke nomor akun Meta Anda.',
    secreto: 'App Secret dari Meta',
    secretoAyuda:
      'Di aplikasi Meta Anda: Pengaturan › Dasar › App Secret (kunci rahasia). Dipakai untuk memastikan setiap pesan berasal dari Meta. Disimpan terenkripsi.',
    secretoHay: 'App Secret tersimpan.',
    webhookTexto:
      'Hanya pertama kali: di Meta buka WhatsApp › Konfigurasi, tempel kedua nilai ini, tekan “Verifikasi dan simpan”, lalu aktifkan kolom “messages”.',
    url: 'URL callback',
    verificacion: 'Token verifikasi',
    webhookBien: 'Meta sudah mengirimkan pesan.',
    avisos: 'Kirim juga pemberitahuan aplikasi ke obrolan ini',
    desvincular: 'Putuskan tautan',
    desvincularTitulo: 'Putuskan tautan WhatsApp?',
    desvincularTexto: 'Sesi ditutup dan data tersimpan dari obrolan ini dihapus dari komputer ini.',
  },
  salir: {
    detalle: 'Jika dibiarkan menyala, proyek Anda tetap berjalan saat aplikasi ditutup.',
  },
  aislado: {
    titulo: 'Lingkungan terisolasi',
    texto:
      'Membuka konsol di kontainer sekali pakai: folder proyek hanya bisa dibaca, tanpa koneksi, dan dihapus saat keluar. Tempel perintah ini di terminal.',
    nota: 'Isolasinya lebih lemah daripada mesin virtual karena berbagi kernel sistem. Untuk program yang tidak Anda percayai, gunakan Alat › Mesin virtual.',
    requiere: 'Memerlukan Docker atau Podman.',
  },
  codigos: {
    'telegram.prueba_requerida':
      'Untuk membuat PIN baru diperlukan kode pemulihan, kode dari email, atau selesainya masa tunggu 24 jam.',
    'telegram.recuperacion_incorrecta': 'Kode pemulihan salah. Periksa setiap huruf dan angka.',
    'whatsapp.waha_fallo':
      'WAHA tidak merespons atau tidak dapat ditautkan. Pastikan Docker atau Podman berjalan, lalu tekan “Nyalakan”.',
    'whatsapp.waha_puerto':
      'Tidak ada port kosong untuk WAHA. Tutup salah satu program dan coba lagi.',
    'whatsapp.secreto_invalido':
      'App Secret tidak valid: terdiri dari 32 karakter, angka dan huruf a sampai f.',
    'whatsapp.webhook_rechazado':
      'Meta tidak menerima alamat itu. Periksa App Secret dan izin token, lalu nyalakan lagi.',
  },
};
