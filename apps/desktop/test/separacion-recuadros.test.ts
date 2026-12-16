import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'vue/compiler-sfc';

/**
 * «Recuadros pegados»: dos cajas (un NAlert, o un elemento cuya clase tiene borde o fondo) que se
 * pintan una justo después de la otra sin ningún espacio entre ambas. Se lee el SFC (plantilla y
 * estilos propios) y, para cada par de hermanos que pueden verse a la vez, se exige separación:
 * el contenedor es flex/grid con `gap`, la primera tiene margen inferior, la segunda margen
 * superior o hay una regla `.a + .b` con margen.
 */

const RAIZ = join(__dirname, '..', 'src', 'renderer');
const fuente = (...r: string[]): string => readFileSync(join(RAIZ, ...r), 'utf8');

interface Nodo {
  type: number;
  tag?: string;
  props?: { type: number; name: string; value?: { content: string } }[];
  children?: Nodo[];
}

type Reglas = Map<string, string>;

/** Declaraciones de cada selector de una sola clase (`.x`) y de cada `.a + .b`. */
function reglasCss(css: string): Reglas {
  const r: Reglas = new Map();
  const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of sinComentarios.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const sel of m[1]!.split(',')) {
      const s = sel.trim().replace(/\s+/g, ' ');
      if (/^\.[\w-]+$/.test(s) || /^\.[\w-]+ \+ \.[\w-]+$/.test(s)) {
        r.set(s, (r.get(s) ?? '') + m[2]);
      }
    }
  }
  return r;
}

const valorNoCero = (v: string | undefined): boolean =>
  v !== undefined && !/^0(px)?$/.test(v.trim()) && v.trim() !== '';

/** Margen superior o inferior no nulo de unas declaraciones. */
function margen(decl: string, lado: 'top' | 'bottom'): boolean {
  const largo = new RegExp(`margin-${lado}\\s*:\\s*([^;]+)`).exec(decl);
  if (largo && valorNoCero(largo[1])) return true;
  const corto = /(?:^|[;\s])margin\s*:\s*([^;]+)/.exec(decl);
  if (!corto) return false;
  const p = corto[1]!.trim().split(/\s+/);
  const v = lado === 'top' ? p[0] : (p[2] ?? p[0]);
  return valorNoCero(v);
}

const clases = (n: Nodo): string[] =>
  (n.props ?? [])
    .filter((p) => p.type === 6 && p.name === 'class')
    .flatMap((p) => (p.value?.content ?? '').split(/\s+/).filter(Boolean));

const tieneDirectiva = (n: Nodo, nombre: string): boolean =>
  (n.props ?? []).some((p) => p.type === 7 && p.name === nombre);

function esCaja(n: Nodo, r: Reglas): boolean {
  if (n.tag === 'NAlert' || n.tag === 'NCard' || n.tag === 'AvisoPlegable') return true;
  return clases(n).some((c) => /(?:^|;)\s*(border|background)\s*:/.test(r.get(`.${c}`) ?? ''));
}

function separados(a: Nodo, b: Nodo, r: Reglas): boolean {
  if (clases(a).some((c) => margen(r.get(`.${c}`) ?? '', 'bottom'))) return true;
  if (clases(b).some((c) => margen(r.get(`.${c}`) ?? '', 'top'))) return true;
  for (const ca of clases(a)) {
    for (const cb of clases(b)) {
      if (margen(r.get(`.${ca} + .${cb}`) ?? '', 'top')) return true;
    }
  }
  return false;
}

/** El contenedor reparte el espacio con `gap` (flex o grid). */
const conGap = (n: Nodo, r: Reglas): boolean =>
  clases(n).some((c) => /(?:^|;)\s*(row-)?gap\s*:/.test(r.get(`.${c}`) ?? ''));

/** Pares de cajas que se tocan. Los v-if / v-else-if / v-else de una cadena son alternativas. */
function pegados(raiz: Nodo, r: Reglas): string[] {
  const fallos: string[] = [];
  // Un <template> no pinta nada: sus hijos se reparten con el gap del elemento que lo contiene.
  const visitar = (n: Nodo, gapPadre = false): void => {
    const hijos = (n.children ?? []).filter((h) => h.type === 1);
    const gap = n.tag === 'template' ? gapPadre : conGap(n, r);
    if (!gap) {
      // Agrupa cada cadena v-if/v-else en un «hueco» con sus alternativas.
      const huecos: Nodo[][] = [];
      for (const h of hijos) {
        if ((tieneDirectiva(h, 'else-if') || tieneDirectiva(h, 'else')) && huecos.length) {
          huecos[huecos.length - 1]!.push(h);
        } else {
          huecos.push([h]);
        }
      }
      for (let i = 0; i + 1 < huecos.length; i++) {
        for (const a of huecos[i]!) {
          for (const b of huecos[i + 1]!) {
            // Una plantilla sin etiqueta no pinta caja propia.
            if (a.tag === 'template' || b.tag === 'template') continue;
            if (esCaja(a, r) && esCaja(b, r) && !separados(a, b, r)) {
              fallos.push(`${a.tag}.${clases(a).join('.')} → ${b.tag}.${clases(b).join('.')}`);
            }
          }
        }
      }
    }
    for (const h of n.children ?? []) visitar(h, gap);
  };
  visitar(raiz);
  return fallos;
}

const CARPETAS = ['vistas', 'componentes', 'componentes/herramientas'];
const archivosVue = (): string[][] =>
  CARPETAS.flatMap((d) =>
    readdirSync(join(RAIZ, d))
      .filter((f) => f.endsWith('.vue'))
      .map((f) => [d, f]),
  );

/** Estilos que valen en toda la app: estilos.css y los bloques <style> sin `scoped` (p. ej. `.herr`). */
let globales: string | null = null;
function estilosGlobales(): string {
  globales ??= [
    fuente('estilos.css'),
    ...archivosVue().flatMap((r) =>
      parse(fuente(...r))
        .descriptor.styles.filter((s) => !s.scoped)
        .map((s) => s.content),
    ),
  ].join('\n');
  return globales;
}

function recuadrosPegados(...ruta: string[]): string[] {
  const { descriptor } = parse(fuente(...ruta));
  if (!descriptor.template) return [];
  const css = descriptor.styles.map((s) => s.content).join('\n') + '\n' + estilosGlobales();
  return pegados(descriptor.template.ast as unknown as Nodo, reglasCss(css));
}

/**
 * Pares que el detector ve pero no son recuadros apilados: elementos posicionados (Lobo y su
 * botón, la miniatura y su «quitar», la cabecera de la terminal remota) y los paneles divididos del
 * editor de código, que van lado a lado.
 */
const NO_APILADOS = new Set([
  'componentes/Lobo.vue',
  'componentes/MiniaturasImagen.vue',
  'componentes/herramientas/EditorCodigo.vue',
  'componentes/herramientas/EditorPdf.vue',
  'componentes/herramientas/TerminalRemota.vue',
]);

// Monta todas las vistas: con la suite completa en paralelo pasa de los 5 s por defecto.
describe('Separación entre recuadros', { timeout: 60_000 }, () => {
  it('el detector encuentra dos NAlert sin margen y acepta un contenedor con gap', () => {
    const sfc = (tpl: string, css: string): string[] => {
      const { descriptor } = parse(`<template>${tpl}</template><style scoped>${css}</style>`);
      return pegados(
        descriptor.template!.ast as unknown as Nodo,
        reglasCss(descriptor.styles[0]?.content ?? ''),
      );
    };
    expect(sfc('<div><NAlert /><NAlert /></div>', '')).toHaveLength(1);
    expect(
      sfc('<div class="c"><NAlert /><NAlert /></div>', '.c { display: flex; gap: 8px; }'),
    ).toEqual([]);
    expect(sfc('<div><NAlert class="a" /><NAlert /></div>', '.a { margin-bottom: 16px; }')).toEqual(
      [],
    );
    expect(sfc('<div><NAlert v-if="x" /><NAlert v-else /></div>', '')).toEqual([]);
    expect(
      sfc('<div><NAlert class="h" /><NAlert class="h" /></div>', '.h + .h { margin-top: 12px; }'),
    ).toEqual([]);
    expect(
      sfc('<div><section class="b" /><section class="b" /></div>', '.b { border: 1px solid; }'),
    ).toHaveLength(1);
  });

  it.each([
    ['vistas', 'Ia.vue'],
    ['componentes', 'GuiaNube.vue'],
    ['componentes', 'PestanaVoz.vue'],
    ['componentes', 'SeccionLmStudio.vue'],
    ['vistas', 'ConectarAsistentes.vue'],
    ['vistas', 'Agentes.vue'],
    ['vistas', 'BasesDeDatos.vue'],
    ['componentes', 'AsistenteNuevoProyecto.vue'],
    ['componentes', 'ResumenNuevoProyecto.vue'],
  ])('%s/%s no tiene recuadros pegados', (...ruta) => {
    expect(recuadrosPegados(...ruta)).toEqual([]);
  });

  it('ninguna vista ni componente tiene recuadros pegados', () => {
    const fallos = archivosVue()
      .filter((r) => !NO_APILADOS.has(r.join('/')))
      .flatMap((r) => recuadrosPegados(...r).map((f) => `${r.join('/')}: ${f}`));
    expect(fallos).toEqual([]);
  });

  it('IA › Local: el aviso «Para su equipo…» se separa de «Modelos instalados» con el token de la app', () => {
    const ia = fuente('vistas', 'Ia.vue');
    expect(ia).toMatch(/class="aviso-compat"\s+data-testid="ia-compat-sugerencia"/);
    expect(ia).toMatch(/\.aviso-compat\s*\{\s*margin-bottom: var\(--wc-esp-4\)/);
  });

  it('Inspector HTTP: la nota de cuerpo truncado no queda pegada al cuerpo', () => {
    const s = fuente('componentes', 'herramientas', 'InspectorHttp.vue');
    expect(s).toMatch(/\.nota-aviso\s*\{\s*margin: 0 0 var\(--wc-esp-2\)/);
  });
});
