import { readdir } from 'node:fs/promises';
import path from 'node:path';
import {
  archivosConf,
  candidatosDeCarpetas,
  estaDentro,
  leerConfigAnotando,
  leerIni,
  unirPorCarpeta,
  versionPhpDeTexto,
  type CandidatoImportar,
  type ContextoDetectar,
} from './comun';
import { candidatosDeCrudos, sitiosDeVhosts, type SitioCrudo } from './sitiosCrudos';

/** Carpetas de versión de `bin/apache` (`apache2.4.59`), las más nuevas primero (hasta 5). */
async function versionesApache(raiz: string): Promise<string[]> {
  try {
    return (await readdir(path.join(raiz, 'bin', 'apache'), { withFileTypes: true }))
      .filter((e) => e.isDirectory() && /^apache\d/i.test(e.name))
      .map((e) => e.name.replace(/^apache/i, ''))
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
      .slice(0, 5);
  } catch {
    return [];
  }
}

/** `Alias /nombre "C:/ruta/"` de un archivo de `alias/`: sitios sin dominio propio. */
function sitiosDeAlias(texto: string, archivo: string, vars: Record<string, string>): SitioCrudo[] {
  const salida: SitioCrudo[] = [];
  for (const l of texto.split(/\r?\n/, 2000)) {
    const m = /^\s*Alias\s+(\S+)\s+("([^"]+)"|(\S+))\s*$/i.exec(l);
    if (!m) continue;
    const ruta = (m[3] ?? m[4] ?? '').replace(/\$\{(\w+)\}/g, (_x, n: string) => vars[n] ?? '');
    salida.push({ nombres: [], documentRoot: ruta.replace(/[\\/]+$/, ''), php: null, archivo });
  }
  return salida;
}

/**
 * WampServer (`C:\wamp64`): `wampmanager.conf` da las versiones activas (`[php] phpVersion`,
 * `[apache] apacheVersion`, `[mysql] mysqlVersion`, `[mariadb] mariadbVersion`); los vhosts están
 * en `bin/apache/apache<versión>/conf/extra/httpd-vhosts.conf` (con `${INSTALL_DIR}`), los alias en
 * `alias/*.conf` y las carpetas sueltas en `www`. Las herramientas de WampServer (`apps/`, las
 * carpetas `wamp*` de `www`) no son sitios.
 */
export async function detectarWampserver(ctx: ContextoDetectar): Promise<CandidatoImportar[]> {
  const textoConf = await leerConfigAnotando(ctx, path.join(ctx.raiz, 'wampmanager.conf'));
  const conf = textoConf === null ? {} : leerIni(textoConf);
  const php = versionPhpDeTexto(conf.php?.phpversion);
  const apacheConf = conf.apache?.apacheversion?.trim();
  const versiones = apacheConf && /^[\d.]+$/.test(apacheConf) ? [apacheConf] : [];
  if (versiones.length === 0) versiones.push(...(await versionesApache(ctx.raiz)));
  const motor = conf.mysql?.mysqlversion
    ? 'mysql'
    : conf.mariadb?.mariadbversion
      ? 'mariadb'
      : 'mysql';
  const instalacion = ctx.raiz.replace(/\\/g, '/');
  const www = path.join(ctx.raiz, 'www');
  const apps = path.join(ctx.raiz, 'apps');

  const crudos: SitioCrudo[] = [];
  for (const v of versiones) {
    const dirApache = path.join(ctx.raiz, 'bin', 'apache', `apache${v}`);
    const vars = {
      INSTALL_DIR: instalacion,
      VERSION_APACHE: v,
      APACHE_DIR: dirApache.replace(/\\/g, '/'),
      SRVROOT: dirApache.replace(/\\/g, '/'),
    };
    const archivo = path.join(dirApache, 'conf', 'extra', 'httpd-vhosts.conf');
    const texto = await leerConfigAnotando(ctx, archivo);
    if (texto !== null) {
      crudos.push(
        ...sitiosDeVhosts(texto, archivo, vars).map((s) => ({ ...s, php: s.php ?? php })),
      );
      break;
    }
  }
  const vars = { INSTALL_DIR: instalacion };
  for (const archivo of await archivosConf(ctx, path.join(ctx.raiz, 'alias'))) {
    const texto = await leerConfigAnotando(ctx, archivo);
    if (texto === null) continue;
    for (const s of sitiosDeAlias(texto, archivo, vars)) {
      // phpMyAdmin, Adminer y phpSysInfo de WampServer viven en `apps/`: no son proyectos.
      if (s.documentRoot && path.isAbsolute(s.documentRoot) && estaDentro(apps, s.documentRoot)) {
        continue;
      }
      crudos.push({ ...s, php });
    }
  }
  const o = { carpetasDeSitios: [www], phpPorDefecto: php, motorPorDefecto: motor } as const;
  const conVhost = await candidatosDeCrudos(ctx, crudos, o);
  const carpetas = (
    await candidatosDeCarpetas(ctx, www, {
      php,
      motorPorDefecto: motor,
      dominio: () => null,
      avisos: ['sin_vhost'],
    })
  ).filter((c) => !/^wamp/i.test(c.nombre));
  return unirPorCarpeta([...conVhost, ...carpetas]);
}
