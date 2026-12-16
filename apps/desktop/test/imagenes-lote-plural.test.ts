import { describe, expect, it } from 'vitest';
import { deExtra } from '../src/renderer/i18n/extra/de';
import { itExtra } from '../src/renderer/i18n/extra/it';
import { nlExtra } from '../src/renderer/i18n/extra/nl';
import { en } from '../src/renderer/i18n/en';
import { es } from '../src/renderer/i18n/es';
import { fr } from '../src/renderer/i18n/fr';
import { pt } from '../src/renderer/i18n/pt';

type Resumen = (ok: number, mal: number) => string;
const resumen = (d: unknown): Resumen =>
  (d as { herramientas: { imagenes: { loteResumen: Resumen } } }).herramientas.imagenes.loteResumen;

describe('loteResumen: una sola copia en singular', () => {
  const casos: [string, unknown, string, string, string][] = [
    [
      'es',
      es,
      'Listo: 1 copia creada.',
      'Listo: 1 copia creada y 2 con error.',
      'Listo: 3 copias creadas.',
    ],
    [
      'en',
      en,
      'Done: 1 copy created.',
      'Done: 1 copy created and 2 failed.',
      'Done: 3 copies created.',
    ],
    [
      'pt',
      pt,
      'Concluído: 1 cópia criada.',
      'Concluído: 1 cópia criada e 2 com erro.',
      'Concluído: 3 cópias criadas.',
    ],
    [
      'fr',
      fr,
      'Terminé : 1 copie créée.',
      'Terminé : 1 copie créée et 2 en erreur.',
      'Terminé : 3 copies créées.',
    ],
    [
      'de',
      deExtra,
      'Fertig: 1 Kopie erstellt.',
      'Fertig: 1 Kopie erstellt, 2 mit Fehler.',
      'Fertig: 3 Kopien erstellt.',
    ],
    [
      'it',
      itExtra,
      'Fatto: 1 copia creata.',
      'Fatto: 1 copia creata e 2 con errore.',
      'Fatto: 3 copie create.',
    ],
    [
      'nl',
      nlExtra,
      'Klaar: 1 kopie gemaakt.',
      'Klaar: 1 kopie gemaakt en 2 met fout.',
      'Klaar: 3 kopieën gemaakt.',
    ],
  ];
  it.each(casos)('%s', (_id, dic, uno, unoMal, varias) => {
    const f = resumen(dic);
    expect(f(1, 0)).toBe(uno);
    expect(f(1, 2)).toBe(unoMal);
    expect(f(3, 0)).toBe(varias);
  });
});
