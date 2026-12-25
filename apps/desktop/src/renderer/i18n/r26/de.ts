/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26De: TextosR26 = {
  recorridos: {
    noMientrasCorre: 'Löschen ist nicht möglich, während ein Ablauf läuft.',
    paraguas: {
      titulo: 'Projekt prüfen',
      funcionamiento: 'Funktion',
      seguridad: 'Sicherheit',
    },
    titulo: 'Durchläufe',
    intro:
      'Tests, die Ihre lokale Website so durchlaufen, wie es eine Person tun würde: Jeder Schritt hinterlässt einen Screenshot, und wenn etwas fehlschlägt, sagen wir Ihnen, bei welchem Schritt und wie Sie es beheben.',
    aviso:
      'Sie laufen ausschließlich gegen die lokale Website des Projekts. Testanmeldedaten werden verschlüsselt getrennt gespeichert, niemals innerhalb der Durchlaufdatei.',
    sinRecorridos: 'Dieses Projekt hat noch keine Durchläufe.',
    sinRecorridosNota:
      'Erstellen Sie einen oder beschreiben Sie ihn der KI. Sie werden als lesbare .md-Dateien in .wolfcore/recorridos gespeichert, sodass Sie sie mit Ihrem Projekt versionieren können.',
    paso: 'Schritt',
    pasos: 'Schritte',
    noSePudoLeer: 'Dieser Durchlauf konnte nicht gelesen werden',
    correr: 'Ausführen',
    correrTodos: 'Alle ausführen',
    nuevo: 'Neuer Durchlauf',
    generarIa: 'Mit KI erzeugen',
    probarIa: 'Mit KI testen',
    ia: {
      describe: 'Beschreiben Sie in normaler Sprache den Ablauf, den Sie testen möchten',
      marcador:
        'Zum Beispiel: /login öffnen, E-Mail und Passwort eingeben, «Anmelden» klicken und prüfen, dass «Übersicht» erscheint.',
      generar: 'Ablauf erzeugen',
      generado: 'Ablauf erzeugt. Prüfen und ausprobieren.',
      errorGenerar: 'Es konnte kein Ablauf erzeugt werden. Beschreiben Sie ihn genauer.',
      probar: 'Jetzt testen',
      probado: 'Ablauf getestet und gespeichert. Prüfen Sie ihn.',
      errorProbar: 'Der Test konnte nicht abgeschlossen werden. Beschreiben Sie ihn ausführlicher.',
      avisoNubePaginas: 'Der Inhalt Ihrer lokalen Seiten wird an {proveedor} gesendet. Fortfahren?',
    },
    informeAgente: 'Erstellt von „Mit KI testen“',
    credenciales: {
      titulo: 'Test-Zugangsdaten des Projekts',
      descripcion:
        'Damit „Mit KI testen“ sich anmelden kann. Verschlüsselt auf Ihrem Gerät gespeichert; die KI referenziert sie nur per Name und sieht den Wert nie.',
      campo: 'Name (z. B. Benutzer, Passwort)',
      valor: 'Wert',
      vacias: 'Noch keine Test-Zugangsdaten.',
    },
    detener: 'Stoppen',
    borrar: 'Löschen',
    confirmarBorrar:
      'Den Durchlauf „{nombre}“ löschen? Seine Testanmeldedaten werden ebenfalls gelöscht.',
    corriendo: '„{nombre}“ wird abgespielt…',
    pasoActual: 'Schritt {n}',
    exito: 'Alle Schritte wurden bestanden.',
    falloEn: 'Fehlgeschlagen bei Schritt {n}.',
    rechazado: 'Konnte nicht ausgeführt werden: {motivo}',
    comoArreglar: 'So beheben Sie es',
    descripcionPaso: {
      ir: 'Zu {ruta} gehen',
      pulsar: 'Auf „{objetivo}“ klicken',
      escribir: 'In „{campo}“ eingeben',
      escribirSecreto: 'Eine Testanmeldung in „{campo}“ eingeben',
      verTexto: 'Prüfen, dass „{texto}“ erscheint',
      verEstado: 'Antwortcode {codigo} prüfen',
      esperar: '{ms} ms warten',
    },
    evidenciaTitulo: 'Screenshots',
    borrarCapturas: 'Screenshots löschen',
    capturasBorradas: 'Screenshots gelöscht.',
    copiarInforme: 'Bericht kopieren',
    informeCopiado: 'Bericht kopiert.',
    nombreNuevo: 'Neuer Durchlauf',
    nuevoCreado:
      'Durchlauf erstellt. Bearbeiten Sie ihn in .wolfcore/recorridos, um Schritte hinzuzufügen.',
    iaProximamente: 'Die KI-Hilfe für Durchläufe kommt in genau dieser Version.',
  },
};
