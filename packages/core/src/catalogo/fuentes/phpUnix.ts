import { z } from 'zod';
import type { IdCatalogo } from '../../plataforma/tipos';
import type { VersionDisponible } from '../catalogo';
import crudo from '../phpUnix.json' with { type: 'json' };

/**
 * PHP de Linux y macOS. php.net solo publica el código fuente, así que los binarios se compilan en
 * el repositorio público de WolfCore Dev (`.github/workflows/php-unix.yml`) y se publican en su
 * página de versiones; su huella va fijada aquí, dentro de la aplicación.
 */
const Lista = z.object({
  etiqueta: z.string().regex(/^php-unix-\d{1,4}$/),
  paquetes: z.array(
    z.object({
      version: z.string().regex(/^\d\.\d+\.\d+$/),
      id: z.enum(['linux-x64', 'linux-arm64', 'mac-x64', 'mac-arm64']),
      sha256: z.string().regex(/^[0-9a-f]{64}$/),
      bytes: z.number().int().positive(),
    }),
  ),
});
const LISTA = Lista.parse(crudo);

/** Fin de los parches de seguridad de cada rama (php.net/supported-versions). */
const FIN: Record<string, string> = {
  '8.1': '2025-12-31',
  '8.2': '2026-12-31',
  '8.3': '2027-12-31',
  '8.4': '2028-12-31',
  '8.5': '2029-12-31',
};

export function paquetesPhpUnix(id: IdCatalogo, ahora: Date): VersionDisponible[] {
  const hoy = ahora.toISOString().slice(0, 10);
  return LISTA.paquetes
    .filter((p) => p.id === id)
    .map((p) => {
      const rama = p.version.split('.').slice(0, 2).join('.');
      const fin = FIN[rama] ?? null;
      return {
        servicio: 'php',
        version: p.version,
        rama,
        url: `https://github.com/lacuevadezenpas/WolfCore-Dev/releases/download/${LISTA.etiqueta}/php-${p.version}-${p.id}.tar.gz`,
        sha256: p.sha256,
        huella: { algoritmo: 'sha256', valor: p.sha256 },
        formato: 'tgz',
        ejecutable: 'php-fpm',
        soporte: fin !== null && fin < hoy ? 'fin' : 'actual',
        finSoporte: fin,
        origen: 'fija',
        bytes: p.bytes,
      };
    });
}
