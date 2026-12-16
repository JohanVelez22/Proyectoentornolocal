import { describe, expect, it } from 'vitest';
import {
  CorreoAvisos,
  MAX_CORREOS_DIA,
  MAX_CORREOS_DIA_NO_ALARMAS,
  MAX_FALLOS_SEGUIDOS,
  PAUSA_CORREO_MAX_MS,
  PAUSA_CORREO_MS,
  type ConfigCorreoAvisos,
  type DepsCorreoAvisos,
} from '../src/avisos/correoAvisos';
import type { MensajeCorreo, ResultadoEnvio } from '../src/correo/probarEnvio';
import type { ProveedorSmtp } from '../src/correo/proveedores';

/** P4b: avisos por correo. Nunca se envía nada de verdad: el envío es un doble. */

const PROVEEDOR: ProveedorSmtp = {
  id: 'mio',
  nombre: 'Mi correo',
  host: 'smtp.example.com',
  puerto: 587,
  seguridad: 'starttls',
  usuario: 'yo@example.com',
};
const CLAVE = 'clave-del-smtp-1234';

interface Montaje {
  correo: CorreoAvisos;
  cfg: ConfigCorreoAvisos;
  enviados: { para: string; clave: string; mensaje: MensajeCorreo }[];
  resultado: { valor: ResultadoEnvio };
  pausas: number;
  reloj: { t: number };
  clave: { valor: string | null };
}

function montar(extra: Partial<DepsCorreoAvisos> = {}): Montaje {
  const m: Montaje = {
    cfg: {
      activo: true,
      proveedorId: 'mio',
      para: 'destino@example.com',
      alarmas: true,
      version: true,
      repos: true,
    },
    enviados: [],
    resultado: { valor: { ok: true, idMensaje: '<1@x>' } },
    pausas: 0,
    reloj: { t: 1_800_000_000_000 },
    clave: { valor: CLAVE },
    correo: null as unknown as CorreoAvisos,
  };
  m.correo = new CorreoAvisos({
    config: () => Promise.resolve({ ...m.cfg }),
    proveedor: (id) =>
      id === 'mio' ? Promise.resolve(PROVEEDOR) : Promise.reject(new Error('no existe')),
    clave: () => Promise.resolve(m.clave.valor),
    enviar: (_p, clave, para, mensaje) => {
      m.enviados.push({ para, clave, mensaje });
      return Promise.resolve(m.resultado.valor);
    },
    alPausar: () => void m.pausas++,
    ahora: () => m.reloj.t,
    ...extra,
  });
  return m;
}

const MENSAJE: MensajeCorreo = { asunto: 'Recordatorio: Reunión', texto: 'Revisar la propuesta' };

describe('avisos por correo', () => {
  it('apagado por omisión: con activo en false no se envía nada', async () => {
    const m = montar();
    m.cfg.activo = false;
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('apagado');
    expect(m.enviados).toEqual([]);
  });

  it('envía al destinatario configurado con la clave del almacén', async () => {
    const m = montar();
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('enviado');
    expect(m.enviados).toEqual([{ para: 'destino@example.com', clave: CLAVE, mensaje: MENSAJE }]);
    expect(m.correo.estado()).toEqual({ enviadosHoy: 1, pausado: false, pausadoHasta: null });
  });

  it('cada categoría se puede apagar por separado', async () => {
    const m = montar();
    m.cfg.repos = false;
    expect(await m.correo.avisar('repos', MENSAJE)).toBe('apagado');
    expect(await m.correo.avisar('version', MENSAJE)).toBe('enviado');
    expect(m.enviados).toHaveLength(1);
  });

  it('sin proveedor, sin destinatario válido o sin clave no se envía', async () => {
    const m = montar();
    m.cfg.proveedorId = null;
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('sin_configurar');
    m.cfg.proveedorId = 'mio';
    m.cfg.para = 'no es un correo';
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('sin_configurar');
    m.cfg.para = 'destino@example.com';
    m.clave.valor = null;
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('fallo');
    m.clave.valor = CLAVE;
    m.cfg.proveedorId = 'borrado';
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('fallo');
    expect(m.enviados).toEqual([]);
  });

  it('el asunto va en una línea y nada con forma de clave sale en el correo', async () => {
    const m = montar();
    await m.correo.avisar('alarmas', {
      asunto: 'Uno\r\nBcc: otro@example.com',
      texto: 'token sk-proj-AbCdEfGh1234567890ZyXwVuTs\u0007\nsegunda línea',
    });
    const { mensaje } = m.enviados[0]!;
    expect(mensaje.asunto).toBe('Uno Bcc: otro@example.com');
    expect(mensaje.texto).not.toContain('sk-proj-AbCdEfGh1234567890ZyXwVuTs');
    expect(mensaje.texto).toContain('\nsegunda línea');
    expect(mensaje.texto).not.toContain('\u0007');
  });

  it(`como mucho ${MAX_CORREOS_DIA} correos al día; al pasar el día vuelve a enviar`, async () => {
    const m = montar();
    for (let i = 0; i < MAX_CORREOS_DIA; i++) {
      expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('enviado');
    }
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('limite');
    expect(m.enviados).toHaveLength(MAX_CORREOS_DIA);
    m.reloj.t += 24 * 3_600_000 + 1;
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('enviado');
  });

  it('muchos envíos pedidos a la vez no pasan del cupo del día', async () => {
    const m = montar();
    const avisos = await Promise.all(
      Array.from({ length: MAX_CORREOS_DIA * 3 }, () => m.correo.avisar('alarmas', MENSAJE)),
    );
    expect(avisos.filter((r) => r === 'enviado')).toHaveLength(MAX_CORREOS_DIA);
    expect(m.enviados).toHaveLength(MAX_CORREOS_DIA);
    const otro = montar();
    const pruebas = await Promise.allSettled(
      Array.from({ length: MAX_CORREOS_DIA * 3 }, () => otro.correo.probar(true, MENSAJE)),
    );
    expect(pruebas.filter((r) => r.status === 'fulfilled')).toHaveLength(MAX_CORREOS_DIA);
    expect(otro.enviados).toHaveLength(MAX_CORREOS_DIA);
  });

  it('lo que no es una alarma tiene su tope y deja cupo para las alarmas', async () => {
    const m = montar();
    for (let i = 0; i < MAX_CORREOS_DIA; i++) {
      await m.correo.avisar(i % 2 === 0 ? 'repos' : 'version', MENSAJE);
    }
    expect(m.enviados).toHaveLength(MAX_CORREOS_DIA_NO_ALARMAS);
    expect(await m.correo.avisar('repos', MENSAJE)).toBe('limite');
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('enviado');
  });

  it('un envío que no llega a salir (sin clave) no gasta cupo', async () => {
    const m = montar();
    m.clave.valor = null;
    for (let i = 0; i < MAX_CORREOS_DIA + 5; i++) await m.correo.avisar('repos', MENSAJE);
    await expect(m.correo.probar(true, MENSAJE)).rejects.toMatchObject({
      codigo: 'correo.sin_clave',
    });
    expect(m.correo.estado().enviadosHoy).toBe(0);
    m.clave.valor = CLAVE;
    m.correo.reanudar();
    expect(await m.correo.avisar('repos', MENSAJE)).toBe('enviado');
  });

  it(`tras ${MAX_FALLOS_SEGUIDOS} fallos seguidos se pausa y avisa una vez; una prueba buena lo reanuda`, async () => {
    const m = montar();
    m.resultado.valor = { ok: false, codigo: 'correo.auth' };
    for (let i = 0; i < MAX_FALLOS_SEGUIDOS; i++) {
      expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('fallo');
    }
    expect(m.pausas).toBe(1);
    expect(m.correo.estado().pausado).toBe(true);
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('pausado');
    expect(m.enviados).toHaveLength(MAX_FALLOS_SEGUIDOS);
    m.resultado.valor = { ok: true, idMensaje: '<2@x>' };
    expect(await m.correo.probar(true, MENSAJE)).toEqual({ ok: true, idMensaje: '<2@x>' });
    expect(m.correo.estado().pausado).toBe(false);
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('enviado');
  });

  it('la pausa caduca sola: tras ella se intenta una vez y, si vuelve a fallar, dura el doble (N8)', async () => {
    const hasta: number[] = [];
    const m = montar({ alPausar: (h) => void hasta.push(h) });
    m.resultado.valor = { ok: false, codigo: 'correo.auth' };
    for (let i = 0; i < MAX_FALLOS_SEGUIDOS; i++) await m.correo.avisar('alarmas', MENSAJE);
    // El aviso de la pausa dice hasta cuándo.
    expect(hasta).toEqual([m.reloj.t + PAUSA_CORREO_MS]);
    expect(m.correo.estado().pausadoHasta).toBe(new Date(hasta[0]!).toISOString());
    m.reloj.t += PAUSA_CORREO_MS - 1;
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('pausado');
    // Caducó: un solo intento; como falla, otra pausa (más larga) y otro aviso.
    m.reloj.t += 1;
    expect(m.correo.estado()).toMatchObject({ pausado: false, pausadoHasta: null });
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('fallo');
    expect(hasta).toEqual([hasta[0], m.reloj.t + 2 * PAUSA_CORREO_MS]);
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('pausado');
    // Nunca pasa del tope.
    for (let i = 0; i < 10; i++) {
      m.reloj.t = hasta[hasta.length - 1]!;
      await m.correo.avisar('alarmas', MENSAJE);
    }
    expect(hasta[hasta.length - 1]! - m.reloj.t).toBe(PAUSA_CORREO_MAX_MS);
    // El servidor volvió: al caducar la pausa el correo sale y todo vuelve a empezar.
    m.reloj.t = hasta[hasta.length - 1]!;
    m.resultado.valor = { ok: true, idMensaje: '<3@x>' };
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('enviado');
    expect(m.correo.estado().pausado).toBe(false);
  });

  it('«Reintentar» levanta la pausa sin esperar a que caduque (N8)', async () => {
    const m = montar();
    m.resultado.valor = { ok: false, codigo: 'correo.auth' };
    for (let i = 0; i < MAX_FALLOS_SEGUIDOS; i++) await m.correo.avisar('alarmas', MENSAJE);
    expect(m.correo.estado().pausado).toBe(true);
    m.correo.reanudar();
    m.resultado.valor = { ok: true, idMensaje: '<4@x>' };
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('enviado');
  });

  it('«Enviar prueba» exige la confirmación exacta y vale con los avisos apagados', async () => {
    const m = montar();
    m.cfg.activo = false;
    for (const malo of [false, undefined, 'true', 1]) {
      await expect(m.correo.probar(malo as unknown as true, MENSAJE)).rejects.toMatchObject({
        codigo: 'chat.sin_confirmar',
      });
    }
    expect(m.enviados).toEqual([]);
    expect(await m.correo.probar(true, MENSAJE)).toMatchObject({ ok: true });
    expect(m.enviados).toHaveLength(1);
  });

  it('«Enviar prueba» dice por qué no puede: sin destinatario o sin clave', async () => {
    const m = montar();
    m.cfg.para = '';
    await expect(m.correo.probar(true, MENSAJE)).rejects.toMatchObject({
      codigo: 'correo.destinatario_invalido',
    });
    m.cfg.para = 'destino@example.com';
    m.clave.valor = '';
    await expect(m.correo.probar(true, MENSAJE)).rejects.toMatchObject({
      codigo: 'correo.sin_clave',
    });
    expect(m.enviados).toEqual([]);
  });

  it('la clave no aparece en el estado ni en lo que devuelve', async () => {
    const m = montar();
    const r = await m.correo.avisar('alarmas', MENSAJE);
    expect(JSON.stringify([r, m.correo.estado()])).not.toContain(CLAVE);
  });
});
