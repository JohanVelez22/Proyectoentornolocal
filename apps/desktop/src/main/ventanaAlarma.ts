/**
 * Ventana emergente de la alarma (P4b). Aquí está la lógica, sin Electron (se prueba con dobles):
 * qué alarmas están a la vista, qué hace cada botón y las opciones de la ventana. La ventana real
 * se crea en `ventanaAlarmaElectron.ts`.
 *
 * Reglas:
 *  - una sola ventana para todas las alarmas (se apilan hasta `MAX_ALARMAS_VISIBLES`, el resto se
 *    cuenta); nunca una ventana por alarma;
 *  - lo que se perdió con la app cerrada NO abre la ventana (se ve al abrir la app);
 *  - cerrar la ventana no descarta nada: la alarma sigue pendiente en la Agenda;
 *  - cada acción se valida aquí (ids, minutos de la lista, hora futura) y otra vez en el núcleo.
 */
import { APLAZAR_MAX_MS, type AvisoAgenda, type FormatoHora } from '@pel/core';
import {
  CANALES_ALARMA,
  MAX_ALARMAS_VISIBLES,
  POSPONER_ALARMA_MIN,
  type AccionAlarma,
  type AlarmaVisible,
  type EstadoVentanaAlarma,
} from '../shared/alarma';

export const ANCHO_ALARMA = 420;
/** Alto con una alarma; cada alarma más suma `ALTO_FILA_ALARMA`. */
export const ALTO_ALARMA = 248;
export const ALTO_FILA_ALARMA = 168;
const MARGEN = 16;
/** Alarmas que se recuerdan como máximo (las demás siguen pendientes en la Agenda). */
const MAX_ALARMAS = 50;
const ID = /^[a-f0-9]{16,32}$/;

/** CSP de la página: solo lo propio; sin red (el tono se genera con Web Audio). */
export const CSP_ALARMA =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";

/** Sesión propia, solo en memoria: no deja cookies ni caché. */
export const PARTICION_ALARMA = 'wolf-alarma';

export function altoVentanaAlarma(alarmas: number): number {
  const n = Math.max(1, Math.min(MAX_ALARMAS_VISIBLES, alarmas));
  return ALTO_ALARMA + (n - 1) * ALTO_FILA_ALARMA;
}

/** Abajo a la derecha del área de trabajo (sin tapar la barra de tareas). */
export function posicionVentanaAlarma(
  area: { x: number; y: number; width: number; height: number },
  alto: number,
): { x: number; y: number } {
  return {
    x: Math.round(area.x + area.width - ANCHO_ALARMA - MARGEN),
    y: Math.round(area.y + area.height - alto - MARGEN),
  };
}

/** Opciones de la ventana (función pura: una prueba las revisa). */
export function opcionesVentanaAlarma(o: { preload: string; alto: number }) {
  return {
    width: ANCHO_ALARMA,
    height: o.alto,
    show: false,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    title: 'WolfCore Dev',
    webPreferences: {
      preload: o.preload,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
      partition: PARTICION_ALARMA,
    },
  };
}

/** Lo que el gestor necesita de la ventana real. */
export interface VentanaAlarma {
  /** La crea si no existe y la trae al frente con este alto. */
  mostrar(alto: number): void;
  /** Manda el estado a la página (si ya cargó). */
  enviar(e: EstadoVentanaAlarma): void;
  cerrar(): void;
}

export interface DepsGestorAlarmas {
  ventana: VentanaAlarma;
  agenda: {
    posponer(id: string, minutos: number): Promise<void>;
    aplazar(id: string, hasta: number): Promise<void>;
    descartar(id: string): Promise<void>;
    /** Ids de los avisos que siguen pendientes (para quitar los que se atendieron en otro sitio). */
    pendientes(): Promise<string[]>;
  };
  idioma: () => string;
  /** 12 o 24 horas, según las preferencias. */
  formatoHora?: () => FormatoHora;
  /** «Abrir»: trae la ventana principal y la lleva a la Agenda. */
  abrirAgenda: () => void;
  ahora?: () => number;
}

const invalido = (campo: string): Error => new Error(`Argumento no válido: ${campo}`);

/** Valida lo que manda la página: una acción de la lista, con sus números en rango. */
export function accionAlarma(v: unknown, ahora: number): AccionAlarma {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw invalido('acción');
  const o = v as Record<string, unknown>;
  switch (o['tipo']) {
    case 'hecho':
      return { tipo: 'hecho' };
    case 'abrir':
      return { tipo: 'abrir' };
    case 'posponer': {
      const m = o['minutos'];
      if (typeof m !== 'number' || !(POSPONER_ALARMA_MIN as readonly number[]).includes(m))
        throw invalido('minutos');
      return { tipo: 'posponer', minutos: m };
    }
    case 'aplazar': {
      const h = o['hasta'];
      if (typeof h !== 'number' || !Number.isInteger(h) || h <= ahora || h > ahora + APLAZAR_MAX_MS)
        throw invalido('hora');
      return { tipo: 'aplazar', hasta: h };
    }
    default:
      throw invalido('acción');
  }
}

/** En memoria se guarda además de qué recordatorio es (para no apilar el mismo dos veces). */
type AlarmaInterna = AlarmaVisible & { recordatorioId: string };

export class GestorAlarmas {
  private alarmas: AlarmaInterna[] = [];

  constructor(private readonly d: DepsGestorAlarmas) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  estado(): EstadoVentanaAlarma {
    return {
      alarmas: this.alarmas.slice(0, MAX_ALARMAS_VISIBLES).map((a) => ({
        id: a.id,
        titulo: a.titulo,
        motivo: a.motivo,
        programado: a.programado,
        sonido: a.sonido,
      })),
      mas: Math.max(0, this.alarmas.length - MAX_ALARMAS_VISIBLES),
      idioma: this.d.idioma(),
      formatoHora: this.d.formatoHora?.() ?? 'sistema',
    };
  }

  private reflejar(): void {
    if (this.alarmas.length === 0) {
      this.d.ventana.cerrar();
      return;
    }
    this.d.ventana.mostrar(altoVentanaAlarma(this.alarmas.length));
    this.d.ventana.enviar(this.estado());
  }

  /**
   * Un recordatorio venció: entra en la ventana. Los avisos previos y los que se perdieron con la
   * app cerrada no abren la ventana. Devuelve si se mostró.
   */
  sonar(a: AvisoAgenda): boolean {
    if (a.previoMin !== undefined || a.perdido || !ID.test(a.id)) return false;
    // Un mismo recordatorio no se apila: queda su aviso más reciente (como en la Agenda).
    this.alarmas = this.alarmas.filter(
      (x) => x.id !== a.id && x.recordatorioId !== a.recordatorioId,
    );
    this.alarmas.unshift({
      id: a.id,
      recordatorioId: a.recordatorioId,
      titulo: a.titulo,
      motivo: a.motivo,
      programado: a.programado,
      sonido: a.sonido,
    });
    if (this.alarmas.length > MAX_ALARMAS) this.alarmas.length = MAX_ALARMAS;
    this.reflejar();
    return true;
  }

  /** Un botón de la ventana. La alarma sale de la lista solo si la Agenda aceptó la acción. */
  async accion(id: unknown, accion: unknown): Promise<void> {
    if (typeof id !== 'string' || !ID.test(id)) throw invalido('id');
    const a = accionAlarma(accion, this.ahora());
    if (!this.alarmas.some((x) => x.id === id)) throw invalido('id');
    if (a.tipo === 'abrir') {
      this.d.abrirAgenda();
      return;
    }
    try {
      if (a.tipo === 'posponer') await this.d.agenda.posponer(id, a.minutos);
      else if (a.tipo === 'aplazar') await this.d.agenda.aplazar(id, a.hasta);
      else await this.d.agenda.descartar(id);
    } finally {
      // Si la Agenda ya no lo tiene (se atendió en otro sitio), también sale de la ventana.
      await this.sincronizar();
    }
  }

  /** Quita de la ventana lo que ya no está pendiente en la Agenda (se atendió en otro sitio). */
  async sincronizar(): Promise<void> {
    if (this.alarmas.length === 0) return;
    let vivos: Set<string>;
    try {
      vivos = new Set(await this.d.agenda.pendientes());
    } catch {
      return;
    }
    const antes = this.alarmas.length;
    this.alarmas = this.alarmas.filter((x) => vivos.has(x.id));
    if (this.alarmas.length !== antes) this.reflejar();
  }

  /** La persona cerró la ventana: no se descarta nada (sigue pendiente en la Agenda). */
  alCerrarVentana(): void {
    this.alarmas = [];
  }
}

/** Lo que se usa de `ipcMain`. */
export interface IpcAlarmaLike {
  handle(canal: string, fn: (evento: unknown, ...args: unknown[]) => unknown): void;
}

/**
 * Canales de la ventana de la alarma: solo los atiende si quien llama es esa ventana (su marco
 * principal). La ventana principal usa sus propios canales (`agenda.*`).
 */
export function registrarIpcAlarma(
  ipc: IpcAlarmaLike,
  gestor: GestorAlarmas,
  esVentana: (emisor: unknown) => boolean,
): void {
  const solo =
    <R>(fn: (...a: unknown[]) => R) =>
    (e: unknown, ...a: unknown[]): R => {
      const ev = e as { sender?: { mainFrame?: unknown }; senderFrame?: unknown } | null;
      const emisor = ev?.sender;
      if (
        !esVentana(emisor) ||
        ev?.senderFrame === undefined ||
        ev.senderFrame !== emisor?.mainFrame
      ) {
        throw new Error('Origen no permitido');
      }
      return fn(...a);
    };
  ipc.handle(
    CANALES_ALARMA.estado,
    solo(() => gestor.estado()),
  );
  ipc.handle(
    CANALES_ALARMA.accion,
    solo((id, accion) => gestor.accion(id, accion)),
  );
}
