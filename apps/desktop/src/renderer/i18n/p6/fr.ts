import type { TextosP6 } from './es';

/** « Préparer l’IA locale », P6 (fr). Même forme que `es.ts`. */
export const p6Fr: TextosP6 = {
  titulo: 'Préparer l’IA locale',
  intro:
    'Zen-Pas et le Chat peuvent répondre depuis votre ordinateur, sans rien envoyer sur internet. Ce guide installe Ollama, télécharge les modèles adaptés à votre ordinateur et les laisse prêts. Rien n’est téléchargé tant que vous ne le demandez pas.',
  abrir: 'Préparer l’IA locale',
  abrirDetalle:
    'Un guide en six étapes : installer Ollama, choisir des modèles selon votre ordinateur et les tester.',
  ahoraNo: 'Pas maintenant',
  ahoraNoDetalle: 'Vous pouvez revenir à ce guide quand vous voulez dans IA › Modèles locaux.',
  terminar: 'Terminer',
  cargando: 'Lecture de votre ordinateur…',
  errorLeer: 'Impossible de lire votre ordinateur. Appuyez sur « Vérifier à nouveau ».',
  completo:
    'L’IA locale est prête. Zen-Pas et le Chat peuvent désormais répondre sans quitter votre ordinateur.',
  instalar: {
    titulo: 'Installer Ollama',
    explicacion:
      'Ollama est le programme gratuit qui fait fonctionner les modèles sur votre ordinateur. Il est enregistré dans le dossier de WolfCore Dev et ne modifie rien d’autre.',
    hecho: (version: string) => `Ollama ${version} installé`,
    hechoSinVersion: 'Ollama installé',
    hechoExterno: 'L’Ollama déjà présent sur votre ordinateur est utilisé',
    accion: 'Installer Ollama',
    huella: (version: string) =>
      `Ollama ${version} est téléchargé depuis sa page officielle et son empreinte SHA-256 est vérifiée avant utilisation.`,
    sinHuella:
      'Il n’y a actuellement aucune version d’Ollama avec une empreinte SHA-256 publiée ; elle n’est donc pas installée depuis ce guide. Vous pouvez le vérifier dans Services.',
    irServicios: 'Ouvrir Services',
    fallo: 'Impossible d’installer Ollama. Vérifiez votre connexion internet et réessayez.',
  },
  iniciar: {
    titulo: 'Démarrer Ollama',
    explicacion:
      'Ollama doit être en marche pour télécharger et utiliser des modèles. Il n’écoute que sur cet ordinateur (127.0.0.1).',
    hecho: 'Ollama est en marche',
    hechoExterno: 'Votre Ollama est déjà en marche',
    accion: 'Démarrer Ollama',
    fallo: 'Ollama n’a pas démarré. Ouvrez Services pour voir ce qui s’est passé et réessayez.',
  },
  elegir: {
    titulo: 'Choisir les modèles',
    explicacion:
      'Un niveau est recommandé selon la mémoire de votre ordinateur. Vous pouvez changer de niveau ou décocher ce que vous ne voulez pas.',
    hecho: (n: number, tam: string) =>
      n === 1 ? `1 modèle à télécharger · ${tam}` : `${n} modèles à télécharger · ${tam}`,
    hechoNada: 'Les modèles sont déjà téléchargés',
    niveles: {
      ligero: {
        nombre: 'Léger',
        porQue: 'Pour les ordinateurs avec 8 Go de RAM : réponses rapides aux questions simples.',
      },
      equilibrado: {
        nombre: 'Équilibré',
        porQue:
          'Pour 16 Go de RAM ou une carte graphique de 8 Go : bon équilibre entre qualité et vitesse.',
      },
      potente: {
        nombre: 'Puissant',
        porQue:
          'Pour 32 Go de RAM ou une carte graphique de 16 Go : les meilleures réponses, au prix de plus d’espace.',
      },
    },
    nivelesGrupo: 'Niveau',
    ocupa: (tam: string) => `Occupe ${tam}.`,
    yaTodo: 'Vous l’avez déjà téléchargé.',
    recomendado: 'Recommandé',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `Nécessite ${ram} Go de RAM ou une carte graphique de ${vram} Go ; votre ordinateur a ${tiene}.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `Nécessite ${ram} Go de RAM ; votre ordinateur a ${tiene}.`,
    ramDe: (ram: string) => `${ram} de RAM`,
    ramYTarjeta: (ram: string, vram: string) => `${ram} de RAM et une carte graphique de ${vram}`,
    memoriaDesconocida: 'une mémoire qui n’a pas pu être lue',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `Le niveau ${nivel} est recommandé car votre carte graphique a ${vram} de mémoire.`,
      ram: (nivel: string, ram: string) =>
        `Le niveau ${nivel} est recommandé car votre ordinateur a ${ram} de RAM.`,
      insuficiente:
        'Votre ordinateur n’a pas assez de mémoire pour qu’un modèle local réponde bien : il faut au moins 8 Go de RAM.',
      desconocido:
        'La mémoire de votre ordinateur n’a pas pu être lue ; aucun niveau n’est donc recommandé. Vous pouvez choisir les modèles à la main.',
    },
    nube: 'Vous pouvez utiliser Zen-Pas et le Chat avec un fournisseur dans le cloud : il suffit d’une clé.',
    irNube: 'Ouvrir IA › Cloud',
    modelos: 'Modèles de ce niveau',
    usos: {
      chat: 'Converser',
      codigo: 'Programmer',
      incrustaciones: 'Chercher dans les documents',
    },
    idiomas: { multilingue: 'Plusieurs langues', ingles: 'Meilleur en anglais' },
    alternativa: 'Autre option',
    yaDescargado: 'Déjà téléchargé',
    noCabeModelo: (ram: number) => `Demande ${ram} Go de RAM : il sera lent ou ne se chargera pas`,
    descarga: (tam: string, necesario: string) =>
      `Téléchargement : ${tam}. Espace libre requis : ${necesario}.`,
    libre: (libre: string) => `Libre sur le disque des modèles : ${libre}.`,
    libreDesconocido: 'L’espace libre du disque des modèles n’a pas pu être lu.',
    sinDisco: 'Il n’y a pas assez d’espace. Décochez un modèle ou libérez de l’espace disque.',
    sinChat: 'Cochez au moins un modèle pour converser.',
    sinNivel: 'Choisissez d’abord un niveau.',
    confirmar: 'Utiliser cette sélection',
    cambiar: 'Modifier la sélection',
    aMano: 'Choisir les modèles à la main',
    externo:
      'L’Ollama qui répond n’est pas celui de WolfCore Dev et ses modèles sont gérés par ce programme. Pour télécharger d’ici, installez et démarrez l’Ollama de WolfCore Dev dans Services.',
  },
  descargar: {
    titulo: 'Télécharger les modèles',
    explicacion:
      'Ils sont téléchargés un par un depuis la bibliothèque officielle d’Ollama. Vous pouvez continuer à utiliser l’application pendant ce temps.',
    hecho: (n: number) => (n === 1 ? '1 modèle prêt' : `${n} modèles prêts`),
    accion: (tam: string) => `Télécharger ${tam}`,
    continuar: 'Continuer le téléchargement',
    cancelar: 'Annuler le téléchargement',
    estados: {
      cola: 'En attente',
      descargando: 'Téléchargement',
      listo: 'Téléchargé',
      cancelado: 'Annulé',
      error: 'Téléchargement impossible',
    },
    avance: (hecho: string, total: string) => `${hecho} sur ${total}`,
    progresoDe: (modelo: string) => `Téléchargement de ${modelo}`,
    fallo:
      'Un téléchargement ne s’est pas terminé. Ce qui est déjà téléchargé est conservé : réessayez pour reprendre là où il s’est arrêté.',
  },
  asignar: {
    titulo: 'Attribuer les modèles',
    explicacion:
      'Choisissez le modèle utilisé par chaque partie de l’application. Vous pourrez le changer ensuite dans le sélecteur de modèle de chacune.',
    zenpas: 'Zen-Pas (l’assistant)',
    chat: 'Chat',
    incrustaciones: 'Recherche dans les documents',
    ninguno: 'Aucun',
    notaIncrustaciones:
      'Il reste choisi pour la recherche dans vos documents ; il ne sert pas à converser.',
    accion: 'Utiliser ces modèles',
    sinModelo: 'Choisissez un modèle pour Zen-Pas et un autre pour le Chat.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas : ${zenpas} · Chat : ${chat}`,
  },
  probar: {
    titulo: 'Tester',
    explicacion:
      'Une question courte pour vérifier que le modèle répond sur votre ordinateur. La première fois est plus longue car le modèle est chargé en mémoire.',
    pregunta: 'Répondez en une seule phrase : qu’est-ce qu’un serveur web ?',
    laPregunta: 'Question',
    accion: 'Lancer le test',
    repetir: 'Refaire le test',
    pensando: 'Le modèle répond…',
    respuesta: 'Réponse',
    hecho: (modelo: string, segundos: string) => `${modelo} a répondu en ${segundos} s`,
    fallo: 'Le modèle n’a pas répondu. Vérifiez qu’Ollama est toujours en marche et réessayez.',
  },
  auto: {
    opcion: 'Préparer l’IA locale',
    detalle: (modelo: string, tam: string) =>
      `À la fin, Ollama est installé et ${modelo} est téléchargé (${tam}). Zen-Pas et le Chat répondront depuis votre ordinateur, sans rien envoyer sur internet.`,
    detalleYa: (modelo: string) =>
      `Vous avez déjà ${modelo} : à la fin, il est attribué à Zen-Pas et au Chat, sans rien télécharger.`,
    cambiar:
      'Vous pouvez la décocher maintenant, ou changer de modèle plus tard dans IA › Modèles locaux.',
    titulo: 'IA locale',
    fases: {
      instalar: 'Installation d’Ollama…',
      iniciar: 'Démarrage d’Ollama…',
      descargar: 'Téléchargement du modèle…',
      asignar: 'Attribution du modèle…',
    },
    lista: (modelo: string) => `L’IA locale est prête : Zen-Pas et le Chat utilisent ${modelo}.`,
    cancelar: 'Annuler',
    cancelada:
      'La préparation de l’IA locale a été annulée. Ce qui est déjà téléchargé est conservé.',
    reintentar: 'Réessayer',
    despues: 'Vous pouvez aussi le faire plus tard dans IA › Modèles locaux.',
    sigue:
      'Vous pouvez fermer cette fenêtre : la préparation continue et sa progression s’affiche dans IA › Modèles locaux.',
  },
};
