import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (en). Misma forma que `es.ts`. */
export const trasladoEn: TextosTraslado = {
  tipos: {
    tabla: 'table',
    vista: 'view',
    vista_materializada: 'materialized view',
    secuencia: 'sequence',
    indice: 'index',
    funcion: 'function',
    procedimiento: 'procedure',
    disparador: 'trigger',
    evento: 'event',
    tipo: 'type',
    restriccion: 'constraint',
    esquema: 'schema',
    extension: 'extension',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre} on {tabla}',
  separador: ', ',
  yMas: {
    one: '{lista} and {n} more',
    few: '{lista} and {n} more',
    many: '{lista} and {n} more',
    other: '{lista} and {n} more',
  } satisfies FormasPlural,
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      uno: 'The dump did not bring {lista} over correctly: it was created again on {destino} from {origen}. Nothing needs to be done.',
      varios:
        'The dump did not bring {lista} over correctly: they were created again on {destino} from {origen}. Nothing needs to be done.',
    },
    'traslado.objeto_no_trasladado':
      'Could not move {objeto}: it is still on {origen}, which was not touched. To recover it, run {sql} there and run the result in this database on {destino}.',
    'traslado.usuario_no_copiado':
      'The user {usuario} could not be copied to {destino}. Create it there with the same password and grant its privileges: {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: 'There are views, routines, triggers or events defined as {lista}, which does not exist on {destino}: they will fail when used. Create that account there or recreate those objects with a different DEFINER.',
      varios:
        'There are views, routines, triggers or events defined as {lista}, which do not exist on {destino}: they will fail when used. Create those accounts there or recreate those objects with a different DEFINER.',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: 'Not moved: {lista}. It is still on {origen}, which was not touched: to recover it, back up the database there and restore it on {destino}, or create what is missing by hand.',
      varios:
        'Not moved: {lista}. They are still on {origen}, which was not touched: to recover them, back up the database there and restore it on {destino}, or create what is missing by hand.',
    },
    'traslado.pg_dueno_no_copiado':
      'The user {usuario}, owner of the database, could not be copied to {destino}: the project that uses it will not be able to connect. Create it there with the same password and give the database back to it: {sql} Then, inside the database: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: 'The database was also used by the user {lista}, which does not exist on {destino}: only the owner of each database is copied. To let it connect again, create it there with its password ({sql}) and grant its privileges again with GRANT.',
      varios:
        'The database was also used by the users {lista}, which do not exist on {destino}: only the owner of each database is copied. To let them connect again, create them there with their passwords ({sql}) and grant their privileges again with GRANT.',
    },
    'traslado.sin_comprobar':
      'Could not check that the database arrived complete or copy its users to {destino}. In MySQL and MariaDB its routines, triggers and events were not copied either: they are still on {origen}, which was not touched. Compare its tables, views and routines with those on {origen}, which was not touched, and create on {destino} the user the project uses.',
    'traslado.con_definer':
      'It has views, routines or triggers with DEFINER, and users are not copied to {destino}: create them there or change the DEFINER.',
    'traslado.proyecto_en_origen':
      'The project {proyecto} is still connected to {origen} (port {puertoOrigen}), which was not touched. To make it use {destino}, change its database port to {puertoDestino} in its {archivo}: the database name, the user and the password are the same.',
  },
  env: {
    titulo: 'Projects still on the previous instance',
    ayuda:
      'Their database was copied to {destino} correctly, but their configuration still points to {origen}, which was not touched. You can point them to the new instance from here: you will see what changes before anything is written.',
    detalle: 'Database {base} · port {puertoOrigen} → {puertoDestino}',
    apuntar: 'Point to {destino}',
    leyendo: "Reading the project's .env…",
    escribiendo: 'Writing the .env…',
    archivo: 'File that changes:',
    linea: 'Line {n}',
    antes: 'Before',
    despues: 'After',
    nota: 'Only those lines change; the rest of the file stays exactly the same. Before writing, a copy of the current .env is saved in the WolfCore Dev data folder.',
    confirmar: 'Write the change',
    hecho: {
      one: '{proyecto} now points to {destino}: {n} line of its .env was changed.',
      few: '{proyecto} now points to {destino}: {n} lines of its .env were changed.',
      many: '{proyecto} now points to {destino}: {n} lines of its .env were changed.',
      other: '{proyecto} now points to {destino}: {n} lines of its .env were changed.',
    } satisfies FormasPlural,
    copiaGuardada: 'A copy of the previous .env was saved.',
    cacheLaravel:
      "This project has Laravel's configuration cached (bootstrap/cache/config.php): the change has no effect until you run this command in the project folder. WolfCore Dev does not run it for you.",
    falloTitulo: 'Could not change the .env',
    falloQueHacer:
      "The file was not modified. You can retry or change the port by hand in the project's .env.",
    herramienta: 'Database version change',
    manualTitulo: 'This one has to be changed by hand',
    manualPasos:
      'To make it use {destino}, open {archivo} and set the database port to {puertoDestino} (for example: {ejemplo}). The database name, the user and the password are the same.',
    motivos: {
      no_confiado:
        'The project is not marked as trusted, so WolfCore Dev does not modify its files. Trust it to make the change from here, or make it by hand.',
      wp_config:
        'This project keeps its connection in wp-config.php, a file WolfCore Dev does not modify.',
      sin_env: 'This project has no .env file.',
      env_local:
        'The database server is declared in .env.local, which overrides .env. WolfCore Dev does not modify that file.',
      no_normal:
        "This project's .env is a link or is outside its folder, and WolfCore Dev does not write through links.",
      no_legible: 'The .env is too large or uses an encoding that cannot be edited safely.',
      sin_puerto:
        "The .env does not declare the database port (it uses the engine's default), so there is no line to change.",
      valor_distinto:
        'The port declared in the .env is not the one of {origen} ({puertoOrigen}); you may have changed it already.',
    },
  },
};
