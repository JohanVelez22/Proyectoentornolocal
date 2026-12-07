import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en id. Misma forma que `es.ts`. */
export const telegramPantallaId: TextosTelegramPantalla = {
  descripcion:
    'Bot Telegram Anda: koneksi, percakapan, model yang menjawab, dan peristiwa. Bagian ini hanya menjawab pertanyaan: tidak menjalankan tindakan dari obrolan.',
  etiquetaPestanas: 'Bagian Telegram',
  pestanas: {
    conexion: 'Koneksi',
    conversacion: 'Percakapan',
    modelo: 'Model',
    eventos: 'Peristiwa',
  },
  proximamente: 'Segera hadir',
  proximos: {
    comandos: 'Perintah dan izin',
    comandosAyuda: 'Pilih perintah yang diterima bot dan siapa yang boleh memakainya.',
    seguridad: 'Keamanan (PIN)',
    seguridadAyuda: 'Meminta PIN sebelum tindakan apa pun dari obrolan.',
  },
  tarjetaAjustes: {
    texto:
      'Telegram punya layar sendiri: koneksi, percakapan, model yang menjawab, dan peristiwa.',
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
    tipos: { mensaje: 'Pesan', comando: 'Perintah', respuesta: 'Balasan' },
    resultados: {
      ok: 'Berhasil',
      error: 'Galat',
      ignorado: 'Diabaikan',
      limitado: 'Batas',
      pendiente: 'Berjalan',
    },
    exportar: 'Ekspor CSV',
    exportado: 'CSV disimpan.',
    verEnRegistros: 'Lihat di Log',
    borrar: 'Hapus peristiwa',
    borrarTitulo: 'Hapus peristiwa Telegram?',
    borrarTexto: 'Menghapus daftar peristiwa di komputer ini. Tidak ada yang berubah di Telegram.',
    errorExportar: 'CSV tidak dapat diekspor',
  },
};

