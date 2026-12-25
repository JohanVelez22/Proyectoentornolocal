import { mkdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { sanear } from '../proyectos/recetas';
import type { Rutas } from '../rutas';
import { escribirAtomico } from '../sitios/urlbase';
import type { Sitio } from '../tipos';
import { faltanDependencias } from '../primerosPasos/respuesta';
import type { PasoReceta } from '../proyectos/config';
import { comandoDePaso } from '../proyectos/resumen';
import type { ResultadoReceta } from '../proyectos/recetas';
import { arreglosDeResultado, cambiaLaBase, pasosDeArreglo, causaDelRegistro } from './arreglos';
import { ARREGLOS_REVISION } from './constantes';
import { contarResueltos, recorrerProyecto } from './motor';
import {
  MAX_CAPTURAS_REVISION,
  PAGINAS_REVISION,
  ResultadoRevisionSchema,
  type ArregloPropuesto,
  type ArregloRevision,
  type EstadoRevision,
  type EventoRevision,
  type NavegadorRevision,
  type OpcionesRevision,
  type ProgresoRevision,
  type ResultadoArreglo,
  type ResultadoRevision,
  type ResumenRevision,
} from './tipos';

export interface DepsRevision {
  rutas: Pick<Rutas, 'resultadoRevision' | 'capturasRevision'>;
  leerSitios: () => Promise<Sitio[]>;
  /** Dirección local del proyecto, con el puerto y el https que de verdad usa. */
  urlDe: (sitio: Sitio) => Promise<string>;
  /** Valores secretos del proyecto, que nunca salen en un resultado. */
  secretos: (sitio: Sitio) => Promise<string[]>;
  emitir: (e: EventoRevision) => void;
  /** Receta de WolfCore Dev para esa carpeta (no la del repositorio). */
  receta: (sitio: Sitio) => Promise<PasoReceta[]>;
  /** Corre unos pasos sueltos en el proyecto. Exige «Confiar en este proyecto». */
  correr: (sitio: Sitio, pasos: PasoReceta[]) => Promise<ResultadoReceta>;
  /** La base del proyecto, si es de este equipo. null: otro servidor, o no se sabe cuál es. */
  base: (sitio: Sitio) => Promise<BaseRevision | null>;
  ahora?: () => Date;
}

export interface BaseRevision {
  /** Dónde crearla si falta: la del `.env` que usa el proyecto. null: es un archivo (SQLite). */
  destino: { instancia: string; base: string } | null;
  /** Servicio apagado que hay que encender (null: ya está encendida o es un archivo). */
  apagada: { nombre: string; encender: () => Promise<void> } | null;
  /** Guarda una copia y dice dónde. null si la base todavía no existe. */
  copiar: () => Promise<string | null>;
}

interface EnCurso {
  sitioId: string;
  control: AbortController;
  progreso: ProgresoRevision;
  fin: Promise<void>;
}

/**
 * «Revisar mi proyecto». El navegador lo pone la app (`fijarNavegador`): una ventana oculta que
 * solo lee. Va una revisión a la vez, porque el proyecto y el navegador comparten este equipo.
 */
export class RevisionSitios {
  private navegador: ((url: string) => NavegadorRevision) | null = null;
  private captura: ((url: string, destino: string, senal: AbortSignal) => Promise<boolean>) | null =
    null;
  private enCurso: EnCurso | null = null;
  private arreglando = false;

  constructor(private readonly d: DepsRevision) {}

  fijarNavegador(fabrica: (url: string) => NavegadorRevision): void {
    this.navegador = fabrica;
  }

  /** La app da el navegador que guarda una captura PNG de una dirección local. */
  fijarCaptura(fn: (url: string, destino: string, senal: AbortSignal) => Promise<boolean>): void {
    this.captura = fn;
  }

  private async sitio(id: string): Promise<Sitio> {
    const s = (await this.d.leerSitios()).find((x) => x.id === id);
    if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${id}`);
    return s;
  }

  async estado(sitioId: string): Promise<EstadoRevision> {
    const sitio = await this.sitio(sitioId);
    const ultimo = await this.ultimo(sitioId);
    return {
      enCurso: this.enCurso?.sitioId === sitioId ? this.enCurso.progreso : null,
      ultimo,
      arreglos: ultimo ? await this.propuestos(sitio, ultimo) : [],
    };
  }

  private async planes(
    sitio: Sitio,
    r: ResultadoRevision,
  ): Promise<(ArregloPropuesto & { pasos: PasoReceta[] })[]> {
    const oculta =
      (await causaDelRegistro(sitio.carpeta, new Date(r.inicio))) ??
      ((await faltanDependencias({
        carpeta: sitio.carpeta,
        php: sitio.php,
        conProceso: sitio.puertoProxy !== null,
      }))
        ? 'dependencias'
        : null);
    const pedidos = arreglosDeResultado(r, oculta);
    if (!pedidos.length) return [];
    const receta = await this.d.receta(sitio);
    const conBase = pedidos.some((x) => cambiaLaBase(x.arreglo) || x.arreglo === 'encender_base');
    const base = conBase ? await this.d.base(sitio) : null;
    const res: (ArregloPropuesto & { pasos: PasoReceta[] })[] = [];
    for (const { arreglo, tipos } of pedidos) {
      if (arreglo === 'encender_base') {
        if (base?.apagada)
          res.push({ arreglo, tipos, comandos: [base.apagada.nombre], copia: false, pasos: [] });
        continue;
      }
      // Una base de otro servidor no se toca desde aquí.
      if (cambiaLaBase(arreglo) && !base) continue;
      const pasos = await pasosDeArreglo(arreglo, sitio.carpeta, receta, base?.destino ?? null);
      if (pasos.length)
        res.push({
          arreglo,
          tipos,
          comandos: pasos.map((p) =>
            p.tipo === 'bd-crear'
              ? `CREATE DATABASE ${String(p.args?.['base'])}`
              : p.tipo === 'migrar' && sitio.tipo === 'codeigniter4'
                ? 'php spark migrate'
                : comandoDePaso(p).replace(/ \(CodeIgniter 4:[^)]*\)/, ''),
          ),
          copia: cambiaLaBase(arreglo),
          pasos,
        });
    }
    return res;
  }

  private async propuestos(sitio: Sitio, r: ResultadoRevision): Promise<ArregloPropuesto[]> {
    try {
      return (await this.planes(sitio, r)).map(({ arreglo, tipos, comandos, copia }) => ({
        arreglo,
        tipos,
        comandos,
        copia,
      }));
    } catch (e) {
      console.error('Arreglos de la revisión:', e instanceof Error ? e.message : e);
      return [];
    }
  }

  /**
   * Aplica los arreglos elegidos, en su orden, y se detiene en el primero que falle. Antes de tocar
   * una base guarda su copia: sin copia no se cambia nada.
   */
  async arreglar(
    sitioId: string,
    elegidos: readonly ArregloRevision[],
    confirmado: boolean,
  ): Promise<ResultadoArreglo> {
    if (confirmado !== true)
      throw new ErrorWolf('revision.sin_confirmar', 'Falta confirmar el arreglo.');
    if (!elegidos.length || elegidos.some((a) => !ARREGLOS_REVISION.includes(a)))
      throw new ErrorWolf('revision.opcion_invalida', 'El arreglo no es válido.');
    const sitio = await this.sitio(sitioId);
    if (sitio.confiado !== true)
      throw new ErrorWolf('proyectos.no_confiado', 'Confíe en este proyecto antes de arreglarlo.');
    if (this.enCurso || this.arreglando)
      throw new ErrorWolf('revision.en_curso', 'Ya hay una revisión o un arreglo en marcha.');
    this.arreglando = true;
    const hechos: ArregloRevision[] = [];
    let copia: string | undefined;
    try {
      const ultimo = await this.ultimo(sitioId);
      const planes = ultimo ? await this.planes(sitio, ultimo) : [];
      for (const plan of planes.filter((x) => elegidos.includes(x.arreglo))) {
        if (plan.arreglo === 'encender_base') {
          await (await this.d.base(sitio))?.apagada?.encender();
          hechos.push(plan.arreglo);
          continue;
        }
        if (plan.copia && copia === undefined) {
          try {
            copia = (await (await this.d.base(sitio))!.copiar()) ?? undefined;
          } catch (e) {
            throw new ErrorWolf(
              'revision.sin_copia',
              `No se pudo copiar la base y no se cambió nada: ${e instanceof Error ? e.message : String(e)}`,
            );
          }
        }
        const r = await this.d.correr(sitio, plan.pasos);
        if (r.estado !== 'lista')
          return {
            ok: false,
            hechos,
            ...(r.mensaje ? { mensaje: r.mensaje } : {}),
            ...(copia ? { copia } : {}),
          };
        hechos.push(plan.arreglo);
      }
      return { ok: hechos.length > 0, hechos, ...(copia ? { copia } : {}) };
    } finally {
      this.arreglando = false;
    }
  }

  /** Proyectos cuya última revisión dejó algo por arreglar. */
  async resumen(): Promise<ResumenRevision[]> {
    const res: ResumenRevision[] = [];
    for (const s of await this.d.leerSitios()) {
      const r = await this.ultimo(s.id);
      const graves = r?.hallazgos.filter((h) => h.nivel === 'grave').length ?? 0;
      if (!r || !graves) continue;
      res.push({
        sitioId: s.id,
        nombre: s.nombre || s.dominio,
        inicio: r.inicio,
        graves,
        avisos: r.hallazgos.filter((h) => h.nivel === 'aviso').length,
      });
    }
    return res;
  }

  async ultimo(sitioId: string): Promise<ResultadoRevision | null> {
    const texto = await readFile(this.d.rutas.resultadoRevision(sitioId), 'utf8').catch(() => null);
    if (texto === null) return null;
    try {
      const r = ResultadoRevisionSchema.safeParse(JSON.parse(texto));
      return r.success ? r.data : null;
    } catch {
      return null;
    }
  }

  async iniciar(sitioId: string, o: OpcionesRevision): Promise<ResultadoRevision> {
    if (!(PAGINAS_REVISION as readonly number[]).includes(o.maxPaginas))
      throw new ErrorWolf('revision.opcion_invalida', 'El número de páginas no es válido.');
    const sitio = await this.sitio(sitioId);
    if (!this.navegador)
      throw new ErrorWolf('revision.no_disponible', 'La revisión no está disponible.');
    if (this.enCurso || this.arreglando)
      throw new ErrorWolf(
        'revision.en_curso',
        'Ya hay una revisión en marcha. Espere a que termine o deténgala.',
      );
    let terminar!: () => void;
    const c: EnCurso = {
      sitioId,
      control: new AbortController(),
      progreso: { fase: o.conSesion ? 'sesion' : 'paginas', hechas: 0, total: 1, actual: '/' },
      fin: new Promise<void>((r) => {
        terminar = r;
      }),
    };
    this.enCurso = c;
    let navegador: NavegadorRevision | null = null;
    try {
      const url = await this.d.urlDe(sitio);
      const secretos = (await this.d.secretos(sitio).catch(() => [] as string[]))
        .filter((v) => v.length >= 4)
        .sort((a, b) => b.length - a.length);
      const limpiar = (t: string): string => {
        let r = sanear(t);
        for (const s of secretos) if (r.includes(s)) r = r.split(s).join('••••');
        return r;
      };
      navegador = this.navegador(url);
      const r = await recorrerProyecto({
        url,
        opciones: {
          maxPaginas: o.maxPaginas,
          externos: o.externos,
          conSesion: o.conSesion,
          capturas: o.capturas,
        },
        navegador,
        senal: c.control.signal,
        limpiar,
        alAvance: (progreso) => {
          c.progreso = progreso;
          this.d.emitir({ sitioId, tipo: 'progreso', progreso });
        },
        ...(this.d.ahora ? { ahora: this.d.ahora } : {}),
      });
      r.resueltos = contarResueltos(await this.ultimo(sitioId), r);
      if (o.capturas && this.captura && r.estado === 'lista' && !c.control.signal.aborted) {
        r.capturas = await this.capturarEvidencia(sitioId, url, r, c.control.signal);
      }
      // Detenerla a medias no borra la última revisión completa.
      if (r.estado !== 'cancelada')
        await this.guardar(sitioId, r).catch((e: unknown) =>
          console.error('No se pudo guardar la revisión:', e),
        );
      this.d.emitir({ sitioId, tipo: 'fin', resultado: r });
      return r;
    } finally {
      await navegador?.cerrar().catch(() => undefined);
      this.enCurso = null;
      terminar();
    }
  }

  private async guardar(sitioId: string, r: ResultadoRevision): Promise<void> {
    const ruta = this.d.rutas.resultadoRevision(sitioId);
    await mkdir(path.dirname(ruta), { recursive: true });
    await escribirAtomico(ruta, Buffer.from(`${JSON.stringify(r, null, 2)}\n`, 'utf8'));
  }

  /** Captura la portada y las páginas con problemas (hasta el tope), como evidencia. */
  private async capturarEvidencia(
    sitioId: string,
    url: string,
    r: ResultadoRevision,
    senal: AbortSignal,
  ): Promise<ResultadoRevision['capturas']> {
    const captura = this.captura;
    if (!captura) return [];
    let origen: string;
    try {
      origen = new URL(url).origin;
    } catch {
      return [];
    }
    const rutas = ['/', ...r.paginas.filter((p) => p.problemas > 0).map((p) => p.ruta)];
    const unicas = [...new Set(rutas)].slice(0, MAX_CAPTURAS_REVISION);
    const carpeta = this.d.rutas.capturasRevision(sitioId);
    await rm(carpeta, { recursive: true, force: true }).catch(() => undefined);
    await mkdir(carpeta, { recursive: true }).catch(() => undefined);
    const capturas: ResultadoRevision['capturas'] = [];
    for (let i = 0; i < unicas.length; i++) {
      if (senal.aborted) break;
      const ruta = unicas[i]!;
      const archivo = `pagina-${i}.png`;
      const destino = path.join(carpeta, archivo);
      const absoluta = origen + (ruta.startsWith('/') ? ruta : '/' + ruta);
      const ok = await captura(absoluta, destino, senal).catch(() => false);
      if (ok) capturas.push({ titulo: ruta.slice(0, 2000), archivo });
    }
    return capturas;
  }

  /** Borra las capturas de evidencia de una revisión (el resultado se queda sin ellas). */
  async borrarCapturas(sitioId: string): Promise<void> {
    await rm(this.d.rutas.capturasRevision(sitioId), { recursive: true, force: true }).catch(
      () => undefined,
    );
    const u = await this.ultimo(sitioId);
    if (u && u.capturas.length > 0) {
      await this.guardar(sitioId, { ...u, capturas: [] }).catch(() => undefined);
    }
  }

  cancelar(sitioId: string): boolean {
    if (this.enCurso?.sitioId !== sitioId) return false;
    this.enCurso.control.abort();
    return true;
  }

  /** Al cerrar la app. */
  async cerrar(plazoMs = 5000): Promise<void> {
    const c = this.enCurso;
    if (!c) return;
    c.control.abort();
    await Promise.race([c.fin, new Promise((r) => setTimeout(r, plazoMs).unref())]);
  }
}
