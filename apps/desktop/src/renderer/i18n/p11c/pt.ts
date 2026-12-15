import type { TextosP11c } from './es';

/** Refuerzos de seguridad (pt). Misma forma que `es.ts`. */
export const p11cPt: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'O backup traz instruções de que um backup não precisa e que podem ler ou gravar arquivos ou executar programas neste computador ({motivo}). Nada foi restaurado.',
    'git.config_no_confiable':
      'O repositório traz configuração própria ({clave}) que pode executar programas neste computador. Se confiar nele, marque «Confio neste repositório» no projeto.',
  },
  ui: {},
};
