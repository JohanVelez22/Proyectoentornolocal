import { z } from 'zod';
import type { ServicioInstalable, SoporteVersion, VersionDisponible } from '../catalogo';
import { claveValida, compararVersionesDesc } from '../comun';
import { BASE_CONDA, interpretarUrlConda, SUBDIR_CONDA } from '../conda';
import { finSoporteNode } from './node';
import { IndiceMalformado, leerIndiceJson, ramaMayorMenor, type FuenteVersiones } from './tipos';

const Archivos = z.array(
  z.object({
    basename: z.string(),
    version: z.string(),
    sha256: z.string().nullable().optional(),
    size: z.number().nullable().optional(),
    labels: z.array(z.string()),
    attrs: z.object({
      subdir: z.string(),
      build: z.string(),
      build_number: z.number().optional(),
      depends: z.array(z.string()).optional(),
    }),
  }),
);
type Archivo = z.infer<typeof Archivos>[number];

export interface OpcionesConda {
  servicio: ServicioInstalable;
  /** Nombre del paquete en conda-forge. */
  paquete: string;
  /** La rama es solo el número mayor (Node, PostgreSQL, Java). */
  ramaMayor?: true;
  /** Ramas más nuevas que siguen vigentes (las demás salen como «sin soporte»). */
  vigentes?: number;
  /** Ramas con soporte largo y su fin (AAAA-MM-DD; null si no se conoce): mandan sobre `vigentes`. */
  lts?: Readonly<Record<string, string | null>>;
  /** Ramas y versiones por rama que se ofrecen. */
  ramas?: number;
  porRama?: number;
  ejecutable?: string;
}

/** Compilaciones que no se ofrecen: las de tarjetas NVIDIA (enormes), las de prueba y otra variante. */
const DESCARTADA = /cuda|rocm|_cp\d+t(_|$)|(^|_)cgo(_|$)|debug/i;

function sirve(a: Archivo, subdir: string, nombre: string): boolean {
  if (a.attrs.subdir !== subdir && a.attrs.subdir !== 'noarch') return false;
  if (!a.labels.includes('main') || !a.basename.endsWith('.conda')) return false;
  if (!/^[0-9a-f]{64}$/.test(a.sha256 ?? '') || !claveValida(a.version)) return false;
  if (/[a-z]/i.test(a.version) || DESCARTADA.test(a.attrs.build)) return false;
  if ((a.attrs.depends ?? []).some((d) => /^(__win|cuda|libcublas)/.test(d))) return false;
  return interpretarUrlConda(BASE_CONDA + a.basename)?.nombre === nombre;
}

/**
 * Fuente de conda-forge (`api.anaconda.org/package/conda-forge/<paquete>/files`): cada archivo
 * trae su SHA-256. De cada versión se queda la compilación más nueva para el sistema del equipo.
 */
export function fuenteConda(o: OpcionesConda): FuenteVersiones {
  return {
    servicio: o.servicio,
    hostsIndice: ['api.anaconda.org'],
    async listar(ctx) {
      const subdir = SUBDIR_CONDA[ctx.idCatalogo];
      if (!subdir) return [];
      const crudo = Archivos.safeParse(
        await leerIndiceJson(
          ctx,
          `https://api.anaconda.org/package/conda-forge/${o.paquete}/files`,
          { maxBytes: 24 * 1024 * 1024 },
        ),
      );
      if (!crudo.success) throw new IndiceMalformado(`conda-forge: ${o.paquete} con forma rara`);
      const mejor = new Map<string, Archivo>();
      for (const a of crudo.data) {
        if (!sirve(a, subdir, o.paquete)) continue;
        const previo = mejor.get(a.version);
        if (!previo || (a.attrs.build_number ?? 0) > (previo.attrs.build_number ?? 0))
          mejor.set(a.version, a);
      }
      const hoy = (ctx.ahora ?? new Date()).toISOString().slice(0, 10);
      const ramas = new Map<string, VersionDisponible[]>();
      for (const version of [...mejor.keys()].sort(compararVersionesDesc)) {
        const a = mejor.get(version)!;
        const rama = o.ramaMayor
          ? String(Number(version.split('.')[0]))
          : (ramaMayorMenor(version) ?? version);
        const lista = ramas.get(rama) ?? [];
        if (!ramas.has(rama) && ramas.size >= (o.ramas ?? 8)) continue;
        if (lista.length >= (o.porRama ?? 3)) continue;
        lista.push({
          servicio: o.servicio,
          version,
          rama,
          url: BASE_CONDA + a.basename,
          sha256: a.sha256!,
          huella: { algoritmo: 'sha256', valor: a.sha256! },
          formato: 'conda',
          ...(o.ejecutable ? { ejecutable: o.ejecutable } : {}),
          soporte: 'actual',
          finSoporte: null,
          origen: 'vivo',
        });
        ramas.set(rama, lista);
      }
      [...ramas].forEach(([rama, lista], i) => {
        let soporte: SoporteVersion = i < (o.vigentes ?? 1) ? 'actual' : 'fin';
        let fin: string | null = null;
        if (o.servicio === 'node' && Number(rama) % 2 === 0) {
          fin = finSoporteNode(rama);
          soporte = fin !== null && fin < hoy ? 'fin' : i === 0 ? 'actual' : 'lts';
        }
        const finLts = o.lts?.[rama];
        if (finLts !== undefined) {
          fin = finLts;
          soporte = fin !== null && fin < hoy ? 'fin' : 'lts';
        }
        for (const v of lista) Object.assign(v, { soporte, finSoporte: fin });
      });
      return [...ramas.values()].flat();
    },
  };
}
