import type { TextosQ11 } from './es';

/** Ronda Q11 (de): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11De: TextosQ11 = {
  hablar: {
    boton: 'Sprechen',
    abrir: 'Per Sprache unterhalten',
    parar: 'Stopp',
    pararAyuda: 'Sprachunterhaltung beenden (Esc)',
    region: 'Sprachunterhaltung',
    estados: {
      escuchando: 'Hört zu…',
      transcribiendo: 'Wird transkribiert…',
      pensando: 'Denkt nach…',
      hablando: 'Spricht…',
    },
    pistas: {
      escuchando: 'Sprechen Sie, wann Sie möchten; wenn Sie verstummen, wird gesendet.',
      transcribiendo: 'Ihre Stimme wird in Text umgewandelt.',
      pensando: 'Die Antwort wird vorbereitet. Sprechen Sie, um zu unterbrechen.',
      hablando: 'Sprechen Sie, um zu unterbrechen.',
    },
    manosLibres: 'Freihändig',
    manosLibresAyuda: 'Nach der Antwort hört es von selbst wieder zu.',
    nivel: 'Mikrofonpegel',
    noEntendido: 'Das habe ich nicht verstanden. Bitte wiederholen Sie es.',
    detenido: {
      silencio: 'Eine Weile war nichts zu hören, daher wurde das Zuhören beendet.',
      microfono:
        'Das Mikrofon konnte nicht verwendet werden. Prüfen Sie, ob es angeschlossen ist und Windows es erlaubt.',
      pausa: 'Lesen Sie den Hinweis auf dem Bildschirm und klicken Sie erneut auf Sprechen.',
      error: 'Die Sprachunterhaltung wurde wegen eines Fehlers beendet.',
    },
    sinTranscripcionTitulo: 'Sprache-zu-Text fehlt',
    sinTranscripcionTexto:
      'Um mit dem Assistenten zu sprechen, muss Ihre Stimme in Text umgewandelt werden. Richten Sie das unter KI › Stimme ein; mit einem lokalen Modell geht es ohne Internet.',
    configurar: 'Sprache-zu-Text einrichten',
    vozSistema:
      'Die Antwort kommt mit der Systemstimme. Für eine natürlichere Stimme wählen Sie unter KI › Stimme eine neuronale Stimme.',
    soloTexto:
      'Dieser Computer hat keine Stimme zum Vorlesen: Die Antwort erscheint nur auf dem Bildschirm.',
    cerrar: 'Schließen',
  },
  chat: {
    fueraDeNormas:
      'Diese Frage liegt außerhalb der Chat-Regeln. Hilfe zu WolfCore Dev erhalten Sie bei Zen-Pas.',
    abrirZenPas: 'Zen-Pas öffnen',
    guardarArchivo: 'Als Datei speichern',
    guardarArchivoAyuda: 'Diesen Code in einer Datei auf Ihrem Computer speichern',
    archivoGuardado: 'Datei gespeichert.',
    pegarAyuda: 'Fügen Sie Screenshots mit Strg+V ein oder ziehen Sie Dateien in die Unterhaltung.',
  },
};
