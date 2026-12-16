/**
 * Avisos del traslado de una base a otra instancia del mismo motor (cambio de versión), como
 * dato: un `codigo` estable y lo que hace falta para escribir la frase. `texto` es la frase en
 * español de siempre, para lo que no pasa por la interfaz (registro, CLI); la interfaz traduce
 * por `codigo`, igual que con `ErrorWolf`.
 *
 * Solo viajan nombres (bases, objetos, usuarios, instancias) y las sentencias que el usuario
 * tendría que ejecutar, que no se traducen. Una clave o su huella nunca van en un aviso.
 */

export type TipoObjetoMysql = 'vista' | 'disparador' | 'funcion' | 'procedimiento' | 'evento';

export type TipoObjetoPg =
  | 'tabla'
  | 'vista'
  | 'vista_materializada'
  | 'secuencia'
  | 'indice'
  | 'funcion'
  | 'disparador'
  | 'tipo'
  | 'restriccion'
  | 'esquema'
  | 'extension';

export type TipoObjetoTraslado = TipoObjetoMysql | TipoObjetoPg;

export const TIPOS_OBJETO_TRASLADO = [
  'tabla',
  'vista',
  'vista_materializada',
  'secuencia',
  'indice',
  'funcion',
  'procedimiento',
  'disparador',
  'evento',
  'tipo',
  'restriccion',
  'esquema',
  'extension',
] as const satisfies readonly TipoObjetoTraslado[];

/** Un objeto de la base nombrado en un aviso. */
export interface ObjetoAviso {
  tipo: TipoObjetoTraslado;
  nombre: string;
  /** Tabla a la que pertenece (disparadores y restricciones de PostgreSQL). */
  tabla?: string;
}

/** Nombres que caben en una lista de un aviso; el resto se cuenta («y 3 más»). */
export const TOPE_LISTA_AVISO = 8;

interface Comun {
  /** La frase completa en español (registro, CLI). */
  texto: string;
  /** Base de datos de la que habla. */
  base: string;
}

export type AvisoTraslado = Comun &
  (
    | {
        /** Lo que dijo la herramienta (mysqldump, mysql, pg_restore): se muestra tal cual. */
        codigo: 'traslado.herramienta';
        detalle: string;
      }
    | {
        /** Objetos que el volcado no trajo bien y se volvieron a crear desde el origen. */
        codigo: 'traslado.recreados';
        objetos: ObjetoAviso[];
        total: number;
        origen: string;
        destino: string;
      }
    | {
        codigo: 'traslado.objeto_no_trasladado';
        objeto: ObjetoAviso;
        origen: string;
        destino: string;
        /** Sentencia para leer su definición en el origen. */
        sql: string;
      }
    | {
        codigo: 'traslado.usuario_no_copiado';
        usuario: string;
        destino: string;
        /** Sentencias para crearlo a mano (la clave va como `…`). */
        sql: string;
      }
    | {
        /** Objetos a nombre de cuentas (DEFINER) que no existen en el destino. */
        codigo: 'traslado.definidores_sin_cuenta';
        cuentas: string[];
        total: number;
        destino: string;
      }
    | {
        codigo: 'traslado.pg_objetos_no_trasladados';
        objetos: ObjetoAviso[];
        total: number;
        origen: string;
        destino: string;
      }
    | {
        codigo: 'traslado.pg_dueno_no_copiado';
        usuario: string;
        destino: string;
        /** Crear el rol y devolverle la base (conexión de administrador). */
        sql: string;
        /** Lo que se ejecuta ya dentro de la base. */
        sqlEnBase: string;
      }
    | {
        codigo: 'traslado.pg_roles_sin_copiar';
        roles: string[];
        total: number;
        destino: string;
        sql: string;
      }
    | {
        /** No se pudo comparar el destino con el origen ni copiar los usuarios. */
        codigo: 'traslado.sin_comprobar';
        origen: string;
        destino: string;
      }
    | {
        /** Sin la comprobación fina: el volcado trae objetos con DEFINER. */
        codigo: 'traslado.con_definer';
        destino: string;
      }
    | {
        /** Un proyecto sigue conectado a la instancia de origen. */
        codigo: 'traslado.proyecto_en_origen';
        proyecto: string;
        origen: string;
        puertoOrigen: number;
        destino: string;
        puertoDestino: number;
        archivo: '.env' | 'wp-config.php';
      }
  );

export type CodigoAvisoTraslado = AvisoTraslado['codigo'];

/** Todos los códigos: la interfaz tiene que saber escribir cada uno en cada idioma. */
export const CODIGOS_AVISO_TRASLADO = [
  'traslado.herramienta',
  'traslado.recreados',
  'traslado.objeto_no_trasladado',
  'traslado.usuario_no_copiado',
  'traslado.definidores_sin_cuenta',
  'traslado.pg_objetos_no_trasladados',
  'traslado.pg_dueno_no_copiado',
  'traslado.pg_roles_sin_copiar',
  'traslado.sin_comprobar',
  'traslado.con_definer',
  'traslado.proyecto_en_origen',
] as const satisfies readonly CodigoAvisoTraslado[];

// Si se añade un código al tipo y no a la lista, esto deja de compilar.
type Falta = Exclude<CodigoAvisoTraslado, (typeof CODIGOS_AVISO_TRASLADO)[number]>;
const _completo: Falta extends never ? true : never = true;
void _completo;

/** Los primeros nombres de una lista y cuántos hay en total. */
export function acotarLista<T>(todos: readonly T[]): { lista: T[]; total: number } {
  return { lista: todos.slice(0, TOPE_LISTA_AVISO), total: todos.length };
}

/** Aviso con el texto de una herramienta, sin tocar. */
export function avisoHerramienta(base: string, detalle: string): AvisoTraslado {
  return { codigo: 'traslado.herramienta', base, detalle, texto: detalle };
}
