import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { sistemaActual } from './sistema';

/**
 * Lo que sustituye a Windows Sandbox en Linux y macOS: programas de máquinas virtuales. Solo se
 * miran rutas conocidas (no se ejecuta nada para detectarlos), se abren con su ruta absoluta y para
 * instalarlos se da el sitio oficial y, si el proyecto lo publica igual en todas las
 * distribuciones, el comando para copiar. WolfCore Dev no los instala.
 */
export const IDS_MAQUINAS_VIRTUALES = [
  'cajas',
  'virtManager',
  'virtualbox',
  'utm',
  'parallels',
  'vmware',
] as const;
export type IdMaquinaVirtual = (typeof IDS_MAQUINAS_VIRTUALES)[number];

export interface ProgramaMaquinaVirtual {
  id: IdMaquinaVirtual;
  nombre: string;
  instalado: boolean;
  /** El más sencillo de cada sistema, para quien no sabe cuál elegir. */
  recomendado: boolean;
  web: string;
  /** Comando para instalarlo, solo para copiar; null si depende de la distribución. */
  comando: string | null;
}

interface Definicion {
  id: IdMaquinaVirtual;
  nombre: string;
  /** Nombre del ejecutable (Linux), identificador de Flatpak o paquete `.app` (macOS). */
  archivos: readonly string[];
  web: string;
  comando: string | null;
}

const VIRTUALBOX = {
  id: 'virtualbox',
  nombre: 'VirtualBox',
  web: 'https://www.virtualbox.org/',
} as const;

const POR_SISTEMA: Partial<Record<NodeJS.Platform, readonly Definicion[]>> = {
  linux: [
    {
      id: 'cajas',
      nombre: 'GNOME Boxes',
      archivos: ['gnome-boxes', 'org.gnome.Boxes'],
      web: 'https://apps.gnome.org/Boxes/',
      comando: 'flatpak install flathub org.gnome.Boxes',
    },
    {
      id: 'virtManager',
      nombre: 'virt-manager (QEMU/KVM)',
      archivos: ['virt-manager', 'org.virt_manager.virt-manager'],
      web: 'https://virt-manager.org/',
      comando: 'flatpak install flathub org.virt_manager.virt-manager',
    },
    { ...VIRTUALBOX, archivos: ['virtualbox', 'VirtualBox'], comando: null },
  ],
  darwin: [
    {
      id: 'utm',
      nombre: 'UTM',
      archivos: ['UTM.app'],
      web: 'https://mac.getutm.app/',
      comando: 'brew install --cask utm',
    },
    { ...VIRTUALBOX, archivos: ['VirtualBox.app'], comando: 'brew install --cask virtualbox' },
    {
      id: 'vmware',
      nombre: 'VMware Fusion',
      archivos: ['VMware Fusion.app'],
      web: 'https://www.vmware.com/products/desktop-hypervisor/workstation-and-fusion',
      comando: null,
    },
    {
      id: 'parallels',
      nombre: 'Parallels Desktop',
      archivos: ['Parallels Desktop.app'],
      web: 'https://www.parallels.com/products/desktop/',
      comando: 'brew install --cask parallels',
    },
  ],
};

export interface DepsMaquinasVirtuales {
  sistema?: NodeJS.Platform;
  inicio?: string;
  existe?: (ruta: string) => boolean;
  lanzar?: (cmd: string, args: string[]) => Promise<void>;
}

const P = path.posix;

function carpetas(sistema: NodeJS.Platform, inicio: string): string[] {
  return sistema === 'darwin'
    ? ['/Applications', P.join(inicio, 'Applications')]
    : [
        '/usr/bin',
        '/usr/local/bin',
        '/snap/bin',
        '/var/lib/flatpak/exports/bin',
        P.join(inicio, '.local/share/flatpak/exports/bin'),
      ];
}

function rutaDe(d: Definicion, sistema: NodeJS.Platform, deps: DepsMaquinasVirtuales) {
  const existe = deps.existe ?? existsSync;
  for (const c of carpetas(sistema, deps.inicio ?? homedir())) {
    for (const a of d.archivos) {
      const r = P.join(c, a);
      if (existe(r)) return r;
    }
  }
  return null;
}

/** Programas de este sistema, en orden de recomendación; [] en Windows (tiene Windows Sandbox). */
export function maquinasVirtuales(deps: DepsMaquinasVirtuales = {}): ProgramaMaquinaVirtual[] {
  const sistema = deps.sistema ?? sistemaActual();
  return (POR_SISTEMA[sistema] ?? []).map((d, i) => ({
    id: d.id,
    nombre: d.nombre,
    instalado: rutaDe(d, sistema, deps) !== null,
    recomendado: i === 0,
    web: d.web,
    comando: d.comando,
  }));
}

/** Abre un programa de la lista. El id es cerrado: de la ventana nunca llega una ruta. */
export async function abrirMaquinaVirtual(
  id: IdMaquinaVirtual,
  deps: DepsMaquinasVirtuales = {},
): Promise<void> {
  const sistema = deps.sistema ?? sistemaActual();
  const d = (POR_SISTEMA[sistema] ?? []).find((x) => x.id === id);
  const ruta = d ? rutaDe(d, sistema, deps) : null;
  if (!ruta) throw new ErrorWolf('sandbox.no_disponible', 'Ese programa no está instalado aquí.');
  const lanzar = deps.lanzar ?? lanzarSuelto;
  await (sistema === 'darwin' ? lanzar('/usr/bin/open', ['-a', ruta]) : lanzar(ruta, []));
}

/** Suelto de WolfCore Dev (sigue abierto al cerrarlo) y sin sus salidas. */
function lanzarSuelto(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { detached: true, stdio: 'ignore', cwd: homedir() });
    p.once('error', reject);
    p.once('spawn', () => {
      p.unref();
      resolve();
    });
  });
}
