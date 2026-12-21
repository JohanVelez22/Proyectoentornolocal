import type { InstalableCatalogo } from '../stores/servicios';
import { FOCO_INSTALAR_BD } from './foco';
import { hayParaEsteSistema } from './programasSistema';

/** Un grupo de la sección «Agregar un servicio» (la clave es la de `textos.instalar.grupos`). */
export interface GrupoAgregable {
  clave: 'web' | 'bd' | 'otros';
  /** Foco de navegación del grupo (Bases de datos sin motor lleva a las bases de datos). */
  foco?: string;
  servicios: InstalableCatalogo[];
}

/** Todo lo que se puede instalar desde Servicios, en el orden en que se ofrece. */
export const GRUPOS_INSTALABLES: readonly GrupoAgregable[] = (
  [
    { clave: 'web', servicios: ['nginx', 'php', 'apache'] },
    {
      clave: 'bd',
      foco: FOCO_INSTALAR_BD,
      servicios: ['mysql', 'mariadb', 'postgresql', 'redis', 'mongodb', 'mongosh'],
    },
    {
      clave: 'otros',
      servicios: [
        'mailpit',
        'smtp4dev',
        'inbucket',
        'papercut',
        'ollama',
        'meilisearch',
        'cloudflared',
        'ngrok',
      ],
    },
  ] as GrupoAgregable[]
).map((g) => ({ ...g, servicios: g.servicios.filter(hayParaEsteSistema) }));

export const TODOS_INSTALABLES: readonly InstalableCatalogo[] = GRUPOS_INSTALABLES.flatMap(
  (g) => g.servicios,
);

/** ¿Ya se sabe qué versiones hay instaladas de cada servicio ofrecido? */
export function instaladosCargados(instalados: Record<string, string[] | undefined>): boolean {
  return TODOS_INSTALABLES.every((s) => instalados[s] !== undefined);
}

/**
 * Los grupos con solo lo que NO está instalado (ninguna versión). Un servicio instalado no se
 * repite aquí: sus versiones se cambian en la pestaña Versiones. `enCurso` mantiene la fila de
 * lo que se está instalando ahora para que no desaparezca a mitad de la descarga.
 */
export function gruposAgregables(
  instalados: Record<string, string[] | undefined>,
  enCurso: ReadonlySet<string> = new Set(),
): GrupoAgregable[] {
  return GRUPOS_INSTALABLES.map((g) => ({
    ...g,
    servicios: g.servicios.filter((s) => (instalados[s]?.length ?? 0) === 0 || enCurso.has(s)),
  })).filter((g) => g.servicios.length > 0);
}
