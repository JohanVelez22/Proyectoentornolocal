import { AsyncLocalStorage } from 'node:async_hooks';
import { ErrorWolf } from '../errores';

/** Lo que consultan los módulos que escriben en una versión de PHP (ini, extensiones, servicios). */
export interface GuardiaRamaPhp {
  /** Lanza `php.parche_rama_en_cambio` si esa versión se está cambiando ahora mismo. */
  exigir(rama: string): void;
  estaEnCambio(rama: string): boolean;
}

/**
 * Marca «versión de PHP en cambio» (F1): mientras `ActualizadorPhp` intercambia las carpetas de una
 * versión, encender o apagar esa versión, guardar su php.ini o instalar extensiones fallan rápido
 * con un error del catálogo en vez de pelear con el cambio. Lo que hace el propio actualizador
 * (detener y volver a encender) corre dentro de `durante` y sí puede pasar.
 */
export class GuardiaCambioPhp implements GuardiaRamaPhp {
  private readonly enCambio = new Set<string>();
  private readonly permitidas = new AsyncLocalStorage<ReadonlySet<string>>();

  estaEnCambio(rama: string): boolean {
    return this.enCambio.has(rama);
  }

  exigir(rama: string): void {
    if (!this.enCambio.has(rama)) return;
    if (this.permitidas.getStore()?.has(rama)) return;
    throw new ErrorWolf(
      'php.parche_rama_en_cambio',
      `PHP ${rama} se está cambiando de versión ahora mismo.`,
      { rama },
    );
  }

  /** Marca la versión mientras dura `fn` (siempre se libera, también si falla). */
  async durante<T>(rama: string, fn: () => Promise<T>): Promise<T> {
    this.enCambio.add(rama);
    try {
      return await this.permitidas.run(new Set([...(this.permitidas.getStore() ?? []), rama]), fn);
    } finally {
      this.enCambio.delete(rama);
    }
  }
}
