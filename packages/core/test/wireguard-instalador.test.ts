import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { InstaladorWireguard, type PinMsiWireguard } from '../src';
import type { Rutas } from '../src/rutas';

const rutas = {
  wireguardInstaladorDir: () => 'C:\\datos\\wireguard\\instalador',
  wireguardInstaladorMsi: (a: string) => `C:\\datos\\wireguard\\instalador\\${a}`,
  wireguardInstaladorLog: () => 'C:\\datos\\wireguard\\instalador\\instalar.log',
} as unknown as Rutas;

function sha(b: Uint8Array): string {
  return createHash('sha256').update(b).digest('hex');
}

/** `fetch` doble: devuelve siempre estos bytes (sin red) con el estado indicado. */
function fetchDoble(bytes: Uint8Array, status = 200): typeof fetch {
  return (async () => new Response(Buffer.from(bytes), { status })) as unknown as typeof fetch;
}

interface Montaje {
  inst: InstaladorWireguard;
  escritos: string[];
  borrados: string[];
  elevados: { ruta: string; sha256: string; log: string }[];
}

function montar(opts: {
  arquitectura?: 'x64' | 'arm64' | 'x86';
  bytes?: Uint8Array;
  pinSha?: string;
  firmaValida?: boolean;
  confirmar?: boolean; // undefined = sin confirmador (debe fallar cerrado)
  estadoHttp?: number;
}): Montaje {
  const bytes = opts.bytes ?? new Uint8Array([1, 2, 3, 4, 5]);
  const pinSha = opts.pinSha ?? sha(bytes);
  const pines: Record<'x64' | 'arm64', PinMsiWireguard> = {
    x64: { archivo: 'wg-x64.msi', sha256: pinSha },
    arm64: { archivo: 'wg-arm64.msi', sha256: pinSha },
  };
  const escritos: string[] = [];
  const borrados: string[] = [];
  const elevados: { ruta: string; sha256: string; log: string }[] = [];
  const inst = new InstaladorWireguard({
    rutas,
    arquitectura: () => opts.arquitectura ?? 'x64',
    pines,
    fetchImpl: fetchDoble(bytes, opts.estadoHttp ?? 200),
    asegurarDir: async () => {},
    escribir: async (ruta) => {
      escritos.push(ruta);
    },
    borrar: async (ruta) => {
      borrados.push(ruta);
    },
    verificarFirma: async () => opts.firmaValida ?? true,
    instalarElevado: async (ruta, sha256, log) => {
      elevados.push({ ruta, sha256, log });
      return { ok: true };
    },
    programaInstaladoPlataforma: async () => false,
  });
  if (opts.confirmar !== undefined) inst.fijarConfirmador(async () => opts.confirmar as boolean);
  return { inst, escritos, borrados, elevados };
}

describe('InstaladorWireguard: confirmación nativa', () => {
  it('sin confirmador falla cerrado y no instala nada', async () => {
    const m = montar({ confirmar: undefined });
    const r = await m.inst.instalar();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toBe('denegado');
    expect(m.elevados).toHaveLength(0);
    expect(m.escritos).toHaveLength(0);
  });

  it('si la persona cancela, no instala nada', async () => {
    const m = montar({ confirmar: false });
    const r = await m.inst.instalar();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toBe('cancelado');
    expect(m.elevados).toHaveLength(0);
  });
});

describe('InstaladorWireguard: camino correcto', () => {
  it('baja, verifica y eleva con el pin como huella; borra el temporal', async () => {
    const m = montar({ confirmar: true });
    const r = await m.inst.instalar();
    expect(r.ok).toBe(true);
    expect(m.escritos).toHaveLength(1);
    expect(m.elevados).toHaveLength(1);
    const elevado = m.elevados[0];
    // La huella que se pasa al script elevado es el PIN, nunca una recalculada de un archivo cambiable.
    expect(elevado?.sha256).toBe(sha(new Uint8Array([1, 2, 3, 4, 5])));
    expect(m.borrados).toEqual(elevado ? [elevado.ruta] : []); // se borra pase lo que pase
  });
});

describe('InstaladorWireguard: las dos barreras rápidas', () => {
  it('huella distinta aborta SIN escribir ni llamar a msiexec (elevado)', async () => {
    const m = montar({ confirmar: true, pinSha: 'a'.repeat(64) });
    await expect(m.inst.instalar()).rejects.toMatchObject({ codigo: 'wireguard.instalador_sha' });
    expect(m.escritos).toHaveLength(0);
    expect(m.elevados).toHaveLength(0);
  });

  it('firma inválida aborta sin elevar y borra el temporal', async () => {
    const m = montar({ confirmar: true, firmaValida: false });
    await expect(m.inst.instalar()).rejects.toMatchObject({
      codigo: 'wireguard.instalador_firma',
    });
    expect(m.escritos).toHaveLength(1);
    expect(m.elevados).toHaveLength(0);
    expect(m.borrados).toHaveLength(1);
  });
});

describe('InstaladorWireguard: casos de borde', () => {
  it('arquitectura sin pin (x86) aborta', async () => {
    const m = montar({ confirmar: true, arquitectura: 'x86' });
    await expect(m.inst.instalar()).rejects.toMatchObject({
      codigo: 'wireguard.arch_no_soportada',
    });
  });

  it('descarga fallida aborta sin elevar', async () => {
    const m = montar({ confirmar: true, estadoHttp: 500 });
    await expect(m.inst.instalar()).rejects.toMatchObject({
      codigo: 'wireguard.descarga_fallida',
    });
    expect(m.elevados).toHaveLength(0);
  });

  it('sin capa de instalación elevada (no Windows) devuelve error', async () => {
    const inst = new InstaladorWireguard({ rutas, arquitectura: () => 'x64' });
    inst.fijarConfirmador(async () => true);
    const r = await inst.instalar();
    expect(r.ok).toBe(false);
  });

  it('informa si el programa ya está instalado', async () => {
    const m = montar({ confirmar: true });
    expect(await m.inst.programaInstalado()).toBe(false);
  });
});
