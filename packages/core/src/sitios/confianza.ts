import { rutaDentroDe } from '../plataforma/sistema';
import type { Sitio } from '../tipos';

/**
 * ¿Se puede publicar este sitio (túnel)? Un sitio que llegó de un perfil importado (D26) no es de
 * confianza hasta que el usuario marca «Confío en este repositorio», y uno con la carpeta
 * pendiente todavía no existe en este equipo: ninguno de los dos se expone a internet.
 * Misma regla que usa `ProcesosProyecto` para no correr comandos de un sitio ajeno.
 */
export function sitioPublicable(s: Pick<Sitio, 'origen' | 'confiado' | 'pendiente'>): boolean {
  if (s.pendiente) return false;
  return !(s.origen === 'perfil' && s.confiado !== true);
}

/**
 * ¿`carpeta` pertenece a un proyecto en el que la persona confía? Manda el proyecto más cercano
 * (el de carpeta más larga que la contiene). Una carpeta que no es de ningún proyecto, o la de uno
 * sin «Confío en este repositorio» o con la carpeta pendiente, no es de confianza: git corre en
 * ella sin hooks y sin obedecer programas que nombre su configuración.
 */
export function carpetaDeConfianza(
  sitios: readonly Pick<Sitio, 'carpeta' | 'confiado' | 'pendiente'>[],
  carpeta: string,
): boolean {
  let mejor: Pick<Sitio, 'carpeta' | 'confiado' | 'pendiente'> | null = null;
  for (const s of sitios) {
    if (!s.carpeta || !rutaDentroDe(s.carpeta, carpeta)) continue;
    if (!mejor || s.carpeta.length > mejor.carpeta.length) mejor = s;
  }
  return mejor !== null && mejor.confiado === true && !mejor.pendiente;
}
