/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22Fr: TextosR22 = {
  auditoria: {
    titulo: 'Audit de sécurité',
    intro:
      "Analyse ce projet local à la recherche de failles de sécurité connues. Il ne fait que lire : il n'exécute rien, ne touche pas à la base de données et ne quitte jamais cet ordinateur.",
    avisoLegal:
      'Uniquement pour vos propres projets, sur cet ordinateur. C’est une aide, pas une garantie : vérifiez chaque résultat.',
    elegir: 'Choisissez un projet',
    sinProyectos: 'Aucun projet pour l’instant.',
    opcionSondas: 'Tester aussi le site en cours',
    opcionSondasAyuda:
      'Demande des pages au site local (lecture seule) pour repérer les fichiers sensibles visibles, les en-têtes, les cookies et la façon dont il répond à des entrées avec « <> » ou des guillemets. Le projet doit être démarré.',
    opcionCapturas: 'Enregistrer une capture de preuve',
    opcionCapturasAyuda:
      'Enregistre une image de la page d’accueil du site pour le rapport. Vous pourrez la supprimer ensuite.',
    auditar: 'Auditer',
    auditando: 'Audit en cours…',
    cancelar: 'Annuler',
    faseCodigo: 'Analyse du code…',
    faseSondas: 'Test du site…',
    faseCapturas: 'Enregistrement de la capture…',
    sinHallazgos: 'Aucun problème connu trouvé.',
    sinHallazgosNota:
      'Ce n’est pas une garantie de sécurité : cela couvre les problèmes les plus courants.',
    estadoSinProyecto: 'Impossible de lire le projet.',
    estadoNoAbre: 'Le site n’a pas répondu ; seul le code a été analysé.',
    archivosMirados: 'fichiers analysés',
    conSondas: 'Le site en cours a été testé.',
    donde: 'Où',
    evidencia: 'Ce qui a été vu',
    comoArreglar: 'Comment corriger',
    casos: 'cas',
    caso: 'cas',
    copiarInforme: 'Copier le rapport',
    guardarInforme: 'Enregistrer le rapport',
    informeCopiado: 'Rapport copié.',
    evidenciaTitulo: 'Preuve',
    personalizadosTitulo: 'Audits propres au projet',
    arregloLabel: 'Comment corriger',
    borrarCapturas: 'Supprimer les captures',
    capturasBorradas: 'Captures supprimées.',
    resumenTitulo: 'Résultat',
    ultima: 'Dernier audit',
    verInforme: 'Voir le rapport',
    noLocalAviso:
      'Le site n’est audité que s’il est local (localhost ou un domaine .test/.localhost).',
    niveles: {
      critico: 'Critique',
      alto: 'Élevé',
      medio: 'Moyen',
      bajo: 'Faible',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'Injection SQL',
        texto:
          'Une requête est construite en collant des données venues de l’extérieur. On pourrait lire ou effacer la base. Utilisez des requêtes préparées avec paramètres (? ou :nom), ne collez jamais de texte.',
      },
      inyeccion_comandos: {
        titulo: 'Injection de commandes',
        texto:
          'Quelque chose est exécuté sur le système avec des données externes. Des commandes pourraient être lancées sur votre machine. Évitez d’appeler le système avec des données utilisateur ; sinon, validez et échappez strictement.',
      },
      secreto_en_codigo: {
        titulo: 'Secret dans le code',
        texto:
          'Une clé, un jeton ou un mot de passe est écrit dans le code. Quiconque voit le code l’a. Déplacez-le dans un .env ou le coffre à secrets et changez-le s’il a fuité.',
      },
      env_versionado: {
        titulo: '.env dans le dépôt',
        texto:
          'Le .env n’est pas dans .gitignore : ses secrets pourraient être envoyés au dépôt. Ajoutez-le à .gitignore et changez toute clé déjà envoyée.',
      },
      depuracion_activa: {
        titulo: 'Mode débogage activé',
        texto:
          'Le mode débogage montre à tous les erreurs, chemins et données internes. Désactivez-le en production (APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: 'Sortie non échappée (XSS)',
        texto:
          'Des données externes sont affichées sur la page sans être échappées. Des scripts pourraient être injectés. Échappez toujours la sortie (htmlspecialchars, modèles à auto-échappement ; évitez v-html ou innerHTML avec des données utilisateur).',
      },
      clave_insegura: {
        titulo: 'Clé d’application non sûre',
        texto:
          'La clé de l’application est vide ou celle d’exemple. Générez votre propre clé aléatoire (par ex. php artisan key:generate).',
      },
      credencial_debil: {
        titulo: 'Identifiant faible',
        texto:
          'Il y a un mot de passe vide ou très courant (root, admin…). Mettez un mot de passe fort et unique.',
      },
      cors_abierto: {
        titulo: 'CORS ouvert à tous',
        texto:
          'L’accès est autorisé depuis n’importe quelle origine (Access-Control-Allow-Origin: *). Limitez-le aux origines vraiment nécessaires.',
      },
      archivo_expuesto: {
        titulo: 'Fichier sensible visible',
        texto:
          'Un fichier privé peut être téléchargé depuis le web (.env, .git, sauvegardes .sql…). Bloquez-le sur le serveur ou sortez-le du dossier public.',
      },
      xss_reflejado: {
        titulo: 'XSS réfléchi',
        texto:
          'Le site a renvoyé une marque « <> » sans l’échapper : il est vulnérable aux scripts injectés via l’adresse. Échappez la sortie.',
      },
      sql_error: {
        titulo: 'Erreur SQL exposée',
        texto:
          'En ajoutant un guillemet à un paramètre, le site a renvoyé une erreur de base : injection SQL possible. Utilisez des requêtes préparées et n’affichez pas les erreurs.',
      },
      sin_cabeceras: {
        titulo: 'En-têtes de sécurité manquants',
        texto:
          'Le site n’envoie pas les en-têtes qui protègent le navigateur (X-Content-Type-Options, X-Frame-Options ou CSP, Referrer-Policy…). Ajoutez-les sur le serveur.',
      },
      cookie_insegura: {
        titulo: 'Cookie non sécurisé',
        texto:
          'Un cookie n’a pas HttpOnly, Secure ou SameSite, il est donc plus facile à voler ou détourner. Ajoutez ces attributs.',
      },
      listado_directorios: {
        titulo: 'Listage des dossiers ouvert',
        texto:
          'Le serveur affiche le contenu d’un dossier (Index of /). Désactivez le listage des répertoires.',
      },
      revela_version: {
        titulo: 'Version du serveur visible',
        texto:
          'Le serveur indique sa version exacte (Server, X-Powered-By), ce qui aide un attaquant. Masquez-la.',
      },
    },
  },
};
