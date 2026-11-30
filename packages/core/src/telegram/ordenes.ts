/**
 * Órdenes de Telegram (G3t): una lista CERRADA y pequeña.
 *
 *   /estado            resumen de servicios (solo lectura)
 *   /encender <nombre> enciende un servicio conocido, con confirmación por botones
 *   /apagar <nombre>   apaga un servicio conocido, con confirmación por botones
 *   /ayuda             esta lista
 *
 * Nada reservado viaja por aquí: ni administrador, ni borrar, ni instalar, ni túneles públicos,
 * ni Windows (Home a Pro, WSL), ni comandos libres. El nombre del servicio se compara con la lista
 * real de servicios; lo que no coincide exactamente se rechaza.
 *
 * Confirmación: cada orden que cambia algo manda DOS botones («Sí»/«No») con un id aleatorio de
 * un solo uso que caduca a los 60 s y vale solo para ese chat. Nada se ejecuta antes del «Sí».
 */
import type { BotonTelegram } from './cliente';

export const CADUCIDAD_CONFIRMACION_MS = 60_000;
const MAX_CONFIRMACIONES = 10;
const FORMATO_BOTON = /^(ok|no):([a-f0-9]{16})$/;
const MAX_LINEAS_ESTADO = 40;

export interface ServicioResumen {
  id: string;
  nombre: string;
  categoria?: string;
  version: string | null;
  estado: 'apagado' | 'iniciando' | 'encendido' | 'error' | 'externo';
}

/** Lo que Telegram puede pedirle a los servicios: listar, encender y apagar. Nada más. */
export interface ServiciosTelegram {
  listar(): Promise<ServicioResumen[]>;
  iniciar(id: string): Promise<void>;
  detener(id: string): Promise<void>;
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
}

/** Lo que las órdenes necesitan del chat aprobado (lo pone el servicio). */
export interface PuenteChat {
  enviar(texto: string, botones?: BotonTelegram[]): Promise<number | null>;
  quitarBotones(mensajeId: number): Promise<void>;
  responderPulsacion(id: string): Promise<void>;
  registrar(tipo: 'comando' | 'confirmacion', texto: string): void;
}

export interface DepsOrdenes {
  servicios: ServiciosTelegram;
  puente: PuenteChat;
  textos: () => TextosOrdenes;
  ahora: () => number;
  idAleatorio: () => string;
}

interface Confirmacion {
  chatId: number;
  expira: number;
  mensajeId: number | null;
  ejecutar: () => Promise<void>;
}

const sinControles = (t: string): string =>
  Array.from(t, (c) => (c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f ? ' ' : c)).join('');

function plantilla(t: string, nombre: string): string {
  const n = sinControles(nombre).replace(/\s+/g, ' ').trim().slice(0, 48);
  return t.split('{nombre}').join(n);
}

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

  constructor(private readonly d: DepsOrdenes) {
    this.confirmaciones = new Confirmaciones(d);
  }

  /** Atiende una orden. Devuelve false si no es una de las conocidas. */
  async orden(nombre: string, argumento: string, chatId: number): Promise<boolean> {
    const t = this.d.textos();
    switch (nombre) {
      case 'start':
      case 'ayuda':
      case 'help':
        await this.d.puente.enviar(t.ayuda);
        return true;
      case 'estado':
        await this.estado();
        return true;
      case 'encender':
        await this.cambiar('encender', argumento, chatId);
        return true;
      case 'apagar':
        await this.cambiar('apagar', argumento, chatId);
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

  private async cambiar(
    accion: 'encender' | 'apagar',
    argumento: string,
    chatId: number,
  ): Promise<void> {
    const t = this.d.textos();
    if (argumento.trim() === '') {
      await this.d.puente.enviar(t.faltaServicio);
      return;
    }
    let servicio: ServicioResumen | null;
    try {
      servicio = resolverServicio(await this.d.servicios.listar(), argumento);
    } catch {
      await this.d.puente.enviar(t.accionFallo);
      return;
    }
    if (!servicio) {
      await this.d.puente.enviar(plantilla(t.servicioDesconocido, argumento));
      return;
    }
    const { id, nombre } = servicio;
    await this.confirmaciones.pedir(
      chatId,
      plantilla(accion === 'encender' ? t.confirmarEncender : t.confirmarApagar, nombre),
      async () => {
        const tt = this.d.textos();
        try {
          // El servicio se vuelve a buscar en la lista real en el momento de ejecutar.
          const vigente = resolverServicio(await this.d.servicios.listar(), id);
          if (!vigente || vigente.id !== id) {
            await this.d.puente.enviar(plantilla(tt.servicioDesconocido, nombre));
            return;
          }
          if (accion === 'encender') await this.d.servicios.iniciar(id);
          else await this.d.servicios.detener(id);
          await this.d.puente.enviar(
            plantilla(accion === 'encender' ? tt.encendidoOk : tt.apagadoOk, nombre),
          );
        } catch {
          // Sin el mensaje del error: puede traer rutas o salidas de procesos.
          await this.d.puente.enviar(plantilla(tt.accionFallo, nombre));
        }
      },
    );
  }
}
