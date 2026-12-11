import { existsSync } from 'node:fs';
import type { PasoElevado } from './pasosElevadosWin';
import { rutaSistema32 } from './raizSistema';
import {
  decodificarSalidaWsl,
  ejecutarWslReal,
  listarWsl,
  type EjecutarWsl,
  type ResultadoWsl,
} from './wslWin';

/**
 * WSL guiado (G3s): el estado se lee SIN administrador y sin cambiar nada. `wsl.exe` por ruta
 * absoluta de System32; las características de Windows, la virtualización del firmware y el
 * reinicio pendiente salen de una consulta de solo lectura (WMI y registro). Lo que no se pueda
 * leer queda «desconocido»: nunca se afirma lo que no se sabe.
 */
export type TriEstado = 'si' | 'no' | 'desconocido';
export type EjecucionWsl = EjecutarWsl;

export interface RequisitosWsl {
  /** Característica «Plataforma de máquina virtual». */
  maquinaVirtual: TriEstado;
  /** Característica «Subsistema de Windows para Linux». */
  subsistema: TriEstado;
  /** Virtualización activada en el firmware (o ya en uso por el hipervisor de Windows). */
  virtualizacion: TriEstado;
  reinicioPendiente: TriEstado;
  /** Característica «Hyper-V» (no existe en Windows Home): solo informativa, WSL 2 no la necesita. */
  hyperV?: TriEstado;
  /** Característica «Plataforma del hipervisor de Windows»: solo informativa. */
  plataformaHipervisor?: TriEstado;
  /**
   * Usuario por omisión de cada distribución registrada (`DefaultUid` de `HKCU\…\Lxss`, solo
   * lectura): 0 es root, es decir, todavía no se creó el usuario al abrirla por primera vez.
   */
  uidPorDistro?: Record<string, number>;
}

export interface DiagnosticoWsl extends RequisitosWsl {
  lista: ResultadoWsl;
  /** `wsl.exe --status` responde con código 0 (el motor de WSL está instalado y funciona). */
  motor: 'si' | 'no';
}

/** Distribuciones que se ofrecen instalar: lista cerrada (nada que venga de la ventana). */
export const CATALOGO_DISTROS_WSL = [
  'Ubuntu',
  'Ubuntu-24.04',
  'Ubuntu-22.04',
  'Ubuntu-20.04',
  'Debian',
  'kali-linux',
  'openSUSE-Tumbleweed',
  'openSUSE-Leap-15.6',
  'archlinux',
] as const;
export type DistroWslInstalable = (typeof CATALOGO_DISTROS_WSL)[number];

export const esDistroInstalable = (d: unknown): d is DistroWslInstalable =>
  typeof d === 'string' && (CATALOGO_DISTROS_WSL as readonly string[]).includes(d);

/** Solo lectura: WMI (sin módulos) y el registro. Una línea `clave=valor` por dato. */
export const SCRIPT_REQUISITOS_WSL = [
  "$ErrorActionPreference = 'Stop'",
  "function Get-CaractWolf([string]$n) { try { $r = @(([wmisearcher](\"SELECT InstallState FROM Win32_OptionalFeature WHERE Name='\" + $n + \"'\")).Get()); if ($r.Count -eq 0) { 'desconocido' } elseif ([int]$r[0].InstallState -eq 1) { 'si' } else { 'no' } } catch { 'desconocido' } }",
  "function Get-VirtWolf { try { $h = @(([wmisearcher]'SELECT HypervisorPresent FROM Win32_ComputerSystem').Get()); if ($h.Count -gt 0 -and $h[0].HypervisorPresent -eq $true) { return 'si' }; $p = @(([wmisearcher]'SELECT VirtualizationFirmwareEnabled FROM Win32_Processor').Get()); if ($p.Count -eq 0 -or $null -eq $p[0].VirtualizationFirmwareEnabled) { return 'desconocido' }; if ($p[0].VirtualizationFirmwareEnabled -eq $true) { 'si' } else { 'no' } } catch { 'desconocido' } }",
  "function Test-ClaveWolf([string]$r) { try { $k = [Microsoft.Win32.Registry]::LocalMachine.OpenSubKey($r); if ($null -ne $k) { $k.Close(); 'si' } else { 'no' } } catch { 'desconocido' } }",
  "$a = Test-ClaveWolf 'SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Component Based Servicing\\RebootPending'",
  "$b = Test-ClaveWolf 'SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Auto Update\\RebootRequired'",
  "$rb = if ($a -eq 'si' -or $b -eq 'si') { 'si' } elseif ($a -eq 'no' -and $b -eq 'no') { 'no' } else { 'desconocido' }",
  "[Console]::Out.WriteLine('vmp=' + (Get-CaractWolf 'VirtualMachinePlatform'))",
  "[Console]::Out.WriteLine('wsl=' + (Get-CaractWolf 'Microsoft-Windows-Subsystem-Linux'))",
  "[Console]::Out.WriteLine('hv=' + (Get-CaractWolf 'Microsoft-Hyper-V-All'))",
  "[Console]::Out.WriteLine('hvp=' + (Get-CaractWolf 'HypervisorPlatform'))",
  "[Console]::Out.WriteLine('virt=' + (Get-VirtWolf))",
  "[Console]::Out.WriteLine('reinicio=' + $rb)",
  // Usuario por omisión de cada distribución (P3): solo se lee el registro del usuario.
  "try { $lx = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Software\\Microsoft\\Windows\\CurrentVersion\\Lxss'); if ($null -ne $lx) { foreach ($s in $lx.GetSubKeyNames()) { $k = $lx.OpenSubKey($s); if ($null -ne $k) { $n = [string]$k.GetValue('DistributionName'); $u = $k.GetValue('DefaultUid'); $k.Close(); if ($n -match '^[A-Za-z0-9._-]{1,64}$' -and $null -ne $u) { [Console]::Out.WriteLine('uid:' + $n + '=' + ([int64]$u)) } } }; $lx.Close() } } catch { }",
].join('\n');

const tri = (v: string | undefined): TriEstado => (v === 'si' || v === 'no' ? v : 'desconocido');

export function interpretarRequisitos(salida: string): RequisitosWsl {
  const m = new Map<string, string>();
  for (const l of salida.split(/\r?\n/)) {
    const x = /^([a-z]{1,10})=([a-z]{1,12})\s*$/.exec(l.trim());
    if (x) m.set(x[1]!, x[2]!);
  }
  const uids: Record<string, number> = {};
  for (const l of salida.split(/\r?\n/)) {
    const x = /^uid:([A-Za-z0-9._-]{1,64})=(\d{1,10})\s*$/.exec(l.trim());
    if (x) uids[x[1]!] = Number(x[2]);
  }
  return {
    ...(Object.keys(uids).length > 0 ? { uidPorDistro: uids } : {}),
    maquinaVirtual: tri(m.get('vmp')),
    subsistema: tri(m.get('wsl')),
    virtualizacion: tri(m.get('virt')),
    reinicioPendiente: tri(m.get('reinicio')),
    // Solo si la consulta los trajo (una salida cortada no los inventa).
    ...(m.has('hv') ? { hyperV: tri(m.get('hv')) } : {}),
    ...(m.has('hvp') ? { plataformaHipervisor: tri(m.get('hvp')) } : {}),
  };
}

export interface DepsDiagnosticoWsl {
  entorno: NodeJS.ProcessEnv;
  existe?: (ruta: string) => boolean;
  ejecutar?: EjecucionWsl;
  /** Salida de `SCRIPT_REQUISITOS_WSL` (la plataforma la corre con su PowerShell). */
  leer: () => Promise<string>;
}

export async function diagnosticarWsl(d: DepsDiagnosticoWsl): Promise<DiagnosticoWsl> {
  const existe = d.existe ?? existsSync;
  const ejecutar = d.ejecutar ?? ejecutarWslReal;
  const [lista, requisitos] = await Promise.all([
    listarWsl(d.entorno, existe, ejecutar),
    d
      .leer()
      .then(interpretarRequisitos)
      .catch((): RequisitosWsl => ({
        maquinaVirtual: 'desconocido',
        subsistema: 'desconocido',
        virtualizacion: 'desconocido',
        reinicioPendiente: 'desconocido',
      })),
  ]);
  let motor: 'si' | 'no' = 'no';
  if (lista.ruta) {
    try {
      motor = (await ejecutar(lista.ruta, ['--status'])).codigo === 0 ? 'si' : 'no';
    } catch {
      motor = 'no';
    }
  }
  return { lista, motor, ...requisitos };
}

/**
 * Lo que se ofrece instalar: la lista cerrada, y de ella lo que `wsl.exe --list --online` dice que
 * Microsoft ofrece. Si no se puede leer (sin internet, sin wsl.exe), la lista cerrada completa.
 */
export async function distrosEnLinea(
  d: Omit<DepsDiagnosticoWsl, 'leer'>,
): Promise<DistroWslInstalable[]> {
  const todas = [...CATALOGO_DISTROS_WSL];
  const existe = d.existe ?? existsSync;
  const ruta = rutaSistema32(d.entorno, 'wsl.exe');
  if (!existe(ruta)) return todas;
  try {
    const r = await (d.ejecutar ?? ejecutarWslReal)(ruta, ['--list', '--online']);
    if (r.codigo !== 0) return todas;
    const vistas = new Set<string>();
    for (const l of decodificarSalidaWsl(r.salida).split(/\r?\n/)) {
      const m = /^\s*(\S+)\s{2,}\S/.exec(l);
      if (m && esDistroInstalable(m[1])) vistas.add(m[1]);
    }
    const oferta = todas.filter((x) => vistas.has(x));
    return oferta.length > 0 ? oferta : todas;
  } catch {
    return todas;
  }
}

/**
 * Qué se ejecuta elevado para instalar WSL: el motor sin distribución (`null`) o una distribución
 * de la lista cerrada SIN lanzarla (`--no-launch`: la configuración de usuario es interactiva y no
 * se hace desde un proceso oculto; la persona la termina al abrir la distribución).
 */
export function pasosInstalarWsl(distro: string | null): PasoElevado[] {
  if (distro === null) return [{ archivo: 'wsl.exe', args: ['--install', '--no-distribution'] }];
  if (!esDistroInstalable(distro)) throw new Error(`Distribución no permitida: ${String(distro)}`);
  return [{ archivo: 'wsl.exe', args: ['--install', '-d', distro, '--no-launch'] }];
}
