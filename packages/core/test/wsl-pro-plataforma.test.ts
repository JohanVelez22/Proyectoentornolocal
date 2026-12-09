import { describe, expect, it, vi } from 'vitest';
import { PlataformaWindows } from '../src/plataforma/win';
import type { Ejecutor } from '../src/plataforma/tipos';
import type { EjecutarWsl } from '../src/plataforma/wslWin';

// G3s: la plataforma de Windows con ejecutores falsos. NUNCA se pide un UAC, no se ejecuta wsl.exe,
// ni sc, net, changepk ni shutdown: todo pasa por el ejecutor inyectado.
const ENTORNO = { SystemRoot: 'C:\\Windows' } as NodeJS.ProcessEnv;
const POWERSHELL = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';
const utf16 = (t: string): Buffer =>
  Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(t, 'utf16le')]);

interface Llamada {
  cmd: string;
  args: string[];
}

/** El comando interno (elevado) que va dentro del lanzador del UAC. */
const internoDe = (l: Llamada): string => {
  const externo = l.args[l.args.indexOf('-Command') + 1] ?? '';
  const b64 = /FromBase64String\('([A-Za-z0-9+/=]+)'\)/.exec(externo)?.[1] ?? '';
  return Buffer.from(b64, 'base64').toString('utf16le');
};

function crear(codigo: number | ((l: Llamada) => number) = 0, stdout = '') {
  const llamadas: Llamada[] = [];
  const ejecutor: Ejecutor = async (cmd, args) => {
    const l = { cmd, args };
    llamadas.push(l);
    return { codigo: typeof codigo === 'function' ? codigo(l) : codigo, stdout, stderr: '' };
  };
  const ejecutarWsl = vi.fn<EjecutarWsl>(async () => ({ codigo: 0, salida: utf16('') }));
  const p = new PlataformaWindows(ejecutor, undefined, {
    entorno: ENTORNO,
    existeRuta: () => true,
    ejecutarWsl,
  });
  return { p, llamadas, ejecutarWsl };
}

describe('WSL guiado en Windows: lecturas', () => {
  it('el diagnóstico lee requisitos con PowerShell (ruta absoluta) y wsl.exe inyectado, sin elevar', async () => {
    const { p, llamadas, ejecutarWsl } = crear(0, 'vmp=no\nwsl=no\nvirt=si\nreinicio=no\n');
    const d = await p.wslDiagnostico();
    expect(d).toMatchObject({
      maquinaVirtual: 'no',
      subsistema: 'no',
      virtualizacion: 'si',
      reinicioPendiente: 'no',
    });
    expect(llamadas).toHaveLength(1);
    expect(llamadas[0]!.cmd).toBe(POWERSHELL);
    expect(llamadas[0]!.args).toContain('-EncodedCommand');
    expect(llamadas[0]!.args.join(' ')).not.toContain('runas');
    expect(ejecutarWsl).toHaveBeenCalled();
  });

  it('si PowerShell falla, los requisitos quedan desconocidos', async () => {
    const { p } = crear(1);
    expect((await p.wslDiagnostico()).virtualizacion).toBe('desconocido');
  });
});

describe('instalar WSL en Windows (elevado, con ejecutor falso)', () => {
  it('un solo UAC: el interno corre wsl.exe --install por SystemDirectory', async () => {
    const { p, llamadas } = crear(0);
    const r = await p.instalarWsl('Ubuntu');
    expect(r.resultado).toEqual({ ok: true });
    expect(llamadas).toHaveLength(1);
    expect(llamadas[0]!.cmd).toBe(POWERSHELL);
    const interno = internoDe(llamadas[0]!);
    expect(interno).toContain("'wsl.exe'");
    expect(interno).toContain("'--install -d Ubuntu --no-launch'");
    expect(interno).toContain('[Environment]::SystemDirectory');
    expect(r.pasos).toEqual([
      { comando: 'wsl.exe --install -d Ubuntu --no-launch', resultado: 'ok' },
    ]);
  });

  it('una distribución fuera de la lista cerrada lanza antes de elevar nada', async () => {
    const { p, llamadas } = crear(0);
    await expect(p.instalarWsl('calc')).rejects.toThrow();
    expect(llamadas).toHaveLength(0);
  });

  it('UAC cancelado (10): nada se ejecutó', async () => {
    const { p } = crear(10);
    const r = await p.instalarWsl(null);
    expect(r.resultado).toEqual({ ok: false, motivo: 'cancelado' });
    expect(r.pasos.map((x) => x.resultado)).toEqual(['no-ejecutado']);
  });

  it('permiso contestado tarde (11): plazo, nada se ejecutó', async () => {
    const { p } = crear(11);
    const r = await p.instalarWsl(null);
    expect(r.resultado).toEqual({ ok: false, motivo: 'tiempo' });
    expect(r.pasos.map((x) => x.resultado)).toEqual(['no-ejecutado']);
  });

  it('fallo del paso (60): se registra como fallo', async () => {
    const { p } = crear(60);
    const r = await p.instalarWsl(null);
    expect(r.resultado).toEqual({ ok: false, motivo: 'error', detalle: 'paso 1' });
    expect(r.pasos.map((x) => x.resultado)).toEqual(['fallo']);
  });

  it('una salida desconocida deja el registro como desconocido, sin afirmar nada', async () => {
    const { p } = crear(1);
    const r = await p.instalarWsl(null);
    expect(r.resultado.ok).toBe(false);
    expect(r.pasos.map((x) => x.resultado)).toEqual(['desconocido']);
  });
});

describe('Home a Pro en Windows (elevado, con ejecutor falso)', () => {
  it('un solo UAC con los cinco pasos en orden y la clave genérica', async () => {
    const { p, llamadas } = crear(0);
    const r = await p.cambiarEdicionAPro();
    expect(r.resultado).toEqual({ ok: true });
    expect(llamadas).toHaveLength(1);
    const interno = internoDe(llamadas[0]!);
    const orden = [
      "'config LicenseManager start= auto'",
      "'start LicenseManager'",
      "'config wuauserv start= auto'",
      "'start wuauserv'",
      "'/productkey VK7JG-NPHTM-C97JM-9MPGT-3V66T'",
    ].map((t) => interno.indexOf(t));
    expect(orden.every((i) => i >= 0)).toBe(true);
    expect([...orden].sort((a, b) => a - b)).toEqual(orden);
    expect(interno).not.toMatch(/slmgr|skms|kms|\/ato/i);
    expect(r.pasos.map((x) => x.resultado)).toEqual(['ok', 'ok', 'ok', 'ok', 'ok']);
  });

  it('falla el último paso (64): los cuatro primeros ok, el último fallo', async () => {
    const { p } = crear(64);
    const r = await p.cambiarEdicionAPro();
    expect(r.resultado).toEqual({ ok: false, motivo: 'error', detalle: 'paso 5' });
    expect(r.pasos.map((x) => x.resultado)).toEqual(['ok', 'ok', 'ok', 'ok', 'fallo']);
  });

  it('un código fuera del rango de pasos no se toma por un paso', async () => {
    const { p } = crear(65);
    const r = await p.cambiarEdicionAPro();
    expect(r.pasos.map((x) => x.resultado)).toEqual([
      'desconocido',
      'desconocido',
      'desconocido',
      'desconocido',
      'desconocido',
    ]);
  });
});

describe('punto de restauración y reinicio en Windows', () => {
  it('Checkpoint-Computer elevado; la salida 41 es «protección del sistema apagada»', async () => {
    const { p, llamadas } = crear(41);
    expect(await p.crearPuntoRestauracion()).toEqual({
      ok: false,
      motivo: 'error',
      detalle: 'proteccion-sistema',
    });
    // 42: Windows omitió el punto (uno de las últimas 24 h); 43 y otros: error genérico.
    expect(await crear(42).p.crearPuntoRestauracion()).toEqual({
      ok: false,
      motivo: 'error',
      detalle: 'punto-reciente',
    });
    expect(await crear(43).p.crearPuntoRestauracion()).toEqual({
      ok: false,
      motivo: 'error',
      detalle: 'código 43',
    });
    expect(internoDe(llamadas[0]!)).toContain('Checkpoint-Computer');
    const ok = crear(0);
    expect(await ok.p.crearPuntoRestauracion()).toEqual({ ok: true });
    expect(await crear(10).p.crearPuntoRestauracion()).toEqual({ ok: false, motivo: 'cancelado' });
  });

  it('el reinicio es shutdown.exe de System32 con /r /t 60, sin elevar; se cancela con /a', async () => {
    const { p, llamadas } = crear(0);
    expect(await p.programarReinicio()).toEqual({ ok: true });
    expect(await p.cancelarReinicio()).toEqual({ ok: true });
    expect(llamadas).toEqual([
      { cmd: 'C:\\Windows\\System32\\shutdown.exe', args: ['/r', '/t', '60'] },
      { cmd: 'C:\\Windows\\System32\\shutdown.exe', args: ['/a'] },
    ]);
  });

  it('si shutdown falla, se informa sin lanzar', async () => {
    const { p } = crear(1116);
    expect((await p.cancelarReinicio()).ok).toBe(false);
  });
});

describe('Características de Windows', () => {
  const crearPlataforma = (
    existe: (r: string) => boolean,
    lanzar: (cmd: string, args: string[]) => Promise<void>,
    extra: { arquitectura?: string; entorno?: NodeJS.ProcessEnv } = {},
  ): PlataformaWindows =>
    new PlataformaWindows(undefined, undefined, {
      entorno: extra.entorno ?? ENTORNO,
      existeRuta: existe,
      lanzarGui: lanzar,
      ...(extra.arquitectura ? { arquitectura: extra.arquitectura } : {}),
    });

  it('abre OptionalFeatures.exe con el Explorador (no directo: pide administrador) y sin elevar', async () => {
    const lanzados: { cmd: string; args: string[] }[] = [];
    const llamadas: unknown[] = [];
    const p = new PlataformaWindows(
      async (...a) => {
        llamadas.push(a);
        return { codigo: 0, stdout: '', stderr: '' };
      },
      undefined,
      {
        entorno: ENTORNO,
        existeRuta: () => true,
        lanzarGui: async (cmd, args) => void lanzados.push({ cmd, args }),
      },
    );
    expect(await p.abrirCaracteristicasWindows()).toBe(true);
    expect(lanzados).toEqual([
      {
        cmd: String.raw`C:\Windows\explorer.exe`,
        args: [String.raw`C:\Windows\System32\OptionalFeatures.exe`],
      },
    ]);
    expect(llamadas).toEqual([]);
  });

  it('si el programa clásico no está, abre Configuración › Características opcionales', async () => {
    const lanzados: { cmd: string; args: string[] }[] = [];
    const p = crearPlataforma(
      () => false,
      async (cmd, args) => void lanzados.push({ cmd, args }),
    );
    expect(await p.abrirCaracteristicasWindows()).toBe(true);
    expect(lanzados).toEqual([
      { cmd: String.raw`C:\Windows\explorer.exe`, args: ['ms-settings:optionalfeatures'] },
    ]);
  });

  it('si una vía falla prueba la siguiente hasta el Panel de control, y false si ninguna sirve', async () => {
    const lanzados: string[] = [];
    const p = crearPlataforma(
      () => true,
      async (cmd, args) => {
        lanzados.push([cmd, ...args].join(' '));
        if (cmd.toLowerCase().endsWith('explorer.exe')) throw new Error('no');
      },
    );
    expect(await p.abrirCaracteristicasWindows()).toBe(true);
    expect(lanzados.at(-1)).toBe(String.raw`C:\Windows\System32\control.exe appwiz.cpl`);
    expect(lanzados).toHaveLength(3);
    const ninguna = crearPlataforma(
      () => true,
      async () => {
        throw new Error('no');
      },
    );
    expect(await ninguna.abrirCaracteristicasWindows()).toBe(false);
  });

  it('desde un proceso de 32 bits en Windows de 64 usa Sysnative', async () => {
    const lanzados: string[][] = [];
    const p = crearPlataforma(
      () => true,
      async (cmd, args) => void lanzados.push([cmd, ...args]),
      { arquitectura: 'ia32', entorno: { ...ENTORNO, PROCESSOR_ARCHITEW6432: 'AMD64' } },
    );
    expect(await p.abrirCaracteristicasWindows()).toBe(true);
    expect(lanzados[0]![1]).toBe(String.raw`C:\Windows\Sysnative\OptionalFeatures.exe`);
  });
});

describe('Protección del sistema en Windows', () => {
  const REG = 'C:\\Windows\\System32\\reg.exe';
  const clave = String.raw`HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\SystemRestore`;

  it('se lee con reg.exe de System32 (sin PowerShell ni elevar)', async () => {
    const { p, llamadas } = crear(0, '    RPSessionInterval    REG_DWORD    0x0\r\n');
    expect((await p.proteccionSistema()).estado).toBe('apagada');
    expect(llamadas.every((l) => l.cmd === REG)).toBe(true);
    expect(llamadas.some((l) => l.args.includes(clave))).toBe(true);
    expect(llamadas.join(' ')).not.toContain('runas');
  });

  it('abre SystemPropertiesProtection.exe por ruta absoluta y sin argumentos', async () => {
    const lanzados: { cmd: string; args: string[] }[] = [];
    const p = new PlataformaWindows(
      async () => ({ codigo: 0, stdout: '', stderr: '' }),
      undefined,
      {
        entorno: ENTORNO,
        existeRuta: () => true,
        lanzarGui: async (cmd, args) => void lanzados.push({ cmd, args }),
      },
    );
    expect(await p.abrirProteccionSistema()).toBe(true);
    expect(lanzados).toEqual([
      { cmd: String.raw`C:\Windows\System32\SystemPropertiesProtection.exe`, args: [] },
    ]);
  });

  it('false si el programa no existe o no se pudo lanzar', async () => {
    const sin = new PlataformaWindows(
      async () => ({ codigo: 0, stdout: '', stderr: '' }),
      undefined,
      { entorno: ENTORNO, existeRuta: () => false, lanzarGui: async () => undefined },
    );
    expect(await sin.abrirProteccionSistema()).toBe(false);
    const roto = new PlataformaWindows(
      async () => ({ codigo: 0, stdout: '', stderr: '' }),
      undefined,
      {
        entorno: ENTORNO,
        existeRuta: () => true,
        lanzarGui: async () => {
          throw new Error('no');
        },
      },
    );
    expect(await roto.abrirProteccionSistema()).toBe(false);
  });
});
