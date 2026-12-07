import type { IdiomaUi } from '@pel/core';
import { retosPt } from './pt';
import { retosFr } from './fr';
import { retosDe } from './de';
import { retosIt } from './it';
import { retosRu } from './ru';
import { retosZh } from './zh';
import { retosJa } from './ja';
import { retosKo } from './ko';
import { retosHi } from './hi';
import { retosTr } from './tr';
import { retosId } from './id';
import { retosPl } from './pl';
import { retosNl } from './nl';
import { retosUk } from './uk';
import type { TextosRetos } from './tipos';

export type { TextoRetoTraducido, TextosRetos } from './tipos';

/**
 * Textos de los retos en los idiomas que no son español ni inglés (esos dos viven en ).
 * Lo que falte en un idioma se muestra en inglés.
 */
export const TEXTOS_RETOS: Partial<Record<IdiomaUi, TextosRetos>> = {
  pt: retosPt,
  fr: retosFr,
  de: retosDe,
  it: retosIt,
  ru: retosRu,
  zh: retosZh,
  ja: retosJa,
  ko: retosKo,
  hi: retosHi,
  tr: retosTr,
  id: retosId,
  pl: retosPl,
  nl: retosNl,
  uk: retosUk,
};
