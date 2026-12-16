import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

const CANALES = [
  'ia.reglasVistaPrevia',
  'ia.reglasEscribir',
  'ia.combos',
  'ia.guardarCombo',
  'ia.borrarCombo',
  'ia.comboVistaPrevia',
  'ia.comboProbar',
  'ia.comboAplicar',
];
const HUELLA = 'a'.repeat(64);

function montar() {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const ia = {
    previsualizarReglas: vi.fn(async () => ({ huella: HUELLA })),
    escribirReglas: vi.fn(async () => ({ respaldo: false, accion: 'crear' })),
    combos: vi.fn(async () => [
      {
        id: 'combo-0a1b2c3d',
        nombre: 'C',
        proveedorId: 'pa',
        modelo: null,
        agente: null,
        respaldos: ['pb'],
      },
    ]),
    guardarCombo: vi.fn(async () => []),
    borrarCombo: vi.fn(async () => undefined),
    previsualizarCombo: vi.fn(async () => ({ bloque: '' })),
    aplicarCombo: vi.fn(async () => ({ respaldo: false, conflictos: [] })),
    probarCombo: vi.fn(async () => ({ ok: true, proveedorId: 'pa', intentos: [] })),
  };
  // El almacén de secretos: estas rutas no deben leerlo nunca.
  const secretos = {
    leer: vi.fn(),
    estado: vi.fn(),
    hay: vi.fn(),
    guardar: vi.fn(),
    borrar: vi.fn(),
  };
  const nucleo = { ia, eventos: { on: () => () => undefined } } as unknown as NucleoIpc;
  registrarIpc(
    nucleo,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    {} as never,
    undefined,
    undefined,
    { secretos: secretos as never },
  );
  const llamar = (canal: string, ...args: unknown[]) =>
    canales.get(`entorno:${canal}`)!({}, ...args) as Promise<{
      ok: boolean;
      valor?: unknown;
      error?: { codigo?: string };
    }>;
  return { ia, secretos, llamar };
}

const COMBO = { nombre: 'Trabajo', proveedorId: 'openai', modelo: 'gpt-4o', agente: 'claude-code' };

describe('IPC de reglas de IA y combos', () => {
  it('los canales están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of CANALES) {
      expect(RUTAS_IPC).toContain(c);
      expect(preload).toContain(`'${c}'`);
    }
  });

  it('reglas: pasa los argumentos validados y nunca toca el almacén de secretos', async () => {
    const { ia, secretos, llamar } = montar();
    expect((await llamar('ia.reglasVistaPrevia', 'tienda', 'AGENTS.md', 'es')).ok).toBe(true);
    expect(ia.previsualizarReglas).toHaveBeenCalledWith('tienda', 'AGENTS.md', 'es', 'poner');
    const r = await llamar('ia.reglasEscribir', 'tienda', 'CLAUDE.md', 'en', {
      huella: HUELLA,
      confirmado: true,
    });
    expect(r.ok).toBe(true);
    expect(ia.escribirReglas).toHaveBeenCalledWith('tienda', 'CLAUDE.md', 'en', {
      confirmado: true,
      huella: HUELLA,
      modo: 'poner',
    });
    for (const f of Object.values(secretos)) expect(f).not.toHaveBeenCalled();
  });

  it('reglas: rechaza archivo, idioma, sitio y huella con forma rara antes de llamar al núcleo', async () => {
    const { ia, llamar } = montar();
    for (const archivo of ['.env', '../AGENTS.md', 'agents.md', 'AGENTS.md\0', '', 3, null]) {
      expect((await llamar('ia.reglasVistaPrevia', 'tienda', archivo, 'es')).ok).toBe(false);
    }
    for (const idioma of ['fr', 'ES', '', null]) {
      expect((await llamar('ia.reglasVistaPrevia', 'tienda', 'AGENTS.md', idioma)).ok).toBe(false);
    }
    for (const sitio of ['../x', 'a b', '', 7, '/etc']) {
      expect((await llamar('ia.reglasVistaPrevia', sitio, 'AGENTS.md', 'es')).ok).toBe(false);
    }
    for (const huella of ['zz', 'A'.repeat(64), 'a'.repeat(63), 5, undefined]) {
      const r = await llamar('ia.reglasEscribir', 'tienda', 'AGENTS.md', 'es', {
        huella,
        confirmado: true,
      });
      expect(r.ok).toBe(false);
    }
    expect(ia.previsualizarReglas).not.toHaveBeenCalled();
    expect(ia.escribirReglas).not.toHaveBeenCalled();
  });

  it('reglas: confirmado distinto de true, claves de más o sin opciones no escriben', async () => {
    const { ia, llamar } = montar();
    for (const o of [
      { huella: HUELLA },
      { huella: HUELLA, confirmado: 'true' },
      { huella: HUELLA, confirmado: 1 },
      { huella: HUELLA, confirmado: true, clave: 'sk-x' },
      undefined,
      null,
    ]) {
      const r = await llamar('ia.reglasEscribir', 'tienda', 'AGENTS.md', 'es', o);
      expect(r.ok).toBe(false);
    }
    expect(ia.escribirReglas).not.toHaveBeenCalled();
    const r = await llamar('ia.reglasEscribir', 'tienda', 'AGENTS.md', 'es', {
      huella: HUELLA,
      confirmado: false,
    });
    expect(r.error?.codigo).toBe('ia.reglas_sin_confirmar');
  });

  it('combos: guardar solo acepta los campos conocidos; una clave pegada se rechaza', async () => {
    const { ia, secretos, llamar } = montar();
    expect((await llamar('ia.guardarCombo', COMBO)).ok).toBe(true);
    expect(ia.guardarCombo).toHaveBeenCalledWith({ ...COMBO, respaldos: [] });
    expect((await llamar('ia.guardarCombo', { ...COMBO, id: 'combo-0a1b2c3d' })).ok).toBe(true);
    for (const malo of [
      { ...COMBO, clave: 'sk-falso-0000000000000000' },
      { ...COMBO, apiKey: 'x' },
      { ...COMBO, nombre: '' },
      { ...COMBO, nombre: 'x'.repeat(61) },
      { ...COMBO, proveedorId: '../x' },
      { ...COMBO, modelo: 'a/../b' },
      { ...COMBO, agente: 'Mal Id' },
      { ...COMBO, id: '../x' },
      'texto',
      null,
    ]) {
      expect((await llamar('ia.guardarCombo', malo)).ok).toBe(false);
    }
    expect(ia.guardarCombo).toHaveBeenCalledTimes(2);
    for (const f of Object.values(secretos)) expect(f).not.toHaveBeenCalled();
  });

  it('combos: ids con forma rara no llegan al núcleo y aplicar exige confirmado === true', async () => {
    const { ia, llamar } = montar();
    for (const id of ['../x', '', 5, 'A B', 'x'.repeat(41)]) {
      expect((await llamar('ia.borrarCombo', id)).ok).toBe(false);
      expect((await llamar('ia.comboVistaPrevia', 'tienda', id)).ok).toBe(false);
    }
    expect(ia.borrarCombo).not.toHaveBeenCalled();
    expect(ia.previsualizarCombo).not.toHaveBeenCalled();

    for (const o of [
      undefined,
      null,
      {},
      { huella: HUELLA },
      { confirmado: 'true', huella: HUELLA },
      { confirmado: true, huella: HUELLA, x: 1 },
      { confirmado: true },
      { confirmado: true, huella: 'zz' },
      { confirmado: true, huella: HUELLA, quitarClave: 'si' },
    ]) {
      const r = await llamar('ia.comboAplicar', 'tienda', 'combo-0a1b2c3d', o);
      expect(r.ok).toBe(false);
    }
    expect(ia.aplicarCombo).not.toHaveBeenCalled();
    const r = await llamar('ia.comboAplicar', 'tienda', 'combo-0a1b2c3d', {
      confirmado: false,
      huella: HUELLA,
    });
    expect(r.error?.codigo).toBe('ia.combo_sin_confirmar');

    const ok = await llamar('ia.comboAplicar', 'tienda', 'combo-0a1b2c3d', {
      confirmado: true,
      huella: HUELLA,
      reemplazarAjenas: true,
      quitarClave: true,
    });
    expect(ok.ok).toBe(true);
    expect(ia.aplicarCombo).toHaveBeenCalledWith('tienda', 'combo-0a1b2c3d', {
      confirmado: true,
      huella: HUELLA,
      reemplazarAjenas: true,
      quitarClave: true,
    });
  });

  it('reglas: «quitar» solo con el modo exacto', async () => {
    const { ia, llamar } = montar();
    expect((await llamar('ia.reglasVistaPrevia', 'tienda', 'AGENTS.md', 'es', 'quitar')).ok).toBe(
      true,
    );
    expect(ia.previsualizarReglas).toHaveBeenCalledWith('tienda', 'AGENTS.md', 'es', 'quitar');
    expect((await llamar('ia.reglasVistaPrevia', 'tienda', 'AGENTS.md', 'es', 'borrar')).ok).toBe(
      false,
    );
    const r = await llamar('ia.reglasEscribir', 'tienda', '.cursor/rules/wolfcore.mdc', 'es', {
      huella: HUELLA,
      confirmado: true,
      modo: 'quitar',
    });
    expect(r.ok).toBe(true);
    expect(ia.escribirReglas).toHaveBeenCalledWith('tienda', '.cursor/rules/wolfcore.mdc', 'es', {
      confirmado: true,
      huella: HUELLA,
      modo: 'quitar',
    });
  });

  it('combos: guardar acepta hasta 3 respaldos por id y rechaza lo demás', async () => {
    const { ia, llamar } = montar();
    expect((await llamar('ia.guardarCombo', { ...COMBO, respaldos: ['pb', 'pc'] })).ok).toBe(true);
    expect(ia.guardarCombo).toHaveBeenCalledWith({ ...COMBO, respaldos: ['pb', 'pc'] });
    for (const respaldos of [['a', 'b', 'c', 'd'], ['../x'], 'pb', [5]]) {
      expect((await llamar('ia.guardarCombo', { ...COMBO, respaldos })).ok).toBe(false);
    }
  });

  it('comboProbar: exige confirmado, lee solo las claves de la cadena y nunca manda texto', async () => {
    const { ia, secretos, llamar } = montar();
    secretos.hay.mockImplementation((id: string) => id === 'ia:pa');
    secretos.leer.mockResolvedValue('sk-falso-CENTINELA-0000000000abcd');
    for (const o of [
      undefined,
      null,
      {},
      { confirmado: 'true' },
      { confirmado: true, texto: 'hola' },
    ]) {
      expect((await llamar('ia.comboProbar', 'combo-0a1b2c3d', o)).ok).toBe(false);
    }
    expect(
      (await llamar('ia.comboProbar', 'combo-0a1b2c3d', { confirmado: false })).error?.codigo,
    ).toBe('ia.combo_sin_confirmar');
    expect((await llamar('ia.comboProbar', '../x', { confirmado: true })).ok).toBe(false);
    expect(ia.probarCombo).not.toHaveBeenCalled();

    const r = await llamar('ia.comboProbar', 'combo-0a1b2c3d', { confirmado: true });
    expect(r.ok).toBe(true);
    expect(ia.probarCombo).toHaveBeenCalledWith(
      'combo-0a1b2c3d',
      { pa: 'sk-falso-CENTINELA-0000000000abcd', pb: null },
      { confirmado: true },
    );
    expect(secretos.leer).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(r)).not.toContain('CENTINELA');
  });

  it('comboProbar: un resultado que llevara una clave no sale del proceso', async () => {
    const { ia, secretos, llamar } = montar();
    secretos.hay.mockReturnValue(true);
    secretos.leer.mockResolvedValue('sk-falso-CENTINELA-0000000000abcd');
    ia.probarCombo.mockResolvedValue({
      ok: true,
      proveedorId: 'pa',
      texto: 'eco sk-falso-CENTINELA-0000000000abcd',
      intentos: [],
    } as never);
    const r = await llamar('ia.comboProbar', 'combo-0a1b2c3d', { confirmado: true });
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).not.toContain('CENTINELA');
  });
});
