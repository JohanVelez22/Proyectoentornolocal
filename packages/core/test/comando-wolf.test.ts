import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Nucleo } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { ConfigSchema } from '../src/tipos';
import { carpetaTemporal } from './temporales';

let nucleo: Nucleo | null = null;
afterEach(async () => {
  await nucleo?.cerrar({ detenerServicios: false }).catch(() => undefined);
  nucleo = null;
});

async function crear(): Promise<{ n: Nucleo; cli: string }> {
  const dir = await carpetaTemporal('pel-comando-wolf-');
  const base = path.join(dir, 'datos');
  await mkdir(base, { recursive: true });
  await writeFile(path.join(base, 'config.json'), JSON.stringify(ConfigSchema.parse({}), null, 2));
  nucleo = await Nucleo.crear({
    barrerHuerfanos: false,
    base,
    plataforma: new PlataformaFalsa({ carpetaDatos: dir, carpetaInicio: dir }),
    sonda: async () => false,
    fetch: (async () => new Response('{}')) as typeof fetch,
    retrasoNovedadesMs: 60_000,
  });
  return { n: nucleo, cli: path.join(base, 'bin', 'cli') };
}

describe('Nucleo.comandoWolf: lo que ejecutan Claude Desktop y Cursor', () => {
  it('sin el cliente instalado es null', async () => {
    const { n } = await crear();
    expect(await n.comandoWolf()).toBeNull();
  });

  it('prefiere wolf.exe y, si no está, usa wolf.cmd; siempre ruta absoluta de la carpeta de datos', async () => {
    const { n, cli } = await crear();
    await mkdir(cli, { recursive: true });
    await writeFile(path.join(cli, 'wolf.cmd'), '@echo off');
    expect(await n.comandoWolf()).toBe(path.join(cli, 'wolf.cmd'));
    await writeFile(path.join(cli, 'wolf.exe'), 'MZ');
    expect(await n.comandoWolf()).toBe(path.join(cli, 'wolf.exe'));
    expect(path.isAbsolute((await n.comandoWolf())!)).toBe(true);
  });

  it('una carpeta con ese nombre no cuenta como el programa', async () => {
    const { n, cli } = await crear();
    await mkdir(path.join(cli, 'wolf.exe'), { recursive: true });
    expect(await n.comandoWolf()).toBeNull();
  });

  it('«Conectar asistentes» recibe ese comando', async () => {
    const { n, cli } = await crear();
    await mkdir(cli, { recursive: true });
    await writeFile(path.join(cli, 'wolf.exe'), 'MZ');
    const e = (await n.asistentes.estado()).find((x) => x.id === 'claude-desktop')!;
    expect(e.motivo).toBeUndefined();
    expect(e.puente).toBe(true);
    expect(await n.asistentes.configuracion('claude-desktop')).toContain('wolf.exe');
  });
});
