import { describe, expect, it, vi } from 'vitest';
import {
  CATALOGO_DISTROS_WSL,
  SCRIPT_REQUISITOS_WSL,
  diagnosticarWsl,
  distrosEnLinea,
  interpretarRequisitos,
  pasosInstalarWsl,
  type EjecucionWsl,
} from '../src/plataforma/wslGuiadoWin';

// G3s: el estado de WSL se lee sin administrador; las pruebas no ejecutan wsl.exe ni PowerShell.
const utf16 = (t: string): Buffer =>
  Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(t, 'utf16le')]);
const ENTORNO = { SystemRoot: String.raw`D:\Win` } as NodeJS.ProcessEnv;
const LISTA = ['  NAME      STATE   VERSION', '* Ubuntu    Running 2', ''].join('\r\n');
const EN_LINEA = [
  'The following is a list of valid distributions that can be installed.',
  "Install using 'wsl.exe --install <Distro>'.",
  '',
  'NAME                            FRIENDLY NAME',
  'Ubuntu                          Ubuntu',
  'Debian                          Debian GNU/Linux',
  'kali-linux                      Kali Linux Rolling',
  'Mala;calc                       Algo',
  'DistroRara                      No esta en la lista cerrada',
  '',
].join('\r\n');

describe('requisitos de WSL', () => {
  it('interpreta clave=valor y lo raro queda en desconocido', () => {
    expect(interpretarRequisitos('vmp=si\nwsl=no\nvirt=si\nreinicio=no\n')).toEqual({
      maquinaVirtual: 'si',
      subsistema: 'no',
      virtualizacion: 'si',
      reinicioPendiente: 'no',
    });
    // Hyper-V y la plataforma del hipervisor solo salen si la consulta los trajo (en Home no existe Hyper-V).
    expect(interpretarRequisitos('vmp=si\nhv=desconocido\nhvp=no\n')).toMatchObject({
      maquinaVirtual: 'si',
      hyperV: 'desconocido',
      plataformaHipervisor: 'no',
    });
    expect(interpretarRequisitos('vmp=si\n')).not.toHaveProperty('hyperV');
    expect(interpretarRequisitos('vmp=quizas\nzzz=si\n')).toEqual({
      maquinaVirtual: 'desconocido',
      subsistema: 'desconocido',
      virtualizacion: 'desconocido',
      reinicioPendiente: 'desconocido',
    });
    expect(interpretarRequisitos('')).toEqual({
      maquinaVirtual: 'desconocido',
      subsistema: 'desconocido',
      virtualizacion: 'desconocido',
      reinicioPendiente: 'desconocido',
    });
  });

  it('lee el usuario por omisión de cada distribución (uid 0 = root) y descarta lo raro', () => {
    const r = interpretarRequisitos(
      'vmp=si\nuid:Ubuntu=1000\nuid:Debian=0\nuid:Mala;calc=5\nuid:Otra=abc\n',
    );
    expect(r.uidPorDistro).toEqual({ Ubuntu: 1000, Debian: 0 });
    expect(interpretarRequisitos('vmp=si\n')).not.toHaveProperty('uidPorDistro');
    // Solo lectura del registro del usuario, sin escribir nada.
    expect(SCRIPT_REQUISITOS_WSL).toContain('CurrentVersion\\Lxss');
    expect(SCRIPT_REQUISITOS_WSL).toContain("GetValue('DefaultUid')");
    expect(SCRIPT_REQUISITOS_WSL).not.toMatch(/SetValue|CreateSubKey|DeleteSubKey/);
  });

  it('el script solo lee (sin cmdlets que cambien nada, sin elevar ni compilar)', () => {
    expect(SCRIPT_REQUISITOS_WSL).toContain('VirtualMachinePlatform');
    expect(SCRIPT_REQUISITOS_WSL).toContain('Microsoft-Windows-Subsystem-Linux');
    expect(SCRIPT_REQUISITOS_WSL).toContain('VirtualizationFirmwareEnabled');
    expect(SCRIPT_REQUISITOS_WSL).toContain('RebootPending');
    expect(SCRIPT_REQUISITOS_WSL).not.toMatch(
      /\b(Remove|Set|New|Add|Enable|Disable|Start|Stop|Invoke|Install)-|Add-Type|runas/i,
    );
  });
});

describe('diagnóstico de WSL', () => {
  const leer = async (): Promise<string> => 'vmp=si\nwsl=si\nvirt=si\nreinicio=no\n';

  it('sin wsl.exe: no disponible y no pregunta nada a wsl', async () => {
    const ejecutar = vi.fn<EjecucionWsl>();
    const d = await diagnosticarWsl({ entorno: ENTORNO, existe: () => false, ejecutar, leer });
    expect(d.lista.estado).toBe('no-disponible');
    expect(d.motor).toBe('no');
    expect(d.maquinaVirtual).toBe('si');
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('con wsl.exe: --list --verbose y --status por ruta absoluta; el motor responde si --status sale 0', async () => {
    const llamadas: { archivo: string; args: string[] }[] = [];
    const ejecutar: EjecucionWsl = async (archivo, args) => {
      llamadas.push({ archivo, args });
      return { codigo: 0, salida: utf16(args[0] === '--status' ? 'Default Version: 2' : LISTA) };
    };
    const d = await diagnosticarWsl({ entorno: ENTORNO, existe: () => true, ejecutar, leer });
    expect(llamadas.map((l) => l.archivo)).toEqual([
      String.raw`D:\Win\System32\wsl.exe`,
      String.raw`D:\Win\System32\wsl.exe`,
    ]);
    expect(llamadas.map((l) => l.args)).toEqual([['--list', '--verbose'], ['--status']]);
    expect(d.motor).toBe('si');
    expect(d.lista.estado).toBe('listo');
    expect(d.lista.distribuciones[0]!.nombre).toBe('Ubuntu');
  });

  it('--status con error: el motor no responde', async () => {
    const ejecutar: EjecucionWsl = async () => ({ codigo: 1, salida: Buffer.alloc(0) });
    const d = await diagnosticarWsl({ entorno: ENTORNO, existe: () => true, ejecutar, leer });
    expect(d.motor).toBe('no');
    expect(d.lista.estado).toBe('sin-distribuciones');
  });

  it('si la lectura de requisitos falla, todo desconocido (nunca se inventa)', async () => {
    const ejecutar: EjecucionWsl = async () => ({ codigo: 0, salida: utf16(LISTA) });
    const d = await diagnosticarWsl({
      entorno: ENTORNO,
      existe: () => true,
      ejecutar,
      leer: async () => {
        throw new Error('no');
      },
    });
    expect([d.maquinaVirtual, d.subsistema, d.virtualizacion, d.reinicioPendiente]).toEqual([
      'desconocido',
      'desconocido',
      'desconocido',
      'desconocido',
    ]);
  });
});

describe('distribuciones en línea y pasos de instalación', () => {
  it('la oferta es la lista cerrada, y de ella solo lo que Microsoft ofrece', async () => {
    const ejecutar: EjecucionWsl = async () => ({ codigo: 0, salida: utf16(EN_LINEA) });
    const r = await distrosEnLinea({ entorno: ENTORNO, existe: () => true, ejecutar });
    expect(r).toEqual(['Ubuntu', 'Debian', 'kali-linux']);
  });

  it('si no se puede leer la lista en línea, se ofrece la lista cerrada completa', async () => {
    const falla: EjecucionWsl = async () => ({ codigo: 1, salida: Buffer.alloc(0) });
    expect(await distrosEnLinea({ entorno: ENTORNO, existe: () => true, ejecutar: falla })).toEqual(
      [...CATALOGO_DISTROS_WSL],
    );
    expect(
      await distrosEnLinea({ entorno: ENTORNO, existe: () => false, ejecutar: falla }),
    ).toEqual([...CATALOGO_DISTROS_WSL]);
  });

  it('pasos: motor sin distribución o una distribución de la lista cerrada, sin lanzarla', () => {
    expect(pasosInstalarWsl(null)).toEqual([
      { archivo: 'wsl.exe', args: ['--install', '--no-distribution'] },
    ]);
    expect(pasosInstalarWsl('Ubuntu')).toEqual([
      { archivo: 'wsl.exe', args: ['--install', '-d', 'Ubuntu', '--no-launch'] },
    ]);
    for (const mala of ['calc', 'Ubuntu;calc', '', 'ubuntu', '-d', '../x']) {
      expect(() => pasosInstalarWsl(mala), mala).toThrow();
    }
    for (const d of CATALOGO_DISTROS_WSL) expect(() => pasosInstalarWsl(d)).not.toThrow();
  });
});
