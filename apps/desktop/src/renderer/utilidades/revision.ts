import type { HallazgoRevision, ResultadoRevision, TipoHallazgo } from '../../shared/api';
import { textos } from '../i18n';

/** Textos y cuentas de «Revisar mi proyecto». */

export const tituloHallazgo = (tipo: TipoHallazgo): string => textos.r19.revision.tipo[tipo];
export const ayudaHallazgo = (tipo: TipoHallazgo): string => textos.r19.revision.ayuda[tipo];

/** Cuántos tipos de problema hay de cada nivel (no casos: un archivo que falta es UN arreglo). */
export function porNivel(r: ResultadoRevision): Record<HallazgoRevision['nivel'], number> {
  const n = { grave: 0, aviso: 0, sugerencia: 0 };
  for (const h of r.hallazgos) n[h.nivel]++;
  return n;
}

export function resumenRevision(r: ResultadoRevision | null): string {
  const t = textos.r19.revision;
  if (!r) return t.sinHacer;
  if (!r.hallazgos.length) return t.bien;
  const n = porNivel(r);
  return (['grave', 'aviso', 'sugerencia'] as const)
    .filter((k) => n[k] > 0)
    .map((k) => `${t.nivel[k]}: ${n[k]}`)
    .join(' · ');
}

/** Un caso en una línea: la página y, si lo hay, qué exactamente. */
export const textoCaso = (c: HallazgoRevision['casos'][number]): string =>
  c.detalle && c.detalle !== c.pagina ? `${c.pagina} → ${c.detalle}` : c.pagina;

/** El informe en texto, para pegarlo en un correo o dárselo a quien programa el proyecto. */
export function informeTexto(r: ResultadoRevision, fecha: string): string {
  const t = textos.r19.revision;
  const lineas = [`${t.menu} · ${r.url}`, t.ultima(fecha), t.vistas(r.paginas.length), ''];
  if (!r.hallazgos.length) lineas.push(t.bien);
  for (const h of r.hallazgos) {
    lineas.push(`[${t.nivel[h.nivel]}] ${tituloHallazgo(h.tipo)} (${h.total})`);
    lineas.push(`  ${ayudaHallazgo(h.tipo)}`);
    for (const c of h.casos) lineas.push(`  - ${textoCaso(c)}`);
    if (h.total > h.casos.length) lineas.push(`  - ${t.mas(h.total - h.casos.length)}`);
    lineas.push('');
  }
  return lineas.join('\n').trimEnd();
}
