import { leerAcotado, pedirConSaltos } from '../catalogo/red';
import { ErrorWolf } from '../errores';

/**
 * Imágenes oficiales de las máquinas desechables de Linux y macOS. La versión, el enlace y la
 * huella SHA-256 se leen cada vez del servidor oficial de cada distribución (https, solo esos
 * hosts); sin huella oficial no hay enlace. La imagen en sí puede llegar de un espejo: si no
 * coincide con la huella, no se guarda.
 */
export const IDS_DESECHABLES = ['fedora', 'ubuntu', 'debian', 'arch'] as const;
export type IdDesechable = (typeof IDS_DESECHABLES)[number];
export type ArquitecturaDesechable = 'x64' | 'arm64';

export interface ImagenDesechable {
  id: IdDesechable;
  version: string;
  url: string;
  archivo: string;
  sha256: string;
  /** Tamaño oficial; null si el servidor no lo dice. */
  bytes: number | null;
}

/** Qué distribuciones publican una imagen que arranca sin instalar para cada procesador. */
const CON_IMAGEN: Record<ArquitecturaDesechable, readonly IdDesechable[]> = {
  x64: ['fedora', 'ubuntu', 'debian', 'arch'],
  arm64: ['fedora', 'ubuntu'],
};
export const hayImagen = (id: IdDesechable, arq: ArquitecturaDesechable): boolean =>
  CON_IMAGEN[arq].includes(id);

const HOSTS = [
  'fedoraproject.org',
  'releases.ubuntu.com',
  'cdimage.ubuntu.com',
  'cdimage.debian.org',
  'geo.mirror.pkgbuild.com',
];

const oficial = (u: string): boolean => {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' && x.port === '' && HOSTS.includes(x.hostname);
  } catch {
    return false;
  }
};

async function leer(f: typeof fetch, url: string): Promise<string> {
  const res = await pedirConSaltos(f, url, { signal: AbortSignal.timeout(20_000) }, oficial);
  if (!res.ok) {
    await res.body?.cancel().catch(() => undefined);
    throw new Error(`El servidor oficial respondió HTTP ${res.status}`);
  }
  return leerAcotado(res);
}

/** «26.04.1» > «26.04»: compara por números. */
function comparar(a: string, b: string): number {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/** Líneas «<sha256>  [*]archivo» de un SHA256SUMS. */
function leerSumas(texto: string): { sha256: string; archivo: string }[] {
  return [...texto.matchAll(/^([0-9a-f]{64})\s+\*?([\w.+-]+)\r?$/gm)].map((m) => ({
    sha256: m[1]!,
    archivo: m[2]!,
  }));
}

type Hallada = Omit<ImagenDesechable, 'id' | 'bytes'> & { bytes?: number };

function deSumas(texto: string, patron: RegExp, carpeta: string): Hallada | null {
  const hallada = leerSumas(texto)
    .flatMap((s) => {
      const version = patron.exec(s.archivo)?.[1];
      return version ? [{ ...s, version, url: `${carpeta}${s.archivo}` }] : [];
    })
    .sort((a, b) => comparar(b.version, a.version))[0];
  return hallada ?? null;
}

const FUENTES: Record<
  IdDesechable,
  (f: typeof fetch, arq: ArquitecturaDesechable) => Promise<Hallada | null>
> = {
  async fedora(f, arq) {
    const datos: unknown = JSON.parse(await leer(f, 'https://fedoraproject.org/releases.json'));
    if (!Array.isArray(datos)) return null;
    const nombre = arq === 'arm64' ? 'aarch64' : 'x86_64';
    const halladas = datos.flatMap((x: Record<string, unknown>): Hallada[] => {
      const url = String(x.link ?? '');
      const sha256 = String(x.sha256 ?? '');
      const version = String(x.version ?? '');
      const archivo = url.split('/').pop() ?? '';
      return x.variant === 'Workstation' &&
        x.arch === nombre &&
        /^\d+$/.test(version) &&
        /^https:\/\/download\.fedoraproject\.org\/[\w./+-]+\.iso$/.test(url) &&
        /^Fedora-Workstation-Live-[\w.-]+\.iso$/.test(archivo) &&
        /^[0-9a-f]{64}$/.test(sha256)
        ? [{ version, url, archivo, sha256, bytes: Number(x.size) || undefined }]
        : [];
    });
    return halladas.sort((a, b) => comparar(b.version, a.version))[0] ?? null;
  },
  async ubuntu(f, arq) {
    // Solo las de soporte largo (abril de año par).
    const indice = await leer(f, 'https://releases.ubuntu.com/');
    const version = [...indice.matchAll(/href="((\d{2})\.04(?:\.\d+)*)\/"/g)]
      .filter((m) => Number(m[2]) % 2 === 0)
      .map((m) => m[1]!)
      .sort((a, b) => comparar(b, a))[0];
    if (!version) return null;
    const arm = arq === 'arm64';
    const carpeta = arm
      ? `https://cdimage.ubuntu.com/releases/${version}/release/`
      : `https://releases.ubuntu.com/${version}/`;
    const patron = arm
      ? /^ubuntu-(\d+\.\d+(?:\.\d+)*)-desktop-arm64\.iso$/
      : /^ubuntu-(\d+\.\d+(?:\.\d+)*)-desktop-amd64\.iso$/;
    return deSumas(await leer(f, `${carpeta}SHA256SUMS`), patron, carpeta);
  },
  async debian(f) {
    const carpeta = 'https://cdimage.debian.org/debian-cd/current-live/amd64/iso-hybrid/';
    const patron = /^debian-live-(\d+\.\d+(?:\.\d+)*)-amd64-gnome\.iso$/;
    return deSumas(await leer(f, `${carpeta}SHA256SUMS`), patron, carpeta);
  },
  async arch(f) {
    const carpeta = 'https://geo.mirror.pkgbuild.com/iso/latest/';
    const patron = /^archlinux-(\d{4}\.\d{2}\.\d{2})-x86_64\.iso$/;
    return deSumas(await leer(f, `${carpeta}sha256sums.txt`), patron, carpeta);
  },
};

/** La imagen vigente de una distribución, con su huella oficial. */
export async function buscarImagen(
  id: IdDesechable,
  arq: ArquitecturaDesechable,
  f: typeof fetch = fetch,
): Promise<ImagenDesechable> {
  const h = hayImagen(id, arq) ? await FUENTES[id](f, arq) : null;
  if (!h) {
    throw new ErrorWolf('catalogo.sin_huella', 'No hay una imagen oficial con su huella.', {
      servicio: id,
      version: arq,
    });
  }
  return {
    id,
    version: h.version,
    url: h.url,
    archivo: h.archivo,
    sha256: h.sha256,
    bytes: h.bytes ?? null,
  };
}
