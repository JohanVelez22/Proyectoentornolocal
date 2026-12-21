import type { ConfigCopias, DestinoCopias, EstadoCopias } from '../../shared/api';

/** Largo mínimo de la contraseña de las copias (el mismo que exige el núcleo). */
export const MIN_CONTRASENA = 10;

/** «hace 2 h», «hace 3 días»… en el idioma de `locale` (Intl, sin textos propios). */
export function haceTiempo(iso: string, locale: string, ahora = Date.now()): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return '';
  const seg = Math.round((t - ahora) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const abs = Math.abs(seg);
  if (abs < 60) return rtf.format(0, 'minute');
  if (abs < 3600) return rtf.format(Math.round(seg / 60), 'minute');
  if (abs < 86_400) return rtf.format(Math.round(seg / 3600), 'hour');
  return rtf.format(Math.round(seg / 86_400), 'day');
}

/** Tono del punto de estado de la tarjeta y de la línea de Inicio. */
export function tonoCopias(
  e: EstadoCopias | null,
): 'ok' | 'error' | 'sin' | 'curso' | 'nunca' | 'incompleta' {
  if (!e || !e.config.destino) return 'sin';
  if (e.enCurso) return 'curso';
  if (!e.ultima) return 'nunca';
  if (!e.ultima.ok) return 'error';
  // Se hizo, pero le falta algo de lo pedido: nunca se muestra como correcta.
  return e.ultima.faltantes.length > 0 ? 'incompleta' : 'ok';
}

/** Problema de la contraseña escrita (o null si vale). */
export function problemaContrasena(valor: string, repetida: string): 'corta' | 'distinta' | null {
  if ([...valor].length < MIN_CONTRASENA) return 'corta';
  if (valor !== repetida) return 'distinta';
  return null;
}

/** Texto corto del destino: «OneDrive · C:\…» o «bucket/prefijo · host». */
export function textoDestino(d: DestinoCopias | null, nombres: Record<string, string>): string {
  if (!d) return '';
  if (d.tipo === 'carpeta') return `${nombres[d.servicio] ?? d.servicio} · ${d.ruta}`;
  if (d.tipo === 'nube') return `${nombres[d.servicio] ?? d.servicio} · ${d.carpeta}`;
  let host = d.endpoint;
  try {
    host = new URL(d.endpoint).host;
  } catch {
    // se muestra tal cual
  }
  return `${nombres['s3'] ?? 'S3'} · ${d.bucket}${d.prefijo ? `/${d.prefijo.replace(/\/$/, '')}` : ''} · ${host}`;
}

/** Lo que entra en la copia, como lista de claves marcadas. */
export function incluidos(i: ConfigCopias['incluir']): (keyof ConfigCopias['incluir'])[] {
  const r: (keyof ConfigCopias['incluir'])[] = [];
  if (i.proyectos) r.push('proyectos');
  if (i.proyectos && i.git) r.push('git');
  if (i.bases) r.push('bases');
  if (i.config) r.push('config');
  return r;
}

/** Tamaño legible (B, KB, MB, GB) con el separador del idioma. */
export function tamanoCopia(bytes: number, locale: string): string {
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < u.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toLocaleString(locale, { maximumFractionDigits: i === 0 ? 0 : 1 })} ${u[i]}`;
}
