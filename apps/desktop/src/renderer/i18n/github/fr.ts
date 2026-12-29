/** Textos del repositorio y de GitHub (P5) en francés; misma forma que es.ts. */
const plural = (n: number, uno: string, varios: string): string => `${n} ${n < 2 ? uno : varios}`;

export const githubFr = {
  codigos: {
    'git.destino_invalido':
      'Le dépôt distant a changé depuis la vérification : vérifiez à nouveau avant de récupérer les modifications.',
    'git.sin_seguir_pisados':
      'Des fichiers non suivis seraient écrasés par la mise à jour : déplacez-les ou supprimez-les avant de récupérer les modifications. Rien n’a été modifié.',
    'git.subir_fallo': 'Envoi impossible : {detalle}',
    'agente.ruta': 'Ce chemin n’est pas valide dans le projet : {ruta}',
    'agente.secreto': '« {ruta} » contient des clés : l’IA ne le lit pas et ne le modifie pas.',
    'agente.grande': '« {ruta} » est trop volumineux pour être modifié avec l’IA.',
    'agente.binario': '« {ruta} » n’est pas un fichier texte UTF-8 et reste tel quel.',
    'agente.no_existe': '« {ruta} » est introuvable dans le projet.',
    'agente.no_se_pudo_escribir':
      'Impossible d’écrire « {ruta} ». Vérifiez qu’il n’est pas ouvert ailleurs et que vous avez les droits.',
    'agente.sesion_no_existe': 'Cette conversation n’existe plus. Commencez-en une nouvelle.',
    'agente.cambio_fuera':
      '« {ruta} » a changé ailleurs : rien n’a été écrasé. Redemandez la modification.',
    'agente.peticion_vacia': 'Écrivez ce que vous voulez changer.',
    'agente.ocupado':
      'Une modification est déjà en cours dans ce projet. Attendez la fin ou arrêtez-la.',
    'agente.proyecto_grande':
      'Le projet est trop volumineux pour être copié. Utilisez un modèle d’IA au lieu de l’abonnement.',
    'agente.asistente_cuota':
      '{agente} indique que l’usage de votre abonnement est épuisé. Attendez le renouvellement ou choisissez-en un autre.',
    'agente.asistente_sesion':
      '{agente} demande une connexion. Ouvrez-le une fois dans IA › Agents, connectez-vous et revenez.',
    'agente.asistente_fallo':
      '{agente} n’a pas pu terminer. Vérifiez qu’il s’ouvre bien dans IA › Agents et réessayez.',
    'git.ruta_sin_cambios': 'Ce fichier n’a plus de modifications : actualisez la liste.',
    'git.deshacer_sin_confirmar': 'Confirmez avant d’annuler les modifications.',
    'git.deshacer_sin_commits':
      'Il n’y a encore aucun commit vers lequel revenir : enregistrez d’abord un commit.',
    'git.deshacer_fallo': 'Impossible d’annuler les modifications : {detalle}',
    'git.nada_que_recuperar': 'Il n’y a rien d’annulé à récupérer.',
    'git.recuperar_fallo': 'Impossible de récupérer l’annulé (la copie reste gardée) : {detalle}',
    'github.repo_invalido':
      'Saisissez le dépôt sous la forme propriétaire/nom ou collez son adresse github.com.',
    'github.limite':
      "GitHub demande d'attendre un peu avant de continuer. Réessayez dans quelques minutes.",
    'github.repo_no_encontrado':
      'GitHub ne trouve pas ce dépôt : vérifiez le nom ou si votre compte peut le voir.',
    'github.sin_permiso': 'GitHub ne permet pas à votre compte de faire cela dans ce dépôt.',
    'github.sin_respuesta':
      "GitHub n'a pas répondu. Vérifiez votre connexion internet et réessayez.",
    'github.demasiados_repos':
      "Vous suivez déjà {maximo} dépôts, le maximum : cessez d'abord d'en suivre un.",
    'github.respuesta_invalida':
      'Rédigez la réponse avant de la publier (20 000 caractères au maximum).',
    'github.confirmar_respuesta': 'Confirmez que vous voulez publier la réponse sur GitHub.',
    'github.gh_no_instalado': 'GitHub CLI (gh) n’est pas installé : installez-le d’abord.',
    'github.sesion_en_curso': 'Une connexion à GitHub est déjà en cours.',
    'github.sesion_fallo': 'La connexion à GitHub n’a pas pu aboutir. Veuillez réessayer.',
    'github.sesion_caducada': 'Le code a expiré avant d’être autorisé. Demandez-en un nouveau.',
    'github.sin_sesion': 'Connectez-vous d’abord à GitHub.',
    'github.cerrar_sesion_fallo': 'La déconnexion de GitHub a échoué.',
    'github.url_no_permitida': 'Seules les adresses https://github.com sont ouvertes.',
    'github.hilo_invalido': 'La notification GitHub n’est pas valide.',
    'github.marcar_fallo': 'Impossible de la marquer comme lue sur GitHub.',
    'github.nombre_invalido':
      'Le nom du dépôt ne peut contenir que des lettres, des chiffres, « . », « - » et « _ ».',
    'github.ya_tiene_remoto':
      'Le projet a déjà un dépôt distant : il n’est pas nécessaire de le publier.',
    'github.dentro_de_otro_repo':
      'Le dossier se trouve dans un autre dépôt git : publiez-le depuis le dossier principal.',
    'github.remoto_no_vacio':
      'Le dépôt {nombre} existe déjà et n’est pas vide : rien n’a été envoyé. Choisissez un autre nom.',
    'github.publicar_bloqueado':
      '{cantidad} fichiers ou données sensibles ont été trouvés : rien n’a été envoyé.',
    'github.demasiados_archivos':
      'Il y a plus de {maximo} fichiers : vérifiez le .gitignore (node_modules ou vendor manquent-ils ?).',
    'github.sin_archivos': 'Choisissez au moins un fichier à envoyer.',
    'github.archivo_no_permitido':
      'L’un des fichiers choisis ne peut plus être envoyé : vérifiez à nouveau.',
    'github.sin_identidad':
      'Git ne sait pas qui signe les commits : configurez votre nom et votre e-mail dans git (user.name et user.email).',
    'github.confirmar_publico':
      'Confirmez que tout le monde pourra voir le code avant de le publier en accès public.',
    'github.publicar_fallo':
      'La publication sur GitHub a échoué. Vérifiez votre connexion et réessayez ; rien n’a été forcé.',
    'github.publicar_en_curso': 'Une publication est déjà en cours.',
  },
  tipoAviso: 'Activité GitHub (PR, commentaires, issues et revues)',
  ui: {
    conexion: {
      iniciarSesion: 'Se connecter à GitHub',
      cerrarSesion: 'Se déconnecter',
      conectadoComo: (usuario: string) => `Connecté en tant que @${usuario}`,
      preparando: 'Préparation de la connexion…',
      codigoTitulo: 'Saisissez ce code sur GitHub',
      copiarYAbrir: 'Copier le code et ouvrir GitHub',
      codigoCopiado: 'Code copié. Collez-le sur la page de GitHub.',
      codigoAyuda:
        'github.com/login/device va s’ouvrir. Connectez-vous comme vous le souhaitez (mot de passe, Google, clé d’accès ou vérification en deux étapes) et collez le code. Cette fenêtre se mettra à jour toute seule.',
      vence: (hora: string) => `Le code expire à ${hora}.`,
      esperando: 'En attente de votre autorisation sur GitHub…',
      permisos: (lista: string) =>
        `Autorisations demandées par GitHub CLI : ${lista}. Le token reste dans le magasin d’identifiants du système ; WolfCore Dev ne le voit jamais.`,
      cancelado: 'Connexion annulée.',
      conectado: (usuario: string) => `Terminé : connecté en tant que @${usuario}.`,
      cerrarTitulo: 'Se déconnecter de GitHub ?',
      cerrarTexto:
        'GitHub CLI oubliera votre session sur cet ordinateur. Vous pourrez vous reconnecter quand vous le voudrez.',
      sesionCerrada: 'Session GitHub fermée.',
      alternativaToken:
        'Si vous préférez ne pas utiliser GitHub CLI, vous pouvez enregistrer un token (il est stocké chiffré).',
    },
    repositorio: {
      boton: 'Voir le dépôt',
      titulo: (nombre: string) => `Dépôt de ${nombre}`,
      pestanaGrafo: 'Branches et historique',
      pestanaCambios: 'Modifications',
      actualizar: 'Actualiser',
      cargando: 'Lecture du dépôt…',
      sinCommits: 'Il n’y a pas encore de commits dans ce dépôt.',
      truncado: (n: number) => `Affichage des ${n} derniers commits.`,
      diagrama: 'Diagramme des branches',
      leyenda: {
        head: 'HEAD (où vous êtes)',
        local: 'Branche locale',
        remota: 'Branche distante',
        etiqueta: 'Étiquette',
        fusion: 'Fusion',
      },
      ramasTitulo: 'Branches locales',
      sigueA: (upstream: string) => `suit ${upstream}`,
      sinUpstream: 'sans branche distante',
      porSubir: (n: number) => plural(n, 'commit à envoyer', 'commits à envoyer'),
      porTraer: (n: number) => plural(n, 'commit à récupérer', 'commits à récupérer'),
      desaparecida: 'la branche distante n’existe plus',
      actual: 'actuelle',
      ramasRemotasTitulo: 'Branches uniquement sur le distant',
      soloRemota: 'uniquement sur le distant',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'Aucune modification : tout est enregistré.',
      zonas: {
        conflicto: 'En conflit',
        preparado: 'Préparés pour le commit',
        sinPreparar: 'Non préparés',
        sinSeguir: 'Non suivis (nouveaux)',
      },
      estados: {
        A: 'ajouté',
        M: 'modifié',
        D: 'supprimé',
        R: 'renommé',
        C: 'copié',
        T: 'type modifié',
        '?': 'nouveau',
        U: 'en conflit',
      },
      cambiosTruncados: (n: number) => `Affichage des ${n} premiers fichiers.`,
      elegirArchivo: 'Choisissez un fichier pour voir ses modifications.',
      binario: 'Fichier binaire : impossible de l’afficher.',
      sensible: 'Fichier contenant des identifiants : son contenu n’est pas affiché par sécurité.',
      diffTruncado: 'La modification est très longue : seul le début est affiché.',
      renombradoDesde: (origen: string) => `avant : ${origen}`,
    },
    actualizar: {
      titulo: 'Mettre à jour depuis le dépôt',
      comprobando: 'Vérification du dépôt distant…',
      alDia: (upstream: string) => `Déjà à jour : aucune nouvelle modification sur ${upstream}.`,
      avance: (n: number, upstream: string) =>
        `Il y a ${plural(n, 'nouveau commit', 'nouveaux commits')} sur ${upstream}. Ils seront récupérés en avance rapide (fast-forward), sans toucher à vos fichiers.`,
      yMas: (n: number) => `et ${n} de plus`,
      divergida: (adelante: number, atras: number) =>
        `Votre branche et la branche distante ont des commits différents (${adelante} à vous et ${atras} distants). Impossible d’avancer sans fusionner : résolvez cela avec git. Rien n’a été modifié.`,
      cambiosLocales: (n: number) =>
        `Vous avez ${plural(n, 'fichier', 'fichiers')} avec des modifications non enregistrées. Enregistrez-les (commit) ou abandonnez-les avant de récupérer les modifications. Rien n’a été modifié.`,
      sinUpstream: 'Cette branche ne suit aucune branche distante : il n’y a rien à récupérer.',
      sinRama: 'Le dépôt est sur un commit isolé (sans branche) : il n’y a rien à récupérer.',
      traer: (n: number) => `Récupérer ${plural(n, 'commit', 'commits')}`,
      nota: 'Rien n’est jamais forcé : on n’avance que s’il n’y a pas de conflits.',
    },
    publicar: {
      sugerencia: 'Ce projet n’est pas encore sur GitHub.',
      boton: 'Publier sur GitHub',
      titulo: 'Publier sur GitHub',
      intro:
        'Créez un dépôt GitHub avec ce projet. Avant tout envoi, on vérifie qu’il n’y a pas de mots de passe, de clés ni d’autres données sensibles.',
      conectarPrimero: 'Pour publier, connectez d’abord votre compte GitHub.',
      nombre: 'Nom du dépôt',
      nombreAyuda: 'Lettres, chiffres, « . », « - » et « _ ».',
      visibilidad: 'Visibilité',
      privado: 'Privé (recommandé)',
      privadoAyuda: 'Seuls vous et les personnes que vous inviterez pourront le voir.',
      publico: 'Public',
      publicoAyuda: 'Toute personne sur internet pourra voir le code.',
      publicoTitulo: 'Publier le code en accès public ?',
      publicoTexto:
        'Toute personne sur internet pourra voir, télécharger et copier tout le code que vous enverrez. Vérifiez qu’il n’y a pas de données privées. Voulez-vous vraiment le rendre public ?',
      publicoSi: 'Oui, le rendre public',
      publicoNo: 'Le garder privé',
      revisando: 'Vérification du projet…',
      revisar: 'Vérifier à nouveau',
      archivosTitulo: 'Fichiers qui seront envoyés',
      elegidos: (n: number, total: number) => `${n} sur ${total} sélectionnés`,
      elegirTodo: 'Tout sélectionner',
      quitarTodo: 'Tout désélectionner',
      conHistorial:
        'Le projet a déjà un historique : ses commits seront envoyés tels quels. Pour retirer un fichier de l’historique, faites-le avec git avant de publier.',
      hallazgosTitulo: 'Des données sensibles ont été trouvées : publication impossible',
      hallazgosTexto: 'Décochez ces fichiers (ou supprimez-les du projet) et vérifiez à nouveau :',
      hallazgosHistorial:
        'Ces fichiers ont figuré dans l’historique git : même s’ils n’existent plus, ils seraient envoyés. Nettoyez l’historique avant de publier.',
      omitidosTitulo: 'Laissés décochés par sécurité',
      omitidosTexto:
        'Ces fichiers semblent contenir des données sensibles et ne seront pas envoyés. Vérifiez leur contenu avant de les cocher.',
      motivos: {
        archivo_sensible: 'fichier contenant des identifiants ou des clés',
        clave_privada: 'clé privée',
        token: 'token ou clé possible',
        volcado_sql: 'dump de base de données',
        respaldo: 'sauvegarde',
        historial: 'a figuré dans l’historique git',
      },
      detectores: {
        privada: 'clé privée',
        github: 'token GitHub',
        aws: 'clé AWS',
        slack: 'token Slack',
        stripe: 'clé Stripe',
        anthropic: 'clé Anthropic',
        openai: 'clé OpenAI',
        google: 'clé Google',
        gitlab: 'token GitLab',
        npm: 'token npm',
        huggingface: 'token Hugging Face',
        telegram: 'token Telegram',
        asignacion: 'valeur secrète',
        url: 'utilisateur et mot de passe dans une adresse',
      } as Record<string, string>,
      linea: (n: number) => `ligne ${n}`,
      gitignoreTitulo: '.gitignore proposé',
      gitignoreAyuda:
        'Le projet n’a pas de .gitignore. Voici celui proposé, que vous pouvez modifier. Les secrets, les clés, les dépendances (node_modules, vendor) et les sauvegardes sont toujours exclus.',
      bloqueos: {
        tiene_remoto: 'Ce projet a déjà un dépôt distant.',
        dentro_de_otro_repo:
          'Le dossier se trouve dans un autre dépôt git : publiez-le depuis le dossier principal.',
        cambios_locales:
          'Des modifications ne sont pas enregistrées : faites un commit avant de publier.',
        demasiados: (maximo: number) =>
          `Il y a plus de ${maximo} fichiers : vérifiez le .gitignore (node_modules ou vendor manquent-ils ?).`,
      },
      siguiente: 'Suivant',
      volver: 'Retour',
      confirmarTitulo: 'Confirmer la publication',
      resumenRepo: (nombre: string, visibilidad: string) => `Dépôt : ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) =>
        `${plural(n, 'fichier sera envoyé', 'fichiers seront envoyés')} :`,
      resumenPush: (rama: string) =>
        `Un push normal de la branche ${rama} sera effectué. Rien n’est jamais forcé.`,
      visibilidades: { privado: 'privé', publico: 'public' },
      publicarAhora: 'Publier maintenant',
      pasos: {
        revisar: 'Vérification des fichiers…',
        preparar: 'Préparation du premier commit…',
        crear: 'Création du dépôt sur GitHub…',
        subir: 'Envoi des fichiers…',
      },
      hecho: 'Publié sur GitHub',
      hechoTexto: (url: string) => `Le projet est maintenant sur ${url}.`,
      abrir: 'Ouvrir sur GitHub',
    },
    avisos: {
      titulo: 'Alertes GitHub',
      texto:
        'Affiche dans le Centre d’alertes les nouveautés de vos pull requests, commentaires, issues et revues. Lecture seule : interroge GitHub toutes les quelques minutes avec votre session GitHub CLI. Désactivé par défaut.',
      activar: 'Recevoir les alertes GitHub',
      ultima: (hora: string) => `Dernière vérification : ${hora}.`,
      cada: (n: number) => `Vérification toutes les ${plural(n, 'minute', 'minutes')}.`,
      sinSesion:
        'Connectez-vous à GitHub (Projets › Ajouter un projet › GitHub) pour recevoir des alertes.',
      fallo: 'Impossible d’interroger GitHub ; une nouvelle tentative aura lieu plus tard.',
      abrir: 'Ouvrir sur GitHub',
      marcarLeido: 'Marquer comme lu sur GitHub',
      marcado: 'Marqué comme lu sur GitHub.',
    },
  },
};
