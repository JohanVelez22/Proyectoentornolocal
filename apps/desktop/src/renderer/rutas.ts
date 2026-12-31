import type { RouteRecordRaw, RouteRecordRedirectOption } from 'vue-router';
import type { Textos } from './i18n';

/** Pantallas de la barra lateral (y de la paleta de comandos). */
export type SeccionNav = Exclude<keyof Textos['nav'], 'contraer' | 'expandir'>;

/** Pestañas de la pantalla IA (la ruta `/ia/:pestana?`). */
export const PESTANAS_IA = [
  'agentes',
  'conectar',
  'chat',
  'voz',
  'nube',
  'combos',
  'reglas',
  'uso',
  'local',
  'habilidades',
] as const;
export type PestanaIa = (typeof PESTANAS_IA)[number];

/** Motores de IA › Local, cada uno en su subpestaña (`/ia/local/ollama`, `/ia/local/lmstudio`). */
export const MOTORES_LOCALES = ['ollama', 'lmstudio'] as const;
export type MotorLocal = (typeof MOTORES_LOCALES)[number];

/**
 * Control remoto (P11): la pantalla conserva la ruta y el nombre `telegram` (accesos, perfiles de uso
 * y favoritos guardados siguen valiendo); WhatsApp vive en `/telegram/whatsapp`.
 */
export const CANAL_WHATSAPP = 'whatsapp';

/** Pestañas de la pantalla Telegram (la ruta `/telegram/:pestana?`). */
export const PESTANAS_TELEGRAM = [
  'conexion',
  'conversacion',
  'modelo',
  'eventos',
  'comandos',
  'seguridad',
] as const;
export type PestanaTelegram = (typeof PESTANAS_TELEGRAM)[number];

/**
 * Parámetros para ir a una sección de Control remoto sin cambiar de canal: WhatsApp tiene las
 * mismas secciones (`/telegram/whatsapp/:apartado?`).
 */
export function paramsRemoto(
  canal: 'telegram' | 'whatsapp',
  seccion: PestanaTelegram,
): Record<string, string> {
  if (canal === 'telegram') return { pestana: seccion };
  return seccion === 'conexion'
    ? { pestana: CANAL_WHATSAPP }
    : { pestana: CANAL_WHATSAPP, apartado: seccion };
}

export interface PantallaRuta {
  path: string;
  name: string;
  seccion: SeccionNav;
}

/**
 * Pantallas reales de la aplicación. El router les pone su vista; las pruebas las usan con vistas
 * vacías, así que lo que se prueba es la misma tabla de rutas.
 */
export const PANTALLAS: readonly PantallaRuta[] = [
  { path: '/', name: 'inicio', seccion: 'inicio' },
  { path: '/proyectos', name: 'proyectos', seccion: 'proyectos' },
  { path: '/servicios', name: 'servicios', seccion: 'servicios' },
  // Pestaña «Sin instalar» (17-dic: antes, al final de la lista de servicios).
  { path: '/servicios/sin-instalar', name: 'servicios.sinInstalar', seccion: 'servicios' },
  // Pestaña "Versiones" de un servicio (el nombre coincide con la acción de los avisos).
  { path: '/servicios/versiones/:servicio?', name: 'servicios.versiones', seccion: 'servicios' },
  // Pestaña "PHP" de Servicios (era la pantalla PHP de la barra lateral).
  { path: '/servicios/php', name: 'servicios.php', seccion: 'servicios' },
  { path: '/bases-de-datos', name: 'basesDeDatos', seccion: 'basesDeDatos' },
  { path: '/correo', name: 'correo', seccion: 'correo' },
  // IA con cuatro pestañas: Agentes, Conectar asistentes, Nube y Modelos locales (sin pestaña, la primera).
  {
    path: `/ia/:pestana(${PESTANAS_IA.join('|')})?/:motor(${MOTORES_LOCALES.join('|')})?`,
    name: 'ia',
    seccion: 'ia',
  },
  { path: '/tuneles', name: 'tuneles', seccion: 'tuneles' },
  // Pantalla global de dominios y subdominios (1.0.2): tabla por proyecto y «Abrir al iniciar».
  { path: '/dominios', name: 'dominios', seccion: 'dominios' },
  // Control remoto (P9a, P11): las pestañas del bot de Telegram y `whatsapp` (con las mismas
  // secciones en `:apartado`); sin pestaña, la primera.
  {
    path: `/telegram/:pestana(${[...PESTANAS_TELEGRAM, CANAL_WHATSAPP].join('|')})?/:apartado(${PESTANAS_TELEGRAM.join('|')})?`,
    name: 'telegram',
    seccion: 'telegram',
  },
  // En la barra lateral solo con el perfil Experto (o marcada en Personalizado); la ruta y la paleta siguen.
  { path: '/contenedores', name: 'contenedores', seccion: 'contenedores' },
  { path: '/herramientas', name: 'herramientas', seccion: 'herramientas' },
  { path: '/depuracion', name: 'depuracion', seccion: 'depuracion' },
  { path: '/doctor', name: 'doctor', seccion: 'doctor' },
  { path: '/certificados', name: 'confianza', seccion: 'confianza' },
  { path: '/registros', name: 'registros', seccion: 'registros' },
  { path: '/ajustes', name: 'ajustes', seccion: 'ajustes' },
  // El manual dentro de la app; sin capítulo, la portada (el índice).
  { path: '/ayuda/:capitulo?', name: 'ayuda', seccion: 'ayuda' },
];

/** Destino fijo que conserva los parámetros de consulta (`?foco=`, `?sitio=`) y el ancla. */
function conservando(
  destino: { path: string } | { name: string; params?: Record<string, string> },
): RouteRecordRedirectOption {
  return (to) => ({ ...destino, query: to.query, hash: to.hash });
}

/** Destino de la pantalla IA, con su pestaña. */
export function destinoIa(
  pestana?: PestanaIa,
  motor?: MotorLocal,
): { name: 'ia'; params?: { pestana: PestanaIa; motor?: MotorLocal } } {
  if (!pestana) return { name: 'ia' };
  return { name: 'ia', params: motor && pestana === 'local' ? { pestana, motor } : { pestana } };
}

/** Rutas que ya no existen como pantalla: los enlaces viejos siguen funcionando. */
export const REDIRECCIONES: RouteRecordRaw[] = [
  // La pantalla se llamaba "Sitios".
  { path: '/sitios', redirect: conservando({ path: '/proyectos' }) },
  // PHP pasó a ser una pestaña de Servicios.
  { path: '/php', redirect: conservando({ name: 'servicios.php' }) },
  // Agentes se fusionó dentro de IA.
  { path: '/agentes', redirect: conservando(destinoIa('agentes')) },
  // La pantalla se llamaba "IA local".
  { path: '/ia-local', redirect: conservando(destinoIa('local')) },
  // La vista «Diagrama» global de Proyectos se quitó: cada proyecto tiene su diagrama en su tarjeta.
  { path: '/diagrama', redirect: conservando({ path: '/proyectos' }) },
  { path: '/proyectos/diagrama', redirect: conservando({ path: '/proyectos' }) },
];

/** Cualquier otra ruta lleva a Inicio. */
export const RUTA_DESCONOCIDA: RouteRecordRaw = { path: '/:resto(.*)*', redirect: '/' };
