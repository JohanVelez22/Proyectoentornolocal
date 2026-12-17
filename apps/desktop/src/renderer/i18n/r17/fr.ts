import type { TextosR17 } from './es';

export const r17Fr: TextosR17 = {
  zenpas: {
    ayuda:
      'Je suis Zen-Pas, l’assistant de WolfCore Dev. Vous pouvez me parler de tout et me demander des choses : « rappelle-moi d’appeler Ana demain à 17 h », « mets un minuteur de 10 minutes », « note acheter du café ». Je le prépare et vous le confirmez avec un bouton.',
    nota: 'Prépare des rappels, des alarmes, des notes et des services ; rien ne se fait sans votre confirmation.',
    listo: 'C’est prêt. Vérifiez et confirmez :',
    grupo: 'Action proposée par Zen-Pas',
    tipos: {
      recordatorio: 'Rappel',
      evento: 'Événement du calendrier',
      alarma: 'Alarme',
      temporizador: 'Minuteur',
      nota: 'Note',
      herramienta: 'Ouvrir un outil',
      servicio: 'Service',
    },
    hacer: {
      recordatorio: 'Créer le rappel',
      evento: 'Créer l’événement',
      alarma: 'Créer l’alarme',
      temporizador: 'Démarrer le minuteur',
      nota: 'Enregistrer la note',
      herramienta: 'Ouvrir',
    },
    operaciones: {
      iniciar: 'Démarrer',
      detener: 'Arrêter',
      reiniciar: 'Redémarrer',
    },
    repite: {
      diaria: 'Chaque jour',
      semanal: 'Chaque semaine',
      mensual: 'Chaque mois',
    },
    proximaVez: 'Sonne une fois, la prochaine fois qu’il sera cette heure',
    duracion: (minutos: number) => `${minutos} min`,
    haciendo: 'Un instant…',
    hecho: 'Fait',
    estaEn: 'C’est dans',
    ver: 'Voir',
    descartar: 'Ignorer',
    descartada: 'Ignoré : rien n’a été fait.',
    paso: 'Cette heure est déjà passée. Redemandez-le-moi avec une heure à venir.',
    servicioAusente: 'Ce service n’est pas installé.',
    instalar: 'Voir ce qu’il reste à installer',
  },
  sandbox: {
    windowsTexto:
      'Si vous préférez l’activer vous-même, ouvrez la fenêtre Fonctionnalités de Windows et cochez cette option :',
    guiaTitulo: 'Quoi cocher, pas à pas',
    guiaMarque:
      'Cherchez « Bac à sable Windows » (en anglais, « Windows Sandbox ») et cochez sa case. Rien d’autre n’est nécessaire.',
    guiaSiGris:
      'Si la case est grisée, il faut d’abord activer la virtualisation dans le BIOS ou l’UEFI de l’ordinateur.',
  },
  ia: {
    configurarPasos: 'Configurer pas à pas',
    ocultarPasos: 'Masquer les étapes',
    pasosOmni: 'Configurer OmniRoute, pas à pas',
    segunLmStudio: 'D’après LM Studio.',
    estimadoNombre: 'Estimé d’après le nom du modèle.',
  },
  motores: {
    titulo: 'Moteurs de conteneurs',
    descripcion: {
      docker: 'Le plus utilisé et le mieux documenté. Docker Desktop inclut Compose.',
      podman: 'Libre et léger. Il ne demande ni compte ni service toujours actif.',
    },
    enUso: 'Celui que vous utilisez',
    usar: (motor: string) => `Utiliser ${motor}`,
    instalar: (motor: string) => `Installer ${motor} pas à pas`,
    ponerEnMarcha: 'Mettre en marche',
  },
  inicio: {
    pasos: {
      servidor: 'Le programme qui affiche vos pages sur cet ordinateur.',
      stack: 'Le langage et la base de données de vos projets.',
      https: 'Le cadenas des navigateurs, en local aussi.',
      sitio: 'Une page à vous pour vérifier que tout fonctionne.',
    },
    siguiente: 'Étape suivante',
    pendiente: 'À faire',
  },
  edicion: {
    titulo: 'De Windows Famille à Windows Pro',
    actual: 'Celle que vous avez',
    paraCasa: 'Pour la maison',
    paraTrabajar: 'Pour travailler et programmer',
    queGana: 'Ce qu’ajoute Windows Pro',
    yaTiene: 'Ce que vous pouvez déjà utiliser avec Windows Pro',
    ventajas: {
      bitlocker: 'Chiffre le disque : en cas de vol, vos fichiers restent illisibles.',
      hyperv: 'Des machines virtuelles incluses dans Windows.',
      sandbox: 'Un Windows jetable pour essayer des programmes sans risque.',
      remoto: 'Accéder à cet ordinateur depuis un autre.',
    },
    pasoCambiar: 'Changer d’édition',
    pasoActivar: 'Activer Windows Pro',
  },
  telegramAgenda: 'Rappels, notes et alarmes : créer, modifier et supprimer',
};
