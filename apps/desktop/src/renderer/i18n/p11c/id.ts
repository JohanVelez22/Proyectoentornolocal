import type { TextosP11c } from './es';

/** Refuerzos de seguridad (id). Misma forma que `es.ts`. */
export const p11cId: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'Cadangan ini berisi instruksi yang tidak diperlukan sebuah cadangan dan yang dapat membaca atau menulis berkas atau menjalankan program di komputer ini ({motivo}). Tidak ada yang dipulihkan.',
    'git.config_no_confiable':
      'Repositori ini membawa konfigurasinya sendiri ({clave}) yang dapat menjalankan program di komputer ini. Jika Anda memercayainya, centang “Saya memercayai repositori ini” pada proyek.',
  },
  ui: {},
};
