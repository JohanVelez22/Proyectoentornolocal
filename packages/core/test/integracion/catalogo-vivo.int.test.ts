import { describe, expect, it } from 'vitest';
import type { ServicioInstalable } from '../../src/catalogo/catalogo';
import { huellaFuerte } from '../../src/catalogo/huellas';
import { FUENTES_VERSIONES, validarIndice } from '../../src/catalogo/vivo';

/** GitHub sin clave permite 60 consultas por hora; con `WOLF_GH_TOKEN` (solo para su API) alcanza. */
const pedir: typeof fetch = (u, o) => {
  const token = process.env.WOLF_GH_TOKEN;
  if (!token || new URL(String(u)).hostname !== 'api.github.com') return fetch(u, o);
  const h = new Headers(o?.headers);
  h.set('Authorization', `Bearer ${token}`);
  return fetch(u, { ...o, headers: h });
};

// MySQL, PostgreSQL (EDB), Nginx y Real-ESRGAN no publican sumas: sin huella salvo la lista fija.
const SIN_HUELLA_PUBLICADA = new Set(['mysql', 'postgresql', 'nginx', 'realesrgan']);

/**
 * Lee los índices oficiales reales (solo lectura: nunca descarga binarios). Va aparte porque
 * necesita red y la API de GitHub sin token permite 60 consultas por hora: solo corre con
 * `PEL_INT_RED=1` (p. ej. `PEL_INT_RED=1 npm run test:win`).
 */
describe.skipIf(process.env.PEL_INT_RED !== '1')(
  'catálogo en vivo: índices oficiales reales',
  () => {
    for (const [servicio, fuente] of Object.entries(FUENTES_VERSIONES)) {
      it(`${servicio}: el índice real pasa la validación y la última tiene huella fuerte`, async () => {
        const crudas = await fuente!.listar({ f: pedir, idCatalogo: 'win-x64' });
        const versiones = validarIndice(servicio as ServicioInstalable, crudas);
        expect(versiones.length).toBeGreaterThan(0);
        const conSoporte = versiones.filter((v) => v.soporte !== 'preview' && v.soporte !== 'fin');
        expect(conSoporte.length).toBeGreaterThan(0);
        // Con huella diferida, la suma oficial se pide (y se exige) al instalar.
        if (!SIN_HUELLA_PUBLICADA.has(servicio)) {
          expect(conSoporte.some((v) => huellaFuerte(v.huella) || v.huellaDiferida)).toBe(true);
        }
        // El archivo de las tres más nuevas existe y pesa algo: se pide un byte, no se descarga.
        for (const v of conSoporte.slice(0, 3)) {
          const r = await fetch(v.url, { headers: { Range: 'bytes=0-0' } });
          await r.body?.cancel();
          const peso = Number(
            r.headers.get('content-range')?.split('/')[1] ?? r.headers.get('content-length'),
          );
          expect([v.url, r.status]).toEqual([v.url, r.status === 200 ? 200 : 206]);
          expect(peso, v.url).toBeGreaterThan(50_000);
        }
      }, 120_000);
    }
  },
);
