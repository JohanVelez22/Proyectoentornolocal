// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LaboratorioGit from '../src/renderer/componentes/herramientas/LaboratorioGit.vue';
import { es } from '../src/renderer/i18n/es';
import { textoOrden, vistaDelPaso } from '../src/renderer/utilidades/conflictoGuiado';

/**
 * Laboratorio de Git rediseñado (ronda usuario): el ejercicio guiado enseña un paso a la vez con
 * su explicación, las órdenes y, pegado al paso, lo que respondió git; con progreso y navegación.
 * Con el puente simulado: no corre git.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

async function montar() {
  const ejecutadas: string[] = [];
  const laboratorioGit = {
    estado: vi.fn(async () => ({
      disponible: true,
      version: '2.47.0',
      archivos: [
        { id: 'notas.txt', contenido: '' },
        { id: 'colores.txt', contenido: 'color: azul\n' },
      ],
    })),
    ejecutar: vi.fn(async (o: Parameters<typeof textoOrden>[0]) => {
      const orden = textoOrden(o);
      ejecutadas.push(orden);
      return {
        orden,
        codigo: 0,
        salida: `salida de ${orden}`,
        truncada: false,
        grafo: '* abc1 Base',
      };
    }),
    escribirArchivo: vi.fn(async () => undefined),
    reiniciar: vi.fn(async () => ({ disponible: true, version: '2.47.0', archivos: [] })),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    laboratorioGit,
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(LaboratorioGit))),
  });
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, ejecutadas, laboratorioGit };
}

const texto = (el: HTMLElement, sel: string): string => el.querySelector(sel)?.textContent ?? '';

describe('Laboratorio de Git: ejercicio guiado paso a paso', () => {
  it('el paso enseña órdenes reales, y su salida aparece pegada al paso', async () => {
    const { el, ejecutadas } = await montar();
    expect(el.querySelector('[data-testid="lab-conflicto"]')).not.toBeNull();
    expect(texto(el, '[data-testid="lab-progreso"]')).toContain('1');
    const ordenes = texto(el, '[data-testid="lab-ordenes-paso"]');
    expect(ordenes).toContain('$ git init');
    expect(ordenes).toContain('$ git add .');
    expect(ordenes).toContain('$ git commit -m "Base: color azul"');
    expect(el.querySelector<HTMLButtonElement>('[data-testid="lab-siguiente"]')!.disabled).toBe(
      true,
    );

    (el.querySelector('[data-testid="lab-paso-0"]') as HTMLButtonElement).click();
    await esperar();
    expect(ejecutadas).toEqual(['git init', 'git add .', 'git commit -m "Base: color azul"']);
    const salida = texto(el, '[data-testid="lab-salida-paso"]');
    for (const o of ejecutadas) expect(salida).toContain(`$ ${o}`);
    expect(texto(el, '[data-testid="lab-historial-paso"]')).toContain('abc1');

    // «Siguiente» lleva al paso 2 con sus propias órdenes; «Anterior» vuelve con la salida guardada.
    (el.querySelector('[data-testid="lab-siguiente"]') as HTMLButtonElement).click();
    await esperar();
    expect(texto(el, '[data-testid="lab-ordenes-paso"]')).toContain('$ git switch -c rama-a');
    expect(el.querySelector('[data-testid="lab-paso-1"]')).not.toBeNull();
    (el.querySelector('[data-testid="lab-anterior"]') as HTMLButtonElement).click();
    await esperar();
    expect(texto(el, '[data-testid="lab-salida-paso"]')).toContain('$ git init');
    expect(el.querySelector('[data-testid="lab-paso-0"]')).toBeNull();
  });

  it('«Reiniciar» quita el aviso de fallo del paso que no salió', async () => {
    const { el, laboratorioGit } = await montar();
    laboratorioGit.ejecutar.mockImplementation(async (o: Parameters<typeof textoOrden>[0]) => ({
      orden: textoOrden(o),
      codigo: 1,
      salida: 'fatal: algo salió mal',
      truncada: false,
      grafo: '',
    }));
    (el.querySelector('[data-testid="lab-paso-0"]') as HTMLButtonElement).click();
    await esperar();
    expect(el.textContent).toContain(es.guias.git.lab.conflicto.fallo);
    (el.querySelector('[data-testid="lab-reiniciar"]') as HTMLButtonElement).click();
    await esperar();
    // El laboratorio vuelve a estar vacío: el aviso del intento anterior ya no corresponde.
    expect(laboratorioGit.reiniciar).toHaveBeenCalled();
    expect(el.textContent).not.toContain(es.guias.git.lab.conflicto.fallo);
  });

  it('«Práctica libre» muestra los botones y la salida fija a la vista', async () => {
    const { el } = await montar();
    const libre = [...el.querySelectorAll<HTMLInputElement>('[data-testid="lab-modo"] input')].find(
      (i) => i.value === 'libre',
    )!;
    libre.click();
    await esperar();
    expect(el.querySelector('[data-testid="lab-conflicto"]')).toBeNull();
    expect(el.querySelector('[data-testid="lab-init"]')).not.toBeNull();
    expect(el.querySelector('.columna.fija [data-testid="lab-salida"]')).not.toBeNull();
  });

  it('vistaDelPaso describe lo que se escribe y el reinicio', () => {
    expect(vistaDelPaso(0)[0]).toEqual({ tipo: 'reiniciar' });
    expect(vistaDelPaso(1)).toContainEqual({
      tipo: 'escribir',
      archivo: 'colores.txt',
      contenido: 'color: rojo',
    });
    expect(vistaDelPaso(4)).toEqual([]);
    expect(vistaDelPaso(4, 'ambas')[0]).toMatchObject({ contenido: 'color: verde\ncolor: rojo' });
  });
});
