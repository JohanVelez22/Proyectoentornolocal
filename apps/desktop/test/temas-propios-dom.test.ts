// @vitest-environment happy-dom
import { createPinia, setActivePinia, type Pinia } from 'pinia';
import { NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GaleriaTemas from '../src/renderer/componentes/GaleriaTemas.vue';
import { cambiarIdioma, diccionarios } from '../src/renderer/i18n';
import { usePreferencias } from '../src/renderer/stores/preferencias';

/** Crear, editar y borrar un tema propio desde la galería, con un puente FALSO. */
const t = diccionarios.es.r19.temas;
const COLORES = {
  nombre: 'Mi noche',
  fondo: '#101820',
  fondo2: null,
  tarjeta: '#182430',
  acento: '#ff9933',
  texto: '#f0f0f0',
};
const MIO = { ...COLORES, id: 'propio-oscuro-1' };

type Prefs = Record<string, unknown>;
let guardadas: Prefs;
let guardar: ReturnType<typeof vi.fn>;
let pinia: Pinia;
const montados: { app: App; el: HTMLElement }[] = [];

beforeEach(() => {
  cambiarIdioma('es');
  guardadas = {
    tema: 'oscuro',
    temaSistemaClaro: 'claro',
    temaSistemaOscuro: 'oscuro',
    temasOcultos: [],
    temasFavoritos: [],
    temasPropios: [],
    idioma: 'es',
    acento: null,
    asistenteVisto: true,
  };
  guardar = vi.fn(async (c: Prefs) => {
    // Como el puente real: si algo no se puede clonar (un proxy de Vue), falla.
    guardadas = { ...guardadas, ...structuredClone(c) };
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
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) await nextTick();
};
async function montar(): Promise<HTMLElement> {
  await usePreferencias().cargar();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(NNotificationProvider, null, () => h(GaleriaTemas)) });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return el;
}
const q = <T extends HTMLElement>(s: string): T => document.body.querySelector<T>(s)!;
const boton = (id: string): HTMLButtonElement => q(`[data-testid="${id}"]`);
async function nombrar(v: string): Promise<void> {
  const i = q<HTMLInputElement>('[data-testid="tema-propio-nombre"] input');
  i.value = v;
  i.dispatchEvent(new Event('input', { bubbles: true }));
  await esperar();
}

describe('temas propios en la galería', () => {
  it('«Crear un tema» parte del que se ve, lo guarda y lo pone en uso', async () => {
    const el = await montar();
    expect(el.querySelector('[data-grupo-tema="propios"]')).toBeNull();
    q('[data-crear-tema]').click();
    await esperar();
    expect(q('[data-testid="tema-propio-modo"]').textContent).toContain(t.modoOscuro);
    expect(boton('tema-propio-borrar')).toBeNull();
    const colores = [...document.body.querySelectorAll('button.campo-color')];
    expect(colores.map((b) => b.getAttribute('aria-label')!.split(':')[0])).toEqual([
      t.fondo,
      t.tarjeta,
      t.acento,
      t.texto,
    ]);
    await nombrar('  ');
    expect(boton('tema-propio-guardar').disabled).toBe(true);
    await nombrar('Café');
    boton('tema-propio-guardar').click();
    await esperar();
    const enviado = guardar.mock.calls[0]![0] as { tema: string; temasPropios: Prefs[] };
    expect(enviado.tema).toBe('propio-oscuro-1');
    expect(enviado.temasPropios).toHaveLength(1);
    expect(enviado.temasPropios[0]).toMatchObject({ id: 'propio-oscuro-1', nombre: 'Café' });
    const tarjeta = el.querySelector('[data-grupo-tema="propios"] [data-tema-tarjeta]')!;
    expect(tarjeta.textContent).toContain('Café');
    expect(tarjeta.textContent).toContain(t.creado);
  });

  it('Escape con la paleta abierta cierra solo la paleta', async () => {
    await montar();
    q('[data-crear-tema]').click();
    await esperar();
    q('[data-color="fondo"] .campo-color').click();
    await esperar();
    const tecla = (): boolean =>
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );
    expect(tecla()).toBe(false);
    await esperar();
    expect(q('[data-testid="tema-propio-guardar"]')).not.toBeNull();
    // Ya cerrada, la tecla vuelve a ser del diálogo.
    expect(tecla()).toBe(true);
  });

  it('editar: pasar de oscuro a claro cambia su hueco y conserva la estrella', async () => {
    Object.assign(guardadas, {
      temasPropios: [MIO],
      tema: MIO.id,
      temasFavoritos: ['claro', MIO.id],
    });
    await montar();
    q('[data-editar-tema="propio-oscuro-1"]').click();
    await esperar();
    const p = usePreferencias();
    await p.guardarTemaPropio(
      { ...MIO, nombre: 'Mi día', fondo: '#fafafa', tarjeta: '#ffffff' },
      'propio-oscuro-1',
    );
    expect(p.tema).toBe('propio-claro-1');
    expect(p.temasFavoritos).toEqual(['claro', 'propio-claro-1']);
    expect(p.temasPropios.map((x) => x.id)).toEqual(['propio-claro-1']);
  });

  it('siguiendo al sistema se asigna al modo de su base', async () => {
    guardadas['tema'] = 'sistema';
    await montar();
    await usePreferencias().guardarTemaPropio(COLORES, null);
    expect(guardar.mock.calls[0]![0]).toMatchObject({ temaSistemaOscuro: 'propio-oscuro-1' });
    expect(guardadas['tema']).toBe('sistema');
  });

  it('borrar el que está en uso vuelve al de WolfCore y lo quita de la galería', async () => {
    Object.assign(guardadas, {
      temasPropios: [MIO],
      tema: MIO.id,
      temasFavoritos: ['claro', MIO.id],
    });
    const el = await montar();
    const p = usePreferencias();
    await p.borrarTemaPropio('propio-oscuro-1');
    await esperar();
    expect([p.tema, p.temasFavoritos]).toEqual(['oscuro', ['claro']]);
    expect(el.querySelector('[data-grupo-tema="propios"]')).toBeNull();
  });

  it('la papelera de la galería pide confirmación y lo borra', async () => {
    Object.assign(guardadas, { temasPropios: [MIO], tema: MIO.id });
    const el = await montar();
    q('[data-borrar-tema="propio-oscuro-1"]').click();
    await esperar();
    expect(guardar).not.toHaveBeenCalled();
    const si = [...document.querySelectorAll<HTMLButtonElement>('.n-popconfirm button')].find(
      (b) => b.textContent?.trim() === 'Borrar tema',
    )!;
    expect(document.body.textContent).toContain('No se puede recuperar');
    si.click();
    await esperar();
    expect(usePreferencias().tema).toBe('oscuro');
    expect(el.querySelector('[data-grupo-tema="propios"]')).toBeNull();
  });

  it('con seis oscuros no cabe otro, pero sí editar los que hay o crear uno claro', async () => {
    guardadas['temasPropios'] = [1, 2, 3, 4, 5, 6].map((n) => ({
      ...MIO,
      id: `propio-oscuro-${n}`,
    }));
    await montar();
    const p = usePreferencias();
    expect(p.hayHuecoTemaPropio(true, null)).toBe(false);
    expect(p.hayHuecoTemaPropio(true, 'propio-oscuro-2')).toBe(true);
    expect(p.hayHuecoTemaPropio(false, null)).toBe(true);
    q('[data-crear-tema]').click();
    await esperar();
    await nombrar('Otro');
    expect(boton('tema-propio-guardar').disabled).toBe(true);
  });

  it('si guardar falla, todo queda como estaba', async () => {
    await montar();
    guardar.mockRejectedValueOnce(new Error('disco lleno'));
    const p = usePreferencias();
    await expect(p.guardarTemaPropio(COLORES, null)).rejects.toThrow('disco lleno');
    expect([p.tema, p.temasPropios]).toEqual(['oscuro', []]);
  });

  it('«Personalizar lista» no mezcla los propios', async () => {
    guardadas['temasPropios'] = [MIO];
    const el = await montar();
    el.querySelector<HTMLElement>('[data-personalizar-temas]')!.click();
    await esperar();
    expect(el.querySelector('[data-grupo-tema="propios"]')).toBeNull();
  });
});
