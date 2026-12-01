// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DialogoRegistroSql from '../src/renderer/componentes/DialogoRegistroSql.vue';
import { diccionarios } from '../src/renderer/i18n';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

/**
 * G3b: Bases de datos › Registro de consultas. Encender pide confirmación (y la manda como true
 * exacto), un motor externo no ofrece nada, el visor añade lo nuevo por cursor, se pausa, filtra
 * por texto/base/tipo, destaca las lentas y borrar el archivo también se confirma.
 */
const t = diccionarios.es.registroSql;

const estadoBase = {
  motor: 'postgresql',
  gestionada: true,
  activo: false,
  apagaEn: null,
  tamano: 2048,
  tope: 50 * 1024 * 1024,
  conDuracion: true,
  compartido: true,
  fin: null,
  sinValores: false,
};
const entrada = (id: string, sql: string, extra: object = {}) => ({
  id,
  fecha: '2026-12-01 10:00:00',
  base: 'tienda',
  tipo: 'select',
  sql,
  duracionMs: 2.5,
  ...extra,
});

let bd: Record<string, ReturnType<typeof vi.fn>>;
const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  bd = {
    registroEstado: vi.fn(async () => estadoBase),
    registroCambiar: vi.fn(async () => ({
      ...estadoBase,
      activo: true,
      apagaEn: Date.now() + 30 * 60_000,
    })),
    registroBorrar: vi.fn(async () => ({ ...estadoBase, tamano: 0 })),
    registroLeer: vi
      .fn()
      .mockResolvedValueOnce({
        entradas: [
          entrada('1', 'SELECT * FROM productos'),
          entrada('2', 'UPDATE pedidos SET x = 1', {
            tipo: 'update',
            base: 'blog',
            duracionMs: 1800,
          }),
        ],
        cursor: 100,
        reiniciado: false,
        truncado: false,
      })
      .mockResolvedValue({ entradas: [], cursor: 100, reiniciado: false, truncado: false }),
  };
  (window as unknown as { entorno: unknown }).entorno = { bd };
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.useRealTimers();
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
            h(DialogoRegistroSql, {
              show: mostrar.value,
              'onUpdate:show': (v: boolean) => (mostrar.value = v),
              motor: 'postgresql',
              objetivo: 'postgresql',
              nombre: 'PostgreSQL',
            }),
          ),
        ),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  mostrar.value = true;
  await vi.waitFor(() =>
    expect(document.querySelector('[data-testid="registro-estado"]')).not.toBeNull(),
  );
  await espera();
}
const espera = async () => {
  for (let i = 0; i < 4; i++) {
    await nextTick();
    await Promise.resolve();
  }
};
const $ = <T extends Element = HTMLElement>(s: string): T | null => document.querySelector<T>(s);
const botonCon = (texto: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent?.trim().includes(texto));

describe('DialogoRegistroSql.vue', () => {
  it('muestra el aviso de datos sensibles y encender pide confirmación con un true exacto', async () => {
    await montar();
    expect(document.body.textContent).toContain(t.avisoSensible);
    botonCon(t.activar)!.click();
    await espera();
    expect(bd.registroCambiar).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain(t.confirmarActivar('PostgreSQL', 30));
    $('[data-testid="registro-confirmar"]')!.click();
    await espera();
    expect(bd.registroCambiar).toHaveBeenCalledWith('postgresql', {
      activo: true,
      minutos: 30,
      confirmado: true,
    });
    await vi.waitFor(() => expect(document.body.textContent).toContain(t.apagaEn(30)));
  });

  it('visor: lista, filtros, lentas destacadas y pausa', async () => {
    await montar();
    const tabla = $('[data-testid="registro-tabla"]')!;
    expect(tabla.textContent).toContain('SELECT * FROM productos');
    expect(tabla.querySelectorAll('tr.lenta')).toHaveLength(1);
    expect(tabla.querySelector('tr.lenta')!.textContent).toContain('UPDATE pedidos');
    const filtro = $<HTMLInputElement>(`input[placeholder="${t.filtroTexto}"]`)!;
    filtro.value = 'productos';
    filtro.dispatchEvent(new Event('input'));
    await espera();
    expect($('[data-testid="registro-tabla"]')!.textContent).not.toContain('UPDATE pedidos');
    // Pausa: el visor deja de pedir lo nuevo.
    $('[data-testid="registro-pausa"]')!.click();
    await espera();
    const antes = bd.registroLeer!.mock.calls.length;
    await vi.advanceTimersByTimeAsync(6000);
    expect(bd.registroLeer!.mock.calls.length).toBe(antes);
    $('[data-testid="registro-pausa"]')!.click();
    await vi.advanceTimersByTimeAsync(2100);
    expect(bd.registroLeer!.mock.calls.length).toBeGreaterThan(antes);
    expect(bd.registroLeer).toHaveBeenLastCalledWith('postgresql', 100);
  });

  it('borrar el archivo se confirma y avisa de que en PostgreSQL vacía el registro del servicio', async () => {
    await montar();
    botonCon(t.borrar)!.click();
    await espera();
    expect(document.body.textContent).toContain(t.confirmarBorrarPg);
    expect(bd.registroBorrar).not.toHaveBeenCalled();
    $('[data-testid="registro-confirmar"]')!.click();
    await espera();
    expect(bd.registroBorrar).toHaveBeenCalledWith('postgresql', true);
  });

  it('un motor externo no ofrece encender y explica por qué', async () => {
    bd.registroEstado!.mockResolvedValue({ ...estadoBase, gestionada: false });
    await montar();
    expect($('[data-testid="registro-no-gestionada"]')?.textContent).toContain(t.noGestionada);
    expect(botonCon(t.activar)).toBeUndefined();
  });
});

describe('IPC del registro de consultas', () => {
  it('valida el pedido y exige el true exacto para borrar', async () => {
    for (const c of [
      'bd.registroEstado',
      'bd.registroCambiar',
      'bd.registroLeer',
      'bd.registroBorrar',
    ]) {
      expect(RUTAS_IPC).toContain(c);
    }
    const registroSql = {
      estado: vi.fn(),
      cambiar: vi.fn(async () => ({})),
      leer: vi.fn(async () => ({})),
      borrar: vi.fn(async () => ({})),
    };
    const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
    registrarIpc(
      {
        registroSql,
        eventos: { on: () => () => undefined, emit: vi.fn() },
      } as unknown as NucleoIpc,
      ipcMain,
      { isDestroyed: () => false, webContents: { send: vi.fn() } },
      {} as never,
    );
    const llamar = (c: string, ...a: unknown[]) =>
      canales.get(`entorno:${c}`)!({}, ...a) as Promise<{ ok: boolean }>;
    expect(
      (
        await llamar('bd.registroCambiar', 'mysql', {
          activo: true,
          minutos: 999,
          confirmado: true,
        })
      ).ok,
    ).toBe(false);
    expect(
      (await llamar('bd.registroCambiar', 'mysql', { activo: true, extra: 1, confirmado: true }))
        .ok,
    ).toBe(false);
    expect((await llamar('bd.registroBorrar', 'mysql', 'true')).ok).toBe(false);
    expect((await llamar('bd.registroLeer', 'mysql', -1)).ok).toBe(false);
    expect(registroSql.cambiar).not.toHaveBeenCalled();
    expect(registroSql.borrar).not.toHaveBeenCalled();
    expect(
      (await llamar('bd.registroCambiar', 'mysql', { activo: true, minutos: 10, confirmado: true }))
        .ok,
    ).toBe(true);
    expect(registroSql.cambiar).toHaveBeenCalledWith(expect.anything(), {
      activo: true,
      minutos: 10,
      confirmado: true,
    });
  });
});
