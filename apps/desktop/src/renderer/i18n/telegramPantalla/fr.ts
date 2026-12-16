import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en fr. Misma forma que `es.ts`. */
export const telegramPantallaFr: TextosTelegramPantalla = {
  descripcion:
    'Votre bot Telegram : connexion, conversation, modèle qui répond, événements, commandes autorisées et PIN de sécurité.',
  etiquetaPestanas: 'Sections de Telegram',
  pestanas: {
    conexion: 'Connexion',
    conversacion: 'Conversation',
    modelo: 'Modèle',
    eventos: 'Événements',
    comandos: 'Commandes et autorisations',
    seguridad: 'Sécurité (PIN)',
  },
  tarjetaAjustes: {
    texto:
      'Telegram a son propre écran : connexion, conversation, modèle qui répond et événements.',
    abrir: 'Ouvrir Telegram',
  },
  modelo: {
    titulo: 'Modèle qui répond',
    ayuda:
      "Le texte libre du chat est traité par Zen-Pas avec le modèle choisi ici : un modèle de cet ordinateur ou n'importe quel fournisseur configuré dans IA.",
    responde: 'Répond avec : {modelo}',
    sinModelo:
      "Aucun modèle n'est disponible pour le moment : le bot indiquera dans le chat qu'il ne peut pas répondre.",
    nube: 'Les messages du chat Telegram seront envoyés à {proveedor}.',
    nubeAyuda:
      'Le bot vous le signalera dans le chat la première fois et attendra votre « Oui ». La garde des secrets reste active : un message contenant des clés ne part pas.',
    ultima: 'Dernière réponse : {modelo}, {segundos} s.',
    lentaTitulo: 'Le modèle local met du temps à répondre',
    lenta:
      'La dernière réponse a pris {segundos} s. Essayez un modèle local plus léger ou un modèle dans le cloud (le texte du chat quittera alors votre ordinateur).',
    irIa: 'Voir les modèles dans IA',
    escribiendo: 'Pendant que le modèle réfléchit, le chat affiche « écrit… ».',
  },
  conversacion: {
    titulo: 'Conversation',
    ayuda:
      'Ce que le chat associé a reçu et envoyé, sans le jeton ni les clés. Conservé uniquement sur cet ordinateur.',
    verComoChat: 'Afficher comme un chat',
    mensajeRecibido: 'Message reçu à {hora}',
    mensajeEnviado: 'Message envoyé à {hora}',
    sistema: 'Système',
  },
  eventos: {
    titulo: 'Événements',
    ayuda:
      'Chaque message, commande et réponse du bot, avec son id, le chat, le résultat et sa durée. Ne contient jamais le jeton ni les clés.',
    tope: 'Les {n} derniers événements sont conservés.',
    vacio: 'Aucun événement pour le moment.',
    columnas: {
      id: 'Id',
      hora: 'Heure',
      chat: 'Chat',
      usuario: 'Utilisateur',
      tipo: 'Type',
      resumen: 'Résumé',
      resultado: 'Résultat',
      duracion: 'Durée',
    },
    tipos: {
      mensaje: 'Message',
      comando: 'Commande',
      respuesta: 'Réponse',
      pin: 'PIN',
      seguridad: 'Sécurité',
    },
    resultados: {
      ok: 'Réussi',
      error: 'Erreur',
      ignorado: 'Ignoré',
      limitado: 'Limite',
      pendiente: 'En cours',
    },
    pin: {
      correcto: 'PIN correct',
      incorrecto: 'PIN incorrect',
    },
    exportar: 'Exporter en CSV',
    exportado: 'CSV enregistré.',
    verEnRegistros: 'Voir dans Journaux',
    borrar: 'Effacer les événements',
    borrarTitulo: 'Effacer les événements Telegram ?',
    borrarTexto: 'Efface la liste des événements de cet ordinateur. Rien ne change dans Telegram.',
    errorExportar: "Impossible d'exporter le CSV",
  },
  conexionPin: {
    texto:
      'Les actions depuis le chat (allumer, éteindre, redémarrer ou arrêter) sont désactivées par défaut et demandent toujours un PIN créé ici, dans l’app.',
    comandos: 'Commandes et autorisations',
    seguridad: 'Sécurité (PIN)',
  },
  indicador: {
    bloqueado: 'Telegram : actions à distance bloquées',
    notificacionTitulo: 'Actions à distance de Telegram bloquées',
    notificacion:
      'Il y a eu 5 PIN incorrects. Les actions depuis le chat sont bloquées jusqu’à {hora}. Telegram a aussi été averti.',
  },
  comandos: {
    titulo: 'Commandes et autorisations',
    ayuda:
      'Le bot n’accepte que cette liste fermée de commandes. Il n’exécute jamais de commandes libres : le texte libre reçoit la réponse de Zen-Pas, qui ne peut rien modifier.',
    consultasTitulo: 'Consultations (sans PIN)',
    accionesTitulo: 'Actions (demandent le PIN)',
    accionesAyuda:
      'Elles modifient quelque chose sur cet ordinateur. Elles sont désactivées par défaut : activez seulement celles dont vous avez besoin. Chacune demande votre PIN et n’accepte que des services ou processus existants.',
    sinPin: 'Pour activer des actions, créez d’abord un PIN.',
    irSeguridad: 'Aller à Sécurité (PIN)',
    limite:
      'Au plus {n} actions par minute. Chaque commande et le résultat du PIN sont gardés dans Événements.',
    errorGuardar: 'Impossible d’enregistrer les autorisations',
    consultas: {
      estado: 'État des services',
      servicios: 'Services et processus avec leur id',
      disco: 'Espace disque libre',
      eventos: 'Derniers événements du bot',
      ayuda: 'Liste des commandes',
      recuperar_pin: 'Envoie un code à votre e-mail de récupération (jamais au chat)',
    },
    acciones: {
      encender: 'Allumer un service',
      apagar: 'Éteindre un service',
      reiniciar: 'Redémarrer un service',
      detener_proceso: 'Arrêter un processus de projet',
    },
  },
  seguridad: {
    pinTitulo: 'PIN des actions à distance',
    pinAyuda:
      'Les actions depuis Telegram demandent ce PIN. Il se crée et se modifie seulement ici, jamais depuis le chat. Seule une empreinte chiffrée (scrypt) est gardée : personne ne peut le lire.',
    sinPin: 'Il n’y a pas encore de PIN : les actions à distance ne peuvent pas être utilisées.',
    conPin: 'PIN créé. Il vous reste {n} essais avant le blocage.',
    pinNuevo: 'Nouveau PIN',
    pinRepetir: 'Répétez le PIN',
    pinActual: 'PIN actuel',
    pinFormato: 'De 6 à 12 chiffres.',
    pinCorto: '8 chiffres ou plus sont recommandés : un PIN court est plus facile à deviner.',
    noCoinciden: 'Les PIN ne correspondent pas.',
    crear: 'Créer le PIN',
    cambiar: 'Changer le PIN',
    quitar: 'Supprimer le PIN',
    quitarTitulo: 'Supprimer le PIN ?',
    quitarTexto:
      'Les actions à distance seront désactivées. Saisissez le PIN actuel pour confirmer.',
    creado: 'PIN créé.',
    cambiado: 'PIN changé.',
    quitado: 'PIN supprimé. Les actions à distance ont été désactivées.',
    error: 'Impossible de terminer l’action avec le PIN',
    bloqueoTitulo: 'Actions à distance bloquées',
    bloqueo:
      'Il y a eu 5 PIN incorrects. Les actions depuis le chat sont bloquées jusqu’à {hora}. Le prochain blocage durera plus longtemps.',
    comoFunciona:
      'Après 5 PIN incorrects, les actions sont bloquées {minutos} min (et le double à chaque fois). Le message contenant le PIN est effacé du chat dès son arrivée.',
    olvidoTitulo: 'PIN oublié ?',
    olvidoAyuda: 'Il ne peut être réinitialisé qu’ici, sur cet ordinateur. Telegram sera averti.',
    olvidoConCorreo: 'Un code sera envoyé à {correo}. Saisissez-le ici avec le nouveau PIN.',
    olvidoSinCorreo:
      'Il n’y a pas d’e-mail de récupération : en confirmant, le nouveau PIN remplace l’ancien.',
    enviarCodigo: 'Envoyer le code',
    codigo: 'Code reçu par e-mail',
    restablecer: 'Réinitialiser le PIN',
    restablecerTitulo: 'Réinitialiser le PIN ?',
    restablecerTexto:
      'L’ancien PIN ne fonctionnera plus, le blocage sera levé et Telegram sera averti.',
    restablecido: 'PIN réinitialisé.',
    codigoEnviado: 'Code envoyé. Consultez votre e-mail : il est valable 10 minutes.',
    correoTitulo: 'E-mail de récupération (facultatif)',
    correoAyuda:
      'Si vous oubliez le PIN, le code pour le réinitialiser arrive ici. Il est envoyé avec un fournisseur SMTP de Courrier, par une connexion chiffrée (TLS) ; son mot de passe reste chiffré sur cet ordinateur.',
    correoVinculado: 'Associé : {correo} (avec {proveedor}).',
    sinProveedores:
      'Configurez d’abord un fournisseur d’e-mail avec son mot de passe dans Courrier.',
    irCorreo: 'Ouvrir Courrier',
    direccion: 'Adresse e-mail',
    proveedor: 'Fournisseur SMTP',
    enviarVerificacion: 'Envoyer le code de vérification',
    verificar: 'Vérifier',
    vincularTitulo: 'Envoyer un code à {correo} ?',
    vincularTexto: 'Un vrai e-mail sera envoyé avec {proveedor}. Au plus 3 codes par heure.',
    vinculado: 'E-mail de récupération associé.',
    cambiarCorreo: 'Changer l’e-mail',
    quitarCorreo: 'Supprimer l’e-mail',
    quitarCorreoTitulo: 'Supprimer l’e-mail de récupération ?',
    quitarCorreoTexto: 'Si vous oubliez le PIN, vous pourrez le réinitialiser ici sans code.',
    restantes: 'Vous pouvez demander encore {n} codes cette heure-ci.',
    autorizarAyuda:
      'Pour changer ou supprimer l’e-mail, saisissez votre PIN actuel ou le code qui sera envoyé à {correo}.',
    enviarCodigoActual: 'Envoyer un code à mon e-mail actuel',
    codigoActual: 'Code de l’e-mail actuel',
    cancelar: 'Annuler',
  },
  q9: {
    pasos: {
      titulo: 'Mise en route',
      hecho: 'Fait',
      pendiente: 'En attente',
      token: 'Collez le jeton du bot',
      tokenSiguiente: 'Demandez-le à @BotFather avec /newbot et collez-le ci-dessous.',
      encender: 'Allumez le bot',
      encenderSiguiente: 'Activez « {interruptor}» et attendez que l’état indique « {conectado}».',
      start: 'Envoyez /start à {bot}',
      startSiguiente: 'Ouvrez le chat du bot dans Telegram et envoyez /start.',
      confirmar: 'Confirmez le chat dans l’app',
      confirmarSiguiente: 'Cliquez sur « {aprobar}» dans la demande qui apparaît plus bas.',
      listo: 'Tout est prêt : le bot ne répond qu’à votre chat.',
      abrirTelegram: 'Ouvrir dans Telegram',
      copiarStart: 'Copier /start',
      copiado: '/start copié',
      suBot: 'votre bot',
    },
    ignorado: 'Un message de {usuario} qui n’est pas /start est arrivé : envoyez /start.',
    webhook: {
      titulo: 'Ce bot a un webhook actif',
      texto:
        'Telegram remet les messages de ce bot à une autre adresse, donc WolfCore Dev ne peut pas les lire. Si le bot sert uniquement à WolfCore Dev, supprimez le webhook.',
      quitar: 'Supprimer le webhook',
      confirmarTitulo: 'Supprimer le webhook ?',
      confirmarTexto:
        'Le programme ou service qui utilisait ce webhook ne recevra plus les messages de ce bot. Les messages en attente ne sont pas effacés.',
      quitado: 'Webhook supprimé : le bot écoute de nouveau.',
    },
    comprobarToken: 'Vérifier le jeton',
    enviarPrueba: 'Envoyer un message de test',
    pruebaEnviada: 'Message de test envoyé à votre chat.',
    pruebaSinChat: 'Associez un chat pour envoyer un message de test.',
    nube: {
      ayuda:
        'Par sécurité, l’autorisation d’envoyer les messages du chat vers le cloud ne se donne qu’ici, jamais depuis Telegram. La protection des secrets reste active.',
      permitir: 'Autoriser l’envoi',
      retirar: 'Retirer l’autorisation',
      confirmarTitulo: 'Envoyer les messages du chat à {proveedor} ?',
      confirmarTexto:
        'Ce que vous écrivez ou dictez dans Telegram quittera votre ordinateur vers ce fournisseur. Vous pouvez retirer l’autorisation à tout moment.',
      pendiente:
        'Tant que vous ne l’autorisez pas, le bot répond dans le chat que cela s’accepte dans l’app.',
    },
    voz: {
      titulo: 'Répondre par la voix',
      ayuda:
        'En plus du texte, le bot peut envoyer la réponse en note vocale, créée sur cet ordinateur avec la voix naturelle choisie dans IA › Voix.',
      modos: {
        nunca: 'Jamais',
        voz: 'Quand on lui parle en audio',
        siempre: 'Toujours',
      },
      usa: 'Voix : {voz}',
      sinNeuronal:
        'La voix de lecture choisie dans IA › Voix n’est pas une voix naturelle : le bot répond seulement par texte.',
      irVoz: 'Choisir la voix dans IA › Voix',
    },
    chat: {
      hoy: 'Aujourd’hui',
      ayer: 'Hier',
      entregado: 'Remis',
      notaVoz: 'Note vocale',
      transcripcion: 'Transcription',
      sinAudio: 'L’audio n’est pas conservé : seulement sa transcription.',
      respuestaVoz: 'Réponse vocale',
      avatar: 'Zen-Pas',
    },
    eventos: {
      copiarId: 'Copier l’id',
      idCopiado: 'Id copié',
    },
  },
};
