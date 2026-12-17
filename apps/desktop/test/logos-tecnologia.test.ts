import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { IDS_SERVICIO_DATOS, TIPOS_SITIO } from '@pel/core';
import * as simpleIcons from 'simple-icons';
import { describe, expect, it } from 'vitest';
import { TIPOS_RUNTIME } from '../../../packages/core/src/runtimes/runtimes';
import catalogo from '../../../packages/core/src/catalogo/catalogo.json';
import { contraste } from '../src/renderer/tema';
import { aHsl } from '../src/renderer/utilidades/colores';
import { INSTALABLES_CATALOGO } from '../src/renderer/stores/servicios';
import { SERVICIOS_CON_VERSIONES } from '../src/renderer/stores/versiones';
import { LOGOS, VERSION_SIMPLE_ICONS, type ClaveLogo } from '../src/renderer/utilidades/logosDatos';
import {
  claveLogoDe,
  colorLogo,
  colorLogoEnTema,
  fondosLogoDe,
  CONTRASTE_MINIMO_LOGO,
  FONDOS_LOGO,
  GENERICOS,
  logoDe,
  logoDeClave,
} from '../src/renderer/utilidades/logosTecnologia';
import { SUPERFICIES } from '../src/shared/superficies';
import { resolverTema, TODOS_LOS_TEMAS } from '../src/renderer/temas';

const RAIZ = join(__dirname, '..', '..', '..');

describe('Logos de tecnologías: el mapa cubre todo lo que muestra la app', () => {
  const ids = [
    ...Object.keys(catalogo),
    ...TIPOS_RUNTIME,
    ...IDS_SERVICIO_DATOS,
    ...TIPOS_SITIO,
    ...INSTALABLES_CATALOGO,
    ...SERVICIOS_CON_VERSIONES,
    'php',
    'ftp',
  ];

  it.each([...new Set(ids)])('«%s» tiene logo (de marca o genérico)', (id) => {
    expect(claveLogoDe(id), id).not.toBeNull();
  });

  it('ramas e instancias usan el logo de su servicio', () => {
    expect(claveLogoDe('php-8.4')).toBe('php');
    expect(claveLogoDe('mysql@8.4')).toBe('mysql');
    expect(claveLogoDe('postgresql@17')).toBe('postgresql');
    expect(claveLogoDe('nada-que-ver')).toBeNull();
  });

  it('lo que no está en Simple Icons usa un genérico coherente (correo para los captadores)', () => {
    for (const id of ['mailpit', 'smtp4dev', 'inbucket', 'papercut']) {
      expect(logoDe(id)).toMatchObject({ tipo: 'generico', clave: 'correo' });
    }
    expect(logoDe('ftp')?.tipo).toBe('generico');
    expect(Object.keys(GENERICOS)).toEqual(expect.arrayContaining(['correo', 'ftp', 'codigo']));
  });

  it('cada tecnología de marca se reconoce por su logo real', () => {
    const esperado: Record<string, string> = {
      php: 'PHP',
      node: 'Node.js',
      python: 'Python',
      java: 'OpenJDK',
      dotnet: '.NET',
      mysql: 'MySQL',
      postgresql: 'PostgreSQL',
      redis: 'Redis',
      nginx: 'NGINX',
      apache: 'Apache',
      composer: 'Composer',
      laravel: 'Laravel',
    };
    for (const [id, titulo] of Object.entries(esperado)) {
      const l = logoDe(id);
      expect(l?.tipo, id).toBe('marca');
      if (l?.tipo === 'marca') expect(l.datos.titulo).toBe(titulo);
    }
  });
});

describe('Logos de tecnologías: datos copiados de Simple Icons', () => {
  it('versión exacta y fijada en package.json (dependencia de desarrollo, no va al instalador)', () => {
    const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(pkg.devDependencies['simple-icons']).toBe(VERSION_SIMPLE_ICONS);
    expect(pkg.dependencies['simple-icons']).toBeUndefined();
  });

  it('cada trazo, título y color coincide con el paquete instalado', () => {
    const porTitulo = new Map(
      Object.values(simpleIcons as Record<string, unknown>)
        .filter((i): i is { title: string; hex: string; path: string } => {
          return typeof i === 'object' && i !== null && 'path' in i && 'hex' in i;
        })
        .map((i) => [i.title, i]),
    );
    for (const [clave, l] of Object.entries(LOGOS)) {
      const i = porTitulo.get(l.titulo);
      expect(i, clave).toBeDefined();
      expect(l.d, clave).toBe(i!.path);
      expect(l.hex, clave).toBe(`#${i!.hex.toLowerCase()}`);
    }
  });

  it('los trazos son solo datos de un path SVG (sin etiquetas ni código)', () => {
    for (const [clave, l] of Object.entries(LOGOS)) {
      expect(l.d, clave).toMatch(/^[MmLlHhVvCcSsQqTtAaZz0-9.,\-\se]+$/);
      expect(l.hex, clave).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('el renderer no importa el paquete entero: solo el módulo con los logos usados', () => {
    const fuentes = (dir: string): string[] =>
      readdirSync(dir).flatMap((n) => {
        const p = join(dir, n);
        return statSync(p).isDirectory() ? fuentes(p) : /\.(ts|vue)$/.test(n) ? [p] : [];
      });
    for (const f of fuentes(join(RAIZ, 'apps', 'desktop', 'src', 'renderer'))) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/from 'simple-icons'/);
    }
    // Lee todos los archivos de la ventana: con el disco ocupado pasa de los 5 s por defecto.
  }, 30_000);

  it('la licencia (CC0) y la versión figuran en licencias.json (Acerca de)', () => {
    const lista = JSON.parse(
      readFileSync(
        join(RAIZ, 'apps', 'desktop', 'src', 'renderer', 'assets', 'licencias.json'),
        'utf8',
      ),
    ) as { n: string; v: string; l: string }[];
    expect(lista).toContainEqual(
      expect.objectContaining({ n: 'Simple Icons', v: VERSION_SIMPLE_ICONS, l: 'CC0-1.0' }),
    );
  });
});

describe('Logos de tecnologías: contraste en tema claro y oscuro', () => {
  it('los fondos incluyen todas las superficies de cada tema', () => {
    for (const tema of ['claro', 'oscuro'] as const) {
      const s = SUPERFICIES[tema];
      for (const f of [s.pagina, s.lateral, s.tarjeta, s.elevada, s.hundida]) {
        expect(FONDOS_LOGO[tema]).toContain(f);
      }
    }
  });

  it.each(Object.keys(LOGOS))(
    '«%s» llega a 4.5:1 en los dos temas (marca o color del texto)',
    (clave) => {
      const l = logoDeClave(clave as ClaveLogo);
      expect(l?.tipo).toBe('marca');
      if (l?.tipo !== 'marca') return;
      for (const tema of ['claro', 'oscuro'] as const) {
        const color = l[tema] ?? SUPERFICIES[tema].texto;
        for (const f of FONDOS_LOGO[tema]) {
          expect(contraste(color, f), `${clave} ${tema} ${f}`).toBeGreaterThanOrEqual(
            CONTRASTE_MINIMO_LOGO,
          );
        }
      }
    },
  );

  it('los logos negros (Rust, Bun, Deno) van en el color del texto en oscuro y en su color en claro', () => {
    for (const id of ['rust', 'bun', 'deno']) {
      const l = logoDe(id);
      expect(l?.tipo === 'marca' && l.oscuro).toBeNull();
      expect(l?.tipo === 'marca' && l.claro).toBe('#000000');
    }
    // Un color que no llega se oscurece (claro) o aclara (oscuro) sin perder su tono.
    const node = logoDe('node');
    expect(node?.tipo === 'marca' && node.claro).toMatch(/^#[0-9a-f]{6}$/);
    expect(node?.tipo === 'marca' && node.claro).not.toBe('#5fa04e');
    // Un color de marca que ya contrasta se conserva exacto.
    expect(colorLogo('#1d4ed8', 'claro')).toBe('#1d4ed8');
    expect(colorLogo('#ffffff', 'claro')).toBeNull();
  });
});

describe('Logos de tecnologías: contraste en los 31 temas', () => {
  const temasConNombre = TODOS_LOS_TEMAS.filter((t) => t !== 'claro' && t !== 'oscuro');

  it('recorre los 31 temas (29 con nombre más WolfCore claro y oscuro)', () => {
    expect(TODOS_LOS_TEMAS).toHaveLength(31);
    expect(temasConNombre).toHaveLength(29);
  });

  it.each(temasConNombre)(
    'con «%s» cada logo llega a 4.5:1 (o al contraste del propio texto del tema) con todos los fondos',
    (id) => {
      const r = resolverTema(id);
      const fondos = fondosLogoDe(r);
      // Las superficies, el degradado y los campos están entre los fondos.
      for (const f of [
        r.pagina,
        r.lateral,
        r.tarjeta,
        r.elevada,
        r.hundida,
        ...(r.degradado ?? []),
      ]) {
        expect(fondos).toContain(f);
      }
      // Un tema con el texto apagado (Solarized, Everforest) no da más contraste que el suyo.
      const objetivo = Math.min(
        CONTRASTE_MINIMO_LOGO,
        Math.min(...fondos.map((f) => contraste(r.texto, f))),
      );
      for (const [clave, l] of Object.entries(LOGOS)) {
        const color = colorLogoEnTema(l.hex, r);
        for (const f of fondos) {
          expect(contraste(color, f), `${id} ${clave} ${color} sobre ${f}`).toBeGreaterThanOrEqual(
            objetivo,
          );
        }
      }
    },
  );

  it('un color de marca que ya contrasta se conserva tal cual (un azul en Primer claro)', () => {
    expect(colorLogoEnTema('#1d4ed8', resolverTema('primer-claro'))).toBe('#1d4ed8');
  });

  it('un logo negro en un tema oscuro con nombre va en el color del texto (Rust en Dracula)', () => {
    const r = resolverTema('dracula');
    expect(colorLogoEnTema(LOGOS.rust.hex, r)).toBe(r.texto);
  });
});

describe('Logos de tecnologías: el ajuste conserva el tono de la marca (P4)', () => {
  const tono = (hex: string): number => aHsl(hex)[0];
  const diferencia = (a: number, b: number): number =>
    Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

  it('en los temas oscuros los logos con color siguen siendo de su color, no grises', () => {
    for (const id of TODOS_LOS_TEMAS.filter((t) => t !== 'claro' && t !== 'oscuro')) {
      const r = resolverTema(id);
      for (const clave of ['node', 'redis', 'mongodb', 'docker', 'laravel'] as const) {
        const hex = LOGOS[clave].hex;
        const c = colorLogoEnTema(hex, r);
        expect(c, `${id} ${clave}`).not.toBe(r.texto);
        expect(diferencia(tono(c), tono(hex)), `${id} ${clave} ${c}`).toBeLessThan(15);
      }
    }
  });

  it('solo los logos grises o negros caen al color del texto del tema', () => {
    const gris = (hex: string): boolean => {
      const n = Number.parseInt(hex.slice(1), 16);
      const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      return Math.max(...c) - Math.min(...c) < 24;
    };
    for (const id of TODOS_LOS_TEMAS.filter((t) => t !== 'claro' && t !== 'oscuro')) {
      const r = resolverTema(id);
      for (const [clave, l] of Object.entries(LOGOS)) {
        if (colorLogoEnTema(l.hex, r) === r.texto) {
          expect(gris(l.hex), `${id} ${clave}`).toBe(true);
        }
      }
    }
  });
});
