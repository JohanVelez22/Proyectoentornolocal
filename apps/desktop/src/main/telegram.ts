import { statfs } from 'node:fs/promises';
import {
  enviarCorreo,
  ErrorWolf,
  MAX_BYTES_AUDIO_TELEGRAM,
  MAX_SEGUNDOS_NOTA_VOZ,
  separarIdSupervisor,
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
import { textosCorreoTelegram, textosTelegram } from '../shared/textosTelegram';
import { textosP4Main } from '../shared/textosP4';
import type { AlmacenSecretos } from './secretos';

export interface DepsTelegramMain {
  nucleo: Pick<Nucleo, 'rutas' | 'servicios' | 'eventos' | 'procesos' | 'smtp'> &
    Partial<Pick<Nucleo, 'vozSintetizarWav' | 'agendaParaTelegram'>>;
  secretos: Pick<AlmacenSecretos, 'leer' | 'guardar' | 'borrar' | 'estado'>;
  /** El asistente (Zen-Pas): sus reglas, su guardia de secretos y su aviso de nube. */
  lobo: () => AsistenteLobo;
  idioma: () => IdiomaUi | null;
  /** G4: el dictado por voz (las notas de voz se transcriben con la misma vía que el micrófono). */
  dictado?: () => ServicioDictado;
  /** Solo las pruebas lo sustituyen. */
  fetch?: FetchTelegram;
  /** P9b: envío del correo (pruebas: uno falso; nunca un SMTP real). */
  enviarCorreo?: typeof enviarCorreo;
  ahora?: () => number;
  esperar?: (ms: number, senal: AbortSignal) => Promise<void>;
}

/**
 * Lo que Telegram puede pedirle al equipo: listar, encender, apagar y reiniciar servicios, ver y
 * detener procesos de proyecto y el espacio del disco de los datos. Nada más.
 */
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
    procesos: async () =>
      (await n.procesos.estadosServicio()).map((p) => ({
        id: p.id,
        nombre: p.nombre,
        estado: p.estado,
      })),
    // El id ya se comparó con la lista real; aquí solo se separa en proyecto y proceso.
    detenerProceso: async (id) => {
      const partes = separarIdSupervisor(id);
      if (!partes) {
        throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: proceso', {
          campo: 'proceso',
        });
      }
      await n.procesos.detener(partes.sitioId, partes.procesoId);
    },
    disco: async () => {
      const s = await statfs(n.rutas.base);
      return { libre: s.bavail * s.bsize, total: s.blocks * s.bsize };
    },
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
    archivoSeguridad: n.rutas.telegramSeguridad(),
    // El código de recuperación sale por el SMTP de Correo (clave cifrada en el almacén, TLS
    // obligatorio). Ni el código ni la clave se escriben en ningún registro ni error.
    enviarCodigo: async ({ para, proveedor, codigo, proposito }) => {
      const p = await n.smtp.proveedor(proveedor);
      let clave: string | null;
      try {
        clave = await secretos.leer(`smtp:${proveedor}`);
      } catch {
        clave = null;
      }
      if (!clave) {
        throw new ErrorWolf('telegram.correo_envio', 'El proveedor de correo no tiene clave.', {
          motivo: 'correo.sin_clave',
        });
      }
      const t = textosCorreoTelegram(d.idioma());
      const r = await (d.enviarCorreo ?? enviarCorreo)(p, clave, para, {
        asunto: t.asunto,
        texto: (proposito === 'vincular' ? t.vincular : t.restablecer)
          .split('{codigo}')
          .join(codigo),
      });
      if (!r.ok) {
        throw new ErrorWolf('telegram.correo_envio', 'No se pudo enviar el correo.', {
          motivo: r.codigo,
        });
      }
    },
    leerToken: () => secretos.leer('telegram'),
    guardarToken: (t) => secretos.guardar('telegram', t),
    borrarToken: () => secretos.borrar('telegram'),
    estadoToken: () => secretos.estado('telegram'),
    textos: () => textosTelegram(d.idioma()),
    // P4b: la Agenda por órdenes cerradas (/agenda, /recordar…). Crear, cambiar o borrar piden PIN.
    ...(n.agendaParaTelegram
      ? { agenda: n.agendaParaTelegram(), textosAgenda: () => textosP4Main(d.idioma()).agenda }
      : {}),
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
          transcribir: async (
            audio: Uint8Array,
            senal: AbortSignal,
            permiso: { permitirNube: boolean },
          ) => {
            const voz = d.dictado!;
            const leidas: string[] = [];
            try {
              const r = await voz().transcribir(audio, {
                formato: 'ogg',
                idiomaApp: d.idioma() ?? 'es',
                origen: 'telegram',
                maxSegundos: MAX_SEGUNDOS_NOTA_VOZ,
                // Telegram ya comprobó el tamaño con sus metadatos antes de descargar (20 MB).
                maxBytes: MAX_BYTES_AUDIO_TELEGRAM,
                senal,
                // Sin la nube aceptada en Telegram › Modelo (o con un PIN pendiente), solo local.
                soloLocal: permiso?.permitirNube !== true,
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
    // Q9: respuesta con voz, en local con la voz neuronal elegida en IA › Voz (sherpa-onnx). El
    // texto no sale del equipo; el WAV se codifica a OGG/Opus en el servicio y se envía al chat.
    ...(n.vozSintetizarWav
      ? {
          sintetizarVoz: async (texto: string, voz: string, senal: AbortSignal) => {
            if (senal.aborted) throw new ErrorWolf('herramientas.voz_cancelada', 'Cancelado.');
            // Con su señal: al desvincular o parar, se mata el proceso de voz en el acto; y el
            // «Parar» de la ventana (vozCancelar) ya no corta esta síntesis.
            const wav = await n.vozSintetizarWav!.call(n, texto, voz, 1, senal);
            if (senal.aborted) throw new ErrorWolf('herramientas.voz_cancelada', 'Cancelado.');
            return new Uint8Array(wav.buffer, wav.byteOffset, wav.byteLength);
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
