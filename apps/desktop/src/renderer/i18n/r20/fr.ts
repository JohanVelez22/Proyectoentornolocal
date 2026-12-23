import type { TextosR20 } from './es';

export const r20Fr: TextosR20 = {
  pin: {
    recTitulo: 'Code de récupération',
    recTexto:
      "Gardez-le hors de cet ordinateur : sur papier ou dans votre gestionnaire de mots de passe. Il ne s'affiche qu'une fois et permet de créer un nouveau PIN si vous oubliez l'actuel.",
    recGuardado: "Je l'ai noté",
    recHay: 'Vous avez un code de récupération enregistré.',
    recFalta: "Vous n'avez pas encore de code de récupération.",
    recCrear: 'Créer un nouveau code',
    recCrearTexto: "L'ancien code ne sera plus valable. Saisissez votre PIN actuel.",
    olvidoAyuda:
      "Réinitialisation uniquement sur cet ordinateur, avec une preuve que c'est bien vous. Vos chats seront avertis.",
    como: "Comment prouver que c'est vous",
    porCodigo: 'Code de récupération',
    porCorreo: 'Code par e-mail',
    porEspera: 'Attendre 24 heures',
    esperaTexto:
      "Si vous n'avez ni le code ni l'e-mail, demandez une attente de 24 heures. Vos chats sont avertis et peuvent l'annuler avec /cancelar_espera, au cas où une autre personne l'aurait demandée. À la fin, vous pourrez créer un nouveau PIN ; les actions à distance seront désactivées.",
    esperaPedir: "Commencer l'attente",
    esperaCancelar: "Annuler l'attente",
    esperaHasta: 'Vous pourrez créer un nouveau PIN à partir du {fecha}.',
    esperaLista: "L'attente est terminée : vous pouvez créer un nouveau PIN.",
    correoPin: "Saisissez votre PIN actuel pour associer l'e-mail.",
    correoCuales:
      "Le code peut arriver sur n'importe quelle adresse, y compris Outlook ou Hotmail. Pour l'envoyer, utilisez Gmail avec un mot de passe d'application ; Microsoft n'autorise plus l'envoi par mot de passe depuis Outlook ni Hotmail.",
    quitarCorreoTexto:
      "Si vous oubliez le PIN, vous ne pourrez le réinitialiser qu'avec le code de récupération ou en attendant 24 heures.",
    sinProveedorGuia:
      'Pour vous envoyer le code, l’app a besoin d’un compte qui envoie des e-mails. Le plus simple est votre Gmail : c’est prêt en une minute. Le code peut arriver à n’importe quelle adresse, Outlook ou Hotmail compris.',
    configurarGmail: 'Configurer avec Gmail',
  },
  gmail: {
    titulo: 'Comment envoyer avec votre Gmail',
    paso1:
      'Activez la validation en deux étapes de votre compte Google, si ce n’est pas déjà fait.',
    paso2:
      'Créez un mot de passe d’application (16 lettres). Ce n’est pas le mot de passe de votre compte et vous pouvez le supprimer à tout moment.',
    paso3:
      'Saisissez ci-dessous votre adresse Gmail comme utilisateur et collez ce mot de passe d’application. L’expéditeur se remplit tout seul.',
    boton: 'Créer un mot de passe d’application',
  },
  comandos: {
    proyectos: "Vos projets et s'ils sont démarrés",
    cancelar_espera: 'Arrête une attente de 24 heures pour réinitialiser le PIN',
    git: 'Branche, modifications non validées et derniers commits',
    captura: "Une photo de l'écran de cet ordinateur",
    tunel: "Ouvrir ou fermer le lien public d'un projet",
    compartidas: 'Ces commandes, les autorisations et le PIN valent aussi pour WhatsApp.',
  },
  wa: {
    resumen:
      'Recevez des avis et discutez avec votre ordinateur depuis WhatsApp. Deux voies : WAHA, associé par un code QR, et la voie officielle de Meta.',
    titulo: 'Discuter par WhatsApp',
    texto:
      'Demandez la même chose que sur Telegram : état des services, projets, captures, liens publics, modifications Git et questions à Zen-Pas, aussi par notes vocales. Même PIN et mêmes autorisations.',
    permisos: 'Autorisations et PIN',
    via: 'Comment se connecter',
    viaWaha: 'Code QR (WAHA)',
    viaMeta: 'Voie officielle de Meta',
    wahaTexto:
      "Gratuit et sans compte Meta. WAHA, logiciel libre, fonctionne dans un conteneur Docker ou Podman de cet ordinateur et s'associe comme WhatsApp Web.",
    wahaRiesgo:
      "WAHA n'est pas un canal officiel de Meta : WhatsApp pourrait suspendre le numéro. Avec les protections de l'application, le risque est faible : elle ne répond qu'à votre numéro, n'écrit jamais en premier ni à d'autres personnes, n'envoie pas de messages en masse et répond à un rythme humain (marque comme lu, affiche « en train d'écrire… » et espace les réponses). Le plus prudent est d'associer un second numéro.",
    metaTexto:
      "Sans risque pour votre numéro. Il faut les étapes 1 et 2 de l'assistant des avis, plus bas, et l'App Secret. Meta n'autorise les réponses que dans les 24 heures suivant votre dernier message.",
    telefono: 'Votre numéro WhatsApp',
    telefonoAyuda:
      "Avec l'indicatif du pays (par exemple, 57 300 123 4567). L'application ne répond qu'à ce numéro.",
    motor: 'Conteneur avec',
    tunel: 'Lien public avec',
    encender: 'Activer',
    apagar: 'Désactiver',
    encenderTitulo: 'Activer la discussion par WhatsApp ?',
    encenderBaja:
      'WAHA sera téléchargé (environ {mb} Mo, la première fois seulement) et démarré sur cet ordinateur.',
    encenderWaha: 'WAHA sera démarré sur cet ordinateur.',
    encenderMeta: "Un lien public sera ouvert ; il n'accepte que les messages signés par Meta.",
    fases: {
      apagado: 'Désactivée',
      descargando: 'Téléchargement de WAHA…',
      arrancando: 'Démarrage…',
      qr: 'En attente de la lecture du code',
      telefono: "Confirmez l'association sur votre téléphone",
      conectado: 'Connectée',
      tunel: 'Ouverture du lien…',
      registrando: "Envoi de l'adresse à Meta…",
      error: 'Connexion impossible',
    },
    qrTexto:
      'Sur votre téléphone, ouvrez WhatsApp › Appareils connectés › Connecter un appareil et scannez ce code. Il change toutes les quelques secondes.',
    qrAlt: 'Code QR pour associer WhatsApp',
    otroQr: 'Générer un autre code',
    vinculadoOtro: 'Associé : +{numero}. Envoyez-lui /ayuda depuis votre WhatsApp.',
    vinculadoPropio:
      'Votre propre numéro est associé : écrivez /ayuda dans la discussion avec vous-même.',
    listoMeta: 'Envoyez /ayuda au numéro de votre compte Meta.',
    secreto: 'App Secret de Meta',
    secretoAyuda:
      'Dans votre application Meta : Paramètres › Général › App Secret (clé secrète). Il sert à vérifier que chaque message vient de Meta. Il est enregistré chiffré.',
    secretoHay: 'App Secret enregistré.',
    webhookTexto:
      'La première fois seulement : dans Meta, ouvrez WhatsApp › Configuration, collez ces deux valeurs, cliquez sur « Vérifier et enregistrer » et activez le champ « messages ».',
    url: 'URL de rappel',
    verificacion: 'Jeton de vérification',
    webhookBien: 'Meta transmet bien les messages.',
    avisos: "Envoyer aussi les avis de l'application dans ce chat",
    desvincular: 'Dissocier',
    desvincularTitulo: 'Dissocier WhatsApp ?',
    desvincularTexto:
      'La session est fermée et ce qui était enregistré de cette discussion est supprimé de cet ordinateur.',
  },
  salir: {
    detalle:
      'Si vous les laissez actifs, vos projets continuent de fonctionner, application fermée.',
  },
  aislado: {
    titulo: 'Environnement isolé',
    texto:
      "Ouvre une console dans un conteneur jetable : il voit le dossier du projet en lecture seule, n'a pas de connexion et est supprimé à la sortie. Collez cette commande dans le terminal.",
    nota: "Il isole moins qu'une machine virtuelle, car il partage le noyau du système. Pour les programmes dont vous vous méfiez, utilisez Outils › Machines virtuelles.",
    requiere: 'Nécessite Docker ou Podman.',
  },
  codigos: {
    'telegram.prueba_requerida':
      "Pour créer un nouveau PIN, il faut le code de récupération, le code reçu par e-mail ou la fin de l'attente de 24 heures.",
    'telegram.recuperacion_incorrecta':
      'Le code de récupération est incorrect. Vérifiez chaque lettre et chaque chiffre.',
    'whatsapp.waha_fallo':
      "WAHA n'a pas répondu ou n'a pas pu être associé. Vérifiez que Docker ou Podman fonctionne et cliquez sur « Activer ».",
    'whatsapp.waha_puerto': 'Aucun port libre pour WAHA. Fermez un programme et réessayez.',
    'whatsapp.secreto_invalido':
      "L'App Secret n'est pas valide : 32 caractères, chiffres et lettres de a à f.",
    'whatsapp.webhook_rechazado':
      "Meta n'a pas accepté l'adresse. Vérifiez l'App Secret et les autorisations du jeton, puis réactivez.",
  },
};
