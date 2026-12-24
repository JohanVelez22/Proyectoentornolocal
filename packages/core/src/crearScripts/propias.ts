/**
 * Plantillas propias de «Crear scripts»: las que crea la persona (o importa) para usarlas cuando
 * las necesite. Se guardan en `etc/plantillas-scripts.json` dentro de los datos de la app, con
 * escritura atómica y una operación a la vez.
 *
 * Reglas que este servicio no rompe nunca:
 * - Nada de lo guardado se ejecuta: son textos que la persona revisa en el editor.
 * - Borrar exige `confirmado === true`.
 * - Importar valida el archivo ENTERO antes de tocar nada (tamaño, forma estricta, nombres,
 *   cuerpos de hasta 512 KB, sin claves `__proto__`/`constructor`/`prototype`): o entra todo o
 *   no entra nada. Los nombres repetidos reciben « (2)», « (3)»…
 * - Un archivo propio roto no se pisa: se aparta con su fecha y se empieza de cero.
 */

import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { escribirAtomico } from '../sitios/urlbase';
import {
  bytesCuerpos,
  cuerpoValidoPropia,
  esFamiliaScript,
  FAMILIAS_SCRIPT,
  limpiarDescripcionPropia,
  limpiarNombrePropia,
  LIMITES_PROPIAS,
  nombreLibrePropia,
} from './propiasFormato';
import { nombreSencillo, type FamiliaScript } from './tipos';

export interface PlantillaPropia {
  id: string;
  nombre: string;
  descripcion: string;
  /** Un cuerpo por familia: `batch` (.bat/.cmd), `powershell` (.ps1), `posix` (.sh/.command). */
  cuerpos: Partial<Record<FamiliaScript, string>>;
  creada: number;
  actualizada: number;
}

export const FORMATO_EXPORTACION_PROPIAS = 'wolfcore-plantillas-scripts';
export const VERSION_EXPORTACION_PROPIAS = 1;

export type MotivoPropia =
  'nombre' | 'descripcion' | 'contenido' | 'familia' | 'noExiste' | 'lleno' | 'sinConfirmar';

export type ResultadoPropia =
  { ok: true; plantilla: PlantillaPropia } | { ok: false; motivo: MotivoPropia };

export type MotivoImportarPropias =
  'grande' | 'json' | 'formato' | 'version' | 'vacio' | 'demasiadas' | 'lleno';

export type ResultadoImportarPropias =
  | { ok: true; importadas: number; renombradas: number; plantillas: PlantillaPropia[] }
  | { ok: false; motivo: MotivoImportarPropias };

export interface PeticionPropia {
  nombre?: unknown;
  descripcion?: unknown;
  /** Familia del cuerpo que se guarda (la del tipo elegido en la herramienta). */
  familia?: unknown;
  contenido?: unknown;
}

export interface DepsPlantillasPropias {
  ruta: string;
  ahora?: () => number;
}

interface ArchivoPropias {
  version: 1;
  plantillas: PlantillaPropia[];
}

const CLAVES_PROHIBIDAS = new Set(['__proto__', 'constructor', 'prototype']);
const esIdPropia = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{16}$/.test(v);
const esObjetoPlano = (v: unknown): v is Record<string, unknown> =>
  v !== null &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);
const soloClaves = (o: Record<string, unknown>, permitidas: readonly string[]): boolean =>
  Object.keys(o).every((k) => permitidas.includes(k));
const bytes = (s: string): number => Buffer.byteLength(s, 'utf8');

/** JSON.parse que rechaza las claves que podrían tocar el prototipo de un objeto. */
function parsearSeguro(
  texto: string,
): { ok: true; valor: unknown } | { ok: false; motivo: 'json' | 'formato' } {
  let prohibida = false;
  try {
    const valor: unknown = JSON.parse(texto.replace(/^\uFEFF/, ''), (k, v: unknown) => {
      if (CLAVES_PROHIBIDAS.has(k)) {
        prohibida = true;
        return undefined;
      }
      return v;
    });
    return prohibida ? { ok: false, motivo: 'formato' } : { ok: true, valor };
  } catch {
    return { ok: false, motivo: 'json' };
  }
}

/** Cuerpos de una entrada: objeto plano con solo familias conocidas y al menos un cuerpo válido. */
function cuerposValidos(v: unknown): Partial<Record<FamiliaScript, string>> | null {
  if (!esObjetoPlano(v) || !soloClaves(v, FAMILIAS_SCRIPT)) return null;
  const res: Partial<Record<FamiliaScript, string>> = {};
  for (const f of FAMILIAS_SCRIPT) {
    const c = v[f];
    if (c === undefined) continue;
    if (!cuerpoValidoPropia(c)) return null;
    res[f] = c;
  }
  return Object.keys(res).length > 0 ? res : null;
}

/** Una plantilla tal como está en el archivo propio (con id y fechas). */
function plantillaGuardada(v: unknown): PlantillaPropia | null {
  if (!esObjetoPlano(v)) return null;
  const nombre = limpiarNombrePropia(v['nombre']);
  const descripcion = limpiarDescripcionPropia(v['descripcion']);
  const cuerpos = cuerposValidos(v['cuerpos']);
  const fecha = (x: unknown): x is number =>
    typeof x === 'number' && Number.isSafeInteger(x) && x >= 0;
  if (!esIdPropia(v['id']) || !nombre || descripcion === null || !cuerpos) return null;
  if (!fecha(v['creada']) || !fecha(v['actualizada'])) return null;
  return {
    id: v['id'],
    nombre,
    descripcion,
    cuerpos,
    creada: v['creada'],
    actualizada: v['actualizada'],
  };
}

export interface EntradaImportada {
  nombre: string;
  descripcion: string;
  cuerpos: Partial<Record<FamiliaScript, string>>;
}

/**
 * Lee un archivo exportado y lo valida ENTERO (sin escribir nada). Devuelve las plantillas tal
 * como vienen, o el motivo por el que no se puede importar.
 */
export function leerExportacionPropias(
  texto: unknown,
): { ok: true; plantillas: EntradaImportada[] } | { ok: false; motivo: MotivoImportarPropias } {
  if (typeof texto !== 'string') return { ok: false, motivo: 'formato' };
  if (texto.length > LIMITES_PROPIAS.bytesImportar || bytes(texto) > LIMITES_PROPIAS.bytesImportar)
    return { ok: false, motivo: 'grande' };
  const p = parsearSeguro(texto);
  if (!p.ok) return p;
  const raiz = p.valor;
  if (!esObjetoPlano(raiz) || !soloClaves(raiz, ['formato', 'version', 'exportado', 'plantillas']))
    return { ok: false, motivo: 'formato' };
  if (raiz['formato'] !== FORMATO_EXPORTACION_PROPIAS) return { ok: false, motivo: 'formato' };
  if (raiz['version'] !== VERSION_EXPORTACION_PROPIAS) {
    return {
      ok: false,
      motivo: typeof raiz['version'] === 'number' ? 'version' : 'formato',
    };
  }
  if (raiz['exportado'] !== undefined && typeof raiz['exportado'] !== 'string')
    return { ok: false, motivo: 'formato' };
  const lista = raiz['plantillas'];
  if (!Array.isArray(lista)) return { ok: false, motivo: 'formato' };
  if (lista.length === 0) return { ok: false, motivo: 'vacio' };
  if (lista.length > LIMITES_PROPIAS.maximo) return { ok: false, motivo: 'demasiadas' };
  const plantillas: EntradaImportada[] = [];
  for (const e of lista) {
    if (!esObjetoPlano(e) || !soloClaves(e, ['nombre', 'descripcion', 'cuerpos']))
      return { ok: false, motivo: 'formato' };
    const nombre = limpiarNombrePropia(e['nombre']);
    const descripcion = limpiarDescripcionPropia(e['descripcion']);
    const cuerpos = cuerposValidos(e['cuerpos']);
    if (!nombre || descripcion === null || !cuerpos) return { ok: false, motivo: 'formato' };
    plantillas.push({ nombre, descripcion, cuerpos });
  }
  return { ok: true, plantillas };
}

export class PlantillasPropias {
  private datos: ArchivoPropias | null = null;
  private cola: Promise<unknown> = Promise.resolve();

  constructor(private readonly d: DepsPlantillasPropias) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private async cargar(): Promise<ArchivoPropias> {
    if (this.datos) return this.datos;
    let texto: string | null = null;
    try {
      texto = await readFile(this.d.ruta, 'utf8');
    } catch (e) {
      const codigo = (e as NodeJS.ErrnoException).code;
      if (codigo !== 'ENOENT' && codigo !== 'ENOTDIR') throw e;
    }
    if (texto === null) return (this.datos = { version: 1, plantillas: [] });
    const p = parsearSeguro(texto);
    const raiz = p.ok ? p.valor : null;
    if (!esObjetoPlano(raiz) || raiz['version'] !== 1 || !Array.isArray(raiz['plantillas'])) {
      const fecha = new Date(this.ahora()).toISOString().replace(/[:.]/g, '-');
      await rename(this.d.ruta, `${this.d.ruta}.corrupto-${fecha}`).catch(() => undefined);
      return (this.datos = { version: 1, plantillas: [] });
    }
    // Una entrada que no cumple las reglas (editada a mano) se deja fuera; las demás siguen.
    const plantillas: PlantillaPropia[] = [];
    const ids = new Set<string>();
    for (const e of raiz['plantillas'].slice(0, LIMITES_PROPIAS.maximo)) {
      const x = plantillaGuardada(e);
      if (x && !ids.has(x.id)) {
        ids.add(x.id);
        plantillas.push(x);
      }
    }
    return (this.datos = { version: 1, plantillas });
  }

  /** Aplica un cambio sobre una copia, la guarda de forma atómica y solo entonces la adopta. */
  private mutar<T>(fn: (a: ArchivoPropias) => T): Promise<T> {
    const paso = async (): Promise<T> => {
      const actual = await this.cargar();
      const borrador: ArchivoPropias = { version: 1, plantillas: [...actual.plantillas] };
      const salida = fn(borrador);
      if (JSON.stringify(borrador.plantillas) !== JSON.stringify(actual.plantillas)) {
        await mkdir(path.dirname(this.d.ruta), { recursive: true });
        await escribirAtomico(
          this.d.ruta,
          Buffer.from(`${JSON.stringify(borrador, null, 2)}\n`, 'utf8'),
        );
      }
      this.datos = borrador;
      return salida;
    };
    const r = this.cola.then(paso, paso);
    this.cola = r.catch(() => undefined);
    return r;
  }

  /** Las plantillas propias, por nombre. */
  async listar(): Promise<PlantillaPropia[]> {
    await this.cola;
    const a = await this.cargar();
    return [...a.plantillas].sort((x, y) => x.nombre.localeCompare(y.nombre));
  }

  /**
   * Crea una plantilla con el cuerpo de una familia (el script que hay en el editor). Si el nombre
   * ya existe recibe « (2)»… También es «Guardar como nueva plantilla».
   */
  crear(peticion: PeticionPropia): Promise<ResultadoPropia> {
    const p = esObjetoPlano(peticion) ? peticion : {};
    const nombre = limpiarNombrePropia(p.nombre);
    if (!nombre) return Promise.resolve({ ok: false, motivo: 'nombre' });
    const descripcion = limpiarDescripcionPropia(p.descripcion);
    if (descripcion === null) return Promise.resolve({ ok: false, motivo: 'descripcion' });
    if (!esFamiliaScript(p.familia)) return Promise.resolve({ ok: false, motivo: 'familia' });
    if (!cuerpoValidoPropia(p.contenido))
      return Promise.resolve({ ok: false, motivo: 'contenido' });
    const familia = p.familia;
    const contenido = p.contenido;
    return this.mutar<ResultadoPropia>((a) => {
      if (a.plantillas.length >= LIMITES_PROPIAS.maximo) return { ok: false, motivo: 'lleno' };
      const ocupado = a.plantillas.reduce((s, x) => s + bytesCuerpos(x.cuerpos), 0);
      if (ocupado + bytes(contenido) > LIMITES_PROPIAS.bytesTotal)
        return { ok: false, motivo: 'lleno' };
      const ahora = this.ahora();
      const plantilla: PlantillaPropia = {
        id: randomBytes(8).toString('hex'),
        nombre: nombreLibrePropia(
          nombre,
          a.plantillas.map((x) => x.nombre),
        ),
        descripcion,
        cuerpos: { [familia]: contenido },
        creada: ahora,
        actualizada: ahora,
      };
      a.plantillas.push(plantilla);
      return { ok: true, plantilla };
    });
  }

  /**
   * Cambia el nombre, la descripción o el cuerpo de una familia (los demás cuerpos se quedan).
   * Lo que no viene no cambia.
   */
  actualizar(id: unknown, peticion: PeticionPropia): Promise<ResultadoPropia> {
    const p = esObjetoPlano(peticion) ? peticion : {};
    if (!esIdPropia(id)) return Promise.resolve({ ok: false, motivo: 'noExiste' });
    const nombre = p.nombre === undefined ? undefined : limpiarNombrePropia(p.nombre);
    if (nombre === null) return Promise.resolve({ ok: false, motivo: 'nombre' });
    const descripcion =
      p.descripcion === undefined ? undefined : limpiarDescripcionPropia(p.descripcion);
    if (descripcion === null) return Promise.resolve({ ok: false, motivo: 'descripcion' });
    const conCuerpo = p.contenido !== undefined || p.familia !== undefined;
    if (conCuerpo && !esFamiliaScript(p.familia))
      return Promise.resolve({ ok: false, motivo: 'familia' });
    if (conCuerpo && !cuerpoValidoPropia(p.contenido))
      return Promise.resolve({ ok: false, motivo: 'contenido' });
    return this.mutar<ResultadoPropia>((a) => {
      const i = a.plantillas.findIndex((x) => x.id === id);
      const previa = a.plantillas[i];
      if (!previa) return { ok: false, motivo: 'noExiste' };
      const cuerpos = { ...previa.cuerpos };
      if (conCuerpo) cuerpos[p.familia as FamiliaScript] = p.contenido as string;
      const ocupado =
        a.plantillas.reduce((s, x) => s + bytesCuerpos(x.cuerpos), 0) -
        bytesCuerpos(previa.cuerpos) +
        bytesCuerpos(cuerpos);
      if (ocupado > LIMITES_PROPIAS.bytesTotal) return { ok: false, motivo: 'lleno' };
      const plantilla: PlantillaPropia = {
        ...previa,
        nombre:
          nombre === undefined
            ? previa.nombre
            : nombreLibrePropia(
                nombre,
                a.plantillas.filter((x) => x.id !== id).map((x) => x.nombre),
              ),
        descripcion: descripcion ?? previa.descripcion,
        cuerpos,
        actualizada: this.ahora(),
      };
      a.plantillas[i] = plantilla;
      return { ok: true, plantilla };
    });
  }

  /** Borra una plantilla propia. Exige `confirmado === true`. */
  borrar(
    id: unknown,
    confirmado: unknown,
  ): Promise<{ ok: true } | { ok: false; motivo: 'noExiste' | 'sinConfirmar' }> {
    if (confirmado !== true) return Promise.resolve({ ok: false, motivo: 'sinConfirmar' });
    if (!esIdPropia(id)) return Promise.resolve({ ok: false, motivo: 'noExiste' });
    return this.mutar((a) => {
      const antes = a.plantillas.length;
      a.plantillas = a.plantillas.filter((x) => x.id !== id);
      return a.plantillas.length < antes
        ? ({ ok: true } as const)
        : ({ ok: false, motivo: 'noExiste' } as const);
    });
  }

  /**
   * El archivo para exportar: todas, o solo las de `ids`. Lleva nombre, descripción y cuerpos
   * (sin ids ni fechas). Null si no hay ninguna que exportar.
   */
  async exportar(
    ids?: unknown,
  ): Promise<{ texto: string; cantidad: number; nombreArchivo: string } | null> {
    const lista = await this.listar();
    const filtro = Array.isArray(ids) ? new Set(ids.filter(esIdPropia)) : null;
    const elegidas = filtro ? lista.filter((x) => filtro.has(x.id)) : lista;
    if (elegidas.length === 0) return null;
    const archivo = {
      formato: FORMATO_EXPORTACION_PROPIAS,
      version: VERSION_EXPORTACION_PROPIAS,
      exportado: new Date(this.ahora()).toISOString(),
      plantillas: elegidas.map((x) => ({
        nombre: x.nombre,
        descripcion: x.descripcion,
        cuerpos: x.cuerpos,
      })),
    };
    const nombreArchivo =
      elegidas.length === 1 && filtro
        ? `plantilla-${nombreSencillo(elegidas[0]!.nombre, 'script')}.json`
        : 'plantillas-scripts.json';
    return {
      texto: `${JSON.stringify(archivo, null, 2)}\n`,
      cantidad: elegidas.length,
      nombreArchivo,
    };
  }

  /** Importa un archivo exportado: valida todo antes y añade (nunca reemplaza) las plantillas. */
  async importar(texto: unknown): Promise<ResultadoImportarPropias> {
    const leido = leerExportacionPropias(texto);
    if (!leido.ok) return leido;
    return this.mutar<ResultadoImportarPropias>((a) => {
      if (a.plantillas.length + leido.plantillas.length > LIMITES_PROPIAS.maximo)
        return { ok: false, motivo: 'lleno' };
      const ocupado =
        a.plantillas.reduce((s, x) => s + bytesCuerpos(x.cuerpos), 0) +
        leido.plantillas.reduce((s, x) => s + bytesCuerpos(x.cuerpos), 0);
      if (ocupado > LIMITES_PROPIAS.bytesTotal) return { ok: false, motivo: 'lleno' };
      const nombres = a.plantillas.map((x) => x.nombre);
      const nuevas: PlantillaPropia[] = [];
      let renombradas = 0;
      const ahora = this.ahora();
      for (const e of leido.plantillas) {
        const nombre = nombreLibrePropia(e.nombre, nombres);
        if (nombre !== e.nombre) renombradas++;
        nombres.push(nombre);
        nuevas.push({
          id: randomBytes(8).toString('hex'),
          nombre,
          descripcion: e.descripcion,
          cuerpos: { ...e.cuerpos },
          creada: ahora,
          actualizada: ahora,
        });
      }
      a.plantillas.push(...nuevas);
      return { ok: true, importadas: nuevas.length, renombradas, plantillas: nuevas };
    });
  }
}
