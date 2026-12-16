import { mkdir, readdir, readFile, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { FuenteTerminales, type DepsFuenteTerminales } from '../src/herramientas/fuenteTerminales';
import { carpetaTemporal } from './temporales';

// G2t: la fuente de las terminales (Windows Terminal y VS Code). Todo en temporales: nunca se toca
// un settings.json real ni se abre ninguna ventana.
const FAMILIA = 'MesloLGM Nerd Font';
const WT = [
  '// Configuración de la terminal',
  '{',
  '    "defaultProfile": "{61c54bbd}", // el predeterminado',
  '    "profiles": {',
  '        "defaults": {},',
  '        "list": [ { "name": "PowerShell" } ],',
  '    },',
  '    "github.token": "ghp_secreto",',
  '}',
  '',
].join('\n');

let raiz: string;
let deps: DepsFuenteTerminales;
const ruta = (id: string): string =>
  ({
    wt: path.join(raiz, 'wt', 'LocalState', 'settings.json'),
    wtPreview: path.join(raiz, 'wtp', 'LocalState', 'settings.json'),
    vscode: path.join(raiz, 'Code', 'User', 'settings.json'),
  })[id]!;

beforeEach(async () => {
  raiz = await carpetaTemporal('pel-fuente-');
  deps = {
    destinos: () => (['wt', 'wtPreview', 'vscode'] as const).map((id) => ({ id, ruta: ruta(id) })),
    inicio: raiz,
    ahora: () => new Date(2026, 10, 30, 12, 0, 0),
  };
});

async function escribir(id: string, texto: string): Promise<void> {
  await mkdir(path.dirname(ruta(id)), { recursive: true });
  await writeFile(ruta(id), texto);
}

describe('estado', () => {
  it('sin archivos: Windows Terminal sin archivo; VS Code sin archivo si no existe su carpeta', async () => {
    const e = await new FuenteTerminales(deps).estado();
    expect(e.map((x) => [x.id, x.estado])).toEqual([
      ['wt', 'sin-archivo'],
      ['wtPreview', 'sin-archivo'],
      ['vscode', 'sin-archivo'],
    ]);
  });

  it('VS Code sin settings.json pero con su carpeta de usuario: listo (se crea al aplicar)', async () => {
    await mkdir(path.dirname(ruta('vscode')), { recursive: true });
    const e = await new FuenteTerminales(deps).estado();
    expect(e.find((x) => x.id === 'vscode')).toMatchObject({ estado: 'listo', fuente: null });
  });

  it('lee la fuente actual, cuántos perfiles traen la suya y cuántas copias hay', async () => {
    await escribir(
      'wt',
      '{ "profiles": { "defaults": { "font": { "face": "Consolas" } }, "list": [ { "font": { "face": "X" } }, {} ] } }',
    );
    await escribir('vscode', '{ "terminal.integrated.fontFamily": "\'Fira Code\', monospace" }');
    const e = await new FuenteTerminales(deps).estado();
    expect(e.find((x) => x.id === 'wt')).toMatchObject({
      estado: 'listo',
      fuente: 'Consolas',
      sobrescritas: 1,
      copias: 0,
    });
    expect(e.find((x) => x.id === 'vscode')).toMatchObject({ fuente: 'Fira Code' });
  });

  it('un archivo que no se puede editar con seguridad sale como no-editable', async () => {
    await escribir('wt', '{ "profiles": [ ] }');
    await escribir('vscode', '{ roto');
    const e = await new FuenteTerminales(deps).estado();
    expect(e.find((x) => x.id === 'wt')!.estado).toBe('no-editable');
    expect(e.find((x) => x.id === 'vscode')!.estado).toBe('no-editable');
  });
});

describe('vista previa y aplicar', () => {
  it('la vista no escribe: el diff solo trae la clave nueva y se conservan comentarios y token', async () => {
    await escribir('wt', WT);
    const v = await new FuenteTerminales(deps).vista('wt', FAMILIA);
    expect(v.cambia).toBe(true);
    expect(v.despues).toContain('// Configuración de la terminal');
    expect(v.despues).toContain('// el predeterminado');
    expect(v.despues).toContain('"github.token": "ghp_secreto"');
    expect(v.despues).toContain(`"face": "${FAMILIA}"`);
    expect(v.diff.filter((l) => l.tipo === 'agrega').length).toBeGreaterThan(0);
    expect(v.diff.filter((l) => l.tipo === 'quita')).toHaveLength(1);
    expect(await readFile(ruta('wt'), 'utf8')).toBe(WT);
    expect(await readdir(path.dirname(ruta('wt')))).toEqual(['settings.json']);
  });

  it('aplicar: copia con fecha con el contenido original, escritura exacta a la vista y estado nuevo', async () => {
    await escribir('wt', WT);
    const f = new FuenteTerminales(deps);
    const v = await f.vista('wt', FAMILIA);
    const r = await f.aplicar('wt', FAMILIA, v.huellaBase, v.huella, true);
    expect(r.cambiado).toBe(true);
    expect(r.respaldo).toMatch(/settings\.json\.wolfcore-20261130-120000\.bak$/);
    expect(await readFile(r.respaldo!, 'utf8')).toBe(WT);
    expect(await readFile(ruta('wt'), 'utf8')).toBe(v.despues);
    const e = (await f.estado()).find((x) => x.id === 'wt')!;
    expect(e).toMatchObject({ fuente: FAMILIA, copias: 1 });
    // Ya está: otra vista no cambia nada.
    expect((await f.vista('wt', FAMILIA)).cambia).toBe(false);
  });

  it('VS Code: la nuestra va primero y lo anterior queda de respaldo; si ya es la primera, nada cambia', async () => {
    await escribir(
      'vscode',
      '{\n  "terminal.integrated.fontFamily": "Consolas, monospace",\n  "editor.fontSize": 14\n}\n',
    );
    const f = new FuenteTerminales(deps);
    const v = await f.vista('vscode', FAMILIA);
    expect(v.despues).toContain(
      `"terminal.integrated.fontFamily": "'${FAMILIA}', Consolas, monospace"`,
    );
    expect(v.despues).toContain('"editor.fontSize": 14');
    await f.aplicar('vscode', FAMILIA, v.huellaBase, v.huella, true);
    expect((await f.vista('vscode', FAMILIA)).cambia).toBe(false);
  });

  it('VS Code sin archivo: lo crea con solo esa clave y sin copia previa', async () => {
    await mkdir(path.dirname(ruta('vscode')), { recursive: true });
    const f = new FuenteTerminales(deps);
    const v = await f.vista('vscode', FAMILIA);
    expect(v.existe).toBe(false);
    const r = await f.aplicar('vscode', FAMILIA, v.huellaBase, v.huella, true);
    expect(r.respaldo).toBeNull();
    expect(JSON.parse(await readFile(ruta('vscode'), 'utf8'))).toEqual({
      'terminal.integrated.fontFamily': `'${FAMILIA}'`,
    });
  });

  it('conserva el BOM y el fin de línea CRLF', async () => {
    const original = `${String.fromCharCode(0xfeff)}{\r\n  "a": 1\r\n}\r\n`;
    await escribir('vscode', original);
    const f = new FuenteTerminales(deps);
    const v = await f.vista('vscode', FAMILIA);
    await f.aplicar('vscode', FAMILIA, v.huellaBase, v.huella, true);
    const bytes = await readFile(ruta('vscode'));
    expect([bytes[0], bytes[1], bytes[2]]).toEqual([0xef, 0xbb, 0xbf]);
    expect(bytes.toString('utf8').replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  });

  it('sin confirmado === true exacto no escribe ni copia nada', async () => {
    await escribir('wt', WT);
    const f = new FuenteTerminales(deps);
    const v = await f.vista('wt', FAMILIA);
    for (const malo of [false, undefined, 1, 'true', {}]) {
      await expect(
        f.aplicar('wt', FAMILIA, v.huellaBase, v.huella, malo as never),
      ).rejects.toMatchObject({ codigo: 'herramientas.config_sin_confirmar' });
    }
    expect(await readFile(ruta('wt'), 'utf8')).toBe(WT);
    expect(await readdir(path.dirname(ruta('wt')))).toEqual(['settings.json']);
  });

  it('si el archivo cambió desde la vista (huella base distinta), no se pisa', async () => {
    await escribir('wt', WT);
    const f = new FuenteTerminales(deps);
    const v = await f.vista('wt', FAMILIA);
    await writeFile(ruta('wt'), WT.replace('PowerShell', 'Otro'));
    await expect(f.aplicar('wt', FAMILIA, v.huellaBase, v.huella, true)).rejects.toMatchObject({
      codigo: 'asistentes.vista_desfasada',
    });
    expect(await readFile(ruta('wt'), 'utf8')).toContain('Otro');
  });

  it('una huella de lo que se escribirá que no coincide también se rechaza', async () => {
    await escribir('wt', WT);
    const f = new FuenteTerminales(deps);
    const v = await f.vista('wt', FAMILIA);
    await expect(
      f.aplicar('wt', 'Hack Nerd Font', v.huellaBase, v.huella, true),
    ).rejects.toMatchObject({ codigo: 'asistentes.vista_desfasada' });
    expect(await readFile(ruta('wt'), 'utf8')).toBe(WT);
  });

  it('otro programa guarda justo antes del reemplazo: agentes.config_en_uso y no se pisa', async () => {
    await escribir('wt', WT);
    const f = new FuenteTerminales({
      ...deps,
      ganchos: {
        antesDeReemplazar: async () => {
          await writeFile(ruta('wt'), '{ "otra": "cosa" }');
        },
      },
    });
    const v = await f.vista('wt', FAMILIA);
    await expect(f.aplicar('wt', FAMILIA, v.huellaBase, v.huella, true)).rejects.toMatchObject({
      codigo: 'agentes.config_en_uso',
    });
    expect(await readFile(ruta('wt'), 'utf8')).toBe('{ "otra": "cosa" }');
    expect((await readdir(path.dirname(ruta('wt')))).filter((n) => n.includes('.pel-tmp'))).toEqual(
      [],
    );
  });

  it('JSONC que no se puede editar con seguridad: error del catálogo y el archivo queda igual', async () => {
    for (const malo of [
      '{ roto',
      '[1]',
      '{ "profiles": [] }',
      '{ "profiles": { "defaults": 5 } }',
    ]) {
      await escribir('wt', malo);
      await expect(new FuenteTerminales(deps).vista('wt', FAMILIA)).rejects.toMatchObject({
        codigo: 'agentes.config_ilegible',
      });
      expect(await readFile(ruta('wt'), 'utf8')).toBe(malo);
    }
  });

  it('destino o familia fuera de la lista cerrada: argumento inválido', async () => {
    await escribir('wt', WT);
    const f = new FuenteTerminales(deps);
    for (const [id, fam] of [
      ['cmd', FAMILIA],
      ['wt', 'Comic Sans'],
      ['wt', "x'; calc"],
      ['wt', 5],
      [5, FAMILIA],
    ]) {
      await expect(f.vista(id as never, fam as never)).rejects.toMatchObject({
        codigo: 'ia.argumento_invalido',
      });
    }
  });

  it('un settings.json que es un enlace se rechaza', async () => {
    await escribir('wtPreview', WT);
    const real = path.join(raiz, 'real.json');
    await writeFile(real, WT);
    await escribir('wt', '');
    const { rm } = await import('node:fs/promises');
    await rm(ruta('wt'));
    try {
      await symlink(real, ruta('wt'));
    } catch {
      return; // sin permiso para crear enlaces en este equipo
    }
    await expect(new FuenteTerminales(deps).vista('wt', FAMILIA)).rejects.toMatchObject({
      codigo: 'asistentes.enlace_rechazado',
    });
  });
});

describe('Deshacer solo la clave', () => {
  it('un cambio de otro programa DESPUÉS de aplicar se conserva al deshacer (Windows Terminal)', async () => {
    await escribir('wt', WT);
    const f = new FuenteTerminales(deps);
    const v = await f.vista('wt', FAMILIA);
    await f.aplicar('wt', FAMILIA, v.huellaBase, v.huella, true);
    const externo = (await readFile(ruta('wt'), 'utf8'))
      .replace('"PowerShell"', '"PowerShell 7"')
      .replace('"github.token"', '"copyOnSelect": true,\n    "github.token"');
    await writeFile(ruta('wt'), externo);
    const d = await f.deshacerVista('wt');
    expect(d.despues).toContain('"copyOnSelect": true');
    expect(d.despues).toContain('"PowerShell 7"');
    expect(d.despues).not.toContain('"face"');
    expect(d.despues).toContain('// el predeterminado');
    await f.deshacer('wt', d.huellaBase, d.huella, true);
    const final = await readFile(ruta('wt'), 'utf8');
    expect(final).toBe(
      WT.replace('"PowerShell"', '"PowerShell 7"').replace(
        '"github.token"',
        '"copyOnSelect": true,\n    "github.token"',
      ),
    );
  });

  it('VS Code con valor anterior: lo reaplica y respeta lo que cambió fuera después', async () => {
    await escribir(
      'vscode',
      '{\n  "terminal.integrated.fontFamily": "Consolas, monospace",\n  "editor.fontSize": 14\n}\n',
    );
    const f = new FuenteTerminales(deps);
    const v = await f.vista('vscode', FAMILIA);
    await f.aplicar('vscode', FAMILIA, v.huellaBase, v.huella, true);
    const externo = (await readFile(ruta('vscode'), 'utf8')).replace(
      '"editor.fontSize": 14',
      '"editor.fontSize": 18',
    );
    await writeFile(ruta('vscode'), externo);
    const d = await f.deshacerVista('vscode');
    await f.deshacer('vscode', d.huellaBase, d.huella, true);
    expect(JSON.parse(await readFile(ruta('vscode'), 'utf8'))).toEqual({
      'terminal.integrated.fontFamily': 'Consolas, monospace',
      'editor.fontSize': 18,
    });
  });

  it('VS Code sin la clave antes: se quita solo esa clave y lo cambiado fuera queda', async () => {
    await escribir('vscode', '{\n  "editor.fontSize": 14\n}\n');
    const f = new FuenteTerminales(deps);
    const v = await f.vista('vscode', FAMILIA);
    await f.aplicar('vscode', FAMILIA, v.huellaBase, v.huella, true);
    const actual = await readFile(ruta('vscode'), 'utf8');
    await writeFile(
      ruta('vscode'),
      actual.replace('"editor.fontSize": 14', '"editor.fontSize": 20'),
    );
    const d = await f.deshacerVista('vscode');
    await f.deshacer('vscode', d.huellaBase, d.huella, true);
    expect(JSON.parse(await readFile(ruta('vscode'), 'utf8'))).toEqual({ 'editor.fontSize': 20 });
  });
});

describe('Deshacer', () => {
  it('vuelve al contenido exacto de la última copia, con vista previa, huellas y otra copia del estado actual', async () => {
    await escribir('wt', WT);
    const f = new FuenteTerminales(deps);
    const v = await f.vista('wt', FAMILIA);
    await f.aplicar('wt', FAMILIA, v.huellaBase, v.huella, true);
    const d = await f.deshacerVista('wt');
    expect(d.cambia).toBe(true);
    expect(d.despues).toBe(WT);
    expect(d.diff.some((l) => l.tipo === 'quita')).toBe(true);
    expect(d.copia).toMatch(/^settings\.json\.wolfcore-/);
    const r = await f.deshacer('wt', d.huellaBase, d.huella, true);
    expect(r.cambiado).toBe(true);
    expect(await readFile(ruta('wt'), 'utf8')).toBe(WT);
    // El estado que se deshizo también quedó copiado (Deshacer es reversible).
    expect(r.respaldo).not.toBeNull();
    expect(await readFile(r.respaldo!, 'utf8')).toBe(v.despues);
  });

  it('si otra herramienta dejó después una copia que ya trae la fuente, deshacer vuelve a la anterior', async () => {
    await escribir('wt', WT);
    const f = new FuenteTerminales(deps);
    const v = await f.vista('wt', FAMILIA);
    await f.aplicar('wt', FAMILIA, v.huellaBase, v.huella, true);
    // «Apariencia de la terminal» (u otra herramienta) cambia el mismo archivo y deja SU copia,
    // que ya contiene la fuente nueva: es la más reciente, pero no es «lo de antes» de la fuente.
    const conFuente = await readFile(ruta('wt'), 'utf8');
    await writeFile(`${ruta('wt')}.wolfcore-20261130-130000.bak`, conFuente);
    await writeFile(ruta('wt'), conFuente.replace('"PowerShell"', '"PowerShell 7"'));
    const d = await f.deshacerVista('wt');
    // Antes: «Deshacer» comparaba con esa copia, no cambiaba nada y la fuente se quedaba puesta.
    expect(d.cambia).toBe(true);
    expect(d.despues).not.toContain('"face"');
    await f.deshacer('wt', d.huellaBase, d.huella, true);
    expect(await readFile(ruta('wt'), 'utf8')).toBe(WT.replace('"PowerShell"', '"PowerShell 7"'));
  });

  it('sin copias: no hay nada que deshacer', async () => {
    await escribir('wt', WT);
    await expect(new FuenteTerminales(deps).deshacerVista('wt')).rejects.toMatchObject({
      codigo: 'herramientas.path_sin_respaldo',
    });
  });

  it('exige confirmado === true y que el archivo siga igual que en la vista', async () => {
    await escribir('wt', WT);
    const f = new FuenteTerminales(deps);
    const v = await f.vista('wt', FAMILIA);
    await f.aplicar('wt', FAMILIA, v.huellaBase, v.huella, true);
    const d = await f.deshacerVista('wt');
    await expect(f.deshacer('wt', d.huellaBase, d.huella, false as never)).rejects.toMatchObject({
      codigo: 'herramientas.config_sin_confirmar',
    });
    await writeFile(ruta('wt'), '{ "otra": 1 }');
    await expect(f.deshacer('wt', d.huellaBase, d.huella, true)).rejects.toMatchObject({
      codigo: 'asistentes.vista_desfasada',
    });
    expect(await readFile(ruta('wt'), 'utf8')).toBe('{ "otra": 1 }');
  });
});

describe('destinosFuente', () => {
  it('calcula las tres rutas bajo LOCALAPPDATA y APPDATA, y omite lo que no es una ruta con unidad', async () => {
    const { destinosFuente } = await import('../src/plataforma/configTerminalesWin');
    const r = destinosFuente({ LOCALAPPDATA: 'C:\\L', APPDATA: 'C:\\R' });
    expect(r.map((x) => x.id)).toEqual(['wt', 'wtPreview', 'vscode']);
    expect(r[0]!.ruta.replaceAll(path.win32.sep, '/')).toBe(
      'C:/L/Packages/Microsoft.WindowsTerminal_8wekyb3d8bbwe/LocalState/settings.json',
    );
    expect(r[1]!.ruta.replaceAll(path.win32.sep, '/')).toContain(
      'Microsoft.WindowsTerminalPreview_8wekyb3d8bbwe',
    );
    expect(r[2]!.ruta.replaceAll(path.win32.sep, '/')).toBe('C:/R/Code/User/settings.json');
    expect(destinosFuente({ LOCALAPPDATA: 'relativa', APPDATA: '' })).toEqual([]);
  });
});
