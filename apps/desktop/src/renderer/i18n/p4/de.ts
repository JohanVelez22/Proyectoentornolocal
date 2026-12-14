import type { TextosP4 } from './es';

/** P4b (de). Misma forma que `es.ts`. */
export const p4De: TextosP4 = {
  alarma: {
    titulo: 'Erinnerung',
    mas: (n: number) => `+${n} weitere`,
    silenciar: 'Stummschalten',
    cerrar: 'Schließen',
    cerrarAyuda: 'Fenster schließen (die Erinnerung bleibt in der Agenda offen)',
    nuevaHora: 'Neue Uhrzeit',
    aplazar: 'Verschieben',
    volver: 'Zurück',
    hecho: 'Erledigt',
    posponer: (m: number) => `${m} Min. später`,
    otraHora: 'Andere Uhrzeit',
    fallo: 'Das hat nicht geklappt. Versuchen Sie es in der Agenda.',
    horaInvalida: 'Wählen Sie ein künftiges Datum mit Uhrzeit.',
  },
  historial: {
    titulo: 'Gesprächsverlauf',
    buscar: 'Im Verlauf suchen',
    sinResultados: 'Kein Gespräch passt.',
    borrarTitulo: 'Gespräch löschen',
    borrarTexto: (titulo: string) => `„${titulo}“ löschen? Das lässt sich nicht rückgängig machen.`,
    borrar: 'Löschen',
    cancelar: 'Abbrechen',
  },
  temas: {
    marcar: 'Als Favorit markieren',
    quitar: 'Aus den Favoriten entfernen',
    lleno: 'Sie haben bereits 6 Favoriten: Entfernen Sie einen, um einen anderen zu markieren',
  },
  recordatorio: {
    previoTitulo: 'Anstehende Erinnerung',
    falta: (min: number): string =>
      min >= 1440 ? 'Noch 1 Tag' : min >= 60 ? 'Noch 1 Stunde' : 'Noch 10 Minuten',
    motivo: 'Grund',
    motivoMarcador: 'Wofür sie ist (optional)',
    avisosPrevios: 'Vorher benachrichtigen',
    antes: (min: number): string =>
      min >= 1440 ? '1 Tag vorher' : min >= 60 ? '1 Stunde vorher' : '10 Minuten vorher',
    tono: 'Ton',
    probarTono: 'Testen',
  },
  avisos: {
    verEnGit: 'In Git ansehen',
    verActualizacion: 'Update ansehen',
  },
  telegram: {
    accionAgenda: 'Erinnerungen der Agenda anlegen, ändern und löschen',
  },
  ajustes: {
    titulo: 'Verlauf, Repositorys und E-Mail',
    descripcion:
      'Was von Ihren Gesprächen gespeichert wird, ob entfernte Änderungen Ihrer Repositorys beobachtet werden und ob wichtige Hinweise auch per E-Mail kommen.',
    historialTitulo: 'Gesprächsverlauf',
    historial: 'Verlauf von Chat und Zen-Pas speichern',
    historialAyuda:
      'Er wird auf diesem Computer gespeichert, ohne Schlüssel und ohne Anhänge. Ausgeschaltet werden neue Gespräche beim Schließen der App vergessen; bereits gespeicherte bleiben, bis Sie sie löschen.',
    remotosTitulo: 'Entfernte Änderungen in Repositorys',
    remotos: 'Über neue Commits im Remote benachrichtigen',
    remotosAyuda:
      'Fragt (git fetch) die Projekte ab, die ein Repository mit Remote sind, mit den Zugangsdaten, die Git auf diesem Computer bereits hat. Ihre Dateien werden nicht verändert.',
    cada: 'Prüfen alle',
    comprobar: 'Jetzt prüfen',
    nunca: 'Noch nicht geprüft.',
    ultima: (fecha: string) => `Letzte Prüfung: ${fecha}.`,
    conCambios: (n: number) => `Projekte mit neuen Commits: ${n}.`,
    sinCambios: 'Keine neuen Commits.',
    correoTitulo: 'Hinweise per E-Mail',
    correoAyuda:
      'Optional. Sendet die neue Version von WolfCore Dev, entfernte Änderungen und Erinnerungen per E-Mail, über einen SMTP-Anbieter aus dem Bereich E-Mail. Das Passwort bleibt verschlüsselt bei diesem Anbieter.',
    correo: 'Hinweise per E-Mail senden',
    pausado:
      'Nach mehreren Fehlern in Folge pausiert. Prüfen Sie den Anbieter und senden Sie einen Test.',
    sinProveedores: 'Es gibt noch keine SMTP-Anbieter. Fügen Sie im Bereich E-Mail einen hinzu.',
    abrirCorreo: 'E-Mail öffnen',
    proveedor: 'SMTP-Anbieter',
    faltaProveedor: 'Anbieter wählen',
    sinClave:
      'Für den gewählten Anbieter ist kein Passwort gespeichert. Speichern Sie es im Bereich E-Mail.',
    faltaPara: 'Geben Sie die Adresse ein, die die Hinweise erhält, und speichern Sie sie.',
    para: 'Senden an',
    paraMarcador: 'sie@beispiel.de',
    paraInvalido: 'Geben Sie eine gültige E-Mail-Adresse ein.',
    sinCambiosPara: 'Es gibt nichts zu speichern.',
    guardar: 'Speichern',
    guardado: 'Adresse gespeichert.',
    categorias: {
      alarmas: 'Erinnerungen und Wecker',
      version: 'Neue Version von WolfCore Dev',
      repos: 'Entfernte Änderungen in Repositorys',
    },
    probar: 'Test senden',
    probarTitulo: 'Test-E-Mail senden',
    probarTexto: (para: string) =>
      `Es wird eine Test-E-Mail an ${para} über den gewählten Anbieter gesendet.`,
    probarEnviar: 'Senden',
    probarOk: (para: string) => `Test-E-Mail an ${para} gesendet.`,
    probarFallo: 'Der Test konnte nicht gesendet werden',
    errorGuardar: 'Speichern nicht möglich',
  },
};
