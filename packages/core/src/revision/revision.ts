import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { sanear } from '../proyectos/recetas';
import type { Rutas } from '../rutas';
import { escribirAtomico } from '../sitios/urlbase';
import type { Sitio } from '../tipos';
import { contarResueltos, recorrerProyecto } from './motor';
import {
  PAGINAS_REVISION,
  ResultadoRevisionSchema,
  type EstadoRevision,
  type EventoRevision,
  type NavegadorRevision,
  type OpcionesRevision,
  type ProgresoRevision,
  type ResultadoRevision,
} from './tipos';

export interface DepsRevision {
  rutas: Pick<Rutas, 'resultadoRevision'>;
  leerSitios: () => Promise<Sitio[]>;
  /** Dirección local del proyecto, con el puerto y el https que de verdad usa. */
  urlDe: (sitio: Sitio) => Promise<string>;
  /** Valores secretos del proyecto, que nunca salen en un resultado. */
  secretos: (sitio: Sitio) => Promise<string[]>;
  emitir: (e: EventoRevision) => void;
  ahora?: () => Date;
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
  private enCurso: EnCurso | null = null;

  constructor(private readonly d: DepsRevision) {}

  fijarNavegador(fabrica: (url: string) => NavegadorRevision): void {
    this.navegador = fabrica;
  }

  private async sitio(id: string): Promise<Sitio> {
    const s = (await this.d.leerSitios()).find((x) => x.id === id);
    if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${id}`);
    return s;
  }

  async estado(sitioId: string): Promise<EstadoRevision> {
    await this.sitio(sitioId);
    return {
      enCurso: this.enCurso?.sitioId === sitioId ? this.enCurso.progreso : null,
      ultimo: await this.ultimo(sitioId),
    };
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
    if (this.enCurso)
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
        opciones: { maxPaginas: o.maxPaginas, externos: o.externos, conSesion: o.conSesion },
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
