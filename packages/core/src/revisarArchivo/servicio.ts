import { randomUUID } from 'node:crypto';
import { openAsBlob } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import type { EscanerLocal, SalidaEscanerLocal } from '../plataforma/escanerLocal';
import {
  afinarTipo,
  detectarSenales,
  extensionRevisada,
  leerArchivoRevision,
  tipoPorCabecera,
} from './analisis';
import { interpretarSalidaLocal } from './antivirus';
import {
  API_VIRUSTOTAL,
  esIdAnalisis,
  estadoAnalisisDe,
  idAnalisisDe,
  interpretarArchivoVirusTotal,
  paginaVirusTotal,
  pedirVirusTotal,
  PLAZO_SUBIDA_MS,
  PLAZO_VIRUSTOTAL_MS,
  urlDeVirusTotal,
  type FetchVirusTotal,
} from './virusTotal';
import {
  MAX_BYTES_REVISAR,
  MAX_BYTES_SUBIDA_DIRECTA,
  type ArchivoRevisado,
  type EstadoRevisarArchivo,
  type OrigenDescarga,
  type ResultadoAnalisis,
  type ResultadoAntivirusLocal,
  type ResultadoPapelera,
  type ResultadoPrepararRevision,
  type ResultadoSubida,
  type ResultadoVirusTotal,
} from './tipos';

export interface DepsRevisarArchivo {
  /** Antivirus del equipo (de la plataforma). */
  escaner: () => EscanerLocal;
  escanear: (archivo: string, o: { senal?: AbortSignal }) => Promise<SalidaEscanerLocal | null>;
  /** Papelera del sistema (de la plataforma): false si no se pudo; nunca se borra a mano. */
  papelera: (archivo: string) => Promise<boolean>;
  /** Marca de descarga de internet (solo lectura). */
  origen?: (archivo: string) => Promise<OrigenDescarga | null>;
  fetchImpl?: FetchVirusTotal;
  /** El archivo como Blob para subirlo (por defecto `openAsBlob`, que lo lee a trozos). */
  abrirBlob?: (archivo: string) => Promise<Blob>;
}

interface Entrada {
  ruta: string;
  archivo: ArchivoRevisado;
  mtimeMs: number;
}

/** Revisiones recordadas (las más viejas se olvidan). */
const MAX_ENTRADAS = 10;

/**
 * «Revisar archivo»: huella, antivirus del equipo, VirusTotal y señales. La ventana solo maneja
 * el `id` de cada revisión: la ruta se queda aquí y solo llega de un diálogo o de un arrastre que
 * el proceso principal valida. Nunca se ejecuta ni se abre el archivo; nunca se borra: solo va a
 * la papelera del sistema, y solo con confirmación.
 */
export class RevisarArchivo {
  private readonly entradas = new Map<string, Entrada>();
  private ctl = new AbortController();
  private readonly fetchImpl: FetchVirusTotal;
  private readonly abrirBlob: (archivo: string) => Promise<Blob>;

  constructor(private readonly deps: DepsRevisarArchivo) {
    this.fetchImpl = deps.fetchImpl ?? ((u, i) => fetch(u, i));
    this.abrirBlob = deps.abrirBlob ?? ((r) => openAsBlob(r));
  }

  estado(): EstadoRevisarArchivo {
    const e = this.deps.escaner();
    return { motor: e.motor, antivirus: e.disponible, instalar: e.disponible ? [] : e.instalar };
  }

  /** Corta lo que esté en curso (huella, antivirus, VirusTotal o subida). */
  cancelar(): void {
    this.ctl.abort();
    this.ctl = new AbortController();
  }

  /** Lee el archivo (huella, tipo, señales) y lo recuerda con un id. */
  async preparar(ruta: string): Promise<ResultadoPrepararRevision> {
    const senal = this.ctl.signal;
    let info;
    try {
      info = await stat(ruta);
    } catch {
      return { ok: false, motivo: 'ilegible' };
    }
    if (!info.isFile()) return { ok: false, motivo: 'noEsArchivo' };
    if (info.size === 0) return { ok: false, motivo: 'vacio' };
    if (info.size > MAX_BYTES_REVISAR) return { ok: false, motivo: 'grande' };
    let leido;
    try {
      leido = await leerArchivoRevision(ruta, senal);
    } catch {
      return { ok: false, motivo: senal.aborted ? 'cancelado' : 'ilegible' };
    }
    const origen = (await this.deps.origen?.(ruta).catch(() => null)) ?? null;
    const nombre = path.basename(ruta);
    const tipo = afinarTipo(tipoPorCabecera(leido.cabecera), leido.hallados);
    const archivo: ArchivoRevisado = {
      id: randomUUID(),
      nombre,
      ruta,
      extension: extensionRevisada(nombre),
      tamano: leido.leidos,
      sha256: leido.sha256,
      tipo,
      senales: detectarSenales({ nombre, tipo, hallados: leido.hallados, origen }),
      origen,
    };
    this.entradas.set(archivo.id, { ruta, archivo, mtimeMs: info.mtimeMs });
    while (this.entradas.size > MAX_ENTRADAS) {
      this.entradas.delete(this.entradas.keys().next().value!);
    }
    return { ok: true, archivo };
  }

  /** Ruta de una revisión (solo para el proceso principal: «Abrir carpeta»). */
  ruta(id: string): string | null {
    return this.entradas.get(id)?.ruta ?? null;
  }

  /** Página pública de VirusTotal del archivo (solo con su huella). */
  pagina(id: string): string | null {
    const e = this.entradas.get(id);
    return e ? paginaVirusTotal(e.archivo.sha256) : null;
  }

  /** ¿Sigue siendo el mismo archivo que se revisó (tamaño y fecha)? */
  private async sinCambios(e: Entrada): Promise<boolean> {
    try {
      const s = await stat(e.ruta);
      return s.isFile() && s.size === e.archivo.tamano && s.mtimeMs === e.mtimeMs;
    } catch {
      return false;
    }
  }

  async antivirus(id: string): Promise<ResultadoAntivirusLocal> {
    const e = this.entradas.get(id);
    if (!e) return { estado: 'caducado' };
    const esc = this.deps.escaner();
    if (!esc.disponible) {
      return {
        estado: 'noDisponible',
        motor: esc.motor,
        motivo: 'noInstalado',
        instalar: esc.instalar,
      };
    }
    if (!(await this.sinCambios(e))) return { estado: 'cambiado' };
    const senal = this.ctl.signal;
    let salida: SalidaEscanerLocal | null;
    try {
      salida = await this.deps.escanear(e.ruta, { senal });
    } catch {
      return senal.aborted
        ? { estado: 'cancelado' }
        : { estado: 'error', motor: esc.motor, codigo: -1 };
    }
    if (senal.aborted) return { estado: 'cancelado' };
    if (!salida) {
      return { estado: 'noDisponible', motor: esc.motor, motivo: 'noInstalado', instalar: [] };
    }
    return interpretarSalidaLocal(salida);
  }

  /** Consulta la huella en VirusTotal (nunca se envía el archivo). */
  async virusTotal(id: string, clave: string | null): Promise<ResultadoVirusTotal> {
    const e = this.entradas.get(id);
    if (!e) return { ok: false, motivo: 'caducado' };
    if (!clave) return { ok: false, motivo: 'sinClave' };
    const r = await pedirVirusTotal({
      url: `${API_VIRUSTOTAL}/files/${e.archivo.sha256}`,
      metodo: 'GET',
      clave,
      senal: this.ctl.signal,
      plazoMs: PLAZO_VIRUSTOTAL_MS,
      fetchImpl: this.fetchImpl,
    });
    if (!r.ok) return { ok: false, motivo: r.motivo };
    if (r.estado === 404) return { ok: true, conocido: false };
    const datos = interpretarArchivoVirusTotal(r.json);
    return datos ? { ok: true, conocido: true, datos } : { ok: false, motivo: 'respuestaRara' };
  }

  /**
   * Sube el archivo a VirusTotal. SOLO con `confirmado === true`: lo subido queda a la vista de
   * los clientes de VirusTotal. Se envía con un nombre genérico (`muestra.<ext>`), no el suyo.
   */
  async subir(id: string, clave: string | null, confirmado: unknown): Promise<ResultadoSubida> {
    if (confirmado !== true) return { ok: false, motivo: 'sinConfirmar' };
    const e = this.entradas.get(id);
    if (!e) return { ok: false, motivo: 'caducado' };
    if (!clave) return { ok: false, motivo: 'sinClave' };
    if (e.archivo.tamano > MAX_BYTES_REVISAR) return { ok: false, motivo: 'grande' };
    if (!(await this.sinCambios(e))) return { ok: false, motivo: 'cambiado' };
    const senal = this.ctl.signal;
    let destino = `${API_VIRUSTOTAL}/files`;
    if (e.archivo.tamano > MAX_BYTES_SUBIDA_DIRECTA) {
      const u = await pedirVirusTotal({
        url: `${API_VIRUSTOTAL}/files/upload_url`,
        metodo: 'GET',
        clave,
        senal,
        plazoMs: PLAZO_VIRUSTOTAL_MS,
        fetchImpl: this.fetchImpl,
      });
      if (!u.ok) return { ok: false, motivo: u.motivo };
      const url = urlDeVirusTotal((u.json as { data?: unknown } | null)?.data);
      if (!url) return { ok: false, motivo: 'respuestaRara' };
      destino = url;
    }
    let blob: Blob;
    try {
      blob = await this.abrirBlob(e.ruta);
    } catch {
      return { ok: false, motivo: 'ilegible' };
    }
    const formulario = new FormData();
    const ext = e.archivo.extension;
    formulario.append('file', blob, ext ? `muestra.${ext}` : 'muestra');
    const r = await pedirVirusTotal({
      url: destino,
      metodo: 'POST',
      clave,
      cuerpo: formulario,
      senal,
      plazoMs: PLAZO_SUBIDA_MS,
      fetchImpl: this.fetchImpl,
    });
    if (!r.ok) return { ok: false, motivo: r.motivo };
    const analisis = idAnalisisDe(r.json);
    return analisis ? { ok: true, analisis } : { ok: false, motivo: 'respuestaRara' };
  }

  /** Estado del análisis de una subida (la ventana lo consulta cada cierto tiempo). */
  async analisis(idAnalisis: unknown, clave: string | null): Promise<ResultadoAnalisis> {
    if (!esIdAnalisis(idAnalisis)) return { ok: false, motivo: 'argumento' };
    if (!clave) return { ok: false, motivo: 'sinClave' };
    const r = await pedirVirusTotal({
      url: `${API_VIRUSTOTAL}/analyses/${encodeURIComponent(idAnalisis)}`,
      metodo: 'GET',
      clave,
      senal: this.ctl.signal,
      plazoMs: PLAZO_VIRUSTOTAL_MS,
      fetchImpl: this.fetchImpl,
    });
    if (!r.ok) return { ok: false, motivo: r.motivo };
    const estado = r.estado === 404 ? 'enCola' : estadoAnalisisDe(r.json);
    return estado ? { ok: true, estado } : { ok: false, motivo: 'respuestaRara' };
  }

  /** A la papelera del sistema, con confirmación y solo si es el mismo archivo que se revisó. */
  async aPapelera(id: string, confirmado: unknown): Promise<ResultadoPapelera> {
    if (confirmado !== true) return { ok: false, motivo: 'sinConfirmar' };
    const e = this.entradas.get(id);
    if (!e) return { ok: false, motivo: 'caducado' };
    if (!(await this.sinCambios(e))) return { ok: false, motivo: 'cambiado' };
    if (!(await this.deps.papelera(e.ruta))) return { ok: false, motivo: 'sinPapelera' };
    this.entradas.delete(id);
    return { ok: true };
  }
}
