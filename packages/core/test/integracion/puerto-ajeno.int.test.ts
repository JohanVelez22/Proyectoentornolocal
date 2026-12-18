/**
 * Un PostgreSQL ajeno ya ocupa el 5432 (el instalador oficial, FlyEnv…): el de WolfCore Dev se
 * enciende solo en otro puerto y el ajeno no se toca. Si el equipo no tiene ninguno, el puerto lo
 * ocupa un servidor TCP de la propia prueba.
 */
import { randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { afterAll, expect, it } from 'vitest';
import { Nucleo } from '../../src/nucleo';
import { versionPrimerosPasos } from '../../src/primerosPasos/perfiles';
import { esWindows, esperar, fetchConCache, limpiarBase, plataformaSegura } from './comun';

const base = path.join(os.tmpdir(), `pel-puerto-${randomBytes(4).toString('hex')}`);
const log = (...a: unknown[]): void => console.log('[puerto]', ...a);
let nucleo: Nucleo | null = null;
let tapon: net.Server | null = null;

afterAll(async () => {
  await nucleo?.cerrar({ detenerServicios: true }).catch((e: unknown) => log('cerrar:', e));
  await new Promise<void>((ok) => (tapon ? tapon.close(() => ok()) : ok()));
  if (esWindows) limpiarBase(base, log);
}, 120_000);

it.skipIf(!esWindows)(
  'con el 5432 ocupado por otro programa, PostgreSQL arranca en otro puerto y sirve',
  async () => {
    mkdirSync(path.join(base, 'Documentos'), { recursive: true });
    writeFileSync(path.join(base, 'hosts-copia'), '127.0.0.1 localhost\r\n');
    const plataforma = plataformaSegura(
      path.join(base, 'hosts-copia'),
      path.join(base, 'Documentos'),
    );
    if (!(await plataforma.quienUsaPuerto(5432))) {
      tapon = net.createServer();
      await new Promise<void>((ok) => tapon!.listen(5432, '127.0.0.1', () => ok()));
    }
    const antes = await plataforma.quienUsaPuerto(5432);
    expect(antes).not.toBeNull();
    nucleo = await Nucleo.crear({
      barrerHuerfanos: false,
      base,
      plataforma,
      fetch: fetchConCache(log),
    });
    const x = nucleo;
    await x.instalador.instalar(
      versionPrimerosPasos('postgresql', await x.listarVersiones('postgresql'))!,
    );
    await x.servicios.iniciar('postgresql');
    const propio = await esperar(
      'postgresql',
      async () => {
        const s = (await x.estadoGeneral()).servicios.find((e) => e.id === 'postgresql');
        return s?.estado === 'encendido' ? s : null;
      },
      120_000,
    );
    log('ajeno', antes, 'propio', propio.puertos);
    expect(propio.puertos[0]).not.toBe(5432);
    await x.crearBase('postgresql', 'tienda');
    expect(JSON.stringify(await x.listarBases('postgresql'))).toContain('tienda');
    expect(await plataforma.quienUsaPuerto(5432)).toEqual(antes);
  },
  600_000,
);
