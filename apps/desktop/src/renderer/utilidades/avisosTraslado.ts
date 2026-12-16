/**
 * Los avisos del cambio de versión de una base de datos, escritos en el idioma de la interfaz.
 * El núcleo los manda como dato (`AvisoTraslado`: un código y sus datos) y aquí se arma la frase,
 * igual que `traducirError` con los `ErrorWolf`. Lo que dijo una herramienta (mysqldump, mysql,
 * pg_restore) y las sentencias SQL van tal cual, sin traducir.
 */
import type {
  AvisoTraslado,
  MotivoEnvManual,
  ObjetoAviso,
  PlanEnvTraslado,
} from '../../shared/api';
import { localeIntl, textos, type Textos } from '../i18n';
import { formaPlural } from './plurales';

type TextosTraslado = Textos['traslado'];

/** Rellena las marcas `{nombre}` de una plantilla; una marca sin dato se deja como está. */
export function rellenar(plantilla: string, datos: Record<string, string | number>): string {
  return plantilla.replace(/\{(\w+)\}/g, (marca, k: string) =>
    Object.hasOwn(datos, k) ? String(datos[k]) : marca,
  );
}

function nombreObjeto(o: ObjetoAviso, t: TextosTraslado): string {
  const tipos = t.tipos as Record<string, string | undefined>;
  const tipo = (Object.hasOwn(tipos, o.tipo) ? tipos[o.tipo] : undefined) ?? o.tipo;
  return o.tabla === undefined
    ? rellenar(t.objeto, { tipo, nombre: o.nombre })
    : rellenar(t.objetoEnTabla, { tipo, nombre: o.nombre, tabla: o.tabla });
}

/** «a, b, c» o, si la lista llegó cortada, «a, b, c y 3 más». */
function lista(nombres: string[], total: number, t: TextosTraslado, locale: string): string {
  const visibles = nombres.join(t.separador);
  const resto = total - nombres.length;
  if (resto <= 0) return visibles;
  return rellenar(formaPlural(t.yMas, resto, locale), {
    lista: visibles,
    n: new Intl.NumberFormat(locale).format(resto),
  });
}

/** Frase que solo distingue «uno» de «varios» (no muestra el número). */
interface UnoOVarios {
  uno: string;
  varios: string;
}
const esUnoOVarios = (v: unknown): v is UnoOVarios =>
  v !== null && typeof v === 'object' && typeof (v as UnoOVarios).varios === 'string';

/**
 * Texto de un aviso en el idioma activo. Un código que esta versión de la interfaz no conoce se
 * muestra con el texto en español que siempre acompaña al aviso.
 */
export function textoAvisoTraslado(
  a: AvisoTraslado,
  t: TextosTraslado = textos.traslado,
  locale: string = localeIntl.value,
): string {
  if (a.codigo === 'traslado.herramienta') {
    return rellenar(t.conBase, { base: a.base, texto: a.detalle });
  }
  const avisos = t.avisos as Record<string, string | UnoOVarios | undefined>;
  const entrada = Object.hasOwn(avisos, a.codigo) ? avisos[a.codigo] : undefined;
  if (entrada === undefined) return a.texto;

  let cantidad = 1;
  const datos: Record<string, string | number> = {};
  switch (a.codigo) {
    case 'traslado.recreados':
    case 'traslado.pg_objetos_no_trasladados':
      cantidad = a.total;
      datos['lista'] = lista(
        a.objetos.map((o) => nombreObjeto(o, t)),
        a.total,
        t,
        locale,
      );
      datos['origen'] = a.origen;
      datos['destino'] = a.destino;
      break;
    case 'traslado.objeto_no_trasladado':
      datos['objeto'] = nombreObjeto(a.objeto, t);
      datos['origen'] = a.origen;
      datos['destino'] = a.destino;
      datos['sql'] = a.sql;
      break;
    case 'traslado.usuario_no_copiado':
      datos['usuario'] = a.usuario;
      datos['destino'] = a.destino;
      datos['sql'] = a.sql;
      break;
    case 'traslado.definidores_sin_cuenta':
      cantidad = a.total;
      datos['lista'] = lista(a.cuentas, a.total, t, locale);
      datos['destino'] = a.destino;
      break;
    case 'traslado.pg_dueno_no_copiado':
      datos['usuario'] = a.usuario;
      datos['destino'] = a.destino;
      datos['sql'] = a.sql;
      datos['sqlEnBase'] = a.sqlEnBase;
      break;
    case 'traslado.pg_roles_sin_copiar':
      cantidad = a.total;
      datos['lista'] = lista(a.roles, a.total, t, locale);
      datos['destino'] = a.destino;
      datos['sql'] = a.sql;
      break;
    case 'traslado.sin_comprobar':
      datos['origen'] = a.origen;
      datos['destino'] = a.destino;
      break;
    case 'traslado.con_definer':
      datos['destino'] = a.destino;
      break;
    case 'traslado.proyecto_en_origen':
      // Habla de un proyecto, no de una base: va sin el nombre de la base delante.
      return rellenar(entrada as string, {
        proyecto: a.proyecto,
        origen: a.origen,
        puertoOrigen: a.puertoOrigen,
        destino: a.destino,
        puertoDestino: a.puertoDestino,
        archivo: a.archivo,
      });
  }
  const plantilla = esUnoOVarios(entrada)
    ? cantidad === 1
      ? entrada.uno
      : entrada.varios
    : entrada;
  return rellenar(t.conBase, { base: a.base, texto: rellenar(plantilla, datos) });
}

/** La línea que hay que dejar en la configuración, tal cual se escribe (no se traduce). */
export function ejemploPuerto(plan: Pick<PlanEnvTraslado, 'motivo' | 'puertoDestino'>): string {
  return plan.motivo === 'wp_config'
    ? `define('DB_HOST', '127.0.0.1:${plan.puertoDestino}');`
    : `DB_PORT=${plan.puertoDestino}`;
}

/** Archivo en el que la persona tiene que hacer el cambio a mano. */
export function archivoManual(motivo: MotivoEnvManual | null): string {
  if (motivo === 'wp_config') return 'wp-config.php';
  return motivo === 'env_local' ? '.env.local' : '.env';
}

/** Por qué no se cambia solo y qué hacer, en el idioma activo. */
export function textoMotivoEnv(
  plan: PlanEnvTraslado,
  t: TextosTraslado = textos.traslado,
): { motivo: string; pasos: string } {
  const motivos = t.env.motivos as Record<string, string | undefined>;
  const clave = plan.motivo ?? '';
  const plantilla = (Object.hasOwn(motivos, clave) ? motivos[clave] : undefined) ?? '';
  const datos = {
    origen: plan.origen,
    destino: plan.destino,
    puertoOrigen: plan.puertoOrigen,
    puertoDestino: plan.puertoDestino,
    archivo: archivoManual(plan.motivo),
    ejemplo: ejemploPuerto(plan),
  };
  return { motivo: rellenar(plantilla, datos), pasos: rellenar(t.env.manualPasos, datos) };
}
