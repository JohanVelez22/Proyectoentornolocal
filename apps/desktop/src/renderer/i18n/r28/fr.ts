import type { TextosR28 } from './es';

export const r28Fr: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Créez ou importez un tunnel WireGuard et activez-le comme service Windows. Il sert à vous connecter de façon chiffrée à votre serveur ou à votre réseau privé.',
    privadaNunca:
      'La clé privée est générée sur votre ordinateur et n’en sort jamais : elle n’est ni affichée ni envoyée à cet écran.',
    guiaTitulo: 'Comment fonctionne WireGuard ici',
    guia1:
      'WireGuard est un VPN moderne : il relie votre ordinateur à un autre extrémité (un serveur ou un réseau) par un tunnel chiffré.',
    guia2:
      'À la CRÉATION d’un tunnel, WolfCore Dev génère la paire de clés sur votre ordinateur. La clé privée est stockée protégée et n’est pas affichée ; copiez la clé PUBLIQUE et donnez-la au serveur.',
    guia3:
      'À l’IMPORT d’un `.conf`, une copie propre est enregistrée. Si le fichier contient des commandes système (PostUp/PreUp/PostDown/PreDown), elles vous sont montrées, mais par sécurité elles NE sont PAS appliquées.',
    guia4:
      'ACTIVER un tunnel l’installe comme service Windows et demande une autorisation d’administrateur. Le nom et la destination (Endpoint) sont confirmés d’abord.',
    guia5:
      'Le programme WireGuard doit être installé sur l’ordinateur (depuis le site officiel). WolfCore Dev vérifie sa signature avant de l’utiliser.',
    necesitaInstalar:
      'Pour activer des tunnels, le programme WireGuard doit être installé sur l’ordinateur.',
    enlaceDescarga: 'Télécharger WireGuard (site officiel)',
    instalarVerificado: 'Installer WireGuard (vérifié)',
    instaladoOk: 'WireGuard a été installé.',
    errorInstalar: 'Impossible d’installer WireGuard.',
    yaInstalado: 'WireGuard est déjà installé sur l’ordinateur.',
    instalarNota:
      'WolfCore Dev télécharge la version officielle épinglée (1.1.1), vérifie son empreinte et sa signature, puis l’installe avec une autorisation administrateur.',

    tusTuneles: 'Vos tunnels',
    sinTuneles: 'Aucun tunnel pour l’instant. Créez-en un ou importez un fichier `.conf`.',
    estadoActivo: 'Actif',
    estadoInactivo: 'Inactif',
    estadoAusente: 'Non installé',
    activar: 'Activer',
    desactivar: 'Désactiver',
    verDetalle: 'Voir les détails',

    crearTitulo: 'Créer un tunnel',
    importarTitulo: 'Importer un .conf',

    nombre: 'Nom du tunnel',
    nombreEjemplo: 'maison, bureau…',
    nombreAyuda:
      'Lettres, chiffres et « - », « _ », « . » (jusqu’à 32). Ce sera le nom du service Windows.',
    direcciones: 'Adresses (Address)',
    direccionesAyuda:
      'Votre IP dans le VPN, p. ex. 10.0.0.2/32. Séparez-en plusieurs par des virgules.',
    dns: 'DNS (facultatif)',
    dnsAyuda: 'Serveurs DNS du VPN, p. ex. 1.1.1.1. Séparez-en plusieurs par des virgules.',
    listenPort: 'Port d’écoute (facultatif)',
    peerTitulo: 'Pair (Peer)',
    clavePublicaPeer: 'Clé publique du serveur',
    endpoint: 'Endpoint (hôte:port)',
    endpointAyuda: 'L’adresse publique du serveur, p. ex. vpn.exemple.com:51820.',
    allowedIPs: 'IP autorisées (AllowedIPs)',
    allowedIpsAyuda: 'Quel trafic passe par le VPN. 0.0.0.0/0, ::/0 envoie tout.',
    presharedKey: 'Clé pré-partagée (facultatif)',
    crear: 'Créer le tunnel',
    creado: 'Tunnel créé. Donnez cette clé PUBLIQUE au serveur pour terminer la connexion :',
    copiarPublica: 'Copier la clé publique',
    privadaGuardada:
      'La clé privée a été enregistrée et protégée sur votre ordinateur ; elle n’est jamais affichée.',
    listo: 'Terminé',

    pegar: 'Collez ici le contenu du fichier `.conf`',
    revisar: 'Vérifier',
    revisionTitulo: 'Ceci sera importé :',
    comandosAviso:
      'Le fichier contient des commandes système (PostUp/PreUp/PostDown/PreDown). Par sécurité, elles NE seront PAS appliquées :',
    importarGuardar: 'Importer et enregistrer',
    importado: 'Tunnel importé.',

    detalleTitulo: 'Détails du tunnel',
    clavePublica: 'Clé publique',
    clavePrivada: 'Clé privée (masquée)',

    borrarConfirma:
      'Le tunnel enregistré sera supprimé. Cela ne désactive pas un tunnel déjà actif ; désactivez-le d’abord si nécessaire.',

    activarTitulo: 'Activer le tunnel',
    activarTexto: (nombre: string, endpoint: string): string =>
      `« ${nombre} » va être activé, en se connectant à ${endpoint}. Windows demandera une autorisation d’administrateur.`,
    activarSinEndpoint: (nombre: string): string =>
      `« ${nombre} » va être activé. Windows demandera une autorisation d’administrateur.`,
    activarOk: 'Activer',
    activado: 'Tunnel activé.',
    desactivado: 'Tunnel désactivé.',
    errorActivar: 'Impossible d’activer le tunnel.',
    errorDesactivar: 'Impossible de désactiver le tunnel.',
    noCopiado: 'Impossible de copier.',
  },
  codigos: {
    'archivos.ruta_invalida': 'Ce chemin n’est pas valide.',
    'archivos.nombre_invalido':
      'Ce nom n’est pas valide : n’utilisez pas de séparateurs de dossier ni de caractères spéciaux.',
    'archivos.no_existe': 'Cela n’est plus ici : relisez le dossier.',
    'archivos.no_carpeta': 'Ce n’est pas un dossier.',
    'archivos.sin_permiso': 'Vous n’avez pas l’autorisation pour cela.',
    'archivos.disco_lleno': 'Il n’y a plus d’espace sur le disque.',
    'archivos.fallo': 'L’opération sur les fichiers n’a pas pu aboutir.',
    'archivos.ya_existe': 'Il y a déjà un élément nommé « {nombre} ».',
    'archivos.sin_confirmar': 'La suppression doit être confirmée.',
    'archivos.no_borrado': 'Impossible d’envoyer à la corbeille.',
    'red.ruta_invalida': 'Ce chemin réseau n’est pas valide.',
    'red.nombre_invalido': 'Ce nom n’est pas valide.',
    'red.sin_acceso':
      'Windows n’a pas encore accès à ce partage. Utilisez « Se connecter avec Windows ».',
    'red.no_encontrado': 'Ce partage réseau est introuvable.',
    'red.no_carpeta': 'Ce n’est pas un dossier.',
    'red.fallo': 'Impossible de lire le partage réseau.',
    'red.ya_existe': 'Il existe déjà un élément nommé « {nombre} ».',
    'red.no_agregado': 'Ce partage réseau n’est pas dans la liste. Ajoutez-le d’abord.',
    'wireguard.ya_existe': 'Il y a déjà un tunnel nommé « {nombre} ».',
    'wireguard.sin_confirmacion': 'L’action doit être confirmée.',
    'wireguard.no_borrado': 'Impossible d’envoyer le tunnel à la corbeille.',
    'wireguard.arch_no_soportada':
      'Il n’y a pas d’installateur pour l’architecture de cet ordinateur.',
    'wireguard.descarga_fallida': 'Impossible de télécharger l’installateur de WireGuard.',
    'wireguard.instalador_sha':
      'L’installateur téléchargé ne correspond pas à l’empreinte épinglée ; il n’a pas été installé.',
    'wireguard.instalador_firma':
      'La signature de l’installateur n’est pas valide ; il n’a pas été installé.',
    'optimizar.ajuste_desconocido': 'Ce réglage d’optimisation n’est pas reconnu.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'Créer ou importer des tunnels WireGuard et les activer comme service Windows.',
  },
};
