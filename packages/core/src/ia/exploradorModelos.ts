import { stat, statfs } from 'node:fs/promises';
import path from 'node:path';
import type { InfoEquipo } from '../equipo/tipos';
import type { CatalogoOllama, EstadoCatalogoOllama } from './catalogoOllama';
import { AUTORES_POR_DEFECTO, buscarModelosGguf, type ModeloGguf } from './catalogoLmStudio';
import {
  entradaExploradorDe,
  recomendarModelos,
  resumenEquipo,
  veredictoDe,
  type EntradaExplorador,
  type ResumenEquipoExplorador,
} from './explorador';
import type { FetchIa } from './http';
import { Recordado } from '../sistema/recordado';
import { memoriaRecomendadaBytes, SUGERENCIAS_OLLAMA } from './sugerenciasOllama';

/**
 * Datos del explorador de modelos (IA › Local): lo mismo para Ollama y para LM Studio, para que las
 * dos pantallas sean idénticas (tarjetas, filtros, botón y barra de progreso).
 */
export interface ExploradorOllamaDatos {
  equipo: ResumenEquipoExplorador;
  entradas: EntradaExplorador[];
  /** Nombres (de `entradas`) que se recomiendan para este equipo: hasta 3. */
  recomendados: string[];
  catalogo: EstadoCatalogoOllama;
}

export interface ExploradorLmStudioDatos {
  equipo: ResumenEquipoExplorador;
  entradas: EntradaExplorador[];
  recomendados: string[];
  /** Autores consultados. */
  autores: string[];
}

export interface DepsExplorador {
  equipo: () => Promise<InfoEquipo>;
  /** Espacio libre de la unidad de los modelos de Ollama / de LM Studio; null = no se sabe. */
  libreOllama: () => Promise<number | null>;
  libreLmStudio: () => Promise<number | null>;
  /** Carpeta de los modelos de cada motor (para saber de qué disco es). */
  carpetaOllama?: () => string;
  carpetaLmStudio?: () => string;
  catalogo: CatalogoOllama;
  fetch: FetchIa;
}

/** Bytes libres de la unidad de `dir` (se mide la primera carpeta que exista hacia arriba). */
export async function libreDeCarpeta(dir: string): Promise<number | null> {
  try {
    let d = dir;
    for (let i = 0; i < 12; i++) {
      try {
        await stat(d);
        break;
      } catch {
        const padre = path.dirname(d);
        if (padre === d) break;
        d = padre;
      }
    }
    const s = await statfs(d);
    return Number(s.bavail) * Number(s.bsize);
  } catch {
    return null;
  }
}

const PREFERIDOS = SUGERENCIAS_OLLAMA.map((s) => s.nombre);

export class ExploradorModelos {
  constructor(private readonly d: DepsExplorador) {}

  async ollama(): Promise<ExploradorOllamaDatos> {
    const [equipo, libre, entradasCat, catalogo] = await Promise.all([
      this.d.equipo(),
      this.d.libreOllama(),
      this.d.catalogo.entradas(),
      this.d.catalogo.estado(),
    ]);
    const entradas = entradasCat.map((e) => entradaExploradorDe(e, equipo, libre));
    return {
      equipo: resumenEquipo(equipo, libre, this.d.carpetaOllama?.() ?? null),
      entradas,
      recomendados: recomendarModelos(entradas, PREFERIDOS),
      catalogo,
    };
  }

  /** Vuelve a leer la biblioteca en línea; si falla lanza y el catálogo que había no cambia. */
  async actualizarOllama(): Promise<ExploradorOllamaDatos> {
    await this.d.catalogo.actualizar();
    return this.ollama();
  }

  /** Una tarjeta para un nombre escrito a mano que no está en el catálogo (tamaño real del registro). */
  async nombreLibreOllama(nombre: string, bytes: number | null): Promise<EntradaExplorador> {
    const [equipo, libre] = await Promise.all([this.d.equipo(), this.d.libreOllama()]);
    return {
      nombre,
      familia: nombre.split(':')[0] ?? nombre,
      descripcion: '',
      categoria: 'general',
      capacidades: [],
      bytes,
      estimado: false,
      memoriaBytes: bytes === null ? null : memoriaRecomendadaBytes(bytes),
      popularidad: 0,
      veredicto: veredictoDe(nombre, bytes, equipo, libre),
    };
  }

  /** Búsquedas ya hechas: volver a la pantalla o repetir un texto no espera a Hugging Face. */
  private readonly buscados = new Map<string, Recordado<ModeloGguf[]>>();
  private buscarGguf(consulta: string, autores?: readonly string[]): Promise<ModeloGguf[]> {
    const clave = JSON.stringify([consulta.trim().toLowerCase(), autores ?? null]);
    let r = this.buscados.get(clave);
    if (!r) {
      r = new Recordado(
        () => buscarModelosGguf(this.d.fetch, { consulta, ...(autores ? { autores } : {}) }),
        { frescoMs: 10 * 60_000, viejoMs: 24 * 3_600_000 },
      );
      if (this.buscados.size >= 30) this.buscados.delete(this.buscados.keys().next().value!);
      this.buscados.set(clave, r);
    }
    return r.obtener();
  }

  async lmStudio(consulta: string, autores?: readonly string[]): Promise<ExploradorLmStudioDatos> {
    const [equipo, libre, modelos] = await Promise.all([
      this.d.equipo(),
      this.d.libreLmStudio(),
      this.buscarGguf(consulta, autores),
    ]);
    const entradas = modelos.map((m) => entradaDeGguf(m, equipo, libre));
    return {
      equipo: resumenEquipo(equipo, libre, this.d.carpetaLmStudio?.() ?? null),
      entradas,
      recomendados: recomendarModelos(entradas, []),
      autores: [...(autores?.length ? autores : AUTORES_POR_DEFECTO)],
    };
  }
}

/** La tarjeta de un repositorio GGUF: con su cuantización por omisión como peso de la tarjeta. */
export function entradaDeGguf(
  m: ModeloGguf,
  equipo: InfoEquipo,
  libreBytes: number | null,
): EntradaExplorador {
  const q =
    m.cuantizaciones.find((c) => c.nombre === m.cuantizacionPorDefecto) ?? m.cuantizaciones[0]!;
  return {
    nombre: m.repo,
    familia: m.familia,
    descripcion: '',
    categoria: m.categoria,
    capacidades: [...m.capacidades],
    bytes: q.bytes,
    estimado: false,
    memoriaBytes: memoriaRecomendadaBytes(q.bytes),
    popularidad: m.descargas,
    veredicto: veredictoDe(m.repo, q.bytes, equipo, libreBytes),
    cuantizaciones: m.cuantizaciones.map((c) => ({
      ...c,
      memoriaBytes: memoriaRecomendadaBytes(c.bytes),
      veredicto: veredictoDe(m.repo, c.bytes, equipo, libreBytes),
    })),
    cuantizacionPorDefecto: q.nombre,
  };
}
