import path from 'node:path';
import { ErrorWolf } from '../../errores';
import { existe } from '../archivos';
import type { ContextoPaso, ImplementacionPaso } from '../pasos';
import { herramientas, lanzar, type DepsPasos, type Herramientas } from './comun';

/** Composer falta en un paso de la receta: se instala y se pulsa «Reintentar» (no se pierde nada). */
export const errorSinComposer = (): ErrorWolf =>
  new ErrorWolf(
    'proyectos.sin_composer',
    'Composer no está instalado: instálelo desde Servicios (o con «Instalar lo que falta» del asistente) y pulse «Reintentar».',
  );

/** composer.phar instalado o el error claro de arriba. */
export async function pharComposer(d: Pick<DepsPasos, 'composerPhar'>): Promise<string> {
  const phar = await d.composerPhar();
  if (!phar) throw errorSinComposer();
  return phar;
}

/**
 * Causas conocidas de un Composer que falla en un equipo recién preparado, a partir de su salida.
 * Devuelve la causa y cómo resolverla en una frase, o null si no se reconoce (queda el registro).
 */
export function diagnosticoComposer(lineas: readonly string[]): string | null {
  const t = lineas.join('\n');
  if (/openssl extension is required|requires the openssl extension|ext-openssl/i.test(t)) {
    return 'Causa: PHP no tiene activa la extensión openssl, que Composer necesita para descargar por HTTPS. Actívela en PHP › Extensiones y pulse «Reintentar».';
  }
  if (/zip extension and unzip\/7z commands are both missing|requires the zip extension/i.test(t)) {
    return 'Causa: PHP no tiene activa la extensión zip, que Composer necesita para descomprimir los paquetes. Actívela en PHP › Extensiones y pulse «Reintentar».';
  }
  const ext = /requires (?:PHP extension )?ext-([a-z0-9_]+)/i.exec(t);
  if (ext) {
    return `Causa: un paquete necesita la extensión ${ext[1]} de PHP y no está activa. Actívela en PHP › Extensiones y pulse «Reintentar».`;
  }
  if (
    /SSL certificate problem|certificate verify failed|unable to get local issuer certificate/i.test(
      t,
    )
  ) {
    return 'Causa: la conexión HTTPS de Composer se rechazó por el certificado (suele ser un antivirus o un proxy que inspecciona HTTPS). Permita getcomposer.org, packagist.org y github.com en él y pulse «Reintentar».';
  }
  if (
    /curl error (?:5|6|7|28|35|56)\b|could not resolve host|php_network_getaddresses|failed to open stream: (?:HTTP request failed|a connection attempt failed)|network is unreachable|connection (?:refused|timed out)|operation timed out|could not be downloaded/i.test(
      t,
    )
  ) {
    return 'Causa: Composer no pudo descargar los paquetes (sin conexión a Internet, o un proxy o cortafuegos lo impide). Compruebe la conexión (y HTTP_PROXY/HTTPS_PROXY si usa un proxy) y pulse «Reintentar».';
  }
  if (
    /git was not found|"git" is not recognized|'git' is not recognized|failed to clone/i.test(t)
  ) {
    return 'Causa: Composer intentó bajar un paquete con Git porque no consiguió su archivo comprimido, y Git no está instalado. Suele ser un corte de red: pulse «Reintentar».';
  }
  if (/Allowed memory size of \d+ bytes exhausted/i.test(t)) {
    return 'Causa: PHP se quedó sin memoria. Suba memory_limit en PHP › php.ini y pulse «Reintentar».';
  }
  if (/requires php [^\n]*your php version|your php version \([^)]*\) does not satisfy/i.test(t)) {
    return 'Causa: los paquetes piden otra versión de PHP. Elija una versión de PHP más nueva para el proyecto y pulse «Reintentar».';
  }
  return null;
}

/** Máximo de líneas de Composer que se guardan para el diagnóstico. */
const MAX_LINEAS = 400;

/**
 * Lanza `php -c <ini> composer.phar …` con el PHP del sitio. Si falla, el error lleva la causa
 * reconocida en la salida (extensión que falta, sin red, certificado…) y cómo resolverla.
 */
export async function lanzarComposer(
  ctx: ContextoPaso,
  d: DepsPasos,
  h: Herramientas,
  args: string[],
  descripcion: string,
): Promise<void> {
  const vistas: string[] = [];
  const conCopia: ContextoPaso = {
    ...ctx,
    linea: (l) => {
      vistas.push(l);
      if (vistas.length > MAX_LINEAS) vistas.shift();
      ctx.linea(l);
    },
  };
  try {
    await lanzar(conCopia, d, h, h.php!.exe, ['-c', h.php!.ini, ...args], descripcion);
  } catch (e) {
    const causa = ctx.senal.aborted ? null : diagnosticoComposer(vistas);
    if (!causa || !(e instanceof Error)) throw e;
    throw new Error(`${e.message}. ${causa}`);
  }
}

/** `php -c <ini> composer.phar install --no-interaction --prefer-dist` con el PHP del sitio. */
export function pasoComposerInstall(d: DepsPasos): ImplementacionPaso {
  return async (ctx) => {
    if (!(await existe(path.join(ctx.carpeta, 'composer.json')))) {
      ctx.linea('No hay composer.json; no hay dependencias de PHP que instalar.');
      return;
    }
    const phar = await pharComposer(d);
    const h = await herramientas(ctx, d, { php: true });
    h.env.COMPOSER_NO_INTERACTION = '1';
    // Código de un tercero (plantilla importada): ni scripts ni plugins de Composer.
    const sinScripts = ctx.paso.args?.sinScripts === true;
    const extra = sinScripts ? ['--no-scripts', '--no-plugins'] : [];
    await lanzarComposer(
      ctx,
      d,
      h,
      [phar, 'install', '--no-interaction', '--prefer-dist', ...extra],
      `composer install --no-interaction --prefer-dist${extra.length ? ` ${extra.join(' ')}` : ''}`,
    );
  };
}
