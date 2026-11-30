// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EditorPath from '../src/renderer/componentes/herramientas/EditorPath.vue';

// G2h: el editor del PATH con una API simulada (nada de registro ni PATH reales).
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.restoreAllMocks();
});

const fila = (valor: string, real: string, o: Record<string, unknown> = {}) => ({
  valor,
  real,
  existe: true,
  duplicada: false,
  sinResolver: false,
  red: false,
  invalida: null,
  ...o,
});

async function montar() {
  const valores = { usuario: 'C:\\Windows;%USERPROFILE%\\bin;C:\\Falta', sistema: 'C:\\Windows' };
  const filasDe = (l: string[]) =>
    l.map((v) =>
      v === 'C:\\Falta'
        ? fila(v, v, { existe: false })
        : v.startsWith('%USERPROFILE%')
          ? fila(v, 'C:\\Users\\Ana\\bin')
          : fila(v, v),
    );
  const guardar = vi.fn(async () => ({ ambito: 'usuario', respaldo: 'x', aviso: '', valor: '' }));
  const leer = vi.fn(async (a: 'usuario' | 'sistema') => ({
    ambito: a,
    valor: valores[a],
    tipo: 'ExpandString',
    entradas: filasDe(valores[a].split(';')),
    longitud: valores[a].length,
    topeAviso: 1024,
    tope: a === 'sistema' ? 2047 : 8191,
    respaldos: 0,
  }));
  const vistaPrevia = vi.fn(async (_a: string, l: string[]) => ({
    valor: l.join(';'),
    longitud: l.join(';').length,
    tope: 8191,
    excede: false,
    avisoLongitud: false,
    diferencias: [],
    invalidas: [],
    filas: filasDe(l),
  }));
  (window as unknown as { entorno: unknown }).entorno = {
    path: { leer, vistaPrevia, guardar, ultimoRespaldo: vi.fn(async () => null) },
    sistema: { abrirVariablesEntorno: vi.fn(), elegirCarpeta: vi.fn(async () => null) },
  };
  const errores: unknown[] = [];
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(EditorPath))),
      ),
  });
  app.config.errorHandler = (e) => errores.push(e);
  app.mount(el);
  montados.push({ app, el });
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  await nextTick();
  return { el, errores, guardar, leer };
}

describe('EditorPath', () => {
  it('muestra Valor y Ruta real, marca en rojo la que no existe y no deja guardar sin cambios', async () => {
    const { el, errores, leer } = await montar();
    expect(errores.map(String)).toEqual([]);
    expect(leer).toHaveBeenCalledWith('usuario');
    const filas = [...el.querySelectorAll('tbody tr')];
    expect(filas).toHaveLength(3);
    expect(filas[1]!.textContent).toContain('%USERPROFILE%\\bin');
    expect(filas[1]!.textContent).toContain('C:\\Users\\Ana\\bin');
    expect(filas[2]!.classList.contains('mala')).toBe(true);
    expect(filas[0]!.classList.contains('mala')).toBe(false);
    const guardar = [...el.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Guardar',
    );
    expect(guardar?.hasAttribute('disabled')).toBe(true);
  });

  it('quitar una fila habilita Guardar, y guardar envía confirmado true con el valor base', async () => {
    const { el, guardar } = await montar();
    const borrar = el.querySelectorAll('tbody tr')[2]!.querySelector('button[aria-label="Quitar"]');
    (borrar as HTMLElement).click();
    for (let i = 0; i < 6; i++) await nextTick();
    await new Promise((r) => setTimeout(r, 0));
    const boton = [...el.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Guardar',
    )!;
    expect(boton.hasAttribute('disabled')).toBe(false);
    boton.click();
    for (let i = 0; i < 6; i++) await nextTick();
    expect(guardar).toHaveBeenCalledWith('usuario', ['C:\\Windows', '%USERPROFILE%\\bin'], {
      confirmado: true,
      base: 'C:\\Windows;%USERPROFILE%\\bin;C:\\Falta',
    });
  });
});
