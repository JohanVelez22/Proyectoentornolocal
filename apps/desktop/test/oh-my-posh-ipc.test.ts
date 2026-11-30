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

describe('pantalla de Oh My Posh', () => {
  const fuente = readFileSync(
    path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas', 'OhMyPosh.vue'),
    'utf8',
  );
  it('usa solo los siete canales y nunca confirma «sin huella» ni importa nada de Node', () => {
    expect(fuente).not.toMatch(/confirmarSinHuella|from 'node:|require\(|process\./);
    expect([...fuente.matchAll(/herramientas\.(\w+)\(/g)].map((m) => m[1]).sort()).toEqual([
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
    expect(fuente).toMatch(/v-if="estado\?\.integridad === 'alterado'"\s+type="error"/);
  });
});
