import { textos } from '../i18n';
import { traducirError } from './errores';

/**
 * Comprobación en la interfaz de los nombres al importar plantillas (D2b), para avisar junto a
 * cada campo antes de pulsar «Importar». El proceso principal vuelve a comprobarlo todo: esto solo
 * adelanta el aviso. Por plantilla: el texto del problema, o null si el nombre vale.
 */
export function problemasNombres(
  nombres: readonly string[],
  existentes: readonly string[],
): (string | null)[] {
  const ya = new Set(existentes.map((n) => n.trim().toLowerCase()));
  const vistos = new Map<string, number>();
  for (const n of nombres) {
    const k = n.trim().toLowerCase();
    vistos.set(k, (vistos.get(k) ?? 0) + 1);
  }
  return nombres.map((n) => {
    const limpio = n.trim();
    const k = limpio.toLowerCase();
    if (!limpio) return textos.workspaces.dialogo.nombreVacio;
    if (ya.has(k)) {
      return traducirError({ codigo: 'ia.plantillas_nombre_existe', datos: { nombre: limpio } });
    }
    if ((vistos.get(k) ?? 0) > 1) {
      return traducirError({ codigo: 'ia.plantillas_nombre_repetido', datos: { nombre: limpio } });
    }
    return null;
  });
}
