import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (fr). Misma forma que `es.ts`. */
export const trasladoFr: TextosTraslado = {
  tipos: {
    tabla: 'table',
    vista: 'vue',
    vista_materializada: 'vue matérialisée',
    secuencia: 'séquence',
    indice: 'index',
    funcion: 'fonction',
    procedimiento: 'procédure',
    disparador: 'déclencheur',
    evento: 'événement',
    tipo: 'type',
    restriccion: 'contrainte',
    esquema: 'schéma',
    extension: 'extension',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre} sur {tabla}',
  separador: ', ',
  yMas: {
    one: '{lista} et {n} de plus',
    few: '{lista} et {n} de plus',
    many: '{lista} et {n} de plus',
    other: '{lista} et {n} de plus',
  } satisfies FormasPlural,
  conBase: '{base} : {texto}',
  avisos: {
    'traslado.recreados': {
      uno: 'Le dump n’a pas correctement transféré cet objet ({lista}) : il a été recréé sur {destino} à partir de {origen}. Il n’y a rien à faire.',
      varios:
        'Le dump n’a pas correctement transféré ces objets ({lista}) : ils ont été recréés sur {destino} à partir de {origen}. Il n’y a rien à faire.',
    },
    'traslado.objeto_no_trasladado':
      'Impossible de transférer {objeto} : il est toujours sur {origen}, qui n’a pas été modifiée. Pour le récupérer, exécutez-y {sql} puis exécutez le résultat dans cette base sur {destino}.',
    'traslado.usuario_no_copiado':
      'L’utilisateur {usuario} n’a pas pu être copié vers {destino}. Créez-le là-bas avec le même mot de passe et accordez-lui ses privilèges : {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: 'Des vues, routines, déclencheurs ou événements sont définis au nom de {lista}, qui n’existe pas sur {destino} : ils échoueront à l’utilisation. Créez ce compte là-bas ou recréez ces objets avec un autre DEFINER.',
      varios:
        'Des vues, routines, déclencheurs ou événements sont définis au nom de {lista}, qui n’existent pas sur {destino} : ils échoueront à l’utilisation. Créez ces comptes là-bas ou recréez ces objets avec un autre DEFINER.',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: 'Non transféré : {lista}. Il est toujours sur {origen}, qui n’a pas été modifiée : pour le récupérer, sauvegardez-y la base et restaurez-la sur {destino}, ou créez à la main ce qui manque.',
      varios:
        'Non transférés : {lista}. Ils sont toujours sur {origen}, qui n’a pas été modifiée : pour les récupérer, sauvegardez-y la base et restaurez-la sur {destino}, ou créez à la main ce qui manque.',
    },
    'traslado.pg_dueno_no_copiado':
      'L’utilisateur {usuario}, propriétaire de la base, n’a pas pu être copié vers {destino} : le projet qui l’utilise ne pourra pas se connecter. Créez-le là-bas avec le même mot de passe et rendez-lui la base : {sql} Ensuite, dans la base : {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: 'La base était aussi utilisée par l’utilisateur {lista}, qui n’existe pas sur {destino} : seul le propriétaire de chaque base est copié. Pour qu’il puisse se reconnecter, créez-le là-bas avec son mot de passe ({sql}) et accordez-lui de nouveau ses privilèges avec GRANT.',
      varios:
        'La base était aussi utilisée par les utilisateurs {lista}, qui n’existent pas sur {destino} : seul le propriétaire de chaque base est copié. Pour qu’ils puissent se reconnecter, créez-les là-bas avec leur mot de passe ({sql}) et accordez-leur de nouveau leurs privilèges avec GRANT.',
    },
    'traslado.sin_comprobar':
      'Impossible de vérifier que la base est arrivée complète ni de copier ses utilisateurs vers {destino}. Avec MySQL et MariaDB, ses routines, déclencheurs et événements n’ont pas non plus été copiés : ils restent sur {origen}, qui n’a pas été modifiée. Comparez ses tables, vues et routines avec celles de {origen}, qui n’a pas été modifiée, et créez sur {destino} l’utilisateur dont le projet se sert.',
    'traslado.con_definer':
      'Elle contient des vues, routines ou déclencheurs avec DEFINER, et les utilisateurs ne sont pas copiés vers {destino} : créez-les là-bas ou changez le DEFINER.',
    'traslado.proyecto_en_origen':
      'Le projet {proyecto} est toujours connecté à {origen} (port {puertoOrigen}), qui n’a pas été modifiée. Pour qu’il utilise {destino}, changez le port de sa base de données en {puertoDestino} dans son {archivo} : le nom de la base, l’utilisateur et le mot de passe sont les mêmes.',
  },
  env: {
    titulo: 'Projets encore sur l’instance précédente',
    ayuda:
      'Leur base a bien été copiée vers {destino}, mais leur configuration pointe encore vers {origen}, qui n’a pas été modifiée. Vous pouvez les faire pointer vers la nouvelle instance d’ici : avant toute écriture, vous verrez ce qui change.',
    detalle: 'Base {base} · port {puertoOrigen} → {puertoDestino}',
    apuntar: 'Pointer vers {destino}',
    leyendo: 'Lecture du .env du projet…',
    escribiendo: 'Écriture du .env…',
    archivo: 'Fichier modifié :',
    linea: 'Ligne {n}',
    antes: 'Avant',
    despues: 'Après',
    nota: 'Seules ces lignes changent ; le reste du fichier reste strictement identique. Avant l’écriture, une copie du .env actuel est enregistrée dans le dossier de données de WolfCore Dev.',
    confirmar: 'Écrire la modification',
    hecho: {
      one: '{proyecto} pointe maintenant vers {destino} : {n} ligne de son .env a été modifiée.',
      few: '{proyecto} pointe maintenant vers {destino} : {n} lignes de son .env ont été modifiées.',
      many: '{proyecto} pointe maintenant vers {destino} : {n} lignes de son .env ont été modifiées.',
      other:
        '{proyecto} pointe maintenant vers {destino} : {n} lignes de son .env ont été modifiées.',
    } satisfies FormasPlural,
    copiaGuardada: 'Une copie du .env précédent a été enregistrée.',
    cacheLaravel:
      'Ce projet a la configuration de Laravel en cache (bootstrap/cache/config.php) : la modification n’aura d’effet qu’après avoir exécuté cette commande dans le dossier du projet. WolfCore Dev ne l’exécute pas à votre place.',
    falloTitulo: 'Impossible de modifier le .env',
    falloQueHacer:
      'Le fichier n’a pas été modifié. Vous pouvez réessayer ou changer le port à la main dans le .env du projet.',
    herramienta: 'Changement de version d’une base de données',
    manualTitulo: 'Celui-ci doit être modifié à la main',
    manualPasos:
      'Pour qu’il utilise {destino}, ouvrez {archivo} et réglez le port de la base de données sur {puertoDestino} (par exemple : {ejemplo}). Le nom de la base, l’utilisateur et le mot de passe sont les mêmes.',
    motivos: {
      no_confiado:
        'Le projet n’est pas marqué comme étant de confiance, donc WolfCore Dev ne modifie pas ses fichiers. Faites-lui confiance pour effectuer la modification d’ici, ou faites-la à la main.',
      wp_config:
        'Ce projet conserve sa connexion dans wp-config.php, un fichier que WolfCore Dev ne modifie pas.',
      sin_env: 'Ce projet n’a pas de fichier .env.',
      env_local:
        'Le serveur de la base est déclaré dans .env.local, qui a priorité sur .env. WolfCore Dev ne modifie pas ce fichier.',
      no_normal:
        'Le .env de ce projet est un lien ou se trouve hors de son dossier, et WolfCore Dev n’écrit pas à travers des liens.',
      no_legible:
        'Le .env est trop volumineux ou utilise un encodage qui ne peut pas être modifié sans risque.',
      sin_puerto:
        'Le .env ne déclare pas le port de la base de données (il utilise celui par défaut du moteur) : il n’y a donc aucune ligne à modifier.',
      valor_distinto:
        'Le port déclaré dans le .env n’est pas celui de {origen} ({puertoOrigen}) ; vous l’avez peut-être déjà changé.',
    },
  },
};
