import { EventEmitter } from 'node:events';
import { describe, expect, it } from 'vitest';
import {
  consultaUdp,
  limpiar,
  nombreDeMdns,
  nombreDeNbstat,
  nombreMdns,
  nombreNetbios,
  paqueteNbstat,
  paquetePtrMdns,
  PUERTO_MDNS,
  PUERTO_NETBIOS,
  type ConsultaUdp,
  type SocketUdp,
} from '../src/miRed/nombres';

/** Respuesta NBSTAT armada a mano: nombres con su sufijo y bandera de grupo. */
function respuestaNbstat(
  id: number,
  nombres: { n: string; sufijo: number; grupo?: boolean }[],
  cambio: { respuesta?: boolean; rcode?: number } = {},
): Buffer {
  const cab = Buffer.alloc(12);
  cab.writeUInt16BE(id, 0);
  cab.writeUInt16BE((cambio.respuesta === false ? 0 : 0x8400) | (cambio.rcode ?? 0), 2);
  cab.writeUInt16BE(1, 6);
  const nombre = Buffer.concat([
    Buffer.from([32]),
    Buffer.from('CK' + 'A'.repeat(30)),
    Buffer.from([0]),
  ]);
  const fijo = Buffer.alloc(10);
  fijo.writeUInt16BE(0x21, 0);
  fijo.writeUInt16BE(1, 2);
  const filas = nombres.map((x) => {
    const f = Buffer.alloc(18, 0x20);
    f.write(x.n, 0, 'ascii');
    f[15] = x.sufijo;
    f.writeUInt16BE(x.grupo ? 0x8400 : 0x0400, 16);
    return f;
  });
  const datos = Buffer.concat([Buffer.from([nombres.length]), ...filas, Buffer.alloc(46)]);
  fijo.writeUInt16BE(datos.length, 8);
  return Buffer.concat([cab, nombre, fijo, datos]);
}

/** Respuesta mDNS con un PTR (nombre completo con punteros de compresión opcionales). */
function respuestaMdns(
  id: number,
  ip: string,
  ptr: string,
  opciones: { sinRespuesta?: boolean } = {},
): Buffer {
  const pregunta = paquetePtrMdns(ip, id).subarray(12);
  const cab = Buffer.alloc(12);
  cab.writeUInt16BE(id, 0);
  cab.writeUInt16BE(0x8400, 2);
  cab.writeUInt16BE(1, 4);
  cab.writeUInt16BE(opciones.sinRespuesta ? 0 : 1, 6);
  if (opciones.sinRespuesta) return Buffer.concat([cab, pregunta]);
  const nombrePtr = Buffer.concat([
    ...ptr.split('.').flatMap((e) => [Buffer.from([e.length]), Buffer.from(e)]),
    Buffer.from([0]),
  ]);
  const reg = Buffer.alloc(12);
  // Nombre del registro: puntero de compresión al de la pregunta (en el byte 12).
  reg.writeUInt16BE(0xc00c, 0);
  reg.writeUInt16BE(12, 2);
  reg.writeUInt16BE(1, 4);
  reg.writeUInt32BE(120, 6);
  reg.writeUInt16BE(nombrePtr.length, 10);
  return Buffer.concat([cab, pregunta, reg, nombrePtr]);
}

describe('nombres por NetBIOS (G3s)', () => {
  it('la consulta NBSTAT del comodín mide 50 bytes y lleva el tipo 0x21', () => {
    const p = paqueteNbstat(0x1234);
    expect(p).toHaveLength(50);
    expect(p.readUInt16BE(0)).toBe(0x1234);
    expect(p.readUInt16BE(4)).toBe(1);
    expect(p.toString('ascii', 13, 45)).toBe('CK' + 'A'.repeat(30));
    expect(p.readUInt16BE(46)).toBe(0x21);
    expect(p.readUInt16BE(48)).toBe(1);
  });

  it('toma el nombre de equipo (sufijo 00, sin grupo) y no el del grupo de trabajo', () => {
    const r = respuestaNbstat(7, [
      { n: 'WORKGROUP', sufijo: 0, grupo: true },
      { n: 'PC-OFICINA', sufijo: 0 },
      { n: 'PC-OFICINA', sufijo: 0x20 },
    ]);
    expect(nombreDeNbstat(r, 7)).toBe('PC-OFICINA');
  });

  it('rechaza respuestas de otra consulta, con error, sin nombre o truncadas', () => {
    const buena = respuestaNbstat(7, [{ n: 'PC', sufijo: 0 }]);
    expect(nombreDeNbstat(buena, 8)).toBeNull();
    expect(
      nombreDeNbstat(respuestaNbstat(7, [{ n: 'PC', sufijo: 0 }], { rcode: 3 }), 7),
    ).toBeNull();
    expect(
      nombreDeNbstat(respuestaNbstat(7, [{ n: 'PC', sufijo: 0 }], { respuesta: false }), 7),
    ).toBeNull();
    expect(
      nombreDeNbstat(respuestaNbstat(7, [{ n: 'GRUPO', sufijo: 0, grupo: true }]), 7),
    ).toBeNull();
    expect(nombreDeNbstat(buena.subarray(0, 40), 7)).toBeNull();
    expect(nombreDeNbstat(Buffer.alloc(0), 7)).toBeNull();
    expect(nombreDeNbstat(Buffer.alloc(2000, 1), 7)).toBeNull();
  });

  it('quita los caracteres de control del nombre', () => {
    const r = respuestaNbstat(1, [{ n: 'A\u0007B', sufijo: 0 }]);
    expect(nombreDeNbstat(r, 1)).toBe('AB');
  });

  it('nombreNetbios pregunta al puerto 137 con el ID y lee la respuesta', async () => {
    const pedidos: { ip: string; puerto: number; paquete: Buffer }[] = [];
    const consulta: ConsultaUdp = async (ip, puerto, paquete) => {
      pedidos.push({ ip, puerto, paquete });
      return respuestaNbstat(paquete.readUInt16BE(0), [{ n: 'IMPRESORA', sufijo: 0 }]);
    };
    expect(await nombreNetbios('192.168.1.30', consulta)).toBe('IMPRESORA');
    expect(pedidos).toHaveLength(1);
    expect(pedidos[0]).toMatchObject({ ip: '192.168.1.30', puerto: PUERTO_NETBIOS });
    expect(await nombreNetbios('192.168.1.31', async () => null)).toBeNull();
  });
});

describe('nombres por mDNS (G3s)', () => {
  it('la consulta pide el PTR inverso con el bit de respuesta unicast', () => {
    const p = paquetePtrMdns('192.168.1.30', 0x00aa);
    expect(p.readUInt16BE(0)).toBe(0xaa);
    expect(p.readUInt16BE(4)).toBe(1);
    const texto = p.toString('latin1');
    expect(texto).toContain('30');
    expect(texto).toContain('in-addr');
    expect(texto).toContain('arpa');
    expect(p.readUInt16BE(p.length - 4)).toBe(12);
    expect(p.readUInt16BE(p.length - 2)).toBe(0x8001);
  });

  it('lee el PTR de la respuesta, también con compresión, y quita «.local»', () => {
    expect(nombreDeMdns(respuestaMdns(5, '192.168.1.30', 'iphone-de-ana.local'), 5)).toBe(
      'iphone-de-ana',
    );
    expect(nombreDeMdns(respuestaMdns(5, '192.168.1.30', 'impresora.lan'), 5)).toBe(
      'impresora.lan',
    );
  });

  it('descarta respuestas de otra consulta, sin respuesta o mal formadas', () => {
    const buena = respuestaMdns(5, '192.168.1.30', 'pc.local');
    expect(nombreDeMdns(buena, 6)).toBeNull();
    expect(
      nombreDeMdns(respuestaMdns(5, '192.168.1.30', 'pc.local', { sinRespuesta: true }), 5),
    ).toBeNull();
    expect(nombreDeMdns(buena.subarray(0, 30), 5)).toBeNull();
    expect(nombreDeMdns(Buffer.alloc(0), 5)).toBeNull();
    // Un bucle de punteros no cuelga ni lanza.
    const bucle = Buffer.from(buena);
    bucle.writeUInt16BE(0xc00c, bucle.length - 4);
    expect(() => nombreDeMdns(bucle, 5)).not.toThrow();
  });

  it('nombreMdns pregunta al puerto 5353', async () => {
    let usado = 0;
    const consulta: ConsultaUdp = async (ip, puerto, paquete) => {
      usado = puerto;
      return respuestaMdns(paquete.readUInt16BE(0), ip, 'nas.local');
    };
    expect(await nombreMdns('192.168.1.50', consulta)).toBe('nas');
    expect(usado).toBe(PUERTO_MDNS);
  });
});

/** Socket UDP simulado: guarda lo enviado y deja al test inyectar respuestas. */
class SocketFalso extends EventEmitter implements SocketUdp {
  enviados: { msg: Buffer; puerto: number; ip: string }[] = [];
  cerrado = 0;
  send(msg: Buffer, puerto: number, ip: string, f?: (e: Error | null) => void): void {
    this.enviados.push({ msg, puerto, ip });
    f?.(null);
  }
  close(): void {
    this.cerrado++;
  }
}

describe('consultaUdp (G3s)', () => {
  it('manda el paquete, devuelve la respuesta del mismo origen y cierra el socket', async () => {
    const s = new SocketFalso();
    const p = consultaUdp('192.168.1.9', 137, Buffer.from('q'), 500, undefined, () => s);
    s.emit('message', Buffer.from('intruso'), { address: '192.168.1.200', port: 137 });
    s.emit('message', Buffer.from('otro-puerto'), { address: '192.168.1.9', port: 9999 });
    s.emit('message', Buffer.from('ok'), { address: '192.168.1.9', port: 137 });
    expect((await p)?.toString()).toBe('ok');
    expect(s.enviados).toEqual([{ msg: Buffer.from('q'), puerto: 137, ip: '192.168.1.9' }]);
    expect(s.cerrado).toBe(1);
  });

  it('sin respuesta a tiempo devuelve null y cierra', async () => {
    const s = new SocketFalso();
    expect(await consultaUdp('10.0.0.5', 137, Buffer.from('q'), 5, undefined, () => s)).toBeNull();
    expect(s.cerrado).toBe(1);
  });

  it('al cancelar o con un error devuelve null y cierra una sola vez', async () => {
    const s1 = new SocketFalso();
    const ctl = new AbortController();
    const p1 = consultaUdp('10.0.0.5', 137, Buffer.from('q'), 5000, ctl.signal, () => s1);
    ctl.abort();
    expect(await p1).toBeNull();
    expect(s1.cerrado).toBe(1);
    const s2 = new SocketFalso();
    const p2 = consultaUdp('10.0.0.5', 137, Buffer.from('q'), 5000, undefined, () => s2);
    s2.emit('error', new Error('boom'));
    s2.emit('error', new Error('otra vez'));
    expect(await p2).toBeNull();
    expect(s2.cerrado).toBe(1);
  });

  it('nunca envía a una IP que no sea privada ni abre socket', async () => {
    let creados = 0;
    const crear = (): SocketFalso => {
      creados++;
      return new SocketFalso();
    };
    for (const ip of ['8.8.8.8', '127.0.0.1', '192.168.1.0/24', 'router.lan', '192.168.001.5']) {
      expect(await consultaUdp(ip, 137, Buffer.from('q'), 5, undefined, crear)).toBeNull();
    }
    expect(creados).toBe(0);
  });

  it('si no se puede crear el socket o enviar, devuelve null', async () => {
    expect(
      await consultaUdp('10.0.0.5', 137, Buffer.from('q'), 5, undefined, () => {
        throw new Error('sin permisos');
      }),
    ).toBeNull();
    const s = new SocketFalso();
    s.send = () => {
      throw new Error('red caída');
    };
    expect(await consultaUdp('10.0.0.5', 137, Buffer.from('q'), 5, undefined, () => s)).toBeNull();
    expect(s.cerrado).toBe(1);
  });
});

describe('limpiar: nombre de equipo mostrable (G3s)', () => {
  it('quita controles, marcas bidi, ancho cero y separadores de línea', () => {
    expect(limpiar('PC\u202Eatad\u202C-sala')).toBe('PCatad-sala');
    expect(limpiar('a\u2066b\u2069c\u200Bd\uFEFFe')).toBe('abcde');
    expect(limpiar('uno\u2028dos\u2029tres\u0000\u001B\u009Fcuatro\u007F')).toBe(
      'unodostrescuatro',
    );
    expect(limpiar('\u202A\u200B')).toBeNull();
    expect(limpiar('  Salón-1  ')).toBe('Salón-1');
  });
});
