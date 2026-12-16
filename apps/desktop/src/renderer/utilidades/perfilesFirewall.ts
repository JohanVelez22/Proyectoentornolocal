import { localeIntl, textos } from '../i18n';

/**
 * Perfiles del cortafuegos de Windows («Private, Public»), en el idioma de la interfaz y como una
 * lista natural («privado y público»). Un nombre que no se conoce se deja como llegó.
 */
export function textoPerfilesFirewall(lista: string): string {
  const conocidos = textos.doctor.perfilesFirewall as Record<string, string | undefined>;
  const nombres = lista
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => conocidos[p] ?? p);
  if (nombres.length < 2) return nombres[0] ?? lista;
  return new Intl.ListFormat(localeIntl.value, { type: 'conjunction' }).format(nombres);
}
