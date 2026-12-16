import { z } from 'zod';
import type { SoporteVersion, VersionDisponible } from '../catalogo';
import { urlOficial } from '../comun';
import { normalizarHuella } from '../huellas';
import { IndiceMalformado, leerIndiceJson, type FuenteVersiones } from './tipos';

export const PHP_RELEASES_URL = 'https://windows.php.net/downloads/releases/releases.json';
const PHP_BASE = 'https://windows.php.net/downloads/releases/';
const VARIANTES_PHP = ['nts-vs17-x64', 'nts-vs16-x64'] as const;

const ZipPhpSchema = z.object({ zip: z.object({ path: z.string(), sha256: z.string() }) });

function ramaValida(rama: string): boolean {
  const m = /^(\d+)\.(\d+)$/.exec(rama);
  if (!m) return false;
  const mayor = Number(m[1]);
  const menor = Number(m[2]);
  return mayor > 8 || (mayor === 8 && menor >= 1);
}

function comparar(a: string, b: string): number {
  const [am = 0, an = 0] = a.split('.').map(Number);
  const [bm = 0, bn = 0] = b.split('.').map(Number);
  return bm - am || bn - an;
}

/**
 * Ramas 8.1+ de `releases.json` con su zip NTS x64 (prefiere VS17) y su SHA-256. Es la lógica de
 * siempre de `listarVersiones('php')`.
 */
export function versionesDeReleasesPhp(
  json: unknown,
): { version: string; rama: string; url: string; sha256: string }[] {
  const datos = z.record(z.string(), z.record(z.string(), z.unknown())).parse(json);
  const salida: { version: string; rama: string; url: string; sha256: string }[] = [];
  for (const rama of Object.keys(datos).filter(ramaValida).sort(comparar)) {
    const entrada = datos[rama];
    if (!entrada || typeof entrada.version !== 'string') continue;
    for (const variante of VARIANTES_PHP) {
      const zip = ZipPhpSchema.safeParse(entrada[variante]);
      if (!zip.success) continue;
      const url = PHP_BASE + zip.data.zip.path;
      if (!urlOficial(url)) continue;
      salida.push({ version: entrada.version, rama, url, sha256: zip.data.zip.sha256 });
      break;
    }
  }
  return salida;
}

/**
 * Fin del soporte de seguridad de una rama 8.x: desde 8.1, el 31 de diciembre del cuarto año
 * (8.1 → 2025, 8.4 → 2028). Para otras ramas no se sabe.
 */
export function finSoportePhp(rama: string): string | null {
  const m = /^8\.(\d+)$/.exec(rama);
  return m ? `${2024 + Number(m[1])}-12-31` : null;
}

/**
 * Ramas antiguas sin soporte (solo con «Mostrar versiones antiguas»): compilaciones x64 NTS y TS
 * con el SHA-256 copiado del `sha256sum.txt` oficial de windows.php.net
 * (https://downloads.php.net/~windows/releases/sha256sum.txt, consultado el 2026-12-02); nunca
 * calculado descargando. El zip vive en `releases/archives/`. PHP 5.6 no entra: sus zips solo
 * figuran en `archives/` sin SHA-256 publicado (el `sha1sum.txt` de esa carpeta ni siquiera los
 * lista).
 * - NTS (`7.4.33`): la que usa WolfCore Dev (FastCGI con `php-cgi.exe`).
 * - TS (`7.4.33-ts`): para quien necesite el módulo de Apache; va en la misma carpeta de la rama,
 *   así que instalar una reemplaza a la otra.
 * Las dos piden Visual C++ 2015–2022 (VC15, x64).
 */
export const PHP_ANTIGUAS: readonly {
  version: string;
  rama: string;
  archivo: string;
  sha256: string;
  finSoporte: string;
}[] = [
  {
    version: '7.4.33',
    rama: '7.4',
    archivo: 'php-7.4.33-nts-Win32-vc15-x64.zip',
    sha256: '14ae3250d4447c8ccfc4c45a70d90adfbcd61e728d85f0be56a7ddf8f9c8aace',
    finSoporte: '2022-11-28',
  },
  {
    version: '7.4.33-ts',
    rama: '7.4',
    archivo: 'php-7.4.33-Win32-vc15-x64.zip',
    sha256: 'cdbb85b45f38f282f05764ca08648b5f92db99c75b2fb3848eb4a559f6553b48',
    finSoporte: '2022-11-28',
  },
];
const PHP_ARCHIVO = `${PHP_BASE}archives/`;

/** Compilación TS (thread safe) de PHP: su versión lleva el sufijo `-ts`. */
export function esCompilacionTsPhp(version: string): boolean {
  return /^\d+\.\d+\.\d+-ts$/.test(version);
}

/** Versiones antiguas de PHP de la lista anterior, como entradas del índice (soporte «fin»). */
export function versionesAntiguasPhp(): VersionDisponible[] {
  return PHP_ANTIGUAS.map((a) => ({
    servicio: 'php',
    version: a.version,
    rama: a.rama,
    url: PHP_ARCHIVO + a.archivo,
    sha256: a.sha256,
    huella: { algoritmo: 'sha256', valor: a.sha256 },
    formato: 'zip',
    soporte: 'fin',
    finSoporte: a.finSoporte,
    origen: 'vivo',
  }));
}

export const fuentePhp: FuenteVersiones = {
  servicio: 'php',
  hostsIndice: ['windows.php.net', 'downloads.php.net'],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    let crudas: ReturnType<typeof versionesDeReleasesPhp>;
    try {
      crudas = versionesDeReleasesPhp(await leerIndiceJson(ctx, PHP_RELEASES_URL));
    } catch (e) {
      if (e instanceof z.ZodError) throw new IndiceMalformado('releases.json con forma rara');
      throw e;
    }
    const hoy = (ctx.ahora ?? new Date()).toISOString().slice(0, 10);
    const ramasVivas = new Set(crudas.map((v) => v.rama));
    const vivas = crudas.map((v): VersionDisponible => {
      const fin = finSoportePhp(v.rama);
      const soporte: SoporteVersion = fin !== null && fin < hoy ? 'fin' : 'actual';
      // La huella se valida después (validarIndice): una mal formada descarta el índice.
      const huella = normalizarHuella('sha256', v.sha256) ?? {
        algoritmo: 'sha256',
        valor: v.sha256,
      };
      return {
        servicio: 'php',
        version: v.version,
        rama: v.rama,
        url: v.url,
        sha256: huella.valor,
        huella,
        formato: 'zip',
        soporte,
        finSoporte: fin,
        origen: 'vivo',
      };
    });
    // Si un día releases.json vuelve a traer una rama antigua, manda lo publicado.
    return [...vivas, ...versionesAntiguasPhp().filter((v) => !ramasVivas.has(v.rama ?? ''))];
  },
};
