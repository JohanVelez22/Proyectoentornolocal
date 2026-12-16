import type { IdTema } from '@pel/core';
import { textos } from '../i18n';
import { resolverTema } from '../temas';

/** Nombre que se muestra de un tema: el propio de la paleta (Dracula…) o el traducido. */
export function nombreTema(id: IdTema): string {
  const r = resolverTema(id);
  if (r.nombre) return r.nombre;
  const n = textos.temasUi.nombres as Record<string, string | undefined>;
  return n[id] ?? id;
}
