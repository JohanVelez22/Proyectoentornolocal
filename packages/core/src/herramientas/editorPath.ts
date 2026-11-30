import { readdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { AccesoPathSistema, AccesoPathUsuario } from '../plataforma/tipos';
import type { Rutas } from '../rutas';
import { copiaConFecha } from './copiaConFecha';
import { AVISO_TERMINAL_NUEVA, conCerrojoPath } from './pathUsuario';

/**
 * Editor del PATH (G2h). Por omisión el del USUARIO (HKCU, sin permisos de administrador); el del
 * SISTEMA se puede ver y, solo con la confirmación explícita («sí») y un UAC, también editar.
 *
 * - El valor se lee SIN expandir (`%VARIABLES%` tal cual) y cada entrada se muestra además con su
 *   «ruta real» (expandida); en rojo las que no existen, y se marcan las repetidas.
 * - Todo cambio se prepara en la ventana y no se guarda hasta «Guardar»: antes hay vista previa
 *   del valor resultante y de las diferencias. Antes de guardar se hace una copia con fecha del
 *   valor anterior (`etc/path-respaldos/`), y «Deshacer» devuelve el último guardado.
 * - Se rechazan entradas con `;`, comillas, caracteres de control, NUL, `<>|?*` o `%` sin pareja,
 *   y valores que pasan el tope de longitud. El valor guardado debe seguir siendo el que se
 *   mostró (si otro programa lo cambió, no se pisa).
 * - El registro, el sistema de archivos y el entorno entran inyectados: las pruebas no tocan nada real.
 */

export type AmbitoPath = 'usuario' | 'sistema';

/** Por encima de `aviso` algunos programas antiguos (setx) truncan; `usuario` y `sistema` son los topes duros. */
export const TOPES_PATH = { aviso: 1024, usuario: 8191, sistema: 2047 } as const;

export type RazonEntradaPath =
  'vacia' | 'punto_y_coma' | 'comillas' | 'control' | 'caracteres' | 'porcentaje' | 'larga';

const MAX_ENTRADA = 1024;

/** `null` si la entrada es válida; si no, la razón. */
export function validarEntradaPath(e: string): RazonEntradaPath | null {
  if (e.trim() === '') return 'vacia';
  if (e.length > MAX_ENTRADA) return 'larga';
  if (e.includes(';')) return 'punto_y_coma';
  if (e.includes('"') || /[‘’“”]/.test(e)) return 'comillas';
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(e)) return 'control';
  if (/[<>|?*]/.test(e)) return 'caracteres';
  if ((e.match(/%/g) ?? []).length % 2 !== 0) return 'porcentaje';
  return null;
}

/** Variables de entorno sin distinguir mayúsculas (como Windows). */
function mapaEntorno(entorno: Record<string, string | undefined>): Map<string, string> {
  const m = new Map<string, string>();
  for (const [k, v] of Object.entries(entorno)) if (v !== undefined) m.set(k.toLowerCase(), v);
  return m;
}

/** Expande `%VARIABLES%`; las que no existen quedan tal cual y se listan en `sinResolver`. */
export function expandirVariables(
  valor: string,
  entorno: Record<string, string | undefined>,
): { real: string; sinResolver: string[] } {
  const m = mapaEntorno(entorno);
  const sinResolver: string[] = [];
  const real = valor.replace(/%([^%]+)%/g, (todo, nombre: string) => {
    const v = m.get(nombre.toLowerCase());
    if (v === undefined) {
      sinResolver.push(nombre);
      return todo;
    }
    return v;
  });
  return { real, sinResolver };
}

/** Clave para comparar entradas: sin distinguir mayúsculas ni `/`, sin barra final. */
export const claveEntradaPath = (e: string): string =>
  e.trim().replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase();

export interface FilaPath {
  /** Tal cual está guardada (con `%VARIABLES%`). */
  valor: string;
  /** Con las variables expandidas. */
  real: string;
  /** La carpeta existe (las rutas de red no se comprueban y cuentan como existentes). */
  existe: boolean;
  /** Ya aparece antes en la lista (misma ruta real). */
  duplicada: boolean;
  /** Usa una variable que no existe. */
  sinResolver: boolean;
  /** Ruta de red (`\\servidor\…`): no se comprobó. */
  red: boolean;
  invalida: RazonEntradaPath | null;
}

export interface DepsAnalisisPath {
  entorno: Record<string, string | undefined>;
  /** ¿Existe esa carpeta? (inyectable; las pruebas no miran el disco real). */
  existe: (ruta: string) => Promise<boolean>;
}

/** Une una lista de entradas con `;`. */
export const componerPath = (entradas: readonly string[]): string => entradas.join(';');

/** Parte un valor en entradas no vacías (sin quitar nada más). */
export const partirPath = (valor: string): string[] =>
  valor.split(';').filter((p) => p.trim() !== '');

export async function analizarPath(
  entradas: readonly string[],
  d: DepsAnalisisPath,
): Promise<FilaPath[]> {
  const vistas = new Set<string>();
  const filas: FilaPath[] = [];
  for (const valor of entradas) {
    const { real, sinResolver } = expandirVariables(valor, d.entorno);
    const red = /^\\\\/.test(real.replace(/\//g, '\\'));
    const invalida = validarEntradaPath(valor);
    const clave = claveEntradaPath(real);
    const duplicada = vistas.has(clave);
    vistas.add(clave);
    const existe =
      invalida !== null || sinResolver.length > 0 ? false : red ? true : await d.existe(real);
    filas.push({
      valor,
      real,
      existe,
      duplicada,
      sinResolver: sinResolver.length > 0,
      red,
      invalida,
    });
  }
  return filas;
}

export interface OpcionesLimpiarPath {
  inexistentes: boolean;
  duplicadas: boolean;
}

/** Quita las entradas que no existen y/o las repetidas (se queda la primera). */
export function limpiarPath(filas: readonly FilaPath[], o: OpcionesLimpiarPath): string[] {
  return filas
    .filter((f) => !(o.inexistentes && !f.existe) && !(o.duplicadas && f.duplicada))
    .map((f) => f.valor);
}

export interface DiferenciaPath {
  tipo: 'agregada' | 'quitada' | 'movida';
  valor: string;
}

/** Qué cambia entre dos listas: entradas agregadas, quitadas y las que cambian de orden relativo. */
export function diferenciasPath(
  antes: readonly string[],
  despues: readonly string[],
): DiferenciaPath[] {
  const clavesAntes = antes.map(claveEntradaPath);
  const clavesDespues = despues.map(claveEntradaPath);
  const enAntes = new Set(clavesAntes);
  const enDespues = new Set(clavesDespues);
  const salida: DiferenciaPath[] = [];
  const vistoQ = new Set<string>();
  antes.forEach((v, i) => {
    const k = clavesAntes[i]!;
    if (!enDespues.has(k) && !vistoQ.has(k)) {
      vistoQ.add(k);
      salida.push({ tipo: 'quitada', valor: v });
    }
  });
  const vistoA = new Set<string>();
  despues.forEach((v, i) => {
    const k = clavesDespues[i]!;
    if (!enAntes.has(k) && !vistoA.has(k)) {
      vistoA.add(k);
      salida.push({ tipo: 'agregada', valor: v });
    }
  });
  // Orden relativo de las que están en las dos listas (la primera aparición de cada una).
  const comunes = (claves: string[], valores: readonly string[], otro: Set<string>) => {
    const visto = new Set<string>();
    const lista: { k: string; v: string }[] = [];
    claves.forEach((k, i) => {
      if (otro.has(k) && !visto.has(k)) {
        visto.add(k);
        lista.push({ k, v: valores[i]! });
      }
    });
    return lista;
  };
  const a = comunes(clavesAntes, antes, enDespues);
  const b = comunes(clavesDespues, despues, enAntes);
  b.forEach((x, i) => {
    if (a[i]?.k !== x.k) salida.push({ tipo: 'movida', valor: x.v });
  });
  return salida;
}

export interface EstadoPath {
  ambito: AmbitoPath;
  /** Valor tal cual está guardado; es el que `guardar` exige como base. */
  valor: string;
  tipo: string;
  entradas: FilaPath[];
  longitud: number;
  topeAviso: number;
  tope: number;
  /** Cuántos respaldos hay para «Deshacer». */
  respaldos: number;
}

export interface VistaPreviaPath {
  valor: string;
  longitud: number;
  tope: number;
  excede: boolean;
  avisoLongitud: boolean;
  diferencias: DiferenciaPath[];
  invalidas: { indice: number; valor: string; razon: RazonEntradaPath }[];
  /** Cada entrada del resultado con su ruta real y su estado. */
  filas: FilaPath[];
}

export interface RespaldoPath {
  /** Nombre del archivo (identifica el respaldo). */
  id: string;
  ambito: AmbitoPath;
  fecha: string;
  valor: string;
  tipo: string;
}

export interface ResultadoGuardarPath {
  ambito: AmbitoPath;
  /** Respaldo con fecha del valor anterior (null si no había nada que respaldar). */
  respaldo: string | null;
  aviso: string;
  valor: string;
}

export interface OpcionesGuardarPath {
  /** Debe ser exactamente `true`: es el clic de «Guardar». */
  confirmado: boolean;
  /** Para el PATH del sistema: debe ser exactamente `true` (el «sí» de la persona). */
  confirmadoSistema?: boolean;
  /** El valor que se mostró (si ya cambió, no se guarda). */
  base: string;
}

export interface DepsEditorPath extends DepsAnalisisPath {
  rutas: Rutas;
  /** Acceso al PATH del usuario con el respaldo ORIGINAL ya configurado por quien lo crea. */
  usuario: AccesoPathUsuario;
  /** El PATH del sistema; sin él, el del sistema no está disponible. */
  sistema?: AccesoPathSistema;
  ahora?: () => Date;
}

const PREFIJO = (a: AmbitoPath): string => `path-${a}`;
const MAX_RESPALDOS = 30;

export const carpetaRespaldosPath = (rutas: Rutas): string =>
  path.join(rutas.base, 'etc', 'path-respaldos');

export class EditorPath {
  constructor(private readonly d: DepsEditorPath) {}

  private tope(a: AmbitoPath): number {
    return a === 'sistema' ? TOPES_PATH.sistema : TOPES_PATH.usuario;
  }

  private async crudo(a: AmbitoPath): Promise<{ valor: string; tipo: string }> {
    if (a === 'sistema') {
      if (!this.d.sistema) {
        throw new ErrorWolf(
          'herramientas.path_no_guardado',
          'El PATH del sistema no está disponible.',
          {
            motivo: 'no-disponible',
          },
        );
      }
      return this.d.sistema.valorCrudo();
    }
    if (this.d.usuario.valorCrudo) return this.d.usuario.valorCrudo();
    return { valor: (await this.d.usuario.leer()).join(';'), tipo: 'ExpandString' };
  }

  async leer(ambito: AmbitoPath): Promise<EstadoPath> {
    const { valor, tipo } = await this.crudo(ambito);
    return {
      ambito,
      valor,
      tipo,
      entradas: await analizarPath(partirPath(valor), this.d),
      longitud: valor.length,
      topeAviso: TOPES_PATH.aviso,
      tope: this.tope(ambito),
      respaldos: (await this.respaldos(ambito)).length,
    };
  }

  /** Qué quedaría si se guardara esto (no toca nada). */
  async vistaPrevia(ambito: AmbitoPath, nuevas: readonly string[]): Promise<VistaPreviaPath> {
    const { valor: actual } = await this.crudo(ambito);
    const valor = componerPath(nuevas);
    const invalidas = nuevas.flatMap((v, indice) => {
      const razon = validarEntradaPath(v);
      return razon ? [{ indice, valor: v, razon }] : [];
    });
    return {
      valor,
      longitud: valor.length,
      tope: this.tope(ambito),
      excede: valor.length > this.tope(ambito),
      avisoLongitud: valor.length > TOPES_PATH.aviso,
      diferencias: diferenciasPath(partirPath(actual), nuevas),
      invalidas,
      filas: await analizarPath(nuevas, this.d),
    };
  }

  async respaldos(ambito: AmbitoPath): Promise<RespaldoPath[]> {
    const dir = carpetaRespaldosPath(this.d.rutas);
    let nombres: string[];
    try {
      nombres = await readdir(dir);
    } catch {
      return [];
    }
    const salida: RespaldoPath[] = [];
    for (const n of nombres.filter((x) => x.startsWith(`${PREFIJO(ambito)}-`)).sort()) {
      try {
        const j = JSON.parse(await readFile(path.join(dir, n), 'utf8')) as Record<string, unknown>;
        if (
          j['ambito'] === ambito &&
          typeof j['valor'] === 'string' &&
          typeof j['tipo'] === 'string' &&
          typeof j['fecha'] === 'string'
        ) {
          salida.push({ id: n, ambito, fecha: j['fecha'], valor: j['valor'], tipo: j['tipo'] });
        }
      } catch {
        // Un archivo que no se entiende no cuenta como respaldo.
      }
    }
    return salida;
  }

  private async respaldar(ambito: AmbitoPath, valor: string, tipo: string): Promise<string> {
    const ahora = (this.d.ahora ?? (() => new Date()))();
    const ruta = await copiaConFecha(
      carpetaRespaldosPath(this.d.rutas),
      PREFIJO(ambito),
      JSON.stringify({ ambito, fecha: ahora.toISOString(), valor, tipo }),
      ahora,
    );
    // Solo se conservan los últimos.
    const todos = await this.respaldos(ambito);
    for (const viejo of todos.slice(0, Math.max(0, todos.length - MAX_RESPALDOS))) {
      await rm(path.join(carpetaRespaldosPath(this.d.rutas), viejo.id), { force: true });
    }
    return ruta;
  }

  /** Guarda la lista `nuevas` (con respaldo previo y las comprobaciones de siempre). */
  async guardar(
    ambito: AmbitoPath,
    nuevas: readonly string[],
    o: OpcionesGuardarPath,
  ): Promise<ResultadoGuardarPath> {
    if (o.confirmado !== true) {
      throw new ErrorWolf('herramientas.path_sin_confirmar', 'Falta la confirmación para guardar.');
    }
    if (ambito === 'sistema' && o.confirmadoSistema !== true) {
      throw new ErrorWolf(
        'herramientas.path_sin_confirmar',
        'Cambiar el PATH del sistema exige la confirmación explícita.',
      );
    }
    return conCerrojoPath(async () => {
      for (const [i, v] of nuevas.entries()) {
        const razon = validarEntradaPath(v);
        if (razon) {
          throw new ErrorWolf('herramientas.path_invalido', 'Hay una entrada del PATH no válida.', {
            entrada: i + 1,
            razon,
          });
        }
      }
      const valor = componerPath(nuevas);
      if (valor.length > this.tope(ambito)) {
        throw new ErrorWolf('herramientas.path_largo', 'El PATH resultante es demasiado largo.', {
          longitud: valor.length,
          maximo: this.tope(ambito),
        });
      }
      if (ambito === 'sistema' && nuevas.length === 0) {
        throw new ErrorWolf(
          'herramientas.path_invalido',
          'El PATH del sistema no puede quedar vacío.',
          {
            entrada: 0,
            razon: 'vacia',
          },
        );
      }
      const actual = await this.crudo(ambito);
      if (actual.valor !== o.base) {
        throw new ErrorWolf(
          'herramientas.path_cambiado',
          'El PATH cambió mientras lo editaba: vuelva a cargarlo.',
        );
      }
      // La copia va ANTES de escribir; si no se puede hacer, no se escribe.
      let respaldo: string | null;
      try {
        respaldo = await this.respaldar(ambito, actual.valor, actual.tipo);
      } catch (e) {
        throw new ErrorWolf(
          'herramientas.path_sin_respaldo',
          'No se pudo guardar la copia de seguridad: no se cambió nada.',
          undefined,
          { cause: e },
        );
      }
      if (ambito === 'usuario') {
        await this.d.usuario.escribir([...nuevas]);
      } else {
        const r = await this.d.sistema!.escribir(valor, actual.valor, true);
        if (!r.ok) {
          if (r.motivo === 'cancelado') {
            throw new ErrorWolf(
              'herramientas.path_cancelado',
              'Se canceló el permiso de administrador.',
            );
          }
          if (r.detalle === 'cambio-concurrente') {
            throw new ErrorWolf(
              'herramientas.path_cambiado',
              'El PATH cambió mientras lo editaba.',
            );
          }
          throw new ErrorWolf('herramientas.path_no_guardado', 'No se pudo guardar el PATH.', {
            motivo: r.motivo,
          });
        }
      }
      return { ambito, respaldo, aviso: AVISO_TERMINAL_NUEVA, valor };
    });
  }

  /** Lo que «Deshacer» devolvería: el último respaldo (null si no hay). */
  async ultimoRespaldo(ambito: AmbitoPath): Promise<RespaldoPath | null> {
    return (await this.respaldos(ambito)).at(-1) ?? null;
  }

  /** Devuelve el valor del último respaldo; el valor actual queda respaldado (así se puede rehacer). */
  async deshacer(ambito: AmbitoPath, o: OpcionesGuardarPath): Promise<ResultadoGuardarPath> {
    if (o.confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.path_sin_confirmar',
        'Falta la confirmación para deshacer.',
      );
    }
    const r = await this.ultimoRespaldo(ambito);
    if (!r) {
      throw new ErrorWolf('herramientas.path_sin_respaldo', 'No hay nada que deshacer.');
    }
    const res = await this.guardar(ambito, partirPath(r.valor), o);
    // Ese respaldo ya cumplió: se quita para que el siguiente «Deshacer» no repita el mismo.
    await rm(path.join(carpetaRespaldosPath(this.d.rutas), r.id), { force: true });
    return res;
  }
}
