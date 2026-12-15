import type { TextosP11c } from './es';

/** Refuerzos de seguridad (pl). Misma forma que `es.ts`. */
export const p11cPl: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'Kopia zapasowa zawiera instrukcje, których kopia nie potrzebuje, a które mogą odczytywać lub zapisywać pliki albo uruchamiać programy na tym komputerze ({motivo}). Niczego nie przywrócono.',
    'git.config_no_confiable':
      'Repozytorium zawiera własną konfigurację ({clave}), która może uruchamiać programy na tym komputerze. Jeśli Pan/Pani mu ufa, proszę zaznaczyć w projekcie „Ufam temu repozytorium”.',
  },
  ui: {},
};
