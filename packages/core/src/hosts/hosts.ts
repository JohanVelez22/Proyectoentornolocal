import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { copiaConFecha } from '../herramientas/copiaConFecha';
import type { Eventos, EventosNucleo } from '../eventos';
import { ErrorWolf } from '../errores';
import { literal } from '../plataforma/hostsAdmin';
import { margenPregunta } from '../plataforma/permisoAdmin';
import { esDominioLocal } from '../plataforma/permisoHosts';
import type { Plataforma, ResultadoEscritura } from '../plataforma/tipos';
import type { EstadoHosts } from '../tipos';
import {
  analizarHosts,
  aplicarBloque,
  decodificarHosts,
  diagnosticarBloques,
  normalizarDominios,
  quitarMarcasRotas,
} from './bloque';

export type ResultadoSync =
  | { ok: true }
  | {
      ok: false;
      motivo: string;
      comandoManual: string;
      /** Dominios que siguen sin estar en el bloque (cuando se pudo leer el archivo). */
      pendientes?: string[];
    };

/** Una línea para pegar en una PowerShell de administrador (contenido en base64, sin problemas de comillas). */
export function comandoManualPara(destino: string, contenido: string): string {
  const b64 = Buffer.from(contenido, 'utf8').toString('base64');
  // Un hosts de solo lectura (antivirus "proteger hosts") se desbloquea y vuelve a quedar igual.
  return (
    `$r = ${literal(destino)}; $a = [IO.File]::GetAttributes($r); ` +
    `[IO.File]::SetAttributes($r, ($a -band (-bnot [IO.FileAttributes]::ReadOnly))); ` +
    `[IO.File]::WriteAllText($r, [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${b64}')), (New-Object Text.UTF8Encoding($false))); ` +
    '[IO.File]::SetAttributes($r, $a); ipconfig /flushdns'
  );
}

class ErrorLecturaHosts extends Error {
  constructor(readonly codigo: string) {
    super(`No se pudo leer el archivo hosts: ${codigo}`);
  }
}

/** Texto del hosts y SHA-256 de sus bytes tal cual (`NINGUNO` si no existe). */
async function leerHostsConHuella(
  ruta: string,
): Promise<{ texto: string; huella: string; bytes: Buffer }> {
  try {
    const b = await readFile(ruta);
    return {
      texto: b.toString('utf8'),
      huella: createHash('sha256').update(b).digest('hex'),
      bytes: b,
    };
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === 'ENOENT') return { texto: '', huella: 'NINGUNO', bytes: Buffer.alloc(0) };
    throw new ErrorLecturaHosts(code ?? 'desconocido');
  }
}

const leerHosts = async (ruta: string): Promise<string> => (await leerHostsConHuella(ruta)).texto;

export interface OpcionesSincronizar {
  /**
   * Pedido explícito del usuario ("Aplicar hosts pendientes"): vuelve a pedir permiso aunque el
   * último UAC con el mismo contenido se haya cancelado o vencido. Los guardados automáticos no.
   */
  reintentar?: boolean;
}

/** Reparación guiada del Doctor: hosts en UTF-16, bloques duplicados o sin cierre. */
export interface OpcionesReparar {
  /** Carpeta donde queda la copia con fecha del hosts anterior (antes de escribir). */
  carpetaRespaldo: string;
  ahora?: () => Date;
}

/** Plazo por defecto para que el usuario conteste el UAC al escribir hosts. */
export const TIEMPO_LIMITE_UAC_MS = 120_000;

/** Margen sobre el plazo para el respaldo propio si la plataforma no corta a tiempo. */
const MARGEN_PLAZO_MS = 5_000;

export interface OpcionesGestorHosts {
  /** Plazo para contestar el UAC (por defecto 120 s). */
  tiempoLimiteMs?: number;
}

/**
 * Error con código para un UAC que nadie contestó a tiempo. `sincronizar` no lo lanza: lo
 * convierte en `{ ok: false, motivo: 'tiempo' }` para que el sitio quede guardado con hosts
 * pendiente; se exporta para quien quiera distinguirlo.
 */
export const errorTiempoUac = (segundos: number): ErrorWolf =>
  new ErrorWolf(
    'hosts.tiempo_agotado',
    `No hubo respuesta al permiso de administrador en ${segundos} s; el archivo hosts quedó igual.`,
    { segundos },
  );

const RAZONES: Record<'cancelado' | 'denegado' | 'tiempo', string> = {
  cancelado: 'se canceló el permiso de administrador.',
  denegado: 'Windows negó el acceso.',
  tiempo: 'no hubo respuesta al permiso de administrador a tiempo.',
};

/** ¿El único cambio es quitar del bloque nombres de extensión local que ya no usa ningún sitio? */
function soloSobranLocales(actual: string, dominios: string[]): boolean {
  const { enBloque } = analizarHosts(actual);
  const pedidos = new Set(normalizarDominios(dominios));
  const sobran = enBloque.filter((d) => !pedidos.has(d));
  return (
    sobran.length > 0 &&
    sobran.every(esDominioLocal) &&
    [...pedidos].every((d) => enBloque.includes(d)) &&
    diagnosticarBloques(actual).bloques === 1
  );
}

export class GestorHosts {
  private readonly tiempoLimiteMs: number;
  /** Escritura en curso (a lo sumo una: un solo UAC a la vez). */
  private enCurso: Promise<ResultadoSync> | null = null;
  /** Pedido agrupado que espera a la escritura en curso: se queda con los dominios más nuevos. */
  private espera: {
    dominios: string[];
    reintentar: boolean;
    promesa: Promise<ResultadoSync>;
  } | null = null;
  /**
   * Escritura elevada de la plataforma todavía viva (aunque el respaldo propio ya haya
   * respondido): mientras exista no se abre otro UAC.
   */
  private viva: Promise<unknown> | null = null;
  /** Último contenido cuyo UAC se canceló o venció: no se vuelve a pedir solo. */
  private ultimoFallo: { nuevo: string; motivo: 'cancelado' | 'tiempo' } | null = null;

  constructor(
    private readonly p: Plataforma,
    private readonly eventos: Eventos<EventosNucleo>,
    o: OpcionesGestorHosts = {},
  ) {
    this.tiempoLimiteMs = o.tiempoLimiteMs ?? TIEMPO_LIMITE_UAC_MS;
  }

  async estado(dominios: string[], mensaje?: string): Promise<EstadoHosts> {
    const pedidos = normalizarDominios(dominios);
    let texto: string;
    try {
      texto = await leerHosts(this.p.rutaHosts());
    } catch (e) {
      if (!(e instanceof ErrorLecturaHosts)) throw e;
      const fallo: EstadoHosts = { pendientes: pedidos, duplicadosFuera: [], mensaje: e.message };
      this.eventos.emit('hosts:estado', fallo);
      return fallo;
    }
    const { enBloque, fuera } = analizarHosts(texto);
    const e: EstadoHosts = {
      pendientes: pedidos.filter((d) => !enBloque.includes(d)),
      duplicadosFuera: pedidos.filter((d) => fuera.includes(d)),
    };
    if (mensaje) e.mensaje = mensaje;
    this.eventos.emit('hosts:estado', e);
    return e;
  }

  /**
   * Deja en el bloque de WolfCore exactamente `dominios`. Hay una sola escritura elevada a la
   * vez: los pedidos que llegan mientras un UAC está abierto se agrupan en uno (con la lista más
   * nueva) que corre al terminar. Si ese UAC se canceló o venció, los agrupados no abren otro:
   * quedan pendientes hasta "Aplicar hosts pendientes", que pide UNA elevación para todos.
   */
  sincronizar(dominios: string[], o: OpcionesSincronizar = {}): Promise<ResultadoSync> {
    const reintentar = o.reintentar === true;
    if (!this.enCurso) return this.arrancar(dominios, null, reintentar);
    if (this.espera) {
      this.espera.dominios = dominios;
      this.espera.reintentar ||= reintentar;
      return this.espera.promesa;
    }
    const previa = this.enCurso;
    const espera: { dominios: string[]; reintentar: boolean; promesa: Promise<ResultadoSync> } = {
      dominios,
      reintentar,
      promesa: previa
        .then(
          (r) => r,
          () => null,
        )
        .then((r) => {
          this.espera = null;
          this.enCurso = null;
          return this.arrancar(
            espera.dominios,
            r && !r.ok && r.motivo !== 'error' ? r.motivo : null,
            espera.reintentar,
          );
        }),
    };
    this.espera = espera;
    return espera.promesa;
  }

  /**
   * Reescribe hosts entero en UTF-8 con un solo bloque bien formado (el Doctor): convierte
   * UTF-16, quita marcas rotas y bloques duplicados y deja `dominios`. Antes de escribir guarda
   * una copia con fecha de los bytes anteriores. Espera a la escritura en curso: nunca hay dos
   * UAC a la vez. Siempre pide permiso (es un pedido explícito del usuario).
   */
  async reparar(dominios: string[], o: OpcionesReparar): Promise<ResultadoSync> {
    while (this.enCurso || this.espera) {
      await (this.espera?.promesa ?? this.enCurso)?.catch(() => undefined);
    }
    return this.arrancar(dominios, null, true, o);
  }

  private arrancar(
    dominios: string[],
    sinElevarPor: string | null,
    reintentar: boolean,
    reparar?: OpcionesReparar,
  ): Promise<ResultadoSync> {
    const p = this.escribir(dominios, sinElevarPor, reintentar, reparar);
    this.enCurso = p;
    void p.then(
      () => {
        if (this.enCurso === p) this.enCurso = null;
      },
      () => {
        if (this.enCurso === p) this.enCurso = null;
      },
    );
    return p;
  }

  /** Escribe con el plazo del UAC. Con `sinElevarPor`, no eleva: informa ese motivo. */
  private async escribir(
    dominios: string[],
    sinElevarPor: string | null,
    reintentar: boolean,
    reparar?: OpcionesReparar,
  ): Promise<ResultadoSync> {
    const destino = this.p.rutaHosts();
    let actual: string;
    let huella: string;
    let bytes: Buffer;
    try {
      ({ texto: actual, huella, bytes } = await leerHostsConHuella(destino));
    } catch (e) {
      if (!(e instanceof ErrorLecturaHosts)) throw e;
      await this.estado(dominios);
      return { ok: false, motivo: 'error', comandoManual: '' };
    }
    if (reparar) actual = quitarMarcasRotas(decodificarHosts(bytes).texto);
    const nuevo = aplicarBloque(actual, dominios);
    const igual = reparar ? Buffer.from(nuevo, 'utf8').equals(bytes) : nuevo === actual;
    if (igual) {
      this.ultimoFallo = null;
      await this.estado(dominios);
      return { ok: true };
    }
    // Al borrar un sitio solo sobran nombres: si son locales (`.test`…) no molestan a nadie, así que
    // no se pide el permiso por eso; se limpian con la próxima escritura.
    if (
      !reparar &&
      !reintentar &&
      soloSobranLocales(actual, dominios) &&
      !(await this.p.permisoHosts?.().catch(() => false))
    ) {
      await this.estado(dominios);
      return { ok: true };
    }
    // Sin pedido explícito, el mismo contenido cuyo UAC se canceló o venció no se vuelve a pedir.
    const motivoPrevio =
      sinElevarPor ??
      (!reintentar && this.ultimoFallo?.nuevo === nuevo ? this.ultimoFallo.motivo : null) ??
      // Un UAC anterior sigue abierto (la plataforma no lo cortó aún): no se abre otro.
      (this.viva ? 'tiempo' : null);
    if (!motivoPrevio && reparar) {
      await copiaConFecha(reparar.carpetaRespaldo, 'hosts', bytes, reparar.ahora?.());
    }
    const r: ResultadoEscritura = motivoPrevio
      ? { ok: false, motivo: motivoPrevio as 'cancelado' | 'denegado' | 'tiempo' }
      : await this.escribirConPlazo(destino, nuevo, huella);
    if (!r.ok && (r.motivo === 'cancelado' || r.motivo === 'tiempo')) {
      this.ultimoFallo = { nuevo, motivo: r.motivo };
    } else if (r.ok) {
      this.ultimoFallo = null;
    }
    if (r.ok) {
      await this.estado(dominios);
      return { ok: true };
    }
    const razon =
      r.motivo === 'error'
        ? `ocurrió un error${r.detalle ? ` (${r.detalle})` : ''}.`
        : r.motivo === 'denegado' && r.detalle
          ? `${RAZONES.denegado.slice(0, -1)}: ${r.detalle}.`
          : RAZONES[r.motivo];
    const e = await this.estado(dominios, `No se pudo actualizar el archivo hosts: ${razon}`);
    return {
      ok: false,
      motivo: r.motivo,
      comandoManual: comandoManualPara(destino, nuevo),
      pendientes: e.pendientes,
    };
  }

  /**
   * La plataforma recibe el plazo y corta la elevación; además hay un respaldo propio (plazo +
   * margen) por si no lo respeta, para que la cola de configuración nunca quede colgada.
   */
  private async escribirConPlazo(
    destino: string,
    nuevo: string,
    hashPrevio: string,
  ): Promise<ResultadoEscritura> {
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const respaldo =
      (this.tiempoLimiteMs < MARGEN_PLAZO_MS
        ? this.tiempoLimiteMs
        : this.tiempoLimiteMs + MARGEN_PLAZO_MS) + margenPregunta();
    const vencido = new Promise<never>((_, rechazar) => {
      temporizador = setTimeout(
        () => rechazar(errorTiempoUac(Math.round(this.tiempoLimiteMs / 1000))),
        respaldo,
      );
    });
    // Con el vencimiento del respaldo, una escritura que sigue en la cola de elevaciones (otro UAC
    // abierto) cuando aquí ya se dio por vencida no abre su UAC más tarde.
    const escritura = this.p.escribirComoAdmin(destino, nuevo, {
      tiempoLimiteMs: this.tiempoLimiteMs,
      hashPrevio,
      vencimientoUnixMs: Date.now() + respaldo,
    });
    this.viva = escritura;
    const soltar = (): void => {
      if (this.viva === escritura) this.viva = null;
    };
    escritura.then(soltar, soltar);
    try {
      return await Promise.race([escritura, vencido]);
    } catch (e) {
      if (e instanceof ErrorWolf && e.codigo === 'hosts.tiempo_agotado') {
        return { ok: false, motivo: 'tiempo' };
      }
      throw e;
    } finally {
      clearTimeout(temporizador);
    }
  }

  /** Corta un UAC abierto (al cerrar la app o terminar la sesión de Windows). */
  cancelarElevacion(): void {
    this.p.cancelarEscriturasAdmin?.();
  }

  /** Borra los temporales de escrituras elevadas que quedaron de ejecuciones anteriores. */
  async limpiarTemporales(): Promise<void> {
    await this.p.limpiarTemporalesAdmin?.();
  }
}
