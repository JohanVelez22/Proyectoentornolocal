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
  MAX_COMMITS_CHAT,
  type AsistenteLobo,
  type DepsServicioTelegram,
  type FetchTelegram,
  type IdiomaUi,
  type Nucleo,
  type ProyectosChat,
  type ServiciosTelegram,
  type ServicioDictado,
} from '@pel/core';
import { textoAviso } from '../shared/textosAvisos';
import { textosCorreoTelegram, textosTelegram } from '../shared/textosTelegram';
import { textosProyectosChat } from '../shared/textosProyectosChat';
import { textosP4Main } from '../shared/textosP4';
import type { AlmacenSecretos } from './secretos';

export interface DepsTelegramMain {
  nucleo: Pick<Nucleo, 'rutas' | 'servicios' | 'eventos' | 'procesos' | 'smtp'> &
    Partial<Pick<Nucleo, 'vozSintetizarWav' | 'agendaParaTelegram' | 'sitios' | 'tuneles' | 'git'>>;
  secretos: Pick<AlmacenSecretos, 'leer' | 'guardar' | 'borrar' | 'estado'>;
  /** El asistente (Zen-Pas): sus reglas, su guardia de secretos y su aviso de nube. */
  lobo: () => AsistenteLobo;
  idioma: () => IdiomaUi | null;
  /** G4: el dictado por voz (las notas de voz se transcriben con la misma vía que el micrófono). */
  dictado?: () => ServicioDictado;
  /** La pantalla en PNG o JPEG (la pone `capturaChat.ts`; sin ella, `/captura` dice que no pudo). */
  capturar?: () => Promise<Uint8Array>;
  /** Los avisos de seguridad (PIN, bloqueo) salen también por WhatsApp. */
  avisarOtros?: (texto: string) => Promise<void>;
  hayOtrosAvisos?: () => Promise<boolean>;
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

/** Los proyectos para el chat: lista, Git (solo lectura), enlace público y captura de la pantalla. */
export function proyectosParaChat(
  n: Pick<Nucleo, 'servicios' | 'procesos' | 'sitios'>,
  tuneles: Pick<Nucleo['tuneles'], 'estados' | 'abrir' | 'cerrar'>,
  git: Pick<Nucleo['git'], 'estado' | 'grafo'>,
  capturar?: () => Promise<Uint8Array>,
): ProyectosChat {
  const buscar = async (id: string) => {
    const s = (await n.sitios.listar()).find((x) => x.id === id);
    if (!s) {
      throw new ErrorWolf('telegram.argumento_invalido', 'Argumento no válido: proyecto', {
        campo: 'proyecto',
      });
    }
    return s;
  };
  return {
    lista: async () => {
      const [sitios, servicios, procesos] = await Promise.all([
        n.sitios.listar(),
        n.servicios.estados(),
        n.procesos.estadosServicio(),
      ]);
      const nginx = servicios.some((s) => s.id === 'nginx' && s.estado === 'encendido');
      const enMarcha = new Set(
        procesos
          .filter((p) => p.estado === 'encendido')
          .map((p) => separarIdSupervisor(p.id)?.sitioId),
      );
      const abiertos = new Set(
        tuneles
          .estados()
          .filter((t) => t.estado === 'activo')
          .map((t) => t.sitioId),
      );
      return sitios.map((s) => ({
        id: s.id,
        nombre: s.nombre || s.dominio,
        dominio: s.dominio,
        // Un sitio con procesos (Node, Python…) responde si alguno de ellos está en marcha.
        encendido: nginx && (s.procesos.length === 0 || enMarcha.has(s.id)),
        tunel: abiertos.has(s.id),
      }));
    },
    git: async (id) => {
      const { carpeta } = await buscar(id);
      try {
        const e = await git.estado(carpeta);
        const g = await git.grafo(carpeta, MAX_COMMITS_CHAT);
        return {
          rama: e.rama,
          cambios: e.cambiosLocales,
          adelante: e.adelante,
          atras: e.atras,
          commits: g.commits.map((c) => ({
            asunto: c.asunto,
            autor: c.autor,
            fecha: c.fecha.slice(0, 10),
          })),
        };
      } catch (e) {
        if (esErrorWolf(e) && e.codigo === 'git.no_repositorio') return null;
        throw e;
      }
    },
    abrirTunel: async (id) => {
      // La persona acaba de confirmarlo con su PIN: es su `confirmado`.
      const t = await tuneles.abrir((await buscar(id)).id, { confirmado: true });
      if (t.estado !== 'activo' || !t.url) {
        throw new ErrorWolf('telegram.argumento_invalido', 'El enlace no se abrió.', {
          campo: 'proyecto',
        });
      }
      return t.url;
    },
    cerrarTunel: async (id) => {
      await tuneles.cerrar((await buscar(id)).id);
    },
    captura: () => {
      if (!capturar) throw new ErrorWolf('captura.no_disponible', 'La captura no está disponible.');
      return capturar();
    },
  };
}

type ClavesToken = 'leerToken' | 'guardarToken' | 'borrarToken' | 'estadoToken';

/**
 * Lo que es igual en todos los canales de chat (Telegram y WhatsApp): los textos, la agenda, los
 * servicios, los proyectos, la pregunta a Zen-Pas, el dictado y la voz.
 */
export function depsMensajeria(
  d: Omit<DepsTelegramMain, 'avisarOtros' | 'hayOtrosAvisos'>,
): Omit<DepsServicioTelegram, 'archivoConfig' | 'archivoRegistro' | ClavesToken> {
  const { nucleo: n, secretos } = d;
  return {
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
    ...(n.sitios && n.tuneles && n.git
      ? {
          proyectos: proyectosParaChat(
            { servicios: n.servicios, procesos: n.procesos, sitios: n.sitios },
            n.tuneles,
            n.git,
            d.capturar,
          ),
          textosProyectos: () => textosProyectosChat(d.idioma()),
        }
      : {}),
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
    ...depsMensajeria(d),
    ...(d.avisarOtros ? { avisarOtros: d.avisarOtros } : {}),
    ...(d.hayOtrosAvisos ? { hayOtrosAvisos: d.hayOtrosAvisos } : {}),
    alCambiar: (e) => n.eventos.emit('telegram:estado', e),
    ...(d.fetch ? { fetch: d.fetch } : {}),
    ...(d.ahora ? { ahora: d.ahora } : {}),
    ...(d.esperar ? { esperar: d.esperar } : {}),
  });
}
