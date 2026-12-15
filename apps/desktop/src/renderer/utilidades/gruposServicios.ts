import type { HerramientaInstalada, LenguajeSistema, ServicioVersiones } from '../../shared/api';
import type { InstalableCatalogo } from '../stores/servicios';
import { gruposAgregables, TODOS_INSTALABLES, type GrupoAgregable } from './agregarServicio';

/** Un grupo de «Sin instalar»: los de «Agregar un servicio» más el de lenguajes. */
export interface GrupoSinInstalar {
  clave: GrupoAgregable['clave'] | 'lenguajes';
  foco?: string;
  servicios: (InstalableCatalogo | ServicioVersiones)[];
}

/**
 * Una tarjeta de «Lenguajes y herramientas»: lo gestionado por WolfCore Dev (versiones y la
 * activa) y, si lo hay, lo que está instalado en el sistema por fuera. Puede tener las dos cosas.
 */
export interface TarjetaLenguaje extends HerramientaInstalada {
  sistema: LenguajeSistema | null;
}

/**
 * Lenguajes y herramientas instalados, en el orden del núcleo: los que tienen alguna versión
 * gestionada, los que están en el sistema, o ambos en una sola tarjeta.
 */
export function herramientasInstaladas(
  herramientas: readonly HerramientaInstalada[] | null,
  sistema: readonly LenguajeSistema[] | null = null,
): TarjetaLenguaje[] {
  const delSistema = new Map((sistema ?? []).map((s) => [s.servicio as string, s]));
  const gestionadas = herramientas ?? [];
  const conocidas = new Set<string>(gestionadas.map((h) => h.servicio));
  // Si lo gestionado no se pudo leer, lo del sistema sigue teniendo su tarjeta.
  const soloSistema: TarjetaLenguaje[] = (sistema ?? [])
    .filter((s) => !conocidas.has(s.servicio))
    .map((s) => ({ servicio: s.servicio, versiones: [], activa: null, sistema: s }));
  return [
    ...gestionadas
      .map((h) => ({ ...h, sistema: delSistema.get(h.servicio) ?? null }))
      .filter((h) => h.versiones.length > 0 || h.sistema !== null),
    ...soloSistema,
  ];
}

/**
 * Todo lo que falta por instalar, por grupos: servicios (web, bases de datos, correo…) y, al
 * final, los lenguajes y herramientas sin ninguna versión. Lo que ya se ofrece como servicio
 * (cloudflared, ngrok) no se repite en lenguajes, y lo que ya está en el sistema tampoco sale
 * (su tarjeta de instalado ofrece la versión gestionada). `enCurso` mantiene a la vista lo que se
 * está instalando ahora.
 */
export function gruposSinInstalar(
  instalados: Record<string, string[] | undefined>,
  herramientas: readonly HerramientaInstalada[] | null,
  enCurso: ReadonlySet<string> = new Set(),
  sistema: readonly LenguajeSistema[] | null = null,
): GrupoSinInstalar[] {
  const grupos: GrupoSinInstalar[] = gruposAgregables(instalados, enCurso);
  const yaOfrecidos = new Set<string>(TODOS_INSTALABLES);
  const enSistema = new Set<string>((sistema ?? []).map((s) => s.servicio));
  const lenguajes = (herramientas ?? [])
    .filter(
      (h) =>
        !yaOfrecidos.has(h.servicio) &&
        (enCurso.has(h.servicio) || (h.versiones.length === 0 && !enSistema.has(h.servicio))),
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
