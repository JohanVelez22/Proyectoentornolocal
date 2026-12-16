import type { DiscoSalud, MotivoVeredicto } from './tipos';
import { limiteTemperatura, temperaturaCreible } from './veredicto';

/**
 * Salud y rendimiento de un disco en porcentaje, al estilo de HD Sentinel o CrystalDiskInfo (G1b).
 * Son funciones puras sobre lo que YA lee la lectura de D57 (contadores de fiabilidad de Windows,
 * estado y predicción de fallo): no leen nada nuevo ni piden administrador.
 *
 * Son estimaciones orientativas, no la cifra de un fabricante: la interfaz lo dice. Lo que no se
 * sabe es `null` («No disponible»); jamás se inventa un número.
 */

export type NivelSalud = 'excelente' | 'buena' | 'regular' | 'mala' | 'no_disponible';

/** Umbrales de los niveles (% de salud, de mayor a menor). */
export const NIVELES_SALUD = { excelente: 90, buena: 70, regular: 40 } as const;

export function nivelDeSalud(pct: number | null): NivelSalud {
  if (pct === null) return 'no_disponible';
  if (pct >= NIVELES_SALUD.excelente) return 'excelente';
  if (pct >= NIVELES_SALUD.buena) return 'buena';
  if (pct >= NIVELES_SALUD.regular) return 'regular';
  return 'mala';
}

const limitar = (n: number, min = 0, max = 100): number => Math.min(max, Math.max(min, n));

/** Tope de salud que impone cada motivo grave (el más bajo manda). */
const TOPE_POR_MOTIVO: Partial<Record<MotivoVeredicto, number>> = {
  estado_warning: 45,
  errores_sin_corregir: 35,
  estado_unhealthy: 20,
  estado_operacional: 20,
  prediccion_fallo: 15,
  aviso_nvme: 25,
};

/**
 * Salud estimada (0 a 100) o null si no hay datos. Parte de 100 y la baja por el desgaste (un SSD
 * al 80 % de desgaste queda en 40 %, en «Regular»), por la temperatura alta y por errores
 * corregidos que suben; los motivos graves (estado de Windows, errores sin corregir, predicción de
 * fallo) la limitan a un máximo. Coherente con el veredicto: «Bien» nunca baja de 70, «Atención»
 * nunca llega a 70 y «Crítico» nunca llega a 40.
 */
export function saludPorcentaje(
  d: Pick<DiscoSalud, 'veredicto' | 'motivos' | 'contadores' | 'datoConservado'> &
    Partial<Pick<DiscoSalud, 'nvme'>>,
): number | null {
  if (d.veredicto === 'no_disponible') return null;
  const c = d.contadores ?? d.datoConservado?.contadores ?? null;
  let pct = 100;
  if (c?.desgastePct != null) pct = Math.min(pct, 100 - 0.75 * limitar(c.desgastePct));
  // NVMe: el repuesto disponible limita la salud (con un 40 % de repuesto gastado, a lo sumo 60).
  if (d.nvme?.repuestoPct != null) pct = Math.min(pct, d.nvme.repuestoPct);
  if (d.motivos.includes('temperatura')) pct -= 10;
  if (d.motivos.includes('errores_corregidos_suben')) pct -= 10;
  for (const m of d.motivos) {
    // Un aviso NVMe de solo atención (temperatura o memoria volátil) no hunde la salud como uno crítico.
    if (m === 'aviso_nvme' && d.veredicto !== 'critico') continue;
    const tope = TOPE_POR_MOTIVO[m];
    if (tope !== undefined) pct = Math.min(pct, tope);
  }
  if (d.veredicto === 'critico') pct = Math.min(pct, 39);
  else if (d.veredicto === 'atencion') pct = Math.min(pct, 69);
  else pct = Math.max(pct, NIVELES_SALUD.buena);
  return Math.round(limitar(pct));
}

/**
 * Rendimiento estimado (0 a 100) o null. Windows no mide aquí la velocidad del disco: se deduce de
 * lo que la frena (un disco caliente se limita y los errores corregidos son reintentos). Sin
 * temperatura ni errores leídos no hay base y es null. Para medir la velocidad real hace falta una
 * prueba de lectura y escritura, que esta herramienta no hace.
 */
export function rendimientoPorcentaje(
  d: Pick<DiscoSalud, 'veredicto' | 'contadores' | 'medio' | 'bus' | 'datoConservado'>,
): number | null {
  if (d.veredicto === 'no_disponible') return null;
  const c = d.contadores ?? null;
  if (c === null) return null;
  const temp = temperaturaCreible(c.temperaturaC);
  const corregidos = (c.erroresLecturaCorregidos ?? 0) + (c.erroresEscrituraCorregidos ?? 0);
  if (
    temp === null &&
    c.erroresLecturaCorregidos === null &&
    c.erroresEscrituraCorregidos === null
  ) {
    return null;
  }
  let pct = 100;
  const limite = limiteTemperatura({ medio: d.medio, bus: d.bus, contadores: c });
  if (temp !== null && limite !== null && temp >= limite.valor) {
    // 2 puntos por cada grado por encima del límite, hasta 40.
    pct -= Math.min(40, (temp - limite.valor + 1) * 2);
  }
  if (corregidos > 0) pct -= Math.min(20, 5 + Math.floor(Math.log10(corregidos + 1)) * 5);
  if (d.veredicto === 'critico') pct = Math.min(pct, 50);
  return Math.round(limitar(pct));
}

/** Más allá de esto no se promete nada: «más de 20 años» (el disco quedará obsoleto antes). */
export const ANIOS_MAX_VIDA = 20;

export type VidaRestante =
  { tipo: 'anios'; anios: number } | { tipo: 'mas'; anios: number } | { tipo: 'agotada' };

/**
 * Vida restante estimada de un SSD, suponiendo que se sigue usando igual que hasta ahora: si lleva
 * `horas` encendido y ha gastado `desgaste` %, quedan `horas × (100 − desgaste) / desgaste` horas
 * de uso. Es un cálculo grosero y se presenta como tal. Null si no se puede (HDD, sin desgaste, sin
 * horas o desgaste 0, donde no hay base para extrapolar).
 */
export function vidaRestanteEstimada(
  desgastePct: number | null | undefined,
  horasEncendido: number | null | undefined,
): VidaRestante | null {
  if (desgastePct == null || horasEncendido == null) return null;
  if (desgastePct >= 100) return { tipo: 'agotada' };
  if (desgastePct <= 0 || horasEncendido <= 0) return null;
  const horas = (horasEncendido * (100 - desgastePct)) / desgastePct;
  const anios = horas / (24 * 365);
  if (anios > ANIOS_MAX_VIDA) return { tipo: 'mas', anios: ANIOS_MAX_VIDA };
  return { tipo: 'anios', anios: Math.round(anios * 10) / 10 };
}

/** Horas encendido expresadas en días y años para la ficha. */
export function aniosEncendido(horas: number): { dias: number; anios: number } {
  return { dias: Math.floor(horas / 24), anios: Math.round((horas / (24 * 365)) * 10) / 10 };
}
