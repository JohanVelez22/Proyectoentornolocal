import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (fr). Misma forma que `es.ts`. */
export const p2Fr: TextosP2 = {
  motivos: {
    sinCambios: "Il n'y a aucune modification à enregistrer.",
  },
  agentes: {
    quitarRegistro: "Retirer l'enregistrement",
    estados: {
      huerfano:
        "WolfCore Dev est encore enregistré dans sa configuration depuis une installation précédente. Installez-le pour l'utiliser ou retirez l'enregistrement.",
      instalable: "S'installe avec npm, avec le Node de WolfCore Dev.",
      winget: "S'installe avec winget, l'installateur officiel de Windows.",
      manual: "S'installe à la main : le guide explique comment.",
      sinConectar: "Connectez-le pour qu'il utilise les outils de WolfCore Dev.",
      conectado: 'Connecté : il utilise les outils de WolfCore Dev.',
    },
  },
  gestor: {
    compatibles:
      "Les bases SQL s'ouvrent avec Adminer (MySQL, MariaDB et PostgreSQL). phpMyAdmin, dans Services, n'ouvre que MySQL et MariaDB.",
    sinGestor:
      "MongoDB ne s'ouvre pas dans un gestionnaire web : Adminer et phpMyAdmin ne gèrent que les bases SQL. Utilisez mongosh ou MongoDB Compass.",
    instalarAdminer: 'Installer Adminer',
    instalarPhp: 'Installer PHP',
    encenderPhp: 'Démarrer PHP',
    encenderMotor: (m: string) => `Démarrer ${m}`,
    motivos: {
      faltaPhp:
        "Adminer fonctionne avec PHP : installez une version de PHP pour ouvrir les bases d'ici.",
      noInstalado:
        "Pour ouvrir les bases d'ici, installez Adminer : c'est un seul fichier, sans rien à configurer.",
      phpApagado: 'Adminer fonctionne avec PHP : démarrez-le pour ouvrir les bases.',
    },
  },
  ftp: {
    redLocalSi:
      'Activé : les autres appareils de votre réseau peuvent se connecter tant que le serveur FTP est démarré.',
    redLocalNo: 'Désactivé : seul cet ordinateur peut se connecter (127.0.0.1).',
    porProyecto: 'Chaque projet active son accès dans Projets.',
  },
  carga: {
    cargando: 'Chargement…',
    tarde: "Cela prend plus de temps que d'habitude. Vous pouvez attendre ou annuler.",
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} occupés (${p} %)`,
  },
};
