import { ErrorWolf } from '../errores';
import type { AreaJuego } from './areaJuego';
import {
  anotarIntento,
  anotarPista,
  anotarSolucion,
  construirTablero,
  type AlmacenProgresoJuego,
  type Ganado,
  type TableroJuego,
} from './progresoJuego';
import {
  evaluarLote,
  type CatalogoRetos,
  type ResultadoReto,
  type RetoJuego,
  type TextoReto,
} from './retosJuego';

/**
 * Retos guiados (P7): une el catálogo, la ejecución (`AreaJuego`) y el progreso guardado.
 * La ventana nunca recibe la solución ni las pruebas ocultas en el tablero: la solución se pide
 * aparte y solo se entrega tras intentarlo; las pistas, de una en una y quedando anotadas.
 */
export interface IntentoReto {
  resultado: ResultadoReto;
  ganado: Ganado;
  tablero: TableroJuego;
}

export interface DepsRetosGuiados {
  area: AreaJuego;
  almacen: AlmacenProgresoJuego;
  catalogo: () => CatalogoRetos;
}

const invalido = (campo: string): ErrorWolf =>
  new ErrorWolf('herramientas.juego_invalido', `Dato no válido: ${campo}.`, { campo });

export class RetosGuiados {
  constructor(private readonly deps: DepsRetosGuiados) {}

  private reto(id: unknown): RetoJuego {
    const r =
      typeof id === 'string' ? this.deps.catalogo().retos.find((x) => x.id === id) : undefined;
    if (r === undefined) throw invalido('id');
    return r;
  }

  async tablero(): Promise<TableroJuego> {
    const { area, almacen, catalogo } = this.deps;
    return construirTablero(catalogo(), await almacen.leer(), await area.estado(), almacen.ahora());
  }

  /** Ejecuta el código con todas las pruebas del reto y anota el intento. */
  async probar(pedido: unknown): Promise<IntentoReto> {
    if (pedido === null || typeof pedido !== 'object') throw invalido('pedido');
    const o = pedido as Record<string, unknown>;
    const reto = this.reto(o['id']);
    const lote = await this.deps.area.ejecutarLote({
      lenguaje: reto.lenguaje,
      version: o['version'] ?? null,
      codigo: o['codigo'],
      entradas: reto.pruebas.map((p) => p.entrada),
      plazoSeg: reto.plazoSeg,
    });
    const resultado = evaluarLote(reto, lote);
    // Detenido por el usuario: no cuenta como intento.
    const ganado: Ganado = resultado.detenido
      ? { puntos: 0, insignias: [], subeRango: false, primeraVez: false }
      : await this.deps.almacen.cambiar((p) =>
          anotarIntento(
            p,
            this.deps.catalogo(),
            reto,
            resultado.superado,
            this.deps.almacen.ahora(),
          ),
        );
    return { resultado, ganado, tablero: await this.tablero() };
  }

  /** La siguiente pista del reto (queda anotada y resta puntos si aún no se superó); null si no quedan. */
  async pista(id: unknown): Promise<{ pista: TextoReto | null; tablero: TableroJuego }> {
    const reto = this.reto(id);
    const indice = await this.deps.almacen.cambiar((p) => anotarPista(p, reto));
    return { pista: indice === null ? null : reto.pistas[indice]!, tablero: await this.tablero() };
  }

  /** La solución, solo después de intentarlo (queda anotado que se vio). */
  async solucion(id: unknown): Promise<{ solucion: string; tablero: TableroJuego }> {
    const reto = this.reto(id);
    await this.deps.almacen.cambiar((p) => anotarSolucion(p, reto));
    return { solucion: reto.solucion, tablero: await this.tablero() };
  }

  async sonido(activo: unknown): Promise<TableroJuego> {
    if (typeof activo !== 'boolean') throw invalido('sonido');
    await this.deps.almacen.cambiar((p) => {
      p.sonido = activo;
    });
    return this.tablero();
  }

  /** Borra puntos, rachas, insignias y retos superados. Exige la confirmación del diálogo. */
  async reiniciar(o: { confirmado: unknown }): Promise<TableroJuego> {
    if (o.confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.juego_sin_confirmar',
        'Borrar el progreso necesita su confirmación.',
      );
    }
    await this.deps.almacen.reiniciar();
    return this.tablero();
  }
}
