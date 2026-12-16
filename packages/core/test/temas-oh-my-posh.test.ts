import { mkdir, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  interpretarTema,
  TemasOhMyPosh,
  type DepsTemasOhMyPosh,
} from '../src/herramientas/temasOhMyPosh';
import { carpetaTemporal } from './temporales';

// Temas de Oh My Posh (G2t): lista, ruta validada y vista previa SIMULADA (no se ejecuta nada).
const TEMA = JSON.stringify({
  palette: { azul: '#0000ff', texto: 'p:azul' },
  blocks: [
    {
      type: 'prompt',
      alignment: 'left',
      segments: [
        { type: 'root', style: 'plain', foreground: '#fff', background: '#f00', template: ' R ' },
        {
          type: 'session',
          style: 'powerline',
          powerline_symbol: '\ue0b0',
          foreground: 'white',
          background: 'p:azul',
        },
        { type: 'path', style: 'diamond', foreground: 'transparent', background: 'lightBlue' },
        { type: 'git', style: 'plain', foreground: 'p:texto', background: '#ABCDEF12' },
        {
          type: 'text',
          style: 'plain',
          foreground: 'parentBackground',
          background: 'rojo-inventado',
          template: ' hola {{ .Env.X }} mundo ',
        },
      ],
    },
    {
      type: 'prompt',
      alignment: 'right',
      segments: [{ type: 'time', style: 'plain', foreground: '#111', background: 'javascript:1' }],
    },
    {
      type: 'prompt',
      alignment: 'left',
      newline: true,
      segments: [{ type: 'status', style: 'plain' }],
    },
  ],
});

describe('interpretarTema', () => {
  const v = interpretarTema('demo', TEMA);

  it('reparte los bloques en líneas, a la izquierda y a la derecha', () => {
    expect(v.id).toBe('demo');
    expect(v.lineas).toHaveLength(2);
    expect(v.lineas[0]!.izquierda.length).toBeGreaterThan(0);
    expect(v.lineas[0]!.derecha.map((s) => s.texto)).toEqual(['14:32']);
    expect(v.lineas[1]!.izquierda[0]!.texto).toBe('✔');
  });

  it('el segmento root (solo con administrador) no sale; los demás llevan texto de ejemplo', () => {
    const textos = v.lineas[0]!.izquierda.map((s) => s.texto);
    expect(textos).not.toContain('R');
    expect(textos).toContain('usuario@equipo');
    expect(textos).toContain('~/proyectos/app');
    expect(textos).toContain('main ≡');
    // En un `text` la plantilla se muestra sin las partes {{ … }}.
    expect(textos).toContain('hola mundo');
  });

  it('colores: hex, nombres ANSI, paleta (también anidada), transparent y parentBackground; lo raro es null', () => {
    const s = v.lineas[0]!.izquierda;
    expect(s[0]).toMatchObject({ estilo: 'powerline', frente: '#e5e5e5', fondo: '#0000ff' });
    expect(s[1]).toMatchObject({ estilo: 'diamond', frente: null });
    expect(s[1]!.fondo).toMatch(/^#[0-9a-f]{6}$/);
    expect(s[2]).toMatchObject({ frente: '#0000ff', fondo: '#abcdef' });
    expect(s[3]!.fondo).toBeNull();
    // parentBackground: el fondo del segmento anterior.
    expect(s[3]!.frente).toBe(s[2]!.fondo);
    // Un valor que no es color nunca llega a la vista.
    expect(v.lineas[0]!.derecha[0]!.fondo).toBeNull();
  });

  it('JSON roto, sin bloques o demasiado grande: herramientas.tema_invalido', () => {
    for (const t of ['{', '[]', '{"blocks":3}', '"x"', ' '.repeat(300 * 1024) + '{}']) {
      expect(() => interpretarTema('x', t)).toThrowError(
        expect.objectContaining({ codigo: 'herramientas.tema_invalido' }),
      );
    }
  });

  it('acota líneas y segmentos', () => {
    const muchos = {
      blocks: Array.from({ length: 10 }, () => ({
        type: 'prompt',
        newline: true,
        segments: Array.from({ length: 40 }, () => ({ type: 'time', style: 'plain' })),
      })),
    };
    const r = interpretarTema('m', JSON.stringify(muchos));
    expect(r.lineas.length).toBeLessThanOrEqual(3);
    expect(r.lineas[0]!.izquierda.length).toBeLessThanOrEqual(12);
  });
});

describe('TemasOhMyPosh', () => {
  let carpeta: string;
  let integridad: 'ok' | 'alterado' | 'ausente';
  let sinCacheVisto: boolean[];
  let deps: DepsTemasOhMyPosh;
  beforeEach(async () => {
    carpeta = await carpetaTemporal('pel-temas-');
    await writeFile(path.join(carpeta, 'zeta.omp.json'), TEMA);
    await writeFile(path.join(carpeta, 'Alfa.omp.json'), TEMA);
    await writeFile(path.join(carpeta, 'otro.omp.yaml'), 'blocks: []');
    await writeFile(path.join(carpeta, 'schema.json'), '{}');
    await writeFile(path.join(carpeta, '.pel-version'), '33.4.1');
    integridad = 'ok';
    sinCacheVisto = [];
    deps = {
      instalado: async () => ({ ruta: carpeta, version: '33.4.1' }),
      integridad: async (sinCache) => {
        sinCacheVisto.push(sinCache === true);
        return integridad;
      },
    };
  });

  it('lista solo los .omp.json, ordenados sin mayúsculas, con estado listo', async () => {
    const r = await new TemasOhMyPosh(deps).listar();
    expect(r).toEqual({ estado: 'listo', version: '33.4.1', temas: ['Alfa', 'zeta'] });
  });

  it('sin temas instalados o alterados no lista nada', async () => {
    expect(await new TemasOhMyPosh({ ...deps, instalado: async () => null }).listar()).toEqual({
      estado: 'no-instalado',
      version: null,
      temas: [],
    });
    integridad = 'alterado';
    expect(await new TemasOhMyPosh(deps).listar()).toEqual({
      estado: 'alterado',
      version: '33.4.1',
      temas: [],
    });
    await expect(new TemasOhMyPosh(deps).vista('zeta')).rejects.toMatchObject({
      codigo: 'herramientas.tema_invalido',
    });
  });

  it('vista y ruta: solo temas de la lista; la ruta sale de la carpeta, nunca del argumento', async () => {
    const t = new TemasOhMyPosh(deps);
    expect((await t.vista('zeta')).id).toBe('zeta');
    expect(await t.ruta('zeta')).toBe(path.join(carpeta, 'zeta.omp.json'));
    for (const malo of [
      '../zeta',
      'zeta.omp.json',
      'otro',
      'schema',
      '',
      'a/b',
      'C:\\x',
      5,
      null,
    ]) {
      await expect(t.vista(malo)).rejects.toMatchObject({ codigo: 'ia.argumento_invalido' });
      await expect(t.ruta(malo)).rejects.toMatchObject({ codigo: 'ia.argumento_invalido' });
    }
  });

  it('ruta rehashea sin caché (se va a escribir en el perfil); vista no', async () => {
    const t = new TemasOhMyPosh(deps);
    await t.vista('zeta');
    await t.ruta('zeta', true);
    expect(sinCacheVisto.at(-1)).toBe(true);
    expect(sinCacheVisto.slice(0, -1).every((x) => !x)).toBe(true);
  });

  it('un tema que es un enlace se rechaza', async () => {
    const real = path.join(carpeta, 'real.json');
    await writeFile(real, TEMA);
    try {
      await symlink(real, path.join(carpeta, 'enlace.omp.json'));
    } catch {
      return; // sin permiso para crear enlaces en este equipo
    }
    await expect(new TemasOhMyPosh(deps).vista('enlace')).rejects.toMatchObject({
      codigo: 'herramientas.tema_invalido',
    });
  });

  it('una carpeta vacía no rompe', async () => {
    const vacia = path.join(carpeta, 'x');
    await mkdir(vacia);
    const r = await new TemasOhMyPosh({
      ...deps,
      instalado: async () => ({ ruta: vacia, version: '1' }),
    }).listar();
    expect(r.temas).toEqual([]);
  });
});
