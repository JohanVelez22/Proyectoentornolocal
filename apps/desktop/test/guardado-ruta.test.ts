import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { guardarCsvEventos } from '../src/main/exportarEventos';

/**
 * «Abrir carpeta» después de exportar: el proceso principal devuelve la ruta del archivo que
 * escribió de verdad (con la extensión que haya añadido), no la que escribió la persona.
 */
let carpeta: string;
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'wolf-guardado-'));
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true }));

describe('guardar con «Guardar como» devuelve la ruta escrita', () => {
  it('sin extensión: añade .csv y devuelve esa ruta, que existe', async () => {
    const elegida = path.join(carpeta, 'eventos');
    const r = await guardarCsvEventos(async () => elegida, 'eventos.csv', 'a,b\n');
    expect(r).toEqual({ guardado: true, ruta: `${elegida}.csv` });
    expect(readFileSync(`${elegida}.csv`, 'utf8')).toBe('a,b\n');
    expect(existsSync(elegida)).toBe(false);
  });

  it('con la extensión ya puesta devuelve la misma ruta', async () => {
    const elegida = path.join(carpeta, 'eventos.CSV');
    await expect(guardarCsvEventos(async () => elegida, 'e.csv', 'x')).resolves.toEqual({
      guardado: true,
      ruta: elegida,
    });
  });

  it('si se cancela el diálogo no hay ruta', async () => {
    await expect(guardarCsvEventos(async () => null, 'e.csv', 'x')).resolves.toEqual({
      guardado: false,
    });
  });
});
