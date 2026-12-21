import { separadorPath } from '../plataforma/sistema';
import { createHash } from 'node:crypto';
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
 * - «Deshacer» va atado al respaldo que se mostró (`{id, sha256}`): si el archivo cambió, aborta
 *   antes de guardar y de pedir el UAC. En el SISTEMA solo se ofrece el atajo para respaldos creados
 *   en esta ejecución (su huella se guarda en memoria); los demás se abren como propuesta y se
 *   guardan por el camino normal (vista previa + «sí» + UAC).
 * - En el sistema, la vista previa avisa de las carpetas AGREGADAS que un programa sin permisos de
 *   administrador puede modificar (perfil, %TEMP%, raíz de una unidad).
 * - El registro, el sistema de archivos y el entorno entran inyectados: las pruebas no tocan nada real.
 */

export type AmbitoPath = 'usuario' | 'sistema';

/** Por encima de `aviso` algunos programas antiguos (setx) truncan; `usuario` y `sistema` son los topes duros. */
export const TOPES_PATH = { aviso: 1024, usuario: 8191, sistema: 7500 } as const;

export type RazonEntradaPath =
  'vacia' | 'punto_y_coma' | 'comillas' | 'control' | 'caracteres' | 'porcentaje' | 'larga';

const MAX_ENTRADA = 1024;

/** `null` si la entrada es válida; si no, la razón. */
export function validarEntradaPath(e: string): RazonEntradaPath | null {
  if (e.trim() === '') return 'vacia';
  if (e.length > MAX_ENTRADA) return 'larga';
  if (e.includes(separadorPath())) return 'punto_y_coma';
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

const normalizarRuta = (r: string): string =>
  r.trim().replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase();

/** ¿Es `ruta` la carpeta `base` o algo dentro de ella? (ambas normalizadas, sin barra final) */
const dentroDe = (ruta: string, base: string): boolean =>
  base !== '' && (ruta === base || ruta.startsWith(base + '\\'));

/**
 * ¿Es una carpeta que un programa SIN permisos de administrador puede modificar? Cuelga del perfil
 * (%USERPROFILE%, %LOCALAPPDATA%, %APPDATA%), de %TEMP% o de la raíz de una unidad (una carpeta
 * creada en `C:\`, no `Program Files` ni `Windows`). Las rutas salen del `entorno` inyectado.
 */
export function carpetaRiesgosaPath(
  valor: string,
  real: string,
  entorno: Record<string, string | undefined>,
): boolean {
  const e = mapaEntorno(entorno);
  const de = (n: string): string => normalizarRuta(e.get(n) ?? '');
  const r = normalizarRuta(real);
  const seguras = ['systemroot', 'windir', 'programfiles', 'programfiles(x86)', 'programw6432']
    .map(de)
    .filter((x) => x !== '');
  if (seguras.some((s) => dentroDe(r, s))) return false;
  if (/^[a-z]:\\(windows|program files|program files \(x86\))(\\|$)/.test(r)) return false;
  const inseguras = ['userprofile', 'localappdata', 'appdata', 'temp', 'tmp', 'home', 'tmpdir']
    .map(de)
    .filter((x) => x !== '');
  if (inseguras.some((s) => dentroDe(r, s))) return true;
  // Variables que no se pudieron expandir: se juzga por el texto guardado.
  if (/%(userprofile|localappdata|appdata|temp|tmp)%/i.test(valor)) return true;
  // Cualquier otra carpeta que cuelga de la raíz de una unidad (no la puso el instalador de Windows).
  return /^[a-z]:(\\|$)/.test(r);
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

/** Une una lista de entradas con el separador del sistema. */
export const componerPath = (entradas: readonly string[]): string => entradas.join(separadorPath());

/** Parte un valor en entradas no vacías (sin quitar nada más). */
export const partirPath = (valor: string): string[] =>
  valor.split(separadorPath()).filter((p) => p.trim() !== '');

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
  /** Solo en el sistema: carpetas AGREGADAS que un programa sin permisos de administrador puede modificar. */
  riesgos: { valor: string; real: string }[];
}

export interface RespaldoPath {
  /** Nombre del archivo (identifica el respaldo). */
  id: string;
  ambito: AmbitoPath;
  fecha: string;
  valor: string;
  tipo: string;
  /** Huella SHA-256 (hex) del valor: «Deshacer» exige la que se mostró. */
  sha256: string;
  /** ¿«Deshacer» directo permitido? Siempre en el usuario; en el sistema, solo si lo creó esta ejecución. */
  directo: boolean;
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

export interface OpcionesDeshacerPath extends OpcionesGuardarPath {
  /** El respaldo que se mostró y su huella SHA-256. */
  id: string;
  sha256: string;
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

/** SHA-256 (hex) del valor en UTF-8. */
export const huellaPath = (valor: string): string =>
  createHash('sha256').update(Buffer.from(valor, 'utf8')).digest('hex');

export const carpetaRespaldosPath = (rutas: Rutas): string =>
  path.join(rutas.base, 'etc', 'path-respaldos');

export class EditorPath {
  /** Respaldos del SISTEMA creados en esta ejecución: id → huella. Solo en memoria, a propósito. */
  private readonly huellasSistema = new Map<string, string>();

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
    return { valor: (await this.d.usuario.leer()).join(separadorPath()), tipo: 'ExpandString' };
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
    const excede = !(await this.cabeEnTope(ambito, valor, actual));
    const invalidas = nuevas.flatMap((v, indice) => {
      const razon = validarEntradaPath(v);
      return razon ? [{ indice, valor: v, razon }] : [];
    });
    return {
      valor,
      longitud: valor.length,
      tope: this.tope(ambito),
      excede,
      avisoLongitud: valor.length > TOPES_PATH.aviso,
      diferencias: diferenciasPath(partirPath(actual), nuevas),
      invalidas,
      filas: await analizarPath(nuevas, this.d),
      riesgos: await this.riesgos(ambito, actual, nuevas),
    };
  }

  /** Carpetas agregadas (solo en el sistema) que un programa sin permisos de administrador puede modificar. */
  private async riesgos(
    ambito: AmbitoPath,
    actual: string,
    nuevas: readonly string[],
  ): Promise<{ valor: string; real: string }[]> {
    if (ambito !== 'sistema') return [];
    const agregadas = new Set(
      diferenciasPath(partirPath(actual), nuevas)
        .filter((x) => x.tipo === 'agregada')
        .map((x) => claveEntradaPath(x.valor)),
    );
    const vistas = new Set<string>();
    const salida: { valor: string; real: string }[] = [];
    for (const v of nuevas) {
      const k = claveEntradaPath(v);
      if (!agregadas.has(k) || vistas.has(k) || validarEntradaPath(v) !== null) continue;
      vistas.add(k);
      const { real } = expandirVariables(v, this.d.entorno);
      if (carpetaRiesgosaPath(v, real, this.d.entorno)) salida.push({ valor: v, real });
    }
    return salida;
  }

  /**
   * ¿El valor entra? Pasa el tope y, en el sistema, además cabe en el comando elevado. Un PATH del
   * sistema que YA pasa el tope se puede acortar (un valor más corto que el actual).
   */
  private async cabeEnTope(ambito: AmbitoPath, valor: string, actual: string): Promise<boolean> {
    const dentro =
      valor.length <= this.tope(ambito) || (ambito === 'sistema' && valor.length < actual.length);
    if (!dentro) return false;
    if (ambito === 'sistema' && this.d.sistema?.cabe) return this.d.sistema.cabe(valor, actual);
    return true;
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
          const sha256 = huellaPath(j['valor']);
          salida.push({
            id: n,
            ambito,
            fecha: j['fecha'],
            valor: j['valor'],
            tipo: j['tipo'],
            sha256,
            directo: ambito === 'usuario' || this.huellasSistema.get(n) === sha256,
          });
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
    if (ambito === 'sistema') this.huellasSistema.set(path.basename(ruta), huellaPath(valor));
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
      if (!(await this.cabeEnTope(ambito, valor, actual.valor))) {
        throw new ErrorWolf('herramientas.path_largo', 'El PATH resultante es demasiado largo.', {
          longitud: valor.length,
          maximo: this.tope(ambito),
        });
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
          if (r.detalle === 'no-cabe') {
            throw new ErrorWolf(
              'herramientas.path_largo',
              'El PATH resultante es demasiado largo.',
              {
                longitud: valor.length,
                maximo: this.tope(ambito),
              },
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

  /**
   * Devuelve el valor del respaldo `{id, sha256}` que se mostró; el valor actual queda respaldado
   * (así se puede rehacer). Aborta, antes de guardar y de pedir el UAC, si el archivo ya no tiene
   * esa huella; en el sistema, además, solo acepta respaldos creados en esta ejecución.
   */
  async deshacer(ambito: AmbitoPath, o: OpcionesDeshacerPath): Promise<ResultadoGuardarPath> {
    if (o.confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.path_sin_confirmar',
        'Falta la confirmación para deshacer.',
      );
    }
    const r = (await this.respaldos(ambito)).find((x) => x.id === o.id);
    if (!r) {
      throw new ErrorWolf('herramientas.path_sin_respaldo', 'No hay nada que deshacer.');
    }
    if (typeof o.sha256 !== 'string' || o.sha256.toLowerCase() !== r.sha256) {
      throw new ErrorWolf(
        'herramientas.path_respaldo_distinto',
        'La copia de seguridad cambió desde que se mostró: no se aplicó.',
      );
    }
    if (ambito === 'sistema' && !r.directo) {
      throw new ErrorWolf(
        'herramientas.path_respaldo_ajeno',
        'Esa copia no es de esta sesión: ábrala como propuesta y guárdela con el camino normal.',
      );
    }
    const res = await this.guardar(ambito, partirPath(r.valor), o);
    // Ese respaldo ya cumplió: se quita para que el siguiente «Deshacer» no repita el mismo.
    await rm(path.join(carpetaRespaldosPath(this.d.rutas), r.id), { force: true });
    this.huellasSistema.delete(r.id);
    return res;
  }
}
