import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { errorIa } from '../ia/errores';
import { PLAZO_IA_MS, type FetchIa } from '../ia/http';
import { CLIENTES_IMAGEN, type ClienteImagen } from './proveedores';
import {
  HistorialImagenesSchema,
  IMAGEN_CON_CLAVE,
  IMAGEN_MODELO_POR_DEFECTO,
  IMAGEN_URL_BASE,
  MAX_HISTORIAL_IMAGEN,
  PeticionImagenSchema,
  type HistorialImagenes,
  type ImagenGenerada,
  type PeticionImagen,
  type TipoProveedorImagen,
} from './tipos';

export interface DepsImagenes {
  /** Carpeta del proyecto donde se guardan las imágenes (el main la fija dentro del proyecto). */
  carpetaImagenes(sitioId: string): Promise<string>;
  /** Clave del proveedor (del AlmacenSecretos, solo en el main). */
  clave(tipo: TipoProveedorImagen): Promise<string | null>;
  /** Manda un archivo a la papelera (lo pone el main con `shell.trashItem`). */
  aPapelera(ruta: string): Promise<void>;
  fetchImpl: FetchIa;
  urlBase?: (tipo: TipoProveedorImagen) => string;
  plazoMs?: number;
  ahora?: () => Date;
  /** Inyectable para las pruebas: proveedores falsos. */
  clientes?: Record<TipoProveedorImagen, () => ClienteImagen>;
}

const NOMBRE_HISTORIAL = 'historial.json';

function marca(d: Date): string {
  const z = (n: number, c = 2): string => String(n).padStart(c, '0');
  return (
    `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}` +
    `-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}${z(d.getMilliseconds(), 3)}`
  );
}

/** Nombre de archivo seguro a partir del prompt: solo letras/números, un sufijo de fecha y `.png`. */
function nombreArchivo(prompt: string, d: Date): string {
  const base =
    prompt
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'imagen';
  return `${base}-${marca(d)}.png`.replace(/^[^A-Za-z0-9]+/, 'img-');
}

/**
 * «Crear imágenes»: genera con el proveedor elegido, guarda el PNG en la carpeta del proyecto y lleva
 * un historial junto a él. El borrado va a la papelera. Las claves nunca salen de aquí sin enmascarar
 * (lo hace `pedirJsonIa`); los proveedores locales no usan clave.
 */
export class ServicioImagenes {
  constructor(private readonly d: DepsImagenes) {}

  private clienteDe(tipo: TipoProveedorImagen): ClienteImagen {
    return (this.d.clientes ?? CLIENTES_IMAGEN)[tipo]();
  }

  private async leerHistorial(carpeta: string): Promise<HistorialImagenes> {
    try {
      const crudo = await readFile(path.join(carpeta, NOMBRE_HISTORIAL), 'utf8');
      const r = HistorialImagenesSchema.safeParse(JSON.parse(crudo));
      return r.success ? r.data : { version: 1, imagenes: [] };
    } catch {
      return { version: 1, imagenes: [] };
    }
  }

  private async guardarHistorial(carpeta: string, h: HistorialImagenes): Promise<void> {
    await writeFile(path.join(carpeta, NOMBRE_HISTORIAL), JSON.stringify(h, null, 2), 'utf8');
  }

  async crear(peticion: PeticionImagen): Promise<ImagenGenerada> {
    const p = PeticionImagenSchema.parse(peticion);
    const clave = IMAGEN_CON_CLAVE.has(p.proveedor) ? await this.d.clave(p.proveedor) : null;
    if (IMAGEN_CON_CLAVE.has(p.proveedor) && !clave) throw errorIa('ia.sin_clave');
    const modelo = p.modelo || IMAGEN_MODELO_POR_DEFECTO[p.proveedor];
    const base = this.d.urlBase?.(p.proveedor) ?? IMAGEN_URL_BASE[p.proveedor];
    const imagen = await this.clienteDe(p.proveedor).generar(p, {
      clave,
      base,
      modelo,
      fetchImpl: this.d.fetchImpl,
      plazoMs: this.d.plazoMs ?? PLAZO_IA_MS,
    });
    const datos = Buffer.from(imagen.base64, 'base64');
    if (datos.length === 0) throw errorIa('ia.imagen_no_generada');

    const carpeta = await this.d.carpetaImagenes(p.sitioId);
    await mkdir(carpeta, { recursive: true });
    const d = this.d.ahora?.() ?? new Date();
    const archivo = nombreArchivo(p.prompt, d);
    await writeFile(path.join(carpeta, archivo), datos);

    const entrada: ImagenGenerada = {
      archivo,
      prompt: p.prompt,
      proveedor: p.proveedor,
      modelo,
      tamano: p.tamano,
      estilo: p.estilo,
      editada: p.base !== null,
      fecha: d.toISOString(),
    };
    const h = await this.leerHistorial(carpeta);
    h.imagenes = [entrada, ...h.imagenes].slice(0, MAX_HISTORIAL_IMAGEN);
    await this.guardarHistorial(carpeta, h);
    return entrada;
  }

  async listar(sitioId: string): Promise<ImagenGenerada[]> {
    const carpeta = await this.d.carpetaImagenes(sitioId);
    return (await this.leerHistorial(carpeta)).imagenes;
  }

  /** Devuelve el PNG de una imagen del historial en base64, para enseñarla en la galería. */
  async leer(sitioId: string, archivo: string): Promise<{ base64: string; tipo: string }> {
    const nombre = validarArchivo(archivo);
    const carpeta = await this.d.carpetaImagenes(sitioId);
    const datos = await readFile(path.join(carpeta, nombre));
    return { base64: datos.toString('base64'), tipo: 'image/png' };
  }

  async borrar(sitioId: string, archivo: string): Promise<void> {
    const nombre = validarArchivo(archivo);
    const carpeta = await this.d.carpetaImagenes(sitioId);
    await this.d.aPapelera(path.join(carpeta, nombre)).catch(() => undefined);
    const h = await this.leerHistorial(carpeta);
    h.imagenes = h.imagenes.filter((i) => i.archivo !== nombre);
    await this.guardarHistorial(carpeta, h);
  }
}

/** Solo un nombre de archivo PNG, sin carpetas ni `..`: no puede salir de la carpeta del proyecto. */
function validarArchivo(archivo: string): string {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,150}\.png$/.test(archivo) || archivo.includes('..')) {
    throw errorIa('ia.respuesta_rara');
  }
  return archivo;
}
