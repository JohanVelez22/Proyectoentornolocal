/** Textos del repositorio y de GitHub (P5) en alemán; misma forma que es.ts. */
const plural = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`;

export const githubDe = {
  codigos: {
    'git.destino_invalido':
      'Das Remote-Repository hat sich seit der Prüfung geändert: Prüfen Sie erneut, bevor Sie Änderungen abrufen.',
    'git.sin_seguir_pisados':
      'Es gibt nicht verfolgte Dateien, die durch die Aktualisierung überschrieben würden: Verschieben oder löschen Sie sie, bevor Sie Änderungen abrufen. Es wurde nichts verändert.',
    'git.subir_fallo': 'Hochladen fehlgeschlagen: {detalle}',
    'agente.ruta': 'Dieser Pfad ist im Projekt nicht gültig: {ruta}',
    'agente.secreto': '„{ruta}“ enthält Schlüssel: Die KI liest und ändert es nicht.',
    'agente.grande': '„{ruta}“ ist zu groß, um es mit KI zu bearbeiten.',
    'agente.binario': '„{ruta}“ ist keine UTF-8-Textdatei und bleibt unverändert.',
    'agente.no_existe': '„{ruta}“ wurde im Projekt nicht gefunden.',
    'agente.no_se_pudo_escribir':
      '„{ruta}“ konnte nicht geschrieben werden. Prüfen Sie, ob es in einem anderen Programm offen ist und ob Sie Rechte haben.',
    'agente.sesion_no_existe': 'Diese Unterhaltung gibt es nicht mehr. Beginnen Sie eine neue.',
    'agente.cambio_fuera':
      '„{ruta}“ wurde woanders geändert; es wurde nichts überschrieben. Bitten Sie erneut um die Änderung.',
    'agente.peticion_vacia': 'Schreiben Sie, was Sie ändern möchten.',
    'agente.ocupado':
      'In diesem Projekt läuft bereits eine Änderung. Warten Sie oder halten Sie sie an.',
    'agente.proyecto_grande':
      'Das Projekt ist zum Kopieren zu groß. Nutzen Sie ein KI-Modell statt des Abos.',
    'agente.asistente_cuota':
      '{agente} meldet, dass das Kontingent Ihres Abos aufgebraucht ist. Warten Sie auf die Erneuerung oder wählen Sie einen anderen.',
    'agente.asistente_sesion':
      '{agente} benötigt Ihre Anmeldung. Öffnen Sie es einmal unter KI › Agenten, melden Sie sich an und kommen Sie zurück.',
    'agente.asistente_fallo':
      '{agente} konnte nicht abschließen. Prüfen Sie unter KI › Agenten, ob es korrekt öffnet, und versuchen Sie es erneut.',
    'git.ruta_sin_cambios': 'Diese Datei hat keine Änderungen mehr: Aktualisieren Sie die Liste.',
    'git.deshacer_sin_confirmar': 'Bestätigen Sie, bevor Sie Änderungen rückgängig machen.',
    'git.deshacer_sin_commits':
      'Es gibt noch keinen Commit, zu dem zurückgekehrt werden kann: Speichern Sie zuerst einen Commit.',
    'git.deshacer_fallo': 'Änderungen konnten nicht rückgängig gemacht werden: {detalle}',
    'git.nada_que_recuperar': 'Es gibt nichts Rückgängiges zum Wiederherstellen.',
    'git.recuperar_fallo':
      'Das Rückgängige konnte nicht wiederhergestellt werden (die Kopie bleibt erhalten): {detalle}',
    'github.repo_invalido':
      'Geben Sie das Repository als Besitzer/Name ein oder fügen Sie seine github.com-Adresse ein.',
    'github.limite': 'GitHub bittet um etwas Geduld. Versuchen Sie es in einigen Minuten erneut.',
    'github.repo_no_encontrado':
      'GitHub findet dieses Repository nicht: Prüfen Sie den Namen oder ob Ihr Konto es sehen darf.',
    'github.sin_permiso': 'GitHub erlaubt Ihrem Konto das in diesem Repository nicht.',
    'github.sin_respuesta':
      'GitHub hat nicht geantwortet. Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.',
    'github.demasiados_repos':
      'Sie folgen bereits {maximo} Repositorys, dem Maximum: Entfernen Sie zuerst eines.',
    'github.respuesta_invalida':
      'Schreiben Sie die Antwort, bevor Sie sie veröffentlichen (bis zu 20.000 Zeichen).',
    'github.confirmar_respuesta':
      'Bestätigen Sie, dass Sie die Antwort auf GitHub veröffentlichen möchten.',
    'github.gh_no_instalado': 'GitHub CLI (gh) ist nicht installiert: Installieren Sie es zuerst.',
    'github.sesion_en_curso': 'Eine GitHub-Anmeldung läuft bereits.',
    'github.sesion_fallo':
      'Die Anmeldung bei GitHub konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.',
    'github.sesion_caducada':
      'Der Code ist abgelaufen, bevor er autorisiert wurde. Fordern Sie einen neuen an.',
    'github.sin_sesion': 'Melden Sie sich zuerst bei GitHub an.',
    'github.cerrar_sesion_fallo': 'Die Abmeldung von GitHub war nicht möglich.',
    'github.url_no_permitida': 'Es werden nur Adressen von https://github.com geöffnet.',
    'github.hilo_invalido': 'Die GitHub-Benachrichtigung ist ungültig.',
    'github.marcar_fallo': 'Auf GitHub konnte nicht als gelesen markiert werden.',
    'github.nombre_invalido':
      'Der Repository-Name darf nur Buchstaben, Ziffern, „.“, „-“ und „_“ enthalten.',
    'github.ya_tiene_remoto':
      'Das Projekt hat bereits ein Remote-Repository: Es muss nicht veröffentlicht werden.',
    'github.dentro_de_otro_repo':
      'Der Ordner liegt in einem anderen Git-Repository: Veröffentlichen Sie es vom Hauptordner aus.',
    'github.remoto_no_vacio':
      'Das Repository {nombre} existiert bereits und ist nicht leer: Es wurde nichts hochgeladen. Wählen Sie einen anderen Namen.',
    'github.publicar_bloqueado':
      'Es wurden {cantidad} sensible Dateien oder Daten gefunden: Es wurde nichts hochgeladen.',
    'github.demasiados_archivos':
      'Es sind mehr als {maximo} Dateien: Prüfen Sie die .gitignore (fehlen node_modules oder vendor?).',
    'github.sin_archivos': 'Wählen Sie mindestens eine Datei zum Hochladen aus.',
    'github.archivo_no_permitido':
      'Eine der ausgewählten Dateien kann nicht mehr hochgeladen werden: Prüfen Sie erneut.',
    'github.sin_identidad':
      'Git weiß nicht, wer die Commits signiert: Legen Sie Ihren Namen und Ihre E-Mail-Adresse in Git fest (user.name und user.email).',
    'github.confirmar_publico':
      'Bestätigen Sie, dass jeder den Code sehen kann, bevor Sie ihn öffentlich veröffentlichen.',
    'github.publicar_fallo':
      'Die Veröffentlichung auf GitHub ist fehlgeschlagen. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut; es wurde nichts erzwungen.',
    'github.publicar_en_curso': 'Eine Veröffentlichung läuft bereits.',
  },
  tipoAviso: 'GitHub-Aktivität (PRs, Kommentare, Issues und Reviews)',
  ui: {
    conexion: {
      iniciarSesion: 'Bei GitHub anmelden',
      cerrarSesion: 'Abmelden',
      conectadoComo: (usuario: string) => `Angemeldet als @${usuario}`,
      preparando: 'Anmeldung wird vorbereitet…',
      codigoTitulo: 'Geben Sie diesen Code auf GitHub ein',
      copiarYAbrir: 'Code kopieren und GitHub öffnen',
      codigoCopiado: 'Code kopiert. Fügen Sie ihn auf der GitHub-Seite ein.',
      codigoAyuda:
        'github.com/login/device wird geöffnet. Melden Sie sich an, wie Sie möchten (Passwort, Google, Passkey oder Zwei-Faktor-Authentifizierung) und fügen Sie den Code ein. Dieses Fenster aktualisiert sich von selbst.',
      vence: (hora: string) => `Der Code läuft um ${hora} ab.`,
      esperando: 'Warte auf Ihre Autorisierung bei GitHub…',
      permisos: (lista: string) =>
        `Von GitHub CLI angeforderte Berechtigungen: ${lista}. Der Token bleibt im Anmeldedatenspeicher des Systems; WolfCore Dev sieht ihn nie.`,
      cancelado: 'Anmeldung abgebrochen.',
      conectado: (usuario: string) => `Fertig: angemeldet als @${usuario}.`,
      cerrarTitulo: 'Von GitHub abmelden?',
      cerrarTexto:
        'GitHub CLI vergisst Ihre Sitzung auf diesem Computer. Sie können sich jederzeit wieder anmelden.',
      sesionCerrada: 'GitHub-Sitzung beendet.',
      alternativaToken:
        'Wenn Sie GitHub CLI nicht verwenden möchten, können Sie einen Token speichern (er wird verschlüsselt abgelegt).',
    },
    repositorio: {
      boton: 'Repository ansehen',
      titulo: (nombre: string) => `Repository von ${nombre}`,
      pestanaGrafo: 'Branches und Verlauf',
      pestanaCambios: 'Änderungen',
      actualizar: 'Aktualisieren',
      cargando: 'Repository wird gelesen…',
      sinCommits: 'In diesem Repository gibt es noch keine Commits.',
      truncado: (n: number) => `Die letzten ${n} Commits werden angezeigt.`,
      diagrama: 'Branch-Diagramm',
      leyenda: {
        head: 'HEAD (wo Sie sind)',
        local: 'Lokaler Branch',
        remota: 'Remote-Branch',
        etiqueta: 'Tag',
        fusion: 'Merge',
      },
      ramasTitulo: 'Lokale Branches',
      sigueA: (upstream: string) => `folgt ${upstream}`,
      sinUpstream: 'kein Remote-Branch',
      porSubir: (n: number) => plural(n, 'Commit zum Hochladen', 'Commits zum Hochladen'),
      porTraer: (n: number) => plural(n, 'Commit zum Abrufen', 'Commits zum Abrufen'),
      desaparecida: 'der Remote-Branch existiert nicht mehr',
      actual: 'aktuell',
      ramasRemotasTitulo: 'Nur im Remote vorhandene Branches',
      soloRemota: 'nur im Remote',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'Keine Änderungen: Alles ist gespeichert.',
      zonas: {
        conflicto: 'Im Konflikt',
        preparado: 'Für den Commit vorgemerkt',
        sinPreparar: 'Nicht vorgemerkt',
        sinSeguir: 'Nicht verfolgt (neu)',
      },
      estados: {
        A: 'hinzugefügt',
        M: 'geändert',
        D: 'gelöscht',
        R: 'umbenannt',
        C: 'kopiert',
        T: 'Typ geändert',
        '?': 'neu',
        U: 'im Konflikt',
      },
      cambiosTruncados: (n: number) => `Die ersten ${n} Dateien werden angezeigt.`,
      elegirArchivo: 'Wählen Sie eine Datei, um ihre Änderungen zu sehen.',
      binario: 'Binärdatei: Sie kann nicht angezeigt werden.',
      sensible: 'Datei mit Zugangsdaten: Ihr Inhalt wird aus Sicherheitsgründen nicht angezeigt.',
      diffTruncado: 'Die Änderung ist sehr lang: Es wird nur der Anfang angezeigt.',
      renombradoDesde: (origen: string) => `vorher: ${origen}`,
    },
    actualizar: {
      titulo: 'Aus dem Repository aktualisieren',
      comprobando: 'Remote-Repository wird geprüft…',
      alDia: (upstream: string) =>
        `Bereits aktuell: Es gibt keine neuen Änderungen in ${upstream}.`,
      avance: (n: number, upstream: string) =>
        `In ${upstream} gibt es ${plural(n, 'neuen Commit', 'neue Commits')}. Sie werden per Fast-Forward abgerufen, ohne Ihre Dateien anzutasten.`,
      yMas: (n: number) => `und ${n} weitere`,
      divergida: (adelante: number, atras: number) =>
        `Ihr Branch und der Remote-Branch haben unterschiedliche Commits (${adelante} von Ihnen und ${atras} remote). Ohne Merge ist kein Vorrücken möglich: Lösen Sie das mit Git. Es wurde nichts verändert.`,
      cambiosLocales: (n: number) =>
        `Sie haben ${plural(n, 'Datei', 'Dateien')} mit nicht gespeicherten Änderungen. Speichern (Commit) oder verwerfen Sie sie, bevor Sie Änderungen abrufen. Es wurde nichts verändert.`,
      sinUpstream:
        'Dieser Branch folgt keinem Remote-Branch: Es gibt nichts, woher Änderungen abgerufen werden könnten.',
      sinRama:
        'Das Repository steht auf einem losen Commit (ohne Branch): Es gibt nichts abzurufen.',
      traer: (n: number) => `${plural(n, 'Commit', 'Commits')} abrufen`,
      nota: 'Es wird nie etwas erzwungen: Es wird nur vorgerückt, wenn es keine Konflikte gibt.',
    },
    publicar: {
      sugerencia: 'Dieses Projekt ist noch nicht auf GitHub.',
      boton: 'Auf GitHub veröffentlichen',
      titulo: 'Auf GitHub veröffentlichen',
      intro:
        'Erstellen Sie ein GitHub-Repository mit diesem Projekt. Bevor etwas hochgeladen wird, wird geprüft, dass keine Passwörter, Schlüssel oder anderen sensiblen Daten enthalten sind.',
      conectarPrimero: 'Zum Veröffentlichen verbinden Sie zuerst Ihr GitHub-Konto.',
      nombre: 'Repository-Name',
      nombreAyuda: 'Buchstaben, Ziffern, „.“, „-“ und „_“.',
      visibilidad: 'Sichtbarkeit',
      privado: 'Privat (empfohlen)',
      privadoAyuda: 'Nur Sie und die Personen, die Sie einladen, können es sehen.',
      publico: 'Öffentlich',
      publicoAyuda: 'Jeder im Internet kann den Code sehen.',
      publicoTitulo: 'Den Code öffentlich veröffentlichen?',
      publicoTexto:
        'Jeder im Internet kann den gesamten hochgeladenen Code sehen, herunterladen und kopieren. Prüfen Sie, dass keine privaten Daten enthalten sind. Möchten Sie ihn wirklich öffentlich machen?',
      publicoSi: 'Ja, öffentlich machen',
      publicoNo: 'Privat lassen',
      revisando: 'Projekt wird geprüft…',
      revisar: 'Erneut prüfen',
      archivosTitulo: 'Dateien, die hochgeladen werden',
      elegidos: (n: number, total: number) => `${n} von ${total} ausgewählt`,
      elegirTodo: 'Alle auswählen',
      quitarTodo: 'Alle abwählen',
      conHistorial:
        'Das Projekt hat bereits einen Verlauf: Seine Commits werden unverändert hochgeladen. Um eine Datei aus dem Verlauf zu entfernen, tun Sie dies vor dem Veröffentlichen mit Git.',
      hallazgosTitulo: 'Sensible Daten gefunden: Veröffentlichung nicht möglich',
      hallazgosTexto:
        'Entfernen Sie die Markierung dieser Dateien (oder löschen Sie sie aus dem Projekt) und prüfen Sie erneut:',
      hallazgosHistorial:
        'Diese Dateien waren im Git-Verlauf: Auch wenn sie nicht mehr vorhanden sind, würden sie hochgeladen. Bereinigen Sie den Verlauf vor dem Veröffentlichen.',
      omitidosTitulo: 'Aus Sicherheitsgründen nicht ausgewählt',
      omitidosTexto:
        'Diese Dateien scheinen sensible Daten zu enthalten und werden nicht hochgeladen. Prüfen Sie ihren Inhalt, bevor Sie sie auswählen.',
      motivos: {
        archivo_sensible: 'Datei mit Zugangsdaten oder Schlüsseln',
        clave_privada: 'privater Schlüssel',
        token: 'möglicher Token oder Schlüssel',
        volcado_sql: 'Datenbank-Dump',
        respaldo: 'Sicherung',
        historial: 'war im Git-Verlauf',
      },
      detectores: {
        privada: 'privater Schlüssel',
        github: 'GitHub-Token',
        aws: 'AWS-Schlüssel',
        slack: 'Slack-Token',
        stripe: 'Stripe-Schlüssel',
        anthropic: 'Anthropic-Schlüssel',
        openai: 'OpenAI-Schlüssel',
        google: 'Google-Schlüssel',
        gitlab: 'GitLab-Token',
        npm: 'npm-Token',
        huggingface: 'Hugging-Face-Token',
        telegram: 'Telegram-Token',
        asignacion: 'geheimer Wert',
        url: 'Benutzer und Passwort in einer Adresse',
      } as Record<string, string>,
      linea: (n: number) => `Zeile ${n}`,
      gitignoreTitulo: 'Vorgeschlagene .gitignore',
      gitignoreAyuda:
        'Das Projekt hat keine .gitignore. Dies ist der Vorschlag, den Sie bearbeiten können. Geheimnisse, Schlüssel, Abhängigkeiten (node_modules, vendor) und Sicherungen sind immer ausgeschlossen.',
      bloqueos: {
        tiene_remoto: 'Dieses Projekt hat bereits ein Remote-Repository.',
        dentro_de_otro_repo:
          'Der Ordner liegt in einem anderen Git-Repository: Veröffentlichen Sie es vom Hauptordner aus.',
        cambios_locales:
          'Es gibt nicht gespeicherte Änderungen: Führen Sie vor dem Veröffentlichen einen Commit aus.',
        demasiados: (maximo: number) =>
          `Es sind mehr als ${maximo} Dateien: Prüfen Sie die .gitignore (fehlen node_modules oder vendor?).`,
      },
      siguiente: 'Weiter',
      volver: 'Zurück',
      confirmarTitulo: 'Veröffentlichung bestätigen',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `Repository: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) => `${plural(n, 'Datei wird', 'Dateien werden')} hochgeladen:`,
      resumenPush: (rama: string) =>
        `Es wird ein normaler Push des Branches ${rama} ausgeführt. Es wird nie etwas erzwungen.`,
      visibilidades: { privado: 'privat', publico: 'öffentlich' },
      publicarAhora: 'Jetzt veröffentlichen',
      pasos: {
        revisar: 'Dateien werden geprüft…',
        preparar: 'Erster Commit wird vorbereitet…',
        crear: 'Repository wird auf GitHub erstellt…',
        subir: 'Dateien werden hochgeladen…',
      },
      hecho: 'Auf GitHub veröffentlicht',
      hechoTexto: (url: string) => `Das Projekt ist jetzt unter ${url}.`,
      abrir: 'Auf GitHub öffnen',
    },
    avisos: {
      titulo: 'GitHub-Hinweise',
      texto:
        'Zeigt im Hinweiscenter Neuigkeiten zu Ihren Pull Requests, Kommentaren, Issues und Reviews an. Nur Lesezugriff: Es fragt GitHub alle paar Minuten mit Ihrer GitHub-CLI-Sitzung ab. Standardmäßig ausgeschaltet.',
      activar: 'GitHub-Hinweise erhalten',
      ultima: (hora: string) => `Letzte Abfrage: ${hora}.`,
      cada: (n: number) => `Abfrage alle ${plural(n, 'Minute', 'Minuten')}.`,
      sinSesion:
        'Melden Sie sich bei GitHub an (Projekte › Projekt hinzufügen › GitHub), um Hinweise zu erhalten.',
      fallo: 'GitHub konnte nicht abgefragt werden; es wird später erneut versucht.',
      abrir: 'Auf GitHub öffnen',
      marcarLeido: 'Auf GitHub als gelesen markieren',
      marcado: 'Auf GitHub als gelesen markiert.',
    },
  },
};
