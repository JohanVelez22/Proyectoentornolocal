import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import licencias from '../src/renderer/assets/licencias.json';

const RAIZ = path.join(__dirname, '..', '..', '..');
const json = (...p: string[]): Record<string, unknown> =>
  JSON.parse(readFileSync(path.join(RAIZ, ...p), 'utf8')) as Record<string, unknown>;
const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

describe('Acerca de: créditos y licencias de terceros (G1d)', () => {
  const lista = licencias as { n: string; v: string; l: string; u: string }[];
  const deProduccion = [
    ...Object.entries((json('apps', 'desktop', 'package.json').dependencies ?? {}) as object),
    ...Object.entries((json('packages', 'core', 'package.json').dependencies ?? {}) as object),
  ]
    .map(([n]) => n)
    .filter((n) => !n.startsWith('@pel/'));

  it('cada dependencia de producción directa está en la lista, con versión y licencia', () => {
    expect(deProduccion.length).toBeGreaterThan(20);
    for (const n of deProduccion) {
      const e = lista.find((x) => x.n === n);
      expect(e, `falta ${n}: corra «node scripts/generar-licencias.mjs»`).toBeDefined();
      expect(e!.v, n).toMatch(/^\d+\.\d+\.\d+/);
      expect(e!.l, n).toBeTruthy();
    }
  });

  it('trae lo que viaja sin ser paquete npm y no mete herramientas de desarrollo', () => {
    for (const n of ['Electron', 'Chromium', 'Node.js']) {
      expect(
        lista.some((x) => x.n === n),
        n,
      ).toBe(true);
    }
    for (const dev of ['vitest', 'eslint', 'prettier', 'electron-builder', 'vue-tsc']) {
      expect(
        lista.some((x) => x.n === dev),
        dev,
      ).toBe(false);
    }
  });

  it('solo lleva direcciones https y ninguna ruta del equipo', () => {
    for (const e of lista) {
      expect(e.u === '' || e.u.startsWith('https://'), e.n).toBe(true);
    }
    expect(JSON.stringify(lista)).not.toMatch(/[A-Za-z]:\\|\/Users\//);
  });

  it('la sección de Acerca de está en Ajustes, pinta texto (sin v-html) y enlaza manual y repositorio', () => {
    const s = fuente('componentes', 'SeccionAcercaDe.vue');
    expect(s).toContain('id="ajustes-acerca"');
    expect(s).not.toContain('v-html');
    expect(s).toContain("name: 'ayuda'");
    expect(s).toContain('abrirPagina');
    expect(s).toContain('CHANGELOG.md?raw');
    expect(fuente('vistas', 'Ajustes.vue')).toContain('<SeccionAcercaDe />');
  });

  it('los textos existen en los 16 idiomas con las mismas funciones', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const a = (d as unknown as { acercaDe?: Record<string, unknown> }).acercaDe;
      if (!a) {
        // Los 6 idiomas parciales (vi, th, sv, cs, ro, el) caen al inglés.
        expect(['vi', 'th', 'sv', 'cs', 'ro', 'el'], id).toContain(id);
        continue;
      }
      for (const k of ['queEs', 'incluye', 'creditosTitulo', 'abrirManual', 'abrirRepositorio']) {
        expect(a[k], `${id}.${k}`).toBeTruthy();
      }
      expect(typeof a.notasTitulo, id).toBe('function');
      expect((a.notasTitulo as (v: string) => string)('0.1.0'), id).toContain('0.1.0');
      expect((a.verLicencias as (n: number) => string)(511), id).toContain('511');
    }
  });
});
