import type { TextosP11c } from './es';
import { p12De } from '../p12/de';

/** Refuerzos de seguridad (de). Misma forma que `es.ts`. */
export const p11cDe: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      'Das Repository enthält Submodule, die eine eigene Konfiguration mitbringen und Programme auf diesem Computer ausführen können. Dieser Vorgang wird in einem nicht vertrauenswürdigen Projekt nicht ausgeführt: Wenn Sie die Herkunft kennen, verwenden Sie „Diesem Projekt vertrauen“.',
    'bd.respaldo_peligroso':
      'Die Sicherung enthält Anweisungen, die eine Sicherung nicht braucht und die auf diesem Computer Dateien lesen oder schreiben oder Programme ausführen können ({motivo}). Es wurde nichts wiederhergestellt.',
    'git.config_no_confiable': p12De.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'Der Ordner enthält ein Zeichen ({caracter}), das Webserver in einem Pfad nicht akzeptieren. Verwenden Sie einen Ordner ohne $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Das Programm „{nombre}“ wurde im PATH nicht gefunden. Installieren Sie es oder geben Sie im Befehl den vollständigen Pfad an.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'Der vollständige Git-Verlauf wird mitgegeben: alles, was jemals committet wurde, auch später Gelöschtes. Prüfen Sie vor dem Weitergeben der Datei, dass alte Commits keine Schlüssel enthalten.',
      avisoPlantillaEnv:
        '{archivos} wird unverändert und unverschlüsselt mitgegeben: Prüfen Sie, dass nur Beispielwerte und keine echten Schlüssel enthalten sind.',
    },
    confianza: {
      gitApagado:
        'Nicht vertrauenswürdiges Projekt: Die Git-Hooks und -Filter dieses Repositorys sind ausgeschaltet.',
      remotoApagado:
        'Nicht vertrauenswürdiges Projekt: WolfCore Dev fragt das Remote nicht von sich aus ab, daher erscheinen hier keine Neuigkeiten.',
      confiar: 'Diesem Projekt vertrauen',
      titulo: 'Diesem Projekt vertrauen?',
      texto:
        'Wenn Sie vertrauen, führt Git die Hooks und Filter aus, die dieses Repository definiert, und WolfCore Dev kann das Remote abfragen und das Rezept ausführen. Tun Sie dies nur, wenn Sie die Herkunft des Codes kennen.',
      hecho: 'Projekt als vertrauenswürdig markiert.',
    },
    correo: {
      reintentar: 'Erneut versuchen',
      reanudado:
        'E-Mail-Benachrichtigungen fortgesetzt: Die nächste Benachrichtigung wird gesendet.',
    },
    respaldo: {
      incompleta: 'Unvollständig',
      tituloNube: 'Die Sicherung wurde gespeichert, ist aber unvollständig',
      tituloCopia: 'Die letzte Sicherung ist unvollständig',
      intro:
        'Nicht alles Angeforderte wurde aufgenommen. Frühere vollständige Sicherungen wurden nicht gelöscht.',
      mas: 'Und {n} weitere.',
      instanciaNoIncluida:
        'Die Datenbanken von {instancia} wurden nicht aufgenommen: Die Instanz ist gestoppt oder antwortet nicht.',
    },
    mcp: {
      sinPreguntar: 'Ohne Nachfrage erlauben',
      sinPreguntarAyuda:
        'Ausgeschaltet fragt WolfCore Dev jedes Mal nach, wenn ein Assistent einen Dienst beenden, einen Tunnel schließen, Git-Änderungen holen oder einen Termin in Ihrem Kalender anlegen will. Wenn Sie es schon eingeschaltet hatten, gilt es jetzt auch für das Anlegen von Terminen. Schalten Sie es nur ein, wenn Sie den verbundenen Assistenten vertrauen. Löschen, Wiederherstellen, Veröffentlichen und Rezepte ausführen fragen immer nach.',
      avisoAgenda:
        'Verbundene Assistenten können Ihren Kalender lesen, auch die Termine aus Google Calendar. Verbinden Sie nur Assistenten, denen Sie vertrauen.',
      campoServicio: 'Dienst',
      notaModo:
        'Standardmäßig verbindet sich jeder Assistent über „wolf mcp“: Seine Datei enthält nur den Startbefehl, kein Token, und die Verbindung bleibt gültig, auch wenn WolfCore Dev neu startet. Ein per HTTP verbundener Assistent funktioniert nur, wenn er aus WolfCore Dev geöffnet wird (KI › Agenten).',
      antiguo: 'Per HTTP verbunden: funktioniert nach jedem Neustart von WolfCore Dev nicht mehr.',
      cambiarPuente: 'Auf wolf mcp umstellen',
      conectarHttp: 'Per HTTP verbinden',
      copiarAyudaPuente:
        'Kopiert den Befehl, der den Server über „wolf mcp“ in Claude Code registriert: Er enthält kein Token und bleibt gültig, auch wenn WolfCore Dev neu startet. Enthalten ist die HTTP-Alternative: Ihr Befehl funktioniert in PowerShell und bash; in cmd verwenden Sie den JSON-Block.',
      tokenCambiaPuente:
        'Das Token ändert sich bei jedem Start des Servers. Über „wolf mcp“ verbundene Assistenten sind nicht betroffen; ein per HTTP verbundener verliert die Verbindung: Stellen Sie ihn unter Assistenten verbinden um.',
      reconectar: 'Assistenten neu verbinden',
      regenerado: 'Token neu erzeugt. Öffnen Sie Ihre Agenten erneut aus WolfCore Dev.',
    },
  },
};
