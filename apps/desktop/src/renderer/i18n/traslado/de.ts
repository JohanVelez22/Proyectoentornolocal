import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (de). Misma forma que `es.ts`. */
export const trasladoDe: TextosTraslado = {
  tipos: {
    tabla: 'Tabelle',
    vista: 'View',
    vista_materializada: 'materialisierte View',
    secuencia: 'Sequenz',
    indice: 'Index',
    funcion: 'Funktion',
    procedimiento: 'Prozedur',
    disparador: 'Trigger',
    evento: 'Ereignis',
    tipo: 'Typ',
    restriccion: 'Constraint',
    esquema: 'Schema',
    extension: 'Erweiterung',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre} auf {tabla}',
  separador: ', ',
  yMas: {
    one: '{lista} und {n} weitere',
    few: '{lista} und {n} weitere',
    many: '{lista} und {n} weitere',
    other: '{lista} und {n} weitere',
  } satisfies FormasPlural,
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      uno: 'Der Dump hat dieses Objekt nicht korrekt übertragen ({lista}): Es wurde auf {destino} aus {origen} neu erstellt. Sie müssen nichts tun.',
      varios:
        'Der Dump hat diese Objekte nicht korrekt übertragen ({lista}): Sie wurden auf {destino} aus {origen} neu erstellt. Sie müssen nichts tun.',
    },
    'traslado.objeto_no_trasladado':
      'Nicht übertragen: {objeto}. Das Objekt liegt weiterhin auf {origen}, die nicht verändert wurde. Um es wiederherzustellen, führen Sie dort {sql} aus und führen Sie das Ergebnis in dieser Datenbank auf {destino} aus.',
    'traslado.usuario_no_copiado':
      'Der Benutzer {usuario} konnte nicht nach {destino} kopiert werden. Legen Sie ihn dort mit demselben Passwort an und erteilen Sie ihm seine Rechte: {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: 'Es gibt Views, Routinen, Trigger oder Ereignisse im Namen von {lista}; dieses Konto existiert auf {destino} nicht: Sie schlagen bei der Verwendung fehl. Legen Sie das Konto dort an oder erstellen Sie die Objekte mit einem anderen DEFINER neu.',
      varios:
        'Es gibt Views, Routinen, Trigger oder Ereignisse im Namen von {lista}; diese Konten existieren auf {destino} nicht: Sie schlagen bei der Verwendung fehl. Legen Sie die Konten dort an oder erstellen Sie die Objekte mit einem anderen DEFINER neu.',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: 'Nicht übertragen: {lista}. Das Objekt liegt weiterhin auf {origen}, die nicht verändert wurde: Um es wiederherzustellen, sichern Sie dort die Datenbank und stellen Sie sie auf {destino} wieder her, oder legen Sie das Fehlende von Hand an.',
      varios:
        'Nicht übertragen: {lista}. Die Objekte liegen weiterhin auf {origen}, die nicht verändert wurde: Um sie wiederherzustellen, sichern Sie dort die Datenbank und stellen Sie sie auf {destino} wieder her, oder legen Sie das Fehlende von Hand an.',
    },
    'traslado.pg_dueno_no_copiado':
      'Der Benutzer {usuario}, Eigentümer der Datenbank, konnte nicht nach {destino} kopiert werden: Das Projekt, das ihn verwendet, kann sich nicht anmelden. Legen Sie ihn dort mit demselben Passwort an und geben Sie ihm die Datenbank zurück: {sql} Danach innerhalb der Datenbank: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: 'Die Datenbank wurde auch vom Benutzer {lista} verwendet, der auf {destino} nicht existiert: Es wird nur der Eigentümer jeder Datenbank kopiert. Damit er sich wieder anmelden kann, legen Sie ihn dort mit seinem Passwort an ({sql}) und erteilen Sie ihm seine Rechte erneut mit GRANT.',
      varios:
        'Die Datenbank wurde auch von den Benutzern {lista} verwendet, die auf {destino} nicht existieren: Es wird nur der Eigentümer jeder Datenbank kopiert. Damit sie sich wieder anmelden können, legen Sie sie dort mit ihrem Passwort an ({sql}) und erteilen Sie ihnen ihre Rechte erneut mit GRANT.',
    },
    'traslado.sin_comprobar':
      'Es konnte weder geprüft werden, ob die Datenbank vollständig angekommen ist, noch konnten ihre Benutzer nach {destino} kopiert werden. Bei MySQL und MariaDB wurden auch ihre Routinen, Trigger und Events nicht kopiert: Sie sind weiterhin auf {origen}, die nicht verändert wurde. Vergleichen Sie ihre Tabellen, Views und Routinen mit denen auf {origen}, die nicht verändert wurde, und legen Sie auf {destino} den Benutzer an, den das Projekt verwendet.',
    'traslado.con_definer':
      'Sie enthält Views, Routinen oder Trigger mit DEFINER, und Benutzer werden nicht nach {destino} kopiert: Legen Sie sie dort an oder ändern Sie den DEFINER.',
    'traslado.proyecto_en_origen':
      'Das Projekt {proyecto} ist weiterhin mit {origen} verbunden (Port {puertoOrigen}), die nicht verändert wurde. Damit es {destino} verwendet, ändern Sie den Port seiner Datenbank in seiner {archivo} auf {puertoDestino}: Datenbankname, Benutzer und Passwort bleiben gleich.',
  },
  env: {
    titulo: 'Projekte, die noch auf der vorherigen Instanz liegen',
    ayuda:
      'Ihre Datenbank wurde korrekt nach {destino} kopiert, aber ihre Konfiguration zeigt noch auf {origen}, die nicht verändert wurde. Sie können sie von hier aus auf die neue Instanz umstellen: Vor dem Schreiben sehen Sie, was sich ändert.',
    detalle: 'Datenbank {base} · Port {puertoOrigen} → {puertoDestino}',
    apuntar: 'Auf {destino} umstellen',
    leyendo: 'Die .env des Projekts wird gelesen…',
    escribiendo: 'Die .env wird geschrieben…',
    archivo: 'Geänderte Datei:',
    linea: 'Zeile {n}',
    antes: 'Vorher',
    despues: 'Nachher',
    nota: 'Nur diese Zeilen ändern sich; der Rest der Datei bleibt exakt gleich. Vor dem Schreiben wird eine Kopie der aktuellen .env im Datenordner von WolfCore Dev gespeichert.',
    confirmar: 'Änderung schreiben',
    hecho: {
      one: '{proyecto} zeigt jetzt auf {destino}: {n} Zeile seiner .env wurde geändert.',
      few: '{proyecto} zeigt jetzt auf {destino}: {n} Zeilen seiner .env wurden geändert.',
      many: '{proyecto} zeigt jetzt auf {destino}: {n} Zeilen seiner .env wurden geändert.',
      other: '{proyecto} zeigt jetzt auf {destino}: {n} Zeilen seiner .env wurden geändert.',
    } satisfies FormasPlural,
    copiaGuardada: 'Eine Kopie der vorherigen .env wurde gespeichert.',
    cacheLaravel:
      'Dieses Projekt hat die Laravel-Konfiguration im Cache (bootstrap/cache/config.php): Die Änderung wirkt erst, nachdem Sie diesen Befehl im Projektordner ausgeführt haben. WolfCore Dev führt ihn nicht für Sie aus.',
    falloTitulo: 'Die .env konnte nicht geändert werden',
    falloQueHacer:
      'Die Datei wurde nicht verändert. Sie können es erneut versuchen oder den Port von Hand in der .env des Projekts ändern.',
    herramienta: 'Versionswechsel einer Datenbank',
    manualTitulo: 'Das muss von Hand geändert werden',
    manualPasos:
      'Damit es {destino} verwendet, öffnen Sie {archivo} und setzen Sie den Datenbank-Port auf {puertoDestino} (zum Beispiel: {ejemplo}). Datenbankname, Benutzer und Passwort bleiben gleich.',
    motivos: {
      no_confiado:
        'Das Projekt ist nicht als vertrauenswürdig markiert, daher ändert WolfCore Dev seine Dateien nicht. Vertrauen Sie ihm, um die Änderung von hier aus vorzunehmen, oder nehmen Sie sie von Hand vor.',
      wp_config:
        'Dieses Projekt speichert seine Verbindung in wp-config.php, einer Datei, die WolfCore Dev nicht ändert.',
      sin_env: 'Dieses Projekt hat keine .env-Datei.',
      env_local:
        'Der Datenbankserver ist in .env.local angegeben, die Vorrang vor .env hat. WolfCore Dev ändert diese Datei nicht.',
      no_normal:
        'Die .env dieses Projekts ist eine Verknüpfung oder liegt außerhalb seines Ordners, und WolfCore Dev schreibt nicht über Verknüpfungen.',
      no_legible:
        'Die .env ist zu groß oder verwendet eine Kodierung, die sich nicht gefahrlos bearbeiten lässt.',
      sin_puerto:
        'Die .env gibt den Datenbank-Port nicht an (es gilt der Standardport der Engine), daher gibt es keine Zeile zu ändern.',
      valor_distinto:
        'Der in der .env angegebene Port ist nicht der von {origen} ({puertoOrigen}); möglicherweise haben Sie ihn bereits geändert.',
    },
  },
};
