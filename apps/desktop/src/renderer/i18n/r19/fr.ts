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
    seguirAyuda: "Suivez n'importe quel dépôt : saisissez propriétaire/nom ou collez son adresse.",
    dejar: 'Ne plus suivre',
    siguiendo: 'Suivi',
    perdido: (repo: string): string =>
      `GitHub ne trouve plus ${repo} : il a pu être renommé, rendu privé ou supprimé.`,
    vacio: 'Pas encore de dépôts. Publiez un projet depuis Projets ou suivez-en un.',
    volver: 'Tous les dépôts',
    privado: 'Privé',
    publico: 'Public',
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
    visitantes: (n: number): string => `${n} personnes différentes`,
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
    descargas: (n: string): string => `${n} téléchargements`,
    comentarios: (n: number): string => `${n} commentaires`,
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
};
