import { describe, expect, it } from 'vitest';
import { CADUCIDAD_CONFIRMACION_MS, resolverServicio } from '../src/telegram/ordenes';
import { hasta, TelegramFalso } from './telegram-falso';
import {
  LISTA_SERVICIOS,
  montar,
  procesado,
  usarCarpetaTemporal,
  vinculado,
  type Montaje,
} from './telegram-montaje';

usarCarpetaTemporal();

/** Escribe y espera la respuesta número `n` (contando las dos del vínculo). */
async function decir(m: Montaje, texto: string, total: number): Promise<void> {
  m.tg.escribir(55, texto);
  await hasta(() => m.tg.enviados().length >= total);
}

const ultimo = (m: Montaje) => m.tg.enviados().at(-1)!;

describe('órdenes de lectura', () => {
  it('/estado lista solo servicios instalados o encendidos, sin proyectos, rutas ni puertos', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/estado', 3);
    expect(ultimo(m).texto).toBe(
      ['ESTADO:', '• Nginx: encendido', '• PHP 8.3: apagado', '• MySQL: con error'].join('\n'),
    );
    expect(ultimo(m).botones).toEqual([]);
    await m.svc.detener();
  });

  it('/ayuda, /help y /start devuelven la ayuda; una orden desconocida, su aviso', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/ayuda', 3);
    await decir(m, '/help', 4);
    await decir(m, '/borrar todo', 5);
    await decir(m, '/instalar php', 6);
    const t = m.tg.enviados().map((e) => e.texto);
    expect(t.slice(2)).toEqual(['AYUDA', 'AYUDA', 'COMANDO_DESCONOCIDO', 'COMANDO_DESCONOCIDO']);
    expect(m.servicios.iniciados).toEqual([]);
    await m.svc.detener();
  });

  it('una orden dirigida a otro bot se ignora; a este, no', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.escribir(55, '/estado@otro_bot');
    await procesado(m, m.tg.escribir(55, '/estado@LOBO_prueba_bot'));
    expect(m.tg.enviados()).toHaveLength(3);
    expect(ultimo(m).texto).toContain('ESTADO:');
    await m.svc.detener();
  });

  it('un mensaje que no es texto recibe el aviso de solo texto', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.escribir(55, undefined as unknown as string);
    await hasta(() => m.tg.enviados().length === 3);
    expect(ultimo(m).texto).toBe('SOLO_TEXTO');
    await m.svc.detener();
  });
});

describe('encender y apagar con confirmación', () => {
  it('no hace nada hasta el «Sí»: manda dos botones con id aleatorio', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    const e = ultimo(m);
    expect(e.texto).toBe('APAGAR Nginx?');
    expect(e.botones.map((b) => b.texto)).toEqual(['Sí', 'No']);
    expect(e.botones[0]!.datos).toMatch(/^ok:[a-f0-9]{16}$/);
    expect(e.botones[1]!.datos).toMatch(/^no:[a-f0-9]{16}$/);
    expect(m.servicios.detenidos).toEqual([]);
    // dos órdenes, dos ids distintos
    await decir(m, '/apagar nginx', 4);
    expect(ultimo(m).botones[0]!.datos).not.toBe(e.botones[0]!.datos);
    await m.svc.detener();
  });

  it('tras detener() un «Sí» que llegue tarde no enciende nada (no queda servicio huérfano)', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/encender php-8.3', 3);
    const ok = ultimo(m).botones[0]!.datos;
    await m.svc.detener();
    await m.svc['alPulsar']({ id: 'x', chatId: 55, deId: 55, mensajeId: null, datos: ok });
    expect(m.servicios.iniciados).toEqual([]);
  });

  it('«Sí» ejecuta una sola vez; repetir el botón no hace nada más', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/encender php-8.3', 3);
    const ok = ultimo(m).botones[0]!.datos;
    m.tg.pulsar(55, ok);
    await hasta(() => m.servicios.iniciados.length === 1);
    await hasta(() => m.tg.enviados().length === 4);
    expect(ultimo(m).texto).toBe('ENCENDIDO PHP 8.3');
    expect(m.servicios.iniciados).toEqual(['php-8.3']);
    await procesado(m, m.tg.pulsar(55, ok));
    expect(m.servicios.iniciados).toEqual(['php-8.3']);
    expect(ultimo(m).texto).toBe('CADUCADA');
    await m.svc.detener();
  });

  it('«No» cancela y el mismo id ya no sirve para «Sí»', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/apagar mysql', 3);
    const [si, no] = ultimo(m).botones;
    m.tg.pulsar(55, no!.datos);
    await hasta(() => m.tg.enviados().length === 4);
    expect(ultimo(m).texto).toBe('CANCELADA');
    await procesado(m, m.tg.pulsar(55, si!.datos));
    expect(m.servicios.detenidos).toEqual([]);
    await m.svc.detener();
  });

  it('caduca a los 60 s: un «Sí» tardío no ejecuta nada', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    const ok = ultimo(m).botones[0]!.datos;
    m.reloj.t += CADUCIDAD_CONFIRMACION_MS;
    await procesado(m, m.tg.pulsar(55, ok));
    expect(m.servicios.detenidos).toEqual([]);
    expect(ultimo(m).texto).toBe('CADUCADA');
    await m.svc.detener();
  });

  it('justo antes de los 60 s todavía vale', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    const ok = ultimo(m).botones[0]!.datos;
    m.reloj.t += CADUCIDAD_CONFIRMACION_MS - 1;
    m.tg.pulsar(55, ok);
    await hasta(() => m.servicios.detenidos.length === 1);
    expect(m.servicios.detenidos).toEqual(['nginx']);
    await m.svc.detener();
  });

  it('un botón de otro chat o con un id inventado no ejecuta nada', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    const ok = ultimo(m).botones[0]!.datos;
    m.tg.pulsar(77, ok);
    m.tg.pulsar(55, ok, 66);
    m.tg.pulsar(55, 'ok:0000000000000000');
    m.tg.pulsar(55, 'ok:../../x');
    await procesado(m, m.tg.pulsar(55, 'apagar:nginx'));
    expect(m.servicios.detenidos).toEqual([]);
    // el botón legítimo sigue vivo
    m.tg.pulsar(55, ok);
    await hasta(() => m.servicios.detenidos.length === 1);
    await m.svc.detener();
  });

  it('desvincular o detener anula las confirmaciones pendientes', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    const ok = ultimo(m).botones[0]!.datos;
    expect(m.svc['ordenes'].confirmaciones.cantidad).toBe(1);
    await m.svc.desvincular(true);
    expect(m.svc['ordenes'].confirmaciones.cantidad).toBe(0);
    // El sondeo sigue vivo: se espera a que consuma la pulsación (pidió un offset mayor).
    await procesado(m, m.tg.pulsar(55, ok));
    expect(m.servicios.detenidos).toEqual([]);
    await m.svc.detener();
  });

  it('lo que no está en la lista cerrada se rechaza: proyectos, ids raros, ambiguos, sin nombre', async () => {
    const m = montar();
    await vinculado(m);
    const intentos = [
      '/encender proy-mi-sitio-web',
      '/encender Mi proyecto',
      '/apagar ../../Windows/System32',
      '/apagar nginx; calc.exe',
      '/apagar *',
      '/encender php',
    ];
    let n = 2;
    for (const t of intentos) await decir(m, t, ++n);
    const respuestas = m.tg.enviados().slice(2);
    expect(respuestas.every((r) => r.texto.startsWith('DESCONOCIDO'))).toBe(true);
    expect(respuestas.every((r) => r.botones.length === 0)).toBe(true);
    await decir(m, '/apagar', ++n);
    expect(ultimo(m).texto).toBe('FALTA_SERVICIO');
    expect(m.servicios.detenidos.concat(m.servicios.iniciados)).toEqual([]);
    await m.svc.detener();
  });

  it('un fallo al ejecutar responde sin el mensaje del error (ni rutas)', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/encender nginx', 3);
    m.servicios.fallar = true;
    m.tg.pulsar(55, ultimo(m).botones[0]!.datos);
    await hasta(() => m.tg.enviados().length === 4);
    expect(ultimo(m).texto).toBe('FALLO Nginx');
    expect(JSON.stringify(m.tg.enviados())).not.toContain('secreto');
    await m.svc.detener();
  });

  it('el servicio se vuelve a buscar al confirmar: si ya no existe, no se ejecuta', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    m.servicios.lista = m.servicios.lista.filter((s) => s.id !== 'nginx');
    m.tg.pulsar(55, ultimo(m).botones[0]!.datos);
    await hasta(() => m.tg.enviados().length === 4);
    expect(m.servicios.detenidos).toEqual([]);
    expect(ultimo(m).texto).toBe('DESCONOCIDO Nginx');
    await m.svc.detener();
  });

  it('nunca hay más de 10 confirmaciones vivas', async () => {
    const m = montar();
    await vinculado(m);
    for (let i = 0; i < 12; i++) await decir(m, '/apagar nginx', 3 + i);
    expect(m.svc['ordenes'].confirmaciones.cantidad).toBe(10);
    await m.svc.detener();
  });
});

describe('resolverServicio', () => {
  it('compara con el id o el nombre exactos, sin distinguir mayúsculas', () => {
    expect(resolverServicio(LISTA_SERVICIOS, 'NGINX')?.id).toBe('nginx');
    expect(resolverServicio(LISTA_SERVICIOS, ' php   8.3 ')?.id).toBe('php-8.3');
    expect(resolverServicio(LISTA_SERVICIOS, 'php-8')).toBeNull();
    expect(resolverServicio(LISTA_SERVICIOS, '')).toBeNull();
    expect(resolverServicio(LISTA_SERVICIOS, 'x'.repeat(100))).toBeNull();
    expect(resolverServicio(LISTA_SERVICIOS, 'proy-mi-sitio-web')).toBeNull();
  });
});

describe('sin chat aprobado', () => {
  it('las órdenes no hacen nada y no se responde', async () => {
    const tg = new TelegramFalso();
    const m = montar({}, tg);
    await m.svc.guardarToken('123456789:AAHk3j_x9QwErTyUiOpAsDfGhJkLzXcVbNm');
    tg.escribir(55, '/apagar nginx');
    await procesado(m, tg.pulsar(55, 'ok:0123456789abcdef'));
    expect(tg.enviados()).toEqual([]);
    expect(m.servicios.detenidos).toEqual([]);
    await m.svc.detener();
  });
});
