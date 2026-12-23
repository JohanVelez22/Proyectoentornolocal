import type { TextosPiezasTerminal } from './es';

export const piezasTerminalFr: TextosPiezasTerminal = {
  lista: {
    nombre: 'Utilitaires de terminal',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta et plus encore, avec leur intégration au shell, ainsi que des effets amusants à essayer.',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      'Cet élément n’est pas proposé sur ce système ou avec ce gestionnaire.',
    'herramientas.pieza_gestor_ausente':
      '{gestor} est introuvable sur cet ordinateur : installez-le ou choisissez un autre gestionnaire.',
    'herramientas.pieza_requiere_terminal':
      'Ceci nécessite des autorisations (sudo) : ouvrez-le dans un terminal avec la commande et exécutez-le vous-même.',
    'herramientas.pieza_instalacion_fallo':
      'L’installation ne s’est pas terminée correctement (code {codigo}).',
    'herramientas.pieza_no_instalada': 'Installez-le d’abord pour pouvoir l’essayer.',
    'herramientas.pieza_ocupado':
      'Une installation est déjà en cours : attendez qu’elle se termine.',
  },
  ui: {
    introPersonalizar:
      'Autocomplétion, icônes dans les listes et historique pour PowerShell, Zsh et Bash. Chaque élément s’installe avec un gestionnaire officiel et s’active par un bloc balisé dans son fichier de configuration, avec aperçu et copie de sauvegarde.',
    introUtilidades:
      'Des outils en ligne de commande très utiles et quelques effets amusants. Ils s’installent avec des gestionnaires officiels qui vérifient l’intégrité ; ce qui nécessite des autorisations, vous l’exécutez vous-même dans un terminal.',
    titulo: 'Autocomplétion, icônes et historique',
    destino: 'Où',
    esteEquipo: 'Cet ordinateur',
    wslDe: (distro: string) => `WSL : ${distro}`,
    sinWsl:
      'Sous Windows, Zsh, Bash et les effets fonctionnent dans WSL. Installez une distribution avec l’outil WSL pour les utiliser ici.',
    usuarioWsl: (usuario: string) => `Utilisateur de la distribution : ${usuario}`,
    cargando: 'Vérification de ce qui est installé…',
    seccionInstalar: 'Installer',
    seccionConfigurar: 'Activer dans le shell',
    seccionUtilidades: 'Utilitaires',
    seccionIntegracion: 'Intégration au shell (facultatif)',
    seccionEfectos: 'Effets amusants',
    funcionaEn: 'Fonctionne sous :',
    soloWslChip: 'Windows (WSL uniquement)',
    avisoSoloWsl:
      'Sous Windows, cela ne fonctionne que dans WSL : choisissez une distribution dans « Où » pour l’installer.',
    noDisponible: 'Non disponible sur ce système.',
    instalado: (version: string) => `Installé (version ${version})`,
    instaladoSinVersion: 'Installé',
    noInstalado: 'Non installé',
    instalarCon: (gestor: string) => `Installer avec ${gestor}`,
    sinGestor:
      'Aucun gestionnaire officiel ne permet de l’installer ici : consultez la page du projet.',
    paginaOficial: 'Page officielle',
    asiSeVe: 'Aperçu',
    probar: 'Essayer',
    probarAyuda: 'S’ouvre dans un terminal séparé. Pour quitter, appuyez sur q ou Ctrl+C.',
    probando: 'Un terminal avec l’effet a été ouvert.',
    comandoApp: 'Exactement cette commande sera exécutée, sans droits d’administrateur :',
    comandoTerminal:
      'Nécessite des autorisations (sudo) : un terminal s’ouvrira avec cette commande et vous l’y exécuterez.',
    comandoCopiar:
      'Copiez-la et exécutez-la vous-même dans votre terminal (l’application ne l’exécute pas).',
    acuerdosWinget: (nombre: string, id: string) =>
      `Les contrats de licence de ${nombre} (${id}) et de la source winget seront acceptés.`,
    comandoExacto: 'Commande exacte qui sera exécutée :',
    instalarAhora: 'Installer',
    instalando: 'Installation…',
    abrirTerminal: 'Ouvrir un terminal avec la commande',
    terminalAbierta:
      'Un terminal avec la commande a été ouvert. Vérifiez à nouveau une fois terminé.',
    instaladoOk: 'Installation terminée. Ouvrez un nouveau terminal pour l’utiliser.',
    comprobar: 'Vérifier à nouveau',
    archivo: 'Fichier',
    activo: 'Activé',
    vistaPrevia: 'Aperçu',
    quitar: 'Retirer',
    aplicarPoner: 'Activer',
    aplicarQuitar: 'Retirer le bloc',
    sinCambios: 'Aucune modification : le fichier est déjà ainsi.',
    aplicado: 'Fichier mis à jour. Ouvrez un nouveau terminal pour le voir.',
    copia: (ruta: string) => `Copie du fichier précédent : ${ruta}`,
    modoNoRestaurado:
      'Impossible de rétablir les autorisations du fichier dans WSL : vérifiez-les avec ls -l.',
    usa: (nombres: string) => `Nécessite : ${nombres}`,
    nota: 'WolfCore Dev écrit uniquement un bloc entre les balises « # >>> WolfCore Dev » et laisse le reste intact. Le retirer rend au fichier son état d’origine.',
    esteEquipoWindows: 'Windows (cet ordinateur)',
    destinoAyuda:
      "Choisissez où l'installer : sur ce Windows ou dans une distribution Linux de WSL.",
    instalarEnWsl: (distro: string) => `Installer dans WSL (${distro})`,
    instalarWslPrimero: "Installer d'abord WSL",
    scriptOficial: 'Script officiel',
  },
  piezas: {
    psreadline:
      'Prédictions issues de l’historique pendant la saisie, menus avec Tab et recherche.',
    terminalIcons:
      'Icônes et couleurs par type de fichier lors du listage des dossiers dans PowerShell.',
    psfzf: 'Relie fzf à PowerShell : Ctrl+R pour l’historique et Ctrl+T pour les fichiers.',
    poshGit: 'État Git dans l’invite et complétion Tab des commandes git.',
    completionPredictor:
      'Prédictions issues de la complétion de PowerShell, dans la liste de PSReadLine (PowerShell 7.2 ou ultérieur).',
    zsh: 'Shell moderne avec autocomplétion avancée ; la base d’Oh My Zsh.',
    ohmyzsh: 'Framework de configuration pour Zsh avec thèmes et plugins.',
    zshAutosuggestions:
      'Suggère en gris la commande d’après votre historique ; acceptez-la avec la flèche →.',
    zshSyntaxHighlighting: 'Colore les commandes pendant la saisie et signale les erreurs.',
    bashCompletion: 'Complétion avec Tab pour des centaines de programmes dans Bash.',
    lsd: 'ls avec icônes et couleurs (alternative à eza).',
    fzf: 'Recherche floue dans les fichiers, l’historique et toute liste.',
    zoxide: 'cd intelligent : z projet saute au dossier que vous utilisez le plus.',
    bat: 'cat avec coloration syntaxique et numéros de ligne.',
    ripgrep: 'Recherche de texte dans les dossiers, très rapide (rg).',
    fd: 'Recherche de fichiers par nom, plus simple et plus rapide que find.',
    eza: 'ls moderne avec icônes, couleurs et état Git.',
    delta: 'Différences Git lisibles, avec couleurs et mise en évidence.',
    lazygit: 'Interface Git dans le terminal, au clavier.',
    tealdeer: 'tldr : exemples pratiques et courts pour chaque commande.',
    fastfetch: 'Résumé du système avec le logo du système d’exploitation.',
    btop: 'Moniteur de CPU, mémoire, disque, réseau et processus (btop4win sous Windows).',
    atuin:
      'Historique avec recherche complète dans SQLite ; ici en local uniquement, sans synchronisation.',
    pipes: 'Des tuyaux colorés qui se propagent sur l’écran.',
    cbonsai: 'Un bonsaï qui pousse dans le terminal.',
    asciiquarium: 'Un aquarium animé en ASCII.',
    ttyClock: 'Grande horloge numérique dans le terminal.',
    cmatrix: 'La pluie verte de Matrix.',
    lavat: 'Lampe à lave animée.',
  },
  integraciones: {
    'ps-autocompletado':
      'Prédictions en liste pendant la saisie et menu avec Tab (PSReadLine 2.2 ou ultérieur).',
    'ps-historial':
      'Historique sans doublons, enregistré immédiatement ; les flèches recherchent selon ce qui est déjà saisi.',
    'ps-iconos': 'Charge Terminal-Icons à l’ouverture de PowerShell.',
    'ps-git':
      'Charge posh-git à l’ouverture de PowerShell (avec Oh My Posh, son invite reste prioritaire).',
    'ps-predictor':
      'Charge CompletionPredictor et active les prédictions des plugins (PowerShell 7 uniquement).',
    autocompletado:
      'Zsh : menu de complétion et zsh-autosuggestions. Bash : bash-completion et Tab insensible à la casse.',
    resaltado: 'Charge zsh-syntax-highlighting (placé à la fin du fichier).',
    historial:
      'Historique étendu, partagé entre terminaux et sans doublons ; les flèches recherchent selon ce qui est déjà saisi.',
    'iconos-ls': 'ls, ll et lt avec icônes grâce à eza (ou lsd si eza est absent).',
    fzf: 'Ctrl+R recherche dans l’historique et Ctrl+T dans les fichiers.',
    zoxide: 'Active la commande z pour passer d’un dossier à l’autre.',
    bat: 'cat utilise désormais bat (sous Debian et Ubuntu, il s’appelle batcat).',
    delta: 'Git utilise delta pour afficher les différences (dans .gitconfig).',
    atuin:
      'Ctrl+R avec atuin, en local uniquement : rien n’est synchronisé sauf si vous créez un compte.',
  },
};
