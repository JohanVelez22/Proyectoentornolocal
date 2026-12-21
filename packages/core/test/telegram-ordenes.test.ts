import { describe, expect, it } from 'vitest';
import {
  CADUCIDAD_PIN_MS,
  MAX_ACCIONES_MINUTO,
  resolverProceso,
  resolverServicio,
} from '../src/telegram/ordenes';
import { hasta, TelegramFalso } from './telegram-falso';
import {
  LISTA_PROCESOS,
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

const PIN = '48151623';

/** PIN creado y todas las acciones activadas (antes de vincular: no manda avisos al chat). */
async function conPin(m: Montaje): Promise<void> {
  await m.svc.crearPin(PIN);
  await m.svc.configurarAcciones(
    {
      encender: true,
      apagar: true,
      reiniciar: true,
      detener_proceso: true,
    },
    PIN,
  );
}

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

describe('acciones con PIN (P9b)', () => {
  it('todas las acciones vienen apagadas: sin activarlas no se pide PIN ni se hace nada', async () => {
    const m = montar();
    await m.svc.crearPin(PIN);
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    expect(ultimo(m).texto).toBe('DESACTIVADA apagar');
    await decir(m, '/encender nginx', 4);
    await decir(m, '/reiniciar nginx', 5);
    await decir(m, '/detener_proceso proy-mi-sitio-web', 6);
    expect(
      m.tg
        .enviados()
        .slice(3)
        .map((e) => e.texto),
    ).toEqual(['DESACTIVADA encender', 'DESACTIVADA reiniciar', 'DESACTIVADA detener_proceso']);
    await expect(m.svc.estado().then((e) => e.seguridad.acciones)).resolves.toEqual({
      encender: false,
      apagar: false,
      reiniciar: false,
      detener_proceso: false,
      agenda: false,
      tunel: false,
      git: false,
      captura: false,
    });
    expect(m.servicios.detenidos.concat(m.servicios.iniciados)).toEqual([]);
    await m.svc.detener();
  });

  it('activar una acción exige tener PIN', async () => {
    const m = montar();
    await expect(m.svc.configurarAcciones({ apagar: true }, PIN)).rejects.toMatchObject({
      codigo: 'telegram.sin_pin',
    });
    await expect(m.svc.configurarAcciones({ borrar: true }, PIN)).rejects.toMatchObject({
      codigo: 'telegram.argumento_invalido',
    });
  });

  it('pide el PIN, borra el mensaje con el PIN y solo entonces ejecuta', async () => {
    const m = montar();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    expect(ultimo(m).texto).toBe('PEDIR_PIN APAGAR Nginx?');
    expect(m.servicios.detenidos).toEqual([]);
    m.tg.escribir(55, PIN);
    const idPin = m.tg.ultimoMensaje;
    await hasta(() => m.servicios.detenidos.length === 1);
    await hasta(() => ultimo(m).texto === 'APAGADO Nginx');
    expect(m.tg.borrados()).toEqual([{ chat: 55, mensaje: idPin }]);
    await m.svc.detener();
  });

  it('reiniciar y detener_proceso usan la lista real (id exacto del proceso)', async () => {
    const m = montar();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/reiniciar mysql', 3);
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'REINICIADO MySQL');
    expect(m.servicios.reiniciados).toEqual(['mysql']);
    await decir(m, '/detener_proceso proy-mi-sitio-cola', m.tg.enviados().length + 1);
    expect(ultimo(m).texto).toBe('PEDIR_PIN DETENER_PROCESO cola (mi-sitio.test)?');
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'PROCESO_DETENIDO cola (mi-sitio.test)');
    expect(m.servicios.procesosDetenidos).toEqual(['proy-mi-sitio-cola']);
    await m.svc.detener();
  });

  it('un argumento fuera de la lista de permitidos se rechaza sin pedir PIN', async () => {
    const m = montar();
    await conPin(m);
    await vinculado(m);
    const intentos = [
      '/encender proy-mi-sitio-web',
      '/encender Mi proyecto',
      '/apagar ../../Windows/System32',
      '/apagar nginx; calc.exe',
      '/apagar *',
      '/encender php',
      '/reiniciar $(whoami)',
    ];
    let n = 2;
    for (const t of intentos) {
      // Fuera del límite de acciones por minuto (se prueba aparte).
      m.reloj.t += 60_000;
      await decir(m, t, ++n);
    }
    const respuestas = m.tg.enviados().slice(2);
    expect(respuestas.every((r) => r.texto.startsWith('DESCONOCIDO'))).toBe(true);
    m.reloj.t += 60_000;
    await decir(m, '/detener_proceso nginx', ++n);
    expect(ultimo(m).texto).toBe('PROCESO_DESCONOCIDO nginx');
    await decir(m, '/detener_proceso proy-otro-web', ++n);
    expect(ultimo(m).texto).toBe('PROCESO_DESCONOCIDO proy-otro-web');
    await decir(m, '/detener_proceso', ++n);
    expect(ultimo(m).texto).toBe('FALTA_PROCESO');
    await decir(m, '/apagar', ++n);
    expect(ultimo(m).texto).toBe('FALTA_SERVICIO');
    expect(m.tg.enviados().some((e) => e.texto.startsWith('PEDIR_PIN'))).toBe(false);
    expect(m.servicios.detenidos.concat(m.servicios.iniciados)).toEqual([]);
    expect(m.servicios.procesosDetenidos).toEqual([]);
    await m.svc.detener();
  });

  it('una orden fuera de la lista cerrada no ejecuta nada', async () => {
    const m = montar();
    await conPin(m);
    await vinculado(m);
    for (const [i, t] of [
      '/shell dir',
      '/exec rm -rf /',
      '/borrar todo',
      '/instalar php',
    ].entries()) {
      await decir(m, t, 3 + i);
      expect(ultimo(m).texto).toBe('COMANDO_DESCONOCIDO');
    }
    expect(m.servicios.detenidos.concat(m.servicios.iniciados)).toEqual([]);
    await m.svc.detener();
  });

  it('el PIN vale una sola vez y caduca a los 60 s', async () => {
    const m = montar();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    m.reloj.t += CADUCIDAD_PIN_MS;
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'CADUCADA');
    expect(m.servicios.detenidos).toEqual([]);
    // Otra vez el mismo PIN, sin acción pendiente: se borra y no hace nada.
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'SIN_ACCION_PENDIENTE');
    expect(m.tg.borrados()).toHaveLength(2);
    expect(m.servicios.detenidos).toEqual([]);
    await m.svc.detener();
  });

  it('si Telegram no deja borrar el mensaje del PIN, se pide a la persona que lo borre', async () => {
    const m = montar();
    await conPin(m);
    await vinculado(m);
    m.tg.fallarBorrado = true;
    await decir(m, '/encender php-8.3', 3);
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'ENCENDIDO PHP 8.3');
    const textos = m.tg.enviados().map((e) => e.texto);
    expect(textos).toContain('PIN_NO_BORRADO');
    expect(textos.indexOf('PIN_NO_BORRADO')).toBeLessThan(textos.indexOf('ENCENDIDO PHP 8.3'));
    await m.svc.detener();
  });

  it('el servicio se vuelve a buscar al ejecutar y una acción apagada entre medias no corre', async () => {
    const m = montar();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    m.servicios.lista = m.servicios.lista.filter((s) => s.id !== 'nginx');
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'DESCONOCIDO Nginx');
    await decir(m, '/apagar mysql', m.tg.enviados().length + 1);
    await m.svc.configurarAcciones({ apagar: false });
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'DESACTIVADA apagar');
    expect(m.servicios.detenidos).toEqual([]);
    await m.svc.detener();
  });

  it('un fallo al ejecutar responde sin el mensaje del error (ni rutas)', async () => {
    const m = montar();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/encender nginx', 3);
    m.servicios.fallar = true;
    m.tg.escribir(55, PIN);
    await hasta(() => ultimo(m).texto === 'FALLO Nginx');
    expect(JSON.stringify(m.tg.enviados())).not.toContain('secreto');
    await m.svc.detener();
  });

  it('límite de acciones por minuto', async () => {
    const m = montar();
    await conPin(m);
    await vinculado(m);
    for (let i = 0; i < MAX_ACCIONES_MINUTO; i++) await decir(m, '/apagar nginx', 3 + i);
    await decir(m, '/apagar nginx', 3 + MAX_ACCIONES_MINUTO);
    expect(ultimo(m).texto).toBe('DEMASIADAS_ACCIONES');
    m.reloj.t += 60_000;
    await decir(m, '/apagar nginx', 4 + MAX_ACCIONES_MINUTO);
    expect(ultimo(m).texto).toBe('PEDIR_PIN APAGAR Nginx?');
    await m.svc.detener();
  });

  it('desvincular o detener anula la acción que esperaba el PIN', async () => {
    const m = montar();
    await conPin(m);
    await vinculado(m);
    await decir(m, '/apagar nginx', 3);
    expect(m.svc['ordenes'].esperaPin(55)).toBe(true);
    await m.svc.desvincular(true);
    expect(m.svc['ordenes'].esperaPin(55)).toBe(false);
    await m.svc.detener();
    expect(m.servicios.detenidos).toEqual([]);
  });

  it('nunca hay más de 10 confirmaciones con botones vivas', async () => {
    const m = montar();
    await vinculado(m);
    const c = m.svc['ordenes'].confirmaciones;
    for (let i = 0; i < 12; i++) await c.pedir(55, 'X', () => Promise.resolve());
    expect(c.cantidad).toBe(10);
    await m.svc.detener();
  });
});

describe('consultas sin PIN (P9b)', () => {
  it('/servicios da los ids de servicios y procesos; /disco el espacio; /eventos los últimos', async () => {
    const m = montar();
    await vinculado(m);
    await decir(m, '/servicios', 3);
    expect(ultimo(m).texto).toBe(
      [
        'SERVICIOS:',
        '• Nginx — nginx (encendido)',
        '• PHP 8.3 — php-8.3 (apagado)',
        '• MySQL — mysql (con error)',
        '',
        'PROCESOS:',
        '• web (mi-sitio.test) — proy-mi-sitio-web (encendido)',
        '• cola (mi-sitio.test) — proy-mi-sitio-cola (encendido)',
      ].join('\n'),
    );
    await decir(m, '/disco', 4);
    expect(ultimo(m).texto).toBe('DISCO 50.0 GB DE 200.0 GB (25 %)');
    await decir(m, '/eventos', 5);
    expect(ultimo(m).texto.split('\n')[0]).toBe('EVENTOS:');
    expect(ultimo(m).texto).toContain('/disco');
    expect(m.tg.borrados()).toEqual([]);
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

describe('resolverProceso', () => {
  it('solo el id exacto de un proceso que existe', () => {
    expect(resolverProceso(LISTA_PROCESOS, 'proy-mi-sitio-web')?.id).toBe('proy-mi-sitio-web');
    expect(resolverProceso(LISTA_PROCESOS, ' proy-mi-sitio-web ')?.id).toBe('proy-mi-sitio-web');
    expect(resolverProceso(LISTA_PROCESOS, 'PROY-MI-SITIO-WEB')).toBeNull();
    expect(resolverProceso(LISTA_PROCESOS, 'web (mi-sitio.test)')).toBeNull();
    expect(resolverProceso(LISTA_PROCESOS, 'proy-mi-sitio-web; calc')).toBeNull();
    expect(resolverProceso(LISTA_PROCESOS, 'nginx')).toBeNull();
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
