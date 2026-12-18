import { detectarProyecto } from '../proyectos/detectar';
import { raicesWeb, ubicarProyecto, type UbicacionProyecto } from '../proyectos/raizWeb';
import type { TipoSitio } from '../tipos';

/** Lo que usa el formulario de sitios (la detección completa es `detectarProyecto`). */
export interface ProyectoDetectado {
  tipo: TipoSitio;
  php: string | null;
  sugerenciaDominio: string;
  urlBaseVar: string | null;
  /** La raíz del proyecto: no siempre es la carpeta elegida (ver `ubicarProyecto`). */
  carpeta: string;
  motivoCarpeta: UbicacionProyecto['motivo'];
  /** Carpeta que se abre en el navegador si no es la del tipo. */
  raizWeb: string | null;
  /** Carpetas públicas del proyecto con página de inicio, para elegir otra. */
  raices: string[];
}

/** Detección para el formulario de sitios: reusa `detectarProyecto` y deja solo esos campos. */
export async function detectarSitio(carpeta: string): Promise<ProyectoDetectado> {
  const u = await ubicarProyecto(carpeta);
  const d = await detectarProyecto(u.carpeta);
  return {
    tipo: d.tipo,
    php: d.php,
    sugerenciaDominio: d.dominioSugerido,
    urlBaseVar: d.urlBaseVar,
    carpeta: u.carpeta,
    motivoCarpeta: u.motivo,
    raizWeb: d.raizWeb ?? null,
    raices: await raicesWeb(u.carpeta),
  };
}
