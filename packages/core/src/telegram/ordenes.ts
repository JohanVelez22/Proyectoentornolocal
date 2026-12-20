/**
 * Órdenes de Telegram (G3t, P9b): una lista CERRADA y pequeña. Nada de shell ni de texto libre que
 * ejecute algo: lo que no está aquí se rechaza.
 *
 * Consultas (sin PIN):
 *   /estado                     resumen de servicios
 *   /servicios                  servicios y procesos con su id (el que piden las acciones)
 *   /disco                      espacio libre de la unidad de los datos
 *   /eventos                    los últimos eventos del bot
 *   /ayuda                      esta lista
 *   /recuperar_pin              envía un código al CORREO de recuperación (nunca al chat)
 *
 * Acciones (cambian algo: PIN obligatorio y cada una se activa en la app; vienen apagadas):
 *   /encender <servicio>   /apagar <servicio>   /reiniciar <servicio>   /detener_proceso <id>
 *   /git, /captura, /tunel y /cerrar_tunel (ver `ordenesProyecto.ts`)
 *
 * El argumento se compara con la lista REAL de servicios o procesos (lista de permitidos); lo que
 * no coincide exactamente se rechaza, y se vuelve a buscar en el momento de ejecutar. El PIN se
 * pide en un mensaje aparte que el bot borra en cuanto llega; vale para la última acción pedida,
 * una sola vez y durante 60 s.
 *
 * Los botones «Sí»/«No» (id aleatorio de un solo uso, 60 s) quedan para el aviso de la nube.
 */
import {
  analizarAlarma,
  analizarBorrar,
  analizarNota,
  analizarEditar,
  analizarRecordar,
  lineaRecordatorio,
  MAX_RECORDATORIOS_CHAT,
  resolverRecordatorio,
  type AgendaTelegram,
  type TextosAgendaTelegram,
} from './agendaOrdenes';
import {
  esOrdenProyecto,
  nombreParaChat,
  ponerDatos,
  resolverProyecto,
  textoGit,
  textoPregunta,
  textoProyectos,
  type OrdenProyecto,
  type ProyectosChat,
  type TextosProyectosChat,
} from './ordenesProyecto';
import type { BotonTelegram } from './cliente';
import type { EventoTelegram } from './eventos';
import type { AccionRemota, ResultadoPin } from './seguridad';

export const CADUCIDAD_CONFIRMACION_MS = 60_000;
/** Plazo para responder con el PIN a una acción pedida. */
export const CADUCIDAD_PIN_MS = 60_000;
/** Acciones (con PIN) que se aceptan por minuto; las demás se rechazan. */
export const MAX_ACCIONES_MINUTO = 5;
const MAX_CONFIRMACIONES = 10;
const FORMATO_BOTON = /^(ok|no):([a-f0-9]{16})$/;
const MAX_LINEAS_ESTADO = 40;
const MAX_EVENTOS_CHAT = 10;
/**
 * Un mensaje de 6 a 12 dígitos (con espacios sueltos entre ellos) se trata como un PIN, se haya
 * pedido o no. Solo eso: otro texto nunca gasta un intento (B1).
 */
const PARECE_PIN = /^\s*\d(?: ?\d){5,11}\s*$/;

export interface ServicioResumen {
  id: string;
  nombre: string;
  categoria?: string;
  version: string | null;
  estado: 'apagado' | 'iniciando' | 'encendido' | 'error' | 'externo';
}

/** Un proceso de proyecto que `/detener_proceso` puede parar (id `proy-<sitio>-<proceso>`). */
export interface ProcesoResumen {
  id: string;
  nombre: string;
  estado: ServicioResumen['estado'];
}

/** Lo que Telegram puede pedirle al equipo. Nada más. */
export interface ServiciosTelegram {
  listar(): Promise<ServicioResumen[]>;
  iniciar(id: string): Promise<void>;
  detener(id: string): Promise<void>;
  /** Sin él, reiniciar es detener y volver a iniciar. */
  reiniciar?(id: string): Promise<void>;
  /** Procesos de proyecto con su id; sin él no hay ninguno. */
  procesos?(): Promise<ProcesoResumen[]>;
  detenerProceso?(id: string): Promise<void>;
  /** Espacio de la unidad donde viven los datos de WolfCore Dev (bytes). */
  disco?(): Promise<{ libre: number; total: number }>;
}

export interface TextosOrdenes {
  ayuda: string;
  estadoTitulo: string;
  estadoVacio: string;
  estados: Record<ServicioResumen['estado'], string>;
  faltaServicio: string;
  /** `{nombre}`: lo que se escribió (recortado y sin controles). */
  servicioDesconocido: string;
  confirmarEncender: string;
  confirmarApagar: string;
  si: string;
  no: string;
  caducada: string;
  cancelada: string;
  encendidoOk: string;
  apagadoOk: string;
  accionFallo: string;
  comandoDesconocido: string;
  /** P9b: `{nombre}`. */
  confirmarReiniciar: string;
  /** P9b: `{nombre}`. */
  confirmarDetenerProceso: string;
  reiniciadoOk: string;
  procesoDetenidoOk: string;
  serviciosTitulo: string;
  procesosTitulo: string;
  faltaProceso: string;
  procesoDesconocido: string;
  /** `{libre}`, `{total}`, `{porcentaje}`. */
  disco: string;
  discoNoDisponible: string;
  eventosTitulo: string;
  eventosVacio: string;
  /** `{orden}`: la orden sin la barra. */
  accionDesactivada: string;
  sinPin: string;
  /** `{pregunta}`: la confirmación de la acción («¿Encender Nginx?»). */
  pedirPin: string;
  /** `{n}`: intentos que quedan. */
  pinIncorrecto: string;
  /** `{minutos}`. */
  bloqueado: string;
  /** `{minutos}`: se acaba de bloquear (también se avisa en la app). */
  bloqueadoAhora: string;
  pinNoBorrado: string;
  sinAccionPendiente: string;
  demasiadasAcciones: string;
  recuperacionEnviada: string;
  recuperacionSinCorreo: string;
  /** `{minutos}`. */
  recuperacionLimite: string;
  recuperacionFallo: string;
  /** Avisos al chat de lo que se hizo con el PIN desde la app. */
  avisoPinCambiado: string;
  avisoPinRestablecido: string;
  avisoRestablecimientoPedido: string;
  /** B1: con un PIN pendiente llegó otro texto: se cancela la acción. */
  soloPin: string;
  /** M1: el correo de recuperación se cambió o se quitó desde la app. */
  avisoCorreoCambiado: string;
  avisoCorreoQuitado: string;
  /** Alguien pidió la espera de 24 h para crear un PIN nuevo (se cancela con /cancelar_espera). */
  avisoEsperaPin: string;
  esperaCancelada: string;
}

/** Lo que las órdenes necesitan del chat aprobado (lo pone el servicio). */
export interface PuenteChat {
  enviar(texto: string, botones?: BotonTelegram[]): Promise<number | null>;
  quitarBotones(mensajeId: number): Promise<void>;
  responderPulsacion(id: string): Promise<void>;
  registrar(tipo: 'comando' | 'confirmacion', texto: string): void;
  /** P9b: borra un mensaje del chat aprobado (el del PIN). Lanza si Telegram no lo borró. */
  borrarMensaje?(mensajeId: number): Promise<void>;
  /** Envía una imagen al chat aprobado (la captura). Lanza si no salió. */
  enviarFoto?(imagen: Uint8Array, leyenda: string): Promise<void>;
  /** P9b: anota en un evento si el PIN fue correcto o no (nada más del PIN). */
  marcarPin?(eventoId: string, r: 'correcto' | 'incorrecto'): void;
  /** P9b: los eventos para `/eventos` (más nuevos primero). */
  eventos?(): EventoTelegram[];
  /** P9b: `/recuperar_pin` (el servicio envía el código al correo y contesta en el chat). */
  recuperarPin?(): Promise<void>;
  /** Cancela la espera de 24 h para crear un PIN nuevo (no hace falta el PIN: solo protege). */
  cancelarEspera?(): Promise<void>;
}

/** P9b: lo que las órdenes consultan de la seguridad (PIN, bloqueo y acciones activadas). */
export interface SeguridadOrdenes {
  accionPermitida(a: AccionRemota): boolean;
  tienePin(): boolean;
  bloqueadoHasta(): number | null;
  verificarPin(pin: unknown): Promise<ResultadoPin>;
}

export interface DepsOrdenes {
  servicios: ServiciosTelegram;
  puente: PuenteChat;
  textos: () => TextosOrdenes;
  /** Reloj monótono (ms). */
  ahora: () => number;
  /** Hora de pared (ms): bloqueos y horas de `/eventos`. */
  ahoraPared?: () => number;
  idAleatorio: () => string;
  seguridad?: SeguridadOrdenes;
  /** P4b: la Agenda (sin ella, sus órdenes no existen). */
  agenda?: AgendaTelegram;
  textosAgenda?: () => TextosAgendaTelegram;
  /** Proyectos (sin ellos, sus órdenes no existen). */
  proyectos?: ProyectosChat;
  textosProyectos?: () => TextosProyectosChat;
}

/** P4b: órdenes de la Agenda (la primera es una consulta; las demás, acciones con PIN). */
const ORDENES_AGENDA = [
  'agenda',
  'recordar',
  'editar_recordatorio',
  'borrar_recordatorio',
  'nota',
  'alarma',
];

interface Confirmacion {
  chatId: number;
  expira: number;
  mensajeId: number | null;
  ejecutar: () => Promise<void>;
}

/** La acción que espera el PIN: una sola, la última pedida. */
interface PeticionPin {
  chatId: number;
  accion: AccionRemota;
  id: string;
  nombre: string;
  expira: number;
  eventoId: string | null;
  /** Lo que hace una acción de la Agenda o de un proyecto tras el PIN; devuelve lo que se contesta. */
  hacer?: () => Promise<string | null>;
}

const ACCIONES: Record<string, AccionRemota> = {
  encender: 'encender',
  apagar: 'apagar',
  reiniciar: 'reiniciar',
  detener_proceso: 'detener_proceso',
};

const sinControles = (t: string): string =>
  Array.from(t, (c) => (c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f ? ' ' : c)).join('');

function plantilla(t: string, nombre: string): string {
  const n = sinControles(nombre).replace(/\s+/g, ' ').trim().slice(0, 48);
  return t.split('{nombre}').join(n);
}

const poner = (t: string, valores: Record<string, string | number>): string =>
  Object.entries(valores).reduce((acc, [k, v]) => acc.split(`{${k}}`).join(String(v)), t);

/** ¿Es un servicio del sistema que Telegram puede encender o apagar? (nunca un proceso de proyecto) */
export function esServicioControlable(s: ServicioResumen): boolean {
  return (
    s.categoria !== 'proyecto' &&
    !s.id.startsWith('proy-') &&
    /^[a-z0-9][a-z0-9._-]{0,62}$/i.test(s.id)
  );
}

const normalizar = (t: string): string => t.trim().replace(/\s+/g, ' ').toLowerCase();

/** El servicio cuyo id o nombre coincide EXACTAMENTE con lo escrito; si no hay uno solo, null. */
export function resolverServicio(
  lista: readonly ServicioResumen[],
  escrito: string,
): ServicioResumen | null {
  const q = normalizar(escrito);
  if (q === '' || q.length > 64) return null;
  const hallados = lista
    .filter(esServicioControlable)
    .filter((s) => s.id.toLowerCase() === q || normalizar(s.nombre) === q);
  return hallados.length === 1 ? hallados[0]! : null;
}

/** Id con la forma de un proceso de proyecto (`proy-<sitio>-<proceso>`). */
const ID_PROCESO_TELEGRAM = /^proy-[a-z0-9][a-z0-9-]{0,62}-[A-Za-z0-9_]{1,40}$/;

/** El proceso cuyo id coincide EXACTAMENTE con lo escrito (solo el id: los nombres se repiten). */
export function resolverProceso(
  lista: readonly ProcesoResumen[],
  escrito: string,
): ProcesoResumen | null {
  const q = escrito.trim();
  if (!ID_PROCESO_TELEGRAM.test(q)) return null;
  const hallados = lista.filter((p) => p.id === q);
  return hallados.length === 1 ? hallados[0]! : null;
}

/** ¿Este texto del chat parece un PIN? (se borra y nunca va al modelo ni a los registros) */
export function pareceUnPin(t: string | null): boolean {
  return t !== null && PARECE_PIN.test(t);
}

function bytesLegibles(n: number): string {
  const gb = n / 1024 ** 3;
  return gb >= 1 ? `${gb.toFixed(1)} GB` : `${Math.round(n / 1024 ** 2)} MB`;
}

const SIMBOLO_RESULTADO: Record<EventoTelegram['resultado'], string> = {
  ok: '✓',
  error: '✗',
  ignorado: '·',
  limitado: '·',
  pendiente: '…',
};

/** Botones («Sí»/«No») con id aleatorio de un solo uso y caducidad. */
export class Confirmaciones {
  private readonly vivas = new Map<string, Confirmacion>();

  constructor(private readonly d: DepsOrdenes) {}

  /** Todo lo pendiente deja de valer (al desvincular o apagar). */
  anular(): void {
    this.vivas.clear();
  }

  get cantidad(): number {
    return this.vivas.size;
  }

  private purgar(): void {
    const t = this.d.ahora();
    for (const [k, v] of this.vivas) if (t >= v.expira) this.vivas.delete(k);
    while (this.vivas.size >= MAX_CONFIRMACIONES) {
      const primera = this.vivas.keys().next().value;
      if (primera === undefined) break;
      this.vivas.delete(primera);
    }
  }

  /** Manda la pregunta con los botones; `ejecutar` solo corre tras el «Sí» y una sola vez. */
  async pedir(chatId: number, texto: string, ejecutar: () => Promise<void>): Promise<void> {
    this.purgar();
    const id = this.d.idAleatorio();
    const t = this.d.textos();
    const c: Confirmacion = {
      chatId,
      expira: this.d.ahora() + CADUCIDAD_CONFIRMACION_MS,
      mensajeId: null,
      ejecutar,
    };
    this.vivas.set(id, c);
    c.mensajeId = await this.d.puente.enviar(texto, [
      { texto: t.si, datos: `ok:${id}` },
      { texto: t.no, datos: `no:${id}` },
    ]);
  }

  /** Un botón pulsado por el chat aprobado. Un id desconocido, usado o vencido no ejecuta nada. */
  async pulsar(chatId: number, idPulsacion: string, datos: string): Promise<void> {
    await this.d.puente.responderPulsacion(idPulsacion).catch(() => undefined);
    const m = FORMATO_BOTON.exec(datos);
    if (!m) return;
    const id = m[2]!;
    const c = this.vivas.get(id);
    const t = this.d.textos();
    if (!c || c.chatId !== chatId) {
      await this.d.puente.enviar(t.caducada);
      return;
    }
    // De un solo uso: se borra antes de hacer nada, pase lo que pase después.
    this.vivas.delete(id);
    if (c.mensajeId !== null) await this.d.puente.quitarBotones(c.mensajeId).catch(() => undefined);
    if (this.d.ahora() >= c.expira) {
      await this.d.puente.enviar(t.caducada);
      return;
    }
    if (m[1] === 'no') {
      this.d.puente.registrar('confirmacion', 'no');
      await this.d.puente.enviar(t.cancelada);
      return;
    }
    this.d.puente.registrar('confirmacion', 'sí');
    await c.ejecutar();
  }
}

export class Ordenes {
  readonly confirmaciones: Confirmaciones;
  private peticion: PeticionPin | null = null;
  private acciones: number[] = [];

  constructor(private readonly d: DepsOrdenes) {
    this.confirmaciones = new Confirmaciones(d);
  }

  private pared(): number {
    return this.d.ahoraPared ? this.d.ahoraPared() : Date.now();
  }

  /** Lo pendiente deja de valer (al desvincular o apagar): botones y la acción que esperaba PIN. */
  anular(): void {
    this.confirmaciones.anular();
    this.peticion = null;
  }

  /** B1: anula la acción que esperaba el PIN de este chat. Devuelve si había una. */
  cancelarPin(chatId: number): boolean {
    const habia = this.esperaPin(chatId);
    if (this.peticion?.chatId === chatId) this.peticion = null;
    return habia;
  }

  /** ¿Hay una acción de este chat esperando el PIN (y no caducó)? */
  esperaPin(chatId: number): boolean {
    const p = this.peticion;
    return p !== null && p.chatId === chatId && this.d.ahora() < p.expira;
  }

  /** Atiende una orden. Devuelve false si no es una de las conocidas. */
  async orden(
    nombre: string,
    argumento: string,
    chatId: number,
    eventoId: string | null = null,
  ): Promise<boolean> {
    const t = this.d.textos();
    // Una orden nueva deja sin efecto la acción que esperaba el PIN.
    this.peticion = null;
    const accion = Object.hasOwn(ACCIONES, nombre) ? ACCIONES[nombre]! : null;
    if (accion) {
      await this.pedirAccion(accion, argumento, chatId, eventoId);
      return true;
    }
    if (ORDENES_AGENDA.includes(nombre) && this.d.agenda && this.d.textosAgenda) {
      await this.ordenAgenda(nombre, argumento, chatId, eventoId);
      return true;
    }
    if (esOrdenProyecto(nombre) && this.d.proyectos && this.d.textosProyectos) {
      await this.ordenProyecto(nombre, argumento, chatId, eventoId);
      return true;
    }
    switch (nombre) {
      case 'start':
      case 'ayuda':
      case 'help':
        await this.d.puente.enviar(
          [
            t.ayuda,
            ...(this.d.proyectos && this.d.textosProyectos ? [this.d.textosProyectos().ayuda] : []),
            ...(this.d.agenda && this.d.textosAgenda ? [this.d.textosAgenda().ayuda] : []),
          ].join('\n\n'),
        );
        return true;
      case 'estado':
        await this.estado();
        return true;
      case 'servicios':
        await this.servicios();
        return true;
      case 'disco':
        await this.disco();
        return true;
      case 'eventos':
        await this.eventos();
        return true;
      case 'recuperar_pin':
        if (this.d.puente.recuperarPin) await this.d.puente.recuperarPin();
        else await this.d.puente.enviar(t.comandoDesconocido);
        return true;
      case 'cancelar_espera':
        if (this.d.puente.cancelarEspera) await this.d.puente.cancelarEspera();
        else await this.d.puente.enviar(t.comandoDesconocido);
        return true;
      default:
        await this.d.puente.enviar(t.comandoDesconocido);
        return false;
    }
  }

  private async estado(): Promise<void> {
    const t = this.d.textos();
    let lista: ServicioResumen[];
    try {
      lista = await this.d.servicios.listar();
    } catch {
      await this.d.puente.enviar(t.accionFallo);
      return;
    }
    // Solo lo que el usuario tiene (instalado o encendido): sin rutas, puertos ni versiones.
    const filas = lista
      .filter(esServicioControlable)
      .filter((s) => s.version !== null || s.estado !== 'apagado')
      .slice(0, MAX_LINEAS_ESTADO)
      .map((s) => `• ${sinControles(s.nombre).slice(0, 48)}: ${t.estados[s.estado]}`);
    await this.d.puente.enviar(
      filas.length === 0 ? t.estadoVacio : `${t.estadoTitulo}\n${filas.join('\n')}`,
    );
  }

  /** `/servicios`: servicios y procesos con el id exacto que aceptan las acciones. */
  private async servicios(): Promise<void> {
    const t = this.d.textos();
    let lista: ServicioResumen[];
    let procesos: ProcesoResumen[];
    try {
      lista = await this.d.servicios.listar();
      procesos = (await this.d.servicios.procesos?.()) ?? [];
    } catch {
      await this.d.puente.enviar(t.accionFallo);
      return;
    }
    const linea = (nombre: string, id: string, estado: ServicioResumen['estado']): string =>
      `• ${sinControles(nombre).slice(0, 48)} — ${id} (${t.estados[estado]})`;
    const filas = lista
      .filter(esServicioControlable)
      .filter((s) => s.version !== null || s.estado !== 'apagado')
      .slice(0, MAX_LINEAS_ESTADO)
      .map((s) => linea(s.nombre, s.id, s.estado));
    const filasProc = procesos
      .filter((p) => ID_PROCESO_TELEGRAM.test(p.id))
      .slice(0, MAX_LINEAS_ESTADO)
      .map((p) => linea(p.nombre, p.id, p.estado));
    if (filas.length === 0 && filasProc.length === 0) {
      await this.d.puente.enviar(t.estadoVacio);
      return;
    }
    const partes = [`${t.serviciosTitulo}\n${filas.join('\n')}`.trim()];
    if (filasProc.length > 0) partes.push(`${t.procesosTitulo}\n${filasProc.join('\n')}`);
    await this.d.puente.enviar(partes.join('\n\n'));
  }

  private async disco(): Promise<void> {
    const t = this.d.textos();
    try {
      const d = await this.d.servicios.disco?.();
      if (!d || d.total <= 0) throw new Error('sin datos');
      await this.d.puente.enviar(
        poner(t.disco, {
          libre: bytesLegibles(d.libre),
          total: bytesLegibles(d.total),
          porcentaje: Math.round((d.libre / d.total) * 100),
        }),
      );
    } catch {
      await this.d.puente.enviar(t.discoNoDisponible);
    }
  }

  /** `/eventos`: los últimos, con hora, símbolo del resultado y su resumen (ya sin secretos). */
  private async eventos(): Promise<void> {
    const t = this.d.textos();
    const lista = (this.d.puente.eventos?.() ?? []).slice(0, MAX_EVENTOS_CHAT);
    if (lista.length === 0) {
      await this.d.puente.enviar(t.eventosVacio);
      return;
    }
    const filas = lista.map((e) => {
      const f = new Date(e.fecha);
      const hora = `${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')}`;
      const pin = e.pin === null ? '' : ` [PIN ${e.pin === 'correcto' ? '✓' : '✗'}]`;
      const resumen = sinControles(e.resumen).slice(0, 60);
      return `• ${hora} ${SIMBOLO_RESULTADO[e.resultado]} ${e.tipo}${pin}${resumen ? `: ${resumen}` : ''}`;
    });
    await this.d.puente.enviar(`${t.eventosTitulo}\n${filas.join('\n')}`);
  }

  private minutosHasta(hasta: number): number {
    return Math.max(1, Math.ceil((hasta - this.pared()) / 60_000));
  }

  /** ¿Cabe otra acción en el minuto actual? */
  private cabeAccion(): boolean {
    const t = this.d.ahora();
    this.acciones = this.acciones.filter((x) => t - x < 60_000);
    if (this.acciones.length >= MAX_ACCIONES_MINUTO) return false;
    this.acciones.push(t);
    return true;
  }

  /**
   * P4b: ¿se puede pedir esta acción ahora? (activada en la app, con PIN, sin bloqueo y dentro del
   * cupo por minuto). Si no, contesta el motivo.
   */
  private async puedeAccion(accion: AccionRemota): Promise<boolean> {
    const t = this.d.textos();
    const seg = this.d.seguridad;
    if (!seg || !seg.accionPermitida(accion)) {
      await this.d.puente.enviar(poner(t.accionDesactivada, { orden: accion }));
      return false;
    }
    if (!seg.tienePin()) {
      await this.d.puente.enviar(t.sinPin);
      return false;
    }
    const hasta = seg.bloqueadoHasta();
    if (hasta !== null) {
      await this.d.puente.enviar(poner(t.bloqueado, { minutos: this.minutosHasta(hasta) }));
      return false;
    }
    if (!this.cabeAccion()) {
      await this.d.puente.enviar(t.demasiadasAcciones);
      return false;
    }
    return true;
  }

  /**
   * P4b: `/agenda` (consulta) y las tres acciones de recordatorios. El argumento se analiza con un
   * formato fijo; lo que no encaja se rechaza con el formato esperado, sin interpretarlo.
   */
  private async ordenAgenda(
    nombre: string,
    argumento: string,
    chatId: number,
    eventoId: string | null,
  ): Promise<void> {
    const ag = this.d.agenda!;
    const ta = this.d.textosAgenda!();
    const t = this.d.textos();
    const enviar = (texto: string): Promise<number | null> => this.d.puente.enviar(texto);
    if (nombre === 'agenda') {
      try {
        const lista = (await ag.recordatorios()).slice(0, MAX_RECORDATORIOS_CHAT);
        await enviar(
          lista.length === 0
            ? ta.agendaVacia
            : `${ta.agendaTitulo}\n${lista.map((r) => lineaRecordatorio(r, ag)).join('\n')}`,
        );
      } catch {
        await enviar(plantilla(t.accionFallo, ''));
      }
      return;
    }
    if (!(await this.puedeAccion('agenda'))) return;
    let pregunta: string;
    let titulo: string;
    let ejecutar: () => Promise<string>;
    const conDatos = (base: string, tit: string, cuando: number | null): string =>
      poner(base, {
        titulo: sinControles(tit).replace(/\s+/g, ' ').trim().slice(0, 48),
        fecha: cuando === null ? '' : ag.fecha(cuando),
      });
    try {
      if (nombre === 'recordar') {
        const a = analizarRecordar(argumento, ag);
        if (!a.ok) {
          await enviar(a.motivo === 'pasada' ? ta.fechaPasada : ta.formatoRecordar);
          return;
        }
        titulo = a.valor.titulo;
        pregunta = conDatos(ta.confirmarCrear, titulo, a.valor.cuando);
        ejecutar = async () => {
          await ag.crear(a.valor);
          return ta.creado;
        };
      } else if (nombre === 'editar_recordatorio') {
        const a = analizarEditar(argumento, ag);
        if (!a.ok) {
          await enviar(a.motivo === 'pasada' ? ta.fechaPasada : ta.formatoEditar);
          return;
        }
        const r = resolverRecordatorio(await ag.recordatorios(), a.valor.codigo);
        if (!r) {
          await enviar(poner(ta.noExiste, { codigo: a.valor.codigo }));
          return;
        }
        const { cuando, texto, codigo } = a.valor;
        titulo = texto?.titulo ?? r.titulo;
        pregunta = conDatos(ta.confirmarEditar, titulo, cuando);
        ejecutar = async () => {
          // Se vuelve a buscar al ejecutar: pudo borrarse mientras se esperaba el PIN.
          const vigente = resolverRecordatorio(await ag.recordatorios(), r.id);
          if (!vigente) return poner(ta.noExiste, { codigo });
          await ag.editar(vigente.id, {
            titulo: texto?.titulo ?? vigente.titulo,
            motivo: texto ? texto.motivo : vigente.motivo,
            cuando,
          });
          return ta.editado;
        };
      } else if (nombre === 'nota') {
        const texto = analizarNota(argumento);
        if (texto === null) {
          await enviar(ta.formatoNota);
          return;
        }
        titulo = texto.split('\n')[0]!;
        pregunta = conDatos(ta.confirmarNota, titulo, null);
        ejecutar = async () => {
          await ag.crearNota(texto);
          return ta.notaCreada;
        };
      } else if (nombre === 'alarma') {
        const a = analizarAlarma(argumento);
        if (a === null) {
          await enviar(ta.formatoAlarma);
          return;
        }
        titulo = a.etiqueta || a.hora;
        pregunta = poner(ta.confirmarAlarma, { hora: a.hora });
        ejecutar = async () => {
          await ag.crearAlarma(a.hora, a.etiqueta);
          return ta.alarmaCreada;
        };
      } else {
        const codigo = analizarBorrar(argumento);
        if (codigo === null) {
          await enviar(ta.formatoBorrar);
          return;
        }
        const r = resolverRecordatorio(await ag.recordatorios(), codigo);
        if (!r) {
          await enviar(poner(ta.noExiste, { codigo }));
          return;
        }
        titulo = r.titulo;
        pregunta = conDatos(ta.confirmarBorrar, titulo, r.cuando);
        ejecutar = async () => {
          const vigente = resolverRecordatorio(await ag.recordatorios(), r.id);
          if (!vigente) return poner(ta.noExiste, { codigo });
          await ag.borrar(vigente.id);
          return ta.borrado;
        };
      }
    } catch {
      await enviar(plantilla(t.accionFallo, ''));
      return;
    }
    this.peticion = {
      chatId,
      accion: 'agenda',
      id: '',
      nombre: titulo,
      expira: this.d.ahora() + CADUCIDAD_PIN_MS,
      eventoId,
      hacer: ejecutar,
    };
    await enviar(poner(t.pedirPin, { pregunta }));
  }

  /**
   * Proyectos: `/proyectos` es una consulta; las demás enseñan o publican algo del equipo y piden el
   * PIN. El proyecto se vuelve a buscar en la lista real al ejecutar.
   */
  private async ordenProyecto(
    orden: OrdenProyecto,
    argumento: string,
    chatId: number,
    eventoId: string | null,
  ): Promise<void> {
    const pr = this.d.proyectos!;
    const tp = this.d.textosProyectos!();
    const enviar = (x: string): Promise<number | null> => this.d.puente.enviar(x);
    if (orden === 'proyectos') {
      let lista;
      try {
        lista = await pr.lista();
      } catch {
        await enviar(plantilla(this.d.textos().accionFallo, ''));
        return;
      }
      await enviar(textoProyectos(lista, tp));
      return;
    }
    const accion: AccionRemota = orden === 'cerrar_tunel' ? 'tunel' : orden;
    if (!(await this.puedeAccion(accion))) return;
    let id = '';
    let nombre = '';
    if (orden !== 'captura') {
      if (argumento.trim() === '') {
        await enviar(ponerDatos(tp.faltaProyecto, { orden }));
        return;
      }
      try {
        const p = resolverProyecto(await pr.lista(), argumento);
        if (!p) {
          await enviar(ponerDatos(tp.desconocido, { nombre: nombreParaChat(argumento, 48) }));
          return;
        }
        id = p.id;
        nombre = nombreParaChat(p.nombre, 48);
      } catch {
        await enviar(plantilla(this.d.textos().accionFallo, ''));
        return;
      }
    }
    this.peticion = {
      chatId,
      accion,
      id,
      nombre,
      expira: this.d.ahora() + CADUCIDAD_PIN_MS,
      eventoId,
      hacer: () => this.hacerDeProyecto(orden, id, nombre),
    };
    await enviar(poner(this.d.textos().pedirPin, { pregunta: textoPregunta(orden, nombre, tp) }));
  }

  private async hacerDeProyecto(
    orden: OrdenProyecto,
    id: string,
    nombre: string,
  ): Promise<string | null> {
    const pr = this.d.proyectos!;
    const tp = this.d.textosProyectos!();
    if (orden === 'captura') {
      try {
        if (!this.d.puente.enviarFoto) throw new Error('sin fotos');
        await this.d.puente.enviarFoto(await pr.captura(), tp.capturaLista);
        return null;
      } catch {
        return tp.capturaFallo;
      }
    }
    const vigente = (await pr.lista()).find((p) => p.id === id);
    if (!vigente) return ponerDatos(tp.desconocido, { nombre });
    if (orden === 'git') return textoGit(vigente.nombre, await pr.git(id), tp);
    if (orden === 'cerrar_tunel') {
      if (!vigente.tunel) return ponerDatos(tp.tunelSinAbrir, { nombre });
      await pr.cerrarTunel(id);
      return ponerDatos(tp.tunelCerrado, { nombre });
    }
    // Abrir tarda unos segundos: se dice, para que la persona no repita la orden.
    if (!vigente.tunel) await this.d.puente.enviar(tp.abriendoTunel);
    try {
      return ponerDatos(tp.tunelListo, { nombre, url: await pr.abrirTunel(id) });
    } catch {
      return ponerDatos(tp.tunelFallo, { nombre });
    }
  }

  /** Una acción: activada, con PIN, sin bloqueo, con argumento permitido. Entonces pide el PIN. */
  private async pedirAccion(
    accion: AccionRemota,
    argumento: string,
    chatId: number,
    eventoId: string | null,
  ): Promise<void> {
    const t = this.d.textos();
    const seg = this.d.seguridad;
    if (!seg || !seg.accionPermitida(accion)) {
      await this.d.puente.enviar(poner(t.accionDesactivada, { orden: accion }));
      return;
    }
    if (!seg.tienePin()) {
      await this.d.puente.enviar(t.sinPin);
      return;
    }
    const hasta = seg.bloqueadoHasta();
    if (hasta !== null) {
      await this.d.puente.enviar(poner(t.bloqueado, { minutos: this.minutosHasta(hasta) }));
      return;
    }
    if (!this.cabeAccion()) {
      await this.d.puente.enviar(t.demasiadasAcciones);
      return;
    }
    const objetivo = await this.resolver(accion, argumento);
    if (!objetivo) return;
    const pregunta = plantilla(
      accion === 'encender'
        ? t.confirmarEncender
        : accion === 'apagar'
          ? t.confirmarApagar
          : accion === 'reiniciar'
            ? t.confirmarReiniciar
            : t.confirmarDetenerProceso,
      objetivo.nombre,
    );
    this.peticion = {
      chatId,
      accion,
      id: objetivo.id,
      nombre: objetivo.nombre,
      expira: this.d.ahora() + CADUCIDAD_PIN_MS,
      eventoId,
    };
    await this.d.puente.enviar(poner(t.pedirPin, { pregunta }));
  }

  /**
   * Busca el argumento en la lista de permitidos (servicios o procesos reales). Si no está,
   * contesta el motivo y devuelve null.
   */
  private async resolver(
    accion: AccionRemota,
    argumento: string,
  ): Promise<{ id: string; nombre: string } | null> {
    const t = this.d.textos();
    const esProceso = accion === 'detener_proceso';
    if (argumento.trim() === '') {
      await this.d.puente.enviar(esProceso ? t.faltaProceso : t.faltaServicio);
      return null;
    }
    try {
      if (esProceso) {
        const p = resolverProceso((await this.d.servicios.procesos?.()) ?? [], argumento);
        if (!p) await this.d.puente.enviar(plantilla(t.procesoDesconocido, argumento));
        return p;
      }
      const s = resolverServicio(await this.d.servicios.listar(), argumento);
      if (!s) await this.d.puente.enviar(plantilla(t.servicioDesconocido, argumento));
      return s;
    } catch {
      await this.d.puente.enviar(t.accionFallo);
      return null;
    }
  }

  /**
   * La respuesta con el PIN. Primero se BORRA el mensaje (si no se puede, se pide a la persona que
   * lo borre); después, con una acción pendiente y vigente, se comprueba. La acción se consume
   * pase lo que pase: un PIN incorrecto obliga a pedirla otra vez.
   */
  async recibirPin(
    chatId: number,
    mensajeId: number,
    texto: string,
    eventoId: string | null,
  ): Promise<void> {
    const t = this.d.textos();
    let borrado = false;
    try {
      if (this.d.puente.borrarMensaje) {
        await this.d.puente.borrarMensaje(mensajeId);
        borrado = true;
      }
    } catch {
      borrado = false;
    }
    if (!borrado) await this.d.puente.enviar(t.pinNoBorrado);
    const p = this.peticion;
    this.peticion = null;
    const seg = this.d.seguridad;
    if (!p || p.chatId !== chatId || !seg) {
      await this.d.puente.enviar(t.sinAccionPendiente);
      return;
    }
    if (this.d.ahora() >= p.expira) {
      await this.d.puente.enviar(t.caducada);
      return;
    }
    let r: ResultadoPin;
    try {
      r = await seg.verificarPin(texto.replace(/\s+/g, ''));
    } catch {
      await this.d.puente.enviar(t.accionFallo);
      return;
    }
    if (r.resultado === 'bloqueado') {
      await this.d.puente.enviar(
        poner(t.bloqueado, { minutos: this.minutosHasta(r.bloqueadoHasta) }),
      );
      return;
    }
    const marca = r.resultado === 'correcto' ? 'correcto' : 'incorrecto';
    if (eventoId) this.d.puente.marcarPin?.(eventoId, marca);
    if (p.eventoId) this.d.puente.marcarPin?.(p.eventoId, marca);
    if (r.resultado === 'incorrecto') {
      // Con el bloqueo recién puesto, el aviso al chat (y a la app) lo da el servicio.
      if (r.bloqueadoHasta === null) {
        await this.d.puente.enviar(poner(t.pinIncorrecto, { n: r.restantes }));
      }
      return;
    }
    await this.ejecutar(p);
  }

  /** Ejecuta la acción ya confirmada con el PIN, comprobando de nuevo permiso y lista. */
  private async ejecutar(p: PeticionPin): Promise<void> {
    const t = this.d.textos();
    const s = this.d.servicios;
    if (!this.d.seguridad?.accionPermitida(p.accion)) {
      await this.d.puente.enviar(poner(t.accionDesactivada, { orden: p.accion }));
      return;
    }
    if (p.hacer) {
      try {
        const texto = await p.hacer();
        if (texto !== null) await this.d.puente.enviar(texto);
      } catch {
        await this.d.puente.enviar(plantilla(t.accionFallo, p.nombre));
      }
      return;
    }
    try {
      if (p.accion === 'detener_proceso') {
        const vigente = resolverProceso((await s.procesos?.()) ?? [], p.id);
        if (!vigente || !s.detenerProceso) {
          await this.d.puente.enviar(plantilla(t.procesoDesconocido, p.nombre));
          return;
        }
        await s.detenerProceso(vigente.id);
        await this.d.puente.enviar(plantilla(t.procesoDetenidoOk, p.nombre));
        return;
      }
      // El servicio se vuelve a buscar en la lista real en el momento de ejecutar.
      const vigente = resolverServicio(await s.listar(), p.id);
      if (!vigente || vigente.id !== p.id) {
        await this.d.puente.enviar(plantilla(t.servicioDesconocido, p.nombre));
        return;
      }
      if (p.accion === 'encender') {
        await s.iniciar(p.id);
        await this.d.puente.enviar(plantilla(t.encendidoOk, p.nombre));
      } else if (p.accion === 'apagar') {
        await s.detener(p.id);
        await this.d.puente.enviar(plantilla(t.apagadoOk, p.nombre));
      } else {
        if (s.reiniciar) await s.reiniciar(p.id);
        else {
          await s.detener(p.id);
          await s.iniciar(p.id);
        }
        await this.d.puente.enviar(plantilla(t.reiniciadoOk, p.nombre));
      }
    } catch {
      // Sin el mensaje del error: puede traer rutas o salidas de procesos.
      await this.d.puente.enviar(plantilla(t.accionFallo, p.nombre));
    }
  }
}
