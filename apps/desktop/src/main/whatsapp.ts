import { ServicioWhatsApp, type FetchWhatsApp, type IdiomaUi, type Nucleo } from '@pel/core';
import { textoAviso } from '../shared/textosAvisos';
import type { AlmacenSecretos } from './secretos';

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
