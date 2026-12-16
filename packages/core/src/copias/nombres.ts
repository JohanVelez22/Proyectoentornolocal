import { ALCANCES_COPIA, type AlcanceCopia, type ItemCopia } from './tipos';

/**
 * Nombres de las copias: `wolfcore-copia-AAAAMMDD-HHMMSS-<equipo>-<alcance>[-parcial][-n].<zip|wolfcopia>`.
 * `parcial` marca la copia a la que le faltó algo de lo pedido: se lista como incompleta y rota
 * aparte de las completas.
 * Solo se listan, restauran y rotan archivos con este nombre exacto: nada más de la carpeta o del
 * bucket se toca. `equipo` son 8 hexadecimales al azar de ESTE equipo (nunca su nombre): la
 * rotación solo borra las propias.
 */
export const PATRON_COPIA =
  /^wolfcore-copia-(\d{8})-(\d{6})-([0-9a-f]{8})-(completa|proyecto|base)(-parcial)?(?:-(\d{1,3}))?\.(zip|wolfcopia)$/;

export const EXTENSION_CIFRADA = '.wolfcopia';
export const EXTENSION_ZIP = '.zip';

/** Una copia con fecha de más de un día en el futuro no cuenta para rotar (reloj mal puesto). */
const MARGEN_FUTURO_MS = 24 * 60 * 60 * 1000;

const dos = (n: number): string => String(n).padStart(2, '0');

/** `AAAAMMDD-HHMMSS` en hora local. */
export function sello(f: Date): string {
  return `${f.getFullYear()}${dos(f.getMonth() + 1)}${dos(f.getDate())}-${dos(f.getHours())}${dos(f.getMinutes())}${dos(f.getSeconds())}`;
}

export function nombreCopia(
  fecha: Date,
  equipo: string,
  alcance: AlcanceCopia,
  cifrada: boolean,
  existentes: ReadonlySet<string> = new Set(),
  incompleta = false,
): string {
  if (!/^[0-9a-f]{8}$/.test(equipo)) throw new Error('equipo no válido');
  if (!ALCANCES_COPIA.includes(alcance)) throw new Error('alcance no válido');
  const base = `wolfcore-copia-${sello(fecha)}-${equipo}-${alcance}${incompleta ? '-parcial' : ''}`;
  const ext = cifrada ? EXTENSION_CIFRADA : EXTENSION_ZIP;
  let nombre = `${base}${ext}`;
  for (let n = 2; existentes.has(nombre) && n < 1000; n++) nombre = `${base}-${n}${ext}`;
  return nombre;
}

export interface NombreLeido {
  nombre: string;
  fecha: Date;
  equipo: string;
  alcance: AlcanceCopia;
  cifrada: boolean;
  /** Le faltó algo de lo que se pidió. */
  incompleta: boolean;
  /** AAAAMMDDHHMMSS y sufijo, para ordenar. */
  orden: [string, number];
}

export function leerNombre(nombre: string): NombreLeido | null {
  const m = PATRON_COPIA.exec(nombre);
  if (!m) return null;
  const d = m[1]!;
  const h = m[2]!;
  const fecha = new Date(
    Number(d.slice(0, 4)),
    Number(d.slice(4, 6)) - 1,
    Number(d.slice(6, 8)),
    Number(h.slice(0, 2)),
    Number(h.slice(2, 4)),
    Number(h.slice(4, 6)),
  );
  if (Number.isNaN(fecha.getTime())) return null;
  return {
    nombre,
    fecha,
    equipo: m[3]!,
    alcance: m[4] as AlcanceCopia,
    cifrada: m[7] === 'wolfcopia',
    incompleta: m[5] !== undefined,
    orden: [`${d}${h}`, Number(m[6] ?? 1)],
  };
}

export const masNuevaPrimero = (a: NombreLeido, b: NombreLeido): number =>
  a.orden[0] === b.orden[0] ? b.orden[1] - a.orden[1] : a.orden[0] < b.orden[0] ? 1 : -1;

/** Lista para la interfaz: solo nombres válidos, la más nueva primero. */
export function itemsDeNombres(
  archivos: readonly { nombre: string; bytes: number }[],
  equipo: string | null,
): ItemCopia[] {
  const leidos = archivos
    .map((a) => ({ a, n: leerNombre(a.nombre) }))
    .filter((x): x is { a: { nombre: string; bytes: number }; n: NombreLeido } => x.n !== null);
  leidos.sort((x, y) => masNuevaPrimero(x.n, y.n));
  return leidos.map(({ a, n }) => ({
    nombre: n.nombre,
    bytes: a.bytes,
    creada: n.fecha.toISOString(),
    alcance: n.alcance,
    cifrada: n.cifrada,
    incompleta: n.incompleta,
    propia: equipo !== null && n.equipo === equipo,
  }));
}

/**
 * Las copias que sobran al conservar `conservar`: solo las de este equipo y de ese alcance, con
 * fecha no posterior a la recién hecha, nunca la recién hecha. La más nueva primero; se devuelven las que se borran.
 *
 * Una copia incompleta no desplaza a ninguna completa, que puede ser la única con todo: solo rota
 * entre las incompletas. Una completa conserva las completas pedidas y deja atrás las incompletas
 * anteriores.
 */
export function sobrantes(
  nombres: readonly string[],
  o: { equipo: string; alcance: AlcanceCopia; conservar: number; ahora: Date; recien: string },
): string[] {
  // Solo cuentan las de fecha no posterior a la recién hecha: una con fecha futura (reloj mal
  // puesto en otro momento) no ocupa un hueco ni hace que se borre una copia buena.
  const recien = leerNombre(o.recien);
  const limite = recien ? recien.fecha.getTime() : o.ahora.getTime() + MARGEN_FUTURO_MS;
  const propias = nombres
    .map(leerNombre)
    .filter(
      (n): n is NombreLeido =>
        n !== null &&
        n.equipo === o.equipo &&
        n.alcance === o.alcance &&
        n.fecha.getTime() <= limite,
    )
    .sort(masNuevaPrimero);
  const conservar = Math.max(1, o.conservar);
  const completas = propias.filter((n) => !n.incompleta);
  const incompletas = propias.filter((n) => n.incompleta);
  const sobran = recien?.incompleta
    ? incompletas.slice(conservar)
    : [...completas.slice(conservar), ...incompletas];
  return sobran.map((n) => n.nombre).filter((n) => n !== o.recien);
}
