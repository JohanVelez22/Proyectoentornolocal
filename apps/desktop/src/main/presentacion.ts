/**
 * Ventana de presentación (arranque «Trazo»): una ventana pequeña, transparente y sin marco que
 * dibuja el logo directamente sobre el escritorio mientras la aplicación carga. Sustituye a la capa
 * opaca que vivía dentro de la ventana principal (el «recuadro negro»). Aquí solo hay lógica pura
 * (opciones de la ventana y orden de cierre/mostrar), para poder probarla sin Electron; la ventana
 * real se crea en `presentacionElectron.ts`.
 */
import { SUPERFICIES } from '../shared/superficies';

/** Tamaño de la ventana: el del logo (con margen para el resplandor), no el de la aplicación. */
export const ANCHO_PRESENTACION = 300;
export const ALTO_PRESENTACION = 360;

/** La animación «Trazo» dura 2,5 s; con movimiento reducido, solo un fundido corto. */
export const DURACION_PRESENTACION_MS = 2500;
export const DURACION_REDUCIDA_MS = 300;
/**
 * Tope absoluto: pase lo que pase, a los 4 s se cierra. Cuenta desde que se crea la ventana y, si
 * la página llega a estar lista, desde que se muestra (la animación nunca se corta por una carga lenta).
 */
export const TOPE_PRESENTACION_MS = 4000;

/**
 * La página no tiene Node ni preload: para saltar la animación con un clic cambia su título a este
 * texto y el proceso principal lo ve en `page-title-updated`.
 */
export const TITULO_SALTAR = 'wolfcore-presentacion-saltar';

/** CSP de la página de presentación: solo lo propio, ningún origen remoto ni scripts en línea. */
export const CSP_PRESENTACION =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";

/** Sesión propia, solo en memoria (sin `persist:`): no deja cookies ni caché. */
export const PARTICION_PRESENTACION = 'wolf-presentacion';

/** Opciones de la ventana de presentación (función pura: se revisa en una prueba). */
export function opcionesVentanaPresentacion() {
  return {
    width: ANCHO_PRESENTACION,
    height: ALTO_PRESENTACION,
    center: true,
    show: false,
    frame: false,
    transparent: true,
    // Sin el blanco por defecto de Electron: nada de recuadro detrás del logo.
    backgroundColor: '#00000000',
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    focusable: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    title: 'WolfCore Dev',
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
      partition: PARTICION_PRESENTACION,
    },
  };
}

/**
 * Fondo de la ventana principal según el tema, para que no destelle en blanco ni en negro mientras
 * carga. Coincide con `bodyColor` de los temas de la interfaz (`tema.ts`).
 */
export function fondoVentanaPrincipal(oscuro: boolean): string {
  return SUPERFICIES[oscuro ? 'oscuro' : 'claro'].pagina;
}

/** Lo que `iniciarPresentacion` necesita de la ventana real (en las pruebas, un doble). */
export interface VentanaPresentacion {
  /** La página ya cargó y puede mostrarse. */
  alLista(f: () => void): void;
  /** El usuario saltó la animación (clic). */
  alSaltar(f: () => void): void;
  /** La página no cargó, murió o se colgó. */
  alFallar(f: () => void): void;
  mostrarSinFoco(): void;
  cerrar(): void;
}

export interface OpcionesPresentacion {
  /** Ajuste «Animación de inicio». Apagado: no se crea ninguna ventana. */
  activada: boolean;
  /** Prueba de humo: nunca se anima. */
  humo: boolean;
  /** El sistema pide menos movimiento (y la persona no pidió animar igualmente). */
  reducida: boolean;
  /** Crea la ventana (puede devolver null si no hay transparencia). */
  crear(): VentanaPresentacion | null;
  /** Muestra la ventana principal. */
  mostrarPrincipal(): void;
  /** Temporizador (devuelve cómo cancelarlo). Por omisión, `setTimeout`. */
  programar?(f: () => void, ms: number): () => void;
}

export interface ControlPresentacion {
  /** La ventana principal emitió `ready-to-show`. */
  principalLista(): void;
  /** Cierre de la aplicación: apaga temporizadores y cierra la presentación sin mostrar la principal. */
  cancelar(): void;
}

const programarPorOmision = (f: () => void, ms: number): (() => void) => {
  const t = setTimeout(f, ms);
  return () => clearTimeout(t);
};

/**
 * Orquesta presentación y ventana principal. La principal se muestra cuando está lista Y la
 * animación terminó (por tiempo, por clic o porque la página falló). A los 4 s la presentación se
 * cierra pase lo que pase y la principal sale en cuanto esté lista. Se muestra primero la principal
 * y luego se cierra la presentación: el logo nunca deja un hueco con el escritorio a la vista.
 */
export function iniciarPresentacion(o: OpcionesPresentacion): ControlPresentacion {
  const programar = o.programar ?? programarPorOmision;
  let ventana: VentanaPresentacion | null = null;
  if (o.activada && !o.humo) {
    try {
      ventana = o.crear();
    } catch {
      // Sin transparencia o con un fallo al crearla: la aplicación arranca igual, sin animación.
      ventana = null;
    }
  }

  let principalLista = false;
  let animacionTerminada = ventana === null;
  let principalMostrada = false;
  let presentacionCerrada = ventana === null;
  const cancelables: (() => void)[] = [];
  /** El tope armado al crear la ventana: se vuelve a armar cuando la ventana por fin se muestra. */
  let cancelarTope: (() => void) | null = null;

  const cerrarPresentacion = (): void => {
    if (presentacionCerrada) return;
    presentacionCerrada = true;
    try {
      ventana?.cerrar();
    } catch {
      // ya estaba destruida
    }
  };
  const evaluar = (): void => {
    if (principalMostrada || !principalLista || !animacionTerminada) return;
    principalMostrada = true;
    o.mostrarPrincipal();
    cerrarPresentacion();
  };
  const terminarAnimacion = (): void => {
    animacionTerminada = true;
    evaluar();
    // Si la principal aún no está lista, la presentación se queda con el logo ya dibujado.
  };

  const finDeTope = (): void => {
    animacionTerminada = true;
    cerrarPresentacion();
    evaluar();
  };

  if (ventana) {
    const v = ventana;
    v.alLista(() => {
      if (presentacionCerrada) return;
      v.mostrarSinFoco();
      // En un equipo lento (primer arranque, antivirus, GPU sin calentar) la página puede tardar en
      // estar lista: el tope cuenta desde que la animación SE VE, así que siempre se muestra
      // entera. Si la página nunca llega a estar lista, sigue valiendo el tope de la creación.
      cancelarTope?.();
      cancelarTope = programar(finDeTope, TOPE_PRESENTACION_MS);
      cancelables.push(() => cancelarTope?.());
      cancelables.push(
        programar(terminarAnimacion, o.reducida ? DURACION_REDUCIDA_MS : DURACION_PRESENTACION_MS),
      );
    });
    v.alSaltar(terminarAnimacion);
    v.alFallar(() => {
      animacionTerminada = true;
      cerrarPresentacion();
      evaluar();
    });
    cancelarTope = programar(finDeTope, TOPE_PRESENTACION_MS);
    cancelables.push(() => cancelarTope?.());
  }

  return {
    principalLista(): void {
      principalLista = true;
      evaluar();
    },
    cancelar(): void {
      for (const c of cancelables.splice(0)) c();
      principalMostrada = true;
      cerrarPresentacion();
    },
  };
}
