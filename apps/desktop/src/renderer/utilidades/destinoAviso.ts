import { resolverHerramienta } from './herramientasSecciones';

/**
 * Herramienta a la que lleva un aviso, o null si va a una pantalla. La salud de un disco siempre
 * abre «Salud de discos» (también los avisos guardados antes, que llevaban a Bases de datos); un
 * aviso con `ruta: 'herramientas'` y `foco: <id>` abre esa herramienta si existe.
 */
export function herramientaDeAviso(a: {
  tipo: string;
  accion?: { ruta?: string; foco?: string } | undefined;
}): string | null {
  if (a.tipo === 'salud-disco') return 'saludDiscos';
  const foco = a.accion?.foco;
  if (a.accion?.ruta === 'herramientas' && foco && resolverHerramienta(foco)) return foco;
  return null;
}
