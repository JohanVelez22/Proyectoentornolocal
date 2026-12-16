import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

// F6: los canales de Oh My Posh validan sus argumentos con listas cerradas y pasan la huella de la
// vista previa; instalar no lleva ningún argumento (nunca confirma «sin huella»).
function montar() {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const nucleo = {
    eventos: { on: () => () => undefined },
    ohMyPoshEstado: vi.fn(async () => ({ instalado: false })),
    ohMyPoshInstalar: vi.fn(async () => undefined),
    ohMyPoshVista: vi.fn(async () => ({ huella: 'x' })),
    ohMyPoshTemas: vi.fn(async () => ({ estado: 'listo', version: '1', temas: [] })),
    ohMyPoshTemaVista: vi.fn(async () => ({ id: 'x', lineas: [] })),
    ohMyPoshInstalarTemas: vi.fn(async () => undefined),
    ohMyPoshAplicar: vi.fn(async () => ({ respaldo: null, cambiado: true })),
    ohMyPoshCorregirPolitica: vi.fn(async () => null),
    ohMyPoshInstalarFuente: vi.fn(async () => undefined),
  };
  registrarIpc(
    nucleo as unknown as NucleoIpc,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    {} as never,
  );
  const llamar = (canal: string, ...a: unknown[]) =>
    canales.get(`entorno:herramientas.${canal}`)!({}, ...a) as Promise<{
      ok: boolean;
      error?: { mensaje?: string };
    }>;
  return { nucleo, llamar };
}
const HUELLA = 'a'.repeat(64);

describe('canales de Oh My Posh', () => {
  it('están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of ['ohMyPoshEstado', 'ohMyPoshInstalar', 'ohMyPoshVista', 'ohMyPoshAplicar']) {
      expect(RUTAS_IPC).toContain(`herramientas.${c}`);
      expect(preload).toContain(`'herramientas.${c}'`);
    }
  });

  it('la política y la fuente solo van con confirmado === true exacto', async () => {
    const { nucleo, llamar } = montar();
    for (const malo of [false, undefined, 1, 'true', {}]) {
      expect((await llamar('ohMyPoshCorregirPolitica', malo)).ok).toBe(false);
      expect((await llamar('ohMyPoshInstalarFuente', malo)).ok).toBe(false);
    }
    expect(nucleo.ohMyPoshCorregirPolitica).not.toHaveBeenCalled();
    expect(nucleo.ohMyPoshInstalarFuente).not.toHaveBeenCalled();
    expect((await llamar('ohMyPoshCorregirPolitica', true)).ok).toBe(true);
    expect((await llamar('ohMyPoshInstalarFuente', true)).ok).toBe(true);
  });

  it('instalar no recibe argumentos aunque la ventana los mande', async () => {
    const { nucleo, llamar } = montar();
    expect((await llamar('ohMyPoshInstalar', { confirmarSinHuella: true })).ok).toBe(true);
    expect(nucleo.ohMyPoshInstalar).toHaveBeenCalledWith();
  });

  it('vista y aplicar aceptan solo perfiles y acciones de la lista', async () => {
    const { nucleo, llamar } = montar();
    expect((await llamar('ohMyPoshVista', 'pwsh7', 'poner')).ok).toBe(true);
    expect(nucleo.ohMyPoshVista).toHaveBeenCalledWith('pwsh7', 'poner');
    for (const malo of [
      ['cmd', 'poner'],
      ['ps5', 'borrar'],
      ['..\\..\\x', 'poner'],
      [undefined, 'quitar'],
    ]) {
      expect((await llamar('ohMyPoshVista', ...malo)).ok).toBe(false);
      expect((await llamar('ohMyPoshAplicar', malo[0], malo[1], HUELLA, true)).ok).toBe(false);
    }
    expect(nucleo.ohMyPoshVista).toHaveBeenCalledTimes(1);
    expect(nucleo.ohMyPoshAplicar).not.toHaveBeenCalled();
  });

  it('aplicar exige la huella de 64 hex de la vista previa', async () => {
    const { nucleo, llamar } = montar();
    for (const mala of [undefined, '', 'zz', 'A'.repeat(64), 'a'.repeat(63), { x: 1 }]) {
      expect((await llamar('ohMyPoshAplicar', 'ps5', 'poner', mala, true)).ok, String(mala)).toBe(
        false,
      );
    }
    expect((await llamar('ohMyPoshAplicar', 'ps5', 'quitar', HUELLA, true)).ok).toBe(true);
    expect(nucleo.ohMyPoshAplicar).toHaveBeenCalledWith('ps5', 'quitar', HUELLA, true);
  });
});

describe('temas de Oh My Posh (G2t)', () => {
  it('los canales están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of ['ohMyPoshTemas', 'ohMyPoshTemaVista', 'ohMyPoshInstalarTemas']) {
      expect(RUTAS_IPC).toContain(`herramientas.${c}`);
      expect(preload).toContain(`'herramientas.${c}'`);
    }
  });

  it('el tema es un texto corto sin controles; sin tema se llama como antes', async () => {
    const { nucleo, llamar } = montar();
    expect((await llamar('ohMyPoshVista', 'ps5', 'poner', 'agnoster')).ok).toBe(true);
    expect(nucleo.ohMyPoshVista).toHaveBeenCalledWith('ps5', 'poner', 'agnoster');
    for (const malo of ['', 'a'.repeat(65), 'a' + String.fromCharCode(10) + 'b', 5, null, {}]) {
      expect((await llamar('ohMyPoshVista', 'ps5', 'poner', malo)).ok, String(malo)).toBe(false);
      expect((await llamar('ohMyPoshAplicar', 'ps5', 'poner', HUELLA, true, malo)).ok).toBe(false);
      expect((await llamar('ohMyPoshTemaVista', malo)).ok).toBe(false);
    }
    expect(nucleo.ohMyPoshVista).toHaveBeenCalledTimes(1);
    expect(nucleo.ohMyPoshTemaVista).not.toHaveBeenCalled();
    expect((await llamar('ohMyPoshAplicar', 'ps5', 'poner', HUELLA, true, 'paradox')).ok).toBe(
      true,
    );
    expect(nucleo.ohMyPoshAplicar).toHaveBeenCalledWith('ps5', 'poner', HUELLA, true, 'paradox');
  });

  it('aplicar con tema también exige confirmado === true exacto', async () => {
    const { nucleo, llamar } = montar();
    expect((await llamar('ohMyPoshAplicar', 'ps5', 'poner', HUELLA, 'true', 'x')).ok).toBe(false);
    expect(nucleo.ohMyPoshAplicar).not.toHaveBeenCalled();
  });

  it('listar, vista previa de un tema y descargar los temas no escriben nada: pasan sin argumentos extra', async () => {
    const { nucleo, llamar } = montar();
    expect((await llamar('ohMyPoshTemas', 'x')).ok).toBe(true);
    expect((await llamar('ohMyPoshInstalarTemas', { confirmarSinHuella: true })).ok).toBe(true);
    expect(nucleo.ohMyPoshInstalarTemas).toHaveBeenCalledWith();
    expect((await llamar('ohMyPoshTemaVista', 'agnoster')).ok).toBe(true);
    expect(nucleo.ohMyPoshTemaVista).toHaveBeenCalledWith('agnoster');
  });
});

describe('pantalla de Oh My Posh', () => {
  const fuente = readFileSync(
    path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas', 'OhMyPosh.vue'),
    'utf8',
  );
  it('usa solo los siete canales y nunca confirma «sin huella» ni importa nada de Node', () => {
    expect(fuente).not.toMatch(/confirmarSinHuella|from 'node:|require\(|process\./);
    expect(
      [...new Set([...fuente.matchAll(/herramientas\.(\w+)\(/g)].map((m) => m[1]))].sort(),
    ).toEqual([
      'ohMyPoshAbrirTerminal',
      'ohMyPoshAplicar',
      'ohMyPoshCorregirPolitica',
      'ohMyPoshEstado',
      'ohMyPoshInstalar',
      'ohMyPoshInstalarFuente',
      'ohMyPoshVista',
    ]);
  });
  it('escribe solo lo que mostró la vista previa: aplicar usa la huella de la vista', () => {
    expect(fuente).toContain('ohMyPoshAplicar(perfil.value, accionVista.value, v.huella, true)');
    // Con un tema elegido, el que se mostró en la vista previa (no el que se elija después).
    expect(fuente).toContain(
      'ohMyPoshAplicar(perfil.value, accionVista.value, v.huella, true, usado)',
    );
  });
});

describe('B1 y B2: confirmación explícita y aviso de ejecutable alterado', () => {
  it('aplicar sin confirmado === true (exacto) se rechaza en el IPC', async () => {
    const { nucleo, llamar } = montar();
    for (const malo of [undefined, false, 1, 'true', {}]) {
      expect((await llamar('ohMyPoshAplicar', 'ps5', 'quitar', HUELLA, malo)).ok).toBe(false);
    }
    expect((await llamar('ohMyPoshAplicar', 'ps5', 'quitar', HUELLA)).ok).toBe(false);
    expect(nucleo.ohMyPoshAplicar).not.toHaveBeenCalled();
  });
  it('la pantalla avisa en rojo cuando el ejecutable está alterado', () => {
    const fuente = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas', 'OhMyPosh.vue'),
      'utf8',
    );
    expect(fuente).toMatch(/if="estado\?\.integridad === 'alterado'"\s+type="error"/);
    // Y en la guía (P3) el paso «Instalar» queda en error, con qué hacer.
    expect(fuente).toContain("id === 'programa' ? { queHacer: t.alterado }");
  });
});

describe('fuente de las terminales (G2t)', () => {
  function montarFuente() {
    const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
    const nucleo = {
      eventos: { on: () => () => undefined },
      fuenteTerminalesEstado: vi.fn(async () => []),
      fuenteTerminalesVista: vi.fn(async () => ({ huella: 'x' })),
      fuenteTerminalesAplicar: vi.fn(async () => ({ respaldo: null, cambiado: true })),
      fuenteTerminalesDeshacerVista: vi.fn(async () => ({ huella: 'x' })),
      fuenteTerminalesDeshacer: vi.fn(async () => ({ respaldo: null, cambiado: true })),
    };
    registrarIpc(
      nucleo as unknown as NucleoIpc,
      ipcMain,
      { isDestroyed: () => false, webContents: { send: vi.fn() } },
      {} as never,
    );
    const llamar = (canal: string, ...a: unknown[]) =>
      canales.get(`entorno:herramientas.${canal}`)!({}, ...a) as Promise<{ ok: boolean }>;
    return { nucleo, llamar };
  }
  const FAM = 'MesloLGM Nerd Font';

  it('los canales están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of [
      'fuenteTerminalesEstado',
      'fuenteTerminalesVista',
      'fuenteTerminalesAplicar',
      'fuenteTerminalesDeshacerVista',
      'fuenteTerminalesDeshacer',
    ]) {
      expect(RUTAS_IPC).toContain(`herramientas.${c}`);
      expect(preload).toContain(`'herramientas.${c}'`);
    }
  });

  it('el destino sale de una lista cerrada y la familia es un texto corto', async () => {
    const { nucleo, llamar } = montarFuente();
    expect((await llamar('fuenteTerminalesVista', 'wt', FAM)).ok).toBe(true);
    for (const malo of ['cmd', '..', undefined, 5, 'WT']) {
      expect((await llamar('fuenteTerminalesVista', malo, FAM)).ok, String(malo)).toBe(false);
      expect((await llamar('fuenteTerminalesDeshacerVista', malo)).ok).toBe(false);
    }
    for (const mala of ['', 'a'.repeat(65), 5, null]) {
      expect((await llamar('fuenteTerminalesVista', 'wt', mala)).ok, String(mala)).toBe(false);
    }
    expect(nucleo.fuenteTerminalesVista).toHaveBeenCalledTimes(1);
    expect(nucleo.fuenteTerminalesDeshacerVista).not.toHaveBeenCalled();
  });

  it('aplicar y deshacer exigen las dos huellas de 64 hex y confirmado === true exacto', async () => {
    const { nucleo, llamar } = montarFuente();
    for (const malo of [false, undefined, 1, 'true', {}]) {
      expect(
        (await llamar('fuenteTerminalesAplicar', 'vscode', FAM, HUELLA, HUELLA, malo)).ok,
      ).toBe(false);
      expect((await llamar('fuenteTerminalesDeshacer', 'vscode', HUELLA, HUELLA, malo)).ok).toBe(
        false,
      );
    }
    for (const mala of [undefined, '', 'zz', 'A'.repeat(64), 'a'.repeat(63)]) {
      expect((await llamar('fuenteTerminalesAplicar', 'wt', FAM, mala, HUELLA, true)).ok).toBe(
        false,
      );
      expect((await llamar('fuenteTerminalesAplicar', 'wt', FAM, HUELLA, mala, true)).ok).toBe(
        false,
      );
      expect((await llamar('fuenteTerminalesDeshacer', 'wt', mala, HUELLA, true)).ok).toBe(false);
    }
    expect(nucleo.fuenteTerminalesAplicar).not.toHaveBeenCalled();
    expect(nucleo.fuenteTerminalesDeshacer).not.toHaveBeenCalled();
    expect((await llamar('fuenteTerminalesAplicar', 'wt', FAM, HUELLA, HUELLA, true)).ok).toBe(
      true,
    );
    expect(nucleo.fuenteTerminalesAplicar).toHaveBeenCalledWith('wt', FAM, HUELLA, HUELLA, true);
    expect((await llamar('fuenteTerminalesDeshacer', 'wt', HUELLA, HUELLA, true)).ok).toBe(true);
  });
});
