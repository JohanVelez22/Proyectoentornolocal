import { FORMATOS_HORA } from './constantesUi';
import { z } from 'zod';
import { ConfigTerminalRemotaSchema } from './terminalRemota/tipos';
import {
  IDIOMAS_UI,
  IDS_TEMAS_PROPIOS,
  MAX_NOMBRE_TEMA,
  PROPIOS_CLAROS,
  PROPIOS_OSCUROS,
  sinTemasHuerfanos,
  type IdTemaPropio,
  type TemaPropio,
  IDS_TEMAS,
  MAX_TEMAS_FAVORITOS,
  MIN_MINUTOS_REMOTOS,
  raizWebDeTipo,
  TEMAS_BASE,
  TEMAS_CLAROS,
  TEMAS_OSCUROS,
} from './constantesUi';
import {
  FORMA_ID_HERRAMIENTA,
  MAX_HERRAMIENTAS_OCULTAS,
  MODULOS_OPCIONALES,
  PERFILES_BASE,
  PERFILES_USO,
  PERFIL_POR_OMISION,
  herramientasOcultasValidas,
  modulosOcultosValidos,
} from './perfilUso/perfilUso';
import { TIPOS_AVISO, type TipoAviso } from './avisos/tipos';
import { ID_PROVEEDOR_SMTP, ListaProveedoresSmtpSchema } from './correo/proveedores';
import { TunelSitioSchema } from './tuneles/proveedor';
import { ConfigIaSchema } from './ia/proveedores';
import { ConfigDictadoSchema, ConfigLecturaNubeSchema, ConfigVocesNubeSchema } from './voz/config';
import { IDS_EDITOR, IDS_TERMINAL } from './plataforma/tipos';
import { SUFIJO_POR_DEFECTO, sufijoPideConfirmacion } from './sitios/sufijos';

export const TIPOS_SITIO = [
  'laravel',
  'codeigniter3',
  'estatico',
  'proxy',
  'personalizado',
  'codeigniter4',
  'wordpress',
  'fastapi',
  'node',
  'rails',
  'springboot',
  'aspnet',
  'go',
  'rust',
  'bun',
  'deno',
] as const;
export type TipoSitio = (typeof TIPOS_SITIO)[number];

/** Tipos que necesitan PHP (FastCGI). */
export const TIPOS_CON_PHP: readonly TipoSitio[] = [
  'laravel',
  'codeigniter3',
  'codeigniter4',
  'wordpress',
  'personalizado',
];
/** Servidores web que se pueden elegir por sitio (G5b). */
export const SERVIDORES_WEB = ['nginx', 'apache'] as const;
export type ServidorWeb = (typeof SERVIDORES_WEB)[number];
/** Tipos que se pueden servir con Apache (los que leen `.htaccess`: PHP y estáticos). */
export const TIPOS_CON_APACHE: readonly TipoSitio[] = [
  'laravel',
  'codeigniter3',
  'codeigniter4',
  'wordpress',
  'personalizado',
  'estatico',
];
/** Puerto interno por omisión del Apache (solo 127.0.0.1). */
export const PUERTO_APACHE = 8581;

/** ¿El sitio se sirve con Apache detrás de Nginx? */
export function usaApache(s: Pick<Sitio, 'tipo' | 'servidorWeb'>): boolean {
  return s.servidorWeb === 'apache' && TIPOS_CON_APACHE.includes(s.tipo);
}

/** Tipos que Nginx sirve como proxy inverso hacia un puerto local. */
export const TIPOS_PROXY: readonly TipoSitio[] = [
  'proxy',
  'fastapi',
  'node',
  'rails',
  'springboot',
  'aspnet',
  'go',
  'rust',
  'bun',
  'deno',
];

/**
 * Comando de larga duración del proyecto (npm run dev, queue:work, uvicorn…), supervisado.
 * `cwd`: 'raiz' (la carpeta del proyecto) o una ruta relativa a ella, dentro de la carpeta.
 * El id no lleva guiones (se cambian por `_`): el supervisor usa `proy-<sitio>-<proceso>` y el
 * id del sitio sí puede llevarlos, así que el último guion separa siempre las dos partes.
 * `proxy`: este proceso es el destino del proxy de Nginx (ver `procesoDelProxy`).
 */
export const ProcesoProyectoSchema = z.object({
  // Los guiones pasan a guiones bajos (un config.json viejo con 'npm-dev' no queda corrupto).
  id: z.preprocess(
    (v) => (typeof v === 'string' ? v.replace(/-/g, '_') : v),
    z
      .string()
      .regex(
        /^[A-Za-z0-9][A-Za-z0-9_]*$/,
        'El id del proceso lleva solo letras, números y guiones bajos',
      ),
  ),
  nombre: z.string().default(''),
  comando: z.array(z.string().min(1)).min(1, 'El comando no puede estar vacío'),
  cwd: z.string().min(1).default('raiz'),
  autoIniciar: z.boolean().default(false),
  reiniciar: z.boolean().default(false),
  puerto: z.number().int().min(1).max(65535).nullable().default(null),
  proxy: z.boolean().default(false),
});
export type ProcesoProyecto = z.infer<typeof ProcesoProyectoSchema>;

/**
 * Proceso al que apunta el proxy de un sitio FastAPI o Node cuando el sitio no fija
 * `puertoProxy`: el marcado con `proxy: true` (con puerto) y, si ninguno lo está, el primero con
 * puerto. En la receta de FastAPI, uvicorn lleva la marca: un vite agregado antes no la quita.
 */
export function procesoDelProxy(procesos: readonly ProcesoProyecto[]): ProcesoProyecto | undefined {
  return (
    procesos.find((p) => p.proxy && p.puerto !== null) ?? procesos.find((p) => p.puerto !== null)
  );
}

/* ───────────── Tareas programadas por sitio (D29) ───────────── */

export const ID_TAREA = /^[A-Za-z0-9][A-Za-z0-9_]{0,39}$/;
/** Máximo de tareas por sitio, de argumentos por comando y de caracteres por argumento. */
export const MAX_TAREAS_SITIO = 50;
export const MAX_ARGS_TAREA = 50;
export const MAX_CARACTERES_ARG_TAREA = 500;
/** Tiempo máximo por ejecución: por omisión 5 minutos, nunca más de 1 hora. */
export const TIEMPO_TAREA_DEFECTO_S = 300;
export const TIEMPO_TAREA_MAX_S = 3600;
export const TIEMPO_TAREA_MIN_S = 5;

/**
 * Una tarea programada de un sitio: un comando del proyecto (lista de argumentos, sin shell) con
 * una expresión cron de 5 campos. `confirmada` es la huella (SHA-256, sin clave: un hash como
 * `confiado`, no una firma) del comando que el usuario aceptó en la interfaz: sin ella, o si no coincide con el comando actual, la tarea no se ejecuta
 * (un comando que llegó de un `wolfcore.yml`, de un config.json editado a mano o de otra fuente
 * nunca corre solo). Solo cambia con `Nucleo.guardarTarea` y `confirmarTarea`; `guardarSitio` la
 * conserva tal cual. Estricto: un campo de más invalida la tarea.
 */
export const TareaSitioSchema = z
  .object({
    id: z.string().regex(ID_TAREA),
    nombre: z
      .string()
      .trim()
      .min(1)
      .max(80)
      // eslint-disable-next-line no-control-regex
      .refine((n) => !/[\x00-\x1f\x7f]/.test(n)),
    /** Expresión cron de 5 campos; se valida con `interpretarCron` al guardar y al ejecutar. */
    cron: z.string().max(100),
    comando: z
      .array(
        z
          .string()
          .min(1)
          .max(MAX_CARACTERES_ARG_TAREA)
          // eslint-disable-next-line no-control-regex
          .refine((a) => !/[\x00-\x1f\x7f]/.test(a)),
      )
      .min(1)
      .max(MAX_ARGS_TAREA),
    activa: z.boolean().default(false),
    /** Huella del comando aceptado por el usuario; null = sin confirmar (no se ejecuta). */
    confirmada: z
      .string()
      .regex(/^[0-9a-f]{64}$/)
      .nullable()
      .default(null),
    tiempoMaxS: z
      .number()
      .int()
      .min(TIEMPO_TAREA_MIN_S)
      .max(TIEMPO_TAREA_MAX_S)
      .default(TIEMPO_TAREA_DEFECTO_S),
    /** De dónde salió el comando (informativo): lo escribió el usuario o vino de wolfcore.yml. */
    origen: z.enum(['usuario', 'wolfcore.yml']).default('usuario'),
  })
  .strict();
export type TareaSitio = z.infer<typeof TareaSitioSchema>;

/** Lista de tareas de un sitio: una mal formada o repetida se descarta sola (nunca corre). */
export const ListaTareasSchema = z
  .array(z.unknown())
  .transform((lista): TareaSitio[] => {
    const vistos = new Set<string>();
    const res: TareaSitio[] = [];
    for (const x of lista.slice(0, MAX_TAREAS_SITIO)) {
      const t = TareaSitioSchema.safeParse(x);
      if (!t.success || vistos.has(t.data.id)) continue;
      vistos.add(t.data.id);
      res.push(t.data);
    }
    return res;
  })
  .catch([]);

/** Modos de Xdebug que se pueden elegir por sitio. */
export const MODOS_XDEBUG = ['debug', 'develop', 'coverage', 'profile', 'trace'] as const;

/** Xdebug de un sitio (solo en su pool propio; nunca en el ini de la rama). */
export const XdebugSitioSchema = z.object({
  activo: z.boolean().default(false),
  modo: z.array(z.enum(MODOS_XDEBUG)).min(1).default(['debug']),
  puerto: z.number().int().min(1024).max(65535).default(9003),
  inicio: z.enum(['trigger', 'yes']).default('trigger'),
});
export type XdebugSitio = z.infer<typeof XdebugSitioSchema>;

/**
 * Acceso por la red local (D25). `activo` solo vale mientras la app corre: al salir (y al
 * arrancar) todo se apaga. `puerto` se conserva para que el QR siga siendo el mismo.
 */
export const LanSitioSchema = z.object({
  activo: z.boolean().default(false),
  puerto: z.number().int().min(1024).max(65535),
  https: z.boolean().default(false),
});
export type LanSitio = z.infer<typeof LanSitioSchema>;

/**
 * Subdominios del sitio (G3c): con `comodin`, Nginx y el certificado aceptan `*.dominio`; `lista`
 * son las etiquetas concretas (`api` → `api.dominio`) que se escriben en hosts, que no admite
 * comodines. Una entrada mal formada deja el sitio sin subdominios (nunca lo manda a corrupto).
 */
export const SubdominiosSitioSchema = z.object({
  comodin: z.boolean().default(false),
  lista: z
    .array(z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/))
    .max(50)
    .default([]),
});
export type SubdominiosSitio = z.infer<typeof SubdominiosSitioSchema>;

/** Minutos sin uso que se pueden elegir para apagar lo encendido bajo demanda. */
export const MINUTOS_BAJO_DEMANDA = { min: 5, max: 1440 } as const;

/**
 * Arranque bajo demanda del proyecto (G3c): `alAbrir` enciende lo que necesita y está parado
 * (sus bases locales, el PHP de su rama y Nginx) al abrirlo desde WolfCore Dev; con
 * `apagarTrasMin`, solo lo que se encendió así se apaga tras esos minutos sin peticiones en su
 * registro de acceso. null = no se apaga solo.
 */
export const BajoDemandaSitioSchema = z.object({
  alAbrir: z.boolean().default(false),
  apagarTrasMin: z
    .number()
    .int()
    .min(MINUTOS_BAJO_DEMANDA.min)
    .max(MINUTOS_BAJO_DEMANDA.max)
    .nullable()
    .default(null),
});
export type BajoDemandaSitio = z.infer<typeof BajoDemandaSitioSchema>;

/** Carpeta que se abre en el navegador, relativa a la del proyecto (`public`, `apps/web/dist`). */
const RAIZ_WEB = /^[A-Za-z0-9_-]{1,40}(?:\/[A-Za-z0-9_-]{1,40}){0,3}$/;
/** Solo subcarpetas del proyecto: ni `..`, ni rutas absolutas, ni carpetas ocultas. */
export const raizWebValida = (v: string): boolean => RAIZ_WEB.test(v);

export const SitioSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  dominio: z.string(),
  alias: z.array(z.string()).default([]),
  carpeta: z.string(),
  tipo: z.enum(TIPOS_SITIO),
  php: z.string().nullable().default(null),
  puertoProxy: z.number().int().nullable().default(null),
  reglasExtra: z.string().default(''),
  /**
   * Carpeta que se abre en el navegador, relativa a `carpeta`. Ausente o null = la del tipo
   * (`public` en Laravel y CodeIgniter 4; la propia carpeta en el resto).
   */
  raizWeb: z.string().refine(raizWebValida).nullable().optional().catch(null),
  urlBaseVar: z.string().nullable().default(null),
  datosReales: z.boolean().default(false),
  nota: z.string().default(''),
  https: z.boolean().default(false),
  redirigirHttps: z.boolean().default(false),
  /**
   * El usuario confirmó usar una extensión pública (`.com`, `.dev`…): en este equipo el sitio
   * tapa al real mientras exista. Sin esto, esas extensiones se rechazan.
   */
  dominioPublico: z.boolean().optional(),
  /** Acceso FTP del sitio. La clave NO va aquí: está en etc/credenciales.json (`ftp:<id>`). */
  ftp: z
    .object({
      activo: z.boolean().default(false),
      usuario: z.string(),
      soloLectura: z.boolean().default(false),
    })
    .nullable()
    .optional(),
  /** «Confiar en este proyecto»: sin esto no se ejecuta su receta. */
  confiado: z.boolean().default(false),
  /**
   * Huella (SHA-256) de la receta efectiva cuando se marcó "Confío…"; la fija el núcleo (nunca la
   * interfaz) y sirve para avisar si la receta cambió desde entonces. null = sin huella.
   */
  recetaConfiada: z.string().nullable().optional(),
  /** Remoto (siempre sin credenciales) y rama del repositorio, si es un clon de Git. */
  git: z
    .object({
      remoto: z.string().nullable().default(null),
      rama: z.string().nullable().default(null),
    })
    .nullable()
    .default(null),
  procesos: z.array(ProcesoProyectoSchema).default([]),
  /** Tareas programadas (D29); ausente = ninguna. Solo cambian con `Nucleo.guardarTarea` y compañía. */
  tareas: ListaTareasSchema.optional(),
  /** Versiones fijadas para este sitio; mandan sobre wolfcore.yml y los archivos de versión. */
  runtimes: z
    .object({
      node: z.string().min(1).optional(),
      python: z.string().min(1).optional(),
      java: z.string().min(1).optional(),
      dotnet: z.string().min(1).optional(),
      go: z.string().min(1).optional(),
      rust: z.string().min(1).optional(),
      bun: z.string().min(1).optional(),
      deno: z.string().min(1).optional(),
      zig: z.string().min(1).optional(),
      kotlin: z.string().min(1).optional(),
      dart: z.string().min(1).optional(),
      ruby: z.string().min(1).optional(),
      maven: z.string().min(1).optional(),
      gradle: z.string().min(1).optional(),
    })
    .default({}),
  /**
   * Ajustes de php.ini propios del sitio (clave → valor). Con alguno (o con Xdebug activo) el
   * sitio usa su propio pool de php-cgi. Solo cambian con `Nucleo.guardarPhpIniSitio`.
   * Opcional en el tipo (los sitios de versiones anteriores no lo traen): ausente = `{}`.
   */
  phpIni: z.record(z.string(), z.string()).optional(),
  /** Xdebug del sitio (ausente = null); solo cambia con `Nucleo.xdebugSitio`. */
  xdebug: XdebugSitioSchema.nullable().optional(),
  /**
   * Vhost completo escrito por el usuario (modo avanzado del editor): se usa tal cual en vez del
   * generado, que ya no se regenera. Ausente o null = el generado. Solo cambia con el editor de
   * vhost (`EditorVhost`), igual que `reglasExtra`.
   */
  vhostManual: z.string().nullable().optional(),
  /**
   * Lo del usuario (reglas o manual) que Nginx rechazó al aplicar los sitios: queda guardado pero
   * fuera del vhost, sin volver a probarlo ni avisar, hasta que se aplique otra vez desde el editor.
   */
  vhostDesactivado: z.enum(['reglas', 'manual']).nullable().optional(),
  /**
   * Captura de `dump()`/`dd()`/`wd()` (PHP: `auto_prepend_file` en el pool propio del sitio) y de
   * `wolfdump` (Python: PYTHONPATH de sus procesos). Ausente = apagada. Solo cambia con
   * `Nucleo.capturaDumpsSitio` (con la confirmación de la ventana); nunca es global.
   */
  capturaDumps: z.boolean().optional(),
  /**
   * A dónde envía correo el proyecto: el captador local elegido (`Config.correo.captador`) o un
   * proveedor SMTP remoto (lo llena D22). Ausente = el captador.
   */
  correo: z
    .discriminatedUnion('modo', [
      z.object({ modo: z.literal('captador') }),
      z.object({ modo: z.literal('smtp'), proveedor: z.string().regex(ID_PROVEEDOR_SMTP) }),
    ])
    .optional(),
  /**
   * Cómo se publica el sitio (D23): proveedor y, con Cloudflare con nombre, el túnel y el dominio
   * público. Ausente = Cloudflare rápido. Nunca lleva tokens: viven en `AlmacenSecretos`.
   */
  tunel: TunelSitioSchema.optional(),
  /** Compartido en la red local (solo lo cambia `Nucleo.lan`, nunca el formulario del sitio). */
  lan: LanSitioSchema.optional(),
  /** Subdominios `*.dominio` (solo los cambia `Nucleo.subdominiosSitio`, con confirmación). */
  subdominios: SubdominiosSitioSchema.optional().catch(undefined),
  /** Arranque bajo demanda (solo lo cambia `Nucleo.bajoDemandaSitio`). */
  bajoDemanda: BajoDemandaSitioSchema.optional().catch(undefined),
  /**
   * Servidor web del sitio (G5b): `apache` = Nginx hace de proxy hacia el Apache interno
   * (127.0.0.1) que lee los `.htaccess` del proyecto. Ausente o un valor desconocido = Nginx. Solo
   * lo cambia `Nucleo.servidorWebSitio` y solo vale en los tipos de `TIPOS_CON_APACHE`.
   */
  servidorWeb: z.enum(SERVIDORES_WEB).optional().catch(undefined),
  /**
   * Importado de un perfil (D26) con algo por resolver: `carpeta` = su carpeta no existe en este
   * equipo (el usuario la busca con "buscar carpeta"). Ausente o null = nada pendiente.
   */
  pendiente: z.enum(['carpeta']).nullable().optional(),
  /**
   * `perfil`: el sitio llegó de un perfil de otro equipo (D26). Sus procesos no arrancan hasta que
   * el usuario marque «Confiar en este proyecto».
   */
  origen: z.enum(['perfil']).optional(),
});
export type Sitio = z.infer<typeof SitioSchema>;

/** Servicios no web administrados con un `DefServicio` (bases de datos, herramientas e IA). */
export const IDS_SERVICIO_DATOS = [
  'mysql',
  'mariadb',
  'postgresql',
  'redis',
  'mongodb',
  'mailpit',
  'smtp4dev',
  'inbucket',
  'papercut',
  'ollama',
  'meilisearch',
] as const;
export type IdServicioDatos = (typeof IDS_SERVICIO_DATOS)[number];

/** Puertos por defecto (Global Constraints). */
export const PUERTOS_POR_DEFECTO: Record<IdServicioDatos, number> = {
  mysql: 3306,
  mariadb: 3307,
  postgresql: 5432,
  redis: 6379,
  mongodb: 27017,
  mailpit: 1025,
  // Captadores de correo (D21): comparten el puerto SMTP (`Config.correo.puertoSmtp`); estos
  // valores solo son el de partida de su campo heredado.
  smtp4dev: 1025,
  inbucket: 1025,
  papercut: 1025,
  ollama: 11434,
  meilisearch: 7700,
};

/**
 * Clave de una instancia (`<servicio>@<clave>`): la de la carpeta de datos de su rama ("8.4",
 * "17", "actual"). Minúsculas, dígitos y puntos, hasta 16 caracteres y sin `..`.
 */
export const CLAVE_INSTANCIA = /^[0-9a-z][0-9a-z.]{0,15}$/;
export function claveInstanciaValida(clave: unknown): clave is string {
  return typeof clave === 'string' && CLAVE_INSTANCIA.test(clave) && !clave.includes('..');
}

/** `<servicio>@<clave>`: una instancia de un servicio de datos (p. ej. `mysql@8.4`). */
export type IdInstancia = `${IdServicioDatos}@${string}`;

export const InstanciaConfigSchema = z.object({
  /** Versión instalada que usa (los binarios); su rama es la de la clave. */
  version: z.string().min(1).max(40),
  puerto: z.number().int().min(1).max(65535),
  autoIniciar: z.boolean().default(false),
});
export type InstanciaConfig = z.infer<typeof InstanciaConfigSchema>;

/**
 * Instancias por clave. Una entrada mal formada (clave rara, puerto fuera de rango) se descarta
 * sola, sin mandar el config entero a `corrupto`: su carpeta de datos sigue en disco.
 */
const InstanciasSchema = z.record(z.string(), z.unknown()).transform((r) => {
  const res: Record<string, InstanciaConfig> = {};
  for (const [clave, valor] of Object.entries(r)) {
    if (!claveInstanciaValida(clave)) continue;
    const i = InstanciaConfigSchema.safeParse(valor);
    if (i.success) res[clave] = i.data;
  }
  return res;
});

/**
 * Configuración de un servicio de datos. `version`/`puerto`/`autoIniciar` son la forma de una
 * sola instancia (hasta la Task 18): sin `instancias` describen la única (implícita). Con
 * `instancias` (tras la migración) mandan las instancias y esos tres campos reflejan la
 * predeterminada (compatibilidad con lo que aún los lee y con versiones anteriores de la app).
 */
const servicioDatos = (puerto: number) =>
  z
    .object({
      version: z.string().nullable().default(null),
      puerto: z.number().int().min(1).max(65535).default(puerto),
      autoIniciar: z.boolean().default(false),
      /** Clave de la instancia predeterminada (la de `iniciar('mysql')`, `.env`, recetas). */
      predeterminada: z.string().nullable().optional().catch(undefined),
      instancias: InstanciasSchema.optional().catch(undefined),
    })
    .prefault({});

/** Servidores de IA locales con puerto propio (LM Studio y OmniRoute) y sus puertos por defecto. */
export const IDS_LOCAL_IA = ['lmstudio', 'omniroute'] as const;
export type IdLocalIa = (typeof IDS_LOCAL_IA)[number];
export const PUERTOS_LOCALES_IA: Record<IdLocalIa, number> = { lmstudio: 1234, omniroute: 20128 };

const servicioLocalIa = (puerto: number) =>
  z
    .object({
      puerto: z.number().int().min(1024).max(65535).default(puerto).catch(puerto),
      autoIniciar: z.boolean().default(false).catch(false),
    })
    .prefault({});

export const CredencialesSchema = z.object({
  usuario: z.string().min(1),
  clave: z.string().min(1),
});
export type Credenciales = z.infer<typeof CredencialesSchema>;

/**
 * Clave de una credencial: un servicio propio, el acceso FTP de un sitio (`ftp:<id>`) o el token
 * del servidor MCP (`mcp`, en `clave`).
 */
export type ClaveCredencial = IdServicioDatos | IdInstancia | `ftp:${string}` | 'mcp';

/** `<servicio>@<clave>` con una clave válida (la misma regla que `parsearInstancia`). */
const ClaveInstanciaCredencialSchema = z.string().refine((x) => {
  const i = x.indexOf('@');
  if (i < 0) return false;
  return (
    (IDS_SERVICIO_DATOS as readonly string[]).includes(x.slice(0, i)) &&
    claveInstanciaValida(x.slice(i + 1))
  );
});

const ClaveCredencialSchema = z.union([
  z.enum(IDS_SERVICIO_DATOS),
  ClaveInstanciaCredencialSchema,
  z.templateLiteral(['ftp:', z.string()]),
  z.literal('mcp'),
]);

/**
 * Contenido de etc/credenciales.json (fuera de config.json: nunca viaja por config.leer). Las
 * claves conocidas se validan; las desconocidas (de una versión futura) se conservan tal cual
 * para que guardar no las borre.
 */
const CLAVES_PELIGROSAS = new Set(['__proto__', 'constructor', 'prototype']);

export const ArchivoCredencialesSchema = z
  .record(z.string(), z.unknown())
  .transform((r, ctx): ArchivoCredenciales => {
    const res: Record<string, unknown> = {};
    for (const [clave, valor] of Object.entries(r)) {
      // Nunca se copian claves que tocan prototipos (un archivo editado a mano o malicioso).
      if (CLAVES_PELIGROSAS.has(clave)) continue;
      if (!ClaveCredencialSchema.safeParse(clave).success) {
        res[clave] = valor;
        continue;
      }
      const c = CredencialesSchema.safeParse(valor);
      if (!c.success) {
        ctx.addIssue({ code: 'custom', message: `Credencial no válida: ${clave}`, path: [clave] });
        return z.NEVER;
      }
      res[clave] = c.data;
    }
    return res as ArchivoCredenciales;
  })
  .prefault({} as never);
export type ArchivoCredenciales = Partial<Record<ClaveCredencial, Credenciales>>;

/**
 * Tema de la interfaz: 'sistema' sigue al modo del sistema operativo (con el tema claro y el oscuro
 * que el usuario eligió para cada modo) y el resto es un tema con nombre (ver `IDS_TEMAS`).
 */
export const TEMAS_UI = ['sistema', ...IDS_TEMAS] as const;
export type TemaUi = (typeof TEMAS_UI)[number] | IdTemaPropio;
export {
  IDS_TEMAS_PROPIOS,
  PROPIOS_CLAROS,
  PROPIOS_OSCUROS,
  MAX_NOMBRE_TEMA,
  MAX_TEMAS_PROPIOS,
  esTemaPropio,
  huecoTemaPropio,
  sinTemasHuerfanos,
  type IdTemaIntegrado,
  type IdTemaPropio,
  type TemaPropio,
  IDIOMAS_UI,
  ATAJO_CAPTURA_POR_DEFECTO,
  ATAJO_TEXTO_POR_DEFECTO,
  IDS_TEMAS,
  TEMAS_BASE,
  TEMAS_CLAROS,
  TEMAS_DEGRADADO,
  TEMAS_OSCUROS,
  temaEfectivo,
  temaEsOscuro,
  temasOcultosValidos,
  temasProtegidos,
  alternarTemaFavorito,
  MAX_TEMAS_FAVORITOS,
  TEMAS_FAVORITOS_INICIALES,
  MIN_MINUTOS_REMOTOS,
  type IdiomaUi,
  type IdTema,
  type IdTemaClaro,
  type IdTemaOscuro,
} from './constantesUi';
/** Acento de la interfaz: un color #rrggbb. */
export const ACENTO_UI = /^#[0-9a-f]{6}$/i;

const ColorTema = z
  .string()
  .regex(ACENTO_UI)
  .transform((c) => c.toLowerCase());
/** Un tema creado por la persona: nombre corto sin caracteres de control y colores `#rrggbb`. */
export const TemaPropioSchema = z.strictObject({
  id: z.enum(IDS_TEMAS_PROPIOS),
  nombre: z
    .string()
    .trim()
    .min(1)
    .max(MAX_NOMBRE_TEMA)
    .regex(/^\P{Cc}+$/u),
  fondo: ColorTema,
  fondo2: ColorTema.nullable(),
  tarjeta: ColorTema,
  acento: ColorTema,
  texto: ColorTema,
});
const TemaElegible = z.enum([...TEMAS_UI, ...IDS_TEMAS_PROPIOS]);
const TemaConNombre = z.enum([...IDS_TEMAS, ...IDS_TEMAS_PROPIOS]);
const TemaClaroElegible = z.enum([...TEMAS_CLAROS, ...PROPIOS_CLAROS]);
const TemaOscuroElegible = z.enum([...TEMAS_OSCUROS, ...PROPIOS_OSCUROS]);

/**
 * Preferencias de la interfaz (`config.json` → `ui`). Cada campo cae a su valor por defecto si
 * viene mal (`catch`): un valor raro aquí nunca debe mandar todo el config a `corrupto`.
 */
export const PreferenciasUiSchema = z
  .object({
    tema: TemaElegible.default('sistema').catch('sistema'),
    /**
     * Con «Seguir al sistema»: el tema que se pinta cuando el sistema está en claro y en oscuro. Una
     * configuración anterior no los trae y recibe los de siempre (esa es la migración).
     */
    temaSistemaClaro: TemaClaroElegible.default('claro').catch('claro'),
    temaSistemaOscuro: TemaOscuroElegible.default('oscuro').catch('oscuro'),
    /** Temas creados por la persona. Uno mal escrito se descarta solo, sin llevarse a los demás. */
    temasPropios: z
      .array(z.unknown())
      .default([])
      .catch([])
      .transform((l) => {
        const r = new Map<IdTemaPropio, TemaPropio>();
        for (const x of l) {
          const p = TemaPropioSchema.safeParse(x);
          if (p.success && !r.has(p.data.id)) r.set(p.data.id, p.data);
        }
        return [...r.values()];
      }),
    /**
     * Temas que el usuario escondió de la galería y de los menús (Personalizar lista). Los dos base
     * (claro y oscuro) no se pueden ocultar. Una configuración anterior no lo trae: `[]` (todos).
     */
    temasOcultos: z
      .array(z.enum(IDS_TEMAS))
      .default([])
      .catch([])
      .transform((l) =>
        [...new Set(l)].filter((id) => !(TEMAS_BASE as readonly string[]).includes(id)),
      ),
    /**
     * P4b: temas favoritos del selector rápido (la estrella): hasta `MAX_TEMAS_FAVORITOS`, en el
     * orden en que se marcaron. Se cambia a uno con un clic, sin pasar por Apariencia.
     */
    temasFavoritos: z
      .array(TemaConNombre)
      .default([])
      .catch([])
      .transform((l) => [...new Set(l)].slice(0, MAX_TEMAS_FAVORITOS)),
    /** null = aún no se eligió: la ventana lo detecta con el idioma del sistema la primera vez. */
    idioma: z.enum(IDIOMAS_UI).nullable().default(null).catch(null),
    /**
     * null = el acento propio del tema (en los temas WolfCore, el índigo de siempre); un color
     * #rrggbb se usa en todos los temas, ajustado lo justo para que siga llegando a AA.
     */
    acento: z.string().regex(ACENTO_UI).nullable().default(null).catch(null),
    /** El asistente de primer uso ya se completó u omitió. */
    asistenteVisto: z.boolean().default(false).catch(false),
    /**
     * El asistente de primeros pasos (el que prepara el entorno) ya se completó u omitió. Una
     * configuración anterior con sitios lo recibe en true (`heredarAsistenteConfig`): quien ya
     * usaba la app no lo ve solo al actualizar.
     */
    asistenteConfigVisto: z.boolean().default(false).catch(false),
    /**
     * «Preparar la IA local» (P6) ya se ofreció al abrir: se hizo, se dijo «Ahora no» o ya había
     * modelos. No se vuelve a abrir solo; sigue en IA › Local.
     */
    asistenteIaVisto: z.boolean().default(false).catch(false),
    /** Ya se mostró el aviso de costo al abrir un agente por primera vez. */
    avisoCostoAgentes: z.boolean().default(false).catch(false),
    /** Muestra en la barra lateral las secciones avanzadas (hoy, Contenedores). */
    seccionesAvanzadas: z.boolean().default(false).catch(false),
    /**
     * Animación del logo al abrir la aplicación (D56). Activada por defecto: una configuración
     * anterior sin el campo la recibe activada (el valor por defecto es la migración).
     */
    animacionInicio: z.boolean().default(true).catch(true),
    /**
     * Mostrar la animación de inicio completa aunque Windows tenga apagados los «Efectos de
     * animación» (Accesibilidad). Apagado por omisión: se respeta lo que pide el sistema.
     */
    animacionesForzadas: z.boolean().default(false).catch(false),
    /**
     * Efecto de cristal (G1b): fondo con degradado suave y superficies translúcidas. Activado por
     * defecto; la interfaz lo desactiva sola si el equipo pide menos transparencia.
     */
    efectoCristal: z.boolean().default(true).catch(true),
    /**
     * Listas de versiones (G5a): muestra también las versiones sin soporte (y las de prueba).
     * Apagado por omisión: lo antiguo no recibe parches de seguridad.
     */
    versionesAntiguas: z.boolean().default(false).catch(false),
    /** Cómo se lee la hora en todo el programa: la del idioma, 12 horas o 24 horas. */
    formatoHora: z.enum(FORMATOS_HORA).default('sistema').catch('sistema'),
    /**
     * Perfil de uso (P5): qué módulos del menú y qué tarjetas de Herramientas se ven. Una
     * instalación nueva empieza en Intermedio; una configuración anterior sin el campo recibe
     * Experto (`heredarPerfilUso`): a quien ya usaba la app no le desaparece nada.
     */
    perfilUso: z.enum(PERFILES_USO).default(PERFIL_POR_OMISION).catch(PERFIL_POR_OMISION),
    /** Perfil fijo del que partió Personalizado («Restablecer» vuelve a él). */
    perfilUsoBase: z.enum(PERFILES_BASE).default('intermedio').catch('intermedio'),
    /** Personalizado: módulos opcionales que no se ven en el menú (los esenciales no entran). */
    modulosOcultos: z
      .array(z.string())
      .default([])
      .catch([])
      .transform((l) => modulosOcultosValidos(l)),
    /** Personalizado: tarjetas de Herramientas que no se ven (ids con forma de tarjeta). */
    herramientasOcultas: z
      .array(z.string())
      .default([])
      .catch([])
      .transform((l) => herramientasOcultasValidas(l)),
  })
  .transform((ui) => sinTemasHuerfanos(ui))
  .prefault({});
export type PreferenciasUi = z.infer<typeof PreferenciasUiSchema>;

/** Cambios que pide la interfaz: estrictos (un valor no válido es un error, no un reinicio). */
export const CambiosPreferenciasUiSchema = z.strictObject({
  tema: TemaElegible.optional(),
  temaSistemaClaro: TemaClaroElegible.optional(),
  temaSistemaOscuro: TemaOscuroElegible.optional(),
  temasPropios: z
    .array(TemaPropioSchema)
    .max(IDS_TEMAS_PROPIOS.length)
    .refine((l) => new Set(l.map((p) => p.id)).size === l.length)
    .optional(),
  temasOcultos: z.array(z.enum(IDS_TEMAS)).optional(),
  temasFavoritos: z.array(TemaConNombre).max(MAX_TEMAS_FAVORITOS).optional(),
  idioma: z.enum(IDIOMAS_UI).optional(),
  acento: z.string().regex(ACENTO_UI).nullable().optional(),
  asistenteVisto: z.boolean().optional(),
  asistenteConfigVisto: z.boolean().optional(),
  asistenteIaVisto: z.boolean().optional(),
  avisoCostoAgentes: z.boolean().optional(),
  seccionesAvanzadas: z.boolean().optional(),
  animacionInicio: z.boolean().optional(),
  animacionesForzadas: z.boolean().optional(),
  efectoCristal: z.boolean().optional(),
  versionesAntiguas: z.boolean().optional(),
  formatoHora: z.enum(FORMATOS_HORA).optional(),
  perfilUso: z.enum(PERFILES_USO).optional(),
  perfilUsoBase: z.enum(PERFILES_BASE).optional(),
  modulosOcultos: z.array(z.enum(MODULOS_OPCIONALES)).max(MODULOS_OPCIONALES.length).optional(),
  herramientasOcultas: z
    .array(z.string().regex(FORMA_ID_HERRAMIENTA))
    .max(MAX_HERRAMIENTAS_OCULTAS)
    .optional(),
});
export type CambiosPreferenciasUi = z.infer<typeof CambiosPreferenciasUiSchema>;

/** Formatos en que se guarda una captura de pantalla (D35). */
export const FORMATOS_CAPTURA = ['png', 'jpg'] as const;
export type FormatoCaptura = (typeof FORMATOS_CAPTURA)[number];

/**
 * Forma de un atajo global de Electron (aceleradora): de uno a tres modificadores y una tecla
 * (letra, dígito o F1-F24). Lo que no encaje aquí no llega nunca a `globalShortcut`.
 */
const FORMA_ATAJO_CAPTURA =
  /^(?:(?:Ctrl|Alt|Shift|Super)\+){1,3}(?:[A-Z0-9]|F(?:[1-9]|1[0-9]|2[0-4]))$/;

/**
 * Atajos del sistema y de casi cualquier programa que un atajo global no debe quitar (forma
 * canónica: modificadores en orden Ctrl, Alt, Shift, Super). Ctrl+Alt+Supr no puede escribirse
 * con la forma de arriba (Supr no es una tecla admitida), pero se deja anotado.
 */
const ATAJOS_COMUNES: ReadonlySet<string> = new Set([
  ...['A', 'C', 'V', 'X', 'Z', 'Y', 'S', 'P', 'F', 'N', 'W', 'T', 'O'].map((k) => `Ctrl+${k}`),
  ...['S', 'T', 'N', 'Z'].map((k) => `Ctrl+Shift+${k}`),
  'Alt+F4',
  'Ctrl+Alt+Supr',
]);

export type MotivoAtajoCaptura = 'invalido' | 'no_permitido';

/**
 * Por qué se rechaza un atajo (null = vale). `invalido`: no tiene la forma de un atajo.
 * `no_permitido`: la tiene, pero es poco seguro como atajo global:
 *  - exige Ctrl o Super y al menos dos modificadores (Super solo vale);
 *  - Ctrl+Alt sin Mayús es AltGr en los teclados europeos: con él se pierde la @ y otros símbolos;
 *  - ni los atajos comunes (copiar, pegar, guardar, cerrar...).
 */
export function motivoAtajoCaptura(v: unknown): MotivoAtajoCaptura | null {
  if (typeof v !== 'string' || !FORMA_ATAJO_CAPTURA.test(v)) return 'invalido';
  const partes = v.split('+');
  const tecla = partes.pop()!;
  const mods = new Set(partes);
  if (mods.size !== partes.length) return 'invalido';
  const ctrl = mods.has('Ctrl');
  const alt = mods.has('Alt');
  const shift = mods.has('Shift');
  const sup = mods.has('Super');
  if (!ctrl && !sup) return 'no_permitido';
  if (mods.size < 2 && !(sup && mods.size === 1)) return 'no_permitido';
  if (ctrl && alt && !shift) return 'no_permitido';
  const canonico = [ctrl && 'Ctrl', alt && 'Alt', shift && 'Shift', sup && 'Super', tecla]
    .filter((x): x is string => typeof x === 'string')
    .join('+');
  return ATAJOS_COMUNES.has(canonico) ? 'no_permitido' : null;
}

export function esAtajoCaptura(v: unknown): v is string {
  return motivoAtajoCaptura(v) === null;
}

/**
 * Captura de pantalla (`config.json` → `captura`). `atajo` null = sin atajo global: es lo que
 * hay hasta que el usuario lo activa. Un valor raro cae al por defecto en vez de dañar el config.
 */
export const CapturaConfigSchema = z
  .object({
    atajo: z.string().refine(esAtajoCaptura).nullable().default(null).catch(null),
    /** «Capturar y leer» (imagen a texto): null hasta que el usuario lo activa. */
    atajoTexto: z.string().refine(esAtajoCaptura).nullable().default(null).catch(null),
    formato: z.enum(FORMATOS_CAPTURA).default('png').catch('png'),
  })
  .prefault({});
export type CapturaConfig = z.infer<typeof CapturaConfigSchema>;

/** Cambios que pide la interfaz: estrictos. */
export const CambiosCapturaSchema = z.strictObject({
  atajo: z.string().refine(esAtajoCaptura).nullable().optional(),
  atajoTexto: z.string().refine(esAtajoCaptura).nullable().optional(),
  formato: z.enum(FORMATOS_CAPTURA).optional(),
});
export type CambiosCaptura = z.infer<typeof CambiosCapturaSchema>;

import {
  CALIDADES_GRABACION,
  ESQUINAS_CAMARA,
  FORMATOS_GRABACION,
  FPS_GRABACION,
  LIMITES_GRABACION,
  RESOLUCIONES_GRABACION,
  TAMANOS_CAMARA,
} from './constantesUi';
export {
  CALIDADES_GRABACION,
  ESQUINAS_CAMARA,
  FORMATOS_GRABACION,
  FPS_GRABACION,
  LIMITES_GRABACION,
  RESOLUCIONES_GRABACION,
  TAMANOS_CAMARA,
};
export type {
  CalidadGrabacion,
  EsquinaCamara,
  FormatoGrabacion,
  FpsGrabacion,
  ResolucionGrabacion,
  TamanoCamara,
} from './constantesUi';
/** Atajo global para detener: solo está registrado mientras se graba. */
export const ATAJO_DETENER_GRABACION_POR_DEFECTO = 'Ctrl+Shift+F9';

const fpsGrabacion = z.union([z.literal(15), z.literal(24), z.literal(30), z.literal(60)]);
const minutosGrabacion = z
  .number()
  .int()
  .min(LIMITES_GRABACION.minutos[0])
  .max(LIMITES_GRABACION.minutos[1]);
const megabytesGrabacion = z
  .number()
  .int()
  .min(LIMITES_GRABACION.megabytes[0])
  .max(LIMITES_GRABACION.megabytes[1]);

/**
 * Grabación de pantalla (`config.json` → `grabacion`). Lo que elige el usuario una vez; qué se
 * graba (pantalla, ventana o área) se elige cada vez y nunca se guarda. Un valor raro cae al de
 * fábrica campo a campo.
 */
export const GrabacionConfigSchema = z
  .object({
    fps: fpsGrabacion.default(30).catch(30),
    calidad: z.enum(CALIDADES_GRABACION).default('media').catch('media'),
    cuentaAtras: z.boolean().default(true).catch(true),
    audioSistema: z.boolean().default(false).catch(false),
    microfono: z.boolean().default(false).catch(false),
    /** Dispositivo de micrófono elegido (id de `enumerateDevices`); null = el predeterminado. */
    microfonoId: z.string().min(1).max(300).nullable().default(null).catch(null),
    atajoDetener: z
      .string()
      .refine(esAtajoCaptura)
      .default(ATAJO_DETENER_GRABACION_POR_DEFECTO)
      .catch(ATAJO_DETENER_GRABACION_POR_DEFECTO),
    maxMinutos: minutosGrabacion.default(60).catch(60),
    maxMb: megabytesGrabacion.default(2048).catch(2048),
    /** La ventana indicadora y la principal no salen en la grabación (protección de contenido). */
    excluirWolf: z.boolean().default(true).catch(true),
    /** Resolución de salida (ronda usuario); una configuración anterior la recibe «original». */
    resolucion: z.enum(RESOLUCIONES_GRABACION).default('original').catch('original'),
    /** Escalar también hacia arriba si el origen es más pequeño que la resolución elegida. */
    agrandar: z.boolean().default(false).catch(false),
    /** WebM siempre funciona; MP4 solo si el motor lo codifica (la interfaz lo comprueba). */
    formato: z.enum(FORMATOS_GRABACION).default('webm').catch('webm'),
    /** Cámara web superpuesta (la predeterminada del sistema), con su permiso. */
    camara: z.boolean().default(false).catch(false),
    camaraEsquina: z.enum(ESQUINAS_CAMARA).default('inf-der').catch('inf-der'),
    camaraTamano: z.enum(TAMANOS_CAMARA).default('pequena').catch('pequena'),
  })
  .prefault({});
export type GrabacionConfig = z.infer<typeof GrabacionConfigSchema>;

/** Cambios que pide la interfaz: estrictos. */
export const CambiosGrabacionSchema = z.strictObject({
  fps: fpsGrabacion.optional(),
  calidad: z.enum(CALIDADES_GRABACION).optional(),
  cuentaAtras: z.boolean().optional(),
  audioSistema: z.boolean().optional(),
  microfono: z.boolean().optional(),
  microfonoId: z.string().min(1).max(300).nullable().optional(),
  atajoDetener: z.string().refine(esAtajoCaptura).optional(),
  maxMinutos: minutosGrabacion.optional(),
  maxMb: megabytesGrabacion.optional(),
  excluirWolf: z.boolean().optional(),
  resolucion: z.enum(RESOLUCIONES_GRABACION).optional(),
  agrandar: z.boolean().optional(),
  formato: z.enum(FORMATOS_GRABACION).optional(),
  camara: z.boolean().optional(),
  camaraEsquina: z.enum(ESQUINAS_CAMARA).optional(),
  camaraTamano: z.enum(TAMANOS_CAMARA).optional(),
});
export type CambiosGrabacion = z.infer<typeof CambiosGrabacionSchema>;

/**
 * Rango pasivo de FTP por defecto: fuera de los puertos efímeros de Windows (49152-65535), donde
 * el sistema puede estar usando cualquiera de ellos para conexiones salientes.
 */
export const PASIVOS_FTP_POR_DEFECTO: readonly [number, number] = [30000, 30100];
/** Rango por defecto anterior (hasta la Etapa B): se migra al leer el config. */
export const PASIVOS_FTP_VIEJOS: readonly [number, number] = [50000, 50100];

/* ───────────── Workspaces de arranque (D28) ───────────── */

/** Servicios sueltos que un workspace puede encender (los de datos con una sola versión activa). */
export const SERVICIOS_WORKSPACE = [
  'nginx',
  'php',
  'mailpit',
  'smtp4dev',
  'inbucket',
  'papercut',
  'ollama',
] as const;
export type ServicioWorkspace = (typeof SERVICIOS_WORKSPACE)[number];

export const ID_WORKSPACE = /^[a-z0-9][a-z0-9_-]{0,39}$/;
const ID_SITIO_WS = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
const ID_PROCESO_WS = /^[A-Za-z0-9][A-Za-z0-9_]{0,59}$/;
const ID_INSTANCIA_WS = new RegExp(
  `^(mysql|mariadb|postgresql|redis|mongodb|mailpit|ollama|meilisearch)@([0-9a-z][0-9a-z.]{0,15})$`,
);
/** Máximo de elementos por workspace y de workspaces en total. */
export const MAX_ELEMENTOS_WORKSPACE = 40;
export const MAX_WORKSPACES = 200;

/**
 * Un elemento de un workspace: solo **referencias** (a una instancia, a un servicio, a un proceso
 * de un proyecto). Nunca lleva comandos, rutas ni variables: así un workspace puede viajar en un
 * perfil sin traer nada ejecutable. Un campo de más lo invalida.
 */
export const ElementoWorkspaceSchema = z.discriminatedUnion('tipo', [
  z
    .object({
      tipo: z.literal('instancia'),
      id: z.string().refine((v) => {
        const m = ID_INSTANCIA_WS.exec(v);
        return m !== null && !m[2]!.includes('..');
      }),
    })
    .strict(),
  z.object({ tipo: z.literal('servicio'), id: z.enum(SERVICIOS_WORKSPACE) }).strict(),
  z
    .object({
      tipo: z.literal('proceso'),
      sitioId: z.string().regex(ID_SITIO_WS),
      procesoId: z.string().regex(ID_PROCESO_WS),
    })
    .strict(),
]);
export type ElementoWorkspace = z.infer<typeof ElementoWorkspaceSchema>;

export const WorkspaceSchema = z
  .object({
    id: z.string().regex(ID_WORKSPACE),
    nombre: z
      .string()
      .trim()
      .min(1)
      .max(60)
      // eslint-disable-next-line no-control-regex
      .refine((n) => !/[\x00-\x1f\x7f]/.test(n)),
    elementos: z.array(ElementoWorkspaceSchema).max(MAX_ELEMENTOS_WORKSPACE),
  })
  .strict();
export type Workspace = z.infer<typeof WorkspaceSchema>;

/**
 * Lista de workspaces del config: uno mal formado o repetido se descarta solo, sin mandar el
 * config entero a `corrupto`.
 */
export const ListaWorkspacesSchema = z
  .array(z.unknown())
  .transform((lista): Workspace[] => {
    const vistos = new Set<string>();
    const res: Workspace[] = [];
    for (const x of lista.slice(0, MAX_WORKSPACES)) {
      const w = WorkspaceSchema.safeParse(x);
      if (!w.success || vistos.has(w.data.id)) continue;
      vistos.add(w.data.id);
      res.push(w.data);
    }
    return res;
  })
  .default([])
  .catch([]);

export const ConfigSchema = z.object({
  version: z.literal(1).default(1),
  sitios: z.array(SitioSchema).default([]),
  proyectos: z
    .object({
      /** Carpeta cuyas subcarpetas se sugieren como proyectos nuevos; null = no vigilar. */
      carpetaVigilada: z.string().nullable().default(null),
    })
    .prefault({}),
  https: z.object({ puerto: z.number().int().min(1).max(65535).default(443) }).prefault({}),
  /**
   * Extensión de dominio que se propone a los sitios nuevos (`test`, `localhost`, `local`…). Las
   * públicas no valen como predeterminadas: se eligen sitio por sitio y con confirmación.
   */
  dominios: z
    .object({
      sufijo: z
        .string()
        .regex(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/)
        .default(SUFIJO_POR_DEFECTO)
        // Una extensión pública (`.com`, `.dev`…) nunca es la de por defecto.
        .transform((v) => (sufijoPideConfirmacion(v) ? SUFIJO_POR_DEFECTO : v))
        .catch(SUFIJO_POR_DEFECTO),
    })
    .prefault({}),
  ftp: z
    .object({
      puerto: z.number().int().min(1).max(65535).default(2121),
      /** false: solo 127.0.0.1. true: escucha en todas las interfaces (red local). */
      redLocal: z.boolean().default(false),
      /**
       * Rango de puertos del modo pasivo [mínimo, máximo]. Un config guardado con el rango viejo
       * por defecto (50000-50100, dentro de los puertos efímeros de Windows) pasa al nuevo; un
       * rango elegido por el usuario se respeta.
       */
      pasivos: z
        .tuple([z.number().int().min(1024).max(65535), z.number().int().min(1024).max(65535)])
        .default([...PASIVOS_FTP_POR_DEFECTO])
        .transform((r): [number, number] =>
          r[0] === PASIVOS_FTP_VIEJOS[0] && r[1] === PASIVOS_FTP_VIEJOS[1]
            ? [...PASIVOS_FTP_POR_DEFECTO]
            : r,
        ),
    })
    .prefault({}),
  /** Servidor MCP local (127.0.0.1); el token vive en etc/credenciales.json, nunca aquí. */
  mcp: z
    .object({
      activo: z.boolean().default(false),
      puerto: z.number().int().min(1024).max(65535).default(7790),
      /**
       * «Permitir sin preguntar»: los asistentes apagan servicios, cierran túneles y traen cambios
       * sin la confirmación en la ventana. Apagado por omisión.
       */
      sinPreguntar: z.boolean().default(false),
    })
    .prefault({}),
  /**
   * Servidor de órdenes de la CLI `wolf` (D31): apagado por defecto. Se enciende al agregar `wolf`
   * al PATH y se apaga en Ajustes; apagado no escucha ni existe `run/cli.json`.
   */
  cli: z.object({ activo: z.boolean().default(false) }).prefault({}),
  /**
   * Actualizador (F3): busca versiones nuevas en los GitHub Releases del proyecto. Nunca instala
   * sin confirmación. `omitida` es la única versión que no vuelve a avisar sola.
   */
  actualizaciones: z
    .object({
      buscarAlAbrir: z.boolean().default(true),
      omitida: z.string().max(40).nullable().default(null).catch(null),
      ultimaComprobacion: z.string().max(40).nullable().default(null).catch(null),
      // P4b: la última versión de la que ya se avisó (un aviso por versión, no en cada arranque).
      avisada: z.string().max(40).nullable().default(null).catch(null),
    })
    .prefault({}),
  /**
   * Respaldo cifrado en una carpeta sincronizada (F9). Solo la carpeta y cuántas copias se
   * conservan: la frase de cifrado NUNCA se guarda.
   */
  respaldoNube: z
    .object({
      carpeta: z.string().max(1024).nullable().default(null).catch(null),
      conservar: z.number().int().min(1).max(50).default(7).catch(7),
      /** Id anónimo de este equipo (8 hexadecimales al azar) para etiquetar sus copias. */
      equipo: z
        .string()
        .regex(/^[0-9a-f]{8}$/)
        .nullable()
        .default(null)
        .catch(null),
    })
    .prefault({}),
  /**
   * Copias de seguridad (G3d): destino, qué incluir, cuándo y cuántas se conservan. Nunca las
   * claves de S3 ni la contraseña (viven cifradas en el almacén de secretos del sistema).
   */
  copias: z
    .object({
      destino: z
        .discriminatedUnion('tipo', [
          z.object({
            tipo: z.literal('carpeta'),
            servicio: z.enum(['onedrive', 'google-drive', 'dropbox', 'otra']).catch('otra'),
            ruta: z.string().min(1).max(1024),
          }),
          z.object({
            tipo: z.literal('s3'),
            endpoint: z.string().min(1).max(300),
            region: z.string().regex(/^[a-z0-9-]{1,40}$/),
            bucket: z.string().regex(/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/),
            prefijo: z.string().max(201).default(''),
            estiloRuta: z.boolean().default(true),
          }),
          z.object({
            tipo: z.literal('nube'),
            servicio: z.enum(['google-drive', 'onedrive', 'dropbox', 'mega', 'pcloud', 'box']),
            carpeta: z
              .string()
              .min(1)
              .max(100)
              .regex(/^[\p{L}\p{N} ._()-]+$/u),
          }),
        ])
        .nullable()
        .default(null)
        .catch(null),
      incluir: z
        .object({
          proyectos: z.boolean().default(true).catch(true),
          git: z.boolean().default(false).catch(false),
          bases: z.boolean().default(true).catch(true),
          config: z.boolean().default(true).catch(true),
        })
        .prefault({}),
      frecuencia: z.enum(['manual', 'diaria', 'semanal']).default('manual').catch('manual'),
      hora: z
        .string()
        .regex(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .default('13:00')
        .catch('13:00'),
      dia: z.number().int().min(0).max(6).default(1).catch(1),
      conservar: z.number().int().min(1).max(100).default(7).catch(7),
      cifrar: z.boolean().default(false).catch(false),
    })
    .prefault({}),
  /** Editor de código: null = el primero detectado. */
  editor: z
    .object({
      predeterminado: z.enum(IDS_EDITOR).nullable().default(null).catch(null),
    })
    .prefault({}),
  herramientas: z
    .object({
      /** Rama de PHP de los shims de tools/bin; null = la más reciente instalada. */
      phpPorDefecto: z.string().nullable().default(null),
      /** Terminal de "Terminal" en los proyectos; null = la del sistema (PowerShell en Windows). */
      terminal: z.enum(IDS_TERMINAL).nullable().default(null).catch(null),
    })
    .prefault({}),
  servicios: z
    .object({
      nginx: z
        .object({
          version: z.string().nullable().default(null),
          // Un valor fuera de rango vuelve al de por defecto (nunca manda el config a corrupto).
          puerto: z.number().int().min(1).max(65535).default(80).catch(80),
          /** Encender Nginx al iniciar WolfCore Dev (P4). */
          autoIniciar: z.boolean().default(false).catch(false),
        })
        .prefault({}),
      php: z
        .object({
          versiones: z.array(z.string()).default([]),
          trabajadores: z.number().int().min(1).max(16).default(2).catch(2),
          /** Ramas de PHP (`8.4`) que se encienden al iniciar WolfCore Dev (P4). */
          autoIniciar: z.array(z.string().max(20)).max(50).default([]).catch([]),
        })
        .prefault({}),
      cloudflared: z.object({ version: z.string().nullable().default(null) }).prefault({}),
      /**
       * Apache interno (G5b): solo escucha en 127.0.0.1 y en este puerto; Nginx le pasa las
       * peticiones de los sitios con `servidorWeb: 'apache'`.
       */
      apache: z
        .object({
          version: z.string().nullable().default(null),
          // 80 y 443 se admiten (P4); un valor suelto por debajo de 1024 vuelve al de por defecto.
          puerto: z
            .number()
            .int()
            .max(65535)
            .refine((p) => p === 80 || p === 443 || p >= 1024)
            .default(PUERTO_APACHE)
            .catch(PUERTO_APACHE),
          /** Encender Apache al iniciar WolfCore Dev (P4). */
          autoIniciar: z.boolean().default(false).catch(false),
        })
        .prefault({}),
      datos: z
        .object({
          mysql: servicioDatos(PUERTOS_POR_DEFECTO.mysql),
          mariadb: servicioDatos(PUERTOS_POR_DEFECTO.mariadb),
          postgresql: servicioDatos(PUERTOS_POR_DEFECTO.postgresql),
          redis: servicioDatos(PUERTOS_POR_DEFECTO.redis),
          mongodb: servicioDatos(PUERTOS_POR_DEFECTO.mongodb),
          mailpit: servicioDatos(PUERTOS_POR_DEFECTO.mailpit),
          smtp4dev: servicioDatos(PUERTOS_POR_DEFECTO.smtp4dev),
          inbucket: servicioDatos(PUERTOS_POR_DEFECTO.inbucket),
          papercut: servicioDatos(PUERTOS_POR_DEFECTO.papercut),
          ollama: servicioDatos(PUERTOS_POR_DEFECTO.ollama),
          meilisearch: servicioDatos(PUERTOS_POR_DEFECTO.meilisearch),
        })
        .prefault({}),
      /**
       * Servidores de IA locales que no instala el catálogo (LM Studio y OmniRoute): la misma forma
       * que un servicio de datos (`puerto` y `autoIniciar`), siempre ligados a 127.0.0.1. Un valor
       * fuera de 1024–65535 vuelve al de por defecto (nunca manda el config a corrupto).
       */
      localesIa: z
        .object({
          lmstudio: servicioLocalIa(PUERTOS_LOCALES_IA.lmstudio),
          omniroute: servicioLocalIa(PUERTOS_LOCALES_IA.omniroute),
        })
        .prefault({}),
    })
    .prefault({}),
  /**
   * Arranque con el equipo (P4): «Abrir minimizada en la bandeja» y el grupo de arranque
   * (workspace) que se enciende al abrir la app. El arranque con el sistema en sí lo guarda el
   * propio sistema (elemento de inicio de la sesión del usuario), no este archivo.
   */
  arranque: z
    .object({
      abrirEnBandeja: z.boolean().default(false).catch(false),
      grupo: z.string().regex(ID_WORKSPACE).nullable().default(null).catch(null),
    })
    .prefault({}),
  /**
   * Receptor de dumps (127.0.0.1). `activa` = escucha al iniciar. La captura en sí se enciende por
   * sitio (`Sitio.capturaDumps`); apagar el receptor la apaga en todos los sitios.
   */
  depuracion: z
    .object({
      activa: z.boolean().default(false),
      puerto: z.number().int().min(1024).max(65535).default(9912),
    })
    .prefault({}),
  /** Correo local: el captador que reciben los proyectos (uno encendido a la vez). */
  correo: z
    .object({
      captador: z
        .enum(['mailpit', 'smtp4dev', 'inbucket', 'papercut'])
        .default('mailpit')
        .catch('mailpit'),
      /**
       * Puerto SMTP común a todos los captadores (solo uno corre a la vez): los `.env` de los
       * proyectos siguen valiendo al cambiar de captador. Cambia desde Servicios.
       */
      puertoSmtp: z.number().int().min(1024).max(65535).default(1025).catch(1025),
      /** Proveedores SMTP remotos (D22): sin clave, que vive en `AlmacenSecretos` (`smtp:<id>`). */
      proveedores: ListaProveedoresSmtpSchema,
    })
    .prefault({}),
  /** Avisos: notificaciones nativas y qué tipos se muestran. */
  avisos: z
    .object({
      nativas: z.boolean().default(true),
      tipos: z
        .object(
          Object.fromEntries(TIPOS_AVISO.map((t) => [t, z.boolean().default(true)])) as Record<
            TipoAviso,
            z.ZodDefault<z.ZodBoolean>
          >,
        )
        .prefault({}),
    })
    .prefault({}),
  /**
   * P4b: historial de conversaciones, cambios remotos de los repositorios y avisos por correo.
   * Sin secretos: la clave del SMTP vive cifrada en el almacén (`smtp:<proveedor>`).
   */
  p4: z
    .object({
      /** ¿Se guardan en disco las conversaciones del Chat y de Zen-Pas? */
      historial: z.boolean().default(true).catch(true),
      remotos: z
        .object({
          activo: z.boolean().default(true).catch(true),
          /** Cada cuántos minutos se hace `git fetch` (30 como mínimo). */
          minutos: z
            .number()
            .int()
            .min(MIN_MINUTOS_REMOTOS)
            .max(24 * 60)
            .default(MIN_MINUTOS_REMOTOS)
            .catch(MIN_MINUTOS_REMOTOS),
        })
        .prefault({}),
      correo: z
        .object({
          activo: z.boolean().default(false).catch(false),
          /** Uno de los proveedores SMTP del usuario (Correo › Proveedores). */
          proveedorId: z.string().max(64).nullable().default(null).catch(null),
          para: z.string().max(254).default('').catch(''),
          alarmas: z.boolean().default(true).catch(true),
          version: z.boolean().default(true).catch(true),
          repos: z.boolean().default(true).catch(true),
        })
        .prefault({}),
    })
    .prefault({}),
  /** GitHub (P5): avisos de actividad (PR, comentarios, issues, revisiones); apagados por omisión. */
  github: z
    .object({
      avisos: z.boolean().default(false).catch(false),
    })
    .prefault({}),
  /** Catálogo en vivo: servicios de los que no se avisa de versiones nuevas. */
  catalogo: z
    .object({
      silenciados: z
        .array(z.string().regex(/^[a-z][a-z0-9-]{0,30}$/))
        .max(32)
        .default([])
        .catch([]),
      /**
       * Versión predeterminada (para proyectos nuevos y herramientas) de Node, Python, Java, .NET,
       * Go, Rust, Composer y cloudflared; si no está instalada se usa la más nueva instalada.
       */
      predeterminadas: z
        .partialRecord(
          z.enum([
            'node',
            'python',
            'java',
            'dotnet',
            'go',
            'rust',
            'bun',
            'deno',
            'zig',
            'kotlin',
            'dart',
            'ruby',
            'maven',
            'gradle',
            'composer',
            'cloudflared',
            'ngrok',
          ]),
          z.string().regex(/^[0-9a-z][0-9a-z.+-]{0,39}$/),
        )
        .default({})
        .catch({}),
    })
    .prefault({}),
  /**
   * Proveedores de IA en la nube (id, tipo, nombre, URL base, modelo). Las claves NUNCA van
   * aquí: viven cifradas en etc/secretos/ y solo las lee el proceso principal.
   */
  ia: ConfigIaSchema,
  /** Dictado por voz (G4): la vía (whisper.cpp local o un proveedor), su modelo y el idioma. */
  voz: ConfigDictadoSchema.catch(() => ConfigDictadoSchema.parse({})),
  /** Lectura en voz alta con un proveedor (opcional; por omisión, ninguno: se lee en el equipo). */
  lecturaNube: ConfigLecturaNubeSchema.catch(() => ConfigLecturaNubeSchema.parse({})),
  /** Proveedores de voz en la nube (P4a): región de Azure y avisos aceptados; nunca claves. */
  vocesNube: ConfigVocesNubeSchema.catch(() => ConfigVocesNubeSchema.parse({})),
  /** Workspaces de arranque (D28): conjuntos con nombre de instancias, servicios y procesos. */
  workspaces: ListaWorkspacesSchema,
  /** Preferencias de la interfaz (tema, idioma, acento, asistente de primer uso). */
  ui: PreferenciasUiSchema.catch(() => PreferenciasUiSchema.parse({})),
  /** Captura de pantalla (D35): atajo global opcional y formato al guardar. */
  captura: CapturaConfigSchema.catch(() => CapturaConfigSchema.parse({})),
  /** Grabación de pantalla (G2g): opciones, atajo para detener y topes. */
  grabacion: GrabacionConfigSchema.catch(() => GrabacionConfigSchema.parse({})),
  /** Terminal remota (SSH y Telnet): hosts guardados SIN secretos y servidor de asciinema. */
  terminalRemota: ConfigTerminalRemotaSchema.catch(() => ConfigTerminalRemotaSchema.parse({})),
});
export type Config = z.infer<typeof ConfigSchema>;

/** P4b: lo que se puede cambiar de `Config.p4` (cada parte, solo lo que se manda). */
export interface CambiosP4 {
  historial?: boolean;
  remotos?: { activo?: boolean; minutos?: number };
  correo?: {
    activo?: boolean;
    proveedorId?: string | null;
    para?: string;
    alarmas?: boolean;
    version?: boolean;
    repos?: boolean;
  };
}

/** Puerto al que Nginx envía un sitio FastAPI o Node: `puertoProxy` o el de `procesoDelProxy`. */
export function puertoDelProxy(s: Pick<Sitio, 'puertoProxy' | 'procesos'>): number | null {
  return s.puertoProxy ?? procesoDelProxy(s.procesos)?.puerto ?? null;
}

export function raizDeSitio(s: Pick<Sitio, 'tipo' | 'carpeta' | 'raizWeb'>): string {
  const propia = s.raizWeb && raizWebValida(s.raizWeb) ? s.raizWeb : raizWebDeTipo(s.tipo);
  return propia ? `${s.carpeta.replace(/[\\/]+$/, '')}/${propia}` : s.carpeta;
}

export type CategoriaServicio = 'web' | 'php' | 'bd' | 'herramienta' | 'ia' | 'proyecto';

/** Estado de una instancia de un servicio de datos. */
export interface EstadoInstancia {
  id: IdInstancia;
  servicio: IdServicioDatos;
  clave: string;
  version: string;
  puerto: number;
  estado: 'apagado' | 'iniciando' | 'encendido' | 'error';
  pid: number | null;
  predeterminada: boolean;
  autoIniciar: boolean;
  /** Su carpeta de datos existe y está inicializada. */
  tieneDatos: boolean;
  /**
   * Bloqueada tras una actualización que no pudo devolver sus datos: no arranca hasta que el
   * usuario lo resuelva. null si no lo está.
   */
  bloqueo?: BloqueoInstancia | null;
}

export interface BloqueoInstancia {
  fecha: string;
  /** Dónde quedaron los datos que tocó la versión nueva. */
  fallida: string;
  /** Copia en frío de antes de actualizar. */
  respaldo: string;
  /** Versión a la que vuelve la configuración al resolver (si quedó con la que no arrancó). */
  version?: string;
  /** La marca existe pero no se pudo leer (sigue bloqueando; hay que elegir la versión). */
  ilegible?: boolean;
}

export interface EstadoServicio {
  id: string;
  nombre: string;
  /** Agrupación en la UI. */
  categoria?: CategoriaServicio;
  version: string | null;
  estado: 'apagado' | 'iniciando' | 'encendido' | 'error' | 'externo';
  puertos: number[];
  pid: number | null;
  /**
   * Todos los PID del servicio cuando tiene más de un proceso propio (PHP: uno por trabajador).
   * El Doctor los cuenta como de WolfCore Dev: el segundo trabajador no es «otro programa».
   */
  pids?: number[];
  mensaje?: string;
  /**
   * Instancias del servicio de datos (la del propio estado es la predeterminada). Solo cuando el
   * servicio tiene instancias configuradas (siempre tras la migración de la Task 18).
   */
  instancias?: EstadoInstancia[];
}

/**
 * Algo que «Iniciar todo» encendería ahora (D54d): PHP de una rama en uso, Nginx, una base de
 * datos o un proceso de proyecto con `autoIniciar`, parado o en error. Claves cerradas.
 */
export interface PendienteArranque {
  /** Id del servicio, la instancia o el proceso (el mismo que en `EstadoServicio` si lo hay). */
  id: string;
  nombre: string;
  tipo: 'php' | 'nginx' | 'apache' | 'datos' | 'proceso';
  /** Puerto de la instancia (servicios de datos; el arranque bajo demanda mira sus conexiones). */
  puerto?: number;
}

export interface EstadoTunel {
  sitioId: string;
  estado: 'apagado' | 'iniciando' | 'activo' | 'error';
  url: string | null;
  mensaje?: string;
  /** Se pidió que el túnel muriera con la app y no se pudo atar: si la app se cae, puede quedar vivo. */
  sinAtar?: boolean;
  /**
   * Un túnel de «Abrir al iniciar» que se cayó y se está reintentando solo: `rapido` en los primeros
   * intentos con backoff, `lento` cuando ya se pasó al reintento fijo cada pocos minutos. La interfaz
   * lo traduce y ofrece «Reintentar ahora».
   */
  reintentando?: 'rapido' | 'lento';
}

export interface ProgresoInstalacion {
  servicio: string;
  version: string;
  fase: 'descargando' | 'verificando' | 'extrayendo' | 'compilando' | 'listo' | 'error';
  porcentaje: number;
  mensaje?: string;
}

/**
 * Avance de una instalación con un programa externo (winget, gestores de piezas…): fase, porcentaje
 * (null si el programa no lo informa) y bytes. `clave` dice de qué instalación es (`winget:git`,
 * `piezas`); la ventana solo pinta las suyas.
 */
export interface ProgresoHerramienta {
  clave: string;
  fase: 'preparando' | 'descargando' | 'verificando' | 'instalando';
  porcentaje: number | null;
  /** Bytes bajados y totales cuando el programa los informa («12.3 MB / 120 MB»). */
  hecho: number | null;
  total: number | null;
}

export interface EstadoHosts {
  pendientes: string[];
  duplicadosFuera: string[];
  mensaje?: string;
}
