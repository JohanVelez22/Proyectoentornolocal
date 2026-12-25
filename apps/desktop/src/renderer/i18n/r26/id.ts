/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Id: TextosR26 = {
  recorridos: {
    noMientrasCorre: 'Tidak bisa menghapus saat alur berjalan.',
    paraguas: {
      titulo: 'Periksa proyek',
      funcionamiento: 'Fungsi',
      seguridad: 'Keamanan',
    },
    titulo: 'Alur',
    intro:
      'Pengujian yang menelusuri situs lokal Anda seperti yang dilakukan seseorang: setiap langkah meninggalkan tangkapan layar dan, jika ada yang gagal, kami memberi tahu di langkah mana dan cara memperbaikinya.',
    aviso:
      'Hanya dijalankan terhadap situs lokal proyek. Kredensial uji disimpan terenkripsi secara terpisah, tidak pernah di dalam berkas alur.',
    sinRecorridos: 'Proyek ini belum memiliki alur.',
    sinRecorridosNota:
      'Buat satu atau jelaskan kepada AI. Alur disimpan sebagai berkas .md yang mudah dibaca di dalam .wolfcore/recorridos, agar dapat diversikan bersama proyek Anda.',
    paso: 'langkah',
    pasos: 'langkah',
    noSePudoLeer: 'Alur ini tidak dapat dibaca',
    correr: 'Jalankan',
    correrTodos: 'Jalankan semua',
    nuevo: 'Alur baru',
    generarIa: 'Buat dengan AI',
    probarIa: 'Uji dengan AI',
    ia: {
      describe: 'Jelaskan dengan bahasa biasa alur yang ingin Anda uji',
      marcador:
        'Misalnya: buka /login, ketik email dan kata sandi, klik «Masuk» lalu periksa «Dasbor» muncul.',
      generar: 'Buat alur',
      generado: 'Alur dibuat. Tinjau dan coba.',
      errorGenerar: 'Tidak dapat membuat alur. Coba jelaskan lebih rinci.',
      probar: 'Uji sekarang',
      probado: 'Alur diuji dan disimpan. Tinjau.',
      errorProbar: 'Pengujian tidak dapat selesai. Coba jelaskan lebih rinci.',
      avisoNubePaginas: 'Konten halaman lokal Anda akan dikirim ke {proveedor}. Lanjutkan?',
    },
    informeAgente: 'Dibuat oleh «Uji dengan AI»',
    credenciales: {
      titulo: 'Kredensial uji proyek',
      descripcion:
        'Agar «Uji dengan AI» bisa masuk. Disimpan terenkripsi di perangkat Anda; AI hanya merujuknya berdasarkan nama dan tidak pernah melihat nilainya.',
      campo: 'Nama (mis. pengguna, kata sandi)',
      valor: 'Nilai',
      vacias: 'Belum ada kredensial uji.',
    },
    detener: 'Hentikan',
    borrar: 'Hapus',
    confirmarBorrar: 'Hapus alur «{nombre}»? Kredensial ujinya juga akan dihapus.',
    corriendo: 'Memutar «{nombre}»…',
    pasoActual: 'Langkah {n}',
    exito: 'Semua langkah lulus.',
    falloEn: 'Gagal pada langkah {n}.',
    rechazado: 'Tidak dapat dijalankan: {motivo}',
    comoArreglar: 'Cara memperbaikinya',
    descripcionPaso: {
      ir: 'Buka {ruta}',
      pulsar: 'Klik «{objetivo}»',
      escribir: 'Ketik di «{campo}»',
      escribirSecreto: 'Ketik kredensial uji di «{campo}»',
      verTexto: 'Pastikan «{texto}» muncul',
      verEstado: 'Periksa kode respons {codigo}',
      esperar: 'Tunggu {ms} ms',
    },
    evidenciaTitulo: 'Tangkapan layar',
    borrarCapturas: 'Hapus tangkapan layar',
    capturasBorradas: 'Tangkapan layar dihapus.',
    copiarInforme: 'Salin laporan',
    informeCopiado: 'Laporan disalin.',
    nombreNuevo: 'Alur baru',
    nuevoCreado: 'Alur dibuat. Edit di .wolfcore/recorridos untuk menambahkan langkah.',
    iaProximamente: 'Bantuan AI untuk alur hadir di versi ini juga.',
  },
};
