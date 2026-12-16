// @vitest-environment happy-dom
import { createApp, h, ref, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import LogoTecnologia from '../src/renderer/componentes/LogoTecnologia.vue';
import { LOGOS } from '../src/renderer/utilidades/logosDatos';
import { etiquetaConLogo } from '../src/renderer/utilidades/etiquetaLogo';
import { TEMA_LOGO } from '../src/renderer/utilidades/logosTecnologia';
import { resolverTema } from '../src/renderer/temas';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

function montar(render: () => ReturnType<typeof h>): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render });
  app.mount(el);
  montados.push({ app, el });
  return el;
}

describe('LogoTecnologia en un DOM real', () => {
  it('dibuja el trazo de Simple Icons como SVG en línea, oculto a los lectores de pantalla', () => {
    const el = montar(() => h(LogoTecnologia, { id: 'php', tamano: 20 }));
    const svg = el.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('focusable')).toBe('false');
    expect(svg.getAttribute('width')).toBe('20');
    expect(svg.getAttribute('height')).toBe('20');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.dataset['logo']).toBe('php');
    expect(svg.querySelector('path')!.getAttribute('d')).toBe(LOGOS.php.d);
    // Ni título ni texto dentro: el nombre va al lado, en texto.
    expect(svg.textContent).toBe('');
  });

  it('las ramas usan el logo del servicio y los colores de cada tema van en variables', () => {
    const el = montar(() => h(LogoTecnologia, { id: 'php-8.4' }));
    const svg = el.querySelector<SVGElement>('svg')!;
    expect(svg.dataset['logo']).toBe('php');
    expect(svg.getAttribute('width')).toBe('16');
    expect(svg.style.getPropertyValue('--logo-claro')).toMatch(/^#[0-9a-f]{6}$/);
    expect(svg.style.getPropertyValue('--logo-oscuro')).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('un logo negro no lleva color propio en oscuro (cae al color del texto)', () => {
    const el = montar(() => h(LogoTecnologia, { id: 'rust' }));
    const svg = el.querySelector<SVGElement>('svg')!;
    expect(svg.style.getPropertyValue('--logo-claro')).toBe('#000000');
    expect(svg.style.getPropertyValue('--logo-oscuro')).toBe('');
  });

  it('sin logo de marca: icono genérico del mismo tamaño (correo para Mailpit)', () => {
    const el = montar(() => h(LogoTecnologia, { id: 'mailpit', tamano: 20 }));
    const icono = el.querySelector<HTMLElement>('.logo-tecnologia')!;
    expect(icono.dataset['logo']).toBe('correo');
    expect(icono.getAttribute('aria-hidden')).toBe('true');
    expect(icono.querySelector('svg')).not.toBeNull();
  });

  it('un id desconocido no rompe la fila: genérico de código', () => {
    const el = montar(() => h(LogoTecnologia, { id: 'desconocido' }));
    expect(el.querySelector<HTMLElement>('.logo-tecnologia')!.dataset['logo']).toBe('codigo');
  });

  it('la etiqueta de un desplegable lleva el logo y el nombre en texto', () => {
    const el = montar(() => h('div', null, [etiquetaConLogo({ value: 'mysql', label: 'MySQL' })]));
    const span = el.querySelector<HTMLElement>('.etiqueta-logo')!;
    expect(span.textContent).toBe('MySQL');
    expect(span.querySelector('svg')!.dataset['logo']).toBe('mysql');
  });
});

describe('LogoTecnologia: estilo del tema oscuro', () => {
  it('la regla oscura va entera dentro de :global() (si no, Vue descarta la clase del logo)', async () => {
    const { readFileSync } = await import('node:fs');
    const vue = readFileSync(`${__dirname}/../src/renderer/componentes/LogoTecnologia.vue`, 'utf8');
    expect(vue).toContain(":global(:root[data-tema='oscuro'] .logo-tecnologia)");
    expect(vue).not.toMatch(/:global\([^)]*\)\s+\.logo-tecnologia/);
  });
});

describe('LogoTecnologia: recorte y tema activo', () => {
  it('MySQL muestra solo el delfín (viewBox recortado); el resto, la caja completa', () => {
    const el = montar(() =>
      h('div', null, [h(LogoTecnologia, { id: 'mysql' }), h(LogoTecnologia, { id: 'php' })]),
    );
    const [mysql, php] = [...el.querySelectorAll('svg')];
    expect(mysql!.getAttribute('viewBox')).toBe('13.3 2.6 10.7 10.2');
    expect(php!.getAttribute('viewBox')).toBe('0 0 24 24');
  });

  it('con un tema con nombre (Dracula) el color sale de sus propios fondos', () => {
    const r = resolverTema('dracula');
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({ render: () => h(LogoTecnologia, { id: 'rust' }) });
    app.provide(TEMA_LOGO, ref(r));
    app.mount(el);
    montados.push({ app, el });
    const svg = el.querySelector<SVGElement>('svg')!;
    expect(svg.style.getPropertyValue('--logo-claro')).toBe(r.texto);
    expect(svg.style.getPropertyValue('--logo-oscuro')).toBe(r.texto);
  });
});
