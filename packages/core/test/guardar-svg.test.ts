import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { guardarSvg, MAX_CARACTERES_SVG } from '../src/herramientas/svgGuardar';

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4" viewBox="0 0 4 4"><path fill="#102030" d="M 0 0 L 4 0 L 4 4 Z"/></svg>';

describe('guardarSvg', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'wolf-svg-'));
  });
  afterEach(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

  it('guarda un SVG permitido en un archivo nuevo', async () => {
    const r = await guardarSvg(path.join(dir, 'a.svg'), SVG);
    expect(await readFile(r.archivo, 'utf8')).toBe(SVG);
  });

  it('nunca pisa un archivo existente', async () => {
    await writeFile(path.join(dir, 'a.svg'), 'previo');
    const r = await guardarSvg(path.join(dir, 'a.svg'), SVG);
    expect(path.basename(r.archivo)).toBe('a (1).svg');
    expect(await readFile(path.join(dir, 'a.svg'), 'utf8')).toBe('previo');
  });

  it.each([
    ['con un script', SVG.replace('<path', '<script>1</script><path')],
    ['con un color rgb()', SVG.replace('#102030', 'rgb(1,2,3)')],
    ['con un enlace', SVG.replace('<path', '<path href="http://x"')],
    ['con DOCTYPE', '<!DOCTYPE svg>' + SVG],
    ['con otro xmlns', SVG.replace('2000/svg', '2000/otro')],
  ])('rechaza un SVG %s y no escribe nada', async (_n, texto) => {
    await expect(guardarSvg(path.join(dir, 'b.svg'), texto)).rejects.toMatchObject({
      codigo: 'herramientas.svg_invalido',
    });
    await expect(readFile(path.join(dir, 'b.svg'))).rejects.toThrow();
  });

  it('exige extensión .svg, texto y un tamaño razonable', async () => {
    await expect(guardarSvg(path.join(dir, 'a.png'), SVG)).rejects.toMatchObject({
      codigo: 'herramientas.svg_invalido',
    });
    await expect(guardarSvg(path.join(dir, 'a.svg'), 5 as never)).rejects.toMatchObject({
      codigo: 'herramientas.svg_invalido',
    });
    await expect(
      guardarSvg(path.join(dir, 'a.svg'), SVG + ' '.repeat(MAX_CARACTERES_SVG)),
    ).rejects.toMatchObject({ codigo: 'herramientas.svg_invalido' });
  });
});
