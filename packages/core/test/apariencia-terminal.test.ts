import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'jsonc-parser';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  AparienciaTerminal,
  validarOpcionesApariencia,
  type DepsAparienciaTerminal,
} from '../src/herramientas/aparienciaTerminal';
import { FuenteTerminales } from '../src/herramientas/fuenteTerminales';
import { ponerValorJsonc } from '../src/herramientas/jsoncMinimo';
import { carpetaTemporal } from './temporales';

// Ronda usuario: efecto acrílico y opacidad de Windows Terminal. Todo en temporales: nunca se toca
// el settings.json real ni se abre ninguna ventana.
const WT = [
  '// Configuración de la terminal',
  '{',
  '    "defaultProfile": "{61c54bbd}", // el predeterminado',
  '    "profiles": {',
  '        "defaults": { "font": { "face": "Consolas" } },',
  '        "list": [ { "name": "PowerShell", "opacity": 50 } ],',
  '    },',
  '    "theme": "dark",',
  '}',
  '',
].join('\n');

let raiz: string;
let deps: DepsAparienciaTerminal;
const ruta = (id: string): string =>
  ({
    wt: path.join(raiz, 'wt', 'LocalState', 'settings.json'),
    wtPreview: path.join(raiz, 'wtp', 'LocalState', 'settings.json'),
    vscode: path.join(raiz, 'Code', 'User', 'settings.json'),
  })[id]!;

beforeEach(async () => {
  raiz = await carpetaTemporal('pel-apariencia-');
  deps = {
    destinos: () => (['wt', 'wtPreview', 'vscode'] as const).map((id) => ({ id, ruta: ruta(id) })),
    inicio: raiz,
    ahora: () => new Date(2026, 11, 2, 9, 30, 0),
  };
});

async function escribir(id: string, texto: string): Promise<void> {
  await mkdir(path.dirname(ruta(id)), { recursive: true });
  await writeFile(ruta(id), texto);
}

const leer = async (id: string): Promise<Record<string, unknown>> =>
  parse(await readFile(ruta(id), 'utf8'), [], { allowTrailingComma: true }) as Record<
    string,
    unknown
  >;

describe('AparienciaTerminal', () => {
  it('sin Windows Terminal: sin-archivo en los dos (VS Code no cuenta) y no se crea nada', async () => {
    const a = new AparienciaTerminal(deps);
    const e = await a.estado();
    expect(e.map((x) => [x.id, x.estado])).toEqual([
      ['wt', 'sin-archivo'],
      ['wtPreview', 'sin-archivo'],
    ]);
    await expect(a.vista('wt', { acrilico: true, opacidad: 80 })).rejects.toMatchObject({
      codigo: 'agentes.config_ilegible',
    });
  });

  it('vista previa, escritura con copia con fecha y solo las dos claves; el resto intacto', async () => {
    await escribir('wt', WT);
    const a = new AparienciaTerminal(deps);
    const v = await a.vista('wt', { acrilico: true, opacidad: 75 });
    expect(v.cambia).toBe(true);
    expect(v.diff.map((l) => l.texto ?? '').join('\n')).toMatch(/useAcrylic|opacity/);
    // Lo que ya está en el disco no cambia con la vista.
    expect(await readFile(ruta('wt'), 'utf8')).toBe(WT);
    const r = await a.aplicar('wt', { acrilico: true, opacidad: 75 }, v.huellaBase, v.huella, true);
    expect(r.cambiado).toBe(true);
    expect(r.respaldo).toBeTruthy();
    const texto = await readFile(ruta('wt'), 'utf8');
    expect(texto).toContain('// Configuración de la terminal');
    expect(texto).toContain('// el predeterminado');
    const o = await leer('wt');
    const perfiles = o.profiles as Record<string, unknown>;
    expect(perfiles.defaults).toEqual({
      font: { face: 'Consolas' },
      useAcrylic: true,
      opacity: 75,
    });
    expect(perfiles.list).toEqual([{ name: 'PowerShell', opacity: 50 }]);
    expect(o.theme).toBe('dark');
    expect((await readdir(path.dirname(ruta('wt')))).length).toBe(2);
    const e = await a.estado();
    expect(e.find((x) => x.id === 'wt')).toMatchObject({ acrilico: true, opacidad: 75, copias: 1 });
  });

  it('Deshacer devuelve solo esas dos claves a como estaban (las quita si no existían)', async () => {
    await escribir('wt', WT);
    const a = new AparienciaTerminal(deps);
    const v = await a.vista('wt', { acrilico: false, opacidad: 60 });
    await a.aplicar('wt', { acrilico: false, opacidad: 60 }, v.huellaBase, v.huella, true);
    const d = await a.deshacerVista('wt');
    expect(d.cambia).toBe(true);
    await a.deshacer('wt', d.huellaBase, d.huella, true);
    const o = await leer('wt');
    expect((o.profiles as Record<string, unknown>).defaults).toEqual({
      font: { face: 'Consolas' },
    });
  });

  it('exige confirmado === true, opciones válidas y un destino de la lista', async () => {
    await escribir('wt', WT);
    const a = new AparienciaTerminal(deps);
    const v = await a.vista('wt', { acrilico: true, opacidad: 80 });
    await expect(
      a.aplicar('wt', { acrilico: true, opacidad: 80 }, v.huellaBase, v.huella, 'true'),
    ).rejects.toMatchObject({ codigo: 'herramientas.config_sin_confirmar' });
    await expect(a.vista('vscode', { acrilico: true, opacidad: 80 })).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
    for (const malo of [
      null,
      { acrilico: 'si', opacidad: 80 },
      { acrilico: true, opacidad: 101 },
      { acrilico: true, opacidad: 50.5 },
      { acrilico: true },
    ]) {
      expect(() => validarOpcionesApariencia(malo)).toThrow();
    }
    expect(validarOpcionesApariencia({ acrilico: false, opacidad: 0, extra: 1 })).toEqual({
      acrilico: false,
      opacidad: 0,
    });
  });

  it('un archivo con perfiles en lista (formato antiguo) o un valor de otro tipo es no-editable', async () => {
    await escribir('wt', '{ "profiles": [ { "name": "x" } ] }');
    await escribir('wtPreview', '{ "profiles": { "defaults": { "useAcrylic": "si" } } }');
    const e = await new AparienciaTerminal(deps).estado();
    expect(e.map((x) => x.estado)).toEqual(['no-editable', 'no-editable']);
  });
});

describe('AparienciaTerminal: revisión de seguridad (M2, M3)', () => {
  it('una opacidad fuera de 0–100 o no entera en el archivo se lee como sin dato', async () => {
    await escribir('wt', '{ "profiles": { "defaults": { "opacity": 150 } } }');
    await escribir('wtPreview', '{ "profiles": { "defaults": { "opacity": 50.5 } } }');
    const e = await new AparienciaTerminal(deps).estado();
    expect(e.map((x) => [x.estado, x.opacidad])).toEqual([
      ['listo', null],
      ['listo', null],
    ]);
  });

  it('si la aplicación creó profiles.defaults, Deshacer no deja «defaults: {}»', async () => {
    await escribir('wt', '{ "profiles": { "list": [] } }');
    const a = new AparienciaTerminal(deps);
    const v = await a.vista('wt', { acrilico: true, opacidad: 70 });
    await a.aplicar('wt', { acrilico: true, opacidad: 70 }, v.huellaBase, v.huella, true);
    const d = await a.deshacerVista('wt');
    await a.deshacer('wt', d.huellaBase, d.huella, true);
    expect(await leer('wt')).toEqual({ profiles: { list: [] } });
  });

  it('Deshacer de la apariencia funciona aunque después se haya cambiado la fuente', async () => {
    await escribir('wt', WT);
    const a = new AparienciaTerminal(deps);
    const v = await a.vista('wt', { acrilico: true, opacidad: 60 });
    await a.aplicar('wt', { acrilico: true, opacidad: 60 }, v.huellaBase, v.huella, true);
    // La fuente deja su propia copia (con las claves de apariencia ya puestas), más reciente.
    const fuente = new FuenteTerminales({ ...deps, ahora: () => new Date(2026, 11, 2, 10, 0, 0) });
    const vf = await fuente.vista('wt', 'MesloLGM Nerd Font');
    await fuente.aplicar('wt', 'MesloLGM Nerd Font', vf.huellaBase, vf.huella, true);
    const d = await a.deshacerVista('wt');
    expect(d.cambia).toBe(true);
    await a.deshacer('wt', d.huellaBase, d.huella, true);
    const defaults = ((await leer('wt')).profiles as Record<string, unknown>).defaults;
    // Vuelve la apariencia anterior (sin las dos claves) y se conserva la fuente nueva.
    expect(defaults).toEqual({ font: { face: 'MesloLGM Nerd Font' } });
  });

  it('sin una copia con otra apariencia, no hay nada que deshacer', async () => {
    await escribir('wt', WT);
    const fuente = new FuenteTerminales(deps);
    const vf = await fuente.vista('wt', 'MesloLGM Nerd Font');
    await fuente.aplicar('wt', 'MesloLGM Nerd Font', vf.huellaBase, vf.huella, true);
    await expect(new AparienciaTerminal(deps).deshacerVista('wt')).rejects.toMatchObject({
      codigo: 'herramientas.path_sin_respaldo',
    });
  });
});

describe('ponerValorJsonc con números y booleanos', () => {
  it('pone y reemplaza valores del mismo tipo y rechaza cambiar el tipo', () => {
    const t = ponerValorJsonc('{ "a": { "b": 1 } }', ['a', 'b'], 2, { archivo: 'x.json' });
    expect(JSON.parse(t)).toEqual({ a: { b: 2 } });
    const u = ponerValorJsonc(t, ['a', 'c'], true, { archivo: 'x.json' });
    expect(JSON.parse(u)).toEqual({ a: { b: 2, c: true } });
    expect(() => ponerValorJsonc(u, ['a', 'b'], 'texto', { archivo: 'x.json' })).toThrow();
    expect(() => ponerValorJsonc(u, ['a', 'b'], Number.NaN, { archivo: 'x.json' })).toThrow();
  });
});
