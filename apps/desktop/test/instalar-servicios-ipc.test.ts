import { createPinia, setActivePinia } from 'pinia';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SERVICIOS_VERSIONES } from '@pel/core';
import { servicioInstalable } from '../src/main/validacion';
import { useVersiones } from '../src/renderer/stores/versiones';

// G0: instalar desde Servicios > Versiones daba «Argumento no válido: servicio» con Composer, que
// aparece en la lista pero el instalador genérico del IPC no lo acepta (tiene instalación propia).
afterEach(() => vi.unstubAllGlobals());

describe('instalar desde Servicios > Versiones (G0)', () => {
  it('todo servicio de la lista se instala por el IPC genérico o por su ruta propia (Composer)', () => {
    for (const s of SERVICIOS_VERSIONES) {
      if (s === 'composer') continue;
      expect(() => servicioInstalable(s), `instalar ${s}`).not.toThrow();
    }
    expect(() => servicioInstalable('composer')).toThrow();
  });

  it('el store instala Composer con su instalación propia, no con el instalador genérico', async () => {
    const composer = { instalar: vi.fn(async () => undefined) };
    const instalador = { instalar: vi.fn(async () => undefined) };
    const catalogo = { versiones: vi.fn(async () => ({ ramas: [], fuente: 'vivo' })) };
    vi.stubGlobal('window', { entorno: { composer, instalador, catalogo } });
    setActivePinia(createPinia());
    const v = useVersiones();
    v.elegirServicio('composer');
    await v.instalar('2.8.1', false);
    expect(composer.instalar).toHaveBeenCalledTimes(1);
    expect(instalador.instalar).not.toHaveBeenCalled();
  });
});
