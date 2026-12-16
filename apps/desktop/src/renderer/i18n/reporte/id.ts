/** Textos de «Reportar un problema» (id); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reporteId: typeof reporteEs = {
  boton: 'Laporkan masalah',
  esteError: 'Laporkan masalah ini',
  titulo: 'Laporkan masalah',
  intro:
    'Ceritakan apa yang terjadi dengan kata-kata Anda sendiri. Tidak ada yang dikirim dari sini: Anda menyalin teksnya dan menempelkannya di halaman laporan GitHub.',
  publico:
    'Laporan bersifat publik: siapa pun dapat membacanya. Jangan menulis kata sandi, kunci, atau data klien Anda.',
  cuenta: 'Untuk menerbitkan laporan, Anda memerlukan akun GitHub (gratis).',
  hacia: 'Apa yang sedang Anda lakukan?',
  haciaEjemplo: 'Misalnya: saya menyalakan MySQL dari Layanan.',
  esperaba: 'Apa yang Anda harapkan terjadi?',
  esperabaEjemplo: 'Misalnya: MySQL tetap menyala.',
  paso: 'Apa yang sebenarnya terjadi?',
  pasoEjemplo: 'Misalnya: muncul pesan kesalahan dan tetap mati.',
  incluir: 'Sertakan ringkasan teknis (disarankan)',
  incluirAyuda:
    'Berisi versi WolfCore Dev, versi sistem Anda, layanan Anda, dan kesalahan terakhir. Tidak berisi nama pengguna, jalur, proyek, domain, alamat IP, atau email Anda.',
  vista: 'Inilah semua yang akan disalin',
  vistaAyuda:
    'Baca sebelum menyalin. Yang tampak pribadi sudah diganti dengan tanda seperti [ruta] atau [correo].',
  preparando: 'Menyiapkan ringkasan teknis…',
  sinResumen:
    'Ringkasan teknis tidak dapat disiapkan. Anda dapat menyalin laporan tanpa ringkasan.',
  copiarAbrir: 'Salin dan buka GitHub',
  soloCopiar: 'Salin saja',
  copiado: 'Teks disalin',
  copiadoPegar: 'Tempelkan di halaman yang terbuka (Ctrl+V) dan terbitkan di sana.',
  faltaTexto: 'Tulis setidaknya apa yang terjadi.',
  encabezados: {
    hacia: 'Yang sedang saya lakukan',
    esperaba: 'Yang saya harapkan',
    paso: 'Yang terjadi',
    sinRespuesta: '(tanpa jawaban)',
  },
  resumen: {
    titulo: 'Ringkasan teknis',
    sistema: 'Sistem',
    servicios: 'Layanan',
    sinVersion: 'tanpa versi',
    encendido: 'menyala',
    apagado: 'mati',
    iniciando: 'memulai',
    error: 'bermasalah',
    externo: 'eksternal',
    errores: 'Kesalahan terakhir di sesi ini',
    sinErrores: 'tidak ada',
    sinCodigo: 'tanpa kode',
  },
  errorEn: 'Di {herramienta}: {error}',
  guia: {
    boton: 'Panduan untuk pemula',
    inicio: 'Lebih suka membacanya langkah demi langkah?',
    inicioEnlace: 'Buka panduan untuk pemula',
  },
};
