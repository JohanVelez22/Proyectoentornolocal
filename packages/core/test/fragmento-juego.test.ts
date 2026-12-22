import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LIMITES_JUEGO } from '../src/herramientas/areaJuego';
import { abrirFragmento, guardarFragmento } from '../src/herramientas/fragmentoJuego';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), 'pel-frag-'));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe('guardar y abrir fragmentos', () => {
  it('guarda con la extensión del lenguaje y nunca pisa un archivo', async () => {
    const destino = path.join(dir, 'hola.py');
    const a = await guardarFragmento(destino, 'print("hola ñ")', 'python');
    expect(a.archivo).toBe(destino);
    expect(readFileSync(destino, 'utf8')).toBe('print("hola ñ")');
    const b = await guardarFragmento(destino, 'print(2)', 'python');
    expect(b.archivo).toBe(path.join(dir, 'hola (1).py'));
    expect(readFileSync(destino, 'utf8')).toBe('print("hola ñ")');
  });

  it('pone la extensión del lenguaje si el destino no la trae', async () => {
    const a = await guardarFragmento(path.join(dir, 'nota'), 'x = 1', 'python');
    expect(a.archivo).toBe(path.join(dir, 'nota.py'));
    const b = await guardarFragmento(path.join(dir, 'a.php'), 'print(1)', 'python');
    expect(b.archivo).toBe(path.join(dir, 'a.php.py'));
    const c = await guardarFragmento(path.join(dir, 'MAYUS.PY'), 'x', 'python');
    expect(c.archivo).toBe(path.join(dir, 'MAYUS.PY'));
  });

  it('rechaza lenguajes que no son, NUL y tamaños excesivos', async () => {
    for (const [ruta, codigo, lenguaje] of [
      [path.join(dir, 'a.py'), 'x', 'cobol'],
      [path.join(dir, 'a.py'), 'a\0b', 'python'],
      [path.join(dir, 'a.py'), 'x'.repeat(LIMITES_JUEGO.codigoMax + 1), 'python'],
      [path.join(dir, 'a.py'), 5, 'python'],
    ] as const) {
      await expect(guardarFragmento(ruta, codigo, lenguaje)).rejects.toMatchObject({
        codigo: 'herramientas.juego_archivo',
      });
    }
  });

  it('abre un fragmento, quita el BOM y deduce el lenguaje de la extensión', async () => {
    writeFileSync(path.join(dir, 'a.mjs'), '﻿console.log(1)');
    writeFileSync(path.join(dir, 'b.PHP'), '<?php echo 1;');
    expect(await abrirFragmento(path.join(dir, 'a.mjs'))).toEqual({
      codigo: 'console.log(1)',
      lenguaje: 'javascript',
      nombre: 'a.mjs',
    });
    expect((await abrirFragmento(path.join(dir, 'b.PHP'))).lenguaje).toBe('php');
  });

  it('no abre binarios, archivos enormes, de otro tipo ni inexistentes', async () => {
    writeFileSync(path.join(dir, 'bin.py'), Buffer.from([0x70, 0x00, 0x71]));
    writeFileSync(path.join(dir, 'grande.js'), 'x'.repeat(LIMITES_JUEGO.codigoMax + 1));
    writeFileSync(path.join(dir, 'nota.txt'), 'hola');
    for (const nombre of ['bin.py', 'grande.js', 'nota.txt', 'no-existe.py']) {
      await expect(abrirFragmento(path.join(dir, nombre))).rejects.toMatchObject({
        codigo: 'herramientas.juego_archivo',
      });
    }
  });
});
