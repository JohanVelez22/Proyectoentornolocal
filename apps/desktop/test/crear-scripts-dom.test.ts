// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { generarPlantilla } from '@pel/core';
import type {
  PlantillaPropia,
  ResultadoCompilar,
  ResultadoImportarPropias,
  ResultadoPlantillaScript,
} from '../src/shared/api';
import CrearScripts from '../src/renderer/componentes/herramientas/CrearScripts.vue';
import { cambiarIdioma, textos } from '../src/renderer/i18n';

// Crear scripts con una API simulada: no se guarda, ni se compila, ni se ejecuta nada.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  cambiarIdioma('es');
  vi.restoreAllMocks();
});

async function asentar(): Promise<void> {
  for (let i = 0; i < 10; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 4; i++) await nextTick();
}

async function montar(
  o: {
    compilador?: boolean;
    plantilla?: ResultadoPlantillaScript;
    propias?: PlantillaPropia[];
    importar?: ResultadoImportarPropias | null;
  } = {},
) {
  const plantilla = vi.fn(
    async (p: Parameters<typeof generarPlantilla>[0]) => o.plantilla ?? generarPlantilla(p),
  );
  const guardar = vi.fn(async () => ({
    guardado: true as const,
    ruta: 'C:\\Users\\Ana\\Documents\\copia.ps1',
    ejecutable: false,
    programacion: null,
  }));
  const compilar = vi.fn(async (): Promise<ResultadoCompilar> => ({
    ok: true,
    ruta: 'C:\\x\\copia.exe',
    bytes: 4096,
  }));
  const elegirIcono = vi.fn(async () => null);
  const generarIa = vi.fn(async () => ({ ok: false as const, motivo: 'cancelada' as const }));
  const mostrarEnCarpeta = vi.fn(async () => undefined);
  let lista = [...(o.propias ?? [])];
  const conCuerpo = (p: PlantillaPropia, familia?: string, contenido?: string) =>
    familia && contenido ? { ...p, cuerpos: { ...p.cuerpos, [familia]: contenido } } : p;
  const propias = {
    propias: vi.fn(async () => lista),
    crearPropia: vi.fn(
      async (q: { nombre: string; descripcion?: string; familia: string; contenido: string }) => {
        const p: PlantillaPropia = {
          id: 'abcdefabcdef0001',
          nombre: q.nombre,
          descripcion: q.descripcion ?? '',
          cuerpos: { [q.familia]: q.contenido },
          creada: 1,
          actualizada: 1,
        };
        lista = [...lista, p];
        return { ok: true as const, plantilla: p };
      },
    ),
    actualizarPropia: vi.fn(
      async (id: string, q: { nombre?: string; familia?: string; contenido?: string }) => {
        const p = lista.find((x) => x.id === id)!;
        const nueva = {
          ...conCuerpo(p, q.familia, q.contenido),
          ...(q.nombre ? { nombre: q.nombre } : {}),
        };
        lista = lista.map((x) => (x.id === id ? nueva : x));
        return { ok: true as const, plantilla: nueva };
      },
    ),
    borrarPropia: vi.fn(async () => ({ ok: true as const })),
    exportarPropias: vi.fn(async () => ({
      guardado: true as const,
      ruta: 'C:\\x.json',
      cantidad: 1,
    })),
    importarPropias: vi.fn(async () => o.importar ?? null),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    sistema: { copiar: vi.fn(async () => undefined), mostrarEnCarpeta },
    chat: {
      estado: vi.fn(async () => {
        throw new Error('sin IA en esta prueba');
      }),
    },
    crearScripts: {
      estado: vi.fn(async () => ({ compilador: o.compilador ?? true })),
      plantilla,
      generarIa,
      cancelarIa: vi.fn(async () => undefined),
      guardar,
      elegirIcono,
      compilar,
      ...propias,
    },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () => h(NDialogProvider, null, () => h(NMessageProvider, null, () => h(CrearScripts))),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return { el, plantilla, guardar, compilar, mostrarEnCarpeta, propias };
}

const porId = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);

describe('Crear scripts: la pantalla', () => {
  it('muestra los tipos del sistema, las plantillas y el estado vacío', async () => {
    const { el } = await montar();
    const t = textos.p8.crearScripts;
    expect(el.textContent).toContain(t.intro);
    expect(porId(el, 'scripts-vacio')).not.toBeNull();
    const tarjetas = el.querySelectorAll('[data-testid="scripts-plantillas"] [role=radio]');
    expect(tarjetas.length).toBeGreaterThanOrEqual(6);
    // Solo una plantilla elegida y navegable con el teclado.
    expect(
      el.querySelectorAll('[data-testid="scripts-plantillas"] [aria-checked=true]').length,
    ).toBe(1);
  });

  it('genera una plantilla, avisa de lo delicado y guarda con el diálogo', async () => {
    const { el, plantilla, guardar } = await montar();
    (el.querySelector('[data-plantilla="limpiezaTemporales"]') as HTMLElement).click();
    await asentar();
    porId(el, 'scripts-generar')!.click();
    await asentar();
    expect(plantilla).toHaveBeenCalledTimes(1);
    const pedido = plantilla.mock.calls[0]![0] as { plantilla: string; idioma: string };
    expect(pedido.plantilla).toBe('limpiezaTemporales');
    expect(pedido.idioma).toBe('es');
    expect(porId(el, 'scripts-vacio')).toBeNull();
    // La limpieza borra archivos: el aviso aparece.
    await new Promise((r) => setTimeout(r, 350));
    await asentar();
    expect(porId(el, 'scripts-riesgos')).not.toBeNull();
    porId(el, 'scripts-guardar')!.click();
    await asentar();
    expect(guardar).toHaveBeenCalledTimes(1);
    expect(porId(el, 'scripts-guardado')).not.toBeNull();
    expect(porId(el, 'scripts-abrir-carpeta')).not.toBeNull();
  });

  it('dice qué campo revisar cuando el núcleo rechaza un parámetro', async () => {
    const { el } = await montar({
      plantilla: { ok: false, motivo: 'parametro', campo: 'base' },
    });
    porId(el, 'scripts-generar')!.click();
    await asentar();
    const error = porId(el, 'scripts-error-plantilla');
    expect(error?.textContent).toContain(textos.p8.crearScripts.campos.base);
  });

  it('sin compilador, el botón de .exe queda deshabilitado con su motivo', async () => {
    const { el, compilar } = await montar({ compilador: false });
    porId(el, 'scripts-generar')!.click();
    await asentar();
    const boton = porId(el, 'scripts-crear-exe') as HTMLButtonElement | null;
    if (boton) {
      expect(boton.disabled).toBe(true);
      boton.click();
      await asentar();
    }
    expect(compilar).not.toHaveBeenCalled();
    expect(porId(el, 'scripts-aviso-antivirus') ?? porId(el, 'scripts-exe')).not.toBeNull();
  });

  it('pide confirmación antes de compilar y nunca compila sin ella', async () => {
    const { el, compilar } = await montar();
    porId(el, 'scripts-generar')!.click();
    await asentar();
    const boton = porId(el, 'scripts-crear-exe') as HTMLButtonElement | null;
    if (!boton) return; // la ventana de prueba no es Windows: la sección explica las alternativas
    boton.click();
    await asentar();
    expect(compilar).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain(textos.p8.crearScripts.exe.confirmarTitulo);
  });
});

const PROPIA: PlantillaPropia = {
  id: '0123456789abcdef',
  nombre: 'Mi limpieza',
  descripcion: 'Borra lo viejo',
  cuerpos: { posix: '#!/bin/bash\necho "hola"\n' },
  creada: 1,
  actualizada: 1,
};
const elegir = async (el: HTMLElement, valor: string): Promise<void> => {
  (el.querySelector(`[data-valor="${valor}"]`) as HTMLElement).click();
  await asentar();
};

describe('Crear scripts: plantillas propias y consola de prueba', () => {
  it('las propias aparecen como «Suya», se usan y guardan la versión de otra familia', async () => {
    const { el, propias } = await montar({ propias: [PROPIA] });
    const tp = textos.p8.crearScripts.propias;
    await elegir(el, 'linux');
    const tarjeta = el.querySelector(`[data-propia="${PROPIA.id}"]`) as HTMLElement;
    expect(tarjeta.textContent).toContain(tp.suya);
    expect(tarjeta.textContent).toContain(tp.familias.posix);
    tarjeta.click();
    await asentar();
    expect(tarjeta.getAttribute('aria-checked')).toBe('true');
    expect(porId(el, 'scripts-campos')).toBeNull();
    porId(el, 'scripts-propia-usar')!.click();
    await asentar();
    expect(porId(el, 'scripts-editando')?.textContent).toContain('Mi limpieza');
    expect(porId(el, 'scripts-aviso-adaptar')).toBeNull();
    // En Windows no hay versión: se carga la de Linux para adaptarla y se avisa.
    await elegir(el, 'windows');
    expect(porId(el, 'scripts-aviso-adaptar')).not.toBeNull();
    expect(porId(el, 'scripts-adaptar-ia')).not.toBeNull();
    porId(el, 'scripts-guardar-en-propia')!.click();
    await asentar();
    expect(propias.actualizarPropia).toHaveBeenCalledTimes(1);
    const [id, pedido] = propias.actualizarPropia.mock.calls[0]!;
    expect(id).toBe(PROPIA.id);
    expect(['batch', 'powershell']).toContain(pedido.familia);
    expect(pedido.contenido).toContain('echo "hola"');
    expect(porId(el, 'scripts-aviso-adaptar')).toBeNull();
  });

  it('sin versión para el tipo elegido, ofrece usar el tipo que sí la tiene', async () => {
    const BAT: PlantillaPropia = { ...PROPIA, cuerpos: { batch: '@echo off\r\necho hola\r\n' } };
    const { el } = await montar({ propias: [BAT] });
    await elegir(el, 'windows');
    await elegir(el, 'ps1');
    (el.querySelector(`[data-propia="${BAT.id}"]`) as HTMLElement).click();
    await asentar();
    porId(el, 'scripts-propia-usar')!.click();
    await asentar();
    expect(porId(el, 'scripts-aviso-adaptar')).not.toBeNull();
    porId(el, 'scripts-usar-version')!.click();
    await asentar();
    expect(porId(el, 'scripts-aviso-adaptar')).toBeNull();
    expect(porId(el, 'scripts-editando')?.textContent).toContain(
      textos.p8.crearScripts.propias.familias.batch,
    );
  });

  it('«Guardar como nueva plantilla» crea una con el script del editor (también desde una incluida)', async () => {
    const { el, propias } = await montar();
    porId(el, 'scripts-generar')!.click();
    await asentar();
    porId(el, 'scripts-guardar-como-nueva')!.click();
    await asentar();
    const nombre = porId(el, 'scripts-form-nombre')!.querySelector('input') as HTMLInputElement;
    expect(nombre.value.length).toBeGreaterThan(0);
    porId(el, 'scripts-form-enviar')!.click();
    await asentar();
    expect(propias.crearPropia).toHaveBeenCalledTimes(1);
    const pedido = propias.crearPropia.mock.calls[0]![0];
    expect(pedido.contenido.length).toBeGreaterThan(20);
    expect(['batch', 'powershell', 'posix']).toContain(pedido.familia);
    expect(porId(el, 'scripts-editando')).not.toBeNull();
    expect(porId(el, 'scripts-guardar-en-propia')).not.toBeNull();
  });

  it('eliminar pide confirmación; importar explica por qué no entró nada', async () => {
    const { el, propias } = await montar({
      propias: [PROPIA],
      importar: { ok: false, motivo: 'formato' },
    });
    const tp = textos.p8.crearScripts.propias;
    (el.querySelector(`[data-propia="${PROPIA.id}"]`) as HTMLElement).click();
    await asentar();
    porId(el, 'scripts-propia-borrar')!.click();
    await asentar();
    expect(document.body.textContent).toContain(tp.confirmarBorrar(PROPIA.nombre));
    expect(propias.borrarPropia).not.toHaveBeenCalled();
    porId(el, 'scripts-propias-importar')!.click();
    await asentar();
    expect(propias.importarPropias).toHaveBeenCalledTimes(1);
    expect(porId(el, 'scripts-error-propias')?.textContent).toContain(tp.motivosImportar.formato);
    porId(el, 'scripts-propia-exportar')!.click();
    await asentar();
    expect(propias.exportarPropias).toHaveBeenCalledWith([PROPIA.id]);
  });

  it('sin propias, «Exportar todas» queda desactivada con su motivo', async () => {
    const { el } = await montar();
    expect(porId(el, 'scripts-propias-vacias')).not.toBeNull();
    expect((porId(el, 'scripts-propias-exportar') as HTMLButtonElement).disabled).toBe(true);
  });

  it('la consola de prueba simula el script sin ejecutar nada', async () => {
    const { el, guardar, compilar } = await montar();
    await elegir(el, 'linux');
    porId(el, 'scripts-generar')!.click();
    await asentar();
    porId(el, 'scripts-probar-consola')!.click();
    await asentar();
    const tc = textos.p8.crearScripts.consola;
    expect(porId(el, 'scripts-consola-sello')?.textContent).toContain(tc.simulacion);
    const lineas = el.querySelectorAll('[data-testid="scripts-consola-lineas"] [data-clase]');
    expect(lineas.length).toBeGreaterThan(3);
    expect(el.querySelector('[data-clase="inicio"]')?.textContent).toContain('$ ./');
    expect(guardar).not.toHaveBeenCalled();
    expect(compilar).not.toHaveBeenCalled();
    porId(el, 'scripts-consola-cerrar')!.click();
    await asentar();
    expect(porId(el, 'scripts-consola')).toBeNull();
  });
});
