import {
  ErrorWolf,
  MAX_SEGUNDOS_NOTA_VOZ,
  esClaveCorta,
  esErrorWolf,
  quitarClave,
  ServicioTelegram,
  type AsistenteLobo,
  type FetchTelegram,
  type IdiomaUi,
  type Nucleo,
  type ServiciosTelegram,
  type ServicioDictado,
} from '@pel/core';
import { textoAviso } from '../shared/textosAvisos';
import { textosTelegram } from '../shared/textosTelegram';
import type { AlmacenSecretos } from './secretos';

export interface DepsTelegramMain {
  nucleo: Pick<Nucleo, 'rutas' | 'servicios' | 'eventos'>;
  secretos: Pick<AlmacenSecretos, 'leer' | 'guardar' | 'borrar' | 'estado'>;
  /** El asistente (Zen-Pas): sus reglas, su guardia de secretos y su aviso de nube. */
  lobo: () => AsistenteLobo;
  idioma: () => IdiomaUi | null;
  /** G4: el dictado por voz (las notas de voz se transcriben con la misma vía que el micrófono). */
  dictado?: () => ServicioDictado;
  /** Solo las pruebas lo sustituyen. */
  fetch?: FetchTelegram;
  ahora?: () => number;
  esperar?: (ms: number, senal: AbortSignal) => Promise<void>;
}

/** Lo que Telegram puede pedirle a los servicios: listar, encender y apagar. */
function serviciosParaTelegram(n: DepsTelegramMain['nucleo']): ServiciosTelegram {
  return {
    listar: async () =>
      (await n.servicios.estados()).map((s) => ({
        id: s.id,
        nombre: s.nombre,
        ...(s.categoria ? { categoria: s.categoria } : {}),
        version: s.version,
        estado: s.estado,
      })),
    iniciar: (id) => n.servicios.iniciar(id as Parameters<typeof n.servicios.iniciar>[0]),
    detener: (id) => n.servicios.detener(id as Parameters<typeof n.servicios.detener>[0]),
  };
}

/**
 * Telegram en el proceso principal: el token vive cifrado en el almacén de secretos (`telegram`),
 * la configuración (sin token) en `etc/telegram.json` y el registro en `run/`. Nada de esto sale
 * hacia la ventana salvo el estado (cuatro últimos caracteres del token como mucho).
 */
export function crearTelegram(d: DepsTelegramMain): ServicioTelegram {
  const { nucleo: n, secretos } = d;
  return new ServicioTelegram({
    archivoConfig: n.rutas.telegram(),
    archivoRegistro: n.rutas.telegramRegistro(),
    archivoEventos: n.rutas.telegramEventos(),
    archivoLogEventos: n.rutas.telegramLog(),
    leerToken: () => secretos.leer('telegram'),
    guardarToken: (t) => secretos.guardar('telegram', t),
    borrarToken: () => secretos.borrar('telegram'),
    estadoToken: () => secretos.estado('telegram'),
    textos: () => textosTelegram(d.idioma()),
    servicios: serviciosParaTelegram(n),
    preguntar: async (pregunta, o) => {
      // La clave del proveedor sale del almacén (nunca de Telegram) y no vuelve en ningún texto.
      let clave: string | null = null;
      if (o.proveedorId !== null) {
        try {
          clave = await secretos.leer(`ia:${o.proveedorId}`);
        } catch {
          throw new ErrorWolf('ia.clave_ilegible', 'No se pudo leer la clave del proveedor.');
        }
      }
      const r = await d.lobo().preguntar(
        {
          pregunta,
          proveedorId: o.proveedorId,
          ...(o.modeloLocal ? { modeloLocal: o.modeloLocal } : {}),
          confirmadoNube: o.confirmadoNube,
          idioma: d.idioma() ?? 'es',
          origen: 'telegram',
          ...(o.imagenes?.length ? { imagenes: o.imagenes } : {}),
        },
        clave,
        o.senal,
      );
      if (clave && !esClaveCorta(clave) && JSON.stringify(r).includes(clave)) {
        throw new ErrorWolf('ia.respuesta_rara', 'La respuesta contenía la clave y no se envió.', {
          estado: 'clave_en_respuesta',
          detalle: '',
        });
      }
      return {
        estado: r.estado,
        ...(r.fija ? { fija: r.fija } : {}),
        texto: clave ? quitarClave(r.texto, clave) : r.texto,
        // Quién respondió y con qué modelo exacto (nombres, nunca claves ni texto del proveedor).
        proveedor: { nombre: r.proveedor.nombre, local: r.proveedor.local },
        modelo: r.modelo,
      };
    },
    ...(d.dictado
      ? {
          transcribir: async (audio: Uint8Array, senal: AbortSignal) => {
            const voz = d.dictado!;
            const leidas: string[] = [];
            try {
              const r = await voz().transcribir(audio, {
                formato: 'ogg',
                idiomaApp: d.idioma() ?? 'es',
                origen: 'telegram',
                maxSegundos: MAX_SEGUNDOS_NOTA_VOZ,
                senal,
                // La clave sale del almacén (nunca de Telegram) y no vuelve en ningún texto.
                clave: async (id) => {
                  let k: string | null;
                  try {
                    k = await secretos.leer(`ia:${id}`);
                  } catch {
                    throw new ErrorWolf(
                      'ia.clave_ilegible',
                      'No se pudo leer la clave del proveedor.',
                    );
                  }
                  if (k) leidas.push(k);
                  return k;
                },
              });
              return leidas.reduce((t, k) => (esClaveCorta(k) ? t : quitarClave(t, k)), r.texto);
            } catch (e) {
              // Ni la clave ni el texto del proveedor: solo el código del error.
              throw new ErrorWolf(
                esErrorWolf(e) ? e.codigo : 'voz.sin_texto',
                'No se pudo transcribir la nota de voz.',
              );
            }
          },
        }
      : {}),
    textoAviso: (a) => {
      const t = textoAviso(d.idioma(), a);
      return { titulo: t.titulo, cuerpo: t.cuerpo };
    },
    alCambiar: (e) => n.eventos.emit('telegram:estado', e),
    ...(d.fetch ? { fetch: d.fetch } : {}),
    ...(d.ahora ? { ahora: d.ahora } : {}),
    ...(d.esperar ? { esperar: d.esperar } : {}),
  });
}
