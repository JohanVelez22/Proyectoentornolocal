/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Nl: TextosR26 = {
  recorridos: {
    noMientrasCorre: 'Verwijderen kan niet terwijl een doorloop loopt.',
    paraguas: {
      titulo: 'Project nakijken',
      funcionamiento: 'Werking',
      seguridad: 'Beveiliging',
    },
    titulo: 'Routes',
    intro:
      'Tests die door je lokale site lopen zoals een persoon dat zou doen: elke stap laat een schermafbeelding achter en als er iets misgaat, vertellen we je bij welke stap en hoe je het oplost.',
    aviso:
      'Ze draaien alleen tegen de lokale site van het project. Testgegevens worden apart versleuteld opgeslagen, nooit in het routebestand zelf.',
    sinRecorridos: 'Dit project heeft nog geen routes.',
    sinRecorridosNota:
      'Maak er een of beschrijf hem aan de AI. Ze worden opgeslagen als leesbare .md-bestanden in .wolfcore/recorridos, zodat je ze samen met je project kunt versiebeheren.',
    paso: 'stap',
    pasos: 'stappen',
    noSePudoLeer: 'Deze route kon niet worden gelezen',
    correr: 'Uitvoeren',
    correrTodos: 'Alles uitvoeren',
    nuevo: 'Nieuwe route',
    generarIa: 'Genereren met AI',
    probarIa: 'Testen met AI',
    ia: {
      describe: 'Beschrijf in gewone taal de doorloop die u wilt testen',
      marcador:
        'Bijvoorbeeld: ga naar /login, typ het e-mailadres en wachtwoord, klik «Inloggen» en controleer dat «Dashboard» verschijnt.',
      generar: 'Doorloop genereren',
      generado: 'Doorloop gegenereerd. Bekijk en probeer het.',
      errorGenerar: 'Kon geen doorloop genereren. Beschrijf het wat uitgebreider.',
      probar: 'Nu testen',
      probado: 'Doorloop getest en opgeslagen. Controleer het.',
      errorProbar: 'De test kon niet worden voltooid. Beschrijf het gedetailleerder.',
      avisoNubePaginas:
        "De inhoud van uw lokale pagina's wordt naar {proveedor} verzonden. Doorgaan?",
    },
    informeAgente: 'Gemaakt door «Testen met AI»',
    credenciales: {
      titulo: 'Testgegevens van het project',
      descripcion:
        'Zodat «Testen met AI» kan inloggen. Versleuteld op uw apparaat opgeslagen; de AI verwijst er alleen met de naam naar en ziet de waarde nooit.',
      campo: 'Naam (bijv. gebruiker, wachtwoord)',
      valor: 'Waarde',
      vacias: 'Nog geen testgegevens.',
    },
    detener: 'Stoppen',
    borrar: 'Verwijderen',
    confirmarBorrar:
      'Route «{nombre}» verwijderen? De bijbehorende testgegevens worden ook verwijderd.',
    corriendo: '«{nombre}» wordt afgespeeld…',
    pasoActual: 'Stap {n}',
    exito: 'Alle stappen zijn geslaagd.',
    falloEn: 'Mislukt bij stap {n}.',
    rechazado: 'Kon niet worden uitgevoerd: {motivo}',
    comoArreglar: 'Hoe je het oplost',
    descripcionPaso: {
      ir: 'Ga naar {ruta}',
      pulsar: 'Klik op «{objetivo}»',
      escribir: 'Typ in «{campo}»',
      escribirSecreto: 'Typ testgegevens in «{campo}»',
      verTexto: 'Controleer of «{texto}» verschijnt',
      verEstado: 'Controleer de responscode {codigo}',
      esperar: 'Wacht {ms} ms',
    },
    evidenciaTitulo: 'Schermafbeeldingen',
    borrarCapturas: 'Schermafbeeldingen verwijderen',
    capturasBorradas: 'Schermafbeeldingen verwijderd.',
    copiarInforme: 'Rapport kopiëren',
    informeCopiado: 'Rapport gekopieerd.',
    nombreNuevo: 'Nieuwe route',
    nuevoCreado: 'Route aangemaakt. Bewerk hem in .wolfcore/recorridos om stappen toe te voegen.',
    iaProximamente: 'AI-hulp voor routes komt in deze zelfde versie.',
  },
};
