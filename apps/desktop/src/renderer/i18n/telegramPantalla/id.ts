import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en id. Misma forma que `es.ts`. */
export const telegramPantallaId: TextosTelegramPantalla = {
  descripcion:
    'Bot Telegram Anda: koneksi, percakapan, model yang menjawab, peristiwa, perintah yang diizinkan, dan PIN keamanan.',
  etiquetaPestanas: 'Bagian Telegram',
  pestanas: {
    conexion: 'Koneksi',
    conversacion: 'Percakapan',
    modelo: 'Model',
    eventos: 'Peristiwa',
    comandos: 'Perintah dan izin',
    seguridad: 'Keamanan (PIN)',
  },
  tarjetaAjustes: {
    texto: 'Telegram punya layar sendiri: koneksi, percakapan, model yang menjawab, dan peristiwa.',
    abrir: 'Buka Telegram',
  },
  modelo: {
    titulo: 'Model yang menjawab',
    ayuda:
      'Teks bebas di obrolan dijawab Zen-Pas dengan model yang Anda pilih di sini: model di komputer ini atau penyedia mana pun yang diatur di AI.',
    responde: 'Menjawab dengan: {modelo}',
    sinModelo:
      'Saat ini tidak ada model yang tersedia: bot akan memberi tahu di obrolan bahwa ia tidak bisa menjawab.',
    nube: 'Pesan obrolan Telegram akan dikirim ke {proveedor}.',
    nubeAyuda:
      'Bot akan memberi tahu Anda di obrolan pada kali pertama dan menunggu «Ya» dari Anda. Penjaga rahasia tetap aktif: pesan berisi kunci tidak dikirim.',
    ultima: 'Jawaban terakhir: {modelo}, {segundos} dtk.',
    lentaTitulo: 'Model lokal lambat menjawab',
    lenta:
      'Jawaban terakhir memakan {segundos} dtk. Coba model lokal yang lebih ringan atau model cloud (teks obrolan lalu akan keluar dari komputer Anda).',
    irIa: 'Lihat model di AI',
    escribiendo: 'Saat model berpikir, obrolan menampilkan «sedang mengetik…».',
  },
  conversacion: {
    titulo: 'Percakapan',
    ayuda:
      'Apa yang diterima dan dikirim obrolan yang terhubung, tanpa token dan kunci. Hanya disimpan di komputer ini.',
    verComoChat: 'Tampilkan sebagai obrolan',
    mensajeRecibido: 'Pesan diterima pukul {hora}',
    mensajeEnviado: 'Pesan dikirim pukul {hora}',
    sistema: 'Sistem',
  },
  eventos: {
    titulo: 'Peristiwa',
    ayuda:
      'Setiap pesan, perintah, dan balasan bot, dengan id, obrolan, hasil, dan lama prosesnya. Tidak pernah berisi token atau kunci.',
    tope: '{n} peristiwa terakhir disimpan.',
    vacio: 'Belum ada peristiwa.',
    columnas: {
      id: 'Id',
      hora: 'Waktu',
      chat: 'Obrolan',
      usuario: 'Pengguna',
      tipo: 'Jenis',
      resumen: 'Ringkasan',
      resultado: 'Hasil',
      duracion: 'Durasi',
    },
    tipos: {
      mensaje: 'Pesan',
      comando: 'Perintah',
      respuesta: 'Balasan',
      pin: 'PIN',
      seguridad: 'Keamanan',
    },
    resultados: {
      ok: 'Berhasil',
      error: 'Galat',
      ignorado: 'Diabaikan',
      limitado: 'Batas',
      pendiente: 'Berjalan',
    },
    pin: {
      correcto: 'PIN benar',
      incorrecto: 'PIN salah',
    },
    exportar: 'Ekspor CSV',
    exportado: 'CSV disimpan.',
    verEnRegistros: 'Lihat di Log',
    borrar: 'Hapus peristiwa',
    borrarTitulo: 'Hapus peristiwa Telegram?',
    borrarTexto: 'Menghapus daftar peristiwa di komputer ini. Tidak ada yang berubah di Telegram.',
    errorExportar: 'CSV tidak dapat diekspor',
  },
  conexionPin: {
    texto:
      'Tindakan dari chat (menyalakan, mematikan, memulai ulang, atau menghentikan) awalnya mati dan selalu meminta PIN yang dibuat di sini, di aplikasi.',
    comandos: 'Perintah dan izin',
    seguridad: 'Keamanan (PIN)',
  },
  indicador: {
    bloqueado: 'Telegram: tindakan jarak jauh dikunci',
    notificacionTitulo: 'Tindakan jarak jauh Telegram dikunci',
    notificacion:
      'Ada 5 PIN salah. Tindakan dari chat dikunci sampai {hora}. Telegram juga diberi tahu.',
  },
  comandos: {
    titulo: 'Perintah dan izin',
    ayuda:
      'Bot hanya menerima daftar perintah tertutup ini. Bot tidak pernah menjalankan perintah bebas: teks bebas dijawab oleh Zen-Pas, yang tidak bisa mengubah apa pun.',
    consultasTitulo: 'Pertanyaan (tanpa PIN)',
    accionesTitulo: 'Tindakan (meminta PIN)',
    accionesAyuda:
      'Tindakan ini mengubah sesuatu di komputer ini. Awalnya mati: nyalakan hanya yang Anda perlukan. Masing-masing meminta PIN dan hanya menerima layanan atau proses yang ada.',
    sinPin: 'Untuk menyalakan tindakan, buat dulu PIN.',
    irSeguridad: 'Ke Keamanan (PIN)',
    limite:
      'Paling banyak {n} tindakan per menit. Setiap perintah dan hasil PIN-nya tersimpan di Peristiwa.',
    errorGuardar: 'Izin tidak bisa disimpan',
    consultas: {
      estado: 'Status layanan',
      servicios: 'Layanan dan proses beserta id-nya',
      disco: 'Ruang disk kosong',
      eventos: 'Peristiwa terbaru bot',
      ayuda: 'Daftar perintah',
      recuperar_pin: 'Mengirim kode ke email pemulihan Anda (tidak pernah ke chat)',
    },
    acciones: {
      encender: 'Menyalakan layanan',
      apagar: 'Mematikan layanan',
      reiniciar: 'Memulai ulang layanan',
      detener_proceso: 'Menghentikan proses proyek',
    },
  },
  seguridad: {
    pinTitulo: 'PIN tindakan jarak jauh',
    pinAyuda:
      'Tindakan dari Telegram meminta PIN ini. PIN hanya dibuat dan diubah di sini, tidak pernah dari chat. Yang disimpan hanya sidik jari terenkripsi (scrypt): tidak ada yang bisa membacanya.',
    sinPin: 'Belum ada PIN: tindakan jarak jauh tidak bisa dipakai.',
    conPin: 'PIN dibuat. Tersisa {n} percobaan sebelum dikunci.',
    pinNuevo: 'PIN baru',
    pinRepetir: 'Ulangi PIN',
    pinActual: 'PIN saat ini',
    pinFormato: '6 sampai 12 digit.',
    pinCorto: 'Disarankan 8 digit atau lebih: PIN pendek lebih mudah ditebak.',
    noCoinciden: 'PIN tidak cocok.',
    crear: 'Buat PIN',
    cambiar: 'Ubah PIN',
    quitar: 'Hapus PIN',
    quitarTitulo: 'Hapus PIN?',
    quitarTexto: 'Tindakan jarak jauh akan dimatikan. Ketik PIN saat ini untuk mengonfirmasi.',
    creado: 'PIN dibuat.',
    cambiado: 'PIN diubah.',
    quitado: 'PIN dihapus. Tindakan jarak jauh dimatikan.',
    error: 'Tindakan PIN tidak bisa diselesaikan',
    bloqueoTitulo: 'Tindakan jarak jauh dikunci',
    bloqueo:
      'Ada 5 PIN salah. Tindakan dari chat dikunci sampai {hora}. Penguncian berikutnya akan lebih lama.',
    comoFunciona:
      'Setelah 5 PIN salah, tindakan dikunci {minutos} menit (dua kali lipat setiap kali). Pesan berisi PIN dihapus dari chat begitu tiba.',
    olvidoTitulo: 'Lupa PIN?',
    olvidoAyuda: 'PIN hanya bisa direset di sini, di komputer ini. Telegram akan diberi tahu.',
    olvidoConCorreo: 'Kode akan dikirim ke {correo}. Ketikkan di sini bersama PIN baru.',
    olvidoSinCorreo:
      'Tidak ada email pemulihan: saat dikonfirmasi, PIN baru menggantikan yang lama.',
    enviarCodigo: 'Kirim kode',
    codigo: 'Kode dari email',
    restablecer: 'Reset PIN',
    restablecerTitulo: 'Reset PIN?',
    restablecerTexto: 'PIN lama tidak berlaku lagi, penguncian dicabut, dan Telegram diberi tahu.',
    restablecido: 'PIN direset.',
    codigoEnviado: 'Kode terkirim. Periksa email Anda: berlaku 10 menit.',
    correoTitulo: 'Email pemulihan (opsional)',
    correoAyuda:
      'Jika lupa PIN, kode untuk meresetnya dikirim ke sini. Kode dikirim dengan penyedia SMTP dari Email, lewat koneksi terenkripsi (TLS); kata sandinya tetap terenkripsi di komputer ini.',
    correoVinculado: 'Tertaut: {correo} (dengan {proveedor}).',
    sinProveedores: 'Atur dulu penyedia email beserta kata sandinya di Email.',
    irCorreo: 'Buka Email',
    direccion: 'Alamat email',
    proveedor: 'Penyedia SMTP',
    enviarVerificacion: 'Kirim kode verifikasi',
    verificar: 'Verifikasi',
    vincularTitulo: 'Kirim kode ke {correo}?',
    vincularTexto: 'Email sungguhan akan dikirim dengan {proveedor}. Paling banyak 3 kode per jam.',
    vinculado: 'Email pemulihan tertaut.',
    cambiarCorreo: 'Ubah email',
    quitarCorreo: 'Hapus email',
    quitarCorreoTitulo: 'Hapus email pemulihan?',
    quitarCorreoTexto: 'Jika lupa PIN, Anda bisa meresetnya di sini tanpa kode.',
    restantes: 'Anda masih bisa meminta {n} kode lagi dalam jam ini.',
    autorizarAyuda:
      'Untuk mengubah atau menghapus email, ketik PIN saat ini atau kode yang akan dikirim ke {correo}.',
    enviarCodigoActual: 'Kirim kode ke email saya saat ini',
    codigoActual: 'Kode dari email saat ini',
    cancelar: 'Batal',
  },
  q9: {
    pasos: {
      titulo: 'Memulai',
      hecho: 'Selesai',
      pendiente: 'Belum',
      token: 'Tempel token bot',
      tokenSiguiente: 'Minta ke @BotFather dengan /newbot lalu tempel di bawah.',
      encender: 'Nyalakan bot',
      encenderSiguiente: 'Aktifkan «{interruptor}» dan tunggu sampai status menjadi «{conectado}».',
      start: 'Kirim /start ke {bot}',
      startSiguiente: 'Buka chat bot di Telegram dan kirim /start.',
      confirmar: 'Konfirmasi chat di aplikasi',
      confirmarSiguiente: 'Klik «{aprobar}» pada permintaan yang muncul di bawah.',
      listo: 'Semua siap: bot hanya membalas chat Anda.',
      abrirTelegram: 'Buka di Telegram',
      copiarStart: 'Salin /start',
      copiado: '/start disalin',
      suBot: 'bot Anda',
    },
    ignorado: 'Ada pesan dari {usuario} yang bukan /start: kirim /start.',
    webhook: {
      titulo: 'Bot ini memiliki webhook aktif',
      texto:
        'Telegram mengirim pesan bot ini ke alamat lain, jadi WolfCore Dev tidak bisa membacanya. Jika bot hanya untuk WolfCore Dev, hapus webhook-nya.',
      quitar: 'Hapus webhook',
      confirmarTitulo: 'Hapus webhook?',
      confirmarTexto:
        'Program atau layanan yang memakai webhook itu tidak akan menerima pesan bot ini lagi. Pesan yang tertunda tidak dihapus.',
      quitado: 'Webhook dihapus: bot kembali mendengarkan.',
    },
    comprobarToken: 'Periksa token',
    enviarPrueba: 'Kirim pesan uji',
    pruebaEnviada: 'Pesan uji terkirim ke chat Anda.',
    pruebaSinChat: 'Tautkan chat untuk mengirim pesan uji.',
    nube: {
      ayuda:
        'Demi keamanan, izin agar pesan chat dikirim ke cloud hanya diberikan di sini, tidak pernah dari Telegram. Pelindung rahasia tetap aktif.',
      permitir: 'Izinkan pengiriman',
      retirar: 'Cabut izin',
      confirmarTitulo: 'Kirim pesan chat ke {proveedor}?',
      confirmarTexto:
        'Apa yang Anda ketik atau diktekan di Telegram akan keluar dari komputer ke penyedia tersebut. Anda bisa mencabut izin kapan saja.',
      pendiente:
        'Sampai Anda mengizinkan, bot membalas di chat bahwa hal ini disetujui di aplikasi.',
    },
    voz: {
      titulo: 'Balas dengan suara',
      ayuda:
        'Selain teks, bot bisa mengirim jawaban sebagai pesan suara yang dibuat di komputer ini dengan suara alami yang dipilih di AI › Suara.',
      modos: {
        nunca: 'Tidak pernah',
        voz: 'Saat diajak bicara dengan audio',
        siempre: 'Selalu',
      },
      usa: 'Suara: {voz}',
      sinNeuronal:
        'Suara baca yang dipilih di AI › Suara bukan suara alami: bot hanya membalas dengan teks.',
      irVoz: 'Pilih suara di AI › Suara',
    },
    chat: {
      hoy: 'Hari ini',
      ayer: 'Kemarin',
      entregado: 'Terkirim',
      notaVoz: 'Pesan suara',
      transcripcion: 'Transkrip',
      sinAudio: 'Audio tidak disimpan: hanya transkripnya.',
      respuestaVoz: 'Balasan suara',
      avatar: 'Zen-Pas',
    },
    eventos: {
      copiarId: 'Salin id',
      idCopiado: 'Id disalin',
    },
  },
};
