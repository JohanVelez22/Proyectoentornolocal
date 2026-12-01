// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia, type Pinia } from 'pinia';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DialogoImportarPlantillas from '../src/renderer/componentes/DialogoImportarPlantillas.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useIa } from '../src/renderer/stores/ia';
import { problemasNombres } from '../src/renderer/utilidades/plantillasIa';

/**
 * D2b: diálogo de importar plantillas: abrir un .json (el diálogo nativo lo abre el proceso
 * principal), vista previa antes de añadir, renombrar los que ya existen con el aviso junto al
 * campo, y los errores del catálogo en un aviso dentro del diálogo.
 */
const t = diccionarios.es.ia.plantillas;
const codigos = diccionarios.es.errores.codigos;

const plantilla = (nombre: string) => ({
  tipo: 'compatible' as const,
  nombre,
  urlBase: 'https://a.test/v1',
  modelo: null,
});

let pinia: Pinia;
let api: Record<string, ReturnType<typeof vi.fn>>;
const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => {
  pinia = createPinia();
  setActivePinia(pinia);
  api = {
    plantillasAbrirArchivo: vi.fn(async () => ({
      texto: '{"x":1}',
      plantillas: [plantilla('Mio'), plantilla('Nuevo')],
      existe: [true, false],
      sugeridos: ['Mio (2)', 'Nuevo'],
    })),
    plantillasVistaPrevia: vi.fn(),
    plantillasImportar: vi.fn(async () => []),
    proveedores: vi.fn(async () => []),
  };
  (window as unknown as { entorno: unknown }).entorno = { ia: api };
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(): Promise<void> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const mostrar = ref(false);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(DialogoImportarPlantillas, {
              show: mostrar.value,
              'onUpdate:show': (v: boolean) => (mostrar.value = v),
            }),
          ),
        ),
      ),
  });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  useIa().proveedores = [{ id: 'mio', nombre: 'Mio' } as never];
  mostrar.value = true;
  await nextTick();
  await vi.waitFor(() => expect(document.querySelector('[data-abrir-archivo]')).not.toBeNull());
}
const $ = <T extends Element = HTMLElement>(s: string): T | null => document.querySelector<T>(s);
const espera = async () => {
  await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  await nextTick();
};

describe('comprobación de nombres en la interfaz', () => {
  it('vacío, ya existente o repetido entre sí', () => {
    const r = problemasNombres(['', 'mio', 'A', 'a', 'Libre'], ['Mio']);
    expect(r[0]).toBe(diccionarios.es.workspaces.dialogo.nombreVacio);
    expect(r[1]).toContain('mio');
    expect(r[1]).toBe(codigos['ia.plantillas_nombre_existe'].replace('{nombre}', 'mio'));
    expect(r[2]).toBe(codigos['ia.plantillas_nombre_repetido'].replace('{nombre}', 'A'));
    expect(r[4]).toBeNull();
  });
});

describe('DialogoImportarPlantillas (DOM)', () => {
  it('abrir un .json muestra la vista previa y el campo para renombrar el que ya existe', async () => {
    await montar();
    $('[data-abrir-archivo]')!.click();
    await espera();
    expect(api.plantillasAbrirArchivo).toHaveBeenCalledTimes(1);
    const vista = $('[data-revisadas]')!;
    expect(vista.textContent).toContain(t.vistaPrevia(2));
    expect(vista.textContent).toContain('Nuevo');
    const campo = $<HTMLInputElement>('[data-nombre="0"] input')!;
    expect(campo.value).toBe('Mio (2)');
    expect($('[data-nombre="1"]')).toBeNull();
    // Con el nombre sugerido se puede importar, con ese texto y esos nombres.
    expect($<HTMLButtonElement>('[data-importar]')!.disabled).toBe(false);
    $('[data-importar]')!.click();
    await espera();
    expect(api.plantillasImportar).toHaveBeenCalledWith('{"x":1}', true, ['Mio (2)', 'Nuevo']);
  });

  it('volver al nombre que ya existe avisa junto al campo y bloquea «Importar»', async () => {
    await montar();
    $('[data-abrir-archivo]')!.click();
    await espera();
    const campo = $<HTMLInputElement>('[data-nombre="0"] input')!;
    campo.value = 'mio';
    campo.dispatchEvent(new Event('input'));
    await espera();
    const aviso = $('#plantilla-problema-0')!;
    expect(aviso.classList.contains('visible')).toBe(true);
    expect(aviso.textContent).toContain('mio');
    expect(campo.getAttribute('aria-invalid')).toBe('true');
    expect($<HTMLButtonElement>('[data-importar]')!.disabled).toBe(true);
  });

  it('un archivo rechazado muestra el motivo del catálogo en un aviso del diálogo', async () => {
    api.plantillasAbrirArchivo!.mockRejectedValue({
      message: 'x',
      codigo: 'ia.plantillas_clave',
      datos: { campo: 'apiKey' },
    });
    await montar();
    $('[data-abrir-archivo]')!.click();
    await espera();
    const error = $('[data-error]')!;
    expect(error.textContent).toContain('apiKey');
    expect(error.textContent).toContain(codigos['ia.plantillas_clave'].split('(')[0]!.trim());
    expect($('[data-revisadas]')).toBeNull();
  });

  it('cancelar el diálogo de abrir no cambia nada', async () => {
    api.plantillasAbrirArchivo!.mockResolvedValue(null);
    await montar();
    $('[data-abrir-archivo]')!.click();
    await espera();
    expect($('[data-revisadas]')).toBeNull();
    expect($('[data-error]')).toBeNull();
  });
});
