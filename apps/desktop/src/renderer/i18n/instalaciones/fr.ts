import type { TextosInstalaciones } from './es';

export const instalacionesFr: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada':
      'L’autorisation administrateur a été annulée : rien n’a été installé.',
    'ia.lmstudio_sin_cli':
      'L’outil lms de LM Studio est introuvable : ouvrez LM Studio une fois puis réessayez.',
    'ia.catalogo_sin_red':
      'Impossible de lire le catalogue en ligne : celui que l’application possède déjà reste utilisé.',
    'ia.catalogo_invalido':
      'La réponse du catalogue en ligne n’est pas valide ou est trop volumineuse : elle a été écartée et celui que l’application possède déjà reste utilisé.',
    'ia.lmstudio_descarga_fallo': 'LM Studio n’a pas pu télécharger le modèle (code {codigo}).',
    'ia.explorador_nombre': 'Le nom du modèle n’est pas valide.',
    'ia.servidor_imagen':
      "Impossible de se connecter au serveur local d'images. Vérifiez que ComfyUI ou Stable Diffusion WebUI est en cours d'exécution, puis réessayez.",
    'ia.respuesta_grande':
      'Le fournisseur a renvoyé une image trop volumineuse. Essayez une taille plus petite ou un autre fournisseur.',
    'ia.imagen_no_generada': "Le fournisseur n'a renvoyé aucune image.",
    'ia.sin_modelo_imagen':
      "Ce fournisseur n'a aucun modèle capable de générer des images : choisissez-en un autre ou installez-en un qui les prend en charge.",
    'ia.lmstudio_servidor_fallo': 'Impossible de démarrer le serveur de LM Studio (code {codigo}).',
    'ia.lmstudio_sin_app': 'LM Studio est introuvable sur cet ordinateur.',
  },
  ui: {
    winget: {
      instalar: 'Installer',
      actualizar: 'Mettre à jour',
      seEjecutara: 'WolfCore Dev exécutera exactement cette commande :',
      confirmar: 'Oui, installer',
      ejecutando: (s: number) =>
        `Installation… (${s} s). Cela peut prendre quelques minutes : ne fermez pas WolfCore Dev.`,
      hecho: 'Installation terminée.',
      yaEstaba: 'C’était déjà installé et à jour.',
      fallo: 'L’installation ne s’est pas bien terminée : consultez l’avis avec le détail.',
      verSalida: 'Voir la sortie du programme d’installation',
      sinWinget:
        'Cet ordinateur n’a pas winget (Programme d’installation d’application) : installez-le depuis le Microsoft Store.',
      instalado: 'Installé',
      noInstalado: 'Non installé',
      paginaOficial: 'Page officielle',
    },
    progreso: {
      fases: {
        preparando: 'Préparation…',
        descargando: 'Téléchargement…',
        verificando: 'Vérification du téléchargement…',
        instalando: 'Installation…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: "Progression de l'installation",
      aviso: 'Cela peut prendre quelques minutes : ne fermez pas WolfCore Dev.',
      desinstalar: {
        fases: {
          deteniendo: 'Arrêt en cours…',
          quitando: 'Suppression des fichiers…',
          limpiando: 'Nettoyage…',
        },
        etiqueta: 'Progression de la désinstallation',
        aviso: 'Cela peut prendre un moment : ne fermez pas WolfCore Dev.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'La version moderne de PowerShell. Windows fournit Windows PowerShell 5.1 ; plusieurs éléments de cette page (comme CompletionPredictor) ont besoin de PowerShell 7.',
      instalada: (v: string) => `Installé : ${v}`,
      instaladaSinVersion: 'Installé',
      noInstalada: 'Non installé',
      ultima: (v: string) => `Dernière version : ${v}`,
      sinUltima: 'Impossible de vérifier la dernière version (hors ligne).',
      desactualizada: 'Une version plus récente existe',
      alDia: 'À jour',
      instalar: 'Installer PowerShell 7',
      actualizar: 'Mettre à jour PowerShell 7',
      viaWinget:
        'Il s’installe avec winget, pour votre utilisateur seulement et sans autorisation administrateur. Cette commande sera exécutée :',
      viaMsi:
        'Cet ordinateur n’a pas winget : l’installateur MSI officiel de PowerShell sera utilisé. Voici les étapes :',
      pasoDescargar: 'Télécharger le MSI officiel de la release github.com/PowerShell/PowerShell.',
      pasoHuella:
        'Vérifier son SHA-256 avec le fichier hashes.sha256 de la même release. Sans empreinte, rien n’est installé.',
      pasoMsiexec:
        'Exécuter msiexec /package <MSI> /quiet /norestart avec l’autorisation administrateur (Windows la demandera une fois).',
      hecho: 'Terminé. Ouvrez un nouveau terminal pour utiliser PowerShell 7.',
      hechoMsi: (v: string) =>
        `PowerShell ${v} est installé. Ouvrez un nouveau terminal pour l’utiliser.`,
    },
    pasos: {
      titulo: 'Installer tout ce qui manque',
      ayuda:
        'Relisez les commandes : après confirmation, WolfCore Dev les exécute l’une après l’autre, sans autorisation administrateur, et montre l’avancement de chacune.',
      boton: (n: number) => `Installer ce qui manque (${n})`,
      nada: 'Rien de ce qui manque ne peut être installé d’ici.',
      confirmar: 'Oui, exécuter les commandes',
      progreso: (i: number, n: number) => `Étape ${i} sur ${n}`,
      estado: {
        pendiente: 'En attente',
        enCurso: 'En cours…',
        ok: 'Fait',
        fallo: 'Échec',
      },
      terminado: (ok: number, n: number) => `Terminé : ${ok} sur ${n} installés.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Cet ordinateur n’est pas sous ${sistema} : WolfCore Dev n’installe que sur le système où il est ouvert. Sur votre ordinateur ${sistema}, utilisez les commandes du guide ci-dessus.`,
      linuxSinWsl:
        'Pour installer sous Linux depuis cet ordinateur, il faut une distribution WSL : créez-la avec l’outil WSL.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio n’est pas installé. Il s’installe avec winget (ElementLabs.LMStudio), pour votre utilisateur seulement :',
      sinCli:
        "LM Studio est installé, mais n'a pas encore créé son outil lms. Ouvrez-le d'ici et WolfCore Dev le vérifiera tout seul.",
      iniciar: 'Démarrer le serveur',
      iniciarAyuda:
        'Démarre le serveur de LM Studio uniquement sur 127.0.0.1:1234 (invisible depuis les autres ordinateurs). Sera exécuté :',
      iniciando: (s: number) => `Démarrage du serveur… (${s} s)`,
      iniciado: 'Serveur LM Studio démarré sur 127.0.0.1:1234.',
      abrir: 'Ouvrir LM Studio',
      abriendo: 'Ouverture de LM Studio…',
      esperandoCli: (s: number) => `En attente que LM Studio finisse de se préparer… (${s} s)`,
      noAparecio:
        "LM Studio n'a pas encore créé son outil lms. Laissez-le finir de charger puis appuyez sur « Vérifier à nouveau ».",
      abrirFallo: "Impossible d'ouvrir LM Studio.",
      listo: "Terminé : l'outil lms est maintenant disponible.",
    },
    agentes: {
      grupoCli: 'En console (CLI)',
      grupoCliAyuda:
        'S’utilisent dans un terminal. Les paquets npm s’installent avec le Node de WolfCore Dev ; Antigravity CLI, avec winget.',
      grupoGui: 'Avec interface (GUI)',
      grupoGuiAyuda:
        'Applications de bureau. Elles s’installent avec winget depuis leur paquet officiel, dont l’empreinte est vérifiée.',
      sinHermes:
        'Hermes Agent n’a pas d’application de bureau dans winget et son installateur est un script sans empreinte publiée : WolfCore Dev ne l’exécute pas. Suivez son guide officiel.',
    },
    locales: {
      puerto: 'Port',
      guardarPuerto: 'Enregistrer le port',
      puertoGuardado: (p: number) =>
        `Port ${p} enregistré : il sera utilisé au prochain démarrage.`,
      autoIniciar: 'Démarrer au lancement de WolfCore Dev',
      ayuda:
        'Toujours uniquement sur 127.0.0.1 (invisible depuis les autres ordinateurs). Le port va de 1024 à 65535 et doit être libre.',
    },
    omni: {
      instalar: 'Installer OmniRoute',
      instalarAyuda:
        'Il s’installe avec le Node de WolfCore Dev dans son propre dossier (votre npm global n’est pas modifié). Puis il est vérifié automatiquement.',
      instalado: 'Vérifié : OmniRoute est installé. Vous pouvez le démarrer.',
    },
  },
};
