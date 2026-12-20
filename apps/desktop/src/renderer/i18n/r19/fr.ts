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
    visitantes: (n: number): string => (n === 1 ? '1 personne' : `${n} personnes différentes`),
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
    menu: 'Vérifier mon projet',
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
};
