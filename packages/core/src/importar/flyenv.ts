import path from 'node:path';
import {
  anotar,
  archivosConf,
  leerConfigAnotando,
  unirPorCarpeta,
  type CandidatoImportar,
  type ContextoDetectar,
} from './comun';
import {
  candidatosDeCrudos,
  jsonTolerante,
  sitiosDeJson,
  sitiosDeVhosts,
  type SitioCrudo,
} from './sitiosCrudos';

/**
 * FlyEnv (antes PhpWebStudy, github.com/xpf0000/FlyEnv). La raíz es su carpeta de datos
 * (`FlyEnv-Data`, hermana de la carpeta del programa; `src/main/utils/RunPath.ts`), y dentro:
 * - `server/host.json`: la lista de sitios (`AppHost`: `name`, `alias`, `root`, `phpVersion: 83`).
 *   Las versiones actuales la guardan ofuscada (cifrado RSA con una clave incluida en el propio
 *   programa, `src/fork/module/Host/HostFile.ts`): WolfCore Dev NO la descifra; solo se lee si está
 *   en claro (versiones antiguas) o su copia `host.back.json`.
 * - `server/vhost/nginx/*.conf` y `server/vhost/apache/*.conf`: los vhosts que FlyEnv genera para
 *   cada sitio, con `server_name`, `root` y `include enable-php-83.conf;` (`Nginx/Host.ts`). Son la
 *   fuente principal: texto normal, en todas las versiones.
 * Solo se lee: nunca se escribe en sus carpetas ni se toca su proceso.
 */
export async function detectarFlyenv(ctx: ContextoDetectar): Promise<CandidatoImportar[]> {
  const server = path.join(ctx.raiz, 'server');
  const crudos: SitioCrudo[] = [];
  for (const nombre of ['host.json', 'host.back.json']) {
    const archivo = path.join(server, nombre);
    const texto = await leerConfigAnotando(ctx, archivo);
    if (texto === null) continue;
    const t = texto.trim();
    // Cifrado (base64): no es un problema, los vhosts dan lo mismo.
    if (!t.startsWith('[') && !t.startsWith('{')) continue;
    const valor = jsonTolerante(t);
    if (valor === null) {
      anotar(ctx, 'importar.archivo_ilegible', archivo);
      continue;
    }
    crudos.push(...sitiosDeJson(valor, archivo));
  }
  for (const tipo of ['nginx', 'apache']) {
    for (const archivo of await archivosConf(ctx, path.join(server, 'vhost', tipo))) {
      const texto = await leerConfigAnotando(ctx, archivo);
      if (texto !== null) crudos.push(...sitiosDeVhosts(texto, archivo));
    }
  }
  const candidatos = await candidatosDeCrudos(ctx, crudos, {
    carpetasDeSitios: [path.join(ctx.raiz, 'www')],
    phpPorDefecto: null,
    motorPorDefecto: 'mysql',
  });
  return unirPorCarpeta(candidatos);
}
