import { createMemoryHistory, createRouter } from 'vue-router';
import { describe, expect, it, vi } from 'vitest';
import {
  precargarEnReposo,
  precargarVista,
  type ProgramadorReposo,
} from '../src/renderer/utilidades/precargaVistas';

const vacio = { render: () => null };

function crear() {
  const cargarA = vi.fn(async () => ({ default: vacio }));
  const cargarB = vi.fn(async () => ({ default: vacio }));
  const cargarFalla = vi.fn(async () => {
    throw new Error('disco ocupado');
  });
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: vacio },
      { path: '/a', name: 'a', component: cargarA },
      { path: '/b', name: 'b', component: cargarB },
      { path: '/mala', name: 'mala', component: cargarFalla },
      { path: '/con/:id', name: 'conParametro', component: cargarA },
    ],
  });
  return { router, cargarA, cargarB, cargarFalla };
}

describe('precarga de pantallas (Q12)', () => {
  it('pide el trozo de una pantalla con carga diferida, una sola vez', () => {
    const { router, cargarA } = crear();
    precargarVista(router, 'a');
    precargarVista(router, 'a');
    expect(cargarA).toHaveBeenCalledTimes(1);
  });

  it('no hace nada con una pantalla normal, desconocida o que necesita parámetros', () => {
    const { router, cargarA, cargarB } = crear();
    precargarVista(router, 'inicio');
    precargarVista(router, 'noExiste');
    precargarVista(router, 'conParametro');
    expect(cargarA).not.toHaveBeenCalled();
    expect(cargarB).not.toHaveBeenCalled();
  });

  it('si la carga falla, no rompe y se puede volver a intentar', async () => {
    const { router, cargarFalla } = crear();
    precargarVista(router, 'mala');
    await Promise.resolve();
    await Promise.resolve();
    precargarVista(router, 'mala');
    expect(cargarFalla).toHaveBeenCalledTimes(2);
  });

  it('en reposo las pide de una en una, en el orden dado, y se puede detener', () => {
    const { router, cargarA, cargarB } = crear();
    const tareas: Array<() => void> = [];
    const programar: ProgramadorReposo = (t) => {
      tareas.push(t);
      return () => undefined;
    };
    const detener = precargarEnReposo(router, ['b', 'a'], programar);
    expect(cargarA).not.toHaveBeenCalled();
    expect(cargarB).not.toHaveBeenCalled();
    tareas.shift()!();
    expect(cargarB).toHaveBeenCalledTimes(1);
    expect(cargarA).not.toHaveBeenCalled();
    detener();
    tareas.shift()!(); // un rato libre que ya estaba programado: no hace nada
    expect(cargarA).not.toHaveBeenCalled();
  });

  it('en reposo recorre toda la lista y se queda sin tareas', () => {
    const { router, cargarA, cargarB } = crear();
    const tareas: Array<() => void> = [];
    precargarEnReposo(router, ['a', 'b'], (t) => {
      tareas.push(t);
      return () => undefined;
    });
    while (tareas.length > 0) tareas.shift()!();
    expect(cargarA).toHaveBeenCalledTimes(1);
    expect(cargarB).toHaveBeenCalledTimes(1);
  });
});
