/**
 * Por qué un sitio responde con un error: lee la página de inicio tal como la vería el navegador y
 * la traduce a una causa con arreglo conocido. Un «404» o un «500» a secas no le dice a nadie qué
 * hacer. Solo lee: una petición a 127.0.0.1 y, si falla, qué hay en la carpeta del proyecto.
 */
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { existe } from '../proyectos/archivos';

export const CAUSAS_RESPUESTA = [
  'carpeta',
  'sitio_desconocido',
  'host_rechazado',
  'proceso',
  'php',
  'dependencias',
  'clave_app',
  'base_apagada',
  'base_falta',
  'base_clave',
  'base_tablas',
  'base_controlador',
  'compilar',
  'sin_portada',
  'tarda',
  'error_proyecto',
] as const;
export type CausaRespuesta = (typeof CAUSAS_RESPUESTA)[number];

/** `cuerpo` es el comienzo de la página; `estado` 0 significa que no contestó a tiempo. */
export interface RespuestaSitio {
  estado: number;
  cuerpo: string;
}

export interface SitioRespuesta {
  carpeta: string;
  php: string | null;
  /** ¿Lo sirve un proceso propio (Node, Python…) detrás de Nginx? */
  conProceso: boolean;
}

const MAX_CUERPO = 512 * 1024;
const PLAZO_MS = 20_000;

/** Pide `/` a 127.0.0.1 con el nombre del sitio: no depende del archivo hosts ni de la autoridad. */
export function pedirPortada(d: {
  dominio: string;
  puerto: number;
  seguro: boolean;
  plazoMs?: number;
}): Promise<RespuestaSitio | null> {
  return new Promise((listo) => {
    const defecto = d.seguro ? 443 : 80;
    const opciones = {
      host: '127.0.0.1',
      port: d.puerto,
      path: '/',
      method: 'GET',
      agent: false as const,
      headers: {
        Host: d.puerto === defecto ? d.dominio : `${d.dominio}:${d.puerto}`,
        Accept: 'text/html',
        'User-Agent': 'WolfCore-Dev',
      },
    };
    let fin = false;
    const acabar = (r: RespuestaSitio | null): void => {
      if (fin) return;
      fin = true;
      clearTimeout(plazo);
      listo(r);
      peticion.destroy();
    };
    const alLlegar = (res: http.IncomingMessage): void => {
      const trozos: Buffer[] = [];
      let n = 0;
      const dar = (): void =>
        acabar({ estado: res.statusCode ?? 0, cuerpo: Buffer.concat(trozos).toString('utf8') });
      res.on('data', (b: Buffer) => {
        trozos.push(b);
        n += b.length;
        if (n >= MAX_CUERPO) dar();
      });
      res.on('end', dar);
      res.on('error', dar);
    };
    // El certificado es el del propio sitio en este mismo equipo: aquí no se comprueba confianza.
    const peticion = d.seguro
      ? https.request({ ...opciones, servername: d.dominio, rejectUnauthorized: false }, alLlegar)
      : http.request(opciones, alLlegar);
    const plazo = setTimeout(() => acabar({ estado: 0, cuerpo: '' }), d.plazoMs ?? PLAZO_MS);
    peticion.on('error', () => acabar(null));
    peticion.end();
  });
}

const DE_NGINX = /<center>nginx/i;
const FATAL_PHP = /<b>(?:Fatal|Parse) error<\/b>:/i;

/** Textos de cada fallo conocido, del más concreto al más general. */
const PISTAS: readonly [CausaRespuesta, RegExp][] = [
  ['sitio_desconocido', /Sitio no encontrado en WolfCore Dev/],
  [
    'host_rechazado',
    /DisallowedHost|Invalid HTTP_HOST|Blocked request\. This host|Invalid Host header|Blocked hosts?:/i,
  ],
  ['base_controlador', /could not find driver|Call to undefined function (?:mysqli|pg)_/i],
  [
    'base_falta',
    /Unknown database|database (?:"|&quot;|&#34;)[^"&]+(?:"|&quot;|&#34;) does not exist|Cannot open database/i,
  ],
  [
    'base_clave',
    /Access denied for user|password authentication failed|no password supplied|role (?:"|&quot;)[^"&]+(?:"|&quot;) does not exist/i,
  ],
  [
    'base_apagada',
    /SQLSTATE\[(?:HY000|08006)\][^<]{0,40}(?:\[2002\]|\[7\][^<]{0,200}(?:refused|could not connect))|Error establishing a database connection|connection to server at [^<]{0,120} failed|ECONNREFUSED/i,
  ],
  [
    'base_tablas',
    /Base table or view not found|relation (?:"|&quot;)[^"&]+(?:"|&quot;) does not exist|no such table|Database file at path|Table '[^']+' doesn't exist/i,
  ],
  ['clave_app', /No application encryption key|MissingAppKeyException/i],
  ['compilar', /Vite manifest not found|ViteManifestNotFound|Unable to locate file in Vite/i],
  [
    'dependencias',
    /vendor[\\/]autoload(?:_runtime)?\.php|Cannot find (?:module|package)|ModuleNotFoundError/i,
  ],
];

/** Causa conocida de un mensaje de error suelto (sin la página entera). */
export function causaDeTexto(texto: string): CausaRespuesta | null {
  for (const [causa, patron] of PISTAS) if (patron.test(texto)) return causa;
  return null;
}

/** `null` si la página está bien (o pide entrar, o lleva a otra dirección). */
export async function diagnosticarRespuesta(
  r: RespuestaSitio,
  sitio: SitioRespuesta,
): Promise<CausaRespuesta | null> {
  if (r.estado === 0) return 'tarda';
  const conError = r.estado >= 400 || FATAL_PHP.test(r.cuerpo);
  if (!conError || r.estado === 401) return null;
  for (const [causa, patron] of PISTAS) if (patron.test(r.cuerpo)) return causa;
  if (DE_NGINX.test(r.cuerpo)) {
    if (r.estado === 403 || r.estado === 404) return 'carpeta';
    if (r.estado >= 502 && r.estado <= 504) {
      if (sitio.conProceso) return (await faltanDependencias(sitio)) ? 'dependencias' : 'proceso';
      return 'php';
    }
  }
  if (r.estado === 404) {
    // La bienvenida de Symfony sale con un 404 a propósito: el proyecto está bien.
    return /Welcome to Symfony/i.test(r.cuerpo) ? null : 'sin_portada';
  }
  if (r.estado < 500 && !FATAL_PHP.test(r.cuerpo)) return null;
  // Sin detalles en la página (producción, errores ocultos): lo que falta en la carpeta lo dice.
  return (await faltanDependencias(sitio)) ? 'dependencias' : 'error_proyecto';
}

/** ¿La carpeta no tiene instalado lo que pide su composer.json o package.json? */
export async function faltanDependencias(s: SitioRespuesta): Promise<boolean> {
  const hay = (n: string): Promise<boolean> => existe(path.join(s.carpeta, n));
  if (s.php && (await hay('composer.json')) && !(await hay('vendor'))) return true;
  return s.conProceso && (await hay('package.json')) && !(await hay('node_modules'));
}
