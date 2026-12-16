import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ACUERDOS_WINGET_BUILDTOOLS,
  ACUERDOS_WINGET_GH,
  ACUERDOS_WINGET_VCREDIST,
  ARGS_WINGET_BUILDTOOLS,
  ARGS_WINGET_GH,
  ARGS_WINGET_VCREDIST,
  textoComandoWinget,
} from '../src/acuerdosWinget';

const src = (...p: string[]): Promise<string> =>
  readFile(path.join(__dirname, '..', 'src', ...p), 'utf8');

describe('acuerdos de winget en la confirmación', () => {
  it('cada instalación con winget dice su paquete, su id y el comando exacto con los acuerdos', () => {
    for (const [a, args] of [
      [ACUERDOS_WINGET_GH, ARGS_WINGET_GH],
      [ACUERDOS_WINGET_VCREDIST, ARGS_WINGET_VCREDIST],
      [ACUERDOS_WINGET_BUILDTOOLS, ARGS_WINGET_BUILDTOOLS],
    ] as const) {
      expect(args).toContain(a.id);
      expect(args).toContain('--accept-source-agreements');
      expect(args).toContain('--accept-package-agreements');
      expect(a.comando).toBe(textoComandoWinget(args));
      expect(a.comando.startsWith(`winget install --id ${a.id} `)).toBe(true);
      expect(a.nombre.length).toBeGreaterThan(0);
    }
    expect(ACUERDOS_WINGET_BUILDTOOLS.comando).toContain(
      '"--quiet --wait --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"',
    );
  });

  it('el código que ejecuta winget usa esos mismos argumentos (nada aparte que no se muestre)', async () => {
    const fuentes = await Promise.all([
      src('git', 'github.ts'),
      src('plataforma', 'win.ts'),
      src('bd', 'pgvector.ts'),
    ]);
    expect(fuentes[0]).toContain('[...ARGS_WINGET_GH]');
    expect(fuentes[1]).toContain('[...ARGS_WINGET_VCREDIST]');
    expect(fuentes[2]).toContain('[...ARGS_WINGET_BUILDTOOLS]');
    for (const f of fuentes) expect(f).not.toMatch(/'--accept-(source|package)-agreements'/);
  });
});
