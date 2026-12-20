import type { HallazgoRevision, ResultadoRevision, TipoHallazgo } from '../../shared/api';
import { textos } from '../i18n';
import { sinDatosPersonales } from './ayudaError';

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

/** Tope de la pregunta: el panel admite 800 caracteres. */
const MAX_PREGUNTA = 780;

/** Pregunta a Zen-Pas con todos los problemas, los graves primero, sin claves ni nombres de usuario. */
/** Todos los hallazgos en un texto: como pregunta para Zen-Pas o, con `encabezado`, como encargo. */
export function preguntaConTodo(r: ResultadoRevision, nombre: string, encabezado?: string): string {
  const t = textos.r19.revision;
  const lineas = r.hallazgos.map(
    (h) =>
      `- [${t.nivel[h.nivel]}] ${tituloHallazgo(h.tipo)} (${h.total}): ${h.casos
        .slice(0, 1)
        .map((c) => textoCaso(c).slice(0, 130))
        .join('; ')}`,
  );
  const texto = sinDatosPersonales(`${encabezado ?? t.pregunta(nombre)}\n${lineas.join('\n')}`)
    // Una ruta muy larga seguida parece una clave, y el panel no la dejaría enviar.
    .replace(/[A-Za-z0-9+/_=-]{32,}/g, (m) => `${m.slice(0, 24)}…`);
  return texto.length > MAX_PREGUNTA ? `${texto.slice(0, MAX_PREGUNTA)}…` : texto;
}
