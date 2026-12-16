// @vitest-environment happy-dom
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import DetallesAmpliables from '../src/renderer/componentes/DetallesAmpliables.vue';
import TextoAmpliable from '../src/renderer/componentes/TextoAmpliable.vue';
import { diccionarios } from '../src/renderer/i18n';

/**
 * Dentro de una tarjeta (`wc-tarjeta-tema`) lo largo o avanzado se pliega de forma PLANA: texto
 * recortado con un enlace «Mostrar más» / «Mostrar menos» (`TextoAmpliable`) o una fila de título
 * con ese mismo enlace (`DetallesAmpliables`), nunca una caja anidada (`SeccionPlegable`).
 */
const RAIZ = join(__dirname, '..', 'src', 'renderer');
const q = diccionarios.es.q10.plegable;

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

describe('TextoAmpliable', () => {
  it('nace recortado, con un botón «Mostrar más» que despliega y vuelve a «Mostrar menos»', async () => {
    const el = montar(() => h(TextoAmpliable, { testid: 'x' }, () => h('small', 'Texto largo')));
    const boton = el.querySelector('button.mas') as HTMLButtonElement;
    const cuerpo = el.querySelector('.cuerpo') as HTMLElement;
    expect(cuerpo.classList.contains('plegado')).toBe(true);
    expect(cuerpo.style.getPropertyValue('--lineas')).toBe('2');
    expect(boton.textContent?.trim()).toBe(q.mostrarMas);
    expect(boton.getAttribute('aria-expanded')).toBe('false');
    expect(boton.getAttribute('aria-controls')).toBe(cuerpo.id);
    expect(boton.getAttribute('data-testid')).toBe('x-alternar');
    boton.click();
    await nextTick();
    expect(cuerpo.classList.contains('plegado')).toBe(false);
    expect(boton.getAttribute('aria-expanded')).toBe('true');
    expect(boton.textContent?.trim()).toBe(q.mostrarMenos);
    boton.click();
    await nextTick();
    expect(cuerpo.classList.contains('plegado')).toBe(true);
  });

  it('el botón es un enlace de texto, sin marco ni fondo', () => {
    const fuente = readFileSync(join(RAIZ, 'componentes', 'TextoAmpliable.vue'), 'utf8');
    const estilos = fuente.slice(fuente.indexOf('<style'));
    expect(estilos).toMatch(/\.mas \{[^}]*border: 0;[^}]*background: transparent;/);
    expect(estilos).toContain('-webkit-line-clamp: var(--lineas)');
  });
});

describe('DetallesAmpliables', () => {
  it('plegado oculta el cuerpo (sin perder su estado) y el botón lo abre', async () => {
    const el = montar(() =>
      h(DetallesAmpliables, { titulo: 'Avisos', resumen: 'Una línea', testid: 'd' }, () =>
        h('p', 'Contenido'),
      ),
    );
    const boton = el.querySelector('button.mas') as HTMLButtonElement;
    const cuerpo = el.querySelector('.cuerpo') as HTMLElement;
    expect(el.querySelector('.titulo')?.textContent).toBe('Avisos');
    expect(el.querySelector('.resumen')?.textContent).toBe('Una línea');
    expect(cuerpo.style.display).toBe('none');
    expect(boton.getAttribute('aria-controls')).toBe(cuerpo.id);
    expect(boton.textContent?.trim()).toBe(q.mostrarMas);
    boton.click();
    await nextTick();
    expect(cuerpo.style.display).not.toBe('none');
    expect(boton.getAttribute('aria-expanded')).toBe('true');
    expect(boton.textContent?.trim()).toBe(q.mostrarMenos);
    expect(cuerpo.textContent).toContain('Contenido');
  });

  it('puede nacer abierto', () => {
    const el = montar(() => h(DetallesAmpliables, { abierto: true }, () => 'x'));
    expect(el.querySelector('button')?.getAttribute('aria-expanded')).toBe('true');
  });
});

describe('«Mostrar más / Mostrar menos» en los 16 idiomas', () => {
  it('cada idioma lo traduce', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const p = (d as unknown as { q10: { plegable: Record<string, string> } }).q10.plegable;
      expect(p.mostrarMas, id).toBeTruthy();
      expect(p.mostrarMenos, id).toBeTruthy();
    }
  });
});

function archivos(dir: string, acumulado: string[] = []): string[] {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) archivos(ruta, acumulado);
    else if (ruta.endsWith('.vue')) acumulado.push(ruta);
  }
  return acumulado;
}

describe('sin cajas plegables anidadas en tarjetas', () => {
  // `SeccionPlegable` es una tarjeta anidada: solo para el nivel de la página.
  const DE_PAGINA = new Set([
    'componentes/telegram/PestanaSeguridad.vue',
    'vistas/BasesDeDatos.vue',
    'vistas/Ia.vue',
  ]);

  it('solo las vistas de página usan SeccionPlegable', () => {
    const usan = archivos(RAIZ)
      .filter((f) => !f.endsWith('SeccionPlegable.vue'))
      .filter((f) => /<SeccionPlegable/.test(readFileSync(f, 'utf8')))
      .map((f) => relative(RAIZ, f).replace(/\\/g, '/'))
      .sort();
    expect(usan).toEqual([...DE_PAGINA].sort());
  });

  it('el FTP de la tarjeta de servicio se pliega de forma plana', () => {
    const f = readFileSync(join(RAIZ, 'componentes', 'TarjetaServicio.vue'), 'utf8');
    // Desde el 15 dic son varios controles (red local, ayuda y compartir): la fila plana de
    // `DetallesAmpliables`, no un texto recortado. Lo que sigue prohibido es la caja anidada.
    expect(f).toMatch(/<(DetallesAmpliables|TextoAmpliable)\b/);
    expect(f).not.toContain('SeccionPlegable');
  });
});
