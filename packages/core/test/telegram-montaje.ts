import { mkdirSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect } from 'vitest';
import { ErrorWolf } from '../src/errores';
import {
  ServicioTelegram,
  type DepsServicioTelegram,
  type RespuestaAsistenteTelegram,
  type TextosTelegram,
} from '../src/telegram/servicio';
import type { ServicioResumen } from '../src/telegram/ordenes';
import type { Aviso } from '../src/avisos/avisos';
import { hasta, TelegramFalso, TOKEN_PRUEBA } from './telegram-falso';

export const TEXTOS: TextosTelegram = {
  solicitudRecibida: 'SOLICITUD',
  vinculado: 'VINCULADO',
  soloTexto: 'SOLO_TEXTO',
  ayuda: 'AYUDA',
  estadoTitulo: 'ESTADO:',
  estadoVacio: 'SIN_SERVICIOS',
  estados: {
    apagado: 'apagado',
    iniciando: 'iniciando',
    encendido: 'encendido',
    error: 'con error',
    externo: 'externo',
  },
  faltaServicio: 'FALTA_SERVICIO',
  servicioDesconocido: 'DESCONOCIDO {nombre}',
  confirmarEncender: 'ENCENDER {nombre}?',
  confirmarApagar: 'APAGAR {nombre}?',
  si: 'Sí',
  no: 'No',
  caducada: 'CADUCADA',
  cancelada: 'CANCELADA',
  encendidoOk: 'ENCENDIDO {nombre}',
  apagadoOk: 'APAGADO {nombre}',
  accionFallo: 'FALLO {nombre}',
  comandoDesconocido: 'COMANDO_DESCONOCIDO',
  avisoNube: 'AVISO_NUBE',
  preguntaRechazada: 'RECHAZADA',
  datosSensibles: 'DATOS_SENSIBLES',
  errorPregunta: 'ERROR_PREGUNTA',
  sinModelo: 'SIN_MODELO',
  ocupado: 'OCUPADO',
  saludo: 'SALUDO',
  gracias: 'GRACIAS',
  despedida: 'DESPEDIDA',
  avisosOmitidos: 'OMITIDOS {n}',
  escuchado: 'ESCUCHADO {texto}',
  sinDictado: 'SIN_DICTADO',
  dictadoSoloNube: 'DICTADO_SOLO_NUBE',
  notaLarga: 'NOTA_LARGA {segundos}',
  audioVacio: 'AUDIO_VACIO',
  sinVision: 'SIN_VISION',
  fotoInvalida: 'FOTO_INVALIDA',
  preguntaFoto: 'PREGUNTA_FOTO',
};

export interface AsistenteFalso {
  preguntas: {
    pregunta: string;
    proveedorId: string | null;
    confirmadoNube: boolean;
    imagenes?: number;
  }[];
  /** Lo que responde (o lanza) la próxima pregunta. */
  responder: (
    pregunta: string,
    o: { confirmadoNube: boolean; senal: AbortSignal },
  ) => Promise<RespuestaAsistenteTelegram>;
  /** Si es true, un proveedor en la nube exige aceptar antes (como el asistente real). */
  nube: boolean;
}

/** Servicios de mentira: la lista real que Telegram puede ver y los cambios que pidió. */
export interface ServiciosFalsos {
  lista: ServicioResumen[];
  iniciados: string[];
  detenidos: string[];
  fallar: boolean;
}

export const LISTA_SERVICIOS: ServicioResumen[] = [
  { id: 'nginx', nombre: 'Nginx', categoria: 'web', version: '1.27', estado: 'encendido' },
  { id: 'php-8.3', nombre: 'PHP 8.3', categoria: 'php', version: '8.3.1', estado: 'apagado' },
  { id: 'mysql', nombre: 'MySQL', categoria: 'bd', version: '8.4', estado: 'error' },
  { id: 'redis', nombre: 'Redis', categoria: 'bd', version: null, estado: 'apagado' },
  {
    id: 'proy-mi-sitio-web',
    nombre: 'Mi proyecto',
    categoria: 'proyecto',
    version: null,
    estado: 'encendido',
  },
];

export let carpeta = '';

export function usarCarpetaTemporal(): void {
  beforeEach(async () => {
    carpeta = await mkdtemp(path.join(tmpdir(), 'tg-'));
  });
  afterEach(async () => {
    await rm(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  });
}

export interface Montaje {
  tg: TelegramFalso;
  svc: ServicioTelegram;
  secreto: { valor: string | null };
  esperas: number[];
  cambios: number;
  servicios: ServiciosFalsos;
  reloj: { t: number };
  asistente: AsistenteFalso;
}

export function montar(
  extra: Partial<DepsServicioTelegram> = {},
  tg = new TelegramFalso(),
  o: { activo?: boolean } = {},
): Montaje {
  if (o.activo) {
    mkdirSync(path.join(carpeta, 'etc'), { recursive: true });
    writeFileSync(path.join(carpeta, 'etc', 'telegram.json'), JSON.stringify({ activo: true }));
  }
  const secreto = { valor: null as string | null };
  const esperas: number[] = [];
  const m = { cambios: 0 };
  const reloj = { t: 1_000_000 };
  const asistente: AsistenteFalso = {
    preguntas: [],
    nube: false,
    responder: () => Promise.resolve({ estado: 'ok', texto: 'respuesta de Zen-Pas' }),
  };
  const servicios: ServiciosFalsos = {
    lista: LISTA_SERVICIOS.map((x) => ({ ...x })),
    iniciados: [],
    detenidos: [],
    fallar: false,
  };
  const svc = new ServicioTelegram({
    archivoConfig: path.join(carpeta, 'etc', 'telegram.json'),
    archivoRegistro: path.join(carpeta, 'run', 'telegram-registro.json'),
    leerToken: () => Promise.resolve(secreto.valor),
    guardarToken: (t) => {
      secreto.valor = t;
      return Promise.resolve();
    },
    borrarToken: () => {
      secreto.valor = null;
      return Promise.resolve();
    },
    estadoToken: () =>
      Promise.resolve({
        configurada: secreto.valor !== null,
        final: secreto.valor ? secreto.valor.slice(-4) : null,
      }),
    textos: () => TEXTOS,
    servicios: {
      listar: () => Promise.resolve(servicios.lista.map((x) => ({ ...x }))),
      iniciar: (id) => {
        if (servicios.fallar) return Promise.reject(new Error('C:/secreto/ruta falló'));
        servicios.iniciados.push(id);
        return Promise.resolve();
      },
      detener: (id) => {
        if (servicios.fallar) return Promise.reject(new Error('C:/secreto/ruta falló'));
        servicios.detenidos.push(id);
        return Promise.resolve();
      },
    },
    ahora: () => reloj.t,
    monotono: () => reloj.t,
    preguntar: async (pregunta, o) => {
      asistente.preguntas.push({
        pregunta,
        proveedorId: o.proveedorId,
        confirmadoNube: o.confirmadoNube,
        ...(o.imagenes ? { imagenes: o.imagenes.length } : {}),
      });
      if (asistente.nube && !o.confirmadoNube) {
        throw new ErrorWolf('lobo.nube_sin_confirmar', 'Acepte antes el aviso.');
      }
      return asistente.responder(pregunta, o);
    },
    textoAviso: (a) => ({
      titulo: `T:${a.codigo}`,
      cuerpo: `C:${String(a.datos['nombre'] ?? '')}`,
    }),
    fetch: tg.fetch,
    esperar: (ms) => {
      esperas.push(ms);
      return Promise.resolve();
    },
    alCambiar: () => {
      m.cambios += 1;
    },
    ...extra,
  });
  return {
    tg,
    svc,
    secreto,
    esperas,
    servicios,
    reloj,
    asistente,
    get cambios() {
      return m.cambios;
    },
  };
}

export async function fallo(p: Promise<unknown>): Promise<ErrorWolf> {
  try {
    await p;
  } catch (e) {
    expect(e).toBeInstanceOf(ErrorWolf);
    return e as ErrorWolf;
  }
  throw new Error('debía fallar');
}

/** Espera a que el sondeo ya haya procesado la actualización `id` (pidió un offset mayor). */
export const procesado = (m: Montaje, id: number): Promise<void> =>
  hasta(() => m.tg.offsets().some((o) => o > id));

export async function vinculado(m: Montaje, chat = 55): Promise<void> {
  await m.svc.guardarToken(TOKEN_PRUEBA);
  m.tg.escribir(chat, '/start', { nombre: 'Ana', usuario: 'ana' });
  await hasta(() => m.tg.enviados().length === 1);
  await m.svc.aprobarChat(chat, true);
  await hasta(() => m.tg.enviados().length === 2);
}

/** Un aviso de la app con lo mínimo que usa Telegram. */
export function avisoFalso(o: Partial<Aviso> = {}): Aviso {
  return {
    id: 'a1',
    nivel: 'error',
    tipo: 'servicio-caido',
    codigo: 'avisos.servicio_caido',
    datos: { fuente: 'mysql', nombre: 'MySQL' },
    fecha: new Date(0).toISOString(),
    leido: false,
    ...o,
  };
}
