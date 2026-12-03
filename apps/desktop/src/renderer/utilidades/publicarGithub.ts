import type { TreeOption } from 'naive-ui';

/**
 * Ayudas de «Publicar en GitHub» (P5) para la ventana: el árbol de archivos con casillas y el
 * nombre de repositorio que se propone. Funciones puras.
 */

/** Nombre de repositorio a partir de la carpeta: solo letras, números, «.», «-» y «_». */
export function nombreRepoSugerido(carpeta: string): string {
  const base =
    carpeta
      .replace(/[\\/]+$/, '')
      .split(/[\\/]/)
      .pop() ?? '';
  const limpio = base
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .replace(/\.git$/i, '')
    .slice(0, 100);
  return limpio || 'mi-proyecto';
}

/**
 * Árbol de carpetas y archivos a partir de rutas con `/`. Las carpetas llevan la clave
 * terminada en `/` (no son archivos que se suban); los archivos, su ruta.
 */
export function arbolDeRutas(rutas: readonly string[]): TreeOption[] {
  const raiz: TreeOption[] = [];
  const carpetas = new Map<string, TreeOption[]>();
  carpetas.set('', raiz);
  const hijosDe = (dir: string): TreeOption[] => {
    const existente = carpetas.get(dir);
    if (existente) return existente;
    const corte = dir.slice(0, -1).lastIndexOf('/');
    const padre = corte < 0 ? '' : dir.slice(0, corte + 1);
    const nombre = dir.slice(padre.length, -1);
    const hijos: TreeOption[] = [];
    hijosDe(padre).push({ key: dir, label: nombre, children: hijos });
    carpetas.set(dir, hijos);
    return hijos;
  };
  for (const r of [...rutas].sort()) {
    const corte = r.lastIndexOf('/');
    const dir = corte < 0 ? '' : r.slice(0, corte + 1);
    hijosDe(dir).push({ key: r, label: r.slice(corte + 1), isLeaf: true });
  }
  const ordenar = (l: TreeOption[]): void => {
    l.sort((a, b) => {
      const ca = a.children ? 0 : 1;
      const cb = b.children ? 0 : 1;
      return ca - cb || String(a.label).localeCompare(String(b.label));
    });
    for (const x of l) if (x.children) ordenar(x.children);
  };
  ordenar(raiz);
  return raiz;
}
