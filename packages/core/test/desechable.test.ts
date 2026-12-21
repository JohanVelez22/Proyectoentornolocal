import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Desechables, copiarCarpeta, type DepsDesechables } from '../src/sandbox/desechable';
import { buscarImagen, type IdDesechable } from '../src/sandbox/imagenesDesechables';
import { argumentosQemu, ordenInstalarQemu, type PlanQemu } from '../src/sandbox/qemu';

/** Ninguna prueba sale a internet ni abre QEMU: servidores y lanzador son dobles. */
const IMAGEN = Buffer.from('imagen de prueba '.repeat(500));
const HUELLA = createHash('sha256').update(IMAGEN).digest('hex');
const OTRA = 'a'.repeat(64);

const PAGINAS: Record<string, string> = {
  'https://fedoraproject.org/releases.json': JSON.stringify([
    {
      version: '44',
      arch: 'x86_64',
      variant: 'Workstation',
      link: 'https://download.fedoraproject.org/pub/f/Fedora-Workstation-Live-44-1.7.x86_64.iso',
      sha256: OTRA,
      size: '5',
    },
    {
      version: '45',
      arch: 'x86_64',
      variant: 'Workstation',
      link: 'https://download.fedoraproject.org/pub/f/Fedora-Workstation-Live-45-1.4.x86_64.iso',
      sha256: HUELLA,
      size: String(IMAGEN.length),
    },
    {
      version: '46 Beta',
      arch: 'x86_64',
      variant: 'Workstation',
      link: 'https://download.fedoraproject.org/pub/f/Fedora-Workstation-Live-46.x86_64.iso',
      sha256: OTRA,
    },
    {
      version: '45',
      arch: 'aarch64',
      variant: 'Workstation',
      link: 'https://mirror.ejemplo.com/Fedora-Workstation-Live-45-1.4.aarch64.iso',
      sha256: OTRA,
    },
  ]),
  'https://releases.ubuntu.com/':
    '<a href="24.04.5/"><a href="25.10/"><a href="26.04/"><a href="26.04.1/"><a href="26.10/">',
  'https://releases.ubuntu.com/26.04.1/SHA256SUMS': `${OTRA} *ubuntu-26.04-desktop-amd64.iso\n${HUELLA} *ubuntu-26.04.1-desktop-amd64.iso\n${OTRA} *ubuntu-26.04.1-live-server-amd64.iso\n`,
  'https://cdimage.ubuntu.com/releases/26.04.1/release/SHA256SUMS': `${HUELLA} *ubuntu-26.04.1-desktop-arm64.iso\n${OTRA} *ubuntu-26.04.1-preinstalled-desktop-arm64+raspi.img.xz\n`,
  'https://cdimage.debian.org/debian-cd/current-live/amd64/iso-hybrid/SHA256SUMS': `${HUELLA}  debian-live-13.8.0-amd64-gnome.iso\n${OTRA}  debian-live-13.8.0-amd64-gnome.iso.log\n`,
  'https://geo.mirror.pkgbuild.com/iso/latest/sha256sums.txt': `${HUELLA}  archlinux-2026.12.01-x86_64.iso\n${HUELLA}  archlinux-x86_64.iso\n`,
};

interface Servidor {
  f: typeof fetch;
  rangos: string[];
}

/** `corteEn`: la primera descarga se corta ahí. `contenido`: lo que sirve el espejo. */
function servidor(o: { corteEn?: number; contenido?: Buffer } = {}): Servidor {
  const contenido = o.contenido ?? IMAGEN;
  const rangos: string[] = [];
  let cortes = o.corteEn === undefined ? 0 : 1;
  const f = vi.fn(async (entrada: unknown, init?: RequestInit) => {
    const url = String(entrada);
    const pagina = PAGINAS[url];
    if (pagina !== undefined) return new Response(pagina);
    if (!url.endsWith('.iso')) return new Response(null, { status: 404 });
    if (init?.method === 'HEAD') {
      return new Response(null, { headers: { 'content-length': String(contenido.length) } });
    }
    const rango = new Headers(init?.headers).get('range') ?? '';
    rangos.push(rango);
    const desde = Number(/^bytes=(\d+)-/.exec(rango)?.[1] ?? 0);
    const hasta = cortes-- > 0 ? o.corteEn! : contenido.length;
    return new Response(new Uint8Array(contenido.subarray(desde, hasta)), {
      status: desde > 0 ? 206 : 200,
      headers: {
        'content-length': String(contenido.length - desde),
        ...(desde > 0
          ? { 'content-range': `bytes ${desde}-${contenido.length - 1}/${contenido.length}` }
          : {}),
      },
    });
  });
  return { f: f as unknown as typeof fetch, rangos };
}

let base: string;
beforeEach(() => {
  base = mkdtempSync(path.join(tmpdir(), 'wc-desechable-'));
});
afterEach(() => rmSync(base, { recursive: true, force: true }));

const EN_LINUX = new Set(['/usr/bin/qemu-system-x86_64', '/dev/kvm']);

function crear(o: Partial<DepsDesechables> = {}): Desechables {
  return new Desechables({
    carpeta: path.join(base, 'maquinas'),
    temporal: path.join(base, 'run'),
    emitir: () => undefined,
    sistema: 'linux',
    arquitectura: 'x64',
    memoriaBytes: 16 * 1024 ** 3,
    nucleos: 8,
    f: servidor().f,
    espejo: async (u) => u.startsWith('https://'),
    leerTexto: async (r) => (r === '/proc/cpuinfo' ? 'flags\t\t: fpu vmx sse\n' : 'ID=ubuntu\n'),
    accesible: async (r) => EN_LINUX.has(r),
    libreBytes: async () => 100 * 1024 ** 3,
    esperaAperturaMs: 20,
    esperaReintentoMs: 0,
    ...o,
  });
}

describe('imágenes oficiales', () => {
  it.each<[IdDesechable, string, string]>([
    ['fedora', '45', 'Fedora-Workstation-Live-45-1.4.x86_64.iso'],
    ['ubuntu', '26.04.1', 'ubuntu-26.04.1-desktop-amd64.iso'],
    ['debian', '13.8.0', 'debian-live-13.8.0-amd64-gnome.iso'],
    ['arch', '2026.12.01', 'archlinux-2026.12.01-x86_64.iso'],
  ])('%s: la versión vigente con su huella', async (id, version, archivo) => {
    const i = await buscarImagen(id, 'x64', servidor().f);
    expect(i).toMatchObject({ id, version, archivo, sha256: HUELLA });
    expect(i.url.endsWith(archivo)).toBe(true);
  });

  it('en ARM Ubuntu tiene la suya, y Debian y Arch no ofrecen ninguna', async () => {
    const u = await buscarImagen('ubuntu', 'arm64', servidor().f);
    expect(u.archivo).toBe('ubuntu-26.04.1-desktop-arm64.iso');
    for (const id of ['debian', 'arch'] as const) {
      await expect(buscarImagen(id, 'arm64', servidor().f)).rejects.toMatchObject({
        codigo: 'catalogo.sin_huella',
      });
    }
  });

  it('un enlace de Fedora a otro servidor no vale', async () => {
    await expect(buscarImagen('fedora', 'arm64', servidor().f)).rejects.toMatchObject({
      codigo: 'catalogo.sin_huella',
    });
  });
});

describe('qué cumple el equipo', () => {
  it('todo en orden', async () => {
    const e = await crear().estado();
    expect(e.virtualizacion.estado).toBe('ok');
    expect(e.programa).toEqual({ estado: 'ok', orden: null, utm: false });
    expect(e.memoria).toEqual({ estado: 'ok', gb: 16 });
    expect(e.maquinas.every((m) => m.disponible && m.descargada === null)).toBe(true);
  });

  it('dice qué falta y cómo arreglarlo', async () => {
    const sinVirtual = crear({ leerTexto: async () => 'flags : fpu sse\n' });
    expect((await sinVirtual.estado()).virtualizacion.motivo).toBe('apagada');
    const sinKvm = await crear({ accesible: async () => false }).estado();
    expect(sinKvm.virtualizacion.motivo).toBe('sin-kvm');
    expect(sinKvm.programa.orden).toBe('sudo apt install qemu-system-x86 qemu-system-gui');
    const sinPermiso = crear({ accesible: async (_r, escribir) => escribir !== true });
    expect((await sinPermiso.estado()).virtualizacion).toMatchObject({
      motivo: 'sin-permiso',
      orden: 'sudo usermod -aG kvm "$USER"',
    });
    expect((await crear({ memoriaBytes: 4 * 1024 ** 3 }).estado()).memoria.estado).toBe('falta');
  });

  it('en Mac mira la virtualización de Apple, QEMU de Homebrew y UTM', async () => {
    const e = await crear({
      sistema: 'darwin',
      arquitectura: 'arm64',
      ejecutar: async () => '1\n',
      accesible: async (r) => r === '/Applications/UTM.app',
    }).estado();
    expect(e.sistema).toBe('mac');
    expect(e.virtualizacion.estado).toBe('ok');
    expect(e.programa).toEqual({ estado: 'falta', orden: 'brew install qemu', utm: true });
    expect(e.maquinas.filter((m) => m.disponible).map((m) => m.id)).toEqual(['fedora', 'ubuntu']);
  });

  it('la orden de instalar QEMU depende de la distribución', () => {
    expect(ordenInstalarQemu('ID=linuxmint\nID_LIKE="ubuntu debian"\n', 'x64')).toContain('apt');
    expect(ordenInstalarQemu('ID=fedora\n', 'x64')).toContain('dnf');
    expect(ordenInstalarQemu('ID=manjaro\nID_LIKE=arch\n', 'x64')).toContain('pacman');
    expect(ordenInstalarQemu('ID="opensuse-leap"\n', 'arm64')).toContain('zypper');
    expect(ordenInstalarQemu('ID=rara\n', 'x64')).toBeNull();
  });
});

describe('descargar', () => {
  it('se comprueba y queda lista, sin restos', async () => {
    const d = crear();
    expect(await d.descargar('fedora')).toBe('lista');
    const m = (await d.estado()).maquinas[0]!;
    expect(m.descargada).toEqual({ version: '45', bytes: IMAGEN.length });
    expect(m.aMedias).toBe(0);
  });

  it('un corte de red sigue donde iba', async () => {
    const s = servidor({ corteEn: 3000 });
    expect(await crear({ f: s.f }).descargar('ubuntu')).toBe('lista');
    expect(s.rangos).toEqual(['', 'bytes=3000-']);
  });

  it('una imagen alterada se descarta', async () => {
    const mala = Buffer.from(IMAGEN);
    mala[10] = 0;
    const d = crear({ f: servidor({ contenido: mala }).f });
    await expect(d.descargar('fedora')).rejects.toMatchObject({
      codigo: 'catalogo.huella_no_coincide',
    });
    expect((await d.estado()).maquinas[0]).toMatchObject({ descargada: null, aMedias: 0 });
  });

  it('sin espacio no se empieza', async () => {
    const d = crear({ libreBytes: async () => 1024 ** 3 });
    await expect(d.descargar('fedora')).rejects.toMatchObject({
      codigo: 'desechable.sin_espacio',
      datos: { necesarios: 3, libres: 1 },
    });
  });

  it('cancelar conserva lo bajado y borrar exige confirmarlo', async () => {
    const d: Desechables = crear({
      f: servidor({ corteEn: 3000 }).f,
      emitir: (p) => d.cancelar(p.id),
    });
    expect(await d.descargar('fedora')).toBe('cancelada');
    expect((await d.estado()).maquinas[0]).toMatchObject({ descargada: null, aMedias: 3000 });
    await expect(d.borrar('fedora', false)).rejects.toMatchObject({
      codigo: 'sandbox.sin_confirmar',
    });
    await d.borrar('fedora', true);
    expect(existsSync(path.join(base, 'maquinas', 'fedora'))).toBe(false);
  });
});

describe('abrir', () => {
  const proceso = () => {
    let cerrar!: (codigo: number | null) => void;
    const fin = new Promise<number | null>((r) => (cerrar = r));
    return { fin, cerrar };
  };

  it('no abre nada si falta un paso', async () => {
    const lanzar = vi.fn();
    const opciones = { red: false, carpeta: null };
    await expect(crear({ lanzar }).abrir('fedora', opciones)).rejects.toMatchObject({
      codigo: 'desechable.no_cumple',
    });
    await crear().descargar('fedora');
    await expect(
      crear({ lanzar, accesible: async () => false }).abrir('fedora', opciones),
    ).rejects.toMatchObject({ codigo: 'desechable.no_cumple' });
    expect(lanzar).not.toHaveBeenCalled();
  });

  it('abre con una copia de la carpeta, y al cerrar no queda nada', async () => {
    const p = proceso();
    const lanzar = vi.fn<NonNullable<DepsDesechables['lanzar']>>(async () => p);
    const d = crear({ lanzar });
    await d.descargar('fedora');
    const proyecto = path.join(base, 'proyecto');
    mkdirSync(path.join(proyecto, 'node_modules'), { recursive: true });
    writeFileSync(path.join(proyecto, 'index.php'), 'hola');
    writeFileSync(path.join(proyecto, 'node_modules', 'x.js'), 'x');
    await d.abrir('fedora', { red: false, carpeta: proyecto });

    const copia = path.join(base, 'run', 'fedora');
    expect(readFileSync(path.join(copia, 'index.php'), 'utf8')).toBe('hola');
    expect(existsSync(path.join(copia, 'node_modules'))).toBe(false);
    const [cmd, args] = lanzar.mock.calls[0]!;
    expect(cmd).toBe('/usr/bin/qemu-system-x86_64');
    expect(args).toContain('-snapshot');
    expect(args.join(' ')).toContain('-nic none');
    expect(args.join(' ')).not.toContain(proyecto);
    expect((await d.estado()).maquinas[0]!.abierta).toBe(true);
    await expect(d.abrir('fedora', { red: false, carpeta: null })).rejects.toMatchObject({
      codigo: 'desechable.ocupada',
    });

    p.cerrar(0);
    await vi.waitFor(async () => expect((await d.estado()).maquinas[0]!.abierta).toBe(false));
    expect(existsSync(copia)).toBe(false);
    expect(existsSync(path.join(proyecto, 'index.php'))).toBe(true);
  });

  it('si QEMU se cierra con error, dice su última línea', async () => {
    const d = crear({
      lanzar: async (_c, _a, registro) => {
        writeFileSync(registro, 'aviso\nqemu: gtk initialization failed\n');
        return { fin: Promise.resolve(1) };
      },
    });
    await d.descargar('fedora');
    await expect(d.abrir('fedora', { red: true, carpeta: null })).rejects.toMatchObject({
      codigo: 'desechable.no_abrio',
      datos: { detalle: 'qemu: gtk initialization failed' },
    });
    expect((await d.estado()).maquinas[0]!.abierta).toBe(false);
  });

  it('una imagen cambiada después de bajarla no se abre', async () => {
    const lanzar = vi.fn();
    const d = crear({ lanzar });
    await d.descargar('fedora');
    const iso = path.join(base, 'maquinas/fedora/Fedora-Workstation-Live-45-1.4.x86_64.iso');
    const otra = Buffer.from(IMAGEN);
    otra[0] = 1;
    await new Promise((r) => setTimeout(r, 20));
    writeFileSync(iso, otra);
    await expect(d.abrir('fedora', { red: false, carpeta: null })).rejects.toMatchObject({
      codigo: 'catalogo.huella_no_coincide',
    });
    expect(lanzar).not.toHaveBeenCalled();
  });

  it('una carpeta mayor que el disco de QEMU se rechaza', async () => {
    const o = path.join(base, 'grande');
    mkdirSync(o);
    writeFileSync(path.join(o, 'a.bin'), Buffer.alloc(3 * 1024 ** 2));
    await expect(copiarCarpeta(o, path.join(base, 'copia'), 1024 ** 2)).rejects.toMatchObject({
      codigo: 'desechable.carpeta_grande',
      datos: { maximo: 1 },
    });
  });
});

describe('argumentos de QEMU', () => {
  const plan: PlanQemu = {
    sistema: 'linux',
    arquitectura: 'x64',
    imagen: '/datos/a, b/x.iso',
    nombre: 'WolfCore Dev - fedora',
    memoriaMb: 4096,
    nucleos: 4,
    red: true,
    carpeta: '/datos/run/fedora',
    firmware: null,
  };

  it('Linux: KVM, desechable, y la carpeta y la imagen en solo lectura', () => {
    const a = argumentosQemu(plan);
    expect(a).toContain('q35,accel=kvm');
    expect(a).toContain('-snapshot');
    expect(a).toContain(
      'file=/datos/a,, b/x.iso,if=none,id=imagen,media=cdrom,readonly=on,format=raw',
    );
    expect(a).toContain('file=fat:ro:/datos/run/fedora,if=none,id=carpeta,readonly=on,format=raw');
    expect(a.slice(a.indexOf('-nic'), a.indexOf('-nic') + 2)).toEqual([
      '-nic',
      'user,model=virtio-net-pci',
    ]);
  });

  it('Mac con Apple Silicon: HVF, máquina virt y firmware UEFI', () => {
    const a = argumentosQemu({
      ...plan,
      sistema: 'mac',
      arquitectura: 'arm64',
      carpeta: null,
      red: false,
      firmware: '/opt/homebrew/share/qemu/edk2-aarch64-code.fd',
    });
    expect(a).toContain('virt,accel=hvf');
    expect(a).toContain('cocoa');
    expect(a).toContain('/opt/homebrew/share/qemu/edk2-aarch64-code.fd');
    expect(a.join(' ')).not.toContain('fat:');
    expect(a.join(' ')).toContain('-nic none');
  });
});
