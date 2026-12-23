import type { TextosP11c } from './es';
import { p12Id } from '../p12/id';

/** Refuerzos de seguridad (id). Misma forma que `es.ts`. */
export const p11cId: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      'Repositori ini memiliki submodul, yang membawa konfigurasinya sendiri dan dapat menjalankan program di komputer ini. Operasi ini tidak dijalankan pada proyek yang belum dipercaya: jika Anda mengetahui asalnya, gunakan “Percayai proyek ini”.',
    'bd.respaldo_peligroso':
      'Cadangan ini berisi instruksi yang tidak diperlukan sebuah cadangan dan yang dapat membaca atau menulis berkas atau menjalankan program di komputer ini ({motivo}). Tidak ada yang dipulihkan.',
    'git.config_no_confiable': p12Id.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'Folder memuat karakter ({caracter}) yang tidak diterima server web dalam sebuah jalur. Gunakan folder tanpa $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Program "{nombre}" tidak ditemukan di PATH. Pasang program itu atau tulis jalur lengkapnya di perintah.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'Seluruh riwayat git ikut serta: semua yang pernah di-commit, termasuk yang kemudian dihapus. Periksa bahwa commit lama tidak memuat kunci sebelum membagikan berkas.',
      avisoPlantillaEnv:
        '{archivos} ikut serta apa adanya, tanpa enkripsi: pastikan hanya berisi nilai contoh dan tidak ada kunci asli.',
    },
    confianza: {
      gitApagado: 'Proyek belum dipercaya: hook dan filter git repositori ini dimatikan.',
      remotoApagado:
        'Proyek belum dipercaya: WolfCore Dev tidak memeriksa remote-nya sendiri, jadi tidak ada kabar baru di sini.',
      confiar: 'Percayai proyek ini',
      titulo: 'Percayai proyek ini?',
      texto:
        'Setelah dipercaya, git akan menjalankan hook dan filter yang ditentukan repositori ini, dan WolfCore Dev dapat memeriksa remote serta menjalankan resepnya. Lakukan hanya jika Anda mengetahui asal kodenya.',
      hecho: 'Proyek ditandai sebagai tepercaya.',
    },
    correo: {
      reintentar: 'Coba lagi',
      reanudado: 'Pemberitahuan email dilanjutkan: pemberitahuan berikutnya akan dikirim.',
    },
    respaldo: {
      incompleta: 'Tidak lengkap',
      tituloNube: 'Cadangan tersimpan, tetapi tidak lengkap',
      tituloCopia: 'Cadangan terakhir tidak lengkap',
      intro: 'Tidak semua yang diminta ikut masuk. Cadangan lengkap sebelumnya tidak dihapus.',
      mas: 'Dan {n} lainnya.',
      instanciaNoIncluida:
        'Basis data {instancia} tidak disertakan: instans mati atau tidak merespons.',
    },
    mcp: {
      sinPreguntar: 'Izinkan tanpa bertanya',
      sinPreguntarAyuda:
        'Saat mati, WolfCore Dev meminta konfirmasi Anda setiap kali asisten ingin menghentikan layanan, menutup tunnel, menarik perubahan git, atau membuat acara di kalender Anda. Jika sudah Anda aktifkan sebelumnya, kini juga berlaku untuk membuat acara. Aktifkan hanya jika Anda memercayai asisten yang terhubung. Menghapus, memulihkan, menerbitkan, dan menjalankan resep selalu meminta konfirmasi.',
      avisoAgenda:
        'Asisten yang terhubung dapat membaca kalender Anda, termasuk acara dari Google Calendar. Hubungkan hanya asisten yang Anda percayai.',
      campoServicio: 'Layanan',
      notaModo:
        'Secara bawaan, setiap asisten terhubung melalui “wolf mcp”: berkasnya hanya berisi perintah untuk menjalankannya, tanpa token, dan koneksi tetap berlaku walaupun WolfCore Dev dimulai ulang. Asisten yang terhubung lewat HTTP hanya berfungsi jika dibuka dari WolfCore Dev (AI › Agen).',
      antiguo: 'Terhubung lewat HTTP: berhenti berfungsi setiap kali WolfCore Dev dimulai ulang.',
      cambiarPuente: 'Beralih ke wolf mcp',
      conectarHttp: 'Hubungkan lewat HTTP',
      copiarAyudaPuente:
        'Menyalin perintah yang mendaftarkan server di Claude Code melalui “wolf mcp”: tanpa token dan tetap berlaku walaupun WolfCore Dev dimulai ulang. Termasuk alternatif HTTP: perintahnya berlaku di PowerShell dan bash; di cmd gunakan blok JSON.',
      tokenCambiaPuente:
        'Token berubah setiap kali server dimulai. Asisten yang terhubung melalui “wolf mcp” tidak terpengaruh; yang terhubung lewat HTTP berhenti terhubung: ubah di Hubungkan asisten.',
      reconectar: 'Hubungkan ulang asisten',
      regenerado: 'Token dibuat ulang. Buka kembali agen Anda dari WolfCore Dev.',
    },
  },
};
