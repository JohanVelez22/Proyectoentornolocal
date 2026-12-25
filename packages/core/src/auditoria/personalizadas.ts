import { z } from 'zod';
import { NIVELES_AUDITORIA } from './constantes';
import type { OpcionesSonda, RespuestaSonda } from './tipos';

/**
 * Auditorías PROPIAS del proyecto, definidas en `.md` dentro de `<proyecto>/.wolfcore/auditorias/`.
 * Son extensibles por la persona sin tocar el programa: cada archivo describe una comprobación
 * dinámica sencilla sobre el sitio LOCAL (pedir una ruta con GET y mirar la respuesta). El formato es
 * CERRADO y se valida con zod; la condición compara por texto literal (nunca una expresión regular de
 * la persona), así que no hay riesgo de ReDoS. Se corren con los MISMOS límites que las sondas del
 * programa: solo `localhost`/`127.0.0.1`, solo GET de lectura (lo garantiza la app al cablear `sonda`).
 *
 * Ejemplo de archivo (`.wolfcore/auditorias/panel-admin.md`):
 *   # Auditoría: Panel de administración expuesto
 *   Nivel: alto
 *   Pedir: /admin
 *   Si aparece: «phpMyAdmin»
 *   Mensaje: Hay un panel de administración accesible sin restricción.
 *   Arreglo: Protégelo con autenticación o quítalo del servidor local.
 */

export const MAX_REGLAS = 50;

/** Cuándo una regla da aviso, mirando la respuesta de la ruta pedida. */
const CondicionSchema = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('aparece'), texto: z.string().min(1).max(300) }),
  z.object({ tipo: z.literal('no_aparece'), texto: z.string().min(1).max(300) }),
  z.object({ tipo: z.literal('responde'), codigo: z.number().int().min(100).max(599) }),
  z.object({ tipo: z.literal('falta_cabecera'), cabecera: z.string().min(1).max(100) }),
]);
export type Condicion = z.infer<typeof CondicionSchema>;

/**
 * Una ruta local: empieza por «/» y no lleva host ni esquema (no sale del sitio). Se rechaza también
 * la barra invertida «\», porque el analizador de URL la trata como «/» y `/\otro.test/` acabaría
 * apuntando a otro equipo o puerto (protección contra SSRF; el origen se vuelve a comprobar al sondar).
 */
const RutaLocal = z
  .string()
  .min(1)
  .max(2000)
  .regex(/^\/(?!\/)/, 'La ruta debe empezar por «/» y no por «//».')
  .refine(
    (r) => !/:\/\//.test(r) && !/[\s\\]/.test(r),
    'La ruta no puede llevar host, espacios ni «\\».',
  );

export const ReglaPersonalizadaSchema = z.object({
  nombre: z.string().min(1).max(200),
  nivel: z.enum(NIVELES_AUDITORIA),
  ruta: RutaLocal,
  condicion: CondicionSchema,
  mensaje: z.string().min(1).max(600),
  arreglo: z.string().max(600).optional(),
});
export type ReglaPersonalizada = z.infer<typeof ReglaPersonalizadaSchema>;

/** Resultado de una regla que dio aviso. Va en un campo aparte del resultado de la auditoría. */
export const HallazgoPersonalizadoSchema = z.object({
  nombre: z.string().max(200),
  nivel: z.enum(NIVELES_AUDITORIA),
  mensaje: z.string().max(600),
  arreglo: z.string().max(600).optional(),
  /** La ruta local que se pidió. */
  donde: z.string().max(2000),
  /** Un trozo de la respuesta (ya sin secretos), como evidencia. */
  detalle: z.string().max(600).optional(),
});
export type HallazgoPersonalizado = z.infer<typeof HallazgoPersonalizadoSchema>;

/** Una línea del `.md` que no se entiende. `linea` es 1-based (0 si el fallo es del conjunto). */
export class ReglaMalFormada extends Error {
  constructor(
    readonly linea: number,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = 'ReglaMalFormada';
  }
}

function condicionATexto(c: Condicion): string {
  switch (c.tipo) {
    case 'aparece':
      return `Si aparece: «${c.texto}»`;
    case 'no_aparece':
      return `Si no aparece: «${c.texto}»`;
    case 'responde':
      return `Si responde: ${c.codigo}`;
    case 'falta_cabecera':
      return `Si falta la cabecera: «${c.cabecera}»`;
  }
}

export function serializarRegla(r: ReglaPersonalizada): string {
  const lineas = [
    `# Auditoría: ${r.nombre}`,
    `Nivel: ${r.nivel}`,
    `Pedir: ${r.ruta}`,
    condicionATexto(r.condicion),
    `Mensaje: ${r.mensaje}`,
  ];
  if (r.arreglo) lineas.push(`Arreglo: ${r.arreglo}`);
  return lineas.join('\n') + '\n';
}

function interpretarCondicion(linea: string, nLinea: number): Condicion {
  let m: RegExpExecArray | null;
  if ((m = /^si aparece:\s*[«"](.+?)[»"]\s*$/i.exec(linea)))
    return { tipo: 'aparece', texto: m[1]! };
  if ((m = /^si no aparece:\s*[«"](.+?)[»"]\s*$/i.exec(linea)))
    return { tipo: 'no_aparece', texto: m[1]! };
  if ((m = /^si responde:\s*(\d{3})\s*$/i.exec(linea)))
    return { tipo: 'responde', codigo: Number(m[1]) };
  if ((m = /^si falta la cabecera:\s*[«"](.+?)[»"]\s*$/i.exec(linea)))
    return { tipo: 'falta_cabecera', cabecera: m[1]! };
  throw new ReglaMalFormada(nLinea, `Condición no reconocida: «${linea}»`);
}

/** Parsea un `.md` de auditoría. Ante cualquier línea que no reconozca, lanza `ReglaMalFormada`. */
export function parsearRegla(md: string): ReglaPersonalizada {
  const lineas = md.split(/\r?\n/);
  const campos: Record<string, string> = {};
  let nombre = '';
  let condicion: Condicion | null = null;
  for (let i = 0; i < lineas.length; i++) {
    const nLinea = i + 1;
    const linea = lineas[i]!.trim();
    if (linea === '') continue;
    let m: RegExpExecArray | null;
    if ((m = /^#\s*Auditor[íi]a:\s*(.+)$/i.exec(linea))) {
      nombre = m[1]!.trim();
      continue;
    }
    if (/^si /i.test(linea)) {
      if (condicion) throw new ReglaMalFormada(nLinea, 'Solo se permite una condición «Si …».');
      condicion = interpretarCondicion(linea, nLinea);
      continue;
    }
    if ((m = /^(Nivel|Pedir|Mensaje|Arreglo):\s*(.*)$/i.exec(linea))) {
      campos[m[1]!.toLowerCase()] = m[2]!.trim();
      continue;
    }
    throw new ReglaMalFormada(nLinea, `Línea no reconocida: «${linea}»`);
  }
  if (!nombre) throw new ReglaMalFormada(1, 'Falta la cabecera «# Auditoría: …».');
  if (!condicion) throw new ReglaMalFormada(0, 'Falta la condición «Si …».');
  const v = ReglaPersonalizadaSchema.safeParse({
    nombre,
    nivel: campos.nivel,
    ruta: campos.pedir,
    condicion,
    mensaje: campos.mensaje,
    arreglo: campos.arreglo || undefined,
  });
  if (!v.success) throw new ReglaMalFormada(0, `Auditoría inválida: ${v.error.issues[0]?.message}`);
  return v.data;
}

function cumple(c: Condicion, r: RespuestaSonda): boolean {
  switch (c.tipo) {
    case 'aparece':
      return r.cuerpo.includes(c.texto);
    case 'no_aparece':
      // Solo avisa si el sitio respondió (no por un fallo de red).
      return r.fallo === null && r.codigo !== null && !r.cuerpo.includes(c.texto);
    case 'responde':
      return r.codigo === c.codigo;
    case 'falta_cabecera':
      return r.fallo === null && r.codigo !== null && !(c.cabecera.toLowerCase() in r.cabeceras);
  }
}

/**
 * Corre las reglas contra el sitio local (una sonda GET por regla) y devuelve los avisos. Nunca lanza
 * por una regla suelta: una ruta que no responde no da aviso salvo que la condición sea `responde`.
 */
export async function ejecutarReglas(
  reglas: readonly ReglaPersonalizada[],
  sonda: (ruta: string, o: OpcionesSonda) => Promise<RespuestaSonda>,
  o: { senal: AbortSignal; limpiar?: (t: string) => string; alPaso?: (ruta: string) => void },
): Promise<HallazgoPersonalizado[]> {
  const avisos: HallazgoPersonalizado[] = [];
  const limpiar = o.limpiar ?? ((t) => t);
  for (const regla of reglas.slice(0, MAX_REGLAS)) {
    if (o.senal.aborted) break;
    o.alPaso?.(regla.ruta);
    let resp: RespuestaSonda;
    try {
      resp = await sonda(regla.ruta, { senal: o.senal });
    } catch {
      continue;
    }
    if (!cumple(regla.condicion, resp)) continue;
    const detalle =
      regla.condicion.tipo === 'responde'
        ? `HTTP ${resp.codigo}`
        : regla.condicion.tipo === 'falta_cabecera'
          ? `Falta «${regla.condicion.cabecera}»`
          : limpiar(resp.cuerpo).slice(0, 300);
    avisos.push({
      nombre: regla.nombre,
      nivel: regla.nivel,
      mensaje: regla.mensaje,
      ...(regla.arreglo ? { arreglo: regla.arreglo } : {}),
      donde: regla.ruta,
      ...(detalle ? { detalle } : {}),
    });
  }
  return avisos;
}
