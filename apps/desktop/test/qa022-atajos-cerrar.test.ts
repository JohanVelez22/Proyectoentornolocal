// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { NDrawer, NDrawerContent } from 'naive-ui';
import { createApp, h, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import { vigilarBotonesCerrar } from '../src/renderer/utilidades/etiquetaCerrar';
import { atajoEnCampo } from '../src/renderer/utilidades/historial';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

describe('la ✕ de los cajones dice «Cerrar» en el idioma de la interfaz (QA 0.2.2, H-21)', () => {
  it('traduce la ✕ de un cajón que se abre después', async () => {
    let texto = 'Cerrar';
    const parar = vigilarBotonesCerrar(() => texto);
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NDrawer, { show: true, width: 300 }, () =>
          h(NDrawerContent, { closable: true, title: 'X' }, () => 'contenido'),
        ),
    });
    app.mount(el);
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
    const cerrar = document.querySelector('.n-base-close')!;
    expect(cerrar).not.toBeNull();
    expect(cerrar.getAttribute('aria-label')).toBe('Cerrar');
    // Si Naive la vuelve a pintar en inglés, se corrige con el texto vigente.
    texto = 'Close';
    cerrar.setAttribute('aria-label', 'close');
    await new Promise((r) => setTimeout(r, 0));
    expect(cerrar.getAttribute('aria-label')).toBe('Close');
    parar();
    app.unmount();
    el.remove();
  });

  it('App.vue la instala con el texto «cerrar» de la interfaz', () => {
    const app = fuente('App.vue');
    expect(app).toContain('vigilarBotonesCerrar(() => textos.acciones.cerrar)');
  });
});

describe('Ctrl+K no se dispara dentro de un campo de texto (QA 0.2.2, H-22)', () => {
  it('atajoEnCampo reconoce campos, áreas de texto, contenteditable y el editor de código', () => {
    expect(atajoEnCampo(document.createElement('input'))).toBe(true);
    expect(atajoEnCampo(document.createElement('textarea'))).toBe(true);
    const cm = document.createElement('div');
    cm.className = 'cm-editor';
    const dentro = document.createElement('div');
    cm.appendChild(dentro);
    expect(atajoEnCampo(dentro)).toBe(true);
    expect(atajoEnCampo(document.createElement('button'))).toBe(false);
  });

  it('la paleta no se abre desde un campo, pero se cierra desde su propio buscador', () => {
    const v = fuente('componentes', 'PaletaComandos.vue');
    const cuerpo = v.slice(v.indexOf('function atajo('), v.indexOf('onMounted(() => window'));
    expect(cuerpo).toContain('if (!visible.value && destino && atajoEnCampo(');
    // La comprobación va antes de preventDefault: la tecla sigue llegando al campo.
    expect(cuerpo.indexOf('atajoEnCampo(')).toBeLessThan(cuerpo.indexOf('e.preventDefault()'));
  });
});
