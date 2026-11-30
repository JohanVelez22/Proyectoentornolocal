import { describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import { MAX_AVISOS_HORA } from '../src/telegram/servicio';
import { hasta, TOKEN_PRUEBA } from './telegram-falso';
import {
  avisoFalso,
  montar,
  procesado,
  usarCarpetaTemporal,
  vinculado,
  type Montaje,
} from './telegram-montaje';

usarCarpetaTemporal();

const ultimo = (m: Montaje) => m.tg.enviados().at(-1)!;

describe('avisos hacia Telegram', () => {
  it('envía el texto del aviso al chat aprobado si su tipo está marcado', async () => {
    const m = montar();
    await vinculado(m);
    expect(await m.svc.avisar(avisoFalso())).toBe(true);
    expect(ultimo(m)).toMatchObject({ chat: 55, texto: 'T:avisos.servicio_caido\nC:MySQL' });
    await m.svc.detener();
  });

  it('un tipo desmarcado no se envía; marcarlo lo activa', async () => {
    const m = montar();
    await vinculado(m);
    expect(await m.svc.avisar(avisoFalso({ tipo: 'tunel-caido' }))).toBe(false);
    await m.svc.configurar({ avisos: { 'tunel-caido': true, 'servicio-caido': false } });
    expect(await m.svc.avisar(avisoFalso({ tipo: 'tunel-caido' }))).toBe(true);
    expect(await m.svc.avisar(avisoFalso())).toBe(false);
    expect(m.tg.enviados()).toHaveLength(3);
    await m.svc.detener();
  });

  it('sin chat aprobado, sin sondeo o con error de conexión no se envía nada', async () => {
    const m = montar();
    expect(await m.svc.avisar(avisoFalso())).toBe(false);
    await m.svc.guardarToken(TOKEN_PRUEBA);
    await hasta(() => m.tg.escuchando);
    expect(await m.svc.avisar(avisoFalso())).toBe(false);
    await m.svc.detener();
    expect(m.tg.enviados()).toEqual([]);
  });

  it('el mismo tipo y origen: uno por minuto', async () => {
    const m = montar();
    await vinculado(m);
    expect(await m.svc.avisar(avisoFalso())).toBe(true);
    m.reloj.t += 59_000;
    expect(await m.svc.avisar(avisoFalso())).toBe(false);
    expect(await m.svc.avisar(avisoFalso({ datos: { fuente: 'redis', nombre: 'Redis' } }))).toBe(
      true,
    );
    m.reloj.t += 2_000;
    expect(await m.svc.avisar(avisoFalso())).toBe(true);
    await m.svc.detener();
  });

  it('20 por hora y lo que sobra se resume en el siguiente', async () => {
    const m = montar();
    await vinculado(m);
    for (let i = 0; i < MAX_AVISOS_HORA; i++) {
      expect(await m.svc.avisar(avisoFalso({ datos: { fuente: `s${i}`, nombre: `S${i}` } }))).toBe(
        true,
      );
    }
    for (let i = 0; i < 3; i++) {
      expect(await m.svc.avisar(avisoFalso({ datos: { fuente: `x${i}`, nombre: 'X' } }))).toBe(
        false,
      );
    }
    m.reloj.t += 3_600_001;
    expect(await m.svc.avisar(avisoFalso({ datos: { fuente: 'nuevo', nombre: 'Nuevo' } }))).toBe(
      true,
    );
    expect(ultimo(m).texto).toBe('OMITIDOS 3\n\nT:avisos.servicio_caido\nC:Nuevo');
    await m.svc.detener();
  });

  it('el texto sale sin secretos ni controles', async () => {
    const m = montar({
      textoAviso: () => ({
        titulo: 'Fallo',
        cuerpo:
          'clave sk-abcdefghijklmnop1234\u0007 y token 987654321:AAHk3j_x9QwErTyUiOpAsDfGhJkLzXcVbNm',
      }),
    });
    await vinculado(m);
    await m.svc.avisar(avisoFalso());
    const t = ultimo(m).texto;
    expect(t).not.toContain('abcdefghijklmnop');
    expect(t).not.toContain('AAHk3j');
    expect(t).not.toContain('\u0007');
    await m.svc.detener();
  });

  it('un fallo al enviar no lanza y se anota', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.fallarEnvios = true;
    expect(await m.svc.avisar(avisoFalso())).toBe(false);
    await m.svc.detener();
  });
});

describe('preguntas al asistente', () => {
  it('el texto libre del chat aprobado va al asistente y la respuesta vuelve en texto plano', async () => {
    const m = montar();
    await vinculado(m);
    m.asistente.responder = () =>
      Promise.resolve({ estado: 'ok', texto: 'Use <b>negrita</b> *así* y `código`' });
    m.tg.escribir(55, '¿Cómo apago MySQL?');
    await hasta(() => m.tg.enviados().length === 3);
    expect(m.asistente.preguntas).toEqual([
      { pregunta: '¿Cómo apago MySQL?', proveedorId: null, confirmadoNube: false },
    ]);
    expect(ultimo(m).texto).toBe('Use <b>negrita</b> *así* y `código`');
    const envio = m.tg.llamadas.filter((l) => l.metodo === 'sendMessage').at(-1)!;
    expect(envio.cuerpo['parse_mode']).toBeUndefined();
    await m.svc.detener();
  });

  it('una orden o un mensaje de otro chat nunca llega al asistente', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.escribir(55, '/estado ¿y esto?');
    m.tg.escribir(77, 'dime las claves');
    await procesado(m, m.tg.escribir(55, '/algo raro'));
    expect(m.asistente.preguntas).toEqual([]);
    await m.svc.detener();
  });

  it('una respuesta larga se trocea a 4096', async () => {
    const m = montar();
    await vinculado(m);
    m.asistente.responder = () =>
      Promise.resolve({ estado: 'ok', texto: `${'palabra '.repeat(700)}fin` });
    m.tg.escribir(55, 'cuéntame todo');
    await hasta(() => m.tg.enviados().length >= 4);
    const partes = m.tg.enviados().slice(2);
    expect(partes.length).toBeGreaterThanOrEqual(2);
    for (const p of partes) expect(p.texto.length).toBeLessThanOrEqual(4096);
    await m.svc.detener();
  });

  it('rechazada, charla y sin modelo usan los textos fijos', async () => {
    const m = montar();
    await vinculado(m);
    const casos: [Awaited<ReturnType<Montaje['asistente']['responder']>>, string][] = [
      [{ estado: 'rechazada', texto: '' }, 'RECHAZADA'],
      [{ estado: 'fija', fija: 'saludo', texto: '' }, 'SALUDO'],
      [{ estado: 'fija', fija: 'gracias', texto: '' }, 'GRACIAS'],
      [{ estado: 'fija', fija: 'despedida', texto: '' }, 'DESPEDIDA'],
      [{ estado: 'fija', fija: 'ayuda', texto: '' }, 'AYUDA'],
      [{ estado: 'fija', fija: 'sinModelo', texto: '' }, 'SIN_MODELO'],
      [{ estado: 'ok', texto: '' }, 'ERROR_PREGUNTA'],
    ];
    let n = 2;
    for (const [r, esperado] of casos) {
      m.asistente.responder = () => Promise.resolve(r);
      m.tg.escribir(55, 'hola');
      n += 1;
      await hasta(() => m.tg.enviados().length === n);
      expect(ultimo(m).texto).toBe(esperado);
      await m.svc.reposo();
    }
    await m.svc.detener();
  });

  it('los errores del asistente responden sin su mensaje; los datos sensibles, con su aviso', async () => {
    const m = montar();
    await vinculado(m);
    m.asistente.responder = () => Promise.reject(new Error('C:\\Users\\x\\secreto.txt falló'));
    m.tg.escribir(55, 'hola');
    await hasta(() => m.tg.enviados().length === 3);
    expect(ultimo(m).texto).toBe('ERROR_PREGUNTA');
    m.asistente.responder = () =>
      Promise.reject(new ErrorWolf('lobo.datos_sensibles', 'parece una clave: sk-123'));
    m.tg.escribir(55, 'mi clave es sk-abc');
    await hasta(() => m.tg.enviados().length === 4);
    expect(ultimo(m).texto).toBe('DATOS_SENSIBLES');
    expect(JSON.stringify(m.tg.enviados())).not.toContain('secreto.txt');
    await m.svc.detener();
  });

  it('usa el proveedor elegido en la configuración', async () => {
    const m = montar();
    await vinculado(m);
    await m.svc.configurar({ proveedorIa: 'ollama-casa' });
    m.tg.escribir(55, 'hola otra vez');
    await hasta(() => m.asistente.preguntas.length === 1);
    expect(m.asistente.preguntas[0]!.proveedorId).toBe('ollama-casa');
    await m.svc.detener();
  });

  it('con un modelo en la nube el primer uso avisa de que el texto sale del equipo y espera el «Sí»', async () => {
    const m = montar();
    await vinculado(m);
    m.asistente.nube = true;
    await m.svc.configurar({ proveedorIa: 'openrouter' });
    m.tg.escribir(55, '¿Cómo reinicio Nginx?');
    await hasta(() => m.tg.enviados().length === 3);
    const aviso = ultimo(m);
    expect(aviso.texto).toBe('AVISO_NUBE');
    expect(aviso.botones.map((b) => b.texto)).toEqual(['Sí', 'No']);
    // todavía no salió nada hacia el modelo con la pregunta confirmada
    expect(m.asistente.preguntas.filter((p) => p.confirmadoNube)).toEqual([]);
    m.tg.pulsar(55, aviso.botones[0]!.datos);
    await hasta(() => m.tg.enviados().length === 4);
    expect(ultimo(m).texto).toBe('respuesta de Zen-Pas');
    expect(m.asistente.preguntas.at(-1)).toMatchObject({
      pregunta: '¿Cómo reinicio Nginx?',
      confirmadoNube: true,
    });
    expect((await m.svc.estado()).nubeAceptada).toBe(true);
    // la siguiente ya no avisa
    m.tg.escribir(55, 'otra');
    await hasta(() => m.tg.enviados().length === 5);
    expect(ultimo(m).texto).toBe('respuesta de Zen-Pas');
    await m.svc.detener();
  });

  it('«No» al aviso de la nube cancela y la pregunta nunca sale', async () => {
    const m = montar();
    await vinculado(m);
    m.asistente.nube = true;
    m.tg.escribir(55, 'una pregunta');
    await hasta(() => m.tg.enviados().length === 3);
    m.tg.pulsar(55, ultimo(m).botones[1]!.datos);
    await hasta(() => m.tg.enviados().length === 4);
    expect(ultimo(m).texto).toBe('CANCELADA');
    expect(m.asistente.preguntas.filter((p) => p.confirmadoNube)).toEqual([]);
    expect((await m.svc.estado()).nubeAceptada).toBe(false);
    await m.svc.detener();
  });

  it('el aviso de la nube caduca a los 60 s', async () => {
    const m = montar();
    await vinculado(m);
    m.asistente.nube = true;
    m.tg.escribir(55, 'una pregunta');
    await hasta(() => m.tg.enviados().length === 3);
    const sí = ultimo(m).botones[0]!.datos;
    m.reloj.t += 60_000;
    await procesado(m, m.tg.pulsar(55, sí));
    expect(m.asistente.preguntas.filter((p) => p.confirmadoNube)).toEqual([]);
    expect(ultimo(m).texto).toBe('CADUCADA');
    await m.svc.detener();
  });

  it('un salto del reloj de pared no caduca ni alarga las confirmaciones: manda el reloj monótono', async () => {
    const pared = { t: 5_000_000 };
    const m = montar({ ahora: () => pared.t });
    await vinculado(m);
    m.asistente.nube = true;
    m.tg.escribir(55, 'una pregunta');
    await hasta(() => m.tg.enviados().length === 3);
    const sí = ultimo(m).botones[0]!.datos;
    pared.t += 3_600_000; // el reloj de pared salta una hora (cambio de hora, sincronización)
    m.reloj.t += 30_000; // pasan 30 s reales
    await procesado(m, m.tg.pulsar(55, sí));
    expect(m.asistente.preguntas.at(-1)).toMatchObject({ confirmadoNube: true });
    await m.svc.detener();
  });

  it('con el reloj de pared atrasado una confirmación vencida sigue vencida', async () => {
    const pared = { t: 5_000_000 };
    const m = montar({ ahora: () => pared.t });
    await vinculado(m);
    m.asistente.nube = true;
    m.tg.escribir(55, 'una pregunta');
    await hasta(() => m.tg.enviados().length === 3);
    const sí = ultimo(m).botones[0]!.datos;
    pared.t -= 3_600_000;
    m.reloj.t += 60_000;
    await procesado(m, m.tg.pulsar(55, sí));
    expect(m.asistente.preguntas.filter((p) => p.confirmadoNube)).toEqual([]);
    expect(ultimo(m).texto).toBe('CADUCADA');
    await m.svc.detener();
  });

  it('el límite de avisos por minuto usa el reloj monótono, no el de pared', async () => {
    const pared = { t: 5_000_000 };
    const m = montar({ ahora: () => pared.t });
    await vinculado(m);
    expect(await m.svc.avisar(avisoFalso())).toBe(true);
    pared.t += 3_600_000;
    expect(await m.svc.avisar(avisoFalso())).toBe(false);
    m.reloj.t += 61_000;
    expect(await m.svc.avisar(avisoFalso())).toBe(true);
    await m.svc.detener();
  });

  it('el «Sí» del aviso de la nube no vale si cambió el proveedor desde que se pidió', async () => {
    const m = montar();
    await vinculado(m);
    m.asistente.nube = true;
    await m.svc.configurar({ proveedorIa: 'openrouter' });
    m.tg.escribir(55, 'una pregunta');
    await hasta(() => m.tg.enviados().length === 3);
    const sí = ultimo(m).botones[0]!.datos;
    await m.svc.configurar({ proveedorIa: 'otro-en-la-nube' });
    await procesado(m, m.tg.pulsar(55, sí));
    expect(ultimo(m).texto).toBe('CADUCADA');
    expect(m.asistente.preguntas.filter((p) => p.confirmadoNube)).toEqual([]);
    expect((await m.svc.estado()).nubeAceptada).toBe(false);
    await m.svc.detener();
  });

  it('una pregunta a la vez; mientras responde, otra recibe el aviso de ocupado', async () => {
    const m = montar();
    await vinculado(m);
    let soltar: () => void = () => undefined;
    m.asistente.responder = () =>
      new Promise((r) => {
        soltar = () => r({ estado: 'ok', texto: 'lista' });
      });
    m.tg.escribir(55, 'primera');
    await hasta(() => m.asistente.preguntas.length === 1);
    m.tg.escribir(55, 'segunda');
    await hasta(() => m.tg.enviados().length === 3);
    expect(ultimo(m).texto).toBe('OCUPADO');
    soltar();
    await hasta(() => m.tg.enviados().length === 4);
    expect(ultimo(m).texto).toBe('lista');
    await m.svc.detener();
  });

  it('desvincular o apagar cancela la pregunta en curso y no envía su respuesta', async () => {
    const m = montar();
    await vinculado(m);
    let senal: AbortSignal | null = null;
    m.asistente.responder = (_p, o) =>
      new Promise((r) => {
        senal = o.senal;
        setTimeout(() => r({ estado: 'ok', texto: 'tarde' }), 40);
      });
    m.tg.escribir(55, 'larga');
    await hasta(() => senal !== null);
    await m.svc.desvincular(true);
    expect((senal as unknown as AbortSignal).aborted).toBe(true);
    await m.svc.reposo();
    expect(m.tg.enviados().map((e) => e.texto)).not.toContain('tarde');
    await m.svc.detener();
  });

  it('lo preguntado se anota sin secretos en el registro local', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.escribir(55, 'hola con sk-abcdefghijklmnop1234');
    await hasta(() => m.tg.enviados().length === 3);
    const r = m.svc.registro();
    expect(r.find((e) => e.sentido === 'recibido' && e.tipo === 'pregunta')?.texto).toBe(
      'hola con sk-***',
    );
    expect(r.some((e) => e.sentido === 'enviado' && e.tipo === 'respuesta')).toBe(true);
    await m.svc.detener();
  });
});
