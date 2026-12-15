import type { TextosP11c } from './es';

/** Refuerzos de seguridad (de). Misma forma que `es.ts`. */
export const p11cDe: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'Die Sicherung enthält Anweisungen, die eine Sicherung nicht braucht und die auf diesem Computer Dateien lesen oder schreiben oder Programme ausführen können ({motivo}). Es wurde nichts wiederhergestellt.',
    'git.config_no_confiable':
      'Das Repository bringt eine eigene Konfiguration mit ({clave}), die auf diesem Computer Programme ausführen kann. Wenn Sie ihm vertrauen, aktivieren Sie im Projekt „Ich vertraue diesem Repository“.',
    'sitios.carpeta_no_apta':
      'Der Ordner enthält ein Zeichen ({caracter}), das Webserver in einem Pfad nicht akzeptieren. Verwenden Sie einen Ordner ohne $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Das Programm „{nombre}“ wurde im PATH nicht gefunden. Installieren Sie es oder geben Sie im Befehl den vollständigen Pfad an.',
  },
  ui: {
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
      copiarAyuda:
        'Kopiert den Befehl, der den Server in Claude Code registriert. Er enthält das Token nicht: Der Agent erhält es, wenn Sie ihn aus WolfCore Dev öffnen.',
      tokenCambia:
        'Das Token ändert sich bei jedem Start des Servers. Ein zuvor geöffneter Agent verbindet sich nicht mehr: Öffnen Sie ihn erneut aus WolfCore Dev oder verbinden Sie ihn neu.',
      reconectar: 'Assistenten neu verbinden',
      regenerado: 'Token neu erzeugt. Öffnen Sie Ihre Agenten erneut aus WolfCore Dev.',
    },
  },
};
