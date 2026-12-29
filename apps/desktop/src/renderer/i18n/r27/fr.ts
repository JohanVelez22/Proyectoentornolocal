import type { TextosR27 } from './es';

export const r27Fr: TextosR27 = {
  solucionar: {
    solucionar: 'Corriger',
    todo: (n: number): string => `Tout corriger (${n})`,
    env: 'Ouvrir les variables (.env)',
    encargo: (x: string): string =>
      `Corrigez ces problèmes dans le code du projet ${x}. Ne changez que le nécessaire et dites ce que vous avez changé :`,
    encargoRecorrido: (x: string): string =>
      `Le parcours « ${x} » échoue sur le site. Corrigez le code du projet pour qu'il fonctionne :`,
    queHara:
      "Ouvre « Modifier avec l'IA » avec les fichiers exacts : vous verrez chaque changement avant de l'enregistrer.",
    claveLocal:
      "Ce fichier contient une clé, il n'est donc pas envoyé sur Internet. Choisissez un modèle de cet ordinateur et appuyez sur Envoyer.",
    envNota:
      '.env est ajouté à .gitignore. Si .env a déjà été envoyé au dépôt, retirez-le avec « git rm --cached .env » et changez ses clés.',
    historial: 'Corrections faites depuis ici',
    historialNota: "Vérifiez à nouveau pour confirmer qu'elles n'apparaissent plus.",
    verCambios: 'Voir les changements',
    pendiente: (n: number): string => `${n} à décider`,
    aplicado: 'Appliqué',
    resuelto: "Vérifié : n'apparaît plus",
    sigue: 'Appliqué, mais apparaît encore',
    sinCambios: 'Aucun changement',
    volver: 'Vérifier à nouveau',
    vieneDe: (x: string): string => `Correction : ${x}`,
    enCurso:
      'Un changement est déjà en cours dans ce projet. Quand il sera terminé, appuyez sur Envoyer.',
  },
  permiso: {
    titulo: 'WolfCore Dev a besoin de votre autorisation',
    motivos: {
      hosts:
        'Écrire les domaines de vos projets dans le fichier hosts de l’ordinateur, pour les ouvrir par leur nom.',
      cortafuegos:
        'Modifier des règles du pare-feu qui laissaient entrer des connexions vers des programmes de WolfCore Dev.',
      servicio: 'Arrêter un service du système.',
      proceso: 'Fermer un processus protégé par le système.',
      memoria: 'Vider la mémoire que le système garde en attente.',
      variables: 'Modifier les variables d’environnement de tout l’ordinateur.',
      sistema: 'Installer ou activer un composant du système.',
      general: 'Effectuer dans le système un changement que vous venez de demander.',
    },
    windows:
      'En cliquant sur « Autoriser », Windows ouvrira sa fenêtre de sécurité pour confirmer. Vous y verrez « Windows PowerShell » : c’est l’outil de Windows que WolfCore Dev utilise pour faire le changement, sans ouvrir de console. Cliquez sur « Oui ».',
    unix: 'En cliquant sur « Autoriser », le système ouvrira sa propre fenêtre et demandera votre mot de passe. WolfCore Dev ne le voit jamais.',
    permitir: 'Autoriser',
  },
  comprobado: { resuelto: 'Vérifié : c’est résolu', sigue: 'Vérifié : rien n’a changé' },
  editorIa: {
    ia: 'IA',
    mostrar: 'Afficher le panneau d’IA',
    ocultar: 'Masquer le panneau d’IA',
    cambios: 'Modifications de l’IA',
    abrir: 'Ouvrir dans l’éditeur',
    sinGuardar: (x: string): string =>
      `Vous avez des modifications non enregistrées dans ${x}. L’IA lit ce qui est enregistré : enregistrez-les avant de l’interroger à leur sujet.`,
    pista:
      'L’IA voit le fichier ouvert. Sélectionnez des lignes et appuyez sur Ctrl+L pour n’interroger que sur elles.',
  },
  conexion: {
    mejoraClasica:
      'Agrandissement par la méthode classique (Lanczos) : net et sur votre ordinateur, sans inventer de détails.',
    tipo: 'À quoi vous connectez-vous ?',
    ssh: 'Linux ou VPS (SSH)',
    rdp: 'Windows (bureau)',
    buscar: 'Rechercher un serveur…',
    sinResultados: 'Aucun serveur ne correspond.',
    grupo: 'Groupe (facultatif)',
    grupoEjemplo: 'Clients, Production…',
    guardarYRecordar: 'Enregistrer ce serveur et retenir le mot de passe (chiffré)',
    pantalla: 'Écran',
    pantallas: {
      completa: 'Plein écran',
      monitores: 'Tous les écrans',
      ventana: (x: string): string => `Fenêtre de ${x}`,
    },
    administrar: 'Rejoindre la session d’administration du serveur',
    rdpAyuda:
      'Le Bureau à distance de votre système s’ouvre dans sa propre fenêtre, avec le presse-papiers partagé. Le Bureau à distance doit être activé sur le serveur.',
    abierto: {
      puesta:
        'Bureau à distance ouvert : la connexion se fait avec votre nom d’utilisateur et votre mot de passe.',
      sistema:
        'Bureau à distance ouvert : Windows utilise le mot de passe que vous aviez déjà enregistré pour ce serveur. Pour le changer, ouvrez le Gestionnaire d’identification de Windows.',
      pedira:
        'Bureau à distance ouvert : saisissez le mot de passe dans la fenêtre qui est apparue.',
    },
    faltan: 'Saisissez le serveur et le nom d’utilisateur.',
    archivos: {
      motivoSinCarpeta: 'Ouvrez d’abord un dossier.',
      motivoSinNombre: 'Saisissez un nom.',
      motivoSinRuta: 'Saisissez l’adresse de la ressource.',
      boton: 'Fichiers',
      titulo: 'Fichiers du serveur',
      carpeta: 'Dossier du serveur',
      arriba: 'Dossier parent',
      recargar: 'Relire',
      nueva: 'Nouveau dossier',
      subir: 'Envoyer des fichiers',
      bajar: 'Télécharger',
      renombrar: 'Renommer',
      nombre: 'Nom',
      vacia: 'Ce dossier est vide.',
      leyendo: 'Lecture du dossier…',
      recortada: (x: number): string =>
        `Il y a d’autres fichiers : les ${x} premiers sont affichés.`,
      subidos: (x: number): string => `Fichiers envoyés : ${x}`,
      existe: (x: string): string => `« ${x} » est déjà sur le serveur. Le remplacer ?`,
      reemplazar: 'Remplacer',
      omitir: 'Ignorer',
      borrarTitulo: (x: string): string => `Supprimer « ${x} » du serveur`,
      borrarTexto:
        'La suppression sur le serveur est définitive. Un dossier n’est supprimé que s’il est vide.',
      dosPaneles: {
        paneles: 'Deux panneaux',
        esteEquipo: 'Cet ordinateur',
        servidor: 'Serveur',
        alServidor: 'Copier vers le serveur',
        aqui: 'Copier ici',
        copiados: 'Copiés',
        elige: 'Choisissez des fichiers à copier.',
        unidades: 'Lecteurs',
        aPapelera: 'Envoyé à la corbeille ; vous pouvez le restaurer de là.',
        recursoRed: 'Partage réseau',
        quitar: 'Retirer',
        conectar: 'Se connecter avec Windows',
        smbPista:
          'Saisissez l’adresse du partage ; le système demandera vos identifiants. N’activez pas SMB1.',
      },
    },
  },
  google: {
    agendaVacia: 'Votre agenda n’a pas encore d’événements à envoyer.',
  },
};
