import { z } from 'zod';
import { rutaMismoOrigen } from './origen';

/**
 * Recorridos: pruebas de recorrido FUNCIONALES (smoke test de los flujos del usuario). Un recorrido
 * es una lista de pasos de una lista CERRADA que WolfCore reproduce contra el sitio local, con una
 * captura por paso. El formato en disco es un .md legible por persona (ver `md.ts`), versionable
 * dentro del proyecto. Reutiliza el navegador y las capturas de la auditoría; no es seguridad.
 */

/** Tope de espera de un paso `esperar` (10 s). */
export const TOPE_ESPERA_MS = 10_000;
/** Máximo de pasos por recorrido. */
export const MAX_PASOS = 200;

/**
 * Un id de secreto de recorrido SIEMPRE empieza por `recorrido:` y es una referencia acotada
 * `recorrido:<idRecorrido>:<campo>` (el idRecorrido puede llevar sus propios dos puntos, p. ej.
 * `<sitio>:<slug>`). Así una referencia venida de un .md importado NUNCA puede apuntar a otro
 * prefijo del almacén —`pgadmin:…`, `lector:…`, `bd:…`, la clave de VirusTotal, tokens MCP— ni
 * contener `/`, `.` ni esquemas: solo a un secreto propio de recorrido. La comprobación de que el
 * id es del recorrido que corre (no de otro) la hace el servicio en tiempo de ejecución.
 */
export const ID_SECRETO_RECORRIDO = /^recorrido:(?:[A-Za-z0-9_-]{1,100}:){1,3}[a-z0-9_-]{1,80}$/;
/** ¿Es `id` una referencia a secreto de recorrido con la forma segura? */
export const esIdSecretoRecorrido = (id: string): boolean => ID_SECRETO_RECORRIDO.test(id);

/** Un valor a escribir: texto literal, o la referencia a un secreto (credencial de prueba). */
export const ValorPasoSchema = z.union([
  z.object({ texto: z.string().max(2000) }),
  z.object({
    secreto: z
      .string()
      .min(1)
      .max(200)
      .regex(ID_SECRETO_RECORRIDO, 'La referencia a secreto debe ser «recorrido:<id>:<campo>».'),
  }),
]);
export type ValorPaso = z.infer<typeof ValorPasoSchema>;

const PasoIr = z.object({ tipo: z.literal('ir'), ruta: z.string().min(1).max(2000) });
const PasoPulsar = z.object({ tipo: z.literal('pulsar'), objetivo: z.string().min(1).max(400) });
const PasoEscribir = z.object({
  tipo: z.literal('escribir'),
  campo: z.string().min(1).max(400),
  valor: ValorPasoSchema,
});
const PasoVerTexto = z.object({ tipo: z.literal('verTexto'), texto: z.string().min(1).max(400) });
const PasoVerEstado = z.object({
  tipo: z.literal('verEstado'),
  codigo: z.number().int().min(100).max(599),
});
const PasoEsperar = z.object({
  tipo: z.literal('esperar'),
  ms: z.number().int().min(0).max(TOPE_ESPERA_MS),
});

export const PasoSchema = z.discriminatedUnion('tipo', [
  PasoIr,
  PasoPulsar,
  PasoEscribir,
  PasoVerTexto,
  PasoVerEstado,
  PasoEsperar,
]);
export type Paso = z.infer<typeof PasoSchema>;
export type PasoEscribir = z.infer<typeof PasoEscribir>;

export const RecorridoSchema = z
  .object({
    nombre: z.string().min(1).max(200),
    /**
     * Origen local donde se grabó («http://localhost:8080»). Vacío en uno nuevo que aún no se grabó.
     * Un recorrido solo corre contra este origen o la allowlist local (ver `origen.ts`).
     */
    origen: z.string().max(400),
    pasos: z.array(PasoSchema).max(MAX_PASOS),
  })
  .superRefine((r, ctx) => {
    // Cada paso «ir» debe quedarse en el mismo origen local: nada de URLs a otro sitio, «//otro»
    // ni esquemas peligrosos (si no, un «escribir» posterior teclearía un secreto fuera del sitio).
    r.pasos.forEach((p, i) => {
      if (p.tipo !== 'ir') return;
      const chk = rutaMismoOrigen(p.ruta, r.origen);
      if (!chk.ok)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: chk.motivo,
          path: ['pasos', i, 'ruta'],
        });
    });
  });
export type Recorrido = z.infer<typeof RecorridoSchema>;

/** Resultado de reproducir un paso (lo que se guarda y viaja al renderer; sin valores de secreto). */
export const ResultadoPasoSchema = z.object({
  indice: z.number().int(),
  paso: PasoSchema,
  ok: z.boolean(),
  motivo: z.string().optional(),
  comoArreglar: z.string().optional(),
  /** Nombre de archivo de la captura de este paso (nunca una ruta absoluta). */
  captura: z.string().optional(),
  ms: z.number(),
});
export type ResultadoPaso = z.infer<typeof ResultadoPasoSchema>;

export const ResultadoRecorridoSchema = z.object({
  nombre: z.string(),
  ok: z.boolean(),
  pasos: z.array(ResultadoPasoSchema),
  /** Índice (0-based) del primer paso que falló, si lo hubo. */
  fallo: z.number().int().optional(),
  /** Motivo por el que no se corrió nada (p. ej. origen externo). */
  rechazo: z.string().optional(),
  /** El informe lo produjo «Probar con IA» (la IA condujo el navegador), no una reproducción. */
  agente: z.boolean().optional(),
});
export type ResultadoRecorrido = z.infer<typeof ResultadoRecorridoSchema>;

/**
 * ¿El nombre de un campo huele a credencial? Un valor escrito en uno de estos NUNCA se guarda en
 * claro en el .md: va como referencia a un secreto (ver `construir.ts`). También se enmascara en
 * capturas e informe. La lista es deliberadamente amplia (vale un falso positivo antes que filtrar
 * una contraseña).
 */
export function esCampoSensible(campo: string): boolean {
  return /clave|contrase|password|passphrase|\bpass\b|secret|token|api[_-]?key|credential|pin\b/i.test(
    campo,
  );
}
