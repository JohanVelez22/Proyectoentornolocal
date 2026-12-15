import type { TextosP11d } from './es';

/** P11 (fr). Misma forma que `es.ts`. */
export const p11dFr: TextosP11d = {
  git: {
    pestana: 'Nouveautés',
    boton: (n: number): string => `Nouveautés (${n})`,
    botonAyuda:
      'Nouveaux commits du dépôt distant et, avec GitHub connecté, nouvelles issues, pull requests et commentaires.',
    descripcion:
      'Ce qu’il y a de nouveau sur le dépôt distant de ce projet. Rien ne change dans votre dossier tant que vous n’appuyez pas sur « Récupérer les modifications ».',
    commitsTitulo: (rama: string): string => `Nouveaux commits sur ${rama}`,
    commitsNinguno: 'Aucun nouveau commit sur le dépôt distant.',
    sinRevisar:
      'Le dépôt distant de ce projet n’a pas encore été consulté. Appuyez sur « Actualiser » pour le voir maintenant.',
    sinRemoto: 'Cette branche ne suit aucune branche distante : il n’y a rien à récupérer.',
    errorRemoto:
      'Impossible de consulter le dépôt distant. Vérifiez la connexion et que Git a accès au dépôt (essayez « git fetch » dans le Terminal), puis appuyez sur « Actualiser ».',
    yMas: (n: number): string => `…et ${n} de plus.`,
    traer: 'Récupérer les modifications',
    consultado: (fecha: string): string => `Consulté : ${fecha}`,
    actualizar: 'Actualiser',
    githubTitulo: 'Sur GitHub',
    githubNinguna: 'Aucune nouvelle issue, pull request ni commentaire.',
    githubSinSesion:
      'Connectez votre compte GitHub pour voir ici les nouvelles issues, pull requests et commentaires de ce dépôt.',
    githubError:
      'Impossible de consulter GitHub. Vérifiez la connexion et que votre compte a accès à ce dépôt, puis appuyez sur « Actualiser ».',
    githubLimite:
      'GitHub a demandé d’attendre avant une nouvelle consultation. Les derniers éléments connus sont affichés ; réessayez plus tard.',
    githubNota:
      'Lecture seule : « Marquer comme lu » est enregistré sur cet ordinateur, pas sur GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Commentaire',
    abrir: 'Ouvrir',
    marcarLeido: 'Marquer comme lu',
    marcarTodo: 'Tout marquer comme lu',
    nuevo: 'Nouveau',
    errorAccion: 'L’action n’a pas pu être effectuée',
    ajustesIndice: 'Historique, Git et e-mail',
  },
  remoto: {
    canalEtiqueta: 'Canal de contrôle à distance',
    telegramResumen:
      'Gratuit. Il faut un compte Telegram et un bot créé avec @BotFather (environ deux minutes). Il permet de recevoir des alertes et de donner des ordres depuis votre discussion.',
    whatsappResumen:
      'Alertes uniquement. Utilise l’API officielle de Meta (WhatsApp Cloud API) : il faut un compte développeur Meta et Meta facture chaque alerte remise.',
    necesitaTitulo: 'Ce qu’il vous faut',
    necesita1:
      'Un compte développeur Meta et une application avec le produit WhatsApp. Leur création est gratuite.',
    necesita2:
      'Un numéro d’entreprise. Meta fournit un numéro de test gratuit, qui n’écrit qu’aux numéros que vous autorisez (cinq au plus). Pour un usage régulier, enregistrez votre propre numéro, non utilisé dans l’application WhatsApp.',
    necesita3: 'Un jeton d’accès permanent et un modèle de message approuvé par Meta.',
    cuestaTitulo: 'Ce que cela coûte',
    cuesta1:
      'Meta facture chaque message remis selon le pays du numéro qui le reçoit. Consultez le tarif en vigueur avant d’activer les alertes.',
    cuesta2:
      'WolfCore Dev ne facture rien et n’utilise aucun intermédiaire : les messages vont de votre ordinateur à Meta. Pour limiter la dépense, dix alertes au plus sont envoyées par heure.',
    verTarifas: 'Voir les tarifs de Meta',
    soloAvisos:
      'WhatsApp ne sert qu’à envoyer des alertes. Recevoir des ordres exigerait de publier un serveur sur Internet ; pour donner des ordres depuis le téléphone, utilisez Telegram. Aucun outil automatisant WhatsApp Web n’est utilisé : Meta bloque les numéros qui le font.',
    asistenteTitulo: 'Configurer les alertes WhatsApp',
    p1Titulo: 'Créez l’application chez Meta et copiez ses identifiants',
    p1Texto:
      'Dans Meta for Developers, créez une application et ajoutez le produit WhatsApp. Dans « Configuration de l’API », vous verrez l’identifiant du numéro de téléphone et celui du compte WhatsApp Business : copiez-les ici (chiffres uniquement ; ce n’est pas le numéro de téléphone).',
    abrirMeta: 'Ouvrir Meta for Developers',
    idNumero: 'Identifiant du numéro de téléphone',
    idCuenta: 'Identifiant du compte WhatsApp Business',
    p2Titulo: 'Collez le jeton d’accès',
    p2Texto:
      'Le jeton temporaire du tableau de bord expire en quelques heures. Pour des alertes continues, créez un utilisateur système dans les paramètres de l’entreprise et générez un jeton permanent avec les autorisations whatsapp_business_messaging et whatsapp_business_management.',
    token: 'Jeton d’accès',
    tokenGuardado: (final: string): string =>
      `Jeton enregistré (se termine par ${final}). Il est stocké chiffré sur cet ordinateur.`,
    guardarComprobar: 'Enregistrer et vérifier',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta le reconnaît : ${telefono} · ${nombre}`,
    borrarToken: 'Supprimer le jeton',
    borrarTokenTexto:
      'Supprimer le jeton WhatsApp de cet ordinateur ? Les alertes WhatsApp seront désactivées.',
    p3Titulo: 'Indiquez votre numéro WhatsApp',
    p3Texto:
      'C’est le numéro qui recevra les alertes, avec l’indicatif du pays (par exemple 57 300 123 4567). Si vous utilisez le numéro de test de Meta, ajoutez d’abord votre numéro à la liste des destinataires dans le tableau de bord de l’API.',
    destino: 'Numéro qui reçoit les alertes',
    p4Titulo: 'Envoyez un message de test',
    p4Texto:
      'Le modèle « hello_world » que Meta crée avec chaque compte est envoyé. S’il arrive, le jeton, les identifiants et votre numéro sont corrects.',
    probar: 'Envoyer un message de test',
    probarTitulo: 'Envoyer un message de test ?',
    probarTexto: (numero: string): string =>
      `Un vrai message WhatsApp sera envoyé au ${numero}. Meta peut le facturer selon son tarif.`,
    enviado: 'Message envoyé. Consultez votre WhatsApp.',
    p5Titulo: 'Créez le modèle d’alerte',
    p5Texto:
      'Meta n’autorise les alertes qu’avec des modèles approuvés (les messages libres ne valent que pendant les 24 heures suivant votre message au numéro). Créez celui-ci dans le Gestionnaire WhatsApp › Modèles de message, avec la catégorie « Utilitaire ». L’examen prend en général quelques minutes et au plus un jour.',
    plantillaNombre: 'Nom du modèle',
    plantillaIdioma: 'Code de langue (es, fr, en_US…)',
    plantillaCuerpoTitulo: 'Corps du modèle (à copier tel quel)',
    plantillaCuerpo: 'Alerte WolfCore Dev : {{1}}. Détail : {{2}}. Envoyé depuis votre ordinateur.',
    plantillaEjemplos:
      'Exemples pour les variables : {{1}} « Service arrêté » et {{2}} « Nginx s’est arrêté ».',
    comprobarPlantilla: 'Enregistrer et vérifier le modèle',
    probarPlantilla: 'Tester avec ce modèle',
    estadoAprobada: 'Approuvé par Meta.',
    estadoPendiente: 'En cours d’examen : vérifiez de nouveau dans quelques minutes.',
    estadoRechazada:
      'Meta l’a rejeté ou mis en pause : consultez le motif dans le Gestionnaire WhatsApp, corrigez-le et vérifiez de nouveau.',
    estadoOtroIdioma:
      'Il existe, mais avec un autre code de langue : saisissez ici celui choisi à la création.',
    estadoNoExiste:
      'Aucun modèle de ce nom dans ce compte : créez-le avec le nom exact et vérifiez de nouveau.',
    ejemploTitulo: 'Message de test',
    ejemploCuerpo: 'Si vous lisez ceci, les alertes WhatsApp fonctionnent',
    p6Titulo: 'Activez les alertes et choisissez lesquelles',
    p6Texto:
      'Chaque alerte cochée est envoyée avec votre modèle : au plus une par minute pour la même origine et dix par heure.',
    activar: 'Envoyer les alertes par WhatsApp',
    ultimoBien: (fecha: string): string => `Dernier envoi : ${fecha}. Meta l’a accepté.`,
    ultimoMal: (fecha: string, motivo: string): string =>
      `Dernier envoi : ${fecha}. Échec : ${motivo}`,
    omitidos: (n: number): string =>
      `${n} alertes n’ont pas été envoyées à cause de la limite de fréquence.`,
    desvincular: 'Retirer WhatsApp',
    desvincularTexto:
      'Supprimer le jeton et toute la configuration WhatsApp de cet ordinateur ? Rien ne change chez Meta.',
  },
  ia: {
    avisoGratis:
      'Les offres gratuites ont des limites qui changent souvent, et certains fournisseurs utilisent ce que vous envoyez pour améliorer leurs modèles. N’envoyez ni clés, ni données personnelles, ni code privé par une offre gratuite. Utilisez toujours votre propre clé : les services qui distribuent les clés d’autres personnes ne sont pas fiables et ne sont pas proposés ici.',
    entrena: 'Son offre gratuite peut utiliser ce que vous envoyez pour améliorer ses modèles.',
    freeTexto:
      'Programme open source (FreeLLMAPI) à installer sur votre ordinateur ; il réunit sous une seule adresse les offres gratuites de plusieurs fournisseurs. Vous ajoutez vos propres clés ; il n’utilise celles de personne d’autre. Comme clé, collez la clé unifiée que le programme affiche.',
    freeAviso:
      'Prévu pour des essais personnels : chaque fournisseur garde ses limites et ses conditions d’utilisation des données. Il doit être en marche sur votre ordinateur pour répondre.',
    freeRepositorio: 'Voir le dépôt et comment l’installer',
    enSuEquipo: 'Sur votre ordinateur',
  },
  codigos: {
    'whatsapp.argumento_invalido': 'Valeur non valide : {campo}. Vérifiez-la et réessayez.',
    'whatsapp.token_invalido':
      'Ce texte ne ressemble pas à un jeton d’accès Meta. Copiez-le en entier depuis le tableau de bord de l’application, sans espaces.',
    'whatsapp.token_rechazado':
      'Meta a refusé le jeton : il a expiré ou a été révoqué. Générez-en un nouveau (de préférence permanent, d’un utilisateur système) et collez-le à l’étape 2.',
    'whatsapp.sin_permiso':
      'Le jeton n’a pas d’autorisation pour ce numéro. Accordez-lui les autorisations whatsapp_business_messaging et whatsapp_business_management et attribuez le compte WhatsApp à l’utilisateur système.',
    'whatsapp.destino_no_permitido':
      'Meta n’autorise pas l’envoi à ce numéro. Avec le numéro de test, ajoutez-le d’abord à la liste des destinataires dans le tableau de bord de l’API.',
    'whatsapp.plantilla':
      'Meta n’accepte pas le modèle : il n’existe pas avec ce nom et cette langue, n’est pas approuvé ou ses variables ne correspondent pas. Vérifiez-le à l’étape 5.',
    'whatsapp.limite':
      'Meta a limité les envois pour le moment. Attendez quelques minutes avant de réessayer.',
    'whatsapp.no_entregable':
      'Le message n’a pas pu être remis. Vérifiez que le numéro a WhatsApp et comporte l’indicatif du pays.',
    'whatsapp.pago':
      'Meta exige un moyen de paiement valide sur le compte WhatsApp Business. Ajoutez-le dans les paramètres de l’entreprise.',
    'whatsapp.dato_rechazado':
      'Meta a refusé une valeur. Vérifiez les identifiants de l’étape 1 et le numéro de destination.',
    'whatsapp.fallo': 'Meta a répondu par une erreur (code {estado}). Réessayez plus tard.',
    'whatsapp.sin_red':
      'Connexion à Meta impossible. Vérifiez votre connexion Internet et réessayez.',
    'whatsapp.sin_confirmar': 'Confirmez l’action dans la boîte de dialogue avant de continuer.',
    'whatsapp.incompleto':
      'Configuration incomplète : terminez les étapes précédentes de l’assistant (identifiant, jeton et numéro de destination).',
  },
};
