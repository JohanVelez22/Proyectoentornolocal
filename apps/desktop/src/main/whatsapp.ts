import {
  ConversacionWhatsApp,
  ErrorWolf,
  puertoLibreAhora,
  ServicioTelegram,
  ServicioWhatsApp,
  type FetchWhatsApp,
  type IdiomaUi,
  type Nucleo,
} from '@pel/core';
import { textoAviso } from '../shared/textosAvisos';
import type { AlmacenSecretos } from './secretos';
import { depsMensajeria, type DepsTelegramMain } from './telegram';

export interface DepsWhatsAppMain {
  nucleo: Pick<Nucleo, 'rutas'>;
  secretos: Pick<AlmacenSecretos, 'leer' | 'guardar' | 'borrar' | 'estado'>;
  idioma: () => IdiomaUi | null;
  /** Solo las pruebas lo sustituyen: nunca se llama a Meta en una prueba. */
  fetch?: FetchWhatsApp;
  ahora?: () => number;
}

/**
 * Avisos por WhatsApp (P11) con la API oficial de Meta. El token vive en el almacén cifrado
 * (`whatsapp`) y solo lo lee este proceso; la ventana ve si existe y sus cuatro últimos caracteres.
 */
export function crearWhatsApp(d: DepsWhatsAppMain): ServicioWhatsApp {
  const { secretos } = d;
  return new ServicioWhatsApp({
    archivoConfig: d.nucleo.rutas.whatsapp(),
    leerToken: () => secretos.leer('whatsapp'),
    guardarToken: (t) => secretos.guardar('whatsapp', t),
    borrarToken: () => secretos.borrar('whatsapp'),
    estadoToken: () => secretos.estado('whatsapp'),
    textoAviso: (a) => {
      const t = textoAviso(d.idioma(), a);
      return { titulo: t.titulo, cuerpo: t.cuerpo };
    },
    ...(d.fetch ? { fetch: d.fetch } : {}),
    ...(d.ahora ? { ahora: d.ahora } : {}),
  });
}

export interface DepsConversacionMain {
  mensajeria: Omit<DepsTelegramMain, 'nucleo' | 'avisarOtros' | 'hayOtrosAvisos'>;
  nucleo: DepsTelegramMain['nucleo'] & Pick<Nucleo, 'contenedores' | 'tuneles'>;
  /** El de avisos: de él salen el token de Meta y los identificadores. */
  whatsapp: ServicioWhatsApp;
  /** El de Telegram: se comparten el PIN, las acciones permitidas, el bloqueo, el modelo y la voz. */
  telegram: ServicioTelegram;
}

/** El primer puerto libre desde el preferido (el contenedor de WAHA escucha solo en 127.0.0.1). */
async function puertoParaWaha(preferido: number): Promise<number> {
  for (let p = preferido; p < preferido + 50 && p <= 65535; p++) {
    if (await puertoLibreAhora(p)) return p;
  }
  throw new ErrorWolf('whatsapp.waha_puerto', 'No hay un puerto libre para WAHA.');
}

/**
 * Conversar por WhatsApp (WAHA o Meta). Las claves viven en el almacén cifrado: `whatsapp:waha` (la
 * genera la app) y `whatsapp:secreto` (el App Secret). La ventana solo sabe si existen.
 */
export function crearConversacionWhatsApp(d: DepsConversacionMain): ConversacionWhatsApp {
  const { nucleo: n, telegram } = d;
  const { secretos } = d.mensajeria;
  const c = new ConversacionWhatsApp({
    archivoConfig: n.rutas.whatsappConversacion(),
    contenedores: n.contenedores,
    puertoLibre: puertoParaWaha,
    abrirTunel: (puerto, proveedor, alCaer) =>
      n.tuneles.abrirPuerto(puerto, proveedor, alCaer, undefined, 'whatsapp'),
    meta: () => d.whatsapp.accesoMeta(),
    claveWaha: {
      leer: () => secretos.leer('whatsapp:waha'),
      guardar: (v) => secretos.guardar('whatsapp:waha', v),
    },
    secretoApp: {
      leer: () => secretos.leer('whatsapp:secreto'),
      guardar: (v) => secretos.guardar('whatsapp:secreto', v),
      borrar: () => secretos.borrar('whatsapp:secreto'),
      hay: async () => (await secretos.estado('whatsapp:secreto')).configurada,
    },
    crearChat: (cliente) =>
      new ServicioTelegram({
        ...depsMensajeria({ ...d.mensajeria, nucleo: n }),
        archivoConfig: n.rutas.whatsappChat(),
        archivoRegistro: n.rutas.whatsappRegistro(),
        archivoEventos: n.rutas.whatsappEventos(),
        crearCliente: () => cliente,
        seguridad: telegram.seguridad,
        // No hay un token de bot: quien conecta es la vía elegida.
        leerToken: () => Promise.resolve('whatsapp'),
        guardarToken: () => Promise.resolve(),
        borrarToken: () => Promise.resolve(),
        estadoToken: () => Promise.resolve({ configurada: true, final: null }),
      }),
    alCambiar: (e) => n.eventos.emit('whatsapp:conversacion', e),
  });
  // Lo elegido en «Telegram › Modelo» (y qué avisos llegan) vale también aquí, sin repetirlo.
  const adoptar = (): void => {
    void c.chat.adoptar(telegram.preferencias()).catch(() => undefined);
  };
  adoptar();
  n.eventos.on('telegram:estado', adoptar);
  return c;
}
