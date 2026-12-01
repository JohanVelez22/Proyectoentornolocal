import { createHash } from 'node:crypto';
import { ErrorWolf } from '../errores';
import type { Sitio, SubdominiosSitio } from '../tipos';

/**
 * Subdominios `*.proyecto.test` de un sitio (G3c). Con `comodin`, Nginx responde a
 * `proyecto.test *.proyecto.test` y el certificado de la CA local lleva los dos nombres en su
 * SAN. Como el archivo hosts no admite comodines, cada subdominio concreto que el usuario anota
 * en `lista` (una etiqueta: `api` → `api.proyecto.test`) se escribe en hosts con el mecanismo
 * elevado de siempre, y solo tras su confirmación (`Nucleo.subdominiosSitio`).
 */

/** Una etiqueta DNS en minúsculas (sin puntos): `api`, `admin-2`. */
export const ETIQUETA_SUBDOMINIO = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
/** Subdominios concretos por sitio (cada uno es una línea del archivo hosts). */
export const MAX_SUBDOMINIOS = 50;

/** Nombres de `server_name` del sitio: dominio, alias y, con comodín, `*.dominio`. */
export function nombresServidor(s: Pick<Sitio, 'dominio' | 'alias' | 'subdominios'>): string[] {
  return [s.dominio, ...s.alias, ...(s.subdominios?.comodin ? [`*.${s.dominio}`] : [])];
}

/** Subdominios concretos del sitio como nombres completos (vacío sin comodín). */
export function subdominiosCompletos(s: Pick<Sitio, 'dominio' | 'subdominios'>): string[] {
  if (!s.subdominios?.comodin) return [];
  return s.subdominios.lista.map((l) => `${l}.${s.dominio}`);
}

/** Lo que el sitio necesita en el archivo hosts: dominio, alias y sus subdominios concretos. */
export function dominiosHostsSitio(s: Pick<Sitio, 'dominio' | 'alias' | 'subdominios'>): string[] {
  return [s.dominio, ...s.alias, ...subdominiosCompletos(s)];
}

/** Todos los nombres de hosts de los sitios, sin repetir. */
export function dominiosHostsDe(sitios: readonly Sitio[]): string[] {
  return [...new Set(sitios.flatMap((s) => dominiosHostsSitio(s)))];
}

const invalido = (campo: string, valor = ''): ErrorWolf =>
  new ErrorWolf('sitios.subdominio_invalido', `Subdominio no válido (${campo}).`, {
    campo,
    valor: valor.slice(0, 80),
  });

/**
 * Valida lo que llega de la interfaz: `{ comodin, lista }` con etiquetas DNS sin repetir (se
 * pasan a minúsculas y se recortan; un nombre completo `api.proyecto.test` se acepta y se deja en
 * `api`). Un subdominio que ya es el dominio o alias de otro sitio se rechaza.
 */
export function validarSubdominios(
  v: unknown,
  sitio: Pick<Sitio, 'id' | 'dominio' | 'alias'>,
  otros: readonly Sitio[],
): SubdominiosSitio {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) throw invalido('subdominios');
  const o = v as Record<string, unknown>;
  if (Object.keys(o).sort().join(',') !== 'comodin,lista') throw invalido('subdominios');
  if (typeof o.comodin !== 'boolean') throw invalido('comodin');
  if (!Array.isArray(o.lista) || o.lista.length > MAX_SUBDOMINIOS) throw invalido('lista');
  const sufijo = `.${sitio.dominio}`;
  const lista: string[] = [];
  for (const x of o.lista) {
    if (typeof x !== 'string') throw invalido('lista');
    let l = x.trim().toLowerCase();
    if (l.endsWith(sufijo)) l = l.slice(0, -sufijo.length);
    if (!ETIQUETA_SUBDOMINIO.test(l)) throw invalido('etiqueta', x);
    if (lista.includes(l)) throw invalido('repetido', l);
    const completo = `${l}${sufijo}`;
    if (sitio.alias.includes(completo)) throw invalido('alias', completo);
    const dueno = otros.find(
      (s) =>
        s.id !== sitio.id &&
        (s.dominio === completo ||
          s.alias.includes(completo) ||
          subdominiosCompletos(s).includes(completo)),
    );
    if (dueno) {
      throw new ErrorWolf(
        'sitios.subdominio_ocupado',
        `${completo} ya es un dominio de otro sitio.`,
        { dominio: completo, sitio: dueno.dominio },
      );
    }
    lista.push(l);
  }
  return { comodin: o.comodin, lista };
}

/** Las dos líneas que el bloque de WolfCore escribe en hosts por cada nombre (IPv4 e IPv6). */
const lineasHosts = (d: string): string[] => [`127.0.0.1  ${d}`, `::1  ${d}`];

/** Qué cambia en hosts, Nginx y el certificado al pasar de `antes` a `despues`. */
export interface PreviaSubdominios {
  /** Líneas que se agregarán al bloque de WolfCore en hosts. */
  hostsAgregar: string[];
  /** Líneas que se quitarán. */
  hostsQuitar: string[];
  /** `server_name` resultante. */
  serverName: string;
  /** Nombres del certificado (SAN) si el sitio usa HTTPS; vacío si no. */
  certificado: string[];
  /** ¿Hay que escribir el archivo hosts (pide confirmación y permiso de administrador)? */
  tocaHosts: boolean;
  /**
   * SHA-256 de lo pedido y de lo que se mostró: guardar exige la misma (si entre la vista previa
   * y la confirmación cambió algo, las líneas de hosts ya no son las que el usuario vio).
   */
  huella: string;
}

export function previaSubdominios(
  s: Sitio,
  nuevos: SubdominiosSitio,
  otros: readonly Sitio[],
): PreviaSubdominios {
  const despues = { ...s, subdominios: nuevos };
  // Lo que ya está por otro sitio no se agrega ni se quita.
  const ajenos = new Set(dominiosHostsDe(otros.filter((o) => o.id !== s.id)));
  const antes = new Set(dominiosHostsSitio(s));
  const ahora = new Set(dominiosHostsSitio(despues));
  const hostsAgregar = [...ahora]
    .filter((d) => !antes.has(d) && !ajenos.has(d))
    .flatMap(lineasHosts);
  const hostsQuitar = [...antes]
    .filter((d) => !ahora.has(d) && !ajenos.has(d))
    .flatMap(lineasHosts);
  const previa = {
    hostsAgregar,
    hostsQuitar,
    serverName: `server_name ${nombresServidor(despues).join(' ')};`,
    certificado: s.https ? nombresServidor(despues) : [],
    tocaHosts: hostsAgregar.length + hostsQuitar.length > 0,
  };
  const huella = createHash('sha256')
    .update(JSON.stringify({ sitio: s.id, nuevos, previa }))
    .digest('hex');
  return { ...previa, huella };
}
