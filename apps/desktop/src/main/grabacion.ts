import { randomBytes } from 'node:crypto';
import { constants, realpath as realpathCb } from 'node:fs';
import {
  copyFile,
  mkdir,
  open,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
  type FileHandle,
} from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf, type FormatoGrabacion, type GrabacionConfig, type IdiomaUi } from '@pel/core';
import {
  CANALES_GRABADORA,
  PORCENTAJE_AVISO_TOPE,
  TROZO_MAX_BYTES,
  TROZO_MS,
  BITS_AUDIO,
  GIF_MAX_BYTES,
  areaValida,
  bitsVideoGrabacion,
  esGif,
  formatoDeArchivo,
  nombreGrabacionSugerido,
  tamanoSalida,
  type AreaGrabacion,
  type AvisoGrabacion,
  type DatosVistaPrevia,
  type EstadoGrabacion,
  type EstadoGrabacionUi,
  type FaseGrabacion,
  type FuenteGrabable,
  type MicrofonoGrabacion,
  type MotivoFinGrabacion,
  type OrdenGrabadora,
  type OrigenGrabacion,
  type PreparacionGrabacion,
  type ReporteGrabadora,
  type ResultadoGrabacion,
} from '../shared/grabacion';
import type { ResultadoIpc } from '../shared/api';
import { aError } from './ipc';

/**
 * Grabación de pantalla (G2g), 100 % local. El vídeo lo graba la ventana «indicador» (una ventana
 * pequeña, siempre encima, con el tiempo y los botones Pausa y Detener) con `MediaRecorder` y se
 * escribe en trozos en un archivo temporal propio de la app: nunca toda la grabación en memoria.
 * Nada empieza sin que el usuario lo confirme (`confirmado === true`), nada graba al arrancar la
 * app, y todo lo de Electron (ventanas, atajos, diálogos, fuentes) entra por `DepsGrabacion`, así que
 * las pruebas usan dobles y no capturan la pantalla real.
 */

/** CSP de las ventanas de la grabadora: lo propio y el vídeo del esquema propio; sin red. */
export const CSP_GRABADORA =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; media-src 'self' wolf-grab:; connect-src 'self'; object-src 'none'; frame-src 'none'; worker-src 'self'; base-uri 'none'; form-action 'none'";

/** Sesión propia de las ventanas de la grabadora (solo en memoria, sin `persist:`). */
export const PARTICION_GRABADORA = 'wolf-grabadora';

/** Cuánto espera el servicio el último trozo tras pedir detener antes de cerrar con lo que hay. */
export const PLAZO_DETENER_MS = 5000;
/** Plazo del ayudante que lista los micrófonos. */
export const PLAZO_MICROFONOS_MS = 8000;
/** Una grabación sin guardar de una sesión anterior se ofrece durante 7 días y luego se borra. */
export const DIAS_RECUPERABLE = 7;

const RE_ID = /^grabacion-\d{8}-\d{6}-[0-9a-f]{6}\.(webm|mp4)$/;

/** ¿Es el nombre de un archivo temporal de grabación de esta app? */
export function esIdGrabacion(v: unknown): v is string {
  return typeof v === 'string' && RE_ID.test(v);
}

const metaDe = (id: string): string => id.replace(/\.(webm|mp4)$/, '.json');

/** Lo que el servicio necesita de una ventana de la grabadora (en las pruebas, un doble). */
export interface VentanaGrabacion {
  /** ¿Este emisor IPC es la página de esta ventana? */
  esDe(emisor: unknown): boolean;
  enviarEstado(e: EstadoGrabacion): void;
  ordenar(o: OrdenGrabadora): void;
  /** Protección de contenido: la ventana no sale en grabaciones ni capturas. */
  excluirDeCaptura(excluir: boolean): void;
  cerrar(): void;
  alCerrar(fn: () => void): void;
  /** Trae la ventana al frente (restaurada si estaba minimizada) y le da el foco. */
  mostrar(): void;
}

export interface DepsGrabacion {
  /** Carpeta temporal propia de la app donde se escriben las grabaciones. */
  carpetaTemporal: string;
  atajos: {
    register(atajo: string, fn: () => void): boolean;
    unregister(atajo: string): void;
    isRegistered(atajo: string): boolean;
  };
  /** ¿Se puede grabar y el sistema da permiso? (macOS pregunta una vez). */
  estadoSistema(): Promise<{
    disponible: boolean;
    permiso: 'concedido' | 'denegado' | 'pendiente' | 'no_aplica';
  }>;
  /** El audio del sistema (loopback) solo existe en Windows. */
  audioSistemaDisponible: boolean;
  /** Pantallas y ventanas grabables con una miniatura pequeña; sin las ventanas de esta app. */
  fuentes(): Promise<FuenteGrabable[]>;
  /**
   * La fuente que `getDisplayMedia` de la ventana indicadora recibirá, una sola vez; null la anula.
   * Es lo único que decide qué se graba: la ventana no puede pedir otra.
   */
  autorizarCaptura(a: { sourceId: string; audio: boolean } | null): void;
  crearVentana(rol: 'indicador' | 'microfonos'): VentanaGrabacion;
  crearVistaPrevia(): VentanaGrabacion;
  /** Oculta (o devuelve) la ventana principal de la grabación (protección de contenido). */
  excluirPropias(excluir: boolean): void;
  /** "Guardar como" (con el filtro de la extensión): la ruta elegida o null si se canceló. */
  pedirDestino(
    sugerido: string,
    ventana: VentanaGrabacion | null,
    extension?: FormatoGrabacion | 'gif',
  ): Promise<string | null>;
  copiarTexto(texto: string): void;
  mostrarEnCarpeta(ruta: string): void;
  avisar(aviso: AvisoGrabacion): void;
  /** Se llama con cada cambio de estado (la ventana principal lo recibe como evento). */
  alCambiar(e: EstadoGrabacion): void;
  /** Abre el selector de área de la captura; el área llega después por `fijarArea`. */
  abrirSelectorArea(): Promise<boolean>;
  config(): Promise<GrabacionConfig>;
  idioma(): IdiomaUi;
  ahora?(): Date;
  registrarError?(e: unknown): void;
  /** Ruta real (enlaces y nombres cortos resueltos); por defecto `fs.realpath.native`. */
  rutaReal?(ruta: string): Promise<string>;
  /** ¿El sistema de archivos no distingue mayúsculas (Windows, macOS)? Por defecto, según el SO. */
  sinDistinguirMayusculas?: boolean;
}

interface Sesion {
  id: string;
  ruta: string;
  fd: FileHandle;
  cola: Promise<void>;
  ventana: VentanaGrabacion;
  config: GrabacionConfig;
  fuente: FuenteGrabable;
  area: AreaGrabacion | null;
  audioSistema: boolean;
  fase: FaseGrabacion;
  bytes: number;
  segundos: number;
  motivo: MotivoFinGrabacion | null;
  avisoTope: 'duracion' | 'tamano' | null;
  atajo: { atajo: string; activo: boolean } | null;
  error: EstadoGrabacion['error'];
  plazo: ReturnType<typeof setTimeout> | null;
  finalizando: Promise<void> | null;
  inicio: Date;
}

const MB = 1024 * 1024;
const realpathNativo = (p: string): Promise<string> =>
  new Promise((ok, ko) => realpathCb.native(p, (e, r) => (e ? ko(e) : ok(r))));
const ESCRITURA = (): ErrorWolf =>
  new ErrorWolf('grabacion.escritura_fallo', 'No se pudo escribir la grabación en el disco.');
const SIN_GRABACION = (): ErrorWolf =>
  new ErrorWolf('grabacion.sin_grabacion', 'No hay ninguna grabación para guardar.');

function validarReporte(r: unknown): ReporteGrabadora {
  const v = r as {
    tipo?: unknown;
    restante?: unknown;
    segundos?: unknown;
    codigo?: unknown;
  } | null;
  const num = (x: unknown): number =>
    typeof x === 'number' && Number.isFinite(x) && x >= 0 && x < 1e7 ? x : NaN;
  switch (v?.tipo) {
    case 'cuenta':
      if (Number.isNaN(num(v.restante))) break;
      return { tipo: 'cuenta', restante: num(v.restante) };
    case 'grabando':
    case 'pausada':
    case 'reanudada':
      return { tipo: v.tipo };
    case 'segundos':
    case 'terminada':
      if (Number.isNaN(num(v.segundos))) break;
      return { tipo: v.tipo, segundos: num(v.segundos) };
    case 'error':
      if (v.codigo === 'permiso' || v.codigo === 'sin_fuente' || v.codigo === 'codec') {
        return { tipo: 'error', codigo: v.codigo };
      }
      return { tipo: 'error', codigo: 'otro' };
  }
  throw new ErrorWolf('grabacion.trozo_invalido', 'El informe de la grabadora no es válido.');
}

/**
 * Permisos de la sesión de las ventanas de la grabadora: la captura de pantalla y el micrófono se
 * conceden solo mientras hay una grabación (o la búsqueda de micrófonos) en marcha; la cámara y
 * todo lo demás, nunca.
 */
export function crearManejadorPermisosGrabacion(
  estado: () => { activa: boolean; microfono: boolean; camara?: boolean },
): (permiso: string, detalles?: { mediaTypes?: readonly string[] }) => boolean {
  return (permiso, detalles) => {
    const e = estado();
    if (permiso === 'display-capture') return e.activa;
    if (permiso === 'media') {
      const tipos = detalles?.mediaTypes ?? [];
      // Micrófono si se pidió; la cámara solo con una grabación en marcha que la lleve.
      const vale = (t: string): boolean =>
        (t === 'audio' && e.microfono) || (t === 'video' && e.activa && e.camara === true);
      return tipos.length > 0 && tipos.every(vale);
    }
    return false;
  };
}

/** Lo que la protección de contenido necesita de una ventana (en las pruebas, un doble). */
export interface VentanaProtegible {
  isDestroyed(): boolean;
  setContentProtection(activa: boolean): void;
}

/**
 * Oculta de la grabación todas las ventanas de WolfCore (la principal, el selector y el editor de
 * captura, la vista previa...), las que ya existen y las que se abran mientras dura. Al terminar
 * solo se devuelve la protección a las que la puso esta función: una ventana que ya la tenía por
 * su cuenta (como el selector de captura) la conserva.
 */
export function crearProteccionVentanas(o: {
  ventanas(): VentanaProtegible[];
  /** Avisa de cada ventana nueva; devuelve la forma de dejar de avisar. */
  alCrearse(fn: (v: VentanaProtegible) => void): () => void;
  /** ¿Esta ventana se protege siempre por sí misma? */
  protegidaSiempre?(v: VentanaProtegible): boolean;
}): (excluir: boolean) => void {
  const puestas = new Set<VentanaProtegible>();
  let baja: (() => void) | null = null;
  const proteger = (v: VentanaProtegible): void => {
    if (v.isDestroyed() || puestas.has(v) || o.protegidaSiempre?.(v)) return;
    v.setContentProtection(true);
    puestas.add(v);
  };
  return (excluir) => {
    if (excluir) {
      if (baja) return;
      for (const v of o.ventanas()) proteger(v);
      baja = o.alCrearse(proteger);
      return;
    }
    baja?.();
    baja = null;
    for (const v of puestas) if (!v.isDestroyed()) v.setContentProtection(false);
    puestas.clear();
  };
}

export class ServicioGrabacion {
  private sesion: Sesion | null = null;
  private iniciando = false;
  private resultado: ResultadoGrabacion | null = null;
  private vista: VentanaGrabacion | null = null;
  private area: AreaGrabacion | null = null;
  private ayudante: { ventana: VentanaGrabacion; fin: (l: MicrofonoGrabacion[]) => void } | null =
    null;
  private ultimoError: EstadoGrabacion['error'] = null;
  /** Recorte que la vista previa está enviando (ronda usuario). */
  private recorte: {
    id: string;
    fd: FileHandle;
    bytes: number;
    cola: Promise<void>;
    tope: number;
  } | null = null;
  private origenUltimo: EstadoGrabacion['origen'] = null;

  constructor(private readonly deps: DepsGrabacion) {}

  // ---- Estado ----

  private fase(): FaseGrabacion {
    if (this.sesion) return this.sesion.fase;
    return this.resultado ? 'terminada' : 'inactiva';
  }

  estado(): EstadoGrabacion {
    const s = this.sesion;
    return {
      fase: this.fase(),
      segundos: s ? s.segundos : (this.resultado?.segundos ?? 0),
      bytes: s ? s.bytes : (this.resultado?.bytes ?? 0),
      origen: s
        ? { tipo: s.area ? 'area' : s.fuente.tipo, nombre: s.area ? 'área' : s.fuente.nombre }
        : this.origenUltimo,
      audioSistema: s?.audioSistema ?? false,
      microfono: s?.config.microfono ?? false,
      avisoTope: s?.avisoTope ?? null,
      atajoDetener: s?.atajo ?? null,
      resultado: this.resultado,
      area: this.area ? { ancho: this.area.ancho, alto: this.area.alto } : null,
      error: this.ultimoError,
    };
  }

  private emitir(): void {
    const e = this.estado();
    try {
      this.deps.alCambiar(e);
      this.sesion?.ventana.enviarEstado(e);
      this.vista?.enviarEstado(e);
    } catch (err) {
      this.deps.registrarError?.(err);
    }
  }

  async estadoUi(): Promise<EstadoGrabacionUi> {
    const sistema = await this.deps.estadoSistema();
    return {
      config: await this.deps.config(),
      estado: this.estado(),
      disponible: sistema.disponible && sistema.permiso !== 'denegado',
      audioSistemaDisponible: this.deps.audioSistemaDisponible,
    };
  }

  /** Lo que usa el manejador de permisos de la sesión de las ventanas de la grabadora. */
  estadoPermisos(): { activa: boolean; microfono: boolean; camara: boolean } {
    const mic = this.ayudante !== null || (this.sesion?.config.microfono ?? false);
    return {
      activa: this.sesion !== null,
      microfono: mic,
      camara: this.sesion?.config.camara ?? false,
    };
  }

  // ---- Elegir qué grabar ----

  fuentes(): Promise<FuenteGrabable[]> {
    return this.deps.fuentes();
  }

  /** Abre el selector de área de la captura (el área llega por `fijarArea`). */
  async elegirArea(): Promise<boolean> {
    return this.deps.abrirSelectorArea();
  }

  fijarArea(a: unknown): void {
    if (!areaValida(a)) {
      throw new ErrorWolf('grabacion.area_invalida', 'El área elegida no es válida.');
    }
    this.area = { ...a };
    this.emitir();
  }

  // ---- Iniciar ----

  /**
   * Empieza una grabación. `confirmado` debe ser exactamente `true`: es el «sí» del usuario a «se
   * grabará esto, con este audio». La fuente debe estar en la lista actual de pantallas y ventanas.
   */
  async iniciar(origen: OrigenGrabacion, confirmado: unknown): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf('grabacion.sin_confirmar', 'Falta confirmar qué se va a grabar.');
    }
    if (this.iniciando || this.sesion || this.resultado) {
      throw new ErrorWolf('grabacion.ocupada', 'Ya hay una grabación en curso.');
    }
    this.iniciando = true;
    let sesion: Sesion | null = null;
    try {
      const sistema = await this.deps.estadoSistema();
      if (!sistema.disponible) {
        throw new ErrorWolf('grabacion.no_disponible', 'No se puede grabar la pantalla aquí.');
      }
      if (sistema.permiso === 'denegado') {
        throw new ErrorWolf('grabacion.permiso_denegado', 'El sistema no permite grabar.');
      }
      const cfg = await this.deps.config();
      const lista = await this.deps.fuentes();
      let area: AreaGrabacion | null = null;
      let fuente: FuenteGrabable | undefined;
      if (origen.tipo === 'area') {
        if (!this.area) {
          throw new ErrorWolf('grabacion.area_invalida', 'No hay un área elegida.');
        }
        area = this.area;
        fuente = lista.find((f) => f.tipo === 'pantalla' && f.displayId === area!.pantallaId);
      } else if (origen.tipo === 'pantalla' || origen.tipo === 'ventana') {
        fuente = lista.find((f) => f.tipo === origen.tipo && f.id === origen.id);
      }
      if (!fuente) {
        throw new ErrorWolf('grabacion.fuente_invalida', 'Esa pantalla o ventana ya no está.');
      }
      await mkdir(this.deps.carpetaTemporal, { recursive: true });
      const inicio = this.deps.ahora?.() ?? new Date();
      const id = nombreTemporal(inicio, cfg.formato);
      const ruta = path.join(this.deps.carpetaTemporal, id);
      let fd: FileHandle;
      try {
        fd = await open(ruta, 'wx');
      } catch {
        throw ESCRITURA();
      }
      const audioSistema = cfg.audioSistema && this.deps.audioSistemaDisponible;
      sesion = {
        id,
        ruta,
        fd,
        cola: Promise.resolve(),
        ventana: undefined as never,
        config: cfg,
        fuente,
        area,
        audioSistema,
        fase: 'preparando',
        bytes: 0,
        segundos: 0,
        motivo: null,
        avisoTope: null,
        atajo: null,
        error: null,
        plazo: null,
        finalizando: null,
        inicio,
      };
      await writeFile(
        path.join(this.deps.carpetaTemporal, metaDe(id)),
        JSON.stringify({ inicio: inicio.toISOString(), segundos: 0 }),
      );
      this.ultimoError = null;
      this.origenUltimo = null;
      this.deps.autorizarCaptura({ sourceId: fuente.id, audio: audioSistema });
      if (cfg.excluirWolf) this.deps.excluirPropias(true);
      const ventana = this.deps.crearVentana('indicador');
      sesion.ventana = ventana;
      if (cfg.excluirWolf) ventana.excluirDeCaptura(true);
      this.sesion = sesion;
      ventana.alCerrar(() => {
        const s = this.sesion;
        if (s && s.ventana === ventana && !s.finalizando) {
          void this.finalizar(s.motivo ?? 'error');
        }
      });
      this.emitir();
    } catch (e) {
      if (sesion) {
        this.sesion = null;
        await this.descartarArchivos(sesion.id, sesion.fd);
        this.deps.autorizarCaptura(null);
        if (sesion.config.excluirWolf) this.deps.excluirPropias(false);
      }
      throw e;
    } finally {
      this.iniciando = false;
    }
  }

  // ---- Ventana indicadora ----

  esGrabadora(emisor: unknown): boolean {
    return this.sesion !== null && this.sesion.ventana.esDe(emisor);
  }

  /** Lo que la ventana indicadora necesita para empezar; solo para esa ventana. */
  preparacion(emisor: unknown): PreparacionGrabacion | null {
    const s = this.sesion;
    if (!s || !s.ventana.esDe(emisor)) return null;
    // La tasa de bits sale del tamaño de SALIDA (la resolución elegida), no del de origen.
    const salida = tamanoSalida(
      s.area?.ancho ?? s.fuente.ancho,
      s.area?.alto ?? s.fuente.alto,
      s.config.resolucion,
      s.config.agrandar,
    );
    return {
      fase: s.fase,
      idioma: this.deps.idioma(),
      fps: s.config.fps,
      bitsVideo: bitsVideoGrabacion(s.config.calidad, salida.ancho, salida.alto, s.config.fps),
      bitsAudio: BITS_AUDIO,
      cuentaAtras: s.config.cuentaAtras,
      audioSistema: s.audioSistema,
      microfono: s.config.microfono,
      microfonoId: s.config.microfonoId,
      area: s.area,
      nombreOrigen: s.fuente.nombre,
      atajoDetener: s.config.atajoDetener,
      trozoMs: TROZO_MS,
      resolucion: s.config.resolucion,
      agrandar: s.config.agrandar,
      formato: formatoDeArchivo(s.id),
      camara: s.config.camara
        ? { esquina: s.config.camaraEsquina, tamano: s.config.camaraTamano }
        : null,
    };
  }

  /** Un trozo del vídeo: se escribe en el archivo temporal; con un valor raro se detiene. */
  async trozo(emisor: unknown, datos: unknown): Promise<void> {
    const s = this.sesion;
    if (!s || !s.ventana.esDe(emisor)) throw new Error('Origen no permitido');
    if (
      !(datos instanceof Uint8Array) ||
      datos.byteLength === 0 ||
      datos.byteLength > TROZO_MAX_BYTES
    ) {
      s.error = 'otro';
      void this.detener('error');
      throw new ErrorWolf('grabacion.trozo_invalido', 'La grabadora envió datos no válidos.');
    }
    // Se copia: el búfer recibido puede reutilizarse mientras la escritura espera su turno.
    const copia = Uint8Array.from(datos);
    s.bytes += copia.byteLength;
    const escritura = s.cola.then(async () => {
      await s.fd.write(copia);
    });
    s.cola = escritura.catch(() => undefined);
    try {
      await escritura;
    } catch (e) {
      this.deps.registrarError?.(e);
      s.error = 'escritura';
      void this.detener('error');
      throw ESCRITURA();
    }
    this.revisarTopes();
    this.emitir();
  }

  private revisarTopes(): void {
    const s = this.sesion;
    if (!s || s.motivo) return;
    const maxBytes = s.config.maxMb * MB;
    const maxSeg = s.config.maxMinutos * 60;
    if (s.bytes >= maxBytes) {
      void this.detener('tope_tamano');
      return;
    }
    if (s.segundos >= maxSeg) {
      void this.detener('tope_duracion');
      return;
    }
    const umbral = PORCENTAJE_AVISO_TOPE / 100;
    if (s.avisoTope === null) {
      if (s.bytes >= maxBytes * umbral) {
        s.avisoTope = 'tamano';
        this.deps.avisar('cerca_tamano');
      } else if (s.segundos >= maxSeg * umbral) {
        s.avisoTope = 'duracion';
        this.deps.avisar('cerca_duracion');
      }
    }
  }

  /** Lo que cuenta la ventana indicadora: cuenta atrás, estado de la grabación y tiempo. */
  async reportar(emisor: unknown, informe: unknown): Promise<void> {
    const s = this.sesion;
    if (!s || !s.ventana.esDe(emisor)) throw new Error('Origen no permitido');
    const r = validarReporte(informe);
    switch (r.tipo) {
      case 'cuenta':
        if (s.fase === 'preparando') s.fase = 'cuenta';
        break;
      case 'grabando':
        if (s.fase === 'preparando' || s.fase === 'cuenta') {
          s.fase = 'grabando';
          this.registrarAtajo(s);
        }
        break;
      case 'pausada':
        if (s.fase === 'grabando') s.fase = 'pausada';
        break;
      case 'reanudada':
        if (s.fase === 'pausada') s.fase = 'grabando';
        break;
      case 'segundos':
        s.segundos = r.segundos;
        this.revisarTopes();
        break;
      case 'terminada':
        s.segundos = Math.max(s.segundos, r.segundos);
        await this.finalizar(s.motivo ?? 'usuario');
        return;
      case 'error':
        s.error = r.codigo;
        s.motivo = 'error';
        await this.finalizar('error');
        return;
    }
    this.emitir();
  }

  /** Botones del indicador. El servicio decide qué vale y se lo pide a la ventana. */
  async ordenDesdeIndicador(emisor: unknown, orden: unknown): Promise<void> {
    if (!this.esGrabadora(emisor)) throw new Error('Origen no permitido');
    await this.ordenar(orden);
  }

  /** Pausa, reanudación o detención (desde el indicador, el atajo o la ventana principal). */
  async ordenar(orden: unknown): Promise<void> {
    const s = this.sesion;
    if (orden !== 'pausar' && orden !== 'reanudar' && orden !== 'detener') {
      throw new Error('Orden no válida');
    }
    if (!s) return;
    if (orden === 'detener') {
      await this.detener('usuario');
      return;
    }
    if (orden === 'pausar' && s.fase === 'grabando') s.ventana.ordenar('pausar');
    if (orden === 'reanudar' && s.fase === 'pausada') s.ventana.ordenar('reanudar');
  }

  /** Pide detener: la ventana entrega el último trozo y avisa; si no contesta, se cierra sola. */
  async detener(motivo: MotivoFinGrabacion = 'usuario'): Promise<void> {
    const s = this.sesion;
    if (!s || s.fase === 'finalizando' || s.finalizando) return;
    s.motivo = s.motivo ?? motivo;
    s.fase = 'finalizando';
    s.ventana.ordenar('detener');
    this.emitir();
    s.plazo = setTimeout(() => {
      // Solo si esta misma sesión sigue en curso: un plazo tardío nunca corta otra grabación.
      if (this.sesion === s) void this.finalizar(s.motivo ?? 'usuario');
    }, PLAZO_DETENER_MS);
    s.plazo.unref?.();
  }

  private registrarAtajo(s: Sesion): void {
    const atajo = s.config.atajoDetener;
    let activo = false;
    try {
      activo =
        !this.deps.atajos.isRegistered(atajo) &&
        this.deps.atajos.register(atajo, () => void this.detener('usuario'));
    } catch (e) {
      this.deps.registrarError?.(e);
    }
    s.atajo = { atajo, activo };
  }

  private liberarAtajo(s: Sesion): void {
    if (s.atajo?.activo) {
      try {
        this.deps.atajos.unregister(s.atajo.atajo);
      } catch (e) {
        this.deps.registrarError?.(e);
      }
    }
    s.atajo = null;
  }

  // ---- Terminar ----

  private finalizar(motivo: MotivoFinGrabacion): Promise<void> {
    const s = this.sesion;
    if (!s) return Promise.resolve();
    if (!s.finalizando) s.finalizando = this.cerrarSesion(s, motivo);
    return s.finalizando;
  }

  private async cerrarSesion(s: Sesion, motivo: MotivoFinGrabacion): Promise<void> {
    if (s.plazo) clearTimeout(s.plazo);
    s.plazo = null;
    this.liberarAtajo(s);
    this.deps.autorizarCaptura(null);
    if (s.config.excluirWolf) this.deps.excluirPropias(false);
    await s.cola;
    try {
      await s.fd.close();
    } catch (e) {
      this.deps.registrarError?.(e);
    }
    this.sesion = null;
    try {
      s.ventana.cerrar();
    } catch (e) {
      this.deps.registrarError?.(e);
    }
    this.ultimoError = s.error;
    this.origenUltimo = null;
    if (s.bytes === 0) {
      // No se grabó nada (se canceló la cuenta atrás o falló antes de empezar).
      await this.borrar(s.id);
      this.emitir();
      return;
    }
    this.resultado = {
      id: s.id,
      bytes: s.bytes,
      segundos: Math.round(s.segundos),
      motivo,
      guardadoEn: null,
      recuperada: false,
    };
    await this.escribirMeta(s.id, s.inicio, s.segundos);
    if (motivo === 'tope_duracion') this.deps.avisar('tope_duracion');
    if (motivo === 'tope_tamano') this.deps.avisar('tope_tamano');
    try {
      this.vista?.cerrar();
      this.vista = this.deps.crearVistaPrevia();
      const v = this.vista;
      v.alCerrar(() => {
        if (this.vista === v) this.vista = null;
      });
    } catch (e) {
      this.deps.registrarError?.(e);
    }
    this.emitir();
  }

  private async escribirMeta(id: string, inicio: Date, segundos: number): Promise<void> {
    try {
      await writeFile(
        path.join(this.deps.carpetaTemporal, metaDe(id)),
        JSON.stringify({ inicio: inicio.toISOString(), segundos: Math.round(segundos) }),
      );
    } catch (e) {
      this.deps.registrarError?.(e);
    }
  }

  private async borrar(id: string): Promise<void> {
    await rm(path.join(this.deps.carpetaTemporal, id), { force: true }).catch(() => undefined);
    await rm(path.join(this.deps.carpetaTemporal, metaDe(id)), { force: true }).catch(
      () => undefined,
    );
  }

  private async descartarArchivos(id: string, fd: FileHandle): Promise<void> {
    await fd.close().catch(() => undefined);
    await this.borrar(id);
  }

  // ---- Vista previa y guardado ----

  /** Ruta del archivo temporal de una grabación (solo el nombre exacto que dio el servicio). */
  rutaTemporal(id: unknown): string | null {
    if (!esIdGrabacion(id)) return null;
    const r = this.resultado;
    if (!r || r.id !== id) return null;
    return path.join(this.deps.carpetaTemporal, id);
  }

  /** Ruta desde la que se reproduce: el archivo guardado si ya se guardó, o el temporal. */
  rutaVideo(id: unknown): string | null {
    const r = this.resultado;
    if (!esIdGrabacion(id) || !r || r.id !== id) return null;
    return r.guardadoEn ?? path.join(this.deps.carpetaTemporal, id);
  }

  esVistaPrevia(emisor: unknown): boolean {
    return this.vista !== null && this.vista.esDe(emisor);
  }

  datosVista(emisor: unknown): DatosVistaPrevia | null {
    const r = this.resultado;
    if (!r || !this.esVistaPrevia(emisor)) return null;
    return {
      idioma: this.deps.idioma(),
      resultado: r,
      url: `wolf-grab://grabacion/${r.id}`,
    };
  }

  /** "Guardar como" y copia al destino; nunca pisa un archivo. null si se canceló. */
  async guardar(): Promise<{ archivo: string } | null> {
    const r = this.resultado;
    if (!r) throw SIN_GRABACION();
    if (r.guardadoEn) return { archivo: r.guardadoEn };
    const origen = path.join(this.deps.carpetaTemporal, r.id);
    const ext = formatoDeArchivo(r.id);
    const sugerido = nombreGrabacionSugerido(this.deps.ahora?.() ?? new Date(), ext);
    const elegido = await this.deps.pedirDestino(sugerido, this.vista, ext);
    if (elegido === null) return null;
    const destino = elegido.toLowerCase().endsWith(`.${ext}`) ? elegido : `${elegido}.${ext}`;
    if (!path.isAbsolute(destino) || destino.includes('\0')) {
      throw new ErrorWolf('grabacion.destino_invalido', 'No se puede guardar en ese destino.');
    }
    if (await this.estaEnCarpetaTemporal(destino)) {
      throw new ErrorWolf('grabacion.destino_invalido', 'No se puede guardar en ese destino.');
    }
    try {
      await copyFile(origen, destino, constants.COPYFILE_EXCL);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'EEXIST') {
        throw new ErrorWolf('grabacion.destino_existe', 'Ya existe un archivo con ese nombre.');
      }
      this.deps.registrarError?.(e);
      throw new ErrorWolf('grabacion.destino_invalido', 'No se puede guardar en ese destino.');
    }
    // Guardada: el temporal ya no hace falta (la vista previa sigue leyendo el archivo guardado).
    r.guardadoEn = destino;
    await this.borrar(r.id);
    this.emitir();
    return { archivo: destino };
  }

  /**
   * ¿El destino cae en la carpeta temporal o en una subcarpeta? Se compara el `realpath` de ambas
   * (nombres cortos de Windows, enlaces) y, donde el disco no distingue mayúsculas, sin distinguirlas.
   */
  private async estaEnCarpetaTemporal(destino: string): Promise<boolean> {
    const real = this.deps.rutaReal ?? realpathNativo;
    const resolver = async (p: string): Promise<string> => {
      // Un directorio que aún no existe se resuelve por su ancestro más cercano que sí existe.
      let actual = path.resolve(p);
      const resto: string[] = [];
      for (;;) {
        try {
          return path.join(await real(actual), ...resto.reverse());
        } catch {
          const padre = path.dirname(actual);
          if (padre === actual) return path.resolve(p);
          resto.push(path.basename(actual));
          actual = padre;
        }
      }
    };
    const insensible =
      this.deps.sinDistinguirMayusculas ??
      (process.platform === 'win32' || process.platform === 'darwin');
    const norm = (p: string): string => (insensible ? p.toLowerCase() : p);
    const tmp = norm(await resolver(this.deps.carpetaTemporal));
    const dir = norm(await resolver(path.dirname(destino)));
    return dir === tmp || dir.startsWith(tmp.endsWith(path.sep) ? tmp : tmp + path.sep);
  }

  copiarRuta(): Promise<void> {
    const r = this.resultado;
    if (!r?.guardadoEn) return Promise.reject(SIN_GRABACION());
    this.deps.copiarTexto(r.guardadoEn);
    return Promise.resolve();
  }

  abrirCarpeta(): Promise<void> {
    const r = this.resultado;
    if (!r?.guardadoEn) return Promise.reject(SIN_GRABACION());
    this.deps.mostrarEnCarpeta(r.guardadoEn);
    return Promise.resolve();
  }

  /**
   * «Ver vista previa»: la vista que se abrió sola al terminar puede haber quedado detrás de la
   * ventana principal (Windows no deja que una ventana nueva robe el primer plano) o minimizada;
   * entonces se trae al frente. Si se cerró, se abre otra.
   */
  async reabrirVista(): Promise<void> {
    if (!this.resultado) return;
    if (this.vista) {
      this.vista.mostrar();
      return;
    }
    const v = this.deps.crearVistaPrevia();
    this.vista = v;
    v.alCerrar(() => {
      if (this.vista === v) this.vista = null;
    });
    this.emitir();
  }

  /** Cierra la ventana de la vista previa sin tocar la grabación (sigue en la pestaña). */
  cerrarVista(): void {
    const v = this.vista;
    this.vista = null;
    v?.cerrar();
  }

  /** Descarta la grabación (borra el temporal; no toca un archivo ya guardado) y libera el servicio. */
  async descartar(): Promise<void> {
    const r = this.resultado;
    if (this.sesion) throw new ErrorWolf('grabacion.ocupada', 'Hay una grabación en curso.');
    this.resultado = null;
    if (r) await this.borrar(r.id);
    const v = this.vista;
    this.vista = null;
    v?.cerrar();
    this.emitir();
  }

  // ---- Recorte y GIF (ronda usuario) ----

  /**
   * Empieza a recibir un recorte re-codificado por la vista previa: un archivo temporal nuevo. La
   * grabación original no se toca hasta que el recorte termina bien (`recorteFin`).
   */
  async recorteIniciar(formato: unknown): Promise<void> {
    if (!this.resultado) throw SIN_GRABACION();
    if (this.sesion) throw new ErrorWolf('grabacion.ocupada', 'Hay una grabación en curso.');
    if (formato !== 'webm' && formato !== 'mp4') {
      throw new ErrorWolf('grabacion.trozo_invalido', 'La grabadora envió datos no válidos.');
    }
    await this.recorteCancelar();
    await mkdir(this.deps.carpetaTemporal, { recursive: true });
    const id = nombreTemporal(this.deps.ahora?.() ?? new Date(), formato);
    let fd: FileHandle;
    try {
      fd = await open(path.join(this.deps.carpetaTemporal, id), 'wx');
    } catch {
      throw ESCRITURA();
    }
    const tope = (await this.deps.config()).maxMb * MB;
    this.recorte = { id, fd, bytes: 0, cola: Promise.resolve(), tope };
  }

  /** Un trozo del recorte; con un valor raro o pasado el tope de tamaño, se cancela. */
  async recorteTrozo(datos: unknown): Promise<void> {
    const r = this.recorte;
    if (!r) throw SIN_GRABACION();
    if (
      !(datos instanceof Uint8Array) ||
      datos.byteLength === 0 ||
      datos.byteLength > TROZO_MAX_BYTES ||
      r.bytes + datos.byteLength > r.tope
    ) {
      await this.recorteCancelar();
      throw new ErrorWolf('grabacion.trozo_invalido', 'La grabadora envió datos no válidos.');
    }
    const copia = Uint8Array.from(datos);
    r.bytes += copia.byteLength;
    const escritura = r.cola.then(async () => {
      await r.fd.write(copia);
    });
    r.cola = escritura.catch(() => undefined);
    try {
      await escritura;
    } catch (e) {
      this.deps.registrarError?.(e);
      await this.recorteCancelar();
      throw ESCRITURA();
    }
  }

  /** Cierra el recorte: pasa a ser la grabación (la anterior sin guardar se borra). */
  async recorteFin(segundos: unknown): Promise<void> {
    const r = this.recorte;
    const anterior = this.resultado;
    if (!r || !anterior) throw SIN_GRABACION();
    this.recorte = null;
    await r.cola;
    await r.fd.close().catch(() => undefined);
    if (r.bytes === 0) {
      await this.borrar(r.id);
      throw new ErrorWolf('grabacion.trozo_invalido', 'La grabadora envió datos no válidos.');
    }
    const seg =
      typeof segundos === 'number' && Number.isFinite(segundos) && segundos >= 0
        ? Math.round(segundos)
        : 0;
    if (!anterior.guardadoEn) await this.borrar(anterior.id);
    this.resultado = {
      id: r.id,
      bytes: r.bytes,
      segundos: seg,
      motivo: 'usuario',
      guardadoEn: null,
      recuperada: false,
    };
    await this.escribirMeta(r.id, this.deps.ahora?.() ?? new Date(), seg);
    this.emitir();
  }

  /** Abandona un recorte a medias (borra su archivo). */
  async recorteCancelar(): Promise<void> {
    const r = this.recorte;
    if (!r) return;
    this.recorte = null;
    await r.cola;
    await this.descartarArchivos(r.id, r.fd);
  }

  /** «Guardar como…» de un GIF ya codificado por la vista previa; nunca pisa un archivo. */
  async guardarGif(datos: unknown): Promise<{ archivo: string } | null> {
    if (!this.resultado) throw SIN_GRABACION();
    if (!(datos instanceof Uint8Array) || datos.byteLength > GIF_MAX_BYTES || !esGif(datos)) {
      throw new ErrorWolf('grabacion.trozo_invalido', 'La grabadora envió datos no válidos.');
    }
    const sugerido = nombreGrabacionSugerido(this.deps.ahora?.() ?? new Date(), 'gif');
    const elegido = await this.deps.pedirDestino(sugerido, this.vista, 'gif');
    if (elegido === null) return null;
    const destino = elegido.toLowerCase().endsWith('.gif') ? elegido : `${elegido}.gif`;
    if (!path.isAbsolute(destino) || destino.includes('\0')) {
      throw new ErrorWolf('grabacion.destino_invalido', 'No se puede guardar en ese destino.');
    }
    if (await this.estaEnCarpetaTemporal(destino)) {
      throw new ErrorWolf('grabacion.destino_invalido', 'No se puede guardar en ese destino.');
    }
    try {
      await writeFile(destino, datos, { flag: 'wx' });
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'EEXIST') {
        throw new ErrorWolf('grabacion.destino_existe', 'Ya existe un archivo con ese nombre.');
      }
      this.deps.registrarError?.(e);
      throw new ErrorWolf('grabacion.destino_invalido', 'No se puede guardar en ese destino.');
    }
    return { archivo: destino };
  }

  // ---- Recuperación ----

  /**
   * Al abrir la app: una grabación temporal de una sesión anterior (la app se cerró grabando) se
   * ofrece para guardarla; las de más de 7 días o vacías se borran. No toca nada que no sea un
   * archivo de grabación de esta app.
   */
  async recuperar(): Promise<void> {
    if (this.sesion || this.resultado) return;
    let nombres: string[];
    try {
      nombres = await readdir(this.deps.carpetaTemporal);
    } catch {
      return;
    }
    const limite = (this.deps.ahora?.() ?? new Date()).getTime() - DIAS_RECUPERABLE * 24 * 3600_000;
    let mejor: { id: string; bytes: number; mtime: number } | null = null;
    for (const id of nombres.filter(esIdGrabacion)) {
      try {
        const st = await stat(path.join(this.deps.carpetaTemporal, id));
        if (st.size === 0 || st.mtimeMs < limite) {
          await this.borrar(id);
        } else if (!mejor || st.mtimeMs > mejor.mtime) {
          mejor = { id, bytes: st.size, mtime: st.mtimeMs };
        }
      } catch (e) {
        this.deps.registrarError?.(e);
      }
    }
    if (!mejor) return;
    let segundos = 0;
    try {
      const meta = JSON.parse(
        await readFile(path.join(this.deps.carpetaTemporal, metaDe(mejor.id)), 'utf8'),
      ) as { segundos?: unknown };
      if (typeof meta.segundos === 'number' && Number.isFinite(meta.segundos)) {
        segundos = Math.max(0, Math.round(meta.segundos));
      }
    } catch {
      // Sin metadatos solo se pierde la duración mostrada.
    }
    this.resultado = {
      id: mejor.id,
      bytes: mejor.bytes,
      segundos,
      motivo: 'cierre',
      guardadoEn: null,
      recuperada: true,
    };
    this.deps.avisar('recuperada');
    this.emitir();
  }

  // ---- Micrófonos ----

  /** Lista los micrófonos con un ayudante oculto de la grabadora (el único que pide el permiso). */
  microfonos(): Promise<MicrofonoGrabacion[]> {
    if (this.ayudante) return Promise.resolve([]);
    return new Promise<MicrofonoGrabacion[]>((resolver) => {
      let hecho = false;
      let temporizador: ReturnType<typeof setTimeout> | null = null;
      const ventana = this.deps.crearVentana('microfonos');
      const fin = (lista: MicrofonoGrabacion[]): void => {
        if (hecho) return;
        hecho = true;
        if (temporizador) clearTimeout(temporizador);
        if (this.ayudante?.ventana === ventana) this.ayudante = null;
        try {
          ventana.cerrar();
        } catch (e) {
          this.deps.registrarError?.(e);
        }
        resolver(lista);
      };
      this.ayudante = { ventana, fin };
      ventana.alCerrar(() => fin([]));
      temporizador = setTimeout(() => fin([]), PLAZO_MICROFONOS_MS);
      temporizador.unref?.();
    });
  }

  esAyudante(emisor: unknown): boolean {
    return this.ayudante !== null && this.ayudante.ventana.esDe(emisor);
  }

  dispositivos(emisor: unknown, lista: unknown): Promise<void> {
    if (!this.esAyudante(emisor)) return Promise.reject(new Error('Origen no permitido'));
    const limpia: MicrofonoGrabacion[] = [];
    if (Array.isArray(lista)) {
      for (const x of lista.slice(0, 50) as Partial<MicrofonoGrabacion>[]) {
        if (
          typeof x?.id === 'string' &&
          x.id.length > 0 &&
          x.id.length <= 300 &&
          typeof x.nombre === 'string'
        ) {
          limpia.push({ id: x.id, nombre: x.nombre.slice(0, 120) });
        }
      }
    }
    this.ayudante?.fin(limpia);
    return Promise.resolve();
  }

  // ---- Cierre de la app ----

  /**
   * Al cerrar la app: libera el atajo, las ventanas y la autorización. Si se estaba grabando, el
   * temporal queda con lo escrito hasta ahora y se ofrece recuperarlo en la próxima sesión.
   */
  async liberar(): Promise<void> {
    const s = this.sesion;
    this.ayudante?.fin([]);
    this.deps.autorizarCaptura(null);
    if (s) {
      if (s.plazo) clearTimeout(s.plazo);
      s.plazo = null;
      this.liberarAtajo(s);
      this.sesion = null;
      if (s.config.excluirWolf) this.deps.excluirPropias(false);
      try {
        s.ventana.cerrar();
      } catch (e) {
        this.deps.registrarError?.(e);
      }
      await s.cola;
      await s.fd.close().catch(() => undefined);
      if (s.bytes === 0) await this.borrar(s.id);
      else await this.escribirMeta(s.id, s.inicio, s.segundos);
    }
    await this.recorteCancelar();
    const v = this.vista;
    this.vista = null;
    v?.cerrar();
  }
}

/** `grabacion-20261130-141500-a1b2c3.webm` (o `.mp4`). */
function nombreTemporal(fecha: Date, formato: FormatoGrabacion = 'webm'): string {
  return nombreGrabacionSugerido(fecha, formato).replace(
    /\.(webm|mp4)$/,
    `-${randomBytes(3).toString('hex')}.${formato}`,
  );
}

export interface IpcGrabacionLike {
  handle(canal: string, fn: (evento: unknown, ...args: unknown[]) => unknown): void;
}

/**
 * Canales de las ventanas de la grabadora. Cada canal solo responde a la página que le toca
 * (indicador, ayudante de micrófonos o vista previa) y a su marco principal; la ventana principal
 * y cualquier otra página no pueden usarlos.
 */
export function registrarIpcGrabadora(
  ipc: IpcGrabacionLike,
  servicio: ServicioGrabacion,
  /** ¿La dirección del marco es una página de la app? (La misma regla que la ventana principal.) */
  urlPropia?: (url: unknown) => boolean,
): void {
  const marcoPrincipal = (e: unknown): unknown => {
    const ev = e as {
      sender?: { mainFrame?: unknown };
      senderFrame?: { url?: unknown } | null;
    } | null;
    const emisor = ev?.sender;
    if (
      !emisor ||
      ev?.senderFrame === undefined ||
      ev.senderFrame !== emisor.mainFrame ||
      (urlPropia !== undefined && !urlPropia(ev.senderFrame?.url))
    ) {
      throw new Error('Origen no permitido');
    }
    return emisor;
  };
  const indicador =
    <A extends unknown[], R>(fn: (emisor: unknown, ...a: A) => R) =>
    (e: unknown, ...a: unknown[]): R => {
      const emisor = marcoPrincipal(e);
      if (!servicio.esGrabadora(emisor)) throw new Error('Origen no permitido');
      return fn(emisor, ...(a as A));
    };
  // Las acciones de la vista previa responden como la ventana principal: `{ ok: true, valor }` o
  // `{ ok: false, error }` con el código estable del error (la vista lo traduce); el origen no
  // permitido sigue siendo un rechazo.
  const vista =
    <A extends unknown[], R>(fn: (...a: A) => R | Promise<R>) =>
    (e: unknown, ...a: unknown[]): Promise<ResultadoIpc<R>> => {
      if (!servicio.esVistaPrevia(marcoPrincipal(e))) throw new Error('Origen no permitido');
      let pendiente: Promise<R>;
      try {
        pendiente = Promise.resolve(fn(...(a as A)));
      } catch (err) {
        return Promise.resolve(aError(err));
      }
      return pendiente.then(
        (valor): ResultadoIpc<R> => ({ ok: true, valor }),
        (err: unknown) => aError(err),
      );
    };
  ipc.handle(
    CANALES_GRABADORA.preparar,
    indicador((emisor) => servicio.preparacion(emisor)),
  );
  ipc.handle(
    CANALES_GRABADORA.trozo,
    indicador((emisor, bytes: unknown) => servicio.trozo(emisor, bytes)),
  );
  ipc.handle(
    CANALES_GRABADORA.reportar,
    indicador((emisor, r: unknown) => servicio.reportar(emisor, r)),
  );
  ipc.handle(
    CANALES_GRABADORA.ordenar,
    indicador((emisor, o: unknown) => servicio.ordenDesdeIndicador(emisor, o)),
  );
  ipc.handle(CANALES_GRABADORA.dispositivos, (e: unknown, lista: unknown) => {
    const emisor = marcoPrincipal(e);
    return servicio.dispositivos(emisor, lista);
  });
  ipc.handle(CANALES_GRABADORA.vistaDatos, (e: unknown) => servicio.datosVista(marcoPrincipal(e)));
  ipc.handle(
    CANALES_GRABADORA.vistaGuardar,
    vista(() => servicio.guardar()),
  );
  ipc.handle(
    CANALES_GRABADORA.vistaCopiarRuta,
    vista(() => servicio.copiarRuta()),
  );
  ipc.handle(
    CANALES_GRABADORA.vistaAbrirCarpeta,
    vista(() => servicio.abrirCarpeta()),
  );
  ipc.handle(
    CANALES_GRABADORA.vistaDescartar,
    vista(() => servicio.descartar()),
  );
  ipc.handle(
    CANALES_GRABADORA.vistaCerrar,
    vista(() => servicio.cerrarVista()),
  );
  ipc.handle(
    CANALES_GRABADORA.vistaRecorteIniciar,
    vista((formato: unknown) => servicio.recorteIniciar(formato)),
  );
  ipc.handle(
    CANALES_GRABADORA.vistaRecorteTrozo,
    vista((bytes: unknown) => servicio.recorteTrozo(bytes)),
  );
  ipc.handle(
    CANALES_GRABADORA.vistaRecorteFin,
    vista((segundos: unknown) => servicio.recorteFin(segundos)),
  );
  ipc.handle(
    CANALES_GRABADORA.vistaRecorteCancelar,
    vista(() => servicio.recorteCancelar()),
  );
  ipc.handle(
    CANALES_GRABADORA.vistaGuardarGif,
    vista((bytes: unknown) => servicio.guardarGif(bytes)),
  );
}
