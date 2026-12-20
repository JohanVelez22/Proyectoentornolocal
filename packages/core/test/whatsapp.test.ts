import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Aviso } from '../src/avisos/avisos';
import {
  ClienteWhatsApp,
  errorDeMeta,
  parametroPlantilla,
  validarTelefono,
  type FetchWhatsApp,
} from '../src/whatsapp/cliente';
import {
  MAX_AVISOS_HORA_WHATSAPP,
  ServicioWhatsApp,
  leerConfigWhatsApp,
} from '../src/whatsapp/servicio';

/** P11: avisos por WhatsApp con la API oficial de Meta. Sin red: `fetch` es un doble. */

const TOKEN = `EAA${'x'.repeat(60)}`;
const ID_NUMERO = '106540352242922';
const ID_CUENTA = '102290129340398';

let carpeta = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'whatsapp-'));
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

interface Llamada {
  url: string;
  metodo: string;
  cabeceras: Record<string, string>;
  cuerpo: Record<string, unknown> | null;
}

function montar() {
  const m = {
    llamadas: [] as Llamada[],
    token: null as string | null,
    reloj: { t: 1_800_000_000_000 },
    respuesta: null as { status: number; cuerpo: unknown } | null,
    plantillas: [
      { name: 'wolfcore_aviso', language: 'es', status: 'APPROVED', category: 'UTILITY' },
    ],
    cambios: 0,
    s: null as unknown as ServicioWhatsApp,
    archivo: path.join(carpeta, 'etc', 'whatsapp.json'),
  };
  const fetchDoble: FetchWhatsApp = (url, init) => {
    m.llamadas.push({
      url,
      metodo: init.method,
      cabeceras: init.headers,
      cuerpo:
        typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : null,
    });
    const r = m.respuesta ?? {
      status: 200,
      cuerpo: url.includes('message_templates')
        ? { data: m.plantillas }
        : init.method === 'GET'
          ? { display_phone_number: '+1 555 010 0000', verified_name: 'Mi empresa' }
          : { messages: [{ id: 'wamid.x' }] },
    };
    return Promise.resolve({ status: r.status, json: () => Promise.resolve(r.cuerpo) });
  };
  m.s = new ServicioWhatsApp({
    archivoConfig: m.archivo,
    leerToken: () => Promise.resolve(m.token),
    guardarToken: (t) => {
      m.token = t;
      return Promise.resolve();
    },
    borrarToken: () => {
      m.token = null;
      return Promise.resolve();
    },
    estadoToken: () =>
      Promise.resolve({ configurada: m.token !== null, final: m.token?.slice(-4) ?? null }),
    textoAviso: (a) => ({
      titulo: `Aviso ${a.tipo}`,
      cuerpo: String(a.datos['detalle'] ?? 'detalle'),
    }),
    alCambiar: () => void m.cambios++,
    fetch: fetchDoble,
    ahora: () => m.reloj.t,
  });
  return m;
}

const aviso = (o: Partial<Aviso> = {}): Aviso =>
  ({
    id: 'a1',
    fecha: '2026-12-14T10:00:00Z',
    nivel: 'aviso',
    tipo: 'servicio-caido',
    codigo: 'avisos.servicio_caido',
    datos: { fuente: 'nginx' },
    leido: false,
    ...o,
  }) as Aviso;

async function listo(m: ReturnType<typeof montar>): Promise<void> {
  await m.s.configurar({ idNumero: ID_NUMERO, idCuenta: ID_CUENTA, destino: '+57 300 123 4567' });
  await m.s.guardarToken(TOKEN);
  await m.s.configurar({ activo: true });
  m.llamadas.length = 0;
}

describe('cliente de WhatsApp Cloud API', () => {
  it('el token va solo en la cabecera, contra graph.facebook.com y con la versión fijada', async () => {
    const m = montar();
    await listo(m);
    await m.s.comprobar();
    for (const l of m.llamadas) {
      expect(l.url.startsWith('https://graph.facebook.com/v25.0/')).toBe(true);
      expect(l.url).not.toContain(TOKEN);
      expect(l.cabeceras['Authorization']).toBe(`Bearer ${TOKEN}`);
    }
    expect(m.llamadas.map((l) => l.url.split('/v25.0/')[1])).toEqual([
      `${ID_NUMERO}?fields=display_phone_number,verified_name`,
      `${ID_CUENTA}/message_templates?fields=name,language,status,category&limit=200`,
    ]);
  });

  it('una plantilla se envía con el cuerpo que pide Meta y las variables en una línea', async () => {
    const llamadas: Llamada[] = [];
    const c = new ClienteWhatsApp(TOKEN, {
      fetch: (url, init) => {
        llamadas.push({
          url,
          metodo: init.method,
          cabeceras: init.headers,
          cuerpo: JSON.parse(init.body as string),
        });
        return Promise.resolve({ status: 200, json: () => Promise.resolve({}) });
      },
    });
    await c.enviarPlantilla(ID_NUMERO, '573001234567', { nombre: 'wolfcore_aviso', idioma: 'es' }, [
      'Servicio caído',
      'Nginx se detuvo\n\tcon código 1      aquí',
    ]);
    expect(llamadas[0]).toMatchObject({
      metodo: 'POST',
      url: `https://graph.facebook.com/v25.0/${ID_NUMERO}/messages`,
    });
    expect(llamadas[0]!.cuerpo).toEqual({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: '573001234567',
      type: 'template',
      template: {
        name: 'wolfcore_aviso',
        language: { code: 'es' },
        components: [
          {
            type: 'body',
            parameters: [
              { type: 'text', text: 'Servicio caído' },
              { type: 'text', text: 'Nginx se detuvo con código 1 aquí' },
            ],
          },
        ],
      },
    });
  });

  it('el plazo cubre también la lectura del cuerpo: una respuesta a medias no deja esperando', async () => {
    const c = new ClienteWhatsApp(TOKEN, {
      plazoMs: 30,
      fetch: async () => ({ status: 200, json: () => new Promise<unknown>(() => undefined) }),
    });
    await expect(c.numero(ID_NUMERO)).rejects.toMatchObject({ codigo: 'whatsapp.sin_red' });
  }, 5_000);

  it('valida identificadores, teléfono, plantilla y versión antes de llamar', async () => {
    const c = new ClienteWhatsApp(TOKEN, {
      fetch: () => Promise.reject(new Error('no debe llamar')),
    });
    await expect(c.numero('../me')).rejects.toMatchObject({
      codigo: 'whatsapp.argumento_invalido',
    });
    await expect(
      c.enviarPlantilla(ID_NUMERO, 'abc', { nombre: 'hello_world', idioma: 'en_US' }),
    ).rejects.toMatchObject({ codigo: 'whatsapp.argumento_invalido' });
    await expect(
      c.enviarPlantilla(ID_NUMERO, '573001234567', { nombre: 'Con Espacios', idioma: 'es' }),
    ).rejects.toMatchObject({ codigo: 'whatsapp.argumento_invalido' });
    expect(() => new ClienteWhatsApp('corto')).toThrow(/formato/);
    expect(() => new ClienteWhatsApp(TOKEN, { version: 'v25.0/../x' })).toThrow();
    expect(validarTelefono('+57 (300) 123-4567')).toBe('573001234567');
    expect(parametroPlantilla('')).toBe('-');
    expect(parametroPlantilla('x'.repeat(900)).length).toBe(400);
  });

  it('los errores de Meta salen con un código estable y sin el token ni el mensaje original', () => {
    const de = (code: number, estado = 400): string =>
      errorDeMeta(estado, { error: { code, message: `Bearer ${TOKEN}` } }).codigo;
    expect(de(190, 401)).toBe('whatsapp.token_rechazado');
    expect(de(10)).toBe('whatsapp.sin_permiso');
    expect(de(200)).toBe('whatsapp.sin_permiso');
    expect(de(131030)).toBe('whatsapp.destino_no_permitido');
    expect(de(132001)).toBe('whatsapp.plantilla');
    expect(de(132000)).toBe('whatsapp.plantilla');
    expect(de(130429)).toBe('whatsapp.limite');
    expect(de(131056)).toBe('whatsapp.limite');
    expect(de(131026)).toBe('whatsapp.no_entregable');
    expect(de(131042)).toBe('whatsapp.pago');
    expect(de(100)).toBe('whatsapp.dato_rechazado');
    const raro = errorDeMeta(500, { error: { code: 131000, message: `Bearer ${TOKEN}` } });
    expect(raro).toMatchObject({ codigo: 'whatsapp.fallo', datos: { estado: 131000 } });
    expect(`${raro.message}${JSON.stringify(raro.datos)}`).not.toContain(TOKEN);
  });
});

describe('avisos por WhatsApp', () => {
  it('apagado por omisión: sin configurar no se envía nada', async () => {
    const m = montar();
    expect((await m.s.estado()).config).toMatchObject({
      activo: false,
      idNumero: null,
      version: 'v25.0',
    });
    expect(await m.s.avisar(aviso())).toBe(false);
    expect(m.llamadas).toEqual([]);
    await expect(m.s.configurar({ activo: true })).rejects.toMatchObject({
      codigo: 'whatsapp.incompleto',
    });
  });

  it('el token se comprueba con Meta antes de guardarlo y nunca queda en la configuración', async () => {
    const m = montar();
    await expect(m.s.guardarToken(TOKEN)).rejects.toMatchObject({ codigo: 'whatsapp.incompleto' });
    await m.s.configurar({ idNumero: ID_NUMERO });
    m.respuesta = { status: 401, cuerpo: { error: { code: 190 } } };
    await expect(m.s.guardarToken(TOKEN)).rejects.toMatchObject({
      codigo: 'whatsapp.token_rechazado',
    });
    expect(m.token).toBeNull();
    m.respuesta = null;
    const e = await m.s.guardarToken(` ${TOKEN} `);
    expect(m.token).toBe(TOKEN);
    expect(e.token).toEqual({ configurada: true, final: 'xxxx' });
    expect(e.config.numero).toEqual({ telefono: '+1 555 010 0000', nombre: 'Mi empresa' });
    expect(readFileSync(m.archivo, 'utf8')).not.toContain(TOKEN);
    expect(JSON.stringify(e)).not.toContain(TOKEN);
  });

  it('la prueba exige confirmación, usa hello_world de Meta y deja anotado el resultado', async () => {
    const m = montar();
    await listo(m);
    const ej = { titulo: 'Prueba', cuerpo: 'Funciona' };
    await expect(m.s.probarEnvio('meta', ej, false)).rejects.toMatchObject({
      codigo: 'whatsapp.sin_confirmar',
    });
    await expect(m.s.probarEnvio('meta', ej, 'true' as never)).rejects.toMatchObject({
      codigo: 'whatsapp.sin_confirmar',
    });
    expect(m.llamadas).toEqual([]);
    const e = await m.s.probarEnvio('meta', ej, true);
    expect(m.llamadas[0]!.cuerpo).toMatchObject({
      to: '573001234567',
      template: { name: 'hello_world', language: { code: 'en_US' } },
    });
    expect(e.ultimoEnvio).toMatchObject({ ok: true, codigo: null });
    expect(e.config.probado).toBe(true);
    m.respuesta = { status: 400, cuerpo: { error: { code: 131030 } } };
    await expect(m.s.probarEnvio('avisos', ej, true)).rejects.toMatchObject({
      codigo: 'whatsapp.destino_no_permitido',
    });
    expect((await m.s.estado()).ultimoEnvio).toMatchObject({
      ok: false,
      codigo: 'whatsapp.destino_no_permitido',
    });
  });

  it('reenvía solo los tipos marcados, con la plantilla de avisos y sin secretos', async () => {
    const m = montar();
    await listo(m);
    expect(await m.s.avisar(aviso({ tipo: 'github' }))).toBe(false);
    const clave = 'sk-proj-AbCdEfGh1234567890ZyXwVuTs';
    expect(await m.s.avisar(aviso({ datos: { fuente: 'nginx', detalle: `clave ${clave}` } }))).toBe(
      true,
    );
    expect(m.llamadas).toHaveLength(1);
    const cuerpo = JSON.stringify(m.llamadas[0]!.cuerpo);
    expect(cuerpo).toContain('wolfcore_aviso');
    expect(cuerpo).toContain('Aviso servicio-caido');
    expect(cuerpo).not.toContain(clave);
  });

  it('límite de frecuencia: uno por minuto del mismo origen y diez por hora', async () => {
    const m = montar();
    await listo(m);
    expect(await m.s.avisar(aviso())).toBe(true);
    expect(await m.s.avisar(aviso())).toBe(false);
    for (let i = 0; i < MAX_AVISOS_HORA_WHATSAPP + 3; i++) {
      await m.s.avisar(aviso({ datos: { fuente: `s${i}` } }));
    }
    expect(m.llamadas).toHaveLength(MAX_AVISOS_HORA_WHATSAPP);
    expect((await m.s.estado()).omitidos).toBe(4);
    m.reloj.t += 3_600_001;
    expect(await m.s.avisar(aviso())).toBe(true);
  });

  it('un fallo al avisar no lanza y queda anotado con su código', async () => {
    const m = montar();
    await listo(m);
    m.respuesta = { status: 400, cuerpo: { error: { code: 132001 } } };
    expect(await m.s.avisar(aviso())).toBe(false);
    expect((await m.s.estado()).ultimoEnvio).toMatchObject({
      ok: false,
      codigo: 'whatsapp.plantilla',
    });
  });

  it('«Comprobar» dice si la plantilla está aprobada, en otro idioma o no existe', async () => {
    const m = montar();
    await listo(m);
    expect((await m.s.comprobar()).config.plantillaEstado).toBe('APPROVED');
    m.plantillas = [
      { name: 'wolfcore_aviso', language: 'es_MX', status: 'APPROVED', category: 'UTILITY' },
    ];
    expect((await m.s.comprobar()).config.plantillaEstado).toBe('OTRO_IDIOMA');
    m.plantillas = [];
    expect((await m.s.comprobar()).config.plantillaEstado).toBe('NO_EXISTE');
    // Cambiar la plantilla obliga a volver a comprobarla.
    const e = await m.s.configurar({ plantilla: { nombre: 'otra_plantilla', idioma: 'en_US' } });
    expect(e.config.plantillaEstado).toBeNull();
  });

  it('borrar el token y desvincular exigen confirmación y apagan los avisos', async () => {
    const m = montar();
    await listo(m);
    await expect(m.s.borrarToken(false)).rejects.toMatchObject({
      codigo: 'whatsapp.sin_confirmar',
    });
    await expect(m.s.desvincular(undefined as never)).rejects.toMatchObject({
      codigo: 'whatsapp.sin_confirmar',
    });
    const e = await m.s.borrarToken(true);
    expect(e.config).toMatchObject({ activo: false, idNumero: ID_NUMERO });
    expect(m.token).toBeNull();
    expect((await m.s.desvincular(true)).config.idNumero).toBeNull();
  });

  it('la configuración guardada se relee tras reiniciar y la basura vuelve a lo inicial', async () => {
    const m = montar();
    await listo(m);
    const otra = montar();
    otra.token = TOKEN;
    expect((await otra.s.estado()).config).toMatchObject({ activo: true, destino: '573001234567' });
    const c = leerConfigWhatsApp({
      activo: true,
      idNumero: '../x',
      destino: 7,
      avisos: { github: 'sí' },
      version: 'latest',
    });
    expect(c).toMatchObject({ activo: false, idNumero: null, destino: null, version: 'v25.0' });
    await expect(m.s.configurar({ avisos: { inventado: true } as never })).rejects.toMatchObject({
      codigo: 'whatsapp.argumento_invalido',
    });
  });
});
