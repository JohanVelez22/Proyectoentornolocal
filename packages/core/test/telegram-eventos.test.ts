import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AlmacenEventosTelegram, eventosACsv, MAX_IGNORADOS_MINUTO } from '../src/telegram/eventos';
import { hasta, TOKEN_PRUEBA } from './telegram-falso';
import { carpeta, montar, procesado, usarCarpetaTemporal, vinculado } from './telegram-montaje';

usarCarpetaTemporal();

const rutas = () => ({
  archivoEventos: path.join(carpeta, 'run', 'telegram-eventos.json'),
  archivoLogEventos: path.join(carpeta, 'logs', 'telegram.log'),
});

describe('eventos de Telegram', () => {
  it('una pregunta y su respuesta quedan como eventos con id, chat, usuario, resultado y modelo', async () => {
    const m = montar(rutas());
    m.asistente.responder = () =>
      Promise.resolve({
        estado: 'ok',
        texto: 'hola desde el modelo',
        proveedor: { nombre: 'Ollama', local: true },
        modelo: 'qwen2.5-coder:7b',
      });
    await vinculado(m);
    const id = m.tg.escribir(55, '¿cómo reinicio Nginx?', { usuario: 'ana' });
    await procesado(m, id);
    await m.svc.reposo();
    const ev = m.svc.eventos();
    const pregunta = ev.find((e) => e.tipo === 'mensaje' && e.resumen.includes('Nginx'))!;
    expect(pregunta).toMatchObject({
      chat: 55,
      usuario: 'ana',
      resultado: 'ok',
      modelo: 'Ollama · qwen2.5-coder:7b',
      local: true,
    });
    expect(pregunta.id).toMatch(/^tg-[0-9a-f]{12}$/);
    expect(ev.some((e) => e.tipo === 'respuesta' && e.resumen === 'hola desde el modelo')).toBe(
      true,
    );
    const e = await m.svc.estado();
    expect(e.ultimaRespuesta).toMatchObject({ modelo: 'Ollama · qwen2.5-coder:7b', local: true });
    await m.svc.detener();
    // En disco y en el registro de texto del visor de Registros.
    expect(await readFile(rutas().archivoEventos, 'utf8')).toContain(pregunta.id);
    expect(await readFile(rutas().archivoLogEventos, 'utf8')).toContain(pregunta.id);
  });

  it('un comando queda como evento de tipo comando', async () => {
    const m = montar(rutas());
    await vinculado(m);
    await procesado(m, m.tg.escribir(55, '/estado'));
    await m.svc.reposo();
    expect(m.svc.eventos().some((e) => e.tipo === 'comando' && e.resumen === '/estado')).toBe(true);
    await m.svc.detener();
  });

  it('otro chat se ignora, no recibe respuesta y queda como evento sin su texto', async () => {
    const m = montar(rutas());
    await vinculado(m);
    const antes = m.tg.enviados().length;
    await procesado(m, m.tg.escribir(999, 'hola, soy otro', { usuario: 'intruso' }));
    expect(m.tg.enviados().length).toBe(antes);
    const e = m.svc.eventos().find((x) => x.chat === 999)!;
    expect(e).toMatchObject({ resultado: 'ignorado', usuario: 'intruso', resumen: '' });
    expect((await m.svc.estado()).ignorados).toBe(1);
    expect(m.asistente.preguntas).toHaveLength(0);
    await m.svc.detener();
  });

  it('el límite por minuto deja el exceso como evento «limitado»', async () => {
    const m = montar(rutas());
    await vinculado(m);
    let ultimo = 0;
    for (let i = 0; i < 32; i++) ultimo = m.tg.escribir(55, '/ayuda');
    await procesado(m, ultimo);
    await m.svc.reposo();
    expect(m.svc.eventos().some((e) => e.resultado === 'limitado')).toBe(true);
    await m.svc.detener();
  });

  it('el token nunca aparece en los eventos ni en el CSV', async () => {
    const m = montar(rutas());
    await vinculado(m);
    await procesado(m, m.tg.escribir(55, `mi token es ${TOKEN_PRUEBA}`));
    await m.svc.reposo();
    await m.svc.detener();
    expect(JSON.stringify(m.svc.eventos())).not.toContain(TOKEN_PRUEBA);
    expect(m.svc.eventosCsv()).not.toContain(TOKEN_PRUEBA);
    expect(await readFile(rutas().archivoEventos, 'utf8')).not.toContain(TOKEN_PRUEBA);
    expect(await readFile(rutas().archivoLogEventos, 'utf8')).not.toContain(TOKEN_PRUEBA);
  });

  it('mientras el modelo responde manda «escribiendo» (sendChatAction typing)', async () => {
    const m = montar();
    await vinculado(m);
    let soltar: () => void = () => undefined;
    m.asistente.responder = () =>
      new Promise((res) => {
        soltar = () => res({ estado: 'ok', texto: 'listo' });
      });
    m.tg.escribir(55, 'una pregunta lenta');
    await hasta(() => m.tg.llamadas.some((l) => l.metodo === 'sendChatAction'));
    const l = m.tg.llamadas.find((x) => x.metodo === 'sendChatAction')!;
    expect(l.cuerpo).toMatchObject({ chat_id: 55, action: 'typing' });
    soltar();
    await m.svc.reposo();
    await m.svc.detener();
  });

  it('el modelo local elegido viaja a la pregunta y un proveedor lo borra', async () => {
    const m = montar();
    await m.svc.configurar({ modeloLocal: { motor: 'ollama', modelo: 'llama3.2:3b' } });
    expect((await m.svc.estado()).modeloLocal).toEqual({ motor: 'ollama', modelo: 'llama3.2:3b' });
    await m.svc.configurar({ proveedorIa: 'openai' });
    expect((await m.svc.estado()).modeloLocal).toBeNull();
    await expect(
      m.svc.configurar({ modeloLocal: { motor: 'ollama', modelo: 'x' } }),
    ).rejects.toMatchObject({ codigo: 'telegram.argumento_invalido' });
  });
});

describe('almacén de eventos', () => {
  it('guarda como mucho el tope y descarta los más viejos', () => {
    let t = 0;
    const a = new AlmacenEventosTelegram({ max: 5, ahora: () => (t += 1000) });
    for (let i = 0; i < 8; i++) {
      a.agregar({ tipo: 'mensaje', chat: 1, usuario: null, resumen: `m${i}`, resultado: 'ok' });
    }
    const l = a.lista();
    expect(l).toHaveLength(5);
    expect(l[0]!.resumen).toBe('m7');
    expect(l[4]!.resumen).toBe('m3');
  });

  it('el desconocido que insiste suma repeticiones en vez de llenar el tope', () => {
    const a = new AlmacenEventosTelegram({ ahora: () => 1_000_000 });
    for (let i = 0; i < 50; i++) {
      a.agregar({ tipo: 'mensaje', chat: 9, usuario: null, resumen: '', resultado: 'ignorado' });
    }
    expect(a.lista()).toHaveLength(1);
    expect(a.lista()[0]!.repeticiones).toBe(50);
  });

  it('el CSV neutraliza fórmulas (=, +, -, @, tab, retorno) y escapa comillas', () => {
    const a = new AlmacenEventosTelegram({ ahora: () => 1 });
    for (const r of ['=1+1', '+SUMA(A1)', '-2+3', '@cmd', '\tx', '\rx', 'dijo "hola", ok']) {
      a.agregar({ tipo: 'mensaje', chat: 1, usuario: 'ana', resumen: r, resultado: 'ok' });
    }
    const csv = eventosACsv(a.lista());
    for (const f of ["'=1+1", "'+SUMA(A1)", "'-2+3", "'@cmd", "'\tx", "'\rx"]) {
      expect(csv).toContain(`"${f}"`);
    }
    expect(csv).toContain('"dijo ""hola"", ok"');
    expect(csv).not.toMatch(/,"=1\+1"/);
    expect(csv.startsWith('﻿id,fecha,chat_id,usuario,tipo,resumen')).toBe(true);
  });

  it('rota el registro de texto al pasar del tamaño máximo', async () => {
    const archivoLog = path.join(carpeta, 'logs', 'telegram.log');
    const a = new AlmacenEventosTelegram({ archivoLog, maxBytesLog: 200, ahora: () => 1 });
    for (let i = 0; i < 6; i++) {
      a.agregar({
        tipo: 'mensaje',
        chat: 1,
        usuario: 'ana',
        resumen: 'x'.repeat(60),
        resultado: 'ok',
      });
    }
    await a.guardado();
    expect(await readFile(`${archivoLog}.1`, 'utf8')).toContain('mensaje');
    expect((await readFile(archivoLog, 'utf8')).length).toBeLessThan(400);
  });
});

describe('B2: chats desconocidos que se turnan', () => {
  it('pasado el tope por minuto, todo suma a UN evento contador sin chat ni texto', () => {
    const reloj = { t: 1_000_000 };
    const a = new AlmacenEventosTelegram({ ahora: () => reloj.t });
    for (let i = 0; i < 100; i++) {
      // Chats distintos y alternos: la repetición por chat no los agrupa.
      a.agregar({
        tipo: 'mensaje',
        chat: 1000 + i,
        usuario: 'x',
        resumen: '',
        resultado: 'ignorado',
      });
    }
    const lista = a.lista();
    expect(lista).toHaveLength(MAX_IGNORADOS_MINUTO + 1);
    const contador = lista[0]!;
    expect(contador).toMatchObject({
      chat: null,
      usuario: null,
      resumen: '',
      resultado: 'ignorado',
    });
    expect(contador.repeticiones).toBe(100 - MAX_IGNORADOS_MINUTO);
    // Pasado el minuto vuelven los eventos normales.
    reloj.t += 60_000;
    a.agregar({ tipo: 'mensaje', chat: 7, usuario: null, resumen: '', resultado: 'ignorado' });
    expect(a.lista()[0]!.chat).toBe(7);
    // Los eventos de verdad no se ven afectados por el tope.
    a.agregar({ tipo: 'mensaje', chat: 55, usuario: 'ana', resumen: 'hola', resultado: 'ok' });
    expect(a.lista()[0]!.resumen).toBe('hola');
  });

  it('el JSON se reescribe una vez por tanda (guardado() fuerza la escritura pendiente)', async () => {
    const archivo = path.join(carpeta, 'run', 'telegram-eventos.json');
    const a = new AlmacenEventosTelegram({ archivo, ahora: () => 1, retardoGuardadoMs: 60_000 });
    for (let i = 0; i < 50; i++) {
      a.agregar({ tipo: 'mensaje', chat: i, usuario: null, resumen: '', resultado: 'ignorado' });
    }
    expect(a.escrituras).toBe(0);
    await a.guardado();
    expect(a.escrituras).toBe(1);
    const guardados = JSON.parse(await readFile(archivo, 'utf8')) as unknown[];
    expect(guardados).toHaveLength(MAX_IGNORADOS_MINUTO + 1);
  });
});
