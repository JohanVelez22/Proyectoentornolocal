import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { leerChangelog, notasDeVersion } from '../src/shared/changelog';
import { seccionDeVersion } from '../../../scripts/lib/changelog.mjs';
import { armarNotas } from '../../../scripts/lib/publicarRelease.mjs';

const RAIZ = path.join(__dirname, '..', '..', '..');
const leer = (...p: string[]): string => readFileSync(path.join(RAIZ, ...p), 'utf8');
const versionDe = (...p: string[]): string =>
  (JSON.parse(leer(...p, 'package.json')) as { version: string }).version;

const MUESTRA = [
  '# Notas',
  '',
  'Texto suelto.',
  '',
  '## [0.2.0] - 2026-12-01',
  '',
  '### Novedades',
  '',
  '- Primera con **negrita** y `codigo`.',
  '- Segunda que sigue',
  '  en otra línea.',
  '',
  '### Correcciones',
  '',
  '- Una corrección.',
  '',
  '## [0.1.0] - 2026-11-30',
  '',
  '- Sin subtítulo.',
  '',
].join('\n');

describe('SemVer y notas de versión (G1d)', () => {
  it('los tres package.json tienen la misma versión x.y.z estricta', () => {
    const v = versionDe();
    expect(v).toMatch(/^\d+\.\d+\.\d+$/);
    expect(versionDe('apps', 'desktop')).toBe(v);
    expect(versionDe('packages', 'core')).toBe(v);
  });

  it('el CHANGELOG trae la sección de la versión actual, con novedades y fecha', () => {
    const v = versionDe();
    const notas = notasDeVersion(leer('CHANGELOG.md'), v);
    expect(notas, `falta «## [${v}]» en CHANGELOG.md`).not.toBeNull();
    expect(notas!.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(notas!.secciones.some((s) => s.items.length > 0)).toBe(true);
    // La versión más nueva del CHANGELOG no es mayor que la del programa (no se promete lo que no hay).
    expect(leerChangelog(leer('CHANGELOG.md'))[0]!.version).toBe(v);
  });

  it('el lector separa versiones, secciones y viñetas y devuelve texto plano', () => {
    const l = leerChangelog(MUESTRA);
    expect(l.map((x) => x.version)).toEqual(['0.2.0', '0.1.0']);
    expect(l[0]!.fecha).toBe('2026-12-01');
    expect(l[0]!.secciones.map((s) => s.titulo)).toEqual(['Novedades', 'Correcciones']);
    expect(l[0]!.secciones[0]!.items).toEqual([
      'Primera con negrita y codigo.',
      'Segunda que sigue en otra línea.',
    ]);
    expect(l[1]!.secciones).toEqual([{ titulo: '', items: ['Sin subtítulo.'] }]);
    expect(notasDeVersion(MUESTRA, '9.9.9')).toBeNull();
  });

  it('la sección para las notas de la release sale tal cual y entra en ellas', () => {
    const s = seccionDeVersion(MUESTRA, '0.2.0');
    expect(s).toContain('### Novedades');
    expect(s).not.toContain('0.1.0');
    expect(seccionDeVersion(MUESTRA, '3.0.0')).toBeNull();
    const n = armarNotas({
      version: '0.2.0',
      nombreInstalador: 'x.exe',
      sha256: 'a'.repeat(64),
      cambios: s,
    });
    expect(n.indexOf('Primera con **negrita**')).toBeGreaterThan(0);
    expect(n.indexOf('Primera con **negrita**')).toBeLessThan(n.indexOf('SmartScreen'));
  });

  it('publicar-release exige la sección del CHANGELOG antes de subir nada', () => {
    const s = leer('scripts', 'publicar-release.mjs');
    expect(s).toContain("'CHANGELOG.md'");
    expect(s).toContain('seccionDeVersion');
  });
});
