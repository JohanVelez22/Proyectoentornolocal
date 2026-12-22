// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NLayout, NLayoutSider, NMenu, type MenuOption } from 'naive-ui';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import BotonPlegarMenu from '../src/renderer/componentes/BotonPlegarMenu.vue';
import { diccionarios } from '../src/renderer/i18n';
import { IDIOMAS } from '../src/shared/idiomas';
import {
  ANCHO_MENU,
  ANCHO_MENU_PLEGADO,
  ICONO_MENU,
  SANGRIA_MENU,
  esAtajoPlegarMenu,
} from '../src/renderer/utilidades/menuLateral';

/**
 * Menú lateral al plegar y desplegar: los iconos no cambian de sitio (ni de altura ni de columna),
 * solo se animan el ancho y la opacidad del texto, y el botón que lo pliega es accesible.
 */
const R = join(__dirname, '..', 'src', 'renderer');
const css = readFileSync(join(R, 'estilos.css'), 'utf8');
const marco = readFileSync(join(R, 'componentes', 'Marco.vue'), 'utf8');
const boton = readFileSync(join(R, 'componentes', 'BotonPlegarMenu.vue'), 'utf8');
const estilo = (vue: string): string =>
  (/<style scoped>([\s\S]*?)<\/style>/.exec(vue)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
const lateral = marco.slice(marco.indexOf('<NLayoutSider'), marco.indexOf('</NLayoutSider>'));

/** Reglas de un bloque de estilos: selector y sus declaraciones (`propiedad` → valor). */
function reglas(fuente: string): { selector: string; props: Record<string, string> }[] {
  return [...fuente.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1]!.trim().replace(/\s+/g, ' '),
    props: Object.fromEntries(
      [...m[2]!.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map((d) => [d[1]!, d[2]!.trim()]),
    ),
  }));
}

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});
function montar(render: () => ReturnType<typeof h>): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render });
  app.mount(el);
  montados.push({ app, el });
  return el;
}

describe('medidas del menú lateral', () => {
  it('las constantes coinciden con los tokens --wc-nav-*', () => {
    const token = (n: string): number => Number(new RegExp(`--${n}:\\s*(\\d+)px`).exec(css)![1]);
    expect(token('wc-nav-ancho')).toBe(ANCHO_MENU);
    expect(token('wc-nav-plegado')).toBe(ANCHO_MENU_PLEGADO);
    expect(token('wc-nav-icono')).toBe(ICONO_MENU);
  });

  it('la columna de iconos queda centrada en el carril plegado', () => {
    expect(SANGRIA_MENU + ICONO_MENU / 2).toBe(ANCHO_MENU_PLEGADO / 2);
    // El logotipo (32 px) también: su relleno lateral es de 12 px.
    expect(estilo(marco)).toMatch(/\.marca \{[^}]*padding: 0 var\(--wc-esp-3\);/);
    expect(12 + 32 / 2).toBe(ANCHO_MENU_PLEGADO / 2);
  });
});

describe('el botón que pliega el menú va a la altura del logotipo (17 dic)', () => {
  it('los dos salen del mismo alto del bloque de marca, con el logotipo centrado en él', () => {
    expect(estilo(marco)).toMatch(/\.marca \{[^}]*align-items: center;/);
    expect(estilo(marco)).toMatch(/\.marca \{[^}]*height: var\(--wc-marca-alto\);/);
    expect(boton).toMatch(/top: calc\([^;]*var\(--wc-marca-alto\) - 24px\) \/ 2\);/);
  });
});

describe('los iconos no se mueven al plegar', () => {
  it('el menú se dispone igual plegado y desplegado: Naive UI no recibe el estado', () => {
    // Plegado, NMenu cambia la sangría y el tamaño del icono, y el contenido salta. Sin la
    // propiedad tomaría el estado del lateral que lo contiene: se le fija en falso.
    expect(lateral.match(/:collapsed="false"/g)).toHaveLength(2);
    // La caja del icono mide lo que el mayor de los dos tamaños: los dos son el mismo.
    expect(lateral.match(/:collapsed-icon-size="ICONO_MENU"/g)).toHaveLength(2);
    expect(lateral.match(/:root-indent="SANGRIA_MENU"/g)).toHaveLength(2);
    expect(lateral.match(/:indent="0"/g)).toHaveLength(2);
    expect(lateral.match(/:icon-size="ICONO_MENU"/g)).toHaveLength(2);
    // Nada se quita ni se pone al plegar: ni el texto de la marca ni los títulos de grupo.
    expect(lateral).not.toMatch(/v-if="!?contraido"/);
    expect(lateral).not.toMatch(/v-show="!?contraido"/);
    expect(estilo(marco)).not.toContain('n-menu--collapsed');
  });

  it('con el menú plegado solo cambian la opacidad y el ratón, nunca la disposición', () => {
    const plegado = reglas(estilo(marco)).filter((r) => r.selector.includes('.plegado'));
    expect(plegado.length).toBeGreaterThan(0);
    const permitidas = ['opacity', 'pointer-events', 'transition'];
    for (const r of plegado) {
      expect(
        Object.keys(r.props).filter((p) => !permitidas.includes(p)),
        r.selector,
      ).toEqual([]);
    }
    // Los títulos de grupo conservan su alto en los dos estados.
    const titulo = reglas(estilo(marco)).find((r) =>
      r.selector.endsWith('.n-menu-item-group-title)'),
    )!;
    expect(titulo.selector).not.toContain('plegado');
    expect(titulo.props['min-height']).toBe('var(--wc-nav-grupo)');
    expect(titulo.props['white-space']).toBe('nowrap');
    expect(titulo.props.display).toBe('flex');
  });

  it('los textos tienen ancho fijo y no saltan de línea mientras cambia el ancho', () => {
    const r = reglas(estilo(marco));
    const texto = r.find(
      (x) => x.selector.endsWith('.n-menu-item-content-header)') && 'width' in x.props,
    )!;
    expect(texto.props.width).toContain('var(--wc-nav-ancho)');
    const marca = r.find((x) => x.selector === '.marca-texto')!;
    expect(marca.props.width).toContain('var(--wc-nav-ancho)');
    expect(marca.props.flex).toBe('none');
    expect(r.find((x) => x.selector === '.lateral-columna')!.props.overflow).toBe('hidden');
  });

  it('medido en el DOM: sangría e icono son los mismos con el lateral plegado y desplegado', async () => {
    const opciones: MenuOption[] = [
      {
        type: 'group',
        key: 'g',
        label: () => h('span', { class: 'grupo-texto' }, 'Grupo'),
        children: [
          { key: 'a', label: 'A', icon: () => h('i') },
          { key: 'b', label: 'B', icon: () => h('i') },
        ],
      },
      { key: 'c', label: 'C', icon: () => h('i') },
    ];
    const plegado = ref(false);
    // Como en Marco: el menú va dentro del lateral, que es quien se pliega.
    const el = montar(() =>
      h(NLayout, { hasSider: true }, () =>
        h(
          NLayoutSider,
          {
            collapseMode: 'width',
            collapsedWidth: ANCHO_MENU_PLEGADO,
            width: ANCHO_MENU,
            collapsed: plegado.value,
          },
          () =>
            h(NMenu, {
              options: opciones,
              collapsed: false,
              iconSize: ICONO_MENU,
              collapsedIconSize: ICONO_MENU,
              indent: 0,
              rootIndent: SANGRIA_MENU,
            }),
        ),
      ),
    );
    const medir = (): string[] => [
      ...[...el.querySelectorAll<HTMLElement>('.n-menu-item-content')].map((c) => {
        const icono = c.querySelector<HTMLElement>('.n-menu-item-content__icon')!;
        return [
          c.style.paddingLeft,
          icono.style.width,
          icono.style.height,
          icono.style.fontSize,
          icono.style.marginRight,
        ].join(' ');
      }),
      el.querySelector<HTMLElement>('.n-menu-item-group-title')!.style.paddingLeft,
      String(el.querySelectorAll('.n-menu-item-group-title, .grupo-texto').length),
    ];
    await nextTick();
    const desplegado = medir();
    // Entradas de grupo y sueltas: iconos en la misma columna y textos en la misma X.
    const entrada = `${SANGRIA_MENU}px ${ICONO_MENU}px ${ICONO_MENU}px ${ICONO_MENU}px 8px`;
    expect(desplegado).toEqual([entrada, entrada, entrada, `${SANGRIA_MENU}px`, '2']);

    plegado.value = true;
    await nextTick();
    expect(el.querySelector('.n-layout-sider--collapsed')).not.toBeNull();
    expect(el.querySelector('.n-menu--collapsed')).toBeNull();
    expect(medir()).toEqual(desplegado);
  });
});

describe('animación', () => {
  it('dura unos 200 ms con la curva estándar y se anula con «reducir movimiento»', () => {
    const dur = Number(/--wc-nav-dur:\s*(\d+)ms/.exec(css)![1]);
    expect(dur).toBeGreaterThanOrEqual(180);
    expect(dur).toBeLessThanOrEqual(220);
    expect(css).toMatch(/--wc-nav-curva:\s*cubic-bezier\(0\.4, 0, 0\.2, 1\)/);
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{\s*:root \{\s*--wc-nav-dur: 0ms;/,
    );
  });

  it('el lateral, el texto y el botón usan la misma duración; el texto se va antes y vuelve después', () => {
    const r = reglas(estilo(marco));
    const sider = r.find((x) => x.selector === ':deep(.n-layout-sider)')!;
    expect(sider.props['transition-duration']).toBe('var(--wc-nav-dur)');
    expect(sider.props['transition-timing-function']).toBe('var(--wc-nav-curva)');
    const visible = r.find(
      (x) => x.selector.startsWith('.texto-plegable') && 'transition' in x.props,
    )!;
    // Aparece en la segunda mitad del despliegue (con retardo)…
    expect(visible.props.transition).toMatch(
      /opacity calc\(var\(--wc-nav-dur\) \* 0\.5\) var\(--wc-nav-curva\) calc\(var\(--wc-nav-dur\) \* 0\.5\)/,
    );
    // …y se desvanece sin retardo, antes de que termine de plegarse.
    const oculto = r.find((x) => x.selector.startsWith('.plegado .texto-plegable'))!;
    expect(oculto.props.opacity).toBe('0');
    expect(oculto.props.transition).toMatch(
      /opacity calc\(var\(--wc-nav-dur\) \* 0\.4\) var\(--wc-nav-curva\)$/,
    );
    expect(estilo(boton)).toContain('left var(--wc-nav-dur) var(--wc-nav-curva)');
    expect(estilo(boton)).toContain('transform var(--wc-nav-dur) var(--wc-nav-curva)');
  });

  it('el globo con el nombre solo sale con el menú plegado', () => {
    expect(marco).toContain("{ placement: 'right', disabled: !contraido.value }");
    const r = reglas(estilo(marco));
    expect(r.find((x) => x.selector === ':deep(.zona-globo)')!.props['pointer-events']).toBe(
      'none',
    );
    expect(
      r.find((x) => x.selector === '.plegado :deep(.zona-globo)')!.props['pointer-events'],
    ).toBe('auto');
    // Desplegado, un nombre que no cabe lleva puntos suspensivos y su globo (NEllipsis).
    expect(marco).toMatch(/h\(\s*NEllipsis,\s*\{ tooltip: \{ placement: 'right' \} \}/);
  });
});

describe('botón para plegar y desplegar', () => {
  it('es un botón real con aria-label, aria-expanded y aria-controls, y avisa al pulsarlo', async () => {
    const plegado = ref(false);
    let veces = 0;
    const el = montar(() =>
      h(BotonPlegarMenu, {
        plegado: plegado.value,
        etiqueta: plegado.value ? 'Desplegar menú' : 'Plegar menú',
        atajo: 'Ctrl+B',
        controla: 'menu-lateral',
        onAlternar: () => {
          veces += 1;
          plegado.value = !plegado.value;
        },
      }),
    );
    await nextTick();
    const b = el.querySelector<HTMLButtonElement>('button.plegar-menu')!;
    expect(b.tagName).toBe('BUTTON');
    expect(b.getAttribute('type')).toBe('button');
    expect(b.getAttribute('aria-label')).toBe('Plegar menú');
    expect(b.getAttribute('aria-expanded')).toBe('true');
    expect(b.getAttribute('aria-controls')).toBe('menu-lateral');
    expect(b.classList.contains('plegado')).toBe(false);

    b.click();
    await nextTick();
    expect(veces).toBe(1);
    expect(b.getAttribute('aria-expanded')).toBe('false');
    expect(b.getAttribute('aria-label')).toBe('Desplegar menú');
    expect(b.classList.contains('plegado')).toBe(true);
  });

  it('se deja ver con el ratón sobre el menú y con el foco del teclado', async () => {
    const el = montar(() => h(BotonPlegarMenu, { plegado: false, etiqueta: 'Plegar menú' }));
    await nextTick();
    const b = el.querySelector<HTMLButtonElement>('button.plegar-menu')!;
    expect(b.classList.contains('visible')).toBe(false);
    b.dispatchEvent(new FocusEvent('focus'));
    await nextTick();
    expect(b.classList.contains('visible')).toBe(true);
    // Un clic con el ratón no lo deja a la vista: el foco del clic no cuenta como del teclado.
    b.dispatchEvent(new FocusEvent('blur'));
    b.dispatchEvent(new PointerEvent('pointerdown'));
    b.dispatchEvent(new FocusEvent('focus'));
    await nextTick();
    expect(b.classList.contains('visible')).toBe(false);
    const e = estilo(boton);
    expect(e).toMatch(/\.plegar-menu\.visible,\s*\.plegar-menu:focus-visible \{\s*opacity: 1;/);
    // El chevron gira 180° al plegar.
    expect(e).toMatch(/\.plegar-menu\.plegado \.chevron \{\s*transform: rotate\(180deg\);/);
  });

  it('Marco lo coloca fuera del lateral, le pasa el estado y quita el tirador de Naive UI', () => {
    expect(marco).not.toContain('show-trigger');
    expect(marco).not.toContain('n-layout-toggle-bar');
    expect(marco).toContain('<BotonPlegarMenu');
    expect(marco).toContain(':plegado="contraido"');
    expect(marco).toContain(
      ':etiqueta="contraido ? textos.barra.desplegarMenu : textos.barra.plegarMenu"',
    );
    expect(marco).toContain('controla="menu-lateral"');
    expect(lateral).toContain('id="menu-lateral"');
  });

  it('los colores salen de los tokens del tema (sirve en todos los temas)', () => {
    const e = estilo(boton);
    expect(e).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
    for (const t of ['--wc-borde', '--wc-superficie-elevada', '--wc-texto-secundario', '--acento'])
      expect(e).toContain(`var(${t})`);
  });

  it('Ctrl+B lo alterna; con más modificadores u otra tecla, no', () => {
    const t = (o: Partial<KeyboardEventInit>): boolean =>
      esAtajoPlegarMenu({
        key: 'b',
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        shiftKey: false,
        ...o,
      } as KeyboardEvent);
    expect(t({ ctrlKey: true })).toBe(true);
    expect(t({ ctrlKey: true, key: 'B' })).toBe(true);
    expect(t({ metaKey: true })).toBe(true);
    expect(t({})).toBe(false);
    expect(t({ ctrlKey: true, shiftKey: true })).toBe(false);
    expect(t({ ctrlKey: true, altKey: true })).toBe(false);
    expect(t({ ctrlKey: true, key: 'k' })).toBe(false);
    // En un campo, un editor o una terminal la tecla es del campo.
    expect(marco).toMatch(/esAtajoPlegarMenu\(e\) && !e\.defaultPrevented && !atajoEnCampo\(/);
  });

  it('los dos textos existen en los 16 idiomas y son distintos', () => {
    expect(IDIOMAS.length).toBeGreaterThanOrEqual(16);
    for (const { id } of IDIOMAS) {
      const b = diccionarios[id].barra;
      expect(b.plegarMenu.trim(), id).not.toBe('');
      expect(b.desplegarMenu.trim(), id).not.toBe('');
      expect(b.plegarMenu, id).not.toBe(b.desplegarMenu);
    }
    for (const id of ['de', 'ru', 'hi', 'zh'] as const)
      expect(diccionarios[id].barra.plegarMenu, id).not.toBe(diccionarios.en.barra.plegarMenu);
  });
});
