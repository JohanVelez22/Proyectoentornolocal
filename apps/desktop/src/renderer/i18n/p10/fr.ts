import type { TextosP10 } from './es';

/** P10 (fr). Misma forma que `es.ts`. */
export const p10Fr: TextosP10 = {
  dominio: {
    etiqueta: 'Extension du domaine',
    etiquetas: {
      reservado: 'recommandée, n’existe jamais sur Internet',
      loopback: 's’ouvre toujours sur cet ordinateur',
      mdns: 'réseau local (peut être lent)',
      hsts: 'HTTPS uniquement, masque le vrai domaine',
      publico: 'vrai domaine, masque le site Internet',
    },
    avisos: {
      loopback:
        'Les navigateurs envoient toujours .localhost vers cet ordinateur : cela fonctionne même si le fichier hosts échoue.',
      mdns: 'Windows et macOS interrogent d’abord le réseau pour .local (mDNS/Bonjour) : le premier chargement peut prendre quelques secondes ou entrer en conflit avec un autre appareil du même nom. Si c’est lent, utilisez .test.',
      hsts: (dominio: string) =>
        `Les navigateurs n’ouvrent cette extension qu’en HTTPS (liste HSTS préchargée). Elle existe aussi sur Internet : tant que le site existe, ${dominio} ouvrira votre copie locale sur cet ordinateur.`,
      publico: (dominio: string) =>
        `C’est un vrai domaine Internet : tant que ce site existe, ${dominio} ouvrira votre copie locale sur cet ordinateur et non le vrai site. Utilisez-le seulement si c’est ce que vous voulez.`,
      https:
        'Pour le HTTPS, WolfCore Dev ajoute ce domaine précis (jamais l’extension entière) à son autorité de certification ; Windows vous demandera de confirmer une fois.',
    },
    confirmarPublico: (dominio: string) =>
      `Je comprends que ${dominio} masquera le vrai site sur cet ordinateur tant qu’il existe.`,
    ampliarTitulo: (dominio: string) => `Le HTTPS reste à préparer pour ${dominio}`,
    ampliarTexto:
      'Par sécurité, l’autorité de certification de WolfCore Dev ne signe que .test, .localhost et les domaines que vous approuvez un par un. En attendant, le site fonctionne en HTTP. En cliquant, une nouvelle autorité incluant ce domaine est créée, Windows vous demande de la confirmer, les certificats sont réémis et l’ancienne est retirée.',
    ampliar: 'Préparer le HTTPS pour ce domaine',
    caAmpliada: (dominio: string) => `HTTPS prêt pour ${dominio}.`,
    problemas: {
      vacio: 'Saisissez un domaine pour le site.',
      largo: 'Le domaine est trop long (253 caractères maximum).',
      etiqueta:
        'Utilisez seulement des lettres, chiffres, tirets et points (sans accents ni espaces) ; chaque partie entre points de 1 à 63 caractères, sans tiret au début ni à la fin.',
      sinSufijo: (dominio: string) => `L’extension manque, par exemple ${dominio}.test.`,
      sufijoNumerico: 'L’extension ne peut pas être composée uniquement de chiffres.',
      reservado: (dominio: string) =>
        `${dominio} est utilisé par l’ordinateur lui-même : choisissez un autre nom.`,
      confirmarPublico: (dominio: string) =>
        `${dominio} existe sur Internet : cochez la confirmation sous l’extension pour l’utiliser.`,
    },
    ajustes: {
      titulo: 'Extension des nouveaux sites',
      ayuda:
        'Celle proposée lors de la création ou de l’import d’un projet. Chaque site peut en utiliser une autre en le modifiant. Les extensions publiques (.com, .dev…) se choisissent site par site, avec confirmation.',
      guardado: (sufijo: string) => `Les nouveaux sites utiliseront .${sufijo}.`,
    },
  },
  base: {
    titulo: 'Base de données',
    origen: (archivo: string) =>
      `D’après le ${archivo} du projet (le mot de passe n’est pas affiché).`,
    servidor: (servidor: string, puerto: string) => `${servidor}, port ${puerto}`,
    tamano: (tamano: string) => `Taille : ${tamano}`,
    estados: {
      existe: 'Existe',
      noExiste: 'N’existe pas',
      apagado: 'Serveur arrêté',
      externa: 'Sur un autre ordinateur',
      sinServidor: 'Aucun serveur',
    },
    explicaciones: {
      sinBase:
        'Ce projet n’utilise pas de base de données : ni son .env ni un wp-config.php n’en déclarent.',
      noExiste: (base: string) =>
        `Le projet pointe vers la base ${base}, mais elle n’existe pas sur le serveur. Créez-la pour que le projet puisse s’y connecter.`,
      apagado:
        'Le serveur de cette base est arrêté : démarrez-le pour la vérifier et utiliser le projet.',
      externa: (host: string) =>
        `La base est sur un autre ordinateur (${host}) : WolfCore Dev ne la gère pas.`,
      sinServidor: (motor: string) =>
        `Aucun serveur ${motor} de WolfCore Dev là où le projet la cherche. Installez-le dans Services ou vérifiez le port du .env.`,
    },
    acciones: {
      abrir: 'Ouvrir dans le gestionnaire',
      respaldar: 'Sauvegarder',
      encender: 'Démarrer le serveur',
      crear: 'Créer la base',
      verEnBases: 'Voir dans Bases de données',
    },
    creada: (base: string) => `La base ${base} a été créée.`,
    columnaProyecto: 'Projet',
    sinProyecto: 'Aucun projet',
    irAlProyecto: (proyecto: string) => `Aller au projet ${proyecto}`,
    ayudaColumna: 'Projet dont le .env ou le wp-config.php utilise cette base.',
  },
};
