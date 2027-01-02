/**
 * Textes de l’interface en français (fr-FR). Mêmes clés et mêmes signatures de fonction que es.ts
 * (un test le vérifie). Glossaire fixe : service, instance, site, tunnel, sauvegarde, avis ;
 * Doctor et WolfCore Dev ne se traduisent pas. Vouvoiement à l’impératif, jamais de « tu ».
 */
import type { Textos } from './es';
import { githubFr } from './github/fr';
import { terminalRemotaFr } from './terminalRemota/fr';
import { agendaFr } from './agenda/fr';
import { editoresFr } from './editores/fr';
import { piezasTerminalFr } from './piezasTerminal/fr';
import { instalacionesFr } from './instalaciones/fr';
import { exportarProyectoFr } from './exportarProyecto/fr';
import { topologiaFr } from './topologia/fr';
import { q10Fr } from './q10/fr';
import { q8Fr } from './q8/fr';
import { q11Fr } from './q11/fr';
import { qa022Fr } from './qa022/fr';
import { r11Fr } from './r11/fr';
import { textosP8 } from './p8';
import { r17Fr } from './r17';
import { r18Fr } from './r18';
import { r19Fr } from './r19';
import { r22Fr } from './r22';
import { r23Fr } from './r23';
import { r24Fr } from './r24';
import { r25Fr } from './r25';
import { r26Fr } from './r26';
import { r27Fr } from './r27';
import { r28Fr } from './r28';
import { r29Fr } from './r29';
import { trasladoFr } from './traslado/fr';
import { p10Fr } from './p10/fr';
import { p4vozFr } from './p4voz/fr';
import { p4Fr } from './p4/fr';
import { p5Fr } from './p5/fr';
import { p11aFr } from './p11a/fr';
import { p11dFr } from './p11d/fr';
import { r20Fr } from './r20/fr';
import { r21Fr } from './r21/fr';
import { p11cFr } from './p11c/fr';
import { p2Fr } from './p2/fr';
import { p3Fr } from './p3/fr';
import { p6Fr } from './p6/fr';
import { p7Fr } from './p7/fr';
import { p11bFr } from './p11b/fr';
import { p11eFr } from './p11e/fr';
import { reporteFr } from './reporte/fr';
import { q5bFr } from './q5b/fr';
import { telegramPantallaFr } from './telegramPantalla/fr';
import { p12Fr } from './p12/fr';

const plural = (n: number, uno: string, varios: string): string =>
  `${n} ${Math.abs(n) < 2 ? uno : varios}`;

const p8Fr = textosP8('fr');

export const fr: Textos = {
  app: {
    nombre: 'WolfCore Dev',
    /** Desplegable con búsqueda: nada coincide con lo escrito. */
    desplegableSinResultados: (q: string) => `Aucun résultat pour « ${q} ».`,
    lema: 'Votre environnement local, prêt à travailler',
    version: 'Version',
  },
  copiaCliente: {
    titulo: 'Nouvelle copie pour un client',
    abrir: 'Nouvelle copie pour un client',
    descripcion: (nombre: string): string =>
      `Crée un nouveau projet avec le code de « ${nombre} », avec une base de données vide et un .env neuf.`,
    origen: 'Projet source',
    avisoDatos:
      'Seul le code est copié. Ni les données, ni les téléversements, ni les secrets, ni le .env ne sont copiés : le client part de zéro.',
    conBase: 'Créer une base de données neuve et vide',
    sinBase: 'Sans base de données : configurez-la ensuite dans le gestionnaire de .env.',
    instalarDependencias: 'Installer les dépendances (Composer, npm) après la copie',
    crear: 'Créer la copie',
    creando: 'Copie en cours…',
    errorSinProyecto: 'Choisissez un projet source.',
    publicarSubdominio: 'Publier avec un sous-domaine…',
    corregir: 'Corriger',
    reanudar: 'Reprendre la copie',
    deshacer: {
      boton: 'Annuler ce qui a été créé',
      titulo: 'Annuler la copie ?',
      texto:
        'Le dossier, la base de données et le projet créés par cette copie seront supprimés. Le projet d’origine n’est pas touché. Cette action est irréversible.',
      confirmar: 'Annuler ce qui a été créé',
      hecho: 'La copie a été annulée.',
    },
  },
  dominios: {
    descripcion:
      'Tous vos projets avec leur domaine, leurs sous-domaines, le fournisseur du tunnel et leur état. Depuis ici, vous pouvez activer « Ouvrir au démarrage » et gérer les sous-domaines. Les projets contenant des données réelles n’apparaissent pas ici : ils ne sont pas publiés.',
    cuenta: {
      conectada: 'Compte Cloudflare connecté',
      noConectada: 'Aucun compte Cloudflare connecté',
      gestionar: 'Gérer dans Tunnels',
    },
    limitesTitulo: 'Limites de l’offre gratuite de Cloudflare',
    limites:
      'Jusqu’à 200 sous-domaines par domaine et 1 000 tunnels par compte. Les limites exactes et l’usage de votre compte s’affichent dans le tableau de bord Cloudflare.',
    columnas: {
      proyecto: 'Projet',
      subdominios: 'Sous-domaines',
      proveedor: 'Fournisseur',
      direccionPublica: 'Adresse publique',
      estado: 'État',
      abrirAlIniciar: 'Ouvrir au démarrage',
      acciones: 'Actions',
    },
    proveedor: {
      cloudflareNombre: 'Cloudflare (domaine propre)',
      cloudflareRapido: 'Cloudflare rapide',
      ngrok: 'ngrok',
      expose: 'Expose',
      tailscale: 'Tailscale',
      ninguno: 'Aucun tunnel',
    },
    estadoApagado: 'Éteint',
    abrirAlIniciar: 'Ouvrir au démarrage',
    soloDominioPropio: 'Uniquement pour les tunnels de domaine propre (Cloudflare nommé).',
    configurarTunel: 'Configurer le tunnel',
    configEnProyectos:
      '« Configurer le tunnel » ouvre ce projet dans Projets, où se règlent le tunnel et son fournisseur.',
    vacioTitulo: 'Aucun domaine pour l’instant',
    vacio: 'Créez un projet avec un domaine pour le voir ici et le publier via un tunnel.',
    irAProyectos: 'Aller aux Projets',
  },
  nav: {
    dominios: 'Domaines',
    ayuda: 'Aide',
    inicio: 'Accueil',
    proyectos: 'Projets',
    agentes: 'Agents',
    servicios: 'Services',
    basesDeDatos: 'Bases de données',
    correo: 'Courrier',
    php: 'PHP',
    ia: 'IA',
    tuneles: 'Tunnels',
    contenedores: 'Conteneurs',
    herramientas: 'Outils',
    doctor: 'Doctor',
    depuracion: 'Débogage',
    confianza: 'Certificats',
    registros: 'Journaux',
    ajustes: 'Réglages',
    telegram: 'Contrôle à distance',
    contraer: 'Réduire le menu',
    expandir: 'Développer le menu',
  },
  resumenGlobal: {
    servicios: (n: number) => plural(n, 'service actif', 'services actifs'),
    tuneles: (n: number) => plural(n, 'tunnel actif', 'tunnels actifs'),
    cargando: 'Connexion au noyau…',
    conErrores: 'avec des erreurs',
    sinConexion: 'Pas de connexion au noyau',
    /** Texte court de la pastille (toujours visible, 14 caractères au plus). */
    cortoApagado: 'Tout éteint',
    cortoEncendidos: (n: number) => plural(n, 'actif', 'actifs'),
    cortoErrores: (n: number) => `${n} en erreur`,
    cortoCargando: 'Connexion…',
    cortoSinConexion: 'Hors connexion',
    irAServicios: 'Ouvrir Services',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre} : erreur`,
    variosErrores: (n: number) => `${n} services en erreur`,
    irAlServicio: 'Aller au service',
    problemasInicio: (n: number) => `${n} ${n === 1 ? 'problème' : 'problèmes'} dans Accueil`,
  },
  estado: {
    encendido: 'Allumé',
    apagado: 'Éteint',
    iniciando: 'Démarrage…',
    error: 'Erreur',
    externo: 'Externe',
    activo: 'Actif',
    aviso: 'Attention',
  },
  acciones: {
    aumentar: 'Augmenter',
    disminuir: 'Diminuer',
    irA: (destino: string) => `Aller à ${destino}`,
    elegirOpcion: 'Choisissez une option',
    ejemploPrefijo: 'Ex. :',
    encender: 'Allumer',
    apagar: 'Éteindre',
    iniciarTodo: 'Tout démarrer',
    detenerTodo: 'Tout arrêter',
    abrir: 'Ouvrir',
    copiar: 'Copier',
    copiado: 'Copié dans le presse-papiers',
    copiarCompleto: 'Copier le texte complet',
    guardar: 'Enregistrer',
    cerrar: 'Fermer',
    abrirCarpeta: 'Ouvrir le dossier',
    abrirCarpetaFallo:
      "Impossible d'ouvrir le dossier : le fichier a peut-être été déplacé ou supprimé.",
    instalar: 'Installer',
    reintentar: 'Réessayer',
    cancelar: 'Annuler',
    borrar: 'Supprimer',
    editar: 'Modifier',
    duplicar: 'Dupliquer',
    renovar: 'Renouveler',
    masAcciones: 'Plus d’actions',
    actualizar: 'Mettre à jour',
    quitar: 'Retirer',
    reinstalar: 'Réinstaller',
  },
  errores: {
    titulo: 'L’action n’a pas pu aboutir',
    arranque: 'Impossible de lire l’état de l’environnement',
    desconocido: 'Une erreur inattendue s’est produite.',
    uacHuerfano:
      'Si une fenêtre d’autorisation de Windows apparaît, vous pouvez l’annuler : elle ne fait plus rien.',
    /** Détails que le noyau envoie sous forme de code dans une erreur. */
    detalles: {
      'sintaxis.comillas_sin_cerrar': 'guillemets non fermés',
      'sintaxis.tras_comillas': 'il manque un espace ou « ; » après les guillemets',
      'sintaxis.punto_y_coma_inesperado': '« ; » sans directive',
      'sintaxis.llave_inesperada': '« { » sans directive',
      'sintaxis.falta_punto_y_coma': 'il manque « ; » à la fin de la directive',
      'sintaxis.sobra_llave': 'une « } » en trop',
      'sintaxis.falta_llave': 'il manque une « } »',
    },
    codigos: {
      'acme.fallo': 'Impossible de terminer la demande auprès de Let’s Encrypt.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt ne voit pas encore l’enregistrement TXT « _acme-challenge ». Vérifiez que vous l’avez créé dans le DNS de votre domaine et réessayez dans quelques minutes.',
      'acme.pedido_caducado': 'La demande à Let’s Encrypt a expiré. Recommencez.',
      ...terminalRemotaFr.codigos,
      ...agendaFr.codigos,
      ...p7Fr.codigos,
      ...editoresFr.codigos,
      ...githubFr.codigos,
      ...p11dFr.codigos,
      ...r20Fr.codigos,
      ...r21Fr.codigos,
      ...r28Fr.codigos,
      ...piezasTerminalFr.codigos,
      ...instalacionesFr.codigos,
      ...exportarProyectoFr.codigos,
      ...p11cFr.codigos,
      'sitios.servidor_web_invalido': 'Choisissez Nginx ou Apache.',
      'sitios.servidor_web_tipo':
        'Ce type de projet ne peut pas être servi par Apache : seulement PHP et statique.',
      'sitios.servidor_web_sin_confirmar': 'Confirmez le changement de serveur web du site.',
      'pruebas.sin_confirmar': 'Appuyez sur « Lancer les tests » pour confirmer la commande.',
      'pruebas.sin_ejecutor': 'Impossible de trouver comment lancer les tests de ce projet.',
      'pruebas.comando_cambio':
        'La commande des tests a changé depuis son affichage : vérifiez-la de nouveau.',
      'pruebas.en_curso': 'Les tests de ce projet sont déjà en cours.',
      'pruebas.sin_gestor':
        'Le Node de ce projet n’inclut pas corepack pour lancer {gestor} : utilisez npm ou installez une autre version de Node.',
      'revision.sin_confirmar': 'La correction doit d’abord être confirmée.',
      'revision.sin_copia':
        'La base n’a pas pu être copiée, rien n’a donc été modifié. Vérifiez qu’elle est démarrée dans Services et qu’il reste de l’espace disque.',
      'revision.opcion_invalida': 'Les options de vérification ne sont pas valides.',
      'revision.no_disponible':
        'La vérification n’est pas disponible. Fermez et rouvrez WolfCore Dev, puis réessayez.',
      'revision.en_curso': 'Une vérification est déjà en cours. Attendez sa fin ou arrêtez-la.',
      'contenedores.compose_proyecto_ajeno':
        "Il existe déjà des conteneurs portant le nom de ce projet Compose, lancés depuis un autre dossier. Rien n'est modifié, pour ne pas mélanger les projets.",
      'contenedores.compose_proveedor':
        'Ce fichier Compose déclare un fournisseur (provider) : Compose exécuterait sur votre ordinateur un programme du dossier du projet. Il ne sera ni démarré ni arrêté.',
      'contenedores.no_detenido':
        "Seul un conteneur arrêté peut être supprimé. Arrêtez-le d'abord.",
      'contenedores.imagen_en_uso':
        'Un conteneur utilise cette image : elle ne peut pas être supprimée.',
      'contenedores.sin_archivo_compose':
        "Ce projet n'a ni compose.yaml ni docker-compose.yml dans son dossier.",
      'contenedores.sin_compose':
        "{motor} n'a pas Compose disponible. Installez le module Compose du moteur (Docker Desktop l'inclut déjà).",
      'ia.uso_destino_existe':
        "Un fichier portant ce nom existe déjà (.csv a été ajouté). Choisissez un autre nom pour ne pas l'écraser.",
      'ia.uso_no_guardado':
        "Impossible d'enregistrer l'historique d'utilisation de l'IA. Vérifiez l'espace disque et les droits du dossier de données.",
      'ia.uso_sin_confirmar':
        "Confirmez avant de supprimer l'historique d'utilisation de l'IA : c'est irréversible.",
      'herramientas.juego_invalido': 'Donnée non valide dans l’extrait : {campo}.',
      'herramientas.juego_sin_runtime':
        '{lenguaje} n’est pas installé. Installez-le depuis Versions.',
      'herramientas.juego_ocupado': 'Un extrait est déjà en cours d’exécution.',
      'herramientas.juego_no_lanza':
        'Impossible de démarrer l’interpréteur. Vérifiez que la version est toujours installée.',
      'herramientas.voz_ruta_voz':
        "Le dossier où la voix est installée contient des caractères que le programme de voix ne gère pas (par exemple, des lettres d'un autre alphabet). Déplacez le dossier de données de l'application vers un chemin sans ces caractères.",
      'herramientas.transcripcion_ruta_modelo':
        "Le dossier où le modèle est installé contient des caractères que le programme de transcription ne gère pas (par exemple, des lettres d'un autre alphabet). Déplacez le dossier de données de l'application vers un chemin sans ces caractères.",
      'herramientas.motor_sin_confirmar': 'Il faut confirmer le téléchargement avant d’installer.',
      'herramientas.motor_desconocido':
        'Ce paquet n’existe pas dans le catalogue ou n’est pas installé.',
      'herramientas.motor_ocupado':
        'Une installation est déjà en cours. Attendez qu’elle se termine.',
      'herramientas.salida_invalida': 'Cela ne peut pas être enregistré avec ce type de fichier.',
      'herramientas.ocr_fallo': 'Impossible de lire le texte de l’image.',
      'herramientas.ocr_ocupada': 'Une lecture est déjà en cours. Attendez qu’elle se termine.',
      'herramientas.ocr_sin_motor': 'La lecture d’images n’est pas disponible dans cette fenêtre.',
      'herramientas.ocr_imagen_grande':
        'L’image est trop grande pour être lue ({ancho}×{alto} px ; maximum {maximo}).',
      'herramientas.ocr_idioma': 'Choisissez entre une et trois langues parmi celles installées.',
      'herramientas.ocr_idioma_no_instalado':
        'La langue « {idioma} » n’est pas installée. Installez-la avant de lire.',
      'herramientas.ocr_plazo': 'La lecture a duré plus de {segundos} s et a été annulée.',
      'herramientas.ocr_cancelada': 'Lecture annulée.',
      'herramientas.ocr_opciones': 'Les options de lecture ne sont pas valides.',
      'herramientas.voz_fallo': 'Impossible de convertir le texte en voix.',
      'herramientas.voz_ocupada': 'Une conversion est déjà en cours. Attendez qu’elle se termine.',
      'herramientas.voz_sin_motor': 'Le programme de voix n’est pas installé.',
      'herramientas.voz_no_instalada': 'Cette voix n’est pas installée.',
      'herramientas.voz_texto_vacio': 'Saisissez le texte que vous voulez écouter.',
      'herramientas.voz_texto_largo':
        'Le texte est trop long pour être converti d’un coup (maximum {maximo} caractères).',
      'herramientas.voz_plazo': 'La conversion a duré plus de {segundos} s et a été annulée.',
      'herramientas.voz_cancelada': 'Conversion annulée.',
      'herramientas.transcripcion_fallo': 'Impossible de transcrire l’audio.',
      'herramientas.transcripcion_ocupada':
        'Une transcription est déjà en cours. Attendez qu’elle se termine.',
      'herramientas.transcripcion_sin_motor': 'Le programme de transcription n’est pas installé.',
      'herramientas.transcripcion_sin_modelo': 'Le modèle choisi n’est pas installé.',
      'herramientas.transcripcion_formato':
        'Ce format audio ne peut pas être transcrit. Formats pris en charge : {formatos}.',
      'herramientas.transcripcion_archivo': 'Impossible de lire cet audio.',
      'herramientas.transcripcion_grande':
        'L’audio est trop long ou trop lourd (maximum {maximo}).',
      'herramientas.transcripcion_vacia': 'L’audio est vide ou ne contient pas de voix.',
      'herramientas.transcripcion_plazo':
        'La transcription a duré plus de {segundos} s et a été annulée.',
      'herramientas.transcripcion_cancelada': 'Transcription annulée.',
      'grabacion.config_invalida': 'Les réglages de l’enregistrement ne sont pas valides.',
      'grabacion.sin_confirmar': 'Il faut d’abord confirmer ce qui sera enregistré.',
      'grabacion.ocupada': 'Un enregistrement est déjà en cours.',
      'grabacion.fuente_invalida':
        'Cet écran ou cette fenêtre n’est plus disponible. Actualisez la liste.',
      'grabacion.area_invalida': 'La zone choisie n’est pas valide. Choisissez-la de nouveau.',
      'grabacion.no_disponible': 'Impossible d’enregistrer l’écran sur cet ordinateur.',
      'grabacion.permiso_denegado':
        'Le système n’autorise pas l’enregistrement de l’écran. Accordez l’autorisation dans les réglages du système.',
      'grabacion.sin_grabacion': 'Il n’y a aucun enregistrement à sauvegarder.',
      'grabacion.trozo_invalido':
        'L’enregistreur a envoyé des données non valides et s’est arrêté.',
      'grabacion.escritura_fallo':
        'Impossible d’écrire l’enregistrement sur le disque. Vérifiez l’espace libre.',
      'grabacion.destino_invalido': 'Impossible d’enregistrer à cet emplacement.',
      'grabacion.destino_existe': 'Un fichier portant ce nom existe déjà ; il n’est pas écrasé.',
      'herramientas.wsl_faltan_requisitos':
        'Il manque des programmes dans la distribution ({faltan}). Installez-les avec les commandes du guide (elles demandent votre mot de passe Linux), puis réessayez.',
      'herramientas.wsl_instalacion_fallo':
        'L’installateur officiel ne s’est pas terminé correctement (code {codigo}). Aucun de vos fichiers n’a été modifié ; vérifiez la connexion internet et réessayez.',
      'herramientas.config_sin_confirmar':
        'Confirmez la modification avant de continuer : rien n’a été écrit.',
      'herramientas.tema_invalido':
        'Le thème Oh My Posh n’est pas valide ou a changé depuis son téléchargement. Téléchargez de nouveau les thèmes.',
      'herramientas.path_respaldo_distinto':
        'La copie de sauvegarde a changé depuis son affichage : elle n’a pas été appliquée. Rouvrez-la et vérifiez-la.',
      'herramientas.path_respaldo_ajeno':
        'Cette copie ne date pas de cette session : elle ne s’applique pas en un clic. Ouvrez-la comme proposition et enregistrez-la normalement.',
      'herramientas.path_invalido':
        'L’entrée {entrada} du PATH n’est pas valide ({razon}). Rien n’a été enregistré.',
      'herramientas.path_largo':
        'Le PATH obtenu fait {longitud} caractères et le maximum autorisé est {maximo}. Supprimez des entrées et réessayez.',
      'herramientas.path_cambiado':
        'Le PATH a changé pendant votre édition (un autre programme l’a modifié). Rechargez-le et refaites la modification.',
      'herramientas.path_sin_confirmar': 'La confirmation pour modifier le PATH est manquante.',
      'herramientas.path_sin_respaldo':
        'Il n’y a pas de sauvegarde à restaurer, ou la sauvegarde préalable n’a pas pu être enregistrée. Rien n’a été modifié.',
      'herramientas.path_cancelado':
        'L’autorisation administrateur a été annulée : le PATH du système n’a pas changé.',
      'herramientas.path_no_guardado': 'Impossible d’enregistrer le PATH ({motivo}).',
      'herramientas.descomprimir_invalido':
        'Le fichier est endommagé ou n’est pas une archive valide.',
      'herramientas.descomprimir_necesita_7zip':
        'Ce format (.gz, .bz2 ou .xz isolés, .cab, .iso…) ne peut pas être ouvert ici. ZIP, 7z, RAR, tar.gz, tar.bz2 et tar.xz le peuvent.',
      'herramientas.descomprimir_formato':
        'Ce Windows ne peut pas ouvrir en toute sécurité les fichiers {formato} : son programme « tar » ne les prend pas en charge ou leur contenu n’a pas pu être lu. Essayez un autre format ou mettez Windows à jour.',
      'herramientas.descomprimir_sin_confirmar': 'La confirmation d’extraction est manquante.',
      'herramientas.descomprimir_peligroso':
        'L’archive contient des chemins dangereux ou est falsifiée : rien n’a été extrait ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'L’archive est protégée par mot de passe et cet outil ne peut pas l’ouvrir.',
      'herramientas.descomprimir_metodo':
        'L’archive utilise une méthode de compression que cet outil ne prend pas en charge.',
      'herramientas.descomprimir_demasiado':
        'L’archive dépasse une limite de sécurité ({limite}, maximum {maximo}). Vous pouvez l’augmenter dans Avancé si vous faites confiance au fichier.',
      'herramientas.descomprimir_pisa':
        'Des fichiers existent déjà et seraient écrasés ({cantidad}) : {lista}. La confirmation d’écrasement est manquante.',
      'herramientas.descomprimir_conflicto':
        'Il y a un fichier là où irait un dossier (ou l’inverse) : {nombre}.',
      'herramientas.descomprimir_destino':
        'Le dossier de destination n’est pas valide (c’est un fichier).',
      'herramientas.descomprimir_ocupado': 'Une extraction est déjà en cours.',
      ...p11aFr.errores,
      ...p11eFr.errores,
      'chat.argumento_invalido': 'Argument non valide : {campo}.',
      'chat.no_existe': 'Cette conversation n’existe plus.',
      'chat.no_guardado':
        'Impossible d’enregistrer l’historique du Chat. Vérifiez l’espace disque et les droits du dossier de données.',
      'chat.mensaje_vacio': 'Écrivez un message ou joignez une image.',
      'chat.mensaje_largo': 'Le message est trop long ({maximo} caractères au maximum).',
      'chat.datos_sensibles':
        'Le message semble contenir des clés ou des secrets ({cantidad}). Décidez de les retirer avant l’envoi.',
      'chat.nube_sin_aceptar':
        'Avant d’envoyer, acceptez l’avertissement sur le cloud pour : {proveedores}.',
      'chat.sin_modelo':
        'Aucun modèle local n’est disponible. Installez-en un dans IA › Local ou choisissez un fournisseur cloud.',
      'chat.sin_vision':
        'Ce modèle n’accepte pas les images. Choisissez-en un avec vision ou retirez les images.',
      'chat.imagen_invalida':
        'L’image n’est pas valide : utilisez PNG, JPEG ou WebP, 5 Mo au maximum.',
      'chat.imagen_grande': 'L’image a trop de pixels : {megapixeles} mégapixels au maximum.',
      'chat.demasiadas_imagenes': 'Jusqu’à {maximo} images sont acceptées par message.',
      'chat.reservado':
        "Cette information n'est pas autorisée : je la garde privée pour respecter l'intégrité du projet. Je vous explique volontiers comment utiliser n'importe quelle partie de WolfCore Dev.",
      'chat.nombre_archivo':
        'Un nom de fichier ne peut pas être utilisé sur cet ordinateur. Demandez au modèle un nom plus simple.',
      'chat.fuera_de_normas':
        'Cette question sort des règles du Chat. Pour de l’aide sur WolfCore Dev, demandez à Zen-Pas.',
      'chat.ocupado': 'Cette conversation attend déjà une réponse.',
      'chat.demasiadas': 'Trop de réponses sont en cours. Patientez ou arrêtez-en une.',
      'chat.sin_respuesta':
        'Le modèle n’a renvoyé aucune réponse. Réessayez ou choisissez un autre modèle.',
      'chat.combo_sin_opciones':
        'Aucun fournisseur du combo n’est utilisable pour l’instant (clé ou modèle manquant).',
      'voz.sin_via': 'La dictée vocale est désactivée. Activez-la dans IA › Voix.',
      'voz.audio_invalido': 'L’audio enregistré n’est pas valide. Réessayez.',
      'voz.audio_largo': 'L’audio dure plus de {segundos} secondes.',
      'voz.sin_texto': 'Rien n’a pu être compris dans l’audio.',
      'voz.formato_local':
        'La transcription locale ne prend pas en charge ce format audio : choisissez un fournisseur dans IA › Voix.',
      'voz.nube_sin_aceptar': 'Acceptez dans IA › Voix que l’audio quitte votre ordinateur.',
      'voz.nube_sin_confirmar':
        'Cochez que vous comprenez que l’audio quitte votre ordinateur avant d’enregistrer.',
      'voz.sin_modelo': 'Indiquez le modèle de transcription dans IA › Voix.',
      'voz.proveedor_sin_audio': 'Ce fournisseur ne propose pas la transcription audio.',
      'voz.argumento_invalido': 'Valeur non valide dans les réglages de voix : {campo}.',
      'voz.ocupado': 'Une dictée est déjà en cours de transcription : attendez qu’elle se termine.',
      'voz.proveedor_sin_voz': 'Ce fournisseur n’offre pas de voix (synthèse vocale).',
      'voz.texto_invalido': 'Le texte à lire à voix haute n’est pas valide.',
      'voz.lectura_sin_proveedor': 'Aucune voix de fournisseur n’est choisie dans IA › Voix.',
      'voz.lectura_nube_sin_aceptar':
        'Acceptez dans IA › Voix que le texte quitte votre ordinateur.',
      'voz.lectura_nube_sin_confirmar':
        'Acceptez d’abord l’avertissement : le texte lu quitte votre ordinateur.',
      'telegram.archivo_grande': 'Le fichier Telegram est trop volumineux.',
      'telegram.pin_formato': 'Le PIN doit comporter de 6 à 12 chiffres.',
      'telegram.pin_incorrecto':
        'Le PIN n’est pas correct. Il vous reste {restantes} essais avant le blocage.',
      'telegram.pin_bloqueado':
        'Les actions à distance sont bloquées à cause de PIN incorrects. Réessayez dans {minutos} minutes ou réinitialisez le PIN.',
      'telegram.pin_existe':
        'Un PIN existe déjà. Pour le changer, utilisez « Changer le PIN » avec l’actuel.',
      'telegram.sin_pin': 'Créez d’abord un PIN dans Sécurité (PIN).',
      'telegram.codigo_incorrecto': 'Le code n’est pas correct. Il vous reste {restantes} essais.',
      'telegram.codigo_caducado':
        'Le code a expiré, a déjà servi ou n’a plus d’essais. Demandez-en un nouveau.',
      'telegram.codigo_limite':
        '3 codes ont déjà été demandés dans la dernière heure. Attendez {minutos} minutes.',
      'telegram.codigo_requerido': 'Saisissez le code envoyé à votre e-mail de récupération.',
      'telegram.sin_correo': 'Aucun e-mail de récupération n’est associé.',
      'telegram.correo_envio':
        'Impossible d’envoyer l’e-mail. Vérifiez le fournisseur dans Courrier.',
      'telegram.seguridad_no_guardada':
        'La tentative n’a pas pu être enregistrée sur le disque : par sécurité, le PIN n’a pas été vérifié. Vérifiez l’espace et les autorisations du dossier de données.',
      'telegram.autorizacion_requerida':
        'Pour changer ou supprimer l’e-mail de récupération, saisissez votre PIN actuel ou le code envoyé à cet e-mail.',
      'chat.sin_confirmar': 'Confirmez l’action dans la boîte de dialogue avant de continuer.',
      'chat.documento_tipo':
        'Ce type de fichier ne peut pas être joint : utilisez PDF, DOCX, XLSX, texte ou code.',
      'chat.documento_grande': 'Le document est trop volumineux (jusqu’à {maximo}).',
      'chat.documento_invalido':
        'Le document est endommagé ou n’est pas du type indiqué par son nom.',
      'chat.documento_peligroso':
        'Le document semble falsifié (une bombe ZIP ou un contenu non autorisé) et n’a pas été ouvert.',
      'chat.documento_cifrado':
        'Le PDF est protégé par un mot de passe : retirez la protection et joignez-le de nouveau.',
      'chat.documento_complejo':
        'Le document est trop volumineux ou trop complexe pour être lu : essayez avec une partie.',
      'chat.documento_vacio':
        'Le document ne contient aucun texte lisible. S’il s’agit d’une numérisation, utilisez « Image en texte » dans Outils.',
      'chat.documento_ocupado':
        'Un autre document est en cours de lecture ou une conversion est en cours : patientez un instant.',
      'chat.documento_caducado':
        'Le document n’est plus prêt : retirez-le et joignez-le de nouveau.',
      'chat.demasiados_documentos': 'Il y a trop de documents : jusqu’à {maximo} par message.',
      'chat.documentos_sin_confirmar':
        'Confirmez d’abord que le contenu des documents sera envoyé à {proveedores}.',
      'telegram.token_invalido':
        'Ce texte ne ressemble pas à un jeton Telegram. Il doit ressembler à 123456789:AAH… (fourni par @BotFather).',
      'telegram.token_rechazado':
        'Telegram n’accepte pas ce jeton. Vérifiez qu’il est copié en entier ou demandez-en un nouveau à @BotFather.',
      'telegram.sin_chat': 'Associez d’abord un chat : envoyez /start au bot et approuvez-le ici.',
      'telegram.sin_token': 'Enregistrez d’abord le jeton du bot.',
      'telegram.sin_red':
        'Impossible de se connecter à Telegram. Vérifiez votre connexion internet.',
      'telegram.plazo': 'Telegram n’a pas répondu à temps. Réessayez.',
      'telegram.respuesta_rara': 'Telegram a répondu quelque chose d’inattendu (code {estado}).',
      'telegram.limite': 'Telegram demande d’attendre {segundos} secondes avant de continuer.',
      'telegram.conflicto':
        'Un autre programme lit les messages de ce bot (ou un webhook est actif). Utilisez un bot réservé à WolfCore Dev.',
      'telegram.sin_confirmar': 'Confirmez l’action dans la boîte de dialogue avant de continuer.',
      'telegram.chat_no_pendiente':
        'Ce chat n’est plus dans la liste d’attente. Demandez d’envoyer /start au bot à nouveau.',
      'telegram.ya_vinculado': 'Un chat est déjà lié. Déliez-le avant d’en approuver un autre.',
      'telegram.argumento_invalido': 'Argument non valide : {campo}.',
      'wsl.sin_confirmar': 'Confirmez l’action dans la boîte de dialogue avant de continuer.',
      'wsl.virtualizacion_apagada':
        'La virtualisation est désactivée dans le micrologiciel (BIOS/UEFI) de cet ordinateur. Activez-la à cet endroit, puis réessayez.',
      'wsl.ocupado': 'Une installation de WSL est déjà en cours.',
      'wsl.reinicio_fallo':
        'Impossible de programmer ou d’annuler le redémarrage. S’il n’y en avait aucun de programmé, il n’y a rien à annuler.',
      'edicion.sin_confirmar': 'Confirmez l’action dans la boîte de dialogue avant de continuer.',
      'edicion.sin_entender': 'Cochez la case qui confirme que Windows restera non activé.',
      'edicion.no_es_home':
        'Ce Windows n’apparaît plus comme une édition Famille, donc rien n’a été modifié.',
      'edicion.no_leida': 'Impossible de lire l’édition de Windows, donc rien n’a été modifié.',
      'edicion.ocupado': 'Une action d’édition est déjà en cours.',
      'red.red_cambio':
        'Le réseau a changé pendant la recherche, elle a donc été arrêtée. Relancez-la.',
      'proyectos.paso_generar_no_omitible':
        'Les étapes qui créent le projet avec la commande officielle ne peuvent pas être ignorées.',
      'proyectos.sin_venv':
        'L’environnement virtuel .venv est absent : exécutez d’abord « Créer l’environnement virtuel ».',
      'ia.reglas_bloque_alterado':
        'Le bloc WolfCore Dev (entre ses marques) ne peut être ni modifié, ni supprimé, ni ajouté d’ici : modifiez seulement ce qui est en dehors.',
      'ia.reglas_secreto':
        'Le nouveau texte semble contenir une clé ou un secret : il n’est pas enregistré. Ces fichiers sont souvent publiés dans le dépôt.',
      'ia.plantillas_grande':
        "Le fichier dépasse {maximo} Ko : il ne ressemble pas à un fichier de modèles, rien n'a été importé.",
      'ia.plantillas_clave':
        "Le fichier contient un champ de clé (« {campo} ») : par sécurité, rien n'a été importé. Les modèles ne contiennent jamais de clés.",
      'ia.plantillas_url':
        "L'adresse de « {nombre} » n'est pas une adresse http(s) sûre ou n'est pas l'officielle de son type : rien n'a été importé.",
      'ia.plantillas_nombre_repetido':
        'Le nom « {nombre} » apparaît deux fois : modifiez-le pour importer.',
      'ia.plantillas_nombre_existe':
        'Un fournisseur nommé « {nombre} » existe déjà : donnez-lui un autre nom pour l’importer.',
      'ia.plantillas_invalidas':
        'Le fichier de modèles n’est pas valide ou contient ce qu’il ne devrait pas (une clé, une adresse peu sûre ou des champs en trop) : rien n’a été importé.',
      'ia.plantillas_sin_confirmar':
        'Confirmez que vous voulez importer les modèles de fournisseur.',
      'conversor.rango_invalido':
        'Les pages indiquées ne sont pas valides : utilisez des numéros du document, comme 1-3, 5.',
      'conversor.pocos_pdf': 'Il faut entre 2 et 50 PDF à fusionner.',
      'herramientas.fuente_no_es_tuya':
        "Cette police n'est pas installée pour votre utilisateur : seules les polices utilisateur peuvent être retirées.",
      'plantillas.sin_archivos':
        "Le dossier n'a aucun fichier à enregistrer : tout a été écarté (par exemple .env, vendor ou node_modules).",
      'herramientas.politica_directiva':
        "Une stratégie de votre organisation impose la stratégie d'exécution de PowerShell : elle ne peut pas être modifiée ici.",
      'herramientas.fuente_fallo':
        "La police n'a pas pu être installée. Vérifiez votre connexion Internet et réessayez.",
      'doctor.puerto_huerfano':
        'Le port {puerto} de {servicio} est retenu par un processus WolfCore Dev resté ouvert ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} est déjà ouvert en dehors de WolfCore Dev ({programa}). Vous pouvez l’utiliser tel quel ou le fermer pour que WolfCore Dev le gère.',
      'herramientas.mejora_sin_gpu':
        'Aucun GPU compatible Vulkan n’a été trouvé : la méthode classique est utilisée, ce qui n’est pas de l’IA.',
      'herramientas.redimension_medida':
        'La taille demandée pour le redimensionnement n’est pas valide.',
      'herramientas.redimension_salida':
        'Le résultat ({ancho}×{alto} px) dépasserait la limite de sécurité ({maximo}).',
      'herramientas.svg_invalido':
        'Le SVG contient des éléments qui ne peuvent pas être enregistrés.',
      'herramientas.mejora_entrada_grande':
        'L’image ({ancho}×{alto} px) est trop grande pour être améliorée avec ce facteur : le résultat dépasserait {maximo}.',
      'herramientas.mejora_no_instalada': 'Le programme d’amélioration par IA n’est pas installé.',
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh n’est pas installé : installez-le d’abord.',
      'herramientas.ohmyposh_alterado':
        'Le programme Oh My Posh a changé depuis son installation : votre profil n’est pas modifié. Réinstallez-le.',
      'herramientas.mejora_fallo': 'Le programme d’amélioration n’a pas pu traiter l’image.',
      'herramientas.mejora_plazo': 'L’amélioration a duré plus de {segundos} s et a été annulée.',
      'herramientas.mejora_cancelada': 'Amélioration annulée.',
      'herramientas.mejora_ocupada':
        'Une amélioration est déjà en cours : attendez qu’elle se termine.',
      'bd.diagrama_invalido':
        'Le diagramme n’a pas pu être enregistré : son contenu n’est pas valide.',
      'ia.combo_cambio':
        "Le .env a changé depuis l'aperçu : regardez-le de nouveau avant d'appliquer le combo.",
      'ia.combo_quita_clave':
        "Le bloc d'IA du .env contient une clé enregistrée : appliquer le combo la retirerait. Confirmez à part que vous voulez la retirer.",
      'ia.reglas_sin_confirmar':
        'Confirmez que vous voulez écrire les règles dans le fichier du projet.',
      'ia.reglas_cambio':
        "Le fichier a changé depuis l'aperçu : regardez-le de nouveau avant d'écrire.",
      'ia.reglas_marcas_rotas':
        "Les repères WolfCore Dev du fichier sont incomplets ou répétés : corrigez-les à la main ; rien n'a été modifié.",
      'ia.reglas_demasiado_grande':
        "Le fichier est trop volumineux (plus de 1 Mio) : il n'a pas été modifié.",
      'ia.combo_invalido':
        "Le combo n'est pas valide : vérifiez le nom, le fournisseur, le modèle, l'agent et les secours.",
      'ia.combo_no_existe': "Le combo n'existe plus.",
      'lobo.pregunta_invalida': 'Saisissez une question de 800 caractères au plus.',
      'lobo.datos_sensibles':
        'La question semble contenir une clé ou un secret : rien n’a été envoyé.',
      'lobo.nube_sin_confirmar':
        'Pour utiliser un fournisseur dans le cloud, acceptez d’abord l’avertissement : votre question quitte cet ordinateur.',
      'lobo.sin_modelo_local':
        'Aucun modèle Ollama local n’est disponible : démarrez Ollama et installez un modèle, ou choisissez un fournisseur dans le cloud.',
      'lobo.sin_respuesta': 'L’assistant n’a renvoyé aucune réponse. Réessayez.',
      'lobo.demasiadas':
        'Zen-Pas a déjà des questions en cours : attendez qu’elles se terminent ou annulez-les.',
      'lobo.argumento_invalido': 'Donnée non valide ({campo}).',
      'ia.combo_sin_confirmar':
        'Confirmez que vous voulez appliquer le combo au fichier .env du projet.',
      'ia.combo_datos_sensibles':
        "Le texte semble contenir une clé ou un secret : rien n'a été envoyé au fournisseur.",
      'asistentes.no_existe': 'Cet assistant n’est pas pris en charge.',
      'asistentes.no_instalado': '{asistente} n’est pas installé.',
      'asistentes.no_compatible': '{asistente} ne peut pas encore être connecté.',
      'asistentes.enlace_rechazado':
        '{archivo} est un lien (symbolique ou jonction) : il n’a pas été modifié.',
      'asistentes.vista_desfasada': 'Le fichier a changé après l’aperçu. Veuillez revoir l’aperçu.',
      'asistentes.sin_carpeta': 'Le dossier de configuration de {asistente} n’existe pas.',
      'asistentes.entrada_no_editable':
        'L’entrée wolfcore de {archivo} a un format qui ne peut pas être modifié sans risque ; veuillez la modifier à la main.',
      'git.cambios_locales':
        'Le dossier contient des modifications non enregistrées : enregistrez-les (commit) ou abandonnez-les avant de récupérer des changements. Rien n’a été modifié.',
      'git.divergencia':
        'La branche a divergé du dépôt distant (des commits locaux et distants diffèrent) : résolvez-le à la main. Rien n’a été modifié.',
      'git.sin_upstream':
        'La branche actuelle ne suit aucune branche distante : il n’y a rien à récupérer.',
      'git.sin_rama': 'Le dépôt est sur un commit isolé (sans branche) : rien n’a été modifié.',
      'git.traer_fallo': 'Impossible de récupérer les changements : {detalle}',
      'git.traer_sin_red':
        "Impossible de récupérer les changements : il semble n'y avoir aucune connexion. Vérifiez votre connexion et réessayez.",
      'github.sin_sesion':
        "Aucune session GitHub n'a accès à ce dépôt. Connectez-vous à GitHub et réessayez.",
      'git.no_repositorio': 'Le dossier n’est pas un dépôt git.',
      'git.destino_no_vacio': 'Le dossier de destination n’est pas vide.',
      'git.destino_es_archivo': 'La destination est un fichier, pas un dossier.',
      'git.no_encontrado': 'git est introuvable : installez-le d’abord.',
      'git.gh_no_encontrado': 'GitHub CLI (gh) est introuvable : installez-le d’abord.',
      'git.plazo': 'Le clonage a dépassé le délai de {minutos} min et a été annulé.',
      'git.token_invalido': 'Le jeton GitHub n’est pas valide.',
      'git.url_con_credenciales':
        'L’URL ne doit contenir ni utilisateur ni mot de passe : utilisez un jeton à part.',
      'servicios.desconocido': 'Service inconnu : {id}.',
      'servicios.no_instalado': '{nombre} n’est pas installé. Installez-le depuis Services.',
      'servicios.puerto_invalido': 'Le port doit être un nombre entre 1024 et 65535.',
      'servicios.puerto_web_rango':
        'Le port doit être 80, 443 ou un nombre compris entre 1024 et 65535.',
      'servicios.puerto_privilegiado':
        'Le port {puerto} exige des droits d’administrateur sur ce système et WolfCore Dev ne les demande pas. Utilisez le {alternativo}.',
      'servicios.puerto_web_repetido':
        'Le port HTTP et le port HTTPS ne peuvent pas être identiques.',
      'servicios.puerto_reservado_web':
        'Le port {puerto} est réservé par le système : choisissez-en un autre.',
      'arranque.servicio_invalido':
        'Le service « {id} » ne prend pas en charge le démarrage automatique.',
      'arranque.proceso_no_existe': 'Le processus « {id} » n’existe plus.',
      'arranque.grupo_no_existe': 'Le groupe de démarrage « {id} » n’existe plus.',
      'servicios.puerto_asignado': 'Le port {puerto} est déjà attribué à {otro}.',
      'servicios.puerto_ocupado':
        'Le port {puerto} est utilisé par {nombre} (PID {pid}). Fermez-le ou choisissez un autre port.',
      'servicios.confirmacion_borrado': 'Pour supprimer les données de {nombre}, tapez "{id}".',
      'servicios.ftp_no_disponible': 'Le serveur FTP n’est pas disponible.',
      'sistema.sin_cliente_ftp':
        'Aucun client FTP n’est associé sur cet ordinateur. Installez-en un (par exemple FileZilla) ou copiez l’adresse.',
      'servicios.mailpit_no_responde': 'Mailpit ne répond pas. Démarrez-le depuis Services.',
      'servicios.no_encendio': '{nombre} n’a pas pu démarrer. Consultez Services et ses journaux.',
      'servicios.iniciar_todo_fallos':
        'Tout démarrer n’a pas pu allumer : {nombres}. Consultez Services et leurs journaux.',
      'servicios.respaldo_fallo':
        '{nombre} n’a pas été mis à jour : la sauvegarde préalable a échoué et rien n’a été modifié.',
      'servicios.espacio_insuficiente':
        'Pas assez d’espace pour copier les données : il faut {necesarios} Mo et il reste {libres} Mo libres.',
      'servicios.actualizacion_revertida':
        'La version {version} n’a pas démarré ; {nombre} est revenu à {anterior}. La sauvegarde est conservée.',
      'servicios.restauracion_fallo':
        'La nouvelle version n’a pas démarré et les données de {nombre} n’ont pas pu être restituées. Rien n’a été allumé : les données touchées sont dans {fallida} et la sauvegarde dans {respaldo}.',
      'servicios.otra_rama':
        '{nombre} {version} appartient à une version majeure différente : créez-la comme une nouvelle instance.',
      'servicios.misma_version': '{id} utilise déjà la version {version}.',
      'servicios.respaldo_sin_cambio':
        'conda-forge n’a pas encore {nombre} {version} ; {id} reste en {anterior}. Réessayez plus tard.',
      'servicios.instancia_bloqueada':
        '{nombre} est bloquée : une mise à jour n’a pas pu restituer ses données. Les données touchées sont dans {fallida} et la sauvegarde dans {respaldo}. Réglez-le dans Services → Versions avant de l’allumer.',
      'servicios.datos_apartados':
        '{nombre} n’a pas de données dans son dossier, mais des données ont été mises de côté lors d’une mise à jour : aucun dossier vide n’est créé. Consultez Services → Versions.',
      'servicios.puerto_reservado':
        'Le port {puerto} est réservé par le système ({desde}–{hasta}) : choisissez-en un autre.',
      'servicios.clave_insuficiente':
        'La clé maîtresse de {nombre} est trop courte : le service ne démarre pas sans clé sûre.',
      'servicios.borrado_con_bloqueo':
        '{nombre} a une instance bloquée après une mise à jour : réglez-le avant de supprimer ses données.',
      'servicios.config_no_revertida':
        '{nombre} {version} n’a pas démarré et le retour à {anterior} dans la configuration a échoué. Choisissez de nouveau {anterior} dans Services → Versions.',
      'servicios.puerto_revertido_apagada':
        '{nombre} n’a pas démarré sur le nouveau port ; retour au {anterior}, mais il n’y a pas démarré non plus : il est resté éteint sur le port {anterior}.',
      'servicios.puerto_no_revertido':
        '{nombre} n’a pas démarré sur le port {nuevo} et le retour au {anterior} dans la configuration a échoué : il est resté éteint.',
      'instancias.id_invalido': 'L’identifiant de l’instance n’est pas valide.',
      'instancias.no_existe': 'L’instance {id} n’existe pas.',
      'instancias.existe': 'L’instance {id} existe déjà.',
      'instancias.una_sola': '{nombre} n’admet qu’une seule instance.',
      'instancias.ultima': '{id} est la seule instance : impossible de la retirer.',
      'instancias.sin_puerto_libre': 'Aucun port libre n’a été trouvé pour l’instance.',
      'instancias.confirmacion': 'Pour continuer, tapez "{id}".',
      'instancias.sin_datos':
        '{id} n’a pas de données dans son dossier : choisissez une sauvegarde à restaurer.',
      'instancias.respaldo_no_existe': 'Cette sauvegarde de {id} n’existe pas.',
      'instancias.respaldo_en_uso':
        'Cette copie est nécessaire à {id}, qui est bloquée : réglez-le d’abord.',
      'instancias.version_requerida':
        'On ne sait pas à quelle version ramener {id} : choisissez une version installée de la même version majeure.',
      'instalador.version_en_uso':
        'Impossible de désinstaller {servicio} {version} : l’instance {instancia} l’utilise.',
      'limpieza.sin_confirmar': 'La confirmation est requise pour nettoyer les versions.',
      'limpieza.seleccion_invalida': 'La sélection de versions n’est pas valide.',
      'limpieza.en_curso': 'Un nettoyage de versions est déjà en cours.',
      'limpieza.no_existe': '{servicio} {version} n’est plus installée.',
      'limpieza.en_uso':
        '{servicio} {version} est désormais utilisée : elle n’a pas été supprimée.',
      'limpieza.ruta_insegura':
        'Le dossier de {servicio} {version} n’est pas sûr (un lien ou un chemin hors de bin) : il n’a pas été touché.',
      'limpieza.version_bloqueada':
        '{servicio} {version} contient des fichiers utilisés ou verrouillés : elle n’a pas été supprimée ni laissée à moitié.',
      'limpieza.otro_volumen':
        '{servicio} {version} est sur un autre disque que le dossier temporaire des données : impossible de la déplacer entière, elle n’a pas été touchée.',
      'limpieza.contenido_ajeno':
        '{servicio} {version} contient des paquets que vous avez installés (npm, pip…) : il faut accepter de les perdre pour la supprimer.',
      'limpieza.destino_ocupado':
        'Un dossier {servicio} {version} existe déjà dans bin : il n’est pas écrasé. Supprimez-le avant de récupérer l’autre.',
      'bd.encender_servicio': 'Allumez {nombre} pour gérer ses bases.',
      'bd.sin_credenciales': 'Aucun identifiant enregistré pour {nombre}.',
      'bd.confirmacion_borrado': 'Pour supprimer la base {nombre}, tapez son nom exact.',
      'bd.vector_sin_bases': 'Choisissez au moins une base.',
      'bd.vector_demasiadas': 'Trop de bases dans une seule opération.',
      'bd.vector_ocupado':
        'Une autre opération pgvector est déjà en cours. Attendez qu’elle se termine.',
      'bd.vector_confirmacion': 'Confirmez l’opération pour continuer.',
      'bd.vector_no_instalado':
        'pgvector n’est pas installé : utilisez « Installer pgvector » dans Bases de données.',
      'bd.usuario_privilegiado':
        'L’utilisateur {usuario} est un administrateur ou un rôle système : choisissez un utilisateur propre au projet.',
      'bd.env_sin_confirmar': 'Confirmez la modification du .env avant qu’elle soit écrite.',
      'bd.env_cambio':
        'Le .env a changé depuis l’affichage de l’aperçu. Vérifiez de nouveau les modifications et confirmez encore une fois.',
      'bd.env_enlace':
        'Le .env de ce projet est un lien ou se trouve hors de son dossier. Il n’a pas été modifié : changez le port à la main.',
      'bd.env_no_aplicable':
        'Le .env de ce projet ne peut pas être modifié automatiquement. Changez le port à la main.',
      'bd.env_no_confiado': p12Fr.codigos['bd.env_no_confiado'],
      'bd.env_instancias':
        'Les instances indiquées ne sont pas deux instances différentes du même moteur.',
      'bd.env_base_no_copiada':
        'La base {base} n’est pas sur {destino}. Le .env n’a pas été modifié.',
      'bd.usuario_en_uso':
        'Un autre projet utilise déjà l’utilisateur {usuario} : son mot de passe n’est pas modifié pour ne pas le priver de connexion. Rien n’a été créé.',
      'bd.rol_sin_login':
        'L’utilisateur {usuario} existe mais ne peut pas se connecter (rôle sans LOGIN ou règle d’accès du serveur). Rien n’a été modifié.',
      'bd.usuario_clave_distinta':
        'L’utilisateur {usuario} existe déjà avec un autre mot de passe. Utilisez son mot de passe actuel : il n’est pas changé pour ne pas couper l’accès d’autres projets.',
      'bd.mongosh_faltante': 'mongosh manque : installez-le depuis Services pour gérer MongoDB.',
      'tuneles.sitio_no_encontrado': 'Le projet est introuvable.',
      'tuneles.sitio_no_confiable': p12Fr.codigos['tuneles.sitio_no_confiable'],
      'tuneles.confirmacion_requerida':
        'Publier {dominio} sur Internet doit être confirmé dans WolfCore Dev.',
      'tuneles.confirmacion_obsoleta':
        'Le tunnel de {dominio} a changé depuis la confirmation : confirmez à nouveau.',
      'tuneles.cloudflared_no_instalado':
        'cloudflared n’est pas installé. Installez-le depuis Services.',
      'tuneles.proveedor_no_disponible':
        'Le fournisseur de tunnel {proveedor} n’est pas disponible.',
      'tuneles.cloudflare_sin_cuenta':
        'Connectez d’abord votre compte Cloudflare dans les options du tunnel.',
      'tuneles.cloudflare_sin_credencial':
        'Ce tunnel n’a aucun identifiant enregistré : recréez-le dans les options du tunnel.',
      'tuneles.cloudflare_datos_invalidos':
        'Le nom du tunnel (minuscules, chiffres et tirets) ou le domaine public n’est pas valide.',
      'tuneles.cloudflare_conexion_en_curso': 'Une connexion à Cloudflare est déjà en cours.',
      'tuneles.cloudflare_dominio_distinto':
        'Cloudflare a enregistré {registrado} au lieu de {dominio} : le domaine n’appartient pas à la zone autorisée. Supprimez cet enregistrement dans le tableau de bord Cloudflare.',
      'tuneles.cloudflare_conexiones_activas':
        'Le tunnel {nombre} a des connexions actives (cloudflared exige -f pour le supprimer). Fermez-le sur tous les ordinateurs où il est ouvert et réessayez, ou utilisez « Oublier seulement ici ».',
      'tuneles.nombre_en_uso': 'Le tunnel {nombre} est déjà utilisé par un autre site.',
      'tuneles.abrir_al_iniciar_no_aplica':
        'Seuls les tunnels Cloudflare nommés (votre propre domaine) peuvent s’ouvrir au démarrage.',
      'tuneles.dominio_en_uso': 'Le domaine {dominio} est déjà utilisé par un autre site.',
      'tuneles.confirmacion_olvidar': 'Oublier ou recréer le tunnel {nombre} doit être confirmé.',
      'tuneles.cloudflare_fallo': 'cloudflared n’a pas pu terminer l’opération : {detalle}',
      'tuneles.credencial_no_protegida':
        'L’identifiant n’a pas pu être limité à l’utilisateur, il n’a donc pas été utilisé.',
      'tuneles.sin_cifrado':
        'Le chiffrement du système n’est pas disponible : impossible d’enregistrer des identifiants.',
      'tuneles.token_invalido':
        'Le jeton n’est pas valide : uniquement des lettres, des chiffres et _ . - (de 8 à 200 caractères). Enregistrez-le à nouveau dans les options du tunnel.',
      'tuneles.binario_alterado':
        'Le fichier de {nombre} installé n’est plus celui qui a été vérifié à l’installation ; il ne sera donc pas utilisé. Réinstallez-le depuis Services.',
      'tuneles.ngrok_no_instalado':
        'ngrok n’est pas installé sur cet ordinateur. Installez-le depuis ngrok.com puis réessayez.',
      'tuneles.ngrok_sin_token':
        'Le jeton ngrok est manquant : enregistrez-le dans les options du tunnel.',
      'tuneles.expose_sin_token':
        'Le jeton Expose est manquant : enregistrez-le dans les options du tunnel.',
      'tuneles.tailscale_no_instalado':
        'Tailscale n’est pas installé sur cet ordinateur. WolfCore Dev ne l’installe pas : téléchargez-le sur tailscale.com.',
      'tuneles.tailscale_sin_sesion':
        'Tailscale n’est pas connecté : connectez-vous à Tailscale puis réessayez.',
      'tuneles.tailscale_puerto_ocupado':
        'Tailscale publie déjà quelque chose sur le port HTTPS {puerto}. WolfCore Dev ne l’écrase pas : retirez-le avec Tailscale puis réessayez.',
      'lan.sitio_no_encontrado': 'Le site est introuvable.',
      'lan.confirmacion_requerida':
        'Partager {dominio} sur le réseau local doit être confirmé dans WolfCore Dev.',
      'lan.datos_reales':
        '{dominio} contient des données réelles : il n’est pas partagé sur le réseau local, même avec confirmation. Utilisez une copie sans données de clients.',
      'lan.sin_red':
        'Aucun réseau local n’est connecté (Wi-Fi ou Ethernet). Connectez-vous à un réseau et réessayez.',
      'lan.ip_no_valida':
        'L’adresse {ip} ne fait plus partie de votre réseau local. Rouvrez la boîte de dialogue et confirmez à nouveau.',
      'lan.requiere_https': '{dominio} redirige vers HTTPS : partagez-le avec l’option HTTPS.',
      'lan.sin_puertos':
        'Aucun port libre entre 8100 et 8199 pour le réseau local (les sites partagés et le lien de l’AC utilisent cette plage). Arrêtez de partager un site ou fermez la boîte de dialogue de l’AC et réessayez.',
      'tuneles.expose_no_instalado':
        'Expose n’est pas installé. Sous Windows il ne fonctionne qu’avec expose.phar : placez-le dans {carpeta}.',
      'tuneles.expose_datos_reales':
        'Expose n’est pas utilisé avec des sites contenant de vraies données : son inspecteur de requêtes est visible sur tout le réseau local. Utilisez un autre fournisseur.',
      'tuneles.datos_reales':
        '{dominio} : contient des données clients ; désactivez « données réelles » sur sa carte pour pouvoir l’exposer.',
      'tuneles.confirmacion_requerida_tailnet':
        'Partager {dominio} avec votre tailnet doit être confirmé dans WolfCore Dev.',
      'tuneles.tailscale_estado_ilegible':
        'Impossible de lire ce que Tailscale publie déjà sur cet ordinateur ; rien n’a été ouvert pour ne pas l’écraser. Vérifiez que Tailscale est en cours d’exécution puis réessayez.',
      'tuneles.tailscale_no_habilitado':
        'Serve ou Funnel n’est pas activé sur votre tailnet. Activez-le sur {enlace} puis réessayez.',
      'tuneles.ngrok_desactualizado':
        'Votre ngrok est une version ancienne qui ne prend pas en charge ce dont WolfCore Dev a besoin. Mettez-le à jour (ngrok update) puis réessayez.',
      'hosts.dominio_invalido': 'Un domaine n’est pas valide.',
      'hosts.tiempo_agotado':
        'Aucune réponse à la demande d’autorisation administrateur en {segundos} s ; le fichier hosts est resté tel quel.',
      'https.sin_dominio': 'Un certificat a besoin d’au moins un domaine.',
      'https.sin_autoridad':
        'L’autorité de certification de WolfCore Dev n’existe pas. Installez la CA dans Réglages › HTTPS avant d’émettre des certificats.',
      'clientehttp.peticion_invalida': 'Donnée non valide dans la requête : {campo}.',
      'clientehttp.variable_sin_definir':
        'La variable «{nombre}» n’est pas définie dans l’environnement actif.',
      'clientehttp.secreto_faltante':
        'Une valeur secrète enregistrée est manquante : saisissez-la de nouveau et enregistrez la requête ou l’environnement.',
      'clientehttp.secreto_no_guardado':
        'Une valeur secrète n’a pas pu être enregistrée : elle ne peut pas contenir de saut de ligne ni dépasser 16 Ko, et le chiffrement du système doit être disponible.',
      'clientehttp.url_invalida': 'L’URL n’est pas valide.',
      'clientehttp.url_con_credenciales':
        'L’URL ne peut pas contenir d’utilisateur ni de mot de passe : utilisez l’onglet d’authentification.',
      'clientehttp.protocolo': 'Seules les URL http:// et https:// sont acceptées.',
      'clientehttp.cabecera_invalida': 'L’en-tête « {nombre} » n’est pas valide.',
      'clientehttp.cuerpo_grande': 'Le corps de la requête dépasse 1 Mo.',
      'clientehttp.plazo': 'La requête a dépassé le délai de {segundos} s.',
      'clientehttp.cancelado': 'Requête annulée.',
      'clientehttp.sin_conexion':
        'Connexion impossible ({motivo}). Vérifiez l’adresse, le port et que le serveur est démarré.',
      'clientehttp.certificado': 'Le certificat du serveur n’a pas pu être vérifié ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Plus de {max} redirections à la suite.',
      'clientehttp.curl_invalido': 'Le texte n’est pas une commande curl valide.',
      'clientehttp.curl_grande': 'Le texte curl est trop grand (64 Ko au maximum).',
      'clientehttp.no_existe': 'L’élément n’existe plus.',
      'clientehttp.limite': 'La limite d’éléments enregistrés a été atteinte.',
      'ejemplohttp.no_arranca': 'Le serveur d’exemple n’a pas pu démarrer.',
      'laboratoriogit.sin_git': 'Git n’est pas installé sur cet ordinateur.',
      'laboratoriogit.orden_invalida': 'Cette commande ne figure pas dans la liste du laboratoire.',
      'laboratoriogit.nombre_invalido':
        'Le nom ne peut contenir que des lettres, des chiffres, des tirets et des tirets bas (30 caractères au plus).',
      'laboratoriogit.mensaje_invalido':
        'Le message doit tenir sur une ligne, faire 200 caractères au plus et ne pas commencer par « - ».',
      'laboratoriogit.archivo_invalido': 'Ce fichier n’est pas l’un des fichiers d’exercice.',
      'laboratoriogit.contenido_invalido':
        'Le contenu doit être du texte de 2000 caractères au plus.',
      'laboratoriogit.ruta_insegura':
        'Le dossier du laboratoire n’est pas celui attendu : on n’y touche pas.',
      'laboratoriogit.fallo_sistema':
        'Le système n’a pas permis de préparer ou d’utiliser le dossier du laboratoire. Essayez « Réinitialiser le laboratoire ».',
      'herramientas.pid_invalido': 'Le PID n’est pas valide.',
      'herramientas.pid_sistema': 'Le PID {pid} appartient au système et ne peut pas être terminé.',
      'herramientas.proceso_propio':
        'Impossible de terminer WolfCore Dev ni le processus qui l’a lancé.',
      'herramientas.proceso_inexistente': 'Le processus {pid} n’existe plus.',
      'procesos.acceso_denegado':
        'Impossible de terminer {nombre} (PID {pid}) : accès refusé. Il a été ouvert avec des droits d’administrateur ou avec un autre compte.',
      'procesos.no_elevable':
        '{nombre} (PID {pid}) n’est pas un serveur de WolfCore Dev : il n’est pas proposé de le terminer avec des droits d’administrateur.',
      'procesos.sin_confirmar': 'La confirmation pour terminer le processus manque.',
      'procesos.elevado_cancelado':
        'L’autorisation d’administrateur a été annulée ; rien n’a été terminé.',
      'procesos.elevado_tiempo':
        'Personne n’a accepté l’autorisation d’administrateur à temps ; rien n’a été terminé.',
      'procesos.elevado_cambio':
        'Le processus {pid} a changé depuis l’affichage de la liste ; rien n’a été terminé. Actualisez la liste.',
      'procesos.elevado_fallo':
        'Impossible de terminer {nombre} (PID {pid}), même avec des droits d’administrateur. Redémarrez l’ordinateur pour le libérer.',
      'procesos.elevado_no_disponible':
        'Terminer avec des droits d’administrateur n’est pas disponible ici.',
      'herramientas.sin_editor':
        'Aucun éditeur de code n’a été trouvé. Installez-en un (VS Code, Cursor, PhpStorm, Sublime Text…).',
      'herramientas.editor_no_instalado':
        '{nombre} n’est pas installé. Choisissez un autre éditeur dans les Paramètres.',
      'herramientas.editor_invalido': 'Cet éditeur n’est pas valide.',
      'herramientas.carpeta_sitio_inexistente': 'Le dossier du projet n’existe pas.',
      'herramientas.ruta_no_absoluta': 'Le chemin doit être absolu.',
      'herramientas.sin_seleccion': 'Choisissez au moins un élément.',
      'herramientas.dominio_invalido': 'Un domaine ou une IP n’est pas valide.',
      'herramientas.demasiados_dominios': 'Un certificat admet au maximum {maximo} domaines ou IP.',
      'buscar.consulta_invalida': 'Saisissez ce que vous cherchez (500 caractères au maximum).',
      'buscar.raiz_invalida': 'Le dossier ou le fichier n’existe pas ou n’est pas valide.',
      'buscar.regex_invalida': 'L’expression régulière n’est pas valide.',
      'buscar.regex_lenta':
        'L’expression régulière est trop lente : simplifiez-la ou utilisez du texte littéral.',
      'buscar.demasiadas': '{maximo} recherches sont déjà en cours : annulez-en une ou patientez.',
      'buscar.ruta_vetada':
        'Ce dossier contient des données de WolfCore Dev : il n’est pas exploré.',
      'buscar.resultado_caducado': 'Ce résultat n’est plus disponible : relancez la recherche.',
      'buscar.resultado_invalido': 'Ce résultat ne peut pas être ouvert.',
      'diff.raiz_invalida': 'Choisissez deux dossiers existants qui ne sont pas des liens.',
      'diff.ruta_vetada': 'Ce dossier contient des données de WolfCore Dev : il n’est pas comparé.',
      'diff.cancelado': 'Comparaison annulée.',
      'diff.plazo': 'La comparaison a duré plus de {segundos} s et a été annulée.',
      'diff.memoria':
        'La comparaison nécessite trop de mémoire (plus de {maximo}) et a été annulée.',
      'diff.ocupado': 'Une comparaison est déjà en cours : annulez-la ou patientez.',
      'diff.caducado': 'Cette comparaison n’est plus disponible : relancez-la.',
      'diff.archivo_invalido': 'Ce fichier ne peut plus être comparé : il a changé ou a disparu.',
      'diff.fallo': 'La comparaison a échoué.',
      'red.sin_confirmar': 'Confirmez l’action dans la boîte de dialogue avant de continuer.',
      'red.rango_no_permitido':
        'Seuls les réseaux privés (10.x, 172.16 à 172.31 et 192.168.x), jusqu’à 254 appareils, sont explorés.',
      'red.sin_adaptador': 'Aucun réseau actif à explorer.',
      'red.red_publica': 'Sur les réseaux publics, les autres appareils ne sont pas explorés.',
      'red.perfil_desconocido':
        'Impossible de vérifier si le réseau est privé ou public ; les autres appareils ne sont donc pas explorés.',
      'red.ocupado':
        'Une autre opération de Mon réseau est déjà en cours : attendez qu’elle se termine.',
      'red.equipo_no_valido': 'Seules les adresses IPv4 privées du réseau local sont acceptées.',
      'red.equipo_desconocido': 'Cet appareil n’est pas dans la liste : lisez à nouveau le réseau.',
      'red.mac_invalida': 'L’adresse MAC n’est pas valide.',
      'red.alias_invalido': 'Ce nom d’appareil n’est pas valide.',
      'red.conocidos_llenos': 'Il y a trop d’appareils enregistrés.',
      'red.recurso_no_valido': 'Cette ressource n’est pas dans la liste de l’appareil.',
      'red.carpeta_no_valida': 'Ce dossier partagé ne peut pas être supprimé d’ici.',
      'red.lectura_fallo': 'Impossible de lire le réseau de cet ordinateur.',
      'red.quitar_fallo': 'Impossible d’arrêter le partage du dossier.',
      'red.velocidad_fallo': 'Impossible de mesurer le débit : vérifiez la connexion.',
      'red.ip_publica_fallo': 'Impossible de consulter l’IP publique : vérifiez la connexion.',
      'compartir.confirmacion_requerida':
        'Le partage sur internet doit être confirmé dans la fenêtre de WolfCore Dev.',
      'compartir.topes_invalidos':
        'Les limites ne sont pas valides : la limite par fichier va de 1 à 4096 Mo, la totale de 1 à 16384 Mo, et la limite par fichier ne peut pas dépasser la totale.',
      'compartir.ftp_sin_red':
        'Cet ordinateur n’est pas connecté à un réseau local : personne avec qui partager par FTP.',
      'compartir.ftp_sin_puerto':
        'Aucun port libre pour le FTP de Partager (2122–2141) : fermez le programme qui les utilise.',
      'contenedores.sin_maquina': 'Podman n’a pas de machine : créez-la d’abord dans Conteneurs.',
      'contenedores.maquina_existe': 'Podman a déjà une machine : aucune autre n’est créée.',
      'contenedores.maquina_ocupada': 'Une opération sur la machine Podman est déjà en cours.',
      'contenedores.maquina_fallo':
        'Podman n’a pas pu terminer l’opération sur la machine (code {codigo}). Consultez les messages de Podman affichés.',
      'contenedores.maquina_plazo':
        'L’opération sur la machine Podman a pris trop de temps et a été interrompue.',
      'contenedores.maquina_cancelada': 'Opération sur la machine Podman annulée.',
      'compartir.ftp_subir_archivo':
        'Pour autoriser les envois, partagez un dossier (pas un fichier).',
      'compartir.destino_sitio':
        'Le dossier d’un site ou d’un projet (ni rien à l’intérieur) ne peut pas servir à recevoir des fichiers : choisissez-en un autre.',
      'ia.ollama_ajeno':
        'Démarrez l’Ollama de WolfCore Dev pour télécharger ou supprimer des modèles : cet Ollama est géré par un autre programme.',
      'compartir.ocupado': 'Quelque chose est déjà partagé : arrêtez d’abord le partage.',
      'compartir.ruta_invalida': 'Choisissez un dossier ou un fichier existant.',
      'compartir.duracion_invalida': 'Choisissez 15 minutes, 1 heure, 24 heures ou 7 jours.',
      'compartir.proveedor_invalido':
        'Ce tunnel n’est pas pris en charge : utilisez Cloudflare ou ngrok.',
      'compartir.raiz_unidad':
        'La racine d’un lecteur ne se partage pas. Choisissez un dossier à l’intérieur.',
      'compartir.carpeta_usuario':
        'Le dossier personnel entier (ou un dossier qui le contient) ne se partage pas. Choisissez un sous-dossier.',
      'compartir.carpeta_datos': 'Le dossier de données de WolfCore Dev ne se partage pas.',
      'compartir.sitio_datos_reales':
        'Un site avec des données réelles (ni rien de ce qu’il contient) ne se partage pas.',
      'compartir.carpeta_secretos':
        'Ce dossier contient des clés (.ssh, .aws, .git…) et ne se partage pas.',
      'compartir.carpeta_sistema': 'Les dossiers du système ne se partagent pas.',
      'compartir.archivo_sensible':
        'Ce fichier semble contenir un secret ou des données réelles et ne se partage pas.',
      'compartir.carpeta_perfil':
        'Les données des programmes de l’utilisateur (AppData, .claude, .config…) ne se partagent pas.',
      'compartir.archivo_grande':
        'Ce fichier est trop volumineux pour être vérifié et n’est ni un média ni un paquet : il ne se partage pas.',
      'compartir.tunel_sin_url': 'Le tunnel n’a pas donné son adresse en {segundos} s. Réessayez.',
      'compartir.tunel_cerrado': 'Le tunnel s’est fermé avant d’avoir fini de s’ouvrir.',
      'compartir.fallo': 'Impossible de partager.',
      'inspector.puerto_invalido':
        'Choisissez un port entre {min} et 65535, ou laissez vide pour en utiliser un libre.',
      'inspector.puerto_ocupado':
        'Le port {puerto} est déjà utilisé. Choisissez-en un autre ou laissez vide pour en utiliser un libre.',
      'inspector.inactivo': 'L’inspecteur n’écoute pas. Cliquez d’abord sur « Démarrer ».',
      'inspector.peticion_no_existe':
        'Cette requête n’est plus là : elle a été effacée ou retirée par la limite de mémoire.',
      'inspector.respuesta_invalida':
        'La réponse n’est pas valide ({campo}). Vérifiez le code (200-599), les en-têtes et le corps (64 Ko max).',
      'inspector.metodo_no_reenviable': 'La méthode {metodo} ne peut pas être rejouée.',
      'inspector.cuerpo_no_reenviable':
        'Le corps est tronqué ou binaire : il ne peut pas être rejoué tel quel.',
      'inspector.confirmacion_requerida':
        'Exposer l’inspecteur sur Internet doit être confirmé dans la fenêtre. Rien n’a été ouvert.',
      'inspector.secreto_invalido': 'Collez le secret du webhook (de 1 à 1024 caractères).',
      'inspector.fallo': 'L’action de l’inspecteur n’a pas pu aboutir.',
      'disco.raiz_invalida': 'Choisissez un dossier ou un lecteur existant et lisible.',
      'disco.cancelado': 'Analyse annulée.',
      'info.ruta_invalida': 'Le chemin n’est pas valide : il doit être absolu et local.',
      'info.no_existe': 'Le fichier ou le dossier n’existe pas.',
      'info.sin_ruta':
        'Cet élément n’est pas un fichier du disque (par exemple, une pièce jointe ou un élément dans un zip) : enregistrez-le d’abord dans un dossier.',
      'info.enlace': 'C’est un lien : choisissez le fichier ou le dossier cible.',
      'info.hash_grande': 'Le fichier dépasse {maximo} Mo : les empreintes ne sont pas calculées.',
      'disco.plazo': 'L’analyse a duré plus de {minutos} min et a été annulée.',
      'disco.memoria': 'L’analyse demande trop de mémoire (plus de {maximo}).',
      'disco.ocupado': 'Une analyse est déjà en cours : annulez-la ou patientez.',
      'disco.caducado': 'Cette analyse n’est plus disponible : analysez à nouveau.',
      'disco.entrada_invalida': 'Ce dossier n’existe plus ou a changé : analysez à nouveau.',
      'disco.fallo': 'L’analyse a échoué.',
      'terminal.no_abrio': 'Impossible d’ouvrir le terminal.',
      'terminal.no_instalada':
        '{nombre} n’est pas installé. Choisissez un autre terminal dans Réglages.',
      'wsl.no_disponible': 'WSL n’est pas disponible sur cet ordinateur.',
      'wsl.distro_invalida': 'Cette distribution n’existe pas ou ne peut pas être ouverte.',
      'terminal.invalida': 'Ce terminal n’est pas valide.',
      'terminal.powershell_restringido':
        'PowerShell est en mode de langage restreint sur cet ordinateur (stratégie de l’organisation ou AppLocker) : WolfCore Dev ne peut pas ouvrir le terminal. Ouvrez-le vous-même dans le dossier du projet.',
      'proyectos.no_existe': 'Le projet n’existe pas.',
      'sitios.subdominios_cambiaron':
        'Les sous-domaines ou le fichier hosts ont changé depuis l’aperçu : vérifiez-les et enregistrez à nouveau.',
      'sitios.bajo_demanda_invalido':
        'Démarrage à la demande non valide : les minutes doivent être entre 5 et 1440.',
      'sitios.subdominio_invalido':
        'Sous-domaine non valide : utilisez des lettres, des chiffres et des tirets, sans points ni espaces.',
      'sitios.dominio_invalido':
        'Le domaine {dominio} n’est pas valide : utilisez des lettres, chiffres, tirets et points, avec une extension comme .test.',
      'sitios.dominio_publico_sin_confirmar':
        '{dominio} existe sur Internet : confirmez que ce site masquera le vrai sur cet ordinateur pour l’utiliser.',
      'sitios.subdominio_ocupado': '{dominio} est déjà un domaine du site {sitio}.',
      'sitios.subdominios_sin_confirmar':
        'Confirmez la modification du fichier hosts avant d’enregistrer les sous-domaines.',
      'sitios.datos_reales_sin_confirmar':
        'Désactiver « données réelles » pour « {nombre} » doit être confirmé dans WolfCore Dev.',
      'sitios.datos_reales_borrar_sin_confirmar':
        'Supprimer « {nombre} », qui contient des données clients, doit être confirmé dans WolfCore Dev.',
      'sitios.datos_reales_cancelado': '« Données réelles » est resté activé pour « {nombre} ».',
      'sandbox.no_disponible': 'Windows Sandbox n’est pas disponible sur cet ordinateur.',
      'sandbox.cambio':
        'La configuration ou le projet a changé depuis l’affichage. Cliquez à nouveau sur « Ouvrir dans Windows Sandbox ».',
      'sandbox.externas_sin_confirmar':
        'Le projet pointe vers des dossiers extérieurs : confirmez à part qu’ils seront aussi visibles.',
      'sandbox.arbol_grande':
        'Le dossier du projet est trop grand pour vérifier ses liens (plus de {entradas} entrées ou {segundos} s). Rien n’a été ouvert.',
      'sandbox.carpeta_protegida':
        'Ce dossier est votre profil utilisateur, l’un de ses dossiers principaux ou un dossier système : il n’est pas ouvert dans Windows Sandbox.',
      'sandbox.carpeta_no_existe': 'Ce dossier n’existe plus. Choisissez-le à nouveau.',
      'sandbox.sin_confirmar':
        'Confirmez l’action dans la fenêtre de WolfCore Dev avant de continuer.',
      'sandbox.ocupado': 'Windows Sandbox est déjà en cours d’activation. Attendez la fin.',
      'sandbox.no_activable':
        'Windows Sandbox ne peut pas être activé d’ici pour le moment. Vérifiez à nouveau son état.',
      'sandbox.reinicio_fallo':
        'Impossible de programmer ou d’annuler le redémarrage. Faites-le depuis le menu Démarrer de Windows.',
      'sandbox.confirmacion_requerida':
        'L’ouverture dans Windows Sandbox doit être confirmée dans la fenêtre de WolfCore Dev. Rien n’a été ouvert.',
      'proyectos.no_confiado': p12Fr.codigos['proyectos.no_confiado'],
      'proyectos.receta_en_curso': 'Une recette est déjà en cours pour ce projet.',
      'proyectos.paso_no_omitible': 'L’étape "Créer le site" ne peut pas être ignorée.',
      'workspaces.no_existe': 'Ce workspace n’existe pas.',
      'workspaces.invalido': 'Le workspace n’est pas valide : vérifiez son nom et ses éléments.',
      'workspaces.captadores_exclusivos':
        'Deux capteurs de courrier ne peuvent pas tourner en même temps : un seul fonctionne.',
      'workspaces.elemento_fallo':
        'L’opération n’a pas pu aboutir pour {elemento}. Consultez Services et ses journaux.',
      'workspaces.base_no_responde':
        '{elemento} n’a pas démarré car la base de données de ce projet ne répond pas.',
      'reverb.no_laravel': 'Reverb n’est disponible que dans les projets Laravel.',
      'reverb.no_confiado': p12Fr.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'Le paquet laravel/reverb est absent : installez-le avec composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Confirmez que vous voulez activer Reverb.',
      'reverb.sin_activar': 'Activez d’abord Reverb dans le projet.',
      'tareas.cron_invalida':
        'L’expression cron n’est pas valide. Utilisez 5 champs : minute, heure, jour du mois, mois et jour de la semaine (par exemple, 0 3 * * *).',
      'tareas.comando_invalido':
        'Cette commande n’est pas autorisée. Utilisez php, node, npm run ou python avec un fichier du projet, sans code sur la ligne de commande (-r, -e, -c).',
      'tareas.invalida':
        'La tâche n’est pas valide : vérifiez son nom, son horaire et sa commande.',
      'tareas.no_existe': 'Cette tâche n’existe plus.',
      'tareas.sin_confirmar': 'Confirmez la commande de la tâche pour pouvoir l’exécuter.',
      'tareas.sitio_no_confiado': p12Fr.codigos['tareas.sitio_no_confiado'],
      'tareas.receta_cambio': p12Fr.codigos['tareas.receta_cambio'],
      'tareas.aislado':
        'Ceci est un dossier de données de test (WOLFCORE_DATOS) : autorisez les tâches planifiées pour les exécuter.',
      'tareas.carpeta': 'Le dossier du projet n’existe pas : la tâche ne peut pas s’exécuter.',
      'tareas.en_curso': 'La tâche est déjà en cours d’exécution.',
      'tareas.demasiadas': 'Ce projet a trop de tâches (maximum {maximo}).',
      'cli.no_autorizado':
        'La commande de la CLI n’est pas autorisée : relancez-la avec l’application WolfCore Dev ouverte.',
      'cli.orden_desconocida': 'WolfCore Dev ne connaît pas cette commande de la CLI.',
      'cli.argumentos_invalidos': 'Les arguments de la commande ne sont pas valides.',
      'cli.solicitud_grande': 'La requête est trop volumineuse (maximum {maximo} octets).',
      'cli.formato_no_admitido': 'La requête n’a pas le format accepté par la CLI.',
      'cli.plazo':
        'La commande a pris trop de temps : elle est peut-être encore en cours. Vérifiez son état dans WolfCore Dev.',
      'cli.ocupado': 'WolfCore Dev traite trop de commandes de la CLI : patientez un instant.',
      'cli.requiere_confirmacion':
        'Cette commande publie ou modifie quelque chose et doit être confirmée (--si) pour {sitio}.',
      'cli.requiere_confirmacion_datos_reales':
        '{sitio} contient des données réelles : confirmez aussi avec l’option données réelles de la commande (le domaine du site).',
      'cli.requiere_confirmacion_global':
        'Changer le PHP de tous les terminaux doit être confirmé (--si).',
      'cli.confirmacion_rechazada':
        'La confirmation dans la fenêtre de WolfCore Dev a été refusée ou indisponible : rien n’a été fait.',
      'cli.confirmacion_vencida':
        'Personne n’a confirmé à temps dans la fenêtre de WolfCore Dev : rien n’a été fait.',
      'cli.tunel_fallo':
        'Le tunnel n’a pas pu être ouvert. Consultez son journal dans WolfCore Dev.',
      'cli.inicio_fallo':
        'Tout ce qui était demandé n’a pas pu être démarré. Consultez les journaux dans WolfCore Dev.',
      'cli.parada_fallo':
        'Tout ce qui était demandé n’a pas pu être arrêté. Consultez les journaux dans WolfCore Dev.',
      'cli.interno': 'Erreur interne du serveur de la CLI.',
      'cli.proveedor_distinto':
        'Le site utilise un autre fournisseur de tunnel ({proveedor}). Vérifiez et confirmez à nouveau.',
      'cli.sitio_no_encontrado': 'Le site {sitio} n’existe pas.',
      'cli.carpeta_invalida':
        'Le dossier n’existe pas, est un dossier système ou est le dossier de données de WolfCore Dev.',
      'cli.carpeta_sin_sitio':
        'Ce dossier n’appartient à aucun site WolfCore Dev : liez-le d’abord.',
      'cli.ya_vinculada': 'Ce dossier est déjà le site {sitio}.',
      'cli.tipo_no_soportado':
        'Les projets de type {tipo} se créent depuis l’interface de WolfCore Dev.',
      'cli.sitio_sin_php': 'Le site {sitio} n’utilise pas PHP.',
      'cli.version_no_instalada':
        '{servicio} {version} n’est pas installé. Installez-le depuis Services.',
      'cli.fuente_no_existe': 'Ce journal n’existe pas encore.',
      'cli.token_no_protegido':
        'Impossible de restreindre le fichier du jeton à l’utilisateur actuel : la CLI n’est pas activée.',
      'cli.carpeta_ajena':
        'Le dossier run/ du dossier de données appartient à un autre utilisateur : la CLI n’est pas activée.',
      'cli.ruta_invalida':
        'Le chemin de WolfCore Dev contient des caractères que wolf.cmd n’accepte pas.',
      'cli.path_aislado':
        'Avec un dossier de données de test (WOLFCORE_DATOS), le PATH de l’utilisateur n’est pas modifié.',
      'cli.sin_cliente':
        'Cette version de WolfCore Dev n’inclut pas le client wolf (il reste à le compiler).',
      'cli.demasiados_dialogos':
        'Trop de confirmations en une minute : patientez un instant et réessayez.',
      'cli.error': 'La commande n’a pas pu être terminée : {detalle}',
      'proyectos.carpeta_no_vacia':
        'Le dossier du projet contient déjà des fichiers : choisissez-en un autre ou videz-le.',
      'secretos.sin_cifrado':
        'Le chiffrement du système n’est pas disponible : le mot de passe de l’utilisateur dédié ne peut pas être enregistré. Rien n’a été modifié.',
      'proyectos.clave_bd_falta':
        'Le mot de passe enregistré de l’utilisateur {usuario} est absent : rien n’a été écrit. Dans le gestionnaire de .env, « Utiliser un utilisateur dédié » génère un nouveau mot de passe.',
      'env.archivo_grande': 'Le fichier de variables est trop volumineux (maximum {maximo}).',
      'env.no_regular': 'Le .env n’est pas un fichier normal : il n’est ni lu ni modifié.',
      'env.clave_inexistente': 'La variable {clave} n’existe pas.',
      'env.cambio_invalido': 'Une modification du .env n’est pas valide.',
      'env.variable_invalida': 'La modification de la variable {clave} n’est pas valide.',
      'env.solo_lectura':
        'La variable {clave} occupe plusieurs lignes : modifiez-la à la main dans le fichier.',
      'env.usuario_compartido':
        'La base {base} est aussi utilisée par le projet {proyecto} : confirmez si vous voulez partager son utilisateur.',
      'env.cambio_externo':
        'Le .env a changé depuis l’aperçu : vérifiez-le de nouveau avant d’enregistrer.',
      'env.meilisearch_no_disponible':
        'Meilisearch n’est pas installé : installez-le dans Services.',
      'env.redis_no_disponible': 'Redis n’est pas installé : installez-le dans Services.',
      'env.sin_confirmar': 'Confirmez que vous voulez enregistrer les modifications du .env.',
      'env.versionado':
        'Git suit déjà le .env de ce projet : le prochain commit enverrait ses valeurs. Confirmez séparément pour continuer.',
      'env.versionado_desconocido':
        'Impossible de vérifier si git suit le .env de ce projet : confirmez séparément pour continuer.',
      'env.copia_invalida': 'La copie du .env n’est pas valide ou n’existe plus.',
      'env.sin_base': 'Le .env de ce projet n’a pas de connexion à une base de données.',
      'env.base_no_resuelta':
        'La base de ce projet n’est pas sur un serveur local de WolfCore Dev : rien n’a été modifié.',
      'env.motor_no_soportado':
        'Pour l’instant « Utiliser un utilisateur dédié » fonctionne avec MySQL et MariaDB.',
      'env.ya_usa_usuario_propio': 'Ce projet utilise déjà son propre utilisateur.',
      'plantillas.id_invalido': "L'identifiant du modèle n'est pas valide.",
      'plantillas.no_existe': "Le modèle n'existe pas.",
      'plantillas.danada':
        'Le modèle est endommagé ou a été modifié : il ne sera pas utilisé. Supprimez-le et enregistrez-le à nouveau.',
      'plantillas.demasiado_grande':
        "Le projet contient trop de fichiers ou est trop volumineux pour être enregistré comme modèle (jusqu'à {maximo} fichiers). Excluez les gros dossiers.",
      'plantillas.demasiado_pesada':
        "Le projet est trop volumineux pour être enregistré comme modèle (jusqu'à {maximo}). Excluez les gros dossiers.",
      'plantillas.exclusion_invalida':
        "Une des exclusions n'est pas valide (utilisez des noms ou des chemins relatifs, sans « .. »).",
      'plantillas.nombre_invalido': "Le nom du modèle n'est pas valide (de 1 à 60 caractères).",
      'plantillas.esquema_fallo':
        'Impossible de lire le schéma de la base du projet : vérifiez que son service est démarré.',
      'plantillas.base_no_resuelta':
        "Impossible d'enregistrer le modèle : le serveur de la base est distant ou aucun service local n'utilise ce port.",
      'plantillas.sin_generador_base':
        "Ce type de projet n'a pas de générateur de base : le modèle doit inclure les fichiers du projet.",
      'plantillas.exclusiones_nuevas':
        'Le modèle contient un fichier désormais exclu ({archivo}) : enregistrez-le à nouveau depuis le projet ou supprimez-le.',
      'plantillas.motor_distinto':
        "Le schéma du modèle vient de MySQL et le serveur choisi est MariaDB (ou l'inverse) : il peut y avoir des différences. Confirmez que vous voulez continuer.",
      'bd.sql_no_permitido':
        "Le schéma contient une instruction qui n'est pas de structure et rien n'a été exécuté : {sentencia}",
      'bd.extension_no_permitida':
        "Le schéma demande l'extension {nombre}, qui n'est pas dans la liste autorisée : rien n'a été restauré.",
      'bd.esquema_fallo':
        "Impossible de restaurer le schéma complet : rien n'a été laissé à moitié.",
      'bd.datos_no_permitidos':
        "L'export de données contient autre chose que des données (seuls INSERT, LOCK TABLES et SET sont acceptés) : rien n'a été importé.",
      'bd.datos_fallo':
        "Impossible d'importer les données : la base est restée telle quelle, rien n'a été laissé à moitié.",
      'bd.lentas_confirmar':
        "Modifier le journal des requêtes lentes concerne tout le serveur : il faut le confirmer. Rien n'a été modifié.",
      'bd.lentas_umbral_invalido': 'La durée doit être comprise entre 0,1 et 60 secondes.',
      'bd.lentas_motor_no_soportado':
        'Les requêtes lentes ne peuvent être modifiées que sur MySQL, MariaDB et PostgreSQL gérés par WolfCore Dev.',
      'bd.lentas_literal_no_permitido':
        "Le SQL n'est pas affiché avec ses valeurs : la base contient de vraies données ou la requête ne peut pas être attribuée à une base connue.",
      'bd.lentas_entrada_no_existe': "Cette requête n'est plus dans le journal. Relisez-le.",
      'bd.lentas_fallo':
        'Impossible de lire ou de modifier le journal des requêtes lentes. Vérifiez que le serveur est démarré.',
      'bd.registro_confirmar':
        'Le journal des requêtes concerne tout le serveur : il faut le confirmer. Rien n’a été modifié.',
      'bd.registro_motor_no_soportado':
        'Le journal des requêtes est pour MySQL, MariaDB et PostgreSQL.',
      'bd.registro_no_gestionada':
        'Il ne peut servir que sur un serveur géré par WolfCore Dev : sur un serveur externe, il modifierait la configuration d’un autre programme.',
      'bd.registro_minutos_invalidos':
        'L’arrêt automatique doit être compris entre {min} et {max} minutes.',
      'bd.registro_fallo':
        'Impossible de lire ou de modifier le journal des requêtes. Vérifiez que le serveur est démarré.',
      'bd.esquema_base_no_existe': "La base n'existe pas sur ce serveur.",
      'bd.esquema_motor_no_soportado':
        'Le visualiseur de schéma est destiné à MySQL, MariaDB et PostgreSQL.',
      'bd.esquema_lectura_fallo':
        'Impossible de lire le schéma de la base. Vérifiez que le serveur est démarré.',
      'bd.explorador_motor_no_soportado':
        "L'explorateur de données est pour MySQL, MariaDB et PostgreSQL.",
      'bd.explorador_base_no_existe': "La base n'existe pas sur ce serveur.",
      'bd.explorador_tabla_no_valida': 'Choisissez une table à explorer.',
      'bd.explorador_tabla_no_existe': "La table n'existe pas dans cette base.",
      'bd.explorador_filtro_no_valido': "Le filtre ou le tri n'est pas valide.",
      'bd.explorador_sql_vacio': 'Saisissez une requête.',
      'bd.explorador_una_sentencia': 'Exécutez une seule instruction par écriture.',
      'bd.explorador_solo_lectura':
        'En mode lecture, seules les requêtes sont autorisées (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE ou VALUES). Utilisez le mode écriture pour modifier des données.',
      'bd.lector_no_disponible':
        'Impossible d’ouvrir le mode lecture : l’utilisateur en lecture seule est indisponible.',
      'bd.pgadmin_no_disponible': 'pgAdmin ne peut pas être ouvert d’ici.',
      'bd.pgadmin_no_reparado':
        'Impossible de réparer pgAdmin. S’il est ouvert, fermez-le et réessayez.',
      'bd.pgadmin_clave_perdida':
        'Le mot de passe de pgAdmin a été perdu. Utilisez « Réinitialiser pgAdmin » pour recommencer.',
      'bd.pgadmin_restablecer_innecesario':
        'pgAdmin ne peut être réinitialisé que si le mot de passe a été perdu.',
      'herramienta.dbeaver_no_disponible': 'DBeaver ne peut pas être ouvert d’ici.',
      'perfiles.destino_invalido': 'Choisissez où enregistrer le profil (un fichier .wolfperfil).',
      'perfiles.frase_debil': 'La phrase de la CA doit comporter au moins {minimo} caractères.',
      'respaldo_nube.carpeta_invalida':
        "Ce dossier ne peut pas être utilisé : choisissez un dossier ordinaire existant (ni un lien, ni la racine d'un lecteur, ni le dossier de données de WolfCore Dev).",
      'respaldo_nube.no_escribe':
        "Impossible d'écrire dans le dossier choisi. Vérifiez qu'il existe et que vous avez le droit d'y écrire.",
      'respaldo_nube.verificacion':
        "La sauvegarde n'a pas réussi la vérification : elle n'a donc pas été enregistrée. Aucune copie précédente n'a été supprimée.",
      'respaldo_nube.archivo_invalido': "Ce fichier n'est pas une sauvegarde de WolfCore Dev.",
      'copias.sin_destino': 'Choisissez où stocker les sauvegardes.',
      'copias.en_curso': 'Une sauvegarde est déjà en cours. Attendez qu’elle se termine.',
      'copias.fallo': 'La sauvegarde n’a pas pu être faite.',
      'copias.nada_que_copiar': 'Avec ce que vous avez choisi, il n’y a rien à sauvegarder.',
      'copias.nada_que_restaurar': 'Choisissez quoi restaurer.',
      'copias.proyecto_sin_carpeta': 'Le dossier du projet n’existe pas.',
      'copias.demasiado_grande': 'La sauvegarde serait trop volumineuse (jusqu’à {maximo} Go).',
      'copias.no_escribe':
        'Impossible d’écrire dans le dossier des sauvegardes. Vérifiez qu’il existe et que vous pouvez y écrire.',
      'copias.verificacion':
        'La sauvegarde n’a pas passé la vérification et n’a pas été enregistrée.',
      'copias.no_encontrada': 'Cette sauvegarde n’est plus dans la destination.',
      'copias.copia_danada':
        'La sauvegarde est endommagée ou a été modifiée : rien n’a été restauré.',
      'copias.contrasena_requerida': 'Saisissez le mot de passe des sauvegardes.',
      'copias.contrasena_incorrecta': 'Le mot de passe est incorrect : rien n’a été restauré.',
      'copias.contrasena_debil': 'Le mot de passe doit comporter au moins {minimo} caractères.',
      'copias.clave_ilegible':
        'Une clé enregistrée des sauvegardes n’a pas pu être lue : saisissez-la à nouveau.',
      'copias.sin_cifrado_sistema':
        'Cet ordinateur ne peut pas stocker de clés chiffrées (le chiffrement du système n’est pas disponible).',
      'copias.confirmacion': 'Confirmez la restauration pour continuer.',
      'copias.no_preparada': 'Ouvrez à nouveau la sauvegarde pour la restaurer.',
      'copias.sin_carpeta': 'Choisissez le dossier de restauration.',
      'copias.destino_existe':
        'Un dossier ou un fichier portant ce nom existe déjà dans la destination : rien n’a été écrit.',
      'copias.instancia_apagada':
        'Démarrez l’instance WolfCore Dev {instancia} pour utiliser sa base.',
      'copias.instancia_incompatible':
        'La base utilise un autre moteur que l’instance {instancia}.',
      'copias.s3_invalido': 'Le champ « {campo} » du stockage S3 n’est pas valide.',
      'copias.s3_sin_https':
        'L’endpoint S3 doit utiliser HTTPS (seuls 127.0.0.1 ou [::1] peuvent s’en passer).',
      'copias.s3_sin_claves': 'Il manque la clé d’accès ou la clé secrète S3.',
      'copias.s3_credenciales': 'Le stockage a refusé les clés d’accès.',
      'copias.s3_no_existe': 'Le bucket n’existe pas dans ce stockage.',
      'copias.s3_red':
        'Impossible de se connecter au stockage S3. Vérifiez l’endpoint et le réseau.',
      'copias.s3_respuesta': 'Le stockage S3 a répondu par une erreur ({estado}).',
      'copias.sin_cifrar':
        'Cette sauvegarde n’est pas chiffrée alors que les sauvegardes le sont : son origine ne peut pas être vérifiée.',
      'copias.nombre_no_coincide':
        'La sauvegarde ne correspond pas à son nom (date, ordinateur ou type différents) : rien n’a été restauré.',
      'perfiles.frase_incorrecta': "La phrase n'est pas correcte : rien n'a été importé.",
      'perfiles.certificados_sin_ca':
        "Les certificats des sites ne voyagent qu'avec la CA chiffrée : incluez la CA avec une phrase.",
      'perfiles.no_existe': "Le fichier du profil n'existe pas.",
      'perfiles.danado': "Le profil est endommagé ou a été modifié : rien n'a été importé.",
      'perfiles.demasiado_grande': "Le profil est trop volumineux (jusqu'à {maximo}).",
      'perfiles.version_no_soportada':
        "Le profil provient d'une version plus récente de WolfCore Dev (format {version}) : mettez l'application à jour pour l'importer.",
      'perfiles.sin_confirmar': 'Confirmez que vous voulez importer le profil.',
      'perfiles.vista_previa_vieja':
        "Le dossier de données ou le profil a changé depuis l'aperçu : vérifiez-le à nouveau.",
      'perfiles.carpeta_datos_invalida':
        "WOLFCORE_DATOS n'est pas un dossier de données valide : il doit être absolu, hors des dossiers système et différent du dossier réel.",
      'perfiles.confirmar_reemplazar_ca':
        "Le profil contient une CA et cet ordinateur a déjà la sienne : comparez l'empreinte et confirmez séparément que vous voulez la remplacer (uniquement s'il s'agit de votre propre CA).",
      'herramientas.imagen_tipo':
        'Ce fichier n’est pas une image prise en charge (PNG, JPG, WebP, GIF, BMP ou ICO) ou son contenu ne correspond pas à son type.',
      'herramientas.imagen_grande': 'L’image est trop lourde (jusqu’à {maximo}).',
      'herramientas.imagen_dimensiones':
        'L’image est trop grande ({ancho}×{alto} px ; jusqu’à {maximo} px par côté) et n’est pas ouverte par sécurité.',
      'herramientas.zip_sin_archivos':
        'Il n’y a aucun fichier à compresser (les liens ne sont pas suivis).',
      'herramientas.zip_demasiados': 'Il y a trop de fichiers à compresser (jusqu’à {maximo}).',
      'herramientas.zip_grande': 'Ce que vous voulez compresser est trop lourd (jusqu’à {maximo}).',
      'herramientas.pdf_invalido': 'Le fichier n’est pas un PDF pouvant être optimisé.',
      'herramientas.pdf_grande': 'Le PDF est trop lourd (jusqu’à {maximo}).',
      'herramientas.pdf_cifrado':
        'Le PDF est protégé par un mot de passe et ne peut pas être optimisé.',
      'herramientas.pdf_plazo': 'Le PDF a pris plus de {segundos} s et a été annulé.',
      'herramientas.salida_ocupada': 'Aucun nom libre n’a été trouvé pour le nouveau fichier.',
      'captura.atajo_invalido':
        'Ce raccourci n’est pas valide : utilisez Ctrl, Alt, Maj ou Super avec une lettre, un chiffre ou une touche F.',
      'captura.atajo_no_permitido':
        'Ce raccourci n’est pas autorisé : utilisez Ctrl ou Super avec un autre modificateur (Ctrl+Alt sans Maj est AltGr et empêche de taper @) et évitez les raccourcis courants comme Ctrl+C ou Alt+F4.',
      'captura.atajo_ocupado': 'Le raccourci {atajo} est déjà utilisé par un autre programme.',
      'captura.no_disponible': 'La capture d’écran n’est pas disponible sur cet ordinateur.',
      'captura.permiso_denegado': 'L’autorisation d’enregistrement de l’écran manque.',
      'captura.sin_imagen': 'Il n’y a aucune image à capturer.',
      'captura.imagen_invalida': 'L’image de la capture n’est pas valide.',
      'conversor.formato': 'Cette conversion n’est pas disponible.',
      'disco.sin_confirmar': 'Confirmez le nettoyage dans la boîte de dialogue avant de continuer.',
      'disco.categoria_invalida': 'Cette catégorie de nettoyage n’existe pas.',
      'disco.ruta_vetada':
        'La catégorie touche un chemin protégé (données, sauvegardes, projets ou FlyEnv) ; rien n’a été nettoyé.',
      'disco.sin_analisis': 'Analysez de nouveau avant de nettoyer : l’analyse a expiré ou manque.',
      'disco.ocupada': 'Une analyse ou un nettoyage est déjà en cours.',
      'disco.sin_registro': 'Le journal du nettoyage n’a pas pu être créé ; rien n’a été supprimé.',
      'apps.sin_confirmar':
        'Confirmez la désinstallation dans la boîte de dialogue avant de continuer.',
      'apps.id_invalido':
        'Cette application ne figure pas dans la liste de celles qui peuvent être désinstallées.',
      'dns.sin_confirmar': 'Confirmez le changement de DNS dans la fenêtre avant de continuer.',
      'dns.id_invalido': 'Cette connexion réseau n’est pas valide.',
      'dns.proveedor_invalido': 'Ce fournisseur DNS n’est pas disponible.',
      'editor.sin_confirmar': 'Confirmez l’enregistrement avant de continuer.',
      'editor.confirmacion_reforzada':
        'Ce fichier semble contenir des secrets ou appartient à un site avec des données réelles : confirmez avec la vérification renforcée pour l’enregistrer.',
      'editor.ruta_invalida': 'Le chemin du fichier n’est pas valide.',
      'editor.no_existe': 'Le fichier n’existe pas.',
      'editor.no_regular': 'Seuls les fichiers ordinaires peuvent être modifiés.',
      'editor.ruta_vetada':
        'Ce fichier se trouve dans le dossier de données de WolfCore Dev : il ne s’ouvre ni ne s’enregistre depuis l’éditeur.',
      'editor.archivo_env':
        'Les fichiers .env se gèrent depuis les variables du projet, pas depuis l’éditeur.',
      'editor.demasiado_grande':
        'Le fichier est trop volumineux pour l’éditeur (maximum {maximo}).',
      'editor.binario':
        'Le fichier n’est pas du texte (il est binaire) : il ne peut pas être modifié ici.',
      'editor.codificacion':
        'Le fichier n’est pas en UTF-8 : l’éditeur ne l’ouvre pas afin de ne pas l’endommager.',
      'editor.no_abierto':
        'Ce fichier n’a pas été ouvert dans l’éditeur (ou sa version a changé) : rouvrez-le.',
      'editor.eol_mixto':
        'Le fichier mélange des fins de ligne : confirmez leur normalisation pour enregistrer.',
      'editor.contenido_invalido': 'Le contenu n’est pas du texte valide.',
      'editor.huella_invalida': 'L’empreinte du fichier ouvert est absente : rouvrez-le.',
      'editor.archivo_cambiado':
        'Le fichier a changé en dehors de l’éditeur depuis son ouverture. Rechargez-le ou confirmez l’écrasement.',
      'editor.copia_fallo':
        'La copie préalable n’a pas pu être faite ({codigo}) ; rien n’a été enregistré.',
      'editor.lectura_fallo': 'Le fichier n’a pas pu être lu ({codigo}).',
      'editor.escritura_fallo':
        'Le fichier n’a pas pu être enregistré ({codigo}). L’original n’a pas été touché.',
      'memoria.sin_confirmar': 'Confirmez l’action dans la boîte de dialogue avant de continuer.',
      'memoria.modo_invalido': 'Ce niveau de libération n’existe pas.',
      'memoria.no_disponible':
        'La libération de mémoire n’est pas disponible ici ou n’a pas pu lire le système.',
      'conversor.archivo_invalido':
        'Le fichier est endommagé ou n’est pas du type indiqué par son extension.',
      'conversor.archivo_grande': 'Le fichier est trop volumineux (jusqu’à {maximo}).',
      'conversor.archivo_peligroso':
        'Le fichier ressemble à une bombe ZIP ou a été manipulé (trop de contenu, entités XML ou noms invalides) et n’est pas ouvert par sécurité.',
      'conversor.limite_filas': 'Le tableau a trop de lignes (jusqu’à {maximo}).',
      'conversor.limite_columnas': 'Le tableau a trop de colonnes (jusqu’à {maximo}).',
      'conversor.limite_paginas': 'Le PDF a trop de pages (jusqu’à {maximo}).',
      'conversor.pdf_cifrado': 'Le PDF est protégé par mot de passe et ne peut pas être converti.',
      'conversor.plazo': 'La conversion a duré plus de {segundos} s et a été annulée.',
      'conversor.ocupado':
        'Une conversion est déjà en cours et une autre est en attente : attendez qu’elle se termine.',
      'conversor.cancelado': 'Conversion annulée.',
      'conversor.libreoffice_ausente':
        'Cette conversion nécessite LibreOffice, qui n’est pas installé sur cet ordinateur (WolfCore Dev ne l’installe pas).',
      'conversor.libreoffice_fallo': 'LibreOffice n’a pas pu convertir le document.',
      'conversor.limite_celdas': 'Le tableau a trop de cellules (jusqu’à {maximo}).',
      'conversor.memoria':
        'Le fichier nécessite trop de mémoire (plus de {maximo}) et a été annulé.',
      'conversor.pdf_no_disponible': 'L’impression en PDF n’est pas disponible pour le moment.',
      'herramientas.imagen_pixeles':
        'L’image compte trop de pixels au total ({ancho}×{alto} px ; jusqu’à {maximo}) et n’est pas ouverte par sécurité.',
      'herramientas.zip_cambio': 'Un fichier a changé pendant la compression : réessayez.',
      'herramientas.pdf_demasiado_complejo':
        'Le PDF est trop complexe (il gonflerait plus de mémoire que permis) et a été annulé.',
      'herramientas.salida_denegada':
        'Impossible d’écrire à cet emplacement : vérifiez l’autorisation ou que le dossier existe.',
      'herramientas.fuera_de_la_ca':
        'La CA de WolfCore Dev ne signe que les domaines .test, localhost et les adresses locales : {dominio} ne peut pas être inclus.',
      'perfiles.frase_requerida':
        'Saisissez la phrase du profil pour importer ses bases ou sa CA (ou importez sans les bases).',
      'perfiles.sin_espacio':
        "Il n'y a pas assez d'espace libre pour importer le profil : {necesarios} nécessaires, {libres} disponibles.",
      'perfiles.ca_sin_restricciones':
        "Cette CA peut signer n'importe quel site web : importez-la uniquement si c'est la vôtre et comparez l'empreinte. Confirmez séparément pour continuer.",
      'perfiles.ca_restricciones_ajenas':
        "La CA du profil a des contraintes de nom qui ne sont pas celles de WolfCore Dev : elle n'est pas importée.",
      'perfiles.instantanea_fallo':
        "La copie préalable de l'environnement n'a pas pu être enregistrée : rien n'a été modifié. Vérifiez l'espace disque et les droits du dossier de données.",
      'perfiles.en_curso':
        "Une importation de profil est déjà en cours : attendez qu'elle se termine.",
      'importar.origen_apagado':
        "Impossible de se connecter au serveur de base de données de l'autre programme : démarrez-le depuis ce programme et réessayez. Les sites ont tout de même été importés.",
      'importar.origen_no_local':
        'Le serveur source doit se trouver sur cet ordinateur (127.0.0.1).',
      'importar.origen_rechazado': "Le serveur source a refusé l'utilisateur ou le mot de passe.",
      'importar.origen_version':
        'La version du serveur source ne peut pas être importée avec ce que WolfCore Dev a installé.',
      'importar.volcado_enorme':
        "Les données de la base dépassent {maximo} Mo : elles ne sont pas importées d'un coup.",
      'importar.motor_no_soportado':
        "Seules les bases MySQL et MariaDB peuvent être importées depuis d'autres programmes.",
      'importar.ruta_fuera':
        "Un dossier ou fichier qui pointe hors de l'installation ou vers un dossier système a été écarté.",
      'importar.carpeta_invalida':
        "Un dossier qui n'existe plus ou n'est pas un dossier a été écarté.",
      'importar.archivo_grande':
        "Un fichier de configuration dépasse {maximo} Ko et n'a pas été lu.",
      'importar.archivo_ilegible':
        "Un fichier de configuration n'est pas du texte ou n'a pas pu être lu.",
      'importar.demasiados':
        'Il y a trop de sites ou de fichiers de configuration : seuls les premiers ont été lus.',
      'importar.candidato_desconocido':
        "Ce site n'apparaît plus dans le programme source : relancez la recherche.",
      'importar.ya_vinculado': 'Ce dossier est déjà un site WolfCore Dev.',
      'importar.dominio_existe':
        "Un site avec le domaine {dominio} existe déjà : modifiez-le avant d'importer.",
      'importar.sin_php':
        "Ce site a besoin de PHP et aucune version n'est installée : installez-en une depuis Services.",
      'importar.base_existe':
        "La base {nombre} existe déjà à destination et n'a pas été touchée. Confirmez le remplacement pour l'importer (une copie est faite avant).",
      'importar.base_fallo':
        "Impossible d'importer la base {nombre} : elle est restée telle quelle, rien n'a été laissé à moitié.",
      'importar.sitio_fallo': 'Impossible de créer le site.',
      'importar.origen_invalido':
        'Les informations du serveur source ne sont pas valides (utilisateur, mot de passe ou port).',
      'importar.sin_seleccion': 'Choisissez au moins un site à importer.',
      'importar.en_curso': "Une importation est déjà en cours : attendez qu'elle se termine.",
      'importar.cancelado':
        "Importation annulée : ce qui était en cours d'importation est resté tel quel.",
      'importar.origen_estancado':
        "Le serveur de l'autre programme a cessé de répondre pendant l'export : la base n'a pas été importée.",
      'importar.sin_espacio':
        "Pas assez d'espace libre pour importer la base : environ {necesarios} Mo sont nécessaires et {libres} Mo sont libres.",
      'importar.origen_fallo': "Impossible d'exporter la base de l'autre programme.",
      'importar.clave_no_ascii':
        "Le mot de passe contient des accents ou des symboles qui ne peuvent pas être transmis à l'export : utilisez un mot de passe en ASCII uniquement.",
      'plantillas.sin_esquema': "Le modèle ne contient pas le schéma d'une base de données.",
      'proyectos.carpeta_invalida': 'Le dossier du projet n’est pas valide.',
      'proyectos.nombre_invalido':
        'Le nom du projet ne peut contenir que des minuscules, des chiffres et des tirets (40 au maximum).',
      'proyectos.argumento_invalido': 'Une donnée du projet n’est pas valide (champ : {campo}).',
      'proyectos.base_existe': 'La base {nombre} existe déjà : choisissez un autre nom.',
      'proyectos.dominio_existe': 'Un site avec le domaine {dominio} existe déjà.',
      'proyectos.carpeta_de_otro_sitio':
        'Ce dossier est celui du projet {dominio} ou se trouve dedans : choisissez-en un autre.',
      'proyectos.sin_python': 'Aucun Python n’est installé : installez-le depuis Services.',
      'proyectos.venv_ajeno':
        "Le projet contient son propre .venv et WolfCore Dev n'exécute pas le Python d'un dépôt tiers : supprimez-le et recréez l'environnement.",
      'proyectos.paso_base_no_omitible':
        'L’étape "Créer la base de données" d’un nouveau projet ne peut pas être ignorée.',
      'proyectos.sin_composer':
        'Composer n’est pas installé : installez-le avec « Installer ce qui manque » ou depuis Services.',
      'proyectos.sin_php': 'Aucun PHP n’est installé : installez-le depuis Services.',
      'proyectos.php_no_instalado':
        'PHP {version} n’est pas installé : installez-le depuis Services.',
      'proyectos.python_no_instalado':
        'Python {version} n’est pas installé : installez-le depuis Services.',
      'mcp.token_invalido': 'Le jeton du serveur MCP n’est pas valide.',
      'mcp.solicitud_cancelada':
        'Le client MCP a annulé la demande : l’action n’a pas été exécutée.',
      'doctor.puerto_ocupado':
        'Le port {puerto} de {servicio} est utilisé par un autre programme ({proceso}).',
      'doctor.puerto_iis': 'IIS ({programa}) occupe le port {puerto} de {servicio}.',
      'doctor.puerto_http_sys':
        'Un service Windows ({programa}) occupe le port {puerto} de {servicio}.',
      'doctor.puerto_flyenv':
        '{programa} occupe le port {puerto} de {servicio}. Fermez-le ou changez le port de WolfCore Dev.',
      'doctor.puerto_xampp': '{programa} occupe le port {puerto} de {servicio}.',
      'doctor.puerto_skype': '{programa} occupe le port {puerto} de {servicio}.',
      'doctor.puerto_reservado':
        'Le port {puerto} de {servicio} se trouve dans une plage réservée par Windows ({desde}-{hasta} : Hyper-V, WSL ou Docker).',
      'doctor.ca_por_vencer':
        'L’autorité de certification de WolfCore Dev expire dans {dias} jours.',
      'doctor.ca_vencida': 'L’autorité de certification de WolfCore Dev a expiré.',
      'doctor.certificado_por_vencer': 'Le certificat de {dominio} expire dans {dias} jours.',
      'doctor.certificado_vencido': 'Le certificat de {dominio} a expiré.',
      'doctor.hosts_ilegible': 'Impossible de lire le fichier hosts.',
      'doctor.hosts_utf16':
        'Le fichier hosts est enregistré en UTF-16 : Windows risque de ne pas lire ses entrées.',
      'doctor.hosts_bloque_duplicado':
        'Le fichier hosts contient {bloques} blocs de WolfCore Dev ; il doit y en avoir un.',
      'doctor.hosts_bloque_sin_cierre':
        'Un bloc de WolfCore Dev dans le fichier hosts n’a pas sa marque de fermeture.',
      'doctor.hosts_dominios_faltantes':
        'Il manque {cantidad} domaines de vos sites dans le fichier hosts.',
      'doctor.hosts_solo_lectura':
        'Le fichier hosts est en lecture seule (souvent à cause d’un antivirus). WolfCore Dev peut quand même l’écrire avec une autorisation administrateur.',
      'doctor.path_duplicados':
        'Le PATH de l’utilisateur contient {cantidad} entrées répétées de WolfCore Dev.',
      'doctor.path_ajeno_delante':
        'Un autre dossier contenant {programa} ({origen}) précède WolfCore Dev dans le PATH : les terminaux utiliseront celui-là.',
      'discos.sin_lectura': 'Impossible de lire la santé des disques. Veuillez réessayer.',
      'discos.sin_eventos': 'Impossible de lire les événements du disque.',
      'discos.admin_cancelado': 'L’autorisation d’administrateur a été annulée : rien n’a été lu.',
      'discos.admin_tiempo':
        'Aucune réponse à l’autorisation de l’administrateur à temps : rien n’a été lu.',
      'discos.admin_fallo':
        'Impossible de lire la santé des disques avec les droits d’administrateur.',
      'doctor.disco_atencion': 'Le disque {modelo} demande de l’attention.',
      'doctor.disco_critico':
        'Le disque {modelo} est dans un état critique : faites une sauvegarde dès que possible.',
      'doctor.entorno_virtualizado':
        "WolfCore Dev s'exécute dans une copie isolée (paquet MSIX), par exemple lancé depuis le terminal d'une autre application : ses données sont enregistrées dans une copie isolée et non dans le dossier réel. Fermez-le et ouvrez-le depuis le menu Démarrer.",
      'actualizador.sin_actualizacion':
        "Aucune mise à jour n'est prête pour cette action. Recherchez de nouveau les mises à jour.",
      'actualizador.version_invalida': "La version indiquée n'est pas valide.",
      'actualizador.integridad':
        "Le téléchargement ne correspond pas à l'empreinte publiée (sha512) : il a été écarté et rien n'a été installé.",
      'actualizador.sin_red':
        'Impossible de se connecter à GitHub pour rechercher ou télécharger la mise à jour. Vérifiez votre connexion.',
      'actualizador.respaldo':
        "La sauvegarde préalable n'a pas pu être faite, donc rien n'a été installé. Libérez de l'espace et réessayez.",
      'actualizador.fallo': "La mise à jour n'a pas pu être terminée. Réessayez plus tard.",
      'cli.mcp_apagado':
        'Le serveur MCP de WolfCore Dev est arrêté. Démarrez-le dans Réglages › Serveur MCP et réessayez.',
      'asistentes.cli_inactiva':
        'Pour connecter {asistente}, la commande wolf est nécessaire : ajoutez-la au PATH depuis les Réglages et réessayez.',
      'actualizador.sin_clave':
        "Les mises à jour sont désactivées : cette version n'a pas de clé de publication configurée.",
      'actualizador.firma_invalida':
        "La signature de la nouvelle version n'a pas pu être vérifiée (absente, non concordante ou d'une autre clé) : rien n'a été téléchargé ni installé.",
      'actualizador.url_no_permitida':
        "La nouvelle version pointe vers un téléchargement hors de GitHub : elle a été rejetée et rien n'a été installé.",
      'doctor.copia_aislada_antigua':
        "Il existe une copie isolée des données de WolfCore Dev (d'une exécution dans un paquet MSIX) : ce n'est pas le dossier réel et elle peut contenir d'anciennes données. Examinez-la et supprimez-la à la main si vous n'en avez pas besoin.",
      'doctor.vcredist_ausente':
        'Microsoft Visual C++ 2015-2022 (x64) manque : PHP et d’autres services ne démarrent pas sans lui.',
      'doctor.enlazador_msvc_ausente':
        'Rust est installé mais les outils C++ de Visual Studio Build Tools (éditeur de liens MSVC) manquent : cargo ne pourra pas lier les programmes.',
      'doctor.antivirus_sin_exclusion':
        'L’antivirus analyse le dossier de données de WolfCore Dev : PHP et les services peuvent démarrer lentement.',
      'doctor.firewall_reglas':
        'Windows laisse entrer depuis le réseau {cantidad|règle|règles} de programmes de WolfCore Dev (nginx, PHP ou bases de données) sur les profils {perfiles} : ces programmes sont ouverts au réseau.',
      'doctor.firewall_no_comprobado':
        'Impossible de vérifier le pare-feu de Windows (les droits d’administrateur peuvent être nécessaires).',
      'doctor.firewall_reglas_ajenas':
        'Il y a {cantidad|règle entrante|règles entrantes} d’autres programmes (FlyEnv, Laragon, XAMPP ou autres) pour nginx, PHP ou des bases de données sur les profils {perfiles}. Elles ne sont pas de WolfCore Dev : elles sont seulement affichées et jamais supprimées d’ici.',
      'doctor.firewall_reglas_acotadas':
        'Il y a {cantidad|règle|règles} de programmes de WolfCore Dev avec une portée limitée au réseau local (profil privé uniquement, sous-réseau local et ports précis), comme celles que l’application recommande elle-même pour partager un site. Elles sont seulement affichées : elles ne sont pas supprimées d’ici.',
      'doctor.firewall_almacen_inseguro':
        'La copie protégée des règles n’est pas fiable (autorisations ou contenu différents de ce qui était affiché) : aucune règle n’a été créée ni modifiée.',
      'doctor.firewall_quitadas':
        'WolfCore Dev a supprimé auparavant {cantidad|règle|règles} du pare-feu et en a gardé une copie : vous pouvez recréer ce dont vous avez besoin.',
      'doctor.firewall_parcial':
        'Certaines règles ont été supprimées, d’autres non : elles ont changé depuis l’affichage de la liste, n’étaient pas de WolfCore Dev ou Windows n’a pas permis de les supprimer. Vérifiez la liste.',
      'doctor.firewall_sin_cambios':
        'Aucune règle n’a été modifiée : elles ne correspondent plus à ce qui était affiché ou n’ont pas pu être modifiées.',
      'doctor.firewall_registro_fallido':
        'La copie des règles n’a pas pu être enregistrée dans le registre protégé HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos : rien n’a été modifié.',
      'doctor.proyecto_con_fallos': "Le projet {proyecto} ne peut pas s'ouvrir : {detalle}.",
      'doctor.servicio_en_error': '{servicio} est en erreur.',
      'doctor.revision_fallida': 'La vérification {revision} n’a pas pu être menée à terme.',
      'doctor.confirmacion_requerida': 'Confirmez la réparation avant de l’appliquer.',
      'doctor.hallazgo_desconocido': 'Ce constat n’existe plus : relancez la vérification.',
      'doctor.solo_informa':
        'Ce constat n’a pas de réparation automatique : suivez les indications.',
      'doctor.reparacion_fallida': 'La réparation n’a pas pu être appliquée.',
      'doctor.reparacion_cancelada':
        'L’autorisation administrateur a été annulée : rien n’a été modifié.',
      'doctor.reparacion_tiempo':
        'Aucune réponse à l’autorisation de l’administrateur à temps : rien n’a été modifié.',
      'doctor.reparacion_denegada':
        'Windows ou un antivirus a refusé l’accès : rien n’a été modifié.',
      'doctor.ya_resuelto': 'Le problème n’existait plus : il n’y a rien eu à modifier.',
      'doctor.ca_vieja_sin_quitar':
        'La nouvelle autorité de certification est déjà utilisée, mais l’ancienne n’a pas pu être retirée du magasin de Windows. Vous pouvez la retirer depuis la section HTTPS.',
      'doctor.sin_puerto_libre': 'Aucun port libre n’a été trouvé pour déplacer le service.',
      'doctor.ca_vuelta_atras_incompleta':
        'La nouvelle autorité n’a pas pu être appliquée et le retour en arrière est resté incomplet. Consultez la section HTTPS ; une copie datée se trouve dans etc/respaldos.',
      'doctor.firefox_sin_confianza':
        'Firefox ne fait pas confiance à l’autorité de WolfCore Dev dans {cantidad} profils (il utilise son propre magasin).',
      'confianza.sin_ca':
        'Il n’y a pas encore d’autorité de certification : créez-en une depuis HTTPS.',
      'confianza.sin_raices':
        'Aucune racine de confiance trouvée pour Python (ni certifi ni celles de Windows) : rien n’a été modifié.',
      'confianza.node_variable_ajena':
        'Vous avez déjà votre propre NODE_EXTRA_CA_CERTS : WolfCore Dev ne la remplace pas.',
      'confianza.variable_fallida': 'La variable de l’utilisateur n’a pas pu être modifiée.',
      'firefox.abierto': 'Firefox est ouvert : fermez-le et réessayez.',
      'firefox.error': 'Le user.js de ce profil n’a pas pu être modifié ; il est resté tel quel.',
      'firefox.fuera':
        'Des profils se trouvent hors du dossier de Firefox : activez-les depuis Confiance de la CA, avec une confirmation distincte.',
      'confianza.node_variable_cambiada':
        'NODE_EXTRA_CA_CERTS ne pointe plus vers l’autorité de WolfCore Dev (modifiée à la main) : elle n’a pas été supprimée.',
      'ia.clave_invalida':
        'Le fournisseur a refusé la clé : vérifiez-la ou générez-en une nouvelle.',
      'ia.sin_saldo': 'Le compte du fournisseur n’a plus de solde ni de quota disponible.',
      'ia.limite': 'Le fournisseur a limité les requêtes : patientez un instant et réessayez.',
      'ia.region': 'Le fournisseur ne dessert pas votre pays ou votre région.',
      'ia.sin_red': 'Impossible de joindre le fournisseur : vérifiez le réseau ou l’URL de base.',
      'ia.url_invalida':
        'L’URL de base n’est pas valide : utilisez https:// (ou http:// uniquement vers 127.0.0.1 ou [::1]), sans utilisateur ni mot de passe.',
      'ia.plazo': 'Le fournisseur n’a pas répondu en {segundos} s.',
      'ia.respuesta_rara': 'Le fournisseur a répondu quelque chose d’inattendu.',
      'ia.cancelado': 'La requête au fournisseur a été annulée.',
      'ia.sin_clave': 'Ce fournisseur a besoin d’une clé : enregistrez-la d’abord.',
      'ia.clave_mal_formada': 'La clé n’a pas un format valide (sans espaces ni sauts de ligne).',
      'ia.modelo_invalido': 'Le nom du modèle n’est pas valide.',
      'ia.modelo_no_disponible': 'Le modèle n’existe pas ou votre compte n’y a pas accès.',
      'ia.proveedor_invalido': 'La configuration du fournisseur n’est pas valide.',
      'ia.env_conflicto':
        'Le .env définit déjà {claves} avec une autre valeur : confirmez si vous voulez la remplacer.',
      'ia.env_sin_confirmar':
        'Confirmez que vous voulez écrire la clé dans le .env (elle y reste en clair).',
      'ia.env_versionado':
        'Git suit déjà le .env de ce projet : le prochain commit enverrait la clé même si elle est dans .gitignore. Retirez-le de l’index avec git rm --cached .env.',
      'ia.env_versionado_desconocido':
        'Impossible de vérifier si Git suit déjà le .env de ce projet : confirmez à part que vous voulez écrire la clé.',
      'ia.proveedor_no_existe': 'Le fournisseur d’IA n’existe plus.',
      'ia.omniroute_sin_confirmar': 'Confirmez l’action sur OmniRoute avant de continuer.',
      'ia.omniroute_no_instalado':
        'OmniRoute n’est pas installé : installez-le avec le bouton « Installer OmniRoute ».',
      'ia.omniroute_sin_node':
        'Aucun Node trouvé pour exécuter OmniRoute. Installez Node depuis Services ou sur votre système.',
      'ia.omniroute_ya_escucha':
        'Quelque chose écoute déjà sur 127.0.0.1:{puerto} : aucun autre OmniRoute n’est démarré. Si c’est le vôtre, vous pouvez déjà l’utiliser.',
      'ia.omniroute_no_gestionado':
        'Cet OmniRoute n’a pas été démarré par WolfCore Dev : arrêtez-le là où vous l’avez lancé.',
      'ia.omniroute_fallo': 'Impossible de démarrer OmniRoute : {detalle}',
      'ia.url_cambia_con_clave':
        'Le fournisseur a une clé enregistrée : confirmez que vous voulez l’envoyer à la nouvelle URL.',
      'ia.mensaje_sin_confirmar':
        'Confirmez l’envoi du message de test (il consomme des jetons de votre compte).',
      'ia.clave_ilegible':
        'Impossible de lire la clé enregistrée du fournisseur : supprimez-la et enregistrez-la de nouveau.',
      'ia.argumento_invalido': 'Donnée non valide ({campo}).',
      'correo.auth': 'Le fournisseur a refusé l’identifiant ou la clé.',
      'correo.conexion': 'Impossible de se connecter au serveur SMTP : vérifiez l’hôte et le port.',
      'correo.tls':
        'Impossible d’établir une connexion chiffrée valide avec le serveur (certificat, nom ou STARTTLS). Rien n’a été envoyé.',
      'correo.rechazado':
        'Le serveur a refusé le message ou une adresse. Vérifiez l’expéditeur : beaucoup de fournisseurs n’acceptent qu’un expéditeur ou un domaine vérifié.',
      'correo.plazo': 'Le serveur n’a pas répondu à temps (20 s).',
      'correo.host_invalido':
        'Le serveur SMTP doit être un nom d’hôte ou une IP, sans schéma, port ni chemin.',
      'correo.host_local':
        'Ce serveur pointe vers cet ordinateur ou le réseau local : confirmez pour l’utiliser.',
      'correo.destinatario_invalido': 'L’adresse de destination n’est pas valide.',
      'correo.proveedor_invalido': 'Les données du fournisseur ne sont pas valides.',
      'correo.proveedor_no_existe': 'Le fournisseur de courrier n’existe plus.',
      'correo.sin_clave': 'Le fournisseur n’a pas de clé enregistrée.',
      'correo.clave_ilegible':
        'Impossible de lire la clé enregistrée du fournisseur : supprimez-la et enregistrez-la de nouveau.',
      'correo.cambia_con_clave':
        'Le fournisseur a une clé enregistrée : confirmez que vous voulez l’envoyer au nouveau serveur.',
      'correo.env_sin_confirmar':
        'Confirmez que vous voulez écrire les variables de courrier dans le .env.',
      'correo.ocupado': 'Un test d’envoi est déjà en cours.',
      'correo.limite': 'Attendez {segundos} s avant un autre test d’envoi.',
      'correo.clave_mal_formada':
        'La clé n’est pas valide : uniquement des caractères imprimables, sans saut de ligne, jusqu’à 4096 caractères.',
      'correo.argumento_invalido': 'Donnée non valide ({campo}).',
      'agentes.no_existe': 'Cet agent n’est pas pris en charge.',
      'agentes.sin_confirmar': 'Confirmez l’action dans la boîte de dialogue avant de continuer.',
      'agentes.no_instalable':
        'Cet agent ne s’installe pas depuis WolfCore Dev : suivez le guide officiel ({guia}).',
      'agentes.sin_node': 'Installez Node depuis Services pour pouvoir installer l’agent.',
      'agentes.node_antiguo':
        '{agente} nécessite Node {requerida} ou supérieur et celui qui serait utilisé est le {actual}. Installez un Node plus récent depuis Services.',
      'agentes.node_version_desconocida':
        'La version de Node n’a pas pu être déterminée et {agente} nécessite Node {requerida} ou supérieur. Vérifiez le Node dans Services.',
      'instalador.zip_demasiado_grande':
        'Le paquet téléchargé est trop volumineux ou contient trop de fichiers : il n’est pas installé.',
      'rust.rustup_init_fallo':
        'rustup-init ne s’est pas terminé correctement (code {codigo}) : {detalle}',
      'rust.toolchain_fallo': 'Rust {version} n’a pas pu être installé (code {codigo}) : {detalle}',
      'rust.desinstalar_fallo': 'Rust {version} n’a pas pu être désinstallé : {detalle}',
      'rust.descarga_fallo': 'rustup n’a pas pu être téléchargé (HTTP {estado}).',
      'agentes.instalacion_fallo': 'L’agent n’a pas pu être installé : {detalle}',
      'agentes.no_instalado': '{agente} n’est pas installé.',
      'agentes.mcp_no_soportado':
        '{agente} ne documente pas comment lire le jeton depuis une variable d’environnement : le MCP n’y est pas enregistré.',
      'agentes.config_ilegible':
        '{archivo} n’a pas pu être interprété ; il n’a pas été modifié. Vérifiez-le à la main.',
      'agentes.config_en_uso':
        '{archivo} a changé pendant que WolfCore Dev le modifiait : fermez l’agent et réessayez. Il n’a pas été modifié.',
      'agentes.proveedor_incompatible': '{agente} ne peut pas utiliser ce fournisseur d’IA.',
      'agentes.sin_cambios_preparados': 'Aucun changement préparé (git add) à décrire.',
      'agentes.argumento_invalido': 'Donnée non valide ({campo}).',
      'git.commit_fallo': 'Le commit n’a pas pu être effectué : {detalle}',
      'git.mensaje_invalido': 'Le message de commit est vide ou n’est pas valide.',
      'php.rama_no_instalada': 'PHP {rama} n’est pas installé.',
      'php.argumento_invalido': 'Donnée non valide ({campo}).',
      'php.valor_invalido': 'La valeur de {clave} n’est pas valide.',
      'php.ini_invalido':
        'PHP ne démarre pas avec ce php.ini ; rien n’a été enregistré. Sortie : {salida}',
      'php.no_arranco':
        'PHP {rama} n’a pas redémarré avec le changement ; l’état précédent a été restauré et il répond comme avant.',
      'php.caido_tras_restaurar':
        'PHP {rama} n’a pas redémarré ; l’état précédent a été restauré, mais il ne répond toujours pas. Consultez Services et les journaux de PHP.',
      'php.respaldo_no_existe': 'Cette copie du php.ini n’existe pas.',
      'php.extension_no_existe':
        'L’extension {nombre} n’est pas dans le dossier ext de cette version.',
      'php.extension_no_catalogo':
        'L’extension {nombre} n’est pas dans le catalogue pour cette version.',
      'php.variante_desconocida': 'Impossible de savoir comment ce PHP est compilé.',
      'php.sin_variante': 'Le catalogue n’a pas {nombre} pour la compilation {variante}.',
      'php.huella_distinta':
        'Le téléchargement ne correspond pas à l’empreinte publiée ; rien n’a été installé.',
      'php.descarga_fallida': 'L’extension n’a pas pu être téléchargée : {detalle}',
      'php.extension_en_uso':
        'La DLL de {nombre} est en cours d’utilisation. Arrêtez PHP {rama} et réessayez.',
      'php.extension_sin_dll':
        'La DLL de {nombre} n’a pas pu être remplacée et le dossier ext de PHP {rama} est resté sans elle. Arrêtez PHP {rama} et réessayez : l’ancienne reprend sa place au démarrage.',
      'php.sitio_sin_php': 'Ce site n’utilise pas PHP.',
      'php.sitio_no_arranco':
        'Le PHP propre de {sitio} n’a pas répondu avec le changement ; l’état précédent a été rétabli.',
      'php.sin_puertos_sitio': 'Il ne reste aucun port libre pour les PHP propres des sites.',
      'php.parche_destino_invalido':
        'Le dossier de la mise à jour de PHP n’est pas valide ; rien n’a été installé.',
      'php.parche_sin_novedad': 'PHP {rama} est déjà au dernier correctif disponible.',
      'php.parche_no_arranca':
        'Le nouveau correctif de PHP {rama} ne démarre pas avec votre php.ini ; il a été écarté et tout reste comme avant.',
      'php.parche_sin_espacio':
        'Il n’y a pas assez d’espace libre pour préparer la mise à jour de PHP : il faut ≈{necesarios} Mo et il en reste {libres} Mo.',
      'php.parche_sin_confirmar':
        'Le changement de PHP n’a pas été confirmé ; rien n’a été modifié.',
      'php.parche_no_preparado':
        'Aucun correctif n’est encore préparé pour PHP {rama}. Préparez-le d’abord.',
      'php.parche_sin_anterior':
        'PHP {rama} n’a pas de version précédente enregistrée à laquelle revenir.',
      'php.parche_en_uso':
        'Des processus PHP {rama} sont encore en cours (par exemple, ceux d’un projet). Fermez-les et réessayez ; rien n’a été modifié.',
      'php.parche_revertido':
        'Le changement de PHP {rama} n’a pas pu aboutir ; tout a été annulé et la version précédente fonctionne toujours.',
      'php.parche_no_revertido':
        'Le changement de PHP {rama} n’a pas pu aboutir ni être entièrement annulé. Consultez Services et les journaux de PHP.',
      'php.parche_rama_en_cambio':
        'PHP {rama} est en cours de changement de version. Attendez la fin et réessayez.',
      'php.parche_procesos_ilegibles':
        'Impossible de vérifier si des processus PHP sont en cours ; rien n’a été modifié.',
      'php.parche_espacio_ilegible':
        'Impossible de vérifier l’espace libre sur le disque ; la mise à jour n’a pas été préparée.',
      'xdebug.launch_invalido':
        'Le .vscode/launch.json du projet ne peut pas être interprété ; rien n’a été modifié.',
      'xdebug.launch_no_seguro':
        'Le dossier .vscode ou son launch.json est un lien ou autre chose : rien n’y est écrit.',
      'xdebug.sin_configurar': 'Configurez Xdebug sur le site avant de générer le launch.json.',
      'nginx.sitio_no_existe': 'Ce site n’existe plus.',
      'nginx.texto_invalido':
        'Le texte du vhost est trop long, vide ou contient des caractères de contrôle.',
      'sitios.config_rechazada': 'Nginx a refusé la configuration régénérée : {detalle}',
      'nginx.sintaxis': 'Ligne {linea} : {detalle}. Rien n’a été modifié.',
      'nginx.directiva_prohibida':
        'Ligne {linea} : « {directiva} » n’est pas autorisée dans le vhost d’un site (elle pourrait affecter d’autres sites ou des fichiers hors du projet). Rien n’a été modifié.',
      'nginx.ruta_fuera':
        'Ligne {linea} : « {directiva} » pointe hors du dossier du projet ou de ses journaux et certificats. Rien n’a été modifié.',
      'nginx.fuera_de_server':
        'Ligne {linea} : le vhost complet ne peut contenir que des blocs « server » ; « {directiva} » est en dehors. Rien n’a été modifié.',
      'nginx.dominio_ajeno':
        'Ligne {linea} : « {nombre} » n’est pas un domaine de ce site. Ajoutez-le d’abord comme alias du site.',
      'nginx.puerto_ajeno':
        'Ligne {linea} : le site ne peut écouter que sur les ports Nginx configurés dans Réglages.',
      'nginx.version_no_existe': 'Cette version du vhost n’est plus dans l’historique.',
      'nginx.argumento_invalido': 'Argument non valide : {campo}',
      'nginx.destino_interno':
        'Ligne {linea} : « {directiva} » pointe vers un service interne de WolfCore Dev (Adminer, Mailpit, bases de données, PHP d’autres sites…) et l’exposerait sur le réseau et dans les tunnels. Rien n’a été modifié.',
      'nginx.caido_tras_restaurar':
        'Nginx ne répond plus : le vhost précédent a été restauré, mais il ne répond toujours pas. Consultez Services et le journal de Nginx. {salida}',
      'depuracion.puerto_ocupado':
        'Le port {puerto} est déjà utilisé : la capture de dumps ne peut pas écouter. Fermez le programme qui l’utilise (p. ex. un server:dump de Symfony).',
      'depuracion.no_iniciado': 'La capture de dumps est désactivée.',
      'depuracion.tipo_no_soportado': 'La capture de dumps concerne les sites PHP et FastAPI.',
      'depuracion.confirmacion': 'Confirmez la capture de dumps dans la boîte de dialogue.',
      'depuracion.argumento_invalido': 'Argument non valide : {campo}',
      'depuracion.archivo_fuera_del_sitio':
        'Ce fichier n’est pas dans le dossier du site : il n’est pas ouvert dans l’éditeur.',
      'contenedores.motor_invalido': 'Moteur de conteneurs inconnu.',
      'contenedores.id_invalido': 'L’identifiant du conteneur n’est pas valide.',
      'contenedores.argumento_invalido': 'Argument non valide : {campo}',
      'contenedores.sin_motor': '{motor} n’est pas installé sur cet ordinateur.',
      'contenedores.no_responde':
        '{motor} ne répond pas. Ouvrez Docker Desktop ou démarrez la machine Podman, puis réessayez.',
      'contenedores.remoto':
        'La connexion par défaut de {motor} pointe vers un autre ordinateur : WolfCore Dev n’utilise que des moteurs locaux.',
      'contenedores.no_existe': 'Le conteneur n’existe plus. Actualisez la liste.',
      'contenedores.accion_fallo': 'Le moteur n’a pas pu le faire : {detalle}',
      'contenedores.demasiados_registros':
        'Vous pouvez suivre au maximum {maximo} journaux de conteneurs à la fois.',
      'contenedores.sin_confirmar': 'Confirmez l’action dans la boîte de dialogue.',
      'catalogo.indice_invalido':
        'L’index des versions de {servicio} n’a pas passé la validation ; la liste enregistrée est utilisée.',
      'catalogo.sin_huella':
        '{servicio} {version} n’a pas d’empreinte publiée : confirmez l’installation dans la boîte de dialogue.',
      'catalogo.huella_debil':
        '{servicio} {version} n’a qu’une empreinte faible (MD5 ou SHA-1) : confirmez l’installation dans la boîte de dialogue.',
      'catalogo.huella_no_coincide': 'Le téléchargement ne correspond pas à l’empreinte publiée.',
      'catalogo.paquete_invalido':
        'Le paquet téléchargé n’est pas sûr (chemins hors du dossier, liens ou taille excessive).',
      'catalogo.extraccion_fallo': 'Le paquet .7z téléchargé n’a pas pu être lu ou extrait.',
      'runtimes.falta_runtime':
        '{nombre} n’est pas installé pour ce projet : installez-le depuis Services.',
      'runtimes.falta_jdk':
        'Aucun JDK n’est installé pour ce projet : installez Java depuis Services.',
      'runtimes.instalacion_incompleta':
        'L’installation de {nombre} est incomplète : réinstallez-la depuis Services.',
      'procesos.escucha_publica':
        'Le processus écoute sur {direccion}:{puerto} ({programa}), ouvert au réseau. Il a été arrêté : il ne peut écouter que sur 127.0.0.1.',
      'procesos.escucha_publica_livereload':
        'Le processus écoute sur {direccion}:{puerto} ({programa}), ouvert au réseau. Il a été arrêté : il ne peut écouter que sur 127.0.0.1. C’est le LiveReload de Spring DevTools : désactivez-le avec spring.devtools.livereload.enabled=false.',
      'procesos.escucha_publica_inspector':
        'Le processus écoute sur {direccion}:{puerto} ({programa}), ouvert au réseau. Il a été arrêté : il ne peut écouter que sur 127.0.0.1. C’est l’inspecteur de Node : utilisez --inspect=127.0.0.1.',
      'catalogo.redireccion_ajena':
        'Le téléchargement a tenté d’aller vers un site non autorisé ({host}).',
      'catalogo.demasiadas_redirecciones':
        'Le téléchargement a fait trop de redirections (plus de {maximo}).',
      'catalogo.respuesta_grande': 'La réponse du serveur est trop volumineuse.',
      'catalogo.version_no_encontrada':
        'La version {version} de {servicio} n’est pas dans le catalogue.',
      'catalogo.huella_no_disponible':
        'Impossible d’obtenir l’empreinte de {servicio} {version} (pas de connexion ou la source n’a pas répondu). Réessayez.',
      'catalogo.firma_invalida':
        'La signature PGP de {servicio} {version} n’est pas valide ou n’est pas publiée : rien n’a été installé.',
      'catalogo.firma_no_soportada':
        'La signature PGP de {servicio} {version} utilise un format que WolfCore Dev ne vérifie pas : rien n’a été installé.',
      'catalogo.clave_desconocida':
        'La signature de {servicio} {version} provient d’une clé absente des clés épinglées de l’application : rien n’a été installé.',
      'catalogo.firma_vencida':
        'La signature de {servicio} {version} ou sa clé a expiré : rien n’a été installé. Mettez WolfCore Dev à jour pour avoir des clés à jour.',
      'catalogo.reloj_atrasado':
        'La signature de {servicio} {version} est datée dans le futur : vérifiez la date et l’heure de l’ordinateur et réessayez.',
      'acceso_bd.datos_invalidos': 'Les données d’accès à la base ne sont pas valides.',
      'acceso_bd.sin_base': 'Le .env de ce projet ne pointe pas vers une base de données.',
      'acceso_bd.motor_no_soportado':
        'phpMyAdmin n’ouvre que les bases MySQL et MariaDB ; utilisez Adminer pour PostgreSQL.',
      'acceso_bd.servidor_no_resuelto':
        'La base de ce projet n’est pas sur un serveur local de WolfCore Dev.',
      'acceso_bd.no_listo': 'L’outil n’est pas prêt : installez-le depuis Services et allumez PHP.',
      'auditoria.tabla_invalida': "La table n'existe pas dans cette base.",
      'auditoria.columna_invalida':
        "La colonne n'existe pas dans cette table (et celles de l'utilisateur et du hash doivent être différentes).",
      'auditoria.usuario_no_encontrado': "Aucun compte n'a cet utilisateur.",
      'auditoria.usuario_repetido':
        "Plusieurs comptes ont cet utilisateur : rien n'a été réinitialisé, pour ne pas toucher le mauvais.",
      'auditoria.formato_no_soportado':
        "Le format du hash actuel ne peut pas être reproduit : rien n'a été réinitialisé.",
      'auditoria.clave_larga':
        "bcrypt n'utilise que les 72 premiers octets du mot de passe : choisissez-en un plus court.",
      'auditoria.clave_invalida': "Le nouveau mot de passe n'est pas valide.",
      'auditoria.sin_confirmar': 'Confirmez que vous voulez réinitialiser ce mot de passe.',
      'auditoria.respaldo_previo_fallo':
        "Impossible d'enregistrer une copie de la base avant la réinitialisation : rien n'a été modifié.",
      'auditoria.copia_fallo':
        "Impossible d'enregistrer la copie de la ligne : rien n'a été modifié.",
      'auditoria.motor_no_soportado':
        "L'audit des mots de passe concerne MySQL, MariaDB et PostgreSQL.",
      'auditoria.cancelada': 'Audit annulé.',
      'auditoria.usuario_invalido': "L'utilisateur doit comporter entre 1 et 256 caractères.",
      'auditoria.en_curso': "Un audit est déjà en cours : attendez qu'il se termine ou annulez-le.",
      'auditoria.sin_sitio': 'Le projet à auditer est introuvable.',
      'recorridos.sin_sitio': 'Le projet du parcours est introuvable.',
      'recorridos.sin_recorrido': 'Le parcours est introuvable.',
      'recorridos.invalido': "Le parcours n'est pas valide.",
      'recorridos.origen_externo':
        "Un parcours ne peut s'exécuter que sur un site local, pas externe.",
      'recorridos.en_curso': 'Un parcours est déjà en cours : attendez la fin ou annulez-le.',
      'recorridos.sin_navegador': "Le navigateur des parcours n'est pas encore prêt.",
      'recorridos.sin_almacen': "Le coffre des secrets n'est pas encore prêt.",
      'recorridos.credencial_invalida': 'Le nom de l’identifiant de test n’est pas valide.',
      'auditoria.base_sistema':
        "Une base système n'est pas auditée : choisissez la base d'un projet.",
      'auditoria.esquema_invalido': "Le schéma n'existe pas dans cette base.",
      'auditoria.fila_cambio':
        "Le compte a changé entre-temps : rien n'a été réinitialisé. Réessayez.",
      'auditoria.verificacion_fallo':
        "La base n'a pas enregistré le mot de passe comme prévu : la modification a été annulée.",
      'auditoria.columna_corta':
        'La colonne du hash accepte {largo} caractères et le nouveau hash en demande {necesario} : rien n’a été modifié. Agrandissez la colonne.',
      'auditoria.datos_reales_sin_confirmar':
        'Cette base contient des données réelles de clients : réinitialiser un mot de passe exige la confirmation renforcée.',
      'instantaneas.id_invalido': 'L’instantané n’est pas valide.',
      'instantaneas.no_encontrada': 'Instantané introuvable ; il a peut-être déjà été supprimé.',
      'instantaneas.otra_base':
        'Cet instantané appartient à une autre base : il ne peut pas être appliqué à celle-ci.',
      'instantaneas.sin_confirmar': 'Confirmez que vous voulez revenir à cet instantané.',
      'instantaneas.motor_no_soportado': 'Les instantanés concernent MySQL, MariaDB et PostgreSQL.',
      'instantaneas.demasiado_grande':
        'La base pèse plus de {maximo} Mo, le maximum qu’un instantané conserve.',
      'instantaneas.sin_espacio':
        'Pas assez d’espace libre pour l’instantané : il faut {necesarios} Mo et il y en a {libres} Mo.',
      'instantaneas.limite':
        'Cette base a déjà {maximo} instantanés : supprimez-en un pour en prendre un autre.',
      'instantaneas.tomar_fallo':
        'Impossible de prendre l’instantané. La base n’a pas été touchée.',
      'instantaneas.huella_no_coincide':
        'Le fichier de l’instantané a changé ou est abîmé : rien n’a été restauré.',
      'instantaneas.respaldo_previo_fallo':
        'Impossible d’enregistrer l’état actuel de la base : rien n’a été restauré.',
      'instantaneas.restauracion_fallo':
        'Impossible de restaurer l’instantané. La base est revenue à son état d’avant. Motif : {detalle}',
      'instantaneas.restauracion_sin_copia':
        'Impossible de restaurer l’instantané et l’état précédent n’avait pas été enregistré : la base peut être vide ou à moitié restaurée. Motif : {detalle}',
      'instantaneas.restauracion_sin_revertir':
        'Impossible de restaurer l’instantané ni de revenir à l’état précédent. Cet état est enregistré dans l’instantané automatique {respaldo} : revenez-y depuis Instantanés.',
    },
  },
  instantaneas: {
    abrir: 'Instantanés',
    titulo: (base: string) => `Instantanés de ${base}`,
    ayuda:
      'Un instantané enregistre la base telle qu’elle est maintenant. Vous pouvez y revenir quand vous voulez : avant de revenir, un instantané de l’état actuel est enregistré automatiquement.',
    ubicacion:
      'Ils sont enregistrés dans le dossier de données de WolfCore Dev, lisibles uniquement par votre utilisateur. Les services et leurs données ne sont pas touchés.',
    notaEtiqueta: 'Note (facultatif)',
    notaMarcador: 'Par exemple : avant la migration',
    tomar: 'Prendre un instantané',
    tomada: 'Instantané enregistré',
    cargando: 'Lecture des instantanés…',
    vacio: 'Cette base n’a pas encore d’instantané.',
    automatica: 'Automatique',
    sinNota: 'Sans note',
    detalle: (tablas: number, tamano: string) =>
      `${tablas} ${tablas === 1 ? 'table' : 'tables'} · ${tamano}`,
    volver: 'Revenir à cet instantané',
    borrar: 'Supprimer',
    borrada: 'Instantané déplacé dans la corbeille',
    papelera:
      'Les instantanés supprimés peuvent être récupérés pendant 7 jours dans la corbeille de WolfCore Dev.',
    cerrar: 'Fermer',
    papeleraTitulo: 'Corbeille',
    papeleraVacia: 'Il n’y a aucun instantané dans la corbeille.',
    recuperar: 'Récupérer',
    recuperada: 'Instantané récupéré',
    borradaEl: (fecha: string) => `Supprimé le ${fecha}`,
    borrarPregunta: 'Déplacer cet instantané dans la corbeille ?',
    borrarSi: 'Déplacer dans la corbeille',
    notaAutomatica: (fecha: string) =>
      `État précédent, enregistré avant de revenir à l’instantané du ${fecha}`,
    notaAutomaticaSinOrigen: 'État précédent, enregistré avant de revenir à un autre instantané',
    extensionesAviso: (lista: string) =>
      `Il contient des extensions PostgreSQL (${lista}) qui ne sont restaurées qu’avec le registre d’empreintes de cet ordinateur.`,
    limites:
      'Les instantanés MySQL et MariaDB conservent aussi les routines, les déclencheurs et les événements. Sous PostgreSQL, c’est une sauvegarde compressée d’une seule base : elle n’inclut pas les rôles ni les utilisateurs du serveur. Un instantané dont on ne peut pas vérifier qu’il vient de cet ordinateur est restauré avec un utilisateur limité à la base, qui n’admet pas de vues, de routines ni de déclencheurs d’autres utilisateurs.',
    basesBorradas: 'Instantanés de bases qui n’existent plus',
    basesBorradasAyuda: 'Choisissez une base pour la recréer à partir de son instantané.',
    dialogoVolver: {
      titulo: (base: string) => `Revenir à un instantané de ${base}`,
      cargando: 'Préparation de l’aperçu…',
      base: 'Base',
      instantanea: 'Instantané',
      ahora: 'Maintenant',
      tamano: 'Taille',
      tablas: 'Tables',
      nota: 'Note',
      aviso: (base: string) =>
        `La base ${base} sera entièrement remplacée par cet instantané : ce qui a changé depuis est perdu dans la base. Avant, un instantané automatique de l’état actuel est enregistré ; si quelque chose échoue, la base revient seule à cet état.`,
      pedir: (base: string) => `Pour confirmer, saisissez ${base}`,
      confirmar: 'Revenir à cet instantané',
      trabajando: (base: string) =>
        `Restauration de ${base}… Ne fermez pas le programme avant la fin.`,
      hecho: (base: string) => `La base ${base} est revenue à l’instantané`,
      respaldoPrevio: 'L’état précédent a été enregistré dans l’instantané automatique du',
      advertencias: 'La restauration s’est terminée avec des avertissements :',
      hechoConAvisos: (base: string) =>
        `La base ${base} est revenue à l’instantané, avec des avertissements`,
      baseVacia: 'La base n’existe pas ou est vide : il n’y a rien à enregistrer avant de revenir.',
      sinGuardarTitulo: 'Impossible d’enregistrer l’état actuel',
      sinGuardarTexto:
        'WolfCore Dev n’a pas pu enregistrer l’état actuel de la base avant de revenir. Si vous continuez SANS l’enregistrer et que la restauration échoue, les données actuelles de la base sont perdues.',
      sinGuardarConfirmar: 'Je comprends que les données actuelles de la base seront perdues',
      sinGuardarBoton: 'Revenir sans enregistrer l’état actuel',
    },
  },
  avisoInicio: {
    titulo: 'Avis de WolfCore Dev',
  },
  tareas: {
    repoEjecutaResumen: 'Ce qui se trouve dans le dépôt s’exécute tel quel',
    titulo: 'Tâches planifiées',
    resumen: (n: number) => (n === 0 ? 'Aucune tâche' : n === 1 ? '1 tâche' : `${n} tâches`),
    mostrar: 'Voir les tâches',
    ocultar: 'Masquer',
    cargando: 'Chargement des tâches',
    errorCargar: 'Impossible de charger les tâches',
    soloAbierta:
      'Les tâches ne s’exécutent que lorsque WolfCore Dev est ouvert. Elles n’utilisent pas le Planificateur de tâches de Windows : application fermée ou ordinateur en veille, elles ne s’exécutent pas, et une exécution manquée n’est pas rattrapée.',
    repoEjecuta:
      'Dans un projet de confiance, ce qui se trouve dans le dépôt s’exécute tel quel : le fichier que nomme la tâche, `artisan`, les scripts de `package.json`, `.venv`… S’ils changent après un `git pull`, la tâche exécutera la nouvelle version.',
    vacio:
      'Ce projet n’a aucune tâche planifiée. Créez-en une (par exemple « php artisan schedule:run » toutes les minutes dans un Laravel).',
    nueva: 'Nouvelle tâche',
    pausada: 'en pause',
    enCurso: 'En cours…',
    nunca: 'Pas encore exécutée',
    ultima: (f: string) => `Dernière : ${f}`,
    proxima: (f: string) => `prochaine : ${f}`,
    codigo: (n: number) => `code ${n}`,
    resultadoTitulo: (n: string) => `« ${n} »`,
    origen: { usuario: 'écrite ici', 'wolfcore.yml': 'de wolfcore.yml' },
    describir: {
      cadaMinuto: 'Toutes les minutes',
      cadaN: (n: number) => `Toutes les ${n} minutes`,
      cadaHora: 'Toutes les heures, pile',
      diaria: (h: string) => `Tous les jours à ${h}`,
      laborables: (h: string) => `Du lundi au vendredi à ${h}`,
      personalizada: (e: string) => `Cron ${e}`,
    },
    estado: {
      ok: 'Réussie',
      fallo: 'Échec',
      tiempo: 'Durée maximale dépassée',
      cancelada: 'Annulée',
      omitida: 'Ignorée',
      bloqueada: 'Non exécutée',
    },
    motivo: {
      aislado:
        'C’est un dossier de données de test (WOLFCORE_DATOS) : elle ne s’exécute pas tant que vous n’autorisez pas les tâches pour cette session.',
      no_confiado: p12Fr.confianza.tareaNoConfiado,
      receta_cambio: p12Fr.codigos['tareas.receta_cambio'],
      sin_confirmar:
        'Sa commande doit être confirmée : elle ne s’exécute pas tant que vous ne l’avez pas vérifiée et confirmée.',
      comando_invalido: 'Sa commande n’est pas autorisée (seulement php, node, npm run et python).',
      cron_invalida: 'Son horaire n’est pas une expression cron valide.',
      carpeta: 'Le dossier du projet n’existe pas.',
      solapada: 'La précédente était encore en cours : celle-ci a été ignorée.',
      retraso:
        'Elle est arrivée en retard (l’application était suspendue) : elle n’est pas rattrapée.',
      error: 'Le programme n’a pas pu être lancé.',
    },
    acciones: {
      ejecutar: 'Exécuter maintenant',
      editar: 'Modifier',
      borrar: 'Supprimer',
      verRegistro: 'Voir le journal',
      revisarConfirmar: 'Vérifier et confirmer',
      activar: (n: string) => `Activer la tâche ${n}`,
    },
    borrar: {
      titulo: (n: string) => `Supprimer « ${n} » ?`,
      texto:
        'La tâche et son historique sont supprimés. Ce qu’elle a déjà exécuté n’est pas annulé et les fichiers du projet ne sont pas touchés.',
      confirmar: 'Supprimer',
      hecho: (n: string) => `Tâche « ${n} » supprimée.`,
    },
    aislado: {
      titulo: 'Dossier de données de test.',
      texto:
        'Avec WOLFCORE_DATOS, aucune tâche ne s’exécute seule. Autorisez-les seulement si vous voulez les essayer pendant cette session.',
      permitir: 'Autoriser pour cette session',
      confirmarTitulo: 'Autoriser les tâches dans ce dossier de test ?',
      confirmarTexto:
        'Les tâches actives des projets de confiance commenceront à s’exécuter jusqu’à la fermeture de l’application. Les commandes sont celles de chaque projet et s’exécutent dans son vrai dossier.',
      permitido: 'Tâches autorisées pour cette session.',
    },
    yml: {
      titulo: 'Suggestions de wolfcore.yml',
      texto:
        'Le fichier du projet suggère ces tâches. Rien ne s’exécute parce que c’est écrit là : vérifiez la commande et confirmez-la pour l’adopter.',
      estado: { nueva: 'Nouvelle', adoptada: 'Adoptée', cambiada: 'Modifiée' },
      revisar: 'Vérifier et adopter',
      cambiada:
        'La commande de wolfcore.yml a changé depuis que vous l’avez adoptée. La tâche du projet garde la commande que vous avez confirmée ; adoptez la nouvelle version si vous la reconnaissez.',
      guardarEn: 'Enregistrer dans wolfcore.yml',
      escribirTitulo: 'Écrire la tâche dans wolfcore.yml ?',
      escribirTexto:
        'La tâche est ajoutée ou mise à jour dans le fichier du projet (le reste n’est pas touché) pour voyager avec le dépôt. Quiconque le clone devra la confirmer sur son ordinateur.',
      escribir: 'Écrire',
      escrita: 'Tâche enregistrée dans wolfcore.yml.',
    },
    registro: {
      titulo: (n: string) => `Journal de « ${n} »`,
      historial: 'Dernières exécutions',
      sinHistorial: 'Aucune exécution pour le moment.',
      salida: 'Sortie de la dernière exécution',
      sinSalida: 'Aucune sortie enregistrée.',
      enmascarado:
        'Les journaux masquent les mots de passe et les clés, ont une taille maximale et tournent tout seuls.',
      origen: { programada: 'planifiée', manual: 'manuelle' },
    },
    dialogo: {
      tituloNueva: 'Nouvelle tâche planifiée',
      tituloEditar: 'Modifier la tâche planifiée',
      tituloAdoptar: 'Adopter la tâche de wolfcore.yml',
      tituloConfirmar: 'Confirmer la commande de la tâche',
      nombre: 'Nom',
      nombrePlaceholder: 'Tâches Laravel',
      horario: 'Quand',
      preset: {
        cadaMinuto: 'Toutes les minutes',
        cadaN: 'Toutes les quelques minutes',
        cadaHora: 'Toutes les heures',
        diaria: 'Tous les jours à une heure',
        laborables: 'Du lundi au vendredi à une heure',
        personalizada: 'Expression cron personnalisée',
      },
      cadaNOpcion: (n: number) => `Toutes les ${n} minutes`,
      hora: 'Heure',
      horaPlaceholder: '03:00',
      horaInvalida: 'Saisissez une heure valide, par exemple 03:00.',
      expresion: 'Expression cron',
      cronEquivale: 'Expression cron :',
      expresionAyuda:
        '5 champs : minute, heure, jour du mois, mois et jour de la semaine (* , - /). Au plus une fois par minute.',
      proximas: 'Prochaines exécutions :',
      comando: 'Commande',
      comandoPlaceholder: 'php artisan schedule:run',
      comandoAyuda:
        'Seulement php, node, npm run et python, avec un fichier du projet. Elle s’exécute dans le dossier du projet, sans shell et sans code sur la ligne de commande (-r, -e, -c).',
      comandoFijo:
        'Cette commande contient des arguments avec des guillemets qui ne peuvent pas s’écrire comme texte : elle est conservée telle quelle et n’est pas modifiable ici (supprimez-la et créez-en une autre si besoin).',
      argumentos: 'Elle s’exécutera avec ces arguments :',
      comillasSinCerrar: 'Un guillemet n’est pas fermé.',
      tiempo: 'Durée maximale',
      minutos: 'minutes',
      tiempoAyuda:
        'Si elle dure plus longtemps, elle s’arrête toute seule (seulement ce processus et ce qu’il a lancé).',
      activa: 'Active (s’exécute toute seule tant que l’application est ouverte)',
      advertencia:
        'En acceptant, vous autorisez cette commande exacte : elle s’exécutera toute seule, dans le dossier de ce projet, à chaque échéance. Si vous la modifiez, vous devrez la confirmer de nouveau.',
      revise: 'J’ai vérifié cette commande et je la reconnais.',
      guardar: 'Enregistrer et confirmer la commande',
      adoptar: 'Confirmer et adopter',
      confirmar: 'Confirmer la commande',
      guardada: 'Tâche enregistrée.',
      adoptada: 'Tâche adoptée.',
      confirmada: 'Commande confirmée.',
    },
  },
  workspaces: {
    titulo: 'Workspaces',
    descripcion:
      'Ensembles nommés de bases de données, de services et de processus qui démarrent et s’arrêtent ensemble.',
    nuevo: 'Nouveau workspace',
    vacio:
      'Aucun workspace pour le moment. Créez-en un, par exemple « Bot FastAPI » avec PostgreSQL, Redis, Ollama et le processus de votre projet.',
    elementos: (n: number) => (n === 1 ? '1 élément' : `${n} éléments`),
    sinElementos: 'Aucun élément',
    estado: { apagado: 'Arrêté', parcial: 'En partie', encendido: 'Démarré' },
    acciones: {
      iniciar: 'Démarrer',
      detener: 'Arrêter',
      editar: 'Modifier',
      borrar: 'Supprimer',
      cerrar: 'Fermer',
    },
    borrar: {
      titulo: (n: string) => `Supprimer « ${n} » ?`,
      texto:
        'Supprimer le workspace n’arrête ni ne supprime rien : cela retire seulement l’ensemble. Ce qui tourne continue de tourner.',
      confirmar: 'Supprimer',
      hecho: (n: string) => `Workspace « ${n} » supprimé.`,
    },
    dialogo: {
      tituloNuevo: 'Nouveau workspace',
      tituloEditar: 'Modifier le workspace',
      nombre: 'Nom',
      nombrePlaceholder: 'Bot FastAPI',
      nombreVacio: 'Saisissez un nom.',
      aviso:
        'Un workspace ne garde que ce qu’il faut démarrer. Il n’ouvre pas de tunnels, ne partage pas sur le réseau local et ne démarre pas les processus d’un projet auquel vous ne faites pas confiance.',
      secciones: {
        instancias: 'Bases de données',
        servicios: 'Services',
        procesos: 'Processus des projets',
      },
      sinOpciones: 'Il n’y a rien à choisir ici.',
      captadorUnico:
        'Un seul capteur de courrier à la fois : en choisir un autre remplace le précédent.',
      yaNoExisten: (lista: string) =>
        `N’existent plus et seront retirés à l’enregistrement : ${lista}`,
      guardar: 'Enregistrer',
      guardado: (n: string) => `Workspace « ${n} » enregistré.`,
    },
    resultado: {
      tituloIniciar: (n: string) => `« ${n} » : état après le démarrage`,
      tituloDetener: (n: string) => `« ${n} » : état après l’arrêt`,
      encendido: 'Démarré',
      apagado: 'Arrêté',
      yaEncendido: 'Déjà démarré',
      yaApagado: 'Déjà arrêté',
      noExiste: 'N’existe plus : ignoré',
      compartido: 'Toujours démarré : un autre workspace démarré l’utilise',
      reemplaza: (otro: string) => `Démarré ; a arrêté ${otro}, du même groupe de courrier`,
      fallo: 'N’a pas démarré',
      falloApagar: 'Toujours démarré',
      ok: (n: string) => `« ${n} » est prêt.`,
      parcial: (n: string, encendidos: number, total: number) =>
        `« ${n} » : ${encendidos} sur ${total} sont démarrés. Vérifiez ce qui n’a pas démarré.`,
      parcialApagar: (n: string, siguen: number) =>
        `« ${n} » : ${siguen} tournent encore. Vérifiez ce qui ne s’est pas arrêté.`,
    },
  },
  inicio: {
    titulo: 'Accueil',
    bienvenida: 'Votre environnement de développement, en un coup d’œil.',
    paneles: {
      prototipo: 'Prototype',
      nota: 'Accueil en panneaux, pour comparer. L’accueil habituel ne change pas.',
      verTodo: 'Tout voir',
      proyectosRecientes: 'Projets récents',
      sinProyectos: 'Aucun projet pour l’instant.',
      sinServicios: 'Aucun service installé pour l’instant.',
      copias: 'Sauvegardes',
      avisosRecientes: 'Notifications récentes',
      sinAvisos: 'Aucune notification.',
    },
    tiles: {
      hostsSinRegistrar: (n: number) =>
        n === 1 ? 'domaine non enregistré' : 'domaines non enregistrés',
      servicios: 'Services actifs',
      serviciosDe: (total: number) => `sur ${total}`,
      sitios: 'Projets',
      tuneles: 'Tunnels actifs',
      hosts: 'Hosts en attente',
      hostsOk: 'Tout est en ordre',
    },
    hosts: {
      titulo: 'Des domaines ne sont pas enregistrés dans le fichier hosts',
      texto:
        'Ces domaines ne pointent pas encore vers votre ordinateur. Pour corriger cela, Windows demandera l’autorisation administrateur.',
      corregir: 'Corriger',
      reintentarPermiso: 'Réessayer avec l’autorisation',
      corregido: 'Fichier hosts mis à jour',
      fallo: 'Impossible de mettre à jour le fichier hosts',
      verInstrucciones: 'Voir les instructions',
      duplicados:
        'Ces domaines figurent déjà dans hosts hors du bloc de WolfCore Dev (ils sont conservés) :',
      motivos: {
        cancelado:
          'L’autorisation administrateur a été annulée. Le fichier hosts est resté tel quel.',
        tiempo:
          'Personne n’a répondu à temps à la demande d’autorisation administrateur. Le site a été enregistré ; le fichier hosts est resté tel quel. Si l’alerte Windows s’affiche encore, annulez-la (elle ne fera plus rien). Appliquez les hosts en attente dès que possible (une seule autorisation pour tous).',
        denegado:
          'Windows n’a pas autorisé l’écriture du fichier hosts. Un antivirus le bloque peut-être.',
      } as Record<string, string>,
      modalTitulo: 'Corriger hosts manuellement',
      modalTexto:
        'Ouvrez PowerShell en tant qu’administrateur (clic droit sur Démarrer → Terminal (administrateur)), collez cette commande et appuyez sur Entrée.',
    },
    servicios: {
      titulo: 'Services',
      ver: 'Voir les services',
      irA: (nombre: string) => `Aller au service ${nombre}`,
      vacio: 'Aucun service n’est encore installé.',
    },
    tuneles: {
      titulo: 'Tunnels actifs',
      vacio: 'Aucun tunnel ouvert. Vous pouvez en ouvrir un depuis Projets.',
      sitioDesconocido: 'Site sans nom',
      irA: (nombre: string) => `Aller au projet ${nombre}`,
    },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (processus ${pid})`,
    titulo: 'Services',
    descripcion:
      'Allumez et éteignez le serveur web, PHP, les bases de données et les outils. L’état se met à jour tout seul.',
    grupos: {
      web: 'Web',
      php: 'PHP',
      bd: 'Bases de données',
      correo: 'Courrier',
      ia: 'IA',
      complementos: 'Compléments',
    },
    gruposAyuda: {
      web: 'Serveur qui sert les domaines .test.',
      php: 'Une installation par version (8.3, 8.4…) ; chaque site utilise la sienne.',
      bd: 'Elles n’écoutent que sur 127.0.0.1.',
      correo: 'Capture les courriers envoyés par vos projets, sans qu’ils sortent sur Internet.',
      ia: 'Modèles de langage sur votre ordinateur.',
      complementos:
        'Programmes qui accompagnent vos services : FTP et outils d’administration de bases de données.',
    },
    puerto: 'Port',
    /** « Tout démarrer » sans rien à démarrer. */
    sinParaEncenderTodo:
      'Rien n’est en attente : Nginx, PHP et les bases de vos projets sont déjà allumés ou non installés. Les autres services s’allument avec leur propre bouton « Allumer ».',
    /** Bandeau quand il n’y a que des moteurs externes (D54a). */
    franjaExternos: {
      texto:
        'Vous n’avez pas encore installé le serveur web ni PHP. Les moteurs externes ont été détectés automatiquement.',
      accion: 'Installer Nginx et PHP',
    },
    externos: {
      titulo: 'Détectés sur votre ordinateur',
      ayuda: 'Un autre programme les gère ; WolfCore Dev ne fait que les afficher.',
    },
    cambiarPuerto: 'Changer le port',
    cambiarPuertoDe: (nombre: string) => `Changer le port de ${nombre}`,
    versionesDe: (nombre: string) => `Versions de ${nombre}`,
    instancias: (n: number, encendidas: number) => `${n} instances, ${encendidas} allumées`,
    usarPuerto: (p: number) => `Utiliser le port ${p}`,
    puertoCambiado: (nombre: string, p: number) => `${nombre} utilise désormais le port ${p}`,
    conflicto: 'Port occupé',
    autoIniciar: 'Allumer au démarrage de WolfCore Dev',
    autoIniciarActivado: (nombre: string) => `${nombre} s’allumera au démarrage de WolfCore Dev`,
    autoIniciarDesactivado: (nombre: string) =>
      `${nombre} ne s’allumera plus au démarrage de WolfCore Dev`,
    puertosWeb: {
      http: 'Port HTTP',
      https: 'Port HTTPS',
      resumen: 'HTTP {http} · HTTPS {https}',
      cambiar: 'Changer les ports',
      titulo: 'Ports de {nombre}',
      ayuda:
        'Toujours sur 127.0.0.1 : seul cet ordinateur les voit. Le 80, le 443 et de 1024 à 65535 sont acceptés.',
      ayudaCambio:
        'L’enregistrement met à jour les sites (adresses et HTTPS). Si {nombre} est démarré, il redémarre.',
      ocupado:
        'Le port {puerto} est utilisé par {proceso} (PID {pid}). WolfCore Dev ne le ferme pas : choisissez-en un autre.',
      asignado: 'Le port {puerto} est déjà utilisé par {otro} dans WolfCore Dev.',
      privilegios:
        'Les ports inférieurs à 1024 exigent des droits d’administrateur sur ce système et WolfCore Dev ne les demande pas.',
      rango: 'Utilisez 80, 443 ou un nombre entre 1024 et 65535.',
      reservado: 'Le système a réservé le port {puerto}.',
      repetido: 'Le port HTTP et le port HTTPS ne peuvent pas être identiques.',
      usar: 'Utiliser le {puerto}',
      guardar: 'Enregistrer et appliquer',
      hechoNginx: 'Nginx utilise maintenant HTTP {http} et HTTPS {https}.',
      hechoApache: 'Apache utilise maintenant le port {puerto}.',
      direcciones: 'Les sites s’ouvrent désormais avec le port, par exemple {ejemplo}.',
    },
    dialogoPuerto: {
      titulo: (nombre: string) => `Port de ${nombre}`,
      etiqueta: 'Nouveau port',
      ayuda:
        'Entre 1024 et 65535, et libre. Si le service est allumé, il redémarre. Mettez à jour le .env de vos projets.',
      rango: 'Utilisez un nombre entre 1024 et 65535',
      igual: 'C’est le port actuel',
      guardar: 'Changer le port',
    },
    borrarDatos: {
      opcion: 'Supprimer les données',
      titulo: (nombre: string) => `Supprimer les données de ${nombre}`,
      copias: (n: number, tam: string) =>
        `${n === 1 ? 'Une copie' : `${n} copies`} des mises à jour (${tam}) ${n === 1 ? 'sera aussi supprimée' : 'seront aussi supprimées'}. Si vous voulez les conserver, copiez-les d’abord depuis le dossier de données.`,
      /** Ce qui est perdu, selon le service. */
      que: {
        mysql: 'toutes les bases et tous les utilisateurs de MySQL',
        mariadb: 'toutes les bases et tous les utilisateurs de MariaDB',
        postgresql: 'toutes les bases et tous les utilisateurs de PostgreSQL',
        redis: 'toutes les clés et données enregistrées dans Redis',
        mongodb: 'toutes les bases, collections et données de MongoDB',
        mailpit: 'tous les courriers capturés par Mailpit',
        smtp4dev: 'tous les courriers capturés par smtp4dev',
        inbucket: 'tous les courriers capturés par Inbucket',
        papercut: 'tous les courriers capturés par Papercut SMTP',
        ollama: 'tous les modèles téléchargés d’Ollama',
        meilisearch: 'tous les index de Meilisearch',
      } as Record<string, string>,
      texto: (que: string) =>
        `Seront supprimés : ${que}. Cette action est irréversible. Le programme reste installé.`,
      generico: (nombre: string) => `toutes les données de ${nombre}`,
      pedir: (id: string) => `Pour confirmer, tapez ${id}`,
      boton: 'Supprimer les données',
      hecho: (nombre: string) => `Données de ${nombre} supprimées`,
    },
    ftp: {
      interruptor: 'Serveur FTP',
      redLocal: 'Autoriser les connexions du réseau local',
      redLocalAyuda:
        'Désactivé, seul cet ordinateur peut se connecter (127.0.0.1). Chaque projet active son propre accès dans Projets.',
      avisoTitulo: 'Ouvrir le FTP au réseau local',
      avisoTexto:
        'Le FTP envoie utilisateurs, mots de passe et fichiers sans chiffrement. N’importe quel ordinateur de votre réseau pourra tenter de se connecter. Ne l’utilisez que sur un réseau de confiance.',
      avisoConfirmar: 'Autoriser',
      redLocalActivada: 'Le FTP accepte les connexions du réseau local',
      redLocalDesactivada: 'Le FTP n’accepte que les connexions de cet ordinateur',
      compartir: {
        enlace: 'Partager un dossier ou un fichier…',
        ayuda:
          'Le FTP ne se partage pas par tunnel : il circule sans chiffrement et le tunnel ne laisse passer que le HTTP. Pour publier quelque chose sur internet, utilisez « Partager un dossier ou un fichier » (HTTP, en lecture seule) ; le FTP reste réservé au réseau local.',
      },
    },
    composer: {
      nombre: 'Composer',
      detalle: 'Gestionnaire de dépendances PHP',
      instalado: 'Installé',
      noInstalado: 'Non installé',
      uso: 'Utilisation',
      usoTexto: 'composer',
      ayuda: 'Utilisez « Terminal » dans un projet, ou ajoutez WolfCore Dev au PATH dans Réglages.',
      instaladoOk: 'Composer installé',
      sinPhp: 'Installez d’abord PHP',
      actualizado: (v: string) => `Composer mis à jour : ${v}`,
    },
    adminer: {
      nombre: 'Adminer',
      detalle: 'Administrateur web de bases de données',
      direccion: 'Adresse',
      disponible: 'Prêt',
      noInstalado: 'Non installé',
      sinPhp: 'PHP manquant',
      abrir: 'Ouvrir Adminer',
      instaladoOk: 'Adminer installé',
    },
    phpmyadmin: {
      nombre: 'phpMyAdmin',
      detalle: 'Administrateur web de MySQL et MariaDB',
      direccion: 'Adresse',
      disponible: 'Prêt',
      noInstalado: 'Non installé',
      sinPhp: 'PHP manquant',
      abrirDesdeProyecto: 'S’ouvre depuis la carte de chaque projet, déjà connecté.',
      faltaExtension: (ext: string, rama: string) =>
        `PHP ${rama} n’a pas l’extension ${ext} activée. Redémarrez PHP ou activez-la dans son php.ini.`,
      phpFueraDeRango: (rama: string) =>
        `phpMyAdmin déclare une prise en charge jusqu’à PHP 8.3 et PHP ${rama} est utilisé : des erreurs peuvent apparaître. Allumez une version de PHP de 7.2 à 8.3 si quelque chose échoue.`,
      instalarPrimero: 'Installez phpMyAdmin pour l’utiliser.',
      encenderPhp: 'Allumez PHP pour utiliser phpMyAdmin.',
      instaladoOk: 'phpMyAdmin installé',
    },
    puertos: 'Ports',
    pid: 'PID',
    sinVersion: 'sans version',
    datosConexion: 'Données de connexion',
    avisoPanel:
      'Le panneau enregistre dans ce navigateur la clé que vous y collez. Utilisez une fenêtre privée ou effacez les données du site à la fin, et ne l’utilisez pas dans un navigateur partagé.',
    abrirPanel: 'Ouvrir le panneau web',
    sinPuertos: '—',
    terminado: 'Terminé sans erreur',
    externo: 'Géré hors de WolfCore Dev',
    verDetalle: 'Voir le détail de l’erreur',
    vacioTitulo: 'Aucun service pour l’instant',
    vacio:
      'Aucun service n’est encore installé. Commencez par Nginx et PHP pour vos sites, ou par une base de données.',
    irAInstalar: 'Aller à l’installation',
  },
  bd: {
    descripcion:
      'Créez, sauvegardez et restaurez les bases de vos projets. Les serveurs n’écoutent que sur 127.0.0.1.',
    motores: {
      mysql: 'MySQL',
      mariadb: 'MariaDB',
      postgresql: 'PostgreSQL',
      mongodb: 'MongoDB',
    } as Record<string, string>,
    nueva: 'Nouvelle base',
    restaurar: 'Restaurer dans une nouvelle base…',
    importar: 'Importer depuis un autre serveur',
    soloSql: 'Disponible pour MySQL, MariaDB et PostgreSQL',
    enCursoAyuda: 'Attendez la fin de l’opération en cours',
    encenderPrimero: (motor: string) => `Allumez d’abord ${motor}`,
    cargando: 'Chargement des bases…',
    recargar: 'Recharger la liste',
    vacioTitulo: 'Aucun serveur de base de données n’est installé',
    vacio: 'Installez MySQL, MariaDB, PostgreSQL ou MongoDB depuis Services pour gérer vos bases.',
    irAServicios: 'Aller à Services',
    apagado: {
      titulo: (motor: string) => `${motor} est éteint`,
      texto: (motor: string) => `Allumez ${motor} pour voir et gérer ses bases.`,
      iniciando: (motor: string) => `${motor} est en cours de démarrage…`,
      error: (motor: string) => `${motor} n’a pas pu s’allumer`,
      encender: (motor: string) => `Allumer ${motor}`,
      verServicios: 'Voir dans Services',
    },
    errorLista: 'Impossible de lire la liste des bases',
    sinBases: 'Ce serveur n’a pas encore de bases propres.',
    total: (n: number) => plural(n, 'base', 'bases'),
    columnas: { nombre: 'Base', tamano: 'Taille', acciones: 'Actions' },
    acciones: {
      respaldar: 'Sauvegarder',
      restaurarAqui: 'Restaurer sur cette base…',
      adminer: 'Ouvrir dans Adminer',
      conexion: 'Données de connexion',
      vector: 'Activer vector',
      carpetaServidor: 'Ouvrir le dossier de données du serveur…',
      borrar: 'Supprimer',
      de: (accion: string, base: string) => `${accion} : ${base}`,
    },
    carpetaDatos: {
      titulo: 'Dossier de données du serveur',
      texto:
        'Ce sont les fichiers internes du moteur de base de données. Ne les modifiez pas et ne les déplacez pas : le serveur pourrait ne plus démarrer. Pour copier une base, utilisez « Sauvegarder ».',
      boton: 'Ouvrir le dossier',
    },
    adminerNoDisponible: 'Installez Adminer et PHP dans Services pour l’ouvrir',
    vectorSinInstalar: 'Installez pgvector plus bas pour l’activer sur une base',
    vectorActivado: (base: string) => `Vector activé sur ${base}`,
    formatos: {
      sql: 'SQL brut',
      pgdump: 'Sauvegarde PostgreSQL (pg_dump, format personnalisé)',
      gz: 'SQL compressé (.gz)',
      zip: 'Archive .zip (décompressée avant la restauration)',
      rar: 'Archive .rar (on tente de la décompresser avec Windows)',
      '7z': 'Archive .7z (on tente de la décompresser avec Windows)',
      desconocido: 'Format non reconnu',
    } as Record<string, string>,
    formatoDesconocido:
      'Le format n’est pas reconnu. S’il s’agit d’une archive, décompressez-la et choisissez le .sql ou .dump qu’elle contient.',
    formatoIncompatible:
      'Ce fichier est une sauvegarde PostgreSQL : restaurez-la dans l’onglet PostgreSQL.',
    nombre: {
      etiqueta: 'Nom de la base',
      vacio: 'Saisissez un nom',
      largo: 'Le nom est trop long',
      caracteres: {
        mysql: 'Utilisez uniquement des lettres, des chiffres et le tiret bas',
        mariadb: 'Utilisez uniquement des lettres, des chiffres et le tiret bas',
        postgresql: 'Utilisez des minuscules, des chiffres et le tiret bas',
        mongodb: 'Utilisez uniquement des lettres, des chiffres, le tiret et le tiret bas',
      } as Record<string, string>,
      inicio: 'Dans PostgreSQL, le nom ne peut pas commencer par un chiffre',
    },
    reemplazo: {
      titulo: (base: string) => `La base ${base} contient déjà des tables`,
      texto: (base: string) =>
        `Si vous continuez, la base ${base} actuelle sera entièrement REMPLACÉE. Une sauvegarde automatique est d’abord enregistrée ; ensuite la base est supprimée puis recréée avec le nouveau contenu.`,
      donde: 'La sauvegarde est enregistrée dans',
      carpetaPorDefecto: 'Documents\\WolfCore Dev\\Respaldos',
      otraBase:
        'Si vous ne voulez pas la remplacer, revenez en arrière et choisissez un autre nom : une nouvelle base sera créée.',
      pedir: (base: string) => `Pour confirmer, tapez ${base}`,
      volver: 'Retour',
      confirmar: 'Remplacer la base',
    },
    resultado: {
      restaurada: (base: string) => `Base ${base} restaurée`,
      importada: (base: string) => `Base ${base} importée`,
      respaldada: (base: string) => `Sauvegarde de ${base} enregistrée`,
      archivo: 'Fichier',
      respaldoPrevio: 'Sauvegarde de la base précédente',
      advertencias: (n: number) => plural(n, 'avertissement', 'avertissements'),
      advertenciasAyuda:
        'L’opération est terminée. Consultez ces avertissements ; ce sont généralement des rôles ou des permissions qui n’existent pas sur cet ordinateur.',
      fallo: {
        restaurar: 'Impossible de restaurer',
        importar: 'Impossible d’importer',
        respaldar: 'Impossible de sauvegarder',
      } as Record<string, string>,
      trasReemplazo: 'La base d’origine a été remplacée et la restauration ne s’est pas terminée',
      trasReemplazoAyuda:
        'Vos données précédentes se trouvent dans la sauvegarde indiquée. Vous pouvez la restaurer avec « Restaurer une sauvegarde ».',
    },
    progreso: {
      titulo: 'Journal',
      corriendo: {
        restaurar: (base: string) => `Restauration de ${base}…`,
        importar: (base: string) => `Importation de ${base}…`,
        respaldar: (base: string) => `Sauvegarde de ${base}…`,
      } as Record<string, (base: string) => string>,
      vacio: 'En attente de la sortie de l’outil…',
      limitado: (n: number) => `Les ${n} dernières lignes sont affichées.`,
      noCierre:
        'Ne fermez pas le programme avant la fin. Vous pouvez quitter cet écran et y revenir : le résultat s’affichera ici.',
      otraEnCurso: 'Une opération est déjà en cours ; attendez qu’elle se termine.',
      ver: 'Voir le détail',
      descartar: 'Ignorer',
    },
    dialogoRestaurar: {
      titulo: (motor: string) => `Restaurer une sauvegarde dans ${motor}`,
      confianza:
        'Ne restaurez que des sauvegardes de confiance : une sauvegarde peut exécuter des actions sur le serveur.',
      archivo: 'Fichier de sauvegarde',
      elegir: 'Choisir un fichier…',
      cambiar: 'Changer',
      sinArchivo: 'Aucun fichier choisi',
      formato: 'Format détecté',
      detectando: 'Détection du format…',
      destino: 'Base de destination',
      destinoAyuda:
        'Si elle n’existe pas, elle est créée. Si elle existe et est vide, elle est utilisée. Si elle contient des tables, une confirmation vous sera demandée.',
      restaurar: 'Restaurer',
    },
    dialogoImportar: {
      titulo: (motor: string) => `Importer dans ${motor} depuis un autre serveur`,
      soloLectura:
        'Seul le serveur d’origine est lu : sa base est copiée sur cet ordinateur et l’origine n’est pas modifiée.',
      detectado: (puerto: number) =>
        `Un autre serveur a été détecté sur le port ${puerto} (par exemple celui de FlyEnv).`,
      origen: 'Serveur d’origine',
      host: 'Serveur',
      puerto: 'Port',
      usuario: 'Utilisateur',
      clave: 'Mot de passe',
      claveAyuda: 'Utilisé uniquement pour cette copie ; il n’est pas enregistré.',
      baseOrigen: 'Base d’origine',
      destino: 'Base de destination sur cet ordinateur',
      destinoAyuda:
        'Si elle n’existe pas, elle est créée. Si elle contient des tables, une confirmation vous sera demandée avant de la remplacer.',
      faltaHost: 'Saisissez le serveur',
      faltaPuerto: 'Utilisez un port entre 1 et 65535',
      faltaUsuario: 'Saisissez l’utilisateur',
      faltaBase: 'Saisissez la base d’origine',
      importar: 'Importer',
    },
    dialogoNueva: {
      titulo: (motor: string) => `Nouvelle base dans ${motor}`,
      codificacion: 'Encodage',
      codificacionValor: {
        mysql: 'utf8mb4 (prend en charge les émojis et tous les accents)',
        mariadb: 'utf8mb4 (prend en charge les émojis et tous les accents)',
        postgresql: 'UTF8',
        mongodb: 'UTF-8',
      } as Record<string, string>,
      usuarioPropio: 'Créer un utilisateur propre à cette base',
      usuarioPropioAyuda:
        'Facultatif. Sinon, vos projets utilisent l’utilisateur administrateur du serveur.',
      usuario: 'Utilisateur',
      clave: 'Mot de passe',
      faltaClave: 'Saisissez un mot de passe',
      crear: 'Créer la base',
      creada: (base: string) => `Base ${base} créée`,
      mongo: 'Dans MongoDB, la base est créée avec une collection initiale (_pel_init).',
      cambiarClave: 'Changer le mot de passe',
      cambiarClaveTitulo: (u: string) =>
        `L’utilisateur ${u} existe déjà avec un autre mot de passe`,
      cambiarClaveTexto: (u: string) =>
        `Si vous changez le mot de passe de ${u}, les projets qui l’utilisent déjà ne pourront plus se connecter tant que vous n’aurez pas mis à jour leur .env. Le plus simple est d’utiliser le mot de passe actuel. Le changer quand même ?`,
    },
    dialogoBorrar: {
      titulo: (base: string) => `Supprimer la base ${base} ?`,
      texto: (base: string, motor: string) =>
        `La base ${base} de ${motor} et toutes ses données seront supprimées. Cette action est irréversible. Si vous en avez besoin, sauvegardez-la d’abord.`,
      pedir: (base: string) => `Pour confirmer, tapez ${base}`,
      boton: 'Supprimer la base',
      hecho: (base: string) => `Base ${base} supprimée`,
    },
    dialogoRespaldar: {
      titulo: (base: string) => `Sauvegarder ${base}`,
      destino: 'Elle sera enregistrée dans',
      porDefecto: 'Documents\\WolfCore Dev\\Respaldos (dossier par défaut)',
      porDefectoEn: (carpeta: string) => `${carpeta} (dossier par défaut)`,
      cambiar: 'Choisir un autre dossier…',
      porDefectoVolver: 'Utiliser le dossier par défaut',
      formato: {
        mysql: 'Fichier .sql (mysqldump avec routines et déclencheurs)',
        mariadb: 'Fichier .sql (mysqldump avec routines et déclencheurs)',
        postgresql: 'Fichier .dump (pg_dump, format personnalisé)',
      } as Record<string, string>,
      boton: 'Sauvegarder',
    },
    dialogoConexion: {
      tituloServicio: 'Connexion à Meilisearch',
      notaMeilisearch:
        'Pour l’utiliser dans un projet : Variables (.env) → Ajouter un bloc → Meilisearch. Un aperçu avec la clé masquée s’affiche et une confirmation est demandée. La clé appartient uniquement à cet ordinateur.',
      sitio: 'Projet',
      sitioAyuda:
        'Le .env du site est lu pour reprendre les variables qu’il contient déjà (par exemple CodeIgniter 4). Son contenu n’est ni affiché ni copié.',
      generico: 'Générique (format Laravel)',
      titulo: (base: string) => `Connexion à ${base}`,
      host: 'Serveur',
      puerto: 'Port',
      usuario: 'Utilisateur',
      clave: 'Mot de passe',
      base: 'Base',
      sinClave: 'Sans mot de passe (écoute uniquement sur 127.0.0.1)',
      mostrar: 'Afficher le mot de passe',
      ocultar: 'Masquer le mot de passe',
      copiarDato: (dato: string) => `Copier ${dato}`,
      env: 'Bloc pour le fichier .env',
      envAyuda:
        'Collez-le dans le .env de votre projet. WolfCore Dev n’écrit pas dans vos projets.',
      copiarEnv: 'Copier le bloc',
      cargando: 'Lecture des données de connexion…',
    },
    pgvector: {
      ayuda:
        'pgvector permet de stocker et de rechercher des « vecteurs » (listes de nombres qui représentent le sens d’un texte ou d’une image), ce qui sert aux recherches par IA. Dans PostgreSQL, il s’active base par base, car chaque base a ses propres extensions.',
      variasBoton: 'Activer sur plusieurs bases',
      variasTitulo: 'Activer pgvector sur plusieurs bases',
      variasTexto:
        'Choisissez les bases de cette instance où créer l’extension. Celles qui l’ont déjà ne changent pas.',
      truncado:
        'Seules les 200 premières bases sont affichées : il y en a plus que n’en accepte une opération.',
      variasVacio: 'Cette instance n’a pas encore de bases.',
      seleccionarTodas: 'Tout sélectionner',
      quitarSeleccion: 'Effacer la sélection',
      yaLaTiene: 'Déjà activée',
      datosReales: 'Données réelles',
      variasConfirmarTitulo: 'Confirmer l’activation',
      variasConfirmarTexto: (n: number) =>
        `L’extension pgvector sera créée dans les bases choisies (${n}). Aucune donnée n’est supprimée ni modifiée.`,
      variasActivar: (n: number) => `Activer sur les bases choisies (${n})`,
      informeTitulo: 'Résultat par base',
      estados: {
        activada: 'Activée',
        yaEstaba: 'Était déjà activée',
        error: 'Erreur',
        quitada: 'Retirée',
        requiereAviso: 'Non modifiée : données réelles',
      },
      motivos: {
        dependencias: 'Des objets utilisent l’extension',
        sistema: 'C’est une base du système',
        nombreNoValido:
          'Son nom n’est pas valide pour WolfCore Dev (minuscules, chiffres et tiret bas uniquement)',
        sinPgvector: 'pgvector n’est pas installé',
        noExiste: 'La base n’existe plus',
        permiso: 'Autorisation refusée',
        conexion: 'La connexion à PostgreSQL a été perdue',
        enUso: 'La base est en cours d’utilisation',
        otro: 'PostgreSQL a refusé l’opération',
      },
      realesTexto: (n: number) =>
        `Parmi les bases choisies, ${n} contiennent des données réelles et n’ont pas été modifiées. Si vous souhaitez y activer aussi pgvector, confirmez-le expressément. L’extension ne supprime aucune donnée, mais une sauvegarde récente est conseillée.`,
      realesBoton: 'Activer aussi sur les bases à données réelles',
      cerrar: 'Fermer',
      plantilla: {
        titulo: 'Nouvelles bases',
        explicacion:
          'Crée l’extension dans template1, le modèle de PostgreSQL : les bases créées ensuite l’auront ; les bases existantes ne changent pas.',
        estadoSi: 'Activée : les nouvelles bases auront pgvector',
        noSePudo: 'Vérification impossible',
        estadoNo: 'Non activée : les nouvelles bases n’ont pas pgvector',
        activar: 'Activer aussi sur les nouvelles bases',
        quitar: 'Retirer des nouvelles bases',
        confirmarActivarTitulo: 'Activer pgvector sur les nouvelles bases',
        confirmarActivarTexto:
          'L’extension sera créée dans template1. Les bases que vous créerez à partir de maintenant l’auront ; les bases existantes ne changent pas. Vous pourrez la retirer à tout moment.',
        confirmarQuitarTitulo: 'Retirer pgvector des nouvelles bases',
        confirmarQuitarTexto:
          'L’extension sera retirée de template1. Les nouvelles bases ne l’auront plus ; celles qui l’utilisent déjà ne changent pas.',
        activadaOk: 'pgvector activé sur les nouvelles bases',
        quitadaOk: 'pgvector retiré des nouvelles bases',
        yaEstaba: 'Aucun changement : c’était déjà le cas',
      },
      errorBases: 'Impossible de lire l’état des bases',
      titulo: 'pgvector',
      enCurso: 'Une installation de pgvector est déjà en cours.',
      descripcion:
        'Recherche par similarité (embeddings) dans PostgreSQL. Il est compilé à partir du code officiel.',
      instalado: (v: string | null) => (v ? `Installé (version ${v})` : 'Installé'),
      noInstalado: 'Non installé',
      herramientas: 'Outils de compilation',
      herramientasSi: 'Prêts',
      herramientasNo: 'Manquants',
      instalar: 'Installer pgvector',
      reinstalar: 'Recompiler',
      instalarHerramientas: 'Installer les outils de compilation',
      dialogoHerramientasTitulo: 'Installer les outils de compilation',
      dialogoHerramientas:
        'Pour compiler pgvector, les Build Tools de Visual Studio sont nécessaires. Environ 6 Go seront téléchargés et Windows demandera l’autorisation administrateur. Cela peut être long ; laissez WolfCore Dev ouvert.',
      dialogoCompilarTitulo: 'Compiler et installer pgvector',
      dialogoCompilar:
        'Le code officiel de pgvector est téléchargé, compilé et installé dans votre PostgreSQL. PostgreSQL s’arrête quelques secondes pendant la copie de l’extension, puis se rallume.',
      continuar: 'Continuer',
      instalando: 'Installation des outils de compilation…',
      compilando: 'Compilation de pgvector…',
      herramientasOk: 'Outils de compilation installés',
      instaladoOk: (v: string) => `pgvector ${v} installé`,
      sinWinget:
        'Cet ordinateur n’a pas winget. Installez « Build Tools pour Visual Studio 2022 » depuis visualstudio.microsoft.com avec la charge de travail « Développement Desktop en C++ », puis réessayez.',
      falloHerramientas: 'Impossible d’installer les outils de compilation',
      activarAyuda: 'Ensuite, utilisez « Activer vector » sur chaque base qui en a besoin.',
      errorEstado: 'Impossible de lire l’état de pgvector',
    },
  },
  instalar: {
    catalogoFijo:
      'Hors ligne : liste fournie avec WolfCore Dev ; des versions récentes peuvent manquer.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Hors ligne : liste enregistrée il y a moins d’1 h ; des versions récentes peuvent manquer.'
        : `Hors ligne : liste enregistrée il y a ${h} h ; des versions récentes peuvent manquer.`,
    titulo: 'Installer',
    descripcion:
      'Téléchargez les versions officielles. Chaque fichier est vérifié avec son empreinte SHA-256 avant d’être utilisé.',
    servicios: {
      apache: { nombre: 'Apache', detalle: 'Serveur web avec .htaccess (apachelounge.com)' },
      nginx: { nombre: 'Nginx', detalle: 'Serveur web (nginx.org)' },
      php: { nombre: 'PHP', detalle: 'NTS x64 (windows.php.net)' },
      cloudflared: { nombre: 'cloudflared', detalle: 'Tunnels publics (Cloudflare)' },
      ngrok: { nombre: 'ngrok', detalle: 'Tunnels publics avec votre compte (ngrok)' },
      mysql: { nombre: 'MySQL', detalle: 'Base de données, 8.4 LTS (dev.mysql.com)' },
      mariadb: { nombre: 'MariaDB', detalle: 'Base de données, 11.4 LTS (mariadb.org)' },
      postgresql: { nombre: 'PostgreSQL', detalle: 'Base de données (enterprisedb.com)' },
      redis: { nombre: 'Redis', detalle: 'Cache et files d’attente en mémoire (redis-windows)' },
      mongodb: { nombre: 'MongoDB', detalle: 'Base de données de documents (mongodb.com)' },
      mongosh: { nombre: 'mongosh', detalle: 'Console MongoDB (mongodb.com)' },
      mailpit: { nombre: 'Mailpit', detalle: 'Courrier de test (github.com/axllent)' },
      smtp4dev: { nombre: 'smtp4dev', detalle: 'Courrier de test (github.com/smtp4dev)' },
      inbucket: { nombre: 'Inbucket', detalle: 'Courrier de test (github.com/inbucket)' },
      papercut: {
        nombre: 'Papercut SMTP',
        detalle: 'Courrier de test (github.com/ChangemakerStudios)',
      },
      ollama: { nombre: 'Ollama', detalle: 'IA locale (ollama.com)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Recherche pour Laravel Scout (github.com/meilisearch)',
      },
      composer: { nombre: 'Composer', detalle: 'Dépendances PHP (getcomposer.org)' },
      adminer: { nombre: 'Adminer', detalle: 'Administrateur web de bases de données' },
      phpmyadmin: { nombre: 'phpMyAdmin', detalle: 'Administrateur web de MySQL (phpmyadmin.net)' },
    },
    grupos: {
      web: 'Web et PHP',
      bd: 'Bases de données',
      otros: 'Courrier, IA et tunnels',
    },
    instalados: 'Installé',
    ninguno: 'Aucune version installée',
    elegir: 'Choisissez une version',
    buscando: 'Recherche des versions…',
    sinVersiones: 'Aucune version trouvée',
    rama: (rama: string) => rama,
    yaInstalada: 'déjà installée',
    ngrokCuenta: {
      titulo: 'Connecter votre compte ngrok',
      intro: 'ngrok a besoin de l’authtoken de votre compte pour ouvrir des tunnels.',
      paso1: 'Connectez-vous au tableau de bord ngrok et copiez votre authtoken.',
      abrirPanel: 'Ouvrir le tableau de bord ngrok',
      paso2: 'Collez-le dans ce champ.',
      etiqueta: 'Authtoken ngrok',
      marcador: 'Collez ici l’authtoken',
      paso3: 'Enregistrez-le : il est chiffré sur cet ordinateur.',
      guardar: 'Enregistrer l’authtoken',
      borrar: 'Supprimer l’authtoken',
      guardado: (f: string) => `Authtoken enregistré (se termine par ${f}).`,
      sinGuardar: 'Aucun authtoken n’est encore enregistré.',
      nota: 'WolfCore Dev ne le remet à ngrok que par la variable d’environnement NGROK_AUTHTOKEN du processus du tunnel, avec une configuration propre située dans votre dossier de données. Il n’écrit jamais dans le ngrok.yml de votre utilisateur et n’utilise pas la ligne de commande.',
    },
    fases: {
      descargando: 'Téléchargement',
      verificando: 'Vérification SHA-256',
      extrayendo: 'Extraction',
      compilando: 'Compilation',
      listo: 'Installé',
      error: 'L’installation a échoué',
    },
    exito: (nombre: string, version: string) => `${nombre} ${version} installé`,
    respaldoVersion: (nombre: string, instalada: string, pedida: string) =>
      `${nombre} ${instalada} installé : la ${pedida} n'est pas encore disponible au téléchargement`,
  },
  sitios: {
    titulo: 'Sites',
    descripcion: 'Chaque site est un dossier servi par Nginx sur son propre domaine .test.',
    nuevo: 'Nouveau site',
    buscar: 'Rechercher par nom ou domaine',
    sinResultados: (q: string) => `Aucun site ne correspond à « ${q} ».`,
    vacioTitulo: 'Aucun site pour l’instant',
    vacio:
      'Choisissez le dossier d’un projet et WolfCore Dev détecte s’il s’agit de Laravel, de CodeIgniter ou d’un site statique.',
    agregar: 'Ajouter un site',
    total: (n: number) => plural(n, 'site', 'sites'),
    abrirSitio: (dominio: string) => `Ouvrir ${dominio} dans le navigateur`,
    carpeta: 'Dossier',
    abrirCarpeta: 'Ouvrir le dossier du projet',
    alias: (n: number) => `+${plural(n, 'alias', 'alias')}`,
    tipos: {
      laravel: 'Laravel',
      codeigniter3: 'CodeIgniter 3',
      estatico: 'Statique',
      proxy: 'Proxy (port local)',
      personalizado: 'Personnalisé',
      codeigniter4: 'CodeIgniter 4',
      wordpress: 'WordPress',
      fastapi: 'FastAPI (port local)',
      node: 'Node / Vite (port local)',
      rails: 'Rails (port local)',
      springboot: 'Spring Boot (port local)',
      aspnet: 'ASP.NET Core (port local)',
      go: 'Go (port local)',
      rust: 'Rust (port local)',
      bun: 'Bun (port local)',
      deno: 'Deno (port local)',
    } as Record<string, string>,
    tiposCortos: {
      laravel: 'Laravel',
      codeigniter3: 'CI3',
      estatico: 'Statique',
      proxy: 'Proxy',
      personalizado: 'PHP',
      codeigniter4: 'CI4',
      wordpress: 'WP',
      fastapi: 'FastAPI',
      node: 'Node',
      rails: 'Rails',
      springboot: 'Spring Boot',
      aspnet: 'ASP.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
    } as Record<string, string>,
    php: (v: string) => `PHP ${v}`,
    puerto: (p: number) => `→ :${p}`,
    datosReales: 'Données réelles',
    datosRealesAyuda:
      'Contient des données réelles de clients : soyez prudent avant de le publier.',
    faltaHosts: 'Absent de hosts',
    faltaHostsAyuda: (dominios: string) =>
      `${dominios} ne pointe pas encore vers cet ordinateur. Corrigez le fichier hosts avec l’avis ci-dessus.`,
    estado: {
      enLinea: 'En ligne',
      faltaHosts: 'Absent de hosts',
      iniciando: 'Nginx démarre…',
      errorNginx: 'Erreur Nginx',
      nginxExterno: 'Nginx externe',
      nginxApagado: 'Nginx éteint',
    },
    borrar: {
      titulo: (nombre: string) => `Supprimer le site ${nombre} ?`,
      texto: 'Le dossier du projet n’est pas touché.',
      hecho: (nombre: string) => `Site ${nombre} supprimé`,
      nginxFallo: 'Le site a été supprimé, mais Nginx n’a pas accepté la nouvelle configuration',
    },
  },
  formSitio: {
    tituloNuevo: 'Nouveau site',
    tituloEditar: 'Modifier le site',
    tituloDuplicar: 'Dupliquer le site',
    paso: 'Commencez par le dossier du projet',
    pasoAyuda:
      'Le type de projet, la version de PHP et un domaine suggéré sont détectés. Vous pourrez ensuite tout modifier.',
    elegirCarpeta: 'Choisir un dossier',
    cambiarCarpeta: 'Changer',
    detectando: 'Analyse du projet…',
    detectado: (tipo: string) => `Détecté : ${tipo}`,
    sinDeteccionAlEditar:
      'La détection automatique ne s’applique qu’à la création ; vérifiez le type et PHP.',
    nombre: 'Nom',
    nombreAyuda: 'Uniquement pour le reconnaître dans la liste.',
    nombreCopia: (nombre: string) => `${nombre} (copie)`,
    duplicarProxy:
      'La copie pointe vers le même port local que l’original et ne copie pas ses processus : changez le port ou ajoutez un processus propre.',
    dominio: 'Domaine',
    dominioPlaceholder: 'mon-projet',
    alias: 'Alias',
    aliasAyuda:
      'D’autres domaines .test qui ouvrent le même site. Saisissez puis appuyez sur Entrée.',
    aliasAgregar: 'Ajouter un alias',
    carpeta: 'Dossier du projet',
    tipo: 'Type de projet',
    php: 'Version de PHP',
    phpElegir: 'Choisissez une version',
    phpNinguno: 'Aucune version de PHP n’est installée.',
    phpInstalar: 'Installer PHP',
    phpNoInstalada: (pedida: string, elegida: string) =>
      `Le projet demande PHP ${pedida}, qui n’est pas installé. PHP ${elegida} a été choisi.`,
    puertoProxy: 'Port local',
    puertoProxyAyuda:
      'Nginx transmettra les requêtes à http://127.0.0.1:<port> (par exemple Vite ou Node).',
    urlBaseVar: 'Variable d’URL de base',
    urlBaseVarAyuda:
      'À l’ouverture d’un tunnel, le lien public est écrit dans cette variable du .env, puis restauré à la fermeture.',
    urlBaseVarNinguna: 'Aucune (ne pas toucher au .env)',
    datosReales: 'Contient des données réelles de clients',
    datosRealesAyuda:
      'Il est signalé dans la liste et une confirmation est demandée avant de le publier avec un tunnel.',
    avanzado: 'Avancé',
    reglasExtra: 'Règles Nginx supplémentaires',
    reglasExtraAyuda:
      'Elles sont insérées dans le bloc server (en-têtes de sécurité, deny personnalisés…). Elles sont validées avec nginx -t à l’enregistrement.',
    reglasExtraEjemplo: 'add_header X-Frame-Options "SAMEORIGIN";',
    nota: 'Note',
    notaPlaceholder: 'Quelque chose à retenir sur ce site',
    guardar: 'Enregistrer le site',
    guardado: (nombre: string) => `Site ${nombre} enregistré`,
    errorGuardar: 'Impossible d’enregistrer le site',
    nginxFallo: 'Le site a été enregistré, mais Nginx a rejeté la configuration',
    nginxFalloAyuda:
      'La configuration précédente de Nginx a été restaurée. Vérifiez les règles supplémentaires et enregistrez de nouveau.',
    errores: {
      carpeta: 'Choisissez le dossier du projet',
      sufijo: 'Le domaine doit se terminer par .test',
      caracteres: 'Utilisez uniquement des lettres, des chiffres, des tirets et des points',
      aliasIgualDominio: (d: string) => `L’alias ${d} est identique au domaine du site`,
      aliasRepetido: (d: string) => `L’alias ${d} est en double`,
      ocupado: (d: string) => `Un site avec le domaine ${d} existe déjà`,
      puertoFalta: 'Un site proxy a besoin d’un port',
      puertoRango: 'Le port doit être compris entre 1 et 65535',
      php: 'Sélectionnez une version de PHP pour ce site',
      urlBaseVar: 'Utilisez des lettres, des chiffres et le tiret bas (par exemple APP_URL)',
    },
  },
  tunel: {
    datosReales: 'Contient des données clients : jamais publié',
    tokenCambiar: 'Modifier',
    tokenGuardadoOk: 'Jeton enregistré sur cet ordinateur (chiffré).',
    guardarSinToken: 'Le jeton est manquant : collez-le pour pouvoir enregistrer.',
    guardarSinCuenta: 'Connectez votre compte Cloudflare pour pouvoir enregistrer.',
    sinAtar: 'Non lié',
    sinAtarAyuda:
      "Ce tunnel n'a pas pu être lié à la fermeture de WolfCore Dev : si l'application plante, il peut rester ouvert. Il sera fermé automatiquement à la prochaine ouverture.",
    interruptor: (dominio: string) => `Tunnel public pour ${dominio}`,
    etiqueta: 'Tunnel',
    apagadoAyuda: 'Partagez ce site avec un lien public temporaire.',
    abriendo: 'Ouverture du tunnel…',
    cerrando: 'Fermeture du tunnel…',
    error: 'Le tunnel a échoué',
    sinNginx: 'Allumez d’abord Nginx',
    sinCloudflared: 'Installez cloudflared dans Services',
    sinConfianza: p12Fr.confianza.tunel,
    abrirUrl: 'Ouvrir le lien public',
    copiarUrl: 'Copier le lien public',
    verQr: 'Afficher le code QR du lien',
    qrTitulo: 'Lien public de ce site',
    renovar: 'Renouveler (nouveau lien)',
    cerrar: 'Fermer le tunnel',
    confirmarTitulo: 'Publier un site contenant des données réelles',
    confirmarRealesTexto: (dominio: string, destino: string) =>
      `${dominio} contient de vraies données clients et serait publié sur Internet avec ${destino} : toute personne ayant le lien pourra le voir tant qu’il reste ouvert. Publier ?`,
    confirmarExposeTexto: (dominio: string) =>
      `${dominio} sera publié sur Internet avec Expose : toute personne ayant le lien pourra entrer tant qu’il reste ouvert. De plus, l’inspecteur de requêtes d’Expose est visible par tous les appareils de votre réseau local. Publier ?`,
    compartir: 'Partager',
    confirmar: 'Publier',
    confirmarPublicoTitulo: 'Publier le site sur Internet',
    confirmarPublicoTexto: (dominio: string) =>
      `Un tunnel public Cloudflare sera ouvert pour ${dominio} : toute personne disposant du lien pourra entrer tant qu’il reste ouvert. Publier ?`,
    opciones: 'Options du tunnel',
    abrirAlIniciar: 'Ouvrir au démarrage',
    abrirAlIniciarAyuda:
      'Rouvre ce tunnel au démarrage de WolfCore Dev, sur le même domaine, et réessaie s’il tombe. Tunnels nommés uniquement.',
    abrirAlIniciarConfirmTitulo: 'Ouvrir ce tunnel au démarrage ?',
    abrirAlIniciarConfirmTexto: (dominio: string) =>
      `${dominio} sera publié sur internet à chaque ouverture de WolfCore Dev, sans redemander, jusqu’à ce que vous le désactiviez ici. Continuer ?`,
    abrirAlIniciarConfirmar: 'Oui, ouvrir au démarrage',
    abrirAlIniciarOk: 'Il s’ouvrira au démarrage.',
    abrirAlIniciarApagadoOk: 'Il ne s’ouvrira plus au démarrage.',
    reintentoLento: 'Impossible de rouvrir ; nouvel essai toutes les 5 minutes.',
    reintentoRapido: 'Impossible de rouvrir ; nouvel essai…',
    reintentarAhora: 'Réessayer maintenant',
    opcionesDe: (dominio: string) => `Options du tunnel de ${dominio}`,
    proveedor: 'Fournisseur',
    proveedorRapido: 'Rapide (sans compte)',
    proveedorRapidoAyuda: 'Un lien trycloudflare.com qui change à chaque ouverture.',
    proveedorNombre: 'Nommé (votre domaine)',
    proveedorNombreAyuda:
      'Un lien fixe sur un de vos domaines Cloudflare. Nécessite un compte Cloudflare.',
    cuentaConectada: 'Compte Cloudflare connecté.',
    cuentaSinConectar: 'Aucun compte Cloudflare n’est encore connecté.',
    conectar: 'Se connecter à Cloudflare',
    conectando: 'En attente de l’autorisation dans votre navigateur…',
    conectarAyuda:
      'Votre navigateur s’ouvre pour autoriser WolfCore Dev sur votre compte. Le certificat reste uniquement dans votre dossier de données.',
    autorizacion: 'Autorisation Cloudflare',
    abrirAutorizacion: 'Ouvrir la page d’autorisation',
    copiarAutorizacion: 'Copier le lien d’autorisation',
    cancelarConexion: 'Annuler',
    recrear: 'Recréer le tunnel',
    olvidar: 'Oublier le tunnel',
    recrearTitulo: 'Recréer le tunnel',
    recrearTexto: (n: string) =>
      `Le tunnel « ${n} » sera supprimé chez Cloudflare et un nouveau sera créé avec le même nom. Les sites qui l’utilisent sont fermés.`,
    olvidarTitulo: 'Oublier le tunnel',
    olvidarTexto: (n: string) =>
      `Le tunnel « ${n} » sera supprimé chez Cloudflare avec son identifiant enregistré. Les sites qui l’utilisent reviennent au tunnel rapide.`,
    olvidarAqui: 'Oublier seulement ici',
    olvidarAquiTitulo: 'Oublier le tunnel sur cet ordinateur uniquement',
    olvidarAquiTexto: (n: string) =>
      `L’identifiant enregistré du tunnel « ${n} » sera supprimé sur cet ordinateur ; le tunnel continuera d’exister chez Cloudflare. Les sites qui l’utilisent reviennent au tunnel rapide.`,
    desconectar: 'Déconnecter',
    nombreTunel: 'Nom du tunnel',
    nombreTunelAyuda: 'Minuscules, chiffres et tirets.',
    dominioPublico: 'Domaine public',
    dominioPublicoAyuda:
      'Un sous-domaine d’un de vos domaines Cloudflare, p. ex. demo.mondomaine.com.',
    crear: 'Créer et router',
    guardadoNombre: 'Tunnel nommé prêt. Une confirmation sera demandée à l’ouverture.',
    guardadoRapido: 'Ce site utilise de nouveau le tunnel rapide.',
    cambiarCierra: 'Changer de fournisseur ferme le tunnel ouvert de ce site.',
    usarRapido: 'Utiliser le tunnel rapide',
    nombreActual: (nombre: string, dominio: string) => `Tunnel « ${nombre} » sur ${dominio}`,
    confirmarPublicoNombreTexto: (dominio: string, publico: string) =>
      `${dominio} sera publié sur ${publico} via un tunnel Cloudflare : toute personne disposant du lien peut y accéder tant qu’il reste ouvert. Publier ?`,
    proveedorNgrokAyuda:
      'Avec votre compte ngrok. Nécessite le programme ngrok déjà installé sur cet ordinateur.',
    proveedorExposeAyuda:
      'Avec votre compte Expose. Nécessite Expose déjà installé sur cet ordinateur ; sous Windows il ne fonctionne qu’avec expose.phar. Son inspecteur est visible sur le réseau local, il n’est donc pas utilisé avec des sites contenant de vraies données.',
    proveedorTailscaleAyuda:
      'Par votre réseau privé Tailscale. Nécessite Tailscale installé et connecté.',
    tokenGuardado: (f: string) => `Jeton enregistré (se termine par ${f}).`,
    tokenSinGuardar: "Aucun jeton enregistré pour l'instant.",
    tokenNgrok: 'Jeton ngrok',
    tokenExpose: 'Jeton Expose',
    tokenAyuda:
      "Il est enregistré chiffré sur cet ordinateur et n'est remis au programme qu'à l'ouverture du tunnel ; il n'est jamais affiché.",
    tokenPlaceholder: 'Collez le jeton ici',
    guardarToken: 'Enregistrer le jeton',
    borrarToken: 'Supprimer le jeton',
    usarProveedor: 'Utiliser ce fournisseur',
    guardadoProveedor: "Fournisseur enregistré. L'ouverture du tunnel demandera une confirmation.",
    ngrokAyuda:
      'Installez ngrok depuis Services (téléchargement officiel, empreinte SHA-256 vérifiée) ou utilisez celui qui se trouve déjà sur cet ordinateur. L’authtoken s’y enregistre aussi, sous « Connecter votre compte ngrok ». Sa configuration globale n’est pas modifiée.',
    exposeAyudaInstalacion:
      'Expose doit déjà être installé ou avoir son expose.phar dans le dossier bin/expose des données de WolfCore Dev (sous Windows il ne fonctionne qu’avec le phar ; il n’y a pas de téléchargement avec empreinte). Son inspecteur de requêtes est visible sur tout le réseau local, il n’est donc pas utilisé avec des sites contenant de vraies données. Sa configuration globale n’est pas touchée.',
    tailscaleAlcance: "Jusqu'où il va",
    tailscaleServe: 'Serve : votre tailnet seulement',
    tailscaleServeAyuda:
      "Seulement les appareils de votre réseau Tailscale. Il n'atteint pas Internet.",
    tailscaleFunnel: 'Funnel : tout Internet',
    tailscaleFunnelAyuda:
      "Toute personne ayant le lien peut entrer, qu'elle soit ou non sur votre tailnet.",
    tailscaleFunnelAviso:
      "Funnel publie ce site sur Internet : toute personne ayant le lien pourra entrer tant qu'il reste ouvert.",
    tailscaleAyudaInstalacion:
      "WolfCore Dev n'installe pas Tailscale (c'est un service système) : il doit être installé et connecté. Rien de ce que vous publiez déjà avec Tailscale n'est modifié ; le site utilise le port HTTPS 8443.",
    confirmarTailnetTitulo: 'Partager avec votre tailnet',
    confirmarTailnetTexto: (dominio: string) =>
      `${dominio} sera partagé avec Tailscale Serve : seuls les appareils de votre tailnet pourront entrer ; il n'est pas publié sur Internet. Partager ?`,
    confirmarTailnetRealesTexto: (dominio: string) =>
      `${dominio} contient de vraies données clients. Avec Tailscale Serve, seuls les appareils de votre tailnet pourront le voir (il n'est pas publié sur Internet). Partager ?`,
    confirmarFunnelTexto: (dominio: string) =>
      `${dominio} sera publié sur Internet avec Tailscale Funnel : toute personne ayant le lien pourra entrer tant qu'il reste ouvert. Publier ?`,
    confirmarProveedorTexto: (dominio: string, proveedor: string) =>
      `${dominio} sera publié sur Internet avec ${proveedor} : toute personne ayant le lien pourra entrer tant qu'il reste ouvert. Publier ?`,
    tituloError: 'Impossible d’ouvrir le tunnel',
  },
  tuneles: {
    compartido: {
      titulo: 'Dossier ou fichier partagé en ce moment',
      dejar: 'Arrêter le partage',
    },
    manuales: 'Tunnels manuels : dossier et FTP…',
    manualesAyuda:
      'Guide pas à pas avec cloudflared et ngrok, avec les avertissements sur FTP et TCP.',
    dominiosAyuda: 'Vue d’ensemble des domaines et sous-domaines de tous vos projets.',
    titulo: 'Tunnels',
    descripcion:
      'Liens publics temporaires de Cloudflare pour montrer un site hors de votre réseau.',
    explicacion:
      'Les tunnels rapides changent d’adresse à chaque ouverture ou renouvellement, et ne fonctionnent que tant que cet ordinateur est allumé et que leurs processus tournent (si vous quittez WolfCore Dev en les laissant allumés, ils restent actifs).',
    columnas: { sitio: 'Site', estado: 'État', url: 'Lien', acciones: 'Actions' },
    vacioTitulo: 'Aucun tunnel ouvert',
    vacio: 'Activez l’interrupteur de tunnel d’un site pour obtenir un lien public.',
    irAProyectos: 'Aller aux Projets',
    sinNombre: 'Site supprimé',
    compartir: {
      enlace: 'Partager un dossier ou un fichier…',
      ayuda: 'Publie un dossier ou un fichier seul (lecture seule), sans avoir besoin d’un site.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        "Activé : WolfCore Dev est connecté à Telegram. Il ne contacte que Telegram et n'ouvre aucun port.",
      activoAyudaSinConexion: 'Activé, mais pas encore connecté à Telegram.',
      vinculoTitulo: 'Chat lié',
      vinculoAyuda:
        'Un seul chat privé peut utiliser le bot. Depuis votre compte Telegram, envoyez /start au bot : il apparaîtra ici pour que vous l’approuviez. Tant que vous n’en approuvez aucun, le bot ne fait rien.',
      esperando: 'En attente que quelqu’un envoie /start au bot…',
      pendientesTitulo: 'Chats ayant envoyé /start',
      sinUsuario: 'sans @utilisateur',
      aprobar: 'Approuver',
      descartar: 'Ignorer',
      aprobarTitulo: 'Lier ce chat ?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) pourra voir l’état de vos services, les démarrer et les arrêter (avec confirmation) et poser des questions à Zen-Pas. N’approuvez que si c’est vous.',
      aprobarConfirmar: 'Oui, c’est mon chat',
      vinculado: 'Lié à {nombre} ({usuario}, id {id}).',
      desvincular: 'Délier',
      desvincularTitulo: 'Délier ce chat ?',
      desvincularTexto:
        'Le bot cessera de lui répondre et de lui envoyer des alertes. Vous pourrez lier un autre chat ensuite.',
      desvincularConfirmar: 'Délier',
      avisosTitulo: 'Alertes envoyées à Telegram',
      avisosAyuda:
        'Les mêmes que la cloche, seulement ceux que vous cochez. Au plus un par minute du même type et 20 par heure ; le texte ne contient jamais de chemins ni de clés.',
      iaTitulo: 'Questions à Zen-Pas',
      iaAyuda:
        'Le texte libre écrit dans le chat est traité par Zen-Pas, avec les mêmes règles et la même protection des secrets.',
      iaModelo: 'Modèle pour répondre',
      iaLocal: 'Modèle local (Ollama)',
      iaNube:
        'Ce modèle fonctionne dans le cloud : le texte de vos questions quittera votre ordinateur. Le bot vous prévient la première fois et attend votre « Oui ».',
      iaNubeAceptada: 'Vous avez déjà accepté cet avertissement pour ce modèle.',
      ignorados: 'Messages ignorés d’autres chats : {n}',
      registroTitulo: 'Journal local',
      registroAyuda:
        'Ce qui a été reçu et envoyé par le chat lié, sans le jeton ni les clés. Conservé uniquement sur cet ordinateur.',
      registroVacio: 'Aucune activité pour l’instant.',
      registroBorrar: 'Effacer le journal',
      sentidoRecibido: 'Reçu',
      sentidoEnviado: 'Envoyé',
      sentidoSistema: 'Système',
      errorGuardar: 'Impossible d’enregistrer la modification de Telegram',
      titulo: 'Telegram',
      descripcion:
        'Recevez les alertes de WolfCore Dev sur votre téléphone et pilotez vos services depuis un chat privé. Aucun port n’est ouvert : l’app se connecte seulement à Telegram.',
      estadoConectado: 'Connecté',
      estadoDesconectado: 'Déconnecté',
      estadoError: 'Erreur',
      estadoSinConfigurar: 'Non configuré',
      pasosTitulo: 'Comment créer votre bot (une seule fois)',
      paso1:
        '1. Dans Telegram, cherchez @BotFather (il a le badge bleu de vérification) et envoyez-lui /newbot.',
      paso2:
        '2. Choisissez un nom pour le bot, puis un nom d’utilisateur se terminant par « bot », par exemple mon_wolfcore_bot.',
      paso3:
        '3. @BotFather répondra avec un jeton, une ligne comme 123456789:AAH… Copiez-la. Quiconque a ce jeton contrôle le bot : ne le partagez pas.',
      paso4:
        '4. Collez-la ci-dessous et cliquez sur « Enregistrer et tester ». Elle est stockée chiffrée sur cet ordinateur et n’est plus jamais affichée.',
      tokenEtiqueta: 'Jeton du bot',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato:
        'Cela ne ressemble pas à un jeton Telegram : des chiffres, deux-points et lettres, sans espaces.',
      guardarProbar: 'Enregistrer et tester',
      cambiar: 'Changer',
      probar: 'Tester',
      quitar: 'Retirer le jeton',
      cancelar: 'Annuler',
      tokenGuardado: 'Jeton enregistré (chiffré)',
      botEs: 'Votre bot est @{usuario}.',
      abrirBot: 'Ouvrez t.me/{usuario} dans Telegram et envoyez /start.',
      probarOk: 'Telegram a répondu : le bot @{usuario} fonctionne.',
      quitarTitulo: 'Retirer le jeton Telegram ?',
      quitarTexto:
        'Le jeton chiffré est supprimé, le chat est délié et le bot cesse de fonctionner. Pour le réutiliser, il faudra recoller le jeton.',
      quitarConfirmar: 'Retirer le jeton',
      activo: 'Telegram activé',
      activoAyuda: 'Désactivé, WolfCore Dev ne se connecte pas à Telegram.',
    },
    indiceAria: 'Sections des Réglages',
    titulo: 'Réglages',
    descripcion: 'Préférences de l’environnement.',
    general: 'Général',
    carpetaDatos: 'Dossier de données',
    carpetaDatosAyuda: 'Binaires, configuration et journaux. Il peut être ouvert, pas modifié.',
    servicios: 'Services',
    puertoNginx: 'Port de Nginx',
    puertoNginxAyuda:
      'Normalement 80. S’il ne s’agit pas de 80, les URL locales comporteront le port. Les tunnels ouverts restent sur l’ancien port : renouvelez-les.',
    trabajadores: 'Workers PHP',
    trabajadoresAyuda:
      'Processus php-cgi par version. Plus de workers traitent plus de requêtes à la fois.',
    nota: 'À l’enregistrement, les sites sont régénérés avec le nouveau port. Si Nginx est allumé, il redémarre (ou se recharge si le port n’a pas changé), et les versions de PHP allumées redémarrent si les workers changent.',
    guardado: (reiniciados: string[]) =>
      reiniciados.length
        ? `Réglages enregistrés et appliqués. Redémarré : ${reiniciados.join(', ')}.`
        : 'Réglages enregistrés et appliqués.',
    errorAplicar: 'Réglages enregistrés, mais ils n’ont pas pu être entièrement appliqués',
    errorSeccion: (detalle: string) => `Impossible de lire cette donnée : ${detalle}`,
    arranque: {
      titulo: 'Démarrage',
      descripcion:
        'Choisissez ce qui démarre quand vous ouvrez WolfCore Dev ou allumez l’ordinateur. Tout s’exécute dans votre session : sans services Windows et sans droits d’administrateur.',
      alEncender: 'Lancer WolfCore Dev au démarrage de l’ordinateur',
      alEncenderAyuda:
        'Il s’ouvre quand vous ouvrez votre session et vous pouvez le retirer quand vous voulez. Il n’installe aucun service et ne demande aucun droit d’administrateur.',
      simulado:
        'Ceci est une version de développement : le changement n’est pas enregistré dans le système.',
      enBandeja: 'Ouvrir réduite dans la barre d’état',
      enBandejaAyuda:
        'À l’ouverture avec l’ordinateur, la fenêtre ne s’affiche pas : elle reste près de l’horloge jusqu’à ce que vous l’ouvriez.',
      queSeEnciende: 'Ce qui démarre à l’ouverture de WolfCore Dev',
      orden:
        'Dans cet ordre : bases de données, PHP, Apache, Nginx, processus de projet et, à la fin, le groupe de démarrage.',
      datos: 'Bases de données et services',
      php: 'PHP',
      web: 'Serveur web',
      procesos: 'Processus de projet',
      procesosAyuda:
        'Ils démarrent après les services et seulement si la base de données utilisée répond.',
      grupo: 'Groupe de démarrage',
      grupoAyuda:
        'Un groupe de l’écran Accueil (par exemple « Travail PHP ») qui démarre en dernier.',
      grupoNinguno: 'Aucun',
      sinServicios: 'Aucun service installé pour l’instant. Installez-les depuis Services.',
      sinProcesos: 'Aucun projet n’a encore de processus.',
      sinGrupos: 'Aucun groupe de démarrage pour l’instant. Créez-en un dans Accueil.',
      errorGuardar: 'Impossible d’enregistrer le changement',
      procesoDe: '{proceso} · {proyecto}',
    },
    acerca: 'À propos',
    avisos: {
      titulo: 'Avis',
      descripcion:
        'Quels avis sont conservés dans la cloche et si Windows affiche une notification lorsque la fenêtre n’est pas visible.',
      nativas: 'Notifications Windows',
      nativasAyuda:
        'Uniquement quand WolfCore Dev n’est pas au premier plan ; au plus une par type toutes les 5 min.',
      tiposTitulo: 'Types d’avis',
      versionesTitulo: 'Nouvelles versions par service',
      versionesAyuda:
        'Désactivez un service pour ne plus recevoir d’avis sur ses nouvelles versions (l’onglet Versions continue de signaler les mises à jour).',
      versionesDe: (s: string) => `Avertir des nouvelles versions de ${s}`,
      tipos: {
        'servicio-caido': 'Un service s’est arrêté sur une erreur',
        'puerto-ocupado': 'Port occupé au démarrage d’un service',
        'certificado-por-vencer': 'Certificats bientôt expirés',
        'tunel-caido': 'Un tunnel est tombé',
        'proceso-error': 'Un processus de projet a échoué',
        'proceso-terminado': 'Un processus de projet s’est terminé',
        'receta-terminada': 'Une recette de projet est terminée',
        doctor: 'Diagnostic (Doctor)',
        'contenedor-detenido': 'Un conteneur s’est arrêté',
        'salud-disco': 'Alertes de santé du disque',
        'copia-seguridad': 'Alertes de sauvegarde',
        github: githubFr.tipoAviso,
        'version-nueva': 'Une nouvelle version d’un service installé est disponible',
      } as Record<string, string>,
      errorGuardar: 'Impossible d’enregistrer les avis',
    },
    versionPrograma: 'Version du programme',
    https: {
      titulo: 'HTTPS',
      autoridad: 'Autorité locale',
      autoridadAyuda:
        'WolfCore Dev signe les certificats de vos sites .test avec une autorité propre. Elle est installée dans le magasin de votre utilisateur Windows, sans droits d’administrateur.',
      instalada: 'Installée dans Windows',
      noInstalada: 'Non installée',
      instalar: 'Installer l’autorité',
      reinstalar: 'Réinstaller',
      quitar: 'Retirer',
      aisladoNoDisponible: 'Indisponible en mode isolé',
      instaladaOk: 'Autorité HTTPS installée',
      quitadaOk: 'Autorité HTTPS retirée',
      cancelado: 'La confirmation de Windows a été annulée. Rien n’a été modifié.',
      fallo: 'Impossible de modifier l’autorité HTTPS',
      quitarTitulo: 'Retirer l’autorité HTTPS ?',
      quitarTexto:
        'Les navigateurs ne feront plus confiance aux certificats de vos sites .test tant que vous ne l’aurez pas réinstallée.',
      puerto: 'Port HTTPS',
      puertoAyuda:
        'Normalement 443. Si un autre programme l’utilise, choisissez-en un entre 1024 et 65535 ; les URL comporteront le port.',
      puertoRango: 'Utilisez 443 ou un nombre entre 1024 et 65535',
      puertoGuardado: (p: number) => `HTTPS utilise désormais le port ${p}`,
      puertoAplicarFallo: 'Port enregistré, mais Nginx n’a pas accepté la nouvelle configuration',
      firefox:
        'Firefox utilise son propre magasin de certificats. Pour qu’il fasse confiance à l’autorité, ouvrez about:config et activez',
    },
    herramientas: {
      pathAbrirVariables: "Ouvrir les variables d'environnement",
      titulo: 'Terminal et outils',
      phpPorDefecto: 'PHP par défaut',
      phpPorDefectoAyuda:
        'La version de php et de composer dans le terminal et dans les raccourcis de WolfCore Dev. « Terminal » utilise le PHP de chaque projet.',
      phpMasReciente: 'La plus récente installée',
      phpSinInstalar: 'Installez PHP dans Services pour choisir une version',
      phpGuardado: 'PHP par défaut mis à jour',
      path: 'PATH de l’utilisateur',
      pathAyuda:
        'Ajoute php et composer de WolfCore Dev au PATH de votre utilisateur pour les utiliser dans n’importe quel terminal.',
      pathActivo: 'Ajouté au PATH',
      pathInactivo: 'Absent du PATH',
      pathAgregar: 'Ajouter au PATH de l’utilisateur',
      pathQuitar: 'Retirer du PATH',
      pathTitulo: 'PATH mis à jour',
      pathAviso:
        'Ouvrez un nouveau terminal pour voir le changement : les terminaux déjà ouverts ne le voient pas.',
      pathQuitarTitulo: 'Retirer WolfCore Dev du PATH ?',
      pathQuitarTexto:
        'php et composer de WolfCore Dev ne seront plus disponibles dans les nouveaux terminaux. Les terminaux déjà ouverts ne changent pas.',
      adminer: 'Port d’Adminer',
      adminerAyuda: 'Adminer n’est servi que sur cet ordinateur, à cette adresse fixe.',
      terminal: 'Terminal par défaut',
      terminalSistema: 'Celui du système (PowerShell)',
      terminalAyuda:
        'Celui qu’ouvre « Terminal » dans les projets. Si le projet a besoin de variables propres (son PHP dans le PATH, la clé d’un agent), avec « Windows Terminal » PowerShell s’ouvre dans le terminal par défaut de Windows : un Windows Terminal déjà ouvert ne recevrait pas ces variables.',
      terminalGuardada: 'Terminal par défaut mis à jour',
      editor: 'Éditeur par défaut',
      editorPrimero: 'Le premier détecté',
      editorAyuda:
        'Celui qu’ouvre « Éditeur » dans les projets et « Ouvrir dans l’éditeur » dans les recherches et les erreurs. VS Code, Cursor, Windsurf, PhpStorm, Sublime Text, Zed et Notepad++ sont détectés.',
      editorGuardado: 'Éditeur par défaut mis à jour',
      editorNinguno: 'Aucun éditeur n’a été détecté.',
    },
  },
  /* ───────────── HTTPS, terminal et FTP dans les sites ; Courrier ; IA locale ───────────── */
  sitioHttps: {
    etiqueta: 'HTTPS',
    candado: 'HTTPS actif',
    candadoAyuda: 'Ce site répond aussi en HTTPS avec un certificat de WolfCore Dev.',
    redirige: 'Redirige http → https',
    abrirHttp: (dominio: string) => `Ouvrir http://${dominio} dans le navigateur`,
    abrirHttps: (url: string) => `Ouvrir ${url} dans le navigateur`,
    pendiente: (motivo: string) => `HTTPS en attente : ${motivo}`,
    pendienteCorto: 'HTTPS en attente',
    ocupado: (puerto: number, nombre: string, pid: number) =>
      `le port ${puerto} est utilisé par ${nombre} (PID ${pid}).`,
    sinAutoridad: 'l’autorité de certification manque. Installez-la dans Réglages.',
    pendienteAyuda:
      'Le site continue de fonctionner en HTTP. Fermez ce programme ou choisissez un autre port HTTPS dans Réglages.',
    sinConfianza: 'Autorité non installée',
    sinConfianzaAyuda:
      'Le navigateur affichera un avertissement de sécurité tant que vous n’aurez pas installé l’autorité de WolfCore Dev (Réglages → HTTPS).',
  },
  formSitioHttps: {
    titulo: 'HTTPS',
    https: 'Servir aussi en HTTPS',
    httpsAyuda: 'Avec un certificat propre au domaine et à ses alias, signé par WolfCore Dev.',
    redirigir: 'Rediriger vers HTTPS',
    redirigirAyuda:
      'Les visites en http passent en https. Les tunnels publics ne sont pas affectés.',
    redirigirDeshabilitado: 'Activez d’abord HTTPS',
    sinAutoridadTitulo: 'L’autorité HTTPS n’est pas installée',
    sinAutoridadTexto:
      'Sans elle, le navigateur affichera un avertissement de sécurité. Windows vous demandera de confirmer l’installation.',
    instalar: 'Installer l’autorité',
    instalada: 'Autorité HTTPS installée',
    cancelado: 'La confirmation de Windows a été annulée. Rien n’a été modifié.',
    fallo: 'Impossible d’installer l’autorité HTTPS',
  },
  terminalSitio: {
    boton: 'Terminal',
    ayuda: 'Ouvre un terminal dans le dossier du projet, avec son PHP et Composer dans le PATH.',
    elegir: 'Choisir un terminal',
    predeterminada: 'par défaut',
  },
  editorSitio: {
    ayuda: 'Ouvre le dossier du projet dans l’éditeur par défaut.',
    elegir: 'Ouvrir avec…',
    predeterminada: 'par défaut',
    sustituido: (pred: string, usado: string) =>
      '{pred} n’est pas installé : ouvert avec {usado}.'
        .replace('{pred}', pred)
        .replace('{usado}', usado),
    error: 'Impossible d’ouvrir l’éditeur',
  },
  dominiosSitio: {
    etiqueta: 'Domaines',
    mostrar: 'Voir les domaines',
    ocultar: 'Masquer',
    localTitulo: 'Domaine local',
    localAyuda: (dominio: string) =>
      `${dominio} pointe vers 127.0.0.1 sur cet ordinateur (fichier hosts). HTTPS via l’autorité locale ; ne quitte pas la machine.`,
    copiar: 'Copier le domaine',
    realesAviso:
      'Ce projet contient des données clients : il ne peut pas être publié sur Internet.',
    irCertificados: 'Certificats HTTPS',
    irTuneles: 'Partager sur Internet',
    guiaTitulo: 'Comment fonctionnent les domaines ?',
    guiaLocal:
      'Local (.test) : fonctionne uniquement sur cet ordinateur, sans configuration, avec le HTTPS de l’autorité locale.',
    guiaSubdominios:
      'Sous-domaines génériques *.domaine pour des API, tableaux de bord ou versions : configurez-les ici même.',
    guiaPublico:
      'Votre propre domaine public : pour l’ouvrir à Internet avec un vrai HTTPS, émettez un certificat Let’s Encrypt depuis Certificats (validation DNS) et publiez-le avec un tunnel nommé.',
  },
  subdominiosSitio: {
    etiqueta: 'Sous-domaines',
    desactivados: 'Aucun sous-domaine',
    enHosts: (n: number) => (n === 1 ? '1 dans hosts' : `${n} dans hosts`),
    mostrar: 'Configurer',
    ocultar: 'Masquer',
    interruptor: (dominio: string) => `Accepter les sous-domaines *.${dominio}`,
    ayuda: (dominio: string) =>
      `Nginx répondra à tout sous-domaine de ${dominio} et, en HTTPS, le certificat de l’autorité locale inclura *.${dominio}.`,
    lista: 'Sous-domaines dans le fichier hosts',
    hostsAyuda:
      'Le fichier hosts de Windows n’accepte pas les jokers : indiquez les sous-domaines que vous utiliserez et ils seront écrits dans hosts (Windows demandera l’autorisation d’administrateur).',
    sinComodin: 'Activez les sous-domaines pour indiquer des noms précis.',
    nuevo: 'Nouveau sous-domaine',
    placeholder: 'api',
    agregar: 'Ajouter',
    vacia: 'Aucun sous-domaine dans hosts pour l’instant.',
    etiquetaInvalida: (etiqueta: string) =>
      `« ${etiqueta} » n’est pas valide : utilisez des lettres, des chiffres et des tirets, sans points ni espaces.`,
    repetido: (dominio: string) => `${dominio} est déjà dans la liste.`,
    maximo: (n: number) => `${n} sous-domaines au maximum.`,
    guardar: 'Enregistrer les sous-domaines',
    guardados: 'Sous-domaines enregistrés.',
    confirmarTitulo: 'Modifier le fichier hosts',
    confirmarTexto:
      'Pour que ces noms fonctionnent sur cet ordinateur, le bloc de WolfCore Dev du fichier hosts de Windows sera modifié. Windows demandera l’autorisation d’administrateur.',
    seAgregan: 'Seront ajoutées',
    seQuitan: 'Seront retirées',
    nginx: 'Nginx',
    certificado: (nombres: string) => `Certificat HTTPS : ${nombres}`,
    confirmar: 'Modifier hosts et enregistrer',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `Le port ${puerto} est utilisé par ${nombre} (PID ${pid}) : Apache ne pourra pas démarrer tant qu’il n’est pas libéré.`,
    etiqueta: 'Serveur web',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (avec .htaccess, derrière Nginx)',
    mostrar: 'Configurer',
    ocultar: 'Masquer',
    elegir: 'Serveur web du site',
    explicacionNginx: 'Nginx sert le site directement : c’est le plus rapide et le recommandé.',
    explicacionApache:
      'Apache lit les fichiers .htaccess du projet. Nginx reste devant : le domaine, HTTPS, les sous-domaines et les ports ne changent pas. Apache n’écoute que sur cet ordinateur (127.0.0.1).',
    noInstalado:
      'Apache n’est pas installé. Installez-le dans Services › Installer (Apache Lounge, vérifié avec son empreinte SHA-256 officielle ; il nécessite le Visual C++ Redistributable de Microsoft).',
    irAServicios: 'Aller aux Services',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'démarré',
    apagado: 'arrêté',
    verVista: 'Voir la configuration d’Apache',
    ocultarVista: 'Masquer la configuration',
    vistaAyuda: (ruta: string) =>
      `Elle est écrite dans ${ruta} seulement si « httpd -t » l’accepte ; la précédente est gardée en copie.`,
    copiar: 'Copier',
    copiado: 'Configuration copiée',
    aplicar: 'Appliquer',
    confirmarTitulo: 'Changer de serveur web',
    confirmarApache: (dominio: string) =>
      `${dominio} sera servi par Apache et ses .htaccess commenceront à s’appliquer. Si Nginx est démarré, Apache le sera aussi.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} sera de nouveau servi par Nginx seul et ses .htaccess ne s’appliqueront plus.`,
    confirmar: 'Changer',
    cambiado: 'Serveur web modifié.',
    falloApache: 'Apache a refusé la configuration',
    errorCargar: 'Impossible de lire le serveur web du site',
  },
  pruebasSitio: {
    scripts: 'Ce qui s’exécute (package.json)',
    codigoRepo: 'Du code du dépôt s’exécute : les tests et tout ce qu’ils chargent.',
    corepack: 'La première fois, corepack peut télécharger le gestionnaire du projet.',
    noConfiado: p12Fr.confianza.pruebas,
    etiqueta: 'Tests',
    sinEjecutar: 'Jamais exécutés',
    sinPruebas: 'Aucun trouvé',
    enCurso: 'Exécution…',
    mostrar: 'Afficher',
    ocultar: 'Masquer',
    ejecutor: 'Lanceur',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'Commande',
    ayuda:
      'Ils s’exécutent dans le dossier du projet avec son PHP, Node ou Python. Rien ne s’exécute tant que vous n’appuyez pas sur le bouton.',
    vacio:
      'Aucun test trouvé. WolfCore Dev cherche Pest et PHPUnit (vendor/bin), php artisan test, le script « test » de package.json et pytest.',
    ejecutar: 'Lancer les tests',
    cancelar: 'Annuler',
    salida: 'Sortie des tests',
    sinSalida: 'Pas encore de sortie.',
    enmascarado: 'Les mots de passe et les jetons sont masqués dans la sortie.',
    pasadas: (n: number) => `${n} réussis`,
    fallidas: (n: number) => `${n} en échec`,
    duracion: (d: string) => `Durée : ${d}`,
    ultimo: (fecha: string) => `Dernier : ${fecha}`,
    estado: { ok: 'Réussis', fallo: 'Échecs', cancelada: 'Annulé', error: 'Exécution impossible' },
    errorCargar: 'Impossible de lire l’état des tests',
  },
  sandbox: {
    etiqueta: 'Machine de test',
    resumen: 'Testez le projet dans une machine jetable',
    noDisponible: 'Non disponible sur cet ordinateur',
    mostrar: 'Options',
    ocultar: 'Masquer',
    explicacion:
      'Ouvre une machine Windows jetable avec le dossier du projet en lecture seule et aucun autre de vos dossiers. En la fermant, tout ce qui s’y est passé est effacé.',
    avisoEnlaces:
      'Si le projet contient des jonctions ou des liens vers des dossiers extérieurs, ils seraient aussi visibles à l’intérieur : WolfCore Dev les recherche et vous les montre avant d’ouvrir.',
    configuracionExacta: 'Configuration exacte qui sera ouverte (.wsb) :',
    externasTitulo: 'Dossiers extérieurs au projet.',
    externasTexto:
      'Ces liens du projet mènent à des dossiers extérieurs, qui seront aussi visibles dans le Sandbox (en lecture seule) :',
    externasConfirmar: 'Je comprends que ces dossiers extérieurs seront aussi visibles',
    destinoRoto: '(cible indisponible)',
    arbolGrande: (entradas: number, segundos: number) =>
      `Le dossier du projet n’a pas pu être entièrement vérifié (plus de ${entradas} entrées ou ${segundos} s) : on ne sait pas s’il pointe vers des dossiers extérieurs. Par sécurité, il n’est pas ouvert dans Windows Sandbox.`,
    dondeEsta: 'À l’intérieur, le projet se trouve sur le Bureau, dossier « Proyecto ».',
    red: 'Autoriser l’accès au réseau',
    avisoRed:
      'Avec le réseau, ce que vous exécutez à l’intérieur peut se connecter à internet et à votre réseau local. Activez-le seulement si vous en avez besoin.',
    verConfiguracion: 'Voir la configuration (.wsb)',
    ocultarConfiguracion: 'Masquer la configuration',
    abrir: 'Ouvrir dans la machine de test',
    confirmarTitulo: 'Ouvrir dans la machine de test ?',
    confirmarTexto: (proyecto: string) =>
      `Windows Sandbox s’ouvrira avec le dossier de « ${proyecto} » en lecture seule.`,
    confirmarSinRed: 'Sans accès au réseau.',
    confirmarConRed:
      'AVEC accès au réseau : ce que vous exécutez à l’intérieur pourra se connecter à internet et à votre réseau local.',
    abriendo: 'Ouverture de la machine de test…',
    motivos: {
      'edicion-home':
        'Windows Sandbox n’existe que dans Windows Pro, Enterprise et Education. Votre ordinateur a Windows Famille, où il n’est pas disponible.',
      'no-activada':
        'Windows Sandbox n’est pas activé sur cet ordinateur. Il faut Windows Pro, Enterprise ou Education, la virtualisation activée et la fonctionnalité « Bac à sable Windows » activée dans les fonctionnalités de Windows.',
      'no-windows': 'Sous Linux et macOS, la machine de test utilise QEMU (ou UTM sur Mac).',
    },
  },
  bajoDemanda: {
    etiqueta: 'Démarrage',
    aMano: 'Manuel',
    alAbrirResumen: 'À l’ouverture du projet',
    conApagado: (minutos: number) => `À l’ouverture · s’arrête après ${minutos} min d’inactivité`,
    mostrar: 'Configurer',
    ocultar: 'Masquer',
    alAbrir: 'Démarrer à l’ouverture du projet',
    queConPhp: (rama: string) =>
      `En l’ouvrant depuis WolfCore Dev (Ouvrir, éditeur ou terminal), sa base de données locale, PHP ${rama} et Nginx démarrent s’ils sont arrêtés.`,
    queSinPhp:
      'En l’ouvrant depuis WolfCore Dev (Ouvrir, éditeur ou terminal), sa base de données locale et Nginx démarrent s’ils sont arrêtés.',
    apagarTras: 'Arrêter après',
    minutos: 'Minutes d’inactivité',
    minutosSinUso: 'minutes d’inactivité',
    ayudaApagar:
      'Seul ce qui a démarré ainsi s’arrête, quand aucun site qui l’utilise ne reçoit de requêtes pendant ce temps. Ce que vous démarrez ou arrêtez à la main et les services externes ne sont jamais touchés.',
    guardar: 'Enregistrer le démarrage',
    guardado: 'Démarrage du projet enregistré.',
    encendidos: (nombres: string) => `Démarré pour le projet : ${nombres}`,
    fallo: (nombre: string) => `Impossible de démarrer ${nombre}`,
    notaBases:
      'Une base de données ne s’arrête en outre que si elle n’a aucune connexion ouverte (un processus ou un client SQL la garde allumée).',
    sinRegistro:
      'Ce site utilise son propre vhost ou n’a pas de journal d’accès : impossible de savoir s’il reçoit des requêtes, donc Nginx et PHP démarrent à l’ouverture mais ne s’arrêtent jamais seuls.',
  },
  phpSitio: {
    ramaXdebugTitulo: 'Xdebug de la version',
    ramaXdebugActivo: (rama: string) => `Xdebug est actif sur PHP ${rama} pour tous ses sites.`,
    ramaXdebugApagado: (rama: string) => `Xdebug est désactivé sur PHP ${rama}.`,
    ramaXdebugGestionar: 'Ouvrir le Xdebug de la version',
    ramaXdebugCopiar: 'Copier launch.json',
    etiqueta: 'PHP',
    compartido: (rama: string) => `PHP ${rama} partagé`,
    propio: (rama: string) => `PHP ${rama} propre à ce site`,
    conXdebug: 'Xdebug actif',
    mostrar: 'Réglages PHP',
    ocultar: 'Masquer les réglages PHP',
    cargando: 'Lecture des réglages PHP…',
    apagadoRama: (rama: string) =>
      `PHP ${rama} est éteint : le PHP propre à ce site démarre avec lui.`,
    ajustesTitulo: 'php.ini propre',
    ajustesAyuda: (rama: string) =>
      `Ils s’ajoutent au php.ini de PHP ${rama} pour ce site uniquement. Avec l’un d’eux (ou avec Xdebug), le site utilise son propre PHP de 1 ou 2 processus ; les autres sites ne changent pas.`,
    clave: 'Directive',
    valor: 'Valeur',
    clavePlaceholder: 'memory_limit',
    valorPlaceholder: '512M',
    quitarAjuste: (clave: string) => `Retirer ${clave || 'le réglage'}`,
    agregar: 'Ajouter un réglage',
    guardarAjustes: 'Tester et enregistrer',
    ajustesGuardados: 'Réglages PHP du site appliqués',
    sinAjustes: 'Aucun réglage propre : il utilise le php.ini partagé tel quel.',
    xdebugTitulo: 'Xdebug',
    xdebugInterruptor: (dominio: string) => `Xdebug pour ${dominio}`,
    xdebugAyuda:
      'Il n’est chargé que dans le PHP de ce site, jamais dans le PHP partagé : les autres sites restent aussi rapides.',
    xdebugDescarga:
      'Xdebug n’est pas installé dans cette version de PHP : il sera téléchargé depuis le catalogue (xdebug.org, empreinte SHA-256 vérifiée).',
    modo: 'Modes',
    modos: {
      debug: 'debug (points d’arrêt)',
      develop: 'develop (meilleures erreurs)',
      coverage: 'coverage (couverture)',
      profile: 'profile (profilage)',
      trace: 'trace (traçage)',
    },
    puerto: 'Port de l’éditeur',
    inicio: 'Quand il se connecte',
    inicioTrigger: 'Seulement avec XDEBUG_TRIGGER',
    inicioYes: 'À chaque requête',
    inicioAyuda:
      'Avec « Seulement avec XDEBUG_TRIGGER », le débogage démarre lorsque la requête contient le cookie, le paramètre GET/POST ou l’extension du navigateur (Xdebug Helper).',
    guardarXdebug: 'Enregistrer Xdebug',
    xdebugPuertoEnUso: (puerto: number) =>
      `Le port ${puerto} est déjà utilisé par un PHP ou un autre service de WolfCore Dev : votre éditeur ne pourra pas l’écouter. Choisissez-en un autre (9003 est le port habituel).`,
    xdebugGuardado: 'Xdebug du site appliqué',
    quitarXdebug: 'Retirer Xdebug',
    quitarXdebugTitulo: 'Retirer Xdebug de ce site ?',
    quitarXdebugTexto:
      'Sa configuration est supprimée. Si le site n’a pas d’autres réglages, il revient au PHP partagé. Le launch.json du projet n’est pas touché.',
    xdebugQuitado: 'Xdebug retiré du site',
    ide: 'Éditeur',
    generarLaunch: 'Générer launch.json',
    launchTitulo: '.vscode/launch.json du projet',
    launchNuevo:
      'Le fichier .vscode/launch.json sera créé avec cette configuration (PHP Debug de VS Code, écoute uniquement sur 127.0.0.1).',
    launchFusion:
      'Un launch.json existe déjà : seule la configuration de WolfCore est ajoutée (ou mise à jour) ; les autres et les commentaires sont conservés. Une copie datée est d’abord enregistrée dans le dossier de données de WolfCore Dev.',
    launchSinCambios: 'Le launch.json contient déjà cette configuration.',
    launchEscribir: 'Écrire launch.json',
    launchCreado: 'launch.json créé dans .vscode',
    launchActualizado: (respaldo: string) =>
      `launch.json mis à jour. Copie préalable : ${respaldo}`,
    phpStorm: 'Configuration pour PhpStorm',
    copiarPhpStorm: 'Copier la configuration PhpStorm',
    errorNginx: (salida: string) =>
      `Nginx n’a pas accepté le changement ; l’état précédent a été rétabli. ${salida}`,
  },
  nginxEditor: {
    etiqueta: 'Nginx',
    generadoResumen: 'Vhost généré',
    conReglas: 'avec règles propres',
    manualResumen: 'Vhost écrit à la main (non régénéré)',
    mostrar: 'Modifier le vhost',
    ocultar: 'Masquer le vhost',
    cargando: 'Lecture du vhost…',
    reglasTitulo: 'Règles propres',
    reglasAyuda:
      'Elles vont dans le bloc server de ce site. Avant d’être appliquées, elles sont testées avec nginx -t sur une copie de toute la configuration ; en cas d’échec, tout reste comme avant.',
    reglasEtiqueta: 'Règles Nginx propres',
    reglasPlaceholder: '# Par exemple : client_max_body_size 256m;',
    snippetsTitulo: 'Extraits',
    insertar: (titulo: string) => `Insérer : ${titulo}`,
    snippets: {
      cors: 'CORS',
      'cache-estaticos': 'Cache des fichiers statiques',
      'limite-subida': 'Limite d’envoi',
      spa: 'SPA (index.html)',
      'cabeceras-seguridad': 'En-têtes de sécurité',
      websocket: 'Proxy WebSocket',
      gzip: 'Compression gzip',
      ocultos: 'Interdire les fichiers cachés',
    },
    aplicar: 'Tester et appliquer',
    descartar: 'Abandonner les modifications',
    aplicado: 'Vhost appliqué et Nginx rechargé',
    aplicadoApagado: 'Vhost enregistré ; il sera utilisé au prochain démarrage de Nginx',
    fallo: 'Nginx n’a pas accepté le changement ; le vhost reste comme avant',
    salidaTitulo: 'Sortie de nginx -t',
    desactivado:
      'Nginx n’a pas accepté ce que vous avez écrit pour ce site lors de l’application de la configuration, et cela a été exclu du vhost (il reste enregistré). Corrigez-le et appliquez-le de nouveau pour le réutiliser.',
    avisoDestino: (destino: string, linea: number) =>
      `Ligne ${linea} : le trafic est envoyé vers un autre ordinateur (${destino}). Vérifiez que c’est bien ce que vous voulez.`,
    generadoTitulo: 'Vhost généré (lecture seule)',
    avanzadoTitulo: 'Mode avancé',
    avanzadoInterruptor: 'Écrire le vhost complet à la main',
    avanzadoAyuda:
      'Remplace le vhost généré. WolfCore Dev ne le régénère plus : si le domaine, HTTPS, les ports ou le dossier changent, c’est à vous de l’ajuster. Il ne peut utiliser que les domaines et les ports de ce site.',
    avanzadoActivarTitulo: 'Écrire le vhost à la main ?',
    avanzadoActivarTexto:
      'On part du vhost généré actuel. Tant que ce mode est actif, les changements du site (domaine, HTTPS, PHP…) ne se reflètent pas dans le vhost : c’est à vous de les faire.',
    avanzadoActivar: 'Écrire à la main',
    manualEtiqueta: 'Vhost complet du site',
    aplicarManual: 'Tester et appliquer le vhost',
    volverGenerado: 'Revenir au vhost généré',
    volverGeneradoTitulo: 'Revenir au vhost généré ?',
    volverGeneradoTexto:
      'Le vhost écrit à la main est conservé dans l’historique et WolfCore Dev régénère celui du site (avec ses règles propres).',
    historial: 'Historique',
    historialTitulo: 'Versions précédentes du vhost',
    historialVacio: 'Aucune version précédente pour l’instant.',
    historialAyuda:
      'Les 10 dernières versions sont conservées, avant chaque changement. La restauration passe par le même test nginx -t.',
    modoReglas: 'Généré avec règles',
    modoManual: 'Écrit à la main',
    restaurar: 'Restaurer',
    restaurarTitulo: 'Restaurer cette version ?',
    restaurarTexto: (fecha: string) =>
      `Le vhost revient à son état du ${fecha}. La version actuelle reste dans l’historique.`,
    restaurado: 'Version restaurée',
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'Le processus Reverb de ce projet n’a pas la commande de WolfCore Dev (autre hôte, programme ou port). En l’activant, vous le remplacez par la commande standard, qui n’écoute que sur 127.0.0.1.',
    ayuda: 'WebSockets de Laravel, uniquement sur 127.0.0.1.',
    puerto: (p: number) => 'Port {p}'.replace('{p}', String(p)),
    interruptor: (dominio: string) =>
      'Activer ou désactiver Reverb pour {d}'.replace('{d}', dominio),
    activarTitulo: 'Activer Reverb ?',
    activarTexto: (dominio: string) =>
      '« php artisan reverb:start » sera exécuté dans {d}, en écoutant uniquement sur 127.0.0.1 avec un port libre. Le code du projet s’exécute avec son PHP.'.replace(
        '{d}',
        dominio,
      ),
    desactivarTitulo: 'Désactiver Reverb ?',
    desactivarTexto:
      'Le processus est arrêté et retiré du projet. Les variables REVERB_* du .env ne sont pas modifiées.',
    activar: 'Activer',
    desactivar: 'Désactiver',
    proponer: 'Proposer les variables REVERB_*',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Arrêté',
      iniciando: 'Démarrage',
      encendido: 'En marche',
      error: 'En erreur',
    },
  },
  lan: {
    etiqueta: 'Réseau local',
    interruptor: (dominio: string) => `Partager ${dominio} sur le réseau local`,
    apagadoAyuda: 'Ouvrez ce site depuis votre mobile ou un autre appareil du même réseau.',
    sinNginx: 'Démarrez Nginx pour partager le site sur le réseau local.',
    sinRed: 'Aucun réseau local n’est connecté (Wi-Fi ou Ethernet).',
    activo: 'Visible sur le réseau local',
    abriendo: 'Partage en cours…',
    cerrando: 'Arrêt du partage…',
    abrirUrl: 'Ouvrir sur cet ordinateur',
    copiarUrl: 'Copier l’adresse',
    verQr: 'Afficher le QR',
    qrTitulo: (dominio: string) => `${dominio} sur le réseau local`,
    qrAviso: 'Scannez le QR avec un mobile connecté au même réseau.',
    confirmarTitulo: 'Partager sur le réseau local',
    confirmarTexto: (dominio: string, ip: string) =>
      `${dominio} sera visible pour tout appareil connecté au même réseau que cet ordinateur (${ip}), sans mot de passe. Le partage s’arrête quand vous éteignez l’interrupteur, à la fermeture de WolfCore Dev et à son prochain démarrage.`,
    ipEtiqueta: 'Réseau (IP de cet ordinateur)',
    https: 'Utiliser HTTPS',
    httpsAyuda:
      'Avec HTTPS, le mobile doit faire confiance à l’AC de WolfCore Dev (bouton « Installer l’AC sur le mobile »). Sans HTTPS, le site passe en HTTP.',
    httpsObligatorio: 'Ce site redirige vers HTTPS : il est donc partagé en HTTPS.',
    compartir: 'Partager sur le réseau',
    tituloError: 'Impossible de partager sur le réseau local',
    caBoton: 'Installer l’AC sur le mobile',
    firewallTitulo: 'Ça ne s’ouvre pas sur le mobile ?',
    datosRealesBloqueado: (dominio: string) =>
      `${dominio} contient des données réelles et n’est pas partagé sur le réseau local, même avec confirmation.`,
    redPublica:
      'Ce réseau est marqué comme public dans Windows : le pare-feu bloquera l’entrée et la commande n’ouvre que les réseaux privés. Marquez-le comme privé s’il s’agit de votre réseau de confiance.',
    firewallTexto:
      'WolfCore Dev ne modifie pas le pare-feu. N’acceptez pas l’avertissement de Windows pour tout le programme : utilisez la commande de ce port (sous-réseau local et réseaux privés uniquement) dans PowerShell en administrateur. Sur un réseau public, ça n’ouvrira pas, et une règle de blocage existante est prioritaire sur celle d’autorisation.',
    copiarComando: 'Copier la commande',
  },
  caMovil: {
    titulo: 'Installer l’AC sur le mobile',
    intro:
      'Scannez le QR avec un mobile connecté au même réseau pour télécharger le certificat de l’autorité de WolfCore Dev. Seul ce fichier est servi et le lien se ferme tout seul.',
    abriendo: 'Ouverture du lien…',
    expira: (minutos: number) => `Le lien se ferme tout seul dans ${minutos} min.`,
    expirado: 'Le lien a été fermé.',
    reabrir: 'Rouvrir',
    android: 'Android',
    ios: 'iPhone ou iPad',
    pasosAndroid: [
      'Scannez le QR ou ouvrez l’adresse dans le navigateur du mobile et téléchargez le fichier.',
      'Ouvrez Paramètres > Sécurité et confidentialité > Plus de sécurité > Chiffrement et identifiants > Installer un certificat > Certificat d’AC (les noms varient selon la marque).',
      'Avant de faire confiance, comparez l’empreinte SHA-256 affichée par le mobile à celle de cette boîte de dialogue : si elles diffèrent, ne l’installez pas.',
      'Choisissez le fichier téléchargé et acceptez l’avertissement : c’est normal, Android avertit pour toute AC.',
    ],
    pasosIos: [
      'Ouvrez l’adresse dans Safari et autorisez le téléchargement du profil.',
      'Ouvrez Réglages > Profil téléchargé et comparez l’empreinte SHA-1 du détail à celle de cette boîte de dialogue : si elles diffèrent, ne l’installez pas. Puis installez-le.',
      'Ouvrez Réglages > Général > Informations > Réglages des certificats de confiance et activez la confiance totale pour l’AC de WolfCore Dev.',
    ],
    aviso:
      'Une AC installée fait confiance à tout ce qu’elle signe sur ce mobile : installez-la uniquement sur vos appareils et retirez-la ensuite.',
    firewallAviso: (puerto: number) =>
      'Pour que le mobile atteigne le lien, il faut ouvrir le port ' +
      puerto +
      ' (sous-réseau local et réseaux privés uniquement). N’acceptez pas l’avertissement de Windows pour tout le programme : exécutez cette commande dans PowerShell en administrateur. Sur un réseau public, ça n’ouvrira pas, et une règle de blocage existante est prioritaire.',
    huellas: 'Empreintes du certificat',
    tituloError: 'Impossible d’ouvrir le lien de l’AC',
  },
  dialogoQr: {
    descargar: 'Télécharger le PNG',
    largo: 'Le texte est trop long pour un QR.',
    generando: 'Génération du code QR…',
  },
  ftpSitio: {
    etiqueta: 'FTP',
    interruptor: (dominio: string) => `Accès FTP pour ${dominio}`,
    apagadoAyuda: 'Autorisez l’envoi de fichiers vers le dossier de ce site par FTP.',
    activoAyuda: 'Accès actif.',
    soloLecturaEtiqueta: 'lecture seule',
    mostrarDatos: 'Afficher les données FTP',
    ocultarDatos: 'Masquer les données FTP',
    host: 'Serveur',
    puerto: 'Port',
    usuario: 'Utilisateur',
    clave: 'Mot de passe',
    mostrarClave: 'Afficher le mot de passe',
    ocultarClave: 'Masquer le mot de passe',
    copiarDato: (dato: string) => `Copier ${dato}`,
    cargando: 'Lecture des données FTP…',
    regenerar: 'Régénérer le mot de passe',
    regenerarTitulo: 'Régénérer le mot de passe FTP ?',
    regenerarTexto:
      'Le mot de passe actuel cesse de fonctionner et les connexions ouvertes de ce site sont fermées. Vous devrez le mettre à jour dans votre client FTP.',
    regenerada: 'Mot de passe FTP régénéré',
    soloLectura: 'Lecture seule',
    soloLecturaAyuda: 'On peut télécharger, mais pas envoyer, modifier ni supprimer de fichiers.',
    soloLecturaActivado: 'Le FTP de ce site est désormais en lecture seule',
    soloLecturaDesactivado: 'Le FTP de ce site autorise désormais l’écriture',
    activado: 'Accès FTP activé',
    desactivarTitulo: 'Retirer l’accès FTP de ce site ?',
    desactivarTexto:
      'Le mot de passe est supprimé et les connexions ouvertes sont fermées. Le dossier du site n’est pas touché.',
    desactivar: 'Retirer l’accès',
    desactivado: 'Accès FTP retiré',
    redLocalAviso:
      'Le FTP accepte les connexions du réseau local et envoie le mot de passe et les fichiers sans chiffrement. Ne l’utilisez que sur un réseau de confiance.',
    redLocalHost: 'ou l’IP de cet ordinateur sur votre réseau',
    servidorApagado:
      'Le serveur FTP est éteint : personne ne pourra se connecter tant que vous ne l’aurez pas allumé.',
    encender: 'Allumer le FTP',
    urlEtiqueta: 'Adresse',
    urlAyuda:
      "L'adresse n'inclut pas le mot de passe : il est demandé à la connexion. Si vous préférez FileZilla ou WinSCP, utilisez le serveur, le port, l'utilisateur et le mot de passe ci-dessus (protocole FTP).",
    abrirUrl: "Ouvrir dans l'Explorateur de fichiers",
    copiarUrl: 'Copier l’adresse FTP',
    verQr: 'Afficher le code QR de l’adresse',
    qrTitulo: 'Adresse FTP de ce site',
    qrAviso: 'Le code ne contient que l’adresse, pas le mot de passe.',
    compartirNota:
      'Le FTP ne sert que sur le réseau local : il n’est pas partagé par un tunnel internet, car il envoie le mot de passe et les fichiers sans chiffrement.',
    compartirIr: 'Partager un dossier ou un fichier avec un lien temporaire',
  },
  correo: {
    descripcion:
      "Les capteurs interceptent les courriers envoyés par vos projets pour que vous les examiniez sans qu'ils sortent sur internet. Ils écoutent uniquement sur cet ordinateur (127.0.0.1) et un seul est actif à la fois.",
    seccionCaptadores: 'Capteurs locaux',
    seccionProveedores: 'Fournisseurs SMTP distants',
    proveedores: {
      descripcion:
        'Un vrai fournisseur SMTP envoie réellement le courrier : utilisez-le pour tester l’envoi de votre projet avant de le publier. La clé est stockée chiffrée sur cet ordinateur et n’est jamais affichée.',
      agregar: 'Ajouter un fournisseur',
      vacio:
        'Vous n’avez encore ajouté aucun fournisseur. Choisissez Mailtrap, Resend, Brevo, Mailgun, SendGrid, Postmark, Amazon SES, SMTP2GO ou Gmail, ou saisissez le vôtre.',
      errorLista: 'Impossible de lire la liste des fournisseurs',
      tarjeta: {
        servidor: 'Serveur',
        usuario: 'Identifiant',
        clave: 'Clé',
        sinClave: 'Sans clé',
        claveIlegible: 'Enregistrée (illisible)',
        red: 'Réseau',
        redLocal: 'Serveur de cet ordinateur ou du réseau local (confirmé)',
        editar: 'Modifier',
        borrar: 'Supprimer',
        borrarTitulo: (n: string) => `Supprimer ${n} ?`,
        borrarTexto:
          'Le fournisseur et sa clé enregistrée sont supprimés. Les projets qui l’utilisent reviennent au capteur local, mais leurs .env ne sont pas modifiés : ils gardent les variables MAIL_* de ce fournisseur (et sa clé, si vous l’avez écrite). Réécrivez le bloc courrier dans chaque .env.',
        borrado: (n: string) => `${n} supprimé`,
        usar: 'Utiliser dans un projet',
        destino: 'Adresse de destination du test',
        destinoPlaceholder: 'votre-adresse@exemple.com',
        probar: 'Tester l’envoi',
        probando: 'Envoi…',
        probarAyuda:
          'Envoie un seul vrai courriel à cette adresse, via une connexion chiffrée vérifiée. Au plus un toutes les 15 s.',
        sinClaveParaProbar: 'Enregistrez la clé du fournisseur pour pouvoir tester l’envoi.',
        hostLocal: 'Le nom de ce serveur se résout vers cet ordinateur ou le réseau local.',
        confirmarRed: 'Confirmer le réseau local',
        enviado: (para: string) => `Courriel envoyé à ${para}. Vérifiez votre boîte de réception.`,
        fallos: {
          'correo.auth': 'Le fournisseur a refusé l’identifiant ou la clé.',
          'correo.conexion': 'Connexion impossible : vérifiez l’hôte et le port.',
          'correo.tls':
            'La connexion chiffrée n’est pas valide (certificat, nom ou STARTTLS). Rien n’a été envoyé.',
          'correo.rechazado':
            'Le serveur a refusé le message ou une adresse. Vérifiez l’expéditeur : beaucoup de fournisseurs n’acceptent qu’un expéditeur ou un domaine vérifié.',
          'correo.plazo': 'Le serveur n’a pas répondu à temps (20 s).',
        },
      },
      dialogo: {
        nuevo: 'Ajouter un fournisseur SMTP',
        editar: (n: string) => `Modifier ${n}`,
        preset: 'Fournisseur',
        presetOtro: 'Autre (saisir les données)',
        presetAyuda:
          'L’hôte et le port proviennent de la documentation officielle de chaque fournisseur.',
        documentacion: 'Voir la documentation',
        region: 'Région',
        nombre: 'Nom',
        nombreObligatorio: 'Saisissez un nom.',
        host: 'Serveur (hôte)',
        hostAyuda: 'Seulement le nom ou l’IP, sans smtp:// ni port.',
        hostObligatorio: 'Saisissez le serveur.',
        puerto: 'Port',
        seguridad: 'Chiffrement',
        seguridadAyuda:
          'Une connexion chiffrée avec un certificat valide est toujours exigée : on ne retombe jamais en texte clair.',
        tls: 'TLS direct (port 465)',
        starttls: 'STARTTLS (port 587)',
        usuario: 'Identifiant',
        usuarioObligatorio: 'Saisissez l’identifiant.',
        usuarioFijoAyuda:
          'Ce fournisseur utilise toujours cet identifiant ; la clé est celle de votre compte.',
        clave: 'Clé SMTP',
        claveGuardada: (f: string) => `Enregistrée : ••••${f}`,
        claveNueva: 'Saisissez la clé pour l’enregistrer',
        claveAyuda:
          'Elle est stockée chiffrée sur cet ordinateur et n’est plus jamais affichée. Laissez vide pour la conserver.',
        remitente: 'Expéditeur du test (facultatif)',
        remitenteAyuda:
          'Beaucoup de fournisseurs n’envoient que depuis un expéditeur ou un domaine vérifié. Si vous laissez vide, l’expéditeur est l’adresse de destination elle-même.',
        claveSinEspacios:
          'Collez la clé telle que le fournisseur la donne : les espaces internes sont conservés.',
        borrarClave: 'Supprimer la clé',
        borrarClaveTitulo: (n: string) => `Supprimer la clé de ${n} ?`,
        borrarClaveTexto: 'La clé enregistrée est supprimée. Le fournisseur reste dans la liste.',
        claveBorrada: 'Clé supprimée',
        guardar: 'Enregistrer',
        guardado: (n: string) => `${n} enregistré`,
        redLocalTitulo: 'Serveur sur cet ordinateur ou le réseau local',
        redLocalTexto: (h: string) =>
          `${h} pointe vers cet ordinateur ou le réseau local. WolfCore Dev ne s’y connecte que si vous le confirmez. Est-ce un serveur à vous ?`,
        redLocalConfirmar: 'Oui, c’est le mien',
        cambiaTitulo: 'Envoyer la clé à un autre serveur',
        cambiaTexto: (h: string) =>
          `Le fournisseur a une clé enregistrée et vous avez changé le serveur ou l’identifiant. La clé sera envoyée à ${h}. Continuer ?`,
        cambiaConfirmar: 'Oui, continuer',
      },
      env: {
        titulo: (n: string) => `Utiliser ${n} dans un projet`,
        proyecto: 'Projet',
        sinProyectos: 'Il n’y a pas encore de projets.',
        yaUsaSmtp: 'Ce projet envoie déjà via un fournisseur SMTP.',
        volverCaptador: 'Revenir au capteur local',
        volvio: (n: string) =>
          `${n} renvoie de nouveau vers le capteur local, mais son .env n’a pas été modifié : il garde les variables MAIL_* du fournisseur (et sa clé, si vous l’avez écrite). Réécrivez son bloc courrier.`,
        incluirClave: 'Écrire aussi la clé dans le .env',
        incluirClaveAyuda:
          'Sans cocher, le bloc ne contient pas MAIL_PASSWORD et vous l’ajoutez à la main.',
        sinClaveGuardada: 'Le fournisseur n’a pas de clé enregistrée.',
        vista: 'Modifications du .env (la clé est masquée)',
        textoPlano:
          'La clé sera en texte clair dans le .env du projet. Toute personne ayant accès à ce dossier, ou à son dépôt si vous le publiez, pourra la lire.',
        claveTitulo: 'Écrire la clé dans le .env',
        claveTexto:
          'La clé est enregistrée en texte clair dans le fichier .env du projet. N’utilisez cette option que si le projet n’est pas publié dans un dépôt et que le dossier est uniquement à vous.',
        claveConfirmar: 'Je comprends, inclure la clé',
        agregarGitignore: 'Ajouter .env au .gitignore',
        gitignoreTitulo: 'Modifier le .gitignore',
        gitignoreTexto:
          'La ligne .env est ajoutée au .gitignore du projet (avec une copie préalable).',
        gitignoreConfirmar: 'Ajouter',
        versionadoTitulo: 'Git suit déjà le .env',
        versionadoTexto:
          'Le prochain commit publierait ses valeurs. Retirez-le de l’index avec git rm --cached .env.',
        desconocidoTitulo: 'Impossible de vérifier Git',
        desconocidoTexto: 'Impossible de savoir si Git suit le .env de ce projet.',
        aceptarVersionado: 'Écrire quand même',
        aceptarTitulo: 'Écrire dans un .env suivi',
        aceptarTexto:
          'Si Git suit le .env, ces variables peuvent finir dans le dépôt. Écrire quand même ?',
        aceptarConfirmar: 'Écrire quand même',
        confirmarTitulo: 'Écrire dans le .env',
        confirmarTexto: (ruta: string) =>
          `Une copie de ${ruta} sera enregistrée et les variables MAIL_* seront ajoutées sans la clé.`,
        confirmarTextoClave: (ruta: string) =>
          `Une copie de ${ruta} sera enregistrée et les variables MAIL_* seront ajoutées, avec la clé en texte clair.`,
        confirmar: 'Écrire',
        escribir: 'Écrire dans le .env',
        escrito: (n: string) => `${n} envoie désormais via ce fournisseur`,
      },
    },
    estado: 'État',
    smtp: 'SMTP',
    buzon: 'Boîte web',
    abrirBuzon: 'Ouvrir la boîte',
    noLeidos: 'Non lus',
    noLeidosValor: (n: number) => plural(n, 'courrier non lu', 'courriers non lus'),
    noLeidosError: 'Impossible de lire la boîte',
    actualizar: 'Recompter les courriers',
    actualizaSolo: 'Se met à jour toutes les 15 secondes tant que cet écran est ouvert.',
    env: 'Bloc pour le .env de Laravel',
    envAyuda: (captador: string) =>
      `Collez-le dans le .env de votre projet. Le courrier reste dans ${captador}, sans chiffrement ni utilisateur.`,
    copiarEnv: 'Copier le bloc',
    irAServicios: 'Aller à Services',
    cargando: 'Lecture des capteurs…',
    errorLista: 'Impossible de lire la liste des capteurs',
    captador: {
      opcional: 'Optionnel',
      elegido: 'Reçoit le courrier de vos projets',
      noInstalado: 'Non installé',
      instalar: 'Installer',
      usar: 'Utiliser celui-ci',
      apagar: 'Arrêter',
      iniciando: 'Démarrage…',
      avisoMantenimiento: "Ce capteur n'est presque plus maintenu. Préférez Mailpit ou smtp4dev.",
    },
    notaDescartados:
      "MailHog et MailDev ne sont pas proposés : MailHog ne publie aucune empreinte pour vérifier le téléchargement et MailDev n'existe que sur npm. Rien n'est téléchargé sans empreinte vérifiable.",
    notaHost:
      "Les boîtes web ne répondent que sur 127.0.0.1, mais tant qu'un capteur est actif une page web malveillante pourrait tenter de lire votre boîte (DNS rebinding). smtp4dev et Papercut rejettent les en-têtes Host étrangers ; Mailpit sert sa boîte sous un chemin secret propre à cet ordinateur (WolfCore Dev ouvre cette adresse pour vous) ; Inbucket n'a aucune protection : arrêtez-le quand vous ne l'utilisez pas.",
  },
  ia: {
    plantillas: {
      abrirArchivo: 'Ouvrir un fichier .json…',
      oPegar: "Ou collez le texte d'un fichier exporté :",
      guardadoArchivo: (n: number) => `Modèles enregistrés dans le fichier (${n}), sans clés.`,
      vistaPrevia: (n: number) =>
        n === 1
          ? '1 fournisseur sera ajouté, sans clé :'
          : `${n} fournisseurs seront ajoutés, sans clé :`,
      yaExiste: 'Un fournisseur porte déjà ce nom : donnez-lui-en un autre pour l’importer.',
      nuevoNombre: (nombre: string) => `Nouveau nom pour « ${nombre} »`,
      exportar: 'Exporter les modèles',
      importar: 'Importer des modèles',
      exportado: (n: number) => `Modèles copiés (${n}), sans clés.`,
      titulo: 'Importer des modèles de fournisseur',
      pegar: 'Collez ici le texte exporté',
      revisar: 'Vérifier',
      sinClaves:
        'Les modèles ne contiennent pas de clés : chaque fournisseur demandera la sienne. Si le fichier contient quelque chose de louche (une clé, une adresse peu sûre), il est rejeté en entier.',
      importarN: (n: number) => `Importer ${n}`,
      importado: (n: number) => `${n} importés (sans clé : ajoutez celle de chacun).`,
    },
    guia: {
      titulo: 'Guide rapide : l’IA dans le cloud',
      queEs:
        'Un fournisseur cloud est une entreprise qui exécute des modèles d’IA sur ses serveurs. Vous les utilisez par internet avec votre propre compte, au lieu d’installer le modèle sur cet ordinateur.',
      apiKey:
        'La clé d’API est un long mot de passe que vous donne le fournisseur. WolfCore Dev la conserve chiffrée sur cet ordinateur, ne l’écrit jamais dans des fichiers de configuration et ne la réaffiche plus.',
      plantilla: 'Utiliser ce modèle',
      openrouter:
        'Un seul compte et une seule clé pour de nombreux modèles de différentes entreprises ; certains sont gratuits. Pratique pour en essayer plusieurs.',
      nvidia:
        'Catalogue de build.nvidia.com avec une interface compatible OpenAI (https://integrate.api.nvidia.com/v1). La clé se demande sur ce site.',
      omniroute:
        'Passerelle qui s’exécute sur votre propre ordinateur (paquet npm « omniroute », licence MIT) et répartit vos requêtes entre plusieurs fournisseurs depuis une seule adresse locale : http://127.0.0.1:20128/v1.',
      comprobando: 'Vérification d’OmniRoute…',
      instalado: 'Installé (version {version}).',
      instaladoSinVersion: 'Installé.',
      noInstalado: 'Introuvable. WolfCore Dev peut l’installer pour vous avec cette commande :',
      comprobar: 'Revérifier',
      anadir: 'Ajouter OmniRoute comme fournisseur',
      anadido: 'OmniRoute figure déjà dans votre liste de fournisseurs.',
      anadidoOk:
        'OmniRoute ajouté. Il manque sa clé d’accès : créez-la dans le tableau de bord d’OmniRoute et collez-la en modifiant le fournisseur.',
      cuandoTitulo: 'Lequel me convient ?',
      cuandoOpcion: 'Option',
      cuandoSi: 'Il vous convient si…',
      cuandoLocalNombre: 'Modèles locaux',
      cuandoFilas: {
        gemini:
          'vous voulez commencer gratuitement, sans carte, avec les modèles de Google (AI Studio).',
        groq: 'vous voulez une offre gratuite pour des modèles ouverts comme gpt-oss-120b.',
        openrouter:
          "vous voulez essayer de nombreux modèles d'entreprises différentes avec un seul compte et une seule clé ; ceux marqués «:free» ne coûtent rien.",
        mistral:
          'vous voulez les modèles de Mistral et acceptez de payer : son API n’a plus d’usage gratuit.',
        cerebras:
          'vous voulez essayer un grand modèle ouvert comme gpt-oss-120b avec 5 USD de crédits ; un moyen de paiement est demandé.',
        huggingface:
          "vous utilisez déjà Hugging Face et voulez ses modèles, en payant à l'usage ou avec les crédits mensuels d'un compte PRO.",
        cloudflare:
          'vous voulez un quota quotidien gratuit (10 000 neurones par jour) sans payer au départ.',
        nvidia:
          'vous avez déjà un compte NVIDIA ou voulez ses modèles ; l’accès pour les essais est gratuit.',
        omniroute:
          'vous utilisez plusieurs fournisseurs ou quotas gratuits et voulez une seule adresse locale pour tous.',
        local:
          "vous ne voulez rien envoyer hors de votre ordinateur ou préférez ne pas dépendre d'internet ni de quotas : utilisez Ollama ou LM Studio, dans l'autre onglet.",
      },
      omni: {
        paso1: '1. Installer',
        paso2: '2. Démarrer',
        paso3: '3. Créer une clé dans son tableau de bord',
        paso4: '4. L’ajouter comme fournisseur',
        iniciar: 'Démarrer OmniRoute',
        iniciarAyuda:
          'WolfCore Dev le démarre en arrière-plan uniquement sur 127.0.0.1 (invisible depuis les autres ordinateurs) et l’arrête à la fermeture de l’application.',
        arrancando:
          'Démarrage d’OmniRoute… La première fois, cela peut prendre jusqu’à une minute.',
        detener: 'Arrêter',
        gestionado: 'En cours : démarré par WolfCore Dev sur {host}:{puerto}.',
        ajeno:
          'Quelque chose répond sur {host}:{puerto} et WolfCore Dev ne l’a pas démarré (impossible de l’arrêter d’ici). Si c’est votre OmniRoute, passez à l’étape 3.',
        terminal: 'Ouvrir un terminal avec la commande',
        comandoAyuda:
          'Ou démarrez-le vous-même dans un terminal (le bouton le lie déjà à 127.0.0.1) :',
        errorProceso:
          'OmniRoute s’est arrêté au démarrage. Consultez les dernières lignes de son journal.',
        registro: 'Journal d’OmniRoute (dernières lignes)',
        sinAtar:
          'Impossible de le lier à la fermeture de WolfCore Dev : arrêtez-le avant de quitter.',
        panel: 'Ouvrir le tableau de bord d’OmniRoute',
        panelAyuda:
          'Dans le tableau de bord, allez dans « Endpoints », créez une clé d’API et copiez-la. La première fois, il vous demandera de créer un mot de passe d’accès.',
        clave: 'Clé d’API d’OmniRoute',
        claveAyuda:
          'Obligatoire : collez la clé créée dans le panneau d’OmniRoute. Elle est enregistrée chiffrée sur cet ordinateur, comme les autres clés, et n’est plus jamais affichée.',
        anadirProbar: 'Ajouter et tester la connexion',
        guardarProbar: 'Enregistrer la clé et tester',
        sigueSinResponder: 'Vérifié : ne répond toujours pas sur {host}:{puerto}.',
        responde: 'Vérifié : quelque chose répond sur {host}:{puerto}.',
        claveAuto:
          'Laissez-la vide pour utiliser la clé générée par WolfCore Dev, ou collez-en une autre créée dans le panneau. Elle est enregistrée chiffrée et n’est plus jamais affichée.',
        claveWolf:
          'WolfCore Dev l’a démarré avec une clé obligatoire : il a généré sa propre clé, l’enregistre chiffrée sur cet ordinateur et la configure seul dans le fournisseur. Inutile d’en créer une autre dans le panneau.',
        ajenoSinControl:
          'Il fonctionne hors du contrôle de WolfCore ; s’il n’exige pas de clé, n’importe quel programme de votre ordinateur peut l’utiliser.',
      },
      documentacion: 'Documentation',
    },
    descripcion:
      'Fournisseurs d’IA dans le cloud. Les clés sont enregistrées chiffrées sur cet ordinateur et ne sont jamais affichées.',
    nube: {
      titulo: 'IA dans le cloud',
      agregar: 'Ajouter un fournisseur personnel',
      agregarAyuda:
        "Enregistre un service d'IA dans le cloud avec votre propre clé. Les guides ci-dessus ouvrent ce même formulaire déjà rempli ; utilisez ce bouton pour un service qui n'y figure pas.",
      vacio:
        'Vous n’avez encore ajouté aucun fournisseur. Ajoutez OpenAI, Anthropic, Gemini, Hermes (Nous) ou un fournisseur compatible OpenAI.',
      errorLista: 'Impossible de lire la liste des fournisseurs',
    },
    local: { titulo: 'IA locale' },
    pestanas: {
      etiqueta: 'Sections IA',
      agentes: 'Agents',
      nube: 'Cloud',
      local: 'Modèles locaux',
    },
    tipos: {
      ollama: 'Ollama',
      hermes: 'Hermes (Nous Research)',
      gemini: 'Google Gemini',
      openai: 'OpenAI',
      anthropic: 'Anthropic Claude',
      compatible: 'Compatible OpenAI',
    } as Record<string, string>,
    tarjeta: {
      clave: 'Clé',
      sinClave: 'Sans clé',
      claveIlegible: 'Enregistrée (illisible)',
      url: 'URL de base',
      modeloPorDefecto: 'Modèle par défaut',
      ninguno: 'Aucun',
      probarConexion: 'Tester la connexion',
      probarConexionAyuda: 'Liste les modèles du fournisseur. Ne consomme pas de jetons.',
      probando: 'Test en cours…',
      conectado: (ms: number, n: number) => `Connecté · ${ms} ms · ${n} modèles`,
      verModelos: (n: number) => `Voir les ${n} modèles`,
      soloGratuitos: 'Gratuits uniquement',
      fallo: 'Connexion impossible',
      probarMensaje: 'Tester un message',
      probarMensajeAyuda:
        'Envoie un court message fixe pour vérifier que le modèle répond. Consomme quelques jetons.',
      elegirModelo: 'Modèle pour le message',
      sinModelo: 'Testez la connexion ou définissez un modèle par défaut pour en choisir un.',
      enviando: 'Envoi…',
      respuesta: (ms: number) => `Réponse en ${ms} ms`,
      tokens: (entrada: number, salida: number) =>
        `${entrada} jetons en entrée, ${salida} en sortie`,
      usar: 'Utiliser dans un projet',
      editar: 'Modifier',
      borrar: 'Supprimer',
      acciones: (nombre: string) => `Actions de ${nombre}`,
    },
    costo: {
      titulo: 'Tester un message',
      texto: (modelo: string, proveedor: string) =>
        `Un court message fixe sera envoyé au modèle ${modelo} de ${proveedor}. Cela consomme des jetons de votre compte : la réponse est coupée à 16 jetons et coûte généralement une fraction de centime.`,
      enviar: 'Envoyer le message',
    },
    dialogo: {
      nombreObligatorio: 'Saisissez un nom pour le fournisseur.',
      urlInvalida:
        'L’adresse doit commencer par https://. Seul http://127.0.0.1 (votre propre ordinateur) peut être non chiffré, sans utilisateur, espaces ni paramètres.',
      claveLarga:
        'La clé est trop longue (512 caractères au maximum) : vérifiez que vous n’avez collé que la clé.',
      claveMalFormada:
        'La clé ne peut contenir ni espaces, ni sauts de ligne, ni lettres accentuées.',
      avanzado: 'Avancé',
      nuevo: 'Ajouter un fournisseur d’IA',
      editar: (nombre: string) => `Modifier ${nombre}`,
      tipo: 'Type',
      preset: 'Fournisseur compatible',
      presetAyuda: 'Remplit le nom et l’URL ; vous pouvez les modifier.',
      presetOtro: 'Autre',
      documentacion: 'Voir la documentation',
      nombre: 'Nom',
      urlBase: 'Adresse du service (laissez vide pour utiliser l’officielle)',
      urlAyuda:
        'Uniquement https://, ou http:// vers votre propre ordinateur (127.0.0.1). Vide, l’adresse officielle du fournisseur est utilisée.',
      urlObligatoria: 'Saisissez l’URL de base du fournisseur compatible.',
      modelo: 'Modèle (facultatif)',
      modeloAyuda: 'Vide, le modèle par défaut du fournisseur est utilisé.',
      clave: 'Clé d’API',
      claveNueva: 'Collez la clé',
      claveGuardada: (final: string) =>
        `Une clé est enregistrée (${final}). N’en saisissez une autre que pour la remplacer.`,
      claveAyuda:
        'Elle est enregistrée chiffrée sur cet ordinateur et n’est plus jamais affichée. Seuls les 4 derniers caractères sont visibles.',
      claveOpcional: 'Facultative pour les serveurs locaux (LM Studio).',
      borrarClave: 'Supprimer la clé',
      guardar: 'Enregistrer',
      guardado: (nombre: string) => `${nombre} enregistré`,
      urlCambiaTitulo: 'La clé sera envoyée à une autre URL',
      urlCambiaTexto: (url: string) =>
        `Ce fournisseur a une clé enregistrée. Désormais, elle sera envoyée à ${url}. Ne confirmez que si vous faites confiance à ce serveur.`,
      urlCambiaConfirmar: 'Envoyer la clé à la nouvelle URL',
    },
    borrar: {
      claveTitulo: (nombre: string) => `Supprimer la clé de ${nombre} ?`,
      claveTexto:
        'La clé est supprimée de cet ordinateur. Les .env où vous l’avez écrite ne sont pas touchés : changez-la aussi là-bas si vous la révoquez.',
      proveedorTitulo: (nombre: string) => `Supprimer ${nombre} ?`,
      proveedorTexto:
        'Le fournisseur et sa clé enregistrée sont supprimés. Les .env de vos projets ne sont pas touchés.',
      respaldos: (n: number) =>
        n === 1
          ? 'Supprimer aussi les copies du .env d’1 projet qui contiennent cette clé en clair'
          : `Supprimer aussi les copies du .env de ${n} projets qui contiennent cette clé en clair`,
      respaldosAyuda:
        'WolfCore Dev conserve des copies du .env avant de l’écrire, en dehors des projets. Leur suppression est irréversible.',
      claveBorrada: 'Clé supprimée',
      proveedorBorrado: (nombre: string) => `${nombre} supprimé`,
      respaldosBorrados: (n: number) => `Les copies du .env de ${n} projet(s) ont été supprimées`,
    },
    env: {
      titulo: (nombre: string) => `Utiliser ${nombre} dans un projet`,
      proyecto: 'Projet',
      sinProyectos: 'Aucun projet monté.',
      modelo: 'Modèle (AI_MODEL)',
      modeloAyuda: 'Facultatif. Choisissez-en un dans la liste ou saisissez-le.',
      vista: 'Bloc qui sera écrit dans le .env (la clé est affichée masquée)',
      cargando: 'Préparation de l’aperçu…',
      textoPlano:
        'La clé sera en clair dans le .env du projet. Toute personne ayant accès à ce dossier pourra la lire.',
      copiaPrevia:
        'Le .env actuel est copié auparavant, en dehors du projet (dans le dossier de données de WolfCore Dev).',
      sinClave:
        'Ce fournisseur a besoin d’une clé : enregistrez-la avant de l’utiliser dans un projet.',
      gitignoreFalta: 'Le .gitignore du projet n’ignore pas le .env.',
      gitignoreNoExiste: 'Le projet n’a pas de .gitignore.',
      gitignoreOk: 'Le .gitignore ignore déjà le .env.',
      agregarGitignore: 'Ajouter .env au .gitignore',
      gitignoreTitulo: 'Modifier le .gitignore',
      gitignoreTexto:
        'La ligne .env sera ajoutée au .gitignore du projet (ou le fichier sera créé), avec une copie préalable.',
      gitignoreConfirmar: 'Ajouter au .gitignore',
      versionadoTitulo: 'Git suit déjà le .env de ce projet',
      versionadoTexto:
        'Même s’il est dans .gitignore, le prochain commit enverrait la clé. Avant de l’écrire, retirez-le de l’index et faites un commit :',
      desconocidoTitulo: 'Impossible de vérifier si git suit le .env',
      desconocidoTexto:
        'Git n’a pas répondu (il n’est pas installé ou le dossier n’est pas de confiance). Si le .env est déjà dans le dépôt, le prochain commit enverrait la clé. Vérifiez-le avec :',
      aceptarVersionado: 'Je comprends le risque : écrire la clé quand même',
      aceptarTitulo: 'Écrire même si git peut envoyer la clé',
      aceptarTexto:
        'Si le .env est dans le dépôt, la clé se retrouvera dans le prochain commit et dans l’historique. Ne le faites que si vous avez déjà exécuté git rm --cached .env ou si le dépôt n’est qu’à vous.',
      aceptarConfirmar: 'J’accepte le risque',
      conflictoTitulo: 'Le .env définit déjà ces variables avec une autre valeur',
      reemplazar: (claves: string) => `Remplacer ${claves}`,
      reemplazarTitulo: 'Remplacer des variables du .env',
      reemplazarTexto: (claves: string) =>
        `Les lignes de ${claves} que le .env contenait déjà seront retirées et celles du bloc de WolfCore Dev resteront. Le .env précédent est copié auparavant.`,
      reemplazarConfirmar: 'Remplacer',
      escribir: 'Écrire dans le .env',
      confirmarTitulo: 'Écrire la clé en clair',
      confirmarTexto: (carpeta: string) =>
        `La clé sera écrite sans chiffrement dans ${carpeta}. Ne partagez pas ce fichier et ne l’envoyez pas dans un dépôt.`,
      confirmar: 'Écrire la clé',
      escrito: (proyecto: string) => `Bloc d’IA écrit dans le .env de ${proyecto}`,
      copiarComando: 'Copier la commande',
    },
  },
  iaProyecto: {
    hostPrivado:
      "L'URL de base pointe vers un ordinateur de votre réseau local ou une adresse de lien local : votre clé serait envoyée à cet ordinateur. Confirmez qu'il est à vous et de confiance.",
    pestanas: {
      uso: 'Utilisation',
      combos: 'Combos',
      reglas: 'Règles',
    },
    reglas: {
      editarAyuda:
        'Ici vous pouvez modifier le reste du fichier. Le bloc de WolfCore Dev (entre ses marques) ne peut pas être modifié : il reste tel quel. Les changements sont affichés et une copie datée est conservée avant d’écrire.',
      estadoExiste: (kb: string) => `Existe · ${kb}`,
      estadoNuevo: 'N’existe pas : il sera créé à l’enregistrement',
      guardarCambios: 'Enregistrer les modifications',
      editorEtiqueta: 'Contenu du fichier',
      titulo: "Règles d'IA pour un projet",
      proyecto: 'Projet',
      archivo: 'Fichier',
      vistaPrevia: "Voir l'aperçu",
      cambios: 'Modifications',
      acciones: {
        borrar: 'Le fichier sera supprimé : il ne contenait que les règles de WolfCore Dev.',
        crear: 'Le fichier sera créé avec le bloc.',
        agregar: 'Le bloc sera ajouté à la fin.',
        reemplazar: 'Le bloc existant sera actualisé.',
        quitar: 'Le bloc sera retiré.',
        sin_cambios: "Il n'y a rien à modifier.",
      },
      copia: "Avant d'écrire, une copie datée du fichier actuel est enregistrée.",
      escribir: 'Écrire dans le projet',
      quitar: 'Retirer du projet',
      confirmarEscribir: (archivo: string) => `Écrire les règles dans ${archivo} ?`,
      confirmarQuitar: (archivo: string) => `Retirer le bloc de WolfCore Dev de ${archivo} ?`,
      hecho: (archivo: string) => `${archivo} mis à jour.`,
      hechoCopia: 'Une copie du fichier précédent a été enregistrée.',
      sinProyectos: "Il n'y a pas encore de projets.",
    },
    combos: {
      salud: {
        sinDatos: 'Non mesuré',
        sano: 'Répond bien',
        lento: 'Lent',
        falla: 'En échec',
        medir: 'Mesurer',
        ayuda:
          'Mesuré avec la liste des modèles (rien de vous n’est envoyé) et avec les tests des combos ; valable pour cette session seulement.',
      },
      titulo: "Combos d'IA",
      intro:
        "Un combo regroupe un fournisseur, un modèle et un agent, avec des fournisseurs de secours au cas où le principal échoue. Il s'applique d'un coup au .env d'un projet. Les clés ne sont ni enregistrées dans le combo ni écrites dans le .env : elles restent dans le coffre chiffré.",
      nuevo: 'Nouveau combo',
      vacio: "Il n'y a pas encore de combos.",
      sinProveedores: "Ajoutez d'abord un fournisseur dans l'onglet Cloud.",
      sinModelo: 'modèle du fournisseur',
      sinAgente: 'sans agent',
      proveedorBorrado: 'Fournisseur supprimé',
      respaldosEtiqueta: 'Secours',
      editar: 'Modifier',
      borrar: 'Supprimer',
      aplicar: 'Appliquer à un projet',
      probar: 'Tester la chaîne',
      form: {
        estrategias: {
          prioridad: 'Priorité',
          rapida: 'Plus rapide',
          rotacion: 'Rotation',
        },
        estrategia: 'Stratégie',
        estrategiaAyuda:
          'Priorité : dans l’ordre donné. Plus rapide : commence par celui qui a répondu le plus vite (mesuré avec « Mesurer » et les tests). Rotation : commence par un autre à chaque fois.',
        plazo: 'Attendre chaque fournisseur (secondes)',
        plazoAyuda:
          'Si un fournisseur se bloque et ne répond pas dans ce délai, on passe au suivant (de 3 à 60).',
        tituloNuevo: 'Nouveau combo',
        tituloEditar: 'Modifier le combo',
        nombre: 'Nom',
        proveedor: 'Fournisseur',
        modelo: 'Modèle',
        modeloAyuda: 'Vide : le modèle du fournisseur est utilisé.',
        agente: 'Agent',
        respaldos: 'Fournisseurs de secours',
        respaldosAyuda:
          "Ils sont essayés dans l'ordre si le précédent échoue (quota, solde, délai ou erreur). Un seul essai par fournisseur.",
      },
      borrarTitulo: (nombre: string) => `Supprimer le combo « ${nombre} » ?`,
      borrarTexto: 'Seul le combo est supprimé ; les fournisseurs et leurs clés ne changent pas.',
      aplicarDialogo: {
        quitaClave:
          "Le bloc d'IA actuel du .env contient une clé écrite avec « Utiliser dans un projet ». Appliquer le combo la retire du .env (elle reste dans la copie datée).",
        quitarClave: 'Retirer la clé du .env',
        titulo: (nombre: string) => `Appliquer « ${nombre} »`,
        proyecto: 'Projet',
        bloque: 'Bloc qui sera écrit dans le .env',
        existeEnv: 'Le .env existe déjà : une copie datée sera enregistrée.',
        sinEnv: 'Le .env sera créé.',
        conflictos: (claves: string) => `Le .env définit déjà ${claves} avec une autre valeur.`,
        reemplazar: 'Remplacer ces variables',
        avisoClave: (proveedor: string) =>
          `Ce bloc n'écrit pas la clé de ${proveedor}. Si votre projet en a besoin, utilisez « Utiliser dans un projet » dans l'onglet Cloud, qui demande votre confirmation.`,
        escribir: 'Écrire dans le .env',
        hecho: '.env mis à jour.',
        hechoCopia: 'Une copie du .env précédent a été enregistrée.',
      },
      prueba: {
        titulo: 'Message de test',
        texto:
          "Un message de test très court sera envoyé par la chaîne de fournisseurs et consomme des jetons de votre compte. Rien de votre projet n'est envoyé.",
        enviar: 'Envoyer',
        respondio: (nombre: string) => `${nombre} a répondu.`,
        respondioRespaldo: (nombre: string) => `Un fournisseur de secours a répondu : ${nombre}.`,
        fallo: "Aucun fournisseur n'a répondu.",
        intentos: {
          ok: 'a répondu',
          limite: 'quota épuisé',
          sin_saldo: 'solde épuisé',
          plazo: "n'a pas répondu à temps",
          sin_red: 'pas de connexion',
          error: 'erreur du serveur',
          sin_clave: 'aucune clé enregistrée',
          sin_modelo: 'aucun modèle',
          tope: 'limite de temps atteinte',
        },
      },
    },
  },
  iaLocal: {
    descripcion:
      'Modèles de langage qui tournent sur votre ordinateur avec Ollama. Utilisez-les depuis vos projets sans envoyer de données sur Internet.',
    sinInstalarTitulo: 'Ollama n’est pas installé',
    sinInstalar:
      'Installez-le depuis Services pour télécharger et utiliser des modèles sur votre ordinateur.',
    irAServicios: 'Aller à Services',
    externo:
      'Cet Ollama est géré par un autre programme (il fonctionne en dehors de WolfCore Dev) : ses modèles sont affichés, testés et utilisés ici, mais ni téléchargés ni supprimés. Pour que WolfCore Dev le gère, installez Ollama depuis Services.',
    apagadoTitulo: 'Ollama est éteint',
    apagado: 'Allumez-le pour voir, télécharger et tester des modèles.',
    iniciando: 'Ollama est en cours de démarrage…',
    errorTitulo: 'Ollama n’a pas pu s’allumer',
    encender: 'Allumer Ollama',
    verServicios: 'Voir dans Services',
    modelos: 'Modèles installés',
    sinModelos: 'Aucun modèle pour l’instant. Téléchargez-en un plus bas.',
    errorModelos: 'Impossible de lire la liste des modèles',
    recargar: 'Recharger la liste',
    total: (n: number) => plural(n, 'modèle', 'modèles'),
    espacio: 'Espace utilisé',
    espacioAyuda: 'Ce que tous les modèles occupent dans le dossier de données.',
    probarDe: (modelo: string) => `Tester ${modelo}`,
    borrarDe: (modelo: string) => `Supprimer ${modelo}`,
    borrarTitulo: (modelo: string) => `Supprimer le modèle ${modelo} ?`,
    borrarTexto: (tamano: string) =>
      `${tamano} d’espace disque seront libérés. Pour le réutiliser, vous devrez le télécharger de nouveau.`,
    borrado: (modelo: string) => `Modèle ${modelo} supprimé`,
    compat: {
      capacidades: {
        vision: 'Vision',
        herramientas: 'Outils',
        razonamiento: 'Raisonnement',
        codigo: 'Code',
        embeddings: 'Embeddings',
        contextoLargo: 'Contexte long',
        aviso:
          'Les capacités viennent d’une table de modèles connus ; un modèle absent de la table n’en affiche aucune.',
      },
      etiquetas: {
        recomendado: 'Recommandé',
        liviano: 'Léger',
        equilibrado: 'Équilibré',
        pesado: 'Lourd',
        dificil: 'Difficile sur cet ordinateur',
      },
      sugerenciaVram:
        'Pour votre ordinateur : modèles jusqu’à ≈{b}B, qui tiennent dans la mémoire de la carte graphique.',
      sugerenciaRam: 'Pour votre ordinateur : modèles jusqu’à ≈{b}B, qui s’exécutent dans la RAM.',
      sugerenciaPequena: 'Pour votre ordinateur : seulement de très petits modèles (moins de 1B).',
      sugerenciaDesconocida:
        'Le matériel de votre ordinateur n’a pas pu être lu : aucune recommandation.',
      aviso: 'Ce n’est qu’une indication : vous pouvez télécharger n’importe quel modèle.',
      comprobando: 'Vérification de votre ordinateur…',
      niveles: {
        recomendado: 'Recommandé',
        lento: 'Peut être lent',
        'no-cabe': 'Ne tient pas',
        desconocido: 'Sans données',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Tient largement dans la mémoire de la carte graphique (nécessite ≈{necesario} sur {disponible}).',
        'justo-vram':
          'Tient dans la carte graphique, mais de justesse (nécessite ≈{necesario} sur {disponible}).',
        'solo-ram':
          'Ne tient pas dans la carte graphique et s’exécutera dans la RAM (nécessite ≈{necesario} sur {disponible} utilisables) : plus lent.',
        'cabe-ram':
          'Tient largement dans la RAM (nécessite ≈{necesario} sur {disponible} utilisables).',
        'ram-justo':
          'Tient dans la RAM, mais de justesse (nécessite ≈{necesario} sur {disponible} utilisables) : peut être lent.',
        'cpu-limite':
          'Tient dans la RAM avec de la marge (nécessite ≈{necesario} sur {disponible} utilisables), mais sans carte graphique utile le processeur le calcule lentement : peut être lent.',
        'sin-memoria':
          'Nécessite ≈{necesario} de mémoire et votre ordinateur dispose de ≈{disponible}.',
        'sin-disco':
          'Il n’y a pas assez d’espace disque libre pour le télécharger ({disponible} restants).',
        'tamano-desconocido':
          'La taille du modèle n’a pas pu être consultée (pas de connexion au registre d’Ollama).',
        'equipo-desconocido': 'La mémoire de votre ordinateur n’a pas pu être lue.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Modèles correspondants',
      sinCoincidencias:
        'Aucun modèle connu ne correspond : vous pouvez saisir le nom exact de ollama.com/library.',
      titulo: 'Télécharger un modèle',
      campo: 'Nom du modèle',
      placeholder: 'llama3.2, qwen2.5-coder:7b…',
      ayuda:
        'Saisissez le nom utilisé par Ollama (ollama.com/library) ou choisissez une suggestion.',
      boton: 'Télécharger',
      invalido: 'Utilisez des lettres, des chiffres et . _ : / - (par exemple llama3.2)',
      yaInstalado: 'Ce modèle est déjà installé',
      enCurso: 'Ce modèle est déjà en cours de téléchargement',
      confirmarTitulo: (modelo: string) => `Télécharger ${modelo} ?`,
      confirmarTexto:
        'Vous pouvez annuler le téléchargement à tout moment ; ce qui a déjà été téléchargé est supprimé.',
      tamano: (t: string) => `Taille du téléchargement : ${t}.`,
      tamanoDesconocido:
        'Impossible de consulter la taille (pas de connexion au registre d’Ollama). Les modèles pèsent en général de 1 à plus de 40 Go.',
      libre: (l: string) => `Espace libre sur le disque des modèles : ${l}.`,
      libreDesconocido: 'Impossible de mesurer l’espace libre du disque.',
      sinEspacio: (t: string, l: string) =>
        `Espace insuffisant : le modèle pèse ${t} et il reste ${l} de libre. Libérez de l’espace ou choisissez un modèle plus petit.`,
      confirmar: 'Télécharger',
    },
    progreso: {
      quedan: (t: string) => `reste ${t}`,
      resumenTiempos: (
        total: string,
        manifiesto: string,
        descarga: string,
        verificacion: string,
        guardado: string,
      ) =>
        `Durée ${total} : manifeste ${manifiesto}, téléchargement ${descarga}, vérification ${verificacion}, enregistrement ${guardado}.`,
      fases: {
        preparando: 'Préparation…',
        descargando: 'Téléchargement',
        verificando: 'Vérification',
        guardando: 'Enregistrement',
        listo: 'Terminé',
      } as Record<string, string>,
      de: (hecho: string, total: string) => `${hecho} sur ${total}`,
      cancelarDe: (modelo: string) => `Annuler le téléchargement de ${modelo}`,
      cancelando: 'Annulation…',
      listo: (modelo: string) => `${modelo} téléchargé`,
      cancelado: (modelo: string) => `Téléchargement de ${modelo} annulé`,
      error: (modelo: string) => `Impossible de télécharger ${modelo}`,
      descartar: 'Ignorer',
      descartarDe: (modelo: string) => `Ignorer l’avis de ${modelo}`,
    },
    prueba: {
      titulo: 'Tester un modèle',
      modelo: 'Modèle',
      elegir: 'Choisissez un modèle',
      prompt: 'Message',
      placeholder: 'Saisissez une courte question et appuyez sur Entrée',
      enviar: 'Envoyer',
      respuesta: 'Réponse',
      pensando:
        'Le modèle est en train de répondre… la première fois, cela peut prendre du temps pendant son chargement.',
      vacia: '(Le modèle n’a renvoyé aucun texte.)',
      sinModelos: 'Téléchargez un modèle pour le tester.',
    },
    conexion: {
      titulo: 'Connexion depuis vos projets',
      base: 'URL de base d’Ollama',
      openai: 'Endpoint compatible OpenAI',
      env: 'Bloc pour le fichier .env',
      envAyuda:
        'Utile pour Laravel ou pour un bot avec FastAPI. WolfCore Dev n’écrit pas dans vos projets.',
      copiarEnv: 'Copier le bloc',
      copiarDato: (dato: string) => `Copier ${dato}`,
    },
  },
  proyectos: {
    titulo: 'Projets',
    descripcion:
      'Chaque projet est un dossier avec son site .test, sa recette d’installation et ses processus.',
    agregar: 'Utiliser un dossier ou dépôt existant',
    vacioTitulo: 'Aucun projet pour l’instant',
    vacio:
      'Créez un projet de zéro (Laravel, WordPress, site statique…) ou utilisez un dossier ou un dépôt que vous avez déjà. WolfCore Dev détecte le type et le prépare pas à pas.',
    pasos: {
      porTipo: {
        'copiar-proyecto': 'Copier le code du projet d’origine',
        'composer-install': 'Installer les dépendances PHP (composer install)',
        'env-crear': 'Créer le fichier .env',
        'key-generate': 'Générer la clé de l’application',
        'bd-crear': 'Créer la base de données',
        'bd-restaurar': 'Restaurer une sauvegarde',
        migrar: 'Migrer la base de données',
        'storage-link': 'Lier le stockage (storage:link)',
        'npm-ci': 'Installer les dépendances Node (npm ci)',
        'npm-build': 'Compiler les ressources (npm run build)',
        'python-venv': 'Créer l’environnement virtuel (.venv)',
        'pip-install': 'Installer les dépendances Python (pip)',
        'pgvector-activar': 'Activer pgvector sur la base',
        'sitio-crear': 'Créer le site',
        comando: 'Commande du projet',
      } as Record<string, string>,
      sitioCrear: (dominio: string) => (dominio ? `Créer le site ${dominio}` : 'Créer le site'),
      bdRestaurar: (archivo: string | null) =>
        archivo ? `Restaurer la sauvegarde ${archivo}` : 'Restaurer une sauvegarde',
      migrar: 'Migrer la base de données',
      migrarSemilla: 'Migrer la base de données et charger des données de test (--seed)',
      comando: (linea: string) => (linea ? `Exécuter : ${linea}` : 'Commande du projet'),
    },
    estadoPaso: {
      pendiente: 'En attente',
      corriendo: 'En cours',
      listo: 'Terminé',
      error: 'Erreur',
      omitido: 'Ignoré',
    } as Record<string, string>,
    estadoReceta: {
      inactiva: 'Non préparé',
      corriendo: 'Préparation…',
      lista: 'Préparé',
      error: 'Une étape a échoué',
      cancelada: 'Préparation annulée',
      incompleta: 'Préparation incomplète',
    } as Record<string, string>,
    agregarDialogo: {
      titulo: 'Utiliser un dossier ou dépôt existant',
      pestanas: { github: 'GitHub', url: 'URL Git', carpeta: 'Dossier' },
      destino: 'Dossier de destination',
      destinoAyuda: (base: string) =>
        `Il est cloné dans ${base}. Pour un autre emplacement, utilisez "Choisir un dossier…".`,
      nombreCarpeta: 'Nom du dossier',
      nombrePlaceholder: 'mon-projet',
      elegirDestino: 'Choisir un dossier…',
      destinoPorDefecto: 'Utiliser le dossier des projets',
      clonar: 'Cloner',
      clonando: 'Clonage…',
      clonado: 'Dépôt cloné',
      errorClonar: 'Impossible de cloner le dépôt',
      sinCancelar:
        'Le clonage ne peut pas être interrompu d’ici : attendez qu’il se termine (cela peut prendre plusieurs minutes).',
      sinGit:
        'Git n’est pas installé. Installez-le avec le bouton (winget, pour votre utilisateur seulement) : il est détecté sans fermer cette boîte de dialogue.',
    },
    github: {
      comprobando: 'Vérification de la connexion à GitHub…',
      estadoGh: (usuario?: string) =>
        usuario ? `Connecté avec GitHub CLI en tant que ${usuario}` : 'Connecté avec GitHub CLI',
      estadoToken: 'Connecté avec un jeton personnel',
      estadoNinguna: 'Pas de connexion à GitHub',
      ayudaNinguna:
        'Connectez-vous avec GitHub CLI (recommandé) ou utilisez un jeton personnel à granularité fine avec la permission de lecture du contenu.',
      instalarGh: 'Installer GitHub CLI',
      instalandoGh: 'Installation de GitHub CLI…',
      ghInstalado: 'GitHub CLI installé. Connectez-vous maintenant.',
      iniciarSesion: 'Se connecter',
      sesionAbierta:
        'Une fenêtre de connexion s’est ouverte. Quand vous avez terminé, appuyez sur "Vérifier à nouveau".',
      comprobar: 'Vérifier à nouveau',
      usarToken: 'Utiliser un jeton',
      token: 'Jeton personnel GitHub',
      tokenPlaceholder: 'github_pat_…',
      tokenAyuda:
        'Il est enregistré chiffré sur cet ordinateur et n’est plus jamais affiché ni écrit dans les projets.',
      guardarToken: 'Enregistrer le jeton',
      tokenGuardado: 'Jeton enregistré',
      quitarToken: 'Retirer le jeton',
      tokenQuitado: 'Jeton retiré',
      buscar: 'Rechercher des dépôts',
      cargando: 'Chargement des dépôts…',
      sinRepos: 'Aucun dépôt trouvé.',
      cargarMas: 'Charger plus',
      privado: 'Privé',
      yaClonado: 'Déjà cloné',
      yaClonadoAyuda: 'Un projet existe déjà avec ce dépôt ou dans son dossier de destination.',
      actualizado: (fecha: string) => `Mis à jour ${fecha}`,
      elegir: 'Choisir',
      errorRepos: 'Impossible de lire la liste des dépôts',
    },
    url: {
      etiqueta: 'URL du dépôt',
      placeholder: 'https://github.com/utilisateur/projet.git',
      ayuda:
        'https://…, git@hôte:chemin ou utilisateur/projet (GitHub). Sans utilisateur ni mot de passe dans l’URL.',
      invalida: 'Utilisez https://…, git@hôte:chemin ou utilisateur/projet',
    },
    carpeta: {
      titulo: 'Projet déjà présent sur l’ordinateur',
      texto: 'Choisissez le dossier : le type de projet est détecté et sa recette est proposée.',
      elegir: 'Choisir un dossier',
      manual: 'Ajouter sans recette (configuration manuelle)',
      yaEsProyecto: (nombre: string) => `Ce dossier est déjà le projet ${nombre}.`,
      vigilarTitulo: 'Votre dossier de projets',
      vigilarTexto:
        'Choisissez le dossier où vous rangez vos projets, par exemple C:\\Projets. WolfCore Dev vous prévient quand un nouveau apparaît et y clone aussi les dépôts.',
      vigilando: (carpeta: string) => `Surveillance de ${carpeta}`,
      sinVigilar: 'Aucun dossier n’est surveillé.',
      vigilar: 'Choisir le dossier',
      cambiarVigilada: 'Changer',
      dejarDeVigilar: 'Arrêter la surveillance',
    },
    asistente: {
      titulo: (nombre: string) => `Préparer ${nombre}`,
      cargando: 'Analyse du projet…',
      origenYml: 'La recette provient du wolfcore.yml du dépôt.',
      origenDefecto: 'Recette proposée selon le type de projet.',
      deteccion: 'Ce qui a été détecté',
      deteccionAyuda: 'Corrigez-le si quelque chose ne correspond pas au projet.',
      tipo: 'Type',
      php: 'PHP',
      phpNinguno: 'Aucune version installée',
      node: 'Node',
      python: 'Python',
      java: 'Java',
      dotnet: '.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
      zig: 'Zig',
      kotlin: 'Kotlin',
      dart: 'Dart',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
      versionAuto: 'Celle détectée',
      servicios: 'Services',
      serviciosNinguno: 'Aucun',
      nombresServicio: {
        mysql: 'MySQL',
        mariadb: 'MariaDB',
        postgresql: 'PostgreSQL',
        mongodb: 'MongoDB',
        redis: 'Redis',
        mailpit: 'Mailpit',
      } as Record<string, string>,
      detectado: (v: string) => `Détecté : ${v}`,
      nodeInstalar: 'Node n’est pas installé : installez-le dans Services.',
      pythonInstalar: 'Python n’est pas installé : installez-le dans Services.',
      lenguajeInstalar: (nombre: string) =>
        `${nombre} n’est pas installé : installez-le dans Services.`,
      dominio: 'Domaine',
      puertoProxy: 'Port local',
      puertoPlaceholder: '8000',
      puertoAyuda:
        'Le port sur lequel votre application écoute (par ex. celui de « npm run dev » ou Vite : 8000, 5173…) ; le site y redirige les requêtes.',
      receta: 'Étapes',
      recetaAyuda:
        'Elles s’exécutent dans l’ordre. Désactivez celles dont vous ne voulez pas ; les facultatives peuvent être déplacées.',
      subir: 'Monter',
      bajar: 'Descendre',
      fijo: 'Cette étape est nécessaire',
      restaurar: 'Restaurer une sauvegarde…',
      cambiarRespaldo: 'Changer de sauvegarde',
      quitarRespaldo: 'Retirer la sauvegarde',
      sobrescribir: 'Écraser la base si elle contient déjà des tables',
      semilla: 'Charger des données de test (--seed)',
      sinMotor:
        'Pas de base de données : choisissez un moteur dans Services pour la créer ou restaurer une sauvegarde.',
      confio: p12Fr.confianza.casilla,
      confioAyuda:
        'Les étapes exécutent des programmes du projet (composer, npm, pip, migrations) sur votre ordinateur. Ne cochez que si vous connaissez le code.',
      montar: 'Monter le projet',
      montando: 'Montage du projet…',
      reintentar: 'Réessayer',
      omitir: 'Ignorer',
      cancelar: 'Annuler',
      cancelando: 'Annulation…',
      cerrar: 'Fermer',
      cerrarCorriendo: 'Masquer (continue en arrière-plan)',
      abrirSitio: 'Ouvrir le site',
      verRegistro: 'Voir le journal',
      ocultarRegistro: 'Masquer le journal',
      listo: 'Le projet est prêt.',
      fallo: (paso: string) =>
        `Échec : ${paso}. Réessayez, ignorez-la ou annulez ; rien n’a été défait.`,
      cancelada:
        'La préparation a été annulée. Vous pouvez la reprendre depuis la carte du projet.',
      incompleta: 'Des étapes restent à exécuter.',
      errorCrear: 'Impossible de créer le projet',
      errorReceta: 'Impossible de lire la recette',
      recetaCambio:
        'La recette du projet (wolfcore.yml) a changé depuis que vous lui avez fait confiance. Réessayer utilise la recette enregistrée la dernière fois.',
      recargar: 'Examiner la nouvelle recette',
      seguirGuardada: 'Continuer avec celle enregistrée',
      soloLectura:
        'Le type, PHP, le domaine, les versions et le port sont ceux du projet : modifiez-les avec Modifier.',
    },
    tarjeta: {
      receta: 'Préparation',
      reinstalar: 'Réinstaller les dépendances',
      reinstalarTitulo: (nombre: string) => `Exécuter la recette de ${nombre} ?`,
      reinstalarTexto:
        'Les étapes de la dernière préparation (celles que vous avez vérifiées dans l’assistant) sont répétées :',
      noRestaura: 'n’est pas restauré de nouveau',
      recetaCambio:
        'La recette du projet (wolfcore.yml) a changé depuis que vous lui avez fait confiance. Réinstaller répète celle enregistrée ; utilisez "Examiner la recette" pour voir la nouvelle.',
      revisarReceta: 'Examiner la recette',
      preparar: 'Préparer…',
      ejecutar: 'Exécuter',
      verPreparacion: 'Voir la préparation',
      sinConfianza: p12Fr.confianza.asistente,
      runtimes: 'Avis de versions',
      verRegistros: 'Voir les journaux',
      verEnBases: 'Voir dans Bases de données',
      conectarRedis: 'Connecter à Redis',
      redisYaConectado: (url: string) => `Le .env utilise déjà ${url}.`,
      redisDistintaTitulo: 'REDIS_URL a déjà une autre valeur',
      redisDistintaTexto: (url: string) =>
        `Elle sera remplacée sur sa propre ligne par ${url}. Vous verrez d’abord l’aperçu, et une copie du .env sera enregistrée.`,
      redisDistintaConfirmar: 'Voir la modification',
      abrirAgente: 'Ouvrir un agent d’IA',
      vscode: 'Éditeur',
      vscodeAyuda: 'Ouvrir le dossier du projet dans l’éditeur par défaut',
      vscodeError: 'Impossible d’ouvrir l’éditeur',
      baseDatos: 'Base de données',
      baseDatosAyuda: (base: string) =>
        `Ouvrir la base « ${base} » déjà connectée (Adminer ou phpMyAdmin)`,
      baseDatosSinDetectar: 'Ouvrir la base de données du projet (Adminer ou phpMyAdmin)',
      sinBase: 'Le .env du projet ne déclare pas de base MySQL, MariaDB ou PostgreSQL.',
      adminerNoListo: 'Adminer n’est pas prêt',
      entradaAutomatica: 'S’ouvre déjà connecté, sans saisir le mot de passe.',
      elegirBd: 'Choisir Adminer ou phpMyAdmin',
      opcionAdminer: 'Adminer',
      opcionPhpMyAdmin: 'phpMyAdmin',
      opcionPhpMyAdminSoloMysql: 'phpMyAdmin (MySQL et MariaDB seulement)',
      abrirBaseAdminer: (base: string) => `Ouvrir « ${base} » dans Adminer`,
      opcionPgAdmin: 'Ouvrir dans pgAdmin',
      phpMyAdminNoListo: 'phpMyAdmin n’est pas prêt',
      entroComoAdmin: (usuario: string) =>
        `Connecté en tant que ${usuario}, l’administrateur du serveur, car ce projet n’utilise pas d’utilisateur propre. Dans le gestionnaire de .env, « Utiliser un utilisateur dédié » en crée un limité à sa base.`,
      entroComoAdminSinClave: (usuario: string) =>
        `Connecté en tant que ${usuario}, l’administrateur du serveur : le mot de passe de l’utilisateur propre de ce projet n’est pas enregistré sur cet ordinateur. Dans le gestionnaire de .env, « Utiliser un utilisateur dédié » en génère un nouveau.`,
      abrirSitio: 'Ouvrir le site dans le navigateur',
      github: 'Dépôt',
      abrirRemoto: (url: string) => `Ouvrir ${url}`,
      confiado: 'De confiance',
      confiadoAyuda: 'Ses étapes d’installation peuvent être exécutées.',
    },
    git: {
      rama: (rama: string) => rama,
      sinRama: 'HEAD détaché',
      cambios: (n: number) =>
        plural(n, 'modification non enregistrée', 'modifications non enregistrées'),
      limpio: 'Aucune modification',
      atras: (n: number) => `${n} à récupérer`,
      adelante: (n: number) => `${n} à envoyer`,
      traer: 'Récupérer les changements',
      traerAyuda:
        'git pull sans fusion : en cas de modifications locales ou de branches divergentes, il ne touche à rien.',
      alDia: 'Déjà à jour.',
      actualizado: 'Changements récupérés',
      sugeridosTitulo: 'Changements récupérés',
      sugeridosTexto: 'Selon ce qui a changé, il est conseillé d’exécuter ces étapes :',
      sugeridosNinguno: 'Aucune étape à exécuter.',
      migracionesNuevas: (n: number) => plural(n, 'nouvelle migration', 'nouvelles migrations'),
      ejecutarSugeridos: 'Exécuter les étapes',
      corridaTitulo: 'Étapes après la récupération des changements',
      corridaAyuda: 'Ne modifie pas la recette enregistrée du projet.',
      ahoraNo: 'Pas maintenant',
      errorEstado: 'Impossible de lire l’état de Git',
      commitIa: {
        boton: 'Suggérer un commit',
        ayuda:
          'Propose avec l’IA un message pour ce qui est préparé (git add) et fait le commit si vous l’acceptez.',
        titulo: 'Commit avec un message suggéré',
        con: 'Rédiger avec',
        grupoProveedores: 'Fournisseurs',
        grupoLocales: 'Modèles locaux',
        grupoAsistentes: 'Assistants sur abonnement',
        modelo: 'Modèle',
        sinProveedores:
          'Rien ne permet encore de proposer un message. Configurez un fournisseur d’IA (écran IA), installez un modèle dans Ollama ou LM Studio, ou installez Claude Code, Codex, Gemini CLI ou Qwen Code.',
        privacidad:
          'Le diff de ce qui est préparé est envoyé au fournisseur, sans .env, clés, certificats, fichiers d’identifiants ni binaires, et au maximum 20 000 caractères. Consomme peu de jetons.',
        privacidadLocal:
          'Le modèle est sur cet ordinateur : le diff n’en sort pas. Les fichiers .env, clés, certificats, fichiers d’identifiants et binaires sont exclus, et 20 000 caractères au maximum sont transmis.',
        privacidadAsistente:
          'L’assistant envoie le diff à son service avec le compte auquel vous êtes connecté, et cela compte dans votre forfait. Il part sans .env, clés, certificats, fichiers d’identifiants ni binaires, et 20 000 caractères au maximum.',
        sugerir: 'Suggérer un message',
        mensaje: 'Message (vous pouvez le modifier)',
        commit: 'Faire le commit',
        commitAyuda:
          'Uniquement ce qui est préparé (git add) : n’ajoute pas de fichiers et ne fait pas de push.',
        hecho: 'Commit effectué avec ce qui était préparé.',
      },
    },
    procesos: {
      titulo: 'Processus',
      /** Mensaje del supervisor de un proceso sin reinicio que salió con código 0. */
      terminado: 'Terminé sans erreur',
      ninguno: 'Aucun processus. Ajoutez npm run dev, queue:work, uvicorn…',
      agregar: 'Ajouter un processus',
      editar: 'Modifier le processus',
      nuevo: 'Nouveau processus',
      interruptor: (nombre: string) => `Allumer ou éteindre ${nombre}`,
      proxy: 'Proxy',
      proxyAyuda: 'Nginx envoie le site vers ce processus.',
      puerto: (p: number) => `:${p}`,
      reinicios: (n: number) => plural(n, 'redémarrage', 'redémarrages'),
      verLog: 'Voir le journal',
      ocultarLog: 'Masquer le journal',
      logVacio: 'Pas encore de sortie.',
      abrirCarpetaLog: 'Ouvrir le dossier du journal',
      quitar: 'Retirer le processus',
      quitarTitulo: (nombre: string) => `Retirer le processus ${nombre} ?`,
      quitarTexto: 'S’il est en cours d’exécution, il est arrêté.',
      nombre: 'Nom',
      nombrePlaceholder: 'Vite',
      comando: 'Commande',
      comandoPlaceholder: 'npm run dev',
      comandoAyuda:
        'Programme et arguments, sans shell. Utilisez des guillemets pour les arguments avec espaces.',
      cwd: 'Dossier',
      cwdPlaceholder: 'racine',
      cwdAyuda: 'racine ou un sous-dossier du projet (par exemple frontend).',
      puertoCampo: 'Port',
      puertoNinguno: 'Aucun',
      puertoAyuda: 'Informatif uniquement, sauf si le processus est la cible du proxy.',
      autoIniciar: 'Allumer au démarrage de WolfCore Dev',
      reiniciar: 'Redémarrer en cas de plantage',
      esProxy: 'Cible du proxy Nginx',
      requiereReinicio:
        'Le processus est en cours d’exécution : les changements de commande, de dossier ou de port s’appliquent à son redémarrage.',
      reinicieAhora:
        'Enregistré. Éteignez et rallumez le processus pour appliquer les changements.',
      resuelto:
        'Ce qui manquait au démarrage est maintenant installé : redémarrez le processus pour l’utiliser.',
      reiniciarAhora: 'Redémarrer',
      guardado: 'Processus enregistré',
      errores: {
        comando: 'Saisissez la commande',
        puerto: 'Le port doit être compris entre 1 et 65535',
        proxySinPuerto: 'La cible du proxy a besoin d’un port',
        cwd: 'Utilisez racine ou un sous-dossier du projet',
        repetido: 'Un processus porte déjà ce nom',
      },
      estados: {
        encendido: 'Allumé',
        apagado: 'Éteint',
        iniciando: 'Démarrage…',
        error: 'Erreur',
        externo: 'Externe',
      } as Record<string, string>,
    },
    registros: {
      titulo: (nombre: string) => `Journaux de ${nombre}`,
      fuente: 'Source',
      ninguna: 'Ce projet n’a pas encore de journaux.',
      vacio: 'Le journal est vide.',
      actualizar: 'Actualiser',
      abrirCarpeta: 'Ouvrir le dossier',
    },
    sugerencias: {
      titulo: (n: number) =>
        n === 1
          ? 'Un nouveau dossier ressemble à un projet'
          : `${n} nouveaux dossiers ressemblent à des projets`,
      montar: 'Préparer',
      ignorar: 'Ignorer',
      tipo: (tipo: string) => tipo,
    },
  },
  inicioExtra: {
    correo: 'Courriers non lus',
    correoApagado: 'Mailpit éteint',
    correoSinInstalar: 'Mailpit non installé',
    modelos: 'Modèles d’IA',
    iaApagada: 'Ollama éteint',
    iaSinInstalar: 'Ollama non installé',
    iaExterno: 'Ollama externe',
    sinLeer: 'Lecture impossible',
    sinDato: '—',
  },
  /* ───────────── Panneau de performances, visionneuse de journaux et MCP (Task 13) ───────────── */
  unidades: {
    bytes: ['o', 'Ko', 'Mo', 'Go', 'To'],
    porSegundo: '/s',
    porcentaje: ' %',
    segundos: 's',
    minutos: 'min',
    horas: 'h',
    dias: 'j',
    /** Worker N d’un service (p. ex. PHP 8.4 #2). */
    trabajador: (n: string) => `#${n}`,
  },
  panel: {
    actividadDisco: {
      titulo: 'Disque',
      unidad: 'Lecteur',
      activo: 'Actif',
      ayudaActivo: 'Temps actif : part du temps pendant laquelle le lecteur lisait ou écrivait.',
      lectura: 'Lecture',
      escritura: 'Écriture',
      tipo: 'Type',
      tipoAyuda:
        'Type de lecteur et mode de connexion. Windows n’indique pas le format (M.2 ou 2,5") ; un SSD NVMe est presque toujours au format M.2.',
      noDisponible: "L'activité du disque n'est pas disponible sur ce système.",
      graficaActivo: (unidad: string, valor: string) =>
        `Graphique du temps actif du disque ${unidad} sur les 5 dernières minutes ; actuellement ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `Graphique de lecture et d'écriture du disque ${unidad} sur les 5 dernières minutes ; lecture ${lectura}, écriture ${escritura}`,
    },
    titulo: 'Performances',
    ventana: '5 dernières minutes',
    pausado: 'En pause tant que la fenêtre est masquée',
    esperando: 'En attente du premier échantillon…',
    errorMuestreo: (detalle: string) =>
      `Impossible de demander l’échantillonnage des performances : ${detalle}`,
    cpu: 'CPU',
    ram: 'Mémoire',
    disco: 'Disque de données',
    red: 'Réseau',
    deTotal: (usado: string, total: string) => `${usado} sur ${total}`,
    libre: (libre: string) => `${libre} libres`,
    ipLocal: 'IP locale',
    ipLocalAyuda: (nombre: string) =>
      `Adresse de cet ordinateur sur votre réseau local, via la connexion « ${nombre} ».`,
    bajada: 'Réception',
    subida: 'Envoi',
    noDisponible: 'non disponible',
    velocidad: 'Vitesse',
    velocidadAyuda: 'Vitesse actuelle du processeur, comme dans le Gestionnaire des tâches.',
    nucleosHilos: 'Cœurs · threads',
    encendido: 'Allumé depuis',
    encendidoAyuda: 'Temps écoulé depuis l’allumage ou le redémarrage de l’ordinateur.',
    enUso: 'Utilisée',
    disponible: 'Disponible',
    disponibleAyuda: 'Mémoire que les programmes peuvent utiliser maintenant.',
    total: 'Total',
    graficaCpu: (valor: string) =>
      `Graphique du CPU des 5 dernières minutes ; actuellement ${valor}`,
    graficaRam: (valor: string) =>
      `Graphique de la mémoire des 5 dernières minutes ; actuellement ${valor}`,
    graficaRed: (bajada: string, subida: string) =>
      `Graphique du réseau des 5 dernières minutes ; réception ${bajada}, envoi ${subida}`,
    insignias: { memoriaAlta: 'Mémoire élevée' },
    discos: {
      salud: 'Santé du disque',
      titulo: 'Espace disque',
      leyendo: 'Lecture des disques…',
      sistema: 'Système',
      datos: 'Données de WolfCore',
      ambos: 'Système et données de WolfCore',
      libre: (unidad: string, libre: string, pct: number) => `${unidad} ${libre} libres (${pct} %)`,
      poco: 'Peu d’espace libre',
      casiLleno: 'Presque plus d’espace',
      liberar: 'Libérer de l’espace',
      versiones: 'Nettoyer les versions inutilisées',
      temporales: 'Nettoyer les fichiers temporaires et caches de WolfCore',
      ocupaMas: 'Voir ce qui occupe le plus de place',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} est déjà ouvert en dehors de WolfCore Dev (${programa}). Vous pouvez l’utiliser tel quel ou le fermer pour que WolfCore Dev le gère.`,
      titulo: 'Alertes',
      conflicto: (servicio: string, puerto: number, programa: string, pid: number) =>
        `Le port ${puerto} de ${servicio} est utilisé par un autre programme : ${programa} (PID ${pid}).`,
      ramAlta: (porcentaje: number) =>
        `La mémoire de l’ordinateur est à ${porcentaje} %. Éteignez ce que vous n’utilisez pas pour que tout réponde mieux.`,
      huerfanoSinOrigen: (pid: number, puertos: number[]) =>
        `Un php-cgi (PID ${pid}) qui n’est pas de cette session écoute sur ${puertos.join(', ')} ; impossible de savoir à quel programme il appartient.`,
      huerfanoAnterior: (nombre: string, pid: number, puertos: number[]) =>
        `${nombre} (PID ${pid}) provient d’une session précédente de WolfCore Dev et écoute toujours sur ${puertos.join(', ')}.`,
      huerfanoAdmin: (nombre: string, pid: number, puertos: number[]) =>
        `Processus d’une session précédente de WolfCore Dev, ouvert avec des droits d’administrateur : ${nombre} (PID ${pid}) écoute sur ${puertos.join(', ')}.`,
      huerfanoOtraCuenta: (nombre: string, pid: number, puertos: number[]) =>
        `Processus d’une session précédente de WolfCore Dev, ouvert avec un autre compte Windows : ${nombre} (PID ${pid}) écoute sur ${puertos.join(', ')}.`,
      huerfanoAjeno: (nombre: string, pid: number, puertos: number[]) =>
        `${nombre} (PID ${pid}) appartient à un autre programme et écoute sur ${puertos.join(', ')}.`,
      ocupado: (servicio: string, puerto: number) => `Le port ${puerto} de ${servicio} est occupé.`,
      denegadoTitulo: 'Accès refusé',
      denegadoTexto: (nombre: string, pid: number) =>
        `WolfCore Dev ne peut pas terminer ${nombre} (PID ${pid}) avec ses droits habituels : il a été ouvert avec des droits d’administrateur ou avec un autre compte Windows.`,
      denegadoAdmin:
        'C’est un serveur de WolfCore Dev : vous pouvez donc le terminer avec des droits d’administrateur. Windows vous demandera de confirmer et seul ce processus sera fermé, après avoir vérifié à nouveau qu’il s’agit bien du même.',
      denegadoAlternativas:
        'Vous pouvez aussi redémarrer l’ordinateur, ou ouvrir le Gestionnaire des tâches en tant qu’administrateur, aller dans Détails et terminer ce PID.',
      finalizarAdmin: 'Terminer avec des droits d’administrateur',
      finalizadoAdmin: (nombre: string) => `${nombre} terminé avec des droits d’administrateur`,
      grupo: (n: number) => `Problèmes détectés (${n})`,
      verTodos: (n: number) => `Voir les ${n}`,
      verMenos: 'Voir moins',
      masAcciones: 'Plus d’actions',
      finalizar: 'Terminer le processus',
      finalizarTitulo: 'Terminer ce processus ?',
      finalizarTexto: (nombre: string, pid: number) =>
        `${nombre} (PID ${pid}) sera fermé sans enregistrer ce qu’il a d’ouvert. Ne l’utilisez que si vous savez que ce programme est inutile.`,
      finalizado: (nombre: string) => `${nombre} terminé`,
      verPuertos: 'Voir les ports',
      errorPuertos: 'Impossible de vérifier quels programmes utilisent les ports.',
    },
    procesos: {
      titulo: 'Services et processus',
      vacio: 'Aucun service ni processus de projet en cours.',
      nombre: 'Nom',
      cpu: 'CPU',
      ram: 'RAM',
      pid: 'PID',
      puerto: 'Port',
      encendido: 'Allumé',
      acciones: 'Actions',
      resto: 'Autres services',
      detener: 'Arrêter',
      registros: 'Voir les journaux',
      servicio: 'Service',
      proyecto: 'Projet',
      procesoDe: (proyecto: string, proceso: string) => `${proyecto} : ${proceso}`,
    },
  },
  registros: {
    titulo: 'Journaux',
    descripcion:
      'Suivez en direct les journaux de Nginx, de PHP, des services, des sites, des processus de projet et des tunnels.',
    fuente: 'Source',
    elegirFuente: 'Choisissez un journal',
    sinFuentes:
      'Aucun journal pour l’instant. Ils apparaissent lorsqu’un service, un site ou un processus écrit le premier.',
    buscar: 'Filtrer par texte',
    niveles: { error: 'Erreurs', warning: 'Avertissements', info: 'Informations' } as Record<
      string,
      string
    >,
    pausar: 'Pause',
    reanudar: 'Reprendre',
    pausadoNuevas: (n: number) =>
      n === 1 ? '1 nouvelle ligne en pause' : `${n} nouvelles lignes en pause`,
    copiar: 'Copier le visible',
    copiadas: (n: number) => (n === 1 ? '1 ligne copiée' : `${n} lignes copiées`),
    limpiar: 'Effacer',
    abrirCarpeta: 'Ouvrir le dossier',
    alFinal: 'Suivre la fin',
    mostrarMas: 'Afficher plus',
    ocultas: (n: number) =>
      n === 1 ? '1 ligne précédente non affichée' : `${n} lignes précédentes non affichées`,
    vacio: 'Pas encore de lignes. Les nouvelles apparaissent ici dès qu’elles sont écrites.',
    sinCoincidencias: 'Aucune ligne ne correspond au filtre.',
    cuenta: (visibles: number, total: number) =>
      visibles === total ? `${total} lignes` : `${visibles} sur ${total} lignes`,
    descartadas: (n: number) =>
      `(les 5000 dernières sont conservées ; ${n} plus anciennes écartées)`,
    grupos: {
      nginx: 'Nginx',
      php: 'PHP',
      servicio: 'Services',
      sitio: 'Sites',
      laravel: 'Laravel',
      proyecto: 'Processus de projet',
      tunel: 'Tunnels',
      ci3: 'CodeIgniter 3',
    },
    fuentes: {
      nginxAcceso: 'Nginx (accès)',
      nginxError: 'Nginx (erreurs)',
      php: (version: string) => `PHP ${version}`,
      servicio: (nombre: string) => nombre,
      sitioAcceso: (dominio: string) => `${dominio} (accès)`,
      sitioError: (dominio: string) => `${dominio} (erreurs)`,
      tunel: (sitio: string) => `Tunnel de ${sitio}`,
      tunelSalida: (sitio: string) => `Tunnel de ${sitio} (sortie)`,
      laravel: (sitio: string) => `${sitio} : laravel.log`,
      ci3: (sitio: string) => `${sitio} : CodeIgniter`,
      proceso: (sitio: string, proceso: string) => `${sitio} : ${proceso}`,
    },
  },
  cli: {
    avisoTerminalNueva:
      'Ouvrez un nouveau terminal pour voir le changement : les terminaux déjà ouverts ne le voient pas.',
    enPathSinCliente: 'Dans le PATH, mais la commande manque',
    reparar: 'Réparer',
    repararTitulo: 'Réparer la commande wolf ?',
    repararTexto:
      'wolf est dans le PATH mais ses fichiers sont incomplets. Ils seront copiés de nouveau dans le dossier de données et le serveur local démarrera, comme à l’ajout.',
    titulo: 'Terminal : commande wolf',
    descripcion:
      'Pilotez WolfCore Dev depuis PowerShell, cmd ou Git Bash : wolf status, wolf use php@8.4, wolf share, wolf logs. Cela ne fonctionne que si l’application est ouverte.',
    activo: 'Disponible dans le PATH',
    enPathSinServidor: 'Dans le PATH, serveur arrêté',
    inactivo: 'Pas dans le PATH',
    agregarBoton: 'Ajouter wolf au PATH',
    quitarBoton: 'Retirer wolf du PATH',
    agregarTitulo: 'Ajouter wolf au PATH de l’utilisateur ?',
    agregarTexto:
      'La commande wolf sera copiée dans le dossier de données de WolfCore Dev, ce dossier sera ajouté au PATH de votre utilisateur (une copie du PATH d’origine est conservée) et un serveur local démarrera sur 127.0.0.1, qui ne répond qu’à wolf avec une clé qui change à chaque démarrage. Publier un site sur internet ou changer le PHP de tous les terminaux est toujours confirmé aussi dans la fenêtre de l’application. Vous pouvez le retirer à tout moment.',
    agregar: 'Ajouter',
    quitarTitulo: 'Retirer wolf du PATH ?',
    quitarTexto:
      'Le dossier de wolf sera retiré du PATH de votre utilisateur, le serveur local sera arrêté et la commande copiée sera supprimée. Les terminaux déjà ouverts ne changent pas.',
    quitar: 'Retirer',
    listoTitulo: 'Commande wolf mise à jour',
    ayuda:
      'Ouvrez un nouveau terminal après l’avoir ajouté. Le serveur n’écoute que sur 127.0.0.1.',
    aislado: 'Avec un dossier de données de test (WOLFCORE_DATOS), le PATH n’est pas modifié.',
    errorCargar: (detalle: string) => `Impossible de lire l’état de wolf : ${detalle}`,
  },
  mcp: {
    titulo: 'Serveur MCP',
    descripcion:
      'Permet à Claude Code et à d’autres assistants de piloter vos sites, services et bases depuis cet ordinateur. Il n’écoute que sur 127.0.0.1 et exige un jeton.',
    estado: 'État',
    activo: 'Actif',
    inactivo: 'Arrêté',
    activar: 'Activer',
    detener: 'Arrêter',
    activado: 'Serveur MCP actif',
    detenido: 'Serveur MCP arrêté',
    direccion: 'Adresse',
    puerto: 'Port',
    puertoAyuda: 'Entre 1024 et 65535. S’il est actif, il redémarre sur le nouveau port.',
    puertoRango: 'Utilisez un nombre entre 1024 et 65535',
    puertoGuardado: (p: number) => `Le serveur MCP utilisera le port ${p}`,
    copiarConfig: 'Copier la configuration pour Claude Code',
    copiarConfigAyuda:
      'Copie dans le presse-papiers la configuration avec le jeton. Collez-la dans Claude Code ; le jeton n’est pas affiché ici.',
    configCopiada: 'Configuration copiée dans le presse-papiers',
    regenerar: 'Régénérer le jeton',
    regenerarTitulo: 'Régénérer le jeton du serveur MCP ?',
    regenerarTexto:
      'Le jeton actuel cesse d’être valide immédiatement : les assistants connectés devront utiliser la nouvelle configuration.',
    regenerado: 'Jeton régénéré. Copiez de nouveau la configuration.',
    errorCargar: (detalle: string) => `Impossible de lire l’état du serveur MCP : ${detalle}`,
    confirmacion: {
      titulo: 'Un assistant demande une confirmation',
      herramienta: 'Outil',
      pendientes: (actual: number, total: number) => `${actual} sur ${total}`,
      aprobar: 'Approuver',
      rechazar: 'Refuser',
      aprobada: 'Action approuvée',
      rechazada: 'Action refusée',
      vencida: 'La demande n’était plus en attente.',
      descartadas: (n: number) =>
        n === 1
          ? 'et 1 autre qui n’a pas tenu (elle expirera toute seule)'
          : `et ${n} autres qui n’ont pas tenu (elles expireront toutes seules)`,
      falloRespuesta: (detalle: string) =>
        `Impossible d’envoyer la réponse ; la demande reste en attente. ${detalle}`,
      si: 'Oui',
      no: 'Non',
      campos: {
        motor: 'Moteur',
        base: 'Base de données',
        archivo: 'Fichier',
        sobrescribir: 'Écraser',
        pid: 'PID',
        nombre: 'Processus',
        proyecto: 'Projet',
        pasos: 'Étapes',
        cantidad: 'Dumps',
      } as Record<string, string>,
    },
  },
  captura: {
    copiarTexto: 'Copier le texte de la capture (image en texte, sur cet ordinateur)',
    textoCopiado: (n: number) => `Texte copié (${n} caractères)`,
    textoSinMotor: 'La lecture d’images n’est pas disponible.',
    textoSinIdioma:
      'Installez une langue dans Outils › Image en texte pour pouvoir lire le texte de la capture.',
    textoVacio: 'Aucun texte n’a été trouvé dans la capture.',
    errorTexto: 'Impossible de lire le texte de la capture.',
    grabacion: {
      errores: {
        permiso:
          'Le système n’a pas autorisé l’enregistrement. Accordez l’autorisation d’enregistrement d’écran (ou de microphone) et réessayez.',
        sin_fuente:
          'L’écran ou la fenêtre choisi n’existe plus. Actualisez la liste et choisissez-en un autre.',
        codec: 'Cet ordinateur ne peut pas encoder de vidéo WebM.',
        escritura: 'Impossible d’écrire l’enregistrement sur le disque. Vérifiez l’espace libre.',
        otro: 'L’enregistrement s’est arrêté à cause d’une erreur. Ce qui avait été enregistré a été conservé si possible.',
      },
      calidades: {
        baja: 'Basse',
        media: 'Moyenne',
        alta: 'Haute',
      },
      ayuda:
        'Enregistrez tout l’écran, une fenêtre ou une zone dans une vidéo WebM ou MP4. Tout se passe sur cet ordinateur : rien n’est envoyé à un service. Rien n’est enregistré sans votre confirmation.',
      noDisponible: 'Cet ordinateur ne permet pas d’enregistrer l’écran pour le moment.',
      queGrabar: 'Que enregistrer',
      pantalla: 'Écran entier',
      ventana: 'Une fenêtre',
      area: 'Une zone',
      actualizarLista: 'Actualiser la liste',
      sinPantallas: 'Aucun écran trouvé.',
      sinVentanas: 'Aucune fenêtre ouverte à enregistrer.',
      elegirArea: 'Choisir la zone…',
      otraArea: 'Choisir une autre zone…',
      areaAyuda: 'Faites glisser sur l’écran pour marquer le rectangle à enregistrer.',
      areaElegida: (ancho: number, alto: number) => `Zone choisie : ${ancho}×${alto} px`,
      opciones: 'Options',
      audioSistema: 'Audio du système',
      audioSoloWindows: 'L’audio du système ne peut être enregistré que sous Windows.',
      microfono: 'Microphone',
      microfonoDispositivo: 'Périphérique microphone',
      microfonoPredeterminado: 'Par défaut du système',
      buscarMicrofonos: 'Chercher les microphones',
      microfonoAyuda:
        'La recherche utilise le microphone un instant pour lire leurs noms ; rien n’est enregistré.',
      fps: 'Images par seconde',
      calidad: 'Qualité',
      cuentaAtras: 'Compte à rebours de 3 secondes',
      excluirWolf: 'Masquer WolfCore de l’enregistrement',
      excluirAyuda:
        'Les fenêtres de WolfCore (et l’indicateur flottant) n’apparaîtront pas dans la vidéo. Vous les voyez toujours.',
      atajoDetener: 'Raccourci pour arrêter',
      pulseAtajo: 'Appuyez sur les touches…',
      cambiar: 'Modifier',
      atajoAyuda:
        'Le raccourci n’est enregistré que pendant l’enregistrement ; il est libéré à la fin.',
      topeDuracion: 'Durée maximale',
      minutos: 'min',
      topeTamano: 'Taille maximale',
      privacidad:
        'Tout ce qui apparaît sur l’écran choisi sera enregistré, y compris mots de passe, messages et notifications. Fermez ce que vous ne voulez pas montrer avant de commencer.',
      iniciar: 'Démarrer l’enregistrement…',
      formatoNota:
        'Il est enregistré en WebM (VP9 ou VP8 avec audio Opus). Convertir en MP4 nécessite ffmpeg, qui n’est pas encore dans le catalogue de WolfCore Dev ; rien n’est donc converti ni téléchargé.',
      alternativaTitulo: 'Alternative : l’enregistreur de votre système',
      confirmarTitulo: 'Commencer l’enregistrement ?',
      confirmarTexto:
        'Vérifiez ce qui sera enregistré. Cela ne démarre que si vous appuyez sur « Commencer l’enregistrement ».',
      si: 'Oui',
      no: 'Non',
      confirmarDetener: 'Comment arrêter',
      confirmarDetenerValor: (atajo: string) => `Bouton Arrêter de l’indicateur ou ${atajo}`,
      confirmarLimite: 'S’arrête toute seule à',
      confirmarLimiteValor: (minutos: number, mb: number) => `${minutos} min ou ${mb} Mo`,
      empezar: 'Commencer l’enregistrement',
      cancelar: 'Annuler',
      enCursoTitulo: 'Enregistrement en cours',
      grabando: 'Enregistrement',
      enPausa: 'En pause',
      guardando: 'Sauvegarde…',
      preparando: 'Préparation…',
      pausar: 'Pause',
      reanudar: 'Reprendre',
      detener: 'Arrêter',
      cercaDuracion: 'Elle approche de la durée maximale : elle s’arrêtera toute seule.',
      cercaTamano: 'Elle approche de la taille maximale : elle s’arrêtera toute seule.',
      atajoEnCurso: (atajo: string) => `Raccourci pour arrêter : ${atajo}`,
      atajoOcupado: 'Un autre programme utilise le raccourci ; utilisez le bouton Arrêter.',
      terminadaTitulo: 'Enregistrement terminé',
      recuperadaTitulo: 'Enregistrement récupéré de la session précédente',
      guardadaEn: 'Sauvegardé dans',
      sinGuardar: 'Elle n’est pas encore sauvegardée : elle est dans un dossier temporaire.',
      verVista: 'Voir l’aperçu',
      guardar: 'Enregistrer sous…',
      descartar: 'Supprimer',
      nueva: 'Nouvel enregistrement',
    },
    guiaArea: 'Faites glisser pour choisir la zone à enregistrer. Échap annule.',
    guiaTexto: 'Faites glisser pour choisir la zone dont vous voulez lire le texte. Échap annule.',
    errorArea: 'Cette zone est trop petite. Choisissez-en une autre.',
    realce: {
      titulo: 'Mise en valeur du texte',
      ninguno: 'Aucun',
      contorno: 'Contour',
      sombra: 'Ombre',
    },
    barra: 'Outils de dessin',
    herramientas: {
      recuadro: 'Rectangle',
      flecha: 'Flèche',
      linea: 'Ligne',
      resaltador: 'Surligneur',
      texto: 'Texte',
      pixelar: 'Pixeliser',
      pixelarAyuda: 'Pixeliser (peu sûr pour des données sensibles : utilisez Masquer)',
      ocultar: 'Masquer',
      ocultarAyuda: 'Masquer avec un aplat opaque (recommandé pour les données sensibles)',
    },
    deshacer: 'Annuler',
    rehacer: 'Rétablir',
    copiar: 'Copier',
    copiarAyuda:
      'Copier dans le presse-papiers. Le presse-papiers de Windows peut le conserver dans son historique ou le synchroniser avec d’autres appareils.',
    guardar: 'Enregistrer…',
    alConversor: 'Envoyer au convertisseur d’images',
    cerrar: 'Annuler (Échap)',
    nuevaSeleccion: 'Nouvelle sélection',
    color: 'Couleur',
    grosor: 'Épaisseur',
    formato: 'Format',
    cargando: 'Préparation de la capture…',
    guiaRegion: 'Faites glisser pour choisir la zone. Échap annule.',
    guiaVentana: 'Choisissez la fenêtre à capturer. Échap annule.',
    sinVentanas: 'Aucune fenêtre ne peut être capturée.',
    textoPlaceholder: 'Saisissez puis appuyez sur Entrée',
    copiada: 'Copiée dans le presse-papiers',
    guardada: (archivo: string) => `Enregistrée dans ${archivo}`,
    errorCargar: 'Impossible d’ouvrir la capture.',
    errorCopiar: 'Impossible de copier l’image.',
    errorGuardar: 'Impossible d’enregistrer l’image.',
    errorConversor: 'Impossible d’envoyer l’image au convertisseur.',
    errorVentana: 'Impossible de capturer cette fenêtre.',
    dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `TOUT l’écran sera capturé dans ${segundos} s, avec tout ce qui est visible à ce moment-là (y compris d’autres programmes).`,
      pestanas: 'Capture ou enregistrement',
      pestanaCaptura: 'Capture',
      pestanaGrabacion: 'Enregistrement',
      ayuda:
        'Tout se passe sur cet ordinateur : la capture n’est envoyée à aucun service et n’est pas écrite sur le disque tant que vous ne l’enregistrez pas. Les fenêtres de WolfCore Dev se cachent un instant pour ne pas apparaître sur l’image.',
      region: 'Région',
      regionAyuda: 'Faites glisser sur l’écran pour choisir la zone.',
      ventana: 'Fenêtre',
      ventanaAyuda: 'Choisissez l’une des fenêtres ouvertes.',
      pantalla: 'Plein écran',
      pantallaAyuda: 'L’écran où se trouve le curseur.',
      atajoActivo: (atajo: string) => `Raccourci global actif : ${atajo} (région).`,
      atajoInactivo: 'Il n’y a pas de raccourci global. Activez-le dans les Réglages.',
      noDisponible: 'La capture d’écran n’est pas disponible sur cet ordinateur.',
      permisoDenegado:
        'L’autorisation d’enregistrement de l’écran manque. Activez-la pour WolfCore Dev dans les réglages du système.',
      ocupada: 'Une capture est déjà en cours.',
    },
    ajustes: {
      titulo: 'Capture d’écran',
      descripcion:
        'Région, fenêtre ou plein écran avec un éditeur rapide. C’est 100 % local : rien n’est envoyé ni enregistré tant que vous ne le décidez pas.',
      activar: 'Raccourci global',
      activarAyuda:
        'Désactivé par défaut. Une fois activé, il n’est enregistré que si aucun autre programme ne l’utilise, et il est libéré à la fermeture de WolfCore Dev.',
      atajo: 'Combinaison',
      grabar: 'Modifier',
      grabando: 'Appuyez sur la combinaison…',
      grabandoAyuda:
        'Utilisez Ctrl ou Super avec un autre modificateur (par exemple Ctrl+Alt+Maj) et une lettre, un chiffre ou une touche F. Évitez les raccourcis courants comme Ctrl+C.',
      formato: 'Format à l’enregistrement',
      activado: (atajo: string) => `Raccourci ${atajo} activé.`,
      desactivado: 'Raccourci désactivé.',
      ocupado: (atajo: string) =>
        `Le raccourci ${atajo} est déjà utilisé par un autre programme et rien n’a été modifié. Essayez une autre combinaison.`,
      ocupadoInicio:
        'Le raccourci enregistré est déjà utilisé par un autre programme et n’a pas été enregistré. Choisissez une autre combinaison.',
      sinPermiso:
        'Sur macOS, l’autorisation d’enregistrement de l’écran est requise ; elle sera demandée à la première capture.',
      formatoGuardado: 'Format enregistré.',
    },
  },

  herramientas: {
    analizadorUrl: {
      copiarConClave: 'Copier (avec le mot de passe)',
      copiarSinClave: 'Copier sans le mot de passe',
      avisoSinTls:
        'Il utilise un schéma non chiffré (http, ws ou ftp) : ce qui circule sur le réseau peut être lu et modifié.',
      avisoCredenciales:
        'L’URL contient un identifiant ou un mot de passe. Ne la partagez pas et ne la laissez pas visible : quiconque la voit peut les utiliser.',
      avisoHomografo:
        'Le nom mélange des alphabets ou utilise des lettres qui imitent les lettres latines ({etiquetas}) : ce pourrait être un homographe imitant un autre site.',
      avisoRastreo: 'Cela ressemble à un lien de suivi : {claves}.',
      avisoEsquema: 'Sans schéma : https:// a été supposé.',
      quitarRastreo: 'Retirer le suivi',
      resultado: 'URL obtenue',
      componente: 'Encoder ou décoder un composant',
      componenteAyuda:
        'Utile pour la valeur d’un paramètre ou un segment de chemin (encodage pourcent : espace = %20).',
      codificar: 'Encoder',
      decodificar: 'Décoder',
      decodificarMal: 'Séquence % non valide : décodage impossible.',
      ayuda:
        'Collez une URL pour la voir par parties, modifier ses paramètres et repérer le pistage ou les liens suspects. Tout se passe sur cet ordinateur : aucune requête réseau n’est envoyée.',
      entrada: 'URL à analyser',
      limpiar: 'Effacer',
      invalida: 'Cela ne ressemble pas à une URL valide.',
      larga: 'L’URL est trop longue ({maximo} caractères au maximum).',
      esquema: 'Schéma',
      usuario: 'Utilisateur',
      clave: 'Mot de passe',
      host: 'Hôte',
      hostUnicode: 'En Unicode',
      puerto: 'Port',
      puertoDefecto: '{puerto} (celui du schéma)',
      ninguno: '(aucun)',
      ruta: 'Chemin',
      segmentos: 'Segments (décodés)',
      fragmento: 'Fragment',
      parametros: 'Paramètres de requête',
      colClave: 'Clé',
      colValor: 'Valeur',
      anadir: 'Ajouter un paramètre',
      quitar: 'Retirer le paramètre {clave}',
    },
    areaJuego: {
      abrirArchivo: 'Ouvrir un fichier…',
      guardarArchivo: 'Enregistrer sous…',
      guardado: 'Enregistré dans {archivo}.',
      salida: 'Sortie standard',
      salidaError: 'Sortie d’erreur',
      sinSalida: '(vide)',
      truncada: 'Tronquée à {tope} : il y a plus de sortie que ce qui est affiché.',
      codigoSalida: 'Code de sortie',
      tiempo: 'Durée',
      finPlazo: 'Interrompu après le délai de {segundos} s.',
      finDetenido: 'Arrêté avant la fin.',
      senal: 'Terminé par le signal {senal}.',
      vacio: 'Écrivez du code à exécuter.',
      editorAria: 'Code de l’extrait',
      ayuda:
        'Écrivez un extrait, choisissez le langage et cliquez sur Exécuter. Pratique pour s’exercer et tester ses connaissances sans créer de projet.',
      aviso:
        'Le code s’exécute sur VOTRE ordinateur, avec vos droits : il peut lire, modifier ou supprimer vos fichiers et utiliser le réseau. Ce n’est pas un environnement isolé (pas un sandbox). N’exécutez que du code que vous comprenez.',
      nota: 'Chaque exécution utilise son propre dossier temporaire, supprimé à la fin, un environnement minimal (sans variables ni clés de WolfCore Dev) et un seul extrait tourne à la fois.',
      lenguaje: 'Langage',
      version: 'Version',
      predeterminada: '{version} (par défaut)',
      sinRuntime: 'Aucune version de {lenguaje} n’est installée.',
      irVersiones: 'Aller à Versions',
      ejecutar: 'Exécuter',
      ejecutando: 'Exécution…',
      detener: 'Arrêter',
      atajo: 'Ctrl+Entrée pour exécuter',
      plazo: 'Délai (secondes)',
      entrada: 'Entrée standard (facultative)',
      entradaAyuda: 'Texte que le programme reçoit sur l’entrée standard.',
      ejemplo: 'Exemple',
      ejemploHola: 'Bonjour le monde',
      ejemploBucle: 'Boucle',
      ejemploFuncion: 'Fonction',
      modos: 'Mode du bac à sable',
      modoEditor: 'Éditeur',
      modoRetos: 'Défis',
      retos: {
        titulo: 'Défis d’apprentissage',
        intro:
          'Des questions courtes pour s’entraîner : choisissez la réponse et lisez l’explication. Rien n’est exécuté et Internet n’est pas utilisé.',
        lenguaje: 'Langage',
        nivel: 'Niveau',
        niveles: {
          todos: 'Tous',
          facil: 'Facile',
          medio: 'Moyen',
          dificil: 'Difficile',
        },
        tipos: {
          imprime: 'Qu’affiche ce code ?',
          completa: 'Complétez le trou (___)',
          error: 'Quelle ligne contient l’erreur ?',
          orden: 'Choisissez la bonne commande',
        },
        puntos: 'Points',
        racha: 'Série',
        aciertos: 'Bonnes réponses',
        record: 'Record',
        recordValor: (puntos, racha) => `${puntos} pts · série ${racha}`,
        progreso: (n, total) => `Défi ${n} sur ${total}`,
        tabla: (nombre) => `Table ${nombre}`,
        debeImprimir: 'Doit afficher :',
        linea: (numero) => `Ligne ${numero}`,
        sinFilas: '(aucune ligne)',
        correcto: (puntos) => `Correct ! +${puntos} points`,
        incorrecto: (respuesta) => `Ce n’est pas ça. La bonne réponse est : ${respuesta}`,
        siguiente: 'Défi suivant',
        terminado: (n, total, puntos) =>
          `Série terminée : ${n} bonnes réponses sur ${total} et ${puntos} points.`,
        otraVez: 'Rejouer',
        nota: 'Le record est enregistré uniquement sur cet ordinateur. Les explications sont en espagnol et en anglais.',
      },
    },
    vozATexto: {
      ayuda:
        'Transcrivez un fichier audio ou votre propre voix avec whisper.cpp. Tout se passe sur cet ordinateur : l’audio et le texte n’en sortent jamais.',
      avisoTiempo:
        'Sans carte graphique compatible, la transcription utilise le processeur et peut durer plusieurs fois la durée de l’audio, surtout avec le petit modèle. Le modèle minimal est bien plus rapide, mais se trompe davantage.',
      fuente: 'Audio à transcrire',
      zona: 'Déposez ou choisissez un fichier audio',
      formatos:
        'Formats pris en charge : {formatos}. M4A, AAC et vidéo devraient être convertis avant : cette version n’inclut pas de convertisseur audio.',
      elegir: 'Choisir un audio…',
      cambiar: 'Changer…',
      indicador: '● ENREGISTREMENT : le microphone est allumé',
      grabacionLista: 'Enregistrement prêt ({t}). Appuyez sur « Transcrire ».',
      sinMicrofono:
        'Impossible d’utiliser le microphone. Vérifiez que Windows autorise l’accès dans Paramètres › Confidentialité › Microphone et qu’un microphone est branché.',
      muyCorta:
        'L’enregistrement est trop court : maintenez le bouton enfoncé pendant que vous parlez.',
      modelo: 'Modèle',
      idioma: 'Langue de l’audio',
      automatico: 'Détecter automatiquement',
      sinMotor: 'Pour transcrire, installez d’abord le programme et au moins un modèle.',
      transcribir: 'Transcrire',
      transcribiendo: 'Transcription…',
      resultado: 'Texte transcrit (vous pouvez le corriger)',
      vacio: 'Aucune voix n’a été détectée dans l’audio.',
      info: 'A pris {segundos} s',
      detectado: 'Langue détectée : {idioma}',
      copiar: 'Copier',
      copiado: 'Texte copié.',
      guardarTxt: 'Enregistrer en .txt…',
      guardarSrt: 'Enregistrer les sous-titres .srt…',
      guardado: 'Enregistré dans {ruta}.',
      motorTitulo: 'Programme whisper.cpp',
      motorBloqueado:
        'Ce programme n’a pas d’empreinte officielle vérifiable, il n’est donc pas installé.',
      modelosTitulo: 'Modèles : installez-en au moins un',
      modelosAyuda:
        'Le modèle minimal est le plus rapide et celui qui se trompe le plus ; le petit est plus précis, mais plus lourd et plus lent. Chaque modèle n’est téléchargé que sur votre demande.',
      primeroPrograma: 'Installez d’abord le programme whisper.cpp pour utiliser les modèles.',
      descripciones: {
        tiny: 'Minimal : le plus rapide, pour de courtes notes et des ordinateurs modestes.',
        base: 'Base : équilibre entre vitesse et précision au quotidien.',
        small: 'Petit : plus précis, pour de longues dictées et plusieurs langues.',
        'medium-q5_0': 'Moyen : très précis avec moins de mémoire (compressé).',
        'large-v3-turbo-q5_0':
          'Turbo compressé : presque la précision d’un grand modèle ; pour les ordinateurs avec 16 Go de RAM ou plus.',
        'large-v3-turbo': 'Turbo complet : la précision maximale ; lourd et gourmand en mémoire.',
      },
      niveles: {
        rapido: 'Rapide',
        equilibrado: 'Équilibré',
        preciso: 'Précis',
        muyPreciso: 'Très précis',
      },
      recomendado: 'Recommandé pour cet ordinateur',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Minimal (tiny)',
        base: 'Base',
        small: 'Petit (small)',
      },
      empezarGrabar: 'Cliquer pour enregistrer',
      detenerGrabar: 'Arrêter',
      tope: '{m} min au maximum ; Échap arrête aussi',
      privacidad:
        'Le micro n’est utilisé qu’entre le clic sur « Cliquer pour enregistrer » et le clic sur « Arrêter » (ou Échap). L’enregistrement reste dans la mémoire de la fenêtre : il n’est ni enregistré ni envoyé hors de l’ordinateur.',
    },
    textoAVoz: {
      ayuda:
        'Convertissez du texte en voix avec des voix neuronales (Kokoro et Piper, exécutées par sherpa-onnx). Tout se passe sur cet ordinateur : le texte ne sort pas d’ici.',
      voz: 'Voix',
      sinVoz: 'Installez une voix, plus bas, pour commencer.',
      texto: 'Texte',
      placeholder: 'Saisissez ou collez le texte à écouter…',
      contador: '{n} sur {max} caractères',
      velocidad: 'Vitesse : {v}×',
      escuchar: 'Écouter',
      generando: 'Génération…',
      detener: 'Arrêter',
      guardarWav: 'Enregistrer en .wav…',
      guardado: 'Enregistré dans {ruta}.',
      duracion: 'Audio de {segundos} s',
      noSuena: 'Impossible de lire l’audio dans cette fenêtre.',
      motorTitulo: 'Programme de voix (sherpa-onnx)',
      vocesTitulo: 'Voix : installez-en au moins une',
      vocesAyuda:
        'Kokoro sonne plus naturel ; les voix Piper sont plus légères. Chaque voix n’est téléchargée que si vous le demandez.',
      calidad: 'Qualité {q}',
      probar: 'Essayer la voix',
      primeroPrograma:
        'Installez d’abord le programme de voix (sherpa-onnx) pour pouvoir utiliser les voix.',
      calidades: {
        x_low: 'très basse',
        low: 'basse',
        medium: 'moyenne',
        high: 'haute',
      },
    },
    imagenATexto: {
      capturar: 'Capturer une zone de l’écran',
      capturaPermiso: 'L’autorisation de capturer l’écran est manquante.',
      capturaOcupada: 'Une capture est déjà ouverte.',
      capturaNoDisponible: 'Impossible d’ouvrir la capture d’écran.',
      modo: 'Contenu de l’image',
      modos: {
        texto: 'Texte',
        codigo: 'Code ou numéro de série',
        tabla: 'Tableau ou colonnes',
        linea: 'Une ligne',
      },
      modosAyuda: {
        texto: 'Paragraphes, documents et captures d’écran.',
        codigo:
          'Clés de produit, numéros de série et codes : sans dictionnaire et uniquement avec les caractères autorisés.',
        tabla: 'Garde les colonnes alignées avec des espaces.',
        linea: 'Une seule ligne de texte, comme un titre ou un champ.',
      },
      listaBlanca: 'Caractères autorisés',
      listaBlancaAyuda:
        'Plages comme A-Z ou 0-9 et caractères isolés ; un tiret à la fin est un tiret.',
      patron: 'Contenu attendu',
      patrones: {
        alfanumerico: 'Lettres et chiffres',
        digitos: 'Chiffres uniquement',
        letras: 'Lettres uniquement',
      },
      corregir: 'Corriger les confusions courantes (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'confusions courantes corrigées',
      preprocesar: 'Améliorer l’image avant la lecture',
      preprocesarAyuda:
        'Agrandit le petit texte, redresse l’image, supprime le bruit et convertit le texte clair sur fond sombre.',
      verProcesada: 'Voir l’image traitée',
      ocultarProcesada: 'Masquer l’image traitée',
      preparando: 'Préparation de l’image…',
      procesado: {
        escala: 'agrandie ×{n}',
        sinEscala: 'taille d’origine',
        invertida: 'couleurs inversées',
        girada: 'redressée de {grados}°',
        sinRuido: 'sans bruit',
        noDisponible:
          'Cette image ne peut pas être améliorée (elle est trop grande) : elle sera lue telle quelle.',
      },
      codigos: 'Lire aussi les codes QR et les codes-barres',
      copiarAuto: 'Copier le texte dans le presse-papiers à la fin',
      copiadoAuto: 'Texte lu et copié dans le presse-papiers.',
      dudosas: 'Surligner les mots incertains ({n})',
      resaltar: 'Texte avec les mots incertains surlignés',
      confianzaPalabra: 'Confiance : {confianza} %',
      codigosTitulo: 'Codes lus',
      enlacesTitulo: 'Liens et contacts trouvés',
      tipos: {
        url: 'Lien',
        correo: 'E-mail',
        telefono: 'Téléphone',
      },
      abrir: 'Ouvrir',
      historial: 'Dernières lectures',
      historialAyuda:
        'Uniquement dans la mémoire de cette session : rien n’est enregistré sur le disque et tout est effacé à la fermeture de l’app.',
      borrarHistorial: 'Effacer l’historique',
      restaurar: 'Voir et copier',
      atajo: 'Raccourci global « capturer et lire »',
      atajoAyuda:
        'Avec {atajo}, vous choisissez une zone de l’écran depuis n’importe quel programme et son texte est lu ici. Il n’est enregistré que si vous l’activez.',
      atajoOcupado: 'Un autre programme utilise déjà {atajo} : il n’a pas été activé.',
      atajoActivado: 'Raccourci activé.',
      atajoDesactivado: 'Raccourci désactivé.',
      ayuda:
        'Lisez le texte d’une image ou d’une capture avec Tesseract. Tout se passe sur cet ordinateur : l’image n’en sort jamais.',
      zona: 'Déposez, choisissez ou collez une image (Ctrl+V)',
      elegir: 'Choisir une image…',
      cambiar: 'Changer…',
      pegar: 'Coller depuis le presse-papiers',
      sinImagenPortapapeles: 'Il n’y a pas d’image dans le presse-papiers.',
      nombrePegada: 'Image collée',
      nombreCaptura: 'Capture d’écran',
      idiomas: 'Langues du texte (jusqu’à trois)',
      sinIdiomas:
        'Installez au moins une langue (plus haut, dans « Données de langue ») pour pouvoir lire.',
      leer: 'Lire le texte',
      leyendo: 'Lecture…',
      cancelar: 'Annuler',
      consejo:
        'Un texte net, droit et bien contrasté se lit mieux ; les photos penchées ou floues échouent plus souvent.',
      resultado: 'Texte lu (vous pouvez le corriger)',
      vacio: 'Aucun texte n’a été trouvé dans l’image.',
      info: 'Confiance moyenne : {confianza} % · {segundos} s',
      copiar: 'Copier',
      copiado: 'Texte copié.',
      guardar: 'Enregistrer en .txt…',
      guardado: 'Enregistré dans {ruta}.',
      datosTitulo: 'Données de langue (installez-en au moins une)',
      datosAyuda:
        'Chaque langue est un petit téléchargement facultatif, vérifié avec l’empreinte publiée par sa source officielle. Rien n’est téléchargé sans votre demande.',
    },
    motoresLocales: {
      instalar: 'Installer',
      quitar: 'Retirer',
      instalado: 'Installé',
      instaladoVersion: 'Installé (version {version})',
      bloqueado: 'Bloqué : pas d’empreinte officielle',
      preparando: 'Préparation…',
      descargando: 'Téléchargement et vérification… {pct} %',
      cancelar: 'Annuler le téléchargement',
      confirmarTitulo: 'Télécharger {nombre}',
      confirmarTexto:
        '{tam} seront téléchargés depuis la source officielle et vérifiés avec leur empreinte avant l’installation. C’est facultatif : rien d’autre n’est téléchargé et rien de ce que vous ferez ensuite ne quitte votre ordinateur.',
      confirmarSi: 'Télécharger',
      quitarTitulo: 'Retirer {nombre}',
      quitarTexto:
        'Il sera supprimé de cet ordinateur. Vous pourrez le réinstaller quand vous voulez.',
      quitarSi: 'Retirer',
      listo: '{nombre} installé.',
      quitado: '{nombre} retiré.',
    },
    promptWsl: {
      titulo: 'Dans WSL (Linux dans Windows)',
      intro: p12Fr.wsl.intro,
      sinWsl:
        'WSL n’est pas encore prêt sur cet ordinateur : préparez-le d’abord avec l’outil « WSL ».',
      sinDistros: 'WSL n’a encore aucune distribution installée.',
      distro: 'Distribution',
      programa: 'Programme',
      usuario: 'Utilisateur Linux',
      porDefecto: 'par défaut',
      necesarios: 'Programmes nécessaires',
      hay: 'Présent',
      falta: 'Manquant',
      faltan: (l: string) =>
        `Manquent dans la distribution : ${l}. Installez-les dans un terminal WSL (ils demandent votre mot de passe Linux) puis revenez ici :`,
      instalado: (n: string) => `${n} est installé pour cet utilisateur.`,
      noInstalado: (n: string) => `${n} n’est pas installé pour cet utilisateur.`,
      comandoOficial: 'Commande officielle qui sera exécutée dans la distribution :',
      aplicar: 'Appliquer dans WSL',
      confirmarTitulo: (n: string, d: string) => `Installer ${n} dans ${d}`,
      confirmarTexto:
        'L’installateur officiel affiché ci-dessus sera exécuté dans la distribution, sans droits d’administrateur. Il télécharge le programme depuis GitHub et, si vous avez déjà un fichier de configuration du shell, l’installateur en garde une copie avant d’en créer un nouveau. Cela peut prendre quelques minutes.',
      confirmarSi: 'Oui, installer',
      instalando: 'Installation… (cela peut prendre quelques minutes)',
      instaladoOk: 'Installé. Vous pouvez maintenant choisir un thème.',
      yaEstaba: 'Il était déjà installé.',
      temas: 'Thème',
      sinTemas: 'Les thèmes apparaissent une fois le programme installé.',
      temaAyuda:
        'Certains thèmes (agnoster, par exemple) nécessitent une Nerd Font dans le terminal.',
      elegirTema: 'Choisissez un thème',
      temaEnUso: (n: string) => `Thème utilisé : ${n}`,
      quitar: 'Retirer le thème',
      abrirTerminal: 'Ouvrir un nouveau terminal dans cette distribution',
      sinUsuarios: 'Aucun utilisateur trouvé dans /home de cette distribution.',
    },
    fuenteTerm: {
      titulo: 'Utiliser la police dans vos terminaux',
      ayuda:
        'Les terminaux ne changent pas de police tout seuls. Ici, on la définit dans Windows Terminal et VS Code en modifiant une seule clé de leur configuration ; rien d’autre n’est touché.',
      fuente: 'Police à utiliser',
      sinFuentes: 'Installez d’abord une Nerd Font dans la liste ci-dessus.',
      sinArchivo:
        'Sa configuration est introuvable (le programme n’est pas installé ou n’a jamais été ouvert).',
      noEditable:
        'Ce fichier ne peut pas être modifié en toute sécurité (une virgule ou une accolade cassée ?). Rien n’est écrit : vérifiez-le à la main.',
      actual: (f: string) => `Police actuelle : ${f}`,
      sinFuente: 'Aucune police définie',
      usar: (n: string) => `Utiliser dans ${n}`,
      propias: (n: number) =>
        `Profils avec leur propre police : ${n}. Ceux-là ne prendront pas le changement.`,
      yaUsa: 'Elle utilise déjà cette police.',
      notaVsCode:
        'Dans VS Code, la nouvelle police passe en premier et les anciennes restent en secours.',
    },
    temasOmp: {
      titulo: 'Thème',
      ayuda:
        'Choisissez un thème officiel d’Oh My Posh. L’aperçu est approximatif : les vraies icônes sont dessinées par votre police Nerd Font.',
      buscar: 'Rechercher un thème',
      porOmision: 'Thème par défaut',
      enUso: (n: string) => `Thème utilisé dans ce profil : ${n}`,
      elegido: (n: string) => `Thème choisi : ${n}`,
      sinResultados: 'Aucun thème ne correspond.',
      faltan:
        'Les thèmes officiels ne sont pas encore téléchargés (environ 150 Ko de la même version officielle, empreinte vérifiée).',
      descargar: 'Télécharger les thèmes',
      descargando: 'Téléchargement…',
      alterados:
        'Les thèmes téléchargés ont changé depuis leur téléchargement, ils ne sont donc pas utilisés. Téléchargez-les de nouveau.',
      descargados: 'Thèmes téléchargés.',
      siguiente:
        'Après avoir choisi un thème, cliquez sur « Aperçu du profil » pour voir exactement ce qui sera écrit.',
      lista: 'Thèmes disponibles',
      aproximada: 'Vue approximative',
      sinPrograma: 'Installez d’abord Oh My Posh pour choisir un thème.',
    },
    archivoAjeno: {
      vistaPrevia: 'Aperçu de la modification',
      leyenda:
        'Les lignes marquées − sont supprimées et celles marquées + sont ajoutées ; tout le reste reste identique.',
      sinCambios: 'C’est déjà ainsi : rien à modifier.',
      escribir: 'Écrire la modification',
      deshacer: 'Annuler',
      deshacerAviso: (c: string) =>
        `Cela ramène TOUT le fichier à sa dernière copie (${c}) : ce qui a changé ensuite est aussi annulé, comme le montre l’aperçu.`,
      volverCopia: 'Revenir à la copie',
      hecho: 'Terminé.',
      hechoCopia: (c: string) => `Terminé. Copie de sauvegarde : ${c}`,
      hechoDeshacer: 'Terminé : le fichier est revenu à sa dernière copie.',
      nuevaTerminal:
        'Ouvrez un nouveau terminal pour voir la modification : ceux qui sont déjà ouverts ne la prennent pas en compte.',
      abrirNueva: 'Ouvrir un nouveau terminal',
      archivo: 'Fichier',
      diffEtiqueta: 'Différences du fichier',
    },
    descomprimir: {
      estados: {
        enlace: 'non créé (lien)',
        especial: 'non créé (spécial)',
        cifrada: 'protégé par mot de passe',
        metodo: 'méthode non prise en charge',
        ruta: 'chemin dangereux',
        duplicada: 'nom répété',
      },
      bloqueos: {
        ruta: 'L’archive contient des chemins dangereux (absolus, avec « .. », réseau, noms réservés de Windows ou flux « : »). Elle est falsifiée : rien ne sera extrait.',
        duplicada:
          'Des noms sont répétés (sans distinguer la casse) : un moyen d’écraser des fichiers à l’extraction. Rien ne sera extrait.',
        cifrada:
          'Il contient des fichiers protégés par mot de passe, que cet outil ne peut pas ouvrir.',
        metodo: 'Il utilise une méthode de compression que cet outil ne prend pas en charge.',
        entradas: 'Il compte plus d’entrées que la limite configurée (Avancé).',
        bytes: 'Décompressé, il pèserait plus que la limite configurée (Avancé).',
        proporcion:
          'Le ratio décompressé/compressé est suspect : cela ressemble à une bombe de compression.',
      },
      ayuda:
        'Choisissez une archive (ZIP, 7z, RAR, tar.gz, tar.bz2 ou tar.xz) ou déposez-la ici. Avant l’extraction, vous voyez tout son contenu avec les tailles. Rien n’est écrit en dehors du dossier de destination et rien n’est écrasé sans votre confirmation.',
      zona: 'Déposez l’archive ici',
      elegir: 'Choisir un fichier…',
      cambiar: 'Changer…',
      destino: 'Destination',
      destinoNueva: 'Nouveau dossier à côté du fichier : {nombre}',
      elegirCarpeta: 'Choisir un autre dossier…',
      usarNueva: 'Utiliser un nouveau dossier',
      contenido: 'Contenu',
      resumen: '{archivos} fichiers et {carpetas} dossiers',
      omitidos: 'Liens symboliques ou fichiers spéciaux qui ne seront pas créés : {n}.',
      colNombre: 'Nom',
      colTam: 'Taille',
      mas: 'Et {n} autres non affichés.',
      pisaTitulo: '{n} fichiers seraient écrasés',
      pisaTexto:
        'Ces fichiers existent déjà dans le dossier de destination et l’archive en contient d’autres du même nom.',
      pisaConfirmar: 'Oui, écraser ces {n} fichiers',
      avanzado: 'Avancé : limites de sécurité',
      limitesAyuda:
        'Ils protègent des « bombes » de compression : un petit fichier qui occupe des gigaoctets une fois ouvert. N’augmentez les valeurs que si vous faites confiance au fichier.',
      limiteMb: 'Taille totale maximale (Mo)',
      limiteEntradas: 'Nombre maximal d’entrées',
      limiteProporcion: 'Ratio maximal (décompressé / compressé)',
      extraer: 'Extraire',
      extrayendo: 'Extraction…',
      cancelar: 'Annuler',
      progreso: '{hechos} fichiers sur {total} · {bytes}',
      listo: 'Extrait dans {ruta} : {archivos} fichiers ({bytes}).',
      cancelado:
        'Annulé. Ce qui était déjà extrait reste dans {ruta} ({archivos} fichiers, {bytes}).',
      formatos:
        'ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 et tar.xz peuvent être ouverts. L’application lit elle-même les ZIP ; les autres sont lus par le programme « tar » fourni avec Windows (les anciennes versions de Windows 10 peuvent ne pas lire 7z ni RAR : le cas échéant, vous en êtes informé).',
      contrasena:
        'Les fichiers protégés par mot de passe ne peuvent pas être ouverts ici. Retirez le mot de passe avec le programme qui les a créés.',
    },
    registroPasos: {
      titulo: 'Ce qui a été exécuté',
      ok: 'Réussi',
      fallo: 'Échec',
      noEjecutado: 'Non exécuté',
      desconocido: 'Inconnu',
    },
    promptTerminal: {
      intro:
        'Un « prompt » est la ligne où vous saisissez vos commandes. Avec Oh My Posh, Oh My Zsh ou Oh My Bash, il s’affiche avec des couleurs, des icônes et des informations Git. Choisissez votre système et suivez les étapes : les commandes sont les commandes officielles et vous les collez dans votre terminal. Sous Windows, vous pouvez aussi le faire depuis WolfCore Dev, avec aperçu et confirmation.',
      sistema: 'Votre système',
      detectar: 'Détecter mon système',
      detectarAyuda:
        'Choisit automatiquement le système d’exploitation de cet ordinateur, celui que vous utilisez en ce moment.',
      detectado: (n: string) => `Système détecté: ${n}`,
      esteEquipo: 'Cet ordinateur',
      notaWsl:
        'Si vous utilisez WSL, choisissez « Linux » et suivez les étapes dans votre distribution (par exemple Ubuntu).',
      shell: 'Votre shell',
      shellAyuda:
        'Vous ne savez pas laquelle vous utilisez ? Exécutez « echo $SHELL » dans votre terminal : la réponse se termine par zsh ou bash.',
      hacerloAqui: 'Le faire depuis WolfCore Dev',
      hacerloMano: 'Pas à pas avec les commandes',
      requisitosTitulo: '1. Vérifiez les prérequis',
      reqWin: 'Il faut winget, fourni avec Windows 10 et 11 à jour. Pour le vérifier, exécutez :',
      reqMac:
        'Il faut Zsh et Git. Sous macOS, ils sont déjà inclus (Git s’installe avec les outils en ligne de commande de Xcode). Vérifiez avec :',
      reqZshLinux:
        'Il faut Zsh, Git, curl et unzip. Installez-les avec la ligne de votre distribution (apt : Debian et Ubuntu ; dnf : Fedora) :',
      reqBash:
        'Il faut Bash 4 ou plus, Git, curl et unzip. Vérifiez la version et, s’il manque quelque chose, installez-le avec la ligne de votre distribution (apt : Debian et Ubuntu ; dnf : Fedora) :',
      instalarTitulo: '2. Installez-le',
      instWin: 'Installez Oh My Posh avec winget, l’installateur officiel de Windows :',
      instZsh:
        'Exécutez l’installateur officiel d’Oh My Zsh. Il télécharge et exécute un script du projet et conserve une copie de votre .zshrc actuel. Si vous préférez le relire avant, consultez-le sur la page officielle.',
      instBash:
        'Exécutez l’installateur officiel d’Oh My Bash. Il télécharge et exécute un script du projet et conserve une copie de votre .bashrc actuel. Si vous préférez le relire avant, consultez-le sur la page officielle.',
      fuenteTitulo: '3. Installez une police Nerd Font',
      fuenteTexto:
        'Les icônes du prompt demandent une police Nerd Font, par exemple Meslo. Sans elle, vous verrez des carrés à la place des icônes. Après l’installation, choisissez-la dans les paramètres de votre terminal.',
      fuenteWin: 'Sous Windows, avec Oh My Posh déjà installé (sans administrateur) :',
      fuenteMac: 'Sous macOS, avec Homebrew :',
      fuenteLinux:
        'Sous Linux, téléchargez Meslo depuis le projet Nerd Fonts, installez-la pour votre seul utilisateur et actualisez le cache des polices :',
      activarTitulo: '4. Activez-le et choisissez un thème',
      actWin:
        'Ouvrez votre profil PowerShell, ajoutez cette ligne à la fin, enregistrez et ouvrez un nouveau terminal :',
      actZsh:
        'Ouvrez « ~/.zshrc », remplacez la ligne ZSH_THEME par le thème de votre choix (les thèmes sont sur la page officielle) et ouvrez un nouveau terminal :',
      actBash:
        'Ouvrez « ~/.bashrc », remplacez la ligne OSH_THEME par le thème de votre choix (les thèmes sont sur la page officielle) et ouvrez un nouveau terminal :',
      volverTitulo: '5. Comment revenir en arrière',
      volWin:
        'Retirez la ligne oh-my-posh de votre profil (ou utilisez « Retirer le bloc » dans le panneau ci-dessus) et, si vous le souhaitez, désinstallez-le :',
      volZsh:
        'Cette commande retire Oh My Zsh et restaure votre ancien .zshrc. Ouvrez ensuite un nouveau terminal :',
      volBash:
        'Cette commande retire Oh My Bash et restaure votre ancien .bashrc. Ouvrez ensuite un nouveau terminal :',
      volShell:
        'Si l’installateur a changé votre shell pour Zsh et que vous voulez revenir à Bash :',
      oficial: 'Sites officiels',
      aviso:
        'Les commandes du guide s’exécutent dans votre terminal, pas dans WolfCore Dev : lisez-les avant de les coller, car certaines téléchargent et exécutent un script du projet officiel. Les boutons de WolfCore Dev (Windows uniquement) écrivent toujours avec aperçu et votre confirmation.',
      pasoFuente: '1. Police (Nerd Font)',
      pasoTema: '2. Thème Oh My Posh',
      pasoApariencia: '3. Apparence de Windows Terminal',
    },
    fuentesNerd: {
      titulo: 'Choisir une Nerd Font',
      ayuda:
        "Elle est téléchargée depuis la version officielle de Nerd Fonts, son empreinte SHA-256 est vérifiée et elle s'installe uniquement pour votre utilisateur (sans administrateur). Choisissez-la ensuite dans les réglages de votre terminal ou de votre éditeur.",
      vistaPrevia: 'Aperçu',
      sinVistaPrevia:
        "L'aperçu réel apparaît une fois la police installée ; en attendant, la police à chasse fixe du système est utilisée.",
      instalada: 'Installée',
      delSistema: 'Installée sur le système',
      noInstalada: 'Non installée',
      instalar: 'Installer',
      instalando: 'Téléchargement et installation…',
      quitar: 'Retirer',
      quitarTitulo: (nombre: string) => `Retirer ${nombre} ?`,
      quitarTexto:
        "Seule la copie de votre utilisateur est retirée (sa valeur de registre et votre dossier de polices). Rien du système n'est touché. Si un terminal l'utilise, le changement se verra après son redémarrage.",
      instaladaOk: (nombre: string) =>
        `${nombre} installée. Choisissez-la dans les réglages de votre terminal.`,
      quitadaOk: (nombre: string) => `${nombre} retirée.`,
      soloUsuario: "Les polices installées sur le système ne peuvent pas être retirées d'ici.",
      buscar: 'Rechercher une police…',
      filtro: 'Polices à afficher',
      todas: (n) => `Toutes (${n})`,
      soloInstaladas: 'Installées',
      sinResultados: 'Aucune police ne correspond à la recherche.',
      peso: 'Chaque police indique la taille de son téléchargement.',
      quitarVariantes:
        'Pour cette police, ses variantes Mono et Propo installées pour votre utilisateur sont aussi supprimées.',
    },
    descripcion:
      'Utilitaires du quotidien. Ils fonctionnent hors connexion et sans services externes.',
    buscar: 'Rechercher un outil…',
    sinResultados: 'Aucun outil ne correspond à la recherche.',
    abrir: 'Ouvrir',
    procesar: 'Traitement…',
    copiar: 'Copier',
    copiado: 'Copié dans le presse-papiers',
    limpiar: 'Effacer',
    pendienteApi: 'En attente : le noyau n’expose pas encore cette information à l’interface.',
    chmod: {
      permisos: 'Permissions',
      propietario: 'Propriétaire',
      grupo: 'Groupe',
      otros: 'Autres',
      leer: 'Lire (r)',
      escribir: 'Écrire (w)',
      ejecutar: 'Exécuter (x)',
      especiales: 'Bits spéciaux',
      setuid: 'setuid : s’exécute avec les droits du propriétaire',
      setgid:
        'setgid : s’exécute avec les droits du groupe ; sur un dossier, ce qui y est créé hérite du groupe',
      sticky: 'sticky : seul le propriétaire peut supprimer dans le dossier',
      habituales: 'Valeurs courantes',
      octal: 'Octal',
      simbolico: 'Symbolique',
      octalInvalido: 'Saisissez 3 ou 4 chiffres de 0 à 7 (par exemple 755).',
      simbolicoInvalido: 'Saisissez 9 caractères comme rwxr-xr-x.',
      ejemplo: 'Exemple',
      archivo: 'Nom du fichier',
      archivoPorDefecto: 'fichier',
      nota: 'Sous Windows, cela ne s’applique pas ; c’est utile pour les serveurs Linux et macOS.',
      avisoOtros:
        'Tout utilisateur du serveur pourrait le modifier : évitez de donner l’écriture à « autres ».',
    },
    wsl: {
      comprobando: 'Vérification…',
      noSePudoComprobar: 'Vérification impossible',
      rebHora: 'Heure prévue du redémarrage :',
      dlgComando: 'Commande qui sera exécutée :',
      comprobar: 'Revérifier',
      rebTitulo: 'Un redémarrage est nécessaire',
      rebTexto:
        'Windows doit redémarrer pour terminer l’activation de WSL. Enregistrez d’abord votre travail. WolfCore Dev ne redémarre rien de lui-même.',
      rebMasTarde: 'Redémarrer plus tard',
      rebAhora: 'Redémarrer maintenant…',
      rebRecordatorio: 'D’accord : redémarrez dès que possible. WSL ne fonctionnera pas d’ici là.',
      rebDlgTitulo: 'Redémarrer l’ordinateur',
      rebDlgTexto:
        'L’ordinateur redémarrera dans 60 secondes et Windows fermera les applications sans enregistrer les modifications. Enregistrez et fermez votre travail maintenant. D’ici là, vous pouvez annuler depuis ici.',
      rebDlgBoton: 'Redémarrer dans 60 secondes',
      rebProgramado: 'Redémarrage programmé dans 60 secondes.',
      rebCancelar: 'Annuler le redémarrage',
      rebCancelado: 'Redémarrage annulé.',
      listoTitulo: 'WSL prêt',
      listoTexto:
        'WSL est installé et fonctionne. Vous pouvez ouvrir un terminal dans une distribution.',
      listoSinDistro:
        'WSL fonctionne, mais n’a aucune distribution. Choisissez-en une à l’étape 2 et cliquez sur « Installer WSL… ».',
      listoPrimera:
        'Si vous venez d’installer une distribution et qu’elle n’apparaît pas dans la liste, ouvrez-la une fois depuis le menu Démarrer (par exemple « Ubuntu ») pour terminer sa configuration avec un nom d’utilisateur et un mot de passe.',
      paso2Intro:
        'Choisissez ce qu’il faut installer. Ce n’est qu’après votre confirmation que WolfCore Dev exécute « wsl.exe --install » avec les droits d’administrateur. Vous pouvez aussi activer les fonctionnalités vous-même depuis Windows.',
      queInstalar: 'Que installer',
      soloMotor: 'WSL seul, sans distribution (je choisirai plus tard)',
      abrirCaracteristicas: 'Ouvrir Fonctionnalités de Windows',
      instalar: 'Installer WSL…',
      dlgTitulo: 'Installer WSL',
      dlgInstalara: 'Sera installé :',
      dlgEfecto:
        'Les fonctionnalités de Windows nécessaires à WSL seront activées et ce que vous avez choisi sera téléchargé. Cela peut prendre plusieurs minutes et nécessite une connexion internet.',
      dlgUac:
        'Windows demandera les droits d’administrateur (UAC). Seul wsl.exe, du dossier System32 de Windows, est exécuté avec eux, avec l’argument « --install ».',
      dlgReinicio:
        'Un redémarrage sera probablement nécessaire ensuite. WolfCore Dev ne redémarre jamais l’ordinateur de lui-même : vous décidez quand.',
      dlgEntiendo:
        'Je comprends que les droits d’administrateur sont demandés et qu’un redémarrage peut être nécessaire',
      dlgBoton: 'Installer avec les droits d’administrateur',
      resInstalado: 'Installation terminée. Si Windows l’exige, redémarrez pour terminer WSL.',
      resCancelado: 'La demande de droits d’administrateur a été annulée : rien n’a été installé.',
      resTiempo:
        'Le délai d’attente est dépassé. On ignore jusqu’où cela est allé ; cliquez sur « Revérifier ».',
      resFallo:
        'L’installation ne s’est pas terminée correctement. Consultez le journal ci-dessous.',
      etapaNoInstalado: 'WSL n’est pas encore installé',
      etapaVirtualizacionApagada: 'La virtualisation doit encore être activée',
      etapaReinicioPendiente: 'L’ordinateur doit encore redémarrer',
      etapaSinDistribucion: 'WSL est installé, mais sans aucune distribution',
      etapaListo: 'WSL prêt',
      paso1: '1. Vérifier les prérequis',
      paso2: '2. Installer WSL',
      paso3: '3. Redémarrer l’ordinateur',
      paso4: '4. Utiliser WSL',
      reqArchivo: 'Programme wsl.exe',
      reqMotor: 'Moteur WSL',
      reqMaquinaVirtual: 'Plateforme de machine virtuelle',
      reqSubsistema: 'Sous-système Windows pour Linux',
      reqVirtualizacion: 'Virtualisation dans le micrologiciel (BIOS/UEFI)',
      reqReinicio: 'Redémarrage en attente dans Windows',
      valEncontrado: 'Trouvé',
      valNoEncontrado: 'Introuvable',
      valResponde: 'Répond',
      valNoResponde: 'Ne répond pas',
      valActivada: 'Activée',
      valDesactivada: 'Désactivée',
      valSi: 'Oui',
      valNo: 'Non',
      valDesconocido: 'Inconnu',
      reqNota:
        'Ce qui apparaît comme « Inconnu » n’a pas pu être lu sans droits d’administrateur ; cela ne signifie pas qu’il y a un problème.',
      virtApagada:
        'La virtualisation est désactivée dans le micrologiciel (BIOS/UEFI) et WSL ne peut pas fonctionner ainsi. Cela ne se change pas depuis Windows : redémarrez, ouvrez la configuration du micrologiciel (souvent avec Suppr, F2 ou F10 au démarrage) et activez « Intel Virtualization Technology » ou « SVM Mode » (AMD).',
      intro:
        'WSL permet d’utiliser Linux dans Windows. Ce guide vous accompagne pas à pas et ne modifie rien sur votre ordinateur sans votre confirmation.',
      noDisponible: 'WSL n’est pas disponible sur cet ordinateur.',
      sinDistribuciones: 'WSL n’a aucune distribution installée.',
      distribucion: 'Distribution',
      estado: 'État',
      version: 'Version',
      porDefecto: 'Par défaut',
      interna: 'Interne à Docker Desktop : non ouverte',
      abrirTerminal: 'Ouvrir un terminal',
      puertos:
        'WSL publie lui-même les ports d’une distribution sur 127.0.0.1 ; WolfCore Dev n’ouvre ni ne redirige aucun port.',
      abierta: 'Terminal ouvert.',
      windowsTitulo: 'Options de Windows',
      windowsTexto:
        'Toujours à portée de main, quel que soit l’état de WSL : ouvrir la fenêtre Fonctionnalités de Windows ou installer WSL avec PowerShell en administrateur (Windows demandera l’autorisation ; vous confirmez d’abord ici).',
      instalarPs: 'Installer WSL avec PowerShell (administrateur)…',
      comandoPs: 'Commande équivalente, à exécuter vous-même dans PowerShell en administrateur :',
      caracteristicasNo:
        'Impossible d’ouvrir Fonctionnalités de Windows. Ouvrez-les vous-même : cliquez sur Démarrer, tapez « fonctionnalités de Windows » et choisissez « Activer ou désactiver des fonctionnalités Windows ».',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Créer un point de restauration',
      puntoDlgTexto:
        'Windows demandera les droits d’administrateur (UAC) pour créer un point de restauration avec Checkpoint-Computer. Rien d’autre ne change ; si la Protection du système est désactivée, il n’est pas créé.',
      puntoDlgBoton: 'Créer avec les droits d’administrateur',
      dlgTitulo: 'Passer de Windows Famille à Pro',
      dlgPasos:
        'Avec une seule demande de droits d’administrateur (UAC), ceci sera exécuté, dans cet ordre :',
      dlgClave:
        'La clé est la clé générique publique de Microsoft pour la mise à niveau d’édition ; ce n’est pas une licence et elle n’active pas Windows.',
      dlgReinicio:
        'Le changement se termine par un redémarrage effectué par Windows lui-même (changepk.exe), et non par WolfCore Dev, et il peut avoir lieu dès la fin. Enregistrez votre travail AVANT de confirmer.',
      dlgEntiendo:
        'Je comprends que Windows restera non activé tant que je n’aurai pas acheté de licence',
      dlgBoton: 'Passer à Pro avec les droits d’administrateur',
      resHecho:
        'Les étapes ont été exécutées. Windows redémarrera l’ordinateur ou vous demandera de redémarrer pour terminer : enregistrez votre travail.',
      resCancelado: 'La demande de droits d’administrateur a été annulée : rien n’a été modifié.',
      resTiempo:
        'Le délai d’attente est dépassé. On ignore jusqu’où le changement est allé ; vérifiez l’édition.',
      resFallo: 'Le changement ne s’est pas terminé correctement. Consultez le journal ci-dessous.',
      aviso:
        'Cela passe l’édition à Pro avec la clé générique publique de Microsoft pour la mise à niveau d’édition (ce n’est pas une licence). Windows restera en Pro NON ACTIVÉ jusqu’à ce que vous achetiez et saisissiez une licence Windows Pro d’origine.',
      antesTitulo: 'Avant de commencer',
      antesTexto:
        'Enregistrez et fermez votre travail : Windows redémarre pendant le changement. Nous vous recommandons de créer d’abord un point de restauration.',
      puntoBoton: 'Créer un point de restauration',
      puntoAyuda:
        'Cela demande les droits d’administrateur. Ne fonctionne que si la Protection du système est activée sur le lecteur de Windows.',
      puntoCreado: 'Point de restauration créé.',
      puntoApagada:
        'Création impossible : la Protection du système semble désactivée. Vous pouvez l’activer dans « Protection du système », ou continuer sans point de restauration à vos risques.',
      puntoCancelado:
        'La demande de droits d’administrateur a été annulée : aucun point de restauration n’a été créé.',
      puntoTiempo:
        'Le délai d’attente est dépassé : on ignore s’il a été créé. Vérifiez dans « Protection du système ».',
      puntoFallo: 'Impossible de créer le point de restauration.',
      cambiar: 'Passer à Windows Pro…',
      releer: 'Revérifier l’édition',
      intro:
        'Affiche l’édition de Windows de cet ordinateur et, s’il s’agit de Famille, vous guide pour passer à Pro. La lecture de l’édition ne demande pas de droits d’administrateur.',
      edicion: 'Édition',
      home: 'Windows Famille',
      pro: 'Pro ou supérieure',
      otra: 'Autre édition',
      noLeida: 'Impossible de lire l’édition de Windows.',
      guiaHome:
        'Cet ordinateur a Windows Famille. Vous pouvez passer à Pro d’ici, mais lisez d’abord ce que cela implique.',
      pasos:
        'Une fois terminé et l’ordinateur redémarré, Windows sera en Pro, non activé. Pour l’activer, achetez et saisissez une licence Windows Pro d’origine dans Paramètres › Activation.',
      abrir: 'Acheter ou saisir une licence (Activation)',
      noAbrio: 'Ouverture impossible. Ouvrez Paramètres › Système › Activation.',
      yaPro: 'Cet ordinateur dispose déjà d’une édition Pro ou supérieure.',
      sinClaves:
        'WolfCore Dev n’inclut ni activateurs ni outils tiers et ne demande ni ne conserve jamais de clés de produit. Il utilise seulement la clé générique publique de Microsoft pour changer d’édition, qui n’est pas une licence.',
      version: 'Version',
      compilacion: (c: string) => `build ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language : le passage à Pro échoue souvent',
      soloIdiomaTexto:
        "Cette édition (Home Single Language) est livrée d'origine sur de nombreux ordinateurs portables. Avec la clé générique de Windows Pro, Windows refuse généralement le changement avec une erreur, car cette édition ne prend pas en charge la mise à niveau par clé générique. Options, aucune n'étant obligatoire :",
      soloIdiomaOpciones: [
        "Essayer quand même : rien n'est endommagé en cas d'échec, et sur certaines versions cela fonctionne.",
        'Acheter une licence Windows Pro et la saisir dans Paramètres › Activation : Windows effectue la mise à niveau avec cette licence.',
        "Rester sous Home si vous n'avez pas besoin des fonctions de Pro : WSL 2 et Docker Desktop fonctionnent sous Home.",
      ],
      proteccionTitulo: 'Protection du système',
      proteccionQue:
        "La Protection du système est la fonction de Windows qui conserve des copies de l'état du système (points de restauration). Si le changement d'édition se passe mal, cette copie permet de revenir en arrière.",
      proteccionPorque:
        "Il est important de l'activer avant de changer d'édition : sans elle, le point de restauration ne peut pas être créé et, en cas de problème, aucune copie ne sera disponible pour revenir en arrière.",
      proteccionEstado: 'État',
      proteccionActiva: 'Activée',
      proteccionApagada: 'Désactivée',
      proteccionDesconocida: 'Vérification impossible',
      proteccionReleer: 'Vérifier à nouveau',
      proteccionDirectiva:
        "Une stratégie de cet ordinateur (de votre organisation ou de l'administrateur) la désactive : il est impossible de l'activer depuis la fenêtre de Windows.",
      proteccionPasosTitulo: "Comment l'activer",
      proteccionPasos: [
        'Appuyez sur Win + R, saisissez SystemPropertiesProtection et appuyez sur Entrée (ou utilisez le bouton ci-dessous).',
        'Sous « Paramètres de protection », choisissez le lecteur C: (Système).',
        'Cliquez sur « Configurer… ».',
        'Cochez « Activer la protection du système ».',
        'Sous « Utilisation maximale », laissez entre 5 % et 10 % du disque.',
        'Cliquez sur « OK » et fermez la fenêtre. Cliquez ensuite sur « Vérifier à nouveau ».',
      ],
      proteccionAbrir: 'Ouvrir la Protection du système',
      proteccionNoAbrio:
        "Impossible de l'ouvrir. Appuyez sur Win + R, saisissez SystemPropertiesProtection et appuyez sur Entrée.",
      puntoTitulo: 'Point de restauration',
      puntoNecesitaProteccion:
        "Activez d'abord la Protection du système (ci-dessus) : si elle est désactivée, le point ne peut pas être créé et aucune autorisation n'est demandée.",
      puntoReciente:
        "Un point récent existe déjà ; Windows n'en crée qu'un toutes les 24 h. Ce point vous permet de revenir en arrière, vous pouvez continuer.",
    },
    ohMyPosh: {
      politicaRebaja:
        "Attention : votre stratégie actuelle est plus stricte que celle d'origine (AllSigned ou définie explicitement). La passer à RemoteSigned RÉDUIT la sécurité de votre utilisateur : les scripts locaux n'auront plus besoin de signature.",
      politica: "Stratégie d'exécution de PowerShell",
      politicaBloquea: (politica: string) =>
        `PowerShell n'autorise pas l'exécution de votre profil (stratégie actuelle : ${politica}), donc Oh My Posh n'apparaît pas.`,
      politicaDirectiva:
        'Une stratégie de votre organisation impose ce réglage : WolfCore Dev ne peut pas le modifier.',
      politicaCorregir: 'Autoriser mon profil (RemoteSigned, mon utilisateur seulement)',
      politicaExplica:
        "La stratégie passera à RemoteSigned pour votre utilisateur seulement (sans administrateur) : vos propres scripts, comme le profil, pourront s'exécuter et les scripts téléchargés depuis Internet resteront soumis à signature. Rien n'est modifié sur l'ordinateur ni pour les autres utilisateurs.",
      politicaSi: 'Oui, la modifier pour mon utilisateur',
      politicaHecha:
        'Terminé : PowerShell peut maintenant exécuter votre profil. Ouvrez un nouveau terminal pour le vérifier.',
      politicaSigue:
        "La stratégie bloque toujours le profil : une autre règle de l'ordinateur la fixe peut-être. Essayez dans un nouveau terminal.",
      fuenteInstalar: 'Installer la police Meslo',
      fuenteInstalando: 'Installation de la police…',
      fuenteInstalada:
        'Police installée. Choisissez « MesloLGM Nerd Font » dans les paramètres de votre terminal et ouvrez un nouveau terminal.',
      fuenteAviso:
        "Le bouton télécharge la police Meslo (Nerd Font) depuis GitHub, du projet officiel Nerd Fonts, avec Oh My Posh lui-même, et l'installe pour votre utilisateur seulement, sans administrateur. Internet est nécessaire.",
      fuenteSitio: 'Ouvrir nerdfonts.com',
      abrirTerminal: 'Ouvrir un terminal',
      intro:
        'Oh My Posh affiche une invite colorée avec des infos Git dans PowerShell. WolfCore Dev le télécharge depuis sa version officielle (empreinte vérifiée) et n’écrit qu’un bloc balisé dans votre profil, avec aperçu et copie.',
      programa: 'Programme',
      instalado: (version: string) => `Installé (version ${version})`,
      noInstalado: 'Non installé',
      alterado:
        'Le fichier a changé depuis son installation : il ne sera pas utilisé. Réinstallez-le.',
      instalar: 'Installer Oh My Posh',
      instalando: 'Installation…',
      perfil: 'Profil PowerShell',
      perfilNoInstalado: 'non installé',
      vistaPrevia: 'Aperçu du profil',
      sinCambios: 'Aucun changement : le profil est déjà ainsi.',
      poner: 'Écrire dans le profil',
      quitar: 'Retirer le bloc',
      aplicado: 'Profil mis à jour. Ouvrez un nouveau terminal pour le voir.',
      copia: (ruta: string) => `Copie du profil précédent : ${ruta}`,
      fuente: 'Police Nerd Font',
      fuenteDetectada: 'Une Nerd Font est installée sur cet ordinateur.',
      fuenteNo:
        'Aucune Nerd Font détectée : sans elle, les icônes d’Oh My Posh s’affichent en carrés.',
      fuenteGuia:
        'Si vous préférez le faire à la main, exécutez cette commande dans PowerShell (sans administrateur) ou téléchargez une police sur nerdfonts.com. Choisissez-la ensuite dans les paramètres de votre terminal.',
      nota: 'WolfCore Dev n’exécute jamais votre profil : il écrit seulement le bloc entre les balises WolfCore Dev et le reste ne change pas.',
      hayBloque: 'Ce profil contient déjà le bloc de WolfCore Dev.',
    },
    lista: {
      ...p8Fr.lista,
      terminalRemota: terminalRemotaFr.lista,
      grabadorTerminal: r21Fr.terminal.lista,
      grabadorVoz: r21Fr.voz.lista,
      agenda: agendaFr.lista.agenda,
      reloj: agendaFr.lista.reloj,
      editorPdf: editoresFr.lista,
      utilidadesTerminal: piezasTerminalFr.lista,
      github: r19Fr.githubFicha,
      editarIa: r19Fr.editarIaFicha,
      crearImagenes: r19Fr.crearImagenesFicha,
      revisarProyecto: r19Fr.revisarFicha,
      saludDiscos: {
        nombre: 'Santé des disques',
        descripcion: 'État de chaque disque, ses événements et comment le verdict est établi.',
      },
      analizadorUrl: {
        nombre: 'Analyseur d’URL',
        descripcion:
          'Décomposez une URL, modifiez ses paramètres et repérez le pistage et les liens suspects, sans quitter cet ordinateur.',
      },
      areaJuego: {
        nombre: 'Bac à sable de code',
        descripcion: p11eFr.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Voix en texte',
        descripcion:
          'Transcrire un fichier audio ou votre voix avec whisper.cpp, sans rien envoyer hors de cet ordinateur.',
      },
      textoAVoz: {
        nombre: 'Texte en voix',
        descripcion:
          'Écouter un texte avec des voix neuronales naturelles qui fonctionnent sur cet ordinateur, avec sherpa-onnx.',
      },
      imagenATexto: {
        nombre: 'Image en texte (OCR)',
        descripcion:
          'Lire le texte d’une image ou d’une capture avec Tesseract, sans rien envoyer hors de cet ordinateur.',
      },
      descomprimir: {
        nombre: 'Décompresser',
        descripcion:
          'Ouvrir une archive (ZIP, 7z, RAR, tar.gz…), voir son contenu et l’extraire avec une protection contre les archives malveillantes.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Distributions Linux et un terminal à l’intérieur.',
      },
      portapapeles: r21Fr.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Machine de test',
        descripcion:
          'Essayer quelque chose dans une machine jetable effacée à la fermeture. Sous Windows, elle utilise Windows Sandbox ; sous Linux, QEMU ; sous macOS, UTM ou QEMU.',
      },
      edicionWindows: {
        nombre: 'Famille vers Pro',
        descripcion: 'Édition de Windows et guide officiel pour passer à Pro.',
      },
      ohMyPosh: {
        nombre: 'Personnaliser le terminal',
        descripcion:
          'Police Nerd Font, thème Oh My Posh et apparence de Windows Terminal ; guide pour Linux et macOS.',
      },
      chmod: {
        nombre: 'Permissions chmod',
        descripcion: 'Cases, octal et symbolique, pour les serveurs Linux et macOS.',
      },
      qr: {
        nombre: 'Générateur de QR',
        descripcion: 'À partir d’un texte ou du lien d’un tunnel ; PNG.',
      },
      json: { nombre: 'JSON', descripcion: 'Formater, valider et minifier, avec arborescence.' },
      regex: {
        nombre: 'Expressions régulières',
        descripcion: 'Testeur avec correspondances, groupes et référence.',
      },
      diff: {
        nombre: 'Comparer des textes',
        descripcion: 'Différences côte à côte, y compris de fichiers.',
      },
      tiempo: { nombre: 'Temps', descripcion: 'Timestamp ↔ date, avec fuseau horaire.' },
      puertos: {
        nombre: 'Ports et processus',
        descripcion: 'Ce qui écoute sur chaque port, et terminer le processus.',
      },
      bom: {
        nombre: 'Nettoyage du BOM UTF-8',
        descripcion: 'Retire le BOM de fichiers ou de dossiers.',
      },
      certificados: {
        nombre: 'Certificats',
        descripcion: 'Émettre avec la CA de WolfCore Dev pour n’importe quel nom.',
      },
      wireguard: r28Fr.ficha,
      optimizarWindows: r29Fr.ficha,
      inicioWindows: r29Fr.fichaInicio,
      appsWindows: r29Fr.fichaApps,
      servidoresDns: r29Fr.fichaServidoresDns,
      cripto: {
        nombre: 'Crypto',
        descripcion: 'Hash, base64, URL, UUID, mots de passe et JWT.',
      },
      markdown: { nombre: 'Aperçu Markdown', descripcion: 'Écrivez et voyez le résultat.' },
      entorno: { nombre: 'Environnement du système', descripcion: 'PATH, versions et variables.' },
      buscar: {
        nombre: 'Recherche',
        descripcion: 'Texte dans les noms et le contenu d’un projet, dossier ou fichier.',
      },
      infoArchivo: {
        nombre: 'Informations sur un fichier',
        descripcion: 'Taille, type et hashes d’un fichier.',
      },
      inspectorHttp: {
        nombre: 'Inspecteur de webhooks',
        descripcion:
          'Recevoir et examiner des requêtes HTTP et des webhooks sur une adresse locale.',
      },
      clienteHttp: {
        nombre: 'Client HTTP',
        descripcion: 'Tester des API : requêtes, environnements, collections et historique.',
      },
      websocket: {
        nombre: 'Client WebSocket',
        descripcion: 'Se connecter, envoyer et voir les messages.',
      },
      contrasenas: {
        nombre: 'Mots de passe',
        descripcion:
          'Générer des mots de passe robustes et mesurer la force d’un mot de passe, sans quitter l’ordinateur.',
      },
      qrWifi: {
        nombre: 'QR Wi-Fi',
        descripcion: 'Code QR pour que d’autres se connectent à votre réseau.',
      },
      imagenes: {
        nombre: 'Images',
        descripcion:
          'Convertir entre formats (PNG, JPEG, WebP, GIF, BMP, ICO…), compresser, redimensionner, vectoriser en SVG et améliorer avec l’IA.',
      },
      comprimir: {
        nombre: 'ZIP et PDF',
        descripcion: 'Compresser fichiers et dossiers en ZIP et optimiser les PDF.',
      },
      conversor: {
        nombre: 'Convertisseur de documents',
        descripcion: 'Convertir Word, Excel, PDF, CSV et Markdown sans quitter cet ordinateur.',
      },
      captura: {
        nombre: 'Capture d’écran',
        descripcion:
          'Capturez une zone, une fenêtre ou l’écran avec un éditeur rapide, ou enregistrez-le en vidéo.',
      },
      guiaTuneles: {
        nombre: 'Guide des tunnels',
        descripcion: 'Cloudflare et ngrok pas à pas, avec des commandes à copier.',
      },
      guiaHttp: {
        nombre: 'Guide HTTP',
        descripcion: 'Codes d’état et méthodes, avec recherche et exemples.',
      },
      guiaGit: {
        nombre: 'Guide de Git et GitHub',
        descripcion:
          'Commandes et façons de travailler, avec un laboratoire pour s’exercer sans risque.',
      },
      limpiezaDisco: {
        nombre: 'Nettoyage du disque',
        descripcion:
          'Analyse et supprime les fichiers temporaires et les caches régénérables, avec aperçu et confirmation.',
      },
      editor: {
        nombre: 'Éditeur de code',
        descripcion:
          'Modifiez des fichiers texte avec coloration, copie préalable et enregistrement confirmé.',
      },
      compartir: {
        nombre: 'Partager un dossier ou un fichier',
        descripcion:
          'Publiez un dossier ou un fichier sur internet avec un lien temporaire, en lecture seule.',
      },
      miRed: {
        nombre: 'Mon réseau',
        descripcion:
          'Dossiers partagés par cet ordinateur, appareils du réseau local et test de débit. Sans contrôle à distance.',
      },
      usoDisco: {
        nombre: 'Utilisation du disque',
        descripcion:
          'Ce qui occupe de la place sur un lecteur ou un dossier : arborescence, plus gros fichiers et dossiers, par extension.',
      },
      diffCarpetas: {
        nombre: 'Différences de dossiers',
        descripcion:
          'Compare deux dossiers : seulement dans l’un, seulement dans l’autre et différents, avec les différences de chaque fichier.',
      },
      nit: {
        nombre: 'Chiffre de contrôle du NIT',
        descripcion:
          'Calculer le chiffre de contrôle d’un NIT colombien (DIAN) et copier le NIT complet.',
      },
      listaComas: {
        nombre: 'Liste ↔ virgules',
        descripcion:
          'Transformer une liste (une valeur par ligne, comme une colonne Excel) en valeurs séparées par des virgules pour SQL, et inversement.',
      },
    },
    secciones: {
      codigo: 'Code',
      red: 'Réseau',
      seguridad: 'Sécurité',
      archivos: 'Fichiers et médias',
      sistema: 'Système',
    },
    tarjetas: {
      ...p8Fr.tarjetas,
      clienteHttp: {
        nombre: 'Client HTTP',
        descripcion:
          'Tester des API et recevoir des webhooks : requêtes, collections, historique et inspecteur.',
      },
      comparar: {
        nombre: 'Comparer',
        descripcion: 'Textes et dossiers : les différences côte à côte.',
      },
      qr: {
        nombre: 'QR',
        descripcion:
          'À partir d’un texte ou d’un lien, ou pour que d’autres rejoignent votre Wi-Fi.',
      },
      guias: {
        nombre: 'Guides',
        descripcion: 'HTTP, tunnels et Git, avec des exemples et des commandes à copier.',
      },
    },
    pestanas: {
      ...p8Fr.pestanas,
      diff: 'Textes',
      diffCarpetas: 'Dossiers',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'Client',
      inspectorHttp: 'Inspecteur de webhooks',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Tunnels',
      guiaGit: 'Git',
      optimizarWindows: 'Réglages',
      inicioWindows: 'Programmes au démarrage',
      appsWindows: 'Applications Windows',
      servidoresDns: 'Serveurs DNS',
    },
    grabar: {
      ayuda:
        'WolfCore Dev n’a pas d’enregistreur propre : il ouvre celui que votre système fournit déjà. La vidéo est enregistrée là où cet outil la range.',
      abrir: 'Ouvrir l’enregistreur',
      abierta:
        'L’Outil Capture d’écran est ouvert. Choisissez la zone de l’écran et cliquez sur Démarrer.',
      noSePudo:
        'Impossible d’ouvrir l’Outil Capture d’écran d’ici. Utilisez l’un des raccourcis du guide.',
      guiaTitulo: 'Comment enregistrer sur votre système',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Appuyez sur Win + Maj + R pour enregistrer avec l’Outil Capture d’écran.',
            'S’il n’est pas à jour, appuyez sur Win + Alt + R pour enregistrer avec la Xbox Game Bar.',
            'Arrêtez l’enregistrement avec le bouton de la barre qui apparaît en haut.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Appuyez sur Cmd + Maj + 5 pour ouvrir la barre de capture.',
            'Choisissez d’enregistrer tout l’écran ou une partie sélectionnée.',
            'Cliquez sur Enregistrer puis, pour terminer, sur le bouton d’arrêt de la barre des menus.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'Chaque bureau fournit son enregistreur : dans GNOME, Ctrl + Alt + Maj + R ; dans KDE, Spectacle.',
            'Si vous n’en avez aucun, installez OBS Studio ou SimpleScreenRecorder depuis votre gestionnaire de paquets.',
          ],
        },
      },
    },
    errores: {
      jsonVacio: 'Saisissez ou collez un JSON.',
      jsonInvalido: (linea: number, columna: number) =>
        `JSON non valide : vérifiez la ligne ${linea}, colonne ${columna}.`,
      banderas:
        'Drapeaux non valides : utilisez uniquement d, g, i, m, s, u, v ou y, sans répétition.',
      regex: (detalle: string | null) =>
        detalle ? `Expression non valide : ${detalle}` : 'Expression non valide.',
      regexDetalle: {
        corchete: 'il manque un crochet fermant « ] ».',
        parentesis: 'il manque une parenthèse fermante « ) ».',
        parentesisSobra: 'une parenthèse fermante « ) » n’a pas de parenthèse ouvrante.',
        nadaQueRepetir: 'un quantificateur (« * », « + », « ? » ou « {} ») n’a rien à répéter.',
        barraAlFinal: 'le motif ne peut pas se terminer par une barre oblique inverse.',
        rangoInvertido:
          'un intervalle d’une classe de caractères est inversé (par exemple « z-a »).',
        cuantificador: 'le quantificateur « {} » est incomplet ou ses nombres sont inversés.',
        grupo: 'le nom ou la forme d’un groupe n’est pas valide.',
        escape: 'une séquence d’échappement avec barre oblique inverse n’est pas valide.',
      },
      trabajador: 'Impossible d’exécuter l’opération en arrière-plan.',
      diffLento: 'Les textes sont trop différents pour être comparés à temps.',
      base64: 'Base64 non valide.',
      utf8: 'Le contenu décodé n’est pas du texte UTF-8.',
      url: 'Séquence d’URL non valide.',
      coste: (max: number) => `Le coût de bcrypt doit être compris entre 4 et ${max}.`,
      jwtPartes: 'Le JWT doit avoir trois parties séparées par un point.',
      jwtCabecera: 'Impossible de lire l’en-tête du JWT.',
      jwtCarga: 'Impossible de lire le contenu (payload) du JWT.',
      longitud: 'La longueur doit être comprise entre 4 et 256.',
      sinConjuntos: 'Choisissez au moins un type de caractère.',
      sinDominios: 'Saisissez au moins un nom ou une IP.',
      muchosDominios: (max: number) => `Au maximum ${max} noms par certificat.`,
    },
    qr: {
      texto: 'Texte ou URL',
      textoAyuda: 'Le QR est généré sur l’ordinateur ; rien ne sort sur le réseau.',
      tunel: 'Lien de tunnel d’un projet',
      sinTuneles: 'Aucun tunnel actif',
      descargar: 'Télécharger le PNG',
      vacio: 'Saisissez quelque chose pour générer le code.',
      largo: 'Le texte est trop long pour un QR.',
    },
    json: {
      entrada: 'JSON',
      formatear: 'Formater',
      minificar: 'Minifier',
      validar: 'Valider',
      valido: 'JSON valide.',
      resultado: 'Résultat',
      arbol: 'Arborescence',
      mas: (n: number) => `… ${n} de plus`,
    },
    regex: {
      recortado: 'Seuls les 200 000 premiers caractères du texte sont testés.',
      patron: 'Motif',
      banderas: 'Drapeaux',
      texto: 'Texte de test',
      coincidencias: (n: number, truncado: boolean) =>
        `${n} ${n === 1 ? 'correspondance' : 'correspondances'}${truncado ? ' (les premières sont affichées)' : ''}`,
      sinCoincidencias: 'Aucune correspondance.',
      tiempo:
        'L’expression a pris trop de temps et a été interrompue (possible retour arrière catastrophique).',
      grupo: (n: number) => `Groupe ${n}`,
      referencia: 'Aide-mémoire',
      tabla: [
        ['.', 'N’importe quel caractère (sauf saut de ligne sans s)'],
        ['\\d \\w \\s', 'Chiffre, lettre/nombre/_ et espace'],
        ['\\D \\W \\S', 'Le contraire des précédents'],
        ['[abc] [^abc]', 'Un de la liste / aucun de la liste'],
        ['^ $', 'Début et fin (de ligne avec m)'],
        ['\\b', 'Limite de mot'],
        ['* + ?', 'Zéro ou plus, un ou plus, facultatif'],
        ['{n,m}', 'Entre n et m répétitions'],
        ['*? +?', 'Version paresseuse'],
        ['(…) (?<nombre>…)', 'Groupe de capture et groupe nommé'],
        ['(?:…)', 'Groupe sans capture'],
        ['(?=…) (?!…)', 'Suivi de / non suivi de'],
        ['a|b', 'Alternative'],
        ['g i m s u y', 'Global, insensible à la casse, multiligne, point total, Unicode, collant'],
      ] as [string, string][],
    },
    diff: {
      vacio: 'Saisissez ou chargez du texte à comparer.',
      original: 'Original',
      modificado: 'Modifié',
      cargarArchivo: 'Charger un fichier',
      comparar: 'Comparer',
      resumen: (mas: number, menos: number) => `+${mas} · −${menos} lignes`,
      iguales: 'Les textes sont identiques.',
      soloFinal: 'Ils ne diffèrent que par le saut de ligne final.',
      archivoGrande: 'Le fichier dépasse 5 Mo ; choisissez-en un plus petit.',
      textoGrande: 'Chaque texte peut faire au maximum 5 Mo.',
      truncado: (mostradas: number, total: number) =>
        `Les ${mostradas} premières lignes sur ${total} sont affichées.`,
    },
    tiempo: {
      timestamp: 'Timestamp (secondes ou millisecondes)',
      fecha: 'Date (AAAA-MM-JJ HH:mm:ss)',
      zona: 'Fuseau horaire',
      ahora: 'Maintenant',
      segundos: 'Secondes',
      milisegundos: 'Millisecondes',
      iso: 'ISO 8601 (UTC)',
      enZona: 'Dans le fuseau choisi',
      desplazamiento: 'Décalage',
      relativo: 'Relatif',
      detectado: (unidad: 's' | 'ms' | 'us' | 'ns'): string =>
        ({
          s: 'Lu en secondes',
          ms: 'Lu en millisecondes',
          us: 'Lu en microsecondes',
          ns: 'Lu en nanosecondes',
        })[unidad],
      timestampInvalido: 'Saisissez uniquement des chiffres (un signe est permis).',
      fechaInvalida: 'Utilisez le format AAAA-MM-JJ HH:mm[:ss] avec une vraie date.',
      zonaInvalida: 'Fuseau horaire inconnu.',
    },
    puertos: {
      filtro: 'Filtrer par port, PID ou nom',
      actualizar: 'Actualiser',
      columnas: {
        puerto: 'Port',
        protocolo: 'Protocole',
        proceso: 'Processus',
        pid: 'PID',
        direcciones: 'Adresses',
        acciones: 'Actions',
      },
      propio: 'WolfCore Dev',
      sistema: 'Système',
      finalizar: 'Terminer',
      noFinalizable: 'Les processus du système et ceux de WolfCore Dev ne se terminent pas d’ici.',
      confirmarTitulo: 'Terminer le processus',
      confirmarTexto: (nombre: string, pid: number) =>
        `"${nombre}" (PID ${pid}) sera fermé sans enregistrement. Pour confirmer, saisissez le nom du processus :`,
      finalizado: (nombre: string) => `${nombre} a été terminé.`,
      vacio: 'Aucun port utilisé, ou ils n’ont pas pu être lus.',
    },
    bom: {
      ocupado:
        'Le fichier est en lecture seule ou ouvert dans un autre programme. Il n’a pas été modifié.',
      explicacionResumen: 'Montre quels fichiers ont un BOM et garde une copie avant de nettoyer',
      explicacion:
        'On commence par afficher quels fichiers ont un BOM ; au nettoyage, une copie .bak-bom de chacun est enregistrée. node_modules, vendor, .git et les binaires sont ignorés.',
      elegirArchivos: 'Choisir des fichiers',
      elegirCarpeta: 'Choisir un dossier',
      seleccion: (n: number) => `${n} ${n === 1 ? 'chemin choisi' : 'chemins choisis'}`,
      analizar: 'Analyser',
      limpiar: 'Retirer le BOM',
      confirmar: (n: number) =>
        `Le BOM de ${n} ${n === 1 ? 'fichier' : 'fichiers'} sera retiré (avec copie). Continuer ?`,
      conBom: (n: number) => `${n} ${n === 1 ? 'fichier avec BOM' : 'fichiers avec BOM'}`,
      sinBom: 'Aucun fichier n’a de BOM.',
      limpiados: (n: number) => `${n} ${n === 1 ? 'fichier nettoyé' : 'fichiers nettoyés'}.`,
      copia: 'Copie',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `« ${nombre} » n’est ni un nom ni une IP valide : utilisez des lettres sans accents, des chiffres et des tirets (sans espaces ni symboles).`,
      comodinInvalido: (nombre: string): string =>
        `« ${nombre} » n’est pas un joker valide : utilisez *. au début et un domaine de deux parties ou plus (par exemple *.monsite.test).`,
      ipInvalida: (nombre: string): string =>
        `« ${nombre} » n’est pas une IP valide : chaque nombre va de 0 à 255.`,
      demasiadoLargo: (nombre: string): string =>
        `« ${nombre} » est trop long : 253 caractères au maximum au total et 63 par partie entre les points.`,
      sinCa:
        'L’autorité de certification (CA) de WolfCore Dev est absente : installez-la pour pouvoir émettre des certificats.',
      instalarCa: 'Installer la CA',
      explicacionResumen: 'Signe un certificat avec l’autorité locale de WolfCore Dev',
      explicacion:
        'Signe un certificat avec la CA locale de WolfCore Dev. Le .crt est enregistré où vous voulez et la clé (.key) à côté ; la clé ne passe jamais par l’interface.',
      dominios: 'Noms ou IP (séparés par un espace, une virgule ou un saut de ligne)',
      ejemplo: 'monapp.test, *.monapp.test, 127.0.0.1',
      emitir: 'Émettre et enregistrer',
      guardado: 'Certificat enregistré',
      certificado: 'Certificat',
      clave: 'Clé',
    },
    cripto: {
      texto: 'Texte',
      hash: 'Hash',
      calcular: 'Calculer',
      bcrypt: 'bcrypt',
      bcryptCoste: 'Coût de bcrypt',
      bcryptTrunca: 'bcrypt n’utilise que les 72 premiers octets du texte.',
      bcryptVerificar: 'Hash bcrypt à vérifier',
      verificar: 'Vérifier',
      coincide: 'Le texte correspond au hash.',
      noCoincide: 'Le texte ne correspond pas au hash.',
      base64: 'Base64',
      base64Url: 'Variante URL',
      codificar: 'Encoder',
      decodificar: 'Décoder',
      url: 'Encoder l’URL',
      decodificarUrl: 'Décoder l’URL',
      codificarBase64: 'Encoder en base64',
      decodificarBase64: 'Décoder le base64',
      pestanaCodificar: 'Base64 / URL',
      pestanaGenerar: 'UUID et mots de passe',
      uuid: 'UUID v4',
      generar: 'Générer',
      generarDiez: 'Générer 10',
      contrasena: 'Mot de passe aléatoire',
      longitud: 'Longueur',
      mayusculas: 'A-Z',
      minusculas: 'a-z',
      numeros: '0-9',
      simbolos: 'Symboles',
      jwt: 'Décoder un JWT',
      jwtVence: (fecha: string) => 'Expire le : ' + fecha,
      jwtEmitido: (fecha: string) => 'Émis le : ' + fecha,
      jwtToken: 'Jeton',
      cabecera: 'En-tête',
      carga: 'Contenu (payload)',
      firmaNoVerificada:
        'Signature non vérifiée : le contenu est affiché tel quel et peut avoir été modifié.',
      vencido: 'Le jeton a expiré (exp).',
      vigente: 'Le jeton n’a pas expiré (exp).',
      salida: 'Résultat',
    },
    markdown: {
      copiarHtml: 'Copier le HTML',
      entrada: 'Markdown',
      vista: 'Aperçu',
      ejemplo:
        '# Titre\n\nTexte en **gras**, en _italique_ et un [lien](https://example.com).\n\n- Un\n- Deux\n\n```\ncode\n```\n',
      seguro:
        'Le HTML brut est affiché comme du texte, les liens dangereux sont écartés et les images ne sont pas chargées.',
      imagenOmitida: (alt: string) => `[image${alt ? ` : ${alt}` : ''}]`,
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'Un programme sans droits d’administrateur peut modifier ce dossier ; l’ajouter au PATH du système est risqué.',
        abrirRespaldo: 'Ouvrir la copie comme proposition',
        respaldoAjeno:
          'Cette copie date d’une session précédente : elle ne s’applique pas en un clic. Ouvrez-la comme proposition et enregistrez-la normalement (aperçu, « Oui » et autorisation d’administrateur).',
        rutaRealDe: 'Chemin réel : {ruta}',
        deshacerVista: 'Voici ce qui sera enregistré si vous confirmez :',
        razones: {
          vacia: 'vide',
          punto_y_coma: 'contient « ; »',
          comillas: 'contient des guillemets',
          control: 'contient des caractères de contrôle',
          caracteres: 'contient des caractères non valides (< > | ? *)',
          porcentaje: 'un « % » sans pareil',
          larga: 'est trop longue',
        },
        ayuda:
          'Chaque ligne est un dossier du PATH. « Valeur » est ce qui est enregistré (avec %VARIABLES%) et « Chemin réel » le résultat une fois développé. Les modifications ne sont enregistrées qu’en cliquant sur « Enregistrer ».',
        ambitoUsuario: 'Utilisateur',
        ambitoSistema: 'Système',
        sistemaAviso:
          'Le PATH du système concerne tous les utilisateurs de cet ordinateur. Ici il est en lecture seule : pour le modifier, cliquez sur « Modifier » puis, à l’enregistrement, confirmez par « Oui » et acceptez l’autorisation d’administrateur de Windows.',
        editarSistema: 'Modifier',
        colValor: 'Valeur',
        colReal: 'Chemin réel',
        colEstado: 'État',
        noExiste: 'N’existe pas',
        repetida: 'En double',
        sinVariable: 'Variable non définie',
        red: 'Chemin réseau (non vérifié)',
        subir: 'Monter',
        bajar: 'Descendre',
        editar: 'Modifier',
        borrar: 'Supprimer',
        aceptar: 'OK',
        anadirCarpeta: 'Ajouter un dossier…',
        anadirEscrita: 'Ou saisissez un chemin ou %VARIABLE%\\dossier',
        anadir: 'Ajouter',
        quitarInexistentes: 'Retirer les inexistants ({n})',
        quitarRepetidas: 'Retirer les doublons ({n})',
        recargar: 'Recharger',
        abrirVariables: 'Ouvrir les variables d’environnement',
        resultado: 'Résultat',
        longitud: '{n} caractères sur {max}',
        longitudAviso: 'Plus de {n} caractères : certains anciens programmes le tronquent.',
        excede:
          'Dépasse le maximum de {n} caractères : impossible d’enregistrer. Supprimez des entrées.',
        cambios: 'Modifications',
        agregada: 'Ajoutée',
        quitada: 'Retirée',
        movida: 'Déplacée',
        sinCambios: 'Aucune modification non enregistrée.',
        invalida: 'Entrée non valide : {razon}',
        guardar: 'Enregistrer',
        cancelar: 'Annuler',
        deshacer: 'Annuler le dernier enregistrement',
        respaldoFecha: 'Dernière sauvegarde : {fecha}',
        guardado: 'Enregistré. Une sauvegarde datée de la valeur précédente a été créée.',
        terminales:
          'Les terminaux déjà ouverts ne voient pas le changement : ouvrez un nouveau terminal.',
        sistemaTitulo: 'Modifier le PATH du SYSTÈME ?',
        sistemaTexto:
          'Cela concerne tous les utilisateurs de cet ordinateur. Windows demandera l’autorisation d’administrateur. Une copie datée de la valeur actuelle est d’abord enregistrée et vous pourrez annuler d’ici.',
        sistemaSi: 'Oui, modifier le PATH du système',
        deshacerTitulo: 'Annuler le dernier enregistrement ?',
        deshacerTexto:
          'La valeur de la sauvegarde du {fecha} sera restaurée. La valeur actuelle est aussi sauvegardée : vous pourrez annuler à nouveau.',
        deshacerSi: 'Oui, annuler',
        vacio: 'Le PATH est vide.',
      },
      discos: {
        repuestoValor: '{n} % (alarme du fabricant : {u} %)',
        ficha: {
          estimadoWolf: 'Estimation de WolfCore',
          estados: {
            ok: 'Correct',
            atencion: 'Attention',
            critico: 'Critique',
            sinDato: 'Sans donnée',
          },
          recomendacion: {
            excelente: 'Rien à faire. Continuez vos sauvegardes habituelles.',
            buena: 'Continuez à sauvegarder l’essentiel et consultez cet écran de temps en temps.',
            regular: 'Faites bientôt une sauvegarde et vérifiez ce disque plus souvent.',
            mala: 'Sauvegardez dès maintenant tout ce qui est important et prévoyez son remplacement.',
            noDisponible:
              'Sans données, rien de précis ne peut être recommandé ; faites vos sauvegardes comme d’habitude.',
          },
          explicacion: {
            excelente:
              'Le disque est en très bon état : Windows ne voit aucun problème et il n’y a aucun signe d’usure.',
            buena:
              'Le disque fonctionne bien. Il y a une usure normale due à l’usage, mais rien d’inquiétant.',
            regular:
              'Le disque présente des avertissements (usure, température ou erreurs). Il fonctionne encore, mais il faut le surveiller.',
            mala: 'Le disque montre des signes sérieux de défaillance. Il peut cesser de fonctionner à tout moment.',
            noDisponible:
              'Windows n’a pas fourni assez de données pour évaluer ce disque. Vous pouvez essayer la lecture avec les droits d’administrateur.',
          },
          niveles: {
            excelente: 'Excellente',
            buena: 'Bonne',
            regular: 'Moyenne',
            mala: 'Mauvaise',
            noDisponible: 'Indisponible',
          },
          salud: 'Santé',
          rendimiento: 'Performances',
          estimado: 'Estimé',
          tiempoEncendido: 'Durée de fonctionnement (jours)',
          escrito: 'Total des données écrites',
          escritoMotivo:
            'Windows ne fournit pas cette donnée sans un programme de lecture S.M.A.R.T. complet. Cet outil n’installe rien et ne demande pas d’autres autorisations pour l’obtenir.',
          vidaRestante: 'Durée de vie restante estimée (années)',
          vidaAgotada: 'Épuisée',
          vidaSinBase:
            'Impossible à estimer pour l’instant : l’usure mesurée est de 0 % ou des données manquent.',
          vidaHdd: 'Sans objet : un disque dur ne signale pas d’usure.',
          vidaUsada: 'Durée de vie utilisée',
          estimacion:
            'La santé et les performances sont des estimations indicatives calculées à partir de ce que fournit Windows (état, température, erreurs et usure). Ce ne sont ni une valeur du fabricant ni un test de vitesse.',
          rendimientoSin:
            'Sans lecture de la température ni des erreurs, il n’y a pas de base pour l’estimer.',
          atributos: 'Attributs fournis par Windows (type S.M.A.R.T.)',
          colAtributo: 'Attribut',
          colValor: 'Valeur',
          colEstado: 'État',
        },
        titulo: 'Santé des disques',
        intro:
          'L’état de chaque disque selon Windows, sans rien installer. Lecture seule : rien n’est modifié sur les disques.',
        actualizar: 'Actualiser',
        leerAdmin: 'Lire avec les droits d’administrateur',
        leerAdminAyuda:
          'Windows demandera votre autorisation (UAC) uniquement lorsque vous cliquerez sur ce bouton. Il ne fait que lire des données et ne se déclenche jamais de lui-même.',
        sinDiscos: 'Windows n’a signalé aucun disque physique.',
        numeroDisco: 'Disque {n}',
        unidades: 'Lecteurs : {u}',
        sinUnidades: 'Sans lettre de lecteur',
        formato: {
          particion: 'Table de partitions',
          sistemaArchivos: 'Système de fichiers',
          ayuda: {
            gpt: 'GPT est le format moderne : il gère les disques de plus de 2 To et de nombreuses partitions, et c’est celui des ordinateurs à démarrage UEFI.',
            mbr: 'MBR est l’ancien format : il n’exploite que 2 To et 4 partitions principales ; il sert aux ordinateurs à démarrage BIOS classique.',
            raw: 'RAW : le disque n’est pas initialisé (il n’a pas encore de table de partitions).',
          },
        },
        datosWolf: 'Données de WolfCore Dev',
        proyectos: 'Projets',
        tipoDesconocido: 'Type non indiqué',
        veredictos: {
          bien: 'Bon',
          atencion: 'Attention',
          critico: 'Critique',
          no_disponible: 'Indisponible',
        },
        motivos: {
          repuesto_bajo:
            "La réserve disponible du NVMe est tombée à {repuesto} % (l'alarme du fabricant est à {umbralRepuesto} %).",
          errores_medio:
            "Le disque NVMe enregistre {medio} erreurs de support et d'intégrité des données.",
          aviso_nvme:
            'Le disque NVMe a déclenché sa propre alerte critique (réserve faible, température, fiabilité dégradée ou lecture seule).',
          estado_warning: 'Windows signale l’état « Warning » (avertissement).',
          estado_unhealthy: 'Windows signale l’état « Unhealthy » (défaillant).',
          estado_operacional: 'L’état opérationnel indique une défaillance ({estado}).',
          errores_sin_corregir:
            'Il y a des erreurs non corrigées (lecture : {lectura}, écriture : {escritura}).',
          prediccion_fallo: 'Le disque prédit une panne (SMART).',
          desgaste: 'Usure de {desgaste} % (seuil : {umbral} %).',
          temperatura: 'Température de {temperatura} °C (limite : {limite} °C).',
          errores_corregidos_suben:
            'Les erreurs de lecture corrigées ont augmenté depuis la lecture précédente ({cantidad} au total).',
        },
        contadores: {
          repuesto: 'Réserve disponible (NVMe)',
          usoVida: 'Durée de vie utilisée (NVMe)',
          erroresMedio: "Erreurs de support et d'intégrité (NVMe)",
          datosLeidos: 'Total des données lues (NVMe)',
          apagados: 'Arrêts non sécurisés (NVMe)',
          temperatura: 'Température',
          desgaste: 'Usure',
          lecturaCorregidos: 'Erreurs de lecture corrigées',
          lecturaNoCorregidos: 'Erreurs de lecture non corrigées',
          escrituraCorregidos: 'Erreurs d’écriture corrigées',
          escrituraNoCorregidos: 'Erreurs d’écriture non corrigées',
          horas: 'Heures de fonctionnement',
          prediccion: 'Prédiction de panne',
        },
        noDisponible: 'Indisponible',
        noDisponibleMotivo: 'Indisponible ({motivo})',
        motivoSin: {
          admin: 'nécessite les droits d’administrateur',
          bus: 'ce type de connexion (USB ou RAID) n’expose pas de compteurs',
          no_soportado: 'le disque ou son contrôleur ne les prend pas en charge',
          no_leidos: 'Windows n’a renvoyé aucune valeur',
        },
        prediccionSin: {
          sin_acceso: 'nécessite les droits d’administrateur',
          no_disponible: 'cet ordinateur ne la propose pas',
        },
        prediccionSinFallo: 'Aucune panne prévue',
        prediccionFallo: 'Panne prévue',
        bienSoloEstado: 'Bon (uniquement l’état indiqué par Windows)',
        noAplicaHdd: 'Sans objet (HDD)',
        ultimoDatoAdmin: 'Dernières données avec les droits d’administrateur : {fecha}',
        ultimoDatoContadores: 'Dernières données des compteurs : {fecha}',
        horasValor: '{n} h',
        criterios: {
          titulo: 'Comment le verdict est-il établi ?',
          critico:
            'Critique : Windows signale l’état Warning ou Unhealthy ou une défaillance opérationnelle, il y a des erreurs non corrigées ou le disque prédit une panne.',
          atencion:
            'Attention : usure de {desgaste} % ou plus, température supérieure au maximum du fabricant (à défaut, {ssd} °C ou plus sur SSD et NVMe, {hdd} °C ou plus sur disque dur) ou erreurs de lecture corrigées en hausse par rapport à la lecture précédente.',
          bien: 'Bon : état Healthy et rien de ce qui précède.',
          noDisponible: 'Indisponible : Windows n’a pas fourni assez de données sur ce disque.',
        },
        sinAdmin: {
          titulo: 'Certaines données ne sont visibles que par un administrateur',
          texto:
            'Windows ne fournit la température, les heures de fonctionnement et les erreurs de lecture qu’à un programme disposant des droits d’administrateur. C’est pourquoi « Performances » et d’autres données apparaissent comme « Non disponible ». Ce n’est pas une panne du disque.',
          conocido:
            'Sans ces droits, vous voyez tout de même : modèle, type, connexion, taille, partitions et état de santé (ci-dessus).',
        },
        leidoAdmin: 'Données lues avec les droits d’administrateur.',
        requiereAdminAviso:
          'Certaines données nécessitent les droits d’administrateur. Vous pouvez les lire avec le bouton ci-dessus : Windows ne demandera votre autorisation qu’à ce moment-là.',
        nota: 'Cette lecture est indicative et ne garantit rien : un bon signe n’empêche pas une panne. Conservez des sauvegardes de l’essentiel.',
        privacidad: 'Les numéros de série et les identifiants uniques ne sont ni lus ni affichés.',
      },
      eventosDisco: {
        titulo: 'Événements du disque',
        intro:
          'Entrées du journal System de Windows concernant les disques au cours des {dias} derniers jours. Lecture seule.',
        actualizar: 'Actualiser les événements',
        copiar: 'Copier les événements',
        copiado: 'Événements copiés',
        vacio: 'Aucun événement de disque au cours des {dias} derniers jours.',
        sinDisco: 'Disque non indiqué',
        disco: 'Disque {n}',
        unidad: 'Lecteur {u}',
        gravedad: {
          info: 'Information',
          aviso: 'Avertissement',
          critico: 'Critique',
        },
        explicaciones: {
          disco_7: 'Le disque comporte un bloc défectueux.',
          disco_11: 'Le contrôleur a détecté une erreur sur le disque.',
          disco_51: 'Une erreur est survenue sur le disque pendant une opération de pagination.',
          disco_52: 'Le disque prédit qu’il va tomber en panne.',
          disco_55: 'Une corruption a été détectée dans le système de fichiers d’un lecteur.',
          disco_129: 'Windows a dû réinitialiser le contrôleur du disque, qui ne répondait plus.',
          disco_98: 'Windows a vérifié le volume : il est en bon état.',
          disco_140:
            'Le système n’a pas pu écrire les données dans le journal des transactions du volume ; une corruption est possible.',
          disco_153: 'Une opération sur le disque a échoué et a été retentée.',
          disco_157: 'Le disque a été déconnecté de manière inattendue.',
        },
        tope: '{n} événements au maximum sont affichés.',
        cabeceraCopia: 'Événements du disque ({dias} derniers jours)',
      },
      equipo: {
        titulo: 'Mon ordinateur',
        copiarResumen: 'Copier le résumé',
        resumenCopiado: 'Résumé copié',
        privacidad: 'Le résumé ne contient ni numéro de série ni identifiant unique.',
        desconocido: 'inconnu',
        sinGpu: 'Aucune détectée',
        so: 'Système d’exploitation',
        cpu: 'Processeur',
        ram: 'Mémoire RAM',
        gpu: 'Carte graphique',
        placa: 'Carte mère',
        disco: 'Disque {u}',
        compilacion: 'build {n}',
        nucleosHilos: '{n} cœurs, {h} threads',
        ramDetalle: '{total} au total, {libre} libres',
        vram: '{v} de VRAM',
        discoDetalle: '{libre} libres sur {total}',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Résumé de l’ordinateur · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Résumé de l’ordinateur · WolfCore Dev',
      },
      aplicacion: 'Version de WolfCore Dev',
      navegador: 'Moteur de l’interface',
      plataforma: 'Plateforme',
      idioma: 'Langue',
      zona: 'Fuseau horaire',
      nucleos: 'Cœurs logiques',
      actualizar: 'Actualiser',
      path: 'PATH',
      pathVacio: 'Le PATH est vide.',
      herramientas: 'Outils de WolfCore Dev',
      noInstalada: 'Non installé',
      sinRespuesta: 'N’a pas répondu à temps',
      variables: 'Variables d’environnement',
      filtro: 'Filtrer les variables',
      enmascarada: 'Valeur masquée : le nom ressemble à celui d’un secret.',
    },
    busqueda: {
      explicacion:
        'Cherche dans les noms et le contenu, sans suivre les liens ni lire les binaires. node_modules, vendor et .git sont ignorés par défaut.',
      origen: 'Où chercher',
      proyecto: 'Projet',
      elegirCarpeta: 'Choisir un dossier',
      elegirArchivo: 'Choisir un fichier',
      sinOrigen: 'Choisissez un projet, un dossier ou un fichier.',
      consulta: 'Texte à chercher',
      modoNombre: 'Noms',
      modoContenido: 'Contenu',
      modoAmbos: 'Les deux',
      regex: 'Expression régulière',
      mayusculas: 'Respecter la casse',
      incluir: 'Fichiers seulement (séparés par des virgules, ex. *.php)',
      excluir: 'Ignorer aussi (séparés par des virgules)',
      buscar: 'Chercher',
      cancelar: 'Annuler',
      buscando: 'Recherche…',
      sinResultados: 'Aucune correspondance.',
      truncado: 'Il y a plus de résultats que ceux affichés : affinez la recherche.',
      cancelada: 'Recherche annulée.',
      abrir: 'Ouvrir dans l’éditeur',
      incluirPesadas: 'Inclure les dossiers lourds (node_modules, vendor, .git…)',
      contexto: 'Lignes de contexte',
      grupoNombres: (n: number) => `Par nom (${n})`,
      grupoContenido: (n: number) => `Par contenu (${n})`,
      carpeta: 'dossier',
      listaAria: 'Résultats de la recherche',
      atajos:
        '↑ ↓ pour vous déplacer, Entrée pour ouvrir dans l’éditeur, Échap pour annuler ou revenir au texte.',
      sensible: (n: number) =>
        `Fichier sensible : correspondance à la ligne ${n} (son contenu n’est pas affiché).`,
      mostrarMas: (n: number) => `Afficher ${n} de plus`,
      linea: (n: number) => `ligne ${n}`,
      sinGrupo: 'Aucun résultat dans ce groupe.',
      topeBytes: 'La limite de lecture est atteinte : affinez la recherche.',
      coincidencias: (n: number) => `${n} ${n === 1 ? 'correspondance' : 'correspondances'}`,
      resumen: (archivos: number, examinados: number) =>
        `dans ${archivos} ${archivos === 1 ? 'fichier' : 'fichiers'} (${examinados} examinés)`,
    },
    compartir: {
      instaladores:
        "Les programmes et installateurs (.exe, .msi) sont aussi partagés au-delà de 8 Mo, s'ils en sont vraiment par leur contenu.",
      navegadorBloquea:
        "Chrome, Edge et SmartScreen peuvent avertir ou bloquer le téléchargement de programmes (.exe, .msi) depuis des adresses peu connues : c'est une protection du navigateur de la personne qui télécharge, pas une panne. Elle peut choisir « Conserver », ou vous pouvez envoyer le programme dans un .zip.",
      clave: {
        pedir: "Demander un nom d'utilisateur et un mot de passe en plus du lien",
        usuario: "Nom d'utilisateur",
        clave: 'Mot de passe',
        generar: 'En générer un autre',
        copiar: 'Copier le mot de passe',
        ayuda:
          'Toute personne qui ouvre le lien verra une boîte du navigateur demandant ces informations. Elles voyagent chiffrées par le tunnel (HTTPS) et WolfCore Dev ne les écrit jamais dans le journal. Transmettez-les par un autre canal, pas avec le lien.',
      },
      explicacionResumen:
        'Publie un dossier ou un fichier sur Internet, en lecture seule et avec un lien temporaire',
      explicacion:
        'Publie sur internet, avec un lien temporaire, un dossier ou un fichier de cet ordinateur. C’est en lecture seule : celui qui a le lien peut consulter et télécharger, mais pas envoyer ni modifier quoi que ce soit. Le lien contient un code secret, expire à l’heure que vous choisissez et se ferme quand vous quittez WolfCore Dev. Les fichiers .env, les clés, le dossier .git et les sites avec des données réelles ne sont jamais partagés.',
      eleccion: 'Que partager',
      elegirCarpeta: 'Choisir un dossier…',
      elegirArchivo: 'Choisir un fichier…',
      elegido: 'Choisi',
      duracion: 'Arrêter le partage dans',
      duraciones: {
        m15: '15 minutes',
        h1: '1 heure',
        h4: '4 heures',
        h24: '24 heures',
        d7: '7 jours',
      },
      recibir: {
        subcarpeta:
          'Ce sera enregistré dans un nouveau sous-dossier vide (« Recibidos » avec la date et l’heure) dans celui-ci, jamais à côté de ce qu’il contient déjà.',
        neutralizado: 'Renommé en .txt',
        neutralizadoAyuda:
          'Windows l’ouvrirait ou l’interpréterait rien qu’en affichant le dossier (raccourcis, desktop.ini…) : .txt a été ajouté pour qu’il ne fasse rien.',
        sinEspacio:
          'Un dépôt a été refusé car le disque n’a pas assez d’espace libre (1 Go ou 5 % restent toujours libres).',
        avisoTunel:
          'Le tunnel peut limiter chaque envoi : avec Cloudflare rapide, les fichiers de plus de 100 Mo environ peuvent échouer même si la limite est plus élevée.',
        resumen:
          'Publie un dossier ou un fichier avec un lien temporaire, ou reçoit des fichiers d’autres personnes',
        explicacion:
          'Avec « Recevoir des fichiers », le lien ouvre une page de dépôt : toute personne qui l’a peut vous envoyer des fichiers dans le dossier choisi, dans les limites fixées. Les noms sont assainis, rien n’est écrasé, chaque fichier est marqué comme provenant d’internet (Windows le traite avec la prudence d’un téléchargement) et les types exécutables sont signalés. La réception expire aussi et se ferme quand vous quittez WolfCore Dev.',
        duracion: 'Arrêter la réception dans',
        dejar: 'Arrêter la réception',
        cierreAyuda:
          'Elle se ferme d’elle-même à l’expiration ou quand la limite totale est atteinte. S’il reste de la place mais que le fichier suivant ne tient pas, elle reste ouverte jusqu’à l’expiration ou jusqu’à ce que vous la fermiez.',
        sinMarca: 'Sans marque internet',
        activar: 'Recevoir des fichiers au lieu de partager',
        aviso:
          'Toute personne disposant du lien pourra déposer des fichiers dans le dossier choisi, dans les limites que vous fixez. Ce qui arrive peut contenir des virus : n’ouvrez rien d’inattendu, surtout ce qui est marqué comme exécutable.',
        destino: 'Dossier de destination',
        elegirDestino: 'Choisir le dossier de destination…',
        topeArchivo: 'Limite par fichier (Mo)',
        topeTotal: 'Limite totale (Mo)',
        topesAyuda:
          'À la limite totale, ou à l’heure d’expiration, la réception se ferme d’elle-même. Les noms sont assainis et rien n’est écrasé : si le nom existe, (1), (2)… est ajouté.',
        topeInvalido: 'La limite par fichier ne peut pas dépasser la limite totale.',
        iniciar: 'Recevoir…',
        vacioTitulo: 'Aucune réception en cours',
        vacioTexto:
          'Choisissez le dossier où sera enregistré ce qu’on vous envoie. Rien ne s’ouvre avant votre confirmation.',
        confirmarTitulo: 'Recevoir des fichiers depuis internet',
        confirmarPregunta: 'Ouvrir une page de dépôt sur internet ?',
        confirmarAviso: (dur: string, total: string) =>
          `Pendant ${dur} à partir du moment où le lien est prêt, toute personne disposant du lien pourra déposer jusqu’à ${total} dans ce dossier.`,
        confirmarBoton: 'Ouvrir la page de dépôt',
        activa: 'Réception de fichiers',
        contador: (archivos: number, recibido: string, total: string) =>
          `Fichiers : ${archivos} · ${recibido} sur ${total}`,
        porArchivo: (max: string) => `jusqu’à ${max} par fichier`,
        abrirCarpeta: 'Ouvrir le dossier',
        recibidos: 'Fichiers reçus',
        vacioRecibidos: 'Rien n’est encore arrivé.',
        ejecutable: 'Exécutable',
        ejecutableAyuda:
          'Les fichiers marqués comme exécutables peuvent exécuter du code à l’ouverture : ouvrez-les seulement si vous les attendiez et faites confiance à l’expéditeur.',
        col: { hora: 'Heure', nombre: 'Nom', tamano: 'Taille' },
        finTope: 'La limite a été atteinte : la page de dépôt et le tunnel ont été fermés.',
        venceFecha: (cuando: string, restan: string) => `Expire le ${cuando} (${restan})`,
      },
      tunel: 'Tunnel',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (rapide, sans compte)',
        ngrok: 'ngrok (avec votre jeton)',
      },
      ngrokSinToken:
        'ngrok a besoin de votre jeton : enregistrez-le dans les options du tunnel d’un site.',
      compartir: 'Partager…',
      modo: {
        enlace: 'Lien (tunnel)',
        ftp: 'Réseau local par FTP',
        activo: 'Actif',
        irFtp: 'Partager sur le réseau local par FTP',
      },
      ftp: {
        avisoTitulo: 'Le FTP n’est pas chiffré',
        aviso:
          'Le nom d’utilisateur, le mot de passe et les fichiers circulent en clair sur le réseau : n’importe qui dessus pourrait les voir. Utilisez-le uniquement sur des réseaux de confiance (domicile ou bureau). Pour Internet ou les réseaux publics, utilisez le lien avec tunnel.',
        explicacion:
          'Ouvre un serveur FTP uniquement pendant le partage, avec un nouvel utilisateur et un nouveau mot de passe. Les ordinateurs de votre réseau local se connectent avec un client FTP (FileZilla, WinSCP ou l’Explorateur de fichiers).',
        soloLectura:
          'Par défaut, il est en lecture seule : on peut voir et télécharger, mais rien modifier ni supprimer.',
        permitirSubir: 'Autoriser l’envoi de fichiers',
        permitirSubirAyuda:
          'Les envois vont dans un nouveau sous-dossier « Recibidos … » du dossier partagé : noms sûrs, rien n’est écrasé, marqués comme venant d’un autre ordinateur et dans ces limites. Rien n’est supprimé ni renommé.',
        subirSoloCarpeta: 'Pour autoriser les envois, partagez un dossier.',
        iniciar: 'Partager par FTP…',
        abriendo: 'Ouverture du FTP…',
        activa: 'Partagé sur le réseau local par FTP',
        direccion: 'Adresse',
        copiarDireccion: 'Copier l’adresse FTP',
        usuario: 'Utilisateur',
        clave: 'Mot de passe',
        mostrarClave: 'Afficher',
        ocultarClave: 'Masquer',
        qr: 'Code QR de l’adresse FTP',
        qrAviso: 'Il ne contient que l’adresse : le mot de passe se saisit à la connexion.',
        ayudaCliente:
          'Sur l’autre ordinateur, ouvrez l’adresse dans l’Explorateur de fichiers ou un client FTP (mode passif) et saisissez l’utilisateur et le mot de passe. Si Windows pose une question sur le pare-feu, n’autorisez que les réseaux privés.',
        subidaEn: (carpeta: string) => `Les envois sont possibles dans le dossier « ${carpeta} ».`,
        confirmarTitulo: 'Partager sur le réseau local par FTP ?',
        confirmarPregunta:
          'Les ordinateurs de votre réseau local pourront voir et télécharger ceci :',
        confirmarAviso: (duracion: string) =>
          `Toute personne ayant l’utilisateur et le mot de passe pourra se connecter pendant ${duracion}. Le FTP n’est pas chiffré : utilisez-le uniquement sur un réseau de confiance. Vous pouvez arrêter le partage avant.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Toute personne ayant l’utilisateur et le mot de passe pourra se connecter pendant ${duracion} et envoyer jusqu’à ${total}. Le FTP n’est pas chiffré : utilisez-le uniquement sur un réseau de confiance. Vous pouvez arrêter le partage avant.`,
        confirmarBoton: 'Partager par FTP',
        fin: {
          vencio: 'Le FTP s’est fermé : le délai a expiré.',
          tope: 'Le FTP s’est fermé : la limite de réception a été atteinte.',
        },
        finRed:
          'Le FTP a été fermé : l’ordinateur a changé de réseau (autre IP locale) et l’adresse n’était plus valable. Partagez à nouveau pour obtenir la nouvelle.',
        entradaBloqueada: 'Adresse bloquée 15 min après trop de tentatives',
        intrusoPasv: 'Un autre ordinateur a tenté d’utiliser le canal de données (coupé)',
        posibleIncompleto:
          'Le FTP n’indique pas la taille totale : si l’autre ordinateur s’est coupé en cours de route, le fichier peut être incomplet. Comparez sa taille avec celle de l’original.',
        registroAyuda:
          'Connexions, téléchargements et envois des ordinateurs de votre réseau (jamais le mot de passe).',
        registroVacio: 'Personne ne s’est encore connecté.',
        entrada: 'Connexion',
        entradaFallida: 'Connexion refusée',
        vacio: {
          titulo: 'Rien de partagé par FTP',
          texto:
            'Choisissez un dossier ou un fichier à partager avec les ordinateurs de votre réseau local.',
        },
      },
      sinFtp:
        'Le FTP ne se partage pas par tunnel : il circule sans chiffrement et le tunnel ne laisse passer que le HTTP.',
      vacio: {
        titulo: 'Rien n’est partagé',
        texto:
          'Choisissez un dossier ou un fichier pour obtenir un lien public temporaire. Rien n’est publié tant que vous ne l’avez pas confirmé.',
      },
      grandes:
        'Les fichiers texte ou de type inconnu de plus de 8 Mo ne sont pas partagés, car ils ne peuvent pas être vérifiés en entier ; les images, l’audio, la vidéo et les paquets (zip, 7z, gz, pdf) le sont. Ils apparaissent marqués dans la liste.',
      comprimidos:
        'Une archive compressée (.zip, .7z, .gz) est partagée telle quelle, sans regarder son contenu : si elle contient un fichier .env ou des clés, ils sont publiés.',
      confirmar: {
        titulo: 'Partager sur internet',
        pregunta: 'Publier ceci sur internet ?',
        rutaReal: 'Chemin réel (liens résolus)',
        ruta: 'Chemin exact',
        aviso: (dur: string) =>
          `Ce sera public sur internet pendant ${dur} à partir du moment où le lien sera prêt. Toute personne ayant le lien pourra consulter et télécharger ce qui est partagé.`,
        boton: 'Partager sur internet',
      },
      abriendo: 'Ouverture du tunnel…',
      activa: 'Partage en cours',
      enlace: 'Lien public',
      copiar: 'Copier le lien',
      qr: 'Code QR du lien',
      vence: (hasta: string, restan: string) => `Expire à ${hasta} (${restan})`,
      restan: (min: number) => (min <= 1 ? 'moins d’une minute' : `${min} min`),
      dejar: 'Arrêter le partage',
      fin: {
        vencio: 'Le temps est écoulé : le serveur et le tunnel ont été fermés.',
        tunel: 'Le tunnel s’est fermé et le partage a pris fin.',
      },
      registro: {
        titulo: 'Accès',
        ayuda:
          'Les 200 derniers, en mémoire seulement. Ils n’affichent jamais le code secret du lien.',
        vacioTitulo: 'Aucun accès pour l’instant',
        vacioTexto: 'Chaque fois que quelqu’un ouvrira le lien, il apparaîtra ici.',
        col: { hora: 'Heure', ip: 'IP', ruta: 'Chemin', codigo: 'Code' },
        sinPermiso: '(sans le bon code)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'Votre connexion',
        ayuda:
          'Comment cet ordinateur accède au réseau. Lu sur cet ordinateur sans rien envoyer sur le réseau.',
        leyendo: 'Lecture de la connexion…',
        sinConexion: 'Aucune connexion : aucun adaptateur n’accède au réseau.',
        tipos: {
          wifi: 'Wi-Fi',
          ethernet: 'Ethernet',
          vpn: 'VPN ou tunnel',
          otro: 'Autre connexion',
        },
        enUso: 'En cours d’utilisation',
        copiarIp: 'Copier l’IP',
        velocidad: 'Vitesse de liaison',
        redWifi: 'Réseau Wi-Fi',
        red: 'Réseau',
        mascara: 'Masque',
        ipv6Local: 'IPv6 lien-local',
        puerta: 'Passerelle',
        dns: 'Serveurs DNS',
        asignacion: 'Attribution',
        dhcp: 'Automatique (DHCP)',
        fija: 'Fixe (manuelle)',
        vence: (fecha: string) => `bail jusqu’au ${fecha}`,
        perfil: 'Profil réseau',
        masDetalles: 'Plus de détails',
        adaptador: 'Adaptateur',
        mac: 'Adresse MAC',
        servidorDhcp: 'Serveur DHCP',
        obtenida: 'Bail obtenu',
        otras: (cantidad: number) => `Autres connexions actives (${cantidad})`,
        sinSalida: 'Pas d’accès au réseau par cet adaptateur',
        ipPublica: 'IP publique',
        verIpPublica: 'Voir l’IP publique',
        ayudaIpPublica:
          'En cliquant, un service externe (api.ipify.org) est interrogé pour savoir avec quelle IP vous êtes vu sur Internet. Rien n’est enregistré.',
      },
      explicacionResumen:
        'Voyez votre réseau sans contrôler aucun ordinateur : lecture et consultation seulement',
      explicacion:
        'Consultez votre réseau sans contrôler aucun appareil : les dossiers que cet ordinateur partage, les appareils du réseau local et un test de débit. Seules la lecture et la consultation sont possibles : il n’y a ni contrôle à distance, ni bureau à distance, ni exécution sur d’autres appareils.',
      carpetas: {
        titulo: 'Dossiers partagés par cet ordinateur',
        ayuda:
          'Ce que les autres appareils du réseau peuvent ouvrir sur cet ordinateur. Les partages administratifs de Windows (C$, ADMIN$, IPC$) sont masqués et ne peuvent pas être supprimés d’ici.',
        mostrarAdministrativas: 'Afficher les partages administratifs',
        administrativa: 'Administratif',
        col: {
          nombre: 'Nom',
          ruta: 'Dossier',
          descripcion: 'Description',
          usuarios: 'Connexions',
          acciones: 'Actions',
        },
        dejar: 'Arrêter le partage',
        vacioTitulo: 'Aucun dossier partagé',
        vacioTexto: 'Aucun dossier de cet ordinateur n’est partagé sur le réseau.',
        confirmar: {
          titulo: 'Arrêter le partage d’un dossier',
          pregunta: (nombre: string) => `Arrêter le partage de « ${nombre} » ?`,
          efecto:
            'Les autres appareils ne verront plus ce dossier. Ses fichiers ne sont ni supprimés ni déplacés.',
          uac: 'Cette action nécessite des droits d’administrateur : Windows affichera une invite de contrôle de compte d’utilisateur (UAC) que vous devrez accepter. Si vous l’annulez ou n’y répondez pas à temps, rien n’est modifié.',
          entiendo:
            'Je comprends que des droits d’administrateur seront demandés et que le dossier ne sera plus partagé.',
          boton: 'Continuer',
        },
        resultado: {
          quitada: (nombre: string) => `« ${nombre} » n’est plus partagé.`,
          cancelado: 'L’invite de Windows a été annulée : rien n’a été modifié.',
          tiempo: 'Le délai pour accepter l’invite de Windows est écoulé : rien n’a été modifié.',
        },
      },
      equipos: {
        copiarIp: 'Copier l’IP',
        origen: {
          dns: 'Nom par DNS inverse',
          netbios: 'Nom par NetBIOS',
          mdns: 'Nom par mDNS',
          este_equipo: 'Nom de cet ordinateur',
        },
        estado: {
          enLinea: 'En ligne',
          soloArp: 'Vu dans la table ARP',
          esteEquipo: 'Cet ordinateur',
          puerta: 'Passerelle',
          desconocido: 'Inconnu',
          suyo: 'À vous',
          ayudaSoloArp:
            'Cet ordinateur a communiqué avec lui récemment, mais il n’a pas répondu au ping : il est peut-être éteint ou ne répond pas.',
        },
        titulo: 'Appareils du réseau local',
        ayuda:
          'La lecture utilise la table ARP de cet ordinateur (les appareils avec lesquels il a déjà communiqué) : elle est immédiate et n’envoie rien sur le réseau.',
        leer: 'Lire le réseau',
        redActiva: 'Réseau actif',
        perfil: {
          privado: 'réseau privé',
          publico: 'réseau public',
          dominio: 'réseau de domaine',
          desconocido: 'profil inconnu',
        },
        publica:
          'Sur les réseaux publics, les autres appareils ne sont pas explorés. Pour passer le réseau en Privé dans Windows : Paramètres › Réseau et Internet › Propriétés › Profil réseau.',
        tunel:
          'Le réseau actif est un VPN ou un tunnel ; les autres appareils ne sont donc pas explorés.',
        ipEsteEquipo: 'IP de cet appareil',
        perfilDesconocido:
          'Impossible de vérifier si le réseau est privé ou public ; les autres appareils ne sont donc pas explorés.',
        sinRed: 'Aucun réseau privé actif à explorer.',
        escanear: 'Rechercher des appareils',
        progreso: (hechos: number, total: number) => `${hechos} adresses sur ${total} vérifiées…`,
        escaneoListo: (cantidad: number, red: string) =>
          `Recherche terminée sur ${red} : ${cantidad} appareils dans la liste.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Recherche annulée après la vérification de ${hechos} adresses sur ${total}.`,
        vacioTitulo: 'Aucun appareil à afficher',
        vacioTexto:
          'Cliquez sur « Lire le réseau » pour voir les appareils que cet ordinateur connaît déjà, sans rien envoyer sur le réseau. Si vous l’avez déjà fait, essayez « Rechercher des appareils ».',
        col: {
          estado: 'État',
          ip: 'Adresse IP',
          nombre: 'Nom',
          mac: 'MAC',
          fabricante: 'Fabricant',
        },
        ping: 'Envoyer un ping',
        verCarpetas: 'Voir les dossiers',
        ayudaDesconocido:
          'Vous ne l’avez pas marqué comme vôtre : cela pourrait être un intrus sur votre réseau.',
        esMio: 'Il est à moi',
        quitarConocido: 'Retirer de mes appareils',
        alias: 'Alias',
        aliasTitulo: 'Donner un nom à cet appareil',
        aliasAyuda:
          'Un nom pour le reconnaître dans la liste (par ex. « Téléphone d’Ana » ou « TV du salon »). Vous seul le voyez, sur cet ordinateur.',
        bloquear: 'Bloquer sur mon routeur',
        guiaBloqueo: {
          titulo: 'Bloquer cet appareil sur votre routeur',
          intro:
            'Le moyen fiable d’écarter un intrus se fait depuis le panneau de votre routeur, qui est le vôtre : il reste ainsi exclu pour de bon, et pas seulement tant que votre ordinateur est allumé. WolfCore Dev ne coupe pas la connexion des autres appareils (ce serait une attaque) ; le vrai blocage est fait par le routeur.',
          pasos: [
            'Copiez l’adresse MAC de l’appareil avec le bouton ci-dessous.',
            'Ouvrez le panneau de votre routeur. Il demande en général un identifiant et un mot de passe, indiqués sur une étiquette du routeur.',
            'Cherchez « Contrôle d’accès », « Filtrage MAC » ou la liste des appareils connectés.',
            'Ajoutez cette MAC à la liste de blocage, ou changez le mot de passe du Wi-Fi (WPA2/WPA3) pour que les appareils inconnus ne puissent plus entrer.',
          ],
          abrir: 'Ouvrir le routeur',
          copiarMac: 'Copier la MAC',
          sinRouter: 'Le routeur de ce réseau n’apparaît pas dans la liste. Relisez le réseau.',
          cerrar: 'Compris',
        },
        confirmar: {
          nombres:
            'Pour trouver les noms, une requête de nom (DNS, NetBIOS et mDNS) est envoyée uniquement aux ordinateurs trouvés. Elle va par 16 et au maximum 40 adresses par seconde.',
          titulo: 'Rechercher des appareils sur votre réseau',
          texto: (red: string, cantidad: number) =>
            `Un ping sera envoyé à chacune des ${cantidad} adresses de ${red}, l’une après l’autre et à débit limité, pour trouver des appareils.`,
          adaptador: (nombre: string) => `Carte réseau : ${nombre}.`,
          limites:
            'Seul votre réseau privé actif est exploré (254 adresses au maximum). Aucun port n’est testé et aucun appareil n’est consulté. Vous pouvez annuler à tout moment.',
          boton: 'Rechercher des appareils',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${recibidos} réponses sur ${enviados} · moyenne ${media} ms`,
        sinRespuesta: (enviados: number) => `0 sur ${enviados} · aucune réponse`,
      },
      recursos: {
        titulo: (ip: string) => `Dossiers partagés de ${ip}`,
        vacio: 'Cet appareil ne partage aucun dossier visible.',
        ayuda:
          'Ils s’ouvrent dans l’Explorateur de fichiers. Si l’appareil demande un nom d’utilisateur et un mot de passe, c’est Windows qui les demande, pas cette application.',
        abrir: 'Ouvrir',
        fallo: {
          denegado: 'L’appareil ne permet pas de voir ses dossiers sans identifiants.',
          inaccesible: 'Impossible de se connecter à l’appareil.',
          error: 'Impossible de consulter les dossiers de cet appareil.',
        },
      },
      velocidad: {
        titulo: 'Test de débit',
        ayuda: (mb: number) =>
          `Mesure la latence, le débit descendant et le débit montant de votre connexion internet. Utilise environ ${mb} Mo de données.`,
        nota: 'Ce test mesure la vitesse réelle de votre connexion à cet instant, face à Cloudflare. Elle peut être inférieure à celle de votre abonnement (50, 100 ou 200 Mb) : le Wi-Fi, l’heure de la journée et les autres appareils connectés influent. Pour comparer, branchez l’ordinateur par câble.',
        medir: 'Mesurer le débit',
        fases: {
          latencia: 'Mesure de la latence…',
          bajada: 'Mesure du débit descendant…',
          subida: 'Mesure du débit montant…',
        },
        latencia: 'Latence',
        bajada: 'Débit descendant',
        subida: 'Débit montant',
        cancelada: 'Mesure annulée : les valeurs mesurées jusque-là sont affichées.',
        incompleta: 'Une des mesures a atteint son délai : cette valeur est approximative.',
        confirmar: {
          titulo: 'Mesurer le débit',
          texto: (bajada: number, subida: number, total: number) =>
            `Environ ${bajada} Mo seront téléchargés et environ ${subida} Mo envoyés à Cloudflare (speed.cloudflare.com) : environ ${total} Mo de données au total. Si votre connexion a un forfait de données limité, tenez compte de cette consommation.`,
          privacidad:
            'Aucune de vos données n’est envoyée : ce qui est envoyé, ce sont des zéros. Vous pouvez annuler à tout moment.',
          boton: 'Mesurer',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Chaque bloc est un dossier ou un fichier et sa surface est proportionnelle à l’espace qu’il occupe. Cliquez sur un dossier pour y entrer, puis utilisez « Remonter d’un niveau » ou le chemin ci-dessus pour revenir. Les couleurs indiquent le type de fichier.',
        subir: 'Remonter d’un niveau',
        entrar: 'Entrer dans ce dossier',
        camino: 'Chemin actuel',
        sinBloques:
          'Il n’y a rien à dessiner ici : le dossier est vide ou tout ce qu’il contient est très petit.',
        tipos: 'Couleurs par type de fichier',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre} : ${tamano} (${delActual} du dossier actuel, ${deTotal} du total)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen:
        'Ce qui occupe de l’espace : lit seulement les noms et les tailles, ne modifie rien',
      explicacion:
        'Montre ce qui occupe de la place sur un lecteur ou dans un dossier. Il ne lit que les noms et les tailles (jamais le contenu), ne suit ni les liens ni les jonctions et travaille dans un processus séparé. Il ne supprime, ne déplace et ne modifie rien.',
      unidades: 'Lecteurs',
      unidad: (ruta: string, etiqueta: string) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre: string, total: string) => `${libre} libres sur ${total}`,
      sinUnidades: 'La liste des lecteurs n’a pas pu être lue. Vous pouvez choisir un dossier.',
      elegirCarpeta: 'Choisir un dossier…',
      analizando: 'Analyse en cours…',
      leyendo: 'Lecture',
      progreso: (archivos: string, carpetas: string, bytes: string) =>
        `${archivos} fichiers · ${carpetas} dossiers · ${bytes}`,
      cancelar: 'Annuler',
      cancelado: 'Analyse annulée.',
      resumen: (total: string, archivos: string, carpetas: string) =>
        `${total} dans ${archivos} fichiers et ${carpetas} dossiers`,
      duracion: (segundos: string) => `Durée : ${segundos} s.`,
      vistas: {
        mapa: 'Carte',
        arbol: 'Arborescence',
        carpetas: 'Dossiers',
        archivos: 'Fichiers',
        extensiones: 'Extensions',
        barras: 'Barres',
      },
      arbolAyuda:
        'Trié par taille. Seuls les dossiers et fichiers qui pèsent au moins 0,5 % du total sont affichés ; le reste est résumé dans « Autres ».',
      carpetasAyuda:
        'Les 50 dossiers au plus gros poids propre : ce que pèsent les fichiers qu’ils contiennent directement, sans compter leurs sous-dossiers.',
      archivosAyuda: 'Les 50 plus gros fichiers.',
      extensionesAyuda:
        'Les 20 extensions qui occupent le plus ; le reste va dans « Autres extensions ».',
      col: {
        tipo: 'Type',
        uso: 'Espace utilisé',
        nombre: 'Nom',
        tamano: 'Taille',
        porcentaje: 'Du total',
        archivos: 'Fichiers',
        ruta: 'Chemin',
        extension: 'Extension',
      },
      otros: (n: string) => `Autres (${n} petits fichiers)`,
      sinExtension: '(sans extension)',
      otrasExtensiones: 'Autres extensions',
      expandir: (nombre: string) => `Développer ${nombre}`,
      contraer: (nombre: string) => `Réduire ${nombre}`,
      abrir: 'Ouvrir dans l’Explorateur',
      copiar: 'Copier le chemin',
      denegada: 'Lecture impossible',
      avisos: {
        enlaces: (n: number) =>
          `${n} ${n === 1 ? 'lien ou jonction n’a pas été suivi' : 'liens ou jonctions n’ont pas été suivis'} et ${n === 1 ? 'compte' : 'comptent'} pour 0.`,
        denegados: (n: number) =>
          `${n} ${n === 1 ? 'élément n’a pas pu être lu' : 'éléments n’ont pas pu être lus'} (sans autorisation, ou modifiés pendant l’analyse). Sans droits d’administrateur, certains dossiers système ne sont pas lus : cet outil ne les demande pas.`,
        enlacesDuros: (n: number) =>
          `${n} ${n === 1 ? 'nom supplémentaire' : 'noms supplémentaires'} de fichiers à liens physiques n’ont pas été comptés deux fois.`,
        enlacesDurosIncompleto:
          'Il y avait tant de liens physiques que le registre est plein : le total peut compter un fichier deux fois.',
        truncado: 'La profondeur maximale a été atteinte : certains dossiers ne sont pas comptés.',
        tamanoLogico:
          'Les tailles sont logiques (ce que déclare chaque fichier), pas l’espace occupé sur le disque : les fichiers OneDrive en ligne seulement, compressés ou fragmentés peuvent différer.',
        verEnlaces: 'Voir les liens qui n’ont pas été suivis',
      },
      limpieza: {
        titulo: 'Libérer de l’espace',
        texto:
          'Cet outil ne fait que mesurer. Pour supprimer les fichiers temporaires et les caches régénérables, ou les versions de services inutilisées, utilisez ce qui existe déjà :',
        temporales: 'Nettoyage du disque',
        versiones: 'Versions inutilisées (Services)',
      },
      vacio: {
        titulo: 'Aucune analyse pour l’instant',
        texto:
          'Choisissez un lecteur ou un dossier pour voir ce qui occupe de la place. Rien n’est modifié.',
      },
      sinContenido: {
        titulo: 'Rien à compter',
        texto: 'Ce dossier ne contient aucun fichier lisible.',
      },
      barras: {
        ayuda:
          'Chaque ligne est un dossier ou un fichier du dossier affiché, du plus grand au plus petit, avec son pourcentage et sa taille. Cliquez sur un dossier (marqué ›) pour y entrer et utilisez « Remonter d’un niveau » ou le chemin ci-dessus pour revenir. L’anneau ne fait que résumer la répartition.',
        resto: (n: string, total: string) => `Et ${n} éléments plus petits (${total} au total)`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Compare deux dossiers sans rien y modifier',
      explicacion:
        'Compare deux dossiers sans rien modifier dedans : ce qui n’est que dans l’un, ce qui n’est que dans l’autre et ce qui diffère. Il ne suit pas les liens et travaille dans un processus séparé.',
      carpetaA: 'Dossier A',
      carpetaB: 'Dossier B',
      elegir: 'Choisir un dossier',
      sinElegir: 'Non choisi',
      comparar: 'Comparer',
      comparando: 'Comparaison en cours…',
      cancelar: 'Annuler',
      cancelada: 'Comparaison annulée.',
      iguales: 'Les deux dossiers sont identiques.',
      grupoSoloA: 'Seulement dans A',
      grupoSoloB: 'Seulement dans B',
      grupoDistintos: 'Différents',
      grupo: (nombre: string, n: number) => `${nombre} (${n})`,
      vacio: 'Aucun',
      resumen: (a: number, b: number, iguales: number) =>
        `A : ${a} fichiers · B : ${b} fichiers · ${iguales} identiques`,
      truncado:
        'Une limite a été atteinte (fichiers, profondeur ou taille) : la liste n’est pas complète.',
      recortado: (mostrados: number, total: number) =>
        `Il y a plus de fichiers que ceux affichés (${mostrados} sur ${total}).`,
      sinComparar: (n: number) =>
        `${n} gros fichiers de même taille n’ont pas été comparés par leur contenu.`,
      omitidos: (n: number) => `${n} liens, jonctions ou éléments spéciaux ont été ignorés.`,
      motivoTamano: 'taille différente',
      motivoContenido: 'même taille, contenu différent',
      tamano: (a: string, b: string) => `A : ${a} · B : ${b}`,
      elegirArchivo: 'Choisissez un fichier « différent » dans la liste pour voir sa différence.',
      soloEnUno: (lado: string) => `Ce fichier n’existe que dans ${lado}.`,
      cargando: 'Lecture des fichiers…',
      binario:
        'Les fichiers sont différents, mais ce ne sont pas des textes : la différence n’est pas affichée.',
      sensible:
        'Fichier sensible (.env, clés ou données réelles) : il est différent, mais son contenu n’est pas affiché. Vous pouvez l’ouvrir dans l’éditeur, qui demande une confirmation renforcée.',
      tope: (kb: number) =>
        `Les fichiers sont différents, mais dépassent ${kb} Ko : la différence de texte n’est pas affichée.`,
      demasiadoDistinto:
        'Les fichiers sont si différents que la comparaison ligne à ligne n’est pas affichée.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'sauts de ligne mélangés',
        ninguno: 'aucun saut de ligne',
      },
      saltosDistintos: (a: string, b: string) =>
        `Sauts de ligne : A utilise ${a} et B utilise ${b}.`,
      soloSaltos:
        'Le texte des lignes est le même : seuls les sauts de ligne (y compris celui de la fin du fichier) ou le BOM changent.',
      resumenArchivo: (agregadas: number, quitadas: number) =>
        `${agregadas} lignes ajoutées, ${quitadas} supprimées`,
      truncadoArchivo: 'Seules les premières lignes sont affichées.',
      lineasIguales: (n: number) => `… ${n} lignes identiques …`,
      abrirA: 'Ouvrir A dans l’éditeur',
      abrirB: 'Ouvrir B dans l’éditeur',
      atajos: '↑ ↓ pour vous déplacer, Entrée pour voir la différence, Échap pour annuler.',
      listaAria: (grupo: string) => `Fichiers : ${grupo}`,
      detalleAria: 'Différences du fichier',
    },
    infoArchivo: {
      tipos: {
        excel: 'Feuille de calcul',
        word: 'Document texte',
        powerpoint: 'Présentation',
        pdf: 'Document PDF',
        imagen: 'Image',
        audio: 'Audio',
        video: 'Vidéo',
        comprimido: 'Fichier compressé',
        codigo: 'Code',
        texto: 'Texte',
        ejecutable: 'Programme ou script',
        basedatos: 'Base de données',
        carpeta: 'Dossier',
        otro: 'Fichier',
      },
      cambiar: 'Changer de fichier',
      sueltaOtro: 'Ou déposez ici un autre fichier ou dossier.',
      elegir: 'Choisir un fichier',
      ayuda: 'Il est lu sur l’ordinateur pour calculer les hashes (200 Mo maximum).',
      nombre: 'Nom',
      tamano: 'Taille',
      tipo: 'Type',
      modificado: 'Modifié',
      sinTipo: 'Inconnu',
      grande: 'Le fichier dépasse 200 Mo : les données sont affichées sans les hashes.',
      calculando: 'Calcul des hashes…',
      zona: 'Déposez ici un fichier ou un dossier pour voir ses informations. Il est seulement lu : rien n’est modifié.',
      soltarEnVentana: 'Déposez pour voir ses informations',
      ruta: 'Chemin',
      mime: 'Type MIME',
      creado: 'Créé',
      accedido: 'Dernier accès',
      atributos: 'Attributs',
      soloLectura: 'Lecture seule',
      oculto: 'Masqué',
      ninguno: 'Aucun',
      dimensiones: 'Dimensions',
      sensible: 'Fichier sensible : ses données sont affichées, jamais son contenu.',
      esArchivo: 'Fichier',
      esCarpeta: 'Dossier',
      tamanoTotal: 'Taille totale',
      archivos: 'Fichiers',
      carpetas: 'Sous-dossiers',
      analizando: 'Analyse du dossier…',
      cancelar: 'Annuler',
      cancelado: 'Analyse annulée.',
      abrirDisco: 'Ouvrir dans Utilisation du disque',
      incompleto:
        'Certains éléments n’ont pas été comptés : liens, accès refusés ou dossiers trop volumineux.',
      raizUnidadTitulo: 'Analyser tout le lecteur ?',
      raizUnidadTexto:
        'Vous allez analyser {ruta}, un lecteur entier. Cela peut être très long et parcourt tout son contenu. Continuer ?',
      raizUnidadAnalizar: 'Analyser',
    },
    clienteHttp: {
      mas: 'Plus',
      pestanas: {
        etiqueta: 'Sections du client HTTP',
        peticion: 'Requête',
        coleccion: 'Collection',
        historial: 'Historique',
        entornos: 'Environnements',
      },
      entorno: 'Environnement',
      sinEntorno: 'Aucun environnement',
      metodo: 'Méthode',
      url: 'URL',
      urlPlaceholder: 'https://api.exemple.test/chemin ou {{base}}/chemin',
      enviar: 'Envoyer',
      enviarAtajo: 'Envoyer (Ctrl+Entrée)',
      cancelar: 'Annuler',
      nueva: 'Nouvelle',
      guardar: 'Enregistrer dans la collection',
      nombre: 'Nom',
      nombrePlaceholder: 'Nom de la requête',
      guardada: 'Requête enregistrée',
      ayudaVariables: 'Utilisez {{variable}} pour prendre des valeurs de l’environnement choisi.',
      secciones: {
        params: 'Paramètres',
        cabeceras: 'En-têtes',
        cuerpo: 'Corps',
        auth: 'Authentification',
        opciones: 'Options',
      },
      par: {
        clave: 'Nom',
        valor: 'Valeur',
        agregar: 'Ajouter une ligne',
        quitar: 'Retirer la ligne',
        activa: 'Ligne active',
        falta: 'Le secret est manquant : saisissez-le pour pouvoir envoyer.',
      },
      cuerpo: {
        tipo: 'Type de corps',
        ninguno: 'Aucun',
        json: 'JSON',
        form: 'Formulaire (urlencoded)',
        multipart: 'Multipart (texte seulement)',
        raw: 'Texte brut',
        tipoContenido: 'Content-Type',
        texto: 'Contenu',
        multipartAyuda: 'Champs de texte uniquement : aucun fichier du disque n’est envoyé.',
      },
      auth: {
        tipo: 'Type',
        ninguna: 'Aucune',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API key',
        token: 'Jeton',
        usuario: 'Utilisateur',
        clave: 'Mot de passe',
        nombre: 'Nom de l’en-tête ou du paramètre',
        en: 'Envoyer dans',
        cabecera: 'En-tête',
        query: 'Chaîne de requête (query)',
        ayuda:
          'La valeur est conservée chiffrée par le système ; la collection, l’historique et les environnements ne gardent qu’une référence.',
      },
      secreto: {
        guardado: 'Enregistré (chiffré). Saisissez pour le remplacer.',
        mostrar: 'Afficher',
        ocultar: 'Masquer',
        quitar: 'Retirer',
        valor: 'Valeur enregistrée',
        porNombre: 'Elle sera conservée chiffrée, car le nom ressemble à un secret.',
      },
      opciones: {
        plazo: 'Délai (secondes)',
        plazoAyuda: 'De 1 à 120 secondes.',
        ignorarCert: 'Ignorer les erreurs de certificat pour cette requête',
        ignorarAviso:
          'Dangereux : la connexion n’est plus vérifiée. Cela ne vaut que pour cette requête et son hôte. Les sites .test de WolfCore sont déjà vérifiés avec leur propre CA.',
        limites:
          'Réponse de 10 Mo au plus et 10 redirections au maximum. Aucun cookie conservé et aucun proxy système.',
      },
      respuesta: {
        enviando: 'Envoi en cours…',
        estado: 'Statut',
        tiempo: 'Durée',
        tamano: 'Taille',
        cuerpo: 'Corps',
        cabeceras: 'En-têtes',
        redirecciones: 'Redirections',
        vacioTitulo: 'Pas encore de réponse',
        vacioTexto: 'Saisissez une URL et cliquez sur Envoyer. La requête part de WolfCore Dev.',
        binario: (bytes: number, tipo: string) =>
          `Binaire de ${bytes} octets, type ${tipo || 'inconnu'}.`,
        sinCuerpo: 'La réponse n’a pas de corps.',
        truncada: 'La réponse a dépassé 10 Mo : elle a été coupée et est incomplète.',
        parcial: (mostrados: number) => `Affichage des ${mostrados} premiers caractères.`,
        sinRedirecciones: 'Il n’y a eu aucune redirection.',
        salto: (n: number) => `Saut ${n}`,
        urlFinal: 'URL finale',
        certIgnorado: 'Les erreurs de certificat ont été ignorées pour cette requête.',
        caWolf: 'Vérifié avec la CA de WolfCore Dev.',
        copiar: 'Copier le corps',
        copiado: 'Corps copié',
        formato: 'JSON formaté',
        crudo: 'Texte d’origine',
      },
      curl: {
        copiar: 'Copier comme curl',
        incluir: 'Inclure les identifiants',
        incluirAyuda:
          'Décoché, les valeurs secrètes sortent sous la forme <secreto>. Coché, la commande contient les vrais identifiants.',
        copiado: 'Commande curl copiée',
        importar: 'Importer un curl',
        importarTitulo: 'Importer une commande curl',
        importarAyuda:
          'Collez une commande curl. Elle est lue comme du simple texte : rien n’est exécuté. Les identifiants vont dans le stockage chiffré.',
        importarPlaceholder:
          "curl -X POST https://api.exemple.test/chemin -H 'Accept: application/json'",
        importarBoton: 'Importer',
        importada: 'Requête importée dans la collection',
        avisos: {
          opcion_ignorada: (d: string) => `Option ignorée : ${d}`,
          archivo_ignorado: (d: string) => `Les fichiers du disque ne sont pas lus : ${d}`,
          inseguro_ignorado:
            '-k/--insecure a été ignoré. Si vous en avez besoin, activez à la main « Ignorer les erreurs de certificat ».',
          comando_cortado: 'Ce qui suit un opérateur du shell (|, ;, &, >) a été ignoré.',
          sin_evaluar:
            'Le texte contenait $(…), des apostrophes inverses ou des variables du shell : ils ne sont pas évalués et restent du texte.',
          url_sin_esquema: 'L’URL n’avait pas de schéma : http:// a été utilisé.',
          varias_urls: (d: string) => `Un argument supplémentaire a été ignoré : ${d}`,
          cabecera_invalida: (d: string) => `Un en-tête non valide a été ignoré : ${d}`,
          secretos_guardados:
            'Les identifiants importés ont été conservés chiffrés ; la collection n’en garde que la référence.',
        },
      },
      coleccion: {
        vacioTitulo: 'La collection est vide',
        vacioTexto:
          'Enregistrez une requête ou importez une commande curl pour l’avoir sous la main.',
        abrir: 'Ouvrir',
        borrar: 'Supprimer',
        borrada: 'Requête supprimée',
      },
      historial: {
        vacioTitulo: 'Aucun historique',
        vacioTexto:
          'Les 100 dernières requêtes restent ici, sans identifiants : les en-têtes sensibles apparaissent sous la forme ***.',
        abrir: 'Ouvrir',
        limpiar: 'Vider l’historique',
        sinRespuesta: 'Sans réponse',
      },
      entornos: {
        vacioTitulo: 'Aucun environnement',
        vacioTexto:
          'Un environnement définit des variables comme {{base}} ou {{token}}. Celles marquées comme secrètes sont conservées chiffrées.',
        nuevo: 'Nouvel environnement',
        nombre: 'Nom de l’environnement',
        variable: 'Variable',
        valor: 'Valeur',
        secreta: 'Secrète',
        agregar: 'Ajouter une variable',
        quitar: 'Retirer la variable',
        guardar: 'Enregistrer l’environnement',
        guardado: 'Environnement enregistré',
        borrar: 'Supprimer l’environnement',
        borrado: 'Environnement supprimé',
        usar: 'Utiliser cet environnement',
        activo: 'Actif',
        sinNombre: 'Saisissez un nom pour l’environnement.',
      },
    },
    websocket: {
      url: 'URL (ws:// ou wss://)',
      conectar: 'Se connecter',
      desconectar: 'Se déconnecter',
      mensaje: 'Message',
      enviar: 'Envoyer',
      urlInvalida: 'Saisissez une URL commençant par ws:// ou wss://.',
      conectando: 'Connexion…',
      conectado: 'Connecté',
      desconectado: 'Déconnecté',
      error: 'Erreur de connexion',
      cerrado: (codigo: number, motivo: string) =>
        `Fermé (${codigo}${motivo ? ` : ${motivo}` : ''})`,
      enviado: 'Envoyé',
      recibido: 'Reçu',
      binario: (n: number) => `[binaire, ${n} octets]`,
      vacio: 'Pas encore de messages.',
      tope: 'Les 500 derniers messages sont conservés ; chacun est affiché jusqu’à 10 Ko.',
    },
    qrWifi: {
      ssid: 'Nom du réseau (SSID)',
      clave: 'Mot de passe',
      seguridad: 'Sécurité',
      segWpa: 'WPA / WPA2 / WPA3',
      segWep: 'WEP',
      segNinguna: 'Sans mot de passe',
      oculta: 'Réseau masqué',
      mostrar: 'Afficher',
      ocultar: 'Masquer',
      aviso:
        'Le code QR contient le mot de passe tel quel : quiconque le voit ou le photographie peut se connecter à votre réseau. Il est généré ici, jamais enregistré, et effacé à la fermeture de ce panneau.',
      avisoPng:
        'Le PNG téléchargé contient lui aussi le mot de passe dans le code : gardez-le là où vous seul le voyez.',
      escribala:
        'C’est vous qui saisissez le mot de passe : WolfCore Dev ne lit jamais les mots de passe Wi-Fi enregistrés dans le système.',
      errorSsid: 'Saisissez le nom du réseau (32 caractères au maximum).',
      errorClave: 'Saisissez le mot de passe.',
      errorClaveWpa: 'Un mot de passe WPA compte entre 8 et 63 caractères.',
      vacio: 'Remplissez les champs pour voir le code.',
      alt: 'Code QR pour se connecter au réseau Wi-Fi',
      descargar: 'Télécharger le PNG',
      largo: 'Les données sont trop longues pour un code QR.',
    },
    imagenes: {
      accionRedimensionar: 'Redimensionner',
      accionVectorizar: 'Vectoriser en SVG',
      accionMejorar: 'Améliorer avec l’IA',
      redimModo: 'Comment changer la taille',
      porPixeles: 'En pixels',
      porPorcentaje: 'En pourcentage',
      porDpi: 'En DPI',
      anchoPx: 'Largeur (px)',
      altoPx: 'Hauteur (px)',
      mantener: 'Conserver les proportions',
      porcentajeEtiqueta: 'Pourcentage',
      dpiOrigen: 'DPI d’origine',
      dpiDestino: 'DPI cible',
      sufijoEtiqueta: 'Suffixe de la copie',
      copiaAviso: (s) =>
        `Une copie est enregistrée à côté de l’original avec le suffixe « ${s} ». L’original n’est jamais modifié ni écrasé ; si le nom existe déjà, (1) est ajouté.`,
      tamanoResultado: (a, b) => `Résultat : ${a}×${b} px`,
      redimensionar: 'Redimensionner',
      redimensionando: 'Redimensionnement…',
      elegirLote: 'Choisir plusieurs images…',
      loteElegidas: (n) => (n === 1 ? '1 image choisie' : `${n} images choisies`),
      loteProgreso: (h, total) => `Image ${h} sur ${total}`,
      loteResumen: (ok, mal) => {
        const c = ok === 1 ? 'Terminé : 1 copie créée' : `Terminé : ${ok} copies créées`;
        return mal === 0 ? `${c}.` : `${c} et ${mal} en erreur.`;
      },
      detener: 'Arrêter',
      copiaCreada: (archivo) => `Copie créée : ${archivo}`,
      midiendo: 'Mesure de la vitesse de cet ordinateur…',
      tiempoEstimado: (d) => `Durée estimée : ${d}`,
      colores: 'Couleurs',
      detalle: 'Détail',
      detalleBajo: 'Faible',
      detalleMedio: 'Moyen',
      detalleAlto: 'Élevé',
      vectorizar: 'Vectoriser',
      vectorizando: 'Tracé en cours…',
      vectorAviso:
        'L’image est réduite à 1200 px sur son plus grand côté avant le tracé. Cela convient aux logos, dessins et captures à peu de couleurs ; une photographie donne un résultat peu fidèle et le fichier peut être lourd.',
      trazados: (n) => (n === 1 ? '1 tracé' : `${n} tracés`),
      guardarSvg: 'Enregistrer le SVG',
      errorVectorizar: 'Impossible de vectoriser cette image (elle a peut-être trop de détails).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Facteur',
      mejoraTipo: 'Type d’image',
      tipoFoto: 'Photo',
      tipoDibujo: 'Dessin',
      mejoraConIa: (gpu) =>
        `L’IA s’exécutera sur votre carte graphique (${gpu}). Rien ne quitte cet ordinateur.`,
      avisoNoInstalada:
        'Le programme d’amélioration par IA n’est pas installé. En attendant, la méthode classique (Lanczos) est utilisée : elle agrandit l’image, mais ce n’est PAS de l’IA et elle n’invente aucun détail.',
      avisoSinGpu:
        'Aucune carte graphique compatible Vulkan n’a été trouvée. La méthode classique (Lanczos) est utilisée : elle agrandit l’image, mais ce n’est PAS de l’IA et elle n’invente aucun détail.',
      avisoAlterada:
        'Le programme d’amélioration a changé après son installation et n’est pas utilisé. La méthode classique (Lanczos) est utilisée : elle agrandit l’image, mais ce n’est PAS de l’IA.',
      mejoraDescarga:
        'Téléchargement facultatif du programme officiel (version GitHub du projet), vérifié par son empreinte SHA-256. Il pèse quelques Mo et vos images ne quittent pas l’ordinateur.',
      instalarMejora: 'Installer le programme d’amélioration',
      instalandoMejora: 'Installation…',
      mejoraHonesta:
        'L’IA ajoute des détails plausibles ; elle ne récupère pas ce que l’image ne contenait pas. Sur un petit texte ou des visages, elle peut inventer des traits : vérifiez le résultat.',
      mejorar: 'Améliorer',
      mejorando: 'Amélioration…',
      cancelarMejora: 'Annuler',
      mejoraCancelada: 'Amélioration annulée.',
      resultadoIa: (s) => `Améliorée avec l’IA en ${s} s.`,
      resultadoClasico: 'Agrandie avec la méthode classique (Lanczos). Ce n’est pas de l’IA.',
      sufijoMejorada: '-amelioree',
      elegir: 'Choisir une image',
      ayuda:
        'Traitée sur cet ordinateur (jusqu’à 30 Mo et 12000 px par côté). L’original n’est pas modifié : le résultat est un nouveau fichier.',
      original: 'Original',
      accion: 'Que faire',
      aIco: 'Convertir en ICO',
      convertir: {
        accion: 'Convertir le format',
        ayuda:
          'Changez le format d’une ou plusieurs images (PNG, JPEG, GIF, WebP, BMP, AVIF, ICO ou SVG). Une copie avec la nouvelle extension est créée ; l’original n’est pas modifié et rien ne quitte cet ordinateur.',
        formato: 'Format de sortie',
        sinPerdida: 'Sans perte (plus lourd, identique à l’original)',
        bmp32: 'BMP 32 bits (conserve la transparence)',
        fondo: 'Fond pour les zones transparentes',
        ladoSvg: 'Taille du SVG à la rastérisation (plus grand côté, px)',
        destino: 'Enregistrer',
        junto: 'À côté de l’original',
        otraCarpeta: 'Dans un autre dossier…',
        nombre: (nombre: string) =>
          `Nom de la copie : ${nombre} (s’il existe déjà, « (1) » est ajouté).`,
        boton: 'Convertir',
        convirtiendo: 'Conversion…',
        archivo: 'Fichier créé',
        notas: 'Remarques',
        avisos: {
          vectorial: 'Le SVG devient une image en pixels de la taille choisie.',
          animacion: 'Seule la première image d’un GIF animé est convertie.',
          transparencia:
            'Ce format n’a pas de transparence : les zones transparentes sont remplies avec la couleur de fond.',
          calidad:
            'Compression avec perte : moins de qualité, fichier plus petit et moins de détails.',
          paleta: 'Le GIF accepte au plus 256 couleurs et une transparence tout ou rien.',
        },
        avisosCortos: {
          vectorial: 'rastérisé',
          animacion: 'première image seulement',
          transparencia: 'transparence sur le fond',
          calidad: 'avec perte',
          paleta: '256 couleurs',
        },
      },
      comprimir: 'Compresser',
      tamanos: 'Tailles de l’ICO',
      formato: 'Format',
      calidad: 'Qualité',
      ladoMax: 'Côté maximal en px (vide = l’original)',
      procesar: 'Traiter',
      procesando: 'Traitement…',
      guardar: 'Enregistrer sous…',
      antes: 'Avant',
      despues: 'Après',
      sinMejora:
        'Le résultat n’est pas plus léger que l’original : essayez une autre qualité ou un autre format.',
      errorAbrir: 'Impossible d’ouvrir l’image sur cet ordinateur.',
      errorProcesar: 'Impossible de traiter l’image.',
      sufijoComprimida: '-compressee',
      nombreCaptura: 'capture-d-ecran',
      dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} px`,
      ahorro: (porcentaje: number) =>
        porcentaje > 0
          ? `${porcentaje} % de moins`
          : porcentaje < 0
            ? `${-porcentaje} % de plus`
            : 'sans changement',
      guardado: (archivo: string) => `Enregistré dans ${archivo}`,
    },
    comprimir: {
      zip: 'Compresser en ZIP',
      zipAyuda:
        'Choisissez des fichiers ou des dossiers. Les liens ne sont pas suivis et le ZIP est un nouveau fichier : un fichier existant n’est jamais écrasé.',
      agregarArchivos: 'Ajouter des fichiers',
      agregarCarpeta: 'Ajouter un dossier',
      quitar: 'Retirer',
      vacio: 'Rien n’est encore choisi.',
      crearZip: 'Créer le ZIP…',
      creando: 'Création…',
      pdf: 'Optimiser un PDF',
      pdfAyuda:
        'Il est réenregistré avec des flux d’objets, dans un thread séparé. Le fichier n’est créé que s’il est plus léger ; les PDF protégés par mot de passe ne sont pas ouverts. L’original n’est pas touché. Attention : le réenregistrement fait perdre les signatures numériques et la conformité PDF/A.',
      elegirPdf: 'Choisir un PDF',
      optimizar: 'Optimiser…',
      optimizando: 'Optimisation…',
      antes: 'Avant',
      despues: 'Après',
      sinMejora: 'Le PDF ne serait pas plus léger : aucun fichier n’a été créé.',
      sufijoOptimizado: '-optimise',
      omitidos: (n: number) =>
        `${n} ${n === 1 ? 'lien, dossier illisible ou fichier spécial n’a pas été inclus' : 'liens, dossiers illisibles ou fichiers spéciaux n’ont pas été inclus'}.`,
      archivos: (n: number) => `${n} ${n === 1 ? 'fichier' : 'fichiers'}`,
      ahorro: (porcentaje: number) =>
        porcentaje > 0
          ? `${porcentaje} % de moins`
          : porcentaje < 0
            ? `${-porcentaje} % de plus`
            : 'sans changement',
      guardado: (archivo: string) => `Enregistré dans ${archivo}`,
    },
    conversor: {
      motorAyudaResumen: "Ce que WolfCore Dev convertit seul et ce qu'ajoute LibreOffice",
      necesitaMotor: 'Nécessite LibreOffice',
      aproximada: 'La mise en page peut changer',
      variasPaginas: 'Un PDF de plusieurs pages est enregistré en .zip avec une image par page.',
      avisoMotor:
        'Cette conversion nécessite LibreOffice. Téléchargez-le plus bas (moteur facultatif) ou choisissez une autre conversion.',
      cancelar: 'Annuler la conversion',
      pdfTitulo: 'Outils PDF',
      pdfAyuda:
        'Tout se passe sur cet ordinateur et un nouveau fichier est toujours créé : les originaux ne sont jamais modifiés.',
      unir: 'Fusionner des PDF',
      unirAyuda: "Réunit plusieurs PDF en un seul, dans l'ordre de la liste.",
      dividir: 'Diviser un PDF',
      dividirAyuda:
        'Sépare un PDF par pages ou plages ; plusieurs parties sont placées dans un .zip.',
      comprimir: 'Compresser un PDF',
      comprimirAyuda: "Le réenregistre plus léger ; s'il ne pèse pas moins, rien n'est créé.",
      rotar: 'Pivoter un PDF',
      rotarAyuda: 'Fait pivoter toutes les pages ou seulement celles indiquées.',
      agregarPdf: 'Ajouter des PDF',
      subir: 'Monter',
      bajar: 'Descendre',
      paginas: 'Pages (facultatif)',
      paginasAyuda:
        'Par exemple 1-3, 5. Vide : toutes les pages (en Diviser, une partie par page).',
      grados: 'Rotation',
      unirBoton: 'Fusionner et enregistrer…',
      dividirBoton: 'Diviser et enregistrer…',
      rotarBoton: 'Pivoter et enregistrer…',
      motorTitulo: 'Moteur LibreOffice (facultatif)',
      motorSistema: 'Utilisation du LibreOffice installé sur cet ordinateur.',
      motorPropio: (v: string) => `Utilisation du LibreOffice téléchargé par WolfCore Dev (${v}).`,
      motorNinguno:
        "Il n'y a pas de moteur LibreOffice : seules les conversions que WolfCore Dev fait seul sont disponibles.",
      motorAyuda:
        'Sans le moteur, WolfCore Dev convertit seul : Word vers HTML, Markdown et texte ; Excel et CSV entre eux ; Markdown et HTML vers PDF ; PDF vers texte, JPG et PNG ; et les images entre elles. LibreOffice ajoute Word vers PDF et ODT, Excel vers PDF, ODS et HTML, PowerPoint vers PDF, ODS vers Excel, PDF et CSV, et PDF vers Word (la mise en page peut changer).',
      motorOficial:
        'Le MSI officiel de The Document Foundation est téléchargé, son empreinte SHA-256 est vérifiée et il est extrait sans être installé (sans administrateur).',
      motorDescargar: (mb: number) => `Télécharger LibreOffice (${mb} Mo)`,
      motorDescargando: 'Téléchargement et préparation… cela peut prendre plusieurs minutes.',
      motorQuitar: 'Retirer le moteur téléchargé',
      motorListo: 'LibreOffice est prêt à convertir.',
      motorQuitado: 'Moteur retiré.',
      cuadriculaGrados90: '90° vers la droite',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° vers la gauche',
      avisoLibreOfficeResumen: 'Cette conversion utilise LibreOffice, déjà installé',
      ayuda:
        'La conversion se fait sur cet ordinateur : le document n’est envoyé nulle part. L’original n’est pas modifié ; le résultat est un nouveau fichier et un fichier existant n’est jamais écrasé.',
      elegir: 'Choisir un document',
      tipoNoSoportado:
        'Aucune conversion n’existe pour ce type de fichier. Sont pris en charge : docx, xlsx, csv, md, html et pdf (et odt, pptx et doc avec LibreOffice).',
      convertirA: 'Convertir en',
      convertir: 'Convertir…',
      convirtiendo: 'Conversion…',
      avisoLibreOffice:
        'Cette conversion utilise LibreOffice, déjà installé sur cet ordinateur. WolfCore Dev ne l’installe ni ne le télécharge : il l’ouvre sans fenêtre et avec un profil temporaire.',
      sinLibreOffice:
        'Si vous installez LibreOffice, vous pourrez aussi convertir odt, pptx et doc (WolfCore Dev ne l’installe pas).',
      limites:
        'Des limites de sécurité s’appliquent : jusqu’à 50 Mo (10 Mo pour md et html), 120 s, 200 000 lignes, 1000 colonnes et 5 millions de cellules ; les fichiers qui ressemblent à une bombe ZIP ou contiennent des entités XML sont refusés.',
      guardado: (archivo: string) => `Enregistré dans ${archivo}`,
    },
    contrasenas: {
      pestanaFortaleza: 'Robustesse',
      fortaleza: {
        etiqueta: 'Mot de passe à mesurer',
        marcador: 'Saisissez un mot de passe',
        privacidad: "Mesuré ici même : rien ne quitte votre ordinateur et rien n'est enregistré.",
        mostrar: 'Afficher',
        ocultar: 'Masquer',
        niveles: ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'],
        sinAvisos: 'Aucune remarque.',
        estimacion: "C'est une estimation, pas une garantie.",
        avisos: {
          straightRow: 'Une rangée de touches consécutives est facile à deviner.',
          keyPattern: 'Les motifs de clavier courts sont faciles à deviner.',
          simpleRepeat: "Répéter un caractère ou un groupe n'apporte presque rien.",
          extendedRepeat: 'Les groupes répétés sont faciles à deviner.',
          sequences: 'Les suites comme abc ou 6543 sont faciles à deviner.',
          recentYears: 'Évitez les années récentes et les dates liées à vous.',
          dates: 'Évitez les dates : elles sont faciles à deviner.',
          topTen: 'Il fait partie des dix mots de passe les plus utilisés.',
          topHundred: 'Il fait partie des cent mots de passe les plus utilisés.',
          common: 'Ce mot de passe est très courant.',
          similarToCommon: 'Il ressemble à un mot de passe très courant.',
          wordByItself: 'Un mot seul est facile à deviner.',
          namesByThemselves: 'Un prénom ou un nom seul est facile à deviner.',
          commonNames: 'Les prénoms et noms courants sont faciles à deviner.',
          userInputs: "N'utilisez pas des informations que d'autres connaissent sur vous.",
          l33t: 'Remplacer des lettres par des symboles prévisibles (@ pour a) aide peu.',
          reverseWords: "Écrire les mots à l'envers aide peu.",
          allUppercase: 'Tout mettre en majuscules aide peu.',
          capitalization: 'Mettre la première lettre en majuscule aide peu.',
          associatedYears: 'Évitez les années associées à vous.',
          repeated: 'Évitez les mots et caractères répétés.',
          longerKeyboardPattern: 'Utilisez un motif de clavier plus long et changez de direction.',
          anotherWord: 'Ajoutez un ou deux mots ; les moins courants aident.',
          useWords: 'Plusieurs mots au hasard font un bon mot de passe.',
          noNeed:
            "On peut être en sécurité sans symboles ni chiffres : c'est la longueur qui compte.",
        },
      },
      pestanaGenerar: 'Générer',
    },
    nit: {
      explicacionResumen: 'Comment le chiffre de contrôle est calculé',
      explicacion:
        'La DIAN multiplie chaque chiffre du NIT, de droite à gauche, par 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 et 71, additionne les produits et divise par 11. Si le reste vaut 0 ou 1, c’est le chiffre ; sinon, le chiffre est 11 moins le reste. Le calcul se fait ici même : le RUT n’est pas consulté.',
      etiqueta: 'NIT (sans le chiffre de contrôle)',
      marcador: 'Ex. : 800.197.268',
      formatos:
        'Vous pouvez le saisir avec des points, des virgules ou des espaces. Si vous ajoutez un tiret et un chiffre (800197268-4), ce chiffre est vérifié.',
      dv: 'Chiffre de contrôle',
      completo: 'NIT complet',
      copiar: 'Copier le NIT',
      copiarSinPuntos: (nit) => `Copier ${nit}`,
      dvCorrecto: (dv) => `Le chiffre saisi (${dv}) est correct.`,
      dvIncorrecto: (escrito, correcto) =>
        `Le chiffre saisi (${escrito}) ne correspond pas : le bon est ${correcto}.`,
      errores: {
        caracteres:
          'Saisissez uniquement des chiffres (points, virgules, espaces et un tiret avant le chiffre de contrôle sont admis).',
        largo: 'Un NIT compte au plus 15 chiffres.',
        dv: 'Un seul chiffre après le tiret.',
      },
      calculoTitulo: 'Voir le calcul',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. ${suma} divisé par 11 laisse un reste de ${residuo}, donc le chiffre est ${dv}.`,
      cedulaTitulo: 'La cédula n’a pas de chiffre de contrôle.',
      cedula:
        'Le chiffre de contrôle n’existe que pour le NIT. Même lorsqu’une personne physique utilise son numéro de cédula comme NIT, le chiffre appartient au NIT (il figure sur le RUT), pas à la cédula.',
      privacidad: 'Rien de ce que vous saisissez ne quitte l’ordinateur ni n’est enregistré.',
    },
    listaComas: {
      explicacionResumen: 'À quoi ça sert',
      explicacion:
        'Collez une colonne Excel (une valeur par ligne) et vous obtenez les valeurs séparées par des virgules, prêtes pour une requête SQL (WHERE id IN (…)) ou une cellule. Si vous collez un texte séparé par des virgules, des points-virgules ou des tabulations, il devient une liste, une valeur par ligne. Le sens est détecté automatiquement et tout est converti ici même, hors ligne.',
      ejemplo:
        'Exemple : une colonne avec 101, 102 et 103 devient « 101,102,103 » ; avec « Entourer de IN ( … ) », elle devient « IN (101,102,103) », prête à coller dans un WHERE.',
      probarEjemplo: 'Essayer un exemple',
      entrada: 'Texte d’entrée',
      marcador: 'Collez ici une colonne Excel ou un texte séparé par des virgules',
      salida: 'Résultat',
      formas: {
        lineas: 'une par ligne',
        tabulador: 'séparé par des tabulations',
        puntoComa: 'séparé par des points-virgules',
        punto: 'séparé par des points',
        coma: 'séparé par des virgules',
        uno: 'un seul élément',
        vacio: 'vide',
      },
      direcciones: {
        aComas: 'liste → séparé par des virgules',
        aLista: 'séparé → liste (une par ligne)',
      },
      estado: (forma: string, direccion: string) => `Entrée : ${forma}. Conversion : ${direccion}.`,
      forzada: '(choisi à la main)',
      invertir: 'Inverser le sens',
      automatica: 'Sens automatique',
      intercambiar: 'Échanger',
      opciones: {
        separador: 'Séparateur',
        comillas: 'Guillemets',
        escapar: "Échapper les apostrophes internes (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Supprimer les doublons',
        quitarVacios: 'Supprimer les vides',
        recortar: 'Supprimer les espaces',
        ordenar: 'Trier',
        envolverIn: 'Entourer de IN ( … ) pour SQL',
      },
      separadores: {
        coma: 'Virgule (,)',
        comaEspacio: 'Virgule et espace (, )',
        puntoComa: 'Point-virgule (;)',
        punto: 'Point (.)',
        tabulador: 'Tabulation',
        saltoLinea: 'Saut de ligne',
      },
      comillasOpciones: {
        auto: 'Automatiques',
        ninguna: 'Aucun',
        simples: "Simples ('SQL')",
        dobles: 'Doubles (")',
      },
      numeros:
        'Tous les éléments sont des nombres : avec « Automatiques » et en mode SQL, ils restent sans guillemets. Choisissez « Simples » si la colonne est du texte.',
      elementos: (n: number) => (n === 1 ? '1 élément' : `${n} éléments`),
      duplicados: (n: number) => `Doublons supprimés : ${n}`,
      vacios: (n: number) => `Vides supprimés : ${n}`,
      copiar: 'Copier le résultat',
      sinResultado: 'Saisissez ou collez un texte ci-dessus.',
      privacidad: 'Tout est converti sur l’ordinateur : rien n’en sort ni n’est enregistré.',
    },
    aparienciaTerm: {
      titulo: 'Effet acrylique et opacité',
      ayuda:
        'Se règle dans les valeurs par défaut de tous les profils de Windows Terminal (useAcrylic et opacity). Vous voyez la modification avant l’écriture, une copie datée est conservée et seules ces deux clés sont touchées.',
      sinTerminal:
        'Configuration de Windows Terminal introuvable : installez-le depuis le Microsoft Store et ouvrez-le une fois.',
      acrilico: 'Effet acrylique (fond translucide et flou)',
      opacidad: (n) => `Opacité : ${n} %`,
      muestraNota:
        'Aperçu approximatif : le vrai terminal dépend de Windows et de votre fond d’écran.',
      actual: (acrilico, opacidad) => `Actuellement : acrylique ${acrilico}, opacité ${opacidad} %`,
      si: 'oui',
      no: 'non',
      sinArchivo: 'Non installé ou jamais ouvert.',
      noEditable:
        'Son settings.json ne peut pas être modifié en toute sécurité : il n’est pas changé.',
      aplicar: (nombre) => `Appliquer à ${nombre}`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `Vérification en cours depuis ${s} s. Le pare-feu et l’antivirus peuvent prendre jusqu’à 15 secondes.`,
    perfilesFirewall: {
      Private: 'privé',
      Public: 'public',
      Domain: 'de domaine',
      Any: 'tous',
    },
    descripcion:
      'Recherche les problèmes courants (ports occupés, certificats, fichier hosts, antivirus…) et propose comment les corriger.',
    revisarAhora: 'Vérifier maintenant',
    revisando: 'Vérification…',
    sinRevision: 'Aucune vérification pour l’instant. Cliquez sur « Vérifier maintenant ».',
    sinHallazgos: 'Tout est en ordre : aucun problème trouvé.',
    gravedades: { error: 'Erreurs', aviso: 'Avertissements', info: 'Informations' },
    evidencia: 'Ce qui a été constaté',
    evidencias: {
      proceso_aislado: 'Paquet : {paquete}',
      copia_aislada: 'Copie isolée : {ruta}',
      texto: '{texto}',
      puerto_dueno: 'Port {puerto} : {proceso} (PID {pid})',
      puerto_dueno_exe: 'Port {puerto} : {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Plage réservée {desde}-{hasta} (comprend {puerto})',
      ca_vencida: 'La CA a expiré il y a {dias} jours',
      ca_por_vencer: 'La CA expire dans {dias} jours',
      certificado_vencido: 'Le certificat de {dominio} a expiré il y a {dias} jours',
      certificado_por_vencer: 'Le certificat de {dominio} expire dans {dias} jours',
      firefox_perfiles: 'Profils Firefox sans la confiance :',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (ouvert)',
      firefox_perfil_fuera: '{perfil} (hors du dossier de Firefox)',
      hosts_ilegible: '{ruta} : lecture impossible ({motivo})',
      hosts_codificacion: '{ruta} : encodage {codificacion}',
      hosts_bloques: '{ruta} : {bloques} blocs de WolfCore Dev',
      hosts_sin_cierre: '{ruta} : un bloc de WolfCore Dev n’a pas sa marque de fermeture',
      hosts_faltan: 'Absents du fichier hosts : {dominios}',
      hosts_solo_lectura: '{ruta} : attribut en lecture seule',
      path_repetidas: 'En double : {entradas}',
      path_delante:
        '{entrada} se trouve avant les outils de WolfCore Dev et contient aussi {programa}',
      antivirus_sin_leer:
        'L’antivirus est actif ; ses exclusions n’ont pas pu être lues (droits d’administrateur requis).',
      antivirus_sin_exclusion:
        'L’antivirus est actif et le dossier de données de WolfCore Dev n’est pas exclu.',
      enlazador_ausente: 'Les outils C++ de Visual Studio Build Tools sont introuvables.',
      disco_modelo: '{modelo} (disque {numero})',
      disco_estado: 'Windows signale l’état {estado}.',
      disco_operacional: 'État opérationnel : {estado}.',
      disco_errores: 'Erreurs non corrigées : {lectura} en lecture et {escritura} en écriture.',
      disco_prediccion: 'Le disque prédit une panne (SMART).',
      disco_desgaste: 'Usure de {desgaste} % (seuil : {umbral} %).',
      disco_temperatura: 'Température de {temperatura} °C (limite : {limite} °C).',
      disco_corregidos: 'Les erreurs de lecture corrigées ont augmenté ({cantidad} au total).',
      disco_repuesto:
        "La réserve disponible du NVMe est tombée à {repuesto} % (l'alarme du fabricant est à {umbralRepuesto} %).",
      disco_medio:
        "Le disque NVMe enregistre {medio} erreurs de support et d'intégrité des données.",
      disco_nvme:
        'Le disque NVMe a déclenché sa propre alerte critique (réserve faible, température, fiabilité dégradée ou lecture seule).',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) n’est pas installé.',
      firewall_no_comprobado:
        'Les règles du pare-feu n’ont pas pu être lues (les droits d’administrateur peuvent être requis).',
      firewall_reglas: 'WolfCore Dev : {propias} · Restes de tests de WolfCore : {pruebas}',
      firewall_acotadas: 'Règles limitées au réseau local :',
      firewall_ajenas: 'Règles d’autres programmes :',
      firewall_quitadas: 'Règles supprimées qui peuvent être restaurées :',
    },
    requiereAdmin: 'Demande l’autorisation administrateur',
    comandoManual: 'Commande pour une console administrateur (elle ne s’exécute pas toute seule) :',
    copiar: 'Copier la commande',
    copiado: 'Commande copiée.',
    reparar: 'Corriger',
    ver: 'Voir',
    verPuertos: 'Voir les ports',
    detalle: {
      encontrado: 'Ce qui a été constaté',
      significa: 'Ce que cela signifie',
      arreglo: 'Comment le corriger',
      sinDetalle: 'Le diagnostic n’a conservé aucun détail en plus de l’avis ci-dessus.',
      accesos: 'Raccourcis',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Un autre programme écoute déjà sur le port utilisé par ce service de WolfCore Dev ; le service ne peut donc pas utiliser ce port.',
        arreglo:
          'Fermez ce programme si vous n’en avez pas besoin ou, si vous en avez besoin, déplacez le port de WolfCore Dev vers un port libre grâce à la correction de cet avis (l’autre programme n’est pas modifié).',
      },
      proyecto: {
        significa:
          "Le projet demande une version qui n'est pas installée, ou l'un de ses processus s'est arrêté sur une erreur : il ne s'ouvre donc pas dans le navigateur.",
        arreglo:
          "Utilisez la réparation : WolfCore Dev installe la version avec son empreinte officielle, démarre ce dont le projet a besoin, lance ses processus et vérifie qu'il s'ouvre. Si quelque chose échoue encore, le lien vers le projet mène à sa fiche.",
      },
      puertoHuerfano: {
        significa:
          'Un processus WolfCore Dev (de son propre dossier de données) est resté ouvert après un arrêt brutal et retient le port : le service ne peut pas l’utiliser.',
        arreglo: 'Cliquez sur Réparer : WolfCore Dev ferme ce processus et redémarre le service.',
      },
      puertoMismo: {
        significa:
          'Le service est déjà ouvert en dehors de WolfCore Dev (vous ou un autre outil l’avez démarré) : il fonctionne, mais WolfCore Dev ne le gère pas. Ce n’est pas une panne.',
        arreglo: 'Vous pouvez l’utiliser tel quel ou le fermer pour que WolfCore Dev le gère.',
      },
      puertoReservado: {
        significa:
          'Windows a réservé une plage de ports (Hyper-V, WSL ou Docker) et le port de ce service s’y trouve : aucun programme ne peut l’utiliser tant que la réservation dure.',
        arreglo:
          'Déplacez le port de WolfCore Dev hors de la plage grâce à la correction de cet avis ; libérer la plage relève de votre décision, avec la commande affichée.',
      },
      ca: {
        significa:
          'L’autorité de certification de WolfCore Dev signe les certificats HTTPS de vos sites locaux : si elle expire, les navigateurs cessent de leur faire confiance.',
        arreglo:
          'Utilisez la correction pour créer une nouvelle autorité, l’approuver dans Windows et émettre de nouveau les certificats (une copie est d’abord enregistrée).',
      },
      certificado: {
        significa:
          'Le certificat HTTPS d’un site local expire bientôt ou a déjà expiré : le navigateur affichera un avertissement de sécurité à son ouverture.',
        arreglo:
          'Utilisez la correction pour émettre de nouveau les certificats des sites et recharger Nginx.',
      },
      hosts: {
        significa:
          'WolfCore Dev enregistre les domaines de vos sites dans le fichier hosts de Windows afin que le navigateur les trouve : si le bloc est absent, endommagé ou impossible à écrire, ces domaines ne s’ouvrent plus.',
        arreglo:
          'Utilisez la correction, si elle est proposée : elle réécrit uniquement le bloc de WolfCore Dev, avec une copie préalable, et ne touche pas aux lignes tierces.',
      },
      firefox: {
        significa:
          'Firefox utilise son propre magasin de certificats et ne fait pas confiance à l’autorité de WolfCore Dev ; il affichera donc un avertissement sur les sites HTTPS.',
        arreglo:
          'Activez la confiance dans les profils Firefox grâce à la correction de cet avis ; fermez Firefox au préalable, car les profils ouverts sont ignorés.',
      },
      pathDuplicados: {
        significa:
          'Le PATH de l’utilisateur répète des entrées de WolfCore Dev : rien n’est cassé, mais il est encombré.',
        arreglo:
          'Utilisez la correction : elle supprime uniquement les entrées répétées de WolfCore Dev, avec une copie de la valeur précédente ; celles des autres programmes ne sont pas modifiées.',
      },
      pathAjeno: {
        significa:
          'Un autre dossier contenant le même programme se trouve avant celui de WolfCore Dev dans le PATH ; les terminaux utilisent donc cette version et non celle de WolfCore Dev.',
        arreglo:
          'WolfCore Dev ne modifie pas cela de lui-même : si vous préférez la sienne, déplacez ou supprimez cette entrée dans les variables d’environnement de Windows.',
      },
      disco: {
        significa:
          'Windows ou le disque lui-même signalent des signes de défaillance ou d’usure (état, erreurs non corrigées, prédiction de panne, usure ou température). WolfCore Dev se contente d’informer : il ne touche jamais au disque.',
        arreglo:
          'Faites au plus vite une sauvegarde de l’essentiel, surtout si l’état est critique, et examinez chaque signal dans l’outil d’état des disques. WolfCore Dev ne répare pas les disques.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev s’exécute dans une copie isolée (package MSIX), par exemple lancé depuis le terminal d’une autre application : ses données sont enregistrées dans cette copie et non dans le dossier réel.',
        arreglo: 'Fermez-le et ouvrez-le depuis le menu Démarrer de Windows.',
      },
      copiaAislada: {
        significa:
          'Une copie isolée des données de WolfCore Dev est restée, d’une exécution passée dans un package MSIX : ce n’est pas le dossier réel et elle peut contenir d’anciennes données.',
        arreglo:
          'Examinez le dossier indiqué ci-dessus et supprimez-le manuellement si vous n’en avez pas besoin ; WolfCore Dev ne le supprime pas de lui-même.',
      },
      vcredist: {
        significa:
          'Microsoft Visual C++ 2015-2022 (x64) est absent ; PHP et d’autres services en ont besoin pour démarrer.',
        arreglo:
          'Utilisez la correction pour l’installer avec winget (l’installateur de Microsoft demande sa propre autorisation) ou installez-le manuellement depuis la page de Microsoft.',
      },
      enlazador: {
        significa:
          'Rust est installé, mais les outils C++ de Visual Studio Build Tools (éditeur de liens MSVC) sont absents : cargo ne pourra pas lier les programmes qu’il compile.',
        arreglo:
          'Installez les Build Tools avec les outils C++ à l’aide de la commande affichée ; ils pèsent plusieurs GB et demandent l’autorisation administrateur, c’est donc à vous d’en décider.',
      },
      antivirus: {
        significa:
          'L’antivirus analyse chaque fichier que PHP et les services lisent dans le dossier de données de WolfCore Dev, ce qui peut ralentir leur démarrage.',
        arreglo:
          'Ajoutez le dossier de données aux exclusions de l’antivirus avec la commande affichée ; WolfCore Dev ne le fait pas de lui-même.',
      },
      fwReglas: {
        significa:
          'Windows a créé des règles qui autorisent l’entrée depuis le réseau pour des programmes de WolfCore Dev (nginx, PHP ou bases de données) lorsque son avis de pare-feu a été accepté : ces programmes sont ouverts aux autres ordinateurs.',
        arreglo:
          'Utilisez la correction pour supprimer les règles que vous cochez, une à une ; une copie protégée est enregistrée pour pouvoir les recréer, et celles des autres programmes ne sont jamais modifiées. Elle demande l’autorisation administrateur.',
      },
      fwNoComprobado: {
        significa:
          'Les règles du pare-feu Windows n’ont pas pu être lues ; on ne sait donc pas si un programme de WolfCore Dev est ouvert au réseau.',
        arreglo:
          'Vérifiez de nouveau ; si rien ne change, l’autorisation administrateur peut être nécessaire pour les lire. En attendant, vous pouvez les consulter dans le Pare-feu Windows avec fonctions avancées de sécurité.',
      },
      fwAjenas: {
        significa:
          'Il existe des règles entrantes d’autres programmes (FlyEnv, Laragon, XAMPP ou d’autres) pour nginx, PHP ou des bases de données : elles n’appartiennent pas à WolfCore Dev.',
        arreglo:
          'Elles sont seulement affichées : WolfCore Dev ne les supprime jamais. Si vous n’en avez pas besoin, supprimez-les vous-même depuis le Pare-feu Windows avec fonctions avancées de sécurité.',
      },
      fwAcotadas: {
        significa:
          'Ces règles de WolfCore Dev sont limitées au réseau local (profil privé, sous-réseau local et ports précis), comme celles que l’application recommande pour partager un site.',
        arreglo:
          'Aucune action n’est nécessaire : elles sont seulement affichées. Pour cesser de partager, utilisez l’outil de partage.',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev a supprimé auparavant des règles du pare-feu et a enregistré une copie protégée : si un programme a cessé de recevoir des connexions du réseau, cela peut en être la cause.',
        arreglo:
          'Utilisez la correction pour recréer uniquement les règles que vous cochez, avec les mêmes données affichées ; si tout fonctionne, aucune action n’est nécessaire.',
      },
      servicio: {
        significa: 'Le service s’est arrêté sur une erreur et ne dessert plus vos projets.',
        arreglo:
          'Utilisez la correction pour le redémarrer ; si cela échoue de nouveau, la fin de son journal (ci-dessus et sur l’écran des journaux) en indique la raison, par exemple un port occupé.',
      },
    },
    alternativa: 'Déplacer le port de WolfCore Dev',
    soloInforma: 'WolfCore Dev ne modifie pas cela de lui-même : suivez les indications.',
    dialogo: {
      titulo: 'Confirmer la réparation',
      queHara: 'Voici ce qui sera fait :',
      admin: 'Windows vous demandera l’autorisation administrateur.',
      reglas: 'Règles concernées : décochez celles que vous ne voulez pas toucher.',
      sinSeleccion: 'Cochez au moins une règle pour continuer.',
      reglasNota:
        'Rien ne change sans votre confirmation et l’autorisation administrateur. Si une règle a changé depuis son affichage, elle est ignorée.',
      puerto: (p: string | number) => `Le nouveau port sera ${p}.`,
      aplicar: 'Appliquer',
      cancelar: 'Annuler',
    },
    estados: {
      aplicando: 'Application…',
      hecha: 'Réparation appliquée.',
      fallida: 'La réparation a échoué.',
    },
    revisiones: {
      virtualizacion: 'Environnement isolé',
      puertos: 'Ports',
      'rangos-reservados': 'Plages réservées',
      ca: 'Autorité de certification',
      certificados: 'Certificats',
      confianza: 'Confiance de la CA',
      hosts: 'Fichier hosts',
      path: 'PATH de l’utilisateur',
      vcredist: 'Visual C++',
      discos: 'Santé des disques',
      proyectos: 'Projets',
      'enlazador-msvc': 'Éditeur de liens C++',
      antivirus: 'Antivirus',
      firewall: 'Pare-feu',
      servicios: 'Services',
    },
    reparaciones: {
      cerrar_huerfano:
        'Fermer ce processus WolfCore Dev resté ouvert et redémarrer le service. Aucun autre programme n’est touché.',
      cambiar_puerto:
        'Changer le port de WolfCore Dev pour un port libre. L’autre programme n’est pas touché.',
      puerto_manual:
        'Déplacer le port de WolfCore Dev hors de la plage réservée. Libérer la plage est votre décision, avec la commande affichée.',
      detener_iis:
        'Arrêter le service IIS (W3SVC) pour libérer le port. Il n’est pas désactivé : il redémarre au redémarrage de Windows.',
      regenerar_ca:
        'Créer une nouvelle autorité de certification, lui faire confiance dans Windows (une confirmation sera demandée), réémettre les certificats et retirer l’ancienne. Une copie est d’abord enregistrée.',
      regenerar_certificados: 'Réémettre les certificats des sites et recharger Nginx.',
      hosts_reescribir:
        'Réécrire le bloc de WolfCore Dev dans le fichier hosts en UTF-8, avec une copie préalable. Les lignes étrangères ne sont pas touchées.',
      hosts_solo_lectura: 'Retirer l’attribut de lecture seule du fichier hosts.',
      path_duplicados:
        'Retirer les entrées répétées de WolfCore Dev du PATH de l’utilisateur, avec une copie de l’ancienne valeur. Les entrées étrangères ne sont pas touchées.',
      path_ajeno:
        'Un autre outil précède WolfCore Dev dans le PATH. WolfCore Dev ne le retire pas : déplacez-le si nécessaire.',
      instalar_vcredist:
        'Installer Visual C++ 2015+ x64 avec winget. L’installateur de Microsoft demande sa propre autorisation.',
      instalar_build_tools_auto:
        "Installer les Build Tools de Visual Studio avec les outils C++ (via winget) : elles pèsent plusieurs Go et Windows demandera l'autorisation d'administrateur.",
      instalar_build_tools:
        'Installez Visual Studio Build Tools (avec les outils C++) avec la commande affichée : ils pèsent plusieurs Go et demandent l’autorisation d’administrateur, c’est donc à vous de décider.',
      antivirus:
        'Ajouter le dossier de données aux exclusions de l’antivirus est votre décision, avec la commande affichée.',
      firewall:
        'Supprimer ces règles entrantes du pare-feu, une par une et par leur nom exact. Une copie est d’abord enregistrée dans le registre protégé HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos pour pouvoir les recréer. Les règles des autres programmes ne sont jamais touchées.',
      firewall_restaurar:
        'Recréer les règles que vous cochez, avec les mêmes programme, profil, protocole, ports et adresses que ceux affichés, à partir de la copie protégée (et non du fichier de etc/). Ces programmes pourront de nouveau recevoir des connexions du réseau.',
      reparar_proyecto:
        "Réparer le projet : installer ce qui manque, démarrer ce dont il a besoin et vérifier qu'il s'ouvre.",
      reintentar_servicio: 'Redémarrer le service.',
      firefox_confianza:
        'Ajouter dans le user.js de chaque profil Firefox la préférence qui fait confiance à l’autorité de Windows, avec une copie préalable. prefs.js n’est pas touché et les profils ouverts sont ignorés.',
    },
    confianza: {
      titulo: 'Confiance de la CA',
      texto:
        'Windows fait déjà confiance à l’autorité de WolfCore Dev ; Node, Python et Firefox utilisent leur propre magasin.',
      sinCa:
        'Il n’y a pas encore de certificat racine WolfCore Dev pour HTTPS. Créez-le dans Réglages › HTTPS pour utiliser cette section.',
      node: {
        titulo: 'Node',
        proyectos:
          'Les processus de projet et le Terminal reçoivent NODE_EXTRA_CA_CERTS avec l’autorité.',
        ajena: 'Vous avez déjà votre propre NODE_EXTRA_CA_CERTS : WolfCore Dev ne la remplace pas.',
        global: 'Aussi comme variable de l’utilisateur (pour d’autres terminaux et programmes)',
        confirmarActivar:
          'NODE_EXTRA_CA_CERTS sera définie comme variable de votre utilisateur. Cela affecte les programmes que vous ouvrirez ensuite ; elle est retirée en désactivant cette option.',
        confirmarDesactivar:
          'La variable NODE_EXTRA_CA_CERTS définie par WolfCore Dev sera retirée.',
      },
      python: {
        titulo: 'Python',
        texto:
          'Les projets avec .venv reçoivent REQUESTS_CA_BUNDLE et SSL_CERT_FILE avec les racines de certifi (ou celles de Windows) plus l’autorité. Jamais l’autorité seule.',
      },
      firefox: {
        titulo: 'Firefox',
        sinPerfiles: 'Aucun profil Firefox trouvé.',
        activo: 'Fait confiance',
        inactivo: 'Ne fait pas confiance',
        abierto: 'Ouvert',
        fuera: 'Hors du dossier de Firefox',
        avisoFuera: (lista: string) =>
          `Ces profils sont hors du dossier de Firefox et ne sont pas touchés sauf si vous le cochez : ${lista}.`,
        incluirFuera: 'Modifier aussi les profils hors du dossier de Firefox',
        resultadoFuera: (n: number) =>
          `${plural(n, 'profil hors du dossier de Firefox n’a pas été touché', 'profils hors du dossier de Firefox n’ont pas été touchés')}.`,
        activar: 'Activer dans Firefox',
        quitar: 'Retirer de Firefox',
        confirmarActivar:
          'security.enterprise_roots.enabled sera ajoutée dans le user.js de chaque profil, entre des marques de WolfCore Dev et avec une copie préalable dans etc/respaldos. prefs.js n’est pas touché. Les profils dont Firefox est ouvert sont ignorés : fermez-le d’abord.',
        confirmarQuitar:
          'Le bloc de WolfCore Dev sera retiré du user.js de chaque profil (avec copie préalable). Vos autres préférences restent inchangées.',
        resultadoOk: (n: number) => `Terminé pour ${plural(n, 'profil', 'profils')}.`,
        resultadoAbiertos: (n: number) =>
          `${plural(n, 'profil a été ignoré', 'profils ont été ignorés')} car Firefox est ouvert. Fermez-le et réessayez.`,
        resultadoError: (n: number) =>
          `${plural(n, 'profil n’a pas pu être modifié', 'profils n’ont pas pu être modifiés')}.`,
      },
      confirmar: 'Approuver',
      cancelar: 'Annuler',
    },
  },
  php: {
    descripcion:
      'php.ini et extensions de chaque version de PHP installée. Avant d’enregistrer, le diff est affiché, le résultat est testé avec php -v et une copie datée est conservée ; si PHP ne redémarre pas, l’état précédent est restauré.',
    rama: 'Version de PHP',
    sinPhp: 'Il n’y a pas encore de PHP. Installez-le dans l’onglet Versions.',
    pestanas: { ini: 'php.ini', extensiones: 'Extensions', xdebug: 'Xdebug' },
    xdebugRama: {
      ayuda:
        'Active Xdebug dans le php.ini de cette version : tous les sites sur ce PHP sans PHP propre l’utilisent. Le changer teste le php.ini, garde une copie datée et redémarre ses php-cgi.',
      cargando: 'Lecture de Xdebug…',
      titulo: (rama: string) => `Xdebug sur PHP ${rama}`,
      interruptor: (rama: string) => `Activer Xdebug sur PHP ${rama}`,
      activo: 'Actif : les sites de cette version peuvent être débogués.',
      apagado: 'Désactivé.',
      aMano: 'Écrit à la main dans le php.ini',
      rendimientoTitulo: 'PHP est plus lent avec Xdebug',
      expuestosTitulo: 'Sites de cette version visibles par d’autres',
      expuestos: (lista: string) =>
        `${lista} a un tunnel ouvert ou est partagé sur le réseau local : avec Xdebug actif, n’importe quel visiteur peut ouvrir une session de débogage dans votre éditeur. Désactivez Xdebug ou arrêtez le partage pendant le débogage.`,
      expuestosYes: 'Avec « À chaque requête », il suffit de visiter n’importe quelle page.',
      rendimiento: (rama: string) =>
        `Avec Xdebug actif, chaque requête PHP ${rama} prend plus de temps (surtout avec « develop », « profile » ou « trace »). Désactivez-le quand vous avez fini de déboguer.`,
      sinHuellaTitulo: 'Aucune DLL officielle vérifiable',
      sinHuella: (rama: string) =>
        `xdebug.org ne publie pas de DLL avec empreinte SHA-256 pour cette compilation de PHP ${rama} ; WolfCore Dev ne la télécharge donc pas. Si vous copiez vous-même php_xdebug.dll dans le dossier ext de cette version, l’interrupteur fonctionnera.`,
      descarga: (version: string) =>
        `L’activer télécharge Xdebug ${version} depuis xdebug.org et vérifie son empreinte SHA-256 publiée.`,
      descargaDesconocida:
        'L’activer vérifie comment PHP a été compilé pour choisir la DLL officielle.',
      apagadaRama: (rama: string) =>
        `PHP ${rama} est arrêté : le changement s’appliquera à son démarrage.`,
      ajustesTitulo: 'Réglages',
      modo: 'Modes (xdebug.mode)',
      inicio: 'Démarrage du débogage',
      puerto: 'Port de l’éditeur (xdebug.client_port)',
      ajustesAyuda:
        'Xdebug ne se connecte qu’à 127.0.0.1. Avec XDEBUG_TRIGGER, lancez le débogage avec l’extension du navigateur ou avec ?XDEBUG_TRIGGER=1.',
      aplicarAjustes: 'Appliquer les réglages',
      ajustesAplicados: 'Réglages de Xdebug appliqués.',
      activado: (rama: string) => `Xdebug activé sur PHP ${rama}.`,
      desactivado: (rama: string) => `Xdebug désactivé sur PHP ${rama}.`,
      copiarLaunch: 'Copier le launch.json de VS Code',
      launchCopiado: 'launch.json copié dans le presse-papiers.',
      launchAyuda:
        'Collez-le dans .vscode/launch.json du projet (nécessite l’extension PHP Debug).',
    },
    rapidosTitulo: 'Valeurs rapides',
    rapidosAyuda:
      'Elles sont appliquées au texte ci-dessous ; rien n’est enregistré avant de confirmer le diff.',
    aplicarRapidos: 'Appliquer au texte',
    sinValor: 'non défini',
    rapidos: {
      memory_limit: 'Mémoire par script (memory_limit)',
      upload_max_filesize: 'Taille maximale d’envoi (upload_max_filesize)',
      post_max_size: 'Taille maximale du POST (post_max_size)',
      max_execution_time: 'Durée maximale en secondes (max_execution_time)',
      display_errors: 'Afficher les erreurs (display_errors)',
      error_reporting: 'Niveau des erreurs (error_reporting)',
      'date.timezone': 'Fuseau horaire (date.timezone)',
      'opcache.enable': 'OPcache (opcache.enable)',
    },
    editorTitulo: 'php.ini',
    editorAyuda: 'Les lignes qui commencent par ; sont des commentaires.',
    sinCambios: 'Aucune modification par rapport à ce qui est enregistré.',
    descartar: 'Abandonner les modifications',
    revisar: 'Vérifier et enregistrer',
    diffTitulo: (rama: string) => `Modifications du php.ini de PHP ${rama}`,
    diffAyuda:
      'Une copie datée sera conservée, le résultat sera testé avec php -v et, si PHP est allumé, il sera redémarré.',
    guardar: 'Enregistrer et appliquer',
    cancelar: 'Annuler',
    guardado: (respaldo: string) => `php.ini enregistré. Copie préalable : ${respaldo}`,
    respaldosTitulo: 'Copies datées',
    sinRespaldos: 'Aucune copie pour l’instant.',
    restaurar: 'Restaurer',
    confirmarRestaurar: (nombre: string) =>
      `Restaurer ${nombre} ? Le php.ini actuel est d’abord conservé comme une autre copie.`,
    restaurado: 'Copie restaurée.',
    recargar: 'Relire',
    extensiones: {
      ayuda:
        'Seules les extensions fournies par cette compilation dans ext/ peuvent être activées. Celles de tiers s’installent depuis le catalogue (variante de cette compilation et empreinte SHA-256 vérifiée).',
      activa: 'Active',
      inactiva: 'Inactive',
      falta: 'Fichier manquant',
      catalogo: 'Catalogue',
      instalar: 'Installer',
      instalada: (nombre: string) => `${nombre} installée et activée.`,
      cambiada: (nombre: string, activa: boolean) =>
        activa ? `${nombre} activée.` : `${nombre} désactivée.`,
      buscar: 'Rechercher une extension',
      vacio: 'Aucune extension ne correspond.',
    },
  },
  asistentes: {
    soloConfiguracion: 'Configuration trouvée ; programme non détecté',
    conectadoPuente:
      'Connecté par le pont wolf mcp : il fonctionne tant que WolfCore Dev est ouvert',
    motivoSinCli:
      'Il faut la commande wolf : ajoutez-la au PATH depuis les Réglages (section de la commande wolf) puis détectez à nouveau.',
    notaPuente:
      'Il se connecte par le pont « wolf mcp » : le fichier ne contient que la commande qui le lance, jamais le jeton, et il fonctionne même si vous ouvrez le programme de votre côté. WolfCore Dev doit être ouvert, avec le serveur MCP activé.',
    pestana: 'Connecter des assistants',
    explicacion:
      'Connecter permet à votre assistant IA (Claude, Codex…) de voir et de gérer vos services WolfCore Dev ; tout ce qui est sensible demande toujours votre confirmation.',
    alcance:
      'WolfCore Dev ajoute ou retire uniquement sa propre entrée « wolfcore » dans la configuration de chaque programme, enregistre d’abord une copie datée et n’écrit jamais votre jeton dans ces fichiers.',
    notaVariable:
      'Pour que cela fonctionne, ouvrez l’assistant depuis WolfCore Dev (IA › Agents › « Ouvrir dans un projet »).',
    recargar: 'Détecter à nouveau',
    conectado: 'Connecté : ouvrez-le depuis WolfCore Dev (IA › Agents)',
    conectadoAppGrafica:
      'Ouvrez-le depuis WolfCore Dev (IA › Agents) pour qu’il puisse se connecter',
    noSePudoLeer: 'Lecture impossible',
    instalado: 'Installé, non connecté',
    noInstalado: 'Non installé',
    noCompatible: 'Pas encore compatible',
    motivoLocales:
      'Cela obligerait à enregistrer le jeton en clair ; cela viendra avec un pont sécurisé.',
    motivoAppGrafica:
      'C’est une application graphique et IA › Agents ne sait pas encore l’ouvrir avec le jeton : « Connecter » reste désactivé tant que ce n’est pas possible.',
    motivoIlegible: {
      invalido:
        'Sa configuration n’est pas valide ; WolfCore Dev n’y touche pas. Corrigez-la ou restaurez-la depuis une copie.',
      demasiado_grande:
        'Le fichier dépasse 5 Mo et ne ressemble pas à une configuration ; WolfCore Dev n’y touche pas.',
      sin_acceso:
        'Le fichier n’a pas pu être ouvert (autorisations, ou ce n’est pas un fichier ordinaire).',
    },
    conectar: 'Connecter',
    quitar: 'Déconnecter',
    copiar: 'Copier la configuration',
    carpeta: 'Ouvrir le dossier de configuration',
    archivo: 'Fichier de configuration',
    cambios: 'Voici ce qui va changer dans le fichier :',
    omitidas: (n: number) => `… ${n} lignes inchangées …`,
    titulo: (n: string) => `Connecter ${n}`,
    tituloQuitar: (n: string) => `Retirer la connexion de ${n}`,
    aceptarConectar: 'Connecter',
    aceptarQuitar: 'Retirer la connexion',
    preparando: 'Préparation de l’aperçu…',
    archivoNuevo: 'Le fichier n’existe pas encore : il sera créé.',
    sinCambios: 'Rien à modifier : c’est déjà ainsi.',
    copiaPrevia:
      'Avant l’écriture, une copie datée est enregistrée à côté du fichier (les 5 dernières sont conservées).',
    comentarios:
      'Attention : les commentaires de l’entrée « wolfcore » seront perdus. Le reste du fichier ne change pas.',
    finalesMezclados:
      'Attention : le fichier mélange plusieurs fins de ligne (CRLF et LF) et, étant réécrit en entier, elles seront uniformisées.',
    hConectado: (n: string) => `${n} connecté.`,
    hQuitado: (n: string) => `Connexion retirée de ${n}.`,
    hSinCambios: 'Rien n’a changé.',
    hCopia: (n: string) => `Copie enregistrée : ${n}`,
    hTokenEscrito:
      'Le fichier contenait le jeton en clair : la copie le masque et le fichier ne le contient plus.',
    hTokenSigue: (donde: string) =>
      `Le jeton reste écrit en clair ailleurs dans le fichier (« ${donde} ») et n’a pas été modifié : supprimez-le à la main. La copie précédente le conserve masqué (***).`,
    hCopiada: 'Configuration copiée (sans le jeton).',
  },
  agentes: {
    conectado: 'Connecté',
    desconectar: 'Déconnecter',
    descripcion:
      'Claude Code, Codex CLI, Hermes Agent, Opencode, Gemini CLI, Qwen Code, GitHub Copilot CLI et Antigravity CLI : détectez-les ou installez-les et ouvrez-les dans un projet. Ceux qui le permettent se connectent au MCP de WolfCore Dev. Aucun ne s’ouvre tout seul.',
    recargar: 'Détecter à nouveau',
    notaMcp:
      'Le MCP enregistré n’authentifie que lorsque l’agent est ouvert depuis WolfCore Dev (« Ouvrir dans un projet ») : le jeton se trouve dans la variable WOLFCORE_MCP_TOKEN de ce terminal et n’est jamais écrit dans la configuration de l’agent. Ouvert de l’extérieur, l’agent voit l’entrée « wolfcore » mais ne peut pas se connecter.',
    sitioElegido: (nombre: string) => `Choisissez un agent pour l’ouvrir dans ${nombre}.`,
    instalado: 'Installé',
    noInstalado: 'Non installé',
    version: (v: string) => `v${v}`,
    versionDesconocida: 'Version inconnue',
    verVersion: 'Voir la version',
    verVersionAyuda:
      'Exécute le programme avec --version (cela ne se fait pas tout seul à l’ouverture de l’écran).',
    origen: {
      propio: 'Installé par WolfCore Dev',
      'npm-usuario': 'npm global de l’utilisateur',
      ejecutable: 'Programme du système',
    },
    mcpRegistrado: 'MCP enregistré',
    mcpSinRegistrar: 'MCP non enregistré',
    conectadoSinPrograma: 'MCP enregistré, mais le programme n’est pas installé sur cet ordinateur',
    mcpNoSoportado:
      'Sa documentation ne permet pas de lire le jeton depuis une variable d’environnement : WolfCore Dev n’y enregistre pas le MCP (le jeton n’est jamais écrit dans des fichiers).',
    instalar: 'Installer',
    instalando: 'Installation…',
    guia: 'Guide d’installation',
    soloGuia:
      'WolfCore Dev ne l’installe pas (son installateur n’a pas d’empreinte fixe) : suivez le guide officiel.',
    abrir: 'Ouvrir dans un projet',
    conectarEn: 'Connecter au MCP',
    confirmarInstalar: {
      titulo: (nombre: string) => `Installer ${nombre} ?`,
      texto: (paquete: string) =>
        `La dernière version publiée de ${paquete} est installée depuis registry.npmjs.org, avec le Node de WolfCore Dev et dans votre dossier de données.`,
      aislado:
        'N’utilise pas votre configuration npm et ne touche pas à votre npm global. Cela peut prendre plusieurs minutes.',
      aceptar: 'Installer',
      hecho: (nombre: string) => `${nombre} a été installé.`,
    },
    dialogoAbrir: {
      titulo: (nombre: string) => `Ouvrir ${nombre}`,
      proyecto: 'Projet',
      sinProyectos: 'Aucun projet pour l’instant.',
      proveedor: 'Fournisseur d’IA',
      proveedorPropio: 'Celui que l’agent a configuré',
      proveedorAyuda:
        'Avec un fournisseur, sa clé va uniquement dans l’environnement de ce terminal : elle n’est écrite ni dans des fichiers ni dans la ligne de commande.',
      aceptar: 'Ouvrir le terminal',
      hecho: (nombre: string) => `${nombre} s’est ouvert dans un nouveau terminal.`,
    },
    costo: {
      titulo: 'Avant d’ouvrir un agent',
      texto:
        'Un agent d’IA travaille avec votre compte chez le fournisseur : chaque demande consomme des jetons et peut coûter de l’argent. Il peut aussi lire et modifier les fichiers du projet et exécuter des commandes.',
      nunca:
        'WolfCore Dev n’ouvre jamais un agent de lui-même : c’est toujours vous qui le demandez. Cet avis n’est affiché qu’une seule fois.',
      aceptar: 'Compris, ouvrir',
    },
    notaMcpTitulo: 'Comment les agents s’authentifient auprès du MCP',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `Choisir le PHP de ${dominio} →`,
    descripcion:
      'Voyez ici les dump(), dd() et wd() de vos sites PHP et les wolfdump de vos processus Python, avec fichier et ligne. La page continue de répondre de la même façon.',
    receptor: 'Capture de dumps',
    escuchando: (direccion: string, puerto: number) => `Écoute sur ${direccion}:${puerto}`,
    apagado: 'Désactivée',
    memoria:
      'Les dumps ne restent qu’en mémoire (les 500 derniers) et sont perdus à la fermeture. Ils peuvent contenir des données sensibles : à la copie, les clés connues sont masquées.',
    sitios: 'Sites',
    sinSitios: 'Aucun site PHP ni FastAPI.',
    sinPhp: 'Choisissez d’abord une version de PHP dans le site.',
    php: 'PHP',
    python: 'Python',
    reiniciarProcesos: 'Redémarrez les processus du site pour qu’ils prennent wolfdump.',
    confirmarTitulo: (sitio: string) => `Activer la capture dans ${sitio}`,
    confirmarPhp:
      'Le PHP de ce site chargera avant chaque requête un fichier de WolfCore Dev (auto_prepend_file, uniquement pour ce site) qui définit dump(), dd() et wd() si le projet ne les définit pas. Si vos fichiers déclarent leur propre fonction dump() ou dd() sans vérifier function_exists, PHP affichera une erreur : dans ce cas, désactivez la capture. Le site utilise alors son propre PHP.',
    usoPhp:
      'Laravel et Symfony : dump($x) et dd($x) comme d’habitude. CodeIgniter 3 et autres : wd($x) envoie sans rien afficher dans la page.',
    confirmarPython:
      'Les processus de ce site auront le module wolfdump dans leur PYTHONPATH (rien n’est écrit dans le projet). Valable dès le prochain démarrage de leurs processus.',
    usoPython: 'from wolfdump import dump  →  dump(valeur)',
    activar: 'Activer la capture',
    cancelar: 'Annuler',
    filtroSitio: 'Tous les sites',
    filtroOrigen: 'Toute origine',
    buscar: 'Rechercher dans le texte, le fichier ou l’URL',
    limpiar: 'Effacer',
    confirmarLimpiar: 'Supprimer tous les dumps de la mémoire ?',
    vacio: 'Aucun dump reçu pour l’instant.',
    vacioApagado: 'Activez la capture et allumez un site pour commencer.',
    elegir: 'Choisissez un dump dans la liste.',
    copiar: 'Copier',
    copiado: 'Copié (clés masquées)',
    sinSitio: 'sans site',
    total: (n: number) => `${n} en mémoire`,
    archivo: 'Fichier',
    url: 'URL',
    pestanaVolcados: 'Dumps',
    pestanaErrores: 'Erreurs',
    erroresDescripcion:
      'Erreurs des journaux de PHP, Nginx, laravel.log, CodeIgniter 3 et Python, regroupées : la même erreur répétée apparaît une fois avec son compteur.',
    erroresVacio:
      'Aucune erreur dans les journaux. Elles apparaissent ici dès qu’elles sont écrites.',
    erroresElegir: 'Choisissez une erreur dans la liste.',
    actualizar: 'Actualiser',
    abrirEditor: 'Ouvrir dans l’éditeur',
    abrirEditorSinSitio: 'Seuls les fichiers du dossier d’un site sont ouverts.',
    veces: (n: number) => (n === 1 ? '1 fois' : `${n} fois`),
    primera: 'Première fois',
    ultima: 'Dernière fois',
    fuente: 'Journal',
    traza: 'Trace (dernière fois)',
    sinTraza: 'Pas de trace.',
  },
  contenedores: {
    errorDetectar: 'Impossible de vérifier la présence de Docker ou Podman',
    compose: {
      avisoMontajeFuera:
        'Le fichier monte un dossier de votre ordinateur situé en dehors du dossier du projet : le conteneur pourra lire et modifier ces fichiers.',
      avisoCapAdd:
        'Le fichier ajoute des capacités système (cap_add) : le conteneur aura des droits supplémentaires sur votre ordinateur.',
      avisoDispositivos:
        'Le fichier donne accès à des périphériques de votre ordinateur (devices).',
      avisoSecurityOpt:
        'Le fichier désactive des protections du conteneur (security_opt : unconfined, AppArmor ou seccomp).',
      avisoIpcHost:
        'Le fichier partage la mémoire inter-processus de votre ordinateur (ipc: host).',
      avisoUsernsHost:
        "Le fichier utilise les utilisateurs de votre ordinateur (userns_mode: host) : le conteneur n'en est pas isolé.",
      avisoBuildSsh:
        'La construction utilise votre agent SSH (build.ssh) : elle pourrait utiliser vos clés.',
      avisoBuildFuera:
        'La construction utilise des fichiers extérieurs au dossier du projet (build.context ou contextes supplémentaires).',
      avisoArchivoFuera:
        'Le fichier lit des env_file, des secrets ou des configs situés en dehors du dossier du projet.',
      bloqueadoProveedor:
        "Ce fichier déclare un fournisseur (provider) : Compose exécuterait sur votre ordinateur un programme du dossier du projet. Par sécurité, il ne peut être ni démarré ni arrêté d'ici.",
      explicacion:
        "Docker Compose démarre plusieurs conteneurs à la fois à partir du fichier compose.yaml ou docker-compose.yml du dossier d'un projet. « Arrêter » stoppe et retire ces conteneurs, mais ne supprime jamais les volumes (leurs données).",
      vacioTitulo: "Aucun projet n'utilise Compose",
      vacioTexto:
        'Les projets de WolfCore Dev qui ont un fichier compose.yaml ou docker-compose.yml dans leur dossier apparaissent ici.',
      servicios: 'Services',
      estadoCorriendo: 'En marche',
      estadoDetenido: 'Arrêté',
      estadoSinCrear: 'Non créé',
      resumen: (en: number, total: number) => `${en} sur ${total} en marche`,
      levantar: 'Démarrer',
      bajar: 'Arrêter',
      registros: 'Journaux',
      archivo: (a: string) => `Fichier : ${a}`,
      sinCompose: (m: string) =>
        `${m} n'a pas Compose disponible. Installez le module Compose du moteur (Docker Desktop l'inclut déjà).`,
      errorArchivo: "Compose n'a pas pu lire le fichier :",
      confirmarLevantarTitulo: 'Démarrer le projet ?',
      confirmarLevantar: (n: string, a: string) =>
        `« docker compose up -d » sera exécuté avec le fichier ${a} du projet « ${n} ». Il fera ce que ce fichier indique : il peut télécharger des images depuis Internet et créer des conteneurs. Relisez le fichier si ce n'est pas vous qui l'avez écrit.`,
      confirmarBajarTitulo: 'Arrêter le projet ?',
      confirmarBajar: (n: string) =>
        `Les conteneurs du projet « ${n} » seront arrêtés et retirés (« docker compose down »). Les volumes et les images ne sont pas supprimés : les données sont conservées.`,
      avisoSocket:
        'Le fichier monte le socket de Docker ou de Podman : ce conteneur pourra contrôler tous les autres.',
      avisoPrivilegiado:
        'Le fichier demande un conteneur privilégié (privileged) : il aura presque les mêmes droits que votre ordinateur.',
      avisoRedHost:
        "Le fichier utilise le réseau de votre ordinateur (network_mode: host) : le conteneur n'est pas isolé du réseau.",
      avisoPidHost:
        'Le fichier partage les processus de votre ordinateur (pid: host) : le conteneur peut voir les autres processus.',
      hechoLevantar: (n: string) => `Projet « ${n} » démarré.`,
      hechoBajar: (n: string) => `Projet « ${n} » arrêté.`,
    },
    volumenes: {
      aviso:
        'Les volumes conservent les données des conteneurs (par exemple une base de données). Ils ne sont que listés ici : WolfCore Dev ne les supprime jamais, pour que vous ne perdiez pas de données par accident.',
      vacio: 'Aucun volume.',
      columnaNombre: 'Nom',
      columnaDriver: 'Pilote',
    },
    imagenes: {
      vacioTitulo: 'Aucune image',
      vacioTexto:
        'Les images sont les modèles dont naissent les conteneurs. Elles apparaissent ici quand Docker ou Podman en télécharge ou en construit une.',
      columnaNombre: 'Nom',
      columnaEtiqueta: 'Étiquette',
      columnaTamano: 'Taille',
      columnaEstado: 'Utilisation',
      enUso: 'Utilisée',
      sinUso: 'Inutilisée',
      sinNombre: '(sans nom)',
      quitar: 'Retirer',
      quitarEnUso: "Un conteneur l'utilise : impossible de la retirer",
      confirmarTitulo: "Retirer l'image ?",
      confirmar: (n: string) =>
        `L'image « ${n} » sera retirée de cet ordinateur. Si vous en avez de nouveau besoin, il faudra la télécharger à nouveau. Les conteneurs et les volumes ne sont pas touchés.`,
      hecho: (n: string) => `Image « ${n} » retirée.`,
    },
    queSon:
      "Un conteneur est une application empaquetée qui s'exécute de façon isolée sur votre ordinateur (une base de données, un serveur de test…). Il faut Docker ou Podman pour en utiliser.",
    pestanaContenedores: 'Conteneurs',
    pestanaImagenes: 'Images',
    pestanaVolumenes: 'Volumes',
    pestanaCompose: 'Compose',
    abrir: 'Ouvrir',
    abrirEn: (u: string) => `Ouvrir ${u} dans le navigateur`,
    columnaUso: 'CPU et mémoire',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: 'Supprimer',
    borrarSoloDetenido: 'Seul un conteneur arrêté peut être supprimé',
    confirmarBorrarTitulo: 'Supprimer le conteneur ?',
    confirmarBorrar: (n: string) =>
      `Le conteneur « ${n} » sera supprimé. Les volumes (les données enregistrées) ne sont pas touchés. Action irréversible.`,
    hechoBorrado: (n: string) => `« ${n} » supprimé.`,
    registroPausar: 'Pause',
    registroSeguir: 'Suivre',
    registroCopiar: 'Copier',
    registroCopiado: 'Journal copié.',
    registroPausado: (n: number) => `En pause : ${n} nouvelles lignes en attente.`,
    registroTope: (n: number) => `Au plus les ${n} dernières lignes sont affichées.`,
    descripcion:
      "Voyez et contrôlez les conteneurs Docker ou Podman de cet ordinateur, leurs images et les projets avec Compose. WolfCore Dev ne crée pas de conteneurs isolés ni ne supprime de volumes, et n'installe jamais Docker ou Podman de lui-même.",
    motor: 'Moteur',
    refrescar: 'Actualiser',
    detectando: 'Recherche de Docker et Podman…',
    sinMotorTitulo: 'Ni Docker ni Podman',
    sinMotor:
      'Ni Docker ni Podman n’ont été trouvés sur cet ordinateur. WolfCore Dev ne les installe pas : si vous en avez besoin, installez-en un depuis sa page officielle puis cliquez sur Actualiser.',
    instalarDocker: 'Installer Docker',
    instalarPodman: 'Installer Podman',
    apagadoTitulo: (m: string) => `${m} ne répond pas`,
    apagado: (m: string) =>
      `${m} est installé, mais son moteur ne répond pas. Ouvrez Docker Desktop (ou démarrez la machine Podman avec « podman machine start ») puis cliquez sur Actualiser.`,
    remoto:
      'Une connexion distante a été ignorée (DOCKER_HOST, CONTAINER_HOST, un contexte ou une connexion par défaut) : WolfCore Dev n’utilise que le moteur de cet ordinateur.',
    desdePath: 'Trouvé dans le PATH, pas dans le dossier d’installation habituel.',
    version: (v: string) => `Version ${v}`,
    vacio: 'Aucun conteneur.',
    columnas: {
      nombre: 'Nom',
      imagen: 'Image',
      estado: 'État',
      puertos: 'Ports',
      compose: 'Compose',
      acciones: 'Actions',
    },
    estados: {
      corriendo: 'En cours',
      detenido: 'Arrêté',
      pausado: 'En pause',
      otro: 'Autre',
    },
    codigoSalida: (n: number) => `code ${n}`,
    iniciar: 'Démarrer',
    detener: 'Arrêter',
    reiniciar: 'Redémarrer',
    registros: 'Journaux',
    confirmarDetenerTitulo: 'Arrêter le conteneur ?',
    confirmarDetener: (n: string) =>
      `« ${n} » sera arrêté. Ce qui tourne à l’intérieur est interrompu (le moteur attend quelques secondes que cela se termine). Rien n’est supprimé.`,
    confirmarReiniciarTitulo: 'Redémarrer le conteneur ?',
    confirmarReiniciar: (n: string) =>
      `« ${n} » sera redémarré. Ce qui tourne à l’intérieur est interrompu puis repart. Rien n’est supprimé.`,
    confirmar: 'Confirmer',
    cancelar: 'Annuler',
    hecho: {
      iniciar: (n: string) => `« ${n} » démarré.`,
      detener: (n: string) => `« ${n} » arrêté.`,
      reiniciar: (n: string) => `« ${n} » redémarré.`,
    },
    registroTitulo: (n: string) => `Journaux de « ${n} »`,
    registroEsperando: 'En attente de lignes…',
    registroFin: 'Le journal est terminé (le conteneur s’est arrêté ou le moteur a coupé).',
    cerrar: 'Fermer',
  },
  versiones: {
    soloUltima: "Composer s'installe toujours dans sa dernière version.",
    pestana: 'Versions',
    avisoMaven:
      'WolfCore Dev lance Maven directement avec le JDK et, par sécurité, ne lit ni .mvn/jvm.config ni la variable MAVEN_OPTS. Si votre projet en a besoin, exécutez Maven depuis un terminal.',
    avisoRuby:
      'Ruby s’installe sans le Devkit (MSYS2) et sans toucher au PATH ni au registre de Windows : il n’y a pas d’installateur. Les gems à extensions natives sans binaire précompilé ont besoin du Devkit. C’est une étape manuelle : ouvrez un terminal depuis le projet et exécutez « ridk install » (cela installe MSYS2 sur votre ordinateur et télécharge depuis Internet).',
    avisoJdk:
      'Maven et Gradle s’exécutent avec un JDK de WolfCore Dev et aucun n’est encore installé. Installez Java (Temurin) depuis la liste des services.',
    avisoMeilisearch:
      'Chaque version mineure de Meilisearch a ses propres données. Si vous passez à une autre version mineure (par exemple de 1.58 à 1.59), vos index et la MEILISEARCH_KEY seront nouveaux : vous devrez réindexer et mettre à jour le .env de vos projets.',
    pestanaServicios: 'Services',
    elegirServicio: 'Service',
    servicios: {
      php: 'PHP',
      nginx: 'Nginx',
      mysql: 'MySQL',
      mariadb: 'MariaDB',
      postgresql: 'PostgreSQL',
      redis: 'Redis',
      mongodb: 'MongoDB',
      node: 'Node.js',
      python: 'Python',
      composer: 'Composer',
      mailpit: 'Mailpit',
      smtp4dev: 'smtp4dev',
      inbucket: 'Inbucket',
      papercut: 'Papercut SMTP',
      ollama: 'Ollama',
      meilisearch: 'Meilisearch',
      cloudflared: 'cloudflared',
      ngrok: 'ngrok',
      java: 'Java',
      dotnet: '.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
      zig: 'Zig',
      kotlin: 'Kotlin',
      dart: 'Dart',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    ayuda: {
      instancias:
        'Chaque version majeure (8.4, 17…) a son instance, avec son dossier de données et son port : vous pouvez en allumer plusieurs à la fois. L’étoile marque celle qu’utilisent les nouveaux projets.',
      pool: 'Chaque version de PHP allumée a son propre PHP ; l’étoile marque celle des nouveaux projets.',
      unica:
        'Vous pouvez installer plusieurs versions, mais une seule reste allumée : en allumer une autre change la version active.',
      ninguno:
        'Il n’y a rien à allumer : les projets utilisent la version qu’ils demandent ou celle par défaut (étoile).',
    },
    filtroRama: 'Version',
    todasRamas: 'Toutes les versions',
    rama: (r: string) => r,
    cabecera: (servicio: string, r: string) => `${servicio} ${r}`,
    mostrarTodas: 'Tout afficher',
    anteriores: (n: number) => `Correctifs précédents (${n})`,
    origen: {
      vivo: 'En ligne',
      cache: (h: number) => (h < 1 ? 'Cache datant de moins d’1 h' : `Cache datant de ${h} h`),
      fija: 'Liste hors connexion',
    },
    actualizarLista: 'Actualiser la liste',
    errorCarga: 'Impossible de lire la liste des versions',
    vacio: 'Aucune version à afficher.',
    soporte: { lts: 'LTS', actual: 'Actuelle', fin: 'Fin de support', preview: 'Preview' },
    finSoporte: (f: string) => `Support jusqu’au ${f}`,
    finSoportePasado: (f: string) => `Fin de support depuis le ${f}`,
    marcas: {
      instalada: 'Installée',
      encendida: 'Allumée',
      actualizacion: (v: string) => `Mise à jour : ${v}`,
      bloqueada: 'Bloquée',
      sinHuella: 'Sans empreinte publiée',
      huellaDebil: 'Empreinte MD5 uniquement',
      firmada: 'Avec signature PGP',
    },
    ayudaFirmada:
      'La source officielle signe ce téléchargement avec PGP : WolfCore Dev vérifie la signature avec les clés épinglées dans l’application avant d’installer.',
    ayudaSinHuella:
      'La source officielle ne publie pas d’empreinte forte (SHA-256 ou SHA-512) : le téléchargement ne peut pas être vérifié.',
    instalar: 'Installer',
    desinstalar: 'Désinstaller',
    encender: 'Allumer',
    apagar: 'Éteindre',
    actualizar: 'Mettre à jour',
    usarEsta: 'Utiliser cette version',
    usarEstaAyuda: (id: string) =>
      `${id} utilise une autre version de ce service : elle est changée avec une sauvegarde préalable de ses données.`,
    predeterminada: 'Par défaut pour les nouveaux projets',
    hacerPredeterminada: 'Utiliser pour les nouveaux projets',
    predeterminadaHecha: (v: string) => `${v} devient la version par défaut.`,
    puerto: 'Port',
    puertoDe: (id: string) => `Port de ${id}`,
    cambiarPuerto: 'Changer',
    puertoCambiado: (p: number) => `Port changé en ${p}.`,
    puertoProyectosTitulo: 'Projets avec l’ancien port',
    puertoProyectos: (viejo: number, nuevo: number, lista: string) =>
      `Ces projets utilisent encore le port ${viejo} dans leur .env (ils n’ont pas été modifiés) : ${lista}. Changez-le en ${nuevo}.`,
    resolver: 'Résoudre',
    instalada: (v: string) => `${v} installé.`,
    selector: { etiqueta: 'Instance', predeterminada: 'par défaut', apagada: 'éteinte' },
    dialogoSinHuella: {
      titulo: (v: string) => `Installer ${v} sans empreinte`,
      riesgo:
        'Cette version n’a pas d’empreinte publiée par sa source officielle : WolfCore Dev ne peut pas vérifier que le fichier téléchargé est l’original.',
      explicacion:
        'Le téléchargement se fait toujours en HTTPS depuis le site officiel, mais si ce site ou la connexion étaient compromis, cela ne se verrait pas. Ne l’installez que si vous en avez besoin.',
      alternativa: (v: string) => `Une version vérifiée du même service existe : ${v}.`,
      casilla: 'Je comprends le risque et je veux l’installer sans vérification',
      instalarVerificada: (v: string) => `Installer ${v} (vérifiée)`,
      instalarIgual: 'Installer sans vérification',
    },
    parchePhp: {
      noBorrada: (version: string) =>
        `La copie ${version} n’a pas pu être supprimée (peut-être un fichier en cours d’utilisation) : elle occupe toujours de l’espace dans le dossier des correctifs.`,
      titulo: (rama: string, nueva: string) => `Mettre à jour PHP ${rama} vers ${nueva}`,
      tituloVolver: (rama: string) => `PHP ${rama} : revenir à la version précédente`,
      cargando: 'Vérification du correctif…',
      fallaPlan: 'Impossible de vérifier le correctif de PHP',
      versiones: (actual: string, nueva: string) =>
        `Version actuelle ${actual} ; disponible ${nueva}.`,
      preparaTexto:
        'Il est téléchargé avec son empreinte vérifiée et placé à côté. Rien ne change encore.',
      preparar: 'Préparer',
      prepararFallo: 'Impossible de préparer le correctif',
      preparado: (actual: string) =>
        `Correctif préparé à côté. Vos sites continuent d’utiliser PHP ${actual} tant que vous ne confirmez pas le changement.`,
      copiaHecha:
        'Une copie de votre php.ini et de vos extensions a été faite avant de préparer la mise à jour.',
      extensionesCopiadas: (lista: string) =>
        `Extensions tierces déplacées vers le correctif : ${lista}.`,
      avisosTitulo: 'Extensions qui pourraient ne pas se charger',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} a été compilée pour ${api} et ce PHP est ${apiPhp} : elle pourrait ne pas se charger. Rien n’est activé ni désactivé de lui-même.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Ces sites utilisent PHP ${rama} et seront redémarrés : ${n}`,
      sitiosMas: (n: number) => `et ${n} de plus`,
      sinSitios: (rama: string) => `Aucun site n’utilise PHP ${rama}.`,
      enUso: 'PHP en cours d’utilisation : il sera arrêté puis redémarré.',
      noEnUso: 'PHP est arrêté : il n’y a rien à redémarrer.',
      comprobacion:
        'Avant de changer, on vérifie qu’aucun php.exe ni php-cgi.exe de cette version ne tourne encore, même celui d’un projet ; s’il en reste un, rien n’est modifié.',
      unaAnterior: (version: string) =>
        `Une seule version précédente est conservée : le changement supprime la copie ${version}.`,
      cambiar: (nueva: string) => `Passer à ${nueva}`,
      confirmarCambio: 'Confirmer le changement',
      deshacer:
        'Si quelque chose échoue en cours de route, tout est annulé et la version actuelle continue de fonctionner.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} est maintenant en ${nueva}.`,
      volver: (anterior: string) => `Revenir à la version précédente (${anterior})`,
      confirmarVolver: 'Confirmer le retour',
      cambioFallo: 'Impossible de changer PHP',
      seccionTitulo: 'Revenir à la version précédente de PHP',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (actuelle ${actual})`,
    },
    dialogoActualizar: {
      titulo: (n: string) => `Mettre à jour ${n}`,
      tituloRama: (v: string) => `Nouvelle version : ${v}`,
      ninguna: 'aucune',
      instancia: (id: string) =>
        `L’instance ${id} est mise à jour. Avant de changer quoi que ce soit :`,
      pasoInstalar: (v: string) =>
        `${v} est installée à côté de la version actuelle (qui n’est pas supprimée) ;`,
      pasoVolcados: 'chaque base de données est exportée (dump) avec la version actuelle ;',
      pasoCopia: 'le dossier de données complet est arrêté puis copié (copie à froid) ;',
      pasoArrancar: 'elle est démarrée avec la nouvelle version et on vérifie qu’elle répond ;',
      pasoVuelta:
        'si elle ne démarre pas, elle revient à la version précédente avec ses données et la copie reste conservée.',
      datos: 'Données :',
      respaldo: 'Copie dans :',
      espacio: 'Espace :',
      espacioLibre: (libres: string, necesarios: string) =>
        `${libres} libres ; il en faut ${necesarios}`,
      datosQuedan:
        'Les données précédentes ne sont jamais supprimées : la copie et les dumps restent dans Respaldos des mises à jour jusqu’à ce que vous les supprimiez.',
      sinEspacio: 'Pas assez d’espace pour la copie : libérez de l’espace et réessayez.',
      alLado: (v: string) =>
        `${v} est installée. Les autres versions installées ne sont pas touchées ; les projets qui fixent une autre version continuent de l’utiliser.`,
      ramaExplicacion:
        'Une nouvelle version majeure ne remplace pas la précédente : une nouvelle instance est créée avec son propre dossier de données et son port. L’instance actuelle reste inchangée.',
      copiarDesdeTitulo: 'Données de la nouvelle instance',
      copiarDesde: (id: string) =>
        `Copier les données depuis ${id} (elles sont exportées puis restaurées ; l’original n’est pas touché)`,
      vacia: 'Commencer vide',
      ramaNota:
        'Les utilisateurs de la base de données ne sont pas copiés ; les projets doivent pointer vers le port de la nouvelle instance.',
      crearInstancia: 'Créer une nouvelle instance',
      confirmar: 'Mettre à jour avec sauvegarde',
      hecho: (v: string) => `${v} mis à jour.`,
      fallo: 'Impossible de mettre à jour',
      ramaCreada: (id: string) => `Instance ${id} créée.`,
      copiadas: (l: string) => `Copiées : ${l}.`,
      noCopiada: (b: string, m: string) => `${b} n’a pas été copiée : ${m}`,
    },
    limpieza: {
      boton: 'Nettoyer les versions inutilisées…',
      titulo: 'Nettoyer les versions inutilisées',
      intro:
        'Seuls les programmes des versions que rien n’utilise sont supprimés (le dossier bin). Les données des bases, les instances et vos projets ne sont jamais touchés.',
      cargando: 'Recherche des versions…',
      vacia: 'Aucune version n’est installée.',
      sinLibres: 'Toutes les versions installées sont utilisées : il n’y a rien à nettoyer.',
      fallo: 'Nettoyage impossible',
      fallaLista: 'Impossible de lire la liste des versions',
      bloqueada: 'Ne peut pas être cochée',
      marcadas: (n: number, tam: string) => `${n} ${n === 1 ? 'version' : 'versions'} · ${tam}`,
      destinoTitulo: 'Que faire de ces versions',
      papelera:
        'Déplacer dans la corbeille : conservées 7 jours, elles occupent le disque jusque-là',
      definitivo: 'Supprimer définitivement : libère l’espace maintenant, irréversible',
      avisoDefinitivo:
        'Suppression définitive : pour retrouver ces versions, il faudra les télécharger à nouveau.',
      instantanea:
        'Avec la suppression définitive, une copie de la configuration de l’environnement est d’abord enregistrée ; dans la corbeille, les versions se récupèrent.',
      entiendo: 'Je comprends que c’est irréversible',
      confirmar: (n: number) => `Supprimer ${n} ${n === 1 ? 'version' : 'versions'}`,
      motivos: {
        predeterminada: 'C’est la version par défaut',
        encendida: 'Elle est démarrée ou en cours d’exécution',
        sitio: 'Un projet l’utilise',
        instancia: 'Une instance l’utilise (même arrêtée)',
        plantilla: 'Un modèle l’utilise',
        workspace: 'Un workspace l’utilise',
        runtime: 'Un projet l’utilise',
        tarea: 'Un projet avec des tâches planifiées l’utilise',
        duda: 'Vérification impossible : on n’y touche pas',
        datos: 'Elle a des données que seule cette version peut ouvrir',
        herramienta: 'phpMyAdmin ou Adminer l’utilise',
      },
      resultadoTitulo: 'Résultat',
      liberadas: (tam: string) => `${tam} libérés.`,
      enPapelera: (tam: string) => `${tam} sont dans la corbeille (purgés après 7 jours).`,
      saltada: (v: string, motivo: string) => `${v} : ${motivo}`,
      pendientes: (n: number) =>
        `${n} ${n === 1 ? 'version est déjà hors de bin mais il reste des fichiers' : 'versions sont déjà hors de bin mais il reste des fichiers'} qui seront retentés à l’ouverture de l’application.`,
      instantaneaGuardada: 'Copie de l’environnement enregistrée avant la suppression.',
      ajeno: (lista: string) =>
        `Elle contient ce que vous avez installé dedans : ${lista}. La supprimer le perd.`,
      incluirAjeno: 'La supprimer même si cela se perd',
      sinCatalogo:
        'Elle n’est plus au catalogue : si vous la supprimez, vous ne pourrez plus la télécharger.',
      papeleraTitulo: 'Dans la corbeille',
      recuperar: 'Récupérer',
      recuperada: (v: string) => `${v} récupérée.`,
      borradaEl: (f: string) => `Supprimée le ${f}`,
      fallaRecuperar: 'Récupération impossible',
    },
    dialogoDesinstalar: {
      titulo: (v: string) => `Désinstaller ${v}`,
      binario: 'Seuls les programmes de cette version sont retirés.',
      instancia: (id: string) =>
        `L’instance ${id} l’utilise : elle est arrêtée et retirée de la liste des instances.`,
      datosQuedan:
        'Ses données restent sur le disque : si vous réinstallez cette version, l’instance les rouvre.',
      borrarDatos: 'Supprimer aussi les données',
      borrarAviso: (id: string) =>
        `Le dossier de données de ${id} sera supprimé avec toutes ses bases. Cette action est irréversible. Tapez "${id}" pour confirmer.`,
      escriba: (id: string) => `Tapez ${id} pour confirmer`,
      desinstalar: 'Désinstaller',
      desinstalarYBorrar: 'Désinstaller et supprimer les données',
      unica:
        'C’est la version active : si c’est la seule installée, elle peut être retirée service éteint (elle devient non installée) ; s’il y en a d’autres, choisissez d’abord une autre version active (étoile).',
      predeterminada: (id: string) =>
        `${id} est l’instance par défaut : Bases de données, le bloc .env et les outils qui utilisent le moteur passeront à une autre instance (avec un autre port).`,
      hecho: (v: string) => `${v} désinstallé.`,
    },
    dialogoDesbloquear: {
      titulo: (id: string) => `Résoudre ${id}`,
      explicacion:
        'Une mise à jour a échoué et les données de cette instance n’ont pas pu être restituées ; elle ne s’allume donc pas tant que vous n’avez pas choisi quoi faire. Rien n’est supprimé.',
      fallida: 'Données touchées :',
      respaldo: 'Sauvegarde :',
      opciones: 'Que faire',
      devolver: (sello: string, tam: string) =>
        `Restituer la sauvegarde ${sello} (${tam}) ; le dossier actuel est mis de côté, pas supprimé`,
      usarActual: 'Utiliser le dossier de données actuel tel quel',
      notaActual:
        'Uniquement si le dossier actuel contient des données complètes ; sinon, choisissez une sauvegarde.',
      notaDevolver: 'La sauvegarde est copiée, vérifiée et seulement ensuite mise en place.',
      escriba: (id: string) => `Tapez ${id} pour confirmer`,
      elegirVersion:
        'La marque de blocage n’a pas pu être lue : choisissez avec quelle version les données seront ouvertes (celle d’avant la mise à jour).',
      version: 'Version',
      confirmar: 'Résoudre',
      hecho: (id: string) => `${id} débloquée. Vous pouvez maintenant l’allumer.`,
    },
    respaldos: {
      titulo: 'Respaldos des mises à jour',
      descripcion:
        'Copies laissées par les mises à jour et les nouvelles versions. Le dossier de données qu’utilise chaque instance n’apparaît jamais ici.',
      vacio: 'Aucune copie.',
      tipos: {
        respaldo: 'Copie à froid',
        volcados: 'Dumps des bases',
        fallida: 'Données d’une version qui a échoué',
        restaurando: 'Restitution interrompue',
        copia: 'Dumps pour une nouvelle version',
      },
      archivos: (n: number) => (n === 1 ? '1 fichier' : `${n} fichiers`),
      borrar: 'Supprimer',
      borrarDe: (n: string) => `Supprimer ${n}`,
      confirmarTitulo: 'Supprimer la copie',
      confirmar: (n: string, tam: string) =>
        `${n} (${tam}) sera supprimé. Cette action est irréversible. Les données utilisées par les instances ne sont pas touchées.`,
      borrado: 'Copie supprimée.',
    },
  },
  navGrupos: {
    trabajo: 'Travail',
    entorno: 'Environnement',
    utilidades: 'Utilitaires',
  },
  avisos: {
    verSaludDiscos: 'Voir la santé des disques',
    hacerRespaldo: 'Sauvegarder maintenant',
    campana: 'Avis',
    campanaConNuevos: (n: number) => `Avis : ${n} non lus`,
    titulo: 'Centre d’avis',
    vacio:
      'Aucun avis. Ici apparaîtront les pannes de services, les ports occupés et les certificats bientôt expirés.',
    marcarTodos: 'Tout marquer comme lu',
    limpiar: 'Effacer l’historique',
    limpiarConfirmar:
      'Effacer les notifications de la liste ? Impossible d’annuler ; les nouvelles notifications continueront d’arriver.',
    ver: 'Voir',
    actualizar: 'Actualiser',
    verVersiones: 'Voir les versions',
    cerrar: 'Fermer',
    niveles: { info: 'Information', aviso: 'Avertissement', error: 'Erreur' },
    sinLeer: 'Non lu',
  },
  memoria: {
    subtitulos: {
      liviano: 'Seulement WolfCore Dev et ses services',
      moderado: 'Aussi les programmes ouverts non critiques',
      profundo: 'Et en plus le cache de fichiers de Windows',
    },
    etiqueta: 'Libérer la mémoire',
    tituloEtiqueta: 'Libérer la mémoire RAM',
    liberando: 'Libération…',
    niveles: {
      liviano: 'Léger',
      moderado: 'Modéré',
      profundo: 'Profond',
    },
    queHace: {
      liviano:
        'Réduit la mémoire de travail de WolfCore Dev et de ses services ; Windows la recharge quand c’est nécessaire.',
      moderado:
        'Ce qui précède, plus celle des programmes ouverts non critiques ; Windows la recharge quand c’est nécessaire. Aucun n’est fermé.',
      profundo:
        'Ce qui précède, plus le vidage du cache de fichiers et de la liste d’attente de Windows.',
    },
    requiereAdmin: 'Demande l’autorisation de l’administrateur',
    calculando: 'Calcul en cours…',
    noDisponible: 'Non disponible',
    sugerencia:
      'Survolez un niveau ou placez-y le focus pour voir ce qu’il fait et combien il libérerait.',
    liberaria: (cantidad: string) => `Libérerait ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `Libérerait jusqu’à ≈ ${cantidad}`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} issus des processus`,
    procesosCifraHasta: (cantidad: string) => `Jusqu’à ≈ ${cantidad} issus des processus`,
    listaEsperaCifra: (cantidad: string) =>
      `La liste d’attente (${cantidad}) devient de la mémoire libre`,
    avisoPantallaTitulo: 'Plein écran détecté',
    avisoPantalla:
      'Un jeu ou une application est en plein écran : libérer la mémoire peut provoquer des saccades.',
    notaEstimacion:
      'Il s’agit d’une estimation avec la mémoire du moment : le résultat réel peut différer. Aucun programme n’est fermé et rien n’est perdu.',
    notaProfundo:
      'Les programmes peuvent mettre un instant de plus à répondre la prochaine fois, le temps de recharger ce dont ils ont besoin.',
    profundoTitulo: 'Libérer la mémoire en mode Profond',
    profundoTexto:
      'La mémoire des processus, la liste d’attente et le cache de fichiers de Windows seront vidés. Aucun programme n’est fermé et rien n’est perdu.',
    confirmarUac:
      'Windows affichera une fenêtre d’autorisation de l’administrateur (UAC) que vous devrez accepter pour continuer. Si vous l’annulez, seuls les processus seront vidés.',
    continuar: 'Continuer',
    cancelar: 'Annuler',
    aumentoTitulo: 'Augmentation mesurée maintenant',
    nivelAplicado: (nivel: string) => `Niveau appliqué : ${nivel}.`,
    antes: 'Mémoire disponible avant',
    despues: 'Mémoire disponible après',
    aumentoDisponible: 'Augmentation de la mémoire disponible',
    aumentoLibre: 'Augmentation de la mémoire libre',
    procesos: (vaciados: number, omitidos: number) =>
      `Processus vidés : ${vaciados}. Ignorés : ${omitidos}.`,
    purga: {
      hecha: 'La liste d’attente et le cache de fichiers ont été vidés.',
      cancelada:
        'L’autorisation de l’administrateur a été annulée : seuls les processus ont été vidés.',
      tiempo:
        'Aucune réponse à l’autorisation de l’administrateur à temps : seuls les processus ont été vidés.',
      sinCache:
        'La liste d’attente a été vidée, mais Windows n’a pas pu vider le cache de fichiers.',
      error: 'La liste d’attente n’a pas pu être vidée : seuls les processus ont été vidés.',
    },
    notaResultado:
      '« Disponible » correspond à la mémoire libre plus la liste d’attente de Windows. C’est ce qui a été mesuré à l’instant : Windows réutilise aussitôt cette mémoire, elle peut donc rebaisser dès qu’un autre programme la demande.',
    cerrar: 'Fermer',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Quiconque a le lien verra tout le contenu du dossier. Ne partagez rien contenant mots de passe, clés ou fichiers .env. Pour quelque chose de sûr et limité dans le temps, utilisez Outils › Partager.',
      ftpTitulo: 'Exposer un serveur FTP (TCP)',
      ftpTcp:
        'FTP n’est pas du web : il utilise TCP. Le tunnel gratuit de cloudflared (trycloudflare.com) ne relaie que HTTP, il NE convient donc PAS à FTP. Avec ngrok il faut un compte avec TCP activé (une carte de vérification peut être demandée). Avec cloudflared il faudrait un tunnel sur votre propre domaine et, à l’autre bout, cloudflared access tcp.',
      ftpClaro:
        'FTP n’est pas chiffré : l’identifiant et le mot de passe circulent en clair sur Internet. Utilisez un compte de test que vous supprimerez ensuite, jamais celui de votre vrai serveur.',
      ftpPasivo:
        'De plus, FTP ouvre des ports de données séparés (mode passif) : un seul port par le tunnel ne suffit presque jamais. Si possible, utilisez SFTP ou partagez le dossier sur le web.',
      ftpEjemplo: 'Exemple avec ngrok (port 2121 de votre FTP de test) :',
      titulo: 'Tunnels à la main : commandes par outil',
      intro:
        'Pour ce que WolfCore Dev n’ouvre pas pour vous, choisissez l’outil et copiez la commande du cas voulu. Chaque commande publie quelque chose de votre ordinateur sur Internet : utilisez-la seulement le temps nécessaire et fermez-la ensuite. WolfCore Dev n’en exécute aucune.',
      datos: 'Valeurs des commandes',
      puerto: 'Port local',
      sitio: 'Site (.test)',
      carpeta: 'Dossier',
      herramienta: 'Outil de tunnel',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare) : gratuit et sans compte pour un tunnel rapide ; l’adresse change à chaque fois.',
        ngrok:
          'ngrok 3 : nécessite un compte gratuit et son jeton ; inclut un inspecteur de requêtes et un serveur de fichiers.',
        expose:
          'Expose (Beyond Code) : conçu pour les sites .test PHP et Laravel ; nécessite un compte.',
        tailscale:
          'Tailscale : « serve » partage seulement avec les appareils de votre réseau privé ; « funnel » publie sur Internet.',
      },
      casos: {
        puerto: {
          titulo: 'Partager un port local',
          texto:
            'Une application qui écoute déjà sur 127.0.0.1 (Vite, Laravel avec artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Partager un site .test',
          texto:
            'Un site Apache ou Nginx avec son domaine .test : le serveur doit recevoir l’en-tête Host avec ce nom.',
        },
        carpeta: {
          titulo: 'Partager un dossier ou un fichier',
          texto:
            'Pour laisser télécharger des fichiers. Pour un partage en lecture seule qui expire, utilisez Outils › Partager.',
        },
        clave: {
          titulo: 'Avec mot de passe',
          texto: 'La personne qui ouvre le lien doit d’abord s’identifier.',
        },
        prueba: {
          titulo: 'Ouvrir un port de test rapide',
          texto: 'Un serveur minimal pour vérifier que le tunnel fonctionne, et son tunnel.',
        },
        estado: {
          titulo: 'Voir l’état ou l’inspecteur',
          texto: 'Quels tunnels sont ouverts et quelles requêtes arrivent.',
        },
        cerrar: {
          titulo: 'Fermer',
          texto: 'Une fois terminé, fermez le tunnel pour qu’il ne soit plus accessible.',
        },
      },
      notas: {
        cfUrl: 'Affiche une adresse *.trycloudflare.com qui change à chaque démarrage.',
        cfHost:
          '--http-host-header réécrit l’en-tête Host pour qu’Apache ou Nginx servent ce site.',
        servidorLocal:
          '1. Servez le dossier sur un port local (127.0.0.1 seulement ; nécessite Node.js). 2. Ouvrez le tunnel vers ce port :',
        cfCorreo:
          'cloudflared n’a pas de mot de passe basique : avec --allowed-mail, il demande au visiteur un code reçu à cette adresse.',
        claveServidor:
          'Ou mettez le mot de passe sur le serveur local lui-même : le navigateur le demandera.',
        servidorPrueba: 'Serveur minimal avec Python (sert le dossier courant sur ce port) :',
        cfHola: 'Ou le serveur de test intégré à cloudflared :',
        cfMetricas: 'Métriques sur http://127.0.0.1:20241/metrics tant que le tunnel est ouvert.',
        cfNombre: 'Pour les tunnels nommés (ceux de votre compte Cloudflare) :',
        ctrlC: 'Appuyez dans la console où il tourne :',
        ngrokToken:
          'Une seule fois : enregistrez votre jeton ngrok (visible sur dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Enregistrez ceci dans un fichier .yml (politique de trafic ngrok) :',
        ngrokPolitica:
          'Puis ouvrez le tunnel avec cette politique (ngrok 3 marque --host-header et --basic-auth comme obsolètes) :',
        ngrokArchivos:
          'ngrok inclut un serveur de fichiers : chemin absolu avec deux barres après « file: ».',
        ngrokInspector:
          'Ouvre l’inspecteur web de ngrok : chaque requête avec sa réponse, et « Replay » pour la rejouer.',
        exposeInstalar: 'Une seule fois : connectez-vous avec votre compte Expose.',
        exposeSitio: 'Expose partage le site .test par son nom.',
        exposeClave: 'Mot de passe basique d’Expose (utilisateur:mot de passe) :',
        exposePanel:
          'Ouvre le tableau de bord d’Expose avec les requêtes (il utilise le port 4040, comme ngrok).',
        tsFunnel:
          'Public sur https://<machine>.<réseau>.ts.net (Funnel n’utilise que les ports 443, 8443 et 10000).',
        tsServe: 'Seulement pour les appareils de votre réseau Tailscale :',
        tsHost:
          'Tailscale ne réécrit pas l’en-tête Host : ajoutez le nom *.ts.net comme alias du site dans Apache ou Nginx, ou utilisez un port dédié à ce site.',
        tsArchivos:
          'Dans une console administrateur et avec un chemin absolu ; un dossier affiche sa liste.',
        tsSinClave:
          'Funnel est public et sans mot de passe : partagez seulement dans votre réseau avec serve…',
        tsEstado: 'Ce qui est publié :',
        tsCerrar:
          'Avec --bg, il reste actif après un redémarrage : coupez-le avec reset (ou en répétant la commande avec off).',
      },
      probar: (url) => `Tester ${url} dans le client HTTP`,
      nota: 'Commandes vérifiées dans la documentation officielle de cloudflared, ngrok, Expose et Tailscale en décembre 2026. Si quelque chose ne marche pas, consultez leur documentation : elles peuvent changer.',
      avisoPuerto:
        'Le port doit être un entier de 1 à 65535 : les commandes utilisent 8080 tant qu’il n’est pas corrigé.',
      avisoSitio:
        'Le site ne peut contenir que des lettres, des chiffres, des points et des tirets (par exemple miapp.test) : les commandes utilisent miapp.test tant qu’il n’est pas corrigé.',
      avisoCarpeta:
        'Le dossier doit être un chemin comme C:\\ruta\\carpeta, sans guillemets ni les caractères $ ` % ! & | ; < > ^ : les commandes utilisent le chemin d’exemple tant qu’il n’est pas corrigé.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Attention : tant que le tunnel est ouvert, ce port est accessible depuis Internet. Fermez-le dès que vous avez terminé.',
        httpTitulo: 'Page web (HTTP)',
        http: 'C’est ce que WolfCore Dev fait pour vous : ouvrez votre site et utilisez « Partager ». N’importe quel fournisseur convient ; Cloudflare rapide est le plus simple.',
        tcpTitulo: 'Un port quelconque (TCP)',
        tcp: 'Pour un service à vous qui n’est pas du web. Seuls les fournisseurs avec tunnels TCP le proposent (ngrok avec compte vérifié, selon l’offre ; Tailscale sur votre réseau privé). Remplacez 8080 par votre port.',
        ftpTitulo: 'FTP de test',
        ftp: 'FTP utilise un second canal pour les données : via un tunnel TCP, il ne fonctionne qu’en mode passif avec un port de données fixe, et le mot de passe circule en clair. Pour des tests, utilisez un site vide ; si possible, préférez SFTP (SSH).',
        bdTitulo: 'Base de données',
        bd: 'Utile pour montrer des données à une personne de confiance un moment. Une base ouverte sur internet reçoit aussitôt des tentatives de connexion : utilisez un mot de passe robuste, un utilisateur en lecture seule et fermez le tunnel ensuite. Mieux encore, un réseau privé.',
        sshTitulo: 'SSH',
        ssh: 'Permet d’entrer sur cet ordinateur depuis l’extérieur. Utilisez-le uniquement avec des clés ou des mots de passe robustes et fermez le tunnel ensuite. Chez Cloudflare, la personne qui se connecte a besoin de cloudflared ; chez ngrok, le TCP exige un compte vérifié.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare rapide : HTTP/HTTPS uniquement et sans compte. L’adresse change à chaque usage et aucune disponibilité n’est garantie. Il ne convient pas pour TCP, FTP, bases de données ni SSH.',
        cloudflareNombre:
          'Cloudflare nommé : nécessite un compte et un domaine chez Cloudflare. Il publie du HTTP ; pour SSH ou TCP, la personne qui se connecte doit utiliser cloudflared (ou WARP) avec Cloudflare Access : ce n’est pas un port public que n’importe quel client ouvre.',
        ngrok:
          'ngrok : le HTTP fonctionne avec le compte gratuit. Les tunnels TCP (SSH, base de données, FTP) exigent un compte vérifié et leurs limites dépendent de l’offre. L’adresse et le port peuvent changer.',
        expose:
          'Expose : le HTTP fonctionne avec votre compte. Les tunnels TCP dépendent de l’offre : consultez sa documentation avant de compter dessus.',
        tailscale:
          'Tailscale : Serve ne partage qu’avec les appareils de votre réseau privé (valable pour SSH, bases de données et FTP si l’autre appareil a aussi Tailscale). Funnel publie sur internet et vise surtout le HTTPS.',
      },
      valores: {
        si: 'Oui',
        no: 'Non',
        cond: 'Sous conditions',
      },
      titulo: 'Partager autre chose qu’une page web',
      ahora:
        'Aujourd’hui, WolfCore Dev ouvre des tunnels HTTP pour vos sites. Pour TCP, FTP, bases de données et SSH, ce guide vous donne la commande à exécuter dans votre terminal : WolfCore Dev ne l’exécute pas et n’ouvre aucun port à votre place.',
      matrizTitulo: 'Que permet chaque fournisseur ?',
      colProveedor: 'Fournisseur',
      colBd: 'Base de données',
      leyenda:
        'Sous conditions : cela dépend de votre offre ou compte, ou de ce que la personne qui se connecte utilise aussi un programme ou soit sur votre réseau privé. Lisez la note de chaque fournisseur.',
      comandoNota: 'Exécutez-la vous-même dans votre terminal ; WolfCore Dev ne la lance pas.',
      seguridad:
        'Ne partagez pas une base de données, SSH ou FTP sur internet sans mots de passe robustes et ne le laissez pas ouvert : fermez-le à la fin. Si possible, utilisez un réseau privé comme Tailscale.',
    },
    tuneles: { titulo: 'Guide des tunnels', copiar: 'Copier la commande' },
    http: {
      buscar: 'Rechercher par numéro, nom ou texte',
      familia: 'Famille',
      todas: 'Toutes',
      verMetodos: 'Méthodes',
      verCodigos: 'Codes d’état',
      resultados: (n: number) => `${n} ${n > 1 ? 'résultats' : 'résultat'}`,
      vacio: 'Aucun résultat pour cette recherche.',
      seguro: 'Sûre',
      noSeguro: 'Non sûre',
      idempotente: 'Idempotente',
      noIdempotente: 'Non idempotente',
      noEstandar: 'Non standard',
      broma: 'Code pour rire (RFC 2324)',
      causas: 'Causes courantes',
      solucion: 'Comment le résoudre',
      ejemplo: 'Exemple',
      copiarEjemplo: 'Copier l’exemple',
      probar: 'Essayer',
      probarTitulo:
        'Essayer cet exemple dans le client HTTP (rien n’est envoyé tant que vous n’avez pas cliqué sur Envoyer)',
      servidorActivo: (puerto: number) =>
        `Serveur d’exemple actif sur 127.0.0.1:${puerto} pendant que vous utilisez le guide ou le client HTTP. Il n’est accessible que depuis cet ordinateur et s’arrête à votre départ ou après 10 min d’inactivité.`,
      sinTraduccion: 'Pas de traduction dans cette langue : affiché en anglais.',
      familias: {
        '1xx': '1xx Informatifs',
        '2xx': '2xx Succès',
        '3xx': '3xx Redirection',
        '4xx': '4xx Erreur du client',
        '5xx': '5xx Erreur du serveur',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Créez un dépôt vide.',
          primerCommit:
            'Faites votre premier commit : créez un fichier, préparez-le avec git add et enregistrez-le avec git commit -m.',
          rama: 'Créez une nouvelle branche et basculez dessus.',
          commitEnRama:
            'Faites un commit sur la nouvelle branche (créez un autre fichier, préparez-le et validez-le).',
          fusionar: 'Revenez sur main et fusionnez la nouvelle branche avec git merge.',
          deshacer:
            'Annulez le dernier commit de main en conservant ses modifications (git reset --soft HEAD~1).',
        },
        intro:
          'Pratiquez git sans risque : ce simulateur vit uniquement en mémoire et ne touche aucun dépôt ni fichier de votre ordinateur. Saisissez une commande et regardez le diagramme évoluer.',
        prompt: 'Saisissez une commande, par exemple : git init',
        ejecutar: 'Exécuter',
        reiniciar: 'Repartir de zéro',
        terminal: 'Terminal d’entraînement',
        salidaVacia: 'Ce que git afficherait apparaîtra ici. Essayez git init.',
        ayudaTitulo: 'Commandes comprises',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status et reset ; ainsi que touch, echo texte > fichier, cat, ls et rm pour avoir des fichiers à manipuler. Saisissez help pour voir la liste.',
        diagrama: 'Diagramme des commits et des branches',
        diagramaVacio:
          'Il n’y a pas encore de commit. Créez un fichier, préparez-le avec git add et faites votre premier commit.',
        diagramaAyuda:
          'Chaque cercle est un commit ; les étiquettes montrent les branches et où se trouve HEAD (le point où vous travaillez).',
        retosTitulo: 'Défis guidés',
        retoNumero: 'Défi {n} sur {total}',
        retoHecho: 'Défi relevé !',
        todosHechos:
          'Vous avez relevé tous les défis ! Continuez à expérimenter ou repartez de zéro.',
        verPista: 'Voir l’indice',
        ocultarPista: 'Masquer l’indice',
        saltar: 'Passer ce défi',
      },
      verSimulador: 'Simulateur',
      buscar: 'Chercher un sujet ou une commande',
      verGuia: 'Guide',
      verLaboratorio: 'Laboratoire',
      todos: 'Tous',
      grupos: {
        basico: 'Les bases',
        ramas: 'Branches',
        deshacer: 'Annuler',
        remotos: 'Dépôts distants et tags',
        github: 'GitHub',
      },
      resultados: (n: number) => `${n} ${n === 1 ? 'sujet' : 'sujets'}`,
      vacio: 'Rien ne correspond à la recherche.',
      ejemplo: 'Exemple',
      errores: 'Erreurs courantes',
      copiarEjemplo: 'Copier l’exemple',
      peligroso: 'Dangereux',
      sinTraduccion: 'Non traduit dans cette langue : affiché en anglais.',
      avisoGithub:
        'Cette partie est une simple explication : WolfCore Dev ne crée pas de compte, ne se connecte pas à GitHub et n’utilise pas de jeton depuis ce guide. Les noms et valeurs des exemples sont inventés.',
      irLaboratorio: 'S’exercer dans le laboratoire',
      lab: {
        intro:
          'Un dépôt d’exercice et un « distant » local, dans un dossier propre à WolfCore Dev. Il n’utilise ni internet ni GitHub et ne touche ni à vos projets ni à votre configuration git.',
        sinGit: {
          titulo: 'Git n’est pas installé',
          texto:
            'Le laboratoire utilise le git de votre système. Installez-le avec le bouton (winget, pour votre utilisateur seulement) : il sera détecté sans redémarrer WolfCore Dev.',
        },
        cargando: 'Préparation du laboratoire…',
        reiniciar: 'Réinitialiser le laboratoire',
        reiniciarAyuda: 'Supprime uniquement le dossier d’exercice et le remet à neuf.',
        reiniciado: 'Laboratoire réinitialisé.',
        version: (v: string) => `git ${v}`,
        ordenes: 'Commandes',
        mensaje: 'Message du commit',
        mensajePorDefecto: 'Modification d’exercice',
        rama: 'Branche',
        etiqueta: 'Tag',
        archivo: 'Fichier',
        descripciones: {
          init: 'crée le dépôt',
          status: 'montre ce qui a changé',
          add: 'prépare ce fichier pour le commit',
          addTodo: 'prépare toutes les modifications',
          commit: 'enregistre ce qui est préparé avec son message',
          log: 'montre l’historique sous forme d’arbre',
          diff: 'montre les modifications pas encore préparées',
          diffStaged: 'montre les modifications déjà préparées',
          branch: 'liste les branches',
          branchN: 'crée une branche sans y basculer',
          switch: 'bascule sur cette branche',
          switchC: 'crée la branche et y bascule',
          merge: 'fusionne cette branche dans la branche actuelle',
          mergeAbort: 'annule la fusion en cours',
          stash: 'met les modifications de côté sans les valider',
          stashList: 'liste ce qui a été mis de côté',
          stashPop: 'récupère le dernier élément mis de côté',
          restore: 'annule les modifications de ce fichier',
          restoreStaged: 'retire le fichier de ce qui est préparé',
          resetSoft: 'annule le dernier commit et garde les modifications',
          revert: 'crée un commit qui annule le dernier',
          remoteAdd: 'connecte le dépôt distant local « origin »',
          remoteV: 'montre les dépôts distants configurés',
          fetch: 'télécharge les nouveautés sans les fusionner',
          pull: 'télécharge et fusionne les nouveautés',
          push: 'envoie la branche au dépôt distant',
          pushTags: 'envoie les étiquettes au dépôt distant',
          tag: 'liste les étiquettes',
          tagN: 'marque le commit actuel avec cette étiquette',
        },
        grupos: {
          basico: 'Les bases',
          ramas: 'Branches',
          guardar: 'Mettre de côté et annuler',
          remoto: 'Distant local',
        },
        archivos: {
          titulo: 'Fichiers d’exercice',
          ayuda:
            'Seuls ces fichiers peuvent être modifiés, avec du texte de 2000 caractères au plus.',
          guardar: 'Enregistrer le fichier',
          guardado: 'Fichier enregistré.',
          areaTexto: (n: string) => `Contenu de ${n}`,
        },
        salida: 'Sortie',
        salidaVacia: 'Cliquez sur une commande pour voir ici la réponse de git.',
        codigo: (n: number) => (n === 0 ? 'Terminé sans erreur' : `Terminé avec le code ${n}`),
        truncada: 'La sortie a été tronquée.',
        historial: 'Historique',
        historialVacio: 'Il n’y a pas encore de commit : faites git init, git add puis git commit.',
        conflicto: {
          titulo: 'Exercice guidé : un conflit',
          intro:
            'Deux branches modifient la même ligne. Vous verrez comment le conflit apparaît et comment le résoudre.',
          paso: (n: number, total: number) => `Étape ${n} sur ${total}`,
          ejecutar: 'Exécuter cette étape',
          hecho: 'Fait',
          reempezar: 'Recommencer',
          esperado: 'Git a signalé le conflit : c’est normal à cette étape.',
          elegir: {
            mia: 'Garder celle de main (vert)',
            otra: 'Garder celle de rama-a (rouge)',
            ambas: 'Garder les deux',
          },
          final: 'Terminé : vous avez résolu un conflit. Regardez l’historique.',
          pasos: [
            {
              titulo: 'Préparer le laboratoire',
              texto:
                'Le laboratoire est réinitialisé et le premier commit est créé avec colores.txt (« color: azul »).',
            },
            {
              titulo: 'Modifier la ligne sur rama-a',
              texto:
                'La branche rama-a est créée, la ligne devient « color: rojo » et un commit est fait.',
            },
            {
              titulo: 'Modifier la même ligne sur main',
              texto:
                'On revient sur main, la ligne devient « color: verde » et un commit est fait.',
            },
            {
              titulo: 'Tenter le merge',
              texto:
                'rama-a est fusionnée dans main. Git ne sait pas quelle ligne garder et laisse un conflit.',
            },
            {
              titulo: 'Choisir une version',
              texto:
                'Choisissez la version de la ligne à garder. colores.txt contient maintenant les marques du conflit.',
            },
            {
              titulo: 'Confirmer la résolution',
              texto: 'colores.txt est ajouté (add) et le commit qui termine le merge est fait.',
            },
          ],
          progreso: (n, total) => `${n} étapes sur ${total} faites`,
          queHace: 'Ce que ça fait',
          porQueTitulo: 'Pourquoi',
          porQue: [
            'Pour s’entraîner, il faut un dépôt avec au moins un commit : c’est le point de départ commun des deux branches.',
            'Une branche est une ligne de travail à part : ce qui change ici ne touche pas main avant la fusion.',
            'Pendant ce temps, main avance aussi et change la MÊME ligne : c’est ainsi que se prépare le conflit.',
            'git merge essaie de réunir les deux historiques. Comme les deux ont changé la même ligne, il ne peut pas décider seul et s’arrête.',
            'Résoudre un conflit, c’est modifier le fichier et laisser le texte final : retirer les marques <<<<<<<, ======= et >>>>>>>.',
            'git add marque le conflit comme résolu et le commit termine la fusion : l’historique montre les deux branches réunies.',
          ],
          ordenes: 'Commandes de cette étape',
          escribe: (archivo, texto) => `Écrit dans ${archivo} : « ${texto} »`,
          reinicia: 'Réinitialise le laboratoire (supprime seulement le dossier d’entraînement)',
          eligeAntes: 'Choisissez d’abord une version de la ligne.',
          resultado: 'Ce que git a répondu',
          sinResultado:
            'Cliquez sur « Exécuter cette étape » et vous verrez ici, à côté de l’étape, la réponse de git.',
          fallo:
            'Une commande a échoué de façon inattendue : lisez la sortie et essayez « Recommencer ».',
          anterior: 'Précédent',
          siguiente: 'Suivant',
        },
        modos: 'Mode du laboratoire',
        modoGuiado: 'Exercice guidé',
        modoLibre: 'Pratique libre',
      },
    },
    exportar: {
      boton: 'Exporter',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Préparation du document…',
      hecho: 'Guide exporté',
      tituloHttp: 'Guide des codes et méthodes HTTP',
      tituloGit: 'Guide de Git et GitHub',
    },
  },
  editorCodigo: {
    intro: (mb: number) =>
      `Éditeur léger avec coloration pour les fichiers texte jusqu’à ${mb} Mo. Choisissez le fichier dans la boîte de dialogue du système ; l’enregistrement demande toujours une confirmation et laisse d’abord une copie dans le dossier de données de WolfCore Dev.`,
    abrir: 'Ouvrir un fichier…',
    abriendo: 'Ouverture…',
    guardar: 'Enregistrer',
    guardando: 'Enregistrement…',
    recargar: 'Recharger depuis le disque',
    vacio: 'Ouvrez un fichier pour commencer à le modifier.',
    sinCambios: 'Aucune modification',
    conCambios: 'Modifications non enregistrées',
    posicion: (linea: number, columna: number) => `Ligne ${linea}, colonne ${columna}`,
    areaTexto: (nombre: string) => `Éditeur de code : ${nombre}`,
    salirTeclado: 'Pour quitter l’éditeur au clavier, appuyez sur Échap puis sur Tab.',
    guardado: 'Fichier enregistré.',
    copiaPrevia: (ruta: string) => `Copie préalable : ${ruta}`,
    cancelar: 'Annuler',
    enlaceDuro:
      'Ce fichier porte plusieurs noms sur le disque (lien physique). L’enregistrer rompt ce lien : les autres noms gardent l’ancien contenu.',
    saltosMixtos: {
      aviso:
        'Ce fichier mélange des fins de ligne. À l’enregistrement, elles sont toutes normalisées en LF.',
      aceptar: 'J’accepte de normaliser les fins de ligne',
    },
    envGestor: {
      aviso:
        'Les fichiers .env se modifient dans les variables du projet, avec leur circuit des secrets. Le bouton ouvre le .env à la racine du projet, qui n’est peut-être pas le fichier que vous avez essayé d’ouvrir.',
      boton: 'Ouvrir le .env à la racine du projet',
    },
    huellaPerdida:
      'Enregistré, mais la nouvelle empreinte n’a pas pu être lue : le fichier a été rechargé.',
    confirmarGuardar: {
      titulo: 'Enregistrer les modifications',
      texto: (nombre: string) =>
        `${nombre} va être écrit. Auparavant, une copie du contenu actuel du disque est conservée dans le dossier de données de WolfCore Dev.`,
      boton: 'Enregistrer avec copie préalable',
    },
    refuerzo: {
      abrirTitulo: 'Fichier sensible',
      guardarTitulo: 'Enregistrer un fichier sensible',
      secreto:
        'Ce fichier semble contenir des secrets (clés privées, jetons ou identifiants). Son contenu sera affiché à l’écran.',
      datosReales:
        'Ce fichier appartient à un site marqué comme contenant des données réelles. Une mauvaise modification peut toucher des informations bien réelles.',
      instruccion: (nombre: string) => `Pour continuer, saisissez le nom du fichier : ${nombre}`,
      etiqueta: 'Nom du fichier',
      abrirBoton: 'Ouvrir quand même',
      guardarBoton: 'Enregistrer quand même',
    },
    cambioExterno: {
      titulo: 'Le fichier a changé en dehors de l’éditeur',
      texto:
        'Un autre programme l’a modifié depuis que vous l’avez ouvert ; rien n’a donc été enregistré. Vous pouvez le recharger (vos modifications sont perdues) ou l’écraser avec ce que vous avez ici.',
      recargar: 'Recharger et abandonner mes modifications',
      sobrescribir: 'Écraser…',
      sobrescribirTitulo: 'Écraser le fichier',
      sobrescribirTexto:
        'Les modifications faites par l’autre programme seront perdues. Son contenu actuel restera dans la copie préalable.',
      sobrescribirBoton: 'Oui, écraser',
      volver: 'Retour',
    },
    descartar: {
      titulo: 'Modifications non enregistrées',
      texto:
        'L’éditeur contient des modifications non enregistrées. Si vous continuez, elles sont perdues.',
      confirmar: 'Abandonner les modifications',
      seguir: 'Continuer à modifier',
    },
    cm: {
      'Control character': 'Caractère de contrôle',
      'Selection deleted': 'Sélection supprimée',
      'Go to line': 'Aller à la ligne',
      go: 'aller',
      Find: 'Rechercher',
      Replace: 'Remplacer',
      next: 'suivant',
      previous: 'précédent',
      all: 'tout',
      'match case': 'respecter la casse',
      regexp: 'expression régulière',
      'by word': 'mot entier',
      replace: 'remplacer',
      'replace all': 'tout remplacer',
      close: 'fermer',
      'current match': 'occurrence actuelle',
      'on line': 'à la ligne',
      'replaced match on line $': 'occurrence remplacée à la ligne $',
      'replaced $ matches': '$ occurrences remplacées',
      'folded code': 'code replié',
      unfold: 'déplier',
      to: 'à',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      'Analyse du disque : cela peut prendre une demi-minute. Vous pouvez annuler à tout moment.',
    nadaQueLiberar: 'Ce qui est coché ne libère aucun espace (0 o) : il n’y a rien à nettoyer.',
    intro:
      'On analyse d’abord et on voit ce que chaque élément occupe. Rien n’est supprimé tant que vous n’avez pas confirmé, et rien ne tourne seul ni en arrière-plan.',
    analizar: 'Analyser',
    analizando: 'Analyse…',
    cancelarAnalisis: 'Annuler',
    analisisCancelado: 'Analyse annulée : seules les catégories terminées sont affichées.',
    ilegibles: (n: number) =>
      n === 1
        ? "1 élément n'a pas pu être lu (sans autorisation ou en cours d'utilisation) : il a été ignoré."
        : `${n} éléments n'ont pas pu être lus (sans autorisation ou en cours d'utilisation) : ils ont été ignorés.`,
    vacio: 'Il n’y a rien à nettoyer.',
    categorias: {
      temp: {
        nombre: 'Fichiers temporaires',
        ayuda:
          'Ceux de votre dossier TEMP de plus de 24 heures. Supprimés définitivement ; ils se régénèrent seuls.',
      },
      'cache-chrome': {
        nombre: 'Cache de Google Chrome',
        ayuda:
          'Seulement les dossiers de cache de chaque profil ; jamais les cookies, mots de passe ni historique.',
      },
      'cache-edge': {
        nombre: 'Cache de Microsoft Edge',
        ayuda:
          'Seulement les dossiers de cache de chaque profil ; jamais les cookies, mots de passe ni historique.',
      },
      'cache-brave': {
        nombre: 'Cache de Brave',
        ayuda:
          'Seulement les dossiers de cache de chaque profil ; jamais les cookies, mots de passe ni historique.',
      },
      'cache-firefox': {
        nombre: 'Cache de Firefox',
        ayuda:
          'Seulement le dossier cache2 de chaque profil ; jamais les cookies, mots de passe ni historique.',
      },
      'wolfcore-descargas': {
        nombre: 'Téléchargements en cache de WolfCore Dev',
        ayuda: 'Archives isolées qui ne servent plus. Envoyées à la corbeille.',
      },
      'wolfcore-registros': {
        nombre: 'Journaux de WolfCore Dev',
        ayuda: 'Journaux de plus de 30 jours. Envoyés à la corbeille.',
      },
      prefetch: {
        nombre: 'Prefetch de Windows',
        ayuda:
          'Facultatif. Windows le régénère, mais il faut lancer WolfCore Dev en administrateur.',
      },
      papelera: {
        nombre: 'Corbeille',
        ayuda: 'Vide la Corbeille de tous les lecteurs. Action irréversible.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'Navigateur ouvert ou en arrière-plan : fermez-le complètement pour nettoyer son cache (dans Edge, désactivez aussi le boost de démarrage et les extensions en arrière-plan)',
      'requiere-admin': 'Nécessite de lancer WolfCore Dev en administrateur',
      'ruta-vetada': 'Chemin protégé : non nettoyé',
      'temp-no-seguro':
        'La variable TEMP pointe vers un dossier qui n’est pas le dossier temporaire de l’utilisateur (Documents, un lecteur entier, un chemin réseau…) : non nettoyé',
    },
    borradoDefinitivo: 'Supprimés définitivement (ils se régénèrent seuls)',
    borradoPapeleraVaciar: 'Supprimés définitivement : impossible de les récupérer',
    borradoPapelera: 'Envoyés à la corbeille du système',
    archivos: (n: number) => (n === 1 ? '1 fichier' : `${n} fichiers`),
    carpetas: 'Par dossier',
    truncado:
      "L'analyse s'est arrêtée à une limite (fichiers, dossiers parcourus ou durée) pour ne pas trop durer : il y a plus que ce qui est affiché.",
    marcadas: (n: number, t: number) => `${n} catégories cochées sur ${t}`,
    total: (b: string) => `Environ ${b} seraient libérés`,
    limpiando: 'Nettoyage en cours…',
    progresoArchivos: (a: number, b: number) => `${a} fichiers traités sur ${b}`,
    progresoBytes: (a: string, b: string) => `${a} libérés sur environ ${b}`,
    limpiar: 'Nettoyer la sélection',
    confirmarTitulo: 'Nettoyer ces catégories ?',
    confirmarTexto: (n: number) => `${n} catégories seront nettoyées.`,
    vaciarPapeleraAviso: 'Vider la Corbeille est irréversible.',
    confirmarDefinitivo:
      'TEMP et les caches sont supprimés définitivement (ils se régénèrent seuls).',
    confirmarPapelera: 'Les journaux et téléchargements de WolfCore Dev vont à la corbeille.',
    confirmarPrefetch:
      'Prefetch : Windows le régénère, mais les premiers lancements de programmes peuvent être un peu plus lents.',
    confirmar: 'Oui, nettoyer',
    cancelar: 'Annuler',
    detener: 'Arrêter le nettoyage',
    resultadoTitulo: 'Résultat',
    liberado: (b: string) => `Libéré : ${b}`,
    enPapelera: (b: string) =>
      `Dont ${b} dans la corbeille (l’espace revient quand vous la videz).`,
    saltados: (n: number) => `Fichiers ignorés : ${n}`,
    cancelado: 'Nettoyage annulé : ce qui a déjà été supprimé reste supprimé.',
    topeEjecucion:
      'Une limite de cette exécution a été atteinte (fichiers ou durée) : analysez et nettoyez à nouveau pour continuer.',
    registroFallido:
      'Le journal du nettoyage ne pouvait plus être écrit, le nettoyage s’est donc arrêté : ce qui a été supprimé est consigné jusqu’à ce point.',
    motivos: {
      'en-uso': 'Utilisé',
      enlace: 'Lien ou point d’analyse (non suivi)',
      protegido: 'Protégé (.env, FlyEnv ou similaire)',
      cambio: 'Modifié depuis l’analyse',
      'sin-papelera': 'Aucune corbeille disponible',
      ilegible: 'Illisible',
      error: 'Erreur de suppression',
    },
    verRegistros: 'Voir les journaux',
    registroEn: (r: string) => `Journal de ce nettoyage : ${r}`,
    otraVez: 'Recommencer',
    protegidas:
      'Jamais touchés : données, sauvegardes, projets, bases ni fichiers .env. Les liens ne sont pas suivis et rien en dehors des chemins de cette liste n’est touché.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Catégories analysées : ${hechas} sur ${total}. Chacune apparaît ci-dessous dès qu'elle est terminée.`,
  },
  barra: {
    contraerBuscador: 'Réduire la recherche à la loupe',
    expandirBuscador: 'Afficher la recherche complète',
    plegarMenu: 'Replier le menu',
    desplegarMenu: 'Déplier le menu',
    memoriaAyuda: 'Choisissez l’ampleur : léger, modéré ou profond',
    discoEtiqueta: 'Libérer de l’espace disque',
    discoAyuda:
      'Cherche les fichiers temporaires et caches supprimables et vous montre la liste avant de supprimer quoi que ce soit',
    atras: 'Précédent (Alt+←)',
    adelante: 'Suivant (Alt+→)',
    volverA: (pantalla: string) => `Retour à ${pantalla}`,
    paleta: 'Rechercher ou exécuter une commande',
    atajoPaleta: 'Ctrl+K',
    tema: 'Changer de thème',
    idioma: 'Changer de langue',
  },
  temasUi: {
    modo: 'Choix du thème',
    modoFijo: 'Choisir un thème',
    modoSistema: 'Suivre le système',
    modoSistemaAyuda:
      'Le thème suit le mode clair ou sombre de votre système. Cliquez sur un thème clair pour le mode clair et sur un thème sombre pour le mode sombre.',
    paraClaro: 'Mode clair',
    paraOscuro: 'Mode sombre',
    buscar: 'Rechercher un thème',
    sinResultados: 'Aucun thème ne correspond à la recherche.',
    grupos: { claro: 'Clairs', oscuro: 'Sombres', degradado: 'Avec dégradé' },
    grupoDegradadoAyuda:
      'Un dégradé doux en arrière-plan et des cartes opaques par-dessus, pour un texte net.',
    nombres: {
      claro: 'WolfCore clair',
      oscuro: 'WolfCore sombre',
      aurora: 'Aurore',
      atardecer: 'Crépuscule',
      oceano: 'Océan',
      bosque: 'Forêt',
      lavanda: 'Lavande',
      medianoche: 'Minuit',
    },
    elegir: (nombre: string) => `Utiliser le thème ${nombre}`,
    activo: 'Utilisé',
    origen: (nombre: string, licencia: string) => `Palette ${nombre} · ${licencia}`,
    propio: 'Thème WolfCore',
    acentoDelTema: 'Du thème',
    cristalSoloWolfcore: 'Disponible uniquement avec les thèmes WolfCore clair et sombre.',
    masTemas: 'Plus de thèmes…',
    personalizar: 'Personnaliser la liste',
    personalizarAyuda:
      'Cochez les thèmes que vous voulez voir. Les thèmes masqués disparaissent de la galerie et des menus ; vous pouvez les réafficher à tout moment.',
    listo: 'Terminé',
    conteo: (visibles: number, total: number) => `${visibles} sur ${total} visibles`,
    mostrarTodos: 'Tout afficher',
    enLista: (nombre: string) => `Afficher le thème ${nombre} dans la liste`,
    oculto: 'Masqué',
    fijo: 'Fixe',
    fijoBase: 'Les thèmes de base de WolfCore sont toujours affichés.',
    fijoActivo: 'Ce thème est en cours d’utilisation : il ne peut pas être masqué.',
    fijoSistema: 'Il est utilisé avec « Suivre le système » : il ne peut pas être masqué.',
  },
  grabacionExtra: {
    resolucion: 'Résolution de sortie',
    resoluciones: {
      original: 'Originale',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'En bas à droite',
      'inf-izq': 'En bas à gauche',
      'sup-der': 'En haut à droite',
      'sup-izq': 'En haut à gauche',
    },
    tamanos: { pequena: 'Petite', mediana: 'Moyenne', grande: 'Grande' },
    agrandar: 'Agrandir si la source est plus petite',
    agrandarAyuda:
      'Sinon, une source plus petite que la résolution choisie est enregistrée à sa taille (agrandir n’ajoute pas de détail).',
    estimacionSinOrigen: 'Choisissez quoi enregistrer pour voir la taille estimée par minute.',
    formato: 'Format',
    mp4NoDisponible: 'Le MP4 n’est pas disponible sur cet ordinateur : enregistrement en WebM.',
    formatoAyuda:
      'Le WebM (VP9 avec Opus) fonctionne toujours. Le MP4 (H.264 avec AAC) est encodé par l’application elle-même, sans programme externe, et se lit dans presque tous les lecteurs.',
    camara: 'Webcam en incrustation',
    camaraAyuda:
      'Utilise la caméra par défaut ; le système peut demander l’autorisation. Elle n’est allumée que pendant l’enregistrement.',
    camaraEsquina: 'Coin de la caméra',
    camaraTamano: 'Taille de la caméra',
    soloWindows: 'Windows uniquement',
    windowsMac: 'Windows et macOS',
    clicsNota:
      'Mettre en évidence les clics et afficher les touches n’est pas disponible : hors de l’application, le système ne permet pas de les lire de façon fiable sans programme séparé.',
    formatoNota:
      'Enregistré en WebM ou, si votre ordinateur le permet, en MP4. Dans l’aperçu, vous pouvez couper le début et la fin et exporter un court GIF. Tout se passe sur cet ordinateur : rien n’est envoyé.',
    alternativaNota: 'Si vous préférez, votre système a aussi son propre enregistreur :',
    editar: 'Couper et exporter',
    inicio: 'Début (s)',
    fin: 'Fin (s)',
    marcarInicio: 'Début ici',
    marcarFin: 'Fin ici',
    rangoInvalido: 'Choisissez un début avant la fin, avec au moins une demi-seconde d’écart.',
    recortar: 'Couper',
    recortarAyuda:
      'Le passage choisi est réenregistré (cela prend sa durée) et remplace l’enregistrement non sauvegardé.',
    recortada: 'Terminé : l’enregistrement a été coupé.',
    cancelar: 'Annuler',
    gif: 'GIF',
    gifFps: 'Images par seconde',
    gifAncho: 'Largeur',
    gifExportar: 'Exporter en GIF…',
    gifGuardado: 'GIF enregistré dans',
    errorEdicion: 'Impossible de terminer. Essayez un passage plus court.',
    vistaFormatoNota:
      'Le WebM s’ouvre dans les navigateurs et VLC ; le MP4 dans presque tous les lecteurs.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `Sortie en ${ancho}×${alto} à ${fps} i/s : environ ${tamano} par minute.`,
    recortando: (pct: number) => `Découpe… ${pct} %`,
    gifAyuda: (max: number) => `Du passage choisi, au plus ${max} s et sans son.`,
    gifProgreso: (n: number, total: number) => `Image ${n} sur ${total}…`,
    gifRecortado: (max: number) =>
      `Le passage dépasse ${max} s : le GIF n’utilise que les ${max} premières secondes.`,
  },
  preferencias: {
    efectoCristal: 'Effet de verre',
    efectoCristalAyuda:
      'Un fond en dégradé doux et des surfaces légèrement translucides, sans flou pour que le texte reste net. L’effet se désactive tout seul si votre ordinateur demande moins de transparence.',
    titulo: 'Apparence et langue',
    descripcion:
      'Les changements s’appliquent immédiatement et sont enregistrés sur cet ordinateur.',
    tema: 'Thème',
    temas: { sistema: 'Système', claro: 'Clair', oscuro: 'Sombre' },
    idioma: 'Langue',
    idiomas: {
      es: 'Español',
      en: 'English',
      pt: 'Português',
      fr: 'Français',
      de: 'Deutsch',
      it: 'Italiano',
      ru: 'Русский',
      zh: '简体中文',
      ja: '日本語',
      ko: '한국어',
      hi: 'हिन्दी',
      tr: 'Türkçe',
      id: 'Bahasa Indonesia',
      pl: 'Polski',
      nl: 'Nederlands',
      uk: 'Українська',
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    /** Aviso junto a los idiomas que no son es, en, pt ni fr (la traducción es automática y revisada). */
    traduccionParcial: 'Traduction partielle',
    acento: 'Couleur d’accent',
    acentos: {
      indigo: 'Indigo',
      azul: 'Bleu',
      verde: 'Vert',
      violeta: 'Violet',
      naranja: 'Orange',
      rosa: 'Rose',
    },
    acentoPropio: (color: string) => `Personnalisée (${color})`,
    errorGuardar: 'Impossible d’enregistrer la préférence',
    asistente: 'Visite de bienvenue',
    asistenteAyuda:
      'Revoyez la visite des écrans principaux : services, projets, bases de données, outils et Doctor.',
    asistenteAbrir: 'Voir la visite',
    avanzadas: 'Afficher les sections avancées',
    avanzadasAyuda:
      'Ajoute à la barre latérale les écrans rarement utilisés, comme Conteneurs. Vous y accédez aussi avec Ctrl+K.',
    animacionInicio: 'Animation de démarrage',
    animacionInicioAyuda:
      'Dessine le logo d’un trait lumineux à l’ouverture de l’application. Cliquez dessus pour l’ignorer. Si Windows demande de réduire les animations, seul un court fondu s’affiche.',
  },
  paleta: {
    titulo: 'Palette de commandes',
    placeholder: 'Cherchez un écran, un service, un projet ou un outil…',
    sinResultados: 'Aucune commande ne correspond à la recherche.',
    ayuda: '↑ ↓ pour naviguer · Entrée pour exécuter · Échap pour fermer',
    grupos: {
      navegacion: 'Aller à',
      servicios: 'Services',
      proyectos: 'Projets',
      herramientas: 'Outils',
      github: 'GitHub',
      general: 'Général',
    },
    irA: (pantalla: string) => `Aller à ${pantalla}`,
    encender: (servicio: string) => `Allumer ${servicio}`,
    apagar: (servicio: string) => `Éteindre ${servicio}`,
    iniciarTodo: 'Démarrer tous les services',
    detenerTodo: 'Arrêter tous les services',
    iniciarWorkspace: (n: string) => `Démarrer le workspace ${n}`,
    detenerWorkspace: (n: string) => `Arrêter le workspace ${n}`,
    abrirSitio: (nombre: string) => `Ouvrir ${nombre} dans le navigateur`,
    traerCambios: (nombre: string) => `Récupérer les changements de ${nombre}`,
    irAServicio: (nombre: string) => `Aller au service ${nombre}`,
    irAProyecto: (nombre: string) => `Aller au projet ${nombre}`,
    versionesDe: (nombre: string) => `Versions de ${nombre}`,
    abrirHerramienta: (nombre: string) => `Ouvrir ${nombre}`,
    clonar: 'Cloner un dépôt depuis GitHub',
    agregarProyecto: 'Ajouter un projet',
    nuevoProyecto: 'Créer un nouveau projet',
    tema: (tema: string) => `Thème : ${tema}`,
    idioma: (idioma: string) => `Langue : ${idioma}`,
    asistente: 'Voir la visite de bienvenue',
  },
  nuevoProyecto: {
    requisitos: {
      titulo: 'Ce dont ce projet a besoin',
      comprobando: 'Vérification de ce qui est nécessaire…',
      instalado: (v: string): string => (v ? `Installé (${v})` : 'Installé'),
      seInstalara: (v: string, tam: string | null): string =>
        `Manquant : la version ${v} sera installée${tam ? ` (${tam})` : ''}`,
      sinVersion:
        'Manquant, et le catalogue des versions n’a pas pu être consulté (pas de connexion Internet ?).',
      manual: 'Manquant : installez-le depuis Services › Versions.',
      instalarFalta: 'Installer ce qui manque',
      explicacion:
        'Il est téléchargé depuis la source officielle et son empreinte est vérifiée avant l’installation.',
      reintentar: 'Réessayer',
      volverAComprobar: 'Vérifier à nouveau',
      todoListo: 'Tout est prêt : vous pouvez créer le projet.',
      faltanAntes: 'Installez ce qui manque avant de créer le projet.',
      seInstalaraEnResumen: (n: string): string =>
        `${n} n’est pas installé : dans le récapitulatif, vous pourrez l’installer en une seule étape, avant de créer le projet.`,
      errorComprobar: 'Impossible de vérifier ce qui est nécessaire.',
    },
    final: {
      listoEn: (url: string): string => `Projet prêt sur ${url}`,
      abrirCarpeta: 'Ouvrir le dossier',
    },
    terminal: {
      abrir: 'Ouvrir un terminal dans le dossier à la fin',
      cual: 'Terminal',
    },
    faltaRuntime: (n: string) =>
      `${n} est absent : installez-le depuis Services avant de créer le projet.`,
    categorias: {
      frontend: 'Frontend',
      backend: 'Backend',
      estatico: 'Statique',
    },
    titulo: 'Nouveau projet',
    boton: 'Créer un nouveau projet',
    descripcion:
      'Créez un projet de zéro : le dossier, le site en HTTPS, la base de données et sa connexion.',
    pasos: { tipo: 'Type', datos: 'Détails', resumen: 'Récapitulatif', crear: 'Création' },
    tipos: {
      php: { nombre: 'Page PHP', descripcion: 'Un index.php prêt, sans téléchargement.' },
      node: { nombre: 'Node.js minimal', descripcion: 'Un server.js sans paquet à télécharger.' },
      rails: {
        nombre: 'Ruby on Rails',
        descripcion: 'Ruby · rails new',
      },
      dotnet: {
        nombre: '.NET',
        descripcion: '.NET · dotnet new web',
      },
      go: {
        nombre: 'Go',
        descripcion: 'Go · net/http',
      },
      rust: {
        nombre: 'Rust',
        descripcion: 'Rust · Axum 0.8',
      },
      flask: {
        nombre: 'Flask',
        descripcion: 'Python · pip install flask',
      },
      django: {
        nombre: 'Django',
        descripcion: 'Python · django-admin startproject',
      },
      nest: {
        nombre: 'NestJS',
        descripcion: 'Node · nest new',
      },
      express: {
        nombre: 'Express',
        descripcion: 'Node · Express 5',
      },
      nuxt: {
        nombre: 'Nuxt',
        descripcion: 'Node · nuxi init',
      },
      next: {
        nombre: 'Next.js',
        descripcion: 'Node · Next.js 16',
      },
      astro: {
        nombre: 'Astro',
        descripcion: 'Node · create-astro',
      },
      angular: {
        nombre: 'Angular',
        descripcion: 'Node · ng new',
      },
      svelte: {
        nombre: 'Svelte',
        descripcion: 'Node · sv create',
      },
      vue: {
        nombre: 'Vue',
        descripcion: 'Node · create-vue',
      },
      react: {
        nombre: 'React',
        descripcion: 'Node · create-vite',
      },
      laravel: {
        nombre: 'Laravel',
        descripcion: 'Via Composer ; clé de l’application, base et migrations.',
      },
      codeigniter4: { nombre: 'CodeIgniter 4', descripcion: 'Appstarter officiel avec son .env.' },
      codeigniter3: {
        nombre: 'CodeIgniter 3',
        descripcion: 'Framework classique avec database.php configuré.',
      },
      symfony: {
        nombre: 'Symfony',
        descripcion: 'Squelette officiel (ou webapp) avec son .env.local.',
      },
      fastapi: {
        nombre: 'FastAPI',
        descripcion: 'Environnement virtuel, requirements.txt et processus uvicorn.',
      },
      wordpress: {
        nombre: 'WordPress',
        descripcion: 'Téléchargement officiel avec wp-config.php prêt.',
      },
      estatico: {
        nombre: 'Site statique',
        descripcion: 'HTML et CSS servis par Nginx, sans base de données.',
      },
    },
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `Il sera créé sous « ${nombre} » (sans accents, en minuscules et avec des tirets).`,
      irAVersiones: 'Aller à Versions',
      nombre: 'Nom du projet',
      nombrePlaceholder: 'mi-tienda',
      nombreAyuda: (dominio: string) => `Ce sera ${dominio} : minuscules, chiffres et tirets.`,
      carpeta: 'Dossier parent',
      elegirCarpeta: 'Choisir un dossier…',
      cambiarCarpeta: 'Changer de dossier…',
      carpetaAyuda:
        'Le projet est créé dans un nouveau dossier à son nom, à l’intérieur de celui-ci. Il doit être vide ou ne pas exister.',
      php: 'Version de PHP',
      python: 'Version de Python',
      sinInstalada: 'Aucune installée : installez-en une depuis Services.',
      conBase: 'Créer une base de données pour le projet',
      sinBase: 'Sans base de données',
      instancia: 'Serveur de la base',
      apagada: 'éteinte',
      apagadaAyuda: 'Ce serveur est éteint : allumez-le dans Services avant de créer le projet.',
      sinMotores: 'Aucun serveur de base de données n’est installé pour ce type de projet.',
      nombreBase: 'Nom de la base',
      starterKit: 'Starter kit',
      starterKits: { ninguno: 'Aucun', react: 'React', vue: 'Vue', livewire: 'Livewire' },
      symfonyWebapp: 'Inclure les paquets web (webapp)',
      pgvector: 'Activer pgvector (recherche vectorielle)',
    },
    huella: {
      titulo: 'WordPress ne publie qu’une empreinte faible',
      riesgo:
        'L’empreinte publiée est un SHA-1, un algorithme qui n’est plus considéré comme sûr, et elle provient du même site que le fichier.',
      explicacion:
        'Si ce site ou la connexion était compromis, un téléchargement altéré passerait la vérification. Le téléchargement reste en HTTPS depuis wordpress.org. Continuez seulement si vous faites confiance à cette source.',
      leyendo: 'Lecture de l’empreinte publiée…',
      noDisponible:
        'L’empreinte n’a pas pu être lue maintenant (hors ligne ou source muette) ; elle sera relue à la création.',
      fuente: 'Origine : wordpress.org',
      casilla: 'Je comprends que l’empreinte est faible et je veux créer le projet quand même',
    },
    resumen: {
      titulo: 'Voici ce qui sera créé',
      intro: 'Vérifiez avant de commencer.',
      tipo: 'Type',
      carpeta: 'Dossier',
      sitio: 'Site',
      dominio: 'Domaine',
      https: 'Adresse HTTPS',
      php: 'PHP',
      python: 'Python',
      base: 'Base de données',
      env: 'Connexion écrite dans',
      nota: 'Si une étape échoue, rien n’est supprimé : vous verrez ce qui a été créé et pourrez réessayer.',
    },
    errores: {
      nombreVacio: 'Saisissez un nom de projet.',
      nombreInvalido:
        'Le nom ne peut contenir que des minuscules, des chiffres et des tirets (40 au plus), sans commencer ni finir par un tiret.',
      sinCarpeta: 'Choisissez le dossier parent du projet.',
      sinPhp: 'Choisissez une version de PHP (installez-en une depuis Services s’il n’y en a pas).',
      sinPython:
        'Choisissez une version de Python (installez-en une depuis Services s’il n’y en a pas).',
      sinInstancia: 'Choisissez le serveur où créer la base, ou décochez la base.',
      baseInvalida: 'Le nom de la base n’est pas valide pour ce moteur.',
      motorNoVale: 'WordPress a besoin de MySQL ou de MariaDB.',
      pgvectorMotor: 'pgvector a besoin de PostgreSQL.',
      huellaDebil: 'Confirmez que vous comprenez que l’empreinte de WordPress est faible.',
    },
    acciones: {
      requisitos: 'Installer ce qui manque',
      cambiarCarpeta: 'Choisir un autre dossier',
      cambiarBase: 'Changer le nom de la base',
      cambiarNombre: 'Changer le nom',
      reintentarPaso: 'Réessayer l’étape',
      servicios: 'Aller à Services',
      confirmarHuella: 'Revoir la confirmation',
    },
    botones: {
      siguiente: 'Suivant',
      atras: 'Retour',
      crear: 'Créer le projet',
      creando: 'Création…',
      cerrar: 'Fermer',
      abrirEditor: 'Ouvrir dans l’éditeur',
      verSitio: 'Voir le site',
      verProyecto: 'Voir dans Projets',
    },
    progreso: {
      titulo: 'Création du projet',
      listo: 'Projet créé.',
      fallo: (paso: string) =>
        `L’étape « ${paso} » a échoué. Rien n’a été supprimé : réessayez l’étape ou corrigez le problème puis recommencez.`,
      quedo: (partes: string) => `Voici ce qui a été créé : ${partes}.`,
      quedoCarpeta: 'le dossier',
      quedoBase: (nombre: string) => `la base ${nombre}`,
      quedoSitio: 'le projet',
      avisos: 'Avertissements',
      sinUsuarioPropio:
        'Le chiffrement du système n’est pas disponible : le projet utilise la connexion de l’administrateur de la base. Dès qu’il le sera, utilisez « Utiliser un utilisateur dédié » dans le gestionnaire de .env.',
      editorFallo: 'L’éditeur n’a pas pu être ouvert.',
    },
  },
  importar: {
    boton: 'Importer depuis un autre outil',
    titulo: 'Importer depuis d’autres programmes',
    intro:
      "Les sites sont liés là où ils se trouvent : aucun dossier n'est déplacé, copié ni modifié. Si vous le souhaitez, leurs bases de données sont aussi copiées. WolfCore Dev se contente de lire les installations des autres programmes.",
    buscando: 'Recherche des installations…',
    nada: 'Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay et EnvKit n’ont pas été trouvés dans les dossiers habituels.',
    errorVista: 'Impossible de chercher ce qui peut être importé',
    programas: {
      laragon: 'Laragon',
      xampp: 'XAMPP',
      herd: 'Herd',
      flyenv: 'FlyEnv',
      wampserver: 'WampServer',
      servbay: 'ServBay',
      envkit: 'EnvKit',
    },
    sitios: {
      titulo: 'Sites',
      todos: 'Tout sélectionner',
      ninguno: 'Tout désélectionner',
      dominio: (d: string) => `Domaine ${d}`,
      dominioPropuesto: (d: string) => `Domaine ${d} (proposé)`,
      php: (v: string) => `PHP ${v}`,
      phpSe: (de: string, a: string) => `PHP ${de} → ${a}`,
      sinPhp: 'PHP non déterminé',
      base: (nombre: string, motor: string) => `Base ${nombre} (${motor})`,
      yaVinculado: 'Déjà un site WolfCore Dev',
      dominioEnUso: 'Un autre site utilise déjà ce domaine',
    },
    avisos: {
      sin_dominio: "Il n'a pas de domaine dans l'autre programme : un domaine est proposé.",
      dominio_invalido: "Son domaine n'est pas valide : un domaine est proposé.",
      sin_vhost: "Il n'a pas d'hôte virtuel propre : un domaine est proposé.",
      php_desconocido:
        'On ne sait pas quelle version de PHP il utilise : une version installée est choisie.',
      base_no_local: "Sa base est sur un autre serveur : elle n'est pas importée.",
      base_nombre_invalido: "Le nom de sa base n'est pas valide : elle n'est pas importée.",
      motor_no_soportado: "Sa base n'est ni MySQL ni MariaDB : elle n'est pas importée.",
    },
    problemas: {
      titulo: (n: number) =>
        `${n} ${n === 1 ? 'élément a été écarté ou n’a pas pu être lu' : 'éléments ont été écartés ou n’ont pas pu être lus'}`,
    },
    bases: {
      titulo: 'Bases de données',
      importarBases: 'Importer aussi les bases de données',
      ayuda:
        "Démarrez le serveur de bases de données de l'autre programme avant de continuer : WolfCore Dev ne démarre ni n'arrête les programmes tiers. Le mot de passe n'est utilisé que pour cette importation et n'est pas enregistré.",
      destino: 'Serveur de destination',
      apagada: 'arrêté',
      sinMotores:
        'MySQL et MariaDB ne sont pas installés : installez-les depuis Services pour importer des bases.',
      puerto: 'Port du serveur source',
      usuario: 'Utilisateur',
      clave: 'Mot de passe',
      claveAyuda:
        "Laissez vide si l'utilisateur n'a pas de mot de passe (comme root dans Laragon ou XAMPP).",
      existe: 'existe déjà à destination',
      reemplazar: 'Remplacer (une copie est faite avant)',
      noSeToca: "Elle n'est pas touchée si vous ne cochez pas.",
    },
    pasos: { elegir: 'Choisir', confirmar: 'Confirmer' },
    continuar: 'Continuer',
    volver: 'Retour',
    cancelar: 'Annuler',
    importar: 'Importer',
    cerrar: 'Fermer',
    sinSeleccion: 'Choisissez au moins un site.',
    origenIncompleto: "Indiquez le port et l'utilisateur du serveur source.",
    confirmar: {
      titulo: "Confirmez l'importation",
      sitios: (n: number) =>
        `${n} ${n === 1 ? 'site sera lié' : 'sites seront liés'} dans son dossier actuel. Aucun fichier n'est déplacé, copié ni modifié.`,
      sinConfianza: p12Fr.confianza.importados,
      hosts:
        "Nginx et le fichier hosts seront mis à jour (Windows peut demander l'autorisation administrateur).",
      basesNuevas: (nombres: string) => `Ces bases seront copiées : ${nombres}.`,
      basesReemplazo: (nombres: string) =>
        `Ces bases existent déjà et seront remplacées : ${nombres}. Une copie de chacune est faite avant.`,
      basesSinTocar: (nombres: string) =>
        `Ces bases existent déjà et ne seront pas touchées : ${nombres}.`,
      origen: (puerto: number, usuario: string) =>
        `Elles seront exportées depuis le serveur de l'autre programme (127.0.0.1:${puerto}, utilisateur ${usuario}). Il est lu sans être modifié.`,
      sinBases: 'Aucune base de données ne sera importée.',
      proteccion:
        "La structure de chaque base est vérifiée avant et les données entrent avec un utilisateur limité : en cas d'échec, la base reste comme elle était.",
    },
    resultado: {
      titulo: "Résultat de l'importation",
      importando: 'Importation…',
      cancelar: 'Annuler l’importation',
      restaurada:
        "La base d'origine a été remise automatiquement depuis sa copie : elle est telle qu'elle était.",
      sitioOk: 'Importé',
      sitioFallo: 'Non importé',
      baseOk: (n: string) => `Base ${n} importée`,
      baseFallo: (n: string) => `Base ${n} non importée`,
      copiaPrevia: (ruta: string) => `Copie de la base précédente : ${ruta}`,
      phpDistinto: (v: string) =>
        `PHP ${v} a été utilisé (la version d'origine n'est pas installée).`,
      sinAplicar:
        "Nginx ou le fichier hosts n'ont pas été mis à jour : consultez l'avis dans Projets et réessayez.",
      resumen: (s: number, b: number) =>
        `${s} ${s === 1 ? 'site importé' : 'sites importés'}, ${b} ${b === 1 ? 'base importée' : 'bases importées'}.`,
      errorImportar: "Impossible d'importer",
    },
  },
  plantillas: {
    renombrar: {
      titulo: 'Renommer le modèle',
      hecha: (nombre: string) => `Modèle renommé en « ${nombre} ».`,
      error: 'Impossible de renommer le modèle',
    },
    carpeta: {
      titulo: 'Modèle depuis un dossier',
      intro:
        "Choisissez le dossier d'un projet : une copie de ses fichiers est enregistrée comme modèle pour démarrer de nouveaux projets. Ne sont jamais inclus .env, vendor, node_modules, .git, les clés ni les fichiers qui semblent contenir un secret.",
      elegir: 'Choisir le dossier',
      cambiar: 'Changer de dossier',
      sinElegir: "Vous n'avez pas encore choisi de dossier.",
    },
    guardarComo: 'Enregistrer comme modèle…',
    dialogo: {
      titulo: (nombre: string) => `Enregistrer « ${nombre} » comme modèle`,
      intro:
        'Le modèle conserve la recette, les réglages PHP et Nginx, les extensions et le schéma de la base (la structure seulement, aucune ligne). Il ne conserve jamais de mots de passe, de clés ni de données de la base.',
      nombre: 'Nom du modèle',
      nombrePlaceholder: 'Mon projet de base',
      conArchivos: 'Inclure aussi les fichiers du projet',
      conArchivosAyuda: 'Sans cela, seuls la recette, les réglages et le schéma sont enregistrés.',
      siempre: 'Toujours exclus',
      siempreLista:
        '.env et .env.*, vendor, node_modules, .git, .venv, journaux, sauvegardes et bases en fichier (*.sql, *.dump, *.sqlite), clés et certificats (*.pem, *.key, *.crt…), wp-config.php et wolfcore.yml. Un fichier qui contient une clé ou un mot de passe est aussi exclu.',
      extra: 'Exclure aussi (un par ligne)',
      extraAyuda: 'Noms ou chemins relatifs au projet, par exemple uploads ou public/build.',
      vista: 'Ce qui sera enregistré',
      calculando: 'Calcul en cours…',
      resumen: (archivos: number, tamano: string) => `${archivos} fichiers · ${tamano}`,
      fuera: (n: number) => `${n} exclus`,
      sinArchivos:
        'Seuls la recette, les réglages et le schéma seront enregistrés ; aucun fichier.',
      baseVolcado: (nombre: string, servidor: string) =>
        `Seule la structure de la base ${nombre} (serveur ${servidor}) sera enregistrée, sans aucune ligne.`,
      sinBase: 'Le projet ne déclare pas de base de données : aucun schéma ne sera enregistré.',
      avisoMongodb:
        "Ce projet utilise MongoDB : son schéma (collections et index) n'est pas enregistré.",
      incluirDeTodosModos: 'Inclure quand même',
      avisoIncluir: 'Si ce fichier contient une vraie clé, elle se retrouvera dans le modèle.',
      guardar: 'Enregistrer le modèle',
      guardada: (nombre: string) => `Modèle « ${nombre} » enregistré.`,
      errorGuardar: "Impossible d'enregistrer le modèle",
      errorVista: "Impossible de calculer l'aperçu",
      cancelar: 'Annuler',
    },
    lista: {
      desdeCarpeta: 'Créer depuis un dossier',
      editarEtiqueta: (nombre: string) => `Renommer le modèle ${nombre}`,
      titulo: 'Mes modèles',
      ayuda:
        "Démarrez un nouveau projet avec la recette, les réglages et le schéma (sans données) d'un projet existant.",
      vacia:
        "Aucun modèle pour l'instant. Créez-en un depuis un dossier ou enregistrez un projet depuis le menu de sa carte.",
      conArchivosEtiqueta: 'avec fichiers',
      soloEsquema: 'recette et schéma',
      conBase: (motor: string) => `base ${motor} sans données`,
      borrarEtiqueta: (nombre: string) => `Supprimer le modèle ${nombre}`,
      borrarTitulo: (nombre: string) => `Supprimer le modèle ${nombre} ?`,
      borrarTexto:
        "Seul le modèle est supprimé. Les projets créés avec lui et le projet d'origine ne sont pas touchés.",
      borrada: 'Modèle supprimé.',
      errorBorrar: 'Impossible de supprimer le modèle',
      errorLista: 'Impossible de lire les modèles',
      desde: (nombre: string) => `Modèle : ${nombre}`,
      avisoSinBase: "Ce modèle n'a pas de base de données.",
      importadaEtiqueta: 'importé',
      avisoImportada:
        "Le modèle vient d'un tiers : le projet est créé sans confiance et sans démarrer ses processus, et ouvrir le site exécute son code. Vérifiez ses fichiers d'abord.",
      generadoresTitulo: 'Projets à partir de zéro',
    },
  },
  env: {
    accion: 'Variables .env…',
    titulo: (nombre: string) => `.env de ${nombre}`,
    intro:
      'Les valeurs secrètes sont masquées. Une valeur complète n’apparaît que si vous cliquez sur « Afficher » pour cette variable, et elle est de nouveau masquée après 30 secondes. Avant d’enregistrer, une copie datée du .env actuel est faite.',
    noExiste: 'Ce projet n’a pas encore de fichier .env : il sera créé à l’enregistrement.',
    tablaEtiqueta: 'Variables du .env',
    sinVariables: 'Le .env n’a aucune variable.',
    secretaEtiqueta: 'secrète',
    duplicadaEtiqueta: 'répétée',
    duplicadaAyuda:
      'Cette variable apparaît plus d’une fois dans le .env : la dernière est affichée et modifiée.',
    soloLecturaEtiqueta: 'plusieurs lignes',
    soloLecturaAyuda: 'Elle occupe plusieurs lignes : modifiez-la à la main dans le fichier.',
    seQuitara: 'Elle sera supprimée à l’enregistrement',
    valorNuevo: 'Nouvelle valeur',
    valorNuevoDe: (clave: string) => `Nouvelle valeur de ${clave}`,
    valorDe: (clave: string) => `Valeur de ${clave}`,
    vacio: '(vide)',
    mostrar: 'Afficher',
    ocultar: 'Masquer',
    mostrarEtiqueta: (clave: string) => `Afficher la valeur de ${clave}`,
    ocultarEtiqueta: (clave: string) => `Masquer la valeur de ${clave}`,
    cambiar: 'Modifier',
    deshacer: 'Annuler',
    deshacerEtiqueta: (clave: string) => `Annuler la modification de ${clave}`,
    quitar: 'Supprimer',
    quitarEtiqueta: (clave: string) => `Supprimer la variable ${clave}`,
    errorRevelar: 'Impossible d’afficher la valeur',
    agregarTitulo: 'Ajouter une variable',
    agregarNombre: 'NOM',
    agregarValor: 'valeur',
    agregar: 'Ajouter',
    nombreInvalido:
      'Utilisez des lettres, des chiffres, le tiret bas et le point, sans commencer par un chiffre, et qui n’existe pas déjà.',
    comparar: {
      titulo: 'Comparer avec le fichier d’exemple',
      sinEjemplo: 'Le projet n’a pas de .env.example à comparer.',
      alDia: 'Le .env a les mêmes variables que l’exemple.',
      faltan: (n: number) => `${n} manquantes :`,
      sobran: (n: number) => `${n} en trop (absentes de l’exemple) :`,
      distintas: (n: number) => `${n} avec une valeur différente de l’exemple :`,
      agregarFaltantes: 'Ajouter les manquantes',
    },
    bloques: {
      titulo: 'Ajouter un bloc de variables',
      ayuda:
        'N’ajoute que les variables de ce thème absentes du .env (celles qui existent ne sont pas modifiées), sans mots de passe ni clés ; complétez-les ensuite dans le tableau.',
      bd: 'Base de données',
      correo: 'Courrier',
      ia: 'IA',
      redis: 'Redis',
      meilisearch: 'Meilisearch (avec sa clé)',
    },
    usuarioPropio: {
      titulo: 'Utiliser un utilisateur dédié',
      ayuda:
        'Crée un utilisateur de base de données réservé à ce projet (avec des droits uniquement sur sa base, jamais administrateur) et l’écrit dans le .env. Pour l’instant, cela fonctionne avec le MySQL et le MariaDB de WolfCore Dev.',
      confirmarTitulo: 'Utiliser un utilisateur dédié pour la base ?',
      confirmarTexto:
        'Un nouvel utilisateur est créé avec un mot de passe aléatoire, avec des droits uniquement sur la base de ce projet, et l’utilisateur et le mot de passe de la connexion sont modifiés dans le .env. Une copie du .env actuel est d’abord enregistrée ; le nouveau mot de passe reste dans le .env du projet et chiffré dans WolfCore Dev.',
      confirmar: 'Créer et utiliser',
      hecho: (usuario: string) => `Le projet utilise maintenant l’utilisateur ${usuario}.`,
      compartirTitulo: 'Partager l’utilisateur d’un autre projet ?',
      compartirTexto: (base: string, proyecto: string) =>
        `La base ${base} est aussi utilisée par ${proyecto}. Partager son utilisateur ? Ce projet utilisera le même utilisateur et le même mot de passe ; le mot de passe ne change pas, donc ${proyecto} reste connecté.`,
      compartir: 'Partager l’utilisateur',
      error: 'Impossible de changer l’utilisateur de la base',
    },
    copias: {
      titulo: 'Revenir à une copie',
      ninguna: 'Il n’y a pas encore de copies de ce .env.',
      volver: 'Revenir à cette copie',
      confirmarTitulo: 'Revenir à une copie du .env ?',
      confirmarTexto: (fecha: string) =>
        `Le .env actuel est remplacé par la copie du ${fecha}. Une autre copie de l’actuel est d’abord enregistrée, donc cela peut aussi être annulé.`,
      hecho: 'Retour à la copie effectué.',
      error: 'Impossible de revenir à la copie',
    },
    cambiosPendientes: (n: number) => `${n} modifications non enregistrées`,
    descartar: 'Annuler les modifications',
    guardar: 'Vérifier et enregistrer…',
    cerrar: 'Fermer',
    cerrarTitulo: 'Fermer sans enregistrer ?',
    cerrarTexto: (n: number) =>
      `Il y a ${n} modifications non enregistrées. Si vous fermez, elles sont perdues.`,
    cerrarDescartar: 'Fermer et annuler',
    seguirEditando: 'Continuer à modifier',
    confirmar: {
      titulo: 'Enregistrer les modifications du .env',
      texto:
        'Voici ce qui va changer. Les valeurs secrètes sont masquées. Une copie datée du .env actuel est enregistrée et le fichier est écrit en une seule fois.',
      sinCambios: 'Il n’y a aucune modification à enregistrer.',
      agregarGitignore: 'Ajouter .env au .gitignore du projet',
      aceptarVersionado: 'Je comprends le risque et je veux enregistrer quand même',
      guardar: 'Enregistrer les modifications',
      versionado:
        'Git suit déjà le .env de ce projet : le prochain commit enverrait ses valeurs même s’il est dans .gitignore. Retirez-le de l’index avec git rm --cached .env.',
      versionadoDesconocido:
        'Impossible de vérifier si git suit le .env de ce projet ; confirmez séparément pour enregistrer.',
    },
    errorVistaPrevia: 'Impossible de préparer l’aperçu',
    errorGuardar: 'Impossible d’enregistrer le .env',
    guardado: 'Le .env a été enregistré.',
    guardadoConCopia: 'Le .env a été enregistré ; la version précédente est conservée en copie.',
  },
  /** Estados vacíos que guían: qué es, por qué está vacío y la acción principal (D38b). */
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Aucun moteur de base de données pour le moment',
      texto:
        'Installez MySQL, MariaDB, PostgreSQL ou MongoDB depuis Services pour créer et gérer les bases de vos projets.',
      accion: 'Aller à Services',
      externos: (n: string) =>
        `Votre ordinateur a déjà ${n} d’un autre programme, mais WolfCore Dev ne gère pas les moteurs externes. Installez-en un depuis Services pour créer, sauvegarder et restaurer des bases ici.`,
    },
    serviciosVacio: {
      titulo: 'Aucun service installé pour le moment',
      texto:
        'Les services (Nginx, PHP, bases de données…) font fonctionner vos sites. Commencez par Nginx et PHP, ou par une base de données.',
      accion: 'Installer un service',
    },
    registrosSinFuentes: {
      titulo: 'Aucun journal pour le moment',
      texto:
        'Les journaux apparaissent dès qu’un service, un site ou un processus écrit sa première ligne. Démarrez un service puis revenez ici.',
      accion: 'Aller à Services',
    },
    registrosElegir: {
      titulo: 'Choisissez un journal',
      texto: 'Choisissez une source dans le sélecteur ci-dessus pour suivre ses lignes en direct.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Aucun dump reçu pour le moment',
      texto:
        'Quand un site exécute dump(), dd() ou wd(), le dump s’affiche ici aussitôt. Ouvrez votre site et exécutez ce code.',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'La capture est désactivée',
      texto:
        'Capture activée, les dump() et dd() de vos sites arrivent ici sans toucher au navigateur. Activez-la et démarrez un site.',
      accion: 'Activer la capture',
    },
    depuracionElegir: {
      titulo: 'Choisissez un dump',
      texto:
        'Sélectionnez un dump dans la liste pour voir son contenu, son fichier et son URL d’origine.',
      accion: '',
    },
    erroresVacio: {
      titulo: 'Aucune erreur dans les journaux',
      texto:
        'Les erreurs de PHP, Nginx et de vos projets apparaissent ici, regroupées, dès qu’elles sont écrites. Une liste vide est une bonne nouvelle.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Choisissez une erreur',
      texto:
        'Sélectionnez une erreur dans la liste pour voir sa trace et ouvrir le fichier dans l’éditeur.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Aucune vérification pour le moment',
      texto:
        'Doctor vérifie les ports, les hosts, les certificats et les versions, et vous dit comment corriger ce qui échoue. Lancez la première vérification.',
      accion: 'Vérifier maintenant',
    },
    doctorSinHallazgos: {
      titulo: 'Tout est en ordre',
      texto:
        'La dernière vérification n’a trouvé aucun problème. Revérifiez si quelque chose cesse de répondre.',
      accion: 'Revérifier',
    },
    contenedoresVacio: {
      titulo: 'Aucun conteneur',
      texto:
        'Les conteneurs Docker ou Podman de cet ordinateur apparaissent ici. Créez-en un avec docker run ou docker compose, puis cliquez sur Actualiser.',
      accion: 'Actualiser',
    },
    avisos: {
      titulo: 'Aucun avis',
      texto:
        'Les pannes de services, les ports occupés et les certificats bientôt expirés apparaîtront ici.',
      accion: '',
    },
    instantaneas: {
      titulo: 'Aucun instantané pour le moment',
      texto:
        'Un instantané conserve l’état de cette base pour y revenir si quelque chose tourne mal. Prenez le premier avec le bouton ci-dessus.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'Ce serveur n’a pas de base propre',
      texto: 'Créez une base pour votre projet ou importez un dump existant.',
      accion: 'Créer une base',
    },
    iaNube: {
      titulo: 'Aucun fournisseur d’IA pour le moment',
      texto:
        'Un fournisseur (OpenAI, Anthropic, OpenRouter et d’autres) permet d’utiliser des modèles dans le cloud depuis vos agents. La clé est chiffrée sur cet ordinateur.',
      accion: 'Ajouter un fournisseur personnel',
    },
    iaSinModelos: {
      titulo: 'Aucun modèle local pour le moment',
      texto: 'Téléchargez un modèle dans la liste ci-dessous pour l’utiliser hors ligne.',
      accion: '',
    },
    versiones: {
      titulo: 'Aucune version à afficher',
      texto:
        'La liste est téléchargée depuis le catalogue officiel. Vérifiez votre connexion puis actualisez la liste.',
      accion: 'Actualiser la liste',
    },
    buscar: {
      titulo: 'Aucune correspondance',
      texto:
        'Rien dans le dossier ne correspond à votre recherche. Essayez d’autres mots, décochez « Respecter la casse » ou vérifiez les filtres de fichiers.',
      accion: '',
    },
  },
  primerosPasos: {
    titulo: 'Assistant de premiers pas',
    pasoDe: (n: number, total: number) => `Étape ${n} sur ${total}`,
    etiquetas: {
      bienvenida: 'Bienvenue',
      empezar: 'Départ',
      servidor: 'Serveur web',
      stack: 'Technologie',
      https: 'HTTPS',
      sitio: 'Premier site',
    },
    hecho: 'Terminé',
    atras: 'Retour',
    omitir: 'Passer cette étape',
    luego: 'Plus tard',
    continuar: 'Continuer',
    cerrar: 'Fermer l’assistant',
    recomendado: 'Recommandé',
    tardaMas: 'Plus long',
    yaHecho: 'Déjà fait',
    salir: {
      titulo: 'Quitter l’assistant ?',
      texto:
        'Ce qui est déjà installé reste en place. Vous pouvez le rouvrir depuis Réglages › Général.',
      seguir: 'Rester ici',
      salir: 'Quitter',
    },
    bienvenida: {
      titulo: 'Bienvenue dans WolfCore Dev',
      texto:
        'En quelques minutes, vous aurez un serveur web, votre langage et, si vous le souhaitez, une base de données, avec votre premier site sur https://my-site.test. Vous pouvez passer n’importe quelle étape.',
      idioma: 'Langue',
      tema: 'Thème',
      nota: 'Rien n’est installé ni modifié tant que vous n’appuyez pas sur le bouton de chaque étape.',
      empezar: 'Commencer',
    },
    empezar: {
      titulo: 'Comment voulez-vous commencer ?',
      texto:
        'Choisissez comment lancer votre premier projet : à partir de zéro, en important depuis un autre programme ou en restaurant un profil.',
      cero: 'Partir de zéro',
      ceroTexto: 'Nous n’installons que ce que vous choisissez.',
      importar: 'Reprendre mes projets',
      importarTexto:
        'Depuis Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay ou EnvKit. Vous verrez la liste avant d’importer.',
      encontrado: (programa: string, n: number) =>
        `Trouvé : ${programa} · ${n} ${n === 1 ? 'projet' : 'projets'}`,
      ninguno:
        'Nous n’avons trouvé ni Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay ni EnvKit sur cet ordinateur.',
      abrirImportador: 'Ouvrir l’importateur',
      perfil: 'Restaurer un profil',
      perfilTexto: 'Un fichier .wolfperfil exporté depuis un autre ordinateur.',
      abrirPerfil: 'Choisir le profil',
      otraPila: (programa: string) =>
        `${programa} peut utiliser les ports 80 et 3306. WolfCore Dev ne l’arrêtera pas : fermez-le vous-même ou utilisez un autre port à l’étape suivante.`,
    },
    servidor: {
      titulo: 'Serveur web',
      texto: 'Il sert vos sites .test. Il n’écoute que sur cet ordinateur (127.0.0.1).',
      nginx: 'Rapide et léger. Convient à la plupart des projets.',
      apache: 'Pour les sites avec .htaccess. Fonctionne derrière Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `Le port ${puerto} est utilisé par ${programa}. WolfCore Dev ne l’arrêtera pas.`,
      usarOtroPuerto: 'Utiliser un autre port',
      sinArreglo:
        'Il n’existe pas de correction automatique : fermez ce programme ou vérifiez dans Doctor.',
      puertoCambiado: 'C’est fait : WolfCore Dev utilisera un autre port.',
      carpeta: 'Dossier des projets',
      cambiar: 'Modifier…',
      vigilar: 'Ajouter automatiquement les nouveaux projets de ce dossier',
      instalar: (nombre: string) => `Installer ${nombre}`,
    },
    stack: {
      titulo: 'Choisissez votre technologie',
      texto: 'Un profil coche les choix habituels. Vous pouvez modifier chaque case.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Personnalisé',
      },
      lenguajes: 'Langages et outils',
      base: 'Base de données',
      ninguna: 'Aucune',
      componentes: {
        php: 'Laravel, WordPress et PHP',
        composer: 'Paquets PHP',
        node: 'JavaScript et TypeScript',
        python: 'Scripts, Django et FastAPI',
        go: 'Serveurs et outils en Go',
        rust: 'Serveurs rapides et sûrs en Rust',
        mailpit: 'E-mails de test',
        redis: 'Cache et files d’attente',
      },
      bases: {
        mysql: 'La plus compatible (8.4 LTS)',
        mariadb: 'Compatible avec MySQL',
        postgresql: 'Pour les données complexes',
      },
      sinVersion: 'Aucune version avec somme de contrôle officielle : non proposé.',
      total: (tamano: string) =>
        `Environ ${tamano} seront téléchargés depuis les sources officielles. Chaque fichier est vérifié avec sa somme de contrôle SHA-256.`,
      totalSinTamano:
        'Téléchargé depuis les sources officielles. Chaque fichier est vérifié avec sa somme de contrôle SHA-256.',
      nada: 'Tout ce qui est coché est déjà installé.',
      instalar: (n: number) => `Installer (${n})`,
    },
    plan: {
      listo: 'Prêt',
      seInstalara: 'Sera installé',
      cargando: 'Lecture du catalogue…',
    },
    progreso: {
      fases: {
        esperando: 'En attente',
        descargando: 'Téléchargement',
        verificando: 'Vérification de la somme de contrôle',
        extrayendo: 'Extraction',
        compilando: 'Compilation',
        listo: 'Prêt',
        error: 'Erreur',
        cancelado: 'Annulé',
      },
      cancelar: 'Annuler',
      reintentar: 'Réessayer',
      reintentarFallidos: 'Réessayer ce qui a échoué',
      anuncio: (nombre: string, fase: string) => `${nombre} : ${fase}`,
    },
    https: {
      titulo: 'Domaines .test et HTTPS',
      texto:
        'WolfCore Dev crée une autorité de certification pour cet ordinateur uniquement, limitée aux noms .test.',
      instalada: 'De confiance sur cet ordinateur',
      noInstalada: 'Pas encore de confiance',
      instalar: 'Installer l’autorité locale',
      confirmarTitulo: 'Installer l’autorité locale',
      confirmarTexto:
        'Windows affichera un avertissement de sécurité : confirmez que vous faites confiance à « WolfCore Dev ». Elle ne fonctionne que pour les noms .test.',
      firefox: 'Aussi dans Firefox (fermez-le d’abord)',
      node: 'Aussi dans Node.js (tous les terminaux)',
      hosts:
        'Chaque site ajoute la ligne « 127.0.0.1 nom.test » au fichier hosts. Windows demande l’autorisation de l’administrateur lorsqu’il change.',
      omitido:
        'Sans cela, les sites s’ouvrent avec un avertissement du navigateur. Vous pourrez le faire plus tard dans Réglages › HTTPS.',
    },
    sitio: {
      titulo: 'Votre premier site',
      texto: 'Nous le créons maintenant et l’ouvrons dans votre navigateur.',
      opciones: {
        php: {
          titulo: 'Page d’accueil PHP',
          texto: 'Un index.php qui affiche la version de PHP.',
          coste: 'Sans téléchargement · quelques secondes',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Une nouvelle application Laravel.',
          coste: 'Télécharge des paquets · quelques minutes',
        },
        node: {
          titulo: 'Node.js',
          texto: 'Un minuscule serveur dans server.js.',
          coste: 'Sans téléchargement · quelques secondes',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Un projet React avec Vite.',
          coste: 'Télécharge des paquets · quelques minutes',
        },
      },
      existente: 'J’ai déjà un projet',
      existenteTexto:
        'Choisissez son dossier dans Projets : il est servi là où il se trouve, rien n’est copié.',
      elegirCarpeta: 'Choisir mon dossier',
      nombre: 'Nom',
      url: (url: string) => `Il s’ouvrira sur ${url}`,
      nombreInvalido: 'Utilisez des minuscules, des chiffres et des tirets (40 au maximum).',
      nombreUsado: 'Un site porte déjà ce nom.',
      antes: 'Avant de créer',
      sinCarpeta: 'Choisissez d’abord le dossier des projets à l’étape Serveur web.',
      crear: (dominio: string) => `Créer ${dominio}`,
      creando: 'Création du site…',
      fallo: 'Le site n’a pas pu être créé.',
      deshacer: 'Annuler ce qui a été créé',
      deshacerTitulo: 'Annuler ce qui a été créé',
      deshacerTexto:
        'Le site et sa ligne dans le fichier hosts seront supprimés. Si le dossier ne contient que ce que l’assistant a créé, il ira dans la corbeille.',
      deshecho: 'Le site a été supprimé.',
      deshechoCarpeta: 'Le site a été supprimé et son dossier se trouve dans la corbeille.',
    },
    final: {
      titulo: 'Tout est prêt',
      comprobando: 'Vérification du site…',
      ok: (url: string) => `${url} répond.`,
      abrir: 'Ouvrir dans le navigateur',
      irProyectos: 'Aller aux Projets',
      bloqueado: 'Quelque chose empêche le site de s’ouvrir :',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} est arrêté.`,
        puerto: (puerto: number, programa: string) =>
          `Le port ${puerto} est utilisé par ${programa}.`,
        ca: 'Le navigateur ne fait pas encore confiance à l’autorité locale.',
        noResponde: (puerto: number) => `Rien ne répond sur le port ${puerto}.`,
      },
      encender: 'Démarrer',
      encenderTitulo: (nombre: string) => `Démarrer ${nombre}`,
      encenderTexto: 'Il ne fonctionne que sur cet ordinateur (127.0.0.1).',
      comprobar: 'Vérifier à nouveau',
      sinSitio: 'Vous n’avez pas créé de site : vous pouvez le faire à tout moment depuis Projets.',
      cambios: 'Voici ce qui a changé sur votre ordinateur',
      sinCambios: 'Rien n’a changé sur votre ordinateur.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, dans le dossier de données de WolfCore Dev`,
        phpDefecto: (rama: string) => `PHP ${rama} est le PHP du terminal`,
        carpeta: (ruta: string) => `Dossier des projets : ${ruta}`,
        ca: 'Autorité locale dans les certificats de votre utilisateur',
        firefox: 'Firefox fait confiance à l’autorité locale',
        node: 'La variable NODE_EXTRA_CA_CERTS de votre utilisateur',
        sitio: (dominio: string) => `Site ${dominio} et sa ligne dans le fichier hosts`,
        puerto: 'Un port de WolfCore Dev a changé pour éviter un autre programme',
      },
      recorrido: 'Voulons-nous vous montrer où se trouve chaque chose ?',
      verRecorrido: 'Voir la visite (1 min)',
      terminar: 'Terminer',
    },
    reabrir: {
      ajustes: 'Assistant de premiers pas',
      ajustesAyuda:
        'Configure un serveur web, des langages, HTTPS et un premier site. Indique ce qui est déjà fait.',
      abrir: 'Ouvrir',
      paleta: 'Ouvrir l’assistant de premiers pas',
      vacio: 'Première fois ? Configurez votre environnement en quelques minutes.',
      vacioBoton: 'Configurer mon environnement',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Si vous ne souhaitez pas l’animation du logo à l’ouverture, désactivez-la dans Réglages › Apparence.',
    titulo: 'Visite de bienvenue',
    paso: (n: number, total: number) => `Étape ${n} sur ${total}`,
    anterior: 'Précédent',
    siguiente: 'Suivant',
    saltar: 'Passer',
    terminar: 'Commencer',
    cerrar: 'Fermer la visite',
    reabrir: 'Appuyez sur Échap pour quitter. Vous pouvez la revoir depuis Réglages › Apparence.',
    ir: (destino: string) => `Aller à ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Bienvenue dans WolfCore Dev',
        texto:
          'Votre environnement de développement local dans une seule fenêtre : services, sites .test en HTTPS, bases de données, e-mail et outils. Cette visite dure une minute et ne modifie rien sur votre ordinateur.',
      },
      servicios: {
        titulo: 'Services',
        texto:
          'Démarrez ici Nginx, PHP et les bases de données d’un simple interrupteur. S’ils ne sont pas encore installés, l’onglet Versions les télécharge avec l’empreinte vérifiée.',
      },
      proyectos: {
        titulo: 'Projets',
        texto:
          'Créez un projet ou importez un dossier ou un dépôt. Chaque site reçoit sa propre adresse .test en HTTPS.',
      },
      bases: {
        titulo: 'Bases de données',
        texto:
          'Créez des bases, importez et exportez des dumps, et sauvegardez ou restaurez sans quitter l’application.',
      },
      herramientas: {
        titulo: 'Outils et Ctrl+K',
        texto:
          'Éditeur, recherche, comparaison, mots de passe, images et plus, regroupés par section. Appuyez sur Ctrl+K sur n’importe quel écran pour aller droit au but.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Il vérifie les ports, les hosts, les certificats et les versions, et vous propose comment corriger ce qui échoue. Ouvrez-le quand quelque chose ne répond pas.',
      },
      listo: {
        titulo: 'Tout est prêt',
        texto:
          'Commencez par démarrer un service ou créer votre premier projet. Vous pouvez revoir cette visite depuis Réglages › Apparence.',
      },
    },
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Ouvrir dans le Chat',
    abrirEnChatAyuda:
      'Zen-Pas ne répond que sur WolfCore Dev. Vous pouvez poser cette question dans le Chat, qui ne voit ni le programme ni vos projets.',
    fijas: {
      saludo:
        "Bonjour ! Je suis Zen-Pas, l'assistant de WolfCore Dev. Je peux vous expliquer comment utiliser l'application, ce que signifie une erreur ou un avertissement, et vous suggérer des améliorations. Comment puis-je vous aider ?",
      gracias: "Avec plaisir ! Si vous avez besoin d'autre chose sur WolfCore Dev, je suis là.",
      despedida: "À bientôt ! Quand vous aurez besoin de moi, ouvrez-moi avec l'icône du loup.",
      ayuda:
        "Je suis Zen-Pas, l'assistant de WolfCore Dev. Vous pouvez me parler de tout : l'application, la programmation ou n'importe quelle question. Je n'ai pas d'outils : je ne modifie ni n'exécute rien moi-même, je vous explique seulement comment faire.",
      sinModelo:
        "Pour répondre, j'ai besoin d'un modèle d'IA et aucun n'est disponible pour le moment. Option 1 (locale et privée) : démarrez Ollama dans Services et installez un modèle dans IA › Modèles locaux (par exemple llama3.2). Option 2 : choisissez un fournisseur cloud dans le sélecteur ci-dessous.",
    },
    titulo: 'Assistant Zen-Pas',
    abrir: 'Ouvrir Zen-Pas, l’assistant',
    cerrar: 'Fermer Zen-Pas',
    ayudaMover:
      'Faites-le glisser ou utilisez les flèches pour le déplacer ; Échap ferme le panneau',
    soloLectura:
      'Lecture seule : Zen-Pas consulte le manuel et l’état de l’application, mais ne modifie ni n’exécute rien.',
    conversacion: 'Conversation avec Zen-Pas',
    vacio:
      'Demandez-moi ce que vous voulez : comment utiliser WolfCore Dev, ce que signifie une erreur, une question de programmation ou autre chose.',
    rechazo: 'Je ne peux vous aider que pour WolfCore Dev. Essayez une question sur l’application.',
    irA: (pantalla: string) => `Aller à ${pantalla}`,
    fuentes: 'Sources du manuel',
    viaLocal: (modelo: string) => `${modelo} a répondu sur cet ordinateur`,
    viaNube: (nombre: string) => `${nombre} a répondu (la question a quitté l’ordinateur)`,
    nuevaConversacion: 'Nouvelle conversation',
    ocultar: {
      boton: 'Masquer l’assistant',
      ayuda:
        'Masquer Zen-Pas. Il revient quand vous appuyez sur « Demander de l’aide à Zen-Pas » ou depuis les Réglages.',
      mostrar: 'Afficher l’assistant Zen-Pas',
      descripcion:
        'Le loup flottant qui explique l’application et ses erreurs. Si vous préférez ne pas le voir, vous pouvez le masquer ; il revient quand vous demandez de l’aide à Zen-Pas ou en l’activant ici.',
    },
    pensando: 'Réflexion…',
    dondeSeProcesa: 'Où le traitement a lieu',
    local: 'Sur cet ordinateur (Ollama)',
    saleDelEquipo: 'quitte l’ordinateur',
    sinModeloLocal:
      'Ollama n’a aucun modèle installé : installez-en un dans IA › Modèles locaux ou choisissez un fournisseur dans le cloud.',
    avisoNube: (nombre: string) =>
      `Votre question, quelques extraits du manuel et un résumé de l’état sans noms quitteront cet ordinateur vers ${nombre}. Zen-Pas n’envoie jamais de clés ni de fichiers .env.`,
    aceptoNube: 'Je comprends que ma question quitte cet ordinateur',
    pregunta: 'Votre question',
    ejemplo: 'Par exemple : comment créer une base de données ?',
    cancelar: 'Annuler',
    preguntar: 'Demander',
    enmascarado: 'Une partie de la réponse a été masquée car elle ressemblait à un secret.',
  },
  copias: {
    titulo: 'Sauvegardes',
    integra:
      'Sauvegarde intacte : chaque fichier correspond à son empreinte SHA-256. Non chiffrée, son origine ne peut pas être vérifiée.',
    sinCifrarTitulo: 'Sauvegarde non chiffrée',
    sinCifrarTexto:
      'Non chiffrée : son origine ne peut pas être vérifiée. Toute personne pouvant écrire dans la destination a pu la déposer. Ne l’ouvrez que si vous savez qu’elle est à vous.',
    sinCifrarAbrir: 'Ouvrir quand même',
    soloNube: (n: number) =>
      n === 1
        ? '1 fichier uniquement dans le cloud n’a pas été sauvegardé (il est dans OneDrive sans être téléchargé).'
        : `${n} fichiers uniquement dans le cloud n’ont pas été sauvegardés (ils sont dans OneDrive sans être téléchargés).`,
    configuracion: 'Configuration',
    descripcion:
      'Sauvegardes de vos projets, des bases de WolfCore Dev et de votre configuration dans un dossier synchronisé (OneDrive, Google Drive, Dropbox) ou dans un stockage compatible S3. Elles ne contiennent jamais .env, de clés ni node_modules.',
    sinConfigurar:
      'Aucune sauvegarde n’est encore configurée. Choisissez où les stocker, quoi inclure et quand les faire.',
    configurar: 'Configurer les sauvegardes',
    estados: {
      ok: 'À jour',
      error: 'La dernière a échoué',
      sin: 'Non configurées',
      curso: 'Sauvegarde…',
      nunca: 'Aucune sauvegarde',
    },
    estado: 'État',
    ultima: 'Dernière sauvegarde',
    proxima: 'Prochaine sauvegarde',
    nunca: 'Aucune pour l’instant',
    soloManual: 'Seulement quand vous la demandez',
    correcta: 'Réussie',
    fallida: (motivo: string) => `Échec : ${motivo}`,
    hacerAhora: 'Sauvegarder maintenant',
    copiando: 'Sauvegarde en cours…',
    hecha: (n: number) =>
      n === 1
        ? 'Sauvegarde enregistrée. 1 sauvegarde est conservée.'
        : `Sauvegarde enregistrée. ${n} sauvegardes sont conservées.`,
    omitidos: (n: number) =>
      n === 1
        ? '1 élément n’a pas été inclus (par exemple, une base dont le service est arrêté).'
        : `${n} éléments n’ont pas été inclus (par exemple, une base dont le service est arrêté).`,
    destino: 'Destination',
    incluir: 'Contenu',
    cuando: 'Quand',
    cifrado: 'Chiffrement',
    cambiar: 'Modifier',
    probar: 'Tester la connexion',
    probarOk: 'Connexion correcte : la destination est accessible en écriture.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Autre dossier',
      s3: 'Compatible S3',
    },
    opciones: {
      proyectos: 'Projets',
      git: 'Dossier .git de chaque projet',
      bases: 'Bases de données de WolfCore Dev',
      config: 'Configuration de WolfCore Dev',
    },
    ayudas: {
      proyectos: 'Sans node_modules ni vendor. Jamais .env ni fichiers de clés.',
      git: 'L’historique Git de chaque projet (prend plus de place).',
      bases:
        'Exports des instances WolfCore Dev démarrées. Un MySQL ou PostgreSQL d’un autre programme n’est jamais touché.',
      config: 'Sites, versions et réglages, sans clés ni secrets.',
    },
    nadaIncluido: 'Rien de choisi',
    frecuencias: { manual: 'Manuelle', diaria: 'Chaque jour', semanal: 'Chaque semaine' },
    frecuencia: 'Fréquence',
    hora: 'Heure',
    dia: 'Jour',
    dias: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
    conservar: 'Sauvegardes conservées',
    conservarAyuda:
      'Les plus anciennes de cet ordinateur sont supprimées automatiquement (de 1 à 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} à ${hora} · ${conservar} conservées`,
    resumenManual: (conservar: number) => `Manuelle · ${conservar} conservées`,
    programaAyuda:
      'La sauvegarde se fait quand WolfCore Dev est ouvert ; s’il était fermé à cette heure, elle se fait à son ouverture.',
    cifrar: 'Chiffrer avec un mot de passe',
    cifrarAyuda:
      'AES-256-GCM avec une clé dérivée de votre mot de passe. Sans le mot de passe, rien ne peut être restauré : gardez-le en lieu sûr.',
    sinCifrar: 'Non chiffrées',
    cifradaRecordada: 'Chiffrées · mot de passe mémorisé sur cet ordinateur',
    cifradaSinRecordar: 'Chiffrées · le mot de passe est demandé à chaque sauvegarde',
    contrasena: 'Mot de passe',
    contrasenaRepetir: 'Répétez le mot de passe',
    recordar: 'Mémoriser sur cet ordinateur (chiffré par le système)',
    recordarAyuda:
      'Les sauvegardes programmées ne peuvent se faire qu’avec le mot de passe mémorisé.',
    contrasenaGuardada: 'Mot de passe mémorisé ✓',
    olvidar: 'Oublier',
    problemaCorta: (n: number) => `Le mot de passe doit comporter au moins ${n} caractères.`,
    problemaDistinta: 'Les deux mots de passe ne correspondent pas.',
    pedirTitulo: 'Mot de passe des sauvegardes',
    pedirTexto:
      'Saisissez le mot de passe qui chiffre les sauvegardes. Il n’est utilisé que cette fois.',
    continuar: 'Continuer',
    lista: 'Sauvegardes enregistrées',
    listaVacia: 'Il n’y a encore aucune sauvegarde dans cette destination.',
    actualizar: 'Actualiser',
    alcances: { completa: 'Complète', proyecto: 'Projet', base: 'Base de données' },
    cifradaEtiqueta: 'Chiffrée',
    deOtroEquipo: 'D’un autre ordinateur',
    restaurar: 'Restaurer…',
    asistente: {
      titulo: 'Configurer les sauvegardes',
      pasos: ['Destination', 'Contenu', 'Quand et chiffrement'],
      atras: 'Retour',
      siguiente: 'Suivant',
      guardar: 'Enregistrer',
      destinoAyuda:
        'WolfCore Dev écrit un fichier par sauvegarde dans la destination ; dans un dossier synchronisé, l’application cloud l’envoie.',
      detectadas: 'Dossiers synchronisés de cet ordinateur',
      otraCarpeta: 'Autre dossier…',
      carpetaElegida: 'Dossier choisi',
      s3: 'Stockage compatible S3',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… HTTPS uniquement.',
      endpoint: 'Endpoint',
      region: 'Région',
      bucket: 'Bucket',
      prefijo: 'Préfixe (facultatif)',
      estiloRuta: 'Adresses de style chemin',
      estiloRutaAyuda:
        'Laissez-le activé pour MinIO et la plupart des services compatibles ; désactivez-le si votre fournisseur exige bucket.domaine.',
      clave: 'Clé d’accès',
      secreta: 'Clé secrète',
      guardada: 'Enregistrée ✓',
      clavesAyuda: 'Elles sont stockées chiffrées par le système et ne sont plus jamais affichées.',
      ...r21Fr.nube.asistente,
      elegirDestino: 'Choisissez une destination pour continuer.',
      faltanClaves: 'Saisissez la clé d’accès et la clé secrète.',
      incluirAyuda:
        'Jamais inclus : .env, clés privées, identifiants d’outils, node_modules et vendor.',
      guardado: 'Sauvegardes configurées.',
    },
    restaurarTitulo: (fecha: string) => `Restaurer la sauvegarde du ${fecha}`,
    abrir: 'Ouvrir la sauvegarde',
    abriendo: 'Téléchargement et vérification de la sauvegarde…',
    contrasenaCopia: 'Cette sauvegarde est chiffrée : saisissez son mot de passe.',
    verificada: 'Sauvegarde vérifiée : chaque fichier correspond à son empreinte SHA-256.',
    proyectos: 'Projets',
    archivos: (n: number, tamano: string) =>
      n === 1 ? `1 fichier · ${tamano}` : `${n} fichiers · ${tamano}`,
    bases: 'Bases de données',
    baseReemplaza: 'Existe déjà : elle est remplacée (un instantané est enregistré avant).',
    baseNueva: 'Elle est créée dans son instance WolfCore Dev.',
    baseApagada: 'Démarrez son instance WolfCore Dev pour la restaurer.',
    config: 'Configuration de WolfCore Dev',
    configAyuda:
      'Enregistrée comme profil .wolfperfil : importez-la depuis Profils pour voir ce qui change avant de l’appliquer.',
    carpeta: 'Dossier de restauration',
    elegirCarpeta: 'Choisir un dossier…',
    sinCarpeta: 'Aucun dossier choisi',
    carpetaAyuda: 'Chaque projet va dans un nouveau sous-dossier : rien n’est jamais écrasé.',
    nadaElegido: 'Choisissez quoi restaurer.',
    confirmarTitulo: 'Restaurer maintenant ?',
    confirmarProyectos: (n: number) =>
      n === 1
        ? '1 projet ira dans un nouveau dossier.'
        : `${n} projets iront dans de nouveaux dossiers.`,
    confirmarBases: (n: number) =>
      n === 1
        ? '1 base est restaurée dans son instance WolfCore Dev ; si elle existe déjà, un instantané est enregistré avant.'
        : `${n} bases sont restaurées dans leurs instances WolfCore Dev ; celles qui existent ont d’abord un instantané.`,
    confirmarConfig: 'La configuration est enregistrée comme profil à importer ensuite.',
    confirmar: 'Restaurer',
    restaurado: 'Restauration terminée.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `Base ${base} restaurée.`,
    restauradoConfig: (archivo: string) => `Profil de configuration : ${archivo}`,
    inicio: {
      ok: (hace: string) => `Sauvegardes : dernière ${hace}`,
      error: (hace: string) => `Sauvegardes : la dernière a échoué (${hace})`,
      nunca: 'Sauvegardes : aucune pour l’instant',
      curso: 'Sauvegardes : sauvegarde en cours…',
      sin: 'Sauvegardes non configurées',
    },
    menuProyecto: 'Sauvegarder dans le cloud',
    menuSinConfigurar: 'Configurez d’abord les sauvegardes dans Réglages.',
    menuHecha: (nombre: string) => `Sauvegarde de ${nombre} enregistrée dans le cloud.`,
    respaldarNube: 'Enregistrer aussi dans le cloud',
    respaldarNubeAyuda: (destino: string) =>
      `En plus, une sauvegarde de cette base dans : ${destino}`,
    respaldarNubeHecha: 'Sauvegarde cloud enregistrée.',
    respaldarNubeFallo: 'La sauvegarde locale est faite, mais la sauvegarde cloud a échoué.',
  },
  respaldoNube: {
    titulo: 'Sauvegarde chiffrée dans le cloud',
    descripcion:
      'WolfCore Dev enregistre un fichier chiffré dans un dossier que Google Drive, OneDrive ou Dropbox synchronise. Il ne se connecte à aucun cloud et ne conserve pas votre phrase : sans elle, personne ne peut ouvrir la sauvegarde.',
    aviso: 'Conservez la phrase en lieu sûr. Si vous la perdez, la sauvegarde est irrécupérable.',
    carpeta: 'Dossier synchronisé',
    sinCarpeta: "Vous n'avez pas encore choisi de dossier.",
    elegir: 'Choisir un dossier…',
    sugeridas: 'Dossiers détectés',
    copias: 'Copies à conserver',
    incluirBases: 'Inclure les bases de données',
    incluirCa: "Inclure l'AC et les certificats",
    frase: 'Phrase de chiffrement',
    fraseRepetida: 'Répétez la phrase',
    problemas: {
      frase_corta: (min: number) => `La phrase doit comporter au moins ${min} caractères.`,
      distinta: 'Les deux phrases ne correspondent pas.',
    },
    respaldar: 'Sauvegarder maintenant',
    hecho: (copias: number) =>
      `Sauvegarde enregistrée et vérifiée. Copies dans le dossier : ${copias}.`,
    listaTitulo: 'Sauvegardes dans le dossier',
    vacia: 'Ce dossier ne contient aucune sauvegarde.',
    verificar: 'Vérifier',
    restaurar: 'Restaurer…',
    verificado: "La sauvegarde s'ouvre avec cette phrase et elle est intacte.",
    pideFrase: 'Saisissez la phrase pour vérifier ou restaurer.',
  },
  /** Resultado de importar o exportar un perfil (D26). */
  perfiles: {
    pantalla: {
      titulo: 'Sauvegarde et profils',
      descripcion:
        "Un profil emporte votre environnement sur un autre ordinateur : sites, versions, instances, modèles et réglages. Il n'emporte jamais de clés, de jetons ni de mots de passe.",
      aislado: {
        titulo: 'Dossier de test',
        texto: (ruta: string) =>
          `WolfCore Dev utilise un dossier de données de test (${ruta}). Ce que vous faites ici ne touche ni votre dossier réel ni votre ordinateur : le fichier hosts n'est pas modifié et aucun certificat n'est installé.`,
      },
      exportar: {
        titulo: "Exporter l'environnement",
        texto:
          'Enregistre un fichier .wolfperfil avec vos sites, versions, instances, modèles et réglages.',
        bases: 'Inclure les bases de données',
        basesAyuda:
          'Les vidages complets (avec les données de vos clients) voyagent chiffrés avec la phrase.',
        ca: "Inclure l'autorité de certification (CA)",
        caAyuda:
          'Elle est chiffrée avec la phrase. Importez-la uniquement sur un de vos ordinateurs.',
        certificados: 'Inclure les certificats des sites',
        certificadosAyuda: 'Ils ne voyagent qu’avec la CA, chiffrés avec elle.',
        frase: 'Phrase secrète',
        fraseRepetir: 'Répéter la phrase secrète',
        fraseAyuda: (minimo: number) =>
          `Au moins ${minimo} caractères. Sans elle, les bases et la CA sont irrécupérables, et elle n'est enregistrée nulle part.`,
        problemas: {
          frase_corta: (minimo: number) =>
            `La phrase secrète doit comporter au moins ${minimo} caractères.`,
          frase_distinta: 'Les deux phrases ne correspondent pas.',
          certificados_sin_ca: "Les certificats ne voyagent qu'avec la CA.",
        },
        exportar: 'Exporter le profil…',
        nota: "Le profil n'emporte jamais de clés, de jetons ni de mots de passe, ni les instantanés, la corbeille, les sauvegardes ou le dossier data.",
        listo: 'Profil exporté',
        guardado: (archivo: string, tamano: string) => `Enregistré dans ${archivo} (${tamano}).`,
      },
      importar: {
        titulo: 'Importer un profil',
        texto:
          'Choisissez un fichier .wolfperfil. Avant de modifier quoi que ce soit, vous verrez tout ce qui est remplacé, retiré ou laissé en attente, et une copie de ce qui est remplacé est enregistrée.',
        boton: 'Importer un profil…',
      },
      instantaneas: {
        titulo: "Instantanés de l'environnement",
        texto:
          "Avant de mettre à jour PHP ou Nginx et avant d'importer un profil, WolfCore Dev enregistre une copie de votre configuration, de Nginx et des php.ini, sans clés ni données et rien que pour vous. Les 10 derniers sont conservés.",
        compartidas:
          "Les 10 sont partagés entre tous les motifs : en prendre un nouveau remplace le plus ancien, même s'il était manuel.",
        tomar: 'En prendre un maintenant',
        tomada: 'Instantané enregistré.',
        sinNada: "Il n'y a encore rien à copier.",
        vacia: "Il n'y a pas encore d'instantanés.",
        motivos: {
          actualizar: 'Avant une mise à jour',
          'importar-perfil': "Avant l'importation d'un profil",
          'limpiar-versiones': 'Avant le nettoyage des versions',
          manual: 'Manuel',
        },
      },
    },
    reasignar: {
      titulo: 'Dossiers des sites',
      texto:
        "Ces dossiers viennent de l'autre ordinateur. Cherchez où ils se trouvent sur celui-ci ou importez le site en attente : il reste sans dossier jusqu'à ce que vous en choisissiez un.",
      sitio: 'Site',
      origen: 'Dossier dans le profil',
      destino: 'Dossier sur cet ordinateur',
      existe: 'Existe',
      noExiste: "N'existe pas sur cet ordinateur",
      buscar: 'Chercher le dossier…',
      cambiar: 'Changer',
      comoPendiente: 'Importer quand même en attente',
      prefijo: (viejo: string, nuevo: string) =>
        `Appliquer le même changement aux autres (${viejo} → ${nuevo})`,
      omitido: 'Ne sera pas importé',
    },
    asistente: {
      titulo: 'Importer un profil',
      pasos: {
        archivo: 'Fichier',
        revisar: 'Vérifier',
        confirmar: 'Confirmer',
        resultado: 'Résultat',
      },
      archivo: {
        texto:
          "Choisissez le fichier .wolfperfil. Rien n'est encore modifié : vous verrez d'abord ce qui sera remplacé, retiré ou laissé en attente.",
        elegir: 'Choisir un fichier…',
        cambiar: 'En choisir un autre',
        ninguno: 'Aucun fichier choisi',
        leyendo: 'Lecture du profil…',
        error: 'Le profil n’a pas pu être lu',
      },
      origen: (fecha: string, sistema: string) => `Créé le ${fecha} sur ${sistema}.`,
      ignoradas: (n: number) =>
        `${n} entrées du fichier ne font pas partie d'un profil et sont ignorées.`,
      reemplaza: {
        titulo: 'Ce qui est remplacé',
        ninguno:
          "Il n'y a pas de données dans ce dossier : l'importation se fait sur une installation propre.",
        copia:
          "Avant de remplacer, tout est copié dans respaldos/pre-perfil-… et un instantané de l'environnement est pris ; chaque base remplacée a son propre instantané. Le dossier data n'est jamais supprimé.",
        config: 'La configuration (config.json)',
        sitio: (id: string) => `Le site ${id}`,
        base: (instancia: string, base: string) => `La base ${base} (${instancia})`,
        plantilla: (id: string) => `Le modèle ${id}`,
        ca: "L'autorité de certification (CA) de cet ordinateur",
      },
      versiones: {
        titulo: 'Versions',
        ninguna: "Le profil n'a aucune version.",
        instalada: 'Déjà installée',
        descargar: 'Sera téléchargée avec son empreinte vérifiée',
        pendienteDebil: "En attente : pas d'empreinte forte, installez-la à la main",
        sustituida: (v: string) =>
          `Elle n'est plus dans le catalogue : ${v} sera installée à la place.`,
        pendienteFuera: "En attente : elle n'est plus dans le catalogue",
        huellas: {
          fuerte: 'Empreinte SHA-256 ou SHA-512',
          firmada: 'Signée',
          debil: 'Empreinte faible',
          ninguna: "Pas d'empreinte",
        },
        descargas: (n: number) =>
          `${n} versions seront téléchargées depuis des sites officiels, chacune avec son empreinte ou sa signature vérifiée.`,
      },
      instancias: {
        titulo: 'Instances de bases de données',
        existente: 'Existe déjà : conservée avec son port et sa version',
        nueva: (puerto: number) => `Créée avec de nouveaux identifiants sur le port ${puerto}`,
        reasignada: (de: number, a: number) => `Le port ${de} est occupé : elle utilisera le ${a}`,
      },
      bases: {
        titulo: 'Bases de données',
        ninguna: "Le profil n'a aucune base.",
        texto:
          'Elles sont restaurées avec un utilisateur limité à chaque base et seulement avec des instructions autorisées. Celles qui existent déjà sont sauvegardées avant.',
        omitir: 'Importer sans les bases',
      },
      plantillas: {
        titulo: 'Modèles',
        existe: 'Existe déjà : remplacé',
        nueva: 'Nouveau',
      },
      workspaces: {
        titulo: 'Workspaces',
        texto:
          'Ils ne portent que des références à des bases de données et à des services (les processus des projets ne voyagent pas). Ils sont vérifiés par rapport à ce qui existe ici et ne démarrent jamais seuls.',
        existe: 'Vous en avez déjà un avec cet id : le vôtre est conservé',
        nuevo: 'Nouveau',
        elementos: (n: number) => (n === 1 ? '1 élément' : `${n} éléments`),
        invalidos: (n: number) => `${n} du profil ne sont pas valides et ne seront pas importés.`,
      },
      quitado: {
        titulo: 'Ce qui n’est pas repris de la configuration',
        texto:
          'Ce dossier de données est vide : on ne reprend pas du profil ce qui pointe en dehors de cet ordinateur.',
      },
      puertos: {
        titulo: 'Ports occupés',
        texto: (lista: string) =>
          `Ces ports du profil sont déjà utilisés par un autre programme sur cet ordinateur : ${lista}. Changez-les depuis Services après l'importation.`,
      },
      ca: {
        titulo: 'Autorité de certification (CA)',
        texto:
          "Le profil contient une CA chiffrée. Importez-la uniquement si c'est la vôtre : cet ordinateur accepterait les certificats qu'elle signe.",
        huella: 'Empreinte SHA-256 de la CA du profil',
        comparar: "Comparez-la avec celle de votre ordinateur d'origine avant de l'accepter.",
        importar: 'Importer la CA du profil',
        noImportar:
          "Sans l'importer, cet ordinateur utilise sa CA actuelle ou en crée une nouvelle.",
        ajena:
          'Cette CA a des contraintes de nom qui ne sont pas celles de WolfCore Dev : elle ne peut pas être importée.',
        sinRestricciones:
          "Cette CA n'a aucune contrainte de nom : elle peut signer des certificats pour n'importe quel site web, banques et messagerie compris. Importez-la uniquement si c'est la vôtre et que l'empreinte correspond.",
        aceptarSin: "Je comprends le risque : c'est ma CA et l'empreinte correspond",
        reemplazaLocal:
          'Cet ordinateur a déjà une CA. Importer celle du profil la remplace (une copie reste dans la sauvegarde préalable).',
        reemplazar: 'Remplacer la CA de cet ordinateur',
        noSeInstala:
          "La CA ne s'installe pas toute seule dans le magasin de certificats du système.",
      },
      frase: {
        titulo: 'Phrase secrète du profil',
        texto:
          "Le profil contient des bases ou la CA chiffrées. Saisissez la phrase secrète choisie lors de l'exportation.",
        campo: 'Phrase secrète',
        omitirBases: 'Importer sans les bases',
        nota: "La phrase n'est utilisée que dans cette fenêtre : elle n'est pas enregistrée et elle est effacée à la fin ou à la fermeture.",
      },
      env: {
        titulo: 'Connexion des projets',
        texto:
          'Cochez les projets dont le .env doit pointer vers un nouvel utilisateur propre à leur base (avec copie préalable du .env). Les autres ne sont pas touchés et sont signalés.',
      },
      confirmar: {
        titulo: "Confirmer l'importation",
        resumen: (sitios: number, versiones: number, bases: number) =>
          `${sitios} sites, ${versiones} versions et ${bases} bases seront importés.`,
        importar: 'Importer',
        revisar: 'Vérifier',
        volver: 'Retour',
        bloqueos: {
          sitios_sin_carpeta:
            "Choisissez le dossier de chaque site ou cochez-le pour l'importer en attente.",
          frase_requerida: 'Saisissez la phrase secrète du profil ou importez sans les bases.',
          ca_ajena: 'La CA du profil ne peut pas être importée.',
          ca_sin_restricciones:
            'Confirmez à part que vous voulez importer une CA sans contraintes.',
          reemplazar_ca: 'Confirmez à part que vous voulez remplacer la CA de cet ordinateur.',
        },
      },
      progreso:
        'Importation du profil… Ne fermez pas la fenêtre : avec des bases ou des téléchargements, cela peut être long.',
      fases: {
        copia: 'Copie de ce qui est remplacé',
        versiones: 'Installation des versions',
        configuracion: 'Enregistrement de la configuration et des sites',
        plantillas: 'Copie des modèles',
        ca: 'Préparation de la CA et des certificats',
        bases: 'Restauration des bases de données',
        env: 'Réécriture des .env',
      },
      avance: (paso: number, de: number) => `Étape ${paso} sur ${de}`,
      resultado: {
        titulo: "Résultat de l'importation",
        resumen: (importados: number, pendientes: number, omitidos: number, errores: number) =>
          `${importados} importés, ${pendientes} en attente, ${omitidos} ignorés et ${errores} en erreur.`,
        respaldo: (ruta: string) => `Copie de ce qui a été remplacé : ${ruta}`,
        pendientes: 'Ce qui est resté en attente peut être terminé à la main.',
        error: "Le profil n'a pas pu être importé",
        secciones: {
          sitios: 'Sites',
          versiones: 'Versions',
          instancias: 'Instances',
          bases: 'Bases',
          plantillas: 'Modèles',
          workspaces: 'Workspaces',
          env: 'Fichiers .env',
          ca: 'CA',
        },
        estados: {
          importado: 'Importé',
          pendiente: 'En attente',
          omitido: 'Ignoré',
          error: 'Erreur',
          instalada: 'Installée',
          ya_instalada: 'Déjà là',
          creada: 'Créée',
          existente: 'Existait déjà',
          puerto_reasignado: 'Port réattribué',
          reescrito: 'Réécrit',
          sin_marcar: 'Non coché',
        },
        ca: {
          importada: 'CA importée',
          nueva: 'Nouvelle CA générée',
          sin_cambios: "La CA n'a pas changé",
        },
        quitarCa: {
          boton: "Retirer l'ancienne CA…",
          titulo: "Retirer l'ancienne CA de la confiance",
          texto:
            "La CA que cet ordinateur avait avant sera retirée du magasin de certificats du système. Windows peut demander une confirmation. La nouvelle CA ne s'installe pas toute seule.",
          si: 'Retirer',
          hecho: 'Ancienne CA retirée de la confiance.',
        },
        descartadosWorkspace: (lista: string) => `N’existe pas ici et a été retiré : ${lista}`,
        workspacesInvalidos: (n: number) => `${n} workspaces non valides n’ont pas été importés.`,
        sustituida: (v: string) => `${v} a été installée à la place de la version du profil.`,
        puerto: (de: number, a: number) => `Port ${de} → ${a}`,
        copiaEnv: (ruta: string) => `Copie du .env : ${ruta}`,
      },
    },
    /** Aviso fuerte de la vista previa: la CA del perfil no tiene restricciones de nombre. */
    caSinRestricciones:
      "Cette CA peut signer n'importe quel site web ; importez-la uniquement si c'est la vôtre, comparez l'empreinte.",
    motivos: {
      procesos_quitados: "Ses processus (commandes d'un autre ordinateur) n'ont pas été importés.",
      subdominios_quitados:
        'Ses sous-domaines ne voyagent pas dans un profil : réactivez-les sur sa carte (la modification du fichier hosts vous sera demandée).',
      bajo_demanda_quitado:
        'Son démarrage à la demande ne voyage pas dans un profil : configurez-le à nouveau sur sa carte.',
      tareas_quitadas:
        "Ses tâches planifiées (commandes d'un autre ordinateur) n'ont pas été importées. Recréez-les ou adoptez-les depuis wolfcore.yml.",
      tunel_con_nombre: 'Son tunnel nommé ne voyage pas : il revient au tunnel rapide.',
      php_ini: "Certains réglages de php.ini n'ont pas été importés.",
      xdebug: "Son réglage Xdebug n'était pas valide et a été retiré.",
      nginx_desactivado:
        "Ses règles Nginx sont enregistrées mais pas appliquées : vérifiez-les dans l'éditeur.",
      carpeta_no_existe: "Son dossier n'existe pas sur cet ordinateur : cherchez-le.",
      correo_sin_proveedor:
        "Son fournisseur SMTP n'a pas été importé : il utilise le capteur de courrier.",
      sitio_invalido: "Le site n'est pas valide.",
      dominio_invalido: "Son domaine n'est pas valide (il doit finir par .test).",
      ruta_protegida:
        "Son dossier est un dossier système ou de WolfCore Dev : il n'est pas importé.",
      dominio_en_uso: 'Un autre site de cet ordinateur utilise déjà ce domaine.',
      sitio_repetido: 'Le site est répété dans le profil.',
      no_disponible: "Cette version n'est plus dans le catalogue.",
      version_sustituida:
        "Cette version n'est plus dans le catalogue : la plus récente de la même version mineure (par exemple 8.3) a été installée.",
      huella_debil:
        "Cette version n'a pas d'empreinte forte : installez-la à la main depuis Versions.",
      tope_descargas:
        'Pas téléchargée pour éviter trop de téléchargements à la fois : installez-la depuis Versions.',
      instancia_pendiente: 'Son instance est en attente.',
      motor_no_soportado: "Ce moteur n'est pas importé depuis un profil.",
      version_pendiente: 'La version du moteur est en attente.',
      danada: 'Ses fichiers dans le profil sont endommagés.',
      bases_omitidas: 'Importé sans les bases.',
      instancia_apagada: "Son instance n'a pas pu démarrer.",
      sin_copia_previa:
        "L'instantané préalable n'a pas pu être pris : la base n'a pas été remplacée.",
      sin_base: 'Son .env ne pointe pas vers une base locale.',
      base_no_resuelta: 'Impossible de savoir à quelle instance appartient sa base.',
      error_inesperado: 'Quelque chose a échoué.',
    },
    avisos: {
      ca_reemplazada:
        "L'ancienne CA de cet ordinateur est toujours dans le magasin de confiance du système et n'est plus utilisée. Vous pouvez la retirer d'ici.",
      instancia_no_incluida: p11cFr.ui.respaldo.instanciaNoIncluida,
      base_no_incluida: "La base {base} ({instancia}) n'a pas été incluse.",
      sin_ca: "Il n'y a pas de CA sur cet ordinateur : le profil part sans elle.",
      ca_no_importada:
        "La CA du profil n'a pas été importée : on utilise celle de cet ordinateur ou une nouvelle.",
      certificados: "Les certificats n'ont pas pu être préparés : {detalle}",
      aplicar:
        "Les sites importés n'ont pas été entièrement appliqués (Nginx : {nginx} ; hosts : {hosts}).",
    },
    quitado: {
      ia: "Fournisseur d'IA {id} : il utilise sa propre URL.",
      smtp: "Fournisseur SMTP {id} : son hôte n'est pas un fournisseur connu ou son utilisateur manque.",
      puerto: 'Port de {id} : hors plage, retour à la valeur par défaut.',
      carpeta_vigilada: 'Le dossier surveillé appartient à un autre ordinateur.',
    },
  },

  inspectorHttp: {
    intro:
      'Recevez des webhooks et des requêtes de test sur une adresse de cet ordinateur et voyez-les aussitôt. Tout reste en mémoire : rien n’est écrit sur le disque, sauf si vous l’exportez.',
    control: 'Commandes de l’inspecteur',
    escuchando: 'À l’écoute sur cet ordinateur uniquement (127.0.0.1)',
    detenido: 'Arrêté',
    puerto: 'Port',
    puertoAuto: 'Automatique',
    iniciar: 'Démarrer',
    detener: 'Arrêter',
    urlCubo: 'Envoyez à',
    copiarUrl: 'Copier l’adresse',
    tunelActivo: 'Exposé sur Internet :',
    tunel: 'Exposer avec un tunnel',
    respuestaBoton: (codigo: number) => `Réponse : ${codigo}`,
    exportar: 'Exporter',
    exportarJson: 'JSON',
    exportarHar: 'HAR (outils du navigateur)',
    exportado: 'Fichier enregistré. Les en-têtes sensibles sont masqués.',
    limpiar: 'Effacer',
    recuento: (n: number, tam: string) => `${n} ${n === 1 ? 'requête' : 'requêtes'} · ${tam}`,
    tope: 'Au plus 200 requêtes ou 20 Mo sont conservées (les plus anciennes partent d’abord) et 1 Mo de corps par requête. Il s’arrête à la fermeture de l’outil ou de l’application.',
    vacioTitulo: 'Rien n’est encore arrivé',
    vacioTextoActivo: 'Envoyez une requête à l’adresse ci-dessus : elle apparaîtra ici aussitôt.',
    vacioTextoApagado:
      'Cliquez sur « Démarrer » pour recevoir des requêtes sur une adresse locale.',
    ejemplo: 'Essayez depuis un terminal',
    lista: 'Requêtes reçues',
    detalle: 'Détail de la requête',
    seleccione: 'Choisissez une requête pour voir son détail.',
    desde: (ip: string, hora: string) => `depuis ${ip} · ${hora}`,
    copiarCurl: 'Copier en cURL',
    curlCopiado: 'cURL copié ; les valeurs sensibles apparaissent comme <secreto>.',
    curlConSecretos: 'cURL copié avec les valeurs sensibles que vous avez affichées.',
    pestanas: {
      cuerpo: 'Corps',
      cabeceras: 'En-têtes',
      consulta: 'Requête',
      firma: 'Signature',
      reenviar: 'Rejouer',
    },
    sinCuerpo: 'La requête n’a pas de corps.',
    sinConsulta: 'La requête n’a pas de paramètres de requête.',
    verComo: 'Afficher en',
    vistas: { json: 'JSON', form: 'Formulaire', texto: 'Texte', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Corps tronqué : le premier Mo sur ${tam} a été conservé.`,
    hexRecortado: (tam: string) => `Affichage des premiers ${tam}.`,
    oculta: 'Masquée car sensible',
    mostrar: 'Afficher',
    ocultar: 'Masquer',
    firma: {
      esquema: 'Fournisseur de la signature',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'En-tête avec la signature',
      secreto: 'Secret du webhook',
      verificar: 'Vérifier',
      ayuda:
        'GitHub signe dans X-Hub-Signature-256 et Stripe dans Stripe-Signature. Le secret ne sert qu’à cette vérification : il n’est ni enregistré ni journalisé.',
      ok: 'Signature valide : le corps n’a pas été modifié et a été envoyé par quelqu’un qui connaît le secret.',
      noCoincide: 'La signature ne correspond pas à ce secret.',
      sinCabecera: (c: string) => `La requête n’a pas l’en-tête ${c}.`,
      truncado: 'Vérification impossible : le corps est tronqué.',
      formato: 'L’en-tête de la signature n’a pas le format attendu.',
      antigua: (s: number) =>
        `L’horodatage signé date de ${s} s : Stripe refuse ceux de plus de 300 s.`,
    },
    reenviarAyuda:
      'Elle est envoyée avec la même méthode, les mêmes en-têtes et le même corps à l’URL que vous saisissez (http et https uniquement ; 10 s au maximum).',
    incluirSensibles: (n: number) => `Inclure les en-têtes sensibles (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie et les signatures seront envoyés tels quels à l’URL de destination : ne le faites que si elle vous appartient.',
    cabeceraNoValida: (n: string) =>
      `En-tête non valide : ${n}. La valeur n’accepte que des caractères latins (ni « € », ni « ✓ », ni emoji).`,
    noReenviable: 'Cette requête ne peut pas être rejouée : son corps est tronqué ou binaire.',
    urlDestino: 'URL de destination',
    urlDestinoEj: 'Ex. : http://localhost:8000/webhook',
    reenviar: 'Rejouer',
    respuestaTitulo: 'Réponse pour l’émetteur',
    respuestaAyuda: 'Ce que reçoit l’émetteur de la requête : code, en-têtes et corps (64 Ko max).',
    codigo: 'Code d’état',
    cabeceras: 'En-têtes',
    cuerpo: 'Corps',
    guardarRespuesta: 'Enregistrer la réponse',
    respuestaGuardada: 'Réponse enregistrée.',
    tuneles: {
      titulo: 'Inspecteur de webhooks',
      inactivo:
        'L’inspecteur n’écoute pas. Démarrez-le dans Outils › Client HTTP › Inspecteur, puis cliquez à nouveau sur « Exposer avec un tunnel ».',
      texto: (p: number) =>
        `À l’écoute sur le port ${p} de cet ordinateur. Un tunnel lui donne une adresse publique pour recevoir de vrais webhooks de GitHub, Stripe ou d’autres services.`,
      puerto: 'Port local',
      publica: 'Adresse publique',
      proveedor: 'Fournisseur',
      abrir: 'Ouvrir le tunnel',
      abriendo: 'Ouverture…',
      cerrar: 'Fermer le tunnel',
      volver: 'Revenir à l’inspecteur',
      detener: 'Arrêter l’inspecteur',
      nota: 'Le tunnel se ferme quand vous arrêtez l’inspecteur ou fermez l’application.',
      confirmarTitulo: 'Exposer l’inspecteur sur Internet ?',
      confirmarTexto: (p: number) =>
        `Toute personne disposant de l’adresse pourra envoyer des requêtes au port ${p} de cet ordinateur et recevra la réponse configurée. Rien d’autre de l’ordinateur n’est exposé.`,
    },
  },
  registroSql: {
    boton: 'Journal des requêtes',
    titulo: (nombre: string) => `Journal des requêtes · ${nombre}`,
    descripcion:
      'Note toutes les requêtes reçues par le serveur pour voir en direct ce que fait votre application. C’est un changement pour tout le serveur, disponible uniquement sur ceux que gère WolfCore Dev.',
    cargando: 'Lecture de l’état du journal…',
    estadoTitulo: 'État du journal',
    estadoActivo: 'Toutes les requêtes sont journalisées',
    estadoApagado: 'Journal désactivé',
    apagaEn: (min: number) => `Se désactive tout seul dans ${min} min.`,
    fines: {
      usuario: 'Vous l’avez désactivé.',
      plazo: 'Il s’est désactivé à la fin du délai.',
      tope: 'Il s’est désactivé en atteignant la taille maximale.',
      arranque:
        'Il s’est désactivé tout seul : il était resté actif depuis une session précédente.',
      cierre: 'Il a été désactivé à la fermeture de l’application.',
    },
    noGestionada:
      'Ce serveur n’est pas géré par WolfCore Dev : activer son journal modifierait la configuration d’un autre programme, il n’est donc pas proposé ici.',
    avisoSensible:
      'Le journal enregistre chaque requête avec ses valeurs (e-mails, mots de passe chiffrés, données personnelles) et grossit vite : ne l’utilisez que le temps nécessaire. Il se désactive tout seul, a une taille maximale et reste dans le dossier des journaux de WolfCore Dev.',
    avisoSinValores:
      'Ce serveur a des bases avec des données réelles : les requêtes s’affichent sans leurs valeurs. Le journal se désactive tout seul et a une taille maximale.',
    minutos: 'Désactiver après (min)',
    activar: 'Activer le journal',
    desactivar: 'Désactiver le journal',
    borrar: 'Supprimer le journal',
    tamano: (actual: string, tope: string) => `Fichier : ${actual} sur ${tope} au maximum`,
    confirmarTitulo: 'Modifier le journal de tout le serveur ?',
    confirmarBorrarTitulo: 'Supprimer le fichier du journal ?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} notera toutes les requêtes de toutes ses bases pendant ${min} min, puis se désactivera tout seul.`,
    confirmarDesactivar: (nombre: string) => `${nombre} cessera de noter les requêtes.`,
    confirmarBorrar: 'Le fichier des requêtes journalisées sera supprimé. C’est irréversible.',
    confirmarBorrarPg:
      'Avec PostgreSQL, les requêtes vont dans le journal du service lui-même : il sera vidé entièrement, y compris ses messages de démarrage. C’est irréversible.',
    confirmarBoton: 'Oui, modifier',
    activado: 'Journal activé.',
    desactivado: 'Journal désactivé.',
    borrado: 'Fichier du journal supprimé.',
    filtroTexto: 'Filtrer par texte',
    filtroBase: 'Base',
    filtroTipo: 'Type d’instruction',
    umbral: 'Lente à partir de (ms)',
    pausar: 'Pause',
    seguir: 'Reprendre',
    limpiarVista: 'Vider l’affichage',
    sinDuracion:
      'MySQL et MariaDB ne notent pas la durée dans ce journal : pour les requêtes lentes, utilisez Requêtes lentes.',
    sinCoincidencias: 'Aucune requête ne correspond au filtre',
    vacioTitulo: 'Pas encore de requêtes',
    vacioActivo: 'Utilisez votre application : les requêtes apparaîtront ici en quelques secondes.',
    vacioApagado: 'Activez le journal pour voir les requêtes en direct.',
    columnas: { hora: 'Heure', base: 'Base', tipo: 'Type', duracion: 'Durée', sql: 'SQL' },
    tipos: {
      select: 'Lecture',
      insert: 'Insertion',
      update: 'Mise à jour',
      delete: 'Suppression',
      ddl: 'Structure',
      transaccion: 'Transaction',
      otra: 'Autre',
    },
    lenta: 'Lente',
    sqlOculto: 'SQL masqué (impossible de l’afficher sans valeurs)',
  },
  consultasLentas: {
    boton: 'Requêtes lentes',
    titulo: (motor: string) => `Requêtes lentes de ${motor}`,
    descripcion:
      'Les requêtes qui prennent plus de temps que la durée que vous choisissez, de la plus lente à la plus rapide.',
    cargando: 'Chargement des requêtes lentes…',
    estadoTitulo: 'État du journal',
    estadoActivo: (s: string) =>
      `Journal actif : les requêtes de plus de ${s} s sont enregistrées.`,
    estadoApagado: 'Le journal est désactivé.',
    noGestionada:
      "WolfCore Dev ne gère pas ce serveur (par exemple, celui d'un autre programme) : ici, vous pouvez seulement le consulter, pas le modifier.",
    umbral: 'Enregistrer les requêtes de plus de (secondes)',
    activar: 'Activer le journal',
    aplicarUmbral: 'Changer la durée',
    desactivar: 'Désactiver le journal',
    actualizar: 'Relire le journal',
    confirmarTitulo: 'Modifier le journal des requêtes lentes',
    confirmarActivar: (motor: string, s: string) =>
      `Le journal sera activé sur tout le serveur ${motor} (requêtes de plus de ${s} s) et enregistré dans sa configuration. Il concerne toutes ses bases.`,
    confirmarDesactivar: (motor: string) =>
      `Le journal sera désactivé sur tout le serveur ${motor} et enregistré dans sa configuration. Ce qui a déjà été enregistré est conservé.`,
    confirmarBoton: 'Confirmer la modification',
    cancelar: 'Annuler',
    activado: 'Journal des requêtes lentes activé',
    desactivado: 'Journal des requêtes lentes désactivé',
    privacidad:
      "Le SQL est affiché avec ses valeurs remplacées par « ? », car il peut contenir de vraies données de clients. Rien de tout cela ne quitte cet ordinateur ni n'est écrit dans les journaux de l'application.",
    columnas: {
      duracion: 'Durée',
      filas: 'Lignes examinées',
      base: 'Base',
      fecha: 'Date',
      sql: 'Requête',
      acciones: 'Actions',
    },
    sinBase: 'Non attribuée',
    verLiteral: 'Voir le littéral',
    ocultarLiteral: 'Masquer le littéral',
    literalAviso: 'SQL tel quel, avec ses valeurs',
    sqlOculto: 'SQL masqué',
    sqlOcultoAyuda:
      'Cette requête ne peut pas être affichée sans risque de montrer des données : ce serveur contient des bases avec des données réelles ou la requête ne peut pas être attribuée de façon sûre à une base.',
    copiar: 'Copier',
    copiado: 'Requête copiée',
    truncado: (n: number) =>
      `Au plus les ${n} requêtes les plus lentes de la fin du journal (les 5 derniers Mo) sont affichées.`,
    vacioTitulo: "Aucune requête lente n'est encore enregistrée",
    vacioTextoApagado:
      'Activez le journal et utilisez vos sites : les requêtes plus longues que la durée choisie apparaîtront ici.',
    vacioTextoActivo:
      "Pour l'instant, aucune requête n'a dépassé la durée choisie. Utilisez vos sites puis relisez le journal.",
  },
  esquemaBd: {
    boton: 'Voir le schéma',
    titulo: (base: string) => `Schéma de ${base}`,
    descripcion:
      "Lecture seule : tables, colonnes, clés et relations. Aucune donnée de vos tables n'est lue.",
    cargando: 'Lecture du schéma…',
    error: 'Impossible de lire le schéma de la base.',
    reintentar: 'Réessayer',
    buscar: 'Rechercher une table',
    tablas: (n: number) => plural(n, 'table', 'tables'),
    vista: 'vue',
    truncado: (n: number) =>
      `La liste a été limitée à ${n} tables : la base en contient davantage.`,
    sinResultados: 'Aucune table ne correspond à la recherche.',
    elegir: 'Choisissez une table dans la liste pour voir ses colonnes, ses clés et ses relations.',
    columnas: 'Colonnes',
    indices: 'Index',
    sinIndices: "Cette table n'a aucun index.",
    relaciones: 'Relations',
    sinRelaciones: "Cette table n'a pas de relation avec d'autres.",
    salientes: 'Référence',
    entrantes: 'Est référencée par',
    alBorrar: 'À la suppression :',
    alActualizar: 'À la mise à jour :',
    irA: (tabla: string) => `Aller à la table ${tabla}`,
    col: { nombre: 'Colonne', tipo: 'Type', nulo: 'Nullable', defecto: 'Par défaut', clave: 'Clé' },
    si: 'Oui',
    no: 'Non',
    pk: 'PK',
    unico: 'unique',
    vacioTitulo: "Cette base n'a aucune table",
    vacioTexto:
      'Lorsque vous créerez des tables (par exemple avec les migrations de votre projet), elles apparaîtront ici.',
    volverAlDiagrama: 'Retour au diagramme',
  },
  diagramaBd: {
    boton: 'Voir le diagramme',
    titulo: (base: string) => `Diagramme de ${base}`,
    descripcion:
      'Lecture seule : tables, clés et relations dessinées, avec zoom et glisser. Aucune donnée de vos tables n’est lue.',
    ayuda:
      'Faites glisser l’arrière-plan pour vous déplacer et utilisez la molette pour zoomer ou dézoomer. Cliquez sur une table pour mettre ses relations en évidence.',
    calculando: 'Calcul du diagramme…',
    error: 'Le diagramme de la base n’a pas pu être dessiné.',
    recortado: (mostradas: number, total: number) =>
      `${mostradas} tables sur ${total} affichées : les plus proches de celle choisie. Choisissez une autre table pour la voir avec ses relations.`,
    fueraDeVista: (n: number) => `Relations avec des tables hors de la vue : ${n}`,
    enfocar: 'Table au centre',
    buscar: 'Rechercher une table…',
    acercar: 'Zoom avant',
    alejar: 'Zoom arrière',
    ajustar: 'Ajuster à la fenêtre',
    lienzo: 'Diagramme des tables de la base et de leurs relations',
    tabla: (nombre: string, columnas: number) => `Table ${nombre} (${columnas} colonnes)`,
    otrasColumnas: (n: number) => `Autres colonnes : ${n}`,
    fk: 'FK',
    leyenda:
      "PK : clé primaire. FK : clé étrangère. Chaque ligne relie un champ au champ visé ; 1:N signifie qu'une ligne de la table cible peut avoir plusieurs lignes liées, et 1:1 une seule.",
    esquema: 'Schéma',
    todosEsquemas: 'Tous les schémas',
    exportarSvg: 'Exporter en SVG',
    exportarPng: 'Exporter en PNG',
    exportado: 'Diagramme enregistré.',
    errorExportar: 'Le diagramme n’a pas pu être exporté.',
    topeAlcanzado: (n: number) =>
      `La limite de ${n} tables lues a été atteinte : la base en contient davantage et elles n’apparaissent pas dans le diagramme.`,
  },
  tarjetaProyecto: {
    detalles: 'Détails',
    compartir: 'Partager',
  },
  clienteHttpUi: {
    regionIdioma: 'Langue par pays (Accept-Language)',
    regionPlaceholder: 'Choisir un pays…',
    respuesta: 'Réponse',
  },
  guiaVideo: {
    noDisponible: 'Cette vidéo n’est pas disponible dans cette version.',
  },
  avisoPlegable: {
    verDetalles: 'Afficher les détails',
    ocultarDetalles: 'Masquer les détails',
    tunelesRapidos: 'Fonctionnement des tunnels rapides',
    seguridadBuzones: 'Remarques sur les capteurs et la sécurité',
    sinProveedores: 'Aucun fournisseur SMTP distant pour le moment',
  },
  actualizaciones: {
    titulo: 'Mises à jour',
    dialogoTitulo: 'Une nouvelle version de WolfCore Dev est disponible',
    versiones: (actual: string, nueva: string) =>
      `Version installée : ${actual}. Nouvelle version : ${nueva}.`,
    notas: 'Nouveautés',
    smartscreen:
      "Windows peut afficher un avertissement SmartScreen car WolfCore Dev n'est pas encore signé avec un certificat de signature de code. Le téléchargement est vérifié avec une empreinte (sha512) avant l'installation.",
    respaldoSinBases:
      "Avant l'installation, une sauvegarde de vos réglages est enregistrée. Elle n'inclut ni les bases de données ni les mots de passe : faites votre propre sauvegarde des bases si nécessaire. Rien n'est installé sans votre confirmation.",
    masTarde: 'Plus tard',
    omitir: 'Ignorer cette version',
    actualizarAhora: 'Mettre à jour maintenant',
    instalar: 'Installer et redémarrer',
    descargando: (porcentaje: number) => `Téléchargement… ${porcentaje} %`,
    lista:
      "La mise à jour est téléchargée et vérifiée. À l'installation, WolfCore Dev se ferme, s'installe sans assistant (Windows peut demander l'autorisation d'administrateur) puis se rouvre tout seul.",
    ajustes: {
      sinClave:
        "Les mises à jour sont désactivées : cette version n'a pas de clé de publication configurée et ne peut donc pas vérifier l'authenticité d'une nouvelle version. Vous pouvez consulter les versions publiées sur GitHub et les installer à la main.",
      abrirPagina: 'Ouvrir la page des versions',
      reportar: 'Signaler un problème ou demander une fonctionnalité',
      descripcion:
        "WolfCore Dev ne cherche de nouvelles versions que parmi celles publiées officiellement sur GitHub et n'en installe jamais sans votre confirmation.",
      buscarAlAbrir: 'Rechercher les mises à jour au démarrage',
      buscarAhora: 'Rechercher maintenant',
      alDia: 'WolfCore Dev est à jour.',
      ultima: (fecha: string) => `Dernière vérification : ${fecha}`,
      nunca: "Aucune vérification n'a encore été faite.",
      omitida: (version: string) => `Version ignorée : ${version}`,
      volverAvisar: 'Prévenir à nouveau',
    },
  },
  ayuda: {
    descripcion:
      'Le manuel de WolfCore Dev, avec recherche. Appuyez sur F1 sur n’importe quel écran pour ouvrir son chapitre.',
    buscar: 'Cherchez dans le manuel… (p. ex. « changer le port », « créer une base »)',
    capitulos: 'Chapitres',
    resultados: (n: number) => (n === 1 ? '1 résultat' : `${n} résultats`),
    sinResultados: (q: string) =>
      `Aucun résultat pour « ${q} » dans le manuel. Essayez d’autres mots ou demandez à Zen-Pas.`,
    preguntarLobo: 'Demander à Zen-Pas',
    soloEspanol: 'Pour l’instant, le manuel n’est disponible qu’en espagnol.',
    exportar: {
      boton: 'Exporter',
      capituloPdf: 'Ce chapitre en PDF',
      capituloWord: 'Ce chapitre en Word (.docx)',
      completoPdf: 'Manuel complet en PDF',
      completoWord: 'Manuel complet en Word (.docx)',
      preparando: 'Préparation du document…',
      hecho: 'Document enregistré',
    },
    masEnManual: 'Plus dans le manuel →',
    capituloNoExiste: 'Ce chapitre n’existe pas. Choisissez-en un dans la liste.',
    grupoManual: 'Manuel',
  },
  selectorModelo: {
    vision: 'vision',
    grupoCombos: 'Combos (plusieurs fournisseurs avec secours)',
    comboEtiqueta: 'Combo',
    etiqueta: 'Modèle',
    automatico: 'Automatique (premier modèle local disponible)',
    grupoLocal: 'Sur cet ordinateur',
    grupoNube: "Cloud (la question quitte l'ordinateur)",
    nubeEtiqueta: 'Cloud',
    local: 'local',
    nube: 'cloud',
    usando: 'Utilisation : {modelo} ({donde})',
    ollamaApagado: "Ollama n'est pas démarré.",
    encender: 'Le démarrer ? (IA › Local)',
    sinModelos: "Aucun modèle local n'est installé.",
    instalar: 'En installer un ? (IA › Local)',
    buscar: 'Chercher à nouveau',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev gère votre environnement de développement local sous Windows : services, sites .test en HTTPS, bases de données, tunnels, outils et IA, le tout dans une seule application.',
    licenciaPrograma: 'WolfCore Dev est distribué sous licence MIT.',
    notasTitulo: (v: string) => `Nouveautés de la version ${v}`,
    sinNotas: "Cette version n'a pas de notes.",
    anteriores: 'Versions précédentes',
    creditosTitulo: 'Crédits et licences tierces',
    creditosTexto:
      "WolfCore Dev s'appuie sur des logiciels libres. Cette liste est générée à partir des dépendances de production livrées avec l'application, avec la licence de chacune.",
    verLicencias: (n: number) => `Voir les ${n} dépendances`,
    ocultarLicencias: 'Masquer la liste',
    buscarLicencia: 'Chercher une dépendance…',
    sinCoincidencias: 'Aucune correspondance.',
    abrirManual: 'Ouvrir le manuel',
    abrirRepositorio: 'Dépôt et versions',
  },
  capacidadesModelo: {
    aria: 'Capacités du modèle',
    detalle: 'Famille, taille, quantification et contexte selon Ollama',
    segunOllama: 'Selon Ollama.',
    estimada: "Estimé d'après le nom du modèle : Ollama ne le confirme pas.",
    contexto: (n: string) => `${n} de contexte`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre} : ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Vision',
      audio: 'Audio',
      herramientas: 'Outils',
      codigo: 'Code',
      razonamiento: 'Raisonnement',
      embeddings: 'Embeddings',
      contextoLargo: 'Contexte long',
    },
    descripciones: {
      vision: 'comprend les images',
      audio: "comprend l'audio",
      herramientas: 'peut appeler des outils (fonctions) de votre application',
      codigo: 'conçu pour programmer et compléter du code',
      razonamiento: 'raisonne étape par étape avant de répondre',
      embeddings: 'convertit le texte en vecteurs pour la recherche ; pas fait pour discuter',
      contextoLargo: 'accepte de longs textes en une fois',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Tokens par jour et par fournisseur' : 'Coût estimé par jour et par fournisseur',
    metrica: 'Afficher',
    tokens: 'Tokens',
    coste: 'Coût',
    unidadTokens: 'tokens',
    dias90: '90 jours',
    totalPeriodo: (tokens: string, coste: string) =>
      `Sur la période : ${tokens} · ${coste} estimés`,
    otros: 'Autres',
    sinUso: 'Aucune requête ce jour-là',
    solicitudes: (n: number) => (n === 1 ? '1 requête' : `${n} requêtes`),
    vacioTitulo: 'Aucune utilisation sur cette période',
    cargando: "Chargement de l'historique d'utilisation…",
  },
  panelDisco: {
    limpiezaCompleta: "Plus d'options de nettoyage",
    buscando: 'Recherche de ce qui peut être nettoyé…',
    nada: 'Rien de sûr à nettoyer pour l’instant.',
    recientes:
      'Les fichiers temporaires de moins de 24 heures et ce qui est en cours d’utilisation ne sont pas touchés.',
    limpiarX: (x: string) => `Nettoyer ${x}`,
    todoEnUso:
      'Rien n’a été libéré : les fichiers sont utilisés. Fermez ces programmes et réessayez.',
    soloPapelera: 'Tout est allé à la corbeille : l’espace revient quand vous la videz.',
    ahoraLibres: (x: string) => `Il y a maintenant ${x} de libre.`,
    usados: (u: string, t: string) => `${u} utilisés sur ${t}`,
  },
  chat: {
    pestana: 'Chat',
    lista: 'Conversations',
    nueva: 'Nouvelle conversation',
    listaVacia: 'Il n’y a pas encore de conversation. Écrivez votre premier message.',
    sinTitulo: 'Conversation sans titre',
    renombrar: 'Renommer',
    renombrarTitulo: 'Nom de la conversation',
    borrar: 'Supprimer',
    borrarTitulo: 'Supprimer cette conversation ?',
    borrarTexto: '« {titulo} » sera supprimée de cet ordinateur. Cette action est irréversible.',
    borrarTodo: 'Tout supprimer',
    borrarTodoTitulo: 'Supprimer tout l’historique du Chat ?',
    borrarTodoTexto:
      'Toutes les conversations seront supprimées de cet ordinateur. Cette action est irréversible.',
    cancelar: 'Annuler',
    cerrar: 'Fermer',
    exportar: 'Exporter en .md',
    exportado: 'Conversation exportée.',
    exportadoEl: 'Exportée depuis WolfCore Dev le',
    con: 'avec',
    usted: 'Vous',
    modelo: 'Modèle',
    sinAcceso:
      'Ce chat ne voit ni votre programme, ni vos projets, ni vos fichiers : seulement ce que vous saisissez, collez ou joignez ici. Il peut créer des fichiers et des documents, et préparer des rappels ou des notes que vous confirmez.',
    vacioTitulo: 'Parlez de ce que vous voulez',
    vacioTexto:
      'Choisissez un modèle ci-dessus et écrivez votre message. Vous pouvez coller du texte ou joindre un document (PDF, Word, Excel, texte ou code) et, avec un modèle de vision, une image.',
    sug1: 'Explique-moi un concept avec un exemple simple',
    sug2: 'Aide-moi à rédiger un e-mail formel',
    sug3: 'Relis et améliore ce texte :',
    sug4: 'Donne-moi des idées pour un petit projet',
    escribir: 'Écrivez votre message…',
    enviar: 'Envoyer',
    detener: 'Arrêter',
    reintentar: 'Réessayer',
    copiar: 'Copier',
    copiado: 'Copié',
    copiarCodigo: 'Copier le code',
    codigo: 'code',
    atajo: 'Entrée envoie · Maj+Entrée saute une ligne',
    pensando: 'Réflexion…',
    razonamiento: 'Raisonnement du modèle',
    incompleta: 'La réponse s’est arrêtée avant la fin.',
    cortada: 'La réponse a été coupée par la limite de longueur du fournisseur.',
    respondioRespaldo: 'Le secours du combo a répondu.',
    enEsteEquipo: 'Sur cet ordinateur',
    saleDelEquipo: 'Cloud : le texte quitte l’ordinateur',
    adjuntar: 'Joindre une image',
    sinVision:
      'Ce modèle n’accepte pas les images. Choisissez-en un avec vision (étiquette « vision ») pour en joindre.',
    imagenTipo: 'Seules les images PNG, JPEG, WebP ou GIF sont acceptées.',
    imagenTamano: 'L’image dépasse {mb} Mo.',
    imagenMaximo: 'Jusqu’à {n} images sont acceptées par message.',
    imagenesMax: 'Jusqu’à {n} images de {mb} (PNG, JPEG, WebP ou GIF).',
    imagenesEnviadas: 'Images envoyées : {n} (non conservées dans l’historique).',
    quitarImagen: 'Retirer l’image',
    secretosTitulo: 'Votre message semble contenir des clés ou des secrets',
    secretosTexto:
      'Ce qui quitte votre ordinateur ne peut pas être repris. Vous pouvez le retirer du message avant l’envoi ou l’envoyer tel quel en connaissance de cause.',
    secretosNota:
      'Il peut s’agir d’un faux positif (par exemple, un long identifiant). L’historique ne conserve jamais de clés : elles sont masquées à l’enregistrement.',
    secretoClave: 'Clé ou jeton',
    secretoRotulado: 'Mot de passe ou valeur secrète',
    secretoPrivada: 'Clé privée',
    secretoOpaca: 'Longue chaîne suspecte',
    secretoLargo: '{n} caractères',
    quitarYEnviar: 'Retirer et envoyer',
    enviarAsi: 'Envoyer tel quel',
    nubeTitulo: 'Ce message quittera votre ordinateur',
    nubeTexto:
      'Ce que vous écrivez dans ce chat (et les images) sera envoyé par internet à {proveedores}. Le fournisseur peut le conserver et l’utilisation peut être payante selon votre offre. Si vous ne le souhaitez pas, choisissez un modèle local.',
    nubeNota:
      'La question n’est posée qu’une fois par fournisseur. Vous pouvez révoquer l’avertissement à tout moment.',
    nubeAceptar: 'Compris, continuer',
    nubeRevocar: 'Révoquer l’avertissement cloud',
  },
  grabadora: {
    vista: {
      titulo: 'Enregistrement terminé',
      recuperada: 'Cet enregistrement provient d’une session précédente fermée avant la fin.',
      topeDuracion: 'Arrêté à la durée maximale.',
      topeTamano: 'Arrêté à la taille maximale.',
      cortadaPorError: 'Interrompu par une erreur ; ce qui avait été enregistré a été conservé.',
      reproductor: 'Lecteur de l’enregistrement',
      sinVideo: 'Impossible de charger la vidéo.',
      duracion: 'Durée',
      tamano: 'Taille',
      formato: 'Format',
      guardadaEn: 'Sauvegardé dans',
      rutaCopiada: 'Chemin copié.',
      errorAccion:
        'Impossible de terminer. Si vous sauvegardiez, choisissez un autre nom ou dossier et vérifiez l’espace libre.',
      confirmarDescartar:
        'Supprimer l’enregistrement ? Il est effacé et ne peut pas être récupéré.',
      descartarSi: 'Oui, supprimer',
      no: 'Non',
      guardar: 'Enregistrer sous…',
      copiarRuta: 'Copier le chemin',
      abrirCarpeta: 'Ouvrir le dossier',
      descartar: 'Supprimer',
      cerrar: 'Fermer',
      formatoNota:
        'WebM s’ouvre dans les navigateurs et dans VLC. Convertir en MP4 nécessite ffmpeg, qui n’est pas encore dans le catalogue de WolfCore Dev.',
    },
    titulo: 'Enregistrement de l’écran',
    empiezaEn: 'Début dans',
    enPausa: 'En pause',
    grabando: 'Enregistrement',
    guardando: 'Sauvegarde…',
    preparando: 'Préparation…',
    pausar: 'Pause',
    reanudar: 'Reprendre',
    detener: 'Arrêter',
    cancelar: 'Annuler',
    atajo: 'Raccourci pour arrêter',
    atajoOcupado: 'Un autre programme utilise le raccourci : utilisez Arrêter',
    cercaDuracion: 'Proche de la durée maximale',
    cercaTamano: 'Proche de la taille maximale',
    audioSistema: 'Audio du système',
    microfono: 'Microphone',
    pantalla: 'Écran',
    ventana: 'Fenêtre',
    area: 'Zone',
  },
  iaUso: {
    titulo: "Historique d'utilisation de l'IA",
    descripcion:
      'Chaque requête que WolfCore Dev envoie à un modèle : Zen-Pas, Chat, Telegram, tests et messages de commit.',
    privacidad:
      "Conservé uniquement sur cet ordinateur ; il n'inclut jamais le texte de vos questions ni des réponses, ni de clés. Rien ne sort d'ici.",
    periodo: 'Période',
    dias7: '7 jours',
    dias30: '30 jours',
    origen: 'Origine',
    origenTodos: 'Toutes les origines',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Chat',
    origenTelegram: 'Telegram',
    origenCombo: 'Test de combo',
    origenPrueba: 'Test de fournisseur',
    origenCommit: 'Message de commit',
    actualizar: 'Actualiser',
    exportar: 'Exporter en CSV',
    borrar: "Effacer l'historique",
    solicitudes: 'Requêtes',
    conError: 'Avec erreur : {n}',
    tokens: 'Tokens',
    tokensEntrada: 'Entrée',
    tokensSalida: 'Sortie',
    tokensEstimados: 'Estimés (≈ 4 caractères par token) pour {n} requêtes',
    coste: 'Coût',
    costeEstimado: 'estimé',
    sinPrecioN: 'Sans prix dans la table : {n} (non comptées)',
    duracion: 'Durée moyenne',
    vacio: "Il n'y a pas encore de requêtes sur cette période.",
    graficaTitulo: 'Tokens par jour',
    graficaAria: "Graphique des tokens d'entrée et de sortie par jour",
    graficaDia: '{dia} : {solicitudes} requêtes, {entrada} en entrée et {salida} en sortie',
    tablaTitulo: 'Par fournisseur et modèle',
    colProveedor: 'Fournisseur',
    colModelo: 'Modèle',
    colSolicitudes: 'Requêtes',
    colErrores: 'Erreurs',
    colEntrada: 'Entrée',
    colSalida: 'Sortie',
    colCoste: 'Coût estimé',
    local: 'local',
    sinPrecio: 'sans prix',
    notaPrecios:
      "Le coût est une estimation à partir d'une table de prix intégrée à l'application (date : {fecha}), en dollars par million de tokens. Les prix peuvent varier et votre compte peut avoir d'autres tarifs : ce n'est pas une facture. Les modèles locaux coûtent 0.",
    retencion: 'Conservé {dias} jours ; le plus ancien est supprimé automatiquement.',
    borrarTitulo: "Effacer l'historique d'utilisation de l'IA ?",
    borrarTexto: 'Toutes les requêtes enregistrées sont supprimées. Cette action est irréversible.',
    borrarConfirmar: "Effacer l'historique",
    borrado: 'Historique effacé',
    exportado: 'Fichier CSV enregistré',
    errorLeer: "Impossible de lire l'historique d'utilisation de l'IA",
  },
  multimedia: {
    pestana: 'Voix',
    adjuntar: 'Joindre une image',
    sinVision:
      'Ce modèle n’accepte pas les images : choisissez-en un avec vision (étiquette « vision »).',
    imagenesSinVision:
      'Le modèle choisi n’accepte pas les images : choisissez-en un avec vision ou retirez-les pour poser la question.',
    imagenTipo: 'Ce fichier n’est pas une image PNG, JPEG, WebP ou GIF.',
    imagenTamano: 'L’image dépasse {mb} Mo.',
    imagenMaximo: 'Jusqu’à {n} images par message.',
    imagenPixeles: 'L’image a trop de pixels (plus de {mp} mégapixels).',
    quitarImagen: 'Retirer l’image',
    imagenAdjunta: 'Image jointe',
    preguntaImagen: 'Que montre cette image et que signifie-t-elle dans WolfCore Dev ?',
    dictar: 'Dicter au micro',
    dictadoParar: 'Arrêter et transcrire',
    dictadoCancelar: 'Annuler la dictée',
    grabando: 'Enregistrement',
    transcribiendo: 'Transcription…',
    muyCorto: 'L’enregistrement est trop court.',
    sinMicrofono:
      'Impossible d’utiliser le micro. Vérifiez qu’il est branché et que Windows autorise les applications de bureau à l’utiliser.',
    configurarVoz: 'Configurer dans IA › Voix',
    motivos: {
      desactivado: 'La dictée vocale est désactivée dans IA › Voix.',
      sinMotor:
        'Le programme de transcription locale manque : installez-le dans Outils › Voix en texte ou choisissez un fournisseur dans IA › Voix.',
      sinModeloLocal:
        'Un modèle de transcription manque : installez-le dans Outils › Voix en texte.',
      sinProveedor: 'Choisissez dans IA › Voix le fournisseur qui transcrit.',
      proveedorSinAudio: 'Le fournisseur choisi ne propose pas la transcription audio.',
      sinModelo: 'Indiquez dans IA › Voix le modèle de transcription du fournisseur.',
      sinClave: 'Le fournisseur choisi n’a pas de clé enregistrée : ajoutez-la dans IA › Cloud.',
      nubeSinAceptar:
        'Acceptez dans IA › Voix que l’audio quitte votre ordinateur vers ce fournisseur.',
      desconocido: 'Impossible de vérifier la dictée vocale.',
    },
    leer: 'Lire à voix haute',
    pausar: 'Pause',
    seguir: 'Reprendre',
    parar: 'Arrêter',
    bloqueCodigo: 'Bloc de code',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'un chemin', clave: 'une clé' },
    ajustes: {
      titulo: 'Voix',
      intro:
        'Dictez vos questions à Zen-Pas et au Chat, et écoutez les réponses. L’audio n’est jamais enregistré.',
      dictadoTitulo: 'Dictée vocale',
      dictadoIntro:
        'Comment ce que vous dites au micro devient du texte (y compris les notes vocales du bot Telegram).',
      viaLocal: 'Sur cet ordinateur',
      viaProveedor: 'Avec un fournisseur',
      viaNinguna: 'Désactivée',
      localExplica: 'whisper.cpp transcrit sur votre ordinateur : l’audio ne le quitte pas.',
      faltaMotor:
        'Le programme de transcription (whisper.cpp) manque. Il s’installe, avec son empreinte officielle, dans Outils › Voix en texte.',
      faltaModelo:
        'Un modèle de transcription manque. Installez-en un dans Outils › Voix en texte.',
      abrirVozATexto: 'Ouvrir Voix en texte',
      modeloLocal: 'Modèle',
      automatico: 'Automatique (le meilleur installé)',
      proveedorExplica:
        'Un fournisseur d’IA › Cloud qui transcrit l’audio (OpenAI, Groq ou un autre compatible). Si son adresse n’est pas sur cet ordinateur, l’audio le quitte.',
      sinProveedores:
        'Aucun fournisseur ne transcrit l’audio. Ajoutez-en un de type OpenAI ou compatible (par exemple Groq) dans IA › Cloud.',
      proveedor: 'Fournisseur',
      modelo: 'Modèle de transcription',
      modeloEjemplo: 'ex. : whisper-1',
      nube: 'cloud',
      enEsteEquipo: 'sur cet ordinateur',
      avisoNube:
        'Avec {proveedor}, l’audio que vous dictez et les notes vocales du bot Telegram quittent votre ordinateur vers ce service.',
      aceptoNube: 'Je comprends que l’audio quitte mon ordinateur',
      coste:
        'Si le fournisseur facture la transcription, chaque dictée apparaît dans IA › Utilisation comme « sans prix » : le tableau de l’app n’a pas de prix par minute d’audio.',
      idioma: 'Langue de la dictée',
      idiomaApp: 'Langue de l’app ({idioma})',
      idiomaAuto: 'La détecter',
      listo: 'Prêt à dicter avec {quien}.',
      guardar: 'Enregistrer',
      guardado: 'Réglages de voix enregistrés',
      sinGuardar: 'Des modifications ne sont pas enregistrées.',
      lecturaTitulo: 'Lecture à voix haute',
      lecturaIntroNatural:
        'Les réponses sont lues avec des voix naturelles ou du système, hors ligne. Les blocs de code ne sont pas lus.',
      lecturaIntro:
        'Les réponses sont lues avec les voix de Windows, hors ligne. Les blocs de code ne sont pas lus.',
      lecturaAuto: 'Lire les réponses automatiquement (Zen-Pas et Chat)',
      voz: 'Voix',
      vocesNaturales: 'Voix naturelles',
      vocesSistema: 'Voix du système',
      descargarNaturales: 'Télécharger des voix naturelles',
      naturalesAyuda:
        'Les voix naturelles sont générées sur cet ordinateur et sonnent bien mieux que celles du système. Sans voix installée, la voix du système est utilisée.',
      vozAutomatica: 'Automatique (langue de l’app)',
      probar: 'Essayer la voix',
      muestra: 'Bonjour, je suis Zen-Pas. Voici comment sonneront les réponses.',
      sinVoces:
        'Windows n’a pas de voix pour cette langue : la voix par défaut sera utilisée. Vous pouvez en ajouter dans Paramètres › Heure et langue › Voix.',
      sinSintesis: 'Cet ordinateur ne propose pas de synthèse vocale.',
      comoTranscribe: 'Mode de transcription',
      agregarProveedor: 'Ajouter un fournisseur',
      guardarSinProveedor: 'Ajoutez un fournisseur pour pouvoir enregistrer.',
      guardarSinModelo: 'Saisissez le nom du modèle pour pouvoir enregistrer.',
      guardarSinAviso:
        'Cochez que vous comprenez que l’audio quitte votre ordinateur pour pouvoir enregistrer.',
      agregarAyudaDictado:
        'OpenAI et Groq transcrivent avec Whisper : dans « Ajouter un fournisseur », choisissez OpenAI, ou « Compatible » avec le modèle Groq.',
      sinAudioEtiqueta: 'ne transcrit pas l’audio',
      sinAudioNota: 'Ne transcrivent pas l’audio : {nombres}.',
      nubeLecturaTitulo: 'Voix d’un fournisseur (facultatif)',
      modeloVoz: 'Modèle de voix',
      modeloVozEjemplo: 'ex. : gpt-4o-mini-tts',
      vozNube: 'Voix du fournisseur',
      vozNubeEjemplo: 'ex. : alloy',
      sinVozEtiqueta: 'sans voix',
      sinVozNota: 'N’offrent pas de voix : {nombres}.',
      avisoNubeLectura:
        'Avec {proveedor}, le texte des réponses lues à voix haute quitte votre ordinateur vers ce service : celles de Zen-Pas et du Chat, même quand un modèle local les écrit, y compris ce qu’elles reprennent des documents joints. Les chemins et tout ce qui ressemble à une clé ne sont pas envoyés.',
      aceptoNubeLectura: 'Je comprends que le texte quitte mon ordinateur',
      costeLectura:
        'Si le fournisseur facture les voix, chaque lecture est notée dans IA › Utilisation.',
      guardarVozNube: 'Enregistrer la voix du fournisseur',
      quitarVozNube: 'Retirer la voix du fournisseur',
      vozNubeGuardada: 'Voix du fournisseur enregistrée',
      vozNubeQuitada:
        'La voix du fournisseur a été retirée : les réponses sont lues sur cet ordinateur.',
      vocesNube: 'Voix d’un fournisseur',
      listoLectura: 'Prête à lire avec {quien}.',
      motivosLectura: {
        sinConfigurar: 'Pas de voix de fournisseur : les réponses sont lues sur cet ordinateur.',
        sinProveedor: 'Le fournisseur choisi n’existe plus.',
        proveedorSinVoz: 'Le fournisseur choisi n’offre pas de voix.',
        sinModelo: 'Indiquez le modèle de voix du fournisseur.',
        sinVoz: 'Indiquez la voix du fournisseur.',
        sinClave: 'Le fournisseur choisi n’a pas de clé enregistrée : ajoutez-la dans IA › Cloud.',
        nubeSinAceptar: 'Acceptez que le texte quitte votre ordinateur vers ce fournisseur.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Faites glisser le fond pour vous déplacer et utilisez la molette pour zoomer. Cliquez sur une table (ou cherchez-la) pour la centrer, mettre en évidence ses relations et voir ses détails à droite.',
    cerrar: 'Fermer le panneau',
    clavePrimaria: 'Clé primaire',
    claveForanea: (destino: string) => `Clé étrangère vers ${destino}`,
    admiteNulo: 'accepte NULL',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `par défaut ${valor}`,
    referenciaA: 'Fait référence à…',
    laReferencian: 'Référencée par…',
    ninguna: 'Aucune.',
    verEnEsquema: 'Voir dans le schéma',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman n’a pas de machine',
    sinMaquina:
      'Sous Windows, Podman exécute les conteneurs dans une machine virtuelle légère (WSL 2). Cet ordinateur n’en a pas encore ; c’est pourquoi Podman ne répond pas.',
    avisoCrear:
      'L’image officielle de la machine Podman est téléchargée (environ 1 Go) puis créée avec WSL 2. Si WSL n’est pas installé, Podman tentera de l’installer et Windows peut demander des droits d’administrateur ou un redémarrage.',
    crear: 'Créer et démarrer la machine Podman',
    confirmarCrearTitulo: 'Créer la machine Podman ?',
    confirmarCrear:
      '« podman machine init --now » sera exécuté avec la configuration par défaut de Podman. Cela peut prendre plusieurs minutes et peut être annulé.',
    apagadaTitulo: (nombre: string) => `La machine Podman « ${nombre} » est arrêtée`,
    apagada: 'Tant qu’elle est arrêtée, Podman ne peut ni lister ni exécuter de conteneurs.',
    encender: 'Démarrer la machine',
    encendida: 'Machine démarrée',
    apagar: 'Arrêter la machine',
    confirmarApagarTitulo: 'Arrêter la machine Podman ?',
    confirmarApagar: (nombre: string) =>
      `La machine « ${nombre} » sera arrêtée, ainsi que tous les conteneurs qui y tournent.`,
    encendidaSinRespuesta:
      'La machine est démarrée, mais Podman ne répond pas encore. Attendez quelques secondes puis cliquez sur « Actualiser ».',
    desconocidoTitulo: 'Impossible de lire l’état de la machine Podman',
    desconocido:
      'Podman n’a pas répondu à « podman machine list ». Vérifiez son installation et réessayez.',
    reintentar: 'Réessayer',
    cancelar: 'Annuler',
    paciencia:
      'La première fois, environ 1 Go est téléchargé : cela peut prendre plusieurs minutes.',
    operacion: {
      crear: 'Création de la machine Podman…',
      encender: 'Démarrage de la machine Podman…',
      apagar: 'Arrêt de la machine Podman…',
    },
    hecho: {
      crear: 'Machine Podman créée et démarrée.',
      encender: 'Machine Podman démarrée.',
      apagar: 'Machine Podman arrêtée.',
    },
    cpus: (n: number) => `${n} CPU`,
    memoria: (gb: number) => `${gb} Go de mémoire`,
    disco: (gb: number) => `${gb} Go de disque`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe : pour charger PHP comme module d’Apache. WolfCore Dev utilise PHP en FastCGI (php-cgi) : en cas de doute, installez la NTS. Les deux vont dans le même dossier : en installer une remplace l’autre.',
        nts: 'Non Thread Safe : celle qu’utilise WolfCore Dev (FastCGI avec php-cgi). Les deux vont dans le même dossier : en installer une remplace l’autre.',
      },
    },
    notas: {
      php74:
        'PHP 7.4 ne reçoit plus de correctifs de sécurité depuis le 28-11-2022. Il nécessite Visual C++ 2015–2022 64 bits (VC15) installé sous Windows. Utilisez-le seulement pour maintenir un ancien projet sur cet ordinateur.',
    },
    mostrar: 'Afficher les anciennes versions',
    aviso:
      'Les versions sans support sont aussi affichées : elles ne reçoivent plus de correctifs de sécurité. Utilisez-les uniquement pour tester ou maintenir un projet qui en a besoin, jamais sur quelque chose d’exposé.',
  },
  insigniaCalidad: {
    baja: 'Qualité basse',
    media: 'Qualité moyenne',
    alta: 'Qualité haute',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Domaine public',
      'no-card': 'sans fiche publiée',
      'see-card': 'voir la fiche de la voix',
      'all-rights-reserved': 'Tous droits réservés',
    },
    retirada: 'retirée du catalogue',
    noComercial: 'usage non commercial uniquement',
    niveles: {
      natural: 'Naturelle',
      alta: 'Élevée',
      media: 'Moyenne',
      basica: 'Basique',
    },
    generos: {
      f: 'Voix féminine',
      m: 'Voix masculine',
    },
    licencia: 'Licence : {licencia}',
    kokoroTitulo: 'Voix Kokoro',
    masNatural: 'Les plus naturelles',
    kokoroNombre: 'Pack de voix Kokoro',
    kokoroDetalle: '{n} voix en {idiomas}. Un seul téléchargement pour toutes.',
    vocesIncluidas: 'Voix incluses',
    piperTitulo: 'Voix Piper',
    piperAyuda:
      'Un téléchargement par voix. L’étiquette de couleur indique la qualité : vert haute, orange moyenne et rouge basse.',
    filtroIdioma: 'Langue des voix',
    todos: 'Toutes les langues',
  },
  exploradorIa: {
    nube: {
      gratis: 'Gratuit',
      creditos: 'Avec crédits',
      pago: 'Payant',
      urlBase: 'Adresse',
      modelo: 'Modèle',
      crearClave: 'Créer la clé',
      cuenta: 'Remplacez ID_DE_CUENTA dans l’adresse par l’identifiant de votre compte Cloudflare.',
      verificado: (fecha: string) =>
        `Adresse vérifiée dans sa documentation officielle le ${fecha}.`,
      limites: {
        gemini:
          'Offre gratuite dans AI Studio, sans carte, avec des limites par minute et par jour qui varient selon le modèle.',
        groq: 'Offre gratuite avec des limites par minute et par jour pour chaque modèle ; consultez celles en vigueur dans votre console.',
        openrouter:
          'Modèles gratuits (« openrouter/free » en choisit un pour vous) : 20 requêtes par minute et 50 par jour (1000 par jour si vous achetez au moins 10 crédits).',
        mistral:
          'Son API n’a plus d’usage gratuit : la clé ne répond qu’avec des crédits prépayés ou une offre Pro ou Team.',
        cerebras:
          '5 USD de crédits d’essai qui expirent au bout de 30 jours ; il faut d’abord ajouter un moyen de paiement vérifié.',
        huggingface:
          'Paiement à l’usage : les comptes gratuits achètent des crédits ; les comptes PRO et d’équipe incluent 2 USD par mois.',
        cloudflare:
          '10 000 neurones gratuits par jour (réinitialisés à 00:00 UTC) ; certains modèles exigent un moyen de paiement.',
        nvidia:
          'Accès gratuit pour les essais et les prototypes avec le programme développeurs de NVIDIA ; consultez les limites en vigueur sur build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Votre ordinateur',
      libre: 'Libre pour les modèles',
      discoModelos: 'Disque des modèles',
      discoLibre: '{libre} libres',
      queSignifica: 'Ce que signifie chaque étiquette',
      significados: {
        conversar:
          'Modèles avec lesquels on peut dialoguer : poser des questions, rédiger, résumer ou traduire.',
        codigo: 'Entraînés pour programmer : ils écrivent, expliquent et corrigent du code.',
        vision:
          'En plus du texte, ils comprennent les images : photos, captures d’écran ou documents numérisés.',
        herramientas:
          'Ils peuvent appeler des fonctions ou des programmes (chercher, lire des fichiers…) ; les agents en ont besoin.',
        razonamiento:
          'Ils réfléchissent pas à pas avant de répondre : plus lents, mais plus justes sur les problèmes difficiles.',
        embeddings:
          'Ils ne dialoguent pas : ils transforment le texte en nombres pour chercher par sens (recherche sémantique, RAG).',
      },
      recomendados: 'Recommandé pour votre ordinateur',
      recomendadosAyuda:
        'Ils tiennent largement dans la mémoire de votre ordinateur : ils seront fluides. Un de chaque type.',
      campoOllama: 'Nom du modèle',
      placeholderOllama: 'Saisissez un nom, par exemple llama3.2:3b',
      campoLmStudio: 'Rechercher sur Hugging Face',
      placeholderLmStudio: 'Par exemple qwen3 ou gemma',
      autores: 'Auteurs (séparés par des virgules)',
      ordenar: 'Trier par',
      orden: {
        popularidad: 'Popularité',
        tamano: 'Taille',
      },
      filtrar: 'Filtrer les modèles',
      filtros: {
        conversar: 'Pour discuter',
        codigo: 'Code',
        vision: 'Vision',
        herramientas: 'Outils',
        razonamiento: 'Raisonnement',
        embeddings: 'Embeddings',
        cabe: 'Tient sur mon ordinateur',
      },
      veredicto: {
        fluido: 'Fluide',
        lento: 'Fonctionne, mais lent',
        no: 'Déconseillé',
        desconocido: 'Sans données',
      },
      descripcionOriginal: "Description d'origine (anglais)",
      tamanos: (n: number) => (n === 1 ? '1 taille' : `${n} tailles`),
      sinTamano: 'Taille inconnue',
      aprox: '≈',
      cuantizacion: 'Quantification',
      descargar: 'Télécharger',
      confirmarGrande: (tam: string) => `Il pèse ${tam} : le télécharger ?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Il pèse ${tam} et il ne resterait que ${libre} de libre : le télécharger ?`,
      mostrando: (n: number, total: number) => `${n} affichés sur ${total}`,
      sinResultadosTitulo: 'Aucun résultat',
      sinResultados: 'Aucun modèle ne correspond aux filtres.',
      mostrarMas: 'Afficher plus',
      cargando: 'Préparation du catalogue…',
      errorBusqueda: 'Impossible de chercher sur Hugging Face. Vérifiez la connexion et réessayez.',
      reintentar: 'Réessayer',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Catalogue inclus dans l’application, consulté le ${fecha} (il y a ${dias} j).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Catalogue mis à jour le ${fecha} (il y a ${dias} j).`,
      actualizarCatalogo: 'Mettre à jour le catalogue',
      catalogoListo: 'Catalogue mis à jour.',
      catalogoFallo: 'Impossible de mettre à jour le catalogue.',
      archivoDescartado: 'Le catalogue enregistré n’était pas valide et a été écarté.',
    },
  },
  sugerenciasIa: {
    titulo: 'Suggestions',
    capacidades: 'Capacités',
    categorias: {
      general: 'Pour discuter',
      codigo: 'Pour programmer',
      vision: 'Comprend les images',
      razonamiento: 'Raisonne pas à pas',
      embeddings: 'Embeddings : recherche et RAG (ne discute pas)',
    },
    datos: (tam: string, ram: string) => `Téléchargement ≈ ${tam} · RAM recommandée ≈ ${ram}`,
    instalado: 'Installé',
    descargando: 'Téléchargement…',
    elegir: 'Choisir',
    elegirDe: (n: string) => `Choisir ${n} pour le télécharger`,
    fueraDeLista:
      'Ce modèle ne fait pas partie des suggestions : ses capacités seront connues une fois téléchargé.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Détecté',
    apagado: 'Non détecté',
    local: 'Sur cet ordinateur',
    comprobar: 'Vérifier à nouveau',
    descripcionEncendido:
      'Le serveur local de LM Studio répond sur 127.0.0.1:1234. Ses modèles sont déjà utilisables dans le Chat et dans Zen-Pas ; pour les utiliser dans les combos, ajoutez-le comme fournisseur local.',
    descripcionApagado: 'Le serveur local de LM Studio ne répond pas sur 127.0.0.1:1234.',
    sinModelos:
      'LM Studio n’a aucun modèle disponible : téléchargez-les ou chargez-les dans LM Studio.',
    modelos: (n: number) => (n === 1 ? '1 modèle LM Studio' : `${n} modèles LM Studio`),
    embedding: 'Embeddings',
    usarEnCombos: 'Utiliser dans les combos',
    anadido:
      'LM Studio a été ajouté comme fournisseur local : vous pouvez maintenant le choisir dans Combos.',
    yaEstaba: 'LM Studio fait déjà partie de vos fournisseurs.',
    irACombos: 'Aller à Combos',
    soloLectura:
      'Les modèles se téléchargent d’ici avec la CLI de LM Studio (lms) ; pour les charger ou les supprimer, utilisez LM Studio.',
  },
  reglasIa: {
    explicacion:
      'WolfCore ajoute à votre projet un bloc d’instructions pour les assistants d’IA comme Claude ou Cursor ; votre propre texte n’est pas modifié.',
    estado: 'État',
    estados: {
      sin: 'Aucune règle',
      alDia: 'Règles à jour',
      nueva: 'Une nouvelle version existe',
      rotas: 'Marqueurs cassés',
    },
    anadir: 'Ajouter les règles de WolfCore',
    actualizar: 'Mettre à jour les règles',
    quitar: 'Retirer les règles de WolfCore',
    abrirEditor: 'Ouvrir le fichier dans l’éditeur',
    cerrarEditor: 'Fermer l’éditeur',
    ayudaAlDia: 'Les règles de ce fichier sont déjà celles de cette version de WolfCore Dev.',
    ayudaRotas:
      'Les marqueurs du bloc WolfCore Dev sont incomplets ou répétés : corrigez-les dans l’éditeur avant d’ajouter ou de retirer des règles.',
  },
  terminalRemota: terminalRemotaFr.ui,
  agenda: agendaFr.ui.agenda,
  reloj: agendaFr.ui.reloj,
  editorPdf: editoresFr.pdf,
  editorCodigoExt: editoresFr.codigo,
  instalaciones: instalacionesFr.ui,
  exportarProyecto: exportarProyectoFr.ui,
  piezasTerminal: {
    ui: piezasTerminalFr.ui,
    piezas: piezasTerminalFr.piezas,
    integraciones: piezasTerminalFr.integraciones,
  },
  adjuntos: {
    adjuntar: 'Joindre des images ou des documents',
    adjuntarDocumentos: 'Joindre des documents (ce modèle n’accepte pas les images)',
    leyendo: 'Lecture du document…',
    quitar: 'Retirer',
    paginasUsadas: 'Les {n} premières pages sur {total} ont été utilisées',
    caracteresUsados: 'Les {n} premiers caractères ont été utilisés',
    maximo: 'Vous pouvez joindre jusqu’à {n} documents par message.',
    tipoNoAdmitido:
      '« {nombre} » ne peut pas être joint : utilisez PDF, DOCX, XLSX, texte ou code.',
    grande: '« {nombre} » est trop volumineux : jusqu’à {tamano}.',
    ayuda: 'Documents : PDF, DOCX, XLSX, texte ou code (jusqu’à {n}), lus sur cet ordinateur.',
    soltar: 'Déposez ici vos images ou documents',
    enviados: 'Documents joints',
    nubeTitulo: 'Envoyer des documents vers le cloud',
    nubeUno: 'Le contenu de « {nombre} » sera envoyé à {proveedor}.',
    nubeVarios: 'Le contenu de ces documents sera envoyé à {proveedor} :',
    nubeNota:
      'Le texte a été extrait sur cet ordinateur. Le fournisseur le recevra et le traitera selon ses propres conditions.',
    recordar: 'Mémoriser mon choix dans cette conversation',
    enviar: 'Envoyer',
    cancelar: 'Annuler',
    preguntaDocumento: 'Résumez ce document.',
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · principal' : ''}`,
      pantallaAyuda:
        'L’écran entier est enregistré, avec tout ce qui s’y affiche. Avec plusieurs écrans, choisissez celui que vous voulez grâce à sa miniature.',
      ventanaAyuda:
        'Seule la fenêtre choisie est enregistrée, sans le reste du bureau. Pour enregistrer un écran entier, choisissez l’option plein écran.',
      sinMiniatura: 'Pas d’aperçu',
    },
    captura: {
      seleccionar: 'Sélectionner',
      seleccionarAyuda:
        'Sélectionner : choisissez une annotation pour la déplacer, la redimensionner ou la supprimer',
      pincel: 'Pinceau',
      pincelAyuda: 'Pinceau : dessinez à main levée',
      resaltarZona: 'Surligner une zone',
      eliminar: 'Supprimer l’annotation choisie (Suppr)',
      ayudaSeleccion:
        'Faites glisser pour déplacer · poignées pour redimensionner · Suppr pour supprimer',
    },
    wsl: {
      reqHyperV: 'Hyper-V (inutile pour WSL 2)',
      reqHipervisor: 'Plateforme de l’hyperviseur Windows (inutile pour WSL 2)',
      guiaTitulo: 'Première installation de WSL, pas à pas',
      guiaPaso1:
        'Cochez « Sous-système Windows pour Linux » et « Plateforme de machine virtuelle » : WSL 2 a besoin des deux.',
      guiaPaso2:
        'Hyper-V et « Plateforme de l’hyperviseur Windows » ne sont pas nécessaires pour WSL 2 : ils ne servent que pour Docker avec Hyper-V ou pour les machines virtuelles, et Windows Famille n’inclut pas Hyper-V.',
      guiaPaso3: 'Cliquez sur OK et redémarrez l’ordinateur quand Windows vous le demande.',
      guiaUac:
        'À l’ouverture de cette fenêtre, Windows demandera l’autorisation d’administrateur : c’est normal et c’est Windows qui la gère, pas WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Afficher les animations même si Windows les a désactivées',
      forzarAyuda:
        'Par défaut, Windows est respecté : avec les « Effets d’animation » désactivés (Accessibilité › Effets visuels), l’animation de démarrage n’est qu’un bref fondu. C’est courant sur les ordinateurs neufs et via le bureau à distance ou AnyDesk. Activez cette option pour voir l’animation de démarrage complète.',
    },
  },
  topologia: topologiaFr,
  q5b: q5bFr,
  q10: q10Fr,
  q8: q8Fr,
  q11: q11Fr,
  qa022: { ...qa022Fr, palabrasClave: { ...qa022Fr.palabrasClave, ...p8Fr.palabrasClave } },
  r11: r11Fr,
  p8: p8Fr,
  r17: r17Fr,
  r18: r18Fr,
  r19: r19Fr,
  r22: r22Fr,
  r23: r23Fr,
  r24: r24Fr,
  r25: r25Fr,
  r26: r26Fr,
  r27: r27Fr,
  r28: r28Fr,
  r29: r29Fr,
  traslado: trasladoFr,
  p10: p10Fr,
  p4voz: p4vozFr,
  p4: p4Fr,
  p5: p5Fr,
  p11a: p11aFr,
  p11d: p11dFr,
  r20: r20Fr,
  r21: r21Fr,
  p11c: p11cFr.ui,
  p2: p2Fr,
  p3: p3Fr,
  prepararIa: p6Fr,
  p7: p7Fr.ui,
  p11b: p11bFr,
  p11e: p11eFr,
  reporte: reporteFr,
  telegramPantalla: telegramPantallaFr,
  github: githubFr.ui,

  p12: p12Fr,
};
