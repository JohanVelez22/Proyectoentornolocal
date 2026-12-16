/** Textos de la ronda de diseño del 15 dic (pl); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11ePl: typeof p11eEs = {
  hecho: {
    configurado: 'Skonfigurowano',
    listo: 'Gotowe',
    guardado: 'Zapisano',
    conectado: 'Połączono',
    pendiente: 'Oczekuje',
    sinConfigurar: 'Nie skonfigurowano',
  },
  ayuda: {
    nota: 'Nic nie jest wysyłane: Zen-Pas otworzy się z gotowym pytaniem, aby można je było sprawdzić.',
    ocultado: 'Klucze i nazwa użytkownika zostały ukryte.',
    queHacer: 'Co można zrobić',
  },
  juego: {
    descripcion:
      'Ćwicz i testuj PHP, JavaScript, Pythona, SQL, Go, Javę i Basha na tym, co jest zainstalowane na tym komputerze.',
  },
  inicio: {
    avisos: 'Powiadomienia tego komputera ({n})',
    avance: 'Ukończono kroków: {n} z {m}',
    todoListo: 'Wszystko gotowe: {n} z {m} kroków',
    iaInvitacion:
      'Lokalna SI (opcjonalnie): Zen-Pas może odpowiadać z Państwa komputera, bez internetu.',
  },
  servicios: {
    nadaPendiente: 'Nie ma nic do uruchomienia',
  },
  errores: {
    'herramientas.juego_archivo':
      'Tego pliku nie można tu otworzyć ani zapisać (musi to być plik tekstowy .php, .js, .py, .sql, .go, .java lub .sh do 256 KiB).',
  },
};
