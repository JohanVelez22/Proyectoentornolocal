// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import Articulo from '../src/renderer/componentes/Articulo.vue';
import BloqueArticulo from '../src/renderer/componentes/BloqueArticulo.vue';
import Callout from '../src/renderer/componentes/Callout.vue';
import SeccionPlegable from '../src/renderer/componentes/SeccionPlegable.vue';
import SubPestanas from '../src/renderer/componentes/SubPestanas.vue';
import { diccionarios } from '../src/renderer/i18n';

/**
 * Q10: el «artículo» común de las guías (medida, jerarquía, bloques por tipo y llamadas), las
 * secciones plegables con resumen y las sub-pestañas accesibles.
 */
const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');
const es = diccionarios.es.q10;

let montada: { app: App; el: HTMLElement } | null = null;
afterEach(() => {
  montada?.app.unmount();
  montada?.el.remove();
  montada = null;
});
function montar(render: () => ReturnType<typeof h>): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render });
  app.mount(el);
  montada = { app, el };
  return el;
}

describe('Articulo, BloqueArticulo y Callout', () => {
  it('el artículo lleva la clase común y cada bloque su tipo, su título traducido y su región', () => {
    const el = montar(() =>
      h(Articulo, { etiqueta: 'Guía' }, () => [
        h(BloqueArticulo, { tipo: 'que-es' }, () => h('p', 'Texto')),
        h(BloqueArticulo, { tipo: 'pasos' }, () => h('ol', [h('li', 'Uno'), h('li', 'Dos')])),
        h(BloqueArticulo, { tipo: 'avisos' }),
        h(BloqueArticulo, { tipo: 'saber-mas', titulo: 'Más' }),
      ]),
    );
    expect(el.querySelector('article')?.classList.contains('wc-articulo')).toBe(true);
    const bloques = [...el.querySelectorAll('section.wc-articulo-bloque')];
    expect(bloques.map((b) => b.className.split(' ').pop())).toEqual([
      'wc-articulo-bloque--que-es',
      'wc-articulo-bloque--pasos',
      'wc-articulo-bloque--avisos',
      'wc-articulo-bloque--saber-mas',
    ]);
    const titulos = bloques.map((b) => b.querySelector('h3')?.textContent);
    expect(titulos).toEqual([
      es.articulo.bloques.queEs,
      es.articulo.bloques.pasos,
      es.articulo.bloques.avisos,
      'Más',
    ]);
    for (const b of bloques) {
      const id = b.getAttribute('aria-labelledby');
      expect(id).toBeTruthy();
      expect(b.querySelector(`#${id}`)).not.toBeNull();
    }
  });

  it('las llamadas dicen su nivel con texto y el peligro es una alerta', () => {
    const el = montar(() =>
      h('div', [
        h(Callout, { nivel: 'info' }, () => 'a'),
        h(Callout, { nivel: 'aviso' }, () => 'b'),
        h(Callout, { nivel: 'peligro' }, () => 'c'),
      ]),
    );
    const llamadas = [...el.querySelectorAll('.wc-callout')];
    expect(llamadas.map((c) => c.getAttribute('role'))).toEqual(['note', 'note', 'alert']);
    expect(llamadas.map((c) => c.querySelector('.wc-callout-titulo')?.textContent)).toEqual([
      es.articulo.callout.info,
      es.articulo.callout.aviso,
      es.articulo.callout.peligro,
    ]);
    expect(llamadas[2]?.classList.contains('wc-callout--peligro')).toBe(true);
  });

  it('el CSS común usa solo variables del tema (sin colores fijos) y la medida de 72ch', () => {
    const css = fuente('estilos.css');
    const bloque = css.slice(css.indexOf('Artículo (Q10)'));
    expect(bloque).toContain('max-inline-size: 72ch');
    expect(bloque).toContain('line-height: 1.6');
    expect(bloque).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(bloque).not.toMatch(/\brgba?\(/);
    for (const sel of ['.wc-articulo h2', '.wc-articulo h3', '.wc-callout--peligro']) {
      expect(bloque).toContain(sel);
    }
  });

  it('todos los idiomas traducen los bloques, las llamadas y lo plegable', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const q = d.q10;
      for (const v of [
        ...Object.values(q.articulo.bloques),
        ...Object.values(q.articulo.callout),
        ...Object.values(q.plegable),
        ...Object.values(q.doctor),
        q.nube.guiaResumen,
      ]) {
        expect(v.length, id).toBeGreaterThan(1);
      }
    }
  });
});

describe('SeccionPlegable', () => {
  it('plegada solo muestra título y resumen; el botón la abre con aria-expanded', async () => {
    const el = montar(() =>
      h(SeccionPlegable, { titulo: 'Guía', resumen: 'Una línea' }, () => h('p', 'Contenido')),
    );
    const boton = el.querySelector('button.cabeza') as HTMLButtonElement;
    const cuerpo = el.querySelector('.cuerpo') as HTMLElement;
    expect(boton.getAttribute('aria-expanded')).toBe('false');
    expect(boton.getAttribute('aria-controls')).toBe(cuerpo.id);
    expect(cuerpo.style.display).toBe('none');
    expect(el.querySelector('.resumen')?.textContent).toBe('Una línea');
    boton.click();
    await nextTick();
    expect(boton.getAttribute('aria-expanded')).toBe('true');
    expect(cuerpo.style.display).not.toBe('none');
    // v-show: el contenido sigue en el DOM aunque esté plegado (no se pierde su estado).
    expect(cuerpo.textContent).toContain('Contenido');
  });

  it('sin título se llama «Opciones avanzadas» y puede nacer abierta', () => {
    const el = montar(() => h(SeccionPlegable, { abierto: true }, () => 'x'));
    expect(el.querySelector('.titulo')?.textContent).toBe(es.plegable.avanzadas);
    expect(el.querySelector('button')?.getAttribute('aria-expanded')).toBe('true');
  });
});

describe('SubPestanas', () => {
  it('es un grupo de pestañas con nombre accesible y la elegida marcada', async () => {
    const valor = ref('revision');
    const el = montar(() =>
      h(SubPestanas, {
        modelValue: valor.value,
        'onUpdate:modelValue': (v: string) => (valor.value = v),
        etiqueta: 'Secciones',
        opciones: [
          { value: 'revision', label: 'Revisión' },
          { value: 'confianza', label: 'Confianza' },
        ],
      }),
    );
    await nextTick();
    expect(el.querySelector('[aria-label="Secciones"]')).not.toBeNull();
    const pestanas = [...el.querySelectorAll('[data-subpestana]')];
    expect(pestanas.map((p) => p.textContent?.trim())).toEqual(['Revisión', 'Confianza']);
  });
});

describe('dónde se aplica (Q10)', () => {
  it.each([
    ['vistas/Ayuda.vue', 'manual wc-articulo'],
    ['componentes/herramientas/GuiaTuneles.vue', 'md wc-articulo'],
    ['componentes/herramientas/GuiaGit.vue', 'cuerpo wc-articulo'],
    ['componentes/GuiaNube.vue', 'wc-articulo wc-articulo--en-tarjeta introduccion'],
    ['componentes/herramientas/Wsl.vue', 'wc-articulo wc-articulo--en-tarjeta wc-tarjeta-tema'],
    ['componentes/herramientas/EdicionWindows.vue', 'edw wc-articulo'],
    ['componentes/telegram/PestanaConexion.vue', 'class="wc-articulo wc-articulo--en-tarjeta"'],
  ])('%s usa el estilo de artículo', (archivo, marca) => {
    expect(fuente(...archivo.split('/'))).toContain(marca);
  });

  it('Certificados es un apartado propio y ya no una pestaña del Doctor, IA › Nube pliega su guía y Bases de datos pliega las instantáneas huérfanas', () => {
    expect(fuente('vistas', 'Doctor.vue')).not.toContain('<SubPestanas');
    expect(fuente('vistas', 'Certificados.vue')).toContain('t.queEs');
    expect(fuente('vistas', 'Ia.vue')).toContain('testid="nube-guia-plegable"');
    expect(fuente('vistas', 'BasesDeDatos.vue')).toContain('testid="bd-huerfanas-plegable"');
  });
});
