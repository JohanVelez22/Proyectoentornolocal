/**
 * Almacén en disco de los certificados reales de Let's Encrypt (ACME) y de la clave de la cuenta.
 * Vive en la carpeta de datos (`tls/acme/`), aparte de la CA local de WolfCore Dev. La clave
 * privada de cada certificado se escribe con permisos restringidos y NUNCA se registra ni sale del
 * equipo. Separa el disco del protocolo (`acme.ts`), para poder probar cada parte por su lado.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { protegerCarpetaPrivada } from '../plataforma/protegerCarpeta';
import type { Rutas } from '../rutas';
import type { CertificadoAcme } from './acme';

// El endurecimiento de la ACL (icacls en Windows) vive en la capa Plataforma, que es donde se
// permite detectar el sistema y nombrar el ejecutable; aquí solo se usa.
export { comandoProteccionWindows } from '../plataforma/protegerCarpeta';

/** Cuántos días antes de caducar conviene renovar (Let's Encrypt dura 90). */
export const DIAS_RENOVAR = 30;

export interface CertificadoGuardado {
  /** Identificador en disco (el dominio base, sin `*.`). */
  id: string;
  dominios: string[];
  emitido: Date;
  caducidad: Date;
  /** Días que faltan para caducar (negativo si ya caducó). */
  diasRestantes: number;
  /** true si conviene renovarlo ya (dentro de la ventana o caducado). */
  renovar: boolean;
}

interface MetaDisco {
  dominios: string[];
  emitido: string;
  caducidad: string;
}

export interface DepsAlmacenAcme {
  rutas: Pick<Rutas, 'acmeDir' | 'acmeCuenta' | 'acmeCert' | 'acmeKey' | 'acmeMeta'>;
  ahora?: () => Date;
  /** Restringe la ACL de la carpeta (Windows). Inyectable para pruebas; por defecto, icacls. */
  proteger?: (dir: string) => Promise<void>;
}

const DIA_MS = 86_400_000;

/**
 * Identificador de carpeta para un dominio: el primero de la lista, en minúsculas y sin el `*.`
 * del comodín. Solo letras, dígitos, punto y guion; nunca separadores de ruta.
 */
export function idDeDominios(dominios: readonly string[]): string {
  const base = (dominios[0] ?? '').toLowerCase().replace(/^\*\./, '');
  const limpio = base.replace(/[^a-z0-9.-]/g, '');
  if (!limpio || limpio.includes('..') || limpio.startsWith('.') || limpio.startsWith('-'))
    throw new Error(`Dominio no apto como identificador: "${dominios[0] ?? ''}".`);
  return limpio;
}

export class AlmacenAcme {
  private readonly rutas: DepsAlmacenAcme['rutas'];
  private readonly ahora: () => Date;
  private readonly proteger: (dir: string) => Promise<void>;

  constructor(d: DepsAlmacenAcme) {
    this.rutas = d.rutas;
    this.ahora = d.ahora ?? (() => new Date());
    this.proteger = d.proteger ?? protegerCarpetaPrivada;
  }

  /** Crea la carpeta del almacén (si no existe) y restringe sus permisos. */
  private async asegurarDir(): Promise<void> {
    await mkdir(this.rutas.acmeDir(), { recursive: true });
    await this.proteger(this.rutas.acmeDir());
  }

  /** Clave de la cuenta ACME guardada, o `null` si aún no hay. */
  async cargarCuenta(): Promise<string | null> {
    try {
      return await readFile(this.rutas.acmeCuenta(), 'utf8');
    } catch {
      return null;
    }
  }

  async guardarCuenta(pem: string): Promise<void> {
    await this.asegurarDir();
    await writeFile(this.rutas.acmeCuenta(), pem, { encoding: 'utf8', mode: 0o600 });
  }

  /** Guarda un certificado emitido (clave con permisos restringidos) y sus metadatos. Devuelve el id. */
  async guardar(dominios: readonly string[], cert: CertificadoAcme): Promise<string> {
    const id = idDeDominios(dominios);
    await this.asegurarDir();
    const dir = path.dirname(this.rutas.acmeCert(id));
    await mkdir(dir, { recursive: true });
    await writeFile(this.rutas.acmeKey(id), cert.keyPem, { encoding: 'utf8', mode: 0o600 });
    await writeFile(this.rutas.acmeCert(id), cert.certPem, 'utf8');
    const meta: MetaDisco = {
      dominios: [...dominios],
      emitido: this.ahora().toISOString(),
      caducidad: cert.caducidad.toISOString(),
    };
    await writeFile(this.rutas.acmeMeta(id), JSON.stringify(meta, null, 2), 'utf8');
    return id;
  }

  /** Lee el certificado y su clave en PEM (para instalarlo en un servidor), o `null` si no existe. */
  async leer(id: string): Promise<{ certPem: string; keyPem: string } | null> {
    try {
      const [certPem, keyPem] = await Promise.all([
        readFile(this.rutas.acmeCert(id), 'utf8'),
        readFile(this.rutas.acmeKey(id), 'utf8'),
      ]);
      return { certPem, keyPem };
    } catch {
      return null;
    }
  }

  private estadoDesdeMeta(id: string, meta: MetaDisco): CertificadoGuardado {
    const caducidad = new Date(meta.caducidad);
    const diasRestantes = Math.floor((caducidad.getTime() - this.ahora().getTime()) / DIA_MS);
    return {
      id,
      dominios: meta.dominios,
      emitido: new Date(meta.emitido),
      caducidad,
      diasRestantes,
      renovar: diasRestantes <= DIAS_RENOVAR,
    };
  }

  /** Todos los certificados guardados, con sus días restantes; los ilegibles se omiten. */
  async listar(): Promise<CertificadoGuardado[]> {
    let ids: string[] = [];
    try {
      ids = await readdir(this.rutas.acmeDir(), { withFileTypes: true }).then((e) =>
        e.filter((d) => d.isDirectory()).map((d) => d.name),
      );
    } catch {
      return [];
    }
    const res: CertificadoGuardado[] = [];
    for (const id of ids) {
      try {
        const meta = JSON.parse(await readFile(this.rutas.acmeMeta(id), 'utf8')) as MetaDisco;
        if (Array.isArray(meta.dominios) && typeof meta.caducidad === 'string')
          res.push(this.estadoDesdeMeta(id, meta));
      } catch {
        // certificado sin metadatos legibles: se omite de la lista
      }
    }
    res.sort((a, b) => a.diasRestantes - b.diasRestantes);
    return res;
  }

  /** Los que conviene renovar ya (dentro de la ventana o caducados). */
  async porRenovar(): Promise<CertificadoGuardado[]> {
    return (await this.listar()).filter((c) => c.renovar);
  }

  /** Borra un certificado guardado (su carpeta entera). No toca la clave de la cuenta. */
  async borrar(id: string): Promise<void> {
    const limpio = idDeDominios([id]);
    await rm(path.dirname(this.rutas.acmeCert(limpio)), { recursive: true, force: true });
  }

  /** ¿Existe ya un certificado guardado para estos dominios? */
  existe(dominios: readonly string[]): boolean {
    return existsSync(this.rutas.acmeCert(idDeDominios(dominios)));
  }
}
