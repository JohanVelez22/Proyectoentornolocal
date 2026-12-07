import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en fr. Misma forma que `es.ts`. */
export const telegramPantallaFr: TextosTelegramPantalla = {
  descripcion:
    'Votre bot Telegram : connexion, conversation, modèle qui répond et événements. Cette partie ne fait que répondre aux questions : elle n\'exécute aucune action depuis le chat.',
  etiquetaPestanas: 'Sections de Telegram',
  pestanas: {
    conexion: 'Connexion',
    conversacion: 'Conversation',
    modelo: 'Modèle',
    eventos: 'Événements',
  },
  proximamente: 'Bientôt disponible',
  proximos: {
    comandos: 'Commandes et autorisations',
    comandosAyuda: 'Choisir les ordres que le bot accepte et qui peut les utiliser.',
    seguridad: 'Sécurité (PIN)',
    seguridadAyuda: 'Demander un PIN avant toute action depuis le chat.',
  },
  tarjetaAjustes: {
    texto:
      'Telegram a son propre écran : connexion, conversation, modèle qui répond et événements.',
    abrir: 'Ouvrir Telegram',
  },
  modelo: {
    titulo: 'Modèle qui répond',
    ayuda:
      'Le texte libre du chat est traité par Zen-Pas avec le modèle choisi ici : un modèle de cet ordinateur ou n\'importe quel fournisseur configuré dans IA.',
    responde: 'Répond avec : {modelo}',
    sinModelo:
      'Aucun modèle n\'est disponible pour le moment : le bot indiquera dans le chat qu\'il ne peut pas répondre.',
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
    tipos: { mensaje: 'Message', comando: 'Commande', respuesta: 'Réponse' },
    resultados: {
      ok: 'Réussi',
      error: 'Erreur',
      ignorado: 'Ignoré',
      limitado: 'Limite',
      pendiente: 'En cours',
    },
    exportar: 'Exporter en CSV',
    exportado: 'CSV enregistré.',
    verEnRegistros: 'Voir dans Journaux',
    borrar: 'Effacer les événements',
    borrarTitulo: 'Effacer les événements Telegram ?',
    borrarTexto: 'Efface la liste des événements de cet ordinateur. Rien ne change dans Telegram.',
    errorExportar: 'Impossible d\'exporter le CSV',
  },
};

