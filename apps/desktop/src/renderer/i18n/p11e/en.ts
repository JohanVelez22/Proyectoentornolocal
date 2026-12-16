/** Textos de la ronda de diseño del 15 dic (en); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eEn: typeof p11eEs = {
  hecho: {
    configurado: 'Set up',
    listo: 'Ready',
    guardado: 'Saved',
    conectado: 'Connected',
    pendiente: 'Pending',
    sinConfigurar: 'Not set up',
  },
  ayuda: {
    nota: 'Nothing is sent: Zen-Pas opens with the question written so you can review it.',
    ocultado: 'Keys and your user name were hidden.',
    queHacer: 'What you can do',
  },
  juego: {
    descripcion:
      'Practice and try out PHP, JavaScript, Python, SQL, Go, Java and Bash with what is installed on this computer.',
  },
  inicio: {
    avisos: 'Notices from this computer ({n})',
    avance: '{n} of {m} steps done',
    todoListo: 'All set: {n} of {m} steps',
    iaInvitacion: 'Local AI (optional): Zen-Pas can answer from your computer, with no internet.',
  },
  servicios: {
    nadaPendiente: 'Nothing left to start',
  },
  errores: {
    'herramientas.juego_archivo':
      'That file cannot be opened or saved here (it must be a text .php, .js, .py, .sql, .go, .java or .sh file of up to 256 KiB).',
  },
};
