import type { HerramientaInstalada, ServicioVersiones } from '../../shared/api';
import type { InstalableCatalogo } from '../stores/servicios';
import { gruposAgregables, TODOS_INSTALABLES, type GrupoAgregable } from './agregarServicio';

/** Un grupo de «Sin instalar»: los de «Agregar un servicio» más el de lenguajes. */
export interface GrupoSinInstalar {
  clave: GrupoAgregable['clave'] | 'lenguajes';
  foco?: string;
  servicios: (InstalableCatalogo | ServicioVersiones)[];
}

/** Lenguajes y herramientas con alguna versión instalada, en el orden del núcleo. */
export function herramientasInstaladas(
  herramientas: readonly HerramientaInstalada[] | null,
): HerramientaInstalada[] {
  return (herramientas ?? []).filter((h) => h.versiones.length > 0);
}

/**
 * Todo lo que falta por instalar, por grupos: servicios (web, bases de datos, correo…) y, al
 * final, los lenguajes y herramientas sin ninguna versión. Lo que ya se ofrece como servicio
 * (cloudflared, ngrok) no se repite en lenguajes. `enCurso` mantiene a la vista lo que se está
 * instalando ahora.
 */
export function gruposSinInstalar(
  instalados: Record<string, string[] | undefined>,
  herramientas: readonly HerramientaInstalada[] | null,
  enCurso: ReadonlySet<string> = new Set(),
): GrupoSinInstalar[] {
  const grupos: GrupoSinInstalar[] = gruposAgregables(instalados, enCurso);
  const yaOfrecidos = new Set<string>(TODOS_INSTALABLES);
  const lenguajes = (herramientas ?? [])
    .filter(
      (h) => !yaOfrecidos.has(h.servicio) && (h.versiones.length === 0 || enCurso.has(h.servicio)),
    )
    .map((h) => h.servicio);
  if (lenguajes.length) grupos.push({ clave: 'lenguajes', servicios: lenguajes });
  return grupos;
}

/** Cuántas tarjetas suma «Sin instalar» (su contador). */
export function totalSinInstalar(grupos: readonly GrupoSinInstalar[]): number {
  return grupos.reduce((n, g) => n + g.servicios.length, 0);
}

/** Resumen del grupo «Servicios»: cuántos hay, cuántos en marcha y cuántos con error. */
export function resumenServicios(visibles: readonly { estado: string }[]): {
  total: number;
  enMarcha: number;
  conError: number;
} {
  return {
    total: visibles.length,
    enMarcha: visibles.filter((s) => s.estado === 'encendido' || s.estado === 'externo').length,
    conError: visibles.filter((s) => s.estado === 'error').length,
  };
}
