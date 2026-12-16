import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { INDICE_NGROK, fuenteNgrok } from '../src/catalogo/fuentes/ngrok';
import { fetchFalso, fixture, HOY } from './catalogo-falso';

// Los fixtures son datos de entrada: ninguna prueba los escribe ni los normaliza (saltos de línea
// incluidos). `.gitattributes` los marca `-text` para que Git tampoco convierta nada al extraerlos.
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const FIXTURES = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');

const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? archivos(p) : [p];
  });
}

const instantanea = (): Record<string, string> =>
  Object.fromEntries(archivos(FIXTURES).map((f) => [f, sha(readFileSync(f))]));

describe('fixtures de solo lectura', () => {
  it('usar el fixture de ngrok (leerlo y analizarlo) no cambia ni un byte de ningún fixture', async () => {
    const antes = instantanea();
    const html = fixture('ngrok-archivo.html');
    const ff = fetchFalso({ [INDICE_NGROK]: html });
    const v = await fuenteNgrok.listar({ f: ff.f, idCatalogo: 'win-x64', ahora: HOY });
    expect(v.length).toBeGreaterThan(0);
    expect(instantanea()).toEqual(antes);
  });

  it('el fixture de ngrok no tiene retornos de carro y .gitattributes lo deja sin convertir (-text)', () => {
    const crudo = readFileSync(path.join(FIXTURES, 'catalogo', 'ngrok-archivo.html'));
    expect(crudo.includes(0x0d)).toBe(false);
    const reglas = readFileSync(path.join(RAIZ, '.gitattributes'), 'utf8');
    expect(reglas).toMatch(/^packages\/core\/test\/fixtures\/catalogo\/\*\.html\s+-text\s*$/m);
  });
});
