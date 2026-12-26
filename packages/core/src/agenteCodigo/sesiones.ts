import { randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { MensajeChatIa } from '../ia/proveedores';
import type { PasoAgente } from './agente';
import { bloquesDe, componer, contar, partesDe, type ParteCambio } from './bloques';
import {
  borrarArchivo,
  MAX_ARCHIVO_AGENTE,
  escribirArchivo,
  leerArchivo,
  rutaAgente,
  type TextoAgente,
} from './proyecto';

/**
 * Las propuestas del agente y lo que la persona decide de cada una. Una sesión es una conversación
 * sobre un proyecto: varias peticiones, y por cada archivo tocado, sus bloques.
 *
 * Regla de oro: antes de escribir se lee el disco y tiene que estar EXACTAMENTE como lo dejó la
 * última decisión. Si la persona (u otro programa) lo cambió mientras tanto, no se escribe nada.
 * Las sesiones se guardan en los datos de WolfCore Dev para poder deshacer también otro día.
 */
export type DecisionAgente = 'aceptar' | 'rechazar' | 'deshacer';
export type EstadoBloque = 'pendiente' | 'aceptado' | 'rechazado';

interface Cambio {
  /** Como estaba antes de que el agente lo tocara por primera vez en esta sesión. */
  original: string | null;
  antes: string | null;
  despues: string | null;
  formato: { crlf: boolean; bom: boolean };
  aceptados: number[];
  rechazados: number[];
}
/** De qué hallazgo viene un cambio: permite ver después qué se arregló y volver a comprobarlo. */
export const SECCIONES_ORIGEN = [
  'funcionamiento',
  'seguridad',
  'recorridos',
  'pruebas',
  'apertura',
] as const;
export interface OrigenArreglo {
  seccion: (typeof SECCIONES_ORIGEN)[number];
  /** El hallazgo dentro de su sección (`inyeccion_sql`, `imagen_rota`, el nombre del recorrido…). */
  clave: string;
  titulo: string;
}
export interface TurnoAgente {
  peticion: string;
  respuesta: string;
  motor: string;
  fecha: string;
  pasos: PasoAgente[];
  /** Archivos que propuso cambiar en este turno. */
  archivos: string[];
  /** Se paró antes de acabar (la persona, o el tope de pasos). */
  aMedias: boolean;
  /** El plan con el que empezó, si lo dio. */
  plan?: string[];
  origen?: OrigenArreglo;
}
interface Sesion {
  v: 1;
  id: string;
  sitioId: string;
  carpeta: string;
  creada: string;
  turnos: TurnoAgente[];
  archivos: Record<string, Cambio>;
}

export interface CambioAgente {
  ruta: string;
  tipo: 'nuevo' | 'cambia' | 'borra';
  mas: number;
  menos: number;
  partes: (ParteCambio & { estado?: EstadoBloque })[];
  pendientes: number;
  aceptados: number;
  /** El archivo cambió por fuera desde la última decisión: hay que volver a pedirlo. */
  ajeno: boolean;
}
export interface SesionPublicaAgente {
  id: string;
  sitioId: string;
  creada: string;
  turnos: TurnoAgente[];
  archivos: CambioAgente[];
}
export interface ResumenSesionAgente {
  id: string;
  sitioId: string;
  fecha: string;
  titulo: string;
  archivos: number;
  pendientes: number;
  aceptados: number;
  /** Los hallazgos de «Revisar proyecto» que se quisieron arreglar en ella. */
  origenes: OrigenArreglo[];
}

const ID = /^[0-9a-f-]{36}$/;
const MAX_SESIONES = 40;

const partes = (c: Cambio): ParteCambio[] =>
  c.antes === null || c.despues === null
    ? [{ tipo: 'bloque', n: 0, quita: c.antes ?? '', pone: c.despues ?? '' }]
    : partesDe(c.antes, c.despues);

/** Lo que debe haber en el disco con estos bloques aceptados. */
function enDisco(c: Cambio, aceptados: readonly number[]): string | null {
  if (c.antes === null || c.despues === null) return aceptados.includes(0) ? c.despues : c.antes;
  return componer(partes(c), new Set(aceptados));
}

/** Un cambio tal como se enseña. null si no queda ningún bloque. */
function publicoDe(ruta: string, c: Cambio, real: string | null | undefined): CambioAgente | null {
  const ps = partes(c);
  const bloques = bloquesDe(ps);
  if (bloques.length === 0) return null;
  const { mas, menos } = contar(ps);
  return {
    ruta,
    tipo: c.antes === null ? 'nuevo' : c.despues === null ? 'borra' : 'cambia',
    mas,
    menos,
    partes: ps.map((p) =>
      p.tipo === 'igual'
        ? p
        : {
            ...p,
            estado: c.aceptados.includes(p.n)
              ? 'aceptado'
              : c.rechazados.includes(p.n)
                ? 'rechazado'
                : 'pendiente',
          },
    ),
    pendientes: bloques.filter((n) => !c.aceptados.includes(n) && !c.rechazados.includes(n)).length,
    aceptados: c.aceptados.length,
    ajeno: real !== enDisco(c, c.aceptados),
  };
}

export class SesionesAgente {
  private readonly vivas = new Map<string, Sesion>();
  private cola: Promise<unknown> = Promise.resolve();

  constructor(private readonly d: { carpeta(): string; ahora?: () => Date }) {}

  /** Las decisiones van de una en una: dos clics rápidos nunca se pisan. */
  private enFila<T>(fn: () => Promise<T>): Promise<T> {
    const r = this.cola.then(fn, fn);
    this.cola = r.catch(() => undefined);
    return r;
  }

  private archivo(id: string): string {
    if (!ID.test(id)) throw new ErrorWolf('agente.sesion_no_existe', 'Esa sesión ya no existe.');
    return path.join(this.d.carpeta(), `${id}.json`);
  }

  async obtener(id: string): Promise<Sesion> {
    const ruta = this.archivo(id);
    const viva = this.vivas.get(id);
    if (viva) return viva;
    try {
      const s = JSON.parse(await readFile(ruta, 'utf8')) as Sesion;
      if (s.v !== 1 || s.id !== id || typeof s.archivos !== 'object') throw new Error('forma');
      this.vivas.set(id, s);
      return s;
    } catch {
      throw new ErrorWolf('agente.sesion_no_existe', 'Esa sesión ya no existe.');
    }
  }

  crear(sitioId: string, carpeta: string): Sesion {
    const s: Sesion = {
      v: 1,
      id: randomUUID(),
      sitioId,
      carpeta,
      creada: (this.d.ahora?.() ?? new Date()).toISOString(),
      turnos: [],
      archivos: {},
    };
    this.vivas.set(s.id, s);
    return s;
  }

  private async guardar(s: Sesion): Promise<void> {
    const ruta = this.archivo(s.id);
    await mkdir(path.dirname(ruta), { recursive: true });
    const aparte = `${ruta}.tmp`;
    await writeFile(aparte, JSON.stringify(s), { encoding: 'utf8', mode: 0o600 });
    await rename(aparte, ruta);
  }

  /** Lo que ve el agente al empezar un turno: lo aceptado ya está en el disco; lo pendiente, aquí. */
  propuesto(s: Sesion): Map<string, string | null> {
    const r = new Map<string, string | null>();
    for (const [ruta, c] of Object.entries(s.archivos)) {
      const vivos = bloquesDe(partes(c)).filter((n) => !c.rechazados.includes(n));
      if (vivos.some((n) => !c.aceptados.includes(n))) r.set(ruta, enDisco(c, vivos));
    }
    return r;
  }

  /** Los turnos de antes, en corto, para que el agente sepa de qué se venía hablando. */
  previos(s: Sesion): MensajeChatIa[] {
    return s.turnos.slice(-6).flatMap((t): MensajeChatIa[] => [
      { rol: 'usuario', texto: t.peticion.slice(0, 2000) },
      {
        rol: 'asistente',
        texto: `${t.respuesta.slice(0, 1500) || 'Done.'}${t.archivos.length > 0 ? `\n(Files proposed: ${t.archivos.slice(0, 20).join(', ')})` : ''}`,
      },
    ]);
  }

  /** Guarda lo que propuso el agente para un archivo. Devuelve false si no hay nada que cambiar. */
  async proponer(s: Sesion, cruda: string, despues: string | null): Promise<boolean> {
    const ruta = rutaAgente(cruda);
    const previo = s.archivos[ruta];
    const disco: TextoAgente | null = await leerArchivo(s.carpeta, ruta);
    const antes = disco?.texto ?? null;
    if (antes === despues) {
      // Volvió a dejarlo como está: ya no hay nada pendiente en él.
      if (previo && previo.original === antes) delete s.archivos[ruta];
      else if (previo)
        Object.assign(previo, { antes, despues: antes, aceptados: [], rechazados: [] });
      return false;
    }
    s.archivos[ruta] = {
      original: previo ? previo.original : antes,
      antes,
      despues,
      formato: disco
        ? { crlf: disco.crlf, bom: disco.bom }
        : (previo?.formato ?? { crlf: false, bom: false }),
      aceptados: [],
      rechazados: [],
    };
    return true;
  }

  async cerrarTurno(s: Sesion, t: TurnoAgente): Promise<void> {
    s.turnos.push(t);
    await this.enFila(() => this.guardar(s));
    await this.podar();
  }

  /** Acepta, rechaza o deshace bloques de un archivo (todos si no se dice cuáles). */
  decidir(
    id: string,
    cruda: string,
    decision: DecisionAgente,
    bloques?: readonly number[],
  ): Promise<SesionPublicaAgente> {
    return this.enFila(async () => {
      const s = await this.obtener(id);
      await this.aplicar(s, cruda, decision, bloques);
      await this.guardar(s);
      return this.publica(s);
    });
  }

  /** Lo mismo con todos los archivos. Si uno falla, los demás quedan hechos y se dice cuál falló. */
  decidirTodo(
    id: string,
    decision: DecisionAgente,
  ): Promise<{ sesion: SesionPublicaAgente; fallos: string[] }> {
    return this.enFila(async () => {
      const s = await this.obtener(id);
      const fallos: string[] = [];
      for (const ruta of Object.keys(s.archivos)) {
        const c = s.archivos[ruta]!;
        const todos = bloquesDe(partes(c));
        const toca =
          decision === 'deshacer'
            ? todos.filter((n) => c.aceptados.includes(n) || c.rechazados.includes(n))
            : todos.filter((n) => !c.aceptados.includes(n) && !c.rechazados.includes(n));
        if (toca.length === 0) continue;
        await this.aplicar(s, ruta, decision, toca).catch(() => fallos.push(ruta));
      }
      await this.guardar(s);
      return { sesion: await this.publica(s), fallos };
    });
  }

  private async aplicar(
    s: Sesion,
    cruda: string,
    decision: DecisionAgente,
    bloques?: readonly number[],
  ): Promise<void> {
    const ruta = rutaAgente(cruda);
    const c = Object.hasOwn(s.archivos, ruta) ? s.archivos[ruta] : undefined;
    if (!c) throw new ErrorWolf('agente.sesion_no_existe', 'Ese cambio ya no existe.');
    const todos = bloquesDe(partes(c));
    const elegidos = (bloques ?? todos).filter((n) => todos.includes(n));
    const aceptados = c.aceptados.filter((n) => !elegidos.includes(n));
    const rechazados = c.rechazados.filter((n) => !elegidos.includes(n));
    if (decision === 'aceptar') aceptados.push(...elegidos);
    if (decision === 'rechazar') rechazados.push(...elegidos);
    const esperado = enDisco(c, c.aceptados);
    const nuevo = enDisco(c, aceptados);
    if (nuevo !== esperado) {
      const real = (await leerArchivo(s.carpeta, ruta))?.texto ?? null;
      if (real !== nuevo) {
        if (real !== esperado) {
          throw new ErrorWolf(
            'agente.cambio_fuera',
            'El archivo cambió por fuera después de la propuesta. No se tocó nada.',
            { ruta: ruta.slice(0, 190) },
          );
        }
        if (nuevo === null) await borrarArchivo(s.carpeta, ruta);
        else await escribirArchivo(s.carpeta, ruta, { ...c.formato, texto: nuevo });
      }
    }
    c.aceptados = aceptados;
    c.rechazados = rechazados;
  }

  async publica(s: Sesion): Promise<SesionPublicaAgente> {
    const archivos: CambioAgente[] = [];
    for (const [ruta, c] of Object.entries(s.archivos)) {
      const real = await leerArchivo(s.carpeta, ruta).then(
        (t) => t?.texto ?? null,
        () => undefined,
      );
      const pub = publicoDe(ruta, c, real);
      if (pub) archivos.push(pub);
    }
    return { id: s.id, sitioId: s.sitioId, creada: s.creada, turnos: s.turnos, archivos };
  }

  /**
   * Cómo se verá un archivo que el agente está proponiendo ahora mismo, antes de cerrar el turno:
   * contra el disco y lo que ya había pendiente en la sesión. No guarda nada.
   */
  async vistaPrevia(
    s: Sesion,
    cruda: string,
    despues: string | null,
  ): Promise<CambioAgente | null> {
    const ruta = rutaAgente(cruda);
    const antes = (await leerArchivo(s.carpeta, ruta).catch(() => null))?.texto ?? null;
    if (antes === despues) return null;
    const c: Cambio = {
      original: antes,
      antes,
      despues,
      formato: { crlf: false, bom: false },
      aceptados: [],
      rechazados: [],
    };
    return publicoDe(ruta, c, antes);
  }

  /** Lo que quedaría en el archivo con todo lo propuesto menos lo rechazado: de ahí parte editarlo. */
  contenido(id: string, cruda: string): Promise<string | null> {
    return this.enFila(async () => {
      const s = await this.obtener(id);
      const ruta = rutaAgente(cruda);
      const c = Object.hasOwn(s.archivos, ruta) ? s.archivos[ruta] : undefined;
      if (!c) throw new ErrorWolf('agente.sesion_no_existe', 'Ese cambio ya no existe.');
      const vivos = bloquesDe(partes(c)).filter((n) => !c.rechazados.includes(n));
      return enDisco(c, vivos);
    });
  }

  /**
   * La persona retoca a mano lo propuesto (añadir un texto, un emoji…): lo suyo pasa a ser la
   * propuesta de ese archivo, comparada con lo que hay ahora en el disco, y se acepta como las demás.
   */
  editar(id: string, cruda: string, texto: string): Promise<SesionPublicaAgente> {
    return this.enFila(async () => {
      const s = await this.obtener(id);
      const ruta = rutaAgente(cruda);
      if (!Object.hasOwn(s.archivos, ruta))
        throw new ErrorWolf('agente.sesion_no_existe', 'Ese cambio ya no existe.');
      // En bytes, como al leerlo del disco: si no, luego no se podría deshacer.
      if (Buffer.byteLength(texto, 'utf8') > MAX_ARCHIVO_AGENTE)
        throw new ErrorWolf('chat.mensaje_largo', 'El archivo es demasiado grande.', {
          maximo: MAX_ARCHIVO_AGENTE,
        });
      await this.proponer(s, ruta, texto);
      await this.guardar(s);
      return this.publica(s);
    });
  }

  private async ids(): Promise<string[]> {
    const l = await readdir(this.d.carpeta()).catch(() => [] as string[]);
    return l
      .filter((n) => n.endsWith('.json') && ID.test(n.slice(0, -5)))
      .map((n) => n.slice(0, -5));
  }

  async lista(sitioId?: string): Promise<ResumenSesionAgente[]> {
    const r: ResumenSesionAgente[] = [];
    for (const id of await this.ids()) {
      const s = await this.obtener(id).catch(() => null);
      if (!s || (sitioId !== undefined && s.sitioId !== sitioId) || s.turnos.length === 0) continue;
      const cs = Object.values(s.archivos);
      const decididos = cs.map(
        (c) => bloquesDe(partes(c)).length - c.aceptados.length - c.rechazados.length,
      );
      r.push({
        id,
        sitioId: s.sitioId,
        fecha: s.turnos[s.turnos.length - 1]!.fecha,
        titulo: s.turnos[0]!.peticion.slice(0, 120),
        archivos: cs.length,
        pendientes: decididos.reduce((a, b) => a + b, 0),
        aceptados: cs.reduce((a, c) => a + c.aceptados.length, 0),
        origenes: s.turnos.flatMap((t) => (t.origen ? [t.origen] : [])),
      });
    }
    return r.sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  borrar(id: string): Promise<void> {
    return this.enFila(async () => {
      await unlink(this.archivo(id)).catch(() => undefined);
      this.vivas.delete(id);
    });
  }

  private async podar(): Promise<void> {
    const l = await this.lista();
    for (const s of l.slice(MAX_SESIONES)) await this.borrar(s.id);
  }
}
