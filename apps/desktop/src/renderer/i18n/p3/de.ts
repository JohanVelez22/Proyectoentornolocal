import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (de). Misma forma que `es.ts`. */
export const p3De: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `Schritt ${n} von ${total}`,
    numero: (n: number) => `Schritt ${n}: `,
    hechosDe: (n: number, total: number) => `${n} von ${total} Schritten erledigt`,
    completo: 'Alles bereit',
    comprobar: 'Erneut prüfen',
    progreso: 'Fortschritt der Anleitung',
    opcional: 'Optional',
    estados: {
      pendiente: 'Ausstehend',
      ahora: 'Dieser ist jetzt dran',
      'en-curso': 'Läuft',
      hecho: 'Erledigt',
      error: 'Es gibt ein Problem',
      reinicio: 'Neustart nötig',
    },
    motivoBloqueado: (n: number, titulo: string) =>
      `Schließen Sie zuerst Schritt ${n} ab: ${titulo}.`,
    necesitaReinicio:
      'Starten Sie den Computer neu, um diesen Schritt abzuschließen. Danach macht diese Anleitung dort weiter, wo Sie aufgehört haben.',
    anuncio: (n: number, titulo: string, estado: string) => `Schritt ${n}, ${titulo}: ${estado}.`,
    siguiente: (n: number, titulo: string) => `Jetzt ist Schritt ${n} dran: ${titulo}.`,
  },
  wsl: {
    titulo: 'Anleitung zur Installation von WSL',
    activar: {
      titulo: 'WSL in Windows aktivieren',
      explicacion:
        'WSL ist der Teil von Windows, mit dem Sie Linux nutzen können, ohne Windows zu verlassen. Es wird nur einmal aktiviert, und Windows fragt nach Administratorrechten.',
      hecho: 'WSL ist in Windows aktiviert.',
      requisitos: 'Was auf Ihrem Computer geprüft wurde',
    },
    reiniciar: {
      titulo: 'Computer neu starten',
      explicacion:
        'Windows schließt die Aktivierung von WSL beim Neustart ab. Der Computer startet nie von selbst neu: Sie entscheiden, wann.',
      hecho: 'Kein Neustart nötig: WSL antwortet bereits.',
    },
    distro: {
      titulo: 'Eine Linux-Distribution installieren',
      explicacion:
        'Eine Distribution ist das Linux, das Sie verwenden werden. Wenn Sie nicht wissen, welche Sie wählen sollen: Ubuntu ist die gebräuchlichste.',
      hecho: (distro: string) => `Installiert: ${distro}.`,
      accion: 'Distribution installieren…',
      elija: 'Wählen Sie eine Distribution aus der Liste.',
    },
    usuario: {
      titulo: 'Ihren Linux-Benutzer anlegen',
      explicacion:
        'Beim ersten Öffnen fragt Linux nach einem neuen Benutzernamen und einem neuen Kennwort. Es müssen nicht die von Windows sein.',
      hecho: (distro: string) => `${distro} hat bereits einen Benutzer.`,
      abrir: (distro: string) => `${distro} öffnen, um den Benutzer anzulegen`,
      pasos:
        'Ein Terminal wird geöffnet. Geben Sie einen Benutzernamen in Kleinbuchstaben ein, drücken Sie die Eingabetaste und geben Sie das Kennwort zweimal ein: Es wird beim Tippen nicht angezeigt, das ist normal. Kehren Sie dann hierher zurück und klicken Sie auf „Erneut prüfen“.',
      desconocido:
        'Es konnte nicht geprüft werden, ob der Benutzer bereits existiert. Wenn das Terminal beim Öffnen nicht verlangt, einen anzulegen, ist dieser Schritt bereits erledigt.',
    },
    comprobar: {
      titulo: 'Prüfen, ob es funktioniert',
      explicacion:
        'Öffnen Sie ein Linux-Terminal, um zu bestätigen, dass es antwortet. Von hier aus können Sie es jederzeit öffnen.',
    },
  },
  sandbox: {
    titulo: 'Anleitung für Windows Sandbox',
    requisitos: {
      titulo: 'Ihren Computer prüfen',
      explicacion:
        'Windows Sandbox benötigt Windows Pro, Enterprise oder Education und eine eingeschaltete Prozessorvirtualisierung.',
      hecho: 'Ihr Computer kann Windows Sandbox nutzen.',
      hechoProducto: (producto: string) => `${producto} kann Windows Sandbox nutzen.`,
    },
    activar: {
      titulo: 'Das Feature aktivieren',
      explicacion:
        'Es ist in Ihrem Windows enthalten, aber ausgeschaltet. Es wird nur einmal eingeschaltet, und Windows fragt nach Administratorrechten.',
      hecho: 'Das Feature ist aktiviert.',
      noActivable:
        'Es konnte nicht bestätigt werden, dass Ihre Windows-Edition Windows Sandbox enthält; deshalb wird die Aktivierung hier nicht angeboten. Sie können es selbst unter „Windows-Features“ aktivieren, indem Sie „Windows-Sandbox“ ankreuzen.',
    },
    reiniciar: {
      titulo: 'Computer neu starten',
      explicacion:
        'Windows schließt die Installation von Windows Sandbox beim Neustart ab. Der Computer startet nie von selbst neu: Sie entscheiden, wann.',
      hecho: 'Kein Neustart nötig.',
    },
    abrir: {
      titulo: 'Windows Sandbox öffnen',
      explicacion:
        'Wählen Sie ein leeres Windows oder eines mit einem Ihrer Ordner und öffnen Sie es. Beim Schließen wird alles gelöscht, was darin geschehen ist.',
      hecho: 'Windows Sandbox kann geöffnet werden.',
    },
  },
  ohMyPosh: {
    titulo: 'Anleitung zum Anpassen des Terminals',
    politica: {
      titulo: 'PowerShell erlauben, Ihr Profil zu laden',
      explicacion:
        'Das Profil ist eine Datei, die PowerShell beim Öffnen liest; dort wird das Design aktiviert. Windows ist so eingestellt, dass es sie nicht liest: Sie müssen es einmal erlauben, nur für Ihren Benutzer.',
      hecho: 'PowerShell kann Ihr Profil jetzt laden.',
      desconocido:
        'Diese Einstellung konnte nicht gelesen werden. Machen Sie mit den anderen Schritten weiter; wenn Sie das Design am Ende nicht sehen, kommen Sie hierher zurück.',
    },
    programa: {
      titulo: 'Oh My Posh installieren',
      explicacion:
        'Das ist das Programm, das die Terminalzeile mit Farben und Symbolen zeichnet. Es wird von seiner offiziellen Seite heruntergeladen und vor der Verwendung geprüft.',
    },
    fuente: {
      titulo: 'Eine Schriftart mit Symbolen installieren',
      explicacion:
        'Die Symbole des Designs benötigen eine Schriftart vom Typ „Nerd Font“. Ohne sie sehen Sie Kästchen statt Symbolen.',
    },
    perfil: {
      titulo: 'Ein Design wählen und anwenden',
      explicacion:
        'Wählen Sie ein Design und sehen Sie vorher die genaue Änderung, die in Ihr Profil geschrieben wird. Eine Kopie wird gespeichert, falls Sie zurückwollen.',
      hecho: (tema: string) => `Design in Ihrem Profil angewendet: ${tema}.`,
    },
    resultado: {
      titulo: 'Das Ergebnis ansehen',
      explicacion:
        'Öffnen Sie ein neues Terminal, um das Design zu sehen. Hier können Sie auch Farben und Schrift anpassen.',
      hecho: 'Alles ist angewendet: Öffnen Sie ein neues Terminal, um es zu sehen.',
    },
  },
  contenedores: {
    titulo: 'Anleitung für den Einstieg in Container',
    abrirGuia: 'Installationsanleitung',
    cerrarGuia: 'Anleitung ausblenden',
    motor: {
      titulo: 'Die Engine wählen',
      explicacion: 'Die Engine ist das Programm, das Container erstellt und ausführt. Eine genügt.',
      podmanTexto:
        'Kostenlos und quelloffen, auch in Unternehmen. Es ist schlank und lässt kein Programm dauerhaft laufen.',
      dockerTexto:
        'Die bekannteste, mit eigenem Steuerfenster. Für den privaten Gebrauch kostenlos; große Unternehmen benötigen eine kostenpflichtige Lizenz.',
      recomendado: 'Empfohlen',
      yaInstalado: 'Bereits installiert',
      recomendacionPodman: 'Wenn Sie Docker Desktop nicht haben, empfehlen wir Podman.',
      recomendacionDocker: 'Sie haben bereits Docker Desktop: Am einfachsten bleiben Sie dabei.',
      hecho: (motor: string) => `Gewählte Engine: ${motor}.`,
      elegir: (motor: string) => `${motor} verwenden`,
    },
    instalar: {
      titulo: (motor: string) => `${motor} installieren`,
      tituloSinMotor: 'Die Engine installieren',
      explicacion:
        'Die Installation erfolgt mit winget, dem offiziellen Installationsprogramm von Windows, das den SHA-256-Fingerabdruck des Downloads prüft, bevor es ihn ausführt. Windows fragt nach Administratorrechten.',
      hecho: (motor: string) => `${motor} ist installiert.`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} ist installiert.`,
      accion: (motor: string) => `${motor} installieren`,
      despues:
        'Klicken Sie danach auf „Erneut prüfen“. Wenn es immer noch nicht erscheint, schließen Sie WolfCore Dev und öffnen Sie es erneut.',
      paginaOficial: 'Offizielle Seite öffnen',
    },
    maquina: {
      titulo: 'Die erste Maschine erstellen',
      tituloDocker: 'Docker Desktop starten',
      explicacion:
        'Unter Windows sind Container Linux-Programme. Podman führt sie in einer „Maschine“ aus: einem kleinen Linux, das auf Ihrem Computer lebt. Sie wird nur einmal erstellt und lädt etwa 1 GB herunter.',
      explicacionDocker:
        'Öffnen Sie Docker Desktop über das Startmenü und warten Sie, bis es meldet, dass es läuft. Beim ersten Mal werden Sie gebeten, die Bedingungen zu akzeptieren. Klicken Sie danach auf „Erneut prüfen“.',
      hecho: 'Die Podman-Maschine läuft.',
      hechoDocker: 'Docker Desktop läuft.',
    },
    prueba: {
      titulo: 'Mit einem Container testen',
      explicacion:
        'Ein sehr kleiner Testcontainer wird heruntergeladen; er grüßt und löscht sich selbst. Wenn er antwortet, funktioniert alles.',
      accion: 'Testcontainer ausführen',
      repetir: 'Test wiederholen',
      confirmarTitulo: 'Testcontainer ausführen?',
      confirmar: (imagen: string) =>
        `Das offizielle Image „${imagen}“ wird heruntergeladen und einmal ausgeführt. Der Container löscht sich am Ende selbst; das Image bleibt auf Ihrem Computer und belegt sehr wenig Platz.`,
      hecho: 'Der Testcontainer hat geantwortet: Alles funktioniert.',
      salida: 'Das hat der Container gesagt:',
      fallo:
        'Der Testcontainer konnte nicht ausgeführt werden. Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.',
      comando: 'Entsprechender Befehl, falls Sie ihn lieber selbst ausführen:',
    },
  },
};
