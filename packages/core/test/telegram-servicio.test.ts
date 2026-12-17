import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { EventoTelegram } from '../src/telegram/eventos';
import { MAX_REGISTRO_SISTEMA, recuperarConversacion } from '../src/telegram/servicio';
import { TelegramFalso, hasta, TOKEN_PRUEBA } from './telegram-falso';
import {
  carpeta,
  fallo,
  montar,
  procesado,
  usarCarpetaTemporal,
  vinculado,
} from './telegram-montaje';

usarCarpetaTemporal();

describe('token', () => {
  it('guardarToken valida el formato y getMe antes de guardar nada', async () => {
    const m = montar();
    expect((await fallo(m.svc.guardarToken('nada'))).codigo).toBe('telegram.token_invalido');
    expect(m.secreto.valor).toBeNull();
    m.tg.getMe = new Response('{}', { status: 401 });
    expect((await fallo(m.svc.guardarToken(TOKEN_PRUEBA))).codigo).toBe('telegram.token_rechazado');
    expect(m.secreto.valor).toBeNull();
    expect((await m.svc.estado()).activo).toBe(false);
  });

  it('con un token válido lo guarda en el almacén, activa y empieza a escuchar', async () => {
    const m = montar();
    const bot = await m.svc.guardarToken(TOKEN_PRUEBA);
    expect(bot.usuario).toBe('lobo_prueba_bot');
    expect(m.secreto.valor).toBe(TOKEN_PRUEBA);
    await hasta(() => m.tg.escuchando);
    const e = await m.svc.estado();
    expect(e).toMatchObject({
      activo: true,
      conexion: 'conectado',
      token: { configurada: true, final: TOKEN_PRUEBA.slice(-4) },
      bot: { usuario: 'lobo_prueba_bot' },
      chat: null,
    });
    await m.svc.detener();
  });

  it('el token nunca se escribe en la configuración ni en el registro', async () => {
    const m = montar();
    await vinculado(m);
    await procesado(m, m.tg.escribir(55, `mi token es ${TOKEN_PRUEBA}`));
    await m.svc.detener();
    for (const f of ['etc/telegram.json', 'run/telegram-registro.json']) {
      const t = await readFile(path.join(carpeta, f), 'utf8');
      expect(t).not.toContain(TOKEN_PRUEBA);
      expect(t).not.toContain('AAHk3j');
    }
  });

  it('borrarToken para, quita el secreto y desactiva', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    await hasta(() => m.tg.escuchando);
    await m.svc.borrarToken();
    expect(m.secreto.valor).toBeNull();
    expect(await m.svc.estado()).toMatchObject({
      activo: false,
      conexion: 'desconectado',
      bot: null,
      token: { configurada: false },
    });
    expect(m.tg.escuchando).toBe(false);
  });

  it('probar usa getMe con el token guardado; sin token, telegram.sin_token', async () => {
    const m = montar();
    expect((await fallo(m.svc.probar())).codigo).toBe('telegram.sin_token');
    m.secreto.valor = TOKEN_PRUEBA;
    expect((await m.svc.probar()).usuario).toBe('lobo_prueba_bot');
    expect((await fallo(montar().svc.activar(true))).codigo).toBe('telegram.sin_token');
  });
});

describe('vinculación', () => {
  it('sin chat aprobado solo /start de un chat privado queda pendiente; lo demás se ignora sin responder', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    await hasta(() => m.tg.escuchando);
    m.tg.escribir(7, '/estado');
    m.tg.escribir(7, 'hola, ¿me oyes?');
    m.tg.escribir(8, '/start', { tipo: 'group' });
    await procesado(m, m.tg.escribir(9, '/start', { de: 10 }));
    expect(m.tg.enviados()).toEqual([]);
    expect((await m.svc.estado()).pendientes).toEqual([]);
    expect((await m.svc.estado()).ignorados).toBe(4);
    m.tg.escribir(55, '/start', { nombre: 'Ana', usuario: 'ana' });
    await hasta(() => m.tg.enviados().length === 1);
    expect(m.tg.enviados()[0]).toMatchObject({ chat: 55, texto: 'SOLICITUD' });
    const e = await m.svc.estado();
    expect(e.pendientes).toHaveLength(1);
    expect(e.pendientes[0]).toMatchObject({ id: 55, nombre: 'Ana', usuario: 'ana' });
    expect(e.chat).toBeNull();
    await m.svc.detener();
  });

  it('un /start repetido no duplica el pendiente ni vuelve a responder; el tope es 5', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    m.tg.escribir(1, '/start');
    m.tg.escribir(1, '/start');
    let ultimo = 0;
    for (let i = 2; i <= 7; i++) ultimo = m.tg.escribir(i, '/start');
    await procesado(m, ultimo);
    // un acuse por chat nuevo, con el tope de acuses (5 cada 10 minutos)
    expect(m.tg.enviados()).toHaveLength(5);
    const e = await m.svc.estado();
    expect(e.pendientes.map((p) => p.id)).toEqual([7, 6, 5, 4, 3]);
    await m.svc.detener();
  });

  it('el acuse a desconocidos tiene límite: 5 cada 10 minutos, el resto en silencio', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    let ultimo = 0;
    for (let i = 1; i <= 9; i++) ultimo = m.tg.escribir(i, '/start');
    await procesado(m, ultimo);
    expect(m.tg.enviados()).toHaveLength(5);
    // los nueve quedan pendientes (hasta el tope de 5) aunque no se les respondiera
    expect((await m.svc.estado()).pendientes).toHaveLength(5);
    m.reloj.t += 600_000;
    await procesado(m, m.tg.escribir(50, '/start'));
    expect(m.tg.enviados()).toHaveLength(6);
    await m.svc.detener();
  });

  it('aprobar exige confirmado === true y un chat pendiente', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    m.tg.escribir(55, '/start');
    await hasta(() => m.tg.enviados().length === 1);
    for (const mal of [false, 'true', 1, undefined, null, {}]) {
      expect((await fallo(m.svc.aprobarChat(55, mal))).codigo).toBe('telegram.sin_confirmar');
    }
    expect((await fallo(m.svc.aprobarChat(999, true))).codigo).toBe('telegram.chat_no_pendiente');
    expect((await fallo(m.svc.aprobarChat('55', true))).codigo).toBe('telegram.argumento_invalido');
    expect((await m.svc.estado()).chat).toBeNull();
    await m.svc.aprobarChat(55, true);
    expect(await m.svc.estado()).toMatchObject({ chat: { id: 55, usuario: null }, pendientes: [] });
    await hasta(() => m.tg.enviados().length === 2);
    expect(m.tg.enviados()[1]!.texto).toBe('VINCULADO');
    await m.svc.detener();
  });

  it('con un chat aprobado, otro chat que escribe /start no queda pendiente ni recibe respuesta', async () => {
    const m = montar();
    await vinculado(m);
    await procesado(m, m.tg.escribir(77, '/start', { nombre: 'Intruso' }));
    expect(m.tg.enviados()).toHaveLength(2);
    expect((await m.svc.estado()).pendientes).toEqual([]);
    expect((await fallo(m.svc.aprobarChat(77, true))).codigo).toBe('telegram.ya_vinculado');
    await m.svc.detener();
  });

  it('solo el chat aprobado (y el mismo remitente) recibe respuesta; un grupo con ese id no cuenta', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.escribir(55, '/start', { tipo: 'supergroup' });
    m.tg.escribir(55, '/start', { de: 66 });
    m.tg.escribir(55, '/start');
    await hasta(() => m.tg.enviados().length === 3);
    expect(m.tg.enviados()[2]).toMatchObject({ chat: 55, texto: 'AYUDA' });
    expect((await m.svc.estado()).ignorados).toBe(2);
    await m.svc.detener();
  });

  it('desvincular exige confirmado === true y vuelve a no hacer nada', async () => {
    const m = montar();
    await vinculado(m);
    for (const mal of [false, 'si', 0, undefined]) {
      expect((await fallo(m.svc.desvincular(mal))).codigo).toBe('telegram.sin_confirmar');
    }
    expect((await m.svc.estado()).chat).not.toBeNull();
    await m.svc.desvincular(true);
    expect((await m.svc.estado()).chat).toBeNull();
    await procesado(m, m.tg.escribir(55, '/ayuda'));
    expect(m.tg.enviados()).toHaveLength(2);
    await m.svc.detener();
  });

  it('el chat aprobado sobrevive a un reinicio y la config no lleva el token', async () => {
    const m = montar();
    await vinculado(m);
    await m.svc.detener();
    const otro = montar({}, new TelegramFalso());
    otro.secreto.valor = TOKEN_PRUEBA;
    expect((await otro.svc.estado()).chat).toMatchObject({ id: 55 });
    await otro.svc.iniciar();
    await hasta(() => otro.tg.escuchando);
    await otro.svc.detener();
  });
});

describe('sondeo', () => {
  it('guarda el offset antes de procesar y no reprocesa tras reiniciar', async () => {
    const m = montar();
    await vinculado(m);
    const id = m.tg.escribir(55, '/start');
    await hasta(() => m.tg.enviados().length === 3);
    await m.svc.detener();
    const cfg = JSON.parse(await readFile(path.join(carpeta, 'etc', 'telegram.json'), 'utf8')) as {
      offset: number;
    };
    expect(cfg.offset).toBe(id + 1);
    // Otra instancia con el mismo archivo y el mismo Telegram: pide desde el offset guardado.
    const otro = montar({}, m.tg);
    otro.secreto.valor = TOKEN_PRUEBA;
    const antes = m.tg.enviados().length;
    await otro.svc.iniciar();
    await hasta(() => m.tg.offsets().at(-1) === id + 1 && m.tg.escuchando);
    expect(m.tg.enviados()).toHaveLength(antes);
    await otro.svc.detener();
  });

  it('con un fallo guarda el offset aunque el manejador falle', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.escribir(55, '/start');
    await hasta(() => m.tg.enviados().length === 3);
    expect(m.tg.offsets().at(-1)).toBeGreaterThanOrEqual(102);
    await m.svc.detener();
  });

  it('reintenta con espera creciente tras fallos de red y vuelve a conectar', async () => {
    const tg = new TelegramFalso();
    tg.fallos = [new Error('red'), new Error('red'), new Error('red'), new Error('red')];
    const n = montar({}, tg, { activo: true });
    n.secreto.valor = TOKEN_PRUEBA;
    await n.svc.iniciar();
    await hasta(() => tg.escuchando);
    expect(n.esperas).toEqual([1000, 2000, 4000, 8000]);
    expect(await n.svc.estado()).toMatchObject({ conexion: 'conectado', codigoError: null });
    await n.svc.detener();
  });

  it('la espera propia no pasa de 60 s y un 429 respeta lo que pide Telegram', async () => {
    const tg = new TelegramFalso();
    tg.fallos = Array.from({ length: 9 }, () => new Error('x'));
    tg.fallos.push(
      new Response(JSON.stringify({ ok: false, parameters: { retry_after: 200 } }), {
        status: 429,
      }),
    );
    const n = montar({}, tg, { activo: true });
    n.secreto.valor = TOKEN_PRUEBA;
    await n.svc.iniciar();
    await hasta(() => tg.escuchando);
    expect(n.esperas.slice(0, 7)).toEqual([1000, 2000, 4000, 8000, 16000, 32000, 60000]);
    // las esperas propias no pasan de 60 s; el 429 espera lo que pidió Telegram
    expect(n.esperas.slice(0, 9).every((x) => x <= 60_000)).toBe(true);
    expect(n.esperas[9]).toBe(200_000);
    expect(n.esperas).toHaveLength(10);
    await n.svc.detener();
  });

  it('un 429 respeta el retry_after de Telegram aunque pase de 60 s (el cliente ya lo acota a 3600 s)', async () => {
    const tg = new TelegramFalso();
    tg.fallos = [
      new Response(JSON.stringify({ ok: false, parameters: { retry_after: 200 } }), {
        status: 429,
      }),
      new Response(JSON.stringify({ ok: false, parameters: { retry_after: 3600 } }), {
        status: 429,
      }),
    ];
    const n = montar({}, tg, { activo: true });
    n.secreto.valor = TOKEN_PRUEBA;
    await n.svc.iniciar();
    await hasta(() => tg.escuchando);
    expect(n.esperas).toEqual([200_000, 3_600_000]);
    await n.svc.detener();
  });

  it('un token rechazado detiene el sondeo y muestra error', async () => {
    const tg = new TelegramFalso();
    tg.getMe = new Response('{}', { status: 401 });
    const n = montar({}, tg, { activo: true });
    n.secreto.valor = TOKEN_PRUEBA;
    await n.svc.iniciar();
    await hasta(() => n.svc['bucle'] === null);
    expect(await n.svc.estado()).toMatchObject({
      conexion: 'error',
      codigoError: 'telegram.token_rechazado',
    });
    expect(n.esperas).toEqual([]);
  });

  it('un conflicto (webhook u otro lector) se muestra y se reintenta', async () => {
    const tg = new TelegramFalso();
    tg.fallos = [new Response('{}', { status: 409 })];
    const n = montar({}, tg, { activo: true });
    n.secreto.valor = TOKEN_PRUEBA;
    await n.svc.iniciar();
    await hasta(() => tg.escuchando);
    expect(n.esperas).toEqual([1000]);
    await n.svc.detener();
  });

  it('detener cancela el sondeo en curso y deja todo parado', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    await hasta(() => m.tg.escuchando);
    const llamadas = m.tg.llamadas.length;
    await m.svc.detener();
    expect(m.tg.escuchando).toBe(false);
    expect(await m.svc.estado()).toMatchObject({ conexion: 'desconectado' });
    m.tg.escribir(55, '/start');
    // Sin sondeo vivo (el bucle ya terminó) no queda nada que consuma el mensaje; se deja pasar un turno del bucle de eventos.
    expect(m.svc['bucle']).toBeNull();
    await new Promise<void>((r) => setImmediate(r));
    expect(m.tg.llamadas).toHaveLength(llamadas);
  });

  it('activar(false) para sin borrar el token y no arranca solo al iniciar', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    await hasta(() => m.tg.escuchando);
    await m.svc.activar(false);
    expect(m.tg.escuchando).toBe(false);
    expect(m.secreto.valor).toBe(TOKEN_PRUEBA);
    await m.svc.guardado();
    const otro = montar({}, new TelegramFalso());
    otro.secreto.valor = TOKEN_PRUEBA;
    await otro.svc.iniciar();
    expect(otro.tg.llamadas).toHaveLength(0);
    await m.svc.activar(true);
    await hasta(() => m.tg.escuchando);
    await m.svc.detener();
  });

  it('el estado cambia y avisa a la interfaz', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    await hasta(() => m.cambios >= 2);
    await m.svc.detener();
  });
});

describe('preferencias', () => {
  it('configurar valida los tipos de aviso y el proveedor', async () => {
    const m = montar();
    await m.svc.configurar({ avisos: { 'servicio-caido': false, 'tunel-caido': true } });
    const e = await m.svc.estado();
    expect(e.avisos['servicio-caido']).toBe(false);
    expect(e.avisos['tunel-caido']).toBe(true);
    for (const mal of [
      { avisos: { inventado: true } },
      { avisos: { doctor: 'si' } },
      { proveedorIa: '../x' },
      { nubeAceptada: 'si' },
    ]) {
      expect((await fallo(m.svc.configurar(mal as never))).codigo).toBe(
        'telegram.argumento_invalido',
      );
    }
  });

  it('cambiar de proveedor quita la aceptación de «sale del equipo»', async () => {
    const m = montar();
    await m.svc.configurar({ proveedorIa: 'openrouter', nubeAceptada: true });
    expect(await m.svc.estado()).toMatchObject({ proveedorIa: 'openrouter', nubeAceptada: true });
    await m.svc.configurar({ proveedorIa: 'nvidia' });
    expect(await m.svc.estado()).toMatchObject({ proveedorIa: 'nvidia', nubeAceptada: false });
    await m.svc.configurar({ proveedorIa: null });
    expect((await m.svc.estado()).proveedorIa).toBeNull();
  });
});

describe('registro local', () => {
  it('anota lo recibido y enviado del chat aprobado sin secretos, y se puede borrar', async () => {
    const m = montar();
    await vinculado(m);
    await procesado(m, m.tg.escribir(55, 'mi clave sk-abcdefghijklmnop1234 por favor'));
    await m.svc.guardado();
    const r = m.svc.registro();
    const rec = r.find((e) => e.sentido === 'recibido' && e.tipo === 'pregunta');
    expect(rec?.texto).toContain('sk-***');
    expect(rec?.texto).not.toContain('abcdefghijklmnop');
    m.svc.borrarRegistro();
    expect(m.svc.registro()).toEqual([]);
    await m.svc.detener();
    expect(
      JSON.parse(await readFile(path.join(carpeta, 'run', 'telegram-registro.json'), 'utf8')),
    ).toEqual([]);
  });

  it('de un chat no aprobado no guarda el texto, solo cuenta', async () => {
    const m = montar();
    await m.svc.guardarToken(TOKEN_PRUEBA);
    await procesado(m, m.tg.escribir(7, 'mensaje privado del intruso'));
    await m.svc.detener();
    expect(JSON.stringify(m.svc.registro())).not.toContain('intruso');
  });

  it('se limita a 200 entradas', async () => {
    const m = montar();
    for (let i = 0; i < 250; i++) m.svc['registrar']('enviado', 'aviso', 55, `e${i}`);
    expect(m.svc.registro()).toHaveLength(200);
    expect(m.svc.registro()[0]!.texto).toBe('e249');
    await m.svc.guardado();
  });

  it('los fallos de red no borran la conversación: tope propio y sin repetir los seguidos', async () => {
    const m = montar();
    m.svc['registrar']('recibido', 'pregunta', 55, 'hola');
    for (let i = 0; i < 300; i++) m.svc['registrar']('sistema', 'error', null, 'telegram.sin_red');
    expect(m.svc.registro().filter((e) => e.sentido === 'sistema')).toHaveLength(1);
    for (let i = 0; i < 300; i++) {
      m.svc['registrar']('sistema', 'error', null, i % 2 ? 'telegram.sin_red' : 'telegram.plazo');
    }
    const r = m.svc.registro();
    expect(r.filter((e) => e.sentido === 'sistema')).toHaveLength(MAX_REGISTRO_SISTEMA);
    expect(r.at(-1)).toMatchObject({ sentido: 'recibido', texto: 'hola' });
    await m.svc.guardado();
  });

  it('recupera de los eventos lo que los fallos habían sacado, sin repetir ni colar a otros chats', () => {
    const ev = (o: Partial<EventoTelegram>): EventoTelegram => ({
      id: 'tg-000000000000',
      fecha: '2026-12-10T10:00:00.000Z',
      chat: 55,
      usuario: null,
      tipo: 'mensaje',
      resumen: 'hola',
      resultado: 'ok',
      duracionMs: null,
      modelo: null,
      local: null,
      repeticiones: 1,
      pin: null,
      ...o,
    });
    const aviso = {
      fecha: '2026-12-10T10:00:02.000Z',
      sentido: 'enviado',
      tipo: 'aviso',
      chat: 55,
      texto: 'MySQL se detuvo',
    } as const;
    const r = recuperarConversacion(
      [aviso],
      [
        ev({ tipo: 'respuesta', resumen: 'MySQL se detuvo' }),
        ev({ tipo: 'respuesta', resumen: 'Buenas', fecha: '2026-12-10T10:00:05.000Z' }),
        ev({}),
        ev({ tipo: 'pin', resumen: '' }),
        ev({ resultado: 'ignorado', resumen: 'limitado' }),
        ev({ chat: 7, resumen: 'intruso' }),
      ],
      55,
    );
    expect(r.map((e) => [e.sentido, e.texto])).toEqual([
      ['enviado', 'Buenas'],
      ['enviado', 'MySQL se detuvo'],
      ['recibido', 'hola'],
    ]);
  });
});
