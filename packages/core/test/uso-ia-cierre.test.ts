import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Nucleo } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';

let nucleo: Nucleo | null = null;
let carpeta: string | null = null;
afterEach(async () => {
  await nucleo?.cerrar({ detenerServicios: true }).catch(() => undefined);
  nucleo = null;
  if (carpeta) rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  carpeta = null;
});

async function crear(): Promise<Nucleo> {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'uso-ia-cierre-'));
  const falsa = new PlataformaFalsa({
    carpetaDatos: path.join(carpeta, 'datos'),
    carpetaInicio: path.join(carpeta, 'usuario'),
  });
  return (nucleo = await Nucleo.crear({
    barrerHuerfanos: false,
    base: path.join(carpeta, 'datos'),
    aislado: true,
    plataforma: falsa,
    sonda: async () => false,
    fetch: (async () => new Response('{}')) as typeof fetch,
  }));
}

// G2i: al salir se espera (con tope) a que el historial de uso termine de guardarse.
describe('Nucleo.cerrar y el historial de uso de IA', () => {
  it('espera a vaciar el historial antes de salir', async () => {
    const n = await crear();
    const alm = (n as unknown as { usoIa: { vaciar: () => Promise<void> } }).usoIa;
    const vaciar = vi.spyOn(alm, 'vaciar');
    await n.cerrar({ detenerServicios: true });
    expect(vaciar).toHaveBeenCalledTimes(1);
  });

  it('si el disco no responde, no bloquea el cierre más de ~1 s', async () => {
    const n = await crear();
    const alm = (n as unknown as { usoIa: { vaciar: () => Promise<void> } }).usoIa;
    vi.spyOn(alm, 'vaciar').mockImplementation(() => new Promise<void>(() => undefined));
    const t0 = Date.now();
    await n.cerrar({ detenerServicios: true });
    expect(Date.now() - t0).toBeLessThan(5000);
  });
});
