import type { TextosP11c } from './es';

/** Refuerzos de seguridad (fr). Misma forma que `es.ts`. */
export const p11cFr: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'La sauvegarde contient des instructions dont une sauvegarde n’a pas besoin et qui peuvent lire ou écrire des fichiers ou exécuter des programmes sur cet ordinateur ({motivo}). Rien n’a été restauré.',
    'git.config_no_confiable':
      'Le dépôt apporte sa propre configuration ({clave}), qui peut exécuter des programmes sur cet ordinateur. Si vous lui faites confiance, cochez « Je fais confiance à ce dépôt » dans le projet.',
  },
  ui: {},
};
