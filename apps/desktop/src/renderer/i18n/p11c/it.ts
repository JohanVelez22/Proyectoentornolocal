import type { TextosP11c } from './es';

/** Refuerzos de seguridad (it). Misma forma que `es.ts`. */
export const p11cIt: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'Il backup contiene istruzioni di cui un backup non ha bisogno e che possono leggere o scrivere file o eseguire programmi su questo computer ({motivo}). Non è stato ripristinato nulla.',
    'git.config_no_confiable':
      'Il repository porta una configurazione propria ({clave}) che può eseguire programmi su questo computer. Se si fida, selezioni «Mi fido di questo repository» nel progetto.',
  },
  ui: {},
};
