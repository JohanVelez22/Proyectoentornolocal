/**
 * «Auditar seguridad»: revisa un proyecto LOCAL en busca de fallos de seguridad conocidos. Dos
 * partes, las dos seguras (solo leen, nunca ejecutan nada ni tocan la base de datos):
 *  - estáticas: leen el código y la configuración del proyecto.
 *  - dinámicas: piden páginas al sitio local con GET/HEAD (sin enviar formularios ni borrar nada),
 *    y solo a `localhost`/`127.0.0.1`. Nunca a un sitio de internet.
 * Los tipos son códigos estables; los textos (qué es y cómo se arregla) los pone la interfaz en el
 * idioma de la persona. Sin dependencias.
 */

/** Gravedad de un hallazgo, de más a menos. El orden es el de la lista de resultados. */
export const NIVELES_AUDITORIA = ['critico', 'alto', 'medio', 'bajo'] as const;
export type NivelAuditoria = (typeof NIVELES_AUDITORIA)[number];

/** Cada fallo que se sabe reconocer, con su gravedad y si es estático (lee archivos) o dinámico. */
export const HALLAZGOS_AUDITORIA = {
  // ── Estáticos (leen el código y la configuración) ──
  inyeccion_sql: { nivel: 'critico', fuente: 'estatico' },
  inyeccion_comandos: { nivel: 'critico', fuente: 'estatico' },
  secreto_en_codigo: { nivel: 'alto', fuente: 'estatico' },
  env_versionado: { nivel: 'alto', fuente: 'estatico' },
  depuracion_activa: { nivel: 'alto', fuente: 'estatico' },
  xss_salida: { nivel: 'alto', fuente: 'estatico' },
  clave_insegura: { nivel: 'alto', fuente: 'estatico' },
  credencial_debil: { nivel: 'medio', fuente: 'estatico' },
  cors_abierto: { nivel: 'medio', fuente: 'estatico' },
  // ── Dinámicos (piden páginas al sitio local, solo GET/HEAD) ──
  archivo_expuesto: { nivel: 'critico', fuente: 'dinamico' },
  xss_reflejado: { nivel: 'alto', fuente: 'dinamico' },
  sql_error: { nivel: 'alto', fuente: 'dinamico' },
  sin_cabeceras: { nivel: 'medio', fuente: 'dinamico' },
  cookie_insegura: { nivel: 'medio', fuente: 'dinamico' },
  listado_directorios: { nivel: 'medio', fuente: 'dinamico' },
  revela_version: { nivel: 'bajo', fuente: 'dinamico' },
} as const satisfies Record<string, { nivel: NivelAuditoria; fuente: 'estatico' | 'dinamico' }>;

export type TipoHallazgoAuditoria = keyof typeof HALLAZGOS_AUDITORIA;
export const TIPOS_HALLAZGO_AUDITORIA = Object.keys(HALLAZGOS_AUDITORIA) as TipoHallazgoAuditoria[];

/** Carpetas que no se miran (ni se piden sus archivos): dependencias y cosas generadas. */
export const CARPETAS_IGNORADAS: readonly string[] = [
  'node_modules',
  'vendor',
  '.git',
  'dist',
  'build',
  'out',
  '.next',
  '.nuxt',
  '.svelte-kit',
  'coverage',
  '.venv',
  'venv',
  '__pycache__',
  'storage/framework',
  'bootstrap/cache',
];

/** Extensiones de código y configuración que se analizan. */
export const EXTENSIONES_CODIGO: readonly string[] = [
  'php',
  'js',
  'cjs',
  'mjs',
  'jsx',
  'ts',
  'tsx',
  'vue',
  'py',
  'rb',
  'go',
  'java',
  'env',
  'ini',
  'conf',
  'yml',
  'yaml',
  'json',
  'htaccess',
];

/** Tope de archivos que se leen y tamaño por archivo (los proyectos locales son pequeños). */
export const MAX_ARCHIVOS = 4000;
export const MAX_BYTES_ARCHIVO = 512 * 1024;
export const MAX_CASOS_AUDITORIA = 25;
export const MAX_SONDAS = 60;
