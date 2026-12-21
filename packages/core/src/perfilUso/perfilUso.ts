/**
 * Perfiles de uso (P5): Novato, Intermedio, Experto y Personalizado. El perfil solo decide qué
 * módulos del menú lateral y qué tarjetas de Herramientas se VEN; nada se desinstala ni se apaga,
 * y la búsqueda (Ctrl+K) llega siempre a todo. Puro: sin Node ni IPC, lo usan el núcleo (esquema
 * de preferencias) y la ventana (menú, Herramientas, Ajustes y paleta) con el mismo código.
 */

/** Perfiles con una lista fija de lo que muestran, de menos a más. */
export const PERFILES_BASE = ['novato', 'intermedio', 'experto'] as const;
export type PerfilBase = (typeof PERFILES_BASE)[number];

export const PERFILES_USO = [...PERFILES_BASE, 'personalizado'] as const;
export type PerfilUso = (typeof PERFILES_USO)[number];

/** Perfil de una instalación nueva (el asistente lo trae elegido). */
export const PERFIL_POR_OMISION: PerfilUso = 'intermedio';
/** Perfil de quien ya usaba la app antes de que existieran: no le desaparece nada. */
export const PERFIL_HEREDADO: PerfilUso = 'experto';

/**
 * Módulos que se ven en los cuatro perfiles y no se pueden ocultar: sin ellos la app no cumple lo
 * que promete (sitios que funcionan) ni se puede pedir ayuda o cambiar el perfil.
 */
export const MODULOS_ESENCIALES = [
  'inicio',
  'proyectos',
  'servicios',
  'basesDeDatos',
  'herramientas',
  'doctor',
  'ajustes',
  'ayuda',
] as const;
export type ModuloEsencial = (typeof MODULOS_ESENCIALES)[number];

/** Módulos que un perfil puede ocultar, en el orden del menú lateral. */
export const MODULOS_OPCIONALES = [
  'correo',
  'ia',
  'tuneles',
  'telegram',
  'contenedores',
  'depuracion',
  'confianza',
  'registros',
] as const;
export type ModuloOpcional = (typeof MODULOS_OPCIONALES)[number];

/** Primer perfil en el que se ve cada módulo opcional. */
export const NIVEL_MODULO: Readonly<Record<ModuloOpcional, PerfilBase>> = {
  correo: 'novato',
  ia: 'novato',
  tuneles: 'intermedio',
  telegram: 'intermedio',
  depuracion: 'intermedio',
  confianza: 'novato',
  registros: 'intermedio',
  contenedores: 'experto',
};

/**
 * Primer perfil en el que se ve cada tarjeta de Herramientas que NO es de Novato. Una tarjeta que
 * no esté aquí (incluida una nueva que alguien olvide clasificar) se ve en todos los perfiles: un
 * olvido nunca esconde nada.
 */
export const NIVEL_HERRAMIENTA: Readonly<Record<string, Exclude<PerfilBase, 'novato'>>> = {
  buscar: 'intermedio',
  regex: 'intermedio',
  analizadorUrl: 'intermedio',
  clienteHttp: 'intermedio',
  puertos: 'intermedio',
  certificados: 'intermedio',
  compartir: 'intermedio',
  miRed: 'intermedio',
  cripto: 'intermedio',
  chmod: 'intermedio',
  cron: 'intermedio',
  clavesSsh: 'intermedio',
  sql: 'intermedio',
  htaccess: 'intermedio',
  websocket: 'experto',
  terminalRemota: 'experto',
  entorno: 'experto',
  bom: 'experto',
  ohMyPosh: 'experto',
  utilidadesTerminal: 'experto',
  wsl: 'experto',
  windowsSandbox: 'experto',
  edicionWindows: 'experto',
};

/** Forma de un id de tarjeta de Herramientas (lo único que se guarda de ellas). */
export const FORMA_ID_HERRAMIENTA = /^[A-Za-z][A-Za-z0-9]{0,39}$/;
/** Tope de la lista guardada de herramientas ocultas (hay unas 45 tarjetas). */
export const MAX_HERRAMIENTAS_OCULTAS = 200;

/** Lo que guarda el perfil Personalizado. */
export interface AjustesPerfilUso {
  /** Perfil del que partió Personalizado: a él vuelve «Restablecer». */
  base: PerfilBase;
  modulosOcultos: readonly string[];
  herramientasOcultas: readonly string[];
}

/** Estado completo: el perfil elegido y lo personalizado. */
export interface EstadoPerfilUso extends AjustesPerfilUso {
  perfil: PerfilUso;
}

const rango = (p: PerfilBase): number => PERFILES_BASE.indexOf(p);

export const esPerfilUso = (v: unknown): v is PerfilUso =>
  typeof v === 'string' && (PERFILES_USO as readonly string[]).includes(v);
export const esPerfilBase = (v: unknown): v is PerfilBase =>
  typeof v === 'string' && (PERFILES_BASE as readonly string[]).includes(v);
export const esModuloEsencial = (id: string): id is ModuloEsencial =>
  (MODULOS_ESENCIALES as readonly string[]).includes(id);
export const esModuloOpcional = (id: string): id is ModuloOpcional =>
  (MODULOS_OPCIONALES as readonly string[]).includes(id);

/** Módulos que un perfil fijo deja fuera del menú. */
export function modulosOcultosDe(perfil: PerfilBase): ModuloOpcional[] {
  return MODULOS_OPCIONALES.filter((m) => rango(NIVEL_MODULO[m]) > rango(perfil));
}

/** Tarjetas de Herramientas que un perfil fijo deja fuera de la pantalla. */
export function herramientasOcultasDe(perfil: PerfilBase): string[] {
  return Object.entries(NIVEL_HERRAMIENTA)
    .filter(([, nivel]) => rango(nivel) > rango(perfil))
    .map(([id]) => id);
}

/** Lo que oculta el estado dado: lo del perfil fijo, o las listas de Personalizado. */
function ocultos(
  perfil: PerfilUso,
  ajustes: Pick<AjustesPerfilUso, 'modulosOcultos' | 'herramientasOcultas'>,
): { modulos: readonly string[]; herramientas: readonly string[] } {
  return perfil === 'personalizado'
    ? { modulos: ajustes.modulosOcultos, herramientas: ajustes.herramientasOcultas }
    : { modulos: modulosOcultosDe(perfil), herramientas: herramientasOcultasDe(perfil) };
}

/** ¿Se ve este módulo en el menú? Los esenciales (y cualquier id que no sea opcional), siempre. */
export function moduloVisible(
  id: string,
  perfil: PerfilUso,
  ajustes: Pick<AjustesPerfilUso, 'modulosOcultos'>,
): boolean {
  if (!esModuloOpcional(id)) return true;
  return !ocultos(perfil, {
    modulosOcultos: ajustes.modulosOcultos,
    herramientasOcultas: [],
  }).modulos.includes(id);
}

/**
 * Módulos del menú lateral que se ven con el perfil dado: los esenciales y, de los opcionales, los
 * que el perfil (o Personalizado) no oculta. Orden estable: esenciales y luego opcionales.
 */
export function modulosVisibles(
  perfil: PerfilUso,
  ajustes: Pick<AjustesPerfilUso, 'modulosOcultos'>,
): string[] {
  return [
    ...MODULOS_ESENCIALES,
    ...MODULOS_OPCIONALES.filter((m) => moduloVisible(m, perfil, ajustes)),
  ];
}

/** ¿Se ve esta tarjeta en Herramientas? */
export function herramientaVisible(
  id: string,
  perfil: PerfilUso,
  ajustes: Pick<AjustesPerfilUso, 'herramientasOcultas'>,
): boolean {
  return !ocultos(perfil, {
    modulosOcultos: [],
    herramientasOcultas: ajustes.herramientasOcultas,
  }).herramientas.includes(id);
}

/** De `todas` las tarjetas, las que se ven (mismo orden). */
export function herramientasVisibles(
  todas: readonly string[],
  perfil: PerfilUso,
  ajustes: Pick<AjustesPerfilUso, 'herramientasOcultas'>,
): string[] {
  return todas.filter((id) => herramientaVisible(id, perfil, ajustes));
}

/** Sin repetidos, sin esenciales y solo módulos que existen. */
export function modulosOcultosValidos(ids: readonly string[]): ModuloOpcional[] {
  return MODULOS_OPCIONALES.filter((m) => ids.includes(m));
}

/** Sin repetidos y solo ids con forma de tarjeta, hasta el tope. */
export function herramientasOcultasValidas(ids: readonly string[]): string[] {
  return [...new Set(ids)]
    .filter((id) => FORMA_ID_HERRAMIENTA.test(id))
    .slice(0, MAX_HERRAMIENTAS_OCULTAS);
}

/** Perfil fijo de referencia del estado: el propio, o la base de Personalizado. */
export function perfilBaseDe(estado: Pick<EstadoPerfilUso, 'perfil' | 'base'>): PerfilBase {
  return estado.perfil === 'personalizado' ? estado.base : estado.perfil;
}

/**
 * Pasa a Personalizado SIN cambiar lo que se ve: parte del perfil que había. Si ya era
 * Personalizado se queda como está.
 */
export function personalizar(estado: EstadoPerfilUso): EstadoPerfilUso {
  if (estado.perfil === 'personalizado') {
    return {
      perfil: 'personalizado',
      base: estado.base,
      modulosOcultos: modulosOcultosValidos(estado.modulosOcultos),
      herramientasOcultas: herramientasOcultasValidas(estado.herramientasOcultas),
    };
  }
  return {
    perfil: 'personalizado',
    base: estado.perfil,
    modulosOcultos: modulosOcultosDe(estado.perfil),
    herramientasOcultas: herramientasOcultasDe(estado.perfil),
  };
}

/**
 * Muestra u oculta un módulo o una tarjeta de Herramientas. El perfil pasa a Personalizado (un
 * perfil fijo no se edita) partiendo de lo que se veía. Un módulo esencial no se puede ocultar:
 * el estado vuelve sin cambios.
 */
export function conVisibilidad(
  estado: EstadoPerfilUso,
  tipo: 'modulo' | 'herramienta',
  id: string,
  visible: boolean,
): EstadoPerfilUso {
  if (tipo === 'modulo' && !esModuloOpcional(id)) return estado;
  if (tipo === 'herramienta' && !FORMA_ID_HERRAMIENTA.test(id)) return estado;
  const p = personalizar(estado);
  const lista = tipo === 'modulo' ? p.modulosOcultos : p.herramientasOcultas;
  const nueva = visible ? lista.filter((x) => x !== id) : [...lista, id];
  return tipo === 'modulo'
    ? { ...p, modulosOcultos: modulosOcultosValidos(nueva) }
    : { ...p, herramientasOcultas: herramientasOcultasValidas(nueva) };
}

/** «Restablecer»: vuelve al perfil fijo del que partió Personalizado y vacía sus listas. */
export function restablecerPerfil(estado: EstadoPerfilUso): EstadoPerfilUso {
  const base = perfilBaseDe(estado);
  return { perfil: base, base, modulosOcultos: [], herramientasOcultas: [] };
}

/** ¿Personalizado se aparta de su perfil de partida? (si no, «Restablecer» no tiene qué hacer). */
export function perfilModificado(estado: EstadoPerfilUso): boolean {
  if (estado.perfil !== 'personalizado') return false;
  const igual = (a: readonly string[], b: readonly string[]): boolean =>
    a.length === b.length && [...a].sort().join() === [...b].sort().join();
  return !(
    igual(modulosOcultosValidos(estado.modulosOcultos), modulosOcultosDe(estado.base)) &&
    igual(
      herramientasOcultasValidas(estado.herramientasOcultas),
      herramientasOcultasDe(estado.base),
    )
  );
}
