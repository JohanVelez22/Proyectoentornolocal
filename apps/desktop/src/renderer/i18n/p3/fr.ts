import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (fr). Misma forma que `es.ts`. */
export const p3Fr: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `Étape ${n} sur ${total}`,
    numero: (n: number) => `Étape ${n} : `,
    hechosDe: (n: number, total: number) => `${n} étapes terminées sur ${total}`,
    completo: 'Tout est prêt',
    comprobar: 'Vérifier à nouveau',
    progreso: 'Avancement du guide',
    opcional: 'Facultatif',
    estados: {
      pendiente: 'En attente',
      ahora: 'C’est l’étape en cours',
      'en-curso': 'En cours',
      hecho: 'Terminé',
      error: 'Il y a un problème',
      reinicio: 'Redémarrage nécessaire',
    },
    motivoBloqueado: (n: number, titulo: string) => `Terminez d’abord l’étape ${n} : ${titulo}.`,
    necesitaReinicio:
      'Redémarrez l’ordinateur pour terminer cette étape. À votre retour, ce guide reprend là où vous l’avez laissé.',
    anuncio: (n: number, titulo: string, estado: string) => `Étape ${n}, ${titulo} : ${estado}.`,
    siguiente: (n: number, titulo: string) => `Passez maintenant à l’étape ${n} : ${titulo}.`,
  },
  wsl: {
    titulo: 'Guide pour installer WSL',
    activar: {
      titulo: 'Activer WSL dans Windows',
      explicacion:
        'WSL est la partie de Windows qui permet d’utiliser Linux sans le quitter. On l’active une seule fois et Windows vous demandera l’autorisation d’administrateur.',
      hecho: 'WSL est activé dans Windows.',
      requisitos: 'Ce qui a été vérifié sur votre ordinateur',
    },
    reiniciar: {
      titulo: 'Redémarrer l’ordinateur',
      explicacion:
        'Windows finit d’activer WSL au redémarrage. L’ordinateur ne redémarre jamais tout seul : c’est vous qui décidez quand.',
      hecho: 'Pas besoin de redémarrer : WSL répond déjà.',
    },
    distro: {
      titulo: 'Installer une distribution Linux',
      explicacion:
        'Une distribution est le Linux que vous allez utiliser. Si vous ne savez pas laquelle choisir, Ubuntu est la plus courante.',
      hecho: (distro: string) => `Installée : ${distro}.`,
      accion: 'Installer la distribution…',
      elija: 'Choisissez une distribution dans la liste.',
    },
    usuario: {
      titulo: 'Créer votre utilisateur Linux',
      explicacion:
        'À sa première ouverture, Linux vous demande un nouveau nom d’utilisateur et un nouveau mot de passe. Ils n’ont pas à être ceux de Windows.',
      hecho: (distro: string) => `${distro} a déjà son utilisateur.`,
      abrir: (distro: string) => `Ouvrir ${distro} pour créer l’utilisateur`,
      pasos:
        'Un terminal va s’ouvrir. Saisissez un nom d’utilisateur en minuscules, appuyez sur Entrée et saisissez le mot de passe deux fois : il ne s’affiche pas pendant la saisie, c’est normal. Revenez ensuite ici et cliquez sur « Vérifier à nouveau ».',
      desconocido:
        'Impossible de vérifier si l’utilisateur existe déjà. Si le terminal ne vous demande pas d’en créer un à l’ouverture, cette étape est déjà terminée.',
    },
    comprobar: {
      titulo: 'Vérifier que cela fonctionne',
      explicacion:
        'Ouvrez un terminal Linux pour confirmer qu’il répond. Vous pouvez l’ouvrir d’ici quand vous voulez.',
    },
  },
  sandbox: {
    titulo: 'Guide de Windows Sandbox',
    requisitos: {
      titulo: 'Vérifier votre ordinateur',
      explicacion:
        'Windows Sandbox nécessite Windows Pro, Enterprise ou Education et la virtualisation du processeur activée.',
      hecho: 'Votre ordinateur peut utiliser Windows Sandbox.',
      hechoProducto: (producto: string) => `${producto} peut utiliser Windows Sandbox.`,
    },
    activar: {
      titulo: 'Activer la fonctionnalité',
      explicacion:
        'Elle est incluse dans votre Windows, mais désactivée. On l’active une seule fois et Windows vous demandera l’autorisation d’administrateur.',
      hecho: 'La fonctionnalité est activée.',
      noActivable:
        'Impossible de confirmer que votre édition de Windows inclut Windows Sandbox ; l’activation n’est donc pas proposée ici. Vous pouvez l’activer vous-même dans « Fonctionnalités de Windows », en cochant « Bac à sable Windows ».',
    },
    reiniciar: {
      titulo: 'Redémarrer l’ordinateur',
      explicacion:
        'Windows finit d’installer Windows Sandbox au redémarrage. L’ordinateur ne redémarre jamais tout seul : c’est vous qui décidez quand.',
      hecho: 'Pas besoin de redémarrer.',
    },
    abrir: {
      titulo: 'Ouvrir Windows Sandbox',
      explicacion:
        'Choisissez un Windows vide ou avec un de vos dossiers, puis ouvrez-le. À la fermeture, tout ce qui s’y est passé est effacé.',
      hecho: 'Windows Sandbox est prêt à être ouvert.',
    },
  },
  ohMyPosh: {
    titulo: 'Guide pour personnaliser le terminal',
    politica: {
      titulo: 'Autoriser PowerShell à charger votre profil',
      explicacion:
        'Le profil est un fichier que PowerShell lit à l’ouverture ; c’est là que le thème est activé. Windows est configuré pour ne pas le lire : il faut l’autoriser une fois, uniquement pour votre utilisateur.',
      hecho: 'PowerShell peut désormais charger votre profil.',
      desconocido:
        'Ce réglage n’a pas pu être lu. Continuez avec les autres étapes ; si vous ne voyez pas le thème à la fin, revenez ici.',
    },
    programa: {
      titulo: 'Installer Oh My Posh',
      explicacion:
        'C’est le programme qui dessine la ligne du terminal avec des couleurs et des icônes. Il est téléchargé depuis sa page officielle et vérifié avant utilisation.',
    },
    fuente: {
      titulo: 'Installer une police avec icônes',
      explicacion:
        'Les icônes du thème nécessitent une police de type « Nerd Font ». Sans elle, des carrés s’affichent à la place des icônes.',
    },
    perfil: {
      titulo: 'Choisir un thème et l’appliquer',
      explicacion:
        'Choisissez un thème et voyez d’abord la modification exacte qui sera écrite dans votre profil. Une copie est conservée si vous souhaitez revenir en arrière.',
      hecho: (tema: string) => `Thème appliqué à votre profil : ${tema}.`,
    },
    resultado: {
      titulo: 'Voir le résultat',
      explicacion:
        'Ouvrez un nouveau terminal pour voir le thème. Vous pouvez aussi ajuster ici les couleurs et la police.',
      hecho: 'Tout est appliqué : ouvrez un nouveau terminal pour le voir.',
    },
  },
  contenedores: {
    titulo: 'Guide pour débuter avec les conteneurs',
    abrirGuia: 'Guide d’installation',
    cerrarGuia: 'Masquer le guide',
    motor: {
      titulo: 'Choisir le moteur',
      explicacion:
        'Le moteur est le programme qui crée les conteneurs et les fait fonctionner. Un seul suffit.',
      podmanTexto:
        'Gratuit et open source, y compris en entreprise. Il est léger et ne laisse pas un programme tourner en permanence.',
      dockerTexto:
        'Le plus connu, avec sa propre fenêtre de contrôle. Il est gratuit pour un usage personnel ; les grandes entreprises ont besoin d’une licence payante.',
      recomendado: 'Recommandé',
      yaInstalado: 'Déjà installé',
      recomendacionPodman: 'Si vous n’avez pas Docker Desktop, nous vous recommandons Podman.',
      recomendacionDocker:
        'Vous avez déjà Docker Desktop : le plus simple est de continuer avec lui.',
      hecho: (motor: string) => `Moteur choisi : ${motor}.`,
      elegir: (motor: string) => `Utiliser ${motor}`,
    },
    instalar: {
      titulo: (motor: string) => `Installer ${motor}`,
      tituloSinMotor: 'Installer le moteur',
      explicacion:
        'Il s’installe avec winget, l’installateur officiel de Windows, qui vérifie l’empreinte SHA-256 du téléchargement avant de l’exécuter. Windows vous demandera l’autorisation d’administrateur.',
      hecho: (motor: string) => `${motor} est installé.`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} est installé.`,
      accion: (motor: string) => `Installer ${motor}`,
      despues:
        'Une fois terminé, cliquez sur « Vérifier à nouveau ». S’il n’apparaît toujours pas, fermez WolfCore Dev puis rouvrez-le.',
      paginaOficial: 'Ouvrir la page officielle',
    },
    maquina: {
      titulo: 'Créer la première machine',
      tituloDocker: 'Démarrer Docker Desktop',
      explicacion:
        'Sous Windows, les conteneurs sont des programmes Linux. Podman les fait fonctionner dans une « machine » : un petit Linux qui vit sur votre ordinateur. Elle est créée une seule fois et télécharge environ 1 Go.',
      explicacionDocker:
        'Ouvrez Docker Desktop depuis le menu Démarrer et attendez qu’il indique qu’il est en marche. La première fois, il vous demandera d’accepter ses conditions. Cliquez ensuite sur « Vérifier à nouveau ».',
      hecho: 'La machine Podman est démarrée.',
      hechoDocker: 'Docker Desktop est en marche.',
    },
    prueba: {
      titulo: 'Essayer avec un conteneur',
      explicacion:
        'Un tout petit conteneur de test est téléchargé ; il dit bonjour puis se supprime tout seul. S’il répond, tout fonctionne.',
      accion: 'Exécuter le conteneur de test',
      repetir: 'Refaire le test',
      confirmarTitulo: 'Exécuter le conteneur de test ?',
      confirmar: (imagen: string) =>
        `L’image officielle « ${imagen} » sera téléchargée et exécutée une fois. Le conteneur se supprime tout seul à la fin ; l’image reste sur votre ordinateur et prend très peu de place.`,
      hecho: 'Le conteneur de test a répondu : tout fonctionne.',
      salida: 'Voici ce qu’a dit le conteneur :',
      fallo:
        'Le conteneur de test n’a pas pu s’exécuter. Vérifiez votre connexion à Internet et réessayez.',
      comando: 'Commande équivalente, si vous préférez l’exécuter vous-même :',
    },
  },
};
