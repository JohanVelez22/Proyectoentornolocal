/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19Fr: TextosR19 = {
  avisos: {
    filtrar: 'Filtrer les notifications',
    todos: 'Toutes',
    error: 'Erreurs',
    aviso: 'Avertissements',
    info: 'Informations',
    sinLeer: 'Non lues',
    nada: 'Aucune notification de ce type.',
  },
  tonos: {
    elegir: 'Choisir la sonnerie',
    fuerte: 'forte',
    probar: 'Écouter',
    detener: 'Arrêter',
  },
  hora: {
    formato: 'Format de l’heure',
    formatoAyuda: 'L’affichage des heures dans tout le programme : 5:00 PM ou 17:00.',
    automatico: 'Automatique',
    doce: '12 h',
    veinticuatro: '24 h',
    horas: 'Heures',
    minutos: 'Minutes',
  },
  cercanos: {
    titulo: 'À venir',
    ver: 'Voir dans l’Agenda',
    tarde: 'Me le rappeler plus tard',
    hora: 'Masquer jusqu’à l’heure',
    insistir: 'Me le rappeler à l’avance',
    insistirAyuda:
      'Les deux jours précédents, il apparaît à l’ouverture du programme et toutes les quatre heures, en journée seulement, jusqu’à votre réponse ou l’heure prévue.',
    evento: 'Me rappeler cet événement',
    eventoAyuda:
      'Les deux jours précédents et, s’il a une heure, aussi 1 heure puis 10 minutes avant.',
  },
  bot: {
    reservado:
      "Cette information n'est pas autorisée : je la garde privée pour respecter l'intégrité du projet. Je vous explique volontiers comment utiliser n'importe quelle partie de WolfCore Dev.",
    esto: 'Voici ce que vous avez noté :',
    nada: "Vous n'avez rien noté pour l'instant.",
    mas: (n: number): string => `et ${n} de plus`,
    abrir: 'Ouvrir',
    apagada: 'désactivée',
    yaTieneAntes:
      "Avant de le créer, j'ai regardé ce que vous avez déjà, et il y a quelque chose de très proche :",
    yaTiene: "Vous l'avez déjà",
    deTodosModos: 'Créer quand même',
    yaEnMarcha: 'Il est déjà en marche.',
    yaDetenido: 'Il est déjà arrêté.',
    alModelo: "Ce n'était pas ça : envoyer au modèle",
  },
  chat: {
    guardarTodos: (n: number): string => `Enregistrer les ${n} fichiers`,
    guardarTodosAyuda:
      "Choisissez un dossier : tous sont enregistrés avec leur nom et rien n'est remplacé.",
    guardados: (n: number): string => `${n} fichiers enregistrés`,
    guardarRespuesta: 'Enregistrer sous…',
    guardado: 'Enregistré',
    formatos: {
      docx: 'Document Word',
      pdf: 'PDF',
      xlsx: 'Excel (les tableaux)',
      html: 'Page web (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'Étoiles, problèmes signalés, commentaires, changements, branches et téléchargements de vos dépôts, sans ouvrir le site.',
  },
  github: {
    conectar:
      "Connectez votre compte pour voir comment vont vos dépôts. Lecture seule : rien n'est publié sans votre confirmation.",
    buscar: 'Rechercher un dépôt',
    seguir: 'Suivre',
    seguirAyuda:
      'Cherchez n’importe quel dépôt : tapez propriétaire/nom, collez son adresse ou quelques mots, puis choisissez lequel suivre.',
    dejar: 'Ne plus suivre',
    siguiendo: 'Suivi',
    perdido: (repo: string): string =>
      `GitHub ne trouve plus ${repo} : il a pu être renommé, rendu privé ou supprimé.`,
    vacio: 'Pas encore de dépôts. Publiez un projet depuis Projets ou suivez-en un.',
    volver: 'Tous les dépôts',
    privado: 'Privé',
    publico: 'Public',
    sugerencias: {
      tema: (x: string): string =>
        `« ${x} » est une page de sujets GitHub, pas un dépôt. Voici les plus populaires du sujet ; choisissez-en un à suivre :`,
      cuenta: (x: string): string =>
        `« ${x} » est un compte GitHub, pas un dépôt. Voici ses dépôts :`,
      busqueda: (x: string): string =>
        `« ${x} » n'est pas un dépôt. Voici ceux qui correspondent à la recherche :`,
      noEncontrado: (x: string): string =>
        `GitHub ne trouve pas « ${x} » : il n'existe pas, a été renommé ou est privé et votre compte ne peut pas le voir. Vous cherchiez peut-être l'un de ceux-ci :`,
      invalido: "Ce n'est pas un dépôt GitHub.",
      ninguno: "Aucun dépôt n'est apparu.",
      ejemplos:
        'Formes valides : vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: 'Fermer',
      titulo: 'Pas un dépôt',
    },
    visibilidad: {
      titulo: 'Afficher',
      todos: 'Tous',
      publicos: 'Publics',
      privados: 'Privés',
      seguidos: 'Suivis',
    },
    abrir: 'Ouvrir sur GitHub',
    consultado: (cuando: string): string => `Consulté : ${cuando}`,
    cifras: {
      estrellas: 'Étoiles',
      descargas: 'Téléchargements',
      problemas: 'Problèmes ouverts',
      propuestas: 'Propositions ouvertes',
      copias: 'Copies (forks)',
      observadores: 'Observateurs',
      visitas: 'Visites (14 jours)',
    },
    visitantes: (n: number): string => (n === 1 ? '1 personne' : `${n} personnes différentes`),
    cifraAyuda: {
      estrellas: 'Voir qui l’a mis en favori',
      descargas: 'Voir les versions et leurs téléchargements',
      problemas: 'Voir les problèmes ouverts',
      propuestas: 'Voir les propositions ouvertes',
      copias: 'Voir les copies sur GitHub',
      observadores: 'Voir qui le suit sur GitHub',
      visitas: 'Voir le trafic sur GitHub',
    },
    tipoFiltro: {
      titulo: 'Type',
      todos: 'Tout',
      problemas: 'Problèmes',
      propuestas: 'Propositions',
    },
    buscarRepo: 'Rechercher',
    encontrado: {
      titulo: 'Dépôt trouvé',
      texto: 'Voici le dépôt. Cliquez sur « Suivre » pour l’ajouter à votre liste :',
      resultados: 'Résultats',
    },
    pestanas: {
      conversaciones: 'Problèmes et propositions',
      cambios: 'Changements',
      ramas: 'Branches',
      versiones: 'Versions',
      estrellas: 'Dernières étoiles',
    },
    filtro: {
      titulo: 'Que montrer',
      abiertos: 'Ouverts',
      cerrados: 'Fermés',
      todos: 'Tous',
    },
    tipo: {
      problema: 'Problème',
      propuesta: 'Proposition',
    },
    estado: {
      abierto: 'Ouvert',
      cerrado: 'Fermé',
      fusionado: 'Intégré',
    },
    sinConversaciones: "Rien ici : personne n'a rien signalé de ce genre.",
    sinVersiones: "Ce dépôt n'a publié aucune version.",
    sinEstrellas: "Personne ne lui a encore donné d'étoile, ou GitHub ne montre pas qui.",
    principal: 'Principale',
    previa: 'Préversion',
    descargas: (n: string): string => (n === '1' ? '1 téléchargement' : `${n} téléchargements`),
    comentarios: (n: number): string => (n === 1 ? '1 commentaire' : `${n} commentaires`),
    anteriores: (n: number): string =>
      `Il y a ${n} commentaires précédents : voyez-les sur GitHub.`,
    sinTexto: 'Sans description.',
    responder: 'Votre réponse',
    publicar: 'Publier la réponse',
    confirmar: (repo: string, usuario: string): string =>
      `Elle sera publiée sur ${repo} avec votre compte (${usuario}) et visible par quiconque voit le dépôt.`,
    publicada: 'Réponse publiée',
    bloqueada: 'Cette conversation est verrouillée.',
    verTodo: 'Voir étoiles, branches et versions',
    deOtros:
      "Ce que d'autres écrivent sur GitHub est affiché tel quel ; rien ne s'ouvre tout seul.",
    archivos: 'Fichiers',
  },
  ia: {
    pensar: 'Réfléchir davantage',
    pensarSi:
      'Réfléchir davantage est activé : le modèle raisonne avant de répondre et prend plus de temps. Cliquez pour des réponses directes.',
    pensarNo:
      'Le modèle répond directement (le plus rapide). Cliquez pour qu’il réfléchisse davantage aux questions difficiles.',
    masModelos: 'Plus de modèles',
    claveGratis: 'Utiliser une clé gratuite…',
    respaldo: (p: string): string => `Le modèle de cet ordinateur a répondu, car ${p} n’a pas pu.`,
    suscripcion: (donde: string): string =>
      `Vous payez déjà Claude, ChatGPT ou Gemini ? Ces abonnements s’utilisent avec leurs programmes officiels, dans ${donde}. Le chat et l’assistant utilisent des clés d’API (certaines gratuites) ou un modèle de cet ordinateur.`,
    supertonic: (i: string): string =>
      `4 voix qui parlent ${i}. Moins de la moitié de la taille de Kokoro, et plus rapide.`,
    geminiGratis:
      'Des voix très naturelles et gratuites avec une clé Google AI Studio, avec une limite quotidienne. Dans l’offre gratuite, Google peut utiliser les textes pour améliorer ses produits.',
    lecturaIntro:
      'Par défaut, les réponses sont lues sur cet ordinateur. Si vous préférez une voix de Google Gemini (gratuite avec votre clé), d’OpenAI ou d’un autre fournisseur compatible, choisissez-la ici. Le bot Telegram continue de répondre avec les voix de cet ordinateur.',
    lecturaSinProveedor:
      'Aucun fournisseur ne propose de voix. Ajoutez Google Gemini (gratuit avec une clé AI Studio), OpenAI ou un fournisseur compatible qui offre /audio/speech.',
    lecturaAgregar:
      'Google Gemini propose des voix gratuites et OpenAI les siennes (gpt-4o-mini-tts) : dans « Ajouter un fournisseur », choisissez l’un des deux.',
  },
  raiz: {
    etiqueta: 'Dossier ouvert dans le navigateur',
    misma: 'Le dossier du projet',
    ayuda:
      'Il est reconnu automatiquement. Ne le changez que si la page est vide ou renvoie une erreur 404.',
    subio: (carpeta: string): string =>
      `Vous avez choisi le dossier public du projet. Le dossier complet du projet est utilisé : ${carpeta}`,
    bajo: (carpeta: string): string =>
      `Le projet se trouve dans le dossier choisi. Dossier utilisé : ${carpeta}`,
  },
  permiso: {
    titulo: 'Autorisation pour les domaines',
    dado: 'Windows ne la demande plus',
    falta: 'Windows la demande à chaque fois',
    dar: 'Ne plus demander',
    quitar: 'Demander à nouveau',
    ayuda:
      'Windows demande une autorisation à chaque ajout de domaine. Acceptez-la une seule fois et les sites suivants se créent sans fenêtre. Elle ne vaut que pour les domaines locaux, comme .test.',
    hecho: "C'est fait : les prochains sites se créent sans fenêtre Windows.",
    retirado: "Windows demandera à nouveau l'autorisation à l'ajout d'un domaine.",
    fallo:
      "L'autorisation n'a pas été donnée. Ce n'est pas grave : Windows la demandera au besoin.",
  },
  abre: {
    reparar: 'Tout réparer',
    repararAyuda:
      'Installe la version manquante, démarre ce dont le projet a besoin et relance ses processus.',
    errorComprobar: 'Impossible de vérifier le projet',
    reparando: 'Réparation…',
    nadaQueReparar: 'Il n’y avait rien à réparer : le projet a déjà ce dont il a besoin.',
    informe: {
      titulo: 'Rapport de réparation',
      intro: 'Voici ce que « Tout réparer » a trouvé et ce qu’il a fait, étape par étape.',
      hecho: {
        instalar: (x: string) => `${x} manquait : il a été installé.`,
        configuracion: 'La configuration Nginx de vos sites a été refaite.',
        encender: (x: string) => `${x} était arrêté : il a été démarré.`,
        proceso: (x: string) => `${x} était interrompu : il a été relancé.`,
      },
      fallo: {
        instalar: (x: string) => `${x} manque et n’a pas pu être installé.`,
        configuracion: 'La configuration Nginx n’a pas pu être refaite.',
        encender: (x: string) => `${x} est arrêté et n’a pas pu démarrer.`,
        proceso: (x: string) => `${x} est interrompu et n’a pas pu être relancé.`,
      },
      abre: (x: string) => `Résultat : le projet s’ouvre maintenant sur ${x}`,
      noAbre: 'Résultat : quelque chose empêche encore de l’ouvrir :',
      puertoAjeno:
        'La réparation ne ferme pas les programmes extérieurs à WolfCore : fermez-le vous-même ou changez le port dans les Réglages.',
      entendido: 'Compris',
      copiar: 'Copier le rapport',
      copiado: 'Rapport copié',
    },
    hecho: 'Voici ce qui a été fait :',
    pasos: {
      instalar: 'Installé',
      configuracion: 'Configuration régénérée',
      encender: 'Démarré',
      proceso: 'Lancé',
    },
    porReparar: {
      instalar: 'Installer',
      encender: 'Démarrer',
      iniciar: 'Lancer',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `Le projet demande ${nombre} ${pide}, qui n’est pas installé.`,
    faltaPista: 'Cliquez sur « Tout réparer », à droite, pour l’installer.',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `Le projet demande ${nombre} ${pide}, qui n’est pas installé ; ${usa} est utilisé en attendant.`,
    instalar: 'Installer',
    instalando: 'Installation…',
    sinVersion: (nombre: string, pide: string): string =>
      `Aucune version de ${nombre} ${pide} avec empreinte officielle. Choisissez-en une autre dans Services › Versions.`,
    noInstalado: 'Non installé',
    sinProyecto: (dominio: string): string => `Aucun projet n’a le domaine ${dominio}.`,
    menu: "Vérifier s'il s'ouvre",
    titulo: (sitio: string): string => `${sitio} s'ouvre-t-il ?`,
    codigo: (codigo: number): string => `Le navigateur affiche l'erreur ${codigo}.`,
    causas: {
      carpeta:
        "Le dossier choisi n'a pas de page d'accueil. Choisissez le dossier du projet ou son dossier public.",
      sitio_desconocido:
        'Le serveur web ne connaît pas encore ce site. Ouvrez-le avec Modifier et enregistrez pour le déclarer à nouveau.',
      host_rechazado:
        "Le projet n'accepte pas ce domaine. Ajoutez .test aux hôtes autorisés de sa configuration (dans Django, ALLOWED_HOSTS dans settings.py).",
      proceso:
        'Le serveur du projet est arrêté ou démarre encore. Allumez-le et vérifiez à nouveau.',
      php: 'PHP ne répond pas. Redémarrez-le dans Services.',
      dependencias:
        'Les dépendances du projet manquent. Relancez la préparation pour les installer.',
      clave_app:
        "La clé de l'application (APP_KEY) manque. Relancez la préparation pour la générer.",
      base_apagada:
        'La base de données est arrêtée ou utilise un autre port. Allumez-la dans Services et vérifiez DB_PORT dans le .env.',
      base_falta:
        "La base de données du .env n'existe pas. Relancez la préparation : elle la crée ou restaure votre sauvegarde.",
      base_clave:
        "La base de données refuse l'utilisateur ou le mot de passe. Vérifiez DB_USERNAME et DB_PASSWORD dans le .env.",
      base_tablas:
        'Il manque des tables dans la base de données. Relancez la préparation : elle crée les tables ou restaure votre sauvegarde.',
      base_controlador:
        "Il manque à PHP l'extension de cette base de données. Activez-la dans Services, dans les réglages de PHP.",
      compilar:
        'Les styles et scripts compilés manquent. Relancez la préparation pour les compiler.',
      sin_portada:
        "Le projet fonctionne, mais n'a pas de page à l'adresse principale. Essayez une autre de ses adresses, comme /admin ou /api.",
      tarda:
        'Le projet met trop de temps à répondre. La première fois, cela peut être normal : attendez une minute et vérifiez à nouveau.',
      error_proyecto:
        'Le serveur fonctionne, mais le code du projet échoue. Le motif exact est dans les journaux.',
    },
    acciones: {
      editar: 'Modifier le site',
      preparar: 'Relancer la préparation',
      env: 'Ouvrir le .env',
      registros: 'Voir les journaux',
      servicios: 'Aller à Services',
    },
  },
  doctor: {
    buscarCausa: 'Trouver la cause avec Doctor',
  },
  red: {
    sinConexion:
      'Impossible de se connecter au serveur. Vérifiez votre connexion Internet et réessayez. Si elle fonctionne, patientez un instant : le service est peut-être en panne, ou bloqué par un antivirus, un VPN ou un proxy.',
  },
  revision: {
    titulo: (dominio: string): string => `Vérifier ${dominio}`,
    menu: 'Vérifier un projet',
    etiqueta: 'Vérification',
    sinHacer: 'Pas encore vérifié',
    intro:
      'WolfCore parcourt votre projet comme un visiteur et vous dit ce qui échoue et comment le corriger. Avec votre accord, il corrige les problèmes connus. Pendant la vérification, il n’envoie aucun formulaire et ne supprime rien.',
    limite:
      'Elle ne vérifie ni les paiements, ni les calculs, ni les formulaires : testez-les vous-même avant de publier.',
    paginas: 'Pages à vérifier',
    hasta: (n: number): string => `Jusqu’à ${n}`,
    externos: 'Vérifier aussi les liens vers d’autres sites',
    externosAyuda: 'Demande à ces sites si la page existe. Nécessite Internet.',
    capturas: 'Enregistrer des captures comme preuve',
    capturasAyuda:
      'Une image de la page d’accueil et des pages à problèmes. Stockées sur votre ordinateur.',
    evidenciaTitulo: 'Preuve',
    borrarCapturas: 'Supprimer les captures',
    capturasBorradas: 'Captures supprimées.',
    sesion: 'Se connecter avant de vérifier',
    sesionAyuda:
      'Une fenêtre s’ouvre avec votre projet pour vous connecter et vérifier aussi les pages privées. La session est oubliée à la fin.',
    empezar: 'Vérifier maintenant',
    otraVez: 'Vérifier à nouveau',
    detener: 'Arrêter',
    continuar: 'Je suis connecté, continuer',
    ventanaSesion: 'Connectez-vous puis fermez cette fenêtre pour lancer la vérification',
    esperandoSesion:
      'Connectez-vous dans la fenêtre ouverte. La vérification démarre à sa fermeture.',
    mirando: (ruta: string): string => `Examen de ${ruta}`,
    comprobando: 'Vérification des liens et des fichiers…',
    bien: 'Tout est en ordre : rien à corriger.',
    nivel: {
      grave: 'À corriger',
      aviso: 'À regarder',
      sugerencia: 'À améliorer',
    },
    vistas: (n: number): string => `Pages vérifiées : ${n}`,
    ultima: (fecha: string): string => `Dernière vérification : ${fecha}`,
    resueltos: (n: number): string => `Corrigés depuis la dernière fois : ${n}`,
    pendientes: (n: number): string =>
      `Pages non visitées à cause de la limite : ${n}. Choisissez plus de pages pour les inclure.`,
    omitidos: (n: number): string =>
      `Liens non ouverts car ils pourraient supprimer, envoyer ou déconnecter : ${n}`,
    pidenSesion: (n: number): string =>
      `Pages qui demandent une connexion : ${n}. Cochez « Se connecter avant de vérifier » pour les inclure.`,
    cancelada: 'Vérification arrêtée : ceci n’est qu’une partie.',
    verPaginas: 'Voir les pages vérifiées',
    mas: (n: number): string => `et ${n} de plus`,
    copiar: 'Copier le rapport',
    copiado: 'Rapport copié',
    abrir: 'Ouvrir la page',
    sinProblemas: 'Aucun problème',
    tipo: {
      no_abre: 'La page ne s’ouvre pas',
      error_servidor: 'La page échoue en interne',
      error_visible: 'Une erreur s’affiche sur la page',
      archivo_expuesto: 'Un fichier privé est visible sur le web',
      enlace_roto: 'Lien qui ne mène nulle part',
      pagina_vacia: 'La page est vide',
      recurso_falta: 'Il manque un fichier à la page',
      imagen_rota: 'Image qui ne s’affiche pas',
      error_js: 'Erreur JavaScript',
      lenta: 'Met trop de temps à charger',
      movil_desborda: 'Déborde sur un téléphone',
      movil_sin_ajuste: 'Pas adaptée au téléphone',
      contenido_mixto: 'Contenu non sécurisé sur une page sécurisée',
      certificado: 'Le navigateur ne fait pas confiance au cadenas',
      externo_roto: 'Lien vers un site qui n’existe plus',
      pesada: 'Fichiers très lourds',
      sin_titulo: 'Page sans titre',
      imagen_sin_texto: 'Image sans description',
      sin_nombre: 'Champ ou bouton sans nom',
      sin_idioma: 'N’indique pas sa langue',
    },
    ayuda: {
      no_abre:
        'Le projet n’a pas répondu correctement. Vérifiez que ses services sont démarrés dans Services, ou laissez Doctor chercher la cause.',
      error_servidor:
        'Le code du projet s’est arrêté sur une erreur et le visiteur ne voit pas la page. Regardez ses journaux : la première ligne dit ce qui manque, souvent la base de données ou une valeur du .env.',
      error_visible:
        'La page s’ouvre mais affiche une erreur du code. Elle indique le fichier et la ligne en cause : corrigez-la à cet endroit.',
      archivo_expuesto:
        'Toute personne ouvrant cette adresse verrait des données internes, même des clés. Ne servez que le dossier public (public dans Laravel) et ne publiez pas avant d’avoir corrigé.',
      enlace_roto:
        'Qui clique verra « introuvable ». Corrigez l’adresse sur cette page ou créez celle qui manque.',
      pagina_vacia:
        'Elle a répondu mais n’affiche rien. Souvent une erreur JavaScript ou une compilation manquante : lancez npm run build ou démarrez son processus de développement.',
      recurso_falta:
        'Sans lui, la page peut s’afficher sans style ou ne pas fonctionner. Vérifiez le nom du fichier ; avec Vite, lancez npm run build.',
      imagen_rota:
        'Vérifiez que le fichier existe et que son nom correspond, majuscules comprises. Dans Laravel, si un utilisateur l’a envoyée, lancez php artisan storage:link.',
      error_js:
        'Cela ne se voit pas d’emblée, mais un bouton, un menu ou une liste peut ne pas répondre. Le message dit ce qui a échoué.',
      lenta:
        'Plus de 3 secondes, même au second essai. Souvent une très longue liste sans pagination, beaucoup de requêtes ou des images lourdes.',
      movil_desborda:
        'Il faut défiler sur le côté pour lire. Le détail indique l’élément : donnez-lui une largeur maximale de 100 % ou, pour un tableau, placez-le dans un cadre défilant.',
      movil_sin_ajuste:
        'Sur un téléphone, elle sera minuscule. Ajoutez dans <head> : <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'Le navigateur peut le bloquer. Remplacez http:// par https:// dans cette adresse ; dans Laravel, vérifiez aussi APP_URL.',
      certificado:
        'À l’ouverture, « non sécurisé » s’affichera. Allez dans HTTPS et installez le certificat local de WolfCore.',
      externo_roto:
        'La page de destination n’existe pas. Mettez l’adresse à jour ou retirez le lien.',
      pesada:
        'Avec une connexion lente, ce sera long. Si ce sont des images, réduisez-les ou convertissez-les en WebP dans Outils › Images.',
      sin_titulo:
        'C’est le nom affiché dans l’onglet et sur Google. Mettez-le dans <title>, dans <head>.',
      imagen_sin_texto:
        'Les personnes aveugles et Google ne savent pas ce qu’elle montre. Ajoutez alt="ce qu’on voit", ou alt="" si elle est décorative.',
      sin_nombre:
        'On ne sait pas ce qu’il demande ou fait. Ajoutez un <label> au champ, ou aria-label="ce qu’il fait" si le bouton n’a qu’une icône.',
      sin_idioma:
        'Les navigateurs peuvent proposer une mauvaise traduction. Indiquez la langue au début : <html lang="fr">.',
    },
    reales:
      'Ce projet utilise des données réelles. La vérification ouvre seulement des pages, mais sauvegardez d’abord la base au cas où l’une modifierait des données.',
    arreglo: {
      encender_base: 'Démarrer la base de données',
      dependencias: 'Installer ce qui manque',
      clave_app: 'Créer la clé du projet',
      base: 'Créer la base de données',
      tablas: 'Créer les tables manquantes',
      compilar: 'Compiler les styles',
      imagenes: 'Lier les images envoyées',
    },
    arreglarTodo: (n: number): string => `Corriger le possible (${n})`,
    arreglar: 'Corriger',
    confirmar: (nombre: string): string => `Corriger ${nombre} ?`,
    seHara: 'Voici ce qui sera fait dans votre projet. Votre code n’est pas modifié.',
    conCopia: 'Une copie de la base est enregistrée avant. Si elle échoue, rien n’est modifié.',
    arreglando: 'Correction en cours… Cela peut prendre quelques minutes.',
    hecho: 'Correction appliquée. Nouvelle vérification pour confirmer.',
    sinArreglar: 'La correction n’a pas pu être terminée.',
    copiaEn: (ruta: string): string => `Copie de la base : ${ruta}`,
    preguntarTodo: 'Tout demander à Zen-Pas',
    pregunta: (nombre: string): string =>
      `J’ai vérifié mon projet ${nombre} et voici le résultat. Que corriger d’abord et comment, étape par étape ?`,
    doctorTitulo: 'Projets à corriger',
    verYArreglar: 'Voir et corriger',
    aplicado: 'Correction appliquée.',
  },
  temas: {
    propios: 'Vos thèmes',
    crear: 'Créer un thème',
    editar: (nombre: string): string => `Modifier « ${nombre} »`,
    tituloNuevo: 'Nouveau thème',
    tituloEditar: 'Modifier le thème',
    ayuda:
      "Changez les couleurs et voyez le résultat aussitôt. Rien n'est appliqué avant l'enregistrement.",
    nombre: 'Nom du thème',
    nombreInicial: 'Mon thème',
    nombreFalta: 'Saisissez un nom pour le thème.',
    partir: 'Partir des couleurs de',
    fondo: 'Fond',
    degradado: 'Fond en dégradé',
    fondo2: 'Deuxième couleur du fond',
    tarjeta: 'Cartes et menu',
    acento: 'Couleur principale',
    texto: 'Texte',
    vista: 'Voici le résultat',
    modoClaro: 'Thème clair',
    modoOscuro: 'Thème sombre',
    legible: 'Tout se lit bien avec ces couleurs.',
    ajustado: (colores: string): string =>
      `Pour que tout se lise bien, ces couleurs sont légèrement ajustées à l'affichage : ${colores}.`,
    guardar: 'Enregistrer et utiliser',
    borrar: 'Supprimer le thème',
    borrarAviso: (nombre: string): string =>
      `Supprimer « ${nombre} » ? Il ne pourra pas être récupéré. Si vous l'utilisez, le thème WolfCore revient.`,
    lleno: (max: number): string =>
      `Vous avez déjà ${max} thèmes de ce type. Supprimez-en un pour en enregistrer un autre.`,
    creado: 'Créé par vous',
    acentoAqui:
      'Ce thème utilise sa propre couleur principale : vous pouvez la changer en le modifiant.',
  },
  avance: {
    corregir: (nombre: string): string =>
      `Corrigez dans le code de « ${nombre} » ces problèmes trouvés par l’analyse, sans rien changer d’autre :`,
    restante: (x: string): string => `Environ ${x} restantes`,
    paso: (a: number, b: number): string => `Étape ${a} sur ${b}`,
    memoria: {
      medir: 'Mesure de la mémoire',
      elegir: 'Choix des programmes',
      vaciar: (n: number): string => `Libération de la mémoire de ${n} programmes`,
      cache: 'Vidage du cache : acceptez la demande de Windows',
      comprobar: 'Vérification du résultat',
    },
  },
  revisarFicha: {
    nombre: 'Vérifier un projet',
    descripcion:
      'Teste votre projet comme un visiteur : trouve les pages cassées, les erreurs et les failles de sécurité, et explique comment les corriger.',
  },
  revisarHerr: {
    elegir: 'Choisissez le projet à tester.',
    sinProyectos: "Vous n'avez pas encore de projet. Ajoutez-en un, puis revenez le vérifier.",
    revisar: 'Vérifier',
    irProyectos: 'Aller aux projets',
  },
  gitRepo: {
    nota: "Voyez ce qui a changé, enregistrez-le avec un commit et envoyez-le d'ici. Rien n'est envoyé sans votre confirmation.",
    botonAyuda: 'Modifications, commits, branches et activité de ce projet',
    subir: 'Envoyer',
    subirTitulo: 'Envoyer vos commits ?',
    subirTexto: (rama: string): string =>
      `Les commits de la branche « ${rama} » seront envoyés au dépôt distant. Ce qui s'y trouve déjà n'est ni supprimé ni remplacé.`,
    subido: (n: number, destino: string): string => `Commits envoyés vers ${destino} : ${n}`,
    alDia: 'Tout était déjà envoyé.',
    traerPrimero:
      "Rien n'a été envoyé : le dépôt distant contient des commits que vous n'avez pas. Récupérez les changements, puis renvoyez.",
    sinRemoto: "Ce projet n'est pas encore sur GitHub. Publiez-le depuis sa carte.",
    sinCommits:
      "Rien n'a été envoyé : ce projet n'a encore aucun commit. Faites-en au moins un, puis réessayez.",
    nadaQueSubir: "Il n'y a rien de nouveau à envoyer.",
    bloqueadoSubir:
      "Rien n'a été envoyé : ces fichiers contiennent des clés ou des données privées qui deviendraient visibles.",
    bloqueadoPreparar:
      'Laissés de côté par sécurité : ils semblent contenir des clés ou des copies de données.',
    consejoClaves:
      'Gardez les clés dans le fichier .env et ajoutez-le à .gitignore. Si une clé a déjà été envoyée, changez-la.',
    incluir: (ruta: string): string => `Inclure ${ruta} dans le commit`,
    ejemplo: 'Écrivez ce qui a changé, p. ex. : Corriger le formulaire de contact',
    seGuardan: (n: number): string => `Fichiers à enregistrer : ${n}`,
    marque: 'Cochez les fichiers à enregistrer.',
    firmaTitulo: 'Sous quel nom signez-vous vos changements ?',
    firmaTexto:
      "Git demande un nom et un e-mail pour chaque commit. Ils sont enregistrés uniquement dans ce projet. Si vous le publiez, l'e-mail sera visible par ceux qui voient le dépôt.",
    firmaNombre: 'Nom',
    firmaCorreo: 'E-mail',
    actividad: 'Activité',
    actividadAyuda:
      "Ce qui s'est passé dans ce projet, du plus récent au plus ancien : commits, envois, GitHub, erreurs et vérifications.",
    filtroTodo: 'Tout',
    filtroCambios: 'Changements',
    filtroErrores: 'Erreurs et vérification',
    subida: (destino: string): string => `Changements envoyés vers ${destino}`,
    recibido: (destino: string): string => `Changements reçus de ${destino}`,
    veces: (n: number): string => `Vu ${n} fois`,
    revisionBien: 'Vérification du projet : tout est en ordre',
    revisionMal: (n: number): string => `Vérification du projet : ${n} à corriger`,
    sinActividad: "Rien à afficher pour l'instant.",
    copiar: 'Copier le rapport',
    deshacer: 'Annuler',
    deshacerArchivo: (r: string): string => `Annuler les modifications de ${r}`,
    deshacerGrupo: 'Tout annuler',
    deshacerGrupoAyuda: 'Remet ces fichiers comme au dernier commit',
    deshacerTitulo: 'Annuler les modifications ?',
    deshacerTexto: (n: number, l: string): string =>
      `Ils reviennent à leur état du dernier commit ; un fichier nouveau est retiré. Fichiers : ${n} (${l}). Une copie est gardée avant, récupérable avec « Récupérer l’annulé ».`,
    deshecho: (n: number): string => `Modifications annulées : ${n}`,
    recuperar: (n: number): string => `Récupérer l’annulé (${n})`,
    recuperarAyuda: 'Des modifications annulées sont gardées dans une copie.',
    recuperado: 'L’annulé a été récupéré.',
  },
  crearImagenesFicha: {
    nombre: 'Créer des images',
    descripcion:
      "Générez des images par IA à partir d'une description, ou modifiez-en une que vous importez ; avec Gemini, OpenAI ou un serveur local.",
  },
  editarIaFicha: {
    nombre: 'Modifier avec l’IA',
    descripcion:
      'Demandez une modification de votre projet et voyez-la en rouge et vert avant de l’accepter, avec la page en direct à côté.',
  },
  editarIa: {
    proyecto: 'Projet',
    quien: 'Qui fait la modification',
    conModelo: 'Modèle d’IA',
    conAsistente: 'Abonnement',
    elegirAsistente: 'Choisissez un assistant',
    sinInstalar: 'non installé',
    sinAsistentes:
      'Pour utiliser votre abonnement, installez d’abord un de ces assistants et connectez-vous.',
    irAgentes: 'Installer des assistants',
    notaAsistente:
      'Il travaille sur une copie du projet, sans .env ni clés. Votre code est envoyé au fournisseur de votre abonnement.',
    vacioTitulo: 'Que voulez-vous changer ?',
    vacioTexto:
      'Demandez avec vos mots. Rien n’est écrit dans le projet avant votre accord, et vous pouvez toujours annuler.',
    ejemplo1: 'Changez la couleur du bouton principal et arrondissez ses coins',
    ejemplo2: 'Ajoutez un formulaire de contact avec nom, e-mail et message',
    ejemplo3: 'Cherchez les erreurs dans le code et corrigez-les',
    pedir: 'Écrivez la modification voulue…',
    seguir: 'Demandez un autre ajustement…',
    archivos: 'Fichiers à regarder (facultatif)',
    enviar: 'Proposer des changements',
    detener: 'Arrêter',
    trabajando: 'Travail sur votre projet…',
    fasePensando: 'Réflexion…',
    faseEscribiendo: 'Rédaction de la réponse…',
    faseEditando: (archivo: string): string => `Modification de ${archivo}…`,
    faseRevisando: 'Vérification du travail…',
    plan: 'Plan',
    sinPropuesta: 'Aucune modification de fichier n’a été proposée.',
    sinPropuestaPista:
      'Les très petits modèles disent parfois avoir modifié quelque chose sans le faire : essayez-en un plus grand ou un assistant par abonnement.',
    editar: 'Modifier',
    editarAyuda: 'Retouchez la proposition à la main (un texte, un emoji…) avant de l’accepter.',
    guardarEdicion: 'Enregistrer les modifications',
    editado: 'Enregistré : vérifiez-le et acceptez-le pour l’écrire dans le projet.',
    descartado: 'Modification refusée : le fichier reste tel quel.',
    proponiendo: 'Proposition…',
    faseLeyendo: 'Lecture du fichier…',
    nueva: 'Nouvelle conversation',
    cambios: 'Modifications',
    vista: 'Vue en direct',
    historial: 'Historique',
    pasos: (n: number): string => `Étapes : ${n}`,
    pasoLeer: 'A lu',
    pasoBuscar: 'A cherché',
    pasoEditar: 'Propose de modifier',
    pasoCrear: 'Propose de créer',
    pasoBorrar: 'Propose de supprimer',
    pasoCorregir: 'Corrige sa proposition pour',
    pasoOmitir: 'Non partagé',
    sinCambios:
      'Vous verrez ici chaque modification proposée : en rouge ce qui part, en vert ce qui arrive.',
    aMedias: 'Il s’est arrêté avant la fin. Vous pouvez lui demander de continuer.',
    nada: 'Il n’a pas réussi à proposer la modification. Donnez plus de détails ou choisissez un modèle plus capable.',
    aceptar: 'Accepter',
    rechazar: 'Refuser',
    deshacer: 'Annuler',
    aceptarTodo: 'Tout accepter',
    rechazarTodo: 'Tout refuser',
    deshacerTodo: 'Tout annuler',
    aceptado: 'Accepté',
    rechazado: 'Refusé',
    nuevo: 'Nouveau',
    seBorra: 'Supprimé',
    quedan: (n: number): string => `À décider : ${n}`,
    decidido: 'Tout est décidé',
    iguales: (n: number): string => `Lignes inchangées : ${n}`,
    seQuita: 'Retiré',
    sePone: 'Ajouté',
    ajeno: 'Ce fichier a changé ailleurs. Pour ne rien écraser, redemandez la modification.',
    fallos: (lista: string): string => `Non écrits, car modifiés ailleurs : ${lista}`,
    enProyecto: 'C’est dans votre projet',
    historialVacio:
      'Vos conversations sur ce projet resteront ici, pour les reprendre ou annuler une modification un autre jour.',
    resumen: (n: number, a: number, p: number): string =>
      `Fichiers : ${n} · Acceptés : ${a} · À décider : ${p}`,
    abrir: 'Ouvrir',
    borrar: 'Supprimer',
    borrarTexto:
      'Cette conversation est supprimée et vous ne pourrez plus annuler ses modifications d’ici. Les fichiers du projet ne sont pas touchés.',
    movil: 'Téléphone',
    tableta: 'Tablette',
    escritorio: 'Complet',
    ancho: 'Largeur de la page',
    atras: 'Retour',
    recargar: 'Recharger',
    navegador: 'Ouvrir dans le navigateur',
    vistaFallo: 'La page ne s’est pas ouverte. Vérifiez ici ce qui manque :',
    errores: (n: number): string => `Erreurs sur la page : ${n}`,
    sinErrores: 'Aucune erreur sur la page',
    corregir: 'Demander la correction',
    corregirTexto: (url: string): string =>
      `La page ${url} affiche ces erreurs. Trouvez la cause et corrigez-la :`,
    sinProyectos:
      'Vous n’avez pas encore de projets. Ajoutez-en un et revenez le modifier avec l’IA.',
    secretos: 'Un élément ressemblant à une clé a été retiré de votre message avant l’envoi.',
    origen: 'Modifier avec l’IA',
  },
  versiones: {
    titulo: 'Versions',
    cambiar: 'Changer',
    ocultar: 'Masquer',
    verResumen: 'PHP, Python, Node…',
    resumenVacio: 'Aucune version choisie',
    explicacion:
      'Choisissez la version de chaque langage pour ce projet. En appliquant, la configuration est mise à jour, ses processus redémarrent et ce dont il a besoin démarre.',
    ninguna: "Ce projet n'utilise pas de langages avec des versions à choisir.",
    automatica: 'Automatique (celle que demande le projet)',
    elegir: (n: string): string => `Version de ${n}`,
    sinInstaladas: (n: string): string => `Aucune version de ${n} n'est installée`,
    instalarOtra: 'Installer une autre',
    aplicar: 'Appliquer',
    elijaOtra: 'Choisissez une autre version dans la liste pour appliquer.',
    aplicado: 'Versions modifiées.',
    fallo: 'Impossible de changer la version',
    falta: (n: string, v: string): string => `${n} ${v} (non installé)`,
    puertosPhp: 'Internes à PHP (FastCGI), fixes par version',
  },
};
