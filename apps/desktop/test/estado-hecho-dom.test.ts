// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, reactive, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import ErrorConAyuda from '../src/renderer/componentes/comun/ErrorConAyuda.vue';
import EstadoHecho from '../src/renderer/componentes/comun/EstadoHecho.vue';
import { textos } from '../src/renderer/i18n';
import { useLobo } from '../src/renderer/stores/lobo';

/**
 * Estado «bien hecho» y errores con ayuda (ronda del 15 dic), en un DOM real.
 *  - Lo configurado se distingue por icono y texto, no solo por el color.
 *  - Solo se anima y se anuncia lo que queda hecho con la pantalla abierta.
 *  - Un error ofrece primero la solución directa, luego reintentar y por último Zen-Pas, que solo
 *    deja la pregunta escrita (sin claves ni nombre de usuario).
 */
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
  const pinia = createPinia();
  setActivePinia(pinia);
  const app = createApp({ render });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  return el;
}

describe('EstadoHecho', () => {
  it('hecho: icono, texto y dato; por omisión dice «Configurado»', () => {
    const el = montar(() => h(EstadoHecho, { hecho: true, detalle: 'v1.2' }));
    const marca = el.querySelector('[data-estado-hecho="si"]')!;
    expect(marca.textContent).toContain(textos.p11e.hecho.configurado);
    expect(marca.textContent).toContain('v1.2');
    expect(marca.querySelector('.estado-hecho-marca svg')).not.toBeNull();
    expect(marca.querySelector('.estado-hecho-marca')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('pendiente: solo se pinta si se da su texto, en gris y con otro icono', () => {
    const sin = montar(() => h(EstadoHecho, { hecho: false }));
    expect(sin.querySelector('[data-estado-hecho]')).toBeNull();
    const con = montar(() => h(EstadoHecho, { hecho: false, pendiente: 'Falta el token' }));
    const p = con.querySelector('[data-estado-hecho="no"]')!;
    expect(p.textContent).toContain('Falta el token');
    expect(p.classList.contains('estado-hecho--pendiente')).toBe(true);
  });

  it('lo que ya estaba hecho no se anima ni se anuncia; lo que queda hecho ahora, sí', async () => {
    const estado = reactive({ hecho: true });
    const el = montar(() =>
      h(EstadoHecho, { hecho: estado.hecho, texto: 'Token guardado', pendiente: 'Falta' }),
    );
    const anuncio = el.querySelector('[role="status"]')!;
    expect(el.querySelector('.estado-hecho--recien')).toBeNull();
    expect(anuncio.textContent).toBe('');
    estado.hecho = false;
    await nextTick();
    expect(el.querySelector('[data-estado-hecho="no"]')).not.toBeNull();
    estado.hecho = true;
    await nextTick();
    expect(
      el.querySelector('[data-estado-hecho="si"]')!.classList.contains('estado-hecho--recien'),
    ).toBe(true);
    expect(anuncio.textContent).toBe('Token guardado');
  });
});

describe('ErrorConAyuda', () => {
  it('orden de las acciones: solución directa, reintentar y Zen-Pas', () => {
    const el = montar(() =>
      h(
        ErrorConAyuda,
        {
          mensaje: 'El puerto 3306 está ocupado.',
          herramienta: 'Servicios',
          reintentar: true,
          queHacer: 'Use otro puerto.',
        },
        { solucion: () => h('button', { 'data-testid': 'solucion' }, 'Usar el puerto 3307') },
      ),
    );
    const orden = [...el.querySelectorAll('.acciones > *')].map((b) =>
      b.getAttribute('data-testid'),
    );
    expect(orden).toEqual(['solucion', 'error-reintentar', 'pedir-ayuda-zenpas']);
    expect(el.querySelector('[data-testid="error-que-hacer"]')!.textContent).toContain(
      'Use otro puerto.',
    );
    expect(el.querySelector('[data-testid="error-nota-privacidad"]')!.textContent).toContain(
      textos.p11e.ayuda.nota,
    );
  });

  it('pedir ayuda deja la pregunta escrita, sin claves ni nombre de usuario, y lo avisa', () => {
    const mensaje = 'No se pudo leer C:\\Users\\ana\\sitio\\.env (API_KEY=sk-abcdefghijklmnop1234)';
    const el = montar(() => h(ErrorConAyuda, { mensaje, herramienta: 'Proyectos' }));
    const lobo = useLobo();
    expect(lobo.borrador).toBe('');
    expect(el.querySelector('[data-testid="error-reintentar"]')).toBeNull();
    expect(el.querySelector('[data-testid="error-nota-privacidad"]')!.textContent).toContain(
      textos.p11e.ayuda.ocultado,
    );
    el.querySelector<HTMLElement>('[data-testid="pedir-ayuda-zenpas"]')!.click();
    expect(lobo.borrador).toContain('Proyectos');
    expect(lobo.borrador).toContain('C:\\Users\\…\\sitio\\.env');
    expect(lobo.borrador).not.toContain('ana');
    expect(lobo.borrador).not.toContain('sk-abcdefghijklmnop1234');
    // El mensaje en pantalla no cambia: la persona ve su error entero.
    expect(el.querySelector('.mensaje')!.textContent).toBe(mensaje);
  });
});
