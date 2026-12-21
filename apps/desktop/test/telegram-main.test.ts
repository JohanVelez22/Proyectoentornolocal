import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AlmacenUsoIa,
  AsistenteLobo,
  ConfigSchema,
  enviarCorreo as enviarCorreoReal,
  Rutas,
  trocearManual,
  type DepsLobo,
  type IdiomaUi,
  type ServicioTelegram,
} from '@pel/core';
import { AlmacenSecretos, type CifradoSeguro } from '../src/main/secretos';
import { crearTelegram } from '../src/main/telegram';
import { textosTelegram, IDIOMAS_TEXTOS_TELEGRAM } from '../src/shared/textosTelegram';
import { TelegramFalso, TOKEN_PRUEBA, hasta } from '../../../packages/core/test/telegram-falso';
import { decodificarOggOpus, wavDePcm } from '../../../packages/core/src/voz/oggOpus';

const CLAVE_NUBE = 'sk-clave-de-la-nube-CENTINELA-0123456789';

const cifrado: CifradoSeguro = {
  isEncryptionAvailable: () => true,
  encryptString: (t) => Buffer.from(t, 'utf8').reverse(),
  decryptString: (b) => Buffer.from(b).reverse().toString('utf8'),
};

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), 'pel-tg-main-'));
});
let usosPendientes: AlmacenUsoIa[] = [];
afterEach(async () => {
  // El historial de uso se guarda en segundo plano: se espera antes de borrar la carpeta.
  await Promise.all(usosPendientes.map((u) => u.vaciar()));
  usosPendientes = [];
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

interface Montaje {
  tg: TelegramFalso;
  svc: ServicioTelegram;
  secretos: AlmacenSecretos;
  proveedor: { llamadas: { url: string; cuerpo: string }[]; texto: string };
  servicios: { iniciados: string[]; detenidos: string[] };
  eventos: unknown[];
  idioma: { v: IdiomaUi };
  uso: AlmacenUsoIa;
}

function montar(
  proveedores: unknown[] = [],
  enviarCorreo?: typeof enviarCorreoReal,
  extraNucleo: Record<string, unknown> = {},
): Montaje {
  const rutas = new Rutas(path.join(dir, 'datos'));
  mkdirSync(rutas.secretos(), { recursive: true });
  const secretos = new AlmacenSecretos(rutas.secretos(), null, cifrado);
  const tg = new TelegramFalso();
  const proveedor = {
    llamadas: [] as { url: string; cuerpo: string }[],
    texto: 'Pulse «Nueva base».',
  };
  const config = ConfigSchema.parse({ ia: { proveedores } });
  const uso = new AlmacenUsoIa({ archivo: path.join(dir, 'uso-ia.json') });
  usosPendientes.push(uso);
  const depsLobo: DepsLobo = {
    uso,
    proveedores: async () => config.ia.proveedores,
    manual: () =>
      trocearManual([
        {
          id: '05-bases-de-datos',
          texto: '# 05 · Bases de datos\n\n## Crear una base\n\nPulse «Nueva base».',
        },
      ]),
    estado: async () => ({ version: '0.1.0', servicios: [], proyectos: [], basesCantidad: 0 }),
    modelosLocales: async () => ['llama3.2:latest'],
    puertoOllama: () => 11434,
    fetch: async (url, init) => {
      proveedor.llamadas.push({ url, cuerpo: String(init.body) });
      const cuerpo = url.includes('11434')
        ? { message: { content: proveedor.texto } }
        : { choices: [{ message: { content: proveedor.texto } }] };
      return new Response(JSON.stringify(cuerpo), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    },
  };
  const servicios = { iniciados: [] as string[], detenidos: [] as string[] };
  const eventos: unknown[] = [];
  const idioma = { v: 'es' as IdiomaUi };
  const svc = crearTelegram({
    nucleo: {
      rutas,
      servicios: {
        estados: async () => [
          {
            id: 'nginx',
            nombre: 'Nginx',
            categoria: 'web',
            version: '1.27',
            estado: 'encendido',
            puertos: [80],
            pid: 1,
          },
          {
            id: 'mysql',
            nombre: 'MySQL',
            categoria: 'bd',
            version: '8.4',
            estado: 'apagado',
            puertos: [],
            pid: null,
          },
        ],
        iniciar: async (id: string) => void servicios.iniciados.push(id),
        detener: async (id: string) => void servicios.detenidos.push(id),
      },
      eventos: { emit: (_n: string, e: unknown) => void eventos.push(e) },
      procesos: { estadosServicio: async () => [], detener: async () => undefined },
      smtp: {
        proveedor: async (id: string) => ({
          id,
          nombre: 'Brevo',
          host: 'smtp-relay.brevo.com',
          puerto: 587,
          seguridad: 'starttls',
          usuario: 'yo',
        }),
      },
      ...extraNucleo,
    } as never,
    ...(enviarCorreo ? { enviarCorreo } : {}),
    secretos,
    lobo: () => new AsistenteLobo(depsLobo),
    idioma: () => idioma.v,
    fetch: tg.fetch,
    esperar: () => Promise.resolve(),
  });
  return { tg, svc, secretos, proveedor, servicios, eventos, idioma, uso };
}

async function vincular(m: Montaje): Promise<void> {
  await m.svc.guardarToken(TOKEN_PRUEBA);
  m.tg.escribir(55, '/start', { nombre: 'Ana', usuario: 'ana' });
  await hasta(() => m.tg.enviados().length === 1);
  await m.svc.aprobarChat(55, true);
  await hasta(() => m.tg.enviados().length === 2);
}

describe('Telegram en el proceso principal: token cifrado', () => {
  it('el token se guarda cifrado en el almacén y nunca en config, registro ni eventos', async () => {
    const m = montar();
    await vincular(m);
    m.tg.escribir(55, `por favor guarda ${TOKEN_PRUEBA}`);
    await hasta(() => m.tg.enviados().length === 3);
    await m.svc.detener();
    const rutas = new Rutas(path.join(dir, 'datos'));
    const bin = readFileSync(path.join(rutas.secretos(), 'telegram.bin'));
    expect(bin.toString('utf8')).not.toContain(TOKEN_PRUEBA);
    expect(Buffer.from(bin).reverse().toString('utf8')).toBe(TOKEN_PRUEBA);
    for (const f of [rutas.telegram(), rutas.telegramRegistro()]) {
      expect(readFileSync(f, 'utf8')).not.toContain('AAHk3j');
    }
    expect(JSON.stringify(m.eventos)).not.toContain('AAHk3j');
    // todo el árbol de datos: ni un archivo (salvo el cifrado) lleva el token en claro
    const recorrer = (d: string): string[] =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? recorrer(path.join(d, e.name)) : [path.join(d, e.name)],
      );
    for (const f of recorrer(path.join(dir, 'datos'))) {
      if (f.endsWith('telegram.bin')) continue;
      expect(readFileSync(f, 'utf8'), f).not.toContain('AAHk3j');
    }
  });

  it('el estado que ve la ventana solo trae los cuatro últimos caracteres', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    const e = await m.svc.estado();
    expect(e.token).toEqual({ configurada: true, final: TOKEN_PRUEBA.slice(-4) });
    expect(JSON.stringify(e)).not.toContain(TOKEN_PRUEBA);
    expect(JSON.stringify(e)).not.toContain('AAHk3j');
    await m.svc.detener();
  });

  it('el almacén rechaza un valor que no tiene forma de token de Telegram', async () => {
    const m = montar();
    await expect(m.secretos.guardar('telegram', 'hola mundo')).rejects.toThrow(/formato/);
    await expect(m.secretos.guardar('telegram', `${TOKEN_PRUEBA}\n`)).resolves.toBeUndefined();
  });

  it('un token mal puesto no se guarda y su texto no aparece en el error', async () => {
    const m = montar();
    const mal = `${TOKEN_PRUEBA}X Y`;
    const e = await m.svc.guardarToken(mal).catch((x: Error) => x);
    expect(e).toBeInstanceOf(Error);
    expect(String((e as Error).message)).not.toContain('AAHk3j');
    expect(await m.secretos.leer('telegram')).toBeNull();
  });
});

describe('Telegram en el proceso principal: órdenes y asistente', () => {
  it('/estado habla con los servicios reales del núcleo y /apagar pide el PIN, que se borra', async () => {
    const m = montar();
    // PIN con el scrypt real (N = 2^17) y la acción activada desde la app.
    await m.svc.crearPin('48151623');
    await m.svc.configurarAcciones({ apagar: true }, '48151623');
    await vincular(m);
    m.tg.escribir(55, '/estado');
    await hasta(() => m.tg.enviados().length === 3);
    expect(m.tg.enviados()[2]!.texto).toBe(
      'Estado de los servicios:\n• Nginx: encendido\n• MySQL: apagado',
    );
    m.tg.escribir(55, '/apagar nginx');
    await hasta(() => m.tg.enviados().length === 4);
    expect(m.tg.enviados()[3]!.texto).toContain('¿Apagar Nginx?');
    expect(m.tg.enviados()[3]!.botones).toEqual([]);
    expect(m.servicios.detenidos).toEqual([]);
    m.tg.escribir(55, '48151623');
    await hasta(() => m.servicios.detenidos.length === 1, 10_000);
    expect(m.servicios.detenidos).toEqual(['nginx']);
    expect(m.tg.borrados()).toHaveLength(1);
    await m.svc.detener();
    const seg = readFileSync(new Rutas(path.join(dir, 'datos')).telegramSeguridad(), 'utf8');
    expect(seg).not.toContain('48151623');
  }, 20_000);

  it('el código de recuperación sale por el SMTP de Correo con la clave del almacén, nunca por Telegram', async () => {
    const enviados: { para: string; asunto: string; texto: string; clave: string }[] = [];
    const m = montar([], async (p, clave, para, msg) => {
      enviados.push({ para, asunto: msg.asunto, texto: msg.texto, clave });
      expect(p.id).toBe('brevo');
      return { ok: true, idMensaje: '1' };
    });
    await m.secretos.guardar('smtp:brevo', 'clave-smtp-CENTINELA');
    await vincular(m);
    await m.svc.solicitarVinculoCorreo({
      direccion: 'yo@ejemplo.com',
      proveedor: 'brevo',
      confirmado: true,
    });
    expect(enviados).toHaveLength(1);
    expect(enviados[0]!.clave).toBe('clave-smtp-CENTINELA');
    expect(enviados[0]!.asunto).toBe('Código de seguridad de WolfCore Dev');
    const codigo = /(\d{8})/.exec(enviados[0]!.texto)![1]!;
    expect(JSON.stringify(m.tg.llamadas)).not.toContain(codigo);
    expect(JSON.stringify(m.eventos)).not.toContain(codigo);
    await m.svc.confirmarVinculoCorreo(codigo);
    expect((await m.svc.estado()).seguridad.correo?.direccion).toBe('yo@ejemplo.com');
    await m.svc.detener();
    // Un envío fallido no filtra la clave ni el texto del servidor.
    const m2 = montar([], async () => ({ ok: false, codigo: 'correo.auth' }));
    // M1: con el correo ya vinculado, cambiarlo exige autorización; sin ella no se envía nada.
    const sinAut = (await m2.svc
      .solicitarVinculoCorreo({
        direccion: 'otro@ejemplo.com',
        proveedor: 'brevo',
        confirmado: true,
      })
      .catch((x: unknown) => x)) as { codigo: string };
    expect(sinAut.codigo).toBe('telegram.autorizacion_requerida');
    // El código de autorización va al correo ACTUAL por el mismo SMTP, que aquí falla.
    const e = (await m2.svc.solicitarCodigoCorreoActual().catch((x: unknown) => x)) as {
      codigo: string;
      datos: unknown;
      message: string;
    };
    expect(e.codigo).toBe('telegram.correo_envio');
    expect(e.datos).toEqual({ motivo: 'correo.auth' });
    expect(e.message).not.toContain('CENTINELA');
    await m2.svc.detener();
  });

  it('el texto se contesta en el idioma de la interfaz', async () => {
    const m = montar();
    await vincular(m);
    m.idioma.v = 'en';
    m.tg.escribir(55, '/ayuda');
    await hasta(() => m.tg.enviados().length === 3);
    expect(m.tg.enviados()[2]!.texto).toBe(textosTelegram('en').ayuda);
    await m.svc.detener();
  });

  it('una pregunta pasa por Zen-Pas: con un secreto no se envía a ningún modelo', async () => {
    const m = montar();
    await vincular(m);
    m.tg.escribir(55, 'Mi clave es sk-abcdefghijklmnopqrstuvwxyz0123456789 ¿la guardas?');
    await hasta(() => m.tg.enviados().length === 3);
    expect(m.tg.enviados()[2]!.texto).toBe(textosTelegram('es').datosSensibles);
    expect(m.proveedor.llamadas).toEqual([]);
    await m.svc.detener();
  });

  it('una pregunta del manual llega al modelo local y la respuesta vuelve en texto plano', async () => {
    const m = montar();
    await vincular(m);
    m.tg.escribir(55, '¿Cómo creo una base de datos?');
    await hasta(() => m.tg.enviados().length === 3);
    expect(m.proveedor.llamadas).toHaveLength(1);
    expect(m.proveedor.llamadas[0]!.url).toBe('http://127.0.0.1:11434/api/chat');
    expect(m.tg.enviados()[2]!.texto).toBe('Pulse «Nueva base».');
    await m.svc.detener();
  });

  it('la pregunta se anota en el historial de uso de IA con origen «telegram» y sin su texto (G2i)', async () => {
    const m = montar();
    await vincular(m);
    m.tg.escribir(55, '¿Cómo creo una base de datos?');
    await hasta(() => m.tg.enviados().length === 3);
    await vi.waitFor(async () => expect((await m.uso.entradas()).length).toBe(1));
    const [e] = await m.uso.entradas();
    expect(e).toMatchObject({ origen: 'telegram', local: true, ok: true });
    expect(JSON.stringify(e)).not.toContain('base de datos');
    await m.svc.detener();
  });

  it('B6: con un modelo en la nube el chat no puede aceptar; aceptado en la app, sale la pregunta con su clave del almacén', async () => {
    const m = montar([
      { id: 'nube', tipo: 'openai', nombre: 'Nube', urlBase: null, modelo: 'gpt-x' },
    ]);
    await m.secretos.guardar('ia:nube', CLAVE_NUBE);
    await vincular(m);
    await m.svc.configurar({ proveedorIa: 'nube' });
    m.tg.escribir(55, '¿Cómo creo una base de datos?');
    await hasta(() => m.tg.enviados().length === 3);
    expect(m.tg.enviados()[2]!.texto).toBe(textosTelegram('es').nubeEnApp);
    expect(m.tg.enviados()[2]!.botones).toEqual([]);
    expect(m.proveedor.llamadas).toEqual([]);
    // Solo la app (configurar, tras su diálogo) da el permiso.
    await m.svc.configurar({ nubeAceptada: true });
    m.tg.escribir(55, '¿Cómo creo una base de datos?');
    await hasta(() => m.tg.enviados().length === 4);
    expect(m.proveedor.llamadas).toHaveLength(1);
    expect(m.tg.enviados()[3]!.texto).toBe('Pulse «Nueva base».');
    // la clave nunca viaja a Telegram ni al registro
    expect(JSON.stringify(m.tg.llamadas)).not.toContain(CLAVE_NUBE);
    expect(JSON.stringify(m.svc.registro())).not.toContain(CLAVE_NUBE);
    await m.svc.detener();
  });

  it('si el modelo repite la clave en su respuesta, no sale hacia Telegram', async () => {
    const m = montar([
      { id: 'nube', tipo: 'openai', nombre: 'Nube', urlBase: null, modelo: 'gpt-x' },
    ]);
    await m.secretos.guardar('ia:nube', CLAVE_NUBE);
    m.proveedor.texto = `Su clave es ${CLAVE_NUBE}`;
    await vincular(m);
    await m.svc.configurar({ proveedorIa: 'nube', nubeAceptada: true });
    m.tg.escribir(55, '¿Cómo creo una base de datos?');
    await hasta(() => m.tg.enviados().length === 3);
    expect(JSON.stringify(m.tg.llamadas)).not.toContain(CLAVE_NUBE);
    await m.svc.detener();
  });
});

describe('Telegram en el proceso principal: respuesta con voz (Q9)', () => {
  it('sintetiza en local con la voz de IA › Voz (Nucleo.vozSintetizarWav) y envía OGG/Opus solo al chat vinculado', async () => {
    const pedidas: { texto: string; voz: string; velocidad: number }[] = [];
    const pcm = new Int16Array(22_050);
    for (let i = 0; i < pcm.length; i++) pcm[i] = Math.round(4000 * Math.sin(i / 9));
    const m = montar([], undefined, {
      vozSintetizarWav: async (texto: string, voz: string, velocidad: number) => {
        pedidas.push({ texto, voz, velocidad });
        return Buffer.from(wavDePcm(pcm, 22_050));
      },
    });
    await vincular(m);
    await m.svc.configurar({ respuestaVoz: 'siempre', vozRespuesta: 'es_ES-davefx-medium' });
    m.tg.escribir(55, '¿Cómo creo una base de datos?');
    await hasta(() => m.tg.voces().length === 1);
    expect(pedidas).toEqual([
      { texto: 'Pulse «Nueva base».', voz: 'es_ES-davefx-medium', velocidad: 1 },
    ]);
    const v = m.tg.voces()[0]!;
    expect(v.chat).toBe(55);
    const ogg = new Uint8Array(await v.archivo.arrayBuffer());
    expect((await decodificarOggOpus(ogg, { maxSegundos: 10 })).length).toBeGreaterThan(15_000);
    // El texto también se envía.
    expect(m.tg.enviados().some((e) => e.texto === 'Pulse «Nueva base».')).toBe(true);
    await m.svc.detener();
  });

  it('la síntesis lleva la señal de Telegram: al desvincular el chat se corta en el acto', async () => {
    const senales: (AbortSignal | undefined)[] = [];
    const m = montar([], undefined, {
      vozSintetizarWav: (_t: string, _v: string, _vel: number, senal?: AbortSignal) => {
        senales.push(senal);
        // Como el motor real: solo termina si se cancela su señal (si no, hasta su plazo).
        return new Promise<Buffer>((_r, rechazar) => {
          senal?.addEventListener('abort', () => rechazar(new Error('cancelada')), { once: true });
        });
      },
    });
    await vincular(m);
    await m.svc.configurar({ respuestaVoz: 'siempre', vozRespuesta: 'es_ES-davefx-medium' });
    m.tg.escribir(55, '¿Cómo creo una base de datos?');
    await hasta(() => senales.length === 1);
    expect(senales[0]).toBeInstanceOf(AbortSignal);
    expect(senales[0]!.aborted).toBe(false);
    await m.svc.desvincular(true);
    expect(senales[0]!.aborted).toBe(true);
    await m.svc.detener();
  });
});

describe('textos del bot', () => {
  it('los 16 idiomas tienen todas las claves y conservan los marcadores', () => {
    const base = textosTelegram('es');
    const marcadores = (t: string): string[] => (t.match(/\{\w+\}/g) ?? []).sort();
    expect(IDIOMAS_TEXTOS_TELEGRAM).toHaveLength(16);
    for (const id of IDIOMAS_TEXTOS_TELEGRAM) {
      const t = textosTelegram(id);
      expect(Object.keys(t).sort(), id).toEqual(Object.keys(base).sort());
      expect(Object.keys(t.estados).sort(), id).toEqual(Object.keys(base.estados).sort());
      for (const [k, v] of Object.entries(t)) {
        if (typeof v === 'string') {
          expect(v.trim(), `${id}.${k}`).not.toBe('');
          expect(marcadores(v), `${id}.${k}`).toEqual(marcadores(base[k as 'ayuda']));
        }
      }
      // las órdenes no se traducen: la ayuda las nombra tal cual
      for (const o of ['/estado', '/encender', '/apagar', '/ayuda']) {
        expect(t.ayuda, id).toContain(o);
      }
    }
  });

  it('un idioma sin textos propios cae al inglés', () => {
    expect(textosTelegram('vi')).toBe(textosTelegram('en'));
    expect(textosTelegram(null)).toBe(textosTelegram('en'));
  });
});
