/** Textos de «Optimizar Windows» (R29) en francés. */
import type { TextosR29 } from './es';

export const r29Fr: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: 'Libérer de l’espace disque',
    titulo: 'Optimiser Windows',
    intro:
      'Des réglages RÉVERSIBLES pour un Windows plus léger et plus respectueux de la vie privée, pensés pour un poste de développement. Avant toute application, l’état précédent est enregistré et un aperçu vous est présenté ; « Annuler » le restaure.',
    noWindows: 'Cet outil est réservé à Windows.',

    guiaTitulo: 'Comment cela fonctionne et ce qui n’est PAS modifié',
    guia1:
      'Choisissez les réglages souhaités et cliquez sur « Appliquer » : WolfCore Dev enregistre d’abord l’état précédent et vous demande une confirmation qui ÉNUMÈRE tout ce qui va changer.',
    guia2:
      'Les réglages de confidentialité et d’apparence ne demandent pas d’autorisation d’administrateur. Ceux des services et de l’alimentation, si : ils sont tous appliqués ensemble avec UNE seule demande d’administrateur.',
    guia3:
      '« Annuler » restaure exactement l’état qui existait avant votre dernière application (valeur et type d’origine, ou suppression de ce qui n’existait pas).',
    guia4:
      'Les changements d’apparence et de confidentialité sont pleinement visibles après le redémarrage de l’Explorateur ou la fermeture de session. Vous pouvez utiliser le bouton « Redémarrer l’Explorateur » quand vous le souhaitez.',
    guia5:
      'La sécurité n’est JAMAIS modifiée : ni Defender, ni le Firewall, ni le Contrôle de compte d’utilisateur (UAC), ni Windows Update, ni SmartScreen, ni l’isolation du noyau, ni BitLocker, ni le fichier « hosts ».',

    cargando: 'Lecture de l’état actuel…',
    catPrivacidad: 'Confidentialité',
    catVisual: 'Performances visuelles',
    catServicios: 'Services non essentiels',
    catEnergia: 'Alimentation',
    catRendimiento: 'Performance',
    catComodidad: 'Confort',

    sinAdmin: 'Sans administrateur',
    necesitaAdmin: 'Demande un administrateur',
    yaAplicado: 'Déjà appliqué',
    noDisponible: 'Non disponible sur cet ordinateur',

    seleccionarTodo: 'Tout sélectionner',
    seleccionarMinimo: 'Le strict minimum',
    limpiar: 'Effacer la sélection',
    aplicar: 'Appliquer la sélection',
    deshacer: 'Annuler le dernier changement',
    reiniciarExplorador: 'Redémarrer l’Explorateur',

    reversibleNota:
      'Tout est réversible : l’état précédent est enregistré et « Annuler » le restaure. Rien n’est appliqué sans votre confirmation.',
    reinicioNota:
      'Certains changements d’apparence sont pleinement visibles après le redémarrage de l’Explorateur ou la fermeture de session.',
    nadaSeleccionado: 'Choisissez au moins un réglage.',
    aplicadoOk: 'Réglages appliqués.',
    deshechoOk: 'L’état précédent a été restauré.',
    exploradorOk: 'Explorateur redémarré.',
    cancelado: 'Annulé ; rien n’a été modifié.',
    denegado: 'Aucune confirmation n’a été donnée, rien n’a donc été modifié.',
    aislado:
      'Bloqué : il s’agit d’un dossier de données de test, donc rien de réel n’a été modifié.',
    error: 'L’opération n’a pas pu être effectuée.',
    ignorados:
      'Certaines entrées enregistrées n’étaient pas valides et ont été laissées telles quelles (rien n’a été modifié en dehors de la liste).',

    minimoEtiqueta: 'Inclus dans « Le minimum seulement »',
    deshacerTitulo: 'Annuler : ceci sera rétabli',
    deshacerNada: 'Rien à annuler pour l’instant.',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: 'Identifiant de publicité',
    ajPublicidadDetalle:
      'Désactive l’identifiant que les applications utilisent pour personnaliser les publicités.',
    ajPublicidadRiesgo: 'Sans risque ; les publicités seront moins personnalisées.',
    ajExperienciasNombre: 'Expériences personnalisées',
    ajExperienciasDetalle:
      'Désactive l’utilisation des données de diagnostic pour personnaliser les conseils et les publicités. Les mises à jour ne sont pas concernées.',
    ajExperienciasRiesgo: 'Sans risque.',
    ajRegistroAppsNombre: 'Suivi des applications ouvertes',
    ajRegistroAppsDetalle:
      'Cesse d’enregistrer les applications que vous ouvrez pour les proposer dans le menu Démarrer.',
    ajRegistroAppsRiesgo:
      'Sans risque ; le menu Démarrer ne suggère plus les applications récentes.',
    ajContenidoNombre: 'Contenu et applications suggérés',
    ajContenidoDetalle:
      'Supprime le contenu suggéré et les applications mises en avant dans le menu Démarrer et les Paramètres.',
    ajContenidoRiesgo: 'Sans risque.',
    ajTransparenciaNombre: 'Effets de transparence',
    ajTransparenciaDetalle: 'Supprime les effets de transparence pour alléger la composition.',
    ajTransparenciaRiesgo: 'Purement esthétique.',
    ajAnimacionesNombre: 'Animations',
    ajAnimacionesDetalle:
      'Supprime les animations lors de la réduction/l’agrandissement des fenêtres et celles de la barre des tâches.',
    ajAnimacionesRiesgo: 'Purement esthétique ; l’interface paraît plus rapide.',
    ajXboxNombre: 'Services Xbox',
    ajXboxDetalle:
      'Passe en « Manuel » les services Xbox, dont un environnement de développement n’a pas besoin en arrière-plan.',
    ajXboxRiesgo:
      'Sans risque : si vous utilisez Xbox ou la Game Bar, ils démarrent quand c’est nécessaire.',
    ajMapasNombre: 'Téléchargement de cartes',
    ajMapasDetalle: 'Passe en « Manuel » le service de téléchargement des cartes hors connexion.',
    ajMapasRiesgo: 'Sans risque si vous n’utilisez pas de cartes hors connexion.',
    ajTelemetriaNombre: 'Télémétrie (DiagTrack)',
    ajTelemetriaDetalle:
      'Met le service de télémétrie de Windows (Expériences des utilisateurs connectés) sur «Manuel».',
    ajTelemetriaRiesgo:
      'Sans risque ; la télémétrie minimale exigée par Windows reste active, jamais totalement coupée.',
    ajFaxNombre: 'Service de télécopie',
    ajFaxDetalle:
      'Met le service de télécopie, inutile à un environnement de développement, sur «Manuel».',
    ajFaxRiesgo: 'Sans risque si vous n’envoyez pas de fax depuis ce PC.',
    ajSysmainNombre: 'SysMain (Superfetch)',
    ajSysmainDetalle:
      'Met SysMain sur «Manuel». Proposé seulement si le disque de Windows est un SSD, où son préchargement n’aide guère.',
    ajSysmainRiesgo: 'Sans risque sur SSD ; sur disque mécanique, il n’est même pas proposé.',
    ajUltimoAccesoNombre: 'Horodatage NTFS du dernier accès',
    ajUltimoAccesoDetalle:
      'Désactive l’horodatage NTFS du «dernier accès» : Windows cesse d’écrire la date à chaque lecture d’un fichier.',
    ajUltimoAccesoRiesgo:
      'Sans risque en usage normal ; un outil de sauvegarde qui s’appuie sur cette date pourrait le remarquer.',
    ajPolTelemetriaNombre: 'Télémétrie de Windows au minimum',
    ajPolTelemetriaDetalle:
      'Règle la stratégie de données de diagnostic sur «Requis» (le niveau de base, le minimum sous Windows 11 Pro). Elle ne la désactive pas : le niveau 0 est réservé aux éditions Enterprise et nuirait à la distribution des mises à jour.',
    ajPolTelemetriaRiesgo:
      'Aucun risque de sécurité ; ne désactive jamais les mises à jour. Comme c’est une stratégie, Paramètres affichera «Certains paramètres sont gérés par votre organisation».',
    ajCopilotNombre: 'Supprimer Windows Copilot',
    ajCopilotDetalle:
      'Applique la stratégie qui désactive Windows Copilot (l’assistant IA intégré) sur tout le système. Effet limité sur les versions récentes (24H2/25H2) : là, l’app Copilot se désinstalle à part.',
    ajCopilotRiesgo:
      'Sans risque ; supprime seulement le bouton et le volet Copilot. Réversible avec «Annuler».',
    ajRecallNombre: 'Désactiver l’analyse de Recall',
    ajRecallDetalle:
      'Applique DisableAIDataAnalysis : Windows cesse d’analyser les captures pour Recall. Ne supprime pas le composant.',
    ajRecallRiesgo:
      'Sans risque ; une fonction IA qui enregistre votre activité cesse de collecter. Réversible.',
    ajBusquedaWebNombre: 'Pas de recherche web dans le menu Démarrer',
    ajBusquedaWebDetalle:
      'Applique la stratégie qui retire les suggestions web et Bing de la zone de recherche du menu Démarrer.',
    ajBusquedaWebRiesgo:
      'Sans risque ; la recherche locale reste, seule l’interrogation du web cesse. Réversible.',
    ajWidgetsNombre: 'Désactiver Widgets et Actualités',
    ajWidgetsDetalle:
      'Applique AllowNewsAndInterests=0 : masque le panneau Widgets et «Actualités et champs d’intérêt» de la barre des tâches.',
    ajWidgetsRiesgo: 'Sans risque ; retire seulement ce panneau. Réversible avec «Annuler».',
    ajEdgeTelemetriaNombre: 'Télémétrie d’Edge au minimum',
    ajEdgeTelemetriaDetalle:
      'Applique des stratégies Edge : désactive l’envoi de métriques, la personnalisation par diagnostic et les recommandations.',
    ajEdgeTelemetriaRiesgo:
      'Sans risque ; ne touche ni SmartScreen ni la sécurité du navigateur. Réversible.',
    ajArranqueRapidoNombre: 'Désactiver le démarrage rapide',
    ajArranqueRapidoDetalle:
      'Met HiberbootEnabled à 0. Windows s’éteint complètement au lieu de mettre le noyau en veille prolongée ; le démarrage est un peu plus lent mais plus propre, sans toucher à la veille prolongée.',
    ajArranqueRapidoRiesgo:
      'Sans risque ; corrige souvent les arrêts incomplets et les soucis après mise à jour. Réversible avec «Annuler».',
    ajHibernacionNombre: 'Désactiver la veille prolongée',
    ajHibernacionDetalle:
      'Exécute «powercfg /hibernate off» : libère hiberfil.sys (plusieurs Go) et retire l’option Veille prolongée. Cela désactive aussi le démarrage rapide.',
    ajHibernacionRiesgo:
      'Sur un portable, sans veille prolongée il n’y a pas de veille hybride : si la batterie se vide pendant la veille, le travail non enregistré est perdu. Réversible avec «Annuler».',
    ajEnergiaNombre: 'Mode « Performances élevées »',
    ajEnergiaDetalle:
      'Active le mode de gestion de l’alimentation « Performances élevées » pour éviter le bridage lors des compilations et dans les services.',
    ajEnergiaRiesgo:
      'Sur un ordinateur portable, la batterie se décharge plus vite ; il est possible de revenir au mode précédent.',
    ajAppsFondoNombre: 'Applications en arrière-plan',
    ajAppsFondoDetalle:
      'Empêche les applications du Store de s’exécuter en arrière-plan pour votre compte (effet limité sous Windows 11, où cela se gère par application).',
    ajAppsFondoRiesgo: 'Sans risque ; chaque application fonctionne à l’ouverture.',
    ajAnunciosBloqueoNombre: 'Publicités sur l’écran de verrouillage',
    ajAnunciosBloqueoDetalle:
      'Supprime les anecdotes, conseils et publicités de Windows Spotlight sur l’écran de verrouillage.',
    ajAnunciosBloqueoRiesgo: 'Sans risque ; plus aucune promotion affichée.',
    ajGrabacionNombre: 'Enregistrement en arrière-plan (Game Bar)',
    ajGrabacionDetalle:
      'Désactive l’enregistrement en arrière-plan de la Game Bar (Xbox DVR), qui consomme CPU et disque.',
    ajGrabacionRiesgo: 'Sans risque ; vous pouvez encore enregistrer manuellement.',
    ajExtensionesNombre: 'Afficher les extensions de fichier',
    ajExtensionesDetalle:
      'Affiche l’extension de tous les fichiers (.exe, .txt…) dans l’Explorateur.',
    ajExtensionesRiesgo: 'Sans risque ; aide à reconnaître les fichiers et à éviter les pièges.',
    crearPuntoEtiqueta: 'Créer un point de restauration avant d’appliquer',
    crearPuntoNota:
      'Windows demandera l’autorisation deux fois : une pour le point de restauration et une pour appliquer les modifications.',
    bateriaNota:
      '« Hautes performances » a été laissé décoché pour économiser la batterie ; cochez-le si l’ordinateur est branché.',
    puntoRecienteTitulo: 'Un point de restauration récent existe déjà',
    puntoRecienteMsg:
      'Windows a déjà créé un point de restauration dans les dernières 24 heures et n’en crée pas un autre aussi vite. Vous pouvez appliquer les modifications en utilisant le point récent.',
    puntoUsarlo: 'Appliquer en l’utilisant',
    puntoApagadaTitulo: 'La protection du système est désactivée',
    puntoApagadaMsg:
      'Impossible de créer un point de restauration car la protection du système est désactivée. Vous pouvez l’activer vous-même dans Windows, ou appliquer les modifications sans point.',
    puntoFalloTitulo: 'Le point de restauration n’a pas pu être créé',
    puntoFalloMsg:
      'Windows n’a pas pu créer le point de restauration. Vous pouvez réessayer plus tard ou appliquer les modifications sans point.',
    aplicarSinPunto: 'Appliquer sans point',
  },
  inicio: {
    titulo: 'Programmes au démarrage',
    intro:
      'Les programmes qui démarrent avec Windows sur votre compte. En désactiver un ne le désinstalle ni n’efface rien : Windows cesse simplement de le lancer, et « Annuler » le remet tel qu’il était.',
    guiaTitulo: 'Comment ça marche et ce qui n’est PAS touché',
    guia1:
      'Vous verrez les programmes au démarrage de VOTRE compte (pas ceux de tout l’ordinateur). Utilisez l’interrupteur de chacun pour le désactiver ou le réactiver.',
    guia2:
      'Aucune autorisation d’administrateur n’est requise : seul l’état de démarrage de votre propre compte est modifié.',
    guia3:
      'Le programme et son raccourci ne sont jamais supprimés : on indique seulement si Windows doit le lancer, comme le Gestionnaire des tâches.',
    guia4: '« Annuler » restaure l’état exact d’avant votre dernière modification.',
    guia5:
      'Les entrées de sécurité (antivirus, Sécurité Windows) ne peuvent pas être désactivées. Les pilotes du matériel (audio, touches, pavé tactile) sont affichés avec un avertissement.',
    cargando: 'Lecture des programmes au démarrage…',
    vacio: 'Aucun programme au démarrage sur votre compte.',
    ubicRun: 'Compte (registre)',
    ubicRun32: 'Compte (registre, 32 bits)',
    ubicCarpeta: 'Dossier de démarrage',
    estadoHabilitado: 'Activé',
    estadoDeshabilitado: 'Désactivé',
    etiquetaSeguridad: 'Sécurité',
    etiquetaControlador: 'Pilote',
    avisoSeguridad: 'Entrée de sécurité : elle ne peut pas être désactivée.',
    avisoOem:
      'C’est un pilote du matériel ; le désactiver peut affecter l’audio, les touches ou le pavé tactile.',
    necesitaAdmin: 'Requiert l’administrateur',
    deshabilitar: 'Désactiver',
    habilitar: 'Activer',
    deshacer: 'Annuler',
    recargar: 'Actualiser',
    deshacerTitulo: 'Annuler la dernière modification',
    deshacerMensaje: 'L’état de démarrage précédent de ces entrées sera restauré :',
    deshacerNada: 'Aucune modification à annuler.',
    hechoOk: 'Modifications appliquées.',
    deshechoOk: 'L’état précédent a été restauré.',
    omitidosNota:
      'Des entrées qui n’existent plus, étaient déjà dans cet état ou sont de sécurité ont été ignorées.',
    aislado: 'Dans l’environnement isolé, les programmes au démarrage sont en lecture seule.',
    error: 'L’opération n’a pas pu être terminée.',
  },
  apps: {
    titulo: 'Applications Windows',
    intro:
      'Désinstallez de VOTRE compte les applications du Microsoft Store dont vous ne voulez plus (comme Copilot). Cela ne concerne que votre utilisateur et ne demande pas d’administrateur. Attention : aucune annulation ; pour les récupérer, réinstallez-les depuis le Microsoft Store.',
    guiaTitulo: 'Fonctionnement et ce qui n’est PAS modifié',
    guia1:
      'Cochez les applications à supprimer et cliquez sur « Désinstaller ». Tout commence décoché.',
    guia2:
      'Cela ne concerne que VOTRE utilisateur (pas tout le poste) et ne demande PAS d’administrateur.',
    guia3:
      'Seules des applications connues du Microsoft Store sont proposées. Jamais le Store lui-même, le navigateur, les composants système ni ce que Windows marque comme non supprimable.',
    guia4:
      'Aucune annulation automatique : pour récupérer une application, réinstallez-la depuis le Microsoft Store (un lien est proposé si connu).',
    guia5:
      'Elle ne retire que la copie de VOTRE compte : elle ne touche ni aux autres comptes, ni au système, ni à la sécurité.',
    cargando: 'Lecture des applications installées…',
    vacio: 'Aucune application de la liste n’est installée dans votre compte.',
    desinstalar: 'Désinstaller',
    recargar: 'Actualiser',
    reinstalar: 'Réinstaller depuis le Microsoft Store',
    buscarTienda: 'Cherchez-la dans le Microsoft Store',
    hechoOk: 'Applications désinstallées.',
    fallidasNota: 'Certaines n’ont pas pu être désinstallées.',
    aislado: 'Dans l’environnement isolé, les applications sont en lecture seule.',
    error: 'Impossible de terminer l’opération.',
    ningunaSel: 'Cochez au moins une application.',
  },
  fichaApps: {
    nombre: 'Applications Windows',
    descripcion:
      'Désinstallez de votre compte des applications du Store inutilisées, comme Copilot.',
  },
  servidoresDns: {
    titulo: 'Serveurs DNS',
    intro:
      'Changez le serveur DNS de votre ordinateur pour un serveur connu (Cloudflare, Google ou Quad9), ou laissez-le en automatique. Choisissez un fournisseur et les connexions réseau concernées. Vous pouvez revenir en arrière avec « Annuler ».',
    guiaTitulo: 'Comment ça marche et ce que ça ne touche pas',
    guia1:
      'Choisissez un fournisseur DNS et cochez les connexions réseau voulues, puis appuyez sur « Appliquer ».',
    guia2:
      'Le DNS est comme le « carnet d’adresses » d’internet : il traduit les noms (exemple.com) en adresses. Le changer peut rendre la navigation plus rapide ou plus privée.',
    guia3:
      'Seuls des fournisseurs connus et leurs adresses fixes sont proposés : vous ne saisissez jamais d’adresse à la main. Seules les connexions réelles et actives apparaissent, jamais un VPN ni un adaptateur virtuel.',
    guia4:
      '« Automatique (DHCP) » rend le DNS fourni par votre box. « Annuler » restaure exactement ce qui existait avant le dernier changement.',
    guia5:
      'Le changement demande une autorisation d’administrateur dans une fenêtre Windows. L’état précédent est enregistré d’abord, pour pouvoir l’annuler.',
    cargando: 'Lecture des connexions réseau…',
    vacio: 'Il n’y a aucune connexion réseau physique active.',
    proveedor: 'Fournisseur DNS',
    interfaces: 'Connexions réseau',
    actual: 'Actuel :',
    personalizado: 'personnalisé',
    aplicar: 'Appliquer',
    deshacer: 'Annuler',
    recargar: 'Actualiser',
    hechoOk: 'Serveur DNS changé.',
    deshechoOk: 'DNS rétabli à l’état précédent.',
    aislado: 'Dans l’environnement isolé, les serveurs DNS sont en lecture seule.',
    fallo: 'Le changement n’a pas pu aboutir.',
    sinProveedor: 'Choisissez un fournisseur DNS.',
    ningunaSel: 'Cochez au moins une connexion réseau.',
    accesoAConsulta: 'Consulter le DNS d’un domaine',
    accesoDesdeConsulta: 'Changer les serveurs DNS de l’ordinateur',
  },
  ficha: {
    nombre: 'Optimiser Windows',
    descripcion:
      'Réglages réversibles de confidentialité, de performances et de services, avec « Annuler ».',
  },
  fichaInicio: {
    nombre: 'Programmes au démarrage',
    descripcion: 'Désactivez ce qui démarre avec Windows sur votre compte, de façon réversible.',
  },
  fichaServidoresDns: {
    nombre: 'Serveurs DNS',
    descripcion:
      'Changez le DNS de l’ordinateur pour Cloudflare, Google ou Quad9, ou laissez-le automatique.',
  },
};
