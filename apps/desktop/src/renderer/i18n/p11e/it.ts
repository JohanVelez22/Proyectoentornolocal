/** Textos de la ronda de diseño del 15 dic (it); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eIt: typeof p11eEs = {
  hecho: {
    configurado: 'Configurato',
    listo: 'Pronto',
    guardado: 'Salvato',
    conectado: 'Connesso',
    pendiente: 'In attesa',
    sinConfigurar: 'Non configurato',
  },
  ayuda: {
    nota: 'Non viene inviato nulla: Zen-Pas si apre con la domanda già scritta, così può rivederla.',
    ocultado: 'Le chiavi e il Suo nome utente sono stati nascosti.',
    queHacer: 'Che cosa può fare',
  },
  juego: {
    descripcion:
      'Eserciti e provi PHP, JavaScript, Python, SQL, Go, Java e Bash con ciò che è installato su questo computer.',
  },
  inicio: {
    avisos: 'Avvisi del computer ({n})',
    avance: '{n} di {m} passaggi completati',
    todoListo: 'Tutto pronto: {n} di {m} passaggi',
    iaInvitacion:
      'IA locale (facoltativa): Zen-Pas può rispondere dal suo computer, senza internet.',
  },
  servicios: {
    nadaPendiente: 'Niente da avviare',
  },
  errores: {
    'herramientas.juego_archivo':
      'Questo file non può essere aperto né salvato qui (deve essere un testo .php, .js, .py, .sql, .go, .java o .sh fino a 256 KiB).',
  },
};
