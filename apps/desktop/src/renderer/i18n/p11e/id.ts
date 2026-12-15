/** Textos de la ronda de diseño del 15 dic (id); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eId: typeof p11eEs = {
  hecho: {
    configurado: 'Sudah diatur',
    listo: 'Siap',
    guardado: 'Tersimpan',
    conectado: 'Terhubung',
    pendiente: 'Menunggu',
    sinConfigurar: 'Belum diatur',
  },
  ayuda: {
    nota: 'Tidak ada yang dikirim: Zen-Pas terbuka dengan pertanyaan yang sudah ditulis agar Anda dapat memeriksanya.',
    ocultado: 'Kunci dan nama pengguna Anda disembunyikan.',
    queHacer: 'Yang dapat Anda lakukan',
  },
  juego: {
    descripcion:
      'Berlatih dan coba PHP, JavaScript, Python, SQL, Go, Java, dan Bash dengan yang terpasang di komputer ini.',
  },
  inicio: {
    avisos: 'Pemberitahuan komputer ini ({n})',
    avance: '{n} dari {m} langkah selesai',
    todoListo: 'Semua siap: {n} dari {m} langkah',
    iaInvitacion: 'AI lokal (opsional): Zen-Pas dapat menjawab dari komputer Anda, tanpa internet.',
  },
  servicios: {
    nadaPendiente: 'Tidak ada yang perlu dinyalakan',
  },
  errores: {
    'herramientas.juego_archivo':
      'Berkas itu tidak dapat dibuka atau disimpan di sini (harus berkas teks .php, .js, .py, .sql, .go, .java, atau .sh maksimal 256 KiB).',
  },
};
