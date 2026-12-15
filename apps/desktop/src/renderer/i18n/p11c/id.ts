import type { TextosP11c } from './es';

/** Refuerzos de seguridad (id). Misma forma que `es.ts`. */
export const p11cId: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'Cadangan ini berisi instruksi yang tidak diperlukan sebuah cadangan dan yang dapat membaca atau menulis berkas atau menjalankan program di komputer ini ({motivo}). Tidak ada yang dipulihkan.',
    'git.config_no_confiable':
      'Repositori ini membawa konfigurasinya sendiri ({clave}) yang dapat menjalankan program di komputer ini. Jika Anda memercayainya, centang “Saya memercayai repositori ini” pada proyek.',
    'sitios.carpeta_no_apta':
      'Folder memuat karakter ({caracter}) yang tidak diterima server web dalam sebuah jalur. Gunakan folder tanpa $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Program "{nombre}" tidak ditemukan di PATH. Pasang program itu atau tulis jalur lengkapnya di perintah.',
  },
  ui: {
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
      copiarAyuda:
        'Menyalin perintah untuk mendaftarkan server di Claude Code. Perintah ini tidak memuat token: agen menerimanya saat Anda membukanya dari WolfCore Dev.',
      tokenCambia:
        'Token berubah setiap kali server dimulai. Agen yang dibuka sebelumnya tidak lagi terhubung: buka kembali dari WolfCore Dev atau hubungkan ulang.',
      reconectar: 'Hubungkan ulang asisten',
      regenerado: 'Token dibuat ulang. Buka kembali agen Anda dari WolfCore Dev.',
    },
  },
};
