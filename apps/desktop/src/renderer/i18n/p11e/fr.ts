/** Textos de la ronda de diseño del 15 dic (fr); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eFr: typeof p11eEs = {
  hecho: {
    configurado: 'Configuré',
    listo: 'Prêt',
    guardado: 'Enregistré',
    conectado: 'Connecté',
    pendiente: 'En attente',
    sinConfigurar: 'Non configuré',
  },
  ayuda: {
    nota: 'Rien n’est envoyé : Zen-Pas s’ouvre avec la question déjà écrite pour que vous la relisiez.',
    ocultado: 'Les clés et votre nom d’utilisateur ont été masqués.',
    queHacer: 'Ce que vous pouvez faire',
  },
  juego: {
    descripcion:
      'Exercez-vous et testez PHP, JavaScript, Python, SQL, Go, Java et Bash avec ce qui est installé sur cet ordinateur.',
  },
  inicio: {
    avisos: 'Avis de cet ordinateur ({n})',
    avance: '{n} étapes sur {m} terminées',
    todoListo: 'Tout est prêt : {n} étapes sur {m}',
    iaInvitacion:
      'IA locale (facultatif) : Zen-Pas peut répondre depuis votre ordinateur, sans internet.',
  },
  servicios: {
    nadaPendiente: 'Rien à démarrer',
  },
  errores: {
    'herramientas.juego_archivo':
      'Ce fichier ne peut pas être ouvert ni enregistré ici (il doit être un fichier texte .php, .js, .py, .sql, .go, .java ou .sh d’au plus 256 Kio).',
  },
};
