import type { TextosP7 } from './es';

/** P7 (de). Misma forma que `es.ts`. */
export const p7De: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'Die Lösung wird nach {intentos} Versuchen angezeigt. Vorher können Sie einen Hinweis anfordern.',
    'herramientas.juego_sin_confirmar':
      'Bestätigen Sie, bevor Sie den Fortschritt löschen: Das lässt sich nicht rückgängig machen.',
  },
  ui: {
    modos: {
      editor: 'Freier Editor',
      guiados: 'Geführte Aufgaben',
      repaso: 'Schnelle Wiederholung',
    },
    editor: {
      sqlAyuda:
        'SQL läuft auf einer temporären SQLite-Datenbank im Arbeitsspeicher, nie auf Ihren echten Datenbanken. Wenn Sie Tabellen brauchen, legen Sie sie unter „Standardeingabe“ an.',
      goAyuda: 'Go wird vor dem Ausführen kompiliert: Beim ersten Mal kann es länger dauern.',
      compilacion: 'Das Programm ließ sich nicht kompilieren. Das meldete der Compiler:',
      instalar: 'Installieren',
      faltaSql:
        'SQL verwendet das SQLite, das Python mitbringt. Installieren Sie Python, um es zu nutzen.',
      faltaBash:
        'Bash wird nicht über WolfCore Dev installiert: Es gehört zu Git für Windows (git-scm.com). Installieren Sie es und öffnen Sie dieses Werkzeug erneut.',
    },
    intro:
      'Schreiben Sie ein Programm, das die Eingabe liest und die Antwort ausgibt. Es läuft auf diesem Computer mit jedem Test der Aufgabe, und seine Ausgabe wird mit der erwarteten verglichen.',
    marcador: {
      aria: 'Ihr Fortschritt',
      puntos: 'Punkte',
      racha: 'Tagesserie',
      mejor: 'Beste: {n}',
      retos: 'Gelöste Aufgaben',
      de: '{a} von {b}',
      insignias: 'Abzeichen',
      faltan: 'Noch {n} Punkte bis {rango}',
      rangoMaximo: 'Höchster Rang erreicht',
    },
    rangos: ['Lehrling', 'Praktiker', 'Kompetent', 'Fortgeschritten', 'Meister'],
    sonido: 'Ton beim Lösen einer Aufgabe',
    reiniciar: {
      boton: 'Fortschritt löschen',
      titulo: 'Gesamten Fortschritt löschen?',
      texto:
        'Punkte, Serien, Abzeichen und gelöste Aufgaben werden gelöscht. Das lässt sich nicht rückgängig machen.',
      confirmar: 'Fortschritt löschen',
      cancelar: 'Abbrechen',
      hecho: 'Fortschritt gelöscht.',
      motivo: 'Es gibt noch keinen Fortschritt zum Löschen.',
    },
    mapa: {
      lenguajes: 'Sprache',
      aria: '{lenguaje}-Aufgaben',
      niveles: {
        n1: 'Grundlagen',
        n2: 'Mittelstufe',
        n3: 'Fortgeschritten',
      },
      estados: {
        superado: 'Gelöst',
        abierto: 'Verfügbar',
        bloqueado: 'Gesperrt',
      },
      nodo: 'Aufgabe {n}: {titulo}. {estado}',
      sinInstalar: 'Nicht installiert',
    },
    reto: {
      cabecera: 'Aufgabe {n} · {nivel}',
      puntos: '{n} Punkte',
      enIngles:
        'Diese Aufgabenstellung ist noch nicht in Ihre Sprache übersetzt: Sie wird auf Englisch angezeigt.',
      ejemplos: 'Beispiele',
      datos: 'Beispieldaten',
      entrada: 'Eingabe',
      esperado: 'Erwartete Ausgabe',
      obtenido: 'Ihre Ausgabe',
      sinSalida: '(nichts)',
      editorAria: 'Code der Aufgabe',
      comprobar: 'Prüfen',
      comprobando: 'Wird geprüft…',
      detener: 'Stoppen',
      restablecer: 'Code zurücksetzen',
      pista: 'Hinweis anfordern ({n} von {total})',
      sinPistas: 'Sie haben alle Hinweise zu dieser Aufgabe gesehen.',
      pistaTitulo: 'Hinweis {n}',
      pistaCoste: 'Jeder Hinweis kostet 20 % der Punkte der Aufgabe.',
      verSolucion: 'Lösung anzeigen',
      solucion: 'Lösung',
      solucionMotivo: 'Verfügbar nach {n} Versuchen.',
      solucionCoste:
        'Wenn Sie die Lösung ansehen, bevor Sie die Aufgabe gelöst haben, bringt sie nur 10 % ihrer Punkte.',
      usarSolucion: 'In den Editor kopieren',
      vacio: 'Schreiben Sie Ihren Code, bevor Sie prüfen.',
      instaleMotivo: 'Installieren Sie {lenguaje}, um diese Aufgabe zu prüfen.',
      atajo: 'Strg+Eingabe prüft',
      siguiente: 'Nächste Aufgabe',
      bloqueado: 'Lösen Sie eine der vorherigen Aufgaben, um diese zu öffnen.',
    },
    resultado: {
      resumen: '{a} von {b} Tests bestanden',
      superado: 'Aufgabe gelöst',
      ganados: '+{n} Punkte',
      yaSuperado: 'Sie hatten diese Aufgabe bereits gelöst: Sie bringt keine weiteren Punkte.',
      compilacion: 'Das Programm ließ sich nicht kompilieren',
      detenido: 'Prüfung gestoppt. Sie zählt nicht als Versuch.',
      prueba: 'Test {n}',
      oculta: 'verborgen',
      estados: {
        pasa: 'Richtig',
        falla: 'Abweichende Ausgabe',
        error: 'Mit Fehler beendet',
        plazo: 'Zeit überschritten',
        detenido: 'Gestoppt',
        sin_ejecutar: 'Nicht ausgeführt',
      },
      error: 'Fehler',
      ocultaAyuda:
        'Verborgene Tests zeigen ihre Daten nicht: Prüfen Sie die Grenzfälle der Aufgabenstellung.',
      nuevaInsignia: 'Neues Abzeichen: {nombre}',
      subeRango: 'Neuer Rang: {nombre}',
    },
    insignias: {
      titulo: 'Abzeichen',
      obtenida: 'Erhalten',
      pendiente: 'Ausstehend',
      lista: {
        primerReto: {
          nombre: 'Erster Schritt',
          como: 'Lösen Sie Ihre erste Aufgabe.',
        },
        sinPistas: {
          nombre: 'Ohne Hilfe',
          como: 'Lösen Sie 5 Aufgaben, ohne Hinweise anzufordern.',
        },
        alPrimero: {
          nombre: 'Auf Anhieb',
          como: 'Lösen Sie 3 Aufgaben beim ersten Versuch.',
        },
        dificil: {
          nombre: 'Große Aufgabe',
          como: 'Lösen Sie eine Aufgabe der Stufe „Fortgeschritten“, ohne die Lösung anzusehen.',
        },
        poliglota: {
          nombre: 'Polyglott',
          como: 'Lösen Sie Aufgaben in 3 verschiedenen Sprachen.',
        },
        lenguajeCompleto: {
          nombre: 'Ganze Karte',
          como: 'Lösen Sie alle Aufgaben einer Sprache.',
        },
        racha3: {
          nombre: 'Beständigkeit',
          como: 'Lösen Sie an 3 Tagen in Folge Aufgaben.',
        },
        racha7: {
          nombre: 'Ganze Woche',
          como: 'Lösen Sie an 7 Tagen in Folge Aufgaben.',
        },
        puntos100: {
          nombre: '100 Punkte',
          como: 'Erreichen Sie 100 Punkte.',
        },
        puntos300: {
          nombre: '300 Punkte',
          como: 'Erreichen Sie 300 Punkte.',
        },
      },
    },
    cargando: 'Aufgaben werden geladen…',
  },
};
