import { SUPERFICIES } from '../../src/shared/superficies';

/**
 * Superficies del tema (D2) sobre las que se pinta texto de estado y acento: página, lateral,
 * tarjeta y elevada (la hundida solo lleva texto normal, que se comprueba aparte). Las pruebas de
 * contraste las añaden a los fondos que ya comprobaban.
 */
const de = (t: keyof typeof SUPERFICIES): string[] => {
  const s = SUPERFICIES[t];
  return [s.pagina, s.lateral, s.tarjeta, s.elevada];
};

export const FONDOS_D2 = { claro: de('claro'), oscuro: de('oscuro') } as const;
