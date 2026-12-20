/**
 * La pregunta de «Salir» dentro de la ventana, con los colores del tema. La ventana confirma que la
 * recibió; si no lo hace enseguida (aún carga, se colgó o se cayó) se usa el diálogo del sistema:
 * salir nunca puede depender de que la ventana funcione.
 */
export type TipoPreguntaSalida = 'apagar' | 'sin-guardar';
export interface PreguntaSalida {
  id: number;
  tipo: TipoPreguntaSalida;
  titulo: string;
  texto: string | null;
  /** En el orden de las respuestas; la última (o «seguir») es la que no hace nada. */
  botones: string[];
}

export interface DepsPreguntaSalida {
  emitir: (p: PreguntaSalida) => void;
  /** Avisa si la página se recarga o se cae con la pregunta abierta. Devuelve cómo dejar de mirar. */
  alPerder: (fn: () => void) => () => void;
  esperaMs?: number;
}

/** `visto`: la ventana la está enseñando. Un número: el botón elegido. */
export type RespuestaSalida = number | 'visto';

export function crearPreguntaSalida(d: DepsPreguntaSalida) {
  let siguiente = 0;
  let abierta: { id: number; botones: number; resolver: (r: number | null) => void } | null = null;
  let reloj: ReturnType<typeof setTimeout> | undefined;

  return {
    /** El botón elegido, o null si la ventana no pudo preguntar (entonces, el diálogo del sistema). */
    preguntar(p: Omit<PreguntaSalida, 'id'>): Promise<number | null> {
      abierta?.resolver(null);
      const id = ++siguiente;
      return new Promise<number | null>((ok) => {
        const dejar = d.alPerder(() => terminar(null));
        const terminar = (r: number | null): void => {
          if (abierta?.id !== id) return;
          clearTimeout(reloj);
          abierta = null;
          dejar();
          ok(r);
        };
        abierta = { id, botones: p.botones.length, resolver: terminar };
        reloj = setTimeout(() => terminar(null), d.esperaMs ?? 1500);
        try {
          d.emitir({ ...p, id });
        } catch {
          terminar(null);
        }
      });
    },
    responder(id: number, r: RespuestaSalida): void {
      if (abierta?.id !== id) return;
      if (r === 'visto') clearTimeout(reloj);
      else if (Number.isInteger(r) && r >= 0 && r < abierta.botones) abierta.resolver(r);
    },
  };
}
