// @vitest-environment happy-dom
import { IDS_TEMAS } from '@pel/core';
import { createPinia, setActivePinia, type Pinia } from 'pinia';
import { NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GaleriaTemas from '../src/renderer/componentes/GaleriaTemas.vue';
import { cambiarIdioma, diccionarios } from '../src/renderer/i18n';
import { usePreferencias } from '../src/renderer/stores/preferencias';

/**
 * Galería de temas (Ajustes › Apariencia) con un puente FALSO: tarjetas por grupo con su vista
 * previa, búsqueda, elegir un tema fijo y, con «Seguir al sistema», asignar un tema claro y uno
 * oscuro según la base de la tarjeta. Todo se guarda por `preferencias.guardar`.
 */
const t = diccionarios.es.temasUi;

type Prefs = Record<string, unknown>;
let guardadas: Prefs;
let guardar: ReturnType<typeof vi.fn>;
let pinia: Pinia;
const montados: { app: App; el: HTMLElement }[] = [];

beforeEach(() => {
  cambiarIdioma('es');
  guardadas = {
    tema: 'sistema',
    temaSistemaClaro: 'claro',
    temaSistemaOscuro: 'oscuro',
    temasOcultos: [],
    idioma: 'es',
    acento: null,
    asistenteVisto: true,
    avisoCostoAgentes: false,
    seccionesAvanzadas: false,
    animacionInicio: true,
    animacionesForzadas: false,
    efectoCristal: true,
    versionesAntiguas: false,
  };
  guardar = vi.fn(async (c: Prefs) => {
    guardadas = { ...guardadas, ...c };
    return { ...guardadas };
  });
  const api = {
    preferencias: { leer: vi.fn(async () => ({ ...guardadas })), guardar },
    on: vi.fn(() => () => undefined),
  };
  vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: api }));
  pinia = createPinia();
  setActivePinia(pinia);
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.unstubAllGlobals();
});

async function montar(): Promise<HTMLElement> {
  await usePreferencias().cargar();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(NNotificationProvider, null, () => h(GaleriaTemas)) });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

const tarjeta = (el: HTMLElement, id: string): HTMLButtonElement =>
  el.querySelector<HTMLButtonElement>(`[data-tema-tarjeta="${id}"]`)!;
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 4; i++) await nextTick();
};

describe('GaleriaTemas en un DOM real', () => {
  it('muestra una tarjeta por tema, en tres grupos, con vista previa y origen', async () => {
    const el = await montar();
    expect(el.querySelectorAll('[data-tema-tarjeta]')).toHaveLength(IDS_TEMAS.length);
    const grupos = [...el.querySelectorAll<HTMLElement>('[data-grupo-tema]')].map(
      (g) => g.dataset['grupoTema'],
    );
    expect(grupos).toEqual(['claro', 'oscuro', 'degradado']);
    const dracula = tarjeta(el, 'dracula');
    expect(dracula.tagName).toBe('BUTTON');
    expect(dracula.getAttribute('type')).toBe('button');
    expect(dracula.querySelector('.m-lateral')).not.toBeNull();
    expect(dracula.querySelector('.m-boton')).not.toBeNull();
    expect(dracula.textContent).toContain('Dracula');
    expect(dracula.textContent).toContain('MIT');
    // Las propias llevan su nombre traducido y el degradado en la vista previa.
    const aurora = tarjeta(el, 'aurora');
    expect(aurora.textContent).toContain(t.nombres.aurora);
    expect(aurora.querySelector<HTMLElement>('.muestra')!.style.background).toContain(
      'linear-gradient',
    );
    expect(el.querySelector('[data-grupo-tema="degradado"]')!.textContent).toContain(
      t.grupos.degradado,
    );
  });

  it('la búsqueda filtra por nombre (sin acentos) y avisa si no hay ninguno', async () => {
    const el = await montar();
    const input = el.querySelector<HTMLInputElement>('[data-buscar-tema] input')!;
    input.value = 'rose';
    input.dispatchEvent(new Event('input'));
    await esperar();
    const ids = [...el.querySelectorAll<HTMLElement>('[data-tema-tarjeta]')].map(
      (b) => b.dataset['temaTarjeta'],
    );
    expect(ids.sort()).toEqual(['rose-pine', 'rose-pine-dawn', 'rose-pine-moon']);
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    await esperar();
    expect(el.querySelector('[data-sin-temas]')?.textContent).toContain(t.sinResultados);
  });

  it('con «Seguir al sistema» una tarjeta clara va al modo claro y una oscura al oscuro', async () => {
    const el = await montar();
    expect(el.querySelector('[data-ayuda-sistema]')).not.toBeNull();
    expect(tarjeta(el, 'claro').getAttribute('aria-pressed')).toBe('true');
    expect(tarjeta(el, 'oscuro').getAttribute('aria-pressed')).toBe('true');
    tarjeta(el, 'catppuccin-latte').click();
    await esperar();
    expect(guardar).toHaveBeenLastCalledWith({ temaSistemaClaro: 'catppuccin-latte' });
    tarjeta(el, 'nord').click();
    await esperar();
    expect(guardar).toHaveBeenLastCalledWith({ temaSistemaOscuro: 'nord' });
    expect(tarjeta(el, 'nord').getAttribute('aria-pressed')).toBe('true');
    expect(tarjeta(el, 'oscuro').getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector('[data-ayuda-sistema]')!.textContent).toContain('Nord');
  });

  it('en modo fijo una tarjeta elige el tema, sin recargar, y es la única marcada', async () => {
    guardadas['tema'] = 'claro';
    const el = await montar();
    expect(el.querySelector('[data-ayuda-sistema]')).toBeNull();
    tarjeta(el, 'medianoche').click();
    await esperar();
    expect(guardar).toHaveBeenLastCalledWith({ tema: 'medianoche' });
    expect(usePreferencias().tema).toBe('medianoche');
    const marcadas = [...el.querySelectorAll('[data-tema-tarjeta][aria-pressed="true"]')];
    expect(marcadas).toHaveLength(1);
    expect(tarjeta(el, 'medianoche').textContent).toContain(t.activo);
  });

  it('cambiar a «Seguir al sistema» y volver deja fijo el tema que se estaba viendo', async () => {
    guardadas['tema'] = 'dracula';
    const el = await montar();
    el.querySelector<HTMLElement>('[data-modo-tema="sistema"] input')!.click();
    await esperar();
    expect(guardar).toHaveBeenLastCalledWith({ tema: 'sistema' });
    el.querySelector<HTMLElement>('[data-modo-tema="fijo"] input')!.click();
    await esperar();
    // happy-dom no tiene modo oscuro del sistema: se ve el tema claro asignado.
    expect(guardar).toHaveBeenLastCalledWith({ tema: 'claro' });
  });

  describe('Personalizar lista', () => {
    const entrar = async (el: HTMLElement): Promise<void> => {
      el.querySelector<HTMLElement>('[data-personalizar-temas]')!.click();
      await esperar();
    };

    it('los temas ocultos desaparecen de la vista normal y vuelven en edición (en gris)', async () => {
      guardadas['temasOcultos'] = ['nord', 'dracula'];
      const el = await montar();
      expect(tarjeta(el, 'nord')).toBeNull();
      expect(tarjeta(el, 'dracula')).toBeNull();
      expect(el.querySelectorAll('[data-tema-tarjeta]')).toHaveLength(IDS_TEMAS.length - 2);
      await entrar(el);
      expect(el.querySelectorAll('[data-tema-tarjeta]')).toHaveLength(IDS_TEMAS.length);
      expect(tarjeta(el, 'nord').classList.contains('oculto-tema')).toBe(true);
      expect(tarjeta(el, 'nord').getAttribute('aria-checked')).toBe('false');
      expect(tarjeta(el, 'kanagawa').getAttribute('aria-checked')).toBe('true');
      expect(el.querySelector('[data-conteo-temas]')!.textContent).toContain(
        t.conteo(IDS_TEMAS.length - 2, IDS_TEMAS.length),
      );
    });

    it('pulsar una tarjeta en edición la oculta o la muestra y no cambia de tema', async () => {
      const el = await montar();
      await entrar(el);
      tarjeta(el, 'kanagawa').click();
      await esperar();
      expect(guardar).toHaveBeenLastCalledWith({ temasOcultos: ['kanagawa'] });
      expect(tarjeta(el, 'kanagawa').getAttribute('aria-checked')).toBe('false');
      tarjeta(el, 'kanagawa').click();
      await esperar();
      expect(guardar).toHaveBeenLastCalledWith({ temasOcultos: [] });
      expect(guardar).not.toHaveBeenCalledWith(
        expect.objectContaining({ tema: expect.anything() }),
      );
    });

    it('claro, oscuro, el activo y los de «Seguir al sistema» no se pueden ocultar', async () => {
      guardadas['tema'] = 'dracula';
      guardadas['temaSistemaClaro'] = 'one-light';
      const el = await montar();
      await entrar(el);
      for (const id of ['claro', 'oscuro', 'dracula', 'one-light']) {
        const c = tarjeta(el, id);
        expect(c.getAttribute('aria-disabled'), id).toBe('true');
        expect(c.title, id).not.toBe('');
        c.click();
        await esperar();
      }
      expect(guardar).not.toHaveBeenCalled();
      expect(tarjeta(el, 'dracula').title).toBe(t.fijoActivo);
      expect(tarjeta(el, 'claro').title).toBe(t.fijoBase);
      expect(tarjeta(el, 'one-light').title).toBe(t.fijoSistema);
      expect(tarjeta(el, 'nord').hasAttribute('aria-disabled')).toBe(false);
    });

    it('en edición la marca ojo/candado queda en la esquina de la tarjeta, fuera de la miniatura, y el activo dice «En uso»', async () => {
      guardadas['tema'] = 'dracula';
      const el = await montar();
      await entrar(el);
      for (const c of el.querySelectorAll('[data-tema-tarjeta]')) {
        const marca = c.querySelector('.marca-visible');
        expect(marca, c.getAttribute('data-tema-tarjeta')!).not.toBeNull();
        expect(c.querySelector('.muestra')!.contains(marca)).toBe(false);
        // La clase de la tarjeta no puede chocar con la del bloque de ayuda (.edicion).
        expect(c.classList.contains('edicion')).toBe(false);
      }
      expect(tarjeta(el, 'dracula').querySelector('[data-tema-en-uso]')!.textContent).toContain(
        t.activo,
      );
      expect(tarjeta(el, 'dracula').querySelector('[data-tema-fijo]')).toBeNull();
      expect(tarjeta(el, 'claro').querySelector('[data-tema-fijo]')!.textContent).toContain(t.fijo);
    });

    it('«Mostrar todos» vacía la lista, «Listo» vuelve a la vista normal y la búsqueda sigue', async () => {
      guardadas['temasOcultos'] = ['nord'];
      const el = await montar();
      await entrar(el);
      const todos = el.querySelector<HTMLButtonElement>('[data-mostrar-todos-temas]')!;
      expect(todos.disabled).toBe(false);
      todos.click();
      await esperar();
      expect(guardar).toHaveBeenLastCalledWith({ temasOcultos: [] });
      expect(el.querySelector<HTMLButtonElement>('[data-mostrar-todos-temas]')!.disabled).toBe(
        true,
      );
      const input = el.querySelector<HTMLInputElement>('[data-buscar-tema] input')!;
      input.value = 'rose';
      input.dispatchEvent(new Event('input'));
      await esperar();
      expect(el.querySelectorAll('[data-tema-tarjeta]')).toHaveLength(3);
      el.querySelector<HTMLElement>('[data-terminar-personalizar]')!.click();
      await esperar();
      expect(el.querySelector('[data-edicion-temas]')).toBeNull();
      expect(tarjeta(el, 'rose-pine').getAttribute('aria-pressed')).toBe('false');
    });

    it('la lista visible (menús y paleta) respeta los ocultos y los base van primero', async () => {
      guardadas['temasOcultos'] = ['nord'];
      await montar();
      const p = usePreferencias();
      expect(p.temasVisibles).not.toContain('nord');
      expect(p.temasVisibles.slice(0, 1)).toEqual(['claro']);
      // Si el oculto pasa a ser el elegido, vuelve a verse (no se puede esconder lo que se usa).
      await p.cambiarTema('nord');
      expect(p.temasVisibles).toContain('nord');
    });
  });
});
