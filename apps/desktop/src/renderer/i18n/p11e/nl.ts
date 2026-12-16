/** Textos de la ronda de diseño del 15 dic (nl); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eNl: typeof p11eEs = {
  hecho: {
    configurado: 'Ingesteld',
    listo: 'Klaar',
    guardado: 'Opgeslagen',
    conectado: 'Verbonden',
    pendiente: 'In afwachting',
    sinConfigurar: 'Niet ingesteld',
  },
  ayuda: {
    nota: 'Er wordt niets verzonden: Zen-Pas opent met de vraag al ingevuld, zodat u die kunt nalezen.',
    ocultado: 'Sleutels en uw gebruikersnaam zijn verborgen.',
    queHacer: 'Wat u kunt doen',
  },
  juego: {
    descripcion:
      'Oefen en probeer PHP, JavaScript, Python, SQL, Go, Java en Bash uit met wat op deze computer staat.',
  },
  inicio: {
    avisos: 'Meldingen van deze computer ({n})',
    avance: '{n} van {m} stappen klaar',
    todoListo: 'Alles klaar: {n} van {m} stappen',
    iaInvitacion:
      'Lokale AI (optioneel): Zen-Pas kan vanaf uw computer antwoorden, zonder internet.',
  },
  servicios: {
    nadaPendiente: 'Niets om te starten',
  },
  errores: {
    'herramientas.juego_archivo':
      'Dit bestand kan hier niet worden geopend of opgeslagen (het moet een tekstbestand .php, .js, .py, .sql, .go, .java of .sh van maximaal 256 KiB zijn).',
  },
};
