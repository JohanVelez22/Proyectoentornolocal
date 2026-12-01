import { createHmac } from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorWolf } from '../src/errores';
import {
  cabeceraSensible,
  curlDe,
  MAX_BYTES_INSPECTOR,
  MAX_CUERPO_INSPECTOR,
  MAX_PETICIONES_INSPECTOR,
  respuestaValida,
  tipoDeCuerpo,
  verificarFirma,
  type PeticionGuardada,
} from '../src/inspector/captura';
import { InspectorHttp, type DepsInspector } from '../src/inspector/inspector';

const vivos: InspectorHttp[] = [];

function crear(extra: Partial<DepsInspector> = {}) {
  const estados: unknown[] = [];
  const llegadas: unknown[] = [];
  const i = new InspectorHttp({
    alEstado: (e) => estados.push(e),
    alPeticion: (r) => llegadas.push(r),
    ...extra,
  });
  vivos.push(i);
  return { i, estados, llegadas };
}

afterEach(async () => {
  for (const i of vivos.splice(0)) await i.cerrar();
});

/** Petición con http de Node (permite cuerpos grandes y cabeceras a mano). */
function pedir(
  url: string,
  o: { metodo?: string; cabeceras?: Record<string, string>; cuerpo?: Buffer | string } = {},
): Promise<{ codigo: number; cuerpo: string; cabeceras: http.IncomingHttpHeaders }> {
  return new Promise((ok, fallo) => {
    const req = http.request(url, { method: o.metodo ?? 'GET', headers: o.cabeceras }, (res) => {
      const trozos: Buffer[] = [];
      res.on('data', (b: Buffer) => trozos.push(b));
      res.on('end', () =>
        ok({
          codigo: res.statusCode ?? 0,
          cuerpo: Buffer.concat(trozos).toString('utf8'),
          cabeceras: res.headers,
        }),
      );
    });
    req.on('error', fallo);
    if (o.cuerpo !== undefined) req.end(o.cuerpo);
    else req.end();
  });
}

describe('InspectorHttp: servidor', () => {
  it('no arranca solo y escucha SOLO en 127.0.0.1', async () => {
    const { i } = crear();
    expect(i.estado().activo).toBe(false);
    const e = await i.iniciar();
    expect(e.activo).toBe(true);
    expect(e.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/h\/[A-Za-z0-9_-]{16}$/);
    const servidor = (i as unknown as { servidor: http.Server }).servidor;
    expect((servidor.address() as AddressInfo).address).toBe('127.0.0.1');
    // Dos encendidos seguidos comparten el mismo servidor.
    expect((await i.iniciar()).url).toBe(e.url);
  });

  it('rechaza puertos no válidos y avisa del ocupado con el error del catálogo', async () => {
    const { i } = crear();
    await expect(i.iniciar({ puerto: 80 })).rejects.toMatchObject({
      codigo: 'inspector.puerto_invalido',
    });
    const ocupante = http.createServer();
    await new Promise<void>((ok) => ocupante.listen(0, '127.0.0.1', ok));
    const puerto = (ocupante.address() as AddressInfo).port;
    try {
      await expect(i.iniciar({ puerto })).rejects.toMatchObject({
        codigo: 'inspector.puerto_ocupado',
        datos: { puerto },
      });
    } finally {
      await new Promise<void>((ok) => ocupante.close(() => ok()));
    }
  });

  it('captura método, ruta, consulta, cabeceras, cuerpo, IP y hora; fuera del cubo da 404', async () => {
    const { i, llegadas } = crear({ ahora: () => 1_700_000_000_000 });
    const { url, puerto } = await i.iniciar();
    const r = await pedir(`${url}/eventos/push?x=1&y=dos%20tres`, {
      metodo: 'POST',
      cabeceras: { 'Content-Type': 'application/json', 'X-Prueba': 'sí' },
      cuerpo: '{"a":1}',
    });
    expect(r.codigo).toBe(200);
    expect(r.cuerpo).toBe('{"ok":true}');
    const fuera = await pedir(`http://127.0.0.1:${puerto}/h/otro`, { metodo: 'POST', cuerpo: 'x' });
    expect(fuera.codigo).toBe(404);
    expect(llegadas).toHaveLength(1);
    const [p] = i.lista();
    expect(p).toMatchObject({
      metodo: 'POST',
      ruta: '/eventos/push',
      consulta: 'x=1&y=dos%20tres',
      ip: '127.0.0.1',
      hora: 1_700_000_000_000,
      tipo: 'json',
      tamano: 7,
      truncado: false,
    });
    const d = i.detalle(p!.id);
    expect(d.parametros).toEqual([
      { nombre: 'x', valor: '1', sensible: false },
      { nombre: 'y', valor: 'dos tres', sensible: false },
    ]);
    expect(Buffer.from(d.cuerpo.base64, 'base64').toString()).toBe('{"a":1}');
    expect(d.cabeceras.find((c) => c.nombre === 'X-Prueba')?.valor).toBe('sí');
  });

  it('trunca el cuerpo a 1 MB y lo marca, contando el tamaño real', async () => {
    const { i } = crear();
    const { url } = await i.iniciar();
    const grande = Buffer.alloc(MAX_CUERPO_INSPECTOR + 5000, 0x61);
    await pedir(url!, {
      metodo: 'PUT',
      cuerpo: grande,
      cabeceras: { 'Content-Type': 'text/plain' },
    });
    const [p] = i.lista();
    expect(p!.truncado).toBe(true);
    expect(p!.tamano).toBe(grande.length);
    const d = i.detalle(p!.id);
    expect(Buffer.from(d.cuerpo.base64, 'base64').length).toBe(MAX_CUERPO_INSPECTOR);
  });

  it('guarda como mucho 200 peticiones (FIFO): salen las más antiguas', async () => {
    const { i } = crear();
    const { url } = await i.iniciar();
    for (let n = 0; n < MAX_PETICIONES_INSPECTOR + 5; n++) await pedir(`${url}/n${n}`);
    const lista = i.lista();
    expect(lista).toHaveLength(MAX_PETICIONES_INSPECTOR);
    expect(lista[0]!.ruta).toBe(`/n${MAX_PETICIONES_INSPECTOR + 4}`);
    expect(lista.at(-1)!.ruta).toBe('/n5');
  });

  it('no pasa de 20 MB en memoria entre todas (FIFO por bytes)', async () => {
    const { i } = crear();
    const { url } = await i.iniciar();
    const mega = Buffer.alloc(MAX_CUERPO_INSPECTOR, 0x62);
    for (let n = 0; n < 23; n++) await pedir(`${url}/m${n}`, { metodo: 'POST', cuerpo: mega });
    const e = i.estado();
    expect(e.bytes).toBeLessThanOrEqual(MAX_BYTES_INSPECTOR);
    expect(e.peticiones).toBeLessThan(23);
    expect(i.lista()[0]!.ruta).toBe('/m22');
  });

  it('enmascara las cabeceras sensibles y solo da su valor con «revelar»', async () => {
    const { i } = crear();
    const { url } = await i.iniciar();
    await pedir(url!, {
      metodo: 'POST',
      cabeceras: {
        Authorization: 'Bearer abc123',
        Cookie: 'sesion=xyz',
        'X-Hub-Signature-256': 'sha256=00',
        'Stripe-Signature': 't=1,v1=00',
        'X-Shopify-Hmac-Sha256': 'zzz',
        'X-Normal': 'visible',
      },
      cuerpo: 'a',
    });
    const [p] = i.lista();
    const d = i.detalle(p!.id);
    const por = (n: string) => d.cabeceras.find((c) => c.nombre === n)!;
    for (const n of ['Authorization', 'Cookie', 'X-Hub-Signature-256', 'Stripe-Signature']) {
      expect(por(n).sensible).toBe(true);
      expect(por(n).valor).toBe('***');
    }
    expect(por('X-Normal')).toMatchObject({ sensible: false, valor: 'visible' });
    expect(JSON.stringify(d)).not.toContain('abc123');
    expect(JSON.stringify(i.lista())).not.toContain('abc123');
    const idx = d.cabeceras.findIndex((c) => c.nombre === 'Authorization');
    expect(i.revelar(p!.id, idx)).toBe('Bearer abc123');
    expect(() => i.revelar(p!.id, 999)).toThrow(ErrorWolf);
  });

  it('responde con la respuesta configurada (código, cabeceras y cuerpo)', async () => {
    const { i } = crear();
    const { url } = await i.iniciar();
    i.configurarRespuesta({
      codigo: 418,
      cabeceras: [['X-Hola', 'mundo']],
      cuerpo: 'soy una tetera',
    });
    const r = await pedir(url!, { metodo: 'POST', cuerpo: '1' });
    expect(r.codigo).toBe(418);
    expect(r.cabeceras['x-hola']).toBe('mundo');
    expect(r.cuerpo).toBe('soy una tetera');
  });

  it('detener cierra el puerto, conserva lo capturado y limpiar lo vacía', async () => {
    const { i } = crear();
    const { url } = await i.iniciar();
    await pedir(url!);
    await i.detener();
    expect(i.estado().activo).toBe(false);
    await expect(pedir(url!)).rejects.toThrow();
    expect(i.lista()).toHaveLength(1);
    i.limpiar();
    expect(i.lista()).toHaveLength(0);
  });
});

describe('InspectorHttp: firma, reenvío, exportar y túnel', () => {
  it('verifica GitHub y Stripe sin guardar el secreto en ningún sitio', async () => {
    const { i, estados } = crear({ ahora: () => 1_700_000_100_000 });
    const { url } = await i.iniciar();
    const secreto = 'whsec_supersecreto_123';
    const cuerpo = '{"action":"opened"}';
    const gh = `sha256=${createHmac('sha256', secreto).update(cuerpo).digest('hex')}`;
    const t = 1_700_000_000;
    const st = createHmac('sha256', secreto).update(`${t}.${cuerpo}`).digest('hex');
    await pedir(url!, {
      metodo: 'POST',
      cabeceras: { 'X-Hub-Signature-256': gh, 'Stripe-Signature': `t=${t},v1=${st}` },
      cuerpo,
    });
    const [p] = i.lista();
    expect(i.verificarFirma(p!.id, 'github', secreto)).toMatchObject({
      valida: true,
      motivo: 'ok',
    });
    expect(i.verificarFirma(p!.id, 'github', 'otro')).toMatchObject({
      valida: false,
      motivo: 'no_coincide',
    });
    expect(i.verificarFirma(p!.id, 'stripe', secreto)).toMatchObject({
      valida: true,
      antiguedadS: 100,
    });
    expect(i.verificarFirma(p!.id, 'hmac-sha256', secreto, 'X-Hub-Signature-256')).toMatchObject({
      valida: true,
    });
    expect(i.verificarFirma(p!.id, 'hmac-sha256', secreto, 'X-No-Existe')).toMatchObject({
      valida: null,
      motivo: 'sin_cabecera',
    });
    expect(() => i.verificarFirma(p!.id, 'github', '')).toThrow(
      expect.objectContaining({ codigo: 'inspector.secreto_invalido' }) as Error,
    );
    // El secreto no queda en el estado, la lista, el detalle, la exportación ni el objeto.
    const todo = JSON.stringify([
      i.estado(),
      estados,
      i.lista(),
      i.detalle(p!.id),
      i.exportar('json'),
      i.exportar('har'),
      Object.entries(i),
    ]);
    expect(todo).not.toContain(secreto);
  });

  it('no verifica un cuerpo truncado', () => {
    const p = {
      cabeceras: [['X-Hub-Signature-256', `sha256=${'0'.repeat(64)}`]] as [string, string][],
      cuerpo: Buffer.from('x'),
      truncado: true,
    };
    expect(verificarFirma(p, 'github', 's')).toMatchObject({
      valida: null,
      motivo: 'cuerpo_truncado',
    });
  });

  it('reenvía solo a http/https, sin cabeceras de conexión y con tiempo límite', async () => {
    const red = vi.fn(async () => ({ estado: 202 }) as never);
    const { i } = crear({ red });
    const { url } = await i.iniciar();
    await pedir(`${url}/a?b=1`, {
      metodo: 'POST',
      cabeceras: { 'Content-Type': 'application/json', 'X-Evento': 'push' },
      cuerpo: '{"x":1}',
    });
    const [p] = i.lista();
    await expect(i.reenviar(p!.id, 'ftp://x/y')).rejects.toMatchObject({
      codigo: 'clientehttp.protocolo',
    });
    await expect(i.reenviar(p!.id, 'no es url')).rejects.toMatchObject({
      codigo: 'clientehttp.url_invalida',
    });
    await i.reenviar(p!.id, 'https://ejemplo.test/hook', { plazoMs: 5000 });
    const [peticion, opciones] = red.mock.calls[0] as unknown as [
      {
        metodo: string;
        url: string;
        cabeceras: [string, string][];
        cuerpo: unknown;
        plazoMs: number;
      },
      { maxCuerpo: number },
    ];
    expect(peticion.metodo).toBe('POST');
    expect(peticion.url).toBe('https://ejemplo.test/hook');
    expect(peticion.plazoMs).toBe(5000);
    const nombres = peticion.cabeceras.map(([k]) => k.toLowerCase());
    expect(nombres).toContain('x-evento');
    expect(nombres).not.toContain('host');
    expect(nombres).not.toContain('content-length');
    expect(peticion.cuerpo).toMatchObject({ tipo: 'texto', texto: '{"x":1}' });
    expect(opciones.maxCuerpo).toBeGreaterThan(0);
  });

  it('exporta JSON y HAR 1.2 con las cabeceras sensibles enmascaradas', async () => {
    const { i } = crear();
    const { url } = await i.iniciar();
    await pedir(`${url}/x?q=1`, {
      metodo: 'POST',
      cabeceras: { Authorization: 'Bearer secreto-har', 'Content-Type': 'text/plain' },
      cuerpo: 'hola',
    });
    const har = JSON.parse(i.exportar('har')) as {
      log: { version: string; entries: { request: { method: string; url: string } }[] };
    };
    expect(har.log.version).toBe('1.2');
    expect(har.log.entries[0]!.request.method).toBe('POST');
    expect(har.log.entries[0]!.request.url).toMatch(/\/x\?q=1$/);
    expect(i.exportar('har')).not.toContain('secreto-har');
    expect(i.exportar('json')).not.toContain('secreto-har');
    expect(i.exportar('json')).toContain('hola');
  });

  it('el túnel exige confirmación, solo con el inspector encendido, y se cierra al detener', async () => {
    const cerrar = vi.fn(async () => undefined);
    const tunel = vi.fn(async () => ({ url: 'https://abc.trycloudflare.com/', cerrar }));
    const { i } = crear({ tunel });
    await expect(
      i.abrirTunel({ proveedor: 'cloudflare-rapido', confirmado: true }),
    ).rejects.toMatchObject({
      codigo: 'inspector.inactivo',
    });
    const { puerto, url } = await i.iniciar();
    await expect(
      i.abrirTunel({ proveedor: 'cloudflare-rapido', confirmado: false }),
    ).rejects.toMatchObject({
      codigo: 'inspector.confirmacion_requerida',
    });
    expect(tunel).not.toHaveBeenCalled();
    const e = await i.abrirTunel({ proveedor: 'cloudflare-rapido', confirmado: true });
    expect(tunel).toHaveBeenCalledWith(puerto, 'cloudflare-rapido', expect.any(Function));
    const cubo = url!.split('/h/')[1];
    expect(e.tunel).toEqual({
      fase: 'activo',
      proveedor: 'cloudflare-rapido',
      url: `https://abc.trycloudflare.com/h/${cubo}`,
    });
    await i.detener();
    expect(cerrar).toHaveBeenCalled();
    expect(i.estado().tunel.fase).toBe('inactivo');
  });
});

describe('captura: piezas puras', () => {
  it('detecta el tipo del cuerpo', () => {
    expect(tipoDeCuerpo(null, Buffer.alloc(0))).toBe('vacio');
    expect(tipoDeCuerpo('application/json', Buffer.from('{"a":1}'))).toBe('json');
    expect(tipoDeCuerpo(null, Buffer.from('[1,2]'))).toBe('json');
    expect(tipoDeCuerpo('application/x-www-form-urlencoded', Buffer.from('a=1&b=2'))).toBe('form');
    expect(tipoDeCuerpo('text/plain', Buffer.from('hola'))).toBe('texto');
    expect(tipoDeCuerpo('image/png', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 1, 2]))).toBe(
      'binario',
    );
  });

  it('valida la respuesta configurable', () => {
    expect(() => respuestaValida({ codigo: 99, cabeceras: [], cuerpo: '' })).toThrow(ErrorWolf);
    expect(() =>
      respuestaValida({ codigo: 200, cabeceras: [['Content-Length', '3']], cuerpo: '' }),
    ).toThrow(ErrorWolf);
    expect(() =>
      respuestaValida({ codigo: 200, cabeceras: [['X', 'a\r\nb']], cuerpo: '' }),
    ).toThrow(ErrorWolf);
    expect(() =>
      respuestaValida({ codigo: 200, cabeceras: [], cuerpo: 'x'.repeat(64 * 1024 + 1) }),
    ).toThrow(ErrorWolf);
    expect(respuestaValida({ codigo: 201, cabeceras: [['', '']], cuerpo: '' }).cabeceras).toEqual(
      [],
    );
  });

  it('marca como sensibles las credenciales y firmas', () => {
    for (const n of [
      'Authorization',
      'cookie',
      'X-Hub-Signature',
      'Stripe-Signature',
      'X-Api-Key',
      'X-Slack-Signature',
      'X-Webhook-Token',
    ]) {
      expect(cabeceraSensible(n)).toBe(true);
    }
    expect(cabeceraSensible('Content-Type')).toBe(false);
    expect(cabeceraSensible('User-Agent')).toBe(false);
  });

  it('copia como cURL con los secretos tapados salvo que se pidan', () => {
    const p: PeticionGuardada = {
      id: '1',
      hora: 0,
      metodo: 'POST',
      ruta: '/a',
      consulta: 'b=1',
      ip: '127.0.0.1',
      tamano: 5,
      truncado: false,
      tipo: 'texto',
      tipoContenido: 'text/plain',
      cabeceras: [
        ['Host', '127.0.0.1:1'],
        ['Authorization', 'Bearer zz'],
        ['Content-Type', 'text/plain'],
      ],
      cuerpo: Buffer.from("it's"),
    };
    const c = curlDe(p, 'http://127.0.0.1:1/h/c', false);
    expect(c).toContain("'http://127.0.0.1:1/h/c/a?b=1'");
    expect(c).toContain("'Authorization: <secreto>'");
    expect(c).not.toContain('Host:');
    expect(c).toContain(`--data-raw 'it'\\''s'`);
    expect(curlDe(p, 'http://x/h/c', true)).toContain("'Authorization: Bearer zz'");
  });
});

describe('revisión de seguridad (G3b)', () => {
  it('la respuesta configurable rechaza cabeceras que Node no puede escribir («€», «✓»)', () => {
    for (const v of ['5 €', 'ok ✓', 'a\u0000b']) {
      expect(() =>
        respuestaValida({ codigo: 200, cabeceras: [['X-Precio', v]], cuerpo: '' }),
      ).toThrow(
        expect.objectContaining({
          codigo: 'inspector.respuesta_invalida',
          datos: { campo: 'X-Precio' },
        }) as Error,
      );
    }
    expect(
      respuestaValida({ codigo: 200, cabeceras: [['X-Nombre', 'Pérez']], cuerpo: '' }).cabeceras,
    ).toEqual([['X-Nombre', 'Pérez']]);
  });

  it('una respuesta que no se puede escribir corta esa conexión sin tumbar el proceso', async () => {
    const { i } = crear();
    const { url } = await i.iniciar();
    // Se salta la validación a propósito: el servidor debe sobrevivir igualmente.
    (i as unknown as { respuesta: unknown }).respuesta = {
      codigo: 200,
      cabeceras: [['X-Mal', 'ok ✓']],
      cuerpo: 'x',
    };
    await expect(pedir(url!, { metodo: 'POST', cuerpo: '1' })).rejects.toThrow();
    i.configurarRespuesta({ codigo: 202, cabeceras: [], cuerpo: 'bien' });
    expect((await pedir(url!, { metodo: 'POST', cuerpo: '2' })).codigo).toBe(202);
  });

  it('reenviar no manda cabeceras sensibles salvo que se pida', async () => {
    const red = vi.fn(async () => ({ estado: 200 }) as never);
    const { i } = crear({ red });
    const { url } = await i.iniciar();
    await pedir(url!, {
      metodo: 'POST',
      cabeceras: {
        Authorization: 'Bearer x',
        Cookie: 'a=b',
        'X-Hub-Signature-256': 'sha256=0',
        'X-Evento': 'push',
      },
      cuerpo: '{}',
    });
    const [p] = i.lista();
    const nombres = (n: number) =>
      (red.mock.calls[n] as unknown as [{ cabeceras: [string, string][] }])[0].cabeceras.map(
        ([k]) => k.toLowerCase(),
      );
    await i.reenviar(p!.id, 'https://destino.test/');
    expect(nombres(0)).toEqual(['x-evento']);
    await i.reenviar(p!.id, 'https://destino.test/', { incluirSensibles: true });
    expect(nombres(1)).toEqual(
      expect.arrayContaining(['authorization', 'cookie', 'x-hub-signature-256', 'x-evento']),
    );
  });

  it('los parámetros de consulta con nombre de secreto se ven, exportan y copian enmascarados', async () => {
    const { i } = crear();
    const { url } = await i.iniciar();
    await pedir(`${url}/cb?code=abc123&token=tok999&page=2`);
    const [r] = i.lista();
    expect(r!.consulta).toBe('code=***&token=***&page=2');
    const d = i.detalle(r!.id);
    expect(d.parametros).toEqual([
      { nombre: 'code', valor: '***', sensible: true },
      { nombre: 'token', valor: '***', sensible: true },
      { nombre: 'page', valor: '2', sensible: false },
    ]);
    expect(i.revelarParametro(r!.id, 1)).toBe('tok999');
    for (const texto of [i.exportar('json'), i.exportar('har'), i.curl(r!.id, false)]) {
      expect(texto).not.toContain('abc123');
      expect(texto).not.toContain('tok999');
    }
    expect(i.curl(r!.id, true)).toContain('token=tok999');
  });
});
