import { enmascararSecretos } from '../patronesSecretos';

/**
 * Resumen técnico para «Reportar un problema». Los reportes son PÚBLICOS, así que lo que sale de
 * aquí no puede identificar a la persona ni a su trabajo. Dos barreras:
 *
 *  1. Por construcción: el resumen solo lleva la versión de la app, el sistema, los servicios con
 *     su versión y estado, y los últimos errores como `canal` + `código` del catálogo. No lleva
 *     rutas, proyectos, configuración ni el texto libre de un error de la interfaz.
 *  2. Por limpieza (`anonimizar`): aun así cada texto pasa por el ocultador de secretos del núcleo
 *     y después se le quitan el nombre de usuario, el del equipo, las rutas personales, los nombres,
 *     carpetas y dominios de los proyectos, las IP, las MAC y los correos.
 *
 * Sin dependencias de plataforma: quien llama (el proceso principal) aporta los datos privados que
 * conoce. Nada de aquí envía ni guarda: solo devuelve texto para que la persona lo lea y lo copie.
 */

/** Lo que se sabe de este equipo y NO debe aparecer en un reporte. */
export interface DatosPrivados {
  /** Nombre de usuario del sistema. */
  usuario?: string | null;
  /** Nombre del equipo en la red. */
  equipo?: string | null;
  /** Carpetas que delatan a la persona o su trabajo: la personal, la de datos de la app… */
  carpetas?: readonly string[];
  proyectos?: readonly ProyectoPrivado[];
}

export interface ProyectoPrivado {
  id?: string;
  nombre: string;
  dominio: string;
  alias?: readonly string[];
  carpeta: string;
}

export const MARCA = {
  usuario: '[usuario]',
  equipo: '[equipo]',
  ruta: '[ruta]',
  proyecto: '[proyecto]',
  dominio: '[dominio]',
  ip: '[ip]',
  mac: '[mac]',
  correo: '[correo]',
} as const;

const escapar = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Límites de palabra que valen también con letras acentuadas y otros alfabetos. */
const ANTES = '(?<![\\p{L}\\p{N}_])';
const DESPUES = '(?![\\p{L}\\p{N}_])';
/**
 * Resto de una ruta. Una carpeta puede llevar espacios (`Ana Pérez`, `Mis clientes`): mientras siga
 * otra barra, es parte de la ruta. El último tramo acaba en un espacio, una comilla o un carácter
 * que no va en rutas. Puede tapar alguna palabra de más; nunca deja media ruta a la vista.
 */
const RESTO_RUTA = '(?:[^\\\\/\\r\\n"\'<>|*?:]{1,120}[\\\\/]+)*[^\\s"\'<>|*?:]*';

/** Una carpeta conocida, con `\` o `/` indistintos, y todo lo que cuelga de ella. */
function patronCarpeta(carpeta: string): RegExp | null {
  const partes = carpeta.split(/[\\/]+/).filter((p) => p !== '');
  if (partes.length === 0) return null;
  // Una raíz sola (`C:` o `/`) no es privada y taparía cualquier ruta.
  if (partes.length === 1 && /^[A-Za-z]:$/.test(partes[0]!)) return null;
  const inicio = /^[\\/]/.test(carpeta) ? '[\\\\/]+' : '';
  return new RegExp(`${inicio}${partes.map(escapar).join('[\\\\/]+')}${RESTO_RUTA}`, 'giu');
}

/**
 * Rutas personales genéricas de Windows, macOS y Linux (aunque el usuario no sea el conocido). En
 * Windows, cualquier ruta con unidad menos las del sistema, los programas y la de la app: `D:\Clientes\…` dice
 * tanto como la carpeta personal.
 */
const RUTAS_PERSONALES: readonly RegExp[] = [
  // La carpeta personal sin nada detrás, con nombre y apellido: «C:\Users\Ana Pérez».
  /\b[A-Za-z]:[\\/]+(?:[Uu]sers|[Uu]suarios|Documents and Settings)[\\/]+[\p{L}\p{N}._-]+(?: \p{Lu}[\p{L}\p{N}._-]*)+(?![\\/\p{L}\p{N}])/gu,
  new RegExp(
    `\\b[A-Za-z]:[\\\\/]+(?!(?:Windows|Program Files(?: \\(x86\\))?|ProgramData|WolfCore)(?:[\\\\/]|\\b))${RESTO_RUTA}`,
    'gi',
  ),
  new RegExp(
    `\\b[A-Za-z]:[\\\\/]+(?:Users|Usuarios|Documents and Settings)[\\\\/]+${RESTO_RUTA}`,
    'gi',
  ),
  new RegExp(`(?<![\\w.-])/(?:home|Users)/${RESTO_RUTA}`, 'g'),
  // Rutas de red: \\equipo\recurso\…
  new RegExp(`(?<![\\w\\\\])\\\\\\\\[^\\s\\\\/"'<>|*?]+${RESTO_RUTA}`, 'g'),
  /~[\\/][^\s"'<>|*?]*/g,
];

const CORREO = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu;
const MAC = /(?<![\w:-])(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}(?![\w:-])/g;
/** IPv4: cuatro grupos de 0 a 255 (una versión de tres grupos, `10.0.26300`, no lo es). */
const IPV4 =
  /(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?![\d]|\.\d)/g;
/** IPv6 completa (8 grupos) o abreviada con `::` (una hora `12:30:45` no lo es). */
const IPV6: readonly RegExp[] = [
  /(?<![\w:])(?:[0-9A-Fa-f]{1,4}:){7}[0-9A-Fa-f]{1,4}(?![\w:])/g,
  /(?<![\w:])(?:[0-9A-Fa-f]{1,4}(?::[0-9A-Fa-f]{1,4}){0,6})?::(?:[0-9A-Fa-f]{1,4}(?::[0-9A-Fa-f]{1,4}){0,6})?(?:%[\w.-]+)?(?![\w:])/g,
];
/** Dominios locales de proyecto aunque no estén en la lista (`algo.test`, `x.localhost`…). */
const DOMINIO_LOCAL =
  /(?<![\p{L}\p{N}_.-])(?:[\p{L}\p{N}_-]+\.)+(?:test|localhost|local|lan|internal|home|example|invalid)(?![\p{L}\p{N}_-])/giu;

/** Valores conocidos (más largos primero, para que `mi-tienda-2` no quede en `[proyecto]-2`). */
function porLongitud(valores: Iterable<string | null | undefined>): string[] {
  return [...new Set([...valores].map((v) => (v ?? '').trim()).filter((v) => v !== ''))].sort(
    (a, b) => b.length - a.length,
  );
}

const palabra = (v: string): RegExp => new RegExp(`${ANTES}${escapar(v)}${DESPUES}`, 'giu');

/**
 * Quita de `texto` los secretos (ocultador del núcleo) y todo lo que identifica a la persona o a
 * sus proyectos. Se puede aplicar dos veces sin cambiar el resultado.
 */
export function anonimizar(texto: string, privados: DatosPrivados = {}): string {
  let t = enmascararSecretos(texto);
  const proyectos = privados.proyectos ?? [];

  // 1. Rutas: primero las conocidas (proyectos y carpetas) y después las personales genéricas.
  const carpetas = porLongitud([...proyectos.map((p) => p.carpeta), ...(privados.carpetas ?? [])]);
  for (const c of carpetas) {
    const patron = patronCarpeta(c);
    if (patron) t = t.replace(patron, MARCA.ruta);
  }
  for (const patron of RUTAS_PERSONALES) t = t.replace(patron, MARCA.ruta);

  // 2. Correos, antes que los dominios (el dominio de un correo es parte del correo).
  t = t.replace(CORREO, MARCA.correo);

  // 3. Dominios de los proyectos (y sus alias) y cualquier dominio local.
  for (const d of porLongitud(proyectos.flatMap((p) => [p.dominio, ...(p.alias ?? [])])))
    t = t.replace(new RegExp(`(?<![\\p{L}\\p{N}_-])${escapar(d)}${DESPUES}`, 'giu'), MARCA.dominio);
  t = t.replace(DOMINIO_LOCAL, MARCA.dominio);

  // 4. Direcciones de red.
  t = t.replace(MAC, MARCA.mac);
  for (const patron of IPV6) t = t.replace(patron, (m) => (m === '::' ? m : MARCA.ip));
  t = t.replace(IPV4, MARCA.ip);

  // 5. Nombres sueltos: proyectos, usuario y equipo.
  for (const n of porLongitud(proyectos.flatMap((p) => [p.nombre, p.id])))
    t = t.replace(palabra(n), MARCA.proyecto);
  for (const u of porLongitud([privados.usuario])) t = t.replace(palabra(u), MARCA.usuario);
  for (const e of porLongitud([privados.equipo])) t = t.replace(palabra(e), MARCA.equipo);
  return t;
}

export interface ServicioDelResumen {
  nombre: string;
  /** null = sin versión conocida (sin instalar, incluido en la app o de otro programa). */
  version: string | null;
  estado: string;
  /** Solo si el servicio está en error: su mensaje, ya limpio y recortado. */
  mensaje?: string;
}

export interface ErrorResumen {
  /** Canal de la app que falló (`servicios.iniciar`). */
  canal: string;
  /** Código del catálogo de errores, o null si el error no lo traía. */
  codigo: string | null;
  /** Momento, en ISO 8601. */
  cuando: string;
}

/** Lo que se muestra entero a la persona antes de copiar: nada más sale en el resumen. */
export interface ResumenTecnico {
  app: string;
  sistema: string;
  servicios: ServicioDelResumen[];
  errores: ErrorResumen[];
}

export const MAX_SERVICIOS_RESUMEN = 40;
export const MAX_ERRORES_RESUMEN = 8;
const MAX_TEXTO = 160;

const corto = (s: string, tope = MAX_TEXTO): string => {
  const plano = s.replace(/\s+/g, ' ').trim();
  return plano.length > tope ? `${plano.slice(0, tope)}…` : plano;
};

/** Un canal o un código solo llevan letras, cifras, punto, guion y dos puntos. */
const IDENTIFICADOR = /^[A-Za-z0-9._:-]{1,80}$/;
export const OMITIDO = '[omitido]';

/** El resumen con CADA texto limpio; lo que no cabe se recorta, no se inventa nada. */
export function resumenAnonimo(datos: ResumenTecnico, privados: DatosPrivados): ResumenTecnico {
  // Primero se limpia y después se recorta: al revés, un correo o una ruta cortados a la mitad
  // dejarían de reconocerse y saldrían.
  const limpiar = (s: string, tope?: number): string => corto(anonimizar(s, privados), tope);
  // Lo que no tiene forma de identificador no se intenta arreglar: se omite entero.
  const identificador = (s: string): string =>
    IDENTIFICADOR.test(s) ? anonimizar(s, privados) : OMITIDO;
  return {
    app: limpiar(datos.app, 40),
    sistema: limpiar(datos.sistema, 120),
    servicios: datos.servicios.slice(0, MAX_SERVICIOS_RESUMEN).map((s) => ({
      nombre: limpiar(s.nombre, 60),
      version: s.version === null ? null : limpiar(s.version, 40),
      estado: identificador(s.estado),
      ...(s.mensaje ? { mensaje: limpiar(s.mensaje) } : {}),
    })),
    errores: datos.errores.slice(-MAX_ERRORES_RESUMEN).map((e) => ({
      canal: identificador(e.canal),
      codigo: e.codigo === null ? null : identificador(e.codigo),
      cuando: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(e.cuando) ? `${e.cuando.slice(0, 16)}Z` : '',
    })),
  };
}

/** Rótulos del texto del resumen (los pone la interfaz en el idioma de la persona). */
export interface RotulosResumen {
  titulo: string;
  app: string;
  sistema: string;
  servicios: string;
  /** Un servicio sin versión conocida: sin instalar, incluido en la app o de otro programa. */
  sinVersion: string;
  /** Estado → texto visible; un estado sin entrada se muestra tal cual. */
  estados: Readonly<Record<string, string>>;
  errores: string;
  sinErrores: string;
  sinCodigo: string;
}

/** El resumen como texto plano (Markdown sencillo), tal como se pega en el reporte. */
export function textoResumen(r: ResumenTecnico, rotulos: RotulosResumen): string {
  const lineas = [
    `### ${rotulos.titulo}`,
    `- ${rotulos.app}: ${r.app}`,
    `- ${rotulos.sistema}: ${r.sistema}`,
    '',
    `${rotulos.servicios}:`,
    ...r.servicios.map((s) => {
      const version = s.version ?? rotulos.sinVersion;
      const estado = ` (${rotulos.estados[s.estado] ?? s.estado})`;
      return `- ${s.nombre}: ${version}${estado}${s.mensaje ? `: ${s.mensaje}` : ''}`;
    }),
    '',
    `${rotulos.errores}:`,
    ...(r.errores.length === 0
      ? [`- ${rotulos.sinErrores}`]
      : r.errores.map((e) => `- ${e.cuando} · ${e.canal} · ${e.codigo ?? rotulos.sinCodigo}`)),
  ];
  // Última barrera, ya sin datos del equipo: secretos y patrones genéricos sobre el texto entero.
  return anonimizar(lineas.join('\n'));
}

/** Lo que escribe la persona (y el resumen, si lo incluye), listo para pegar en el reporte. */
export interface PartesReporte {
  hacia: string;
  esperaba: string;
  paso: string;
  /** Texto del resumen técnico, o null si la persona no lo incluye. */
  resumen: string | null;
}

export interface RotulosReporte {
  hacia: string;
  esperaba: string;
  paso: string;
  sinRespuesta: string;
}

/**
 * Texto completo del reporte. Lo escrito por la persona también pasa por el ocultador de secretos
 * y los patrones genéricos (una clave pegada sin querer, su correo, una ruta personal).
 */
export function textoReporte(p: PartesReporte, rotulos: RotulosReporte): string {
  const bloque = (titulo: string, cuerpo: string): string =>
    `### ${titulo}\n${cuerpo.trim() === '' ? rotulos.sinRespuesta : anonimizar(cuerpo.trim())}`;
  return [
    bloque(rotulos.hacia, p.hacia),
    bloque(rotulos.esperaba, p.esperaba),
    bloque(rotulos.paso, p.paso),
    ...(p.resumen ? [p.resumen.trim()] : []),
  ].join('\n\n');
}
