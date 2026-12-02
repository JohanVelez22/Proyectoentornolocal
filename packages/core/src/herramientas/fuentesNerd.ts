import { readdir } from 'node:fs/promises';
import path from 'node:path';
import type { VersionDisponible } from '../catalogo/catalogo';
import {
  claveNerd,
  ESTILOS_NERD,
  FUENTES_NERD,
  VERSION_NERDFONTS,
  type FuenteNerd,
} from '../catalogo/fuentes/nerdfonts';
import { ErrorWolf } from '../errores';
import type { FuenteRegistrada } from '../plataforma/fuentesWin';

/**
 * Selector de Nerd Fonts (G1d). El paquete sale del release oficial con su huella SHA-256 fijada
 * (catálogo `nerdfonts`); de él solo se copian los 4 estilos principales a la carpeta de fuentes
 * del USUARIO (sin administrador) y se registran en HKCU. Quitar toca únicamente lo del usuario
 * (HKCU y su carpeta de fuentes), con confirmación; lo instalado en el sistema (HKLM) solo se
 * detecta y nunca se borra.
 */

export interface EstadoFuenteNerd {
  id: string;
  nombre: string;
  familia: string;
  /** Tamaño de la descarga (zip) en bytes. */
  bytes: number;
  /** false: sus nombres de archivo no se comprobaron; «Quitar» quita también sus variantes Mono/Propo. */
  verificada: boolean;
  /** `usuario`: la puedo quitar; `sistema`: instalada para todos (solo lectura); `no`: no está. */
  instalada: 'usuario' | 'sistema' | 'no';
  /** Archivos de la fuente que hay en la carpeta del usuario. */
  archivos: number;
}

export interface EstadoFuentesNerd {
  version: string;
  fuentes: EstadoFuenteNerd[];
}

export interface DepsFuentesNerd {
  /** Versión del catálogo de esa fuente (con su huella) o null si no se ofrece. */
  version: (clave: string) => Promise<VersionDisponible | null>;
  /** Descarga con huella y deja el paquete extraído; devuelve su carpeta. */
  instalarPaquete: (v: VersionDisponible) => Promise<string>;
  /** Borra el paquete extraído (ya copiado a la carpeta del usuario). */
  borrarPaquete: (clave: string) => Promise<void>;
  /** Carpeta de fuentes del usuario; null si no hay. */
  carpetaUsuario: () => string | null;
  /** Valores de HKCU que apuntan a archivos de la carpeta del usuario. */
  delUsuario: () => Promise<FuenteRegistrada[]>;
  /** Nombres de todas las fuentes instaladas (HKCU, HKLM y carpetas), para detectar las de sistema. */
  todas: () => Promise<string[]>;
  copiarYRegistrar: (carpeta: string, origenes: string[]) => Promise<void>;
  quitar: (carpeta: string, fuentes: FuenteRegistrada[]) => Promise<void>;
}

const porId = (id: unknown): FuenteNerd => {
  const f = typeof id === 'string' ? FUENTES_NERD.find((x) => x.id === id) : undefined;
  if (!f)
    throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: fuente', {
      campo: 'fuente',
    });
  return f;
};

/**
 * ¿Este valor del registro / archivo es de esa fuente? («HackNerdFont-Bold (TrueType)»). En una
 * fuente sin nombres comprobados vale cualquier variante de su raíz («MonaspiceNeNerdFont-Bold»),
 * porque el paquete puede traer otro prefijo que el que dicta su nombre.
 */
export const esDeFuente = (f: FuenteNerd, nombre: string): boolean => {
  const archivo = (nombre.split(/[\\/]/).pop() ?? '').toLowerCase();
  if (archivo.startsWith(`${f.prefijo.toLowerCase()}-`)) return true;
  if (f.verificada !== false) return false;
  const raiz = f.prefijo.replace(/NerdFont$/, '').toLowerCase();
  return archivo.startsWith(raiz) && /nerdfont(mono|propo)?-/.test(archivo);
};

/**
 * Estilos que se instalan de un paquete ya extraído: los de `prefijo` (con su extensión, o la
 * otra si no están); si el paquete no trae ese prefijo (fuentes sin nombres comprobados), el
 * primero que tenga «…NerdFont-Regular» y empiece por la raíz del nombre, y si no, el primero por
 * orden. Nunca los de proporciones «Mono» ni «Propo». null si no hay ninguno.
 */
export function elegirEstilosNerd(
  f: FuenteNerd,
  nombres: readonly string[],
): { prefijo: string; archivos: string[] } | null {
  const hay = new Set(nombres);
  const estilos = (prefijo: string, ext: string): string[] =>
    ESTILOS_NERD.map((e) => `${prefijo}-${e}.${ext}`).filter((n) => hay.has(n));
  const propia = f.extension ?? 'ttf';
  for (const ext of [propia, propia === 'ttf' ? 'otf' : 'ttf']) {
    const a = estilos(f.prefijo, ext);
    if (a.some((n) => n.startsWith(`${f.prefijo}-Regular.`)))
      return { prefijo: f.prefijo, archivos: a };
  }
  const raiz = f.prefijo.replace(/NerdFont$/, '').toLowerCase();
  const candidatos = nombres
    .map((n) => /^(.+NerdFont)-Regular\.(ttf|otf)$/.exec(n))
    .filter((m): m is RegExpExecArray => m !== null)
    .sort((a, b) => {
      const ra = a[1]!.toLowerCase().startsWith(raiz) ? 0 : 1;
      const rb = b[1]!.toLowerCase().startsWith(raiz) ? 0 : 1;
      return ra - rb || a[1]!.length - b[1]!.length || a[1]!.localeCompare(b[1]!);
    });
  const m = candidatos[0];
  return m ? { prefijo: m[1]!, archivos: estilos(m[1]!, m[2]!) } : null;
}

const sinEspacios = (t: string): string => t.toLowerCase().replace(/[\s_-]/g, '');

export class FuentesNerd {
  constructor(private readonly d: DepsFuentesNerd) {}

  async estado(): Promise<EstadoFuentesNerd> {
    const [usuario, todas] = await Promise.all([
      this.d.delUsuario().catch(() => [] as FuenteRegistrada[]),
      this.d.todas().catch(() => [] as string[]),
    ]);
    const compactas = todas.map(sinEspacios);
    return {
      version: VERSION_NERDFONTS,
      fuentes: FUENTES_NERD.map((f) => {
        const mias = usuario.filter((x) => esDeFuente(f, x.archivo));
        const delSistema = compactas.some((n) => n.includes(sinEspacios(f.prefijo)));
        return {
          id: f.id,
          nombre: f.nombre,
          familia: f.familia,
          bytes: f.bytes,
          verificada: f.verificada !== false,
          instalada: mias.length > 0 ? 'usuario' : delSistema ? 'sistema' : 'no',
          archivos: mias.length,
        };
      }),
    };
  }

  /** Descarga (con huella), copia los estilos principales y registra la fuente para el usuario. */
  async instalar(id: unknown): Promise<void> {
    const f = porId(id);
    const carpeta = this.d.carpetaUsuario();
    if (!carpeta) {
      throw new ErrorWolf('herramientas.fuente_fallo', 'No se encontró la carpeta de fuentes.');
    }
    const v = await this.d.version(claveNerd(f.id));
    if (!v) {
      throw new ErrorWolf(
        'catalogo.version_no_encontrada',
        'No se encontró la fuente en el catálogo.',
        {
          servicio: 'nerdfonts',
          version: claveNerd(f.id),
        },
      );
    }
    const paquete = await this.d.instalarPaquete(v);
    try {
      const elegidos = elegirEstilosNerd(f, await readdir(paquete));
      if (!elegidos) {
        throw new ErrorWolf('herramientas.fuente_fallo', 'El paquete no trae la fuente esperada.');
      }
      await this.d.copiarYRegistrar(
        carpeta,
        elegidos.archivos.map((n) => path.join(paquete, n)),
      );
    } finally {
      // El paquete pesa decenas de MB y ya está copiado: no se deja duplicado.
      await this.d.borrarPaquete(v.version).catch(() => undefined);
    }
  }

  /** Quita SOLO las de usuario de esa fuente. Exige confirmación. */
  async quitar(id: unknown, confirmado: unknown): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf('ia.reglas_sin_confirmar', 'Confirme que quiere quitar la fuente.');
    }
    const f = porId(id);
    const carpeta = this.d.carpetaUsuario();
    if (!carpeta) {
      throw new ErrorWolf('herramientas.fuente_fallo', 'No se encontró la carpeta de fuentes.');
    }
    const mias = (await this.d.delUsuario()).filter((x) => esDeFuente(f, x.archivo));
    if (mias.length === 0) {
      throw new ErrorWolf(
        'herramientas.fuente_no_es_tuya',
        'Esa fuente no está instalada para su usuario.',
      );
    }
    await this.d.quitar(carpeta, mias);
  }
}
