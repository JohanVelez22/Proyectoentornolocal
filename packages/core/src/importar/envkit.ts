import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import {
  anotar,
  leerConfigAjena,
  leerConfigAnotando,
  unirPorCarpeta,
  versionPhpDeTexto,
  type CandidatoImportar,
  type ContextoDetectar,
} from './comun';
import {
  candidatosDeCrudos,
  confsRecursivos,
  jsonTolerante,
  sitiosDeJson,
  sitiosDeVhosts,
  type SitioCrudo,
} from './sitiosCrudos';

/** JSON de primer nivel de la carpeta de datos (y de `config/`) que pueden listar sitios. */
const JSON_DE_SITIOS = /^(?:sites?|projects?|config|settings|state|envkit)\.json$/i;

async function jsonsDeSitios(ctx: ContextoDetectar): Promise<string[]> {
  const salida: string[] = [];
  for (const dir of [ctx.raiz, path.join(ctx.raiz, 'config')]) {
    try {
      for (const e of await readdir(dir, { withFileTypes: true })) {
        if (e.isFile() && JSON_DE_SITIOS.test(e.name)) salida.push(path.join(dir, e.name));
      }
    } catch {
      // no existe
    }
  }
  return salida.slice(0, 20);
}

/**
 * `envkit.json` del proyecto (envkit.net/docs, «envkit.json»): `domain` y `php.version`. Se lee
 * con los mismos límites que cualquier archivo ajeno; si falta o está roto, no aporta nada.
 */
async function deEnvkitJson(
  ctx: ContextoDetectar,
  carpeta: string,
): Promise<{ dominio?: string | null; php?: string | null } | null> {
  const archivo = path.join(carpeta, 'envkit.json');
  let texto: string | null;
  try {
    texto = await leerConfigAjena(archivo, carpeta);
  } catch (e) {
    anotar(ctx, e instanceof ErrorWolf ? e.codigo : 'importar.archivo_ilegible', archivo);
    return null;
  }
  const j = texto === null ? null : jsonTolerante(texto);
  if (j === null || typeof j !== 'object' || Array.isArray(j)) return null;
  const o = j as Record<string, unknown>;
  const php =
    o.php !== null && typeof o.php === 'object' ? (o.php as { version?: unknown }).version : o.php;
  return {
    dominio: typeof o.domain === 'string' ? o.domain : null,
    php: typeof php === 'string' ? versionPhpDeTexto(php) : null,
  };
}

/**
 * EnvKit (envkit.net): la raíz es su carpeta de datos (por omisión `C:\ProgramData\envkit`; los
 * binarios van en `services/<servicio>/<versión>`, envkit.net/docs «custom versions»). EnvKit no
 * documenta el archivo de su lista de sitios, así que se busca de forma tolerante: los JSON de
 * primer nivel (y de `config/`) con objetos que tengan ruta y dominio, y los vhosts de Nginx y
 * Apache que genera (hasta 4 niveles, sin `services`, datos ni registros). Cada proyecto hallado
 * completa su dominio y su PHP con su propio `envkit.json`.
 */
export async function detectarEnvkit(ctx: ContextoDetectar): Promise<CandidatoImportar[]> {
  const crudos: SitioCrudo[] = [];
  for (const archivo of await jsonsDeSitios(ctx)) {
    const texto = await leerConfigAnotando(ctx, archivo);
    const valor = texto === null ? null : jsonTolerante(texto);
    if (texto !== null && valor === null) anotar(ctx, 'importar.archivo_ilegible', archivo);
    if (valor !== null) crudos.push(...sitiosDeJson(valor, archivo));
  }
  for (const archivo of await confsRecursivos(ctx, ctx.raiz, 4)) {
    const texto = await leerConfigAnotando(ctx, archivo);
    if (texto !== null) crudos.push(...sitiosDeVhosts(texto, archivo));
  }
  const candidatos = await candidatosDeCrudos(ctx, crudos, {
    carpetasDeSitios: [],
    phpPorDefecto: null,
    motorPorDefecto: 'mysql',
    completar: (carpeta) => deEnvkitJson(ctx, carpeta),
  });
  return unirPorCarpeta(candidatos);
}
