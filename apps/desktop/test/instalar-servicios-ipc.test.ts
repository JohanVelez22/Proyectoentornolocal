import { createPinia, setActivePinia } from 'pinia';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SERVICIOS_VERSIONES } from '@pel/core';
import { servicioInstalable } from '../src/main/validacion';
import { puedeElegirVersion, useVersiones } from '../src/renderer/stores/versiones';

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

describe('Composer: la interfaz no promete una versión que no instala (G0)', () => {
  const fila = (version: string) => ({ version }) as never;
  const tabla = (versiones: string[]) =>
    ({ servicio: 'composer', ramas: [{ rama: '2', versiones: versiones.map(fila) }] }) as never;

  it('solo la versión más reciente se puede instalar; las demás quedan desactivadas', () => {
    const t = tabla(['2.8.1', '2.7.9', '2.2.25']);
    expect(puedeElegirVersion(t, fila('2.8.1'))).toBe(true);
    expect(puedeElegirVersion(t, fila('2.7.9'))).toBe(false);
    expect(puedeElegirVersion(t, fila('2.2.25'))).toBe(false);
  });

  it('en los demás servicios se puede elegir cualquier versión', () => {
    const t = {
      servicio: 'node',
      ramas: [{ rama: '22', versiones: [fila('22.1.0'), fila('22.0.0')] }],
    } as never;
    expect(puedeElegirVersion(t, fila('22.0.0'))).toBe(true);
  });
});
