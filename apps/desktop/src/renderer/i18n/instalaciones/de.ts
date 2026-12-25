import type { TextosInstalaciones } from './es';

export const instalacionesDe: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada':
      'Die Administratorberechtigung wurde abgebrochen: Es wurde nichts installiert.',
    'ia.lmstudio_sin_cli':
      'Das LM-Studio-Werkzeug lms wurde nicht gefunden: Öffnen Sie LM Studio einmal und versuchen Sie es erneut.',
    'ia.catalogo_sin_red':
      'Der Online-Katalog konnte nicht gelesen werden: Es wird weiter der Katalog der App verwendet.',
    'ia.catalogo_invalido':
      'Die Antwort des Online-Katalogs ist ungültig oder zu groß: Sie wurde verworfen und es wird weiter der Katalog der App verwendet.',
    'ia.lmstudio_descarga_fallo':
      'LM Studio konnte das Modell nicht herunterladen (Code {codigo}).',
    'ia.explorador_nombre': 'Der Modellname ist ungültig.',
    'ia.servidor_imagen':
      'Verbindung zum lokalen Bildserver nicht möglich. Stellen Sie sicher, dass ComfyUI oder Stable Diffusion WebUI läuft, und versuchen Sie es erneut.',
    'ia.respuesta_grande':
      'Der Anbieter hat ein zu großes Bild zurückgegeben. Versuchen Sie eine kleinere Größe oder einen anderen Anbieter.',
    'ia.imagen_no_generada': 'Der Anbieter hat kein Bild zurückgegeben.',
    'ia.sin_modelo_imagen':
      'Dieser Anbieter hat kein Modell, das Bilder erzeugt: Wählen Sie ein anderes oder installieren Sie eines, das Bilder unterstützt.',
    'ia.lmstudio_servidor_fallo':
      'Der LM-Studio-Server konnte nicht gestartet werden (Code {codigo}).',
    'ia.lmstudio_sin_app': 'LM Studio wurde auf diesem Computer nicht gefunden.',
  },
  ui: {
    winget: {
      instalar: 'Installieren',
      actualizar: 'Aktualisieren',
      seEjecutara: 'WolfCore Dev führt genau diesen Befehl aus:',
      confirmar: 'Ja, installieren',
      ejecutando: (s: number) =>
        `Wird installiert… (${s} s). Das kann einige Minuten dauern: Schließen Sie WolfCore Dev nicht.`,
      hecho: 'Installation abgeschlossen.',
      yaEstaba: 'War bereits installiert und aktuell.',
      fallo: 'Die Installation ist nicht gut ausgegangen: Prüfen Sie den Hinweis mit den Details.',
      verSalida: 'Ausgabe des Installers anzeigen',
      sinWinget:
        'Dieser Computer hat kein winget (App-Installer): Installieren Sie es aus dem Microsoft Store.',
      instalado: 'Installiert',
      noInstalado: 'Nicht installiert',
      paginaOficial: 'Offizielle Seite',
    },
    progreso: {
      fases: {
        preparando: 'Wird vorbereitet…',
        descargando: 'Wird heruntergeladen…',
        verificando: 'Download wird überprüft…',
        instalando: 'Wird installiert…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Installationsfortschritt',
      aviso: 'Das kann einige Minuten dauern: Schließen Sie WolfCore Dev nicht.',
      desinstalar: {
        fases: {
          deteniendo: 'Wird beendet …',
          quitando: 'Dateien werden entfernt …',
          limpiando: 'Wird aufgeräumt …',
        },
        etiqueta: 'Fortschritt der Deinstallation',
        aviso: 'Das kann einen Moment dauern: WolfCore Dev nicht schließen.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'Die moderne Version von PowerShell. Windows bringt Windows PowerShell 5.1 mit; mehrere Teile dieser Seite (etwa CompletionPredictor) brauchen PowerShell 7.',
      instalada: (v: string) => `Installiert: ${v}`,
      instaladaSinVersion: 'Installiert',
      noInstalada: 'Nicht installiert',
      ultima: (v: string) => `Neueste Version: ${v}`,
      sinUltima: 'Die neueste Version konnte nicht abgefragt werden (offline).',
      desactualizada: 'Eine neuere Version ist verfügbar',
      alDia: 'Aktuell',
      instalar: 'PowerShell 7 installieren',
      actualizar: 'PowerShell 7 aktualisieren',
      viaWinget:
        'Wird mit winget installiert, nur für Ihren Benutzer und ohne Administratorrechte. Dieser Befehl wird ausgeführt:',
      viaMsi:
        'Dieser Computer hat kein winget: Es wird der offizielle MSI-Installer von PowerShell verwendet. Das sind die Schritte:',
      pasoDescargar:
        'Das offizielle MSI aus dem Release von github.com/PowerShell/PowerShell herunterladen.',
      pasoHuella:
        'Seinen SHA-256 mit der Datei hashes.sha256 desselben Releases prüfen. Ohne Prüfsumme wird nichts installiert.',
      pasoMsiexec:
        'msiexec /package <MSI> /quiet /norestart mit Administratorrechten ausführen (Windows fragt einmal).',
      hecho: 'Fertig. Öffnen Sie ein neues Terminal, um PowerShell 7 zu verwenden.',
      hechoMsi: (v: string) =>
        `PowerShell ${v} ist installiert. Öffnen Sie ein neues Terminal, um es zu verwenden.`,
    },
    pasos: {
      titulo: 'Alles Fehlende installieren',
      ayuda:
        'Prüfen Sie die Befehle: Nach der Bestätigung führt WolfCore Dev sie nacheinander aus, ohne Administratorrechte, und zeigt den Fortschritt jedes Befehls.',
      boton: (n: number) => `Fehlendes installieren (${n})`,
      nada: 'Nichts Fehlendes lässt sich von hier installieren.',
      confirmar: 'Ja, Befehle ausführen',
      progreso: (i: number, n: number) => `Schritt ${i} von ${n}`,
      estado: {
        pendiente: 'Ausstehend',
        enCurso: 'Läuft…',
        ok: 'Erledigt',
        fallo: 'Fehlgeschlagen',
      },
      terminado: (ok: number, n: number) => `Fertig: ${ok} von ${n} installiert.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Dieser Computer ist kein ${sistema}: WolfCore Dev installiert nur auf dem System, auf dem es geöffnet ist. Verwenden Sie auf Ihrem ${sistema}-Computer die Befehle der Anleitung oben.`,
      linuxSinWsl:
        'Um von diesem Computer aus unter Linux zu installieren, brauchen Sie eine WSL-Distribution: Erstellen Sie sie mit dem WSL-Werkzeug.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio ist nicht installiert. Es wird mit winget (ElementLabs.LMStudio) installiert, nur für Ihren Benutzer:',
      sinCli:
        'LM Studio ist installiert, hat sein Werkzeug lms aber noch nicht erstellt. Öffnen Sie es von hier aus; WolfCore Dev prüft es automatisch.',
      iniciar: 'Server starten',
      iniciarAyuda:
        'Startet den LM-Studio-Server nur auf 127.0.0.1:1234 (von anderen Computern nicht sichtbar). Ausgeführt wird:',
      iniciando: (s: number) => `Server wird gestartet… (${s} s)`,
      iniciado: 'LM-Studio-Server auf 127.0.0.1:1234 gestartet.',
      abrir: 'LM Studio öffnen',
      abriendo: 'LM Studio wird geöffnet…',
      esperandoCli: (s: number) => `Warten, bis LM Studio fertig vorbereitet ist… (${s} s)`,
      noAparecio:
        'LM Studio hat sein Werkzeug lms noch nicht erstellt. Lassen Sie es fertig laden und klicken Sie auf «Erneut prüfen».',
      abrirFallo: 'LM Studio konnte nicht geöffnet werden.',
      listo: 'Fertig: Das Werkzeug lms ist jetzt verfügbar.',
    },
    agentes: {
      grupoCli: 'Konsole (CLI)',
      grupoCliAyuda:
        'Werden im Terminal verwendet. npm-Pakete werden mit dem Node von WolfCore Dev installiert; Antigravity CLI mit winget.',
      grupoGui: 'Mit Oberfläche (GUI)',
      grupoGuiAyuda:
        'Desktop-Anwendungen. Sie werden mit winget aus ihrem offiziellen Paket installiert, dessen Prüfsumme verifiziert wird.',
      sinHermes:
        'Hermes Agent hat keine Desktop-App in winget, und sein Installer ist ein Skript ohne veröffentlichte Prüfsumme: WolfCore Dev führt es nicht aus. Folgen Sie der offiziellen Anleitung.',
    },
    locales: {
      puerto: 'Port',
      guardarPuerto: 'Port speichern',
      puertoGuardado: (p: number) =>
        `Port ${p} gespeichert: Er wird beim nächsten Start verwendet.`,
      autoIniciar: 'Beim Start von WolfCore Dev einschalten',
      ayuda:
        'Immer nur auf 127.0.0.1 (von anderen Computern nicht sichtbar). Der Port liegt zwischen 1024 und 65535 und muss frei sein.',
    },
    omni: {
      instalar: 'OmniRoute installieren',
      instalarAyuda:
        'Wird mit dem Node von WolfCore Dev in dessen eigenem Ordner installiert (Ihr globales npm bleibt unberührt). Danach wird es automatisch geprüft.',
      instalado: 'Geprüft: OmniRoute ist installiert. Sie können es jetzt starten.',
    },
  },
};
