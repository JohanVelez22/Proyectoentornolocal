import path from 'node:path';
import {
  candidatosDeCarpetas,
  leerConfigAnotando,
  unirPorCarpeta,
  type CandidatoImportar,
  type ContextoDetectar,
} from './comun';
import {
  candidatosDeCrudos,
  confsRecursivos,
  sitiosDeVhosts,
  type SitioCrudo,
} from './sitiosCrudos';

/**
 * ServBay (Windows: `C:\ServBay`; macOS: `/Applications/ServBay`, support.servbay.com «ServBay
 * Directory Structure»). ServBay no documenta dónde guarda su lista de sitios: se leen los vhosts
 * de Nginx y Apache que genera bajo `etc/` (hasta 4 niveles, sin binarios ni datos) y las
 * carpetas de `www` (sin vhost). El Caddyfile no se interpreta.
 */
export async function detectarServbay(ctx: ContextoDetectar): Promise<CandidatoImportar[]> {
  const www = path.join(ctx.raiz, 'www');
  const crudos: SitioCrudo[] = [];
  for (const archivo of await confsRecursivos(ctx, path.join(ctx.raiz, 'etc'), 4)) {
    const texto = await leerConfigAnotando(ctx, archivo);
    if (texto !== null) crudos.push(...sitiosDeVhosts(texto, archivo));
  }
  const conVhost = await candidatosDeCrudos(ctx, crudos, {
    carpetasDeSitios: [www],
    phpPorDefecto: null,
    motorPorDefecto: 'mysql',
  });
  const carpetas = await candidatosDeCarpetas(ctx, www, {
    php: null,
    motorPorDefecto: 'mysql',
    dominio: () => null,
    avisos: ['sin_vhost'],
  });
  return unirPorCarpeta([...conVhost, ...carpetas]);
}
