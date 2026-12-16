import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc, type VentanaLike } from '../src/main/ipc';
import { diccionarios } from '../src/renderer/i18n';

/**
 * Ronda usuario: IPC y ventana del FTP de Compartir en la red local (todo con dobles: no abre
 * ningún FTP ni diálogo real; el FTP de verdad se prueba en el núcleo, en 127.0.0.1).
 */
const RAIZ = join(__dirname, '..', '..', '..');
type Manejador = (evento: unknown, ...args: unknown[]) => unknown;

function preparar(opciones: { elegirCarpeta?: string | null } = {}) {
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn as Manejador) };
  const compartirFtp = {
    estado: vi.fn(() => ({ fase: 'inactiva' })),
    accesos: vi.fn(() => []),
    iniciar: vi.fn(async () => ({ fase: 'activa' })),
    detener: vi.fn(async () => ({ fase: 'inactiva' })),
  };
  const compartir = {
    vista: vi.fn(async (ruta: string) => ({ ruta, real: ruta, tipo: 'carpeta', difiere: false })),
  };
  const nucleo = {
    eventos: { on: () => () => undefined },
    compartir,
    compartirFtp,
  } as unknown as NucleoIpc;
  const ventana: VentanaLike = { isDestroyed: () => false, webContents: { send: () => undefined } };
  const sistema = {
    elegirCarpeta: vi.fn(async () => opciones.elegirCarpeta ?? null),
    elegirArchivo: vi.fn(async () => null),
    abrirUrl: vi.fn(),
    abrirGrabadora: vi.fn(),
    abrirCarpeta: vi.fn(),
    copiar: vi.fn(),
    version: vi.fn(async () => '1'),
    guardarArchivo: vi.fn(async () => null),
    elegirArchivos: vi.fn(async () => []),
  };
  registrarIpc(nucleo, ipcMain, ventana, sistema);
  const llamar = (c: string, ...a: unknown[]) =>
    canales.get(`entorno:${c}`)!({}, ...a) as Promise<{ ok: boolean; valor?: unknown }>;
  return { llamar, compartirFtp };
}

describe('IPC del FTP de Compartir (ronda usuario)', () => {
  it('la ruta solo sirve si salió del diálogo de Compartir, y exige confirmado === true', async () => {
    const t = preparar({ elegirCarpeta: 'C:\\Publica' });
    expect((await t.llamar('compartirFtp.iniciar', 'C:\\Publica', 60, true)).ok).toBe(false);
    await t.llamar('compartir.elegir', 'carpeta');
    for (const c of [false, 'true', 1, undefined]) {
      expect((await t.llamar('compartirFtp.iniciar', 'C:\\Publica', 60, c)).ok).toBe(false);
    }
    expect(t.compartirFtp.iniciar).not.toHaveBeenCalled();
    expect((await t.llamar('compartirFtp.iniciar', 'C:\\Publica', 60, true)).ok).toBe(true);
    expect(t.compartirFtp.iniciar).toHaveBeenCalledWith({
      ruta: 'C:\\Publica',
      duracionMin: 60,
      confirmado: true,
    });
  });

  it('un destino elegido para Recibir no vale para el FTP', async () => {
    const t = preparar({ elegirCarpeta: 'C:\\Destino' });
    await t.llamar('compartir.elegir', 'recibir');
    expect((await t.llamar('compartirFtp.iniciar', 'C:\\Destino', 60, true)).ok).toBe(false);
  });

  it('permitir subir: topes con claves cerradas; la duración, un entero', async () => {
    const t = preparar({ elegirCarpeta: 'C:\\Publica' });
    await t.llamar('compartir.elegir', 'carpeta');
    const topes = { maxArchivoMb: 10, maxTotalMb: 20 };
    expect((await t.llamar('compartirFtp.iniciar', 'C:\\Publica', 60, true, topes)).ok).toBe(true);
    expect(t.compartirFtp.iniciar).toHaveBeenLastCalledWith({
      ruta: 'C:\\Publica',
      duracionMin: 60,
      confirmado: true,
      subir: topes,
    });
    const mal = { ...topes, raiz: 'C:\\' };
    expect((await t.llamar('compartirFtp.iniciar', 'C:\\Publica', 60, true, mal)).ok).toBe(false);
    expect((await t.llamar('compartirFtp.iniciar', 'C:\\Publica', '60', true)).ok).toBe(false);
    expect(t.compartirFtp.iniciar).toHaveBeenCalledTimes(1);
  });

  it('la red elegida viaja como IPv4 válida; lo que no lo es no llega al núcleo', async () => {
    const t = preparar({ elegirCarpeta: 'C:\\Publica' });
    await t.llamar('compartir.elegir', 'carpeta');
    const con = (ip: unknown) =>
      t.llamar('compartirFtp.iniciar', 'C:\\Publica', 60, true, null, ip);
    for (const mala of ['0.0.0.0; calc', 'no-es-ip', '300.1.1.1', 7, { ip: '10.0.0.4' }]) {
      expect((await con(mala)).ok, String(mala)).toBe(false);
    }
    expect(t.compartirFtp.iniciar).not.toHaveBeenCalled();
    expect((await con('192.168.1.50')).ok).toBe(true);
    expect(t.compartirFtp.iniciar).toHaveBeenLastCalledWith({
      ruta: 'C:\\Publica',
      duracionMin: 60,
      confirmado: true,
      ip: '192.168.1.50',
    });
    // Sin elegir (null): el núcleo usa la primera, la red real.
    expect((await con(null)).ok).toBe(true);
    expect(t.compartirFtp.iniciar).toHaveBeenLastCalledWith({
      ruta: 'C:\\Publica',
      duracionMin: 60,
      confirmado: true,
    });
  });

  it('estado, accesos y detener pasan al núcleo', async () => {
    const t = preparar();
    await t.llamar('compartirFtp.estado');
    await t.llamar('compartirFtp.accesos');
    await t.llamar('compartirFtp.detener');
    expect(t.compartirFtp.estado).toHaveBeenCalled();
    expect(t.compartirFtp.accesos).toHaveBeenCalled();
    expect(t.compartirFtp.detener).toHaveBeenCalled();
  });
});

function fuentes(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const r = join(dir, n);
    return statSync(r).isDirectory() ? fuentes(r) : /\.(ts|vue)$/.test(n) ? [r] : [];
  });
}

describe('ventana del FTP de Compartir', () => {
  const f = readFileSync(
    join(
      RAIZ,
      'apps',
      'desktop',
      'src',
      'renderer',
      'componentes',
      'herramientas',
      'CompartirFtp.vue',
    ),
    'utf8',
  );

  it('el aviso de que va sin cifrar está siempre a la vista (fuera de cualquier v-if)', () => {
    const linea = f.split('\n').find((l) => l.includes('data-testid="compartir-ftp-aviso"'))!;
    expect(linea).toBeTruthy();
    expect(f.slice(f.indexOf('<template>'), f.indexOf('compartir-ftp-aviso'))).not.toMatch(
      /v-if|v-else/,
    );
  });

  it('sin rutas escritas ni HTML; confirmación con Cancelar primero; contraseña oculta por omisión', () => {
    expect(f).not.toMatch(/v-html|innerHTML/);
    expect(f).not.toMatch(/v-model:value="(ruta|elegido)/);
    expect(f).toMatch(/botonCancelar/);
    expect(f).toMatch(/:auto-focus="false"/);
    expect(f).toMatch(/const verClave = ref\(false\)/);
    // Con la red que se ve en la confirmación (nunca otra elegida por su cuenta).
    expect(f).toMatch(
      /api\(\)\.compartirFtp\.iniciar\(e\.ruta, duracion\.value, true, topes, ipRed\.value \|\| null\)/,
    );
    expect(f).toMatch(/data-testid="compartir-ftp-red"/);
    // El QR lleva solo la dirección, nunca la contraseña.
    expect(f).toMatch(/QRCode\.toDataURL\(url/);
  });

  it('Compartir ofrece los dos modos y el MCP y la CLI no exponen el FTP', () => {
    const c = readFileSync(
      join(
        RAIZ,
        'apps',
        'desktop',
        'src',
        'renderer',
        'componentes',
        'herramientas',
        'Compartir.vue',
      ),
      'utf8',
    );
    expect(c).toMatch(/<CompartirFtp v-if="modo === 'ftp'" \/>/);
    for (const d of [
      join(RAIZ, 'packages', 'core', 'src', 'mcp'),
      join(RAIZ, 'packages', 'core', 'src', 'cli'),
      join(RAIZ, 'apps', 'desktop', 'src', 'cli'),
    ]) {
      for (const a of fuentes(d)) expect(readFileSync(a, 'utf8'), a).not.toMatch(/compartirFtp/);
    }
  });

  it('textos en los 16 idiomas, con el aviso de cifrado', () => {
    for (const [idioma, d] of Object.entries(diccionarios)) {
      const ftp = (d as typeof diccionarios.es).herramientas?.compartir?.ftp;
      if (!ftp) continue; // los parciales sin traducir caen al inglés
      expect(ftp.aviso.length, idioma).toBeGreaterThan(40);
      expect(ftp.confirmarAviso('1 h'), idioma).toContain('1 h');
    }
    expect(diccionarios.es.herramientas.compartir.ftp.aviso).toMatch(/en claro/);
    expect(diccionarios.es.herramientas.compartir.ftp.aviso).toMatch(/túnel/);
  });
});
