import type { TextosMain } from './textos';

/**
 * Icono y texto de la bandeja según el estado de los servicios (P4):
 * todo detenido → gris; algo encendido → la marca con un punto verde; algún servicio en error →
 * rojo (el error manda sobre lo demás). Lógica pura: no importa `electron`.
 */
export type EstadoBandeja = 'apagado' | 'encendido' | 'error';

export interface ResumenBandeja {
  estado: EstadoBandeja;
  encendidos: number;
  errores: number;
}

/** Estados que llegan de los servicios (`EstadoServicio.estado`). */
export function resumirBandeja(estados: Iterable<string>): ResumenBandeja {
  let encendidos = 0;
  let errores = 0;
  for (const e of estados) {
    if (e === 'encendido') encendidos++;
    else if (e === 'error') errores++;
  }
  return {
    estado: errores > 0 ? 'error' : encendidos > 0 ? 'encendido' : 'apagado',
    encendidos,
    errores,
  };
}

/** «WolfCore Dev — 3 servicios encendidos» (y «· 1 con error» si lo hay). */
export function tooltipBandeja(r: ResumenBandeja, t: TextosMain): string {
  const encendidos =
    r.encendidos === 0
      ? t.bandejaNinguno
      : r.encendidos === 1
        ? t.bandejaUno
        : t.bandejaVarios.replace('{n}', String(r.encendidos));
  const errores = r.errores > 0 ? ` · ${t.bandejaConError.replace('{n}', String(r.errores))}` : '';
  return `WolfCore Dev — ${encendidos}${errores}`;
}

/** Archivo del icono de cada estado (`.ico` en Windows; `.png` en el resto). */
export const archivoIconoBandeja = (estado: EstadoBandeja, plataforma: string): string =>
  `bandeja-${estado}.${plataforma === 'win32' ? 'ico' : 'png'}`;
