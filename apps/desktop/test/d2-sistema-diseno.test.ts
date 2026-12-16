import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SUPERFICIES } from '../src/shared/superficies';
import { contraste, temaDe } from '../src/renderer/tema';
import { fondoVentanaPrincipal } from '../src/main/presentacion';

/**
 * Sistema de diseño (D2): superficies escalonadas sin blanco ni negro puros, una sola fuente para
 * el tema de Naive UI, las variables CSS y la ventana; cabeceras de pantalla que se reparten en
 * varias filas; tarjetas de Ajustes con el mismo hueco y la misma jerarquía.
 */
const RENDERER = join(__dirname, '..', 'src', 'renderer');
const css = readFileSync(join(RENDERER, 'estilos.css'), 'utf8');
const fuente = (...r: string[]): string => readFileSync(join(RENDERER, ...r), 'utf8');

function bloque(inicio: string): string {
  const i = css.indexOf(inicio);
  expect(i, inicio).toBeGreaterThan(-1);
  return css.slice(i, css.indexOf('}', i));
}
const variable = (b: string, n: string): string | undefined =>
  new RegExp(`--wc-${n}:\\s*([^;]+);`).exec(b)?.[1]?.trim();

const NOMBRES = {
  pagina: 'superficie-pagina',
  lateral: 'superficie-lateral',
  tarjeta: 'superficie-tarjeta',
  elevada: 'superficie-elevada',
  hundida: 'superficie-hundida',
  borde: 'borde',
  texto: 'texto-principal',
  textoSecundario: 'texto-secundario',
} as const;

describe('superficies y texto (D2)', () => {
  const temas = {
    claro: bloque(':root {\n  --fuente'),
    oscuro: bloque(":root[data-tema='oscuro'] {\n  --wc-superficie-pagina"),
  };

  for (const t of ['claro', 'oscuro'] as const) {
    it(`${t}: las variables --wc-* de estilos.css son las de SUPERFICIES`, () => {
      for (const [clave, nombre] of Object.entries(NOMBRES)) {
        expect(variable(temas[t], nombre), nombre).toBe(
          SUPERFICIES[t][clave as keyof (typeof SUPERFICIES)['claro']],
        );
      }
    });

    it(`${t}: ni blanco ni negro puros, y cada superficie se distingue de la página`, () => {
      const s = SUPERFICIES[t];
      for (const c of [s.pagina, s.lateral, s.tarjeta, s.elevada, s.hundida, s.texto]) {
        expect(['#ffffff', '#000000']).not.toContain(c.toLowerCase());
      }
      for (const c of [s.tarjeta, s.lateral, s.hundida]) expect(c).not.toBe(s.pagina);
    });

    it(`${t}: el texto principal y el secundario llegan a AA sobre todas las superficies`, () => {
      const s = SUPERFICIES[t];
      for (const fondo of [s.pagina, s.lateral, s.tarjeta, s.elevada, s.hundida]) {
        expect(contraste(s.texto, fondo), `texto sobre ${fondo}`).toBeGreaterThanOrEqual(7);
        expect(contraste(s.textoSecundario, fondo), `secundario sobre ${fondo}`).toBeGreaterThan(
          4.5,
        );
      }
    });

    it(`${t}: el texto principal no deslumbra (sin el máximo contraste de 21:1)`, () => {
      const s = SUPERFICIES[t];
      expect(contraste(s.texto, s.pagina)).toBeLessThan(17);
    });
  }

  it('el tema de Naive UI y la ventana usan las mismas superficies', () => {
    for (const [t, oscuro] of [
      ['claro', false],
      ['oscuro', true],
    ] as const) {
      const tema = temaDe(oscuro, null);
      expect(tema.common?.bodyColor).toBe(SUPERFICIES[t].pagina);
      expect(tema.common?.cardColor).toBe(SUPERFICIES[t].tarjeta);
      expect(tema.Layout?.siderColor).toBe(SUPERFICIES[t].lateral);
      expect(tema.Card?.color).toBe(SUPERFICIES[t].tarjeta);
      expect(fondoVentanaPrincipal(oscuro)).toBe(SUPERFICIES[t].pagina);
    }
  });
});

describe('cabecera de las pantallas (D2, F01/F20)', () => {
  it('la cabecera y sus acciones pasan a otra fila en vez de salir de la ventana', () => {
    expect(css).toMatch(/\.wc-cabecera-vista\s*\{[^}]*flex-wrap:\s*wrap/s);
    expect(css).toMatch(/\.wc-acciones-vista\s*\{[^}]*flex-wrap:\s*wrap[^}]*max-width:\s*100%/s);
    expect(css).toMatch(/\.wc-descripcion-vista\s*\{[^}]*min-width:\s*0/s);
  });

  it('las pantallas con descripción usan la cabecera común', () => {
    const vistas = readdirSync(join(RENDERER, 'vistas')).filter((n) => n.endsWith('.vue'));
    const sinComun: string[] = [];
    for (const v of vistas) {
      const s = fuente('vistas', v);
      if (/<EnlaceManual \/>/.test(s) && !s.includes('wc-descripcion-vista')) sinComun.push(v);
    }
    expect(sinComun).toEqual([]);
  });

  it('«Más en el manual» no tiene margen propio: si baja de línea, empieza en el borde del párrafo (F05)', () => {
    const e = fuente('componentes', 'EnlaceManual.vue');
    const regla = /\.enlace-manual\s*\{([^}]*)\}/s.exec(e)?.[1] ?? '';
    expect(regla).not.toMatch(/margin/);
  });
});

describe('Ajustes: tarjetas con el mismo aire y la misma jerarquía (D2)', () => {
  const ajustes = fuente('vistas', 'Ajustes.vue');

  it('las tarjetas se separan con un hueco de la escala, no con márgenes sueltos', () => {
    expect(ajustes).toMatch(
      /\.ajustes \.columna-tarjetas,\s*\.ajustes \.seccion-ajustes\s*\{[^}]*gap:\s*var\(--wc-esp-6\)/s,
    );
    expect(ajustes).toMatch(/\.ajustes \.seccion-ajustes > \.n-card\s*\{[^}]*margin:\s*0/s);
  });

  it('ninguna sección de Ajustes redefine la tarjeta, la ayuda ni el subtítulo por su cuenta', () => {
    const secciones = readdirSync(join(RENDERER, 'componentes')).filter(
      (n) => /^Seccion/.test(n) && fuente('vistas', 'Ajustes.vue').includes(`<${n.slice(0, -4)}`),
    );
    expect(secciones.length).toBeGreaterThan(6);
    for (const n of [...secciones, 'SeccionTelegram.vue']) {
      const estilo = /<style scoped>([\s\S]*?)<\/style>/.exec(fuente('componentes', n))?.[1] ?? '';
      for (const clase of ['.tarjeta', '.ayuda', '.ayuda-tarjeta', '.subtitulo']) {
        expect(estilo.includes(`\n${clase} {`), `${n} ${clase}`).toBe(false);
      }
      expect(estilo, n).not.toMatch(/text-align:\s*justify/);
    }
  });

  it('la descripción de Ajustes ocupa las dos columnas, como en las demás pantallas (F04)', () => {
    const i = ajustes.indexOf('descripcion-ajustes');
    expect(i).toBeGreaterThan(-1);
    expect(i).toBeLessThan(ajustes.indexOf('class="columna-indice"'));
    expect(ajustes).toMatch(/\.descripcion-ajustes\s*\{[^}]*grid-column:\s*1 \/ -1/s);
  });

  it('cada «Guardar» es verde, lleva la misma clase y el mismo alto que sus campos (F25)', () => {
    for (const s of [ajustes, fuente('componentes', 'SeccionMcp.vue')]) {
      const guardar = [...s.matchAll(/<NButton\b([^>]*)>\s*\{\{ textos\.acciones\.guardar \}\}/g)];
      expect(guardar.length).toBeGreaterThan(0);
      for (const m of guardar) {
        expect(m[1]).toContain('class="boton-guardar"');
        // P2: el verde nunca va relleno; «Guardar» es la acción principal (primary) de su tarjeta.
        expect(m[1]).toMatch(/type="(primary|success)"/);
        if (m[1]!.includes('type="success"')) expect(m[1]).toMatch(/\bghost\b/);
        expect(m[1]).toContain('size="small"');
      }
      // Los campos de las tarjetas tienen el mismo alto (28 px) que sus botones: nada queda más
      // arriba que su vecino en la misma fila.
      for (const m of s.matchAll(/<(NInputNumber|NInput|Desplegable)\b([^>]*)>/g)) {
        expect(m[2], m[0].slice(0, 60)).toContain('size="small"');
      }
    }
  });
});

describe('estado vacío único (D2, F06)', () => {
  it('Proyectos y Túneles usan EstadoVacio, como el resto, y no un NEmpty propio', () => {
    for (const v of ['Proyectos.vue', 'Tuneles.vue']) {
      const s = fuente('vistas', v);
      expect(s, v).toContain('<EstadoVacio');
      expect(s, v).not.toContain('<NEmpty');
    }
  });
});

describe('sin carriles blancos en el tema oscuro (D2)', () => {
  it('los controles nativos siguen el tema y el menú lateral usa la barra discreta común', () => {
    expect(css).toMatch(/:root\[data-tema='oscuro'\]\s*\{\s*color-scheme:\s*dark;/);
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).not.toMatch(/scrollbar-width/);
  });
});
