import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

/** Para qué se pide el permiso de administrador (la ventana lo explica con sus palabras). */
export const MOTIVOS_PERMISO = [
  'hosts',
  'cortafuegos',
  'servicio',
  'proceso',
  'memoria',
  'variables',
  'sistema',
  'general',
] as const;
export type MotivoPermiso = (typeof MOTIVOS_PERMISO)[number];

/** Lo que la ventana de WolfCore Dev enseña antes de que el sistema pida el permiso. */
export interface PeticionPermiso {
  id: string;
  motivo: MotivoPermiso;
}

type Preguntar = (motivo: MotivoPermiso) => Promise<boolean>;

const explicado = new AsyncLocalStorage<true>();
let preguntar: Preguntar | null = null;

/** Quién pregunta en la ventana. Sin nadie (CLI, pruebas), el sistema pide el permiso directamente. */
export function ponerPreguntaPermiso(fn: Preguntar | null): void {
  preguntar = fn;
}

/** Corre `fn` sabiendo que la persona ya leyó y aceptó, en su propio diálogo, lo que se va a hacer. */
export const conPermisoExplicado = <T>(fn: () => T): T => explicado.run(true, fn);

const PLAZO_PREGUNTA_MS = 120_000;
/** Tiempo de más para leer la ventana propia: no se le quita al permiso del sistema. */
export const margenPregunta = (): number =>
  preguntar && !explicado.getStore() ? PLAZO_PREGUNTA_MS : 0;

/**
 * Antes de abrir la ventana de seguridad del sistema: la de WolfCore Dev dice qué se va a hacer y por
 * qué aparecerá la otra. No sustituye al permiso del sistema, que nunca se salta: lo anuncia, y sin un
 * «Permitir» el sistema ni llega a preguntar.
 */
export async function permisoAceptado(motivo: MotivoPermiso): Promise<boolean> {
  if (!preguntar || explicado.getStore()) return true;
  try {
    return await preguntar(motivo);
  } catch {
    return false;
  }
}

/** Preguntas en espera de la ventana: se contestan una vez, vencen solas y se cancelan al cerrar. */
export class PreguntasPermiso {
  private readonly pendientes = new Map<
    string,
    { peticion: PeticionPermiso; cerrar: (si: boolean) => void }
  >();

  constructor(
    private readonly d: {
      pedir: (p: PeticionPermiso) => void;
      cerrada: (id: string) => void;
      plazoMs?: number;
    },
  ) {}

  preguntar(motivo: MotivoPermiso): Promise<boolean> {
    const peticion: PeticionPermiso = { id: randomUUID(), motivo };
    return new Promise((resolver) => {
      const reloj = setTimeout(() => cerrar(false), this.d.plazoMs ?? PLAZO_PREGUNTA_MS);
      const cerrar = (si: boolean): void => {
        clearTimeout(reloj);
        if (!this.pendientes.delete(peticion.id)) return;
        this.d.cerrada(peticion.id);
        resolver(si);
      };
      this.pendientes.set(peticion.id, { peticion, cerrar });
      this.d.pedir(peticion);
    });
  }

  /** Devuelve false si esa pregunta ya no espera respuesta. */
  responder(id: string, aceptado: boolean): boolean {
    const p = this.pendientes.get(id);
    p?.cerrar(aceptado === true);
    return p !== undefined;
  }

  /** Las que siguen esperando (la ventana las pide al abrirse o recargarse). */
  lista(): PeticionPermiso[] {
    return [...this.pendientes.values()].map((p) => p.peticion);
  }

  cancelarTodo(): void {
    for (const p of [...this.pendientes.values()]) p.cerrar(false);
  }
}
