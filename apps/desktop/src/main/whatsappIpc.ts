/**
 * IPC de los avisos por WhatsApp (P11). Cada ruta valida sus argumentos antes de llegar al
 * servicio: claves cerradas en los objetos, textos con límite y `confirmado === true` (lo comprueba
 * el servicio) en lo que envía un mensaje real o borra el token. Aquí el token solo entra: nunca
 * vuelve a la ventana.
 */
import {
  ErrorWolf,
  type CambiosConversacion,
  type CambiosWhatsApp,
  type ConversacionWhatsApp,
  type Nucleo,
  type ServicioWhatsApp,
} from '@pel/core';
import { guardarCsvEventos } from './exportarEventos';

export interface ContextoWhatsApp {
  whatsapp: () => ServicioWhatsApp;
  conversacion: () => ConversacionWhatsApp;
  guardarArchivo: (nombre: string, extensiones: string[]) => Promise<string | null>;
}

type Manejador = (n: Nucleo, s: ContextoWhatsApp, ...args: unknown[]) => unknown;

const invalido = (campo: string): ErrorWolf =>
  new ErrorWolf('whatsapp.argumento_invalido', `Argumento no válido: ${campo}`, { campo });

function texto(v: unknown, campo: string, max: number): string {
  if (typeof v !== 'string' || v.length === 0 || v.length > max) throw invalido(campo);
  return v;
}

const CLAVES = ['activo', 'idNumero', 'idCuenta', 'destino', 'version', 'plantilla', 'avisos'];

/** Los cambios que manda la pantalla: solo claves conocidas y tipos simples (el servicio valida el resto). */
export function cambiosWhatsApp(v: unknown): CambiosWhatsApp {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw invalido('cambios');
  const o = v as Record<string, unknown>;
  for (const k of Object.keys(o)) if (!CLAVES.includes(k)) throw invalido(k);
  const c: CambiosWhatsApp = {};
  if (o['activo'] !== undefined) {
    if (typeof o['activo'] !== 'boolean') throw invalido('activo');
    c.activo = o['activo'];
  }
  if (o['idNumero'] !== undefined) c.idNumero = texto(o['idNumero'], 'idNumero', 40);
  if (o['idCuenta'] !== undefined) c.idCuenta = texto(o['idCuenta'], 'idCuenta', 40);
  if (o['destino'] !== undefined) c.destino = texto(o['destino'], 'destino', 40);
  if (o['version'] !== undefined) c.version = texto(o['version'], 'version', 10);
  if (o['plantilla'] !== undefined) {
    const p = o['plantilla'] as Record<string, unknown> | null;
    if (p === null || typeof p !== 'object' || Array.isArray(p)) throw invalido('plantilla');
    for (const k of Object.keys(p))
      if (k !== 'nombre' && k !== 'idioma') throw invalido('plantilla');
    c.plantilla = {
      nombre: texto(p['nombre'], 'plantilla', 512),
      idioma: texto(p['idioma'], 'idioma', 10),
    };
  }
  if (o['avisos'] !== undefined) {
    const a = o['avisos'] as Record<string, unknown> | null;
    if (a === null || typeof a !== 'object' || Array.isArray(a)) throw invalido('avisos');
    if (Object.keys(a).length > 50) throw invalido('avisos');
    for (const x of Object.values(a)) if (typeof x !== 'boolean') throw invalido('avisos');
    c.avisos = a as CambiosWhatsApp['avisos'] & object;
  }
  return c;
}

/** Los cambios de «Conversar por WhatsApp»: claves cerradas (los valores los valida el servicio). */
export function cambiosConversacion(v: unknown): CambiosConversacion {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw invalido('cambios');
  const o = v as Record<string, unknown>;
  for (const [k, x] of Object.entries(o)) {
    if (k === 'avisos') {
      if (typeof x !== 'boolean') throw invalido(k);
    } else if (k === 'via' || k === 'telefono' || k === 'motor' || k === 'tunel') texto(x, k, 40);
    else throw invalido('cambios');
  }
  return o as CambiosConversacion;
}

export const MANEJADORES_WHATSAPP = {
  'whatsapp.estado': (_n, s) => s.whatsapp().estado(),
  'whatsapp.configurar': (_n, s, cambios) => s.whatsapp().configurar(cambiosWhatsApp(cambios)),
  /** El token se comprueba con Meta antes de guardarlo en el almacén cifrado. */
  'whatsapp.guardarToken': (_n, s, token) => s.whatsapp().guardarToken(texto(token, 'token', 1200)),
  'whatsapp.borrarToken': (_n, s, confirmado) => s.whatsapp().borrarToken(confirmado as boolean),
  'whatsapp.comprobar': (_n, s) => s.whatsapp().comprobar(),
  /** Mensaje de prueba (real): el servicio exige `confirmado === true`. */
  'whatsapp.probarEnvio': (_n, s, cual, ejemplo, confirmado) => {
    if (cual !== 'meta' && cual !== 'avisos') throw invalido('plantilla');
    const e = ejemplo as Record<string, unknown> | null;
    if (e === null || typeof e !== 'object' || Array.isArray(e)) throw invalido('ejemplo');
    return s
      .whatsapp()
      .probarEnvio(
        cual,
        { titulo: texto(e['titulo'], 'ejemplo', 200), cuerpo: texto(e['cuerpo'], 'ejemplo', 400) },
        confirmado as boolean,
      );
  },
  'whatsapp.desvincular': (_n, s, confirmado) => s.whatsapp().desvincular(confirmado as boolean),
  'whatsapp.conversacion': (_n, s) => s.conversacion().revisarImagen(),
  'whatsapp.configurarConversacion': (_n, s, cambios) =>
    s.conversacion().configurar(cambiosConversacion(cambios)),
  /** El App Secret solo entra: la ventana no vuelve a verlo. */
  'whatsapp.guardarSecreto': (_n, s, secreto) =>
    s.conversacion().guardarSecreto(texto(secreto, 'secreto', 100)),
  /** Puede descargar la imagen de WAHA o abrir un enlace público: exige `confirmado === true`. */
  'whatsapp.encender': (_n, s, confirmado) => s.conversacion().encender(confirmado),
  'whatsapp.apagar': (_n, s) => s.conversacion().apagarConversacion(),
  'whatsapp.otroQr': (_n, s) => s.conversacion().otroQr(),
  'whatsapp.desvincularConversacion': (_n, s, confirmado) =>
    s.conversacion().desvincular(confirmado),
  // El registro y los eventos de la conversación por WhatsApp (los de Telegram van aparte).
  'whatsapp.registro': (_n, s) => s.conversacion().chat.registro(),
  'whatsapp.borrarRegistro': (_n, s) => {
    s.conversacion().chat.borrarRegistro();
  },
  'whatsapp.eventos': (_n, s) => s.conversacion().chat.eventos(),
  'whatsapp.borrarEventos': (_n, s) => {
    s.conversacion().chat.borrarEventos();
  },
  'whatsapp.exportarEventos': (_n, s) =>
    guardarCsvEventos(s.guardarArchivo, 'whatsapp-eventos.csv', s.conversacion().chat.eventosCsv()),
} satisfies Record<string, Manejador>;
