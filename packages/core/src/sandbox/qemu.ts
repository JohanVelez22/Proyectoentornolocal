import type { ArquitecturaDesechable } from './imagenesDesechables';

/** Lo que se le dice a QEMU para abrir una máquina desechable, y cómo se instala (sin efectos). */
export interface PlanQemu {
  sistema: 'linux' | 'mac';
  arquitectura: ArquitecturaDesechable;
  imagen: string;
  nombre: string;
  memoriaMb: number;
  nucleos: number;
  red: boolean;
  /** Copia de la carpeta elegida, que la máquina ve como una memoria USB de solo lectura. */
  carpeta: string | null;
  /** Firmware UEFI, solo en ARM. */
  firmware: string | null;
  /** Sin ventana, para las pruebas automáticas. */
  pantalla?: 'none';
}

/** Una coma separa opciones en QEMU: dentro de una ruta se escribe doble. */
const escapar = (ruta: string): string => ruta.replaceAll(',', ',,');

export function argumentosQemu(p: PlanQemu): string[] {
  const mac = p.sistema === 'mac';
  const arm = p.arquitectura === 'arm64';
  const lector = arm ? 'usb-storage,bus=usb.0' : 'ide-cd';
  const args = [
    ['-name', p.nombre],
    ['-machine', `${arm ? 'virt' : 'q35'},accel=${mac ? 'hvf' : 'kvm'}`],
    ['-cpu', 'host'],
    ['-m', String(p.memoriaMb)],
    ['-smp', String(p.nucleos)],
    // Nada de lo que se escriba dentro llega al disco.
    ['-snapshot'],
    ['-display', p.pantalla ?? (mac ? 'cocoa' : 'gtk')],
    arm ? ['-device', 'virtio-gpu-pci'] : ['-vga', 'virtio'],
    ['-device', 'qemu-xhci,id=usb'],
    ['-device', 'usb-tablet,bus=usb.0'],
    ['-drive', `file=${escapar(p.imagen)},if=none,id=imagen,media=cdrom,readonly=on,format=raw`],
    ['-device', `${lector},drive=imagen,bootindex=0`],
    ['-nic', p.red ? 'user,model=virtio-net-pci' : 'none'],
  ];
  if (arm) args.push(['-device', 'usb-kbd,bus=usb.0']);
  if (arm && p.firmware) args.push(['-bios', p.firmware]);
  if (p.carpeta) {
    args.push(
      ['-drive', `file=fat:ro:${escapar(p.carpeta)},if=none,id=carpeta,readonly=on,format=raw`],
      ['-device', 'usb-storage,drive=carpeta,bus=usb.0,removable=on'],
    );
  }
  return args.flat();
}

/** Dónde dejan el firmware UEFI de ARM Homebrew y las distribuciones. */
export const FIRMWARE_ARM = [
  '/opt/homebrew/share/qemu/edk2-aarch64-code.fd',
  '/usr/share/qemu-efi-aarch64/QEMU_EFI.fd',
  '/usr/share/edk2/aarch64/QEMU_EFI.fd',
  '/usr/share/qemu/edk2-aarch64-code.fd',
] as const;

/** Orden para instalar QEMU en esta distribución, según `/etc/os-release`; null si no se sabe. */
export function ordenInstalarQemu(osRelease: string, arq: ArquitecturaDesechable): string | null {
  const valor = (k: string): string =>
    new RegExp(`^${k}="?([^"\\n]*)"?$`, 'm').exec(osRelease)?.[1] ?? '';
  const familia = ` ${valor('ID')} ${valor('ID_LIKE')} `.toLowerCase();
  const arm = arq === 'arm64';
  if (/ (debian|ubuntu) /.test(familia)) {
    return arm
      ? 'sudo apt install qemu-system-arm qemu-system-gui qemu-efi-aarch64'
      : 'sudo apt install qemu-system-x86 qemu-system-gui';
  }
  if (/ (fedora|rhel|centos) /.test(familia)) {
    return arm
      ? 'sudo dnf install qemu-system-aarch64 qemu-ui-gtk edk2-aarch64'
      : 'sudo dnf install qemu-system-x86 qemu-ui-gtk';
  }
  if (/ arch /.test(familia)) return 'sudo pacman -S qemu-desktop';
  if (/suse/.test(familia)) {
    return arm
      ? 'sudo zypper install qemu-arm qemu-ui-gtk qemu-uefi-aarch64'
      : 'sudo zypper install qemu-x86 qemu-ui-gtk';
  }
  return null;
}
