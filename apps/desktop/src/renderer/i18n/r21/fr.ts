import type { TextosR21 } from './es';

export const r21Fr: TextosR21 = {
  terminal: {
    lista: {
      nombre: 'Enregistrer le terminal',
      descripcion:
        'Enregistrez ce que vous faites dans une console de cet ordinateur, conservez-le et partagez-le avec un lien asciinema.',
    },
    claves: 'enregistrer console tutoriel démonstration lien partager vidéo',
    pestanas: {
      grabar: 'Enregistrer',
      mias: 'Mes enregistrements',
      reproductor: 'Lecteur',
      cuenta: 'Compte',
    },
    consola: 'Console',
    titulo: 'Titre (facultatif)',
    tituloEjemplo: 'Installer Laravel pas à pas',
    donde: 'Ouvrir dans',
    lugares: { inicio: 'Mon dossier', proyecto: 'Un projet', otra: 'Un autre dossier' },
    elegirCarpeta: 'Choisir un dossier…',
    faltaConsola: 'Choisissez une console.',
    faltaProyecto: 'Choisissez un projet.',
    faltaCarpeta: 'Choisissez un dossier.',
    faltaNombre: 'Saisissez un nom.',
    aviso:
      'Tout ce qui s’affiche dans la console est enregistré, y compris les clés qui y apparaissent. Cela reste sur cet ordinateur : rien n’est publié sauf si vous cliquez sur « Téléverser sur asciinema ».',
    empezar: 'Ouvrir et enregistrer',
    abriendo: 'Ouverture de la console…',
    grabandoAyuda:
      'Saisissez vos commandes. En cliquant sur « Arrêter et enregistrer », ou en tapant exit, l’enregistrement est conservé automatiquement.',
    detener: 'Arrêter et enregistrer',
    guardando: 'Sauvegarde de l’enregistrement…',
    guardada: 'Enregistrement sauvegardé',
    vacia: 'Rien n’a été sauvegardé : la console n’a affiché aucun texte.',
    reintentar: 'Réessayer',
    otra: 'Nouvel enregistrement',
    importar: 'Importer un .cast',
    abrirCarpeta: 'Ouvrir le dossier',
    sinGrabaciones:
      'Aucun enregistrement pour l’instant. Ceux que vous ferez dans « Enregistrer » apparaîtront ici.',
    origenes: { local: 'Cet ordinateur', remota: 'Serveur', importada: 'Importé' },
    exportar: 'Enregistrer une copie',
    renombrar: 'Renommer',
    borrar: 'Supprimer',
    borrarTitulo: 'Supprimer cet enregistrement ?',
    borrarTexto: (n) =>
      `« ${n} » sera supprimé de cet ordinateur. Si vous l’avez téléversé sur asciinema, il y restera publié.`,
    pegarTexto: (n) =>
      `Vous allez coller ${n} lignes. Chaque saut de ligne peut exécuter une commande sur cet ordinateur.`,
    guardarEnMias: 'Garder dans Mes enregistrements',
    cuentaTexto:
      'Vous pouvez enregistrer et conserver sans compte. Associez-en un pour publier des liens qui n’expirent pas et les gérer sur asciinema.',
    cuentaPasos: [
      'Cliquez sur « Associer à mon compte » : asciinema s’ouvre dans votre navigateur.',
      'Connectez-vous avec votre e-mail ; asciinema vous envoie un lien, sans mot de passe.',
      'Revenez ici : ce que vous téléverserez depuis cet ordinateur sera dans votre compte.',
    ],
    cuentaNota:
      'WolfCore Dev ne voit ni votre e-mail ni votre session : il conserve seulement, chiffré, l’identifiant de cet ordinateur. Pour le dissocier, retirez-le dans les réglages de votre compte asciinema.',
  },
  voz: {
    lista: {
      nombre: 'Enregistreur vocal',
      descripcion:
        'Enregistrez votre voix ou ouvrez un audio, coupez-le, retirez le bruit, égalisez-le et sauvegardez-le. Tout sur cet ordinateur.',
    },
    claves: 'enregistrer voix audio microphone égaliseur couper bruit mémo podcast narration',
    nombreInicial: 'Mon enregistrement',
    grabar: 'Enregistrer',
    detener: 'Arrêter',
    pausar: 'Pause',
    seguir: 'Reprendre',
    abrir: 'Ouvrir un audio',
    microfono: 'Microphone',
    microfonoSistema: 'Celui du système',
    limpiarAlGrabar: 'Réduire l’écho et le bruit pendant l’enregistrement',
    nivel: 'Niveau du microphone',
    ayuda: 'Jusqu’à 20 minutes. Vous pouvez aussi déposer ici un fichier audio.',
    grabandoAyuda: 'Parlez avec la barre en vert. Si elle devient rouge, éloignez-vous un peu.',
    sinPermiso:
      'Le système n’autorise pas l’utilisation du microphone. Activez-le dans les réglages de confidentialité de l’ordinateur et réessayez.',
    sinMicrofono: 'Aucun microphone trouvé. Branchez-en un et réessayez.',
    falloMicrofono:
      'Impossible d’ouvrir le microphone. Vérifiez qu’aucun autre programme ne l’utilise.',
    falloAudio: 'Ce fichier n’est pas un audio que l’on peut ouvrir.',
    archivoGrande: 'Le fichier dépasse 200 Mo.',
    abriendo: 'Ouverture de l’audio…',
    limpiando: 'Suppression du bruit…',
    sinRuido: 'Aucun bruit de fond à retirer.',
    onda: 'Forme d’onde de l’audio',
    seleccion: 'Partie sélectionnée',
    elegido: (a, b) => `Sélection de ${a} à ${b}`,
    comoElegir: 'Faites glisser sur l’onde pour sélectionner une partie.',
    sinSeleccion: 'Sélectionnez d’abord une partie de l’onde.',
    mientrasGraba: 'Arrêtez d’abord l’enregistrement.',
    escuchar: 'Écouter',
    parar: 'Arrêter',
    recortar: 'Garder seulement ceci',
    quitar: 'Retirer ceci',
    silenciar: 'Rendre muet',
    fundidoEntrada: 'Fondu d’entrée',
    fundidoSalida: 'Fondu de sortie',
    quitarRuido: 'Retirer le bruit de fond',
    normalizar: 'Ajuster le volume',
    deshacer: 'Annuler',
    rehacer: 'Rétablir',
    nadaQueDeshacer: 'Aucune modification à annuler.',
    nadaQueRehacer: 'Aucune modification à rétablir.',
    descartar: 'Abandonner',
    descartarTitulo: 'Abandonner cet audio ?',
    descartarTexto: 'Ce que vous n’avez pas sauvegardé sera perdu.',
    ecualizador: 'Égaliseur',
    ecualizadorAyuda:
      'Réglez-le pendant l’écoute : ce que vous entendez est ce qui est sauvegardé.',
    preajuste: 'Style',
    propio: 'Personnalisé',
    preajustes: {
      natural: 'Naturelle',
      clara: 'Voix claire',
      podcast: 'Podcast',
      radio: 'Radio',
      calida: 'Chaleureuse',
      telefono: 'Téléphone',
    },
    bandas: ['Graves', 'Corps', 'Médiums', 'Présence', 'Brillance', 'Air'],
    cortarGraves: 'Retirer les chocs et bourdonnements',
    nivelar: 'Voix régulière',
    volumen: 'Volume',
    nombre: 'Nom du fichier',
    formato: 'Format',
    formatoWav: 'WAV : sans perte, idéal pour continuer à éditer. Environ 6 Mo par minute.',
    formatoOgg: 'OGG (Opus) : environ huit fois plus léger, pratique pour l’envoyer par chat.',
    guardar: 'Sauvegarder…',
    guardado: (ruta) => `Sauvegardé dans ${ruta}`,
  },
  acciones: {
    pinTitulo: 'Saisissez votre PIN',
    pinTexto: 'Pour activer une action à distance, votre PIN est nécessaire, ici aussi.',
    pinCampo: 'PIN',
    activar: 'Activer',
  },
  nube: {
    asistente: {
      nubeComo: 'Comment envoyer',
      nubeDirecta: 'Directement',
      nubeDirectaAyuda:
        'WolfCore Dev envoie chaque sauvegarde dans votre cloud avec votre compte, sans rien installer d’autre.',
      nubeApp: 'Avec l’application',
      nubeAppAyuda:
        'WolfCore Dev place chaque sauvegarde dans le dossier que l’application du service synchronise.',
      nubeAppEncontrada: (s: string): string => `Application ${s} trouvée`,
      nubeAppFalta: (s: string): string =>
        `L’application ${s} est introuvable sur cet ordinateur. Téléchargez-la depuis sa page officielle, connectez-vous et relancez la recherche, ou choisissez son dossier.`,
      nubeAppDescargar: (s: string): string => `Télécharger ${s}`,
      nubeAppBuscar: 'Rechercher à nouveau',
      nubeAppElegir: 'Choisir son dossier…',
      nube: 'Envoyer dans le cloud',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud ou Box : directement avec votre compte ou via leur application de bureau.',
      nubeServicio: 'Service',
      nubeCarpeta: 'Dossier dans le cloud',
      nubePrograma:
        'Pour envoyer directement dans le cloud, il faut rclone, un programme libre et gratuit (environ 30 Mo). Il est téléchargé depuis sa page officielle et son empreinte est vérifiée avant usage.',
      nubeProgramaAlterado:
        'Le programme rclone a changé depuis son téléchargement et n’est pas utilisé. Téléchargez-le à nouveau.',
      nubeInstalar: 'Télécharger rclone',
      nubeReinstalar: 'Télécharger à nouveau',
      nubeCuentaLista: (s: string): string => `Compte ${s} connecté`,
      nubeDesconectar: 'Déconnecter',
      nubeCorreo: 'E-mail du compte',
      nubeClave: 'Mot de passe',
      nubeAyudaClave:
        'Il est vérifié avant d’être enregistré et reste chiffré par le système. Un compte MEGA avec validation en deux étapes ne peut pas être connecté ainsi.',
      nubeAyudaNavegador: (s: string): string =>
        `${s} s’ouvrira dans votre navigateur pour vous connecter et donner l’accès. WolfCore Dev ne voit jamais votre mot de passe ; la session reste chiffrée sur cet ordinateur.`,
      nubeConectar: (s: string): string => `Connecter ${s}`,
      nubeCancelar: 'Annuler',
      nubeEsperando:
        'Terminez la connexion dans le navigateur ; cette fenêtre continue seule ensuite.',
      nubeFaltaClave: 'Saisissez l’e-mail et le mot de passe.',
      nubeConectada: (s: string): string => `${s} connecté.`,
      nubeNota:
        'MediaFire et TeleDrive ne peuvent pas être utilisés : ils n’ont pas de connexion prise en charge par rclone.',
      ningunaDetectada:
        'OneDrive, Google Drive ou Dropbox introuvables sur cet ordinateur. Choisissez « Cloud avec votre compte », un autre dossier ou un stockage S3.',
    },
    descripcion:
      'Sauvegardes de vos projets, des bases de WolfCore Dev et de vos réglages dans un dossier synchronisé, directement dans votre cloud (Google Drive, OneDrive, Dropbox, MEGA, pCloud ou Box) ou dans un stockage compatible S3. Jamais de .env, de clés ni de node_modules.',
  },
  portapapeles: {
    lista: {
      nombre: 'Presse-papiers',
      descripcion:
        'Historique de ce que vous copiez (texte et images) pour le recoller avec un raccourci, sous Windows, Linux et macOS.',
    },
    nombre: 'Presse-papiers',
    cerrar: 'Fermer',
    contador: (n: number): string => `${n} sur 15`,
    inactivo: 'L’historique est désactivé. Activez-le dans Outils › Presse-papiers.',
    vacio: 'Rien pour l’instant. Copiez un texte ou une image et il apparaîtra ici.',
    imagen: (a: number, b: number): string => `Image ${a} × ${b}`,
    eliminar: 'Supprimer',
    arrastrar: "Faites glisser pour changer l'ordre (dans la petite fenêtre, aussi Alt+↑ et Alt+↓)",
    pie: (p: string): string =>
      `Choisissez avec les flèches et Entrée : c’est copié et vous collez avec ${p}.`,
    activar: 'Garder ce que je copie',
    activarAyuda: (n: number, a: string): string =>
      `Garde les ${n} derniers textes et images copiés, dans n’importe quel programme. Ouvrez-le avec ${a} et choisissez-en un pour le recoller.`,
    atajoOcupado: (a: string): string =>
      `Un autre programme utilise déjà ${a} : ouvrez l’historique avec le bouton ici.`,
    noPersistente:
      'Le chiffrement du système n’est pas disponible : l’historique s’efface à la fermeture de WolfCore Dev.',
    privacidad:
      'Il est stocké chiffré sur cet ordinateur et n’en sort jamais. Ce qu’un gestionnaire de mots de passe marque comme masqué n’est jamais gardé.',
    abrirVentana: 'Ouvrir la petite fenêtre',
    copiar: 'Copier',
    copiado: (p: string): string => `Copié. Collez avec ${p}.`,
    vaciar: 'Tout vider',
    vaciarTitulo: 'Vider l’historique ?',
    vaciarTexto:
      'Tout l’historique enregistré est effacé. Ce qui est copié maintenant reste dans le presse-papiers.',
    caracteres: (n: number): string => `${n} caractères`,
  },
  certificadosVista: {
    descripcion:
      'Le cadenas https:// de vos projets : ce que c’est, à quoi il sert et où il est reconnu.',
    queEsTitulo: 'Qu’est-ce que c’est ?',
    queEs:
      'Avec HTTPS activé, WolfCore Dev crée sur cet ordinateur sa propre autorité de certification et signe avec elle le certificat de chaque projet, par exemple boutique.test. Le navigateur n’affiche le cadenas que s’il fait confiance à cette autorité.',
    porQueTitulo: 'À quoi ça sert ?',
    porQue:
      'Sans cette confiance, vous verrez « Votre connexion n’est pas privée » et ce qui exige HTTPS cesse de fonctionner : connexion Google, cookies sécurisés, caméra, notifications ou paiements de test.',
    seguroTitulo: 'Est-ce sûr ?',
    seguro:
      'Oui. L’autorité n’existe que sur cet ordinateur, sa clé privée n’en sort jamais et elle ne signe que des domaines locaux. Vous pouvez la retirer à tout moment dans Réglages.',
    dondeTitulo: 'Où est-elle reconnue ?',
    donde:
      'Le système (et avec lui Chrome et Edge) lui fait confiance à sa création. Firefox, Node.js et Python ont leur propre liste : activez-les ici seulement si vos projets les utilisent.',
    falta:
      'Le cadenas ne fonctionne pas encore : le système doit faire confiance à l’autorité de WolfCore Dev. Lors de l’activation, le système vous demandera de confirmer.',
    activar: 'Activer le certificat',
    listo: 'L’autorité est créée et le système lui fait confiance.',
    revisar: 'Vérifier avec le Docteur',
  },
  letsEncrypt: {
    titulo: 'Certificat pour votre propre domaine (Let’s Encrypt)',
    descripcion:
      'Si vous avez un domaine internet, obtenez ici un vrai certificat générique *.votredomaine de Let’s Encrypt, valable dans tout navigateur, par la voie manuelle (sans fournir les clés de votre hébergeur DNS).',
    queEs:
      'L’autorité locale ci-dessus sert aux domaines .test sur cet ordinateur. Un vrai domaine internet exige un certificat d’une autorité publique comme Let’s Encrypt.',
    comodinNota:
      'On demande un certificat générique *.votredomaine (et votredomaine lui-même), ainsi un seul certificat couvre tous vos sous-domaines.',
    pruebas: 'Environnement de test (recommandé la première fois)',
    pruebasNota:
      'L’environnement de test de Let’s Encrypt n’a pas de limites, mais les navigateurs ne reconnaissent pas ses certificats. Utilisez-le pour vous entraîner et désactivez-le pour le certificat définitif.',
    dominio: 'Votre domaine',
    pedir: 'Demander le certificat',
    aceptoTerminos: 'J’accepte les conditions de Let’s Encrypt',
    verTerminos: 'Lire les conditions',
    paso1: 'Étape 1 : créez cet enregistrement dans le DNS de votre domaine',
    paso1Nota:
      'Ouvrez le panneau où vous gérez votre domaine et créez l’enregistrement TXT indiqué. La propagation peut prendre quelques minutes.',
    nombre: 'Nom',
    valor: 'Valeur',
    paso2: 'Étape 2 : vérifiez et émettez',
    paso2Nota:
      'Une fois l’enregistrement créé dans votre DNS, cliquez pour que Let’s Encrypt le vérifie et émette le certificat.',
    emitir: 'Vérifier et émettre',
    emitido: 'Certificat émis et enregistré sur cet ordinateur.',
    guardados: 'Certificats enregistrés',
    sinGuardados: 'Aucun certificat Let’s Encrypt pour l’instant.',
    caducado: 'Expiré',
    renovarPronto: 'À renouveler bientôt',
    vencePronto: (dias: number) =>
      `Expire dans ${dias} ${dias === 1 ? 'jour' : 'jours'} — renouvelez maintenant`,
    borrarConfirma:
      'Supprimer la copie enregistrée de ce certificat ? Cela n’affecte ni votre domaine ni Let’s Encrypt ; cela retire seulement la copie de cet ordinateur.',
    claveNota: 'La clé privée du certificat est conservée sur cet ordinateur et n’en sort jamais.',
    guiaTitulo: 'Comment ça marche',
    guia1:
      'Il vous faut votre propre domaine internet (par exemple mondomaine.com) et l’accès au panneau où son DNS est géré.',
    guia2:
      'WolfCore Dev demande le certificat à Let’s Encrypt et vous montre un enregistrement TXT «_acme-challenge» que vous créez dans votre DNS ; ainsi Let’s Encrypt vérifie que le domaine est le vôtre.',
    guia3:
      'Après vérification, il émet un certificat générique *.votredomaine valable dans tout navigateur et vous prévient avant son expiration pour le renouveler.',
    caducaEn: (dias: number) => `Expire dans ${dias} jour${dias === 1 ? '' : 's'}`,
  },
  doctorAyuda: {
    antivirusAbrir: 'Ouvrir les exclusions',
    antivirusNota:
      'WolfCore Dev n’a pas d’antivirus et n’en a pas besoin : il s’agit de celui de votre ordinateur (sous Windows, Microsoft Defender). Exclure le dossier de WolfCore Dev accélère le démarrage de PHP et des bases de données.',
    antivirusPasos:
      'Dans la fenêtre qui s’ouvre, cliquez sur « Ajouter une exclusion » › « Dossier » et choisissez :',
    antivirusCarpeta: 'Copier le dossier',
    recomprobar: 'Vérifier à nouveau',
  },
  reglasEditor: {
    suyas: 'Personnalisées par vous',
    titulo: 'Contenu du fichier',
    ayuda:
      'Écrivez ici ce que l’IA doit savoir de ce projet. À l’enregistrement, vous voyez ce qui change et une copie du précédent est gardée.',
    ejemplo:
      'Le fichier n’existe pas encore : cliquez sur « Ajouter la fiche du projet » ou écrivez vos règles.',
    avisoSuyas:
      'Vous avez modifié les règles de WolfCore Dev. Une fois enregistrées, elles sont à vous et WolfCore Dev ne les mettra plus à jour.',
    ficha: 'Ajouter la fiche du projet',
    descartar: 'Abandonner les modifications',
    releer: 'Relire',
  },
  habilidades: {
    pestana: 'Compétences',
    intro:
      'Des guides que l’IA suit selon votre question, pour répondre avec méthode et sans inventer. Le Chat les utilise.',
    nueva: 'Nouvelle compétence',
    importar: 'Importer SKILL.md',
    descubrir: 'Découvrir sur GitHub',
    siempre: 'Toujours utiliser',
    incluida: 'Incluse',
    nombre: 'Nom',
    cuando: 'Quand l’utiliser',
    instrucciones: 'Instructions',
    copiar: 'Copier et modifier',
    borrarTitulo: 'Supprimer cette compétence ?',
    importada: 'Relisez le texte avant d’enregistrer : l’IA le suivra à la lettre.',
    contexto: 'Contexte partagé',
    contextoAyuda:
      'Ce que l’IA doit toujours savoir. Le Chat et Zen-Pas le lisent. Avec un modèle dans le cloud, il est envoyé à ce fournisseur : n’écrivez pas de clés.',
    contextoEjemplo:
      'Je travaille avec Laravel et MySQL. Je préfère des réponses courtes avec des exemples.',
    guardado: 'Enregistré.',
    conectar: 'Outils MCP',
    conectarAyuda:
      'Connectez Claude Code, Codex, Cursor et d’autres à vos projets et services WolfCore Dev.',
    conectarBoton: 'Voir les connexions',
    editarTitulo: 'Modifier la compétence',
    incluidas: {
      'wc-sin-inventar': { nombre: 'Sans inventer', descripcion: 'Dans toutes les réponses.' },
      'wc-programar': {
        nombre: 'Programmer',
        descripcion: 'Écrire ou modifier du code, des scripts et des pages web.',
      },
      'wc-depurar': {
        nombre: 'Trouver les erreurs',
        descripcion: 'Messages d’erreur et choses qui ne marchent pas.',
      },
      'wc-sql': {
        nombre: 'Bases de données',
        descripcion: 'Requêtes SQL, tables et conception de données.',
      },
      'wc-redactar': {
        nombre: 'Rédiger et corriger',
        descripcion: 'E-mails, lettres, rapports et correction de textes.',
      },
      'wc-explicar': {
        nombre: 'Expliquer simplement',
        descripcion: 'Comprendre un sujet en partant de zéro.',
      },
    },
  },
  extensiones: {
    plugins: 'Plugins',
    pluginsAyuda:
      'Ils regroupent des compétences et des hooks au format Claude Code. Vous voyez tout leur contenu avant d’installer.',
    pluginsVacio: 'Aucun plugin pour l’instant.',
    deCarpeta: 'Ouvrir un dossier',
    deGithub: 'Depuis GitHub',
    repoAyuda:
      'Une copie est téléchargée pour la consulter. Rien n’est installé ni exécuté avant votre décision.',
    elegirUno: 'Ce dépôt contient plusieurs plugins. Choisissez-en un.',
    verContenido: 'Voir le contenu',
    trae: (h: number, g: number): string => `Compétences : ${h} · Hooks : ${g}`,
    noSirve: 'Non compatible',
    mcp: (x: string): string =>
      `Déclare des serveurs MCP (${x}). Ils s’utilisent depuis Claude Code ou un autre agent, pas d’ici.`,
    instalado: 'Plugin installé.',
    instaladoHooks: 'Plugin installé. Ses hooks attendent votre autorisation.',
    alterado: 'Fichiers modifiés : arrêté',
    quitarPlugin: 'Retirer ce plugin ?',
    quitarHook: 'Retirer ce hook ?',
    hooks: 'Hooks',
    hooksAyuda:
      'Programmes lancés automatiquement à un moment du Chat ou de Modifier avec l’IA. Chacun demande votre autorisation et peut faire sur cet ordinateur tout ce que vous pouvez : n’approuvez que ce que vous comprenez.',
    hooksVacio: 'Aucun hook pour l’instant.',
    encender: 'Autoriser les hooks',
    nuevo: 'Ajouter un hook',
    archivo: 'Choisissez un fichier .js, .php ou .py',
    cambioNota:
      'Si le hook modifie le fichier, ce changement ne pourra plus être annulé depuis Modifier avec l’IA.',
    revisar: 'Vérifier et approuver',
    retirar: 'Retirer l’autorisation',
    aprobar: 'Approuver',
    aprobarTitulo: 'Voici ce qui sera exécuté',
    aprobarNota:
      'Lisez-le avant d’approuver. Si le fichier change ensuite, il s’arrête et vous êtes consulté de nouveau.',
    ultimaBien: 'La dernière exécution s’est bien passée',
    ultimaMal: (s: string): string => `La dernière exécution a échoué : ${s}`,
    cuando: {
      pregunta: 'Avant d’envoyer une question dans le Chat',
      respuesta: 'À la fin d’une réponse du Chat',
      cambio: 'Quand vous acceptez un changement de Modifier avec l’IA',
    },
    permiso: {
      pendiente: 'Sans autorisation',
      aprobado: 'Approuvé',
      cambio: 'Modifié : à vérifier',
      falta: 'Introuvable',
    },
  },
  revisionArreglo: {
    conIa: 'Corriger avec l’IA',
    guia: 'WolfCore Dev corrige en un clic ce qu’il connaît (services, dépendances, base de données). Ce qui est dans le code, l’IA le propose : elle montre chaque changement et vous décidez.',
  },
  pruebasProyecto: {
    que: 'Trouve les tests du projet (les fichiers et commandes qui vérifient que le code fonctionne) et les exécute pour vous.',
    archivosTxt: (n: number): string => (n === 1 ? '1 fichier de test' : `${n} fichiers de test`),
    vacioTitulo: 'Ce projet n’a pas encore de tests',
    vacio:
      'Un test est un petit fichier qui vérifie que quelque chose fonctionne. Avec des tests, vous savez aussitôt si un changement a cassé quelque chose.',
    faltaComposer:
      'Il manque les dépendances PHP (Composer) : installez-les pour exécuter les tests.',
    faltaNode: 'Il manque les dépendances Node : installez-les pour exécuter les tests.',
    instalar: 'Installer les dépendances',
    memoria:
      'Vos données sont protégées : les tests utilisent une base temporaire en mémoire, jamais celle du projet.',
    bloqueada:
      'Exécution impossible : ils utiliseraient la vraie base et pourraient la vider. Videz le cache de configuration (php artisan config:clear) ou indiquez une autre base dans phpunit.xml.',
    crear: 'Créer un test d’exemple',
    creada: (x: string): string => `Test créé : ${x}. Vous pouvez l’exécuter.`,
    crearIa: 'Créer des tests avec l’IA',
    encargoCrear:
      'Créez des tests automatiques pour l’essentiel de ce projet avec l’outil qu’il utilise déjà. Ne modifiez pas le code existant, utilisez des données de test et ne touchez pas à la vraie base de données.',
    fallaron: 'Tests en échec',
    corregirIa: 'Corriger avec l’IA',
    encargoCorregir:
      'Corrigez le projet pour que ces tests passent, sans supprimer ni affaiblir les tests :',
    verMas: (n: number): string => `et ${n} de plus`,
  },
  buscadorServicios: {
    buscar: 'Rechercher un service ou un langage',
    nada: (x: string): string => `Aucun résultat pour « ${x} ».`,
  },
  gitTarjeta: {
    guardarSubir: 'Enregistrer et envoyer',
    guardarSubirAyuda:
      'Voyez ce qui a changé, enregistrez-le dans un commit et envoyez-le au dépôt',
    alDia: 'À jour avec le dépôt',
    comprobado: (x: string): string => `Vérifié : ${x}`,
    traerAyuda: 'Voir ce qui est arrivé dans le dépôt et le récupérer dans ce dossier',
    unir: {
      abrir: 'Fusionner les deux…',
      titulo: 'Fusionner vos changements avec ceux du dépôt',
      mirando: 'Vérification de la fusion…',
      limpia: (a: number, b: number): string =>
        `Ils se fusionnent tout seuls : ${a} d’ici et ${b} du dépôt. Rien n’est perdu d’aucun côté.`,
      sinGuardar:
        'Des changements ne sont pas enregistrés sur cet ordinateur. Enregistrez-les d’abord avec un commit, puis recommencez.',
      choques: (n: number): string =>
        `Les deux côtés ont modifié les mêmes lignes dans ${n} fichier(s). Choisissez lequel garder pour chacun.`,
      todoMio: 'Tout le mien',
      todoSuyo: 'Tout du dépôt',
      mio: 'Le mien',
      suyo: 'Celui du dépôt',
      nota: 'Vous ne décidez que là où ça coince : le reste des changements des deux côtés est conservé. En cas d’échec, tout revient à l’état précédent.',
      faltan: (n: number): string => `Reste à choisir : ${n}`,
      boton: 'Fusionner',
      hecho: 'Changements fusionnés. Vous pouvez maintenant les envoyer au dépôt.',
    },
    ramas: {
      cambiar: 'Changer',
      nueva: 'Créer la branche',
      ejemplo: 'Nom de la nouvelle branche, par exemple correctif-paiement',
    },
    falsas: {
      boton: 'Ce ne sont pas de vraies clés…',
      titulo: 'Êtes-vous sûr que ce ne sont pas des clés ?',
      texto: (r: string): string =>
        `Vérifiez ces fichiers avant de continuer : ${r}. Si l’un contient une vraie clé, toute personne voyant le dépôt pourra l’utiliser.`,
      si: 'Vérifié, inclure',
    },
  },
  desechable: {
    nombre: 'Machine jetable',
    intro:
      'Un Linux complet dans une fenêtre : essayez un installateur, un script ou un fichier douteux et, à la fermeture, tout ce qui s’est passé dedans est effacé.',
    pasos: {
      equipo: {
        titulo: 'Vérifier l’ordinateur',
        explicacion:
          'La machine utilise la virtualisation du processeur et demande au moins 6 Go de mémoire.',
        hecho: 'Cet ordinateur convient.',
      },
      programa: {
        titulo: 'Installer QEMU',
        explicacion:
          'C’est le programme libre qui fait fonctionner la machine. Il s’installe une seule fois.',
        hecho: 'QEMU est installé.',
      },
      imagen: {
        titulo: 'Choisir le système',
        explicacion:
          'Il est téléchargé une fois depuis le site officiel, puis vérifié pour s’assurer que personne ne l’a modifié.',
      },
      abrir: {
        titulo: 'Ouvrir',
        explicacion:
          'Choisissez si vous voulez voir un de vos dossiers à l’intérieur et si elle aura accès au réseau.',
      },
    },
    sinKvm:
      'Ce système ne propose pas KVM, la virtualisation de Linux. Mettez à jour le noyau ou activez-la dans le BIOS/UEFI, puis vérifiez à nouveau.',
    sinPermiso:
      'Votre utilisateur n’a pas encore le droit d’utiliser la virtualisation. Collez cette commande dans le terminal, fermez la session et reconnectez-vous :',
    sinOrden:
      'Installez QEMU depuis le gestionnaire de logiciels de votre distribution, puis vérifiez à nouveau.',
    noArm: 'Elle ne publie pas d’image pour le processeur de cet ordinateur.',
    verificar: 'Vérification que l’image est bien l’officielle…',
    seguir: 'Reprendre le téléchargement',
    descargada: 'Téléchargée',
    borrar: 'Supprimer cette image ? Vous récupérez l’espace et pourrez la télécharger à nouveau.',
    vacia: 'Sans aucun de vos dossiers',
    carpetaAyuda:
      'À l’intérieur, il apparaît comme une clé USB en lecture seule : une copie sans node_modules, vendor ni .git, de 450 Mo maximum.',
    redAyuda:
      'Avec le réseau activé, ce que sert cet ordinateur est visible à l’intérieur sur http://10.0.2.2.',
    abierta: 'La machine est ouverte dans une autre fenêtre. Fermez-la pour l’effacer.',
    mostrar: 'Afficher le fichier',
    otros: 'Autres programmes de machines virtuelles',
    proyecto: 'Ouvrir dans une machine jetable',
    incorporada: 'Incluse dans PHP',
    memoria: (gb: number): string => `Cet ordinateur a ${gb} Go de mémoire et il en faut 6.`,
    descargar: (tam: string): string => `Télécharger (${tam})`,
    sistemas: {
      fedora: 'Bureau GNOME, avec les logiciels les plus récents.',
      ubuntu: 'La plus connue, dans sa version à support long.',
      debian: 'Stable et sobre, avec le bureau GNOME.',
      arch: 'Console uniquement : pour ceux qui connaissent déjà Linux.',
    },
    utm: {
      titulo: 'L’utiliser avec UTM',
      pasos: [
        'Téléchargez l’image ici et cliquez sur « Afficher le fichier ».',
        'Dans UTM, choisissez « Créer une nouvelle machine virtuelle », « Virtualiser » puis « Linux ».',
        'Dans « Image ISO de démarrage », choisissez le fichier téléchargé, avec 4 Go de mémoire.',
        'Pour qu’elle ne garde rien, ouvrez-la avec « Exécuter sans enregistrer les modifications ».',
      ],
    },
  },
  unix: {
    terminalAbierta:
      'Un terminal s’est ouvert avec la commande. Saisissez-y votre mot de passe puis, une fois terminé, cliquez sur « {boton} ».',
    sinPaquete:
      'Ce système n’a pas de paquet pour l’installer d’ici. Téléchargez-le depuis sa page officielle :',
    noDisponibles: 'Pas de version officielle pour {sistema} : {nombres}.',
    pgIncluido:
      'Il est fourni avec PostgreSQL. Si votre version ne l’inclut pas, installez-en une plus récente dans Services › Versions.',
    hosts:
      'Ouvrez un terminal, collez cette commande et appuyez sur Entrée. Il vous demandera votre mot de passe.',
    terminalSistema: 'Celui du système',
    terminalAyuda:
      'Celui qu’ouvre « Terminal » dans les projets, avec le PHP et les variables de chacun.',
    cortafuegos:
      'WolfCore Dev ne modifie pas le pare-feu. Si le vôtre bloque la connexion, exécutez cette commande dans un terminal : elle n’ouvre que ce port.',
    cli: 'Pilotez WolfCore Dev depuis le terminal : wolf status, wolf use php@8.4, wolf share, wolf logs. Ne fonctionne que si l’application est ouverte.',
    fuenteTerm:
      'Les terminaux ne changent pas de police tout seuls. Ici, elle est appliquée à VS Code en changeant une seule clé de sa configuration. Dans votre terminal, choisissez-la dans ses préférences.',
    descomprimir:
      'Ouvre ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 et tar.xz. Sous Linux, 7z et RAR demandent « bsdtar » : c’est le paquet libarchive-tools sur Debian et Ubuntu, bsdtar sur Fedora et libarchive sur Arch.',
    ruby: 'Ruby s’installe dans son propre dossier, sans toucher au PATH. Les gems avec extensions natives demandent les outils de compilation de votre système.',
    podmanSin:
      'Podman exécute les conteneurs dans une machine virtuelle légère. Cet ordinateur n’en a pas encore : c’est pourquoi Podman ne répond pas.',
    podmanCrear:
      'L’image officielle de la machine Podman est téléchargée (environ 1 Go) et créée une seule fois.',
    gestor:
      'L’installation passe par le gestionnaire de paquets de votre système. Vous verrez d’abord la commande exacte.',
    hermes:
      'Hermes Agent n’a pas d’application de bureau et son installateur est un script sans empreinte publiée : WolfCore Dev ne l’exécute pas. Suivez son guide officiel.',
    posh: 'Oh My Posh affiche une invite en couleurs avec les données Git dans Bash et Zsh. WolfCore Dev le télécharge avec son empreinte vérifiée et n’écrit qu’un bloc balisé dans votre fichier de démarrage, avec aperçu et copie.',
    poshPerfil: 'Fichier de démarrage de votre shell',
    poshFuente:
      'Si vous préférez le faire à la main, exécutez cette commande dans un terminal ou téléchargez une police sur nerdfonts.com. Choisissez-la ensuite dans les préférences de votre terminal.',
    poshLista: 'Police Nerd Font et thème Oh My Posh pour Bash et Zsh.',
  },
  codigos: {
    'desechable.no_cumple':
      'Il manque une étape avant d’ouvrir la machine. Vérifiez à nouveau dans Outils › Machine jetable.',
    'desechable.ocupada':
      'Cette machine est ouverte ou en cours de téléchargement. Fermez-la ou attendez la fin.',
    'desechable.sin_espacio':
      'Il n’y a pas assez d’espace pour l’image : il faut {necesarios} Go et il reste {libres} Go.',
    'desechable.carpeta_grande':
      'Le dossier dépasse {maximo} Mo, le maximum accepté par la machine. Choisissez-en un plus petit.',
    'desechable.no_abrio': 'Impossible d’ouvrir la machine. {detalle}',
    'extensiones.no_valido':
      'Ce dossier n’est pas un plugin utilisable : ni compétences, ni hooks, ni serveurs MCP.',
    'extensiones.con_enlaces':
      'Le plugin contient un lien ({ruta}) qui pourrait pointer hors de son dossier. Il n’a pas été ouvert.',
    'extensiones.muy_grande':
      'Le plugin est trop volumineux (maximum {archivos} fichiers et {megas} Mo).',
    'extensiones.sin_confirmar': 'Confirmez avant de continuer.',
    'extensiones.cambio': 'Le contenu a changé. Vérifiez-le de nouveau avant d’approuver.',
    'extensiones.bloqueado': 'Le hook « {nombre} » a arrêté la question. {detalle}',
    'git.unir_fallo': 'Fusion impossible. Le projet est resté tel quel. {detalle}',
    'git.sin_identidad':
      'Indiquez d’abord qui signe les commits : nom et e-mail dans Voir le dépôt › Changements.',
    'git.rama_invalida':
      'Ce nom de branche n’est pas valide : utilisez lettres, chiffres, tirets ou /.',
    'git.rama_existe': 'Une branche porte déjà ce nom.',
    'git.rama_fallo': 'Impossible de changer de branche. {detalle}',
    'pruebas.base_real':
      'Les tests utiliseraient la vraie base de données et pourraient la vider : ils n’ont pas été exécutés.',
    'copias.nube_sin_programa':
      'rclone, le programme qui envoie dans le cloud, est absent. Téléchargez-le dans Sauvegardes › Configurer › Cloud avec votre compte.',
    'copias.nube_sin_cuenta': 'Connectez d’abord votre compte cloud dans Sauvegardes › Configurer.',
    'copias.nube_sesion':
      'Le cloud a refusé la session (expirée, accès retiré ou mot de passe incorrect). Reconnectez le compte.',
    'copias.nube_sin_espacio':
      'Votre cloud n’a pas de place pour la sauvegarde. Libérez de l’espace ou gardez moins de sauvegardes.',
    'copias.nube_red':
      'Impossible de joindre le cloud. Vérifiez la connexion Internet et réessayez.',
    'copias.nube_fallo': 'Le cloud a répondu par une erreur. Réessayez dans quelques minutes.',
    'copias.nube_sin_respuesta':
      'La connexion n’a pas été terminée dans le navigateur en 5 minutes. Appuyez de nouveau sur Connecter et acceptez l’autorisation sur la page qui s’ouvre.',
    'ia.bloqueada':
      'Le fournisseur a bloqué la réponse avec ses filtres de contenu. Reformulez la demande ou utilisez un autre modèle.',
    'escritorio.sin_cliente':
      'Aucun programme de Bureau à distance sur cet ordinateur. Sous Linux, installez FreeRDP ou Remmina ; sur Mac, installez « Windows App » depuis l’App Store. Cliquez ensuite de nouveau sur Se connecter.',
    'escritorio.no_abrio':
      'Le Bureau à distance s’est fermé aussitôt : vérifiez le nom d’utilisateur et le mot de passe, et que cet utilisateur peut se connecter par le Bureau à distance.',
    'sftp.nombre_invalido':
      'Ce nom n’est pas valable sur le serveur : pas de barre oblique et pas de nom vide.',
    'sftp.cancelado': 'Le transfert a été annulé.',
    'sftp.no_existe': 'Cet élément n’est plus sur le serveur : relisez le dossier.',
    'sftp.sin_permiso':
      'Votre utilisateur n’a pas ce droit sur le serveur. Essayez dans votre dossier personnel ou connectez-vous avec un autre utilisateur.',
    'sftp.disco_lleno': 'Il n’y a plus d’espace sur le disque : libérez de la place et réessayez.',
    'sftp.fallo': 'Le serveur n’a pas pu terminer l’opération. Relisez le dossier et réessayez.',
    'sftp.solo_archivos':
      'Seuls des fichiers isolés peuvent être envoyés et téléchargés. Compressez le dossier pour le transférer en entier.',
    'sftp.ya_existe':
      'Il y a déjà un élément nommé « {nombre} » sur le serveur : choisissez un autre nom.',
    'sftp.no_reemplazable':
      '« {nombre} » est un dossier sur le serveur et ne peut pas être remplacé par un fichier.',
    'sftp.carpeta_no_vacia': 'Le dossier n’est pas vide : supprimez d’abord son contenu.',
    'sftp.no_disponible':
      'Ce serveur ne permet pas de voir ses fichiers par SSH (SFTP désactivé). Le terminal continue de fonctionner.',
    'sftp.ocupado': 'Un transfert est déjà en cours : attendez la fin ou annulez-le.',
    'proyectos.destino_no_elegido':
      'Clonez dans votre dossier de projets ou dans un dossier choisi avec « Choisir un dossier ».',
    'copias.nube_cancelada': 'La connexion a été annulée.',
    'copias.nube_carpeta':
      'Le nom du dossier cloud n’est pas valide : utilisez lettres, chiffres, espaces, points, tirets ou parenthèses.',
    'cast.no_existe': 'Cet enregistrement n’est plus dans le dossier.',
    'cast.no_guardada':
      'Impossible de sauvegarder l’enregistrement. Vérifiez l’espace libre et les autorisations du dossier de données, puis cliquez sur « Réessayer ».',
    'telegram.cambio_no_guardado':
      'La modification n’a pas pu être enregistrée sur le disque : tout reste comme avant. Vérifiez l’espace et les autorisations du dossier de données, puis réessayez.',
    'telegram.espera_sin_aviso':
      "L'attente de 24 h doit pouvoir prévenir quelqu'un : associez d'abord une discussion Telegram ou WhatsApp, ou utilisez le code de récupération ou celui de l'e-mail.",
  },
};
