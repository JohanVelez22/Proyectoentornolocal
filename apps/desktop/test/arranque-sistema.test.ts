import { describe, expect, it } from 'vitest';
import {
  ARG_EN_BANDEJA,
  abrirEnBandejaPorArgs,
  crearArranqueSistema,
  type AppInicio,
} from '../src/main/arranqueSistema';

/** App falsa: recuerda lo que se le pide y nunca toca el sistema real. */
function appFalsa(): AppInicio & { llamadas: unknown[]; elementos: Map<string, boolean> } {
  const elementos = new Map<string, boolean>();
  const llamadas: unknown[] = [];
  const clave = (a?: string[]): string => JSON.stringify(a ?? []);
  return {
    llamadas,
    elementos,
    getLoginItemSettings: (o) => ({ openAtLogin: elementos.get(clave(o?.args)) ?? false }),
    setLoginItemSettings: (o) => {
      llamadas.push(o);
      elementos.set(clave(o.args), o.openAtLogin);
    },
  };
}

describe('Inicio con el equipo (P4)', () => {
  it('Windows empaquetado: se activa en la sesión del usuario, sin UAC, y queda una sola entrada', () => {
    const app = appFalsa();
    const a = crearArranqueSistema({
      plataforma: 'win32',
      empaquetada: true,
      app,
      ejecutable: 'C:/App/WolfCore Dev.exe',
    });
    expect(a.estado()).toEqual({ soportado: true, activo: false, simulado: false });
    expect(a.fijar(true, false).activo).toBe(true);
    expect(app.elementos.get(JSON.stringify([]))).toBe(true);
    // Con «abrir en la bandeja» la forma cambia y la anterior se quita.
    expect(a.fijar(true, true).activo).toBe(true);
    expect(app.elementos.get(JSON.stringify([]))).toBe(false);
    expect(app.elementos.get(JSON.stringify([ARG_EN_BANDEJA]))).toBe(true);
    expect(a.fijar(false, true).activo).toBe(false);
    expect([...app.elementos.values()].every((v) => !v)).toBe(true);
    // Siempre con el ejecutable de la app y nunca con un argumento que no sea el propio.
    for (const l of app.llamadas as { path: string; args: string[] }[]) {
      expect(l.path).toBe('C:/App/WolfCore Dev.exe');
      expect(l.args.every((x) => x === ARG_EN_BANDEJA)).toBe(true);
    }
  });

  it('macOS usa «abrir oculta» del elemento de inicio', () => {
    const app = appFalsa();
    const a = crearArranqueSistema({
      plataforma: 'darwin',
      empaquetada: true,
      app,
      ejecutable: '/Applications/WolfCore Dev',
    });
    a.fijar(true, true);
    expect(app.llamadas.at(-1)).toEqual({ openAtLogin: true, openAsHidden: true });
  });

  it('Linux no lo soporta: la opción se oculta y nunca se escribe nada', () => {
    const app = appFalsa();
    const a = crearArranqueSistema({
      plataforma: 'linux',
      empaquetada: true,
      app,
      ejecutable: '/opt/wolfcore',
    });
    expect(a.estado()).toEqual({ soportado: false, activo: false, simulado: false });
    expect(a.fijar(true, false).activo).toBe(false);
    expect(app.llamadas).toEqual([]);
  });

  it('sin empaquetar (desarrollo o carpeta de prueba) es de memoria: no toca el sistema', () => {
    const app = appFalsa();
    const a = crearArranqueSistema({
      plataforma: 'win32',
      empaquetada: false,
      app,
      ejecutable: 'C:/electron.exe',
    });
    expect(a.estado().simulado).toBe(true);
    expect(a.fijar(true, true)).toEqual({ soportado: true, activo: true, simulado: true });
    expect(app.llamadas).toEqual([]);
  });

  it('reconoce el argumento de la bandeja, y solo ese', () => {
    expect(abrirEnBandejaPorArgs(['app.exe', '--en-bandeja'])).toBe(true);
    expect(abrirEnBandejaPorArgs(['app.exe', '--iniciar-todo'])).toBe(false);
    expect(abrirEnBandejaPorArgs([])).toBe(false);
  });
});
