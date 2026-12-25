import { z } from 'zod';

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

/** Un valor a escribir: texto literal, o la referencia a un secreto (credencial de prueba). */
export const ValorPasoSchema = z.union([
  z.object({ texto: z.string().max(2000) }),
  z.object({ secreto: z.string().min(1).max(200) }),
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

export const RecorridoSchema = z.object({
  nombre: z.string().min(1).max(200),
  /**
   * Origen local donde se grabó («http://localhost:8080»). Vacío en uno nuevo que aún no se grabó.
   * Un recorrido solo corre contra este origen o la allowlist local (ver `origen.ts`).
   */
  origen: z.string().max(400),
  pasos: z.array(PasoSchema).max(MAX_PASOS),
});
export type Recorrido = z.infer<typeof RecorridoSchema>;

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
