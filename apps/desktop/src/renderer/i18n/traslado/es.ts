import type { FormasPlural } from '../../utilidades/plurales';

/**
 * Textos del cambio de versión de un motor de base de datos (instancia nueva con los datos de
 * otra), en español (forma de referencia): los avisos propios del traslado, que el núcleo manda
 * como dato (`AvisoTraslado`: código + datos), y la acción de apuntar el `.env` de un proyecto a
 * la instancia nueva. Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo
 * incorpora en `traslado`.
 *
 * Las marcas `{así}` se rellenan en `utilidades/avisosTraslado.ts`. Las sentencias SQL llegan en
 * `{sql}` y `{sqlEnBase}` y nunca se traducen. Las frases que dependen de una cantidad llevan las
 * cuatro formas de `Intl.PluralRules`; las que el idioma no usa repiten `other`.
 */
export const trasladoEs = {
  /** Nombre de cada tipo de objeto, como va delante de su nombre en una lista. */
  tipos: {
    tabla: 'la tabla',
    vista: 'la vista',
    vista_materializada: 'la vista materializada',
    secuencia: 'la secuencia',
    indice: 'el índice',
    funcion: 'la función',
    procedimiento: 'el procedimiento',
    disparador: 'el disparador',
    evento: 'el evento',
    tipo: 'el tipo',
    restriccion: 'la restricción',
    esquema: 'el esquema',
    extension: 'la extensión',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre} en {tabla}',
  separador: ', ',
  /** Una lista cortada: `{n}` es lo que no se nombra. */
  yMas: {
    one: '{lista} y {n} más',
    few: '{lista} y {n} más',
    many: '{lista} y {n} más',
    other: '{lista} y {n} más',
  } satisfies FormasPlural,
  /** Cada aviso va precedido de la base de la que habla. */
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      one: 'El volcado no trajo bien {lista}: se creó de nuevo en {destino} a partir de {origen}. No hay que hacer nada.',
      few: 'El volcado no trajo bien {lista}: se crearon de nuevo en {destino} a partir de {origen}. No hay que hacer nada.',
      many: 'El volcado no trajo bien {lista}: se crearon de nuevo en {destino} a partir de {origen}. No hay que hacer nada.',
      other:
        'El volcado no trajo bien {lista}: se crearon de nuevo en {destino} a partir de {origen}. No hay que hacer nada.',
    } satisfies FormasPlural,
    'traslado.objeto_no_trasladado':
      'No se pudo trasladar {objeto}: sigue en {origen}, que no se tocó. Para recuperarlo, ejecute allí {sql} y ejecute el resultado en esta base de {destino}.',
    'traslado.usuario_no_copiado':
      'El usuario {usuario} no se pudo copiar a {destino}. Créelo allí con la misma clave y dele sus permisos: {sql}',
    'traslado.definidores_sin_cuenta': {
      one: 'Hay vistas, rutinas, disparadores o eventos a nombre de {lista}, que no existe en {destino}: fallarán al usarse. Cree allí esa cuenta o vuelva a crear esos objetos con otro DEFINER.',
      few: 'Hay vistas, rutinas, disparadores o eventos a nombre de {lista}, que no existen en {destino}: fallarán al usarse. Cree allí esas cuentas o vuelva a crear esos objetos con otro DEFINER.',
      many: 'Hay vistas, rutinas, disparadores o eventos a nombre de {lista}, que no existen en {destino}: fallarán al usarse. Cree allí esas cuentas o vuelva a crear esos objetos con otro DEFINER.',
      other:
        'Hay vistas, rutinas, disparadores o eventos a nombre de {lista}, que no existen en {destino}: fallarán al usarse. Cree allí esas cuentas o vuelva a crear esos objetos con otro DEFINER.',
    } satisfies FormasPlural,
    'traslado.pg_objetos_no_trasladados': {
      one: 'No se trasladó {lista}. Sigue en {origen}, que no se tocó: para recuperarlo, respalde allí la base y restáurela en {destino}, o cree a mano lo que falta.',
      few: 'No se trasladaron {lista}. Siguen en {origen}, que no se tocó: para recuperarlos, respalde allí la base y restáurela en {destino}, o cree a mano lo que falta.',
      many: 'No se trasladaron {lista}. Siguen en {origen}, que no se tocó: para recuperarlos, respalde allí la base y restáurela en {destino}, o cree a mano lo que falta.',
      other:
        'No se trasladaron {lista}. Siguen en {origen}, que no se tocó: para recuperarlos, respalde allí la base y restáurela en {destino}, o cree a mano lo que falta.',
    } satisfies FormasPlural,
    'traslado.pg_dueno_no_copiado':
      'El usuario {usuario}, dueño de la base, no se pudo copiar a {destino}: el proyecto que lo use no podrá entrar. Créelo allí con la misma clave y devuélvale la base: {sql} Después, dentro de la base: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      one: 'La base la usaba también el usuario {lista}, que no existe en {destino}: solo se copia el dueño de cada base. Para que vuelva a entrar, créelo allí con su clave ({sql}) y dele de nuevo sus permisos con GRANT.',
      few: 'La base la usaban también los usuarios {lista}, que no existen en {destino}: solo se copia el dueño de cada base. Para que vuelvan a entrar, créelos allí con su clave ({sql}) y deles de nuevo sus permisos con GRANT.',
      many: 'La base la usaban también los usuarios {lista}, que no existen en {destino}: solo se copia el dueño de cada base. Para que vuelvan a entrar, créelos allí con su clave ({sql}) y deles de nuevo sus permisos con GRANT.',
      other:
        'La base la usaban también los usuarios {lista}, que no existen en {destino}: solo se copia el dueño de cada base. Para que vuelvan a entrar, créelos allí con su clave ({sql}) y deles de nuevo sus permisos con GRANT.',
    } satisfies FormasPlural,
    'traslado.sin_comprobar':
      'No se pudo comprobar que la base llegó completa ni copiar sus usuarios a {destino}. Compare sus tablas, vistas y rutinas con las de {origen}, que no se tocó, y cree en {destino} el usuario que use el proyecto.',
    'traslado.con_definer':
      'Tiene vistas, rutinas o disparadores con DEFINER, y los usuarios no se copian a {destino}: créelos allí o cambie el DEFINER.',
    'traslado.proyecto_en_origen':
      'El proyecto {proyecto} sigue conectado a {origen} (puerto {puertoOrigen}), que no se tocó. Para que use {destino}, cambie el puerto de su base de datos a {puertoDestino} en su {archivo}: el nombre de la base, el usuario y la clave son los mismos.',
  },
  /** Apuntar el `.env` de un proyecto a la instancia nueva. */
  env: {
    titulo: 'Proyectos que siguen en la instancia anterior',
    ayuda:
      'Su base se copió bien a {destino}, pero su configuración todavía apunta a {origen}, que no se tocó. Puede apuntarlos a la instancia nueva desde aquí: antes de escribir verá qué cambia.',
    detalle: 'Base {base} · puerto {puertoOrigen} → {puertoDestino}',
    apuntar: 'Apuntar a {destino}',
    leyendo: 'Leyendo el .env del proyecto…',
    escribiendo: 'Escribiendo el .env…',
    archivo: 'Archivo que cambia:',
    linea: 'Línea {n}',
    antes: 'Antes',
    despues: 'Después',
    nota: 'Solo cambian esas líneas; el resto del archivo queda exactamente igual. Antes de escribir se guarda una copia del .env actual en la carpeta de datos de WolfCore Dev.',
    confirmar: 'Escribir el cambio',
    hecho: {
      one: '{proyecto} ya apunta a {destino}: se cambió {n} línea de su .env.',
      few: '{proyecto} ya apunta a {destino}: se cambiaron {n} líneas de su .env.',
      many: '{proyecto} ya apunta a {destino}: se cambiaron {n} líneas de su .env.',
      other: '{proyecto} ya apunta a {destino}: se cambiaron {n} líneas de su .env.',
    } satisfies FormasPlural,
    copiaGuardada: 'Se guardó una copia del .env anterior.',
    cacheLaravel:
      'Este proyecto tiene la configuración de Laravel en caché (bootstrap/cache/config.php): el cambio no se nota hasta que ejecute este comando en la carpeta del proyecto. WolfCore Dev no lo ejecuta por usted.',
    falloTitulo: 'No se pudo cambiar el .env',
    falloQueHacer:
      'El archivo no se modificó. Puede reintentarlo o cambiar el puerto a mano en el .env del proyecto.',
    herramienta: 'Cambio de versión de una base de datos',
    manualTitulo: 'Este hay que cambiarlo a mano',
    manualPasos:
      'Para que use {destino}, abra {archivo} y deje el puerto de la base de datos en {puertoDestino} (por ejemplo: {ejemplo}). El nombre de la base, el usuario y la clave son los mismos.',
    motivos: {
      no_confiado:
        'El proyecto no está marcado como de confianza, así que WolfCore Dev no modifica sus archivos. Marque «Confío en este repositorio» en el proyecto y vuelva a intentarlo, o haga el cambio a mano.',
      wp_config:
        'Este proyecto guarda su conexión en wp-config.php, un archivo que WolfCore Dev no modifica.',
      sin_env: 'Este proyecto no tiene un archivo .env.',
      env_local:
        'El servidor de la base está declarado en .env.local, que manda sobre .env. WolfCore Dev no modifica ese archivo.',
      no_normal:
        'El .env de este proyecto es un enlace o está fuera de su carpeta, y WolfCore Dev no escribe a través de enlaces.',
      no_legible:
        'El .env es demasiado grande o está en una codificación que no se puede editar sin riesgo.',
      sin_puerto:
        'El .env no declara el puerto de la base de datos (usa el que trae el motor por omisión), así que no hay una línea que cambiar.',
      valor_distinto:
        'El puerto que declara el .env no es el de {origen} ({puertoOrigen}); puede que ya lo haya cambiado.',
    },
  },
};

export type TextosTraslado = typeof trasladoEs;
