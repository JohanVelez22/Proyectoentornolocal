/**
 * Estado de las pestañas de la terminal remota en la ventana. Las sesiones viven en el proceso
 * principal; aquí solo están su vista (fase, error, huella, grabación) y la terminal xterm de cada
 * una. Las terminales no se destruyen al cerrar el cajón de Herramientas: al volver a abrirlo se
 * vuelven a colgar en la página con su historial (se cierran con «Cerrar sesión»).
 */
import { FitAddon } from '@xterm/addon-fit';
import { SearchAddon } from '@xterm/addon-search';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { Terminal } from '@xterm/xterm';
import { nextTick, reactive } from 'vue';
import type {
  EstadoTerminal,
  FaseTerminal,
  Grabacion,
  HuellaServidor,
  OpcionesConexionTerminal,
  ProtocoloTerminal,
} from '@pel/core';
import { api } from '../../../api';
import {
  enlaceAbrible,
  limpiarPegado,
  pilaFuente,
  temaXterm,
} from '../../../utilidades/terminalRemota';

/** Lo común a una sesión remota y a la consola de este equipo. */
interface SesionBase {
  /** Clave estable de la pestaña (el id del núcleo cambia al reconectar). */
  clave: number;
  id: string | null;
  titulo: string;
  fase: FaseTerminal;
  error: { codigo: string; datos?: Record<string, string | number> } | null;
  huella: HuellaServidor | null;
  huellaAnterior: string | null;
  grabando: boolean;
  /** Telnet: lo escrito lo muestra esta terminal porque el servidor no hace eco (RFC 857). */
  ecoLocal: boolean;
  grabacionLlena: boolean;
  /** Hay una grabación detenida sin guardar ni descartar. */
  grabacionPendiente: boolean;
}

export interface SesionVista extends SesionBase {
  protocolo: ProtocoloTerminal;
  /** Para reconectar (sin secretos). */
  conexion: OpcionesConexionTerminal;
  usarGuardada: boolean;
}

/** La consola de este equipo que se está grabando (Grabar terminal): una a la vez. */
export interface SesionLocal extends SesionBase {
  /** Cuándo se abrió (ms). */
  desde: number;
  /** Ya está en «Mis grabaciones». */
  guardada: Grabacion | null;
  /** Código del fallo al guardarla (lo grabado sigue en memoria para reintentar). */
  noGuardada: string | null;
  /** Se detuvo sin que la consola mostrara nada. */
  vacia: boolean;
}

interface Xterm {
  term: Terminal;
  fit: FitAddon;
  buscar: SearchAddon;
}

export const estadoTerminales = reactive({
  sesiones: [] as SesionVista[],
  /** Pestaña visible; null = «Nueva conexión». */
  activa: null as number | null,
  /** Nunca se mezcla con las pestañas de la terminal remota. */
  local: null as SesionLocal | null,
});

const terminales = new Map<number, Xterm>();
let siguienteClave = 1;
let suscrito = false;
let fuente: string | null = null;
let fuenteLeida = false;
let observador: MutationObserver | null = null;

/** Lo que hace la ventana con un pegado de varias líneas (pide confirmación). */
type PedidoPegado = (texto: string, pegar: () => void, quitados: number) => void;
let pedirPegado: PedidoPegado | null = null;
/** Lo que hace la ventana con un pegado de varias líneas o con caracteres de control. */
export function alPegarVariasLineas(fn: PedidoPegado | null): void {
  pedirPegado = fn;
}

/** Lo que hace la ventana al pulsar un enlace de la terminal (confirmar mostrando la URL). */
let pedirEnlace: ((url: string, abrir: () => void) => void) | null = null;
export function alAbrirEnlace(fn: ((url: string, abrir: () => void) => void) | null): void {
  pedirEnlace = fn;
}

/** Enlace pulsado (texto con forma de URL u OSC 8): solo http(s) y siempre con confirmación. */
export function abrirEnlace(uri: string): void {
  if (!enlaceAbrible(uri) || !pedirEnlace) return;
  pedirEnlace(uri, () => void api().sistema.abrirUrl(uri));
}

/** Cualquier sesión: remota o de este equipo. */
function cualquiera(prueba: (s: SesionBase) => boolean): SesionBase | undefined {
  const l = estadoTerminales.local;
  return l && prueba(l) ? l : estadoTerminales.sesiones.find(prueba);
}

/**
 * Una consola de este equipo escribe antes de que la ventana conozca su id: lo que llegue en ese
 * momento se guarda (acotado) y se aplica al saberlo.
 */
let tempranos: { estado?: EstadoTerminal; datos?: { id: string; datos: string } }[] = [];
let esperandoId = false;
function guardarTemprano(x: (typeof tempranos)[number]): void {
  if (esperandoId && tempranos.length < 500) tempranos.push(x);
}

const oscuro = (): boolean =>
  typeof document !== 'undefined' && document.documentElement.dataset['tema'] === 'oscuro';

export function sesionPorId(id: string): SesionVista | undefined {
  return estadoTerminales.sesiones.find((s) => s.id === id);
}

export function sesionPorClave(clave: number | null): SesionVista | undefined {
  return clave === null ? undefined : estadoTerminales.sesiones.find((s) => s.clave === clave);
}

export function terminalDe(clave: number): Xterm | undefined {
  return terminales.get(clave);
}

function aplicarEstado(e: EstadoTerminal): void {
  const s = cualquiera((x) => x.id === e.id);
  if (!s) {
    guardarTemprano({ estado: e });
    return;
  }
  // Al caerse la conexión el núcleo ya informa «sin grabar»: se mira si se estaba grabando ANTES.
  const grababa = s.grabando;
  s.fase = e.fase;
  s.grabando = e.grabando;
  s.ecoLocal = e.ecoLocal === true;
  if (e.grabacionLlena) {
    s.grabacionLlena = true;
    s.grabacionPendiente = true;
  }
  if (e.fase === 'huella' && e.huella) s.huella = e.huella;
  if (e.fase === 'conectado') {
    s.huella = null;
    s.error = null;
  }
  if (e.fase === 'cerrado') {
    s.error = e.error ?? null;
    s.huella = e.huella ?? null;
    s.huellaAnterior = e.huellaAnterior ?? null;
    if (grababa || s.grabando) s.grabacionPendiente = true;
    s.grabando = false;
  }
  const l = estadoTerminales.local;
  if (!l || l.id !== e.id) return;
  if (e.guardada) {
    l.guardada = e.guardada;
    l.noGuardada = null;
    l.grabacionPendiente = false;
  }
  if (e.noGuardada) l.noGuardada = e.noGuardada.codigo;
}

function suscribir(): void {
  if (suscrito) return;
  suscrito = true;
  api().on('terminal:datos', (d) => {
    const s = cualquiera((x) => x.id === d.id);
    if (s) terminales.get(s.clave)?.term.write(d.datos);
    else guardarTemprano({ datos: d });
  });
  api().on('terminal:estado', aplicarEstado);
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    observador = new MutationObserver(() => {
      const tema = temaXterm(oscuro());
      for (const x of terminales.values()) x.term.options.theme = tema;
    });
    observador.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-tema'],
    });
  }
}

/** La fuente configurada para las terminales (Windows Terminal, VS Code…), si hay una. */
async function leerFuente(): Promise<void> {
  if (fuenteLeida) return;
  fuenteLeida = true;
  try {
    const destinos = await api().herramientas.fuenteTerminalesEstado();
    fuente = destinos.find((d) => d.fuente)?.fuente ?? null;
  } catch {
    fuente = null;
  }
}

/** Lo que la ventana manda al servidor, en trozos que respetan el tope de cada llamada. */
async function enviar(clave: number, datos: string): Promise<void> {
  const s = cualquiera((x) => x.clave === clave);
  if (!s?.id || s.fase !== 'conectado') return;
  const id = s.id;
  for (let i = 0; i < datos.length; i += 32 * 1024) {
    await api().terminalRemota.escribir(id, datos.slice(i, i + 32 * 1024));
  }
}

function crearXterm(clave: number): Xterm {
  const term = new Terminal({
    fontFamily: pilaFuente(fuente),
    fontSize: 14,
    lineHeight: 1.15,
    cursorBlink: true,
    scrollback: 5000,
    theme: temaXterm(oscuro()),
    // Enlaces OSC 8 (los que el servidor marca a propósito): misma regla que los detectados.
    linkHandler: { activate: (_e, uri) => abrirEnlace(uri), allowNonHttpProtocols: false },
  });
  const fit = new FitAddon();
  const buscar = new SearchAddon();
  term.loadAddon(fit);
  term.loadAddon(buscar);
  // Los enlaces solo se abren con clic y en el navegador del sistema (http y https).
  term.loadAddon(new WebLinksAddon((_e, uri) => abrirEnlace(uri)));
  term.onData((d) => void enviar(clave, d).catch(() => undefined));
  term.onResize(({ cols, rows }) => {
    const s = cualquiera((x) => x.clave === clave);
    if (s?.id)
      void api()
        .terminalRemota.redimensionar(s.id, cols, rows)
        .catch(() => undefined);
  });
  // Ctrl+Shift+C copia la selección y Ctrl+Shift+V pega (Ctrl+C sigue siendo «interrumpir»).
  term.attachCustomKeyEventHandler((e) => {
    if (e.type !== 'keydown' || !e.ctrlKey || !e.shiftKey) return true;
    if (e.code === 'KeyC') {
      const sel = term.getSelection();
      if (sel) void api().sistema.copiar(sel);
      return false;
    }
    if (e.code === 'KeyV') {
      void pegarDesdePortapapeles(clave);
      return false;
    }
    return true;
  });
  const x = { term, fit, buscar };
  terminales.set(clave, x);
  return x;
}

/** Pega en la terminal pidiendo confirmación si son varias líneas. */
export function pegar(clave: number, texto: string): void {
  const x = terminales.get(clave);
  if (!x || !texto) return;
  const { texto: limpio, quitados } = limpiarPegado(texto);
  if (!limpio && !quitados) return;
  const hacer = (): void => x.term.paste(limpio);
  if ((quitados > 0 || /[\r\n]/.test(limpio)) && pedirPegado) pedirPegado(limpio, hacer, quitados);
  else if (quitados === 0) hacer();
}

export async function pegarDesdePortapapeles(clave: number): Promise<void> {
  try {
    pegar(clave, await navigator.clipboard.readText());
  } catch {
    // Sin permiso o portapapeles vacío: no se pega nada.
  }
}

/** Cuelga la terminal en `contenedor` (la crea la primera vez) y la ajusta a su tamaño. */
export function montar(clave: number, contenedor: HTMLElement): void {
  const x = terminales.get(clave);
  if (!x) return;
  if (x.term.element) contenedor.appendChild(x.term.element);
  else {
    x.term.open(contenedor);
    // Un pegado de varias líneas se intercepta antes de que xterm lo mande.
    const elemento = x.term.element as HTMLElement | undefined;
    elemento?.addEventListener(
      'paste',
      (e: Event) => {
        const texto = (e as ClipboardEvent).clipboardData?.getData('text/plain') ?? '';
        if (!/[\r\n]/.test(texto) && limpiarPegado(texto).quitados === 0) return;
        e.preventDefault();
        e.stopPropagation();
        pegar(clave, texto);
      },
      true,
    );
  }
  ajustar(clave);
}

export function ajustar(clave: number): void {
  try {
    terminales.get(clave)?.fit.fit();
  } catch {
    // Sin tamaño todavía (oculto): se ajusta al mostrarse.
  }
}

/** Abre una pestaña nueva y conecta. Lanza (sin crear la pestaña) si el núcleo rechaza los datos. */
export async function abrirSesion(
  conexion: OpcionesConexionTerminal,
  titulo: string,
  secretos: {
    contrasena?: string | null;
    frase?: string | null;
    usarGuardada?: boolean;
    recordar?: boolean;
  },
): Promise<SesionVista> {
  suscribir();
  await leerFuente();
  const clave = siguienteClave++;
  const x = crearXterm(clave);
  const vista: SesionVista = {
    clave,
    id: null,
    titulo,
    protocolo: conexion.protocolo,
    fase: 'conectando',
    error: null,
    huella: null,
    huellaAnterior: null,
    grabando: false,
    ecoLocal: false,
    grabacionLlena: false,
    grabacionPendiente: false,
    conexion: { ...conexion, columnas: x.term.cols, filas: x.term.rows },
    usarGuardada: secretos.usarGuardada === true,
  };
  estadoTerminales.sesiones.push(vista);
  const s = estadoTerminales.sesiones.at(-1)!;
  try {
    const { id } = await api().terminalRemota.conectar(s.conexion, secretos);
    s.id = id;
  } catch (e) {
    estadoTerminales.sesiones.splice(estadoTerminales.sesiones.indexOf(s), 1);
    terminales.delete(clave);
    x.term.dispose();
    throw e;
  }
  estadoTerminales.activa = clave;
  return s;
}

/** Vuelve a conectar una pestaña cerrada (mismo servidor, mismo historial en pantalla). */
export async function reconectar(
  clave: number,
  secretos: { contrasena?: string | null; frase?: string | null; usarGuardada?: boolean },
): Promise<void> {
  const s = sesionPorClave(clave);
  const x = terminales.get(clave);
  if (!s || !x) return;
  // Cerrar la sesión anterior borra en el núcleo lo grabado sin guardar: primero se guarda o se
  // descarta (el aviso «Hay una grabación sin guardar» está junto al botón).
  if (s.grabacionPendiente) return;
  const anterior = s.id;
  if (anterior)
    await api()
      .terminalRemota.cerrar(anterior)
      .catch(() => undefined);
  s.id = null;
  s.fase = 'conectando';
  s.error = null;
  s.huella = null;
  s.huellaAnterior = null;
  s.ecoLocal = false;
  s.grabacionPendiente = false;
  s.grabacionLlena = false;
  x.term.write('\r\n');
  const conexion = { ...s.conexion, columnas: x.term.cols, filas: x.term.rows };
  try {
    s.id = (await api().terminalRemota.conectar(conexion, secretos)).id;
  } catch (e) {
    s.fase = 'cerrado';
    throw e;
  }
}

/** Cierra la sesión (y descarta su grabación sin guardar) y quita la pestaña. */
export async function cerrarSesion(clave: number): Promise<void> {
  const i = estadoTerminales.sesiones.findIndex((s) => s.clave === clave);
  if (i < 0) return;
  const s = estadoTerminales.sesiones[i]!;
  estadoTerminales.sesiones.splice(i, 1);
  if (s.id)
    await api()
      .terminalRemota.cerrar(s.id)
      .catch(() => undefined);
  terminales.get(clave)?.term.dispose();
  terminales.delete(clave);
  if (estadoTerminales.activa === clave) {
    estadoTerminales.activa = estadoTerminales.sesiones[Math.max(0, i - 1)]?.clave ?? null;
  }
}

/** Abre una consola de este equipo y la graba desde lo primero que muestra. */
export async function abrirLocal(
  o: { consola: string; sitioId: string | null; carpeta: string | null; entrada: boolean },
  titulo: string,
): Promise<void> {
  await cerrarLocal();
  suscribir();
  await leerFuente();
  const clave = siguienteClave++;
  const x = crearXterm(clave);
  estadoTerminales.local = {
    clave,
    id: null,
    titulo,
    desde: Date.now(),
    fase: 'conectando',
    error: null,
    huella: null,
    huellaAnterior: null,
    grabando: false,
    ecoLocal: false,
    grabacionLlena: false,
    grabacionPendiente: false,
    guardada: null,
    noGuardada: null,
    vacia: false,
  };
  // La vista se cuelga y ajusta su tamaño antes de abrir: se graba desde el principio con el bueno.
  await nextTick();
  esperandoId = true;
  try {
    const { id } = await api().grabadorTerminal.abrir(
      { ...o, columnas: x.term.cols, filas: x.term.rows, titulo: titulo || null, grabar: true },
      true,
    );
    const l = estadoTerminales.local;
    if (!l || l.clave !== clave) {
      // Se cerró mientras se abría.
      await api().terminalRemota.cerrar(id);
      return;
    }
    l.id = id;
    l.fase = 'conectado';
    l.grabando = true;
    for (const t of tempranos) {
      if (t.datos?.id === id) x.term.write(t.datos.datos);
      if (t.estado?.id === id) aplicarEstado(t.estado);
    }
    x.term.focus();
  } catch (e) {
    if (estadoTerminales.local?.clave === clave) estadoTerminales.local = null;
    terminales.delete(clave);
    x.term.dispose();
    throw e;
  } finally {
    esperandoId = false;
    tempranos = [];
  }
}

/** Detiene la grabación local: el núcleo la guarda solo y avisa con `terminal:estado`. */
export async function detenerLocal(): Promise<void> {
  const l = estadoTerminales.local;
  if (!l?.id) return;
  const r = await api().terminalRemota.detenerGrabacion(l.id);
  l.grabando = false;
  l.vacia = r.eventos === 0;
}

/** Vuelve a intentar el guardado que falló. */
export async function reintentarLocal(): Promise<void> {
  const l = estadoTerminales.local;
  if (!l?.id) return;
  l.guardada = await api().grabadorTerminal.guardar(l.id);
  l.noGuardada = null;
  l.grabacionPendiente = false;
}

/** Cierra la consola de este equipo (si se estaba grabando, el núcleo guarda lo grabado). */
export async function cerrarLocal(): Promise<void> {
  const l = estadoTerminales.local;
  if (!l) return;
  estadoTerminales.local = null;
  if (l.id)
    await api()
      .terminalRemota.cerrar(l.id)
      .catch(() => undefined);
  terminales.get(l.clave)?.term.dispose();
  terminales.delete(l.clave);
}

/** Solo pruebas: deja el módulo como recién cargado. */
export function reiniciarParaPruebas(): void {
  for (const x of terminales.values()) x.term.dispose();
  terminales.clear();
  estadoTerminales.sesiones.splice(0);
  estadoTerminales.activa = null;
  estadoTerminales.local = null;
  suscrito = false;
  fuenteLeida = false;
  observador?.disconnect();
  observador = null;
}
