import { randomBytes } from 'node:crypto';
import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { EstiloEnv } from '../bd/env';
import { ErrorWolf } from '../errores';
import type { Config, Sitio } from '../tipos';
import {
  agregarEnvAGitignore,
  bloqueEnvCombo,
  bloqueEnvIa,
  bloqueEnvIaEnmascarado,
  huellaEnvCombo,
  leerArchivoProyecto,
  comprobarEnvIa,
  escribirEnvIa,
  estadoGitignore,
  limpiarRespaldosEnv,
  type EstadoGitignore,
} from './envIa';
import { diffLineas, type LineaDiff } from '../asistentes/diff';
import { ordenarCadena, SaludIa, type SaludProveedorIa } from './saludIa';
import { enmascararSecretos } from '../patronesSecretos';
import { envContieneClave, errorIa } from './errores';
import {
  exportarPlantillas,
  idsParaImportar,
  importarPlantillas,
  nombrarPlantillas,
  nombreLibre,
  type PlantillaProveedor,
} from './plantillasProveedor';

/** Vista previa de un archivo de plantillas (D2b): lo que se añadiría y qué nombres ya existen. */
export interface RevisionPlantillas {
  plantillas: PlantillaProveedor[];
  /** Por plantilla: el nombre choca con un proveedor ya configurado. */
  existe: boolean[];
  /** Por plantilla: un nombre libre que se sugiere al renombrar (el mismo si no choca). */
  sugeridos: string[];
}
import type { FetchIa } from './http';
import type { OpcionesUsoIa, OrigenUsoIa, RegistroUsoIa } from './usoIa';
import {
  ComboIaSchema,
  ConfigProveedorIaSchema,
  crearClienteIa,
  MAX_COMBOS_IA,
  TIPOS_CON_CLAVE,
  MAX_TOKENS_PRUEBA,
  probarConexion,
  URL_BASE_POR_DEFECTO,
  URL_LMSTUDIO,
  validarModeloIa,
  type ComboIa,
  type ConfigProveedorIa,
  type ResultadoPruebaIa,
} from './proveedores';
import {
  bloqueReglas,
  calcularReglas,
  escribirReglas,
  huellaReglas,
  leerReglas,
  validarArchivoReglas,
  escribirEdicionReglas,
  estadoReglas,
  leerReglasEditables,
  prepararEdicionReglas,
  type EstadoArchivoReglas,
  type ReglasEditables,
  type AccionReglas,
  type ArchivoReglas,
  type IdiomaReglas,
  type ModoReglas,
} from './reglasIa';

/** Texto fijo del mensaje de prueba: la interfaz nunca elige qué se envía. */
export const TEXTO_PRUEBA_IA = 'Responde solo con la palabra: ok';

/** Las copias del .env más grandes que esto no se leen al buscar una clave (no son un .env). */
const MAX_BYTES_RESPALDO = 1024 * 1024;
const NOMBRE_RESPALDO_ENV = /^env-(.+)-\d{8}-\d{6}-\d{3}-[0-9a-f]{6}\.respaldo$/;

export interface DepsGestorIa {
  leerConfig(): Promise<Config>;
  modificarConfig(fn: (c: Config) => void): Promise<void>;
  /** ¿Git ya sigue el `.env` de la carpeta? (`Git.versionado`; null = no se sabe). */
  versionado(carpeta: string): Promise<boolean | null>;
  /** Carpeta de las copias del .env (`rutas.respaldosEnv()`), fuera de los proyectos. */
  carpetaRespaldos(): string;
  fetch?: FetchIa;
  /** Plazo de cada intento de un combo (20 s por omisión; las pruebas lo acortan). */
  plazoMs?: number;
  /** Tope de tiempo de toda la cadena de un combo (45 s por omisión). */
  topeMs?: number;
  /** Reloj en ms (pruebas). */
  ahora?: () => number;
  /** Registro de salud de los proveedores (por omisión uno propio; las pruebas lo inyectan). */
  salud?: SaludIa;
  /** Historial de uso de IA (G2i): si se da, cada solicitud a un modelo se anota (solo cifras). */
  uso?: RegistroUsoIa;
}

export interface VistaPreviaEnvIa {
  /** Bloque con la clave enmascarada (`****abcd`). */
  bloque: string;
  gitignore: EstadoGitignore;
  existeEnv: boolean;
}

export interface OpcionesEnvIa {
  modelo?: string;
  /** La interfaz avisó que la clave queda en texto plano. */
  confirmado: true;
  /** Agregar `.env` al `.gitignore` (con copia previa). */
  agregarGitignore: boolean;
  /** Confirmación aparte: git ya sigue el .env, o no se pudo comprobar. */
  aceptarVersionado?: boolean;
  /** Confirmación aparte tras `ia.env_conflicto`. */
  reemplazarAjenas?: boolean;
}

export interface ResultadoEnvIa {
  respaldo: boolean;
  conflictos: string[];
  gitignoreAgregado: boolean;
}

export interface VistaPreviaReglas {
  archivo: ArchivoReglas;
  existe: boolean;
  accion: AccionReglas;
  sinCambios: boolean;
  /** Solo lo que cambia y su contexto. */
  lineas: LineaDiff[];
  /** Huella del texto final: `escribirReglas` la exige para escribir exactamente esto. */
  huella: string;
}

export interface VistaPreviaCombo {
  /** Bloque que se escribiría: nunca lleva claves. */
  bloque: string;
  existeEnv: boolean;
  /** Variables que el .env ya define con otro valor (hay que confirmar aparte para reemplazarlas). */
  conflictos: string[];
  proveedor: string;
  /** El bloque de IA anterior del .env trae una clave: aplicar el combo la quitaría. */
  quitaClave: boolean;
  /** Huella de lo que se escribiría: `aplicarCombo` la exige. */
  huella: string;
  /** El proveedor usa clave y este bloque no la escribe: el proyecto la necesitará aparte. */
  avisoClave: boolean;
}

export type ResultadoIntentoCombo =
  | 'ok'
  | 'limite'
  | 'sin_saldo'
  | 'plazo'
  | 'sin_red'
  | 'error'
  | 'sin_clave'
  | 'sin_modelo'
  | 'tope';

export interface IntentoCombo {
  proveedorId: string;
  nombre: string;
  resultado: ResultadoIntentoCombo;
  latenciaMs: number;
}

export interface ResultadoCombo {
  /** Algún proveedor de la cadena respondió. */
  ok: boolean;
  /** Quién respondió (null si falló toda la cadena). */
  proveedorId: string | null;
  nombre: string | null;
  modelo: string | null;
  texto: string | null;
  latenciaMs: number;
  /** Respondió un proveedor de respaldo (la interfaz lo avisa). */
  huboRespaldo: boolean;
  intentos: IntentoCombo[];
}

/** Plazo de cada intento y tope de toda la cadena. Un solo intento por proveedor. */
export const PLAZO_INTENTO_COMBO_MS = 20_000;
export const TOPE_COMBO_MS = 45_000;
/** Largo máximo de un texto de prueba de un combo. */
const MAX_TEXTO_COMBO = 2000;

export interface ResultadoMensajeIa {
  texto: string;
  latenciaMs: number;
  tokens?: { entrada: number; salida: number };
}

/** URL efectiva sin barras finales: dos URL que solo difieren en eso son la misma. */
function urlEfectiva(c: ConfigProveedorIa): string | null {
  return (c.urlBase ?? URL_BASE_POR_DEFECTO[c.tipo])?.replace(/\/+$/, '') ?? null;
}

/** Estilo de los valores del .env según el lector del proyecto (como el bloque de BD). */
function estiloDe(s: Sitio): EstiloEnv {
  if (s.tipo === 'codeigniter4') return 'ci4';
  if (s.tipo === 'fastapi') return 'python';
  if (s.tipo === 'codeigniter3') return 'literal';
  return 'dotenv';
}

/**
 * Proveedores de IA en la nube: su configuración NO secreta (`config.json` → `ia.proveedores`),
 * las pruebas y el bloque `.env` por proyecto. La clave nunca se guarda aquí: la pasa el proceso
 * principal (almacén de secretos) en cada llamada que la necesita y nunca se devuelve.
 */
export class GestorIa {
  private readonly saludIa: SaludIa;
  /** Cuántas veces se usó cada combo con rotación (solo en memoria). */
  private readonly vueltas = new Map<string, number>();

  constructor(private readonly d: DepsGestorIa) {
    this.saludIa = d.salud ?? new SaludIa();
  }

  /** Las opciones de cliente que anotan el uso con ese origen (vacías si no hay historial). */
  opcionesUso(origen: OrigenUsoIa): { uso?: OpcionesUsoIa } {
    return this.d.uso ? { uso: { registro: this.d.uso, origen } } : {};
  }

  private reloj(): number {
    return (this.d.ahora ?? (() => performance.now()))();
  }

  /** Salud (medida en esta sesión) de cada proveedor configurado: sin enviar datos reales. */
  async salud(): Promise<SaludProveedorIa[]> {
    return (await this.proveedores()).map((p) => this.saludIa.estado(p.id));
  }

  async proveedores(): Promise<ConfigProveedorIa[]> {
    return (await this.d.leerConfig()).ia.proveedores;
  }

  async proveedor(id: string): Promise<ConfigProveedorIa> {
    const p = (await this.proveedores()).find((x) => x.id === id);
    if (!p) throw new ErrorWolf('ia.proveedor_no_existe', 'El proveedor de IA ya no existe.');
    return p;
  }

  /**
   * LM Studio como proveedor (compatible con OpenAI en 127.0.0.1:1234/v1) para usarlo en los combos.
   * Si ya hay uno con esa URL se devuelve ese; si no, se crea sin clave y sin modelo fijo. Es local:
   * el uso cuenta como de este equipo (coste 0) y WolfCore Dev no gestiona sus modelos.
   */
  async proveedorLmStudio(
    urlBase: string = URL_LMSTUDIO,
  ): Promise<{ proveedor: ConfigProveedorIa; creado: boolean }> {
    // Solo una URL del bucle local (la del puerto configurado): nunca otro host.
    if (!/^http:\/\/127\.0\.0\.1:\d{4,5}\/v1$/.test(urlBase))
      throw errorIa('ia.proveedor_invalido');
    const lista = await this.proveedores();
    const ya = lista.find(
      (p) => p.tipo === 'compatible' && (p.urlBase ?? '').replace(/\/+$/, '') === urlBase,
    );
    if (ya) return { proveedor: ya, creado: false };
    let id = 'lmstudio';
    for (let n = 2; lista.some((p) => p.id === id); n++) id = `lmstudio-${n}`;
    const proveedor: ConfigProveedorIa = {
      id,
      tipo: 'compatible',
      nombre: 'LM Studio',
      urlBase,
      modelo: null,
    };
    await this.guardarProveedor(proveedor, { tieneClave: false });
    return { proveedor, creado: true };
  }

  /**
   * Crea o actualiza un proveedor. Si ya tiene una clave guardada y cambia la URL efectiva (la
   * clave iría a otro host), exige `confirmarCambioUrl`.
   */
  async guardarProveedor(
    datos: ConfigProveedorIa,
    o: { tieneClave: boolean; confirmarCambioUrl?: boolean },
  ): Promise<ConfigProveedorIa[]> {
    const r = ConfigProveedorIaSchema.safeParse(datos);
    if (!r.success) throw errorIa('ia.proveedor_invalido');
    const nuevo: ConfigProveedorIa = r.data;
    const previo = (await this.proveedores()).find((x) => x.id === nuevo.id);
    if (
      previo &&
      o.tieneClave &&
      urlEfectiva(previo) !== urlEfectiva(nuevo) &&
      o.confirmarCambioUrl !== true
    ) {
      throw new ErrorWolf(
        'ia.url_cambia_con_clave',
        'El proveedor tiene una clave guardada: confirme que quiere enviarla a la nueva URL.',
      );
    }
    await this.d.modificarConfig((c) => {
      const lista = c.ia.proveedores.filter((x) => x.id !== nuevo.id);
      const i = c.ia.proveedores.findIndex((x) => x.id === nuevo.id);
      lista.splice(i < 0 ? lista.length : i, 0, nuevo);
      c.ia.proveedores = lista;
    });
    return this.proveedores();
  }

  /** Archivo de plantillas con los proveedores configurados: sin ids ni claves (G2i). */
  async exportarPlantillas(): Promise<string> {
    return exportarPlantillas(await this.proveedores());
  }

  /**
   * Lee y valida un archivo de plantillas sin guardar nada (la vista previa de «Importar»): dice
   * qué nombres ya existen y sugiere uno libre para cada uno (D2b).
   */
  async previsualizarPlantillas(texto: string): Promise<RevisionPlantillas> {
    const plantillas = importarPlantillas(texto);
    const existentes = (await this.proveedores()).map((p) => p.nombre);
    const ocupados = [...existentes, ...plantillas.map((p) => p.nombre)];
    const sugeridos: string[] = [];
    const existe = plantillas.map((p) =>
      existentes.some((n) => n.trim().toLowerCase() === p.nombre.toLowerCase()),
    );
    plantillas.forEach((p, i) => {
      const s = existe[i] ? nombreLibre(p.nombre, [...ocupados, ...sugeridos]) : p.nombre;
      sugeridos.push(s);
    });
    return { plantillas, existe, sugeridos };
  }

  /**
   * Crea un proveedor por cada plantilla, SIN clave (cada uno pide la suya después). Exige
   * `confirmado === true`. Si el archivo no es válido no se guarda ninguno.
   */
  async importarPlantillas(
    texto: string,
    confirmado: true,
    nombres?: readonly string[],
  ): Promise<ConfigProveedorIa[]> {
    if (confirmado !== true) {
      throw new ErrorWolf('ia.plantillas_sin_confirmar', 'Confirme la importación de plantillas.');
    }
    const existentes = await this.proveedores();
    // D2b: un nombre que ya existe no se duplica en silencio: hay que renombrarlo (`nombres`).
    const plantillas = nombrarPlantillas(
      importarPlantillas(texto),
      existentes.map((p) => p.nombre),
      nombres,
    );
    const ids = idsParaImportar(
      plantillas,
      existentes.map((p) => p.id),
    );
    const nuevos: ConfigProveedorIa[] = [];
    for (const [i, p] of plantillas.entries()) {
      const r = ConfigProveedorIaSchema.safeParse({ id: ids[i], ...p });
      if (!r.success) throw errorIa('ia.plantillas_invalidas');
      nuevos.push(r.data);
    }
    await this.d.modificarConfig((c) => {
      for (const n of nuevos)
        if (!c.ia.proveedores.some((x) => x.id === n.id)) c.ia.proveedores.push(n);
    });
    return this.proveedores();
  }

  async borrarProveedor(id: string): Promise<void> {
    await this.proveedor(id);
    await this.d.modificarConfig((c) => {
      c.ia.proveedores = c.ia.proveedores.filter((x) => x.id !== id);
    });
  }

  /** Prueba gratuita: solo lista los modelos. Nunca lanza por un fallo del proveedor. */
  async probarConexion(id: string, clave: string | null): Promise<ResultadoPruebaIa> {
    const p = await this.proveedor(id);
    const r = await probarConexion(p, clave, {
      ...(this.d.fetch ? { fetchImpl: this.d.fetch } : {}),
      ...(this.d.ahora ? { ahora: this.d.ahora } : {}),
    });
    // La lista de modelos no envía nada tuyo: sirve para medir la latencia y ver si responde.
    this.saludIa.registrar(id, { ok: r.ok, latenciaMs: r.latenciaMs, en: this.reloj() });
    return r;
  }

  /**
   * Un mensaje fijo y mínimo (gasta tokens): solo con la confirmación explícita de la interfaz
   * y con la respuesta acotada a `MAX_TOKENS_PRUEBA`.
   */
  async probarMensaje(
    id: string,
    clave: string | null,
    modelo: string,
    confirmado: true,
  ): Promise<ResultadoMensajeIa> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'ia.mensaje_sin_confirmar',
        'Confirme el envío del mensaje de prueba (gasta tokens de su cuenta).',
      );
    }
    const p = await this.proveedor(id);
    validarModeloIa(modelo);
    const ahora = this.d.ahora ?? (() => performance.now());
    const inicio = ahora();
    let r;
    try {
      r = await crearClienteIa(p, this.d.fetch, this.opcionesUso('prueba')).mensaje(
        clave,
        modelo,
        TEXTO_PRUEBA_IA,
        {
          maxTokens: MAX_TOKENS_PRUEBA,
        },
      );
    } catch (e) {
      const fallo = ahora();
      this.saludIa.registrar(id, { ok: false, latenciaMs: fallo - inicio, en: fallo });
      throw e;
    }
    const fin = ahora();
    this.saludIa.registrar(id, { ok: true, latenciaMs: fin - inicio, en: fin });
    return {
      texto: r.texto.slice(0, 500),
      latenciaMs: Math.round(fin - inicio),
      ...(r.tokens ? { tokens: r.tokens } : {}),
    };
  }

  private async sitio(id: string): Promise<Sitio> {
    const s = (await this.d.leerConfig()).sitios.find((x) => x.id === id);
    if (!s) throw new ErrorWolf('proyectos.no_existe', `No existe el proyecto ${id}`);
    return s;
  }

  /** Bloque enmascarado y estado de `.gitignore`/git del proyecto (la carpeta sale del id). */
  async previsualizarEnv(
    sitioId: string,
    proveedorId: string,
    clave: string | null,
    modelo?: string,
  ): Promise<VistaPreviaEnvIa> {
    const s = await this.sitio(sitioId);
    const p = await this.proveedor(proveedorId);
    const bloque = bloqueEnvIaEnmascarado(p, clave, modelo, estiloDe(s));
    const gitignore = await estadoGitignore(s.carpeta, { versionado: this.d.versionado });
    let existeEnv = false;
    try {
      existeEnv = (await lstat(path.join(s.carpeta, '.env'))).isFile();
    } catch {
      existeEnv = false;
    }
    return { bloque, gitignore, existeEnv };
  }

  /**
   * Escribe el bloque con la clave real en `<proyecto>/.env`. Exige `confirmado`; si git ya
   * sigue el .env o no se pudo comprobar, exige además `aceptarVersionado`. No toca nada (ni el
   * .gitignore) si falta una confirmación.
   */
  async escribirEnv(
    sitioId: string,
    proveedorId: string,
    clave: string | null,
    o: OpcionesEnvIa,
  ): Promise<ResultadoEnvIa> {
    if (o?.confirmado !== true) {
      throw new ErrorWolf(
        'ia.env_sin_confirmar',
        'Confirme que quiere escribir la clave en el .env (queda en texto plano).',
      );
    }
    const s = await this.sitio(sitioId);
    const p = await this.proveedor(proveedorId);
    const bloque = bloqueEnvIa(p, clave ?? '', o.modelo, estiloDe(s));
    const versionado = await this.d.versionado(s.carpeta);
    if (versionado === null && o.aceptarVersionado !== true) {
      throw new ErrorWolf(
        'ia.env_versionado_desconocido',
        'No se pudo comprobar si git ya sigue el .env de este proyecto; confirme aparte.',
      );
    }
    if (versionado === true && o.aceptarVersionado !== true) {
      throw new ErrorWolf(
        'ia.env_versionado',
        'Git ya sigue el .env de este proyecto: el próximo commit subiría la clave aunque esté en .gitignore. Quítelo del índice con "git rm --cached .env" o confirme aparte.',
      );
    }
    // Conflictos y .env raro se detectan antes de tocar el .gitignore: si la escritura no va a
    // poder hacerse, no se cambia nada.
    await comprobarEnvIa(s.carpeta, bloque, { reemplazarAjenas: o.reemplazarAjenas === true });
    const carpetaRespaldos = this.d.carpetaRespaldos();
    let gitignoreAgregado = false;
    if (o.agregarGitignore) {
      const antes = await estadoGitignore(s.carpeta);
      if (!antes.ignoraEnv) {
        await agregarEnvAGitignore(s.carpeta, carpetaRespaldos);
        gitignoreAgregado = true;
      }
    }
    const r = await escribirEnvIa(s.carpeta, bloque, {
      confirmado: true,
      reemplazarAjenas: o.reemplazarAjenas === true,
      carpetaRespaldos,
      sitioId: s.id,
      versionado: async () => versionado,
      aceptarVersionado: o.aceptarVersionado === true,
    });
    return { respaldo: r.respaldo !== null, conflictos: r.conflictos, gitignoreAgregado };
  }

  // ---- Combos: proveedor + modelo + agente, aplicados de una vez al .env de un proyecto ----

  async combos(): Promise<ComboIa[]> {
    return (await this.d.leerConfig()).ia.combos;
  }

  private async combo(id: string): Promise<ComboIa> {
    const c = (await this.combos()).find((x) => x.id === id);
    if (!c) throw errorIa('ia.combo_no_existe');
    return c;
  }

  /** Crea (sin `id`) o actualiza un combo. Solo guarda ids, nombre y modelo: nunca una clave. */
  async guardarCombo(
    datos: Omit<ComboIa, 'id' | 'respaldos' | 'estrategia' | 'plazoSeg' | 'topeSeg'> & {
      id?: string;
      respaldos?: string[];
      estrategia?: ComboIa['estrategia'];
      plazoSeg?: number;
      topeSeg?: number;
    },
  ): Promise<ComboIa[]> {
    const previos = await this.combos();
    const nuevo = !datos.id;
    const id = datos.id ?? `combo-${randomBytes(4).toString('hex')}`;
    const r = ComboIaSchema.safeParse({
      id,
      nombre: datos.nombre,
      proveedorId: datos.proveedorId,
      modelo: datos.modelo,
      agente: datos.agente,
      respaldos: datos.respaldos ?? [],
      ...(datos.estrategia !== undefined ? { estrategia: datos.estrategia } : {}),
      ...(datos.plazoSeg !== undefined ? { plazoSeg: datos.plazoSeg } : {}),
      ...(datos.topeSeg !== undefined ? { topeSeg: datos.topeSeg } : {}),
    });
    if (!r.success) throw errorIa('ia.combo_invalido');
    const combo = r.data;
    await this.proveedor(combo.proveedorId);
    for (const rid of combo.respaldos) await this.proveedor(rid);
    if (!nuevo && !previos.some((x) => x.id === id)) throw errorIa('ia.combo_no_existe');
    if (nuevo && previos.length >= MAX_COMBOS_IA) throw errorIa('ia.combo_invalido');
    await this.d.modificarConfig((c) => {
      const i = c.ia.combos.findIndex((x) => x.id === id);
      if (i < 0) c.ia.combos.push(combo);
      else c.ia.combos[i] = combo;
    });
    return this.combos();
  }

  async borrarCombo(id: string): Promise<void> {
    await this.combo(id);
    await this.d.modificarConfig((c) => {
      c.ia.combos = c.ia.combos.filter((x) => x.id !== id);
    });
  }

  /**
   * La cadena de un combo para un uso real (el Chat): el orden según su estrategia, con la vuelta de
   * rotación ya contada. El que la use sigue la cadena y avisa de cada resultado con `registrarMuestra`.
   */
  async cadenaDeCombo(id: string): Promise<{ combo: ComboIa; ids: string[] }> {
    const c = await this.combo(id);
    const vuelta = this.vueltas.get(c.id) ?? 0;
    if (c.estrategia === 'rotacion') this.vueltas.set(c.id, vuelta + 1);
    const ids = ordenarCadena(
      c.estrategia,
      [c.proveedorId, ...c.respaldos],
      (x) => this.saludIa.estado(x),
      vuelta,
    );
    return { combo: c, ids };
  }

  /** Anota un resultado real (tiempo hasta el primer dato) en la salud del proveedor. */
  registrarMuestra(proveedorId: string, ok: boolean, latenciaMs: number): void {
    this.saludIa.registrar(proveedorId, { ok, latenciaMs, en: this.reloj() });
  }

  /**
   * Envía el texto fijo de prueba por la cadena del combo (principal y respaldos). Un solo intento
   * por proveedor, con plazo propio y un tope total; pasa al siguiente ante cuota, saldo, tiempo,
   * error del servidor o de la red. `claves` las pone el proceso principal desde el almacén
   * (nunca se devuelven). Un texto con aspecto de secreto no sale nunca a la nube.
   */
  async probarCombo(
    comboId: string,
    claves: Record<string, string | null>,
    o: { confirmado: true; texto?: string },
  ): Promise<ResultadoCombo> {
    if (o?.confirmado !== true) throw errorIa('ia.combo_sin_confirmar');
    const texto = o.texto ?? TEXTO_PRUEBA_IA;
    if (texto.length > MAX_TEXTO_COMBO || enmascararSecretos(texto) !== texto) {
      throw errorIa('ia.combo_datos_sensibles');
    }
    const c = await this.combo(comboId);
    const ahora = this.d.ahora ?? (() => performance.now());
    // Plazo por proveedor y tope de la cadena: los del combo (G2j); las pruebas los acortan.
    const plazo = this.d.plazoMs ?? c.plazoSeg * 1000;
    const tope = this.d.topeMs ?? c.topeSeg * 1000;
    const inicio = ahora();
    const todos = await this.proveedores();
    const intentos: IntentoCombo[] = [];
    const vuelta = this.vueltas.get(c.id) ?? 0;
    if (c.estrategia === 'rotacion') this.vueltas.set(c.id, vuelta + 1);
    const cadena = ordenarCadena(
      c.estrategia,
      [c.proveedorId, ...c.respaldos],
      (id) => this.saludIa.estado(id),
      vuelta,
    );
    for (const [i, id] of cadena.entries()) {
      const p = todos.find((x) => x.id === id);
      const nombre = p?.nombre ?? id;
      const intento = (resultado: ResultadoIntentoCombo, desde: number): IntentoCombo => ({
        proveedorId: id,
        nombre,
        resultado,
        latenciaMs: Math.max(0, Math.round(ahora() - desde)),
      });
      const t0 = ahora();
      const restante = tope - (t0 - inicio);
      if (restante <= 0) {
        intentos.push(intento('tope', t0));
        continue;
      }
      if (!p) {
        intentos.push(intento('error', t0));
        continue;
      }
      const modelo = id === c.proveedorId ? (c.modelo ?? p.modelo) : p.modelo;
      if (!modelo) {
        intentos.push(intento('sin_modelo', t0));
        continue;
      }
      const clave = claves[id] ?? null;
      if (TIPOS_CON_CLAVE.has(p.tipo) && !clave) {
        intentos.push(intento('sin_clave', t0));
        continue;
      }
      try {
        const r = await crearClienteIa(p, this.d.fetch, {
          plazoMs: Math.min(plazo, Math.max(1, restante)),
          ...this.opcionesUso('combo'),
        }).mensaje(clave, modelo, texto, { maxTokens: MAX_TOKENS_PRUEBA });
        intentos.push(intento('ok', t0));
        this.saludIa.registrar(id, { ok: true, latenciaMs: ahora() - t0, en: this.reloj() });
        return {
          ok: true,
          proveedorId: id,
          nombre,
          modelo,
          texto: r.texto.slice(0, 500),
          latenciaMs: Math.round(ahora() - inicio),
          huboRespaldo: i > 0,
          intentos,
        };
      } catch (e) {
        const codigo = (e as { codigo?: string } | null)?.codigo;
        this.saludIa.registrar(id, { ok: false, latenciaMs: ahora() - t0, en: this.reloj() });
        intentos.push(
          intento(
            codigo === 'ia.limite'
              ? 'limite'
              : codigo === 'ia.sin_saldo'
                ? 'sin_saldo'
                : codigo === 'ia.plazo'
                  ? 'plazo'
                  : codigo === 'ia.sin_red'
                    ? 'sin_red'
                    : 'error',
            t0,
          ),
        );
      }
    }
    return {
      ok: false,
      proveedorId: null,
      nombre: null,
      modelo: null,
      texto: null,
      latenciaMs: Math.round(ahora() - inicio),
      huboRespaldo: cadena.length > 1,
      intentos,
    };
  }

  private async prepararCombo(sitioId: string, comboId: string) {
    const s = await this.sitio(sitioId);
    const c = await this.combo(comboId);
    const p = await this.proveedor(c.proveedorId);
    const bloque = bloqueEnvCombo(p, c.modelo ?? undefined, c.agente, estiloDe(s));
    return { s, p, bloque };
  }

  /** Lo que escribiría un combo: texto final del .env, conflictos, clave que se quitaría y huella. */
  private async calcularCombo(carpeta: string, bloque: string) {
    const actual = await leerArchivoProyecto(path.join(carpeta, '.env'));
    return { existeEnv: actual !== null, ...huellaEnvCombo(actual, bloque) };
  }

  /** Vista previa del bloque `.env` de un combo en un proyecto. No escribe nada. */
  async previsualizarCombo(sitioId: string, comboId: string): Promise<VistaPreviaCombo> {
    const { s, p, bloque } = await this.prepararCombo(sitioId, comboId);
    const c = await this.calcularCombo(s.carpeta, bloque);
    return {
      bloque,
      existeEnv: c.existeEnv,
      conflictos: c.conflictos,
      quitaClave: c.quitaClave,
      huella: c.huella,
      proveedor: p.nombre,
      avisoClave: TIPOS_CON_CLAVE.has(p.tipo),
    };
  }

  /**
   * Escribe el bloque del combo (sin claves) en `<proyecto>/.env`, atómico y con copia previa.
   * Exige `confirmado` y la huella de la vista previa (solo se escribe lo mostrado). Una variable
   * ajena con otro valor pide `reemplazarAjenas`, y quitar una clave que dejó «Usar en un
   * proyecto» pide `quitarClave`. No toca el `.gitignore`: sin claves, el bloque no filtra nada.
   */
  async aplicarCombo(
    sitioId: string,
    comboId: string,
    o: { confirmado: true; huella: string; reemplazarAjenas?: boolean; quitarClave?: boolean },
  ): Promise<{ respaldo: boolean; conflictos: string[] }> {
    if (o?.confirmado !== true) throw errorIa('ia.combo_sin_confirmar');
    const { s, bloque } = await this.prepararCombo(sitioId, comboId);
    const c = await this.calcularCombo(s.carpeta, bloque);
    if (o.huella !== c.huella) throw errorIa('ia.combo_cambio');
    if (c.quitaClave && o.quitarClave !== true) throw errorIa('ia.combo_quita_clave');
    const r = await escribirEnvIa(s.carpeta, bloque, {
      confirmado: true,
      reemplazarAjenas: o.reemplazarAjenas === true,
      carpetaRespaldos: this.d.carpetaRespaldos(),
      sitioId: s.id,
      versionado: async () => false,
      // Se vuelve a comprobar sobre la lectura de escribirEnvIa (cierra la ventana entre medias).
      huellaEsperada: o.huella,
    });
    return { respaldo: r.respaldo !== null, conflictos: r.conflictos };
  }

  /** Vista previa de las reglas de WolfCore Dev en `AGENTS.md`/`CLAUDE.md` del proyecto. No escribe. */
  async previsualizarReglas(
    sitioId: string,
    archivo: ArchivoReglas,
    idioma: IdiomaReglas,
    modo: ModoReglas = 'poner',
  ): Promise<VistaPreviaReglas> {
    validarArchivoReglas(archivo);
    const s = await this.sitio(sitioId);
    const actual = await leerReglas(s.carpeta, archivo);
    const r = calcularReglas(actual, bloqueReglas(idioma), archivo, modo);
    return {
      archivo,
      existe: actual !== null,
      accion: r.accion,
      sinCambios: r.accion === 'sin_cambios',
      lineas: diffLineas(actual ?? '', r.texto),
      huella: huellaReglas(r.texto),
    };
  }

  /**
   * Escribe el bloque de reglas (atómico, con copia previa con fecha) en el archivo del proyecto.
   * Exige `confirmado` y la huella de la vista previa; nunca incluye claves.
   */
  async escribirReglas(
    sitioId: string,
    archivo: ArchivoReglas,
    idioma: IdiomaReglas,
    o: { confirmado: true; huella: string; modo?: ModoReglas },
  ): Promise<{ respaldo: boolean; accion: AccionReglas }> {
    validarArchivoReglas(archivo);
    const s = await this.sitio(sitioId);
    const r = await escribirReglas(s.carpeta, archivo, bloqueReglas(idioma), {
      confirmado: o?.confirmado as true,
      huella: o?.huella,
      carpetaRespaldos: this.d.carpetaRespaldos(),
      sitioId: s.id,
      ...(o?.modo ? { modo: o.modo } : {}),
    });
    return { respaldo: r.respaldo !== null, accion: r.accion };
  }

  // ---- Reglas: reconocer los archivos del proyecto y editarlos dentro de la app (G2k) ----

  /** Qué archivos de reglas hay en el proyecto (CLAUDE.md, AGENTS.md, .cursorrules…). Solo lee. */
  async estadoReglas(sitioId: string): Promise<EstadoArchivoReglas[]> {
    return estadoReglas((await this.sitio(sitioId)).carpeta);
  }

  /** Abre un archivo de reglas para editarlo (texto con LF y la huella para detectar cambios por fuera). */
  async leerReglasEditables(sitioId: string, archivo: ArchivoReglas): Promise<ReglasEditables> {
    validarArchivoReglas(archivo);
    return leerReglasEditables((await this.sitio(sitioId)).carpeta, archivo);
  }

  /** Vista previa de una edición: los cambios respecto al archivo y la huella de lo que se escribiría. */
  async previsualizarEdicionReglas(
    sitioId: string,
    archivo: ArchivoReglas,
    texto: string,
  ): Promise<{
    existe: boolean;
    sinCambios: boolean;
    lineas: LineaDiff[];
    huella: string;
    baseHuella: string;
  }> {
    validarArchivoReglas(archivo);
    const s = await this.sitio(sitioId);
    const actual = await leerReglas(s.carpeta, archivo);
    const r = prepararEdicionReglas(actual, texto, archivo);
    return {
      existe: actual !== null,
      sinCambios: r.texto === actual,
      lineas: diffLineas(actual ?? '', r.texto),
      huella: huellaReglas(r.texto),
      baseHuella: huellaReglas(actual ?? ''),
    };
  }

  /** Guarda la edición (confirmada, con huella, copia con fecha y escritura atómica). */
  async escribirEdicionReglas(
    sitioId: string,
    archivo: ArchivoReglas,
    texto: string,
    o: { confirmado: true; huella: string; baseHuella?: string },
  ): Promise<{ respaldo: boolean; accion: 'crear' | 'reemplazar' | 'sin_cambios' }> {
    validarArchivoReglas(archivo);
    const s = await this.sitio(sitioId);
    const r = await escribirEdicionReglas(s.carpeta, archivo, texto, {
      confirmado: o?.confirmado as true,
      huella: o?.huella,
      ...(o?.baseHuella !== undefined ? { baseHuella: o.baseHuella } : {}),
      carpetaRespaldos: this.d.carpetaRespaldos(),
      sitioId: s.id,
    });
    return { respaldo: r.respaldo !== null, accion: r.accion };
  }

  /** Sitios con alguna copia del .env que contiene la clave (para ofrecer borrarlas). */
  async sitiosConRespaldosDeClave(clave: string | null): Promise<string[]> {
    if (!clave) return [];
    const carpeta = this.d.carpetaRespaldos();
    let nombres: string[];
    try {
      nombres = await readdir(carpeta);
    } catch {
      return [];
    }
    const sitios = new Set<string>();
    for (const n of nombres.sort()) {
      const m = NOMBRE_RESPALDO_ENV.exec(n);
      if (!m || sitios.has(m[1]!)) continue;
      const ruta = path.join(carpeta, n);
      try {
        const info = await lstat(ruta);
        if (!info.isFile() || info.size > MAX_BYTES_RESPALDO) continue;
        if (envContieneClave(await readFile(ruta, 'utf8'), clave)) sitios.add(m[1]!);
      } catch {
        // Una copia ilegible no impide revisar las demás.
      }
    }
    return [...sitios];
  }

  /**
   * Borra TODAS las copias del .env de los sitios donde alguna tiene la clave (las más viejas
   * pueden tenerla también). Lo pide la interfaz al borrar la clave, con su confirmación.
   */
  async limpiarRespaldosDeClave(clave: string | null): Promise<{ sitios: number }> {
    const sitios = await this.sitiosConRespaldosDeClave(clave);
    for (const s of sitios) await limpiarRespaldosEnv(this.d.carpetaRespaldos(), s);
    return { sitios: sitios.length };
  }
}
