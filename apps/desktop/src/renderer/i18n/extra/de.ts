import type { TextosParciales } from '../es';
import { githubDe } from '../github/de';
import { terminalRemotaDe } from '../terminalRemota/de';
import { agendaDe } from '../agenda/de';
import { editoresDe } from '../editores/de';
import { piezasTerminalDe } from '../piezasTerminal/de';
import { instalacionesDe } from '../instalaciones/de';
import { exportarProyectoDe } from '../exportarProyecto/de';
import { topologiaDe } from '../topologia/de';
import { q10De } from '../q10/de';
import { q8De } from '../q8/de';
import { q11De } from '../q11/de';
import { qa022De } from '../qa022/de';
import { r11De } from '../r11/de';
import { textosP8 } from '../p8';
import { r17De } from '../r17';
import { r18De } from '../r18';
import { r19De } from '../r19';
import { trasladoDe } from '../traslado/de';
import { p10De } from '../p10/de';
import { p4vozDe } from '../p4voz/de';
import { p4De } from '../p4/de';
import { p5De } from '../p5/de';
import { p11aDe } from '../p11a/de';
import { p11dDe } from '../p11d/de';
import { r20De } from '../r20/de';
import { r21De } from '../r21/de';
import { p11cDe } from '../p11c/de';
import { p2De } from '../p2/de';
import { p3De } from '../p3/de';
import { p6De } from '../p6/de';
import { p7De } from '../p7/de';
import { p11bDe } from '../p11b/de';
import { p11eDe } from '../p11e/de';
import { reporteDe } from '../reporte/de';
import { q5bDe } from '../q5b/de';
import { telegramPantallaDe } from '../telegramPantalla/de';
import { p12De } from '../p12/de';

/**
 * Claves añadidas después de la traducción inicial (D47 en adelante), en este idioma. Se fusionan
 * sobre el diccionario principal al cargar (ver `i18n/index.ts`); lo que falte sale en inglés.
 * Las claves pendientes las lista `node scripts/i18n-faltantes.mjs`.
 */
const plural = (n: number, eins: string, mehrere: string): string =>
  `${n} ${n === 1 ? eins : mehrere}`;

const p8De = textosP8('de');

export const deExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: 'Sprache nach Land (Accept-Language)',
    regionPlaceholder: 'Land auswählen…',
    respuesta: 'Antwort',
  },
  tarjetaProyecto: {
    detalles: 'Details',
    compartir: 'Teilen',
  },
  guiaVideo: {
    noDisponible: 'Dieses Video ist in dieser Version nicht verfügbar.',
  },
  tareas: {
    repoEjecutaResumen: 'Was im Repository liegt, wird unverändert ausgeführt',
  },
  app: {
    lema: 'Ihr lokaler Stack, bereit zum Arbeiten',
  },
  resumenGlobal: {
    cortoApagado: 'Alles aus',
    cortoEncendidos: (n) => `${n} aktiv`,
    cortoErrores: (n) => plural(n, 'mit Fehler', 'mit Fehlern'),
    cortoCargando: 'Verbinde…',
    cortoSinConexion: 'Offline',
    irAServicios: 'Dienste öffnen',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: Fehler`,
    variosErrores: (n: number) => `${n} Dienste mit Fehlern`,
    irAlServicio: 'Zum Dienst wechseln',
    problemasInicio: (n: number) => plural(n, 'Problem im Start', 'Probleme im Start'),
  },
  acciones: {
    aumentar: 'Erhöhen',
    disminuir: 'Verringern',
    irA: (destino: string) => `Zu ${destino}`,
    elegirOpcion: 'Wählen Sie eine Option',
    ejemploPrefijo: 'z. B.',
    copiarCompleto: 'Gesamten Text kopieren',
  },
  errores: {
    uacHuerfano:
      'Falls ein Windows-Berechtigungsfenster erscheint, können Sie es abbrechen: Es bewirkt nichts mehr.',
    codigos: {
      'acme.fallo': 'Die Anfrage an Let’s Encrypt konnte nicht abgeschlossen werden.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt sieht den TXT-Eintrag „_acme-challenge“ noch nicht. Prüfen Sie, ob Sie ihn im DNS Ihrer Domain angelegt haben, und versuchen Sie es in einigen Minuten erneut.',
      'acme.pedido_caducado': 'Die Anfrage an Let’s Encrypt ist abgelaufen. Beginnen Sie von vorn.',
      ...terminalRemotaDe.codigos,
      ...agendaDe.codigos,
      ...p7De.codigos,
      ...editoresDe.codigos,
      ...githubDe.codigos,
      ...p11dDe.codigos,
      ...r20De.codigos,
      ...r21De.codigos,
      ...piezasTerminalDe.codigos,
      ...instalacionesDe.codigos,
      ...exportarProyectoDe.codigos,
      ...p11cDe.codigos,
      'contenedores.compose_proyecto_ajeno':
        'Es gibt bereits Container mit dem Namen dieses Compose-Projekts, die aus einem anderen Ordner gestartet wurden. Es wird nichts angefasst, um Projekte nicht zu vermischen.',
      'contenedores.compose_proveedor':
        'Diese Compose-Datei deklariert einen Provider: Compose würde auf Ihrem Rechner ein Programm aus dem Projektordner ausführen. Sie wird weder gestartet noch beendet.',
      'contenedores.no_detenido':
        'Nur ein angehaltener Container kann gelöscht werden. Halten Sie ihn zuerst an.',
      'contenedores.imagen_en_uso':
        'Ein Container verwendet dieses Image: Es kann nicht entfernt werden.',
      'contenedores.sin_archivo_compose':
        'Dieses Projekt hat in seinem Ordner weder eine compose.yaml noch eine docker-compose.yml.',
      'contenedores.sin_compose':
        'Für {motor} ist Compose nicht verfügbar. Installieren Sie das Compose-Plugin der Engine (Docker Desktop enthält es bereits).',
      'ia.uso_destino_existe':
        'Eine Datei mit diesem Namen existiert bereits (.csv wurde angehängt). Wählen Sie einen anderen Namen, damit sie nicht überschrieben wird.',
      'ia.uso_no_guardado':
        'Der KI-Nutzungsverlauf konnte nicht gespeichert werden. Prüfen Sie den Speicherplatz und die Berechtigungen des Datenordners.',
      'ia.uso_sin_confirmar':
        'Bestätigen Sie, bevor Sie den KI-Nutzungsverlauf löschen: Das lässt sich nicht rückgängig machen.',
      'herramientas.juego_invalido': 'Ungültige Angabe im Codeschnipsel: {campo}.',
      'herramientas.juego_sin_runtime':
        '{lenguaje} ist nicht installiert. Installieren Sie es unter Versionen.',
      'herramientas.juego_ocupado': 'Es läuft bereits ein Codeschnipsel.',
      'herramientas.juego_no_lanza':
        'Der Interpreter konnte nicht gestartet werden. Prüfen Sie, ob die Version noch installiert ist.',
      'herramientas.voz_ruta_voz':
        'Der Ordner, in dem die Stimme installiert ist, enthält Zeichen, die das Sprachprogramm nicht unterstützt (zum Beispiel Buchstaben eines anderen Alphabets). Verlegen Sie den Datenordner der Anwendung in einen Pfad ohne diese Zeichen.',
      'herramientas.transcripcion_ruta_modelo':
        'Der Ordner, in dem das Modell installiert ist, enthält Zeichen, die das Transkriptionsprogramm nicht unterstützt (zum Beispiel Buchstaben eines anderen Alphabets). Verlegen Sie den Datenordner der Anwendung in einen Pfad ohne diese Zeichen.',
      'herramientas.motor_sin_confirmar':
        'Vor der Installation muss der Download bestätigt werden.',
      'herramientas.motor_desconocido':
        'Dieses Paket gibt es im Katalog nicht oder es ist nicht installiert.',
      'herramientas.motor_ocupado':
        'Es läuft bereits eine Installation. Warten Sie, bis sie fertig ist.',
      'herramientas.salida_invalida': 'Das lässt sich nicht als dieser Dateityp speichern.',
      'herramientas.ocr_fallo': 'Der Text im Bild konnte nicht gelesen werden.',
      'herramientas.ocr_ocupada':
        'Es läuft bereits eine Texterkennung. Warten Sie, bis sie fertig ist.',
      'herramientas.ocr_sin_motor': 'Das Lesen von Bildern ist in diesem Fenster nicht verfügbar.',
      'herramientas.ocr_imagen_grande':
        'Das Bild ist zu groß zum Lesen ({ancho}×{alto} px; maximal {maximo}).',
      'herramientas.ocr_idioma': 'Wählen Sie ein bis drei der installierten Sprachen.',
      'herramientas.ocr_idioma_no_instalado':
        'Die Sprache „{idioma}“ ist nicht installiert. Installieren Sie sie vor dem Lesen.',
      'herramientas.ocr_plazo': 'Das Lesen dauerte länger als {segundos} s und wurde abgebrochen.',
      'herramientas.ocr_cancelada': 'Lesen abgebrochen.',
      'herramientas.ocr_opciones': 'Die Leseoptionen sind ungültig.',
      'herramientas.voz_fallo': 'Der Text konnte nicht in Sprache umgewandelt werden.',
      'herramientas.voz_ocupada':
        'Es läuft bereits eine Umwandlung. Warten Sie, bis sie fertig ist.',
      'herramientas.voz_sin_motor': 'Das Sprachprogramm ist nicht installiert.',
      'herramientas.voz_no_instalada': 'Diese Stimme ist nicht installiert.',
      'herramientas.voz_texto_vacio': 'Geben Sie den Text ein, den Sie hören möchten.',
      'herramientas.voz_texto_largo':
        'Der Text ist zu lang für eine einzelne Umwandlung (maximal {maximo} Zeichen).',
      'herramientas.voz_plazo':
        'Die Umwandlung dauerte länger als {segundos} s und wurde abgebrochen.',
      'herramientas.voz_cancelada': 'Umwandlung abgebrochen.',
      'herramientas.transcripcion_fallo': 'Das Audio konnte nicht transkribiert werden.',
      'herramientas.transcripcion_ocupada':
        'Es läuft bereits eine Transkription. Warten Sie, bis sie fertig ist.',
      'herramientas.transcripcion_sin_motor': 'Das Transkriptionsprogramm ist nicht installiert.',
      'herramientas.transcripcion_sin_modelo': 'Das gewählte Modell ist nicht installiert.',
      'herramientas.transcripcion_formato':
        'Dieses Audioformat kann nicht transkribiert werden. Unterstützte Formate: {formatos}.',
      'herramientas.transcripcion_archivo': 'Dieses Audio konnte nicht gelesen werden.',
      'herramientas.transcripcion_grande': 'Das Audio ist zu lang oder zu groß (maximal {maximo}).',
      'herramientas.transcripcion_vacia': 'Das Audio ist leer oder enthält keine Sprache.',
      'herramientas.transcripcion_plazo':
        'Die Transkription dauerte länger als {segundos} s und wurde abgebrochen.',
      'herramientas.transcripcion_cancelada': 'Transkription abgebrochen.',
      'grabacion.config_invalida': 'Die Aufnahmeeinstellungen sind ungültig.',
      'grabacion.sin_confirmar': 'Bitte bestätigen Sie zuerst, was aufgenommen wird.',
      'grabacion.ocupada': 'Es läuft bereits eine Aufnahme.',
      'grabacion.fuente_invalida':
        'Dieser Bildschirm oder dieses Fenster ist nicht mehr verfügbar. Aktualisieren Sie die Liste.',
      'grabacion.area_invalida': 'Der gewählte Bereich ist ungültig. Wählen Sie ihn erneut.',
      'grabacion.no_disponible':
        'Auf diesem Computer kann der Bildschirm nicht aufgenommen werden.',
      'grabacion.permiso_denegado':
        'Das System erlaubt keine Bildschirmaufnahme. Erteilen Sie die Berechtigung in den Systemeinstellungen.',
      'grabacion.sin_grabacion': 'Es gibt keine Aufnahme zum Speichern.',
      'grabacion.trozo_invalido': 'Der Rekorder hat ungültige Daten gesendet und wurde angehalten.',
      'grabacion.escritura_fallo':
        'Die Aufnahme konnte nicht auf die Festplatte geschrieben werden. Prüfen Sie den freien Speicherplatz.',
      'grabacion.destino_invalido': 'An diesem Ort kann nicht gespeichert werden.',
      'grabacion.destino_existe':
        'Eine Datei mit diesem Namen existiert bereits; sie wird nicht überschrieben.',
      'herramientas.wsl_faltan_requisitos':
        'In der Distribution fehlen Programme ({faltan}). Installieren Sie sie mit den Befehlen aus der Anleitung (sie fragen nach Ihrem Linux-Passwort) und versuchen Sie es erneut.',
      'herramientas.wsl_instalacion_fallo':
        'Das offizielle Installationsprogramm wurde nicht sauber beendet (Code {codigo}). Keine Ihrer Dateien wurde geändert; prüfen Sie die Internetverbindung und versuchen Sie es erneut.',
      'herramientas.config_sin_confirmar':
        'Bestätigen Sie die Änderung, bevor Sie fortfahren: Es wurde nichts geschrieben.',
      'herramientas.tema_invalido':
        'Das Oh-My-Posh-Design ist ungültig oder hat sich seit dem Herunterladen geändert. Laden Sie die Designs erneut herunter.',
      'herramientas.path_respaldo_distinto':
        'Die Sicherung hat sich seit der Anzeige geändert und wurde deshalb nicht angewendet. Öffnen Sie sie erneut und prüfen Sie sie.',
      'herramientas.path_respaldo_ajeno':
        'Diese Sicherung stammt nicht aus dieser Sitzung und wird nicht mit einem Klick angewendet. Öffnen Sie sie als Vorschlag und speichern Sie sie auf dem normalen Weg.',
      'herramientas.path_invalido':
        'Der PATH-Eintrag {entrada} ist ungültig ({razon}). Es wurde nichts gespeichert.',
      'herramientas.path_largo':
        'Der resultierende PATH hat {longitud} Zeichen, erlaubt sind höchstens {maximo}. Entfernen Sie Einträge und versuchen Sie es erneut.',
      'herramientas.path_cambiado':
        'Der PATH hat sich während der Bearbeitung geändert (ein anderes Programm hat ihn verändert). Laden Sie ihn neu und wiederholen Sie die Änderung.',
      'herramientas.path_sin_confirmar': 'Die Bestätigung zum Ändern des PATH fehlt.',
      'herramientas.path_sin_respaldo':
        'Es gibt keine Sicherung zum Wiederherstellen, oder die vorherige Sicherung ließ sich nicht speichern. Es wurde nichts geändert.',
      'herramientas.path_cancelado':
        'Die Administratorberechtigung wurde abgebrochen: Der System-PATH wurde nicht geändert.',
      'herramientas.path_no_guardado': 'Der PATH konnte nicht gespeichert werden ({motivo}).',
      'herramientas.descomprimir_invalido': 'Die Datei ist beschädigt oder kein gültiges Archiv.',
      'herramientas.descomprimir_necesita_7zip':
        'Dieses Format (einzelne .gz-, .bz2- oder .xz-Dateien, .cab, .iso …) lässt sich hier nicht öffnen. ZIP, 7z, RAR, tar.gz, tar.bz2 und tar.xz schon.',
      'herramientas.descomprimir_formato':
        'Dieses Windows kann {formato}-Dateien nicht sicher öffnen: Sein Programm „tar“ unterstützt sie nicht oder ihr Inhalt war nicht lesbar. Versuchen Sie ein anderes Format oder aktualisieren Sie Windows.',
      'herramientas.descomprimir_sin_confirmar': 'Die Bestätigung zum Entpacken fehlt.',
      'herramientas.descomprimir_peligroso':
        'Das Archiv enthält gefährliche Pfade oder ist manipuliert: Es wurde nichts entpackt ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'Das Archiv ist passwortgeschützt und dieses Werkzeug kann es nicht öffnen.',
      'herramientas.descomprimir_metodo':
        'Das Archiv verwendet ein Kompressionsverfahren, das dieses Werkzeug nicht unterstützt.',
      'herramientas.descomprimir_demasiado':
        'Das Archiv überschreitet eine Sicherheitsgrenze ({limite}, Maximum {maximo}). Unter Erweitert können Sie sie erhöhen, wenn Sie der Datei vertrauen.',
      'herramientas.descomprimir_pisa':
        'Einige Dateien existieren bereits und würden überschrieben ({cantidad}): {lista}. Die Bestätigung zum Überschreiben fehlt.',
      'herramientas.descomprimir_conflicto':
        'Dort, wo ein Ordner hin soll, liegt eine Datei (oder umgekehrt): {nombre}.',
      'herramientas.descomprimir_destino': 'Der Zielordner ist ungültig (es ist eine Datei).',
      'herramientas.descomprimir_ocupado': 'Es läuft bereits ein Entpackvorgang.',
      ...p11aDe.errores,
      ...p11eDe.errores,
      'chat.argumento_invalido': 'Ungültiges Argument: {campo}.',
      'chat.no_existe': 'Diese Unterhaltung existiert nicht mehr.',
      'chat.no_guardado':
        'Der Chat-Verlauf konnte nicht gespeichert werden. Prüfen Sie den Speicherplatz und die Berechtigungen des Datenordners.',
      'chat.mensaje_vacio': 'Schreiben Sie eine Nachricht oder fügen Sie ein Bild an.',
      'chat.mensaje_largo': 'Die Nachricht ist zu lang (höchstens {maximo} Zeichen).',
      'chat.datos_sensibles':
        'Die Nachricht scheint Schlüssel oder Geheimnisse zu enthalten ({cantidad}). Entscheiden Sie vor dem Senden, ob Sie sie entfernen.',
      'chat.nube_sin_aceptar':
        'Akzeptieren Sie vor dem Senden den Cloud-Hinweis für: {proveedores}.',
      'chat.sin_modelo':
        'Es ist kein lokales Modell verfügbar. Installieren Sie eines unter KI › Lokal oder wählen Sie einen Cloud-Anbieter.',
      'chat.sin_vision':
        'Dieses Modell unterstützt keine Bilder. Wählen Sie eines mit Bildverständnis oder entfernen Sie die Bilder.',
      'chat.imagen_invalida': 'Das Bild ist ungültig: Verwenden Sie PNG, JPEG oder WebP bis 5 MB.',
      'chat.imagen_grande': 'Das Bild hat zu viele Pixel: höchstens {megapixeles} Megapixel.',
      'chat.demasiadas_imagenes': 'Pro Nachricht sind bis zu {maximo} Bilder erlaubt.',
      'chat.reservado':
        'Diese Information ist nicht erlaubt: Ich behalte sie für mich, um die Integrität des Projekts zu schützen. Gern erkläre ich Ihnen, wie Sie jeden Teil von WolfCore Dev nutzen.',
      'chat.nombre_archivo':
        'Ein Dateiname kann auf diesem Computer nicht verwendet werden. Bitten Sie das Modell um einen einfacheren Namen.',
      'chat.fuera_de_normas':
        'Diese Frage liegt außerhalb der Chat-Regeln. Hilfe zu WolfCore Dev erhalten Sie bei Zen-Pas.',
      'chat.ocupado': 'Diese Unterhaltung wartet bereits auf eine Antwort.',
      'chat.demasiadas': 'Es sind zu viele Antworten in Arbeit. Warten Sie oder stoppen Sie eine.',
      'chat.sin_respuesta':
        'Das Modell hat keine Antwort geliefert. Versuchen Sie es erneut oder wählen Sie ein anderes Modell.',
      'chat.combo_sin_opciones':
        'Kein Anbieter des Combos ist derzeit nutzbar (Schlüssel oder Modell fehlt).',
      'voz.sin_via': 'Das Diktat ist ausgeschaltet. Schalten Sie es in KI › Stimme ein.',
      'voz.audio_invalido': 'Das aufgenommene Audio ist ungültig. Versuchen Sie es erneut.',
      'voz.audio_largo': 'Das Audio ist länger als {segundos} Sekunden.',
      'voz.sin_texto': 'Im Audio wurde nichts verstanden.',
      'voz.formato_local':
        'Die lokale Transkription unterstützt dieses Audioformat nicht: Wählen Sie einen Anbieter in KI › Stimme.',
      'voz.nube_sin_aceptar':
        'Bestätigen Sie in KI › Stimme, dass das Audio Ihren Computer verlässt.',
      'voz.nube_sin_confirmar':
        'Bestätigen Sie vor dem Speichern, dass Sie verstehen, dass das Audio Ihren Computer verlässt.',
      'voz.sin_modelo': 'Geben Sie das Transkriptionsmodell in KI › Stimme an.',
      'voz.proveedor_sin_audio': 'Dieser Anbieter bietet keine Audiotranskription.',
      'voz.argumento_invalido': 'Ungültiger Wert in den Spracheinstellungen: {campo}.',
      'voz.ocupado': 'Es wird bereits ein Diktat transkribiert: Warten Sie, bis es fertig ist.',
      'voz.proveedor_sin_voz': 'Dieser Anbieter bietet keine Stimmen (Text zu Sprache).',
      'voz.texto_invalido': 'Der vorzulesende Text ist ungültig.',
      'voz.lectura_sin_proveedor': 'In KI › Stimme ist keine Anbieterstimme gewählt.',
      'voz.lectura_nube_sin_aceptar':
        'Bestätigen Sie in KI › Stimme, dass der Text Ihren Computer verlässt.',
      'voz.lectura_nube_sin_confirmar':
        'Bestätigen Sie zuerst den Hinweis: Der vorgelesene Text verlässt Ihren Computer.',
      'telegram.archivo_grande': 'Die Telegram-Datei ist zu groß.',
      'telegram.pin_formato': 'Die PIN muss 6 bis 12 Ziffern haben.',
      'telegram.pin_incorrecto':
        'Die PIN ist nicht richtig. Noch {restantes} Versuche bis zur Sperre.',
      'telegram.pin_bloqueado':
        'Fernaktionen sind wegen falscher PINs gesperrt. Versuchen Sie es in {minutos} Minuten erneut oder setzen Sie die PIN zurück.',
      'telegram.pin_existe':
        'Es gibt bereits eine PIN. Ändern Sie sie mit „PIN ändern“ und der aktuellen PIN.',
      'telegram.sin_pin': 'Legen Sie zuerst unter Sicherheit (PIN) eine PIN an.',
      'telegram.codigo_incorrecto': 'Der Code ist nicht richtig. Noch {restantes} Versuche.',
      'telegram.codigo_caducado':
        'Der Code ist abgelaufen, wurde schon benutzt oder hat keine Versuche mehr. Fordern Sie einen neuen an.',
      'telegram.codigo_limite':
        'In der letzten Stunde wurden schon 3 Codes angefordert. Warten Sie {minutos} Minuten.',
      'telegram.codigo_requerido':
        'Geben Sie den Code ein, der an Ihre Wiederherstellungs-E-Mail gesendet wurde.',
      'telegram.sin_correo': 'Es ist keine Wiederherstellungs-E-Mail verknüpft.',
      'telegram.correo_envio':
        'Die E-Mail konnte nicht gesendet werden. Prüfen Sie den Anbieter unter E-Mail.',
      'telegram.seguridad_no_guardada':
        'Der Versuch konnte nicht auf dem Datenträger gespeichert werden: Aus Sicherheitsgründen wurde die PIN nicht geprüft. Prüfen Sie Speicherplatz und Rechte des Datenordners.',
      'telegram.autorizacion_requerida':
        'Um die Wiederherstellungs-E-Mail zu ändern oder zu entfernen, geben Sie Ihre aktuelle PIN oder den an diese E-Mail gesendeten Code ein.',
      'chat.sin_confirmar': 'Bestätigen Sie die Aktion im Dialog, bevor Sie fortfahren.',
      'chat.documento_tipo':
        'Dieser Dateityp kann nicht angehängt werden: Verwenden Sie PDF, DOCX, XLSX, Text oder Code.',
      'chat.documento_grande': 'Das Dokument ist zu groß (höchstens {maximo}).',
      'chat.documento_invalido':
        'Das Dokument ist beschädigt oder nicht vom Typ, den sein Name angibt.',
      'chat.documento_peligroso':
        'Das Dokument wirkt manipuliert (eine ZIP-Bombe oder unzulässiger Inhalt) und wurde nicht geöffnet.',
      'chat.documento_cifrado':
        'Das PDF ist kennwortgeschützt: Entfernen Sie den Schutz und hängen Sie es erneut an.',
      'chat.documento_complejo':
        'Das Dokument ist zu groß oder zu komplex zum Lesen: Versuchen Sie es mit einem Teil.',
      'chat.documento_vacio':
        'Das Dokument enthält keinen lesbaren Text. Ist es ein Scan, verwenden Sie „Bild zu Text“ unter Werkzeuge.',
      'chat.documento_ocupado':
        'Ein anderes Dokument wird gelesen oder eine Konvertierung läuft: Bitte warten Sie einen Moment.',
      'chat.documento_caducado':
        'Das Dokument ist nicht mehr bereit: Entfernen Sie es und hängen Sie es erneut an.',
      'chat.demasiados_documentos': 'Zu viele Dokumente: höchstens {maximo} pro Nachricht.',
      'chat.documentos_sin_confirmar':
        'Bestätigen Sie zuerst, dass der Inhalt der Dokumente an {proveedores} gesendet wird.',
      'telegram.token_invalido':
        'Dieser Text sieht nicht wie ein Telegram-Token aus. Er muss so aussehen: 123456789:AAH… (von @BotFather).',
      'telegram.token_rechazado':
        'Telegram akzeptiert dieses Token nicht. Prüfen Sie, ob es vollständig kopiert wurde, oder fordern Sie bei @BotFather ein neues an.',
      'telegram.sin_chat':
        'Verknüpfen Sie zuerst einen Chat: Senden Sie /start an den Bot und bestätigen Sie ihn hier.',
      'telegram.sin_token': 'Speichern Sie zuerst das Token des Bots.',
      'telegram.sin_red':
        'Verbindung zu Telegram nicht möglich. Prüfen Sie Ihre Internetverbindung.',
      'telegram.plazo': 'Telegram hat nicht rechtzeitig geantwortet. Versuchen Sie es erneut.',
      'telegram.respuesta_rara': 'Telegram hat etwas Unerwartetes geantwortet (Code {estado}).',
      'telegram.limite': 'Telegram bittet, {segundos} Sekunden zu warten, bevor es weitergeht.',
      'telegram.conflicto':
        'Ein anderes Programm liest die Nachrichten dieses Bots (oder ein Webhook ist aktiv). Verwenden Sie einen Bot nur für WolfCore Dev.',
      'telegram.sin_confirmar': 'Bestätigen Sie die Aktion im Dialog, bevor Sie fortfahren.',
      'telegram.chat_no_pendiente':
        'Dieser Chat ist nicht mehr in der Warteliste. Bitten Sie darum, dem Bot erneut /start zu senden.',
      'telegram.ya_vinculado':
        'Es ist bereits ein Chat verknüpft. Trennen Sie ihn, bevor Sie einen anderen freigeben.',
      'telegram.argumento_invalido': 'Ungültiges Argument: {campo}.',
      'wsl.sin_confirmar': 'Bestätigen Sie die Aktion im Dialog, bevor Sie fortfahren.',
      'wsl.virtualizacion_apagada':
        'Die Virtualisierung ist in der Firmware (BIOS/UEFI) dieses Computers ausgeschaltet. Schalten Sie sie dort ein und versuchen Sie es erneut.',
      'wsl.ocupado': 'Eine WSL-Installation läuft bereits.',
      'wsl.reinicio_fallo':
        'Der Neustart konnte weder geplant noch abgebrochen werden. Wenn keiner geplant war, gibt es nichts abzubrechen.',
      'edicion.sin_confirmar': 'Bestätigen Sie die Aktion im Dialog, bevor Sie fortfahren.',
      'edicion.sin_entender':
        'Aktivieren Sie das Kontrollkästchen, das bestätigt, dass Windows nicht aktiviert sein wird.',
      'edicion.no_es_home':
        'Dieses Windows wird nicht mehr als Home-Edition angezeigt, daher wurde nichts geändert.',
      'edicion.no_leida':
        'Die Windows-Edition konnte nicht gelesen werden, daher wurde nichts geändert.',
      'edicion.ocupado': 'Eine Editionsaktion läuft bereits.',
      'red.red_cambio':
        'Das Netzwerk hat sich während der Suche geändert, daher wurde sie abgebrochen. Suchen Sie erneut.',
      'proyectos.paso_generar_no_omitible':
        'Die Schritte, die das Projekt mit dem offiziellen Befehl erstellen, können nicht übersprungen werden.',
      'proyectos.sin_venv':
        'Die virtuelle Umgebung .venv fehlt: Führen Sie zuerst „Virtuelle Umgebung erstellen“ aus.',
      'ia.reglas_bloque_alterado':
        'Der WolfCore-Dev-Block (zwischen seinen Markierungen) kann hier weder geändert noch entfernt oder hinzugefügt werden: Bearbeiten Sie nur, was außerhalb liegt.',
      'ia.reglas_secreto':
        'Der neue Text scheint einen Schlüssel oder ein Geheimnis zu enthalten: Er wird nicht gespeichert. Diese Dateien landen oft im Repository.',
      'ia.plantillas_grande':
        'Die Datei ist größer als {maximo} KB: Sie sieht nicht wie eine Vorlagendatei aus, es wurde nichts importiert.',
      'ia.plantillas_clave':
        'Die Datei enthält ein Schlüsselfeld („{campo}“): Aus Sicherheitsgründen wurde nichts importiert. Vorlagen enthalten nie Schlüssel.',
      'ia.plantillas_url':
        'Die Adresse von „{nombre}“ ist keine sichere http(s)-Adresse oder nicht die offizielle ihres Typs: Es wurde nichts importiert.',
      'ia.plantillas_nombre_repetido':
        'Der Name „{nombre}“ kommt zweimal vor: Ändern Sie ihn, um zu importieren.',
      'ia.plantillas_nombre_existe':
        'Es gibt bereits einen Anbieter namens „{nombre}“: Geben Sie ihm einen anderen Namen, um ihn zu importieren.',
      'ia.plantillas_invalidas':
        'Die Vorlagendatei ist ungültig oder enthält Unzulässiges (einen Schlüssel, eine unsichere Adresse oder zusätzliche Felder): Es wurde nichts importiert.',
      'ia.plantillas_sin_confirmar':
        'Bestätigen Sie, dass Sie die Anbieter-Vorlagen importieren möchten.',
      'conversor.rango_invalido':
        'Die angegebenen Seiten sind ungültig: Verwenden Sie Zahlen innerhalb des Dokuments, etwa 1-3, 5.',
      'conversor.pocos_pdf': 'Zum Zusammenfügen werden 2 bis 50 PDFs benötigt.',
      'herramientas.fuente_no_es_tuya':
        'Diese Schrift ist nicht für Ihren Benutzer installiert: Es lassen sich nur Benutzerschriften entfernen.',
      'plantillas.sin_archivos':
        'Der Ordner enthält keine Dateien zum Speichern: alles wurde ausgeschlossen (zum Beispiel .env, vendor oder node_modules).',
      'herramientas.politica_directiva':
        'Eine Richtlinie Ihrer Organisation legt die PowerShell-Ausführungsrichtlinie fest: Sie kann hier nicht geändert werden.',
      'herramientas.fuente_fallo':
        'Die Schrift konnte nicht installiert werden. Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.',
      'doctor.puerto_huerfano':
        'Port {puerto} von {servicio} wird von einem zurückgebliebenen WolfCore-Dev-Prozess belegt ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} läuft bereits außerhalb von WolfCore Dev ({programa}). Sie können es unverändert nutzen oder schließen, damit WolfCore Dev es verwaltet.',
      'respaldo_nube.carpeta_invalida':
        'Dieser Ordner kann nicht verwendet werden: Wählen Sie einen vorhandenen normalen Ordner (keine Verknüpfung, keinen Laufwerksstamm und nicht den Datenordner von WolfCore Dev).',
      'respaldo_nube.no_escribe':
        'Im gewählten Ordner konnte nicht geschrieben werden. Prüfen Sie, ob er existiert und ob Sie Schreibrechte haben.',
      'respaldo_nube.verificacion':
        'Das Backup hat die Prüfung nicht bestanden und wurde deshalb nicht gespeichert. Es wurde keine frühere Kopie gelöscht.',
      'respaldo_nube.archivo_invalido': 'Diese Datei ist kein WolfCore-Dev-Backup.',
      'copias.sin_destino': 'Wählen Sie, wo die Datensicherungen gespeichert werden.',
      'copias.en_curso': 'Es läuft bereits eine Sicherung. Warten Sie, bis sie fertig ist.',
      'copias.fallo': 'Die Datensicherung konnte nicht erstellt werden.',
      'copias.nada_que_copiar': 'Mit Ihrer Auswahl gibt es nichts zu sichern.',
      'copias.nada_que_restaurar': 'Wählen Sie, was wiederhergestellt werden soll.',
      'copias.proyecto_sin_carpeta': 'Der Projektordner existiert nicht.',
      'copias.demasiado_grande': 'Die Sicherung wäre zu groß (bis {maximo} GB).',
      'copias.no_escribe':
        'In den Sicherungsordner konnte nicht geschrieben werden. Prüfen Sie, ob er existiert und ob Sie Schreibrechte haben.',
      'copias.verificacion':
        'Die Sicherung hat die Prüfung nicht bestanden und wurde nicht gespeichert.',
      'copias.no_encontrada': 'Diese Sicherung ist nicht mehr im Ziel.',
      'copias.copia_danada':
        'Die Sicherung ist beschädigt oder wurde verändert: Es wurde nichts wiederhergestellt.',
      'copias.contrasena_requerida': 'Geben Sie das Passwort der Sicherungen ein.',
      'copias.contrasena_incorrecta': 'Das Passwort ist falsch: Es wurde nichts wiederhergestellt.',
      'copias.contrasena_debil': 'Das Passwort muss mindestens {minimo} Zeichen haben.',
      'copias.clave_ilegible':
        'Ein gespeicherter Schlüssel der Sicherungen konnte nicht gelesen werden: Geben Sie ihn erneut ein.',
      'copias.sin_cifrado_sistema':
        'Dieser Computer kann keine verschlüsselten Schlüssel speichern (die Systemverschlüsselung ist nicht verfügbar).',
      'copias.confirmacion': 'Bestätigen Sie die Wiederherstellung, um fortzufahren.',
      'copias.no_preparada': 'Öffnen Sie die Sicherung erneut, um sie wiederherzustellen.',
      'copias.sin_carpeta': 'Wählen Sie den Zielordner der Wiederherstellung.',
      'copias.destino_existe':
        'Im Ziel gibt es bereits einen Ordner oder eine Datei mit diesem Namen: Es wurde nichts geschrieben.',
      'copias.instancia_apagada':
        'Starten Sie die WolfCore-Dev-Instanz {instancia}, um ihre Datenbank zu verwenden.',
      'copias.instancia_incompatible':
        'Die Datenbank gehört zu einer anderen Engine als die Instanz {instancia}.',
      'copias.s3_invalido': 'Das Feld „{campo}“ des S3-Speichers ist ungültig.',
      'copias.s3_sin_https':
        'Der S3-Endpoint muss HTTPS verwenden (nur 127.0.0.1 oder [::1] dürfen ohne).',
      'copias.s3_sin_claves': 'Zugriffsschlüssel oder geheimer Schlüssel für S3 fehlen.',
      'copias.s3_credenciales': 'Der Speicher hat die Zugriffsschlüssel abgelehnt.',
      'copias.s3_no_existe': 'Der Bucket existiert in diesem Speicher nicht.',
      'copias.s3_red': 'Keine Verbindung zum S3-Speicher. Prüfen Sie Endpoint und Netzwerk.',
      'copias.s3_respuesta': 'Der S3-Speicher hat mit einem Fehler geantwortet ({estado}).',
      'copias.sin_cifrar':
        'Diese Sicherung ist nicht verschlüsselt, obwohl Sicherungen verschlüsselt werden: Ihre Herkunft lässt sich nicht prüfen.',
      'copias.nombre_no_coincide':
        'Die Sicherung passt nicht zu ihrem Namen (anderes Datum, anderer Computer oder Typ): Es wurde nichts wiederhergestellt.',
      'wsl.no_disponible': 'WSL ist auf diesem Computer nicht verfügbar.',
      'wsl.distro_invalida': 'Diese Distribution existiert nicht oder kann nicht geöffnet werden.',
      'herramientas.ohmyposh_no_instalado':
        'Oh My Posh ist nicht installiert: Installieren Sie es zuerst.',
      'herramientas.ohmyposh_alterado':
        'Das Oh-My-Posh-Programm hat sich seit der Installation geändert, daher wird Ihr Profil nicht geschrieben. Installieren Sie es erneut.',
      'herramientas.mejora_sin_gpu':
        'Es wurde keine Vulkan-fähige GPU gefunden: Es wird die klassische Methode verwendet, die keine KI ist.',
      'herramientas.redimension_medida': 'Die Größe für die Skalierung ist ungültig.',
      'herramientas.redimension_salida':
        'Das Ergebnis ({ancho}×{alto} px) würde die sichere Grenze ({maximo}) überschreiten.',
      'herramientas.svg_invalido': 'Die SVG enthält Elemente, die nicht gespeichert werden können.',
      'herramientas.mejora_entrada_grande':
        'Das Bild ({ancho}×{alto} px) ist zu groß, um es mit diesem Faktor zu verbessern: Das Ergebnis würde {maximo} überschreiten.',
      'herramientas.mejora_no_instalada': 'Das KI-Verbesserungsprogramm ist nicht installiert.',
      'herramientas.mejora_fallo': 'Das Verbesserungsprogramm konnte das Bild nicht verarbeiten.',
      'herramientas.mejora_plazo':
        'Die Verbesserung dauerte länger als {segundos} s und wurde abgebrochen.',
      'herramientas.mejora_cancelada': 'Verbesserung abgebrochen.',
      'herramientas.mejora_ocupada':
        'Es läuft bereits eine Verbesserung: Warten Sie, bis sie beendet ist.',
      'bd.diagrama_invalido':
        'Das Diagramm konnte nicht gespeichert werden: Der Inhalt ist ungültig.',
      'ia.combo_cambio':
        'Die .env hat sich seit der Vorschau geändert: Sehen Sie sich die Vorschau erneut an, bevor Sie die Kombination anwenden.',
      'ia.combo_quita_clave':
        'Der KI-Block der .env enthält einen gespeicherten Schlüssel: Das Anwenden der Kombination würde ihn entfernen. Bestätigen Sie getrennt, dass Sie ihn entfernen möchten.',
      'ia.reglas_sin_confirmar':
        'Bestätigen Sie, dass die Regeln in die Projektdatei geschrieben werden sollen.',
      'ia.reglas_cambio':
        'Die Datei hat sich seit der Vorschau geändert: Sehen Sie sich die Vorschau erneut an, bevor Sie schreiben.',
      'ia.reglas_marcas_rotas':
        'Die WolfCore-Dev-Markierungen in der Datei sind unvollständig oder doppelt: Korrigieren Sie sie von Hand; es wurde nichts geändert.',
      'ia.reglas_demasiado_grande': 'Die Datei ist zu groß (über 1 MiB): Sie wurde nicht geändert.',
      'ia.combo_invalido':
        'Die Kombination ist ungültig: Prüfen Sie Name, Anbieter, Modell, Agent und Ersatzanbieter.',
      'ia.combo_no_existe': 'Die Kombination existiert nicht mehr.',
      'lobo.pregunta_invalida': 'Geben Sie eine Frage mit höchstens 800 Zeichen ein.',
      'lobo.datos_sensibles':
        'Die Frage scheint einen Schlüssel oder ein Geheimnis zu enthalten: Es wurde nichts gesendet.',
      'lobo.nube_sin_confirmar':
        'Um einen Cloud-Anbieter zu nutzen, bestätigen Sie zuerst den Hinweis: Ihre Frage verlässt diesen Computer.',
      'lobo.sin_modelo_local':
        'Es ist kein lokales Ollama-Modell verfügbar: Starten Sie Ollama und installieren Sie ein Modell oder wählen Sie einen Cloud-Anbieter.',
      'lobo.sin_respuesta': 'Der Assistent hat keine Antwort geliefert. Versuchen Sie es erneut.',
      'lobo.demasiadas':
        'Zen-Pas bearbeitet bereits Fragen: Warten Sie, bis sie fertig sind, oder brechen Sie sie ab.',
      'lobo.argumento_invalido': 'Ungültiger Wert ({campo}).',
      'ia.combo_sin_confirmar':
        'Bestätigen Sie, dass die Kombination auf die .env-Datei des Projekts angewendet werden soll.',
      'ia.combo_datos_sensibles':
        'Der Text scheint einen Schlüssel oder ein Geheimnis zu enthalten: Es wurde nichts an den Anbieter gesendet.',
      'actualizador.sin_clave':
        'Aktualisierungen sind deaktiviert: Diese Version enthält keinen konfigurierten Veröffentlichungsschlüssel.',
      'actualizador.firma_invalida':
        'Die Signatur der neuen Version konnte nicht geprüft werden (fehlt, stimmt nicht überein oder stammt von einem anderen Schlüssel): Es wurde nichts heruntergeladen oder installiert.',
      'actualizador.url_no_permitida':
        'Die neue Version verweist auf einen Download außerhalb von GitHub: Sie wurde abgelehnt und es wurde nichts installiert.',
      'doctor.copia_aislada_antigua':
        'Es gibt eine isolierte Kopie der WolfCore-Dev-Daten (aus einem Lauf innerhalb eines MSIX-Pakets): Sie ist nicht der echte Ordner und kann alte Daten enthalten. Prüfen Sie sie und löschen Sie sie von Hand, wenn Sie sie nicht brauchen.',
      'asistentes.cli_inactiva':
        'Um {asistente} zu verbinden, wird der Befehl wolf benötigt: Fügen Sie ihn in den Einstellungen zum PATH hinzu und versuchen Sie es erneut.',
      'cli.mcp_apagado':
        'Der MCP-Server von WolfCore Dev ist ausgeschaltet. Schalten Sie ihn unter Einstellungen › MCP-Server ein und versuchen Sie es erneut.',
      'actualizador.sin_actualizacion':
        'Für diese Aktion ist keine Aktualisierung bereit. Suchen Sie erneut nach Updates.',
      'actualizador.version_invalida': 'Die angegebene Version ist ungültig.',
      'actualizador.integridad':
        'Der Download stimmt nicht mit der veröffentlichten Prüfsumme (sha512) überein: Er wurde verworfen und es wurde nichts installiert.',
      'actualizador.sin_red':
        'Es konnte keine Verbindung zu GitHub hergestellt werden, um die Aktualisierung zu suchen oder herunterzuladen. Prüfen Sie Ihre Verbindung.',
      'actualizador.respaldo':
        'Die Sicherung vor der Aktualisierung konnte nicht erstellt werden, daher wurde nichts installiert. Schaffen Sie Speicherplatz und versuchen Sie es erneut.',
      'actualizador.fallo':
        'Die Aktualisierung konnte nicht abgeschlossen werden. Versuchen Sie es später erneut.',
      'doctor.entorno_virtualizado':
        'WolfCore Dev läuft in einer isolierten Kopie (MSIX-Paket), zum Beispiel aus dem Terminal einer anderen App gestartet: Die Daten werden in einer isolierten Kopie und nicht im echten Ordner gespeichert. Schließen Sie die App und öffnen Sie sie über das Startmenü.',
      'php.parche_rama_en_cambio':
        'PHP {rama} wird gerade auf eine andere Version umgestellt. Warten Sie, bis der Vorgang abgeschlossen ist, und versuchen Sie es erneut.',
      'php.parche_procesos_ilegibles':
        'Es konnte nicht geprüft werden, ob PHP-Prozesse laufen; es wurde nichts geändert.',
      'php.parche_espacio_ilegible':
        'Der freie Speicherplatz konnte nicht geprüft werden; die Aktualisierung wurde nicht vorbereitet.',
      'php.parche_destino_invalido':
        'Der Ordner der PHP-Aktualisierung ist ungültig; es wurde nichts installiert.',
      'php.parche_sin_novedad': 'PHP {rama} ist bereits auf dem neuesten verfügbaren Patch.',
      'php.parche_no_arranca':
        'Der neue PHP-{rama}-Patch startet mit Ihrer php.ini nicht; er wurde verworfen und alles bleibt wie zuvor.',
      'php.parche_sin_espacio':
        'Es ist nicht genug freier Speicher für die PHP-Aktualisierung vorhanden: ≈{necesarios} MB nötig, {libres} MB frei.',
      'php.parche_sin_confirmar':
        'Die PHP-Änderung wurde nicht bestätigt; es wurde nichts verändert.',
      'php.parche_no_preparado':
        'Für PHP {rama} ist noch kein Patch vorbereitet. Bereiten Sie ihn zuerst vor.',
      'php.parche_sin_anterior':
        'Für PHP {rama} ist keine frühere Version gespeichert, zu der zurückgekehrt werden könnte.',
      'php.parche_en_uso':
        'Es laufen noch PHP-{rama}-Prozesse (zum Beispiel von einem Projekt). Beenden Sie diese und versuchen Sie es erneut; es wurde nichts geändert.',
      'php.parche_revertido':
        'Die Änderung von PHP {rama} konnte nicht abgeschlossen werden; alles wurde rückgängig gemacht und die vorherige Version läuft weiter.',
      'php.parche_no_revertido':
        'Die Änderung von PHP {rama} konnte weder abgeschlossen noch vollständig rückgängig gemacht werden. Prüfen Sie Dienste und die PHP-Protokolle.',
      'bd.vector_sin_bases': 'Wählen Sie mindestens eine Datenbank.',
      'bd.vector_demasiadas': 'Zu viele Datenbanken in einem einzigen Vorgang.',
      'bd.vector_ocupado':
        'Es läuft bereits ein anderer pgvector-Vorgang. Warten Sie, bis er beendet ist.',
      'bd.vector_confirmacion': 'Bestätigen Sie den Vorgang, um fortzufahren.',
      'bd.vector_no_instalado':
        'pgvector ist nicht installiert: Verwenden Sie „pgvector installieren“ unter Datenbanken.',
      'asistentes.no_existe': 'Dieser Assistent wird nicht unterstützt.',
      'asistentes.no_instalado': '{asistente} ist nicht installiert.',
      'asistentes.no_compatible': '{asistente} kann noch nicht verbunden werden.',
      'asistentes.enlace_rechazado':
        '{archivo} ist ein Link (symbolisch oder Junction): Es wurde nicht geändert.',
      'asistentes.vista_desfasada':
        'Die Datei hat sich nach der Vorschau geändert. Bitte prüfen Sie die Vorschau erneut.',
      'asistentes.sin_carpeta': 'Der Konfigurationsordner von {asistente} existiert nicht.',
      'asistentes.entrada_no_editable':
        'Der Eintrag wolfcore in {archivo} hat ein Format, das sich nicht risikofrei bearbeiten lässt; bitte bearbeiten Sie ihn von Hand.',
      'discos.sin_lectura':
        'Der Zustand der Laufwerke konnte nicht gelesen werden. Bitte versuchen Sie es erneut.',
      'discos.sin_eventos': 'Die Laufwerkereignisse konnten nicht gelesen werden.',
      'discos.admin_cancelado':
        'Die Administratorberechtigung wurde abgebrochen: Es wurde nichts gelesen.',
      'discos.admin_tiempo':
        'Die Administratorberechtigung wurde nicht rechtzeitig beantwortet: Es wurde nichts gelesen.',
      'discos.admin_fallo':
        'Der Zustand der Laufwerke konnte mit Administratorrechten nicht gelesen werden.',
      'doctor.disco_atencion': 'Das Laufwerk {modelo} benötigt Aufmerksamkeit.',
      'doctor.disco_critico':
        'Das Laufwerk {modelo} befindet sich in einem kritischen Zustand: Erstellen Sie so bald wie möglich eine Sicherung.',
      'servicios.no_encendio':
        '{nombre} konnte nicht gestartet werden. Prüfen Sie Dienste und die zugehörigen Protokolle.',
      'tuneles.binario_alterado':
        'Die installierte Datei von {nombre} ist nicht mehr die bei der Installation geprüfte und wird daher nicht verwendet. Installieren Sie sie unter Dienste erneut.',
      'tuneles.sitio_no_confiable': p12De.codigos['tuneles.sitio_no_confiable'],
      'clientehttp.peticion_invalida': 'Ungültige Daten in der Anfrage: {campo}.',
      'clientehttp.variable_sin_definir':
        'Die Variable „{nombre}“ ist in der aktiven Umgebung nicht definiert.',
      'clientehttp.secreto_faltante':
        'Ein gespeicherter geheimer Wert fehlt: Geben Sie ihn erneut ein und speichern Sie die Anfrage oder die Umgebung.',
      'clientehttp.secreto_no_guardado':
        'Ein geheimer Wert konnte nicht gespeichert werden: Er darf keine Zeilenumbrüche enthalten und nicht größer als 16 KB sein, und die Systemverschlüsselung muss verfügbar sein.',
      'clientehttp.url_invalida': 'Die URL ist ungültig.',
      'clientehttp.url_con_credenciales':
        'Die URL darf keinen Benutzer und kein Passwort enthalten: Verwenden Sie den Tab „Authentifizierung“.',
      'clientehttp.protocolo': 'Es werden nur URLs mit http:// und https:// akzeptiert.',
      'clientehttp.cabecera_invalida': 'Der Header „{nombre}“ ist ungültig.',
      'clientehttp.cuerpo_grande': 'Der Anfragetext ist größer als 1 MB.',
      'clientehttp.plazo': 'Die Anfrage hat das Zeitlimit von {segundos} s überschritten.',
      'clientehttp.cancelado': 'Anfrage abgebrochen.',
      'clientehttp.sin_conexion':
        'Verbindung nicht möglich ({motivo}). Prüfen Sie die Adresse, den Port und ob der Server läuft.',
      'clientehttp.certificado': 'Das Serverzertifikat konnte nicht überprüft werden ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Mehr als {max} Weiterleitungen hintereinander.',
      'clientehttp.curl_invalido': 'Der Text ist kein gültiger curl-Befehl.',
      'clientehttp.curl_grande': 'Der curl-Text ist zu groß (höchstens 64 KB).',
      'clientehttp.no_existe': 'Der Eintrag existiert nicht mehr.',
      'clientehttp.limite': 'Die Obergrenze für gespeicherte Einträge wurde erreicht.',
      'ejemplohttp.no_arranca': 'Der Beispielserver konnte nicht gestartet werden.',
      'laboratoriogit.sin_git': 'Git ist auf diesem Computer nicht installiert.',
      'laboratoriogit.orden_invalida': 'Dieser Befehl steht nicht in der Liste des Labors.',
      'laboratoriogit.nombre_invalido':
        'Der Name darf nur Buchstaben, Ziffern, Bindestriche und Unterstriche enthalten (bis zu 30 Zeichen).',
      'laboratoriogit.mensaje_invalido':
        'Die Nachricht muss einzeilig sein, höchstens 200 Zeichen haben und darf nicht mit „-“ beginnen.',
      'laboratoriogit.archivo_invalido': 'Diese Datei gehört nicht zu den Übungsdateien.',
      'laboratoriogit.contenido_invalido': 'Der Inhalt muss Text mit höchstens 2000 Zeichen sein.',
      'laboratoriogit.ruta_insegura':
        'Der Laborordner ist nicht der erwartete, daher bleibt er unangetastet.',
      'laboratoriogit.fallo_sistema':
        'Das System hat nicht erlaubt, den Laborordner vorzubereiten oder zu verwenden. Versuchen Sie „Labor zurücksetzen“.',
      'buscar.ruta_vetada':
        'Dieser Ordner enthält Daten von WolfCore Dev: Er wird nicht durchsucht.',
      'buscar.resultado_caducado': 'Dieses Ergebnis ist nicht mehr verfügbar: Suchen Sie erneut.',
      'buscar.resultado_invalido': 'Dieses Ergebnis kann nicht geöffnet werden.',
      'diff.raiz_invalida': 'Wählen Sie zwei vorhandene Ordner, die keine Verknüpfungen sind.',
      'diff.ruta_vetada': 'Dieser Ordner enthält Daten von WolfCore Dev: Er wird nicht verglichen.',
      'diff.cancelado': 'Vergleich abgebrochen.',
      'diff.plazo': 'Der Vergleich hat länger als {segundos} s gedauert und wurde abgebrochen.',
      'diff.memoria':
        'Der Vergleich benötigt zu viel Speicher (mehr als {maximo}) und wurde abgebrochen.',
      'diff.ocupado': 'Ein Vergleich läuft bereits: Brechen Sie ihn ab oder warten Sie.',
      'diff.caducado': 'Dieser Vergleich ist nicht mehr verfügbar: Vergleichen Sie erneut.',
      'diff.archivo_invalido':
        'Diese Datei kann nicht mehr verglichen werden: Sie wurde geändert oder ist verschwunden.',
      'diff.fallo': 'Der Vergleich ist fehlgeschlagen.',
      'red.sin_confirmar': 'Bestätigen Sie die Aktion im Dialog, bevor Sie fortfahren.',
      'red.rango_no_permitido':
        'Es werden nur private Netzwerke (10.x, 172.16 bis 172.31 und 192.168.x) mit bis zu 254 Geräten erkundet.',
      'red.sin_adaptador': 'Es gibt kein aktives Netzwerk zum Erkunden.',
      'red.red_publica': 'In öffentlichen Netzwerken werden keine anderen Geräte erkundet.',
      'red.perfil_desconocido':
        'Es konnte nicht geprüft werden, ob das Netzwerk privat oder öffentlich ist; daher werden keine anderen Geräte erkundet.',
      'red.ocupado':
        'Es läuft bereits ein anderer Vorgang von Mein Netzwerk: Warten Sie, bis er beendet ist.',
      'red.equipo_no_valido':
        'Es werden nur private IPv4-Adressen des lokalen Netzwerks akzeptiert.',
      'red.equipo_desconocido':
        'Dieses Gerät ist nicht in der Liste: Lesen Sie das Netzwerk erneut.',
      'red.mac_invalida': 'Die MAC-Adresse ist ungültig.',
      'red.alias_invalido': 'Dieser Gerätename ist ungültig.',
      'red.conocidos_llenos': 'Es sind zu viele Geräte gespeichert.',
      'red.recurso_no_valido': 'Diese Ressource ist nicht in der Liste des Geräts.',
      'red.carpeta_no_valida': 'Diese Freigabe kann von hier aus nicht entfernt werden.',
      'red.lectura_fallo': 'Das Netzwerk dieses Computers konnte nicht gelesen werden.',
      'red.quitar_fallo': 'Die Freigabe des Ordners konnte nicht beendet werden.',
      'red.velocidad_fallo':
        'Die Geschwindigkeit konnte nicht gemessen werden: Prüfen Sie die Verbindung.',
      'red.ip_publica_fallo':
        'Die öffentliche IP konnte nicht abgefragt werden: Prüfen Sie die Verbindung.',
      'compartir.confirmacion_requerida':
        'Die Freigabe im Internet muss im Fenster von WolfCore Dev bestätigt werden.',
      'compartir.topes_invalidos':
        'Die Grenzen sind ungültig: pro Datei 1 bis 4096 MB, gesamt 1 bis 16384 MB, und die Grenze pro Datei darf nicht größer als die Gesamtgrenze sein.',
      'compartir.ftp_sin_red':
        'Dieser Computer ist mit keinem lokalen Netz verbunden: Es gibt niemanden, mit dem per FTP geteilt werden kann.',
      'compartir.ftp_sin_puerto':
        'Für das Freigabe-FTP ist kein Port frei (2122–2141): Schließen Sie das Programm, das sie belegt.',
      'contenedores.sin_maquina':
        'Podman hat keine Maschine: Erstellen Sie sie zuerst unter Container.',
      'contenedores.maquina_existe':
        'Podman hat bereits eine Maschine: Es wird keine weitere erstellt.',
      'contenedores.maquina_ocupada': 'Es läuft bereits ein Vorgang mit der Podman-Maschine.',
      'contenedores.maquina_fallo':
        'Podman konnte den Vorgang mit der Maschine nicht abschließen (Code {codigo}). Prüfen Sie die angezeigten Meldungen von Podman.',
      'contenedores.maquina_plazo':
        'Der Vorgang mit der Podman-Maschine dauerte zu lange und wurde abgebrochen.',
      'contenedores.maquina_cancelada': 'Vorgang mit der Podman-Maschine abgebrochen.',
      'compartir.ftp_subir_archivo':
        'Um Hochladen zu erlauben, geben Sie einen Ordner frei (keine Datei).',
      'compartir.destino_sitio':
        'Der Ordner einer Website oder eines Projekts (und nichts darin) eignet sich nicht zum Empfangen von Dateien: Wählen Sie einen anderen.',
      'ia.ollama_ajeno':
        'Starten Sie das Ollama von WolfCore Dev, um Modelle herunterzuladen oder zu löschen: Dieses Ollama wird von einem anderen Programm verwaltet.',
      'compartir.ocupado': 'Es ist bereits etwas freigegeben: Beenden Sie zuerst die Freigabe.',
      'compartir.ruta_invalida': 'Wählen Sie einen vorhandenen Ordner oder eine vorhandene Datei.',
      'compartir.duracion_invalida': 'Wählen Sie 15 Minuten, 1 Stunde, 24 Stunden oder 7 Tage.',
      'compartir.proveedor_invalido':
        'Dieser Tunnel wird nicht unterstützt: Verwenden Sie Cloudflare oder ngrok.',
      'compartir.raiz_unidad':
        'Das Stammverzeichnis eines Laufwerks wird nicht freigegeben. Wählen Sie einen Ordner darin.',
      'compartir.carpeta_usuario':
        'Der gesamte persönliche Ordner (oder ein Ordner, der ihn enthält) wird nicht freigegeben. Wählen Sie einen Unterordner.',
      'compartir.carpeta_datos': 'Der Datenordner von WolfCore Dev wird nicht freigegeben.',
      'compartir.sitio_datos_reales':
        'Eine Site mit echten Daten (oder etwas darin) wird nicht freigegeben.',
      'compartir.carpeta_secretos':
        'Dieser Ordner enthält Schlüssel (.ssh, .aws, .git…) und wird nicht freigegeben.',
      'compartir.carpeta_sistema': 'Systemordner werden nicht freigegeben.',
      'compartir.archivo_sensible':
        'Diese Datei enthält anscheinend ein Geheimnis oder echte Daten und wird nicht freigegeben.',
      'compartir.carpeta_perfil':
        'Die Daten der Programme des Benutzers (AppData, .claude, .config…) werden nicht freigegeben.',
      'compartir.archivo_grande':
        'Diese Datei ist zu groß für eine Prüfung und weder eine Mediendatei noch ein Paket: Sie wird nicht freigegeben.',
      'compartir.tunel_sin_url':
        'Der Tunnel hat seine Adresse nicht innerhalb von {segundos} s geliefert. Versuchen Sie es erneut.',
      'compartir.tunel_cerrado': 'Der Tunnel wurde geschlossen, bevor er fertig geöffnet war.',
      'compartir.fallo': 'Freigabe nicht möglich.',
      'inspector.puerto_invalido':
        'Wählen Sie einen Port zwischen {min} und 65535 oder lassen Sie das Feld leer, um einen freien zu verwenden.',
      'inspector.puerto_ocupado':
        'Port {puerto} ist bereits belegt. Wählen Sie einen anderen oder lassen Sie das Feld leer.',
      'inspector.inactivo': 'Der Inspektor lauscht nicht. Klicken Sie zuerst auf „Starten“.',
      'inspector.peticion_no_existe':
        'Diese Anfrage ist nicht mehr da: Sie wurde geleert oder wegen des Speicherlimits entfernt.',
      'inspector.respuesta_invalida':
        'Die Antwort ist ungültig ({campo}). Prüfen Sie Statuscode (200–599), Header und Body (bis 64 KB).',
      'inspector.metodo_no_reenviable': 'Die Methode {metodo} kann nicht erneut gesendet werden.',
      'inspector.cuerpo_no_reenviable':
        'Der Body ist gekürzt oder binär: Er kann nicht unverändert erneut gesendet werden.',
      'inspector.confirmacion_requerida':
        'Den Inspektor im Internet freizugeben muss im Fenster bestätigt werden. Es wurde nichts geöffnet.',
      'inspector.secreto_invalido': 'Fügen Sie das Webhook-Secret ein (1 bis 1024 Zeichen).',
      'inspector.fallo': 'Die Aktion des Inspektors konnte nicht abgeschlossen werden.',
      'disco.raiz_invalida': 'Wählen Sie einen vorhandenen, lesbaren Ordner oder ein Laufwerk.',
      'disco.cancelado': 'Analyse abgebrochen.',
      'info.ruta_invalida': 'Der Pfad ist ungültig: Er muss absolut und lokal sein.',
      'info.no_existe': 'Die Datei oder der Ordner existiert nicht.',
      'info.sin_ruta':
        'Dieses Element ist keine Datei auf der Festplatte (z. B. ein Anhang oder etwas in einer ZIP-Datei): Speichern Sie es zuerst in einem Ordner.',
      'info.enlace':
        'Das ist eine Verknüpfung: Wählen Sie stattdessen die Zieldatei oder den Zielordner.',
      'info.hash_grande':
        'Die Datei ist größer als {maximo} MB: Die Hashes werden nicht berechnet.',
      'disco.plazo': 'Die Analyse hat länger als {minutos} min gedauert und wurde abgebrochen.',
      'disco.memoria': 'Die Analyse benötigt zu viel Speicher (über {maximo}).',
      'disco.ocupado': 'Eine Analyse läuft bereits: Brechen Sie sie ab oder warten Sie.',
      'disco.caducado': 'Diese Analyse ist nicht mehr verfügbar: Analysieren Sie erneut.',
      'disco.entrada_invalida':
        'Dieser Ordner existiert nicht mehr oder hat sich geändert: Analysieren Sie erneut.',
      'disco.fallo': 'Die Analyse ist fehlgeschlagen.',
      'reverb.no_laravel': 'Reverb ist nur in Laravel-Projekten verfügbar.',
      'reverb.no_confiado': p12De.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'Das Paket laravel/reverb fehlt: Installieren Sie es mit composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Bestätigen Sie, dass Sie Reverb einschalten möchten.',
      'reverb.sin_activar': 'Schalten Sie Reverb zuerst im Projekt ein.',
      'env.meilisearch_no_disponible':
        'Meilisearch ist nicht installiert: Installieren Sie es unter Dienste.',
      'env.redis_no_disponible': 'Redis ist nicht installiert: Installieren Sie es unter Dienste.',
      'bd.lentas_confirmar':
        'Das Protokollieren langsamer Abfragen zu ändern betrifft den gesamten Server: Es muss bestätigt werden. Es wurde nichts geändert.',
      'bd.lentas_umbral_invalido': 'Die Zeit muss zwischen 0,1 und 60 Sekunden liegen.',
      'bd.lentas_motor_no_soportado':
        'Langsame Abfragen lassen sich nur bei MySQL, MariaDB und PostgreSQL ändern, die von WolfCore Dev verwaltet werden.',
      'bd.lentas_literal_no_permitido':
        'Das SQL wird nicht mit seinen Werten angezeigt: Die Datenbank enthält echte Daten oder die Abfrage lässt sich keiner bekannten Datenbank zuordnen.',
      'bd.lentas_entrada_no_existe':
        'Diese Abfrage steht nicht mehr im Protokoll. Lesen Sie es erneut.',
      'bd.lentas_fallo':
        'Das Protokoll langsamer Abfragen konnte nicht gelesen oder geändert werden. Prüfen Sie, ob der Server läuft.',
      'bd.registro_confirmar':
        'Das Abfrageprotokoll betrifft den ganzen Server: Es muss bestätigt werden. Es wurde nichts geändert.',
      'bd.registro_motor_no_soportado':
        'Das Abfrageprotokoll gibt es für MySQL, MariaDB und PostgreSQL.',
      'bd.registro_no_gestionada':
        'Es ist nur auf einem von WolfCore Dev verwalteten Server möglich: Auf einem externen würde es die Einstellungen eines anderen Programms ändern.',
      'bd.registro_minutos_invalidos':
        'Die automatische Abschaltung muss zwischen {min} und {max} Minuten liegen.',
      'bd.registro_fallo':
        'Das Abfrageprotokoll konnte nicht gelesen oder geändert werden. Prüfen Sie, ob der Server läuft.',
      'bd.explorador_motor_no_soportado':
        'Der Datenexplorer ist für MySQL, MariaDB und PostgreSQL gedacht.',
      'bd.explorador_base_no_existe': 'Die Datenbank existiert auf diesem Server nicht.',
      'bd.explorador_tabla_no_valida': 'Wählen Sie eine Tabelle zum Erkunden.',
      'bd.explorador_tabla_no_existe': 'Die Tabelle existiert in dieser Datenbank nicht.',
      'bd.explorador_filtro_no_valido': 'Der Filter oder die Sortierung ist ungültig.',
      'bd.explorador_sql_vacio': 'Geben Sie eine Abfrage ein.',
      'bd.explorador_una_sentencia': 'Führen Sie pro Schreibvorgang nur eine Anweisung aus.',
      'bd.explorador_solo_lectura':
        'Im Lesemodus sind nur Abfragen erlaubt (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE oder VALUES). Verwenden Sie den Schreibmodus, um Daten zu ändern.',
      'bd.lector_no_disponible':
        'Der Lesemodus kann nicht geöffnet werden: Der Nur-Lese-Benutzer ist nicht verfügbar.',
      'bd.pgadmin_no_disponible': 'pgAdmin kann von hier aus nicht geöffnet werden.',
      'bd.pgadmin_no_reparado':
        'pgAdmin konnte nicht repariert werden. Schließen Sie es, falls es geöffnet ist, und versuchen Sie es erneut.',
      'bd.pgadmin_clave_perdida':
        'Das pgAdmin-Passwort ist verloren. Verwenden Sie „pgAdmin zurücksetzen“, um neu zu beginnen.',
      'bd.pgadmin_restablecer_innecesario':
        'pgAdmin kann nur zurückgesetzt werden, wenn das Passwort verloren ging.',
      'herramienta.dbeaver_no_disponible': 'DBeaver kann von hier aus nicht geöffnet werden.',
      'bd.esquema_base_no_existe': 'Die Datenbank existiert auf diesem Server nicht.',
      'bd.esquema_motor_no_soportado':
        'Die Schema-Ansicht ist für MySQL, MariaDB und PostgreSQL gedacht.',
      'bd.esquema_lectura_fallo':
        'Das Datenbankschema konnte nicht gelesen werden. Prüfen Sie, ob der Server läuft.',
      'captura.atajo_invalido':
        'Dieses Tastenkürzel ist ungültig: Verwenden Sie Strg, Alt, Umschalt oder Super mit einem Buchstaben, einer Ziffer oder einer F-Taste.',
      'captura.atajo_no_permitido':
        'Dieses Tastenkürzel ist nicht erlaubt: Verwenden Sie Strg oder Super mit einem weiteren Modifikator (Strg+Alt ohne Umschalt ist AltGr und verhindert die Eingabe von @) und vermeiden Sie gängige Kürzel wie Strg+C oder Alt+F4.',
      'captura.atajo_ocupado':
        'Das Tastenkürzel {atajo} wird bereits von einem anderen Programm verwendet.',
      'captura.no_disponible': 'Die Bildschirmaufnahme ist auf diesem Computer nicht verfügbar.',
      'captura.permiso_denegado': 'Die Berechtigung zur Bildschirmaufzeichnung fehlt.',
      'captura.sin_imagen': 'Es gibt kein Bild zum Aufnehmen.',
      'captura.imagen_invalida': 'Das Aufnahmebild ist ungültig.',
      'disco.sin_confirmar': 'Bestätigen Sie die Bereinigung im Dialog, bevor Sie fortfahren.',
      'disco.categoria_invalida': 'Diese Bereinigungskategorie existiert nicht.',
      'disco.ruta_vetada':
        'Die Kategorie berührt einen geschützten Pfad (Daten, Sicherungen, Projekte oder FlyEnv); es wurde nichts bereinigt.',
      'disco.sin_analisis':
        'Analysieren Sie erneut, bevor Sie bereinigen: Die Analyse ist abgelaufen oder fehlt.',
      'disco.ocupada': 'Eine Analyse oder Bereinigung läuft bereits.',
      'disco.sin_registro':
        'Das Bereinigungsprotokoll konnte nicht erstellt werden; es wurde nichts gelöscht.',
      'apps.sin_confirmar': 'Bestätigen Sie die Deinstallation im Dialog, bevor Sie fortfahren.',
      'apps.id_invalido': 'Diese App steht nicht auf der Liste der deinstallierbaren Apps.',
      'dns.sin_confirmar': 'Bestätigen Sie die DNS-Änderung im Dialog, bevor Sie fortfahren.',
      'dns.id_invalido': 'Diese Netzwerkverbindung ist ungültig.',
      'dns.proveedor_invalido': 'Dieser DNS-Anbieter ist nicht verfügbar.',
      'editor.sin_confirmar': 'Bestätigen Sie das Speichern, bevor Sie fortfahren.',
      'editor.confirmacion_reforzada':
        'Diese Datei enthält anscheinend Geheimnisse oder gehört zu einer Site mit echten Daten: Bestätigen Sie mit der zusätzlichen Prüfung, um sie zu speichern.',
      'editor.ruta_invalida': 'Der Dateipfad ist ungültig.',
      'editor.no_existe': 'Die Datei existiert nicht.',
      'editor.no_regular': 'Es können nur reguläre Dateien bearbeitet werden.',
      'editor.ruta_vetada':
        'Diese Datei liegt im Datenordner von WolfCore Dev: Sie kann im Editor weder geöffnet noch gespeichert werden.',
      'editor.archivo_env':
        'Die .env-Dateien werden über die Projektvariablen verwaltet, nicht über den Editor.',
      'editor.demasiado_grande': 'Die Datei ist zu groß für den Editor (maximal {maximo}).',
      'editor.binario':
        'Die Datei ist kein Text (sie ist binär): Sie kann hier nicht bearbeitet werden.',
      'editor.codificacion':
        'Die Datei ist nicht UTF-8: Der Editor öffnet sie nicht, um sie nicht zu beschädigen.',
      'editor.no_abierto':
        'Diese Datei wurde nicht im Editor geöffnet (oder ihre Version hat sich geändert): Öffnen Sie sie erneut.',
      'editor.eol_mixto':
        'Die Datei mischt Zeilenenden: Bestätigen Sie deren Vereinheitlichung, um zu speichern.',
      'editor.contenido_invalido': 'Der Inhalt ist kein gültiger Text.',
      'editor.huella_invalida':
        'Der Fingerabdruck der geöffneten Datei fehlt: Öffnen Sie sie erneut.',
      'editor.archivo_cambiado':
        'Die Datei wurde seit dem Öffnen außerhalb des Editors geändert. Laden Sie sie neu oder bestätigen Sie das Überschreiben.',
      'editor.copia_fallo':
        'Die Sicherungskopie konnte nicht erstellt werden ({codigo}); es wurde nichts gespeichert.',
      'editor.lectura_fallo': 'Die Datei konnte nicht gelesen werden ({codigo}).',
      'editor.escritura_fallo':
        'Die Datei konnte nicht gespeichert werden ({codigo}). Das Original wurde nicht angetastet.',
      'doctor.reparacion_tiempo':
        'Die Administratorberechtigung wurde nicht rechtzeitig beantwortet: Es wurde nichts geändert.',
      'memoria.sin_confirmar': 'Bestätigen Sie die Aktion im Dialog, bevor Sie fortfahren.',
      'memoria.modo_invalido': 'Diese Freigabestufe existiert nicht.',
      'memoria.no_disponible':
        'Das Freigeben von Speicher ist hier nicht verfügbar oder konnte das System nicht lesen.',
      'conversor.ocupado':
        'Eine Konvertierung läuft bereits und eine weitere wartet: Warten Sie, bis sie abgeschlossen ist.',
      'doctor.firewall_reglas_acotadas':
        'Es gibt {cantidad|Regel|Regeln} für Programme von WolfCore Dev, die auf das lokale Netzwerk beschränkt sind (nur privates Profil, lokales Subnetz und bestimmte Ports), wie sie die App selbst zum Freigeben einer Site empfiehlt. Sie werden nur angezeigt: Von hier aus werden sie nicht entfernt.',
      'doctor.firewall_almacen_inseguro':
        'Der geschützten Kopie der Regeln kann nicht vertraut werden (Berechtigungen oder Inhalt weichen von dem Angezeigten ab): Es wurde keine Regel erstellt oder geändert.',
      'doctor.firewall_quitadas':
        'WolfCore Dev hat zuvor {cantidad|Firewall-Regel|Firewall-Regeln} entfernt und eine Kopie behalten: Sie können sie bei Bedarf neu erstellen.',
      'doctor.firewall_parcial':
        'Einige Regeln wurden entfernt, andere nicht: Sie haben sich seit der Anzeige der Liste geändert, stammten nicht von WolfCore Dev oder Windows hat das Entfernen nicht erlaubt. Prüfen Sie die Liste.',
      'doctor.firewall_sin_cambios':
        'Es wurde keine Regel geändert: Sie stimmen nicht mehr mit dem Angezeigten überein oder konnten nicht geändert werden.',
      'doctor.firewall_registro_fallido':
        'Die Kopie der Regeln konnte nicht im geschützten Registrierungsschlüssel HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos gespeichert werden: Es wurde nichts geändert.',
      'catalogo.paquete_invalido':
        'Das heruntergeladene Paket ist nicht sicher (Pfade außerhalb des Ordners, Verknüpfungen oder übermäßige Größe).',
      'catalogo.extraccion_fallo':
        'Das heruntergeladene .7z-Paket konnte nicht gelesen oder entpackt werden.',
      'runtimes.falta_runtime':
        '{nombre} ist für dieses Projekt nicht installiert: Installieren Sie es unter Dienste.',
      'runtimes.falta_jdk':
        'Für dieses Projekt ist kein JDK installiert: Installieren Sie Java unter Dienste.',
      'runtimes.instalacion_incompleta':
        'Die Installation von {nombre} ist unvollständig: Installieren Sie es unter Dienste erneut.',
      'procesos.escucha_publica':
        'Der Prozess lauscht auf {direccion}:{puerto} ({programa}) und ist damit im Netzwerk erreichbar. Er wurde beendet: Er darf nur auf 127.0.0.1 lauschen.',
      'procesos.escucha_publica_livereload':
        'Der Prozess lauscht auf {direccion}:{puerto} ({programa}) und ist damit im Netzwerk erreichbar. Er wurde beendet: Er darf nur auf 127.0.0.1 lauschen. Das ist Spring DevTools LiveReload: Schalten Sie es mit spring.devtools.livereload.enabled=false aus.',
      'procesos.escucha_publica_inspector':
        'Der Prozess lauscht auf {direccion}:{puerto} ({programa}) und ist damit im Netzwerk erreichbar. Er wurde beendet: Er darf nur auf 127.0.0.1 lauschen. Das ist der Node-Inspector: Verwenden Sie --inspect=127.0.0.1.',
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) =>
        n === 1 ? 'Domain nicht eingetragen' : 'Domains nicht eingetragen',
    },
    servicios: {
      irA: (nombre) => `Zum Dienst ${nombre}`,
    },
    tuneles: {
      irA: (nombre) => `Zum Projekt ${nombre}`,
    },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (Prozess ${pid})`,
    sinParaEncenderTodo:
      'Es steht nichts an: Nginx, PHP und die Datenbanken Ihrer Projekte laufen bereits oder sind nicht installiert. Alle anderen Dienste starten Sie mit ihrer eigenen Schaltfläche „Starten“.',
    franjaExternos: {
      texto:
        'Sie haben den Webserver oder PHP noch nicht installiert. Externe Engines wurden automatisch erkannt.',
      accion: 'Nginx und PHP installieren',
    },
    externos: {
      titulo: 'Auf Ihrem Computer erkannt',
      ayuda: 'Ein anderes Programm verwaltet sie; WolfCore Dev zeigt sie nur an.',
    },
    borrarDatos: {
      que: {
        meilisearch: 'alle Meilisearch-Indizes',
      },
    },
    ftp: {
      redLocalAyuda:
        'Wenn deaktiviert, kann sich nur dieser Computer verbinden (127.0.0.1). Jedes Projekt aktiviert seinen Zugang unter Projekte.',
      compartir: {
        enlace: 'Ordner oder Datei freigeben…',
        ayuda:
          'FTP wird nicht über einen Tunnel freigegeben: Es ist unverschlüsselt und der Tunnel überträgt nur HTTP. Um etwas im Internet zu veröffentlichen, verwenden Sie „Ordner oder Datei freigeben“ (HTTP, nur lesend); FTP bleibt im lokalen Netzwerk.',
      },
    },
    datosConexion: 'Verbindungsdaten',
    avisoPanel:
      'Die Oberfläche speichert in diesem Browser den Schlüssel, den Sie einfügen. Verwenden Sie ein privates Fenster oder löschen Sie danach die Websitedaten, und nutzen Sie keinen gemeinsam verwendeten Browser.',
    abrirPanel: 'Weboberfläche öffnen',
    grupos: {
      complementos: 'Zusatzprogramme',
    },
    gruposAyuda: {
      complementos: 'Programme, die Ihre Dienste ergänzen: FTP und Datenbankverwaltungen.',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'pgvector erlaubt es, „Vektoren“ (Zahlenlisten, die die Bedeutung eines Textes oder Bildes darstellen) zu speichern und zu durchsuchen – nützlich für KI-gestützte Suchen. In PostgreSQL wird es datenbankweise aktiviert, weil jede Datenbank ihre eigenen Erweiterungen hat.',
      variasBoton: 'In mehreren Datenbanken aktivieren',
      variasTitulo: 'pgvector in mehreren Datenbanken aktivieren',
      variasTexto:
        'Wählen Sie die Datenbanken dieser Instanz, in denen die Erweiterung angelegt werden soll. Datenbanken, die sie schon haben, bleiben unverändert.',
      truncado:
        'Es werden nur die ersten 200 Datenbanken angezeigt: Es gibt mehr, als in einem Vorgang Platz haben.',
      variasVacio: 'Diese Instanz hat noch keine Datenbanken.',
      seleccionarTodas: 'Alle auswählen',
      quitarSeleccion: 'Auswahl aufheben',
      yaLaTiene: 'Bereits aktiv',
      datosReales: 'Echte Daten',
      variasConfirmarTitulo: 'Aktivierung bestätigen',
      variasConfirmarTexto: (n: number) =>
        `Die Erweiterung pgvector wird in den gewählten Datenbanken (${n}) angelegt. Es werden keine Daten gelöscht oder geändert.`,
      variasActivar: (n: number) => `In den gewählten Datenbanken aktivieren (${n})`,
      informeTitulo: 'Ergebnis je Datenbank',
      estados: {
        activada: 'Aktiviert',
        yaEstaba: 'War bereits aktiv',
        error: 'Fehler',
        quitada: 'Entfernt',
        requiereAviso: 'Nicht angerührt: echte Daten',
      },
      motivos: {
        dependencias: 'Objekte verwenden die Erweiterung',
        sistema: 'Es ist eine Systemdatenbank',
        nombreNoValido:
          'Der Name ist für WolfCore Dev nicht gültig (nur Kleinbuchstaben, Ziffern und Unterstrich)',
        sinPgvector: 'pgvector ist nicht installiert',
        noExiste: 'Die Datenbank existiert nicht mehr',
        permiso: 'Zugriff verweigert',
        conexion: 'Die Verbindung zu PostgreSQL wurde unterbrochen',
        enUso: 'Die Datenbank wird gerade verwendet',
        otro: 'PostgreSQL hat den Vorgang abgelehnt',
      },
      realesTexto: (n: number) =>
        `Unter den gewählten Datenbanken enthalten ${n} echte Daten und wurden nicht angerührt. Wenn Sie pgvector auch dort aktivieren möchten, bestätigen Sie dies ausdrücklich. Die Erweiterung löscht keine Daten, eine aktuelle Sicherung ist aber ratsam.`,
      realesBoton: 'Auch in Datenbanken mit echten Daten aktivieren',
      cerrar: 'Schließen',
      plantilla: {
        titulo: 'Neue Datenbanken',
        explicacion:
          'Legt die Erweiterung in template1 an, der PostgreSQL-Vorlage: Später erstellte Datenbanken haben sie; bestehende ändern sich nicht.',
        estadoSi: 'Aktiviert: neue Datenbanken enthalten pgvector',
        noSePudo: 'Konnte nicht geprüft werden',
        estadoNo: 'Nicht aktiviert: neue Datenbanken enthalten pgvector nicht',
        activar: 'Auch in neuen Datenbanken aktivieren',
        quitar: 'Aus neuen Datenbanken entfernen',
        confirmarActivarTitulo: 'pgvector in neuen Datenbanken aktivieren',
        confirmarActivarTexto:
          'Die Erweiterung wird in template1 angelegt. Datenbanken, die Sie ab jetzt erstellen, haben sie; bestehende ändern sich nicht. Sie können sie jederzeit wieder entfernen.',
        confirmarQuitarTitulo: 'pgvector aus neuen Datenbanken entfernen',
        confirmarQuitarTexto:
          'Die Erweiterung wird aus template1 entfernt. Neue Datenbanken haben sie dann nicht mehr; Datenbanken, die sie bereits nutzen, ändern sich nicht.',
        activadaOk: 'pgvector in neuen Datenbanken aktiviert',
        quitadaOk: 'pgvector aus neuen Datenbanken entfernt',
        yaEstaba: 'Keine Änderung: Es war bereits so',
      },
      errorBases: 'Der Zustand der Datenbanken konnte nicht gelesen werden',
    },
    dialogoConexion: {
      tituloServicio: 'Verbindung zu Meilisearch',
      notaMeilisearch:
        'Zur Verwendung in einem Projekt: Variablen (.env) → Block hinzufügen → Meilisearch. Es wird eine Vorschau mit maskiertem Schlüssel angezeigt und eine Bestätigung verlangt. Der Schlüssel gehört nur zu diesem Computer.',
    },
  },
  instalar: {
    catalogoFijo: 'Offline: mit WolfCore Dev mitgelieferte Liste; neuere Versionen können fehlen.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Offline: Liste von vor weniger als 1 h; neuere Versionen können fehlen.'
        : `Offline: Liste von vor ${h} h; neuere Versionen können fehlen.`,
    ngrokCuenta: {
      titulo: 'Ihr ngrok-Konto verbinden',
      intro: 'ngrok benötigt den Authtoken Ihres Kontos, um Tunnel zu öffnen.',
      paso1: 'Melden Sie sich im ngrok-Dashboard an und kopieren Sie Ihren Authtoken.',
      abrirPanel: 'ngrok-Dashboard öffnen',
      paso2: 'Fügen Sie ihn in dieses Feld ein.',
      etiqueta: 'ngrok-Authtoken',
      marcador: 'Authtoken hier einfügen',
      paso3: 'Speichern Sie ihn: Er wird verschlüsselt auf diesem Computer abgelegt.',
      guardar: 'Authtoken speichern',
      borrar: 'Authtoken löschen',
      guardado: (f) => `Authtoken gespeichert (endet auf ${f}).`,
      sinGuardar: 'Es ist noch kein Authtoken gespeichert.',
      nota: 'WolfCore Dev übergibt ihn ngrok ausschließlich über die Umgebungsvariable NGROK_AUTHTOKEN des Tunnelprozesses, zusammen mit einer eigenen Konfiguration in Ihrem Datenordner. Es schreibt nie in die ngrok.yml Ihres Benutzers und verwendet nie die Befehlszeile.',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: 'Öffentliche Tunnel mit Ihrem Konto (ngrok)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Suche für Laravel Scout (github.com/meilisearch)',
      },
    },
  },
  sitios: {
    tipos: {
      rails: 'Rails (lokaler Port)',
      springboot: 'Spring Boot (lokaler Port)',
      aspnet: 'ASP.NET Core (lokaler Port)',
      go: 'Go (lokaler Port)',
      rust: 'Rust (lokaler Port)',
      bun: 'Bun (lokaler Port)',
      deno: 'Deno (lokaler Port)',
    },
    tiposCortos: {
      rails: 'Rails',
      springboot: 'Spring Boot',
      aspnet: 'ASP.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
    },
  },
  tunel: {
    tokenCambiar: 'Ändern',
    tokenGuardadoOk: 'Token auf diesem Computer gespeichert (verschlüsselt).',
    guardarSinToken: 'Das Token fehlt: Fügen Sie es ein, um speichern zu können.',
    guardarSinCuenta: 'Verbinden Sie Ihr Cloudflare-Konto, um speichern zu können.',
    sinAtar: 'Nicht gekoppelt',
    sinAtarAyuda:
      'Dieser Tunnel konnte nicht an das Beenden von WolfCore Dev gekoppelt werden: Stürzt die App ab, kann er offen bleiben. Beim nächsten Start wird er automatisch geschlossen.',
    ngrokAyuda:
      'Installieren Sie ngrok unter Dienste (offizieller Download mit geprüfter SHA-256-Prüfsumme) oder verwenden Sie das bereits auf diesem Computer vorhandene. Der Authtoken wird dort ebenfalls gespeichert, unter „Ihr ngrok-Konto verbinden“. Die globale Konfiguration von ngrok wird nicht angetastet.',
    sinConfianza: p12De.confianza.tunel,
  },
  tuneles: {
    compartido: {
      titulo: 'Jetzt geteilter Ordner oder Datei',
      dejar: 'Freigabe beenden',
    },
    manuales: 'Manuelle Tunnel: Ordner und FTP …',
    manualesAyuda:
      'Schritt-für-Schritt-Anleitung mit cloudflared und ngrok, mit den Hinweisen zu FTP und TCP.',
    dominiosAyuda: 'Überblick über die Domains und Subdomains all Ihrer Projekte.',
    irAProyectos: 'Zu den Projekten',
    compartir: {
      enlace: 'Ordner oder Datei freigeben…',
      ayuda:
        'Veröffentlicht einen Ordner oder eine einzelne Datei (nur lesend), ohne dass eine Site nötig ist.',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'Der Reverb-Prozess dieses Projekts hat nicht den Befehl von WolfCore Dev (anderer Host, anderes Programm oder anderer Port). Beim Einschalten wird er durch den Standardprozess ersetzt, der nur auf 127.0.0.1 lauscht.',
    ayuda: 'Laravel WebSockets, nur auf 127.0.0.1.',
    puerto: (p) => `Port ${p}`,
    interruptor: (dominio) => `Reverb für ${dominio} ein- oder ausschalten`,
    activarTitulo: 'Reverb einschalten?',
    activarTexto: (dominio) =>
      `„php artisan reverb:start“ wird in ${dominio} ausgeführt und lauscht nur auf 127.0.0.1 an einem freien Port. Der Code des Projekts läuft mit dessen PHP.`,
    desactivarTitulo: 'Reverb ausschalten?',
    desactivarTexto:
      'Der Prozess wird beendet und aus dem Projekt entfernt. Die REVERB_*-Variablen in .env bleiben unverändert.',
    activar: 'Einschalten',
    desactivar: 'Ausschalten',
    proponer: 'REVERB_*-Variablen vorschlagen',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Gestoppt',
      iniciando: 'Wird gestartet',
      encendido: 'Läuft',
      error: 'Fehlgeschlagen',
    },
  },
  ftpSitio: {
    compartirNota:
      'FTP ist nur für das lokale Netzwerk gedacht: Es wird nicht über einen Internet-Tunnel freigegeben, da es Passwort und Dateien unverschlüsselt sendet.',
    compartirIr: 'Ordner oder Datei mit einem temporären Link freigeben',
  },
  ia: {
    plantillas: {
      abrirArchivo: 'Eine .json-Datei öffnen …',
      oPegar: 'Oder fügen Sie den Text einer exportierten Datei ein:',
      guardadoArchivo: (n: number) => `Vorlagen in der Datei gespeichert (${n}), ohne Schlüssel.`,
      vistaPrevia: (n: number) =>
        n === 1
          ? '1 Anbieter wird hinzugefügt, ohne Schlüssel:'
          : `${n} Anbieter werden hinzugefügt, ohne Schlüssel:`,
      yaExiste:
        'Es gibt bereits einen Anbieter mit diesem Namen: Geben Sie ihm einen anderen, um ihn zu importieren.',
      nuevoNombre: (nombre: string) => `Neuer Name für „${nombre}“`,
      exportar: 'Vorlagen exportieren',
      importar: 'Vorlagen importieren',
      exportado: (n: number) => `Vorlagen kopiert (${n}), ohne Schlüssel.`,
      titulo: 'Anbieter-Vorlagen importieren',
      pegar: 'Fügen Sie hier den exportierten Text ein',
      revisar: 'Prüfen',
      sinClaves:
        'Vorlagen enthalten keine Schlüssel: Jeder Anbieter fragt nach seinem eigenen. Enthält die Datei etwas Auffälliges (einen Schlüssel, eine unsichere Adresse), wird sie komplett abgelehnt.',
      importarN: (n: number) => `${n} importieren`,
      importado: (n: number) => `${n} importiert (ohne Schlüssel: Schlüssel jeweils ergänzen).`,
    },
    dialogo: {
      nombreObligatorio: 'Geben Sie einen Namen für den Anbieter ein.',
      urlInvalida:
        'Die Adresse muss mit https:// beginnen. Nur http://127.0.0.1 (Ihr eigener Rechner) darf unverschlüsselt sein, ohne Benutzer, Leerzeichen oder Parameter.',
      claveLarga:
        'Der Schlüssel ist zu lang (höchstens 512 Zeichen): Prüfen Sie, ob Sie nur den Schlüssel eingefügt haben.',
      claveMalFormada:
        'Der Schlüssel darf keine Leerzeichen, Zeilenumbrüche oder Buchstaben mit Akzent enthalten.',
      avanzado: 'Erweitert',
    },
    guia: {
      titulo: 'Kurzanleitung: KI in der Cloud',
      queEs:
        'Ein Cloud-Anbieter ist ein Unternehmen, das KI-Modelle auf seinen Servern betreibt. Sie nutzen sie über das Internet mit Ihrem eigenen Konto, statt das Modell auf diesem Computer zu installieren.',
      apiKey:
        'Der API-Schlüssel ist ein langes Passwort, das Ihnen der Anbieter gibt. WolfCore Dev speichert ihn verschlüsselt auf diesem Computer, schreibt ihn nie in Konfigurationsdateien und zeigt ihn nicht erneut an.',
      plantilla: 'Diese Vorlage verwenden',
      openrouter:
        'Ein Konto und ein Schlüssel für viele Modelle verschiedener Firmen; einige sind kostenlos. Praktisch zum Ausprobieren.',
      nvidia:
        'Katalog von build.nvidia.com mit OpenAI-kompatibler Schnittstelle (https://integrate.api.nvidia.com/v1). Den Schlüssel beantragen Sie auf dieser Website.',
      omniroute:
        'Ein Gateway, das auf Ihrem eigenen Computer läuft (npm-Paket „omniroute“, MIT-Lizenz) und Ihre Anfragen über eine einzige lokale Adresse auf mehrere Anbieter verteilt: http://127.0.0.1:20128/v1.',
      comprobando: 'OmniRoute wird geprüft …',
      instalado: 'Installiert (Version {version}).',
      instaladoSinVersion: 'Installiert.',
      noInstalado:
        'Nicht installiert gefunden. WolfCore Dev kann es mit diesem Befehl für Sie installieren:',
      comprobar: 'Erneut prüfen',
      anadir: 'OmniRoute als Anbieter hinzufügen',
      anadido: 'OmniRoute steht bereits in Ihrer Anbieterliste.',
      anadidoOk:
        'OmniRoute hinzugefügt. Der Zugriffsschlüssel fehlt noch: Erstellen Sie ihn im OmniRoute-Dashboard und fügen Sie ihn beim Bearbeiten des Anbieters ein.',
      cuandoTitulo: 'Was passt zu mir?',
      cuandoOpcion: 'Option',
      cuandoSi: 'Passt zu Ihnen, wenn…',
      cuandoLocalNombre: 'Lokale Modelle',
      cuandoFilas: {
        gemini:
          'Sie kostenlos und ohne Karte mit den Modellen von Google (AI Studio) starten möchten.',
        groq: 'Sie einen kostenlosen Tarif für offene Modelle wie gpt-oss-120b möchten.',
        openrouter:
          'Sie viele Modelle verschiedener Firmen mit einem Konto und einem Schlüssel ausprobieren möchten; die mit «:free» kosten nichts.',
        mistral:
          'Sie die Modelle von Mistral möchten und bereit sind zu zahlen: Die API ist nicht mehr kostenlos nutzbar.',
        cerebras:
          'Sie ein großes offenes Modell wie gpt-oss-120b mit 5 USD Guthaben ausprobieren möchten; eine Zahlungsmethode wird verlangt.',
        huggingface:
          'Sie Hugging Face schon nutzen und dessen Modelle gegen Nutzungsgebühr oder mit den Monatsguthaben eines PRO-Kontos möchten.',
        cloudflare:
          'Sie ein kostenloses Tageskontingent (10.000 Neuronen pro Tag) ohne Vorauszahlung möchten.',
        nvidia:
          'Sie schon ein NVIDIA-Konto haben oder dessen Modelle möchten; der Zugang für Tests ist kostenlos.',
        omniroute:
          'Sie mehrere Anbieter oder Gratis-Kontingente nutzen und eine einzige lokale Adresse für alle möchten.',
        local:
          'nichts Ihren Computer verlassen soll oder Sie nicht vom Internet und von Kontingenten abhängen möchten: Nutzen Sie Ollama oder LM Studio im anderen Tab.',
      },
      omni: {
        paso1: '1. Installieren',
        paso2: '2. Starten',
        paso3: '3. Schlüssel im Dashboard erstellen',
        paso4: '4. Als Anbieter hinzufügen',
        iniciar: 'OmniRoute starten',
        iniciarAyuda:
          'WolfCore Dev startet es im Hintergrund nur auf 127.0.0.1 (von anderen Computern nicht sichtbar) und beendet es, wenn die App geschlossen wird.',
        arrancando:
          'OmniRoute wird gestartet … Beim ersten Mal kann es bis zu einer Minute dauern.',
        detener: 'Beenden',
        gestionado: 'Läuft: von WolfCore Dev auf {host}:{puerto} gestartet.',
        ajeno:
          'Auf {host}:{puerto} antwortet etwas, das nicht von WolfCore Dev gestartet wurde (kann hier nicht beendet werden). Falls es Ihr OmniRoute ist, fahren Sie mit Schritt 3 fort.',
        terminal: 'Terminal mit dem Befehl öffnen',
        comandoAyuda:
          'Oder starten Sie es selbst in einem Terminal (die Schaltfläche bindet es bereits an 127.0.0.1):',
        errorProceso:
          'OmniRoute hat sich beim Start beendet. Prüfen Sie die letzten Zeilen des Protokolls.',
        registro: 'OmniRoute-Protokoll (letzte Zeilen)',
        sinAtar:
          'Es konnte nicht an das Schließen von WolfCore Dev gebunden werden: Beenden Sie es vor dem Verlassen.',
        panel: 'OmniRoute-Dashboard öffnen',
        panelAyuda:
          'Öffnen Sie im Dashboard „Endpoints“, erstellen Sie einen API-Schlüssel und kopieren Sie ihn. Beim ersten Mal werden Sie gebeten, ein Zugangspasswort anzulegen.',
        clave: 'OmniRoute-API-Schlüssel',
        claveAyuda:
          'Erforderlich: Fügen Sie den Schlüssel ein, den Sie im OmniRoute-Dashboard erstellt haben. Er wird wie die anderen Schlüssel verschlüsselt auf diesem Computer gespeichert und nie wieder angezeigt.',
        anadirProbar: 'Hinzufügen und Verbindung testen',
        guardarProbar: 'Schlüssel speichern und testen',
        sigueSinResponder: 'Geprüft: antwortet weiterhin nicht auf {host}:{puerto}.',
        responde: 'Geprüft: Auf {host}:{puerto} antwortet etwas.',
        claveAuto:
          'Leer lassen, um den von WolfCore Dev erzeugten Schlüssel zu verwenden, oder einen anderen aus dem Dashboard einfügen. Er wird verschlüsselt gespeichert und nie wieder angezeigt.',
        claveWolf:
          'WolfCore Dev hat es mit Pflichtschlüssel gestartet: Es hat einen eigenen Schlüssel erzeugt, speichert ihn verschlüsselt auf diesem Computer und trägt ihn selbst beim Anbieter ein. Sie müssen im Dashboard keinen weiteren erstellen.',
        ajenoSinControl:
          'Es läuft ohne Kontrolle durch WolfCore; wenn es keinen Schlüssel verlangt, kann jedes Programm auf Ihrem Computer es nutzen.',
      },
      documentacion: 'Dokumentation',
    },
    pestanas: {
      etiqueta: 'KI-Bereiche',
      agentes: 'Agenten',
      nube: 'Cloud',
      local: 'Lokale Modelle',
    },
    nube: {
      agregarAyuda:
        'Registriert einen Cloud-KI-Dienst mit Ihrem eigenen Schlüssel. Die Anleitungen oben öffnen dasselbe Formular bereits ausgefüllt; nutzen Sie diese Schaltfläche für einen Dienst, der dort fehlt.',
    },
  },
  iaProyecto: {
    hostPrivado:
      'Die Basis-URL zeigt auf einen Computer in Ihrem lokalen Netzwerk oder auf eine Link-Local-Adresse: Ihr Schlüssel würde an diesen Computer gesendet. Bestätigen Sie, dass er Ihnen gehört und vertrauenswürdig ist.',
    pestanas: {
      uso: 'Nutzung',
      combos: 'Kombinationen',
      reglas: 'Regeln',
    },
    reglas: {
      editarAyuda:
        'Hier können Sie den Rest der Datei ändern. Der WolfCore-Dev-Block (zwischen seinen Markierungen) lässt sich nicht bearbeiten: Er bleibt unverändert. Die Änderungen werden angezeigt, und vor dem Schreiben wird eine datierte Kopie gespeichert.',
      estadoExiste: (kb: string) => `Vorhanden · ${kb}`,
      estadoNuevo: 'Nicht vorhanden: wird beim Speichern angelegt',
      guardarCambios: 'Änderungen speichern',
      editorEtiqueta: 'Dateiinhalt',
      titulo: 'KI-Regeln für ein Projekt',
      proyecto: 'Projekt',
      archivo: 'Datei',
      vistaPrevia: 'Vorschau anzeigen',
      cambios: 'Änderungen',
      acciones: {
        borrar: 'Die Datei wird gelöscht: Sie enthielt nur die WolfCore-Dev-Regeln.',
        crear: 'Die Datei wird mit dem Block erstellt.',
        agregar: 'Der Block wird am Ende hinzugefügt.',
        reemplazar: 'Der vorhandene Block wird aktualisiert.',
        quitar: 'Der Block wird entfernt.',
        sin_cambios: 'Es gibt nichts zu ändern.',
      },
      copia: 'Vor dem Schreiben wird eine Kopie der aktuellen Datei mit Datum gespeichert.',
      escribir: 'In das Projekt schreiben',
      quitar: 'Aus dem Projekt entfernen',
      confirmarEscribir: (archivo: string) => `Regeln in ${archivo} schreiben?`,
      confirmarQuitar: (archivo: string) => `WolfCore-Dev-Block aus ${archivo} entfernen?`,
      hecho: (archivo: string) => `${archivo} aktualisiert.`,
      hechoCopia: 'Eine Kopie der vorherigen Datei wurde gespeichert.',
      sinProyectos: 'Es gibt noch keine Projekte.',
    },
    combos: {
      salud: {
        sinDatos: 'Nicht gemessen',
        sano: 'Antwortet gut',
        lento: 'Langsam',
        falla: 'Fehlerhaft',
        medir: 'Messen',
        ayuda:
          'Gemessen mit der Modellliste (es wird nichts von Ihnen gesendet) und den Combo-Tests; gilt nur für diese Sitzung.',
      },
      titulo: 'KI-Kombinationen',
      intro:
        'Eine Kombination fasst einen Anbieter, ein Modell und einen Agenten zusammen, mit Ersatzanbietern für den Fall, dass der Hauptanbieter ausfällt. Sie wird in einem Schritt auf die .env eines Projekts angewendet. Schlüssel werden weder in der Kombination gespeichert noch in die .env geschrieben: Sie bleiben im verschlüsselten Speicher.',
      nuevo: 'Neue Kombination',
      vacio: 'Es gibt noch keine Kombinationen.',
      sinProveedores: 'Fügen Sie zuerst einen Anbieter im Tab „Cloud“ hinzu.',
      sinModelo: 'Modell des Anbieters',
      sinAgente: 'ohne Agent',
      proveedorBorrado: 'Anbieter entfernt',
      respaldosEtiqueta: 'Ersatzanbieter',
      editar: 'Bearbeiten',
      borrar: 'Löschen',
      aplicar: 'Auf ein Projekt anwenden',
      probar: 'Kette testen',
      form: {
        estrategias: {
          prioridad: 'Priorität',
          rapida: 'Schnellste',
          rotacion: 'Rotation',
        },
        estrategia: 'Strategie',
        estrategiaAyuda:
          'Priorität: in der angegebenen Reihenfolge. Schnellste: beginnt mit dem, der am schnellsten geantwortet hat (gemessen mit „Messen“ und den Tests). Rotation: beginnt jedes Mal mit einem anderen.',
        plazo: 'Auf jeden Anbieter warten (Sekunden)',
        plazoAyuda:
          'Hängt ein Anbieter und antwortet in dieser Zeit nicht, wird der nächste versucht (3 bis 60).',
        tituloNuevo: 'Neue Kombination',
        tituloEditar: 'Kombination bearbeiten',
        nombre: 'Name',
        proveedor: 'Anbieter',
        modelo: 'Modell',
        modeloAyuda: 'Leer: Das Modell des Anbieters wird verwendet.',
        agente: 'Agent',
        respaldos: 'Ersatzanbieter',
        respaldosAyuda:
          'Sie werden der Reihe nach versucht, wenn der vorherige wegen Kontingent, Guthaben, Zeitüberschreitung oder Fehler ausfällt. Pro Anbieter nur ein Versuch.',
      },
      borrarTitulo: (nombre: string) => `Kombination „${nombre}“ löschen?`,
      borrarTexto:
        'Nur die Kombination wird gelöscht; Anbieter und ihre Schlüssel bleiben unverändert.',
      aplicarDialogo: {
        quitaClave:
          'Der aktuelle KI-Block der .env enthält einen Schlüssel, der mit „In einem Projekt verwenden“ geschrieben wurde. Das Anwenden der Kombination entfernt ihn aus der .env (er bleibt in der Kopie mit Datum).',
        quitarClave: 'Schlüssel aus der .env entfernen',
        titulo: (nombre: string) => `„${nombre}“ anwenden`,
        proyecto: 'Projekt',
        bloque: 'Block, der in die .env geschrieben wird',
        existeEnv: 'Die .env existiert bereits: Eine Kopie mit Datum wird gespeichert.',
        sinEnv: 'Die .env wird erstellt.',
        conflictos: (claves: string) =>
          `Die .env definiert ${claves} bereits mit einem anderen Wert.`,
        reemplazar: 'Diese Variablen ersetzen',
        avisoClave: (proveedor: string) =>
          `Dieser Block schreibt den Schlüssel von ${proveedor} nicht. Wenn Ihr Projekt ihn braucht, verwenden Sie „In einem Projekt verwenden“ im Tab „Cloud“; dort wird Ihre Bestätigung abgefragt.`,
        escribir: 'In die .env schreiben',
        hecho: '.env aktualisiert.',
        hechoCopia: 'Eine Kopie der vorherigen .env wurde gespeichert.',
      },
      prueba: {
        titulo: 'Testnachricht',
        texto:
          'Eine sehr kurze Testnachricht wird über die Anbieterkette gesendet und verbraucht Tokens Ihres Kontos. Aus Ihrem Projekt wird nichts gesendet.',
        enviar: 'Senden',
        respondio: (nombre: string) => `${nombre} hat geantwortet.`,
        respondioRespaldo: (nombre: string) => `Ein Ersatzanbieter hat geantwortet: ${nombre}.`,
        fallo: 'Kein Anbieter hat geantwortet.',
        intentos: {
          ok: 'hat geantwortet',
          limite: 'Kontingent erschöpft',
          sin_saldo: 'Guthaben erschöpft',
          plazo: 'hat nicht rechtzeitig geantwortet',
          sin_red: 'keine Verbindung',
          error: 'Serverfehler',
          sin_clave: 'kein Schlüssel gespeichert',
          sin_modelo: 'kein Modell',
          tope: 'Zeitlimit erreicht',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `noch ${t}`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `Dauer ${total}: Manifest ${manifiesto}, Download ${descarga}, Prüfung ${verificacion}, Speichern ${guardado}.`,
    },
    compat: {
      capacidades: {
        vision: 'Bildverständnis',
        herramientas: 'Werkzeuge',
        razonamiento: 'Schlussfolgern',
        codigo: 'Code',
        embeddings: 'Embeddings',
        contextoLargo: 'Langer Kontext',
        aviso:
          'Die Fähigkeiten stammen aus einer Tabelle bekannter Modelle; ein Modell, das nicht darin steht, zeigt keine an.',
      },
      etiquetas: {
        recomendado: 'Empfohlen',
        liviano: 'Leicht',
        equilibrado: 'Ausgewogen',
        pesado: 'Schwer',
        dificil: 'Schwierig auf diesem Rechner',
      },
      sugerenciaVram:
        'Für Ihren Computer: Modelle bis ≈{b}B, die in den Speicher der Grafikkarte passen.',
      sugerenciaRam: 'Für Ihren Computer: Modelle bis ≈{b}B, die im Arbeitsspeicher laufen.',
      sugerenciaPequena: 'Für Ihren Computer: nur sehr kleine Modelle (unter 1B).',
      sugerenciaDesconocida:
        'Die Hardware Ihres Computers konnte nicht gelesen werden, daher gibt es keine Empfehlung.',
      aviso: 'Dies ist nur eine Orientierung: Sie können jedes Modell herunterladen.',
      comprobando: 'Ihr Computer wird geprüft…',
      niveles: {
        recomendado: 'Empfohlen',
        lento: 'Kann langsam sein',
        'no-cabe': 'Passt nicht',
        desconocido: 'Keine Daten',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Passt bequem in den Grafikkartenspeicher (benötigt ≈{necesario} von {disponible}).',
        'justo-vram':
          'Passt in die Grafikkarte, aber nur knapp (benötigt ≈{necesario} von {disponible}).',
        'solo-ram':
          'Passt nicht in die Grafikkarte und läuft im Arbeitsspeicher (benötigt ≈{necesario} von {disponible} nutzbar): langsamer.',
        'cabe-ram':
          'Passt bequem in den Arbeitsspeicher (benötigt ≈{necesario} von {disponible} nutzbar).',
        'ram-justo':
          'Passt in den Arbeitsspeicher, aber nur knapp (benötigt ≈{necesario} von {disponible} nutzbar): kann langsam sein.',
        'cpu-limite':
          'Passt mit Reserve in den Arbeitsspeicher (benötigt ≈{necesario} von {disponible} nutzbar), aber ohne nutzbare Grafikkarte rechnet die CPU langsam: kann langsam sein.',
        'sin-memoria': 'Benötigt ≈{necesario} Speicher, Ihr Computer verfügt über ≈{disponible}.',
        'sin-disco':
          'Es ist nicht genug freier Speicherplatz für den Download vorhanden (noch {disponible}).',
        'tamano-desconocido':
          'Die Modellgröße konnte nicht abgefragt werden (keine Verbindung zur Ollama-Registry).',
        'equipo-desconocido': 'Der Speicher Ihres Computers konnte nicht gelesen werden.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Passende Modelle',
      sinCoincidencias:
        'Kein bekanntes Modell passt: Sie können den genauen Namen von ollama.com/library eingeben.',
      confirmarTexto:
        'Sie können den Download jederzeit abbrechen; bereits Heruntergeladenes wird verworfen.',
      tamano: (t) => `Downloadgröße: ${t}.`,
      tamanoDesconocido:
        'Die Größe konnte nicht geprüft werden (keine Verbindung zur Ollama-Registry). Modelle haben meist 1 bis über 40 GB.',
      libre: (l) => `Freier Speicherplatz auf dem Modell-Laufwerk: ${l}.`,
      libreDesconocido: 'Der freie Speicherplatz konnte nicht ermittelt werden.',
      sinEspacio: (t, l) =>
        `Nicht genug Platz: Das Modell benötigt ${t}, aber nur ${l} sind frei. Schaffen Sie Platz oder wählen Sie ein kleineres Modell.`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'Verbindung zu GitHub wird geprüft …',
    },
    asistente: {
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    tarjeta: {
      abrirBaseAdminer: (base: string) => `„${base}“ in Adminer öffnen`,
      opcionPgAdmin: 'In pgAdmin öffnen',
      verEnBases: 'In Datenbanken anzeigen',
      conectarRedis: 'Mit Redis verbinden',
      redisYaConectado: (url: string) => `Die .env verwendet bereits ${url}.`,
      redisDistintaTitulo: 'REDIS_URL hat bereits einen anderen Wert',
      redisDistintaTexto: (url: string) =>
        `Sie wird in ihrer eigenen Zeile durch ${url} ersetzt. Vorher sehen Sie die Vorschau, und eine Kopie der .env wird gespeichert.`,
      redisDistintaConfirmar: 'Änderung ansehen',
    },
  },
  panel: {
    actividadDisco: {
      titulo: 'Datenträger',
      unidad: 'Laufwerk',
      activo: 'Aktiv',
      ayudaActivo:
        'Aktive Zeit: Anteil der Zeit, in der das Laufwerk gelesen oder geschrieben hat.',
      lectura: 'Lesen',
      escritura: 'Schreiben',
      tipo: 'Typ',
      tipoAyuda:
        'Laufwerkstyp und Anschluss. Windows meldet den Formfaktor nicht (M.2 oder 2,5"); eine NVMe-SSD ist fast immer M.2.',
      noDisponible: 'Die Datenträgeraktivität ist auf diesem System nicht verfügbar.',
      graficaActivo: (unidad: string, valor: string) =>
        `Diagramm der aktiven Zeit von Laufwerk ${unidad} der letzten 5 Minuten; jetzt ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `Diagramm für Lesen und Schreiben von Laufwerk ${unidad} der letzten 5 Minuten; Lesen ${lectura}, Schreiben ${escritura}`,
    },
    insignias: {
      memoriaAlta: 'Hoher Speicherverbrauch',
    },
    discos: {
      salud: 'Zustand des Laufwerks',
      titulo: 'Speicherplatz',
      leyendo: 'Laufwerke werden gelesen…',
      sistema: 'System',
      datos: 'WolfCore-Daten',
      ambos: 'System und WolfCore-Daten',
      libre: (unidad, libre, pct) => `${unidad} ${libre} frei (${pct} %)`,
      poco: 'Wenig freier Speicher',
      casiLleno: 'Fast kein Speicher mehr',
      liberar: 'Speicher freigeben',
      versiones: 'Ungenutzte Versionen bereinigen',
      temporales: 'Temporäre Dateien und Caches von WolfCore bereinigen',
      ocupaMas: 'Sehen, was am meisten Platz belegt',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} läuft bereits außerhalb von WolfCore Dev (${programa}). Sie können es unverändert nutzen oder schließen, damit WolfCore Dev es verwaltet.`,
      grupo: (n) => `Gefundene Probleme (${n})`,
      verTodos: (n) => `Alle ${n} anzeigen`,
      verMenos: 'Weniger anzeigen',
      masAcciones: 'Weitere Aktionen',
    },
    procesos: {
      resto: 'Weitere Dienste',
    },
  },
  captura: {
    copiarTexto: 'Text der Aufnahme kopieren (Bild zu Text, auf diesem Rechner)',
    textoCopiado: (n: number) => `Text kopiert (${n} Zeichen)`,
    textoSinMotor: 'Das Lesen von Bildern ist nicht verfügbar.',
    textoSinIdioma:
      'Installieren Sie unter Werkzeuge › Bild zu Text eine Sprache, um den Text der Aufnahme zu lesen.',
    textoVacio: 'In der Aufnahme wurde kein Text gefunden.',
    errorTexto: 'Der Text der Aufnahme konnte nicht gelesen werden.',
    grabacion: {
      errores: {
        permiso:
          'Das System hat die Aufnahme nicht erlaubt. Erteilen Sie die Berechtigung für Bildschirm- (oder Mikrofon-)Aufnahme und versuchen Sie es erneut.',
        sin_fuente:
          'Der gewählte Bildschirm oder das Fenster ist nicht mehr vorhanden. Aktualisieren Sie die Liste und wählen Sie neu.',
        codec: 'Dieser Computer kann kein WebM-Video kodieren.',
        escritura:
          'Die Aufnahme konnte nicht auf die Festplatte geschrieben werden. Prüfen Sie den freien Speicherplatz.',
        otro: 'Die Aufnahme wurde wegen eines Fehlers gestoppt. Das bis dahin Aufgenommene blieb nach Möglichkeit erhalten.',
      },
      calidades: {
        baja: 'Niedrig',
        media: 'Mittel',
        alta: 'Hoch',
      },
      ayuda:
        'Nehmen Sie den ganzen Bildschirm, ein Fenster oder einen Bereich als WebM- oder MP4-Video auf. Alles geschieht auf diesem Computer: Nichts wird an einen Dienst gesendet. Ohne Ihre Bestätigung wird nie etwas aufgenommen.',
      noDisponible: 'Dieser Computer erlaubt gerade keine Bildschirmaufnahme.',
      queGrabar: 'Was aufnehmen',
      pantalla: 'Ganzer Bildschirm',
      ventana: 'Ein Fenster',
      area: 'Ein Bereich',
      actualizarLista: 'Liste aktualisieren',
      sinPantallas: 'Es wurde kein Bildschirm gefunden.',
      sinVentanas: 'Es sind keine Fenster zum Aufnehmen geöffnet.',
      elegirArea: 'Bereich wählen …',
      otraArea: 'Anderen Bereich wählen …',
      areaAyuda: 'Ziehen Sie auf dem Bildschirm das Rechteck auf, das aufgenommen wird.',
      areaElegida: (ancho, alto) => `Gewählter Bereich: ${ancho}×${alto} px`,
      opciones: 'Optionen',
      audioSistema: 'Systemton',
      audioSoloWindows: 'Der Systemton kann nur unter Windows aufgenommen werden.',
      microfono: 'Mikrofon',
      microfonoDispositivo: 'Mikrofongerät',
      microfonoPredeterminado: 'Systemstandard',
      buscarMicrofonos: 'Mikrofone suchen',
      microfonoAyuda:
        'Die Suche nutzt das Mikrofon kurz, um die Namen zu lesen; es wird nichts aufgenommen.',
      fps: 'Bilder pro Sekunde',
      calidad: 'Qualität',
      cuentaAtras: '3-Sekunden-Countdown',
      excluirWolf: 'WolfCore aus der Aufnahme ausblenden',
      excluirAyuda:
        'Die WolfCore-Fenster (und die schwebende Anzeige) erscheinen nicht im Video. Sie sehen sie weiterhin.',
      atajoDetener: 'Tastenkürzel zum Stoppen',
      pulseAtajo: 'Tasten drücken …',
      cambiar: 'Ändern',
      atajoAyuda:
        'Das Tastenkürzel ist nur während der Aufnahme registriert und wird danach freigegeben.',
      topeDuracion: 'Maximale Dauer',
      minutos: 'Min.',
      topeTamano: 'Maximale Größe',
      privacidad:
        'Alles, was auf dem gewählten Bildschirm erscheint, wird aufgenommen, auch Passwörter, Nachrichten und Benachrichtigungen. Schließen Sie vor dem Start, was nicht zu sehen sein soll.',
      iniciar: 'Aufnahme starten …',
      formatoNota:
        'Gespeichert wird als WebM (VP9 oder VP8 mit Opus-Ton). Für MP4 wird ffmpeg benötigt, das noch nicht im WolfCore-Dev-Katalog ist; daher wird nichts umgewandelt oder heruntergeladen.',
      alternativaTitulo: 'Alternative: der Rekorder Ihres Systems',
      confirmarTitulo: 'Aufnahme starten?',
      confirmarTexto:
        'Prüfen Sie, was aufgenommen wird. Es beginnt nur, wenn Sie «Aufnahme beginnen» drücken.',
      si: 'Ja',
      no: 'Nein',
      confirmarDetener: 'So stoppen Sie',
      confirmarDetenerValor: (atajo) => `Stopp-Schaltfläche der Anzeige oder ${atajo}`,
      confirmarLimite: 'Stoppt von selbst bei',
      confirmarLimiteValor: (minutos, mb) => `${minutos} Min. oder ${mb} MB`,
      empezar: 'Aufnahme beginnen',
      cancelar: 'Abbrechen',
      enCursoTitulo: 'Aufnahme läuft',
      grabando: 'Aufnahme',
      enPausa: 'Pausiert',
      guardando: 'Wird gespeichert …',
      preparando: 'Wird vorbereitet …',
      pausar: 'Pausieren',
      reanudar: 'Fortsetzen',
      detener: 'Stoppen',
      cercaDuracion: 'Die maximale Dauer ist fast erreicht: Die Aufnahme stoppt von selbst.',
      cercaTamano: 'Die maximale Größe ist fast erreicht: Die Aufnahme stoppt von selbst.',
      atajoEnCurso: (atajo) => `Tastenkürzel zum Stoppen: ${atajo}`,
      atajoOcupado:
        'Ein anderes Programm nutzt das Tastenkürzel; verwenden Sie die Stopp-Schaltfläche.',
      terminadaTitulo: 'Aufnahme beendet',
      recuperadaTitulo: 'Aufnahme aus der vorigen Sitzung wiederhergestellt',
      guardadaEn: 'Gespeichert unter',
      sinGuardar: 'Sie ist noch nicht gespeichert: Sie liegt in einem temporären Ordner.',
      verVista: 'Vorschau öffnen',
      guardar: 'Speichern unter …',
      descartar: 'Verwerfen',
      nueva: 'Neue Aufnahme',
    },
    guiaArea: 'Ziehen Sie, um den aufzunehmenden Bereich zu wählen. Esc bricht ab.',
    guiaTexto:
      'Ziehen Sie, um den Bereich zu wählen, dessen Text gelesen werden soll. Esc bricht ab.',
    errorArea: 'Dieser Bereich ist zu klein. Wählen Sie einen anderen.',
    realce: {
      titulo: 'Texthervorhebung',
      ninguno: 'Keine',
      contorno: 'Kontur',
      sombra: 'Schatten',
    },
    barra: 'Zeichenwerkzeuge',
    herramientas: {
      recuadro: 'Rahmen',
      flecha: 'Pfeil',
      linea: 'Linie',
      resaltador: 'Textmarker',
      texto: 'Text',
      pixelar: 'Verpixeln',
      pixelarAyuda: 'Verpixeln (nicht sicher für sensible Daten: Verwenden Sie Verdecken)',
      ocultar: 'Verdecken',
      ocultarAyuda: 'Mit einer deckenden Fläche verdecken (empfohlen für sensible Daten)',
    },
    deshacer: 'Rückgängig',
    rehacer: 'Wiederholen',
    copiar: 'Kopieren',
    copiarAyuda:
      'In die Zwischenablage kopieren. Die Windows-Zwischenablage kann es im Verlauf behalten oder mit anderen Geräten synchronisieren.',
    guardar: 'Speichern…',
    alConversor: 'An den Bildkonverter senden',
    cerrar: 'Abbrechen (Esc)',
    nuevaSeleccion: 'Neue Auswahl',
    color: 'Farbe',
    grosor: 'Stärke',
    formato: 'Format',
    cargando: 'Aufnahme wird vorbereitet…',
    guiaRegion: 'Ziehen Sie, um den Bereich zu wählen. Esc bricht ab.',
    guiaVentana: 'Wählen Sie das Fenster, das Sie aufnehmen möchten. Esc bricht ab.',
    sinVentanas: 'Es gibt keine Fenster, die aufgenommen werden können.',
    textoPlaceholder: 'Eingeben und Enter drücken',
    copiada: 'In die Zwischenablage kopiert',
    guardada: (archivo) => `Gespeichert unter ${archivo}`,
    errorCargar: 'Die Aufnahme konnte nicht geöffnet werden.',
    errorCopiar: 'Das Bild konnte nicht kopiert werden.',
    errorGuardar: 'Das Bild konnte nicht gespeichert werden.',
    errorConversor: 'Das Bild konnte nicht an den Konverter gesendet werden.',
    errorVentana: 'Dieses Fenster konnte nicht aufgenommen werden.',
    dimensiones: (ancho, alto) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `In ${segundos} s wird der GESAMTE Bildschirm aufgenommen, mit allem, was dann sichtbar ist (auch andere Programme).`,
      pestanas: 'Aufnahme oder Aufzeichnung',
      pestanaCaptura: 'Bildschirmfoto',
      pestanaGrabacion: 'Aufnahme',
      ayuda:
        'Alles geschieht auf diesem Computer: Die Aufnahme wird nicht zu einem Dienst hochgeladen und erst auf der Festplatte gespeichert, wenn Sie sie speichern. Fenster von WolfCore Dev werden kurz ausgeblendet, damit sie nicht im Bild erscheinen.',
      region: 'Bereich',
      regionAyuda: 'Ziehen Sie über den Bildschirm, um den Bereich zu wählen.',
      ventana: 'Fenster',
      ventanaAyuda: 'Wählen Sie eines der geöffneten Fenster.',
      pantalla: 'Ganzer Bildschirm',
      pantallaAyuda: 'Der Bildschirm, auf dem sich der Mauszeiger befindet.',
      atajoActivo: (atajo) => `Globales Tastenkürzel aktiv: ${atajo} (Bereich).`,
      atajoInactivo: 'Es gibt kein globales Tastenkürzel. Aktivieren Sie es in den Einstellungen.',
      noDisponible: 'Die Bildschirmaufnahme ist auf diesem Computer nicht verfügbar.',
      permisoDenegado:
        'Die Berechtigung zur Bildschirmaufzeichnung fehlt. Aktivieren Sie sie für WolfCore Dev in den Systemeinstellungen.',
      ocupada: 'Eine Aufnahme läuft bereits.',
    },
    ajustes: {
      titulo: 'Bildschirmaufnahme',
      descripcion:
        'Bereich, Fenster oder ganzer Bildschirm mit einem Schnelleditor. Alles bleibt lokal: Nichts wird hochgeladen oder gespeichert, bevor Sie es entscheiden.',
      activar: 'Globales Tastenkürzel',
      activarAyuda:
        'Standardmäßig aus. Wenn aktiviert, wird es nur registriert, falls kein anderes Programm es verwendet, und beim Beenden von WolfCore Dev wieder freigegeben.',
      atajo: 'Kombination',
      grabar: 'Ändern',
      grabando: 'Drücken Sie die Kombination…',
      grabandoAyuda:
        'Verwenden Sie Strg oder Super mit einem weiteren Modifikator (zum Beispiel Strg+Alt+Umschalt) und einem Buchstaben, einer Ziffer oder einer F-Taste. Vermeiden Sie gängige Kürzel wie Strg+C.',
      formato: 'Format beim Speichern',
      activado: (atajo) => `Tastenkürzel ${atajo} aktiviert.`,
      desactivado: 'Tastenkürzel deaktiviert.',
      ocupado: (atajo) =>
        `Das Tastenkürzel ${atajo} wird bereits von einem anderen Programm verwendet und es wurde nichts geändert. Versuchen Sie eine andere Kombination.`,
      ocupadoInicio:
        'Das gespeicherte Tastenkürzel wird bereits von einem anderen Programm verwendet und wurde nicht registriert. Wählen Sie eine andere Kombination.',
      sinPermiso:
        'Unter macOS ist die Berechtigung zur Bildschirmaufzeichnung erforderlich; sie wird bei der ersten Aufnahme abgefragt.',
      formatoGuardado: 'Format gespeichert.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        'Ein: WolfCore Dev ist mit Telegram verbunden. Es verbindet sich nur nach außen zu Telegram und öffnet keine Ports.',
      activoAyudaSinConexion: 'Ein, aber noch nicht mit Telegram verbunden.',
      vinculoTitulo: 'Verknüpfter Chat',
      vinculoAyuda:
        'Nur ein privater Chat darf den Bot nutzen. Senden Sie von Ihrem Telegram-Konto /start an den Bot: Er erscheint hier zur Freigabe. Solange Sie keinen freigeben, tut der Bot nichts.',
      esperando: 'Warte darauf, dass jemand dem Bot /start sendet …',
      pendientesTitulo: 'Chats, die /start gesendet haben',
      sinUsuario: 'ohne @Benutzername',
      aprobar: 'Freigeben',
      descartar: 'Verwerfen',
      aprobarTitulo: 'Diesen Chat verknüpfen?',
      aprobarTexto:
        '{nombre} ({usuario}, ID {id}) kann den Status Ihrer Dienste sehen, sie ein- und ausschalten (mit Bestätigung) und Zen-Pas Fragen stellen. Geben Sie nur frei, wenn Sie es selbst sind.',
      aprobarConfirmar: 'Ja, das ist mein Chat',
      vinculado: 'Verknüpft mit {nombre} ({usuario}, ID {id}).',
      desvincular: 'Trennen',
      desvincularTitulo: 'Diesen Chat trennen?',
      desvincularTexto:
        'Der Bot antwortet ihm nicht mehr und sendet keine Hinweise mehr. Danach können Sie einen anderen Chat verknüpfen.',
      desvincularConfirmar: 'Trennen',
      avisosTitulo: 'An Telegram gesendete Hinweise',
      avisosAyuda:
        'Dieselben wie an der Glocke, nur die angekreuzten. Höchstens einer pro Minute je Typ und 20 pro Stunde; der Text enthält nie Pfade oder Schlüssel.',
      iaTitulo: 'Fragen an Zen-Pas',
      iaAyuda:
        'Freien Text im Chat beantwortet Zen-Pas mit denselben Regeln und demselben Schutz vor Geheimnissen.',
      iaModelo: 'Modell für die Antworten',
      iaLocal: 'Lokales Modell (Ollama)',
      iaNube:
        'Dieses Modell läuft in der Cloud: Der Text Ihrer Fragen verlässt Ihren Computer. Der Bot weist Sie beim ersten Mal darauf hin und wartet auf Ihr „Ja“.',
      iaNubeAceptada: 'Sie haben diesen Hinweis für dieses Modell bereits akzeptiert.',
      ignorados: 'Ignorierte Nachrichten aus anderen Chats: {n}',
      registroTitulo: 'Lokales Protokoll',
      registroAyuda:
        'Empfangenes und Gesendetes des verknüpften Chats, ohne Token und Schlüssel. Nur auf diesem Computer gespeichert.',
      registroVacio: 'Noch keine Aktivität.',
      registroBorrar: 'Protokoll löschen',
      sentidoRecibido: 'Empfangen',
      sentidoEnviado: 'Gesendet',
      sentidoSistema: 'System',
      errorGuardar: 'Die Telegram-Änderung konnte nicht gespeichert werden',
      titulo: 'Telegram',
      descripcion:
        'Erhalten Sie Hinweise von WolfCore Dev auf dem Handy und steuern Sie Ihre Dienste aus einem privaten Chat. Es werden keine Ports geöffnet: Die App verbindet sich nur nach außen mit Telegram.',
      estadoConectado: 'Verbunden',
      estadoDesconectado: 'Getrennt',
      estadoError: 'Fehler',
      estadoSinConfigurar: 'Nicht eingerichtet',
      pasosTitulo: 'So erstellen Sie Ihren Bot (nur einmal)',
      paso1:
        '1. Suchen Sie in Telegram nach @BotFather (mit blauem Verifizierungshaken) und schreiben Sie /newbot.',
      paso2:
        '2. Wählen Sie einen Namen für den Bot und dann einen Benutzernamen, der auf „bot“ endet, z. B. mein_wolfcore_bot.',
      paso3:
        '3. @BotFather antwortet mit einem Token, einer Zeile wie 123456789:AAH… Kopieren Sie sie. Wer das Token hat, steuert den Bot: Geben Sie es nicht weiter.',
      paso4:
        '4. Fügen Sie sie unten ein und klicken Sie auf „Speichern und testen“. Sie wird verschlüsselt auf diesem Computer gespeichert und nie wieder angezeigt.',
      tokenEtiqueta: 'Bot-Token',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato:
        'Das sieht nicht wie ein Telegram-Token aus: Zahlen, Doppelpunkt und Buchstaben, ohne Leerzeichen.',
      guardarProbar: 'Speichern und testen',
      cambiar: 'Ändern',
      probar: 'Testen',
      quitar: 'Token entfernen',
      cancelar: 'Abbrechen',
      tokenGuardado: 'Token gespeichert (verschlüsselt)',
      botEs: 'Ihr Bot ist @{usuario}.',
      abrirBot: 'Öffnen Sie t.me/{usuario} in Telegram und schreiben Sie /start.',
      probarOk: 'Telegram hat geantwortet: Der Bot @{usuario} funktioniert.',
      quitarTitulo: 'Telegram-Token entfernen?',
      quitarTexto:
        'Das verschlüsselte Token wird gelöscht, der Chat getrennt und der Bot funktioniert nicht mehr. Zum erneuten Nutzen müssen Sie das Token neu einfügen.',
      quitarConfirmar: 'Token entfernen',
      activo: 'Telegram aktiviert',
      activoAyuda: 'Ausgeschaltet verbindet sich WolfCore Dev nicht mit Telegram.',
    },
    herramientas: {
      pathAbrirVariables: 'Umgebungsvariablen öffnen',
    },
    indiceAria: 'Bereiche der Einstellungen',
    avisos: {
      tipos: {
        'salud-disco': 'Hinweise zum Laufwerkzustand',
        'copia-seguridad': 'Hinweise zu Datensicherungen',
        github: githubDe.tipoAviso,
      },
    },
  },
  avisos: {
    verSaludDiscos: 'Laufwerkszustand ansehen',
    hacerRespaldo: 'Jetzt Sicherung erstellen',
  },
  herramientas: {
    diff: {
      vacio: 'Geben Sie einen Text ein oder laden Sie einen, um zu vergleichen.',
    },
    analizadorUrl: {
      copiarConClave: 'Kopieren (mit Passwort)',
      copiarSinClave: 'Ohne Passwort kopieren',
      avisoSinTls:
        'Es nutzt ein unverschlüsseltes Schema (http, ws oder ftp): Was über das Netz geht, kann gelesen und verändert werden.',
      avisoCredenciales:
        'Die URL enthält Benutzername oder Passwort. Geben Sie sie nicht weiter und lassen Sie sie nicht sichtbar liegen: Wer sie sieht, kann sie nutzen.',
      avisoHomografo:
        'Der Name mischt Alphabete oder verwendet Buchstaben, die lateinische nachahmen ({etiquetas}): Es könnte ein Homograph sein, der eine andere Seite imitiert.',
      avisoRastreo: 'Das sieht nach einem Tracking-Link aus: {claves}.',
      avisoEsquema: 'Es gab kein Schema: https:// wurde angenommen.',
      quitarRastreo: 'Tracking entfernen',
      resultado: 'Resultierende URL',
      componente: 'Eine Komponente kodieren oder dekodieren',
      componenteAyuda:
        'Praktisch für einen Parameterwert oder ein Pfadsegment (Prozent-Kodierung: Leerzeichen = %20).',
      codificar: 'Kodieren',
      decodificar: 'Dekodieren',
      decodificarMal: 'Keine gültige %-Sequenz: Dekodieren nicht möglich.',
      ayuda:
        'Fügen Sie eine URL ein, um sie in ihre Teile zu zerlegen, Parameter zu bearbeiten und Tracking oder verdächtige Links zu erkennen. Alles geschieht auf diesem Rechner: Es wird keine Netzwerkanfrage gesendet.',
      entrada: 'Zu analysierende URL',
      limpiar: 'Leeren',
      invalida: 'Das sieht nicht nach einer gültigen URL aus.',
      larga: 'Die URL ist zu lang (höchstens {maximo} Zeichen).',
      esquema: 'Schema',
      usuario: 'Benutzer',
      clave: 'Passwort',
      host: 'Host',
      hostUnicode: 'In Unicode',
      puerto: 'Port',
      puertoDefecto: '{puerto} (Standard des Schemas)',
      ninguno: '(keine)',
      ruta: 'Pfad',
      segmentos: 'Segmente (dekodiert)',
      fragmento: 'Fragment',
      parametros: 'Abfrageparameter',
      colClave: 'Schlüssel',
      colValor: 'Wert',
      anadir: 'Parameter hinzufügen',
      quitar: 'Parameter {clave} entfernen',
    },
    areaJuego: {
      abrirArchivo: 'Datei öffnen …',
      guardarArchivo: 'Speichern unter …',
      guardado: 'Gespeichert unter {archivo}.',
      salida: 'Standardausgabe',
      salidaError: 'Fehlerausgabe',
      sinSalida: '(leer)',
      truncada: 'Auf {tope} gekürzt: Es gibt mehr Ausgabe als angezeigt.',
      codigoSalida: 'Exitcode',
      tiempo: 'Dauer',
      finPlazo: 'Nach Überschreiten des Zeitlimits von {segundos} s abgebrochen.',
      finDetenido: 'Vor dem Ende gestoppt.',
      senal: 'Durch das Signal {senal} beendet.',
      vacio: 'Schreiben Sie Code, den Sie ausführen können.',
      editorAria: 'Code des Schnipsels',
      ayuda:
        'Schreiben Sie ein Codeschnipsel, wählen Sie die Sprache und klicken Sie auf Ausführen. Ideal zum Üben und Testen ohne ein Projekt anzulegen.',
      aviso:
        'Der Code läuft auf IHREM Rechner mit Ihren Berechtigungen: Er kann Ihre Dateien lesen, ändern oder löschen und das Netzwerk nutzen. Es ist keine isolierte Umgebung (keine Sandbox). Führen Sie nur Code aus, den Sie verstehen.',
      nota: 'Jede Ausführung nutzt einen eigenen temporären Ordner, der am Ende gelöscht wird, eine minimale Umgebung (ohne Variablen oder Schlüssel von WolfCore Dev) und es läuft immer nur ein Schnipsel.',
      lenguaje: 'Sprache',
      version: 'Version',
      predeterminada: '{version} (Standard)',
      sinRuntime: 'Es ist keine Version von {lenguaje} installiert.',
      irVersiones: 'Zu Versionen',
      ejecutar: 'Ausführen',
      ejecutando: 'Läuft …',
      detener: 'Stoppen',
      atajo: 'Strg+Eingabe zum Ausführen',
      plazo: 'Zeitlimit (Sekunden)',
      entrada: 'Standardeingabe (optional)',
      entradaAyuda: 'Text, den das Programm über die Standardeingabe erhält.',
      ejemplo: 'Beispiel',
      ejemploHola: 'Hallo Welt',
      ejemploBucle: 'Schleife',
      ejemploFuncion: 'Funktion',
      modos: 'Modus des Spielplatzes',
      modoEditor: 'Editor',
      modoRetos: 'Aufgaben',
      retos: {
        titulo: 'Lernaufgaben',
        intro:
          'Kurze Fragen zum Üben: Antwort wählen und Erklärung lesen. Es wird nichts ausgeführt und kein Internet genutzt.',
        lenguaje: 'Sprache',
        nivel: 'Stufe',
        niveles: {
          todos: 'Alle',
          facil: 'Leicht',
          medio: 'Mittel',
          dificil: 'Schwer',
        },
        tipos: {
          imprime: 'Was wird ausgegeben?',
          completa: 'Lücke füllen (___)',
          error: 'In welcher Zeile ist der Fehler?',
          orden: 'Richtigen Befehl wählen',
        },
        puntos: 'Punkte',
        racha: 'Serie',
        aciertos: 'Richtig',
        record: 'Rekord',
        recordValor: (puntos, racha) => `${puntos} Pkt. · Serie ${racha}`,
        progreso: (n, total) => `Aufgabe ${n} von ${total}`,
        tabla: (nombre) => `Tabelle ${nombre}`,
        debeImprimir: 'Soll ausgeben:',
        linea: (numero) => `Zeile ${numero}`,
        sinFilas: '(keine Zeilen)',
        correcto: (puntos) => `Richtig! +${puntos} Punkte`,
        incorrecto: (respuesta) => `Das ist es nicht. Richtig ist: ${respuesta}`,
        siguiente: 'Nächste Aufgabe',
        terminado: (n, total, puntos) =>
          `Runde beendet: ${n} von ${total} richtig und ${puntos} Punkte.`,
        otraVez: 'Noch einmal',
        nota: 'Der Rekord wird nur auf diesem Computer gespeichert. Die Erklärungen gibt es auf Spanisch und Englisch.',
      },
    },
    vozATexto: {
      ayuda:
        'Transkribieren Sie ein Audio oder Ihre eigene Stimme mit whisper.cpp. Alles passiert auf diesem Rechner: Audio und Text verlassen ihn nie.',
      avisoTiempo:
        'Ohne kompatible Grafikkarte läuft die Transkription auf dem Prozessor und kann ein Vielfaches der Audiolänge dauern, vor allem mit dem kleinen Modell. Das Minimalmodell ist viel schneller, macht aber mehr Fehler.',
      fuente: 'Zu transkribierendes Audio',
      zona: 'Audiodatei ablegen oder auswählen',
      formatos:
        'Unterstützte Formate: {formatos}. M4A, AAC und Video müssten vorher konvertiert werden: Diese Version enthält keinen Audiokonverter.',
      elegir: 'Audio auswählen…',
      cambiar: 'Ändern…',
      indicador: '● AUFNAHME: Das Mikrofon ist eingeschaltet',
      grabacionLista: 'Aufnahme bereit ({t}). Klicken Sie auf „Transkribieren“.',
      sinMicrofono:
        'Das Mikrofon konnte nicht verwendet werden. Prüfen Sie, ob Windows den Zugriff unter Einstellungen › Datenschutz › Mikrofon erlaubt und ob eines angeschlossen ist.',
      muyCorta: 'Die Aufnahme ist zu kurz: Halten Sie die Taste gedrückt, während Sie sprechen.',
      modelo: 'Modell',
      idioma: 'Sprache des Audios',
      automatico: 'Automatisch erkennen',
      sinMotor: 'Zum Transkribieren zuerst das Programm und mindestens ein Modell installieren.',
      transcribir: 'Transkribieren',
      transcribiendo: 'Wird transkribiert…',
      resultado: 'Transkribierter Text (Sie können ihn korrigieren)',
      vacio: 'Im Audio wurde keine Sprache erkannt.',
      info: 'Dauerte {segundos} s',
      detectado: 'Erkannte Sprache: {idioma}',
      copiar: 'Kopieren',
      copiado: 'Text kopiert.',
      guardarTxt: 'Als .txt speichern…',
      guardarSrt: 'Untertitel .srt speichern…',
      guardado: 'Gespeichert unter {ruta}.',
      motorTitulo: 'whisper.cpp-Programm',
      motorBloqueado:
        'Dieses Programm hat keine überprüfbare offizielle Prüfsumme und wird daher nicht installiert.',
      modelosTitulo: 'Modelle: mindestens eines installieren',
      modelosAyuda:
        'Das Minimalmodell ist am schnellsten und macht die meisten Fehler; das kleine ist genauer, aber größer und langsamer. Jedes Modell wird nur auf Ihre Anforderung geladen.',
      primeroPrograma:
        'Installieren Sie zuerst das Programm whisper.cpp, um die Modelle zu nutzen.',
      descripciones: {
        tiny: 'Minimal: am schnellsten, für kurze Notizen und schwächere Rechner.',
        base: 'Basis: Gleichgewicht aus Tempo und Genauigkeit für den Alltag.',
        small: 'Klein: genauer, für lange Diktate und mehrere Sprachen.',
        'medium-q5_0': 'Mittel: sehr genau bei weniger Speicherbedarf (komprimiert).',
        'large-v3-turbo-q5_0':
          'Turbo komprimiert: fast die Genauigkeit eines großen Modells; für Rechner mit 16 GB RAM oder mehr.',
        'large-v3-turbo': 'Turbo vollständig: höchste Genauigkeit; groß und speicherhungrig.',
      },
      niveles: {
        rapido: 'Schnell',
        equilibrado: 'Ausgewogen',
        preciso: 'Genau',
        muyPreciso: 'Sehr genau',
      },
      recomendado: 'Empfohlen für diesen Rechner',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Minimal (tiny)',
        base: 'Basis (base)',
        small: 'Klein (small)',
      },
      empezarGrabar: 'Zum Aufnehmen klicken',
      detenerGrabar: 'Stoppen',
      tope: 'höchstens {m} Min.; Esc stoppt ebenfalls',
      privacidad:
        'Das Mikrofon wird nur zwischen „Zum Aufnehmen klicken“ und „Stoppen“ (oder Esc) verwendet. Die Aufnahme bleibt im Speicher des Fensters: Sie wird nicht gespeichert und verlässt den Computer nicht.',
    },
    textoAVoz: {
      ayuda:
        'Wandeln Sie Text mit neuronalen Stimmen in Sprache um (Kokoro und Piper, ausgeführt von sherpa-onnx). Alles geschieht auf diesem Computer: Der Text verlässt ihn nicht.',
      voz: 'Stimme',
      sinVoz: 'Installieren Sie unten eine Stimme, um zu beginnen.',
      texto: 'Text',
      placeholder: 'Geben Sie den Text ein oder fügen Sie ihn ein…',
      contador: '{n} von {max} Zeichen',
      velocidad: 'Geschwindigkeit: {v}×',
      escuchar: 'Anhören',
      generando: 'Wird erzeugt…',
      detener: 'Stoppen',
      guardarWav: 'Als .wav speichern…',
      guardado: 'Gespeichert unter {ruta}.',
      duracion: 'Audio von {segundos} s',
      noSuena: 'Das Audio konnte in diesem Fenster nicht abgespielt werden.',
      motorTitulo: 'Sprachprogramm (sherpa-onnx)',
      vocesTitulo: 'Stimmen: mindestens eine installieren',
      vocesAyuda:
        'Kokoro klingt natürlicher; Piper-Stimmen sind leichter. Jede Stimme wird nur heruntergeladen, wenn Sie es möchten.',
      calidad: 'Qualität: {q}',
      probar: 'Stimme testen',
      primeroPrograma:
        'Installieren Sie zuerst das Sprachprogramm (sherpa-onnx), um die Stimmen zu nutzen.',
      calidades: {
        x_low: 'sehr niedrig',
        low: 'niedrig',
        medium: 'mittel',
        high: 'hoch',
      },
    },
    imagenATexto: {
      capturar: 'Bildschirmbereich aufnehmen',
      capturaPermiso: 'Die Berechtigung zur Bildschirmaufnahme fehlt.',
      capturaOcupada: 'Es ist bereits eine Aufnahme geöffnet.',
      capturaNoDisponible: 'Die Bildschirmaufnahme konnte nicht geöffnet werden.',
      modo: 'Was ist im Bild',
      modos: {
        texto: 'Text',
        codigo: 'Code oder Seriennummer',
        tabla: 'Tabelle oder Spalten',
        linea: 'Eine Zeile',
      },
      modosAyuda: {
        texto: 'Absätze, Dokumente und Bildschirmfotos.',
        codigo:
          'Produktschlüssel, Seriennummern und Codes: ohne Wörterbuch und nur mit den erlaubten Zeichen.',
        tabla: 'Hält die Spalten mit Leerzeichen ausgerichtet.',
        linea: 'Eine einzelne Textzeile, etwa ein Titel oder ein Feld.',
      },
      listaBlanca: 'Erlaubte Zeichen',
      listaBlancaAyuda:
        'Bereiche wie A-Z oder 0-9 und einzelne Zeichen; ein Bindestrich am Ende ist ein Bindestrich.',
      patron: 'Was erwartet wird',
      patrones: {
        alfanumerico: 'Buchstaben und Ziffern',
        digitos: 'Nur Ziffern',
        letras: 'Nur Buchstaben',
      },
      corregir: 'Typische Verwechslungen korrigieren (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'typische Verwechslungen korrigiert',
      preprocesar: 'Bild vor dem Lesen verbessern',
      preprocesarAyuda:
        'Vergrößert kleinen Text, richtet das Bild gerade aus, entfernt Rauschen und wandelt hellen Text auf dunklem Hintergrund um.',
      verProcesada: 'Bearbeitetes Bild anzeigen',
      ocultarProcesada: 'Bearbeitetes Bild ausblenden',
      preparando: 'Bild wird vorbereitet…',
      procesado: {
        escala: 'vergrößert ×{n}',
        sinEscala: 'Originalgröße',
        invertida: 'Farben umgekehrt',
        girada: 'um {grados}° gerade gerichtet',
        sinRuido: 'ohne Rauschen',
        noDisponible:
          'Dieses Bild kann nicht verbessert werden (es ist zu groß): Es wird unverändert gelesen.',
      },
      codigos: 'Auch QR-Codes und Barcodes lesen',
      copiarAuto: 'Text nach dem Lesen in die Zwischenablage kopieren',
      copiadoAuto: 'Text gelesen und in die Zwischenablage kopiert.',
      dudosas: 'Unsichere Wörter hervorheben ({n})',
      resaltar: 'Text mit hervorgehobenen unsicheren Wörtern',
      confianzaPalabra: 'Sicherheit: {confianza} %',
      codigosTitulo: 'Gelesene Codes',
      enlacesTitulo: 'Gefundene Links und Kontakte',
      tipos: {
        url: 'Link',
        correo: 'E-Mail',
        telefono: 'Telefon',
      },
      abrir: 'Öffnen',
      historial: 'Letzte Lesevorgänge',
      historialAyuda:
        'Nur im Speicher dieser Sitzung: Nichts wird auf die Festplatte geschrieben, beim Schließen der App wird alles gelöscht.',
      borrarHistorial: 'Verlauf löschen',
      restaurar: 'Ansehen und kopieren',
      atajo: 'Globales Tastenkürzel „Aufnehmen und lesen“',
      atajoAyuda:
        'Mit {atajo} wählen Sie aus jedem Programm einen Bildschirmbereich, dessen Text hier gelesen wird. Es wird nur registriert, wenn Sie es aktivieren.',
      atajoOcupado: 'Ein anderes Programm verwendet bereits {atajo}: Es wurde nicht aktiviert.',
      atajoActivado: 'Tastenkürzel aktiviert.',
      atajoDesactivado: 'Tastenkürzel deaktiviert.',
      ayuda:
        'Lesen Sie den Text eines Bildes oder Screenshots mit Tesseract. Alles passiert auf diesem Rechner: Das Bild verlässt ihn nie.',
      zona: 'Bild ablegen, auswählen oder einfügen (Strg+V)',
      elegir: 'Bild auswählen…',
      cambiar: 'Ändern…',
      pegar: 'Aus Zwischenablage einfügen',
      sinImagenPortapapeles: 'In der Zwischenablage ist kein Bild.',
      nombrePegada: 'Eingefügtes Bild',
      nombreCaptura: 'Screenshot',
      idiomas: 'Sprachen des Textes (bis zu drei)',
      sinIdiomas:
        'Installieren Sie mindestens eine Sprache (oben unter „Sprachdaten“), um lesen zu können.',
      leer: 'Text lesen',
      leyendo: 'Wird gelesen…',
      cancelar: 'Abbrechen',
      consejo:
        'Scharfer, gerader Text mit gutem Kontrast wird am besten gelesen; schiefe oder unscharfe Fotos misslingen öfter.',
      resultado: 'Gelesener Text (Sie können ihn korrigieren)',
      vacio: 'Im Bild wurde kein Text gefunden.',
      info: 'Mittlere Sicherheit: {confianza} % · {segundos} s',
      copiar: 'Kopieren',
      copiado: 'Text kopiert.',
      guardar: 'Als .txt speichern…',
      guardado: 'Gespeichert unter {ruta}.',
      datosTitulo: 'Sprachdaten (mindestens eine installieren)',
      datosAyuda:
        'Jede Sprache ist ein kleiner, optionaler Download, der mit der von der offiziellen Quelle veröffentlichten Prüfsumme geprüft wird. Ohne Ihre Anforderung wird nichts geladen.',
    },
    motoresLocales: {
      instalar: 'Installieren',
      quitar: 'Entfernen',
      instalado: 'Installiert',
      instaladoVersion: 'Installiert (Version {version})',
      bloqueado: 'Gesperrt: keine offizielle Prüfsumme',
      preparando: 'Wird vorbereitet…',
      descargando: 'Wird heruntergeladen und geprüft… {pct} %',
      cancelar: 'Download abbrechen',
      confirmarTitulo: '{nombre} herunterladen',
      confirmarTexto:
        'Es werden {tam} von der offiziellen Quelle heruntergeladen und vor der Installation mit ihrer Prüfsumme verglichen. Das ist optional: Es wird nichts anderes geladen, und nichts, was Sie danach tun, verlässt Ihren Rechner.',
      confirmarSi: 'Herunterladen',
      quitarTitulo: '{nombre} entfernen',
      quitarTexto:
        'Es wird von diesem Rechner gelöscht. Sie können es jederzeit erneut installieren.',
      quitarSi: 'Entfernen',
      listo: '{nombre} installiert.',
      quitado: '{nombre} entfernt.',
    },
    promptWsl: {
      titulo: 'In WSL (Linux unter Windows)',
      intro: p12De.wsl.intro,
      sinWsl:
        'WSL ist auf diesem Computer noch nicht bereit: Richten Sie es zuerst mit dem Werkzeug „WSL“ ein.',
      sinDistros: 'In WSL ist noch keine Distribution installiert.',
      distro: 'Distribution',
      programa: 'Programm',
      usuario: 'Linux-Benutzer',
      porDefecto: 'Standard',
      necesarios: 'Erforderliche Programme',
      hay: 'Vorhanden',
      falta: 'Fehlt',
      faltan: (l: string) =>
        `In der Distribution fehlen: ${l}. Installieren Sie sie in einem WSL-Terminal (sie fragen nach Ihrem Linux-Passwort) und kehren Sie hierher zurück:`,
      instalado: (n: string) => `${n} ist für diesen Benutzer installiert.`,
      noInstalado: (n: string) => `${n} ist für diesen Benutzer nicht installiert.`,
      comandoOficial: 'Offizieller Befehl, der in der Distribution ausgeführt wird:',
      aplicar: 'In WSL anwenden',
      confirmarTitulo: (n: string, d: string) => `${n} in ${d} installieren`,
      confirmarTexto:
        'Das oben gezeigte offizielle Installationsprogramm wird ohne Administratorrechte in der Distribution ausgeführt. Es lädt das Programm von GitHub herunter und legt, falls schon eine Shell-Konfigurationsdatei existiert, selbst eine Kopie an, bevor es eine neue erstellt. Das kann einige Minuten dauern.',
      confirmarSi: 'Ja, installieren',
      instalando: 'Wird installiert … (kann einige Minuten dauern)',
      instaladoOk: 'Installiert. Sie können jetzt ein Design wählen.',
      yaEstaba: 'Es war bereits installiert.',
      temas: 'Design',
      sinTemas: 'Die Designs erscheinen, sobald das Programm installiert ist.',
      temaAyuda: 'Manche Designs (z. B. agnoster) benötigen eine Nerd Font im Terminal.',
      elegirTema: 'Design wählen',
      temaEnUso: (n: string) => `Verwendetes Design: ${n}`,
      quitar: 'Design entfernen',
      abrirTerminal: 'Neues Terminal in dieser Distribution öffnen',
      sinUsuarios: 'In /home dieser Distribution wurde kein Benutzer gefunden.',
    },
    fuenteTerm: {
      titulo: 'Die Schrift in Ihren Terminals verwenden',
      ayuda:
        'Terminals wechseln die Schrift nicht von selbst. Hier wird sie in Windows Terminal und VS Code gesetzt, indem ein einziger Schlüssel der Einstellungen geändert wird; sonst wird nichts angefasst.',
      fuente: 'Zu verwendende Schrift',
      sinFuentes: 'Installieren Sie zuerst eine Nerd Font aus der Liste oben.',
      sinArchivo:
        'Die Einstellungen wurden nicht gefunden (das Programm ist nicht installiert oder wurde nie geöffnet).',
      noEditable:
        'Diese Datei lässt sich nicht sicher bearbeiten (ein defektes Komma oder eine Klammer?). Es wird nichts geschrieben: Prüfen Sie sie von Hand.',
      actual: (f: string) => `Aktuelle Schrift: ${f}`,
      sinFuente: 'Keine Schrift festgelegt',
      usar: (n: string) => `In ${n} verwenden`,
      propias: (n: number) =>
        `Profile mit eigener Schrift: ${n}. Diese übernehmen die Änderung nicht.`,
      yaUsa: 'Verwendet diese Schrift bereits.',
      notaVsCode:
        'In VS Code steht die neue Schrift an erster Stelle, die bisherigen bleiben als Ersatz.',
    },
    temasOmp: {
      titulo: 'Design',
      ayuda:
        'Wählen Sie ein offizielles Oh-My-Posh-Design. Die Vorschau ist nur ungefähr: Die echten Symbole zeichnet Ihre Nerd Font.',
      buscar: 'Design suchen',
      porOmision: 'Standarddesign',
      enUso: (n: string) => `Verwendetes Design in diesem Profil: ${n}`,
      elegido: (n: string) => `Gewähltes Design: ${n}`,
      sinResultados: 'Kein Design passt.',
      faltan:
        'Die offiziellen Designs wurden noch nicht heruntergeladen (rund 150 KB aus derselben offiziellen Version, mit geprüfter Prüfsumme).',
      descargar: 'Designs herunterladen',
      descargando: 'Wird heruntergeladen …',
      alterados:
        'Die heruntergeladenen Designs haben sich seit dem Download geändert und werden daher nicht verwendet. Laden Sie sie erneut herunter.',
      descargados: 'Designs heruntergeladen.',
      siguiente:
        'Klicken Sie nach der Wahl eines Designs auf „Vorschau des Profils“, um genau zu sehen, was geschrieben wird.',
      lista: 'Verfügbare Designs',
      aproximada: 'Ungefähre Ansicht',
      sinPrograma: 'Installieren Sie zuerst Oh My Posh, um ein Design zu wählen.',
    },
    archivoAjeno: {
      vistaPrevia: 'Vorschau der Änderung',
      leyenda:
        'Zeilen mit − werden entfernt, Zeilen mit + werden hinzugefügt; alles andere bleibt unverändert.',
      sinCambios: 'Es ist bereits so: Es gibt nichts zu ändern.',
      escribir: 'Änderung schreiben',
      deshacer: 'Rückgängig',
      deshacerAviso: (c: string) =>
        `Dadurch wird die GESAMTE Datei auf ihre letzte Kopie (${c}) zurückgesetzt: Auch spätere Änderungen werden rückgängig gemacht, wie die Vorschau zeigt.`,
      volverCopia: 'Zur Kopie zurückkehren',
      hecho: 'Fertig.',
      hechoCopia: (c: string) => `Fertig. Sicherungskopie: ${c}`,
      hechoDeshacer: 'Fertig: Die Datei wurde auf ihre letzte Kopie zurückgesetzt.',
      nuevaTerminal:
        'Öffnen Sie ein neues Terminal, um die Änderung zu sehen: Bereits geöffnete übernehmen sie nicht.',
      abrirNueva: 'Neues Terminal öffnen',
      archivo: 'Datei',
      diffEtiqueta: 'Unterschiede der Datei',
    },
    descomprimir: {
      estados: {
        enlace: 'wird nicht erstellt (Verknüpfung)',
        especial: 'wird nicht erstellt (speziell)',
        cifrada: 'passwortgeschützt',
        metodo: 'nicht unterstütztes Verfahren',
        ruta: 'gefährlicher Pfad',
        duplicada: 'doppelter Name',
      },
      bloqueos: {
        ruta: 'Das Archiv enthält gefährliche Pfade (absolut, mit „..“, Netzwerkpfade, reservierte Windows-Namen oder „:“-Streams). Es ist manipuliert: Es wird nichts entpackt.',
        duplicada:
          'Es gibt doppelte Namen (ohne Groß-/Kleinschreibung): ein Trick, um beim Entpacken Dateien zu überschreiben. Es wird nichts entpackt.',
        cifrada: 'Es enthält passwortgeschützte Dateien, die dieses Werkzeug nicht öffnen kann.',
        metodo: 'Es verwendet ein Kompressionsverfahren, das dieses Werkzeug nicht unterstützt.',
        entradas: 'Es hat mehr Einträge als die eingestellte Grenze (Erweitert).',
        bytes: 'Entpackt wäre es größer als die eingestellte Grenze (Erweitert).',
        proporcion:
          'Das Verhältnis entpackt/komprimiert ist verdächtig: Es sieht nach einer Kompressionsbombe aus.',
      },
      ayuda:
        'Wählen Sie ein Archiv (ZIP, 7z, RAR, tar.gz, tar.bz2 oder tar.xz) oder legen Sie es hier ab. Vor dem Entpacken sehen Sie den gesamten Inhalt mit Größen. Außerhalb des Zielordners wird nichts geschrieben und ohne Ihre Bestätigung nichts überschrieben.',
      zona: 'Archiv hier ablegen',
      elegir: 'Datei wählen…',
      cambiar: 'Ändern…',
      destino: 'Ziel',
      destinoNueva: 'Neuer Ordner neben der Datei: {nombre}',
      elegirCarpeta: 'Anderen Ordner wählen…',
      usarNueva: 'Neuen Ordner verwenden',
      contenido: 'Inhalt',
      resumen: '{archivos} Dateien und {carpetas} Ordner',
      omitidos: 'Symbolische Verknüpfungen oder Spezialdateien, die nicht erstellt werden: {n}.',
      colNombre: 'Name',
      colTam: 'Größe',
      mas: 'Und {n} weitere nicht angezeigt.',
      pisaTitulo: '{n} Dateien würden überschrieben',
      pisaTexto:
        'Diese Dateien existieren im Zielordner bereits und das Archiv enthält andere mit demselben Namen.',
      pisaConfirmar: 'Ja, diese {n} Dateien überschreiben',
      avanzado: 'Erweitert: Sicherheitsgrenzen',
      limitesAyuda:
        'Sie schützen vor Kompressionsbomben: einer kleinen Datei, die entpackt Gigabytes belegt. Erhöhen Sie die Werte nur, wenn Sie der Datei vertrauen.',
      limiteMb: 'Maximale Gesamtgröße (MB)',
      limiteEntradas: 'Maximale Eintragszahl',
      limiteProporcion: 'Maximales Verhältnis (entpackt / komprimiert)',
      extraer: 'Entpacken',
      extrayendo: 'Wird entpackt…',
      cancelar: 'Abbrechen',
      progreso: '{hechos} von {total} Dateien · {bytes}',
      listo: 'Entpackt nach {ruta}: {archivos} Dateien ({bytes}).',
      cancelado: 'Abgebrochen. Bereits Entpacktes liegt in {ruta} ({archivos} Dateien, {bytes}).',
      formatos:
        'ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 und tar.xz lassen sich öffnen. ZIP liest die App selbst; die übrigen liest das mit Windows gelieferte Programm „tar“ (ältere Windows-10-Versionen lesen 7z oder RAR eventuell nicht: In dem Fall werden Sie benachrichtigt).',
      contrasena:
        'Passwortgeschützte Dateien lassen sich hier nicht öffnen. Entfernen Sie das Passwort mit dem Programm, das sie erstellt hat.',
    },
    registroPasos: {
      titulo: 'Was ausgeführt wurde',
      ok: 'Erfolgreich',
      fallo: 'Fehlgeschlagen',
      noEjecutado: 'Nicht ausgeführt',
      desconocido: 'Unbekannt',
    },
    promptTerminal: {
      intro:
        'Ein „Prompt“ ist die Zeile, in die Sie Ihre Befehle eingeben. Mit Oh My Posh, Oh My Zsh oder Oh My Bash erscheint er mit Farben, Symbolen und Git-Angaben. Wählen Sie Ihr System und folgen Sie den Schritten: Die Befehle sind die offiziellen und Sie fügen sie in Ihr Terminal ein. Unter Windows geht es auch direkt in WolfCore Dev, mit Vorschau und Bestätigung.',
      sistema: 'Ihr System',
      detectar: 'Mein System erkennen',
      detectarAyuda:
        'Wählt automatisch das Betriebssystem dieses Rechners, also das, das Sie gerade verwenden.',
      detectado: (n) => `Erkanntes System: ${n}`,
      esteEquipo: 'Dieser Rechner',
      notaWsl:
        'Wenn Sie WSL verwenden, wählen Sie „Linux“ und folgen Sie den Schritten innerhalb Ihrer Distribution (zum Beispiel Ubuntu).',
      shell: 'Ihre Shell',
      shellAyuda:
        'Sie wissen nicht, welche Sie nutzen? Führen Sie „echo $SHELL“ in Ihrem Terminal aus: Die Antwort endet auf zsh oder bash.',
      hacerloAqui: 'Direkt in WolfCore Dev erledigen',
      hacerloMano: 'Schritt für Schritt mit Befehlen',
      requisitosTitulo: '1. Voraussetzungen prüfen',
      reqWin:
        'Sie benötigen winget, das in aktuellen Versionen von Windows 10 und 11 enthalten ist. Zur Prüfung führen Sie aus:',
      reqMac:
        'Sie benötigen Zsh und Git. Unter macOS sind beide bereits enthalten (Git kommt mit den Xcode-Befehlszeilentools). Prüfen Sie mit:',
      reqZshLinux:
        'Sie benötigen Zsh, Git, curl und unzip. Installieren Sie sie mit der Zeile für Ihre Distribution (apt: Debian und Ubuntu; dnf: Fedora):',
      reqBash:
        'Sie benötigen Bash 4 oder neuer, Git, curl und unzip. Prüfen Sie die Version und installieren Sie Fehlendes mit der Zeile für Ihre Distribution (apt: Debian und Ubuntu; dnf: Fedora):',
      instalarTitulo: '2. Installieren',
      instWin:
        'Installieren Sie Oh My Posh mit winget, dem offiziellen Windows-Installationsprogramm:',
      instZsh:
        'Führen Sie das offizielle Oh-My-Zsh-Installationsskript aus. Es lädt ein Skript des Projekts herunter, führt es aus und sichert Ihre aktuelle .zshrc. Wenn Sie es vorher prüfen möchten, lesen Sie es auf der offiziellen Seite.',
      instBash:
        'Führen Sie das offizielle Oh-My-Bash-Installationsskript aus. Es lädt ein Skript des Projekts herunter, führt es aus und sichert Ihre aktuelle .bashrc. Wenn Sie es vorher prüfen möchten, lesen Sie es auf der offiziellen Seite.',
      fuenteTitulo: '3. Nerd Font installieren',
      fuenteTexto:
        'Die Symbole des Prompts brauchen eine Nerd Font, zum Beispiel Meslo. Ohne sie sehen Sie Kästchen statt Symbolen. Wählen Sie die Schrift nach der Installation in den Einstellungen Ihres Terminals aus.',
      fuenteWin:
        'Unter Windows, wenn Oh My Posh bereits installiert ist (ohne Administratorrechte):',
      fuenteMac: 'Unter macOS mit Homebrew:',
      fuenteLinux:
        'Unter Linux laden Sie Meslo vom Nerd-Fonts-Projekt herunter, installieren sie nur für Ihren Benutzer und aktualisieren den Schriftcache:',
      activarTitulo: '4. Aktivieren und Theme wählen',
      actWin:
        'Öffnen Sie Ihr PowerShell-Profil, fügen Sie am Ende diese Zeile hinzu, speichern Sie und öffnen Sie ein neues Terminal:',
      actZsh:
        'Öffnen Sie „~/.zshrc“, ändern Sie die Zeile ZSH_THEME auf das gewünschte Theme (die Themes finden Sie auf der offiziellen Seite) und öffnen Sie ein neues Terminal:',
      actBash:
        'Öffnen Sie „~/.bashrc“, ändern Sie die Zeile OSH_THEME auf das gewünschte Theme (die Themes finden Sie auf der offiziellen Seite) und öffnen Sie ein neues Terminal:',
      volverTitulo: '5. So machen Sie es rückgängig',
      volWin:
        'Entfernen Sie die Zeile oh-my-posh aus Ihrem Profil (oder nutzen Sie „Block entfernen“ im Bereich oben) und deinstallieren Sie es bei Bedarf:',
      volZsh:
        'Dieser Befehl entfernt Oh My Zsh und stellt Ihre vorherige .zshrc wieder her. Öffnen Sie danach ein neues Terminal:',
      volBash:
        'Dieser Befehl entfernt Oh My Bash und stellt Ihre vorherige .bashrc wieder her. Öffnen Sie danach ein neues Terminal:',
      volShell:
        'Falls das Installationsskript Ihre Shell auf Zsh umgestellt hat und Sie zu Bash zurückwollen:',
      oficial: 'Offizielle Webseiten',
      aviso:
        'Die Befehle der Anleitung laufen in Ihrem Terminal, nicht in WolfCore Dev: Lesen Sie sie vor dem Einfügen, denn manche laden ein Skript des offiziellen Projekts herunter und führen es aus. Die Schaltflächen von WolfCore Dev (nur Windows) schreiben immer mit Vorschau und Ihrer Bestätigung.',
      pasoFuente: '1. Schriftart (Nerd Font)',
      pasoTema: '2. Oh-My-Posh-Design',
      pasoApariencia: '3. Aussehen von Windows Terminal',
    },
    contrasenas: {
      pestanaGenerar: 'Erzeugen',
    },
    fuentesNerd: {
      titulo: 'Nerd Font wählen',
      ayuda:
        'Sie wird aus dem offiziellen Nerd-Fonts-Release geladen, ihr SHA-256-Fingerabdruck wird geprüft und sie wird nur für Ihren Benutzer installiert (ohne Administrator). Wählen Sie sie danach in den Einstellungen Ihres Terminals oder Editors.',
      vistaPrevia: 'Vorschau',
      sinVistaPrevia:
        'Die echte Vorschau erscheint nach der Installation; bis dahin wird die Festbreitenschrift des Systems verwendet.',
      instalada: 'Installiert',
      delSistema: 'Systemweit installiert',
      noInstalada: 'Nicht installiert',
      instalar: 'Installieren',
      instalando: 'Wird geladen und installiert …',
      quitar: 'Entfernen',
      quitarTitulo: (nombre: string) => `${nombre} entfernen?`,
      quitarTexto:
        'Es wird nur die Kopie Ihres Benutzers entfernt (der Registrierungswert und Ihr Schriftenordner). Am System wird nichts angetastet. Nutzt ein Terminal die Schrift, zeigt sich die Änderung nach einem Neustart.',
      instaladaOk: (nombre: string) =>
        `${nombre} installiert. Wählen Sie sie in den Terminal-Einstellungen.`,
      quitadaOk: (nombre: string) => `${nombre} entfernt.`,
      soloUsuario: 'Systemweit installierte Schriften lassen sich hier nicht entfernen.',
      buscar: 'Schriftart suchen…',
      filtro: 'Welche Schriftarten anzeigen',
      todas: (n) => `Alle (${n})`,
      soloInstaladas: 'Installiert',
      sinResultados: 'Keine Schriftart passt zur Suche.',
      peso: 'Jede Schriftart zeigt ihre Downloadgröße.',
      quitarVariantes:
        'Bei dieser Schriftart werden auch ihre für Ihren Benutzer installierten Varianten Mono und Propo entfernt.',
    },
    wsl: {
      comprobando: 'Wird geprüft …',
      noSePudoComprobar: 'Prüfung nicht möglich',
      rebHora: 'Voraussichtliche Neustartzeit:',
      dlgComando: 'Auszuführender Befehl:',
      comprobar: 'Erneut prüfen',
      rebTitulo: 'Ein Neustart ist nötig',
      rebTexto:
        'Windows muss neu starten, um WSL fertig zu aktivieren. Speichern Sie vorher Ihre Arbeit. WolfCore Dev startet nichts von selbst neu.',
      rebMasTarde: 'Später neu starten',
      rebAhora: 'Jetzt neu starten …',
      rebRecordatorio:
        'In Ordnung: Starten Sie neu, sobald es geht. Bis dahin funktioniert WSL nicht.',
      rebDlgTitulo: 'Computer neu starten',
      rebDlgTexto:
        'Der Computer startet in 60 Sekunden neu, und Windows schließt Anwendungen, ohne Änderungen zu speichern. Speichern und schließen Sie jetzt Ihre Arbeit. Bis dahin können Sie den Neustart hier abbrechen.',
      rebDlgBoton: 'In 60 Sekunden neu starten',
      rebProgramado: 'Neustart in 60 Sekunden geplant.',
      rebCancelar: 'Neustart abbrechen',
      rebCancelado: 'Neustart abgebrochen.',
      listoTitulo: 'WSL bereit',
      listoTexto:
        'WSL ist installiert und funktioniert. Sie können ein Terminal in einer Distribution öffnen.',
      listoSinDistro:
        'WSL funktioniert, hat aber keine Distribution. Wählen Sie in Schritt 2 eine aus und klicken Sie auf „WSL installieren …“.',
      listoPrimera:
        'Wenn Sie gerade eine Distribution installiert haben und sie nicht in der Liste erscheint, öffnen Sie sie einmal über das Startmenü (z. B. „Ubuntu“), um die Einrichtung mit Benutzername und Kennwort abzuschließen.',
      paso2Intro:
        'Wählen Sie, was installiert werden soll. Erst nach Ihrer Bestätigung führt WolfCore Dev „wsl.exe --install“ mit Administratorrechten aus. Sie können die Features auch selbst in Windows aktivieren.',
      queInstalar: 'Was installieren',
      soloMotor: 'Nur WSL, ohne Distribution (ich wähle später)',
      abrirCaracteristicas: 'Windows-Features öffnen',
      instalar: 'WSL installieren …',
      dlgTitulo: 'WSL installieren',
      dlgInstalara: 'Wird installiert:',
      dlgEfecto:
        'Die für WSL nötigen Windows-Features werden aktiviert und das Gewählte wird heruntergeladen. Das kann mehrere Minuten dauern und braucht eine Internetverbindung.',
      dlgUac:
        'Windows fragt nach Administratorrechten (UAC). Damit wird nur wsl.exe aus dem Windows-Ordner System32 mit dem Argument „--install“ ausgeführt.',
      dlgReinicio:
        'Danach ist wahrscheinlich ein Neustart nötig. WolfCore Dev startet den Computer nie von selbst neu: Sie entscheiden, wann.',
      dlgEntiendo:
        'Ich verstehe, dass Administratorrechte angefordert werden und ein Neustart nötig sein kann',
      dlgBoton: 'Mit Administratorrechten installieren',
      resInstalado:
        'Installation abgeschlossen. Falls Windows es verlangt, starten Sie neu, um WSL fertigzustellen.',
      resCancelado: 'Die Administratorabfrage wurde abgebrochen: Es wurde nichts installiert.',
      resTiempo:
        'Die Wartezeit ist abgelaufen. Es ist unklar, wie weit es kam; klicken Sie auf „Erneut prüfen“.',
      resFallo:
        'Die Installation wurde nicht sauber abgeschlossen. Sehen Sie sich das Protokoll unten an.',
      etapaNoInstalado: 'WSL ist noch nicht installiert',
      etapaVirtualizacionApagada: 'Die Virtualisierung muss noch eingeschaltet werden',
      etapaReinicioPendiente: 'Der Computer muss noch neu gestartet werden',
      etapaSinDistribucion: 'WSL ist installiert, aber ohne Distribution',
      etapaListo: 'WSL bereit',
      paso1: '1. Voraussetzungen prüfen',
      paso2: '2. WSL installieren',
      paso3: '3. Computer neu starten',
      paso4: '4. WSL verwenden',
      reqArchivo: 'Programm wsl.exe',
      reqMotor: 'WSL-Engine',
      reqMaquinaVirtual: 'Plattform für virtuelle Maschinen',
      reqSubsistema: 'Windows-Subsystem für Linux',
      reqVirtualizacion: 'Virtualisierung in der Firmware (BIOS/UEFI)',
      reqReinicio: 'Ausstehender Neustart in Windows',
      valEncontrado: 'Gefunden',
      valNoEncontrado: 'Nicht gefunden',
      valResponde: 'Antwortet',
      valNoResponde: 'Antwortet nicht',
      valActivada: 'Eingeschaltet',
      valDesactivada: 'Ausgeschaltet',
      valSi: 'Ja',
      valNo: 'Nein',
      valDesconocido: 'Unbekannt',
      reqNota:
        'Was als „Unbekannt“ angezeigt wird, ließ sich ohne Administratorrechte nicht lesen; das bedeutet nicht, dass ein Problem vorliegt.',
      virtApagada:
        'Die Virtualisierung ist in der Firmware (BIOS/UEFI) ausgeschaltet, und WSL kann so nicht funktionieren. Das lässt sich nicht in Windows ändern: Starten Sie neu, öffnen Sie das Firmware-Setup (meist mit Entf, F2 oder F10 beim Einschalten) und aktivieren Sie „Intel Virtualization Technology“ oder „SVM Mode“ (AMD).',
      intro:
        'Mit WSL können Sie Linux innerhalb von Windows nutzen. Diese Anleitung führt Sie Schritt für Schritt und ändert nichts an Ihrem Computer, ohne dass Sie es bestätigen.',
      noDisponible: 'WSL ist auf diesem Computer nicht verfügbar.',
      sinDistribuciones: 'In WSL ist keine Distribution installiert.',
      distribucion: 'Distribution',
      estado: 'Status',
      version: 'Version',
      porDefecto: 'Standard',
      interna: 'Intern bei Docker Desktop: wird nicht geöffnet',
      abrirTerminal: 'Terminal öffnen',
      puertos:
        'WSL veröffentlicht die Ports einer Distribution selbst auf 127.0.0.1; WolfCore Dev öffnet oder leitet keine Ports weiter.',
      abierta: 'Terminal geöffnet.',
      windowsTitulo: 'Windows-Optionen',
      windowsTexto:
        'Immer griffbereit, egal in welchem Zustand WSL ist: das Fenster „Windows-Features“ öffnen oder WSL mit PowerShell als Administrator installieren (Windows fragt nach der Berechtigung; zuerst bestätigen Sie hier).',
      instalarPs: 'WSL mit PowerShell installieren (Administrator)…',
      comandoPs: 'Gleichwertiger Befehl zum selbst Ausführen in PowerShell als Administrator:',
      caracteristicasNo:
        'Windows-Features ließen sich nicht öffnen. Öffnen Sie sie selbst: Klicken Sie auf Start, geben Sie „Windows-Features“ ein und wählen Sie „Windows-Features aktivieren oder deaktivieren“.',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Wiederherstellungspunkt erstellen',
      puntoDlgTexto:
        'Windows fragt nach Administratorrechten (UAC), um mit Checkpoint-Computer einen Wiederherstellungspunkt zu erstellen. Sonst ändert sich nichts; ist der Computerschutz ausgeschaltet, wird keiner erstellt.',
      puntoDlgBoton: 'Mit Administratorrechten erstellen',
      dlgTitulo: 'Von Windows Home zu Pro wechseln',
      dlgPasos:
        'Mit einer einzigen Administratorabfrage (UAC) wird in dieser Reihenfolge Folgendes ausgeführt:',
      dlgClave:
        'Der Schlüssel ist der öffentliche generische Schlüssel von Microsoft für Editionsupgrades; er ist keine Lizenz und aktiviert Windows nicht.',
      dlgReinicio:
        'Die Umstellung endet mit einem Neustart, den Windows selbst (changepk.exe) und nicht WolfCore Dev ausführt; er kann sofort danach erfolgen. Speichern Sie Ihre Arbeit VOR der Bestätigung.',
      dlgEntiendo: 'Ich verstehe, dass Windows nicht aktiviert bleibt, bis ich eine Lizenz kaufe',
      dlgBoton: 'Mit Administratorrechten zu Pro wechseln',
      resHecho:
        'Die Schritte wurden ausgeführt. Windows startet den Computer neu oder fordert Sie dazu auf, um abzuschließen: Speichern Sie Ihre Arbeit.',
      resCancelado: 'Die Administratorabfrage wurde abgebrochen: Es wurde nichts geändert.',
      resTiempo:
        'Die Wartezeit ist abgelaufen. Es ist unklar, wie weit die Umstellung kam; prüfen Sie die Edition.',
      resFallo:
        'Die Umstellung wurde nicht sauber abgeschlossen. Sehen Sie sich das Protokoll unten an.',
      aviso:
        'Dadurch wird die Edition mit dem öffentlichen generischen Schlüssel von Microsoft für Editionsupgrades auf Pro umgestellt (das ist keine Lizenz). Windows bleibt dann als Pro NICHT AKTIVIERT, bis Sie eine Original-Lizenz für Windows Pro kaufen und eingeben.',
      antesTitulo: 'Bevor Sie beginnen',
      antesTexto:
        'Speichern und schließen Sie Ihre Arbeit: Windows startet während der Umstellung neu. Wir empfehlen, vorher einen Wiederherstellungspunkt zu erstellen.',
      puntoBoton: 'Wiederherstellungspunkt erstellen',
      puntoAyuda:
        'Es werden Administratorrechte angefordert. Das funktioniert nur, wenn der Computerschutz für das Windows-Laufwerk aktiviert ist.',
      puntoCreado: 'Wiederherstellungspunkt erstellt.',
      puntoApagada:
        'Es konnte nicht erstellt werden: Der Computerschutz scheint ausgeschaltet zu sein. Sie können ihn unter „Computerschutz“ einschalten oder auf eigenes Risiko ohne Wiederherstellungspunkt fortfahren.',
      puntoCancelado:
        'Die Administratorabfrage wurde abgebrochen: Es wurde kein Wiederherstellungspunkt erstellt.',
      puntoTiempo:
        'Die Wartezeit ist abgelaufen: Es ist unklar, ob er erstellt wurde. Prüfen Sie es unter „Computerschutz“.',
      puntoFallo: 'Der Wiederherstellungspunkt konnte nicht erstellt werden.',
      cambiar: 'Zu Windows Pro wechseln …',
      releer: 'Edition erneut prüfen',
      intro:
        'Zeigt die Windows-Edition dieses Computers an und führt Sie, falls es Home ist, beim Wechsel zu Pro. Das Lesen der Edition erfordert keine Administratorrechte.',
      edicion: 'Edition',
      home: 'Windows Home',
      pro: 'Pro oder höher',
      otra: 'Andere Edition',
      noLeida: 'Die Windows-Edition konnte nicht gelesen werden.',
      guiaHome:
        'Dieser Computer hat Windows Home. Sie können von hier zu Pro wechseln, lesen Sie aber zuerst, was das bedeutet.',
      pasos:
        'Nach dem Abschluss und dem Neustart ist Windows auf Pro, aber nicht aktiviert. Zum Aktivieren kaufen Sie eine Original-Lizenz für Windows Pro und geben sie unter Einstellungen › Aktivierung ein.',
      abrir: 'Lizenz kaufen oder eingeben (Aktivierung)',
      noAbrio: 'Das Öffnen ist fehlgeschlagen. Öffnen Sie Einstellungen › System › Aktivierung.',
      yaPro: 'Dieser Computer hat bereits eine Pro-Edition oder höher.',
      sinClaves:
        'WolfCore Dev enthält keine Aktivatoren oder Drittwerkzeuge und fragt nie nach Produktschlüsseln und speichert keine. Es verwendet nur den öffentlichen generischen Schlüssel von Microsoft zum Wechseln der Edition, der keine Lizenz ist.',
      version: 'Version',
      compilacion: (c: string) => `Build ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: Der Wechsel zu Pro schlägt oft fehl',
      soloIdiomaTexto:
        'Diese Edition (Home Single Language) ist bei vielen Laptops werkseitig installiert. Mit dem generischen Windows-Pro-Schlüssel lehnt Windows den Wechsel meist mit einer Fehlermeldung ab, da diese Edition kein Upgrade per generischem Schlüssel unterstützt. Optionen, von denen keine zwingend ist:',
      soloIdiomaOpciones: [
        'Trotzdem versuchen: Bei einem Fehlschlag wird nichts beschädigt, und bei manchen Versionen funktioniert es.',
        'Eine Windows-Pro-Lizenz kaufen und unter Einstellungen › Aktivierung eingeben: Windows führt das Upgrade mit dieser Lizenz durch.',
        'Bei Home bleiben, wenn Sie die Pro-Funktionen nicht benötigen: WSL 2 und Docker Desktop laufen auch unter Home.',
      ],
      proteccionTitulo: 'Computerschutz',
      proteccionQue:
        'Der Computerschutz ist die Windows-Funktion, die Kopien des Systemzustands (Wiederherstellungspunkte) speichert. Geht der Editionswechsel schief, können Sie mit dieser Kopie zum vorherigen Zustand zurückkehren.',
      proteccionPorque:
        'Aktivieren Sie ihn vor dem Editionswechsel: Ohne ihn kann kein Wiederherstellungspunkt erstellt werden, und wenn etwas fehlschlägt, gibt es keine Kopie, zu der Sie zurückkehren können.',
      proteccionEstado: 'Status',
      proteccionActiva: 'Aktiviert',
      proteccionApagada: 'Deaktiviert',
      proteccionDesconocida: 'Konnte nicht geprüft werden',
      proteccionReleer: 'Erneut prüfen',
      proteccionDirectiva:
        'Eine Richtlinie auf diesem Computer (Ihrer Organisation oder des Administrators) hat ihn deaktiviert: Er kann nicht über das Windows-Fenster aktiviert werden.',
      proteccionPasosTitulo: 'So aktivieren Sie ihn',
      proteccionPasos: [
        'Drücken Sie Win + R, geben Sie SystemPropertiesProtection ein und drücken Sie die Eingabetaste (oder verwenden Sie die Schaltfläche unten).',
        'Wählen Sie unter „Schutzeinstellungen“ das Laufwerk C: (System) aus.',
        'Klicken Sie auf „Konfigurieren…“.',
        'Wählen Sie „Computerschutz aktivieren“.',
        'Lassen Sie unter „Maximale Nutzung“ zwischen 5 % und 10 % des Datenträgers eingestellt.',
        'Klicken Sie auf „OK“ und schließen Sie das Fenster. Klicken Sie dann auf „Erneut prüfen“.',
      ],
      proteccionAbrir: 'Computerschutz öffnen',
      proteccionNoAbrio:
        'Das Fenster konnte nicht geöffnet werden. Drücken Sie Win + R, geben Sie SystemPropertiesProtection ein und drücken Sie die Eingabetaste.',
      puntoTitulo: 'Wiederherstellungspunkt',
      puntoNecesitaProteccion:
        'Aktivieren Sie zuerst den Computerschutz (oben): Ist er deaktiviert, kann kein Wiederherstellungspunkt erstellt werden, und es wird keine Berechtigung angefordert.',
      puntoReciente:
        'Es existiert bereits ein aktueller Wiederherstellungspunkt; Windows erstellt nur alle 24 Std. einen. Mit diesem Punkt können Sie zurückkehren, Sie können fortfahren.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Achtung: Ihre aktuelle Richtlinie ist strenger als die Standardrichtlinie (AllSigned oder ausdrücklich gesetzt). Die Änderung auf RemoteSigned SENKT die Sicherheit Ihres Benutzers: Lokale Skripte brauchen dann keine Signatur mehr.',
      politica: 'PowerShell-Ausführungsrichtlinie',
      politicaBloquea: (politica: string) =>
        `PowerShell führt Ihr Profil nicht aus (aktuelle Richtlinie: ${politica}), daher erscheint Oh My Posh nicht.`,
      politicaDirectiva:
        'Eine Richtlinie Ihrer Organisation legt dies fest: WolfCore Dev kann sie nicht ändern.',
      politicaCorregir: 'Mein Profil erlauben (RemoteSigned, nur mein Benutzer)',
      politicaExplica:
        'Die Richtlinie wird nur für Ihren Benutzer auf RemoteSigned gesetzt (ohne Administrator): Ihre eigenen Skripte, etwa das Profil, können laufen, aus dem Internet geladene Skripte brauchen weiterhin eine Signatur. Am Computer und an anderen Benutzern wird nichts geändert.',
      politicaSi: 'Ja, für meinen Benutzer ändern',
      politicaHecha:
        'Fertig: PowerShell kann Ihr Profil jetzt ausführen. Öffnen Sie zur Kontrolle ein neues Terminal.',
      politicaSigue:
        'Die Richtlinie blockiert das Profil weiterhin: Möglicherweise legt eine andere Regel des Computers sie fest. Versuchen Sie es in einem neuen Terminal.',
      fuenteInstalar: 'Meslo-Schrift installieren',
      fuenteInstalando: 'Schrift wird installiert…',
      fuenteInstalada:
        'Schrift installiert. Wählen Sie „MesloLGM Nerd Font“ in den Einstellungen Ihres Terminals und öffnen Sie ein neues Terminal.',
      fuenteAviso:
        'Die Schaltfläche lädt die Meslo-Schrift (Nerd Font) von GitHub, aus dem offiziellen Nerd-Fonts-Projekt, mit Oh My Posh selbst herunter und installiert sie nur für Ihren Benutzer, ohne Administrator. Internet ist nötig.',
      fuenteSitio: 'nerdfonts.com öffnen',
      abrirTerminal: 'Terminal öffnen',
      intro:
        'Oh My Posh zeigt in PowerShell einen farbigen Prompt mit Git-Infos. WolfCore Dev lädt es aus dem offiziellen Release (mit geprüftem Fingerabdruck) und schreibt nur einen markierten Block in Ihr Profil, mit Vorschau und Sicherungskopie.',
      programa: 'Programm',
      instalado: (version: string) => `Installiert (Version ${version})`,
      noInstalado: 'Nicht installiert',
      alterado:
        'Die Datei hat sich seit der Installation geändert und wird nicht verwendet. Installieren Sie sie erneut.',
      instalar: 'Oh My Posh installieren',
      instalando: 'Wird installiert…',
      perfil: 'PowerShell-Profil',
      perfilNoInstalado: 'nicht installiert',
      vistaPrevia: 'Vorschau des Profils',
      sinCambios: 'Keine Änderungen: Das Profil ist bereits so.',
      poner: 'In das Profil schreiben',
      quitar: 'Block entfernen',
      aplicado: 'Profil aktualisiert. Öffnen Sie ein neues Terminal, um es zu sehen.',
      copia: (ruta: string) => `Kopie des vorherigen Profils: ${ruta}`,
      fuente: 'Nerd-Font-Schrift',
      fuenteDetectada: 'Auf diesem Computer ist eine Nerd Font installiert.',
      fuenteNo:
        'Keine Nerd Font erkannt: Ohne sie erscheinen die Symbole von Oh My Posh als Kästchen.',
      fuenteGuia:
        'Wenn Sie es lieber von Hand tun, führen Sie diesen Befehl in PowerShell aus (ohne Administrator) oder laden Sie eine Schrift von nerdfonts.com herunter. Wählen Sie sie danach in den Terminal-Einstellungen aus.',
      nota: 'WolfCore Dev führt Ihr Profil nie aus: Es schreibt nur den Block zwischen den WolfCore-Dev-Markierungen, alles andere bleibt unverändert.',
      hayBloque: 'Dieses Profil enthält bereits den WolfCore-Dev-Block.',
    },
    conversor: {
      motorAyudaResumen: 'Was WolfCore Dev allein konvertiert und was LibreOffice ergänzt',
      necesitaMotor: 'Benötigt LibreOffice',
      aproximada: 'Das Layout kann sich ändern',
      variasPaginas: 'Ein mehrseitiges PDF wird als .zip mit einem Bild pro Seite gespeichert.',
      avisoMotor:
        'Diese Konvertierung benötigt LibreOffice. Laden Sie es unten herunter (optionale Engine) oder wählen Sie eine andere.',
      cancelar: 'Konvertierung abbrechen',
      pdfTitulo: 'PDF-Werkzeuge',
      pdfAyuda:
        'Alles geschieht auf diesem Rechner und es wird immer eine neue Datei erstellt: Originale bleiben unberührt.',
      unir: 'PDF zusammenfügen',
      unirAyuda: 'Fügt mehrere PDFs in der Reihenfolge der Liste zu einem zusammen.',
      dividir: 'PDF teilen',
      dividirAyuda: 'Teilt ein PDF nach Seiten oder Bereichen; mehrere Teile kommen in eine .zip.',
      comprimir: 'PDF komprimieren',
      comprimirAyuda: 'Speichert es leichter neu; wird es nicht kleiner, entsteht nichts.',
      rotar: 'PDF drehen',
      rotarAyuda: 'Dreht alle Seiten oder nur die angegebenen.',
      agregarPdf: 'PDFs hinzufügen',
      subir: 'Nach oben',
      bajar: 'Nach unten',
      paginas: 'Seiten (optional)',
      paginasAyuda: 'Zum Beispiel 1-3, 5. Leer: alle Seiten (beim Teilen ein Teil pro Seite).',
      grados: 'Drehung',
      unirBoton: 'Zusammenfügen und speichern …',
      dividirBoton: 'Teilen und speichern …',
      rotarBoton: 'Drehen und speichern …',
      motorTitulo: 'LibreOffice-Engine (optional)',
      motorSistema: 'Es wird das auf diesem Rechner installierte LibreOffice verwendet.',
      motorPropio: (v: string) =>
        `Es wird das von WolfCore Dev geladene LibreOffice verwendet (${v}).`,
      motorNinguno:
        'Es gibt keine LibreOffice-Engine: Nur die Konvertierungen, die WolfCore Dev selbst erledigt, sind verfügbar.',
      motorAyuda:
        'Ohne Engine konvertiert WolfCore Dev selbst: Word nach HTML, Markdown und Text; Excel und CSV untereinander; Markdown und HTML nach PDF; PDF nach Text, JPG und PNG; Bilder untereinander. Mit LibreOffice kommen hinzu: Word nach PDF und ODT, Excel nach PDF, ODS und HTML, PowerPoint nach PDF, ODS nach Excel, PDF und CSV sowie PDF nach Word (das Layout kann sich ändern).',
      motorOficial:
        'Das offizielle MSI der Document Foundation wird geladen, sein SHA-256-Fingerabdruck geprüft und es wird ohne Installation entpackt (ohne Administrator).',
      motorDescargar: (mb: number) => `LibreOffice herunterladen (${mb} MB)`,
      motorDescargando: 'Wird geladen und vorbereitet … das kann mehrere Minuten dauern.',
      motorQuitar: 'Heruntergeladene Engine entfernen',
      motorListo: 'LibreOffice ist zum Konvertieren bereit.',
      motorQuitado: 'Engine entfernt.',
      cuadriculaGrados90: '90° nach rechts',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° nach links',
      avisoLibreOfficeResumen: 'Diese Konvertierung nutzt das bereits installierte LibreOffice',
    },
    bom: {
      explicacionResumen:
        'Zeigt, welche Dateien eine BOM haben, und sichert vor dem Bereinigen eine Kopie',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `„${nombre}“ ist weder ein gültiger Name noch eine gültige IP: Verwenden Sie Buchstaben ohne Akzente, Ziffern und Bindestriche (keine Leerzeichen oder Sonderzeichen).`,
      comodinInvalido: (nombre: string): string =>
        `„${nombre}“ ist kein gültiger Platzhalter: Verwenden Sie *. am Anfang und eine Domain mit mindestens zwei Teilen (zum Beispiel *.meineseite.test).`,
      ipInvalida: (nombre: string): string =>
        `„${nombre}“ ist keine gültige IP: Jede Zahl reicht von 0 bis 255.`,
      demasiadoLargo: (nombre: string): string =>
        `„${nombre}“ ist zu lang: höchstens 253 Zeichen insgesamt und 63 pro Teil zwischen den Punkten.`,
      sinCa:
        'Die Zertifizierungsstelle (CA) von WolfCore Dev fehlt: Installieren Sie sie, um Zertifikate ausstellen zu können.',
      instalarCa: 'CA installieren',
      explicacionResumen: 'Signiert ein Zertifikat mit der lokalen WolfCore-Dev-CA',
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'Dieser Ordner kann von einem Programm ohne Administratorrechte verändert werden; ihn zum System-PATH hinzuzufügen ist riskant.',
        abrirRespaldo: 'Sicherung als Vorschlag öffnen',
        respaldoAjeno:
          'Diese Sicherung stammt aus einer früheren Sitzung und wird nicht mit einem Klick angewendet. Öffnen Sie sie als Vorschlag und speichern Sie sie auf dem normalen Weg (Vorschau, „Ja“ und Administratorberechtigung).',
        rutaRealDe: 'Tatsächlicher Pfad: {ruta}',
        deshacerVista: 'Das wird gespeichert, wenn Sie bestätigen:',
        razones: {
          vacia: 'leer',
          punto_y_coma: 'enthält „;“',
          comillas: 'enthält Anführungszeichen',
          control: 'enthält Steuerzeichen',
          caracteres: 'enthält ungültige Zeichen (< > | ? *)',
          porcentaje: 'ein „%“ ohne Gegenstück',
          larga: 'ist zu lang',
        },
        ayuda:
          'Jede Zeile ist ein PATH-Ordner. „Wert“ ist das Gespeicherte (mit %VARIABLEN%), „Realer Pfad“ das aufgelöste Ergebnis. Änderungen werden erst mit „Speichern“ übernommen.',
        ambitoUsuario: 'Benutzer',
        ambitoSistema: 'System',
        sistemaAviso:
          'Der System-PATH betrifft alle Benutzer dieses Computers. Hier ist er schreibgeschützt: Zum Ändern „Bearbeiten“ wählen, beim Speichern mit „Ja“ bestätigen und die Windows-Administratorberechtigung akzeptieren.',
        editarSistema: 'Bearbeiten',
        colValor: 'Wert',
        colReal: 'Realer Pfad',
        colEstado: 'Status',
        noExiste: 'Existiert nicht',
        repetida: 'Doppelt',
        sinVariable: 'Variable nicht definiert',
        red: 'Netzwerkpfad (nicht geprüft)',
        subir: 'Nach oben',
        bajar: 'Nach unten',
        editar: 'Bearbeiten',
        borrar: 'Entfernen',
        aceptar: 'OK',
        anadirCarpeta: 'Ordner hinzufügen…',
        anadirEscrita: 'Oder einen Pfad oder %VARIABLE%\\Ordner eingeben',
        anadir: 'Hinzufügen',
        quitarInexistentes: 'Fehlende entfernen ({n})',
        quitarRepetidas: 'Doppelte entfernen ({n})',
        recargar: 'Neu laden',
        abrirVariables: 'Umgebungsvariablen öffnen',
        resultado: 'Ergebnis',
        longitud: '{n} von {max} Zeichen',
        longitudAviso: 'Mehr als {n} Zeichen: Manche ältere Programme kürzen ihn.',
        excede:
          'Überschreitet das Maximum von {n} Zeichen: Speichern nicht möglich. Entfernen Sie Einträge.',
        cambios: 'Änderungen',
        agregada: 'Hinzugefügt',
        quitada: 'Entfernt',
        movida: 'Verschoben',
        sinCambios: 'Es gibt keine ungespeicherten Änderungen.',
        invalida: 'Ungültiger Eintrag: {razon}',
        guardar: 'Speichern',
        cancelar: 'Abbrechen',
        deshacer: 'Letztes Speichern rückgängig machen',
        respaldoFecha: 'Letzte Sicherung: {fecha}',
        guardado: 'Gespeichert. Vom vorherigen Wert wurde eine datierte Sicherung erstellt.',
        terminales:
          'Bereits geöffnete Terminals sehen die Änderung nicht: Öffnen Sie ein neues Terminal.',
        sistemaTitulo: 'Den SYSTEM-PATH ändern?',
        sistemaTexto:
          'Das betrifft alle Benutzer dieses Computers. Windows fragt nach der Administratorberechtigung. Zuvor wird eine datierte Kopie des aktuellen Werts gespeichert; von hier aus können Sie es rückgängig machen.',
        sistemaSi: 'Ja, System-PATH ändern',
        deshacerTitulo: 'Letztes Speichern rückgängig machen?',
        deshacerTexto:
          'Der Wert der Sicherung vom {fecha} wird wiederhergestellt. Der aktuelle Wert wird ebenfalls gesichert, Sie können es also erneut rückgängig machen.',
        deshacerSi: 'Ja, rückgängig',
        vacio: 'Der PATH ist leer.',
      },
      discos: {
        repuestoValor: '{n} % (Herstelleralarm: {u} %)',
        ficha: {
          estimadoWolf: 'Schätzung von WolfCore',
          estados: {
            ok: 'In Ordnung',
            atencion: 'Achtung',
            critico: 'Kritisch',
            sinDato: 'Kein Wert',
          },
          recomendacion: {
            excelente: 'Es ist nichts zu tun. Behalten Sie Ihre üblichen Sicherungen bei.',
            buena:
              'Sichern Sie weiterhin Wichtiges und schauen Sie gelegentlich auf diese Anzeige.',
            regular: 'Erstellen Sie bald eine Sicherung und prüfen Sie dieses Laufwerk häufiger.',
            mala: 'Sichern Sie jetzt alles Wichtige und planen Sie den Austausch.',
            noDisponible:
              'Ohne Daten lässt sich nichts Konkretes empfehlen; sichern Sie wie gewohnt.',
          },
          explicacion: {
            excelente:
              'Das Laufwerk ist in sehr gutem Zustand: Windows erkennt keine Probleme und es gibt keine Anzeichen von Verschleiß.',
            buena:
              'Das Laufwerk funktioniert gut. Es gibt etwas normalen Verschleiß durch die Nutzung, aber nichts Besorgniserregendes.',
            regular:
              'Das Laufwerk zeigt Warnungen (Verschleiß, Temperatur oder Fehler). Es funktioniert noch, sollte aber beobachtet werden.',
            mala: 'Das Laufwerk zeigt ernste Anzeichen eines Ausfalls. Es kann jederzeit ausfallen.',
            noDisponible:
              'Windows lieferte nicht genug Daten, um dieses Laufwerk zu beurteilen. Sie können die Lesung mit Administratorrechten versuchen.',
          },
          niveles: {
            excelente: 'Ausgezeichnet',
            buena: 'Gut',
            regular: 'Mäßig',
            mala: 'Schlecht',
            noDisponible: 'Nicht verfügbar',
          },
          salud: 'Zustand',
          rendimiento: 'Leistung',
          estimado: 'Geschätzt',
          tiempoEncendido: 'Betriebszeit (Tage)',
          escrito: 'Insgesamt geschriebene Daten',
          escritoMotivo:
            'Windows liefert diesen Wert nur mit einem vollständigen S.M.A.R.T.-Leseprogramm. Dieses Werkzeug installiert nichts und verlangt keine zusätzlichen Berechtigungen dafür.',
          vidaRestante: 'Geschätzte Restlebensdauer (Jahre)',
          vidaAgotada: 'Aufgebraucht',
          vidaSinBase:
            'Noch nicht schätzbar: Der gemessene Verschleiß liegt bei 0 % oder es fehlen Daten.',
          vidaHdd: 'Nicht zutreffend: Eine Festplatte meldet keinen Verschleiß.',
          vidaUsada: 'Verbrauchte Lebensdauer',
          estimacion:
            'Zustand und Leistung sind grobe Schätzungen aus dem, was Windows liefert (Status, Temperatur, Fehler und Verschleiß). Es sind weder Herstellerwerte noch ein Geschwindigkeitstest.',
          rendimientoSin:
            'Ohne gelesene Temperatur oder Fehler gibt es keine Grundlage für eine Schätzung.',
          atributos: 'Von Windows gelieferte Attribute (S.M.A.R.T.-artig)',
          colAtributo: 'Attribut',
          colValor: 'Wert',
          colEstado: 'Status',
        },
        titulo: 'Zustand der Laufwerke',
        intro:
          'Der Zustand jedes Laufwerks laut Windows, ohne etwas zu installieren. Nur Lesezugriff: Auf den Laufwerken wird nichts geändert.',
        actualizar: 'Aktualisieren',
        leerAdmin: 'Mit Administratorrechten lesen',
        leerAdminAyuda:
          'Windows fragt nur nach, wenn Sie diese Schaltfläche drücken (UAC). Es werden ausschließlich Daten gelesen, und es geschieht nie von selbst.',
        sinDiscos: 'Windows hat kein physisches Laufwerk gemeldet.',
        numeroDisco: 'Laufwerk {n}',
        unidades: 'Laufwerke: {u}',
        sinUnidades: 'Ohne Laufwerkbuchstaben',
        formato: {
          particion: 'Partitionstabelle',
          sistemaArchivos: 'Dateisystem',
          ayuda: {
            gpt: 'GPT ist das moderne Format: Es unterstützt Datenträger über 2 TB und viele Partitionen und wird von Computern mit UEFI-Start verwendet.',
            mbr: 'MBR ist das ältere Format: Es nutzt nur bis zu 2 TB und 4 primäre Partitionen; Computer mit klassischem BIOS-Start verwenden es.',
            raw: 'RAW: Der Datenträger ist nicht initialisiert (er hat noch keine Partitionstabelle).',
          },
        },
        datosWolf: 'Daten von WolfCore Dev',
        proyectos: 'Projekte',
        tipoDesconocido: 'Typ nicht angegeben',
        veredictos: {
          bien: 'Gut',
          atencion: 'Achtung',
          critico: 'Kritisch',
          no_disponible: 'Nicht verfügbar',
        },
        motivos: {
          repuesto_bajo:
            'Die verfügbare Reserve der NVMe sank auf {repuesto} % (der Herstelleralarm liegt bei {umbralRepuesto} %).',
          errores_medio:
            'Das NVMe-Laufwerk verzeichnet {medio} Medien- und Datenintegritätsfehler.',
          aviso_nvme:
            'Das NVMe-Laufwerk hat seine eigene kritische Warnung ausgelöst (wenig Reserve, Temperatur, beeinträchtigte Zuverlässigkeit oder schreibgeschützt).',
          estado_warning: 'Windows meldet den Zustand „Warning“ (Warnung).',
          estado_unhealthy: 'Windows meldet den Zustand „Unhealthy“ (fehlerhaft).',
          estado_operacional: 'Der Betriebsstatus weist auf einen Fehler hin ({estado}).',
          errores_sin_corregir:
            'Es gibt unkorrigierte Fehler (Lesen: {lectura}, Schreiben: {escritura}).',
          prediccion_fallo: 'Das Laufwerk sagt einen Ausfall voraus (SMART).',
          desgaste: 'Verschleiß von {desgaste} % (Schwelle: {umbral} %).',
          temperatura: 'Temperatur von {temperatura} °C (Grenzwert: {limite} °C).',
          errores_corregidos_suben:
            'Die korrigierten Lesefehler sind seit der vorigen Messung gestiegen (insgesamt {cantidad}).',
        },
        contadores: {
          repuesto: 'Verfügbare Reserve (NVMe)',
          usoVida: 'Verbrauchte Lebensdauer (NVMe)',
          erroresMedio: 'Medien- und Integritätsfehler (NVMe)',
          datosLeidos: 'Gelesene Daten insgesamt (NVMe)',
          apagados: 'Unsichere Abschaltungen (NVMe)',
          temperatura: 'Temperatur',
          desgaste: 'Verschleiß',
          lecturaCorregidos: 'Korrigierte Lesefehler',
          lecturaNoCorregidos: 'Unkorrigierte Lesefehler',
          escrituraCorregidos: 'Korrigierte Schreibfehler',
          escrituraNoCorregidos: 'Unkorrigierte Schreibfehler',
          horas: 'Betriebsstunden',
          prediccion: 'Ausfallvorhersage',
        },
        noDisponible: 'Nicht verfügbar',
        noDisponibleMotivo: 'Nicht verfügbar ({motivo})',
        motivoSin: {
          admin: 'erfordert Administratorrechte',
          bus: 'Diese Anschlussart (USB oder RAID) stellt keine Zähler bereit',
          no_soportado: 'das Laufwerk oder sein Controller unterstützt sie nicht',
          no_leidos: 'Windows hat keine Werte geliefert',
        },
        prediccionSin: {
          sin_acceso: 'erfordert Administratorrechte',
          no_disponible: 'dieser Computer bietet sie nicht an',
        },
        prediccionSinFallo: 'Kein Ausfall zu erwarten',
        prediccionFallo: 'Ausfall zu erwarten',
        bienSoloEstado: 'In Ordnung (nur der von Windows gemeldete Zustand)',
        noAplicaHdd: 'Nicht zutreffend (HDD)',
        ultimoDatoAdmin: 'Letzte Daten mit Administratorrechten: {fecha}',
        ultimoDatoContadores: 'Letzte Zählerdaten: {fecha}',
        horasValor: '{n} Std.',
        criterios: {
          titulo: 'Wie wird die Bewertung festgelegt?',
          critico:
            'Kritisch: Windows meldet den Zustand Warning oder Unhealthy bzw. einen Betriebsfehler, es gibt unkorrigierte Fehler oder das Laufwerk sagt einen Ausfall voraus.',
          atencion:
            'Achtung: Verschleiß ab {desgaste} %, Temperatur über dem Höchstwert des Herstellers (ohne diesen ab {ssd} °C bei SSD und NVMe bzw. ab {hdd} °C bei Festplatten) oder korrigierte Lesefehler, die gegenüber der vorigen Messung zunehmen.',
          bien: 'Gut: Zustand Healthy und nichts von dem Obigen.',
          noDisponible:
            'Nicht verfügbar: Windows hat zu diesem Laufwerk nicht genügend Daten geliefert.',
        },
        sinAdmin: {
          titulo: 'Manche Daten sieht nur ein Administrator',
          texto:
            'Windows gibt Temperatur, Betriebsstunden und Lesefehler nur an ein Programm mit Administratorrechten weiter. Deshalb erscheinen „Leistung“ und andere Daten als „Nicht verfügbar“. Das ist kein Fehler der Festplatte.',
          conocido:
            'Auch ohne diese Rechte bekannt: Modell, Typ, Anschluss, Größe, Partitionen und Gesundheitszustand (oben).',
        },
        leidoAdmin: 'Daten mit Administratorrechten gelesen.',
        requiereAdminAviso:
          'Einige Daten erfordern Administratorrechte. Sie können sie mit der Schaltfläche oben lesen: Windows fragt erst dann nach Ihrer Erlaubnis.',
        nota: 'Diese Auslesung dient der Orientierung und garantiert nichts: Ein gutes Zeichen verhindert keinen Ausfall. Bewahren Sie Sicherungen des Wichtigen auf.',
        privacidad: 'Seriennummern und eindeutige Kennungen werden weder gelesen noch angezeigt.',
      },
      eventosDisco: {
        titulo: 'Laufwerkereignisse',
        intro:
          'Einträge des Windows-Systemprotokolls zu den Laufwerken aus den letzten {dias} Tagen. Nur Lesezugriff.',
        actualizar: 'Ereignisse aktualisieren',
        copiar: 'Ereignisse kopieren',
        copiado: 'Ereignisse kopiert',
        vacio: 'In den letzten {dias} Tagen gab es keine Laufwerkereignisse.',
        sinDisco: 'Laufwerk nicht angegeben',
        disco: 'Laufwerk {n}',
        unidad: 'Laufwerk {u}',
        gravedad: {
          info: 'Information',
          aviso: 'Warnung',
          critico: 'Kritisch',
        },
        explicaciones: {
          disco_7: 'Das Laufwerk hat einen fehlerhaften Block.',
          disco_11: 'Der Controller hat einen Fehler am Laufwerk erkannt.',
          disco_51: 'Bei einem Auslagerungsvorgang ist am Laufwerk ein Fehler aufgetreten.',
          disco_52: 'Das Laufwerk sagt voraus, dass es ausfallen wird.',
          disco_55: 'Im Dateisystem eines Laufwerks wurde eine Beschädigung erkannt.',
          disco_129:
            'Windows musste den Laufwerkcontroller zurücksetzen, weil er nicht antwortete.',
          disco_98: 'Windows hat das Volume geprüft und es ist in Ordnung.',
          disco_140:
            'Das System konnte keine Daten in das Transaktionsprotokoll des Volumes schreiben; es kann zu Beschädigungen kommen.',
          disco_153: 'Ein Laufwerkvorgang ist fehlgeschlagen und wurde wiederholt.',
          disco_157: 'Das Laufwerk wurde unerwartet getrennt.',
        },
        tope: 'Es werden höchstens {n} Ereignisse angezeigt.',
        cabeceraCopia: 'Laufwerkereignisse (letzte {dias} Tage)',
      },
      equipo: {
        titulo: 'Mein Computer',
        copiarResumen: 'Zusammenfassung kopieren',
        resumenCopiado: 'Zusammenfassung kopiert',
        privacidad: 'Die Zusammenfassung enthält keine Seriennummern oder eindeutigen Kennungen.',
        desconocido: 'unbekannt',
        sinGpu: 'Keine erkannt',
        so: 'Betriebssystem',
        cpu: 'Prozessor',
        ram: 'Arbeitsspeicher (RAM)',
        gpu: 'Grafikkarte',
        placa: 'Hauptplatine',
        disco: 'Laufwerk {u}',
        compilacion: 'Build {n}',
        nucleosHilos: '{n} Kerne, {h} Threads',
        ramDetalle: '{total} gesamt, {libre} frei',
        vram: '{v} VRAM',
        discoDetalle: '{libre} frei von {total}',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Computerübersicht · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Computerübersicht · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: 'Tabellenkalkulation',
        word: 'Textdokument',
        powerpoint: 'Präsentation',
        pdf: 'PDF-Dokument',
        imagen: 'Bild',
        audio: 'Audio',
        video: 'Video',
        comprimido: 'Komprimierte Datei',
        codigo: 'Code',
        texto: 'Text',
        ejecutable: 'Programm oder Skript',
        basedatos: 'Datenbank',
        carpeta: 'Ordner',
        otro: 'Datei',
      },
      cambiar: 'Andere Datei wählen',
      sueltaOtro: 'Oder legen Sie hier eine andere Datei oder einen anderen Ordner ab.',
      zona: 'Legen Sie hier eine Datei oder einen Ordner ab, um die Informationen zu sehen. Es wird nur gelesen: Nichts wird geändert.',
      soltarEnVentana: 'Zum Anzeigen der Informationen ablegen',
      ruta: 'Pfad',
      mime: 'MIME-Typ',
      creado: 'Erstellt',
      accedido: 'Letzter Zugriff',
      atributos: 'Attribute',
      soloLectura: 'Schreibgeschützt',
      oculto: 'Versteckt',
      ninguno: 'Keine',
      dimensiones: 'Abmessungen',
      sensible: 'Sensible Datei: Ihre Daten werden angezeigt, nie ihr Inhalt.',
      esArchivo: 'Datei',
      esCarpeta: 'Ordner',
      tamanoTotal: 'Gesamtgröße',
      archivos: 'Dateien',
      carpetas: 'Unterordner',
      analizando: 'Ordner wird analysiert…',
      cancelar: 'Abbrechen',
      cancelado: 'Analyse abgebrochen.',
      abrirDisco: 'In der Speicherbelegung öffnen',
      incompleto:
        'Einige Elemente wurden nicht gezählt: Verknüpfungen, verweigerte Zugriffe oder zu große Ordner.',
      raizUnidadTitulo: 'Gesamtes Laufwerk analysieren?',
      raizUnidadTexto:
        'Sie sind dabei, {ruta}, ein ganzes Laufwerk, zu analysieren. Das kann lange dauern und liest den gesamten Inhalt. Fortfahren?',
      raizUnidadAnalizar: 'Analysieren',
    },
    chmod: {
      permisos: 'Berechtigungen',
      propietario: 'Besitzer',
      grupo: 'Gruppe',
      otros: 'Andere',
      leer: 'Lesen (r)',
      escribir: 'Schreiben (w)',
      ejecutar: 'Ausführen (x)',
      especiales: 'Spezialbits',
      setuid: 'setuid: läuft mit den Rechten des Besitzers',
      setgid:
        'setgid: läuft mit den Rechten der Gruppe; bei einem Ordner erben neu darin angelegte Elemente die Gruppe',
      sticky: 'sticky: nur der Besitzer darf im Ordner löschen',
      habituales: 'Gängige Werte',
      octal: 'Oktal',
      simbolico: 'Symbolisch',
      octalInvalido: 'Geben Sie 3 oder 4 Ziffern von 0 bis 7 ein (zum Beispiel 755).',
      simbolicoInvalido: 'Geben Sie 9 Zeichen wie rwxr-xr-x ein.',
      ejemplo: 'Beispiel',
      archivo: 'Dateiname',
      archivoPorDefecto: 'datei',
      nota: 'Unter Windows ohne Bedeutung; gedacht für Linux- und macOS-Server.',
      avisoOtros:
        'Jeder Benutzer des Servers könnte die Datei ändern: Vermeiden Sie Schreibrechte für „Andere“.',
    },
    lista: {
      ...p8De.lista,
      terminalRemota: terminalRemotaDe.lista,
      grabadorTerminal: r21De.terminal.lista,
      grabadorVoz: r21De.voz.lista,
      agenda: agendaDe.lista.agenda,
      reloj: agendaDe.lista.reloj,
      editorPdf: editoresDe.lista,
      utilidadesTerminal: piezasTerminalDe.lista,
      github: r19De.githubFicha,
      editarIa: r19De.editarIaFicha,
      crearImagenes: r19De.crearImagenesFicha,
      revisarProyecto: r19De.revisarFicha,
      saludDiscos: {
        nombre: 'Laufwerkszustand',
        descripcion: 'Zustand jedes Laufwerks, seine Ereignisse und wie das Urteil zustande kommt.',
      },
      analizadorUrl: {
        nombre: 'URL-Analyse',
        descripcion:
          'Zerlegen Sie eine URL, bearbeiten Sie ihre Parameter und erkennen Sie Tracking und verdächtige Links, ohne diesen Rechner zu verlassen.',
      },
      areaJuego: {
        nombre: 'Code-Spielwiese',
        descripcion: p11eDe.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Sprache zu Text',
        descripcion:
          'Ein Audio oder Ihre Stimme mit whisper.cpp transkribieren, ohne etwas aus diesem Rechner zu senden.',
      },
      textoAVoz: {
        nombre: 'Text zu Sprache',
        descripcion:
          'Einen Text mit natürlichen neuronalen Stimmen anhören, die mit sherpa-onnx auf diesem Rechner laufen.',
      },
      imagenATexto: {
        nombre: 'Bild zu Text (OCR)',
        descripcion:
          'Text aus einem Bild oder Screenshot mit Tesseract lesen, ohne etwas aus diesem Rechner zu senden.',
      },
      descomprimir: {
        nombre: 'Entpacken',
        descripcion:
          'Ein Archiv (ZIP, 7z, RAR, tar.gz …) öffnen, den Inhalt ansehen und mit Schutz vor bösartigen Archiven entpacken.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Linux-Distributionen und ein Terminal darin.',
      },
      portapapeles: r21De.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Testmaschine',
        descripcion:
          'Etwas in einer Wegwerf-Maschine ausprobieren, die beim Schließen gelöscht wird. Unter Windows mit Windows Sandbox, unter Linux mit QEMU, unter macOS mit UTM oder QEMU.',
      },
      edicionWindows: {
        nombre: 'Home zu Pro',
        descripcion: 'Windows-Edition und offizielle Anleitung für den Wechsel zu Pro.',
      },
      ohMyPosh: {
        nombre: 'Terminal anpassen',
        descripcion:
          'Nerd Font, Oh-My-Posh-Design und Aussehen von Windows Terminal; Anleitung für Linux und macOS.',
      },
      chmod: {
        nombre: 'chmod-Berechtigungen',
        descripcion: 'Kontrollkästchen, oktal und symbolisch, für Linux- und macOS-Server.',
      },
      inspectorHttp: {
        nombre: 'Webhook-Inspektor',
        descripcion:
          'HTTP-Anfragen und Webhooks an einer lokalen Adresse empfangen und untersuchen.',
      },
      clienteHttp: {
        nombre: 'HTTP-Client',
        descripcion: 'APIs ausprobieren: Anfragen, Umgebungen, Sammlungen und Verlauf.',
      },
      captura: {
        nombre: 'Bildschirmaufnahme',
        descripcion:
          'Bereich, Fenster oder Bildschirm mit Schnelleditor erfassen oder als Video aufnehmen.',
      },
      guiaTuneles: {
        nombre: 'Tunnel-Leitfaden',
        descripcion: 'Cloudflare und ngrok Schritt für Schritt, mit Befehlen zum Kopieren.',
      },
      guiaHttp: {
        nombre: 'HTTP-Leitfaden',
        descripcion: 'Statuscodes und Methoden, mit Suche und Beispielen.',
      },
      guiaGit: {
        nombre: 'Git-und-GitHub-Leitfaden',
        descripcion: 'Befehle und Arbeitsabläufe, mit einem Labor zum sicheren Üben.',
      },
      limpiezaDisco: {
        nombre: 'Datenträgerbereinigung',
        descripcion:
          'Temporäre Dateien und neu erzeugbare Caches analysieren und löschen, mit Vorschau und Bestätigung.',
      },
      editor: {
        nombre: 'Code-Editor',
        descripcion:
          'Textdateien mit Hervorhebung, Sicherungskopie und bestätigtem Speichern bearbeiten.',
      },
      compartir: {
        nombre: 'Ordner oder Datei freigeben',
        descripcion:
          'Einen Ordner oder eine Datei mit einem temporären, schreibgeschützten Link im Internet veröffentlichen.',
      },
      miRed: {
        nombre: 'Mein Netzwerk',
        descripcion:
          'Ordner, die dieser Computer freigibt, Geräte im lokalen Netzwerk und Geschwindigkeitstest. Ohne Fernsteuerung.',
      },
      usoDisco: {
        nombre: 'Speicherbelegung',
        descripcion:
          'Was auf einem Laufwerk oder in einem Ordner Platz belegt: Baum, größte Dateien und Ordner, nach Erweiterung.',
      },
      diffCarpetas: {
        nombre: 'Ordnervergleich',
        descripcion:
          'Vergleicht zwei Ordner: nur in einem, nur im anderen und unterschiedlich, mit dem Diff jeder Datei.',
      },
      contrasenas: {
        descripcion:
          'Sichere Passwörter erzeugen und die Stärke eines Passworts messen, ohne dass etwas den Computer verlässt.',
      },
      nit: {
        nombre: 'NIT-Prüfziffer',
        descripcion:
          'Die Prüfziffer einer kolumbianischen NIT (DIAN) berechnen und die vollständige NIT kopieren.',
      },
      listaComas: {
        nombre: 'Liste ↔ Kommas',
        descripcion:
          'Eine Liste (eine pro Zeile, wie eine Excel-Spalte) in kommagetrennte Werte für SQL umwandeln und umgekehrt.',
      },
    },
    secciones: {
      codigo: 'Code',
      red: 'Netzwerk',
      seguridad: 'Sicherheit',
      archivos: 'Dateien und Medien',
      sistema: 'System',
    },
    tarjetas: {
      ...p8De.tarjetas,
      clienteHttp: {
        nombre: 'HTTP-Client',
        descripcion:
          'APIs testen und Webhooks empfangen: Anfragen, Sammlungen, Verlauf und Inspektor.',
      },
      comparar: {
        nombre: 'Vergleichen',
        descripcion: 'Texte und Ordner: die Unterschiede nebeneinander.',
      },
      qr: {
        nombre: 'QR',
        descripcion: 'Aus einem Text oder Link, oder damit andere Ihrem WLAN beitreten können.',
      },
      guias: {
        nombre: 'Leitfäden',
        descripcion: 'HTTP, Tunnel und Git, mit Beispielen und Befehlen zum Kopieren.',
      },
    },
    pestanas: {
      ...p8De.pestanas,
      diff: 'Texte',
      diffCarpetas: 'Ordner',
      qr: 'QR',
      qrWifi: 'WLAN',
      clienteHttp: 'Client',
      inspectorHttp: 'Webhook-Inspektor',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Tunnel',
      guiaGit: 'Git',
      optimizarWindows: 'Einstellungen',
      inicioWindows: 'Autostart-Programme',
      appsWindows: 'Windows-Apps',
      servidoresDns: 'DNS-Server',
    },
    grabar: {
      ayuda:
        'WolfCore Dev hat keinen eigenen Rekorder: Es öffnet den, den Ihr System bereits mitbringt. Das Video wird dort gespeichert, wo dieses Programm es ablegt.',
      abrir: 'Rekorder öffnen',
      abierta: 'Snipping Tool geöffnet. Wählen Sie den Bildschirmbereich und drücken Sie Start.',
      noSePudo:
        'Snipping Tool konnte von hier aus nicht geöffnet werden. Verwenden Sie eines der Tastenkürzel im Leitfaden.',
      guiaTitulo: 'So zeichnen Sie auf Ihrem System auf',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Drücken Sie Win + Umschalt + R, um mit dem Snipping Tool aufzuzeichnen.',
            'Wenn Ihr Snipping Tool nicht aktuell ist, drücken Sie Win + Alt + R, um mit der Xbox Game Bar aufzuzeichnen.',
            'Beenden Sie die Aufnahme mit der Schaltfläche in der Leiste, die oben erscheint.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Drücken Sie Cmd + Umschalt + 5, um die Aufnahmeleiste zu öffnen.',
            'Wählen Sie, ob der gesamte Bildschirm oder ein Ausschnitt aufgezeichnet werden soll.',
            'Klicken Sie auf Aufnehmen und zum Beenden auf die Stopp-Schaltfläche in der Menüleiste.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'Jeder Desktop bringt einen Rekorder mit: in GNOME Strg + Alt + Umschalt + R, in KDE Spectacle.',
            'Falls Sie keinen haben, installieren Sie OBS Studio oder SimpleScreenRecorder über Ihre Paketverwaltung.',
          ],
        },
      },
    },
    errores: {
      regex: (detalle) => (detalle ? `Ungültiger Ausdruck: ${detalle}` : 'Ungültiger Ausdruck.'),
      regexDetalle: {
        corchete: 'eine eckige Klammer „[“ wird nicht geschlossen.',
        parentesis: 'eine runde Klammer „(“ wird nicht geschlossen.',
        parentesisSobra: 'eine schließende runde Klammer „)“ hat keine öffnende.',
        nadaQueRepetir: 'ein Quantifizierer („*“, „+“, „?“ oder „{}“) hat nichts zu wiederholen.',
        barraAlFinal: 'das Muster darf nicht mit einem Backslash enden.',
        rangoInvertido: 'ein Bereich in einer Zeichenklasse ist umgekehrt (zum Beispiel „z-a“).',
        cuantificador:
          'der Quantifizierer „{}“ ist unvollständig oder seine Zahlen sind vertauscht.',
        grupo: 'der Name oder die Form einer Gruppe ist ungültig.',
        escape: 'eine Backslash-Escape-Sequenz ist ungültig.',
      },
    },
    busqueda: {
      excluir: 'Außerdem überspringen (durch Kommas getrennt)',
      incluirPesadas: 'Große Ordner einbeziehen (node_modules, vendor, .git…)',
      contexto: 'Kontextzeilen',
      grupoNombres: (n) => `Nach Name (${n})`,
      grupoContenido: (n) => `Nach Inhalt (${n})`,
      carpeta: 'Ordner',
      listaAria: 'Suchergebnisse',
      atajos:
        '↑ ↓ zum Bewegen, Enter zum Öffnen im Editor, Esc zum Abbrechen oder um zum Text zurückzukehren.',
      sensible: (n) => `Sensible Datei: Treffer in Zeile ${n} (ihr Inhalt wird nicht angezeigt).`,
      mostrarMas: (n) => `${n} weitere anzeigen`,
      linea: (n) => `Zeile ${n}`,
      sinGrupo: 'Keine Ergebnisse in dieser Gruppe.',
      topeBytes: 'Die Lesegrenze wurde erreicht: Engen Sie die Suche ein.',
    },
    compartir: {
      instaladores:
        'Programme und Installer (.exe, .msi) werden auch über 8 MB geteilt, wenn sie nach ihrem Inhalt wirklich welche sind.',
      navegadorBloquea:
        'Chrome, Edge und SmartScreen können beim Herunterladen von Programmen (.exe, .msi) von unbekannten Adressen warnen oder blockieren: Das ist ein Schutz im Browser des Herunterladenden, kein Fehler. Diese Person kann „Behalten“ wählen, oder Sie senden das Programm in einer .zip-Datei.',
      clave: {
        pedir: 'Zusätzlich zum Link Benutzername und Passwort verlangen',
        usuario: 'Benutzername',
        clave: 'Passwort',
        generar: 'Neues erzeugen',
        copiar: 'Passwort kopieren',
        ayuda:
          'Wer den Link öffnet, sieht ein Browserfenster, das diese Daten abfragt. Sie werden verschlüsselt über den Tunnel (HTTPS) übertragen, und WolfCore Dev schreibt sie nie ins Protokoll. Geben Sie sie über einen anderen Kanal weiter, nicht zusammen mit dem Link.',
      },
      explicacionResumen:
        'Veröffentlicht einen Ordner oder eine Datei im Internet, schreibgeschützt und mit temporärem Link',
      explicacion:
        'Veröffentlicht einen Ordner oder eine Datei dieses Computers mit einem temporären Link im Internet. Der Zugriff ist schreibgeschützt: Wer den Link hat, kann ansehen und herunterladen, aber nichts hochladen oder ändern. Der Link enthält einen geheimen Code, läuft zur gewählten Zeit ab und wird beim Beenden von WolfCore Dev geschlossen. .env-Dateien, Schlüssel, der Ordner .git und Sites mit echten Daten werden nie freigegeben.',
      eleccion: 'Was freigegeben werden soll',
      elegirCarpeta: 'Ordner wählen…',
      elegirArchivo: 'Datei wählen…',
      elegido: 'Gewählt',
      duracion: 'Freigabe beenden nach',
      duraciones: {
        m15: '15 Minuten',
        h1: '1 Stunde',
        h4: '4 Stunden',
        h24: '24 Stunden',
        d7: '7 Tage',
      },
      recibir: {
        subcarpeta:
          'Gespeichert wird in einem neuen, leeren Unterordner („Recibidos“ mit Datum und Uhrzeit) darin, nie neben dem, was er schon enthält.',
        neutralizado: 'In .txt umbenannt',
        neutralizadoAyuda:
          'Windows würde die Datei schon beim Anzeigen des Ordners öffnen oder auswerten (Verknüpfungen, desktop.ini…): .txt wurde angehängt, damit nichts passiert.',
        sinEspacio:
          'Ein Upload wurde abgelehnt, weil auf dem Datenträger nicht genug Platz frei ist (1 GB oder 5 % bleiben immer frei).',
        avisoTunel:
          'Der Tunnel kann jeden Upload begrenzen: Mit Cloudflare schnell können Dateien über etwa 100 MB scheitern, auch wenn die Grenze höher ist.',
        resumen:
          'Veröffentlicht einen Ordner oder eine Datei mit temporärem Link oder empfängt Dateien von anderen',
        explicacion:
          'Mit „Dateien empfangen“ öffnet der Link stattdessen eine Upload-Seite: Wer ihn hat, kann Ihnen Dateien in den gewählten Ordner senden, bis zu den festgelegten Grenzen. Namen werden bereinigt, nichts wird überschrieben, jede Datei wird als aus dem Internet stammend markiert (Windows behandelt sie so vorsichtig wie einen Download) und ausführbare Typen werden gekennzeichnet. Auch der Empfang läuft ab und endet beim Beenden von WolfCore Dev.',
        duracion: 'Empfang beenden in',
        dejar: 'Empfang beenden',
        cierreAyuda:
          'Er schließt sich von selbst bei Ablauf oder wenn die Gesamtgrenze voll ist. Ist noch Platz, passt aber die nächste Datei nicht, bleibt er offen, bis er abläuft oder Sie ihn schließen.',
        sinMarca: 'Ohne Internet-Markierung',
        activar: 'Dateien empfangen statt freigeben',
        aviso:
          'Wer den Link hat, kann Dateien in den gewählten Ordner hochladen, bis zu den festgelegten Grenzen. Was ankommt, kann Schadsoftware enthalten: Öffnen Sie nichts Unerwartetes, vor allem nichts, was als ausführbar markiert ist.',
        destino: 'Zielordner',
        elegirDestino: 'Zielordner wählen…',
        topeArchivo: 'Grenze pro Datei (MB)',
        topeTotal: 'Gesamtgrenze (MB)',
        topesAyuda:
          'Bei Erreichen der Gesamtgrenze oder der Ablaufzeit schließt sich der Empfang von selbst. Namen werden bereinigt und nichts wird überschrieben: Existiert ein Name, wird (1), (2)… angehängt.',
        topeInvalido: 'Die Grenze pro Datei darf nicht größer als die Gesamtgrenze sein.',
        iniciar: 'Empfangen…',
        vacioTitulo: 'Es werden keine Dateien empfangen',
        vacioTexto:
          'Wählen Sie den Ordner, in dem Gesendetes gespeichert wird. Nichts wird geöffnet, bevor Sie bestätigen.',
        confirmarTitulo: 'Dateien aus dem Internet empfangen',
        confirmarPregunta: 'Eine Upload-Seite im Internet öffnen?',
        confirmarAviso: (dur: string, total: string) =>
          `${dur} lang ab Bereitstellung des Links kann jeder mit dem Link bis zu ${total} in diesen Ordner hochladen.`,
        confirmarBoton: 'Upload-Seite öffnen',
        activa: 'Dateien werden empfangen',
        contador: (archivos: number, recibido: string, total: string) =>
          `Dateien: ${archivos} · ${recibido} von ${total}`,
        porArchivo: (max: string) => `bis zu ${max} pro Datei`,
        abrirCarpeta: 'Ordner öffnen',
        recibidos: 'Empfangene Dateien',
        vacioRecibidos: 'Noch ist nichts angekommen.',
        ejecutable: 'Ausführbar',
        ejecutableAyuda:
          'Als ausführbar markierte Dateien können beim Öffnen Code ausführen: Öffnen Sie sie nur, wenn Sie sie erwartet haben und dem Absender vertrauen.',
        col: { hora: 'Uhrzeit', nombre: 'Name', tamano: 'Größe' },
        finTope: 'Die Grenze wurde erreicht: Upload-Seite und Tunnel wurden geschlossen.',
        venceFecha: (cuando: string, restan: string) => `Läuft ab am ${cuando} (${restan})`,
      },
      tunel: 'Tunnel',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (schnell, ohne Konto)',
        ngrok: 'ngrok (mit Ihrem Token)',
      },
      ngrokSinToken:
        'ngrok benötigt Ihren Token: Speichern Sie ihn in den Tunnel-Optionen einer Site.',
      compartir: 'Freigeben…',
      modo: {
        enlace: 'Link (Tunnel)',
        ftp: 'Lokales Netz per FTP',
        activo: 'Aktiv',
        irFtp: 'Im lokalen Netz per FTP freigeben',
      },
      ftp: {
        avisoTitulo: 'FTP ist unverschlüsselt',
        aviso:
          'Benutzername, Passwort und Dateien gehen unverschlüsselt durchs Netz: Jeder darin könnte sie sehen. Verwenden Sie es nur in vertrauenswürdigen Netzen (Zuhause oder Büro). Für das Internet oder öffentliche Netze verwenden Sie den Link mit Tunnel.',
        explicacion:
          'Öffnet einen FTP-Server nur während der Freigabe, mit neuem Benutzernamen und Passwort für dieses Mal. Computer in Ihrem lokalen Netz verbinden sich mit einem FTP-Client (FileZilla, WinSCP oder Datei-Explorer).',
        soloLectura:
          'Standardmäßig schreibgeschützt: Ansehen und Herunterladen ist möglich, Ändern oder Löschen nicht.',
        permitirSubir: 'Hochladen erlauben',
        permitirSubirAyuda:
          'Hochgeladenes landet in einem neuen Unterordner „Recibidos …“ im freigegebenen Ordner: mit sicheren Namen, ohne etwas zu überschreiben, als von einem anderen Computer stammend markiert und innerhalb dieser Grenzen. Nichts wird gelöscht oder umbenannt.',
        subirSoloCarpeta: 'Um Hochladen zu erlauben, geben Sie einen Ordner frei.',
        iniciar: 'Per FTP freigeben…',
        abriendo: 'FTP wird geöffnet…',
        activa: 'Im lokalen Netz per FTP freigegeben',
        direccion: 'Adresse',
        copiarDireccion: 'FTP-Adresse kopieren',
        usuario: 'Benutzer',
        clave: 'Passwort',
        mostrarClave: 'Anzeigen',
        ocultarClave: 'Ausblenden',
        qr: 'QR-Code der FTP-Adresse',
        qrAviso: 'Enthält nur die Adresse: Das Passwort wird beim Verbinden eingegeben.',
        ayudaCliente:
          'Öffnen Sie die Adresse auf dem anderen Computer im Datei-Explorer oder in einem FTP-Client (passiver Modus) und geben Sie Benutzer und Passwort ein. Fragt Windows nach der Firewall, erlauben Sie nur private Netzwerke.',
        subidaEn: (carpeta: string) => `Hochladen ist in den Ordner „${carpeta}“ möglich.`,
        confirmarTitulo: 'Im lokalen Netz per FTP freigeben?',
        confirmarPregunta: 'Computer in Ihrem lokalen Netz können dies ansehen und herunterladen:',
        confirmarAviso: (duracion: string) =>
          `Wer Benutzer und Passwort hat, kann sich ${duracion} lang verbinden. FTP ist unverschlüsselt: nur in einem vertrauenswürdigen Netz verwenden. Sie können die Freigabe vorher beenden.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Wer Benutzer und Passwort hat, kann sich ${duracion} lang verbinden und bis zu ${total} hochladen. FTP ist unverschlüsselt: nur in einem vertrauenswürdigen Netz verwenden. Sie können die Freigabe vorher beenden.`,
        confirmarBoton: 'Per FTP freigeben',
        fin: {
          vencio: 'FTP geschlossen: Die Zeit ist abgelaufen.',
          tope: 'FTP geschlossen: Die Empfangsgrenze wurde erreicht.',
        },
        finRed:
          'Der FTP wurde geschlossen: Der Computer hat das Netzwerk gewechselt (andere lokale IP) und die Adresse war nicht mehr gültig. Teilen Sie erneut, um die neue zu erhalten.',
        entradaBloqueada: 'Adresse nach zu vielen Versuchen 15 Min. gesperrt',
        intrusoPasv: 'Ein anderer Computer wollte den Datenkanal nutzen (getrennt)',
        posibleIncompleto:
          'FTP meldet die Gesamtgröße nicht: Ist der andere Computer mittendrin abgebrochen, kann die Datei unvollständig sein. Vergleichen Sie die Größe mit dem Original.',
        registroAyuda:
          'Anmeldungen, Downloads und Uploads der Computer in Ihrem Netz (nie das Passwort).',
        registroVacio: 'Noch hat sich niemand verbunden.',
        entrada: 'Anmeldung',
        entradaFallida: 'Anmeldung abgelehnt',
        vacio: {
          titulo: 'Nichts per FTP freigegeben',
          texto:
            'Wählen Sie einen Ordner oder eine Datei, um sie mit Computern in Ihrem lokalen Netz zu teilen.',
        },
      },
      sinFtp:
        'FTP wird nicht über einen Tunnel freigegeben: Es ist unverschlüsselt und der Tunnel überträgt nur HTTP.',
      vacio: {
        titulo: 'Nichts ist freigegeben',
        texto:
          'Wählen Sie einen Ordner oder eine Datei, um einen temporären öffentlichen Link zu erhalten. Nichts wird veröffentlicht, bevor Sie es bestätigen.',
      },
      grandes:
        'Textdateien oder Dateien unbekannten Typs über 8 MB werden nicht freigegeben, weil sie nicht vollständig geprüft werden können; Bilder, Audio, Video und Pakete (zip, 7z, gz, pdf) schon. Sie erscheinen in der Liste markiert.',
      comprimidos:
        'Eine komprimierte Datei (.zip, .7z, .gz) wird unverändert freigegeben, ohne hineinzusehen: Enthält sie eine .env-Datei oder Schlüssel, werden diese veröffentlicht.',
      confirmar: {
        titulo: 'Im Internet freigeben',
        pregunta: 'Dies im Internet veröffentlichen?',
        rutaReal: 'Echter Pfad (Verknüpfungen aufgelöst)',
        ruta: 'Exakter Pfad',
        aviso: (dur) =>
          `Es ist ab dem Moment, in dem der Link bereit ist, ${dur} lang öffentlich im Internet. Jeder mit dem Link kann das Freigegebene ansehen und herunterladen.`,
        boton: 'Im Internet freigeben',
      },
      abriendo: 'Tunnel wird geöffnet…',
      activa: 'Freigabe aktiv',
      enlace: 'Öffentlicher Link',
      copiar: 'Link kopieren',
      qr: 'QR-Code des Links',
      vence: (hasta, restan) => `Läuft ab um ${hasta} (${restan})`,
      restan: (min) => (min <= 1 ? 'weniger als 1 Minute' : `${min} Min.`),
      dejar: 'Freigabe beenden',
      fin: {
        vencio: 'Die Zeit ist abgelaufen: Server und Tunnel wurden geschlossen.',
        tunel: 'Der Tunnel wurde geschlossen und die Freigabe beendet.',
      },
      registro: {
        titulo: 'Zugriffe',
        ayuda: 'Die letzten 200, nur im Speicher. Der geheime Code des Links wird nie angezeigt.',
        vacioTitulo: 'Noch keine Zugriffe',
        vacioTexto: 'Jedes Mal, wenn jemand den Link öffnet, erscheint es hier.',
        col: {
          hora: 'Uhrzeit',
          ip: 'IP',
          ruta: 'Pfad',
          codigo: 'Code',
        },
        sinPermiso: '(ohne den richtigen Code)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'Ihre Verbindung',
        ayuda:
          'Wie dieser Computer ins Netzwerk gelangt. Wird auf diesem Computer gelesen, ohne etwas ins Netzwerk zu senden.',
        leyendo: 'Verbindung wird gelesen…',
        sinConexion: 'Keine Verbindung: Kein Adapter erreicht das Netzwerk.',
        tipos: {
          wifi: 'WLAN',
          ethernet: 'Ethernet',
          vpn: 'VPN oder Tunnel',
          otro: 'Andere Verbindung',
        },
        enUso: 'In Verwendung',
        copiarIp: 'IP kopieren',
        velocidad: 'Verbindungsgeschwindigkeit',
        redWifi: 'WLAN-Netzwerk',
        red: 'Netzwerk',
        mascara: 'Subnetzmaske',
        ipv6Local: 'Verbindungslokale IPv6',
        puerta: 'Standardgateway',
        dns: 'DNS-Server',
        asignacion: 'Zuweisung',
        dhcp: 'Automatisch (DHCP)',
        fija: 'Statisch (manuell)',
        vence: (fecha: string) => `Lease bis ${fecha}`,
        perfil: 'Netzwerkprofil',
        masDetalles: 'Weitere Details',
        adaptador: 'Adapter',
        mac: 'MAC-Adresse',
        servidorDhcp: 'DHCP-Server',
        obtenida: 'Lease erhalten',
        otras: (cantidad: number) => `Weitere aktive Verbindungen (${cantidad})`,
        sinSalida: 'Kein Weg ins Netzwerk über diesen Adapter',
        ipPublica: 'Öffentliche IP',
        verIpPublica: 'Öffentliche IP anzeigen',
        ayudaIpPublica:
          'Beim Klicken wird ein externer Dienst (api.ipify.org) gefragt, mit welcher IP Sie im Internet erscheinen. Sie wird nicht gespeichert.',
      },
      explicacionResumen:
        'Sehen Sie Ihr Netzwerk, ohne einen Computer zu steuern: nur lesen und abfragen',
      explicacion:
        'Sehen Sie Ihr Netzwerk, ohne ein Gerät zu steuern: die Ordner, die dieser Computer freigibt, die Geräte im lokalen Netzwerk und einen Geschwindigkeitstest. Es wird nur gelesen und abgefragt: Es gibt keine Fernsteuerung, keinen Remotedesktop und keine Ausführung auf anderen Geräten.',
      carpetas: {
        titulo: 'Freigegebene Ordner dieses Computers',
        ayuda:
          'Was andere Geräte im Netzwerk auf diesem Computer öffnen können. Die administrativen Freigaben von Windows (C$, ADMIN$, IPC$) sind ausgeblendet und können von hier aus nicht entfernt werden.',
        mostrarAdministrativas: 'Administrative Freigaben anzeigen',
        administrativa: 'Administrativ',
        col: {
          nombre: 'Name',
          ruta: 'Ordner',
          descripcion: 'Beschreibung',
          usuarios: 'Verbindungen',
          acciones: 'Aktionen',
        },
        dejar: 'Freigabe beenden',
        vacioTitulo: 'Keine Ordner freigegeben',
        vacioTexto: 'Kein Ordner dieses Computers ist im Netzwerk freigegeben.',
        confirmar: {
          titulo: 'Freigabe eines Ordners beenden',
          pregunta: (nombre: string) => `Freigabe von „${nombre}“ beenden?`,
          efecto:
            'Andere Geräte sehen diesen Ordner dann nicht mehr. Seine Dateien werden weder gelöscht noch verschoben.',
          uac: 'Dafür sind Administratorrechte erforderlich: Windows zeigt eine Benutzerkontensteuerung (UAC) an, die Sie bestätigen müssen. Wenn Sie sie abbrechen oder nicht rechtzeitig antworten, wird nichts geändert.',
          entiendo:
            'Ich verstehe, dass Administratorrechte angefordert werden und der Ordner nicht mehr freigegeben sein wird.',
          boton: 'Fortfahren',
        },
        resultado: {
          quitada: (nombre: string) => `„${nombre}“ ist nicht mehr freigegeben.`,
          cancelado: 'Die Windows-Abfrage wurde abgebrochen: Es wurde nichts geändert.',
          tiempo:
            'Die Zeit zum Bestätigen der Windows-Abfrage ist abgelaufen: Es wurde nichts geändert.',
        },
      },
      equipos: {
        copiarIp: 'IP kopieren',
        origen: {
          dns: 'Name per Reverse-DNS',
          netbios: 'Name per NetBIOS',
          mdns: 'Name per mDNS',
          este_equipo: 'Name dieses Rechners',
        },
        estado: {
          enLinea: 'Online',
          soloArp: 'In der ARP-Tabelle gesehen',
          esteEquipo: 'Dieser Rechner',
          puerta: 'Gateway',
          desconocido: 'Unbekannt',
          suyo: 'Ihres',
          ayudaSoloArp:
            'Dieser Rechner hat kürzlich mit ihm kommuniziert, aber er hat nicht auf den Ping geantwortet: Er ist vielleicht aus oder antwortet nicht.',
        },
        titulo: 'Geräte im lokalen Netzwerk',
        ayuda:
          'Das Lesen nutzt die ARP-Tabelle dieses Computers (die Geräte, mit denen er bereits kommuniziert hat): Es geschieht sofort und sendet nichts ins Netzwerk.',
        leer: 'Netzwerk lesen',
        redActiva: 'Aktives Netzwerk',
        perfil: {
          privado: 'privates Netzwerk',
          publico: 'öffentliches Netzwerk',
          dominio: 'Domänennetzwerk',
          desconocido: 'unbekanntes Profil',
        },
        publica:
          'In öffentlichen Netzwerken werden keine anderen Geräte erkundet. So stellen Sie das Netzwerk in Windows auf „Privat“ um: Einstellungen › Netzwerk und Internet › Eigenschaften › Netzwerkprofil.',
        tunel:
          'Das aktive Netzwerk ist ein VPN oder ein Tunnel; daher werden keine anderen Geräte erkundet.',
        ipEsteEquipo: 'IP-Adresse dieses Geräts',
        perfilDesconocido:
          'Es konnte nicht geprüft werden, ob das Netzwerk privat oder öffentlich ist; daher werden keine anderen Geräte erkundet.',
        sinRed: 'Es gibt kein aktives privates Netzwerk zum Erkunden.',
        escanear: 'Geräte suchen',
        progreso: (hechos: number, total: number) => `${hechos} von ${total} Adressen geprüft …`,
        escaneoListo: (cantidad: number, red: string) =>
          `Suche in ${red} beendet: ${cantidad} Geräte in der Liste.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Suche abgebrochen, nachdem ${hechos} von ${total} Adressen geprüft wurden.`,
        vacioTitulo: 'Keine Geräte anzuzeigen',
        vacioTexto:
          'Klicken Sie auf „Netzwerk lesen“, um die Geräte zu sehen, die dieser Computer bereits kennt, ohne etwas ins Netzwerk zu senden. Falls Sie das schon getan haben, versuchen Sie „Geräte suchen“.',
        col: {
          estado: 'Status',
          ip: 'IP-Adresse',
          nombre: 'Name',
          mac: 'MAC',
          fabricante: 'Hersteller',
        },
        ping: 'Ping senden',
        verCarpetas: 'Ordner anzeigen',
        ayudaDesconocido:
          'Sie haben es nicht als Ihres markiert: Es könnte ein Eindringling in Ihrem Netzwerk sein.',
        esMio: 'Gehört mir',
        quitarConocido: 'Aus meinen Geräten entfernen',
        alias: 'Alias',
        aliasTitulo: 'Diesem Gerät einen Namen geben',
        aliasAyuda:
          'Ein Name, um es in der Liste wiederzuerkennen (z. B. „Anas Telefon“ oder „Wohnzimmer-TV“). Nur Sie sehen ihn, auf diesem Computer.',
        bloquear: 'Im Router blockieren',
        guiaBloqueo: {
          titulo: 'Dieses Gerät in Ihrem Router blockieren',
          intro:
            'Der zuverlässige Weg, einen Eindringling auszusperren, führt über die Oberfläche Ihres Routers, die Ihnen gehört: So bleibt er wirklich draußen, nicht nur solange Ihr Gerät eingeschaltet ist. WolfCore Dev trennt die Verbindung anderer Geräte nicht (das wäre ein Angriff); die echte Sperre übernimmt der Router.',
          pasos: [
            'Kopieren Sie die MAC-Adresse des Geräts mit der Schaltfläche unten.',
            'Öffnen Sie die Oberfläche Ihres Routers. Meist werden Benutzername und Passwort verlangt, die auf einem Aufkleber am Router stehen.',
            'Suchen Sie nach „Zugriffskontrolle“, „MAC-Filter“ oder der Liste der verbundenen Geräte.',
            'Fügen Sie diese MAC der Sperrliste hinzu oder ändern Sie das WLAN-Passwort (WPA2/WPA3), damit unbekannte Geräte nicht mehr hereinkommen.',
          ],
          abrir: 'Router öffnen',
          copiarMac: 'MAC kopieren',
          sinRouter:
            'Der Router dieses Netzwerks ist nicht in der Liste. Lesen Sie das Netzwerk erneut.',
          cerrar: 'Verstanden',
        },
        confirmar: {
          nombres:
            'Um die Namen zu ermitteln, wird nur an die gefundenen Rechner eine Namensabfrage (DNS, NetBIOS und mDNS) gesendet. Es sind höchstens 16 gleichzeitig und 40 Adressen pro Sekunde.',
          titulo: 'Geräte in Ihrem Netzwerk suchen',
          texto: (red: string, cantidad: number) =>
            `An jede der ${cantidad} Adressen von ${red} wird nacheinander und mit begrenzter Geschwindigkeit ein Ping gesendet, um Geräte zu finden.`,
          adaptador: (nombre: string) => `Netzwerkadapter: ${nombre}.`,
          limites:
            'Es wird nur Ihr aktives privates Netzwerk erkundet (höchstens 254 Adressen). Es werden keine Ports getestet und auf kein Gerät zugegriffen. Sie können jederzeit abbrechen.',
          boton: 'Geräte suchen',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${recibidos} von ${enviados} Antworten · Durchschnitt ${media} ms`,
        sinRespuesta: (enviados: number) => `0 von ${enviados} · keine Antwort`,
      },
      recursos: {
        titulo: (ip: string) => `Freigegebene Ordner von ${ip}`,
        vacio: 'Dieses Gerät gibt keine sichtbaren Ordner frei.',
        ayuda:
          'Sie werden im Datei-Explorer geöffnet. Fragt das Gerät nach Benutzername und Kennwort, fragt Windows danach, nicht diese Anwendung.',
        abrir: 'Öffnen',
        fallo: {
          denegado: 'Das Gerät zeigt seine Ordner nicht ohne Anmeldedaten an.',
          inaccesible: 'Es konnte keine Verbindung zum Gerät hergestellt werden.',
          error: 'Die Ordner dieses Geräts konnten nicht abgefragt werden.',
        },
      },
      velocidad: {
        titulo: 'Geschwindigkeitstest',
        ayuda: (mb: number) =>
          `Misst Latenz sowie Download- und Upload-Geschwindigkeit Ihrer Internetverbindung. Es werden etwa ${mb} MB Daten verbraucht.`,
        nota: 'Dieser Test misst die tatsächliche Geschwindigkeit Ihrer Verbindung in diesem Moment gegenüber Cloudflare. Sie kann niedriger sein als der bei Ihrem Anbieter gebuchte Tarif (50, 100 oder 200 Mb): WLAN, die Tageszeit und andere verbundene Geräte wirken sich aus. Zum Vergleich schließen Sie den Rechner per Kabel an.',
        medir: 'Geschwindigkeit messen',
        fases: {
          latencia: 'Latenz wird gemessen …',
          bajada: 'Download wird gemessen …',
          subida: 'Upload wird gemessen …',
        },
        latencia: 'Latenz',
        bajada: 'Download',
        subida: 'Upload',
        cancelada: 'Messung abgebrochen: Es wird angezeigt, was bis dahin gemessen wurde.',
        incompleta: 'Eine der Messungen hat ihr Zeitlimit erreicht: Dieser Wert ist ungefähr.',
        confirmar: {
          titulo: 'Geschwindigkeit messen',
          texto: (bajada: number, subida: number, total: number) =>
            `Es werden etwa ${bajada} MB heruntergeladen und etwa ${subida} MB zu Cloudflare (speed.cloudflare.com) hochgeladen: insgesamt etwa ${total} MB Daten. Hat Ihre Verbindung ein Datenlimit, beachten Sie diesen Verbrauch.`,
          privacidad:
            'Es werden keine Daten von Ihnen gesendet: Hochgeladen werden Nullen. Sie können jederzeit abbrechen.',
          boton: 'Messen',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Jeder Block ist ein Ordner oder eine Datei, seine Fläche entspricht dem belegten Platz. Klicken Sie auf einen Ordner, um ihn zu öffnen, und kehren Sie mit „Eine Ebene höher“ oder dem Pfad oben zurück. Die Farben zeigen den Dateityp.',
        subir: 'Eine Ebene höher',
        entrar: 'Diesen Ordner öffnen',
        camino: 'Aktueller Ort',
        sinBloques:
          'Hier gibt es nichts zu zeichnen: Der Ordner ist leer oder alles darin ist sehr klein.',
        tipos: 'Farben nach Dateityp',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (${delActual} des aktuellen Ordners, ${deTotal} der Gesamtmenge)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen: 'Was Platz belegt: liest nur Namen und Größen und ändert nichts',
      explicacion:
        'Zeigt, was auf einem Laufwerk oder in einem Ordner Platz belegt. Es liest nur Namen und Größen (nie Inhalte), folgt keinen Verknüpfungen oder Junctions und läuft in einem eigenen Prozess. Es löscht, verschiebt oder ändert nichts.',
      unidades: 'Laufwerke',
      unidad: (ruta, etiqueta) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre, total) => `${libre} frei von ${total}`,
      sinUnidades:
        'Die Laufwerksliste konnte nicht gelesen werden. Sie können einen Ordner wählen.',
      elegirCarpeta: 'Ordner wählen…',
      analizando: 'Wird analysiert…',
      leyendo: 'Wird gelesen',
      progreso: (archivos, carpetas, bytes) =>
        `${archivos} Dateien · ${carpetas} Ordner · ${bytes}`,
      cancelar: 'Abbrechen',
      cancelado: 'Analyse abgebrochen.',
      resumen: (total, archivos, carpetas) =>
        `${total} in ${archivos} Dateien und ${carpetas} Ordnern`,
      duracion: (segundos) => `Dauer: ${segundos} s.`,
      vistas: {
        mapa: 'Karte',
        arbol: 'Baum',
        carpetas: 'Ordner',
        archivos: 'Dateien',
        extensiones: 'Erweiterungen',
        barras: 'Balken',
      },
      arbolAyuda:
        'Nach Größe sortiert. Es werden nur Ordner und Dateien angezeigt, die mindestens 0,5 % der Gesamtgröße ausmachen; der Rest wird unter „Andere“ zusammengefasst.',
      carpetasAyuda:
        'Die 50 Ordner mit dem meisten Eigengewicht: was die Dateien wiegen, die sie direkt enthalten, ohne ihre Unterordner.',
      archivosAyuda: 'Die 50 größten Dateien.',
      extensionesAyuda:
        'Die 20 Erweiterungen, die am meisten Platz belegen; der Rest kommt unter „Andere Erweiterungen“.',
      col: {
        tipo: 'Typ',
        uso: 'Belegung',
        nombre: 'Name',
        tamano: 'Größe',
        porcentaje: 'Vom Ganzen',
        archivos: 'Dateien',
        ruta: 'Pfad',
        extension: 'Erweiterung',
      },
      otros: (n) => `Andere (${n} kleine Dateien)`,
      sinExtension: '(keine Erweiterung)',
      otrasExtensiones: 'Andere Erweiterungen',
      expandir: (nombre) => `${nombre} aufklappen`,
      contraer: (nombre) => `${nombre} zuklappen`,
      abrir: 'Im Explorer öffnen',
      copiar: 'Pfad kopieren',
      denegada: 'Konnte nicht gelesen werden',
      avisos: {
        enlaces: (n) =>
          `${n} ${n === 1 ? 'Link oder Junction wurde' : 'Links oder Junctions wurden'} nicht verfolgt und ${n === 1 ? 'zählt' : 'zählen'} als 0.`,
        denegados: (n) =>
          `${n} ${n === 1 ? 'Element konnte' : 'Elemente konnten'} nicht gelesen werden (keine Berechtigung oder während der Analyse geändert). Ohne Administratorrechte lassen sich einige Systemordner nicht lesen: Dieses Werkzeug fordert sie nicht an.`,
        enlacesDuros: (n) =>
          `${n} ${n === 1 ? 'zusätzlicher Name' : 'zusätzliche Namen'} von Dateien mit Hardlinks ${n === 1 ? 'wurde' : 'wurden'} nicht doppelt gezählt.`,
        enlacesDurosIncompleto:
          'Es gab so viele Hardlinks, dass die Registrierung voll war: Die Gesamtsumme kann manche Datei doppelt zählen.',
        truncado: 'Die maximale Tiefe wurde erreicht: Einige Ordner wurden nicht mitgezählt.',
        tamanoLogico:
          'Die Größen sind logisch (was jede Datei meldet), nicht der belegte Speicherplatz: Bei nur online verfügbaren OneDrive-Dateien, komprimierten Dateien und Sparse-Dateien kann er abweichen.',
        verEnlaces: 'Nicht verfolgte Links anzeigen',
      },
      limpieza: {
        titulo: 'Speicher freigeben',
        texto:
          'Dieses Werkzeug misst nur. Um temporäre Dateien und neu erzeugbare Caches oder ungenutzte Dienstversionen zu löschen, verwenden Sie das bereits Vorhandene:',
        temporales: 'Datenträgerbereinigung',
        versiones: 'Ungenutzte Versionen (Dienste)',
      },
      vacio: {
        titulo: 'Noch keine Analyse',
        texto:
          'Wählen Sie ein Laufwerk oder einen Ordner, um zu sehen, was Platz belegt. Es wird nichts geändert.',
      },
      sinContenido: {
        titulo: 'Nichts zu zählen',
        texto: 'Dieser Ordner enthält keine lesbaren Dateien.',
      },
      barras: {
        ayuda:
          'Jede Zeile ist ein Ordner oder eine Datei im aktuellen Ordner, nach Größe sortiert, mit Prozentanteil und Größe. Klicken Sie auf einen Ordner (mit ›), um ihn zu öffnen, und kehren Sie mit „Eine Ebene höher“ oder dem Pfad oben zurück. Der Ring fasst die Aufteilung nur zusammen.',
        resto: (n: string, total: string) => `Und ${n} kleinere Elemente (${total} insgesamt)`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Vergleicht zwei Ordner, ohne etwas an ihnen zu ändern',
      explicacion:
        'Vergleicht zwei Ordner, ohne etwas darin zu ändern: was nur in einem, nur im anderen und was unterschiedlich ist. Es folgt keinen Verknüpfungen und läuft in einem eigenen Prozess.',
      carpetaA: 'Ordner A',
      carpetaB: 'Ordner B',
      elegir: 'Ordner wählen',
      sinElegir: 'Nicht gewählt',
      comparar: 'Vergleichen',
      comparando: 'Wird verglichen…',
      cancelar: 'Abbrechen',
      cancelada: 'Vergleich abgebrochen.',
      iguales: 'Die beiden Ordner sind identisch.',
      grupoSoloA: 'Nur in A',
      grupoSoloB: 'Nur in B',
      grupoDistintos: 'Unterschiedlich',
      grupo: (nombre, n) => `${nombre} (${n})`,
      vacio: 'Keine',
      resumen: (a, b, iguales) => `A: ${a} Dateien · B: ${b} Dateien · ${iguales} identisch`,
      truncado:
        'Eine Grenze wurde erreicht (Dateien, Tiefe oder Größe): Die Liste ist nicht vollständig.',
      recortado: (mostrados, total) =>
        `Es gibt mehr Dateien als angezeigt (${mostrados} von ${total}).`,
      sinComparar: (n) =>
        `${n} große Dateien mit gleicher Größe wurden nicht inhaltlich verglichen.`,
      omitidos: (n) => `${n} Verknüpfungen, Junctions oder Sonderelemente wurden übersprungen.`,
      motivoTamano: 'andere Größe',
      motivoContenido: 'gleiche Größe, anderer Inhalt',
      tamano: (a, b) => `A: ${a} · B: ${b}`,
      elegirArchivo:
        'Wählen Sie in der Liste eine Datei „Unterschiedlich“, um ihren Unterschied zu sehen.',
      soloEnUno: (lado) => `Diese Datei existiert nur in ${lado}.`,
      cargando: 'Dateien werden gelesen…',
      binario: 'Die Dateien sind unterschiedlich, aber kein Text: Der Diff wird nicht angezeigt.',
      sensible:
        'Sensible Datei (.env, Schlüssel oder echte Daten): Sie ist unterschiedlich, aber ihr Inhalt wird nicht angezeigt. Sie können sie im Editor öffnen, der eine verstärkte Bestätigung verlangt.',
      tope: (kb) =>
        `Die Dateien sind unterschiedlich, aber größer als ${kb} KB: Der Text-Diff wird nicht angezeigt.`,
      demasiadoDistinto:
        'Die Dateien unterscheiden sich so stark, dass der zeilenweise Diff nicht angezeigt wird.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'gemischte Zeilenenden',
        ninguno: 'keine Zeilenenden',
      },
      saltosDistintos: (a, b) => `Zeilenenden: A verwendet ${a} und B verwendet ${b}.`,
      soloSaltos:
        'Der Text der Zeilen ist gleich: Nur die Zeilenenden (einschließlich des am Dateiende) oder das BOM ändern sich.',
      resumenArchivo: (agregadas, quitadas) =>
        `${agregadas} Zeilen hinzugefügt, ${quitadas} entfernt`,
      truncadoArchivo: 'Es werden nur die ersten Zeilen angezeigt.',
      lineasIguales: (n) => `… ${n} identische Zeilen …`,
      abrirA: 'A im Editor öffnen',
      abrirB: 'B im Editor öffnen',
      atajos: '↑ ↓ zum Bewegen, Enter, um den Unterschied zu sehen, Esc zum Abbrechen.',
      listaAria: (grupo) => `Dateien: ${grupo}`,
      detalleAria: 'Dateiunterschiede',
    },
    clienteHttp: {
      mas: 'Mehr',
      pestanas: {
        etiqueta: 'Bereiche des HTTP-Clients',
        peticion: 'Anfrage',
        coleccion: 'Sammlung',
        historial: 'Verlauf',
        entornos: 'Umgebungen',
      },
      entorno: 'Umgebung',
      sinEntorno: 'Keine Umgebung',
      metodo: 'Methode',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/pfad oder {{base}}/pfad',
      enviar: 'Senden',
      enviarAtajo: 'Senden (Strg+Enter)',
      cancelar: 'Abbrechen',
      nueva: 'Neu',
      guardar: 'In Sammlung speichern',
      nombre: 'Name',
      nombrePlaceholder: 'Name der Anfrage',
      guardada: 'Anfrage gespeichert',
      ayudaVariables:
        'Verwenden Sie {{variable}}, um Werte aus der gewählten Umgebung zu übernehmen.',
      secciones: {
        params: 'Parameter',
        cabeceras: 'Header',
        cuerpo: 'Body',
        auth: 'Authentifizierung',
        opciones: 'Optionen',
      },
      par: {
        clave: 'Name',
        valor: 'Wert',
        agregar: 'Zeile hinzufügen',
        quitar: 'Zeile entfernen',
        activa: 'Zeile aktiv',
        falta: 'Das Geheimnis fehlt: Geben Sie es ein, um senden zu können.',
      },
      cuerpo: {
        tipo: 'Body-Typ',
        ninguno: 'Keiner',
        json: 'JSON',
        form: 'Formular (urlencoded)',
        multipart: 'Multipart (nur Text)',
        raw: 'Rohtext',
        tipoContenido: 'Content-Type',
        texto: 'Inhalt',
        multipartAyuda: 'Nur Textfelder: Es werden keine Dateien vom Datenträger gesendet.',
      },
      auth: {
        tipo: 'Typ',
        ninguna: 'Keine',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API-Schlüssel',
        token: 'Token',
        usuario: 'Benutzer',
        clave: 'Passwort',
        nombre: 'Name des Headers oder Parameters',
        en: 'Senden in',
        cabecera: 'Header',
        query: 'Query-String',
        ayuda:
          'Der Wert wird vom System verschlüsselt gespeichert; Sammlung, Verlauf und Umgebungen behalten nur einen Verweis.',
      },
      secreto: {
        guardado: 'Gespeichert (verschlüsselt). Zum Ersetzen eintippen.',
        mostrar: 'Anzeigen',
        ocultar: 'Verbergen',
        quitar: 'Entfernen',
        valor: 'Gespeicherter Wert',
        porNombre:
          'Er wird verschlüsselt gespeichert, weil der Name nach einem Geheimnis aussieht.',
      },
      opciones: {
        plazo: 'Zeitlimit (Sekunden)',
        plazoAyuda: 'Von 1 bis 120 Sekunden.',
        ignorarCert: 'Zertifikatsfehler für diese Anfrage ignorieren',
        ignorarAviso:
          'Gefährlich: Die Verbindung wird nicht mehr überprüft. Es gilt nur für diese Anfrage und ihren Host. WolfCore-.test-Sites werden bereits mit der eigenen CA überprüft.',
        limites:
          'Antwort bis 10 MB und höchstens 10 Weiterleitungen. Keine gespeicherten Cookies und kein System-Proxy.',
      },
      respuesta: {
        enviando: 'Wird gesendet…',
        estado: 'Status',
        tiempo: 'Zeit',
        tamano: 'Größe',
        cuerpo: 'Body',
        cabeceras: 'Header',
        redirecciones: 'Weiterleitungen',
        vacioTitulo: 'Noch keine Antwort',
        vacioTexto:
          'Geben Sie eine URL ein und klicken Sie auf Senden. Die Anfrage geht von WolfCore Dev aus.',
        binario: (bytes, tipo) => `Binärdaten mit ${bytes} Bytes, Typ ${tipo || 'unbekannt'}.`,
        sinCuerpo: 'Die Antwort hat keinen Body.',
        truncada: 'Die Antwort überschritt 10 MB: Sie wurde abgeschnitten und ist unvollständig.',
        parcial: (mostrados) => `Es werden die ersten ${mostrados} Zeichen angezeigt.`,
        sinRedirecciones: 'Es gab keine Weiterleitungen.',
        salto: (n) => `Sprung ${n}`,
        urlFinal: 'Finale URL',
        certIgnorado: 'Zertifikatsfehler wurden für diese Anfrage ignoriert.',
        caWolf: 'Mit der CA von WolfCore Dev überprüft.',
        copiar: 'Body kopieren',
        copiado: 'Body kopiert',
        formato: 'Formatiertes JSON',
        crudo: 'Originaltext',
      },
      curl: {
        copiar: 'Als curl kopieren',
        incluir: 'Zugangsdaten einbeziehen',
        incluirAyuda:
          'Ohne Haken erscheinen geheime Werte als <secreto>. Mit Haken enthält der Befehl die echten Zugangsdaten.',
        copiado: 'curl-Befehl kopiert',
        importar: 'curl importieren',
        importarTitulo: 'Einen curl-Befehl importieren',
        importarAyuda:
          'Fügen Sie einen curl-Befehl ein. Er wird nur als Text gelesen: Es wird nichts ausgeführt. Zugangsdaten landen im verschlüsselten Speicher.',
        importarPlaceholder:
          "curl -X POST https://api.example.test/pfad -H 'Accept: application/json'",
        importarBoton: 'Importieren',
        importada: 'Anfrage in die Sammlung importiert',
        avisos: {
          opcion_ignorada: (d) => `Option ignoriert: ${d}`,
          archivo_ignorado: (d) => `Dateien vom Datenträger werden nicht gelesen: ${d}`,
          inseguro_ignorado:
            '-k/--insecure wurde ignoriert. Falls Sie es brauchen, aktivieren Sie „Zertifikatsfehler ignorieren“ von Hand.',
          comando_cortado: 'Alles nach einem Shell-Operator (|, ;, &, >) wurde ignoriert.',
          sin_evaluar:
            'Der Text enthielt $(…), Backticks oder Shell-Variablen: Sie werden nicht ausgewertet und bleiben als Text stehen.',
          url_sin_esquema: 'Die URL hatte kein Schema: Es wurde http:// verwendet.',
          varias_urls: (d) => `Ein zusätzliches Argument wurde ignoriert: ${d}`,
          cabecera_invalida: (d) => `Ein ungültiger Header wurde ignoriert: ${d}`,
          secretos_guardados:
            'Die importierten Zugangsdaten wurden verschlüsselt gespeichert; die Sammlung behält nur ihren Verweis.',
        },
      },
      coleccion: {
        vacioTitulo: 'Die Sammlung ist leer',
        vacioTexto:
          'Speichern Sie eine Anfrage oder importieren Sie einen curl-Befehl, um sie griffbereit zu haben.',
        abrir: 'Öffnen',
        borrar: 'Löschen',
        borrada: 'Anfrage gelöscht',
      },
      historial: {
        vacioTitulo: 'Kein Verlauf',
        vacioTexto:
          'Die letzten 100 Anfragen bleiben hier, ohne Zugangsdaten: Sensible Header erscheinen als ***.',
        abrir: 'Öffnen',
        limpiar: 'Verlauf löschen',
        sinRespuesta: 'Keine Antwort',
      },
      entornos: {
        vacioTitulo: 'Keine Umgebungen',
        vacioTexto:
          'Eine Umgebung definiert Variablen wie {{base}} oder {{token}}. Als geheim markierte werden verschlüsselt gespeichert.',
        nuevo: 'Neue Umgebung',
        nombre: 'Name der Umgebung',
        variable: 'Variable',
        valor: 'Wert',
        secreta: 'Geheim',
        agregar: 'Variable hinzufügen',
        quitar: 'Variable entfernen',
        guardar: 'Umgebung speichern',
        guardado: 'Umgebung gespeichert',
        borrar: 'Umgebung löschen',
        borrado: 'Umgebung gelöscht',
        usar: 'Diese Umgebung verwenden',
        activo: 'Aktiv',
        sinNombre: 'Geben Sie einen Namen für die Umgebung ein.',
      },
    },
    imagenes: {
      accionRedimensionar: 'Größe ändern',
      accionVectorizar: 'In SVG vektorisieren',
      accionMejorar: 'Mit KI verbessern',
      redimModo: 'So ändern Sie die Größe',
      porPixeles: 'In Pixeln',
      porPorcentaje: 'In Prozent',
      porDpi: 'Nach DPI',
      anchoPx: 'Breite (px)',
      altoPx: 'Höhe (px)',
      mantener: 'Seitenverhältnis beibehalten',
      porcentajeEtiqueta: 'Prozent',
      dpiOrigen: 'Ausgangs-DPI',
      dpiDestino: 'Ziel-DPI',
      sufijoEtiqueta: 'Suffix der Kopie',
      copiaAviso: (s) =>
        `Neben dem Original wird eine Kopie mit dem Suffix „${s}“ gespeichert. Das Original wird nie verändert oder überschrieben; existiert der Name schon, wird (1) angehängt.`,
      tamanoResultado: (a, b) => `Ergebnis: ${a}×${b} px`,
      redimensionar: 'Größe ändern',
      redimensionando: 'Größe wird geändert…',
      elegirLote: 'Mehrere Bilder auswählen…',
      loteElegidas: (n) => (n === 1 ? '1 Bild ausgewählt' : `${n} Bilder ausgewählt`),
      loteProgreso: (h, total) => `Bild ${h} von ${total}`,
      loteResumen: (ok, mal) => {
        const c = ok === 1 ? 'Fertig: 1 Kopie erstellt' : `Fertig: ${ok} Kopien erstellt`;
        return mal === 0 ? `${c}.` : `${c}, ${mal} mit Fehler.`;
      },
      detener: 'Anhalten',
      copiaCreada: (archivo) => `Kopie erstellt: ${archivo}`,
      midiendo: 'Die Geschwindigkeit dieses Rechners wird gemessen…',
      tiempoEstimado: (d) => `Geschätzte Dauer: ${d}`,
      colores: 'Farben',
      detalle: 'Detailgrad',
      detalleBajo: 'Niedrig',
      detalleMedio: 'Mittel',
      detalleAlto: 'Hoch',
      vectorizar: 'Vektorisieren',
      vectorizando: 'Wird nachgezeichnet…',
      vectorAviso:
        'Das Bild wird vor dem Nachzeichnen auf 1200 px an der längsten Seite verkleinert. Das funktioniert gut bei Logos, Zeichnungen und Screenshots mit wenigen Farben; ein Foto wird wenig originalgetreu und die Datei kann groß werden.',
      trazados: (n) => (n === 1 ? '1 Pfad' : `${n} Pfade`),
      guardarSvg: 'SVG speichern',
      errorVectorizar:
        'Dieses Bild konnte nicht vektorisiert werden (möglicherweise zu detailreich).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Faktor',
      mejoraTipo: 'Bildtyp',
      tipoFoto: 'Foto',
      tipoDibujo: 'Zeichnung',
      mejoraConIa: (gpu) =>
        `Die KI läuft auf Ihrer Grafikkarte (${gpu}). Nichts verlässt diesen Rechner.`,
      avisoNoInstalada:
        'Das KI-Verbesserungsprogramm ist nicht installiert. Bis dahin wird die klassische Methode (Lanczos) verwendet: Sie vergrößert das Bild, ist aber KEINE KI und erfindet keine neuen Details.',
      avisoSinGpu:
        'Es wurde keine Vulkan-fähige Grafikkarte gefunden. Es wird die klassische Methode (Lanczos) verwendet: Sie vergrößert das Bild, ist aber KEINE KI und erfindet keine neuen Details.',
      avisoAlterada:
        'Das Verbesserungsprogramm hat sich nach der Installation geändert und wird nicht verwendet. Es wird die klassische Methode (Lanczos) verwendet: Sie vergrößert das Bild, ist aber KEINE KI.',
      mejoraDescarga:
        'Optionaler Download des offiziellen Programms (GitHub-Release des Projekts), geprüft mit seinem SHA-256-Fingerabdruck. Es ist nur wenige MB groß, und Ihre Bilder verlassen den Rechner nicht.',
      instalarMejora: 'Verbesserungsprogramm installieren',
      instalandoMejora: 'Wird installiert…',
      mejoraHonesta:
        'Die KI fügt plausible Details hinzu; sie stellt nicht wieder her, was das Bild nicht enthielt. Bei kleiner Schrift oder Gesichtern kann sie Merkmale erfinden: Prüfen Sie das Ergebnis.',
      mejorar: 'Verbessern',
      mejorando: 'Wird verbessert…',
      cancelarMejora: 'Abbrechen',
      mejoraCancelada: 'Verbesserung abgebrochen.',
      resultadoIa: (s) => `Mit KI in ${s} s verbessert.`,
      resultadoClasico: 'Mit der klassischen Methode (Lanczos) vergrößert. Das ist keine KI.',
      sufijoMejorada: '-verbessert',
      nombreCaptura: 'bildschirmfoto',
    },
    nit: {
      explicacionResumen: 'So wird die Prüfziffer berechnet',
      explicacion:
        'Die DIAN multipliziert jede Ziffer der NIT von rechts nach links mit 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 und 71, addiert die Produkte und teilt durch 11. Ist der Rest 0 oder 1, ist das die Ziffer; sonst ist sie 11 minus Rest. Die Berechnung erfolgt hier: Das RUT wird nicht abgefragt.',
      etiqueta: 'NIT (ohne Prüfziffer)',
      marcador: 'z. B. 800.197.268',
      formatos:
        'Punkte, Kommas oder Leerzeichen sind erlaubt. Mit Bindestrich und Ziffer (800197268-4) wird diese Ziffer geprüft.',
      dv: 'Prüfziffer',
      completo: 'Vollständige NIT',
      copiar: 'NIT kopieren',
      copiarSinPuntos: (nit) => `${nit} kopieren`,
      dvCorrecto: (dv) => `Die eingegebene Ziffer (${dv}) ist korrekt.`,
      dvIncorrecto: (escrito, correcto) =>
        `Die eingegebene Ziffer (${escrito}) stimmt nicht: richtig ist ${correcto}.`,
      errores: {
        caracteres:
          'Nur Ziffern eingeben (Punkte, Kommas, Leerzeichen und ein Bindestrich vor der Prüfziffer sind erlaubt).',
        largo: 'Eine NIT hat höchstens 15 Ziffern.',
        dv: 'Nach dem Bindestrich steht nur eine Ziffer.',
      },
      calculoTitulo: 'Berechnung anzeigen',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. ${suma} geteilt durch 11 ergibt Rest ${residuo}, also ist die Ziffer ${dv}.`,
      cedulaTitulo: 'Die Cédula hat keine Prüfziffer.',
      cedula:
        'Die Prüfziffer gibt es nur für die NIT. Auch wenn eine Privatperson ihre Cédula-Nummer als NIT nutzt, gehört die Ziffer zur NIT (sie steht im RUT), nicht zur Cédula.',
      privacidad: 'Nichts von dem, was Sie eingeben, verlässt den Computer oder wird gespeichert.',
    },
    listaComas: {
      explicacionResumen: 'Wofür es gut ist',
      explicacion:
        'Fügen Sie eine Excel-Spalte ein (eine pro Zeile) und Sie erhalten die Werte durch Kommas getrennt, bereit für eine SQL-Abfrage (WHERE id IN (…)) oder eine Zelle. Fügen Sie Text ein, der durch Kommas, Semikolons oder Tabulatoren getrennt ist, wird daraus eine Liste, eine pro Zeile. Die Richtung wird automatisch erkannt, und alles wird direkt hier umgewandelt, ohne Verbindung.',
      ejemplo:
        'Beispiel: Eine Spalte mit 101, 102 und 103 wird zu „101,102,103“; mit „In IN ( … ) einschließen“ zu „IN (101,102,103)“, bereit für ein WHERE.',
      probarEjemplo: 'Mit einem Beispiel ausprobieren',
      entrada: 'Eingabetext',
      marcador: 'Fügen Sie hier eine Excel-Spalte oder kommagetrennten Text ein',
      salida: 'Ergebnis',
      formas: {
        lineas: 'eine pro Zeile',
        tabulador: 'durch Tabulatoren getrennt',
        puntoComa: 'durch Semikolons getrennt',
        punto: 'durch Punkte getrennt',
        coma: 'durch Kommas getrennt',
        uno: 'ein einzelnes Element',
        vacio: 'leer',
      },
      direcciones: {
        aComas: 'Liste → kommagetrennt',
        aLista: 'getrennt → Liste (eine pro Zeile)',
      },
      estado: (forma, direccion) => `Eingabe: ${forma}. Umwandlung: ${direccion}.`,
      forzada: '(manuell gewählt)',
      invertir: 'Richtung umkehren',
      automatica: 'Automatische Richtung',
      intercambiar: 'Tauschen',
      opciones: {
        separador: 'Trennzeichen',
        comillas: 'Anführungszeichen',
        escapar: "Innere Anführungszeichen maskieren (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Duplikate entfernen',
        quitarVacios: 'Leere entfernen',
        recortar: 'Leerzeichen entfernen',
        ordenar: 'Sortieren',
        envolverIn: 'In IN ( … ) einschließen (SQL)',
      },
      separadores: {
        coma: 'Komma (,)',
        comaEspacio: 'Komma und Leerzeichen (, )',
        puntoComa: 'Semikolon (;)',
        punto: 'Punkt (.)',
        tabulador: 'Tabulator',
        saltoLinea: 'Zeilenumbruch',
      },
      comillasOpciones: {
        auto: 'Automatisch',
        ninguna: 'Keine',
        simples: "Einfache ('SQL')",
        dobles: 'Doppelte (")',
      },
      numeros:
        'Alle Elemente sind Zahlen: Mit „Automatisch“ und im SQL-Modus stehen sie ohne Anführungszeichen. Wählen Sie „Einfache“, wenn die Spalte Text enthält.',
      elementos: (n) => (n === 1 ? '1 Element' : `${n} Elemente`),
      duplicados: (n) => `Entfernte Duplikate: ${n}`,
      vacios: (n) => `Entfernte leere Elemente: ${n}`,
      copiar: 'Ergebnis kopieren',
      sinResultado: 'Geben Sie oben einen Text ein oder fügen Sie ihn ein.',
      privacidad:
        'Alles wird auf diesem Computer umgewandelt: Nichts verlässt ihn, nichts wird gespeichert.',
    },
    aparienciaTerm: {
      titulo: 'Acryl-Effekt und Deckkraft',
      ayuda:
        'Wird in den Standardwerten aller Windows-Terminal-Profile geändert (useAcrylic und opacity). Sie sehen die Änderung vor dem Schreiben, eine datierte Kopie wird angelegt und nur diese zwei Schlüssel werden geändert.',
      sinTerminal:
        'Die Einstellungen von Windows Terminal wurden nicht gefunden: Es ist nicht installiert oder wurde nie geöffnet. Installieren Sie es aus dem Microsoft Store, öffnen Sie es einmal und kommen Sie zurück.',
      acrilico: 'Acryl-Effekt (durchscheinender, unscharfer Hintergrund)',
      opacidad: (n) => `Deckkraft: ${n} %`,
      muestraNota:
        'Ungefähre Vorschau: Das echte Terminal hängt von Windows und Ihrem Desktophintergrund ab.',
      actual: (acrilico, opacidad) => `Jetzt: Acryl ${acrilico}, Deckkraft ${opacidad} %`,
      si: 'ja',
      no: 'nein',
      sinArchivo: 'Nicht installiert oder nie geöffnet.',
      noEditable:
        'Seine settings.json lässt sich nicht sicher bearbeiten: Sie wird nicht geändert.',
      aplicar: (nombre) => `In ${nombre} anwenden`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `Prüfung läuft seit ${s} s. Firewall und Virenschutz können bis zu 15 Sekunden dauern.`,
    perfilesFirewall: {
      Private: 'privat',
      Public: 'öffentlich',
      Domain: 'Domäne',
      Any: 'alle',
    },
    revisiones: {
      virtualizacion: 'Isolierte Umgebung',
      discos: 'Zustand der Laufwerke',
    },
    evidencias: {
      proceso_aislado: 'Paket: {paquete}',
      copia_aislada: 'Isolierte Kopie: {ruta}',
      disco_modelo: '{modelo} (Laufwerk {numero})',
      disco_estado: 'Windows meldet den Zustand {estado}.',
      disco_operacional: 'Betriebsstatus: {estado}.',
      disco_errores: 'Unkorrigierte Fehler: {lectura} beim Lesen und {escritura} beim Schreiben.',
      disco_prediccion: 'Das Laufwerk sagt einen Ausfall voraus (SMART).',
      disco_desgaste: 'Verschleiß von {desgaste} % (Schwelle: {umbral} %).',
      disco_temperatura: 'Temperatur von {temperatura} °C (Grenzwert: {limite} °C).',
      disco_corregidos: 'Die korrigierten Lesefehler sind gestiegen (insgesamt {cantidad}).',
      disco_repuesto:
        'Die verfügbare Reserve der NVMe sank auf {repuesto} % (der Herstelleralarm liegt bei {umbralRepuesto} %).',
      disco_medio: 'Das NVMe-Laufwerk verzeichnet {medio} Medien- und Datenintegritätsfehler.',
      disco_nvme:
        'Das NVMe-Laufwerk hat seine eigene kritische Warnung ausgelöst (wenig Reserve, Temperatur, beeinträchtigte Zuverlässigkeit oder schreibgeschützt).',
      texto: '{texto}',
      puerto_dueno: 'Port {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Port {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Reservierter Bereich {desde}-{hasta} (enthält {puerto})',
      ca_vencida: 'Die CA ist vor {dias} Tagen abgelaufen',
      ca_por_vencer: 'Die CA läuft in {dias} Tagen ab',
      certificado_vencido: 'Das Zertifikat für {dominio} ist vor {dias} Tagen abgelaufen',
      certificado_por_vencer: 'Das Zertifikat für {dominio} läuft in {dias} Tagen ab',
      firefox_perfiles: 'Firefox-Profile ohne Vertrauen:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (geöffnet)',
      firefox_perfil_fuera: '{perfil} (außerhalb des Firefox-Ordners)',
      hosts_ilegible: '{ruta}: konnte nicht gelesen werden ({motivo})',
      hosts_codificacion: '{ruta}: Kodierung {codificacion}',
      hosts_bloques: '{ruta}: {bloques} Blöcke von WolfCore Dev',
      hosts_sin_cierre: '{ruta}: Ein Block von WolfCore Dev hat keine Abschlussmarkierung',
      hosts_faltan: 'In hosts fehlen: {dominios}',
      hosts_solo_lectura: '{ruta}: Attribut „Schreibgeschützt“',
      path_repetidas: 'Doppelt: {entradas}',
      path_delante:
        '{entrada} steht vor den Werkzeugen von WolfCore Dev und enthält auch {programa}',
      antivirus_sin_leer:
        'Der Virenschutz ist aktiv; seine Ausnahmen konnten nicht gelesen werden (Administrator nötig).',
      antivirus_sin_exclusion:
        'Der Virenschutz ist aktiv und der Datenordner von WolfCore Dev ist nicht ausgenommen.',
      enlazador_ausente: 'Die C++-Werkzeuge der Visual Studio Build Tools wurden nicht gefunden.',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) ist nicht installiert.',
      firewall_no_comprobado:
        'Die Firewall-Regeln konnten nicht gelesen werden (eventuell Administrator nötig).',
      firewall_reglas: 'WolfCore Dev: {propias} · Überreste von WolfCore-Tests: {pruebas}',
      firewall_acotadas: 'Auf das lokale Netzwerk beschränkte Regeln:',
      firewall_ajenas: 'Regeln anderer Programme:',
      firewall_quitadas: 'Entfernte Regeln, die wiederhergestellt werden können:',
    },
    ver: 'Anzeigen',
    verPuertos: 'Ports anzeigen',
    detalle: {
      encontrado: 'Was gefunden wurde',
      significa: 'Was das bedeutet',
      arreglo: 'So beheben Sie es',
      sinDetalle: 'Die Diagnose hat über den Hinweis oben hinaus keine Details gespeichert.',
      accesos: 'Direktzugriffe',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Ein anderes Programm lauscht bereits auf dem Port, den dieser WolfCore-Dev-Dienst verwendet, sodass der Dienst diesen Port nicht nutzen kann.',
        arreglo:
          'Schließen Sie dieses Programm, wenn Sie es nicht benötigen, oder verschieben Sie – falls Sie es benötigen – den Port von WolfCore Dev mit der Behebung dieses Hinweises auf einen freien Port (das andere Programm wird nicht verändert).',
      },
      proyecto: {
        significa:
          'Das Projekt verlangt eine Version, die nicht installiert ist, oder einer seiner Prozesse wurde mit einem Fehler beendet, daher öffnet es sich nicht im Browser.',
        arreglo:
          'Nutzen Sie die Reparatur: WolfCore Dev installiert die Version mit ihrer offiziellen Prüfsumme, startet, was das Projekt braucht, startet seine Prozesse und prüft, ob es sich öffnet. Wenn weiterhin etwas fehlschlägt, führt der Link zum Projekt zu seiner Karte.',
      },
      puertoHuerfano: {
        significa:
          'Ein WolfCore-Dev-Prozess (aus dem eigenen Datenordner) lief nach einem abrupten Beenden weiter und hält den Port, daher kann der Dienst ihn nicht nutzen.',
        arreglo:
          'Klicken Sie auf Reparieren: WolfCore Dev beendet den Prozess und startet den Dienst neu.',
      },
      puertoMismo: {
        significa:
          'Der Dienst läuft bereits außerhalb von WolfCore Dev (Sie oder ein anderes Werkzeug haben ihn gestartet): Er funktioniert, wird aber nicht von WolfCore Dev verwaltet. Das ist keine Störung.',
        arreglo:
          'Sie können ihn unverändert verwenden oder schließen, damit WolfCore Dev ihn verwaltet.',
      },
      puertoReservado: {
        significa:
          'Windows hat einen Portbereich reserviert (Hyper-V, WSL oder Docker), und der Port dieses Dienstes liegt darin: Kein Programm kann ihn nutzen, solange die Reservierung besteht.',
        arreglo:
          'Verschieben Sie den Port von WolfCore Dev mit der Behebung dieses Hinweises aus dem Bereich heraus; den Bereich freizugeben, entscheiden Sie selbst mit dem angezeigten Befehl.',
      },
      ca: {
        significa:
          'Die Zertifizierungsstelle von WolfCore Dev signiert die HTTPS-Zertifikate Ihrer lokalen Websites: Läuft sie ab, vertrauen Browser diesen Zertifikaten nicht mehr.',
        arreglo:
          'Verwenden Sie die Behebung, um eine neue Zertifizierungsstelle zu erstellen, ihr in Windows zu vertrauen und die Zertifikate erneut auszustellen (zuvor wird eine Kopie gespeichert).',
      },
      certificado: {
        significa:
          'Das HTTPS-Zertifikat einer lokalen Website läuft bald ab oder ist bereits abgelaufen: Der Browser zeigt beim Öffnen eine Sicherheitswarnung an.',
        arreglo:
          'Verwenden Sie die Behebung, um die Zertifikate der Websites erneut auszustellen und Nginx neu zu laden.',
      },
      hosts: {
        significa:
          'WolfCore Dev trägt die Domains Ihrer Websites in die hosts-Datei von Windows ein, damit der Browser sie findet: Fehlt der Block, ist er beschädigt oder lässt er sich nicht schreiben, lassen sich diese Domains nicht mehr öffnen.',
        arreglo:
          'Verwenden Sie die Behebung, sofern sie angezeigt wird: Sie schreibt nur den Block von WolfCore Dev neu, mit vorheriger Kopie, und lässt fremde Zeilen unangetastet.',
      },
      firefox: {
        significa:
          'Firefox verwendet einen eigenen Zertifikatspeicher und vertraut der Zertifizierungsstelle von WolfCore Dev nicht, sodass auf HTTPS-Websites eine Warnung erscheint.',
        arreglo:
          'Aktivieren Sie das Vertrauen in den Firefox-Profilen mit der Behebung dieses Hinweises; schließen Sie zuvor Firefox, da geöffnete Profile übersprungen werden.',
      },
      pathDuplicados: {
        significa:
          'Der PATH des Benutzers enthält Einträge von WolfCore Dev mehrfach: Es geht nichts kaputt, aber er wird unübersichtlich.',
        arreglo:
          'Verwenden Sie die Behebung: Sie entfernt nur die doppelten Einträge von WolfCore Dev, mit einer Kopie des vorherigen Werts; die Einträge anderer Programme werden nicht verändert.',
      },
      pathAjeno: {
        significa:
          'Ein anderer Ordner mit demselben Programm steht im PATH vor dem von WolfCore Dev, sodass Terminals diese Version statt der von WolfCore Dev verwenden.',
        arreglo:
          'WolfCore Dev ändert dies nicht selbstständig: Wenn Sie die eigene Version bevorzugen, verschieben oder entfernen Sie diesen Eintrag in den Umgebungsvariablen von Windows.',
      },
      disco: {
        significa:
          'Windows oder das Laufwerk selbst melden Anzeichen für Ausfall oder Verschleiß (Status, nicht korrigierte Fehler, Ausfallvorhersage, Verschleiß oder Temperatur). WolfCore Dev informiert nur: Es berührt das Laufwerk nie.',
        arreglo:
          'Sichern Sie das Wichtige so bald wie möglich, besonders bei kritischem Status, und prüfen Sie jedes Signal im Werkzeug für den Laufwerkszustand. WolfCore Dev repariert keine Laufwerke.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev läuft innerhalb einer isolierten Kopie (MSIX-Paket), zum Beispiel gestartet aus dem Terminal einer anderen Anwendung: Seine Daten werden in dieser Kopie gespeichert und nicht im echten Ordner.',
        arreglo: 'Schließen Sie es und öffnen Sie es über das Windows-Startmenü.',
      },
      copiaAislada: {
        significa:
          'Eine isolierte Kopie der Daten von WolfCore Dev ist zurückgeblieben, von einem früheren Lauf innerhalb eines MSIX-Pakets: Sie ist nicht der echte Ordner und kann veraltete Daten enthalten.',
        arreglo:
          'Prüfen Sie den oben angegebenen Ordner und löschen Sie ihn von Hand, wenn Sie ihn nicht benötigen; WolfCore Dev löscht ihn nicht selbstständig.',
      },
      vcredist: {
        significa:
          'Microsoft Visual C++ 2015-2022 (x64) fehlt; PHP und andere Dienste benötigen es zum Starten.',
        arreglo:
          'Verwenden Sie die Behebung, um es mit winget zu installieren (das Installationsprogramm von Microsoft fordert eine eigene Berechtigung an), oder installieren Sie es von Hand von der Seite von Microsoft.',
      },
      enlazador: {
        significa:
          'Rust ist installiert, aber die C++-Werkzeuge von Visual Studio Build Tools (MSVC-Linker) fehlen: cargo kann die kompilierten Programme nicht linken.',
        arreglo:
          'Installieren Sie die Build Tools mit den C++-Werkzeugen über den angezeigten Befehl; sie sind mehrere GB groß und erfordern Administratorrechte, daher entscheiden Sie selbst.',
      },
      antivirus: {
        significa:
          'Der Virenschutz prüft jede Datei, die PHP und die Dienste im Datenordner von WolfCore Dev lesen, weshalb sie langsamer starten können.',
        arreglo:
          'Fügen Sie den Datenordner mit dem angezeigten Befehl zu den Ausnahmen des Virenschutzes hinzu; WolfCore Dev tut dies nicht selbstständig.',
      },
      fwReglas: {
        significa:
          'Windows hat Regeln erstellt, die Programmen von WolfCore Dev (nginx, PHP oder Datenbanken) eingehende Verbindungen aus dem Netzwerk erlauben, als deren Firewall-Hinweis akzeptiert wurde: Diese Programme sind für andere Computer offen.',
        arreglo:
          'Verwenden Sie die Behebung, um die von Ihnen markierten Regeln einzeln zu entfernen; eine geschützte Kopie wird gespeichert, um sie neu zu erstellen, und die Regeln anderer Programme werden nie verändert. Sie erfordert Administratorrechte.',
      },
      fwNoComprobado: {
        significa:
          'Die Regeln der Windows-Firewall konnten nicht gelesen werden, sodass unbekannt ist, ob ein Programm von WolfCore Dev für das Netzwerk offen ist.',
        arreglo:
          'Prüfen Sie erneut; ändert sich nichts, sind zum Lesen eventuell Administratorrechte nötig. In der Zwischenzeit können Sie sie in der Windows-Firewall mit erweiterter Sicherheit einsehen.',
      },
      fwAjenas: {
        significa:
          'Es gibt Eingangsregeln anderer Programme (FlyEnv, Laragon, XAMPP oder andere) für nginx, PHP oder Datenbanken: Sie gehören nicht zu WolfCore Dev.',
        arreglo:
          'Sie werden nur angezeigt: WolfCore Dev entfernt sie nie. Wenn Sie sie nicht benötigen, entfernen Sie sie selbst in der Windows-Firewall mit erweiterter Sicherheit.',
      },
      fwAcotadas: {
        significa:
          'Diese Regeln von WolfCore Dev sind auf das lokale Netzwerk beschränkt (privates Profil, lokales Subnetz und bestimmte Ports), wie diejenigen, die die Anwendung zum Freigeben einer Website empfiehlt.',
        arreglo:
          'Es ist nichts zu tun: Sie werden nur angezeigt. Um die Freigabe zu beenden, verwenden Sie das Freigabewerkzeug.',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev hat früher Firewall-Regeln entfernt und eine geschützte Kopie gespeichert: Wenn ein Programm keine Verbindungen aus dem Netzwerk mehr erhält, kann das der Grund sein.',
        arreglo:
          'Verwenden Sie die Behebung, um nur die von Ihnen markierten Regeln mit denselben angezeigten Daten neu zu erstellen; wenn alles funktioniert, ist nichts zu tun.',
      },
      servicio: {
        significa: 'Der Dienst wurde mit einem Fehler beendet und bedient Ihre Projekte nicht.',
        arreglo:
          'Verwenden Sie die Behebung, um ihn erneut zu starten; schlägt dies wieder fehl, nennt das Ende seines Protokolls (oben und auf dem Protokollbildschirm) den Grund, zum Beispiel einen belegten Port.',
      },
    },
    dialogo: {
      reglas: 'Betroffene Regeln: Deaktivieren Sie die, die Sie nicht anfassen möchten.',
      sinSeleccion: 'Aktivieren Sie mindestens eine Regel, um fortzufahren.',
      reglasNota:
        'Ohne Ihre Bestätigung und die Administratorberechtigung ändert sich nichts. Hat sich eine Regel nach der Anzeige geändert, wird sie übersprungen.',
    },
    reparaciones: {
      firewall:
        'Diese eingehenden Firewall-Regeln einzeln und anhand ihres exakten Namens entfernen. Zuvor wird eine Kopie im geschützten Registrierungsschlüssel HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos gespeichert, damit sie neu erstellt werden können. Regeln anderer Programme werden nie angetastet.',
      firewall_restaurar:
        'Die von Ihnen gewählten Regeln aus der geschützten Kopie (nicht aus der Datei in etc/) neu erstellen, mit demselben Programm, Profil, Protokoll, denselben Ports und Adressen wie angezeigt. Diese Programme können dann wieder Netzwerkverbindungen annehmen.',
    },
  },
  versiones: {
    soloUltima: 'Composer wird immer in seiner neuesten Version installiert.',
    parchePhp: {
      noBorrada: (version: string) =>
        `Die Kopie ${version} konnte nicht gelöscht werden (vielleicht ist eine Datei in Benutzung): Sie belegt weiterhin Platz im Patch-Ordner.`,
      titulo: (rama: string, nueva: string) => `PHP ${rama} auf ${nueva} aktualisieren`,
      tituloVolver: (rama: string) => `PHP ${rama}: zur vorherigen Version zurückkehren`,
      cargando: 'Patch wird geprüft…',
      fallaPlan: 'Der PHP-Patch konnte nicht geprüft werden',
      versiones: (actual: string, nueva: string) =>
        `Aktuelle Version ${actual}; verfügbar ${nueva}.`,
      preparaTexto:
        'Er wird mit geprüftem Fingerabdruck heruntergeladen und daneben abgelegt. Es ändert sich noch nichts.',
      preparar: 'Vorbereiten',
      prepararFallo: 'Der Patch konnte nicht vorbereitet werden',
      preparado: (actual: string) =>
        `Patch daneben vorbereitet. Ihre Websites verwenden weiter PHP ${actual}, bis Sie den Wechsel bestätigen.`,
      copiaHecha:
        'Vor der Vorbereitung wurde eine Kopie Ihrer php.ini und Ihrer Erweiterungen angelegt.',
      extensionesCopiadas: (lista: string) =>
        `Drittanbieter-Erweiterungen in den Patch übernommen: ${lista}.`,
      avisosTitulo: 'Erweiterungen, die sich eventuell nicht laden lassen',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} wurde für ${api} kompiliert, dieses PHP ist ${apiPhp}: Sie lässt sich eventuell nicht laden. Es wird nichts eigenmächtig aktiviert oder deaktiviert.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Diese Websites verwenden PHP ${rama} und werden neu gestartet: ${n}`,
      sitiosMas: (n: number) => `und ${n} weitere`,
      sinSitios: (rama: string) => `Keine Website verwendet PHP ${rama}.`,
      enUso: 'PHP wird verwendet: Es wird angehalten und neu gestartet.',
      noEnUso: 'PHP ist aus: Es gibt nichts neu zu starten.',
      comprobacion:
        'Vor dem Wechsel wird geprüft, dass keine php.exe und keine php-cgi.exe dieser Version mehr läuft, auch nicht von einem Projekt; läuft noch eine, wird nichts geändert.',
      unaAnterior: (version: string) =>
        `Es wird nur eine frühere Version aufbewahrt: Beim Wechsel wird die Kopie ${version} gelöscht.`,
      cambiar: (nueva: string) => `Auf ${nueva} wechseln`,
      confirmarCambio: 'Wechsel bestätigen',
      deshacer:
        'Schlägt unterwegs etwas fehl, wird alles rückgängig gemacht und die aktuelle Version läuft weiter.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} ist jetzt ${nueva}.`,
      volver: (anterior: string) => `Zur vorherigen Version zurückkehren (${anterior})`,
      confirmarVolver: 'Rückkehr bestätigen',
      cambioFallo: 'PHP konnte nicht gewechselt werden',
      seccionTitulo: 'Zur vorherigen PHP-Version zurückkehren',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (aktuell ${actual})`,
    },
    avisoMaven:
      'WolfCore Dev startet Maven direkt mit dem JDK und liest aus Sicherheitsgründen weder .mvn/jvm.config noch die Variable MAVEN_OPTS. Wenn Ihr Projekt sie braucht, führen Sie Maven in einem Terminal aus.',
    avisoRuby:
      'Ruby wird ohne das Devkit (MSYS2) installiert und ohne Ihren PATH oder die Windows-Registrierung anzufassen: Es gibt kein Installationsprogramm. Gems mit nativen Erweiterungen ohne vorkompiliertes Binary benötigen das Devkit. Das ist ein manueller Schritt: Öffnen Sie ein Terminal aus dem Projekt und führen Sie „ridk install“ aus (es installiert MSYS2 auf Ihrem Computer und lädt aus dem Internet herunter).',
    avisoJdk:
      'Maven und Gradle laufen mit einem JDK von WolfCore Dev, und es ist noch keines installiert. Installieren Sie Java (Temurin) aus der Dienstliste.',
    avisoMeilisearch:
      'Jede Meilisearch-Nebenversion hat eigene Daten. Wenn Sie auf eine andere Nebenversion wechseln (zum Beispiel von 1.58 auf 1.59), sind ihre Indizes und der MEILISEARCH_KEY neu: Sie müssen neu indizieren und die .env Ihrer Projekte aktualisieren.',
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n) => `Frühere Patches (${n})`,
  },
  memoria: {
    subtitulos: {
      liviano: 'Nur WolfCore Dev und seine Dienste',
      moderado: 'Auch geöffnete Programme, die nicht kritisch sind',
      profundo: 'Zusätzlich der Datei-Cache von Windows',
    },
    etiqueta: 'Speicher freigeben',
    tituloEtiqueta: 'Arbeitsspeicher (RAM) freigeben',
    liberando: 'Wird freigegeben…',
    niveles: {
      liviano: 'Leicht',
      moderado: 'Mittel',
      profundo: 'Tief',
    },
    queHace: {
      liviano:
        'Verkleinert den Arbeitsspeicher von WolfCore Dev und seinen Diensten; Windows lädt ihn bei Bedarf neu.',
      moderado:
        'Zusätzlich der von geöffneten, nicht kritischen Programmen; Windows lädt ihn bei Bedarf neu. Es wird keines davon geschlossen.',
      profundo: 'Zusätzlich werden der Dateicache und die Standbyliste von Windows geleert.',
    },
    requiereAdmin: 'Erfordert Administratorrechte',
    calculando: 'Wird berechnet…',
    noDisponible: 'Nicht verfügbar',
    sugerencia:
      'Fahren Sie mit der Maus über eine Stufe oder fokussieren Sie sie, um zu sehen, was sie bewirkt und wie viel sie freigeben würde.',
    liberaria: (cantidad: string) => `Würde ≈ ${cantidad} freigeben`,
    liberariaHasta: (cantidad: string) => `Würde bis zu ≈ ${cantidad} freigeben`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} aus Prozessen`,
    procesosCifraHasta: (cantidad: string) => `Bis zu ≈ ${cantidad} aus Prozessen`,
    listaEsperaCifra: (cantidad: string) =>
      `Die Standbyliste (${cantidad}) wird zu freiem Speicher`,
    avisoPantallaTitulo: 'Vollbild erkannt',
    avisoPantalla:
      'Ein Spiel oder eine Anwendung läuft im Vollbild: Das Freigeben von Speicher kann zu Rucklern führen.',
    notaEstimacion:
      'Dies ist eine Schätzung auf Grundlage des aktuellen Speichers: Der tatsächliche Wert kann abweichen. Es wird kein Programm geschlossen und nichts geht verloren.',
    notaProfundo:
      'Programme können bei der nächsten Verwendung einen Moment länger brauchen, bis sie das Nötige neu geladen haben.',
    profundoTitulo: 'Speicher im Modus „Tief“ freigeben',
    profundoTexto:
      'Der Speicher der Prozesse, die Standbyliste und der Dateicache von Windows werden geleert. Es wird kein Programm geschlossen und nichts geht verloren.',
    confirmarUac:
      'Windows zeigt ein Fenster zur Administratorberechtigung (UAC) an, das Sie bestätigen müssen, um fortzufahren. Wenn Sie es abbrechen, werden nur die Prozesse geleert.',
    continuar: 'Fortfahren',
    cancelar: 'Abbrechen',
    aumentoTitulo: 'Jetzt gemessene Zunahme',
    nivelAplicado: (nivel: string) => `Angewendete Stufe: ${nivel}.`,
    antes: 'Verfügbarer Speicher vorher',
    despues: 'Verfügbarer Speicher nachher',
    aumentoDisponible: 'Zunahme des verfügbaren Speichers',
    aumentoLibre: 'Zunahme des freien Speichers',
    procesos: (vaciados: number, omitidos: number) =>
      `Geleerte Prozesse: ${vaciados}. Übersprungen: ${omitidos}.`,
    purga: {
      hecha: 'Die Standbyliste und der Dateicache wurden geleert.',
      cancelada:
        'Die Administratorberechtigung wurde abgebrochen: Es wurden nur die Prozesse geleert.',
      tiempo:
        'Die Administratorberechtigung wurde nicht rechtzeitig beantwortet: Es wurden nur die Prozesse geleert.',
      sinCache: 'Die Standbyliste wurde geleert, aber Windows konnte den Dateicache nicht leeren.',
      error: 'Die Standbyliste konnte nicht geleert werden: Es wurden nur die Prozesse geleert.',
    },
    notaResultado:
      '„Verfügbar“ ist der freie Speicher plus die Standbyliste von Windows. Gemessen wurde jetzt: Windows verwendet diesen Speicher sofort wieder, daher kann der Wert wieder sinken, sobald ein anderes Programm ihn anfordert.',
    cerrar: 'Schließen',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Jeder mit dem Link sieht alles im Ordner. Teilen Sie nichts mit Passwörtern, Schlüsseln oder .env-Dateien. Für etwas Sicheres mit Ablaufdatum nutzen Sie Werkzeuge › Teilen.',
      ftpTitulo: 'Einen FTP-Server freigeben (TCP)',
      ftpTcp:
        'FTP ist kein Web: Es nutzt TCP. Der kostenlose cloudflared-Tunnel (trycloudflare.com) leitet nur HTTP weiter und taugt daher NICHT für FTP. Mit ngrok brauchen Sie ein Konto mit aktiviertem TCP (eventuell wird eine Prüfkarte verlangt). Mit cloudflared bräuchten Sie einen Tunnel auf Ihrer eigenen Domain und am anderen Ende cloudflared access tcp.',
      ftpClaro:
        'FTP ist unverschlüsselt: Benutzername und Passwort laufen im Klartext durchs Internet. Nutzen Sie ein Testkonto, das Sie danach löschen, niemals das Ihres echten Servers.',
      ftpPasivo:
        'Außerdem öffnet FTP separate Datenports (passiver Modus): Ein einzelner Port durch den Tunnel reicht fast nie. Nutzen Sie wenn möglich SFTP oder teilen Sie den Ordner im Web.',
      ftpEjemplo: 'Beispiel mit ngrok (Port 2121 Ihres Test-FTP):',
      titulo: 'Tunnel von Hand: Befehle pro Werkzeug',
      intro:
        'Wählen Sie das Werkzeug und kopieren Sie den Befehl für Ihren Fall. Jeder Befehl macht etwas von Ihrem Computer im Internet erreichbar: nur so lange wie nötig verwenden und danach schließen. WolfCore Dev führt keinen davon aus.',
      datos: 'Werte der Befehle',
      puerto: 'Lokaler Port',
      sitio: 'Website (.test)',
      carpeta: 'Ordner',
      herramienta: 'Tunnel-Werkzeug',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): kostenlos und ohne Konto für einen Schnelltunnel; die Adresse ändert sich jedes Mal.',
        ngrok:
          'ngrok 3: braucht ein kostenloses Konto und dessen Token; mit Anfrage-Inspektor und Dateiserver.',
        expose: 'Expose (Beyond Code): für .test-Websites mit PHP und Laravel; braucht ein Konto.',
        tailscale:
          'Tailscale: „serve“ teilt nur mit Geräten Ihres privaten Netzes; „funnel“ veröffentlicht im Internet.',
      },
      casos: {
        puerto: {
          titulo: 'Einen lokalen Port teilen',
          texto:
            'Eine App, die schon auf 127.0.0.1 lauscht (Vite, Laravel mit artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Eine .test-Website teilen',
          texto:
            'Eine Apache- oder Nginx-Website mit .test-Domain: Der Server braucht den Host-Header mit diesem Namen.',
        },
        carpeta: {
          titulo: 'Einen Ordner oder eine Datei teilen',
          texto:
            'Um Dateien herunterladen zu lassen. Für schreibgeschützt und befristet: Werkzeuge › Teilen.',
        },
        clave: {
          titulo: 'Mit Passwort',
          texto: 'Wer den Link öffnet, muss sich zuerst anmelden.',
        },
        prueba: {
          titulo: 'Schnell einen Testport öffnen',
          texto: 'Ein Minimalserver, um zu prüfen, ob der Tunnel geht, und sein Tunnel.',
        },
        estado: {
          titulo: 'Status oder Inspektor ansehen',
          texto: 'Welche Tunnel offen sind und welche Anfragen ankommen.',
        },
        cerrar: {
          titulo: 'Schließen',
          texto: 'Schließen Sie den Tunnel am Ende, damit er nicht mehr erreichbar ist.',
        },
      },
      notas: {
        cfUrl: 'Gibt eine *.trycloudflare.com-Adresse aus, die sich bei jedem Start ändert.',
        cfHost:
          '--http-host-header schreibt den Host-Header um, damit Apache oder Nginx diese Website liefern.',
        servidorLocal:
          '1. Den Ordner auf einem lokalen Port bereitstellen (nur 127.0.0.1; braucht Node.js). 2. Den Tunnel zu diesem Port öffnen:',
        cfCorreo:
          'cloudflared hat kein Basis-Passwort: Mit --allowed-mail wird ein Code an diese E-Mail-Adresse geschickt.',
        claveServidor:
          'Oder das Passwort im lokalen Server selbst setzen: Der Browser fragt danach.',
        servidorPrueba: 'Minimalserver mit Python (liefert den aktuellen Ordner auf diesem Port):',
        cfHola: 'Oder der in cloudflared eingebaute Testserver:',
        cfMetricas: 'Metriken unter http://127.0.0.1:20241/metrics, solange der Tunnel offen ist.',
        cfNombre: 'Für benannte Tunnel (die in Ihrem Cloudflare-Konto):',
        ctrlC: 'In der Konsole drücken, in der er läuft:',
        ngrokToken: 'Einmalig: Ihr ngrok-Token speichern (unter dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Das in einer .yml-Datei speichern (ngrok-Traffic-Policy):',
        ngrokPolitica:
          'Und den Tunnel mit dieser Policy öffnen (ngrok 3 markiert --host-header und --basic-auth als veraltet):',
        ngrokArchivos:
          'ngrok hat einen Dateiserver: absoluter Pfad mit zwei Schrägstrichen nach „file:“.',
        ngrokInspector:
          'Öffnet den ngrok-Webinspektor: jede Anfrage mit Antwort und „Replay“ zum Wiederholen.',
        exposeInstalar: 'Einmalig: mit Ihrem Expose-Konto anmelden.',
        exposeSitio: 'Expose teilt die .test-Website über ihren Namen.',
        exposeClave: 'Basis-Passwort von Expose (Benutzer:Passwort):',
        exposePanel: 'Öffnet das Expose-Dashboard mit den Anfragen (Port 4040, wie ngrok).',
        tsFunnel:
          'Öffentlich unter https://<gerät>.<netz>.ts.net (Funnel nutzt nur die Ports 443, 8443 und 10000).',
        tsServe: 'Nur für die Geräte in Ihrem Tailscale-Netz:',
        tsHost:
          'Tailscale schreibt den Host-Header nicht um: den *.ts.net-Namen als Alias der Website in Apache oder Nginx eintragen oder einen eigenen Port verwenden.',
        tsArchivos:
          'In einer Administrator-Konsole und mit absolutem Pfad; ein Ordner zeigt seine Liste.',
        tsSinClave:
          'Funnel ist öffentlich und ohne Passwort: nur im eigenen Netz mit serve teilen…',
        tsEstado: 'Was gerade veröffentlicht wird:',
        tsCerrar:
          'Mit --bg bleibt es nach einem Neustart aktiv: mit reset abschalten (oder den Befehl mit off wiederholen).',
      },
      probar: (url) => `${url} im HTTP-Client testen`,
      nota: 'Befehle im Dezember 2026 mit der offiziellen Dokumentation von cloudflared, ngrok, Expose und Tailscale geprüft. Falls etwas nicht geht, dort nachsehen: Sie können sich ändern.',
      avisoPuerto:
        'Der Port muss eine ganze Zahl von 1 bis 65535 sein: Die Befehle verwenden 8080, bis Sie ihn korrigieren.',
      avisoSitio:
        'Die Website darf nur Buchstaben, Ziffern, Punkte und Bindestriche enthalten (z. B. miapp.test): Die Befehle verwenden miapp.test, bis Sie sie korrigieren.',
      avisoCarpeta:
        'Der Ordner muss ein Pfad wie C:\\ruta\\carpeta sein, ohne Anführungszeichen und ohne die Zeichen $ ` % ! & | ; < > ^: Die Befehle verwenden den Beispielpfad, bis Sie ihn korrigieren.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Achtung: Solange der Tunnel offen ist, ist dieser Port aus dem Internet erreichbar. Schließen Sie ihn, sobald Sie fertig sind.',
        httpTitulo: 'Webseite (HTTP)',
        http: 'Das erledigt WolfCore Dev für Sie: Öffnen Sie Ihre Site und nutzen Sie „Teilen“. Jeder Anbieter genügt; Cloudflare schnell ist der einfachste.',
        tcpTitulo: 'Ein beliebiger Port (TCP)',
        tcp: 'Für einen eigenen Dienst, der keine Webseite ist. Nur Anbieter mit TCP-Tunneln bieten das (ngrok mit verifiziertem Konto, je nach Tarif; Tailscale in Ihrem privaten Netz). Ersetzen Sie 8080 durch Ihren Port.',
        ftpTitulo: 'Test-FTP',
        ftp: 'FTP nutzt einen zweiten Kanal für die Daten: Über einen TCP-Tunnel funktioniert es nur im passiven Modus mit festem Datenport, und das Passwort wird unverschlüsselt übertragen. Nutzen Sie für Tests eine leere Site; wenn möglich, besser SFTP (SSH).',
        bdTitulo: 'Datenbank',
        bd: 'Nützlich, um einer vertrauten Person kurz Daten zu zeigen. Eine ins Internet geöffnete Datenbank erhält sofort Zugriffsversuche: Nutzen Sie ein starkes Passwort, einen Nur-Lese-Benutzer und schließen Sie den Tunnel danach. Noch besser ein privates Netz.',
        sshTitulo: 'SSH',
        ssh: 'Erlaubt den Zugriff auf diesen Computer von außen. Nutzen Sie es nur mit Schlüsseln oder starken Passwörtern und schließen Sie den Tunnel danach. Bei Cloudflare braucht die verbindende Person cloudflared; bei ngrok verlangt TCP ein verifiziertes Konto.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare schnell: nur HTTP/HTTPS und ohne Konto. Die Adresse ändert sich bei jeder Nutzung, eine Verfügbarkeit wird nicht garantiert. Nicht geeignet für TCP, FTP, Datenbanken oder SSH.',
        cloudflareNombre:
          'Cloudflare mit Namen: braucht ein Konto und eine Domain bei Cloudflare. Es veröffentlicht HTTP; für SSH oder TCP muss die verbindende Person cloudflared (oder WARP) mit Cloudflare Access nutzen: Es ist kein öffentlicher Port, den jeder Client öffnen kann.',
        ngrok:
          'ngrok: HTTP funktioniert mit dem kostenlosen Konto. TCP-Tunnel (SSH, Datenbank, FTP) verlangen ein verifiziertes Konto, die Grenzen hängen vom Tarif ab. Adresse und Port können sich ändern.',
        expose:
          'Expose: HTTP funktioniert mit Ihrem Konto. TCP-Tunnel hängen vom Tarif ab: Prüfen Sie die Dokumentation, bevor Sie darauf bauen.',
        tailscale:
          'Tailscale: Serve teilt nur mit den Geräten Ihres privaten Netzes (geeignet für SSH, Datenbanken und FTP, wenn das andere Gerät ebenfalls Tailscale hat). Funnel veröffentlicht im Internet und ist vor allem für HTTPS gedacht.',
      },
      valores: {
        si: 'Ja',
        no: 'Nein',
        cond: 'Mit Bedingungen',
      },
      titulo: 'Etwas teilen, das keine Webseite ist',
      ahora:
        'Heute öffnet WolfCore Dev HTTP-Tunnel für Ihre Sites. Für TCP, FTP, Datenbanken und SSH gibt Ihnen diese Anleitung den Befehl, den Sie selbst im Terminal ausführen: WolfCore Dev führt ihn nicht aus und öffnet keinen Port für Sie.',
      matrizTitulo: 'Was erlaubt welcher Anbieter?',
      colProveedor: 'Anbieter',
      colBd: 'Datenbank',
      leyenda:
        'Mit Bedingungen: Es hängt von Ihrem Tarif oder Konto ab oder davon, dass auch die verbindende Person ein Programm nutzt oder in Ihrem privaten Netz ist. Lesen Sie den Hinweis des jeweiligen Anbieters.',
      comandoNota: 'Führen Sie ihn selbst im Terminal aus; WolfCore Dev startet ihn nicht.',
      seguridad:
        'Geben Sie eine Datenbank, SSH oder FTP nicht ohne starke Passwörter ins Internet frei und lassen Sie sie nicht offen: Schließen Sie den Tunnel danach. Nutzen Sie, wenn möglich, ein privates Netz wie Tailscale.',
    },
    tuneles: {
      titulo: 'Tunnel-Leitfaden',
      copiar: 'Befehl kopieren',
    },
    http: {
      buscar: 'Nach Nummer, Name oder Text suchen',
      familia: 'Familie',
      todas: 'Alle',
      verMetodos: 'Methoden',
      verCodigos: 'Statuscodes',
      resultados: (n) => `${n} ${n === 1 ? 'Ergebnis' : 'Ergebnisse'}`,
      vacio: 'Nichts entspricht der Suche.',
      seguro: 'Sicher',
      noSeguro: 'Nicht sicher',
      idempotente: 'Idempotent',
      noIdempotente: 'Nicht idempotent',
      noEstandar: 'Nicht standardisiert',
      broma: 'Scherzcode (RFC 2324)',
      causas: 'Häufige Ursachen',
      solucion: 'So beheben Sie es',
      ejemplo: 'Beispiel',
      copiarEjemplo: 'Beispiel kopieren',
      probar: 'Ausprobieren',
      probarTitulo:
        'Dieses Beispiel im HTTP-Client ausprobieren (nichts wird gesendet, bis Sie auf Senden klicken)',
      servidorActivo: (puerto) =>
        `Beispielserver läuft auf 127.0.0.1:${puerto}, solange Sie den Leitfaden oder den HTTP-Client verwenden. Er ist nur von diesem Computer aus erreichbar und stoppt, wenn Sie gehen oder nach 10 Min. ohne Nutzung.`,
      sinTraduccion: 'In diese Sprache nicht übersetzt: wird auf Englisch angezeigt.',
      familias: {
        '1xx': '1xx Informativ',
        '2xx': '2xx Erfolg',
        '3xx': '3xx Umleitung',
        '4xx': '4xx Clientfehler',
        '5xx': '5xx Serverfehler',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Erstellen Sie ein leeres Repository.',
          primerCommit:
            'Machen Sie Ihren ersten Commit: Erstellen Sie eine Datei, bereiten Sie sie mit git add vor und speichern Sie sie mit git commit -m.',
          rama: 'Erstellen Sie einen neuen Branch und wechseln Sie dorthin.',
          commitEnRama:
            'Machen Sie einen Commit auf dem neuen Branch (neue Datei erstellen, vorbereiten und committen).',
          fusionar:
            'Wechseln Sie zurück zu main und führen Sie den neuen Branch mit git merge zusammen.',
          deshacer:
            'Machen Sie den letzten Commit auf main rückgängig und behalten Sie die Änderungen (git reset --soft HEAD~1).',
        },
        intro:
          'Üben Sie Git ohne Risiko: Dieser Simulator existiert nur im Arbeitsspeicher und berührt kein Repository und keine Datei auf Ihrem Computer. Geben Sie einen Befehl ein und sehen Sie, wie sich das Diagramm ändert.',
        prompt: 'Geben Sie einen Befehl ein, z. B.: git init',
        ejecutar: 'Ausführen',
        reiniciar: 'Von vorn beginnen',
        terminal: 'Übungsterminal',
        salidaVacia: 'Hier erscheint, was git ausgeben würde. Versuchen Sie git init.',
        ayudaTitulo: 'Verstandene Befehle',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status und reset sowie touch, echo Text > Datei, cat, ls und rm, um Dateien zum Arbeiten zu haben. Mit help sehen Sie die Liste.',
        diagrama: 'Diagramm der Commits und Branches',
        diagramaVacio:
          'Es gibt noch keine Commits. Erstellen Sie eine Datei, bereiten Sie sie mit git add vor und machen Sie Ihren ersten Commit.',
        diagramaAyuda:
          'Jeder Kreis ist ein Commit; die Beschriftungen zeigen die Branches und wo HEAD ist (der Punkt, an dem Sie arbeiten).',
        retosTitulo: 'Geführte Aufgaben',
        retoNumero: 'Aufgabe {n} von {total}',
        retoHecho: 'Aufgabe geschafft!',
        todosHechos:
          'Sie haben alle Aufgaben geschafft! Probieren Sie weiter selbst aus oder beginnen Sie von vorn.',
        verPista: 'Hinweis anzeigen',
        ocultarPista: 'Hinweis ausblenden',
        saltar: 'Aufgabe überspringen',
      },
      verSimulador: 'Simulator',
      buscar: 'Nach einem Thema oder Befehl suchen',
      verGuia: 'Leitfaden',
      verLaboratorio: 'Labor',
      todos: 'Alle',
      grupos: {
        basico: 'Grundlagen',
        ramas: 'Zweige',
        deshacer: 'Rückgängig machen',
        remotos: 'Remotes und Tags',
        github: 'GitHub',
      },
      resultados: (n) => `${n} ${n === 1 ? 'Thema' : 'Themen'}`,
      vacio: 'Nichts entspricht der Suche.',
      ejemplo: 'Beispiel',
      errores: 'Häufige Fehler',
      copiarEjemplo: 'Beispiel kopieren',
      peligroso: 'Gefährlich',
      sinTraduccion: 'In diese Sprache nicht übersetzt: wird auf Englisch angezeigt.',
      avisoGithub:
        'Dieser Teil ist nur eine Erklärung: WolfCore Dev legt keine Konten an, meldet sich nicht bei GitHub an und verwendet keine Tokens aus diesem Leitfaden. Die Namen und Werte in den Beispielen sind erfunden.',
      irLaboratorio: 'Im Labor üben',
      lab: {
        intro:
          'Ein Übungs-Repository und ein lokales „Remote“ in einem Ordner, der WolfCore Dev gehört. Es nutzt weder das Internet noch GitHub und berührt weder Ihre Projekte noch Ihre Git-Einstellungen.',
        sinGit: {
          titulo: 'Git ist nicht installiert',
          texto:
            'Das Labor verwendet das git Ihres Systems. Installieren Sie es mit der Schaltfläche (winget, nur für Ihren Benutzer); es wird erkannt, ohne WolfCore Dev neu zu starten.',
        },
        cargando: 'Labor wird vorbereitet…',
        reiniciar: 'Labor zurücksetzen',
        reiniciarAyuda: 'Löscht nur den Übungsordner und setzt ihn wie neu auf.',
        reiniciado: 'Labor zurückgesetzt.',
        version: (v) => `git ${v}`,
        ordenes: 'Befehle',
        mensaje: 'Commit-Nachricht',
        mensajePorDefecto: 'Übungsänderung',
        rama: 'Zweig',
        etiqueta: 'Tag',
        archivo: 'Datei',
        descripciones: {
          init: 'erstellt das Repository',
          status: 'zeigt, was sich geändert hat',
          add: 'bereitet diese Datei für den Commit vor',
          addTodo: 'bereitet alle Änderungen vor',
          commit: 'speichert das Vorbereitete mit seiner Nachricht',
          log: 'zeigt den Verlauf als Baum',
          diff: 'zeigt noch nicht vorbereitete Änderungen',
          diffStaged: 'zeigt bereits vorbereitete Änderungen',
          branch: 'listet die Zweige auf',
          branchN: 'erstellt einen Zweig, ohne dorthin zu wechseln',
          switch: 'wechselt zu diesem Zweig',
          switchC: 'erstellt den Zweig und wechselt dorthin',
          merge: 'führt diesen Zweig mit dem aktuellen zusammen',
          mergeAbort: 'bricht das laufende Zusammenführen ab',
          stash: 'legt Änderungen beiseite, ohne zu committen',
          stashList: 'listet das Beiseitegelegte auf',
          stashPop: 'holt das zuletzt Beiseitegelegte zurück',
          restore: 'verwirft die Änderungen an dieser Datei',
          restoreStaged: 'nimmt die Datei aus dem Vorbereiteten',
          resetSoft: 'macht den letzten Commit rückgängig und behält die Änderungen',
          revert: 'erstellt einen Commit, der den letzten aufhebt',
          remoteAdd: 'verbindet das lokale Remote „origin“',
          remoteV: 'zeigt die eingerichteten Remotes',
          fetch: 'lädt Neuerungen herunter, ohne sie zusammenzuführen',
          pull: 'lädt die Neuerungen herunter und führt sie zusammen',
          push: 'lädt den Zweig zum Remote hoch',
          pushTags: 'lädt die Tags zum Remote hoch',
          tag: 'listet die Tags auf',
          tagN: 'markiert den aktuellen Commit mit diesem Tag',
        },
        grupos: {
          basico: 'Grundlagen',
          ramas: 'Zweige',
          guardar: 'Speichern und rückgängig machen',
          remoto: 'Lokales Remote',
        },
        archivos: {
          titulo: 'Übungsdateien',
          ayuda: 'Nur diese Dateien können bearbeitet werden, mit Text von bis zu 2000 Zeichen.',
          guardar: 'Datei speichern',
          guardado: 'Datei gespeichert.',
          areaTexto: (n) => `Inhalt von ${n}`,
        },
        salida: 'Ausgabe',
        salidaVacia: 'Klicken Sie auf einen Befehl, um hier die Antwort von Git zu sehen.',
        codigo: (n) => (n === 0 ? 'Erfolgreich beendet' : `Mit Code ${n} beendet`),
        truncada: 'Die Ausgabe wurde gekürzt.',
        historial: 'Verlauf',
        historialVacio:
          'Es gibt noch keine Commits: Führen Sie git init, git add und git commit aus.',
        conflicto: {
          titulo: 'Geführte Übung: ein Konflikt',
          intro:
            'Zwei Zweige ändern dieselbe Zeile. Sie sehen, wie der Konflikt entsteht und wie man ihn löst.',
          paso: (n, total) => `Schritt ${n} von ${total}`,
          ejecutar: 'Diesen Schritt ausführen',
          hecho: 'Erledigt',
          reempezar: 'Neu beginnen',
          esperado: 'Git hat den Konflikt gemeldet: Das ist bei diesem Schritt zu erwarten.',
          elegir: {
            mia: 'Die von main behalten (grün)',
            otra: 'Die von rama-a behalten (rot)',
            ambas: 'Beide behalten',
          },
          final: 'Geschafft: Sie haben einen Konflikt gelöst. Sehen Sie sich den Verlauf an.',
          pasos: [
            {
              titulo: 'Labor vorbereiten',
              texto:
                'Das Labor wird zurückgesetzt und der erste Commit mit colores.txt („color: azul“) wird erstellt.',
            },
            {
              titulo: 'Zeile auf rama-a ändern',
              texto:
                'Der Zweig rama-a wird erstellt, die Zeile wird zu „color: rojo“ und per Commit gespeichert.',
            },
            {
              titulo: 'Dieselbe Zeile auf main ändern',
              texto:
                'Es geht zurück zu main, die Zeile wird zu „color: verde“ und per Commit gespeichert.',
            },
            {
              titulo: 'Merge versuchen',
              texto:
                'rama-a wird in main gemergt. Git kann nicht entscheiden, welche Zeile bleibt, und hinterlässt einen Konflikt.',
            },
            {
              titulo: 'Eine Version wählen',
              texto:
                'Wählen Sie, welche Version der Zeile bleibt. colores.txt enthält nun die Konfliktmarkierungen.',
            },
            {
              titulo: 'Lösung bestätigen',
              texto:
                'colores.txt wird vorgemerkt (add) und der Commit, der den Merge abschließt, wird erstellt.',
            },
          ],
          progreso: (n, total) => `${n} von ${total} Schritten erledigt`,
          queHace: 'Was es macht',
          porQueTitulo: 'Warum',
          porQue: [
            'Zum Üben braucht es ein Repository mit mindestens einem Commit: der gemeinsame Ausgangspunkt beider Branches.',
            'Ein Branch ist eine eigene Arbeitslinie: Was Sie hier ändern, berührt main erst beim Zusammenführen.',
            'Inzwischen geht auch main weiter und ändert DIESELBE Zeile: So entsteht der Konflikt.',
            'git merge versucht, beide Verläufe zu vereinen. Da beide dieselbe Zeile geändert haben, kann es nicht allein entscheiden und hält an.',
            'Einen Konflikt lösen heißt, die Datei zu bearbeiten und den endgültigen Text zu lassen: die Markierungen <<<<<<<, ======= und >>>>>>> entfernen.',
            'git add markiert den Konflikt als gelöst und der Commit beendet das Zusammenführen: Der Verlauf zeigt beide Branches vereint.',
          ],
          ordenes: 'Befehle in diesem Schritt',
          escribe: (archivo, texto) => `Schreibt in ${archivo}: „${texto}“`,
          reinicia: 'Setzt das Labor zurück (löscht nur den Übungsordner)',
          eligeAntes: 'Wählen Sie zuerst eine Version der Zeile.',
          resultado: 'Was git geantwortet hat',
          sinResultado:
            'Klicken Sie auf „Diesen Schritt ausführen“, dann sehen Sie hier neben dem Schritt die Antwort von git.',
          fallo:
            'Ein Befehl ist unerwartet fehlgeschlagen: Lesen Sie die Ausgabe und versuchen Sie „Neu beginnen“.',
          anterior: 'Zurück',
          siguiente: 'Weiter',
        },
        modos: 'Labormodus',
        modoGuiado: 'Geführte Übung',
        modoLibre: 'Freies Üben',
      },
    },
    exportar: {
      boton: 'Exportieren',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Dokument wird vorbereitet…',
      hecho: 'Anleitung exportiert',
      tituloHttp: 'Leitfaden zu HTTP-Statuscodes und -Methoden',
      tituloGit: 'Leitfaden zu Git und GitHub',
    },
  },
  editorCodigo: {
    intro: (mb) =>
      `Ein leichter Editor mit Hervorhebung für Textdateien bis ${mb} MB. Wählen Sie die Datei im Systemdialog; das Speichern verlangt immer eine Bestätigung und legt zuvor eine Kopie im Datenordner von WolfCore Dev ab.`,
    abrir: 'Datei öffnen…',
    abriendo: 'Wird geöffnet…',
    guardar: 'Speichern',
    guardando: 'Wird gespeichert…',
    recargar: 'Vom Datenträger neu laden',
    vacio: 'Öffnen Sie eine Datei, um mit dem Bearbeiten zu beginnen.',
    sinCambios: 'Keine Änderungen',
    conCambios: 'Nicht gespeicherte Änderungen',
    posicion: (linea, columna) => `Zeile ${linea}, Spalte ${columna}`,
    areaTexto: (nombre) => `Code-Editor: ${nombre}`,
    salirTeclado: 'Um den Editor mit der Tastatur zu verlassen, drücken Sie Esc und dann Tab.',
    guardado: 'Datei gespeichert.',
    copiaPrevia: (ruta) => `Sicherungskopie: ${ruta}`,
    cancelar: 'Abbrechen',
    enlaceDuro:
      'Diese Datei hat auf dem Datenträger mehr als einen Namen (ein Hardlink). Beim Speichern wird dieser Link getrennt: Die anderen Namen behalten den alten Inhalt.',
    saltosMixtos: {
      aviso: 'Diese Datei mischt Zeilenenden. Beim Speichern werden alle auf LF vereinheitlicht.',
      aceptar: 'Ich stimme der Vereinheitlichung der Zeilenenden zu',
    },
    envGestor: {
      aviso:
        'Die .env-Dateien werden in den Projektvariablen bearbeitet, mit ihrem Ablauf für Geheimnisse. Die Schaltfläche öffnet die .env im Projektstamm, die nicht unbedingt die Datei ist, die Sie öffnen wollten.',
      boton: 'Die .env im Projektstamm öffnen',
    },
    huellaPerdida:
      'Gespeichert, aber der neue Fingerabdruck konnte nicht gelesen werden: Die Datei wurde neu geladen.',
    confirmarGuardar: {
      titulo: 'Änderungen speichern',
      texto: (nombre) =>
        `${nombre} wird gleich geschrieben. Zuvor wird eine Kopie des aktuellen Stands auf dem Datenträger im Datenordner von WolfCore Dev gespeichert.`,
      boton: 'Mit Sicherungskopie speichern',
    },
    refuerzo: {
      abrirTitulo: 'Sensible Datei',
      guardarTitulo: 'Eine sensible Datei speichern',
      secreto:
        'Diese Datei enthält anscheinend Geheimnisse (private Schlüssel, Tokens oder Zugangsdaten). Ihr Inhalt wird auf dem Bildschirm angezeigt.',
      datosReales:
        'Diese Datei gehört zu einer Site, die als Site mit echten Daten markiert ist. Eine falsche Änderung kann echte Informationen betreffen.',
      instruccion: (nombre) => `Geben Sie zum Fortfahren den Dateinamen ein: ${nombre}`,
      etiqueta: 'Dateiname',
      abrirBoton: 'Trotzdem öffnen',
      guardarBoton: 'Trotzdem speichern',
    },
    cambioExterno: {
      titulo: 'Die Datei wurde außerhalb des Editors geändert',
      texto:
        'Ein anderes Programm hat sie seit dem Öffnen geändert, daher wurde nichts gespeichert. Sie können sie neu laden (Ihre Änderungen gehen verloren) oder mit dem überschreiben, was Sie hier haben.',
      recargar: 'Neu laden und meine Änderungen verwerfen',
      sobrescribir: 'Überschreiben…',
      sobrescribirTitulo: 'Datei überschreiben',
      sobrescribirTexto:
        'Die Änderungen des anderen Programms gehen verloren. Sein aktueller Inhalt bleibt in der Sicherungskopie.',
      sobrescribirBoton: 'Ja, überschreiben',
      volver: 'Zurück',
    },
    descartar: {
      titulo: 'Nicht gespeicherte Änderungen',
      texto:
        'Im Editor gibt es nicht gespeicherte Änderungen. Wenn Sie fortfahren, gehen sie verloren.',
      confirmar: 'Änderungen verwerfen',
      seguir: 'Weiter bearbeiten',
    },
    cm: {
      'Control character': 'Steuerzeichen',
      'Selection deleted': 'Auswahl gelöscht',
      'Go to line': 'Gehe zu Zeile',
      go: 'los',
      Find: 'Suchen',
      Replace: 'Ersetzen',
      next: 'weiter',
      previous: 'zurück',
      all: 'alle',
      'match case': 'Groß-/Kleinschreibung',
      regexp: 'RegExp',
      'by word': 'ganzes Wort',
      replace: 'ersetzen',
      'replace all': 'alle ersetzen',
      close: 'schließen',
      'current match': 'aktueller Treffer',
      'on line': 'in Zeile',
      'replaced match on line $': 'Treffer in Zeile $ ersetzt',
      'replaced $ matches': '$ Treffer ersetzt',
      'folded code': 'eingeklappter Code',
      unfold: 'ausklappen',
      to: 'bis',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      'Das Laufwerk wird analysiert: das kann eine halbe Minute dauern. Sie können jederzeit abbrechen.',
    nadaQueLiberar:
      'Das Markierte gibt keinen Speicherplatz frei (0 B): dort gibt es nichts zu bereinigen.',
    intro:
      'Zuerst wird analysiert und angezeigt, wie viel jeder Eintrag belegt. Nichts wird gelöscht, bevor Sie bestätigen, und es läuft nie von selbst oder im Hintergrund.',
    analizar: 'Analysieren',
    analizando: 'Wird analysiert…',
    cancelarAnalisis: 'Abbrechen',
    analisisCancelado:
      'Analyse abgebrochen: Es werden nur die abgeschlossenen Kategorien angezeigt.',
    ilegibles: (n: number) =>
      n === 1
        ? '1 Element konnte nicht gelesen werden (keine Berechtigung oder in Verwendung) und wurde übersprungen.'
        : `${n} Elemente konnten nicht gelesen werden (keine Berechtigung oder in Verwendung) und wurden übersprungen.`,
    vacio: 'Es gibt nichts zu bereinigen.',
    categorias: {
      temp: {
        nombre: 'Temporäre Dateien',
        ayuda:
          'Dateien in Ihrem TEMP-Ordner, die älter als 24 Stunden sind. Endgültig gelöscht; sie entstehen von selbst neu.',
      },
      'cache-chrome': {
        nombre: 'Google-Chrome-Cache',
        ayuda: 'Nur die Cache-Ordner jedes Profils; nie Cookies, Passwörter oder Verlauf.',
      },
      'cache-edge': {
        nombre: 'Microsoft-Edge-Cache',
        ayuda: 'Nur die Cache-Ordner jedes Profils; nie Cookies, Passwörter oder Verlauf.',
      },
      'cache-brave': {
        nombre: 'Brave-Cache',
        ayuda: 'Nur die Cache-Ordner jedes Profils; nie Cookies, Passwörter oder Verlauf.',
      },
      'cache-firefox': {
        nombre: 'Firefox-Cache',
        ayuda: 'Nur der Ordner cache2 jedes Profils; nie Cookies, Passwörter oder Verlauf.',
      },
      'wolfcore-descargas': {
        nombre: 'Zwischengespeicherte Downloads von WolfCore Dev',
        ayuda:
          'Lose Archive, die nicht mehr verwendet werden. Werden in den Papierkorb verschoben.',
      },
      'wolfcore-registros': {
        nombre: 'Protokolle von WolfCore Dev',
        ayuda: 'Protokolle, die älter als 30 Tage sind. Werden in den Papierkorb verschoben.',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda: 'Optional. Windows erzeugt es neu, aber WolfCore Dev muss als Administrator laufen.',
      },
      papelera: {
        nombre: 'Papierkorb',
        ayuda: 'Leert den Papierkorb aller Laufwerke. Kann nicht rückgängig gemacht werden.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'Browser geöffnet oder im Hintergrund aktiv: Schließen Sie ihn vollständig, um seinen Cache zu bereinigen (in Edge auch den Startbeschleuniger und Hintergrunderweiterungen ausschalten)',
      'requiere-admin': 'Erfordert, dass WolfCore Dev als Administrator läuft',
      'ruta-vetada': 'Geschützter Pfad: nicht bereinigt',
      'temp-no-seguro':
        'Die Variable TEMP verweist auf einen Ordner, der nicht der temporäre Ordner des Benutzers ist (Dokumente, ein ganzes Laufwerk, ein Netzwerkpfad…): nicht bereinigt',
    },
    borradoDefinitivo: 'Endgültig gelöscht (sie entstehen von selbst neu)',
    borradoPapeleraVaciar: 'Werden endgültig gelöscht: nicht wiederherstellbar',
    borradoPapelera: 'In den Systempapierkorb verschoben',
    archivos: (n) => (n === 1 ? '1 Datei' : `${n} Dateien`),
    carpetas: 'Nach Ordner',
    truncado:
      'Die Analyse wurde an einer Grenze (Dateien, durchsuchte Ordner oder Zeit) beendet, damit sie nicht zu lange dauert: Es gibt mehr als angezeigt.',
    marcadas: (n, t) => `${n} von ${t} Kategorien ausgewählt`,
    total: (b) => `Etwa ${b} würden freigegeben`,
    limpiando: 'Wird bereinigt…',
    progresoArchivos: (a, b) => `${a} von ${b} Dateien verarbeitet`,
    progresoBytes: (a, b) => `${a} von etwa ${b} freigegeben`,
    limpiar: 'Auswahl bereinigen',
    confirmarTitulo: 'Diese Kategorien bereinigen?',
    confirmarTexto: (n) => `${n} Kategorien werden bereinigt.`,
    vaciarPapeleraAviso: 'Das Leeren des Papierkorbs kann nicht rückgängig gemacht werden.',
    confirmarDefinitivo:
      'TEMP und Caches werden endgültig gelöscht (sie entstehen von selbst neu).',
    confirmarPapelera: 'Protokolle und Downloads von WolfCore Dev kommen in den Papierkorb.',
    confirmarPrefetch:
      'Prefetch: Windows erzeugt es neu, aber die ersten Programmstarts können etwas langsamer sein.',
    confirmar: 'Ja, bereinigen',
    cancelar: 'Abbrechen',
    detener: 'Bereinigung stoppen',
    resultadoTitulo: 'Ergebnis',
    liberado: (b) => `Freigegeben: ${b}`,
    enPapelera: (b) =>
      `Davon liegen ${b} im Papierkorb (der Platz wird frei, wenn Sie ihn leeren).`,
    saltados: (n) => `Übersprungene Dateien: ${n}`,
    cancelado: 'Bereinigung abgebrochen: Bereits Gelöschtes bleibt gelöscht.',
    topeEjecucion:
      'Eine Grenze dieses Durchlaufs wurde erreicht (Dateien oder Zeit): Analysieren und bereinigen Sie erneut, um fortzufahren.',
    registroFallido:
      'Das Bereinigungsprotokoll konnte nicht mehr geschrieben werden, daher wurde die Bereinigung beendet: Was gelöscht wurde, ist bis dahin protokolliert.',
    motivos: {
      'en-uso': 'In Verwendung',
      enlace: 'Verknüpfung oder Reparsepunkt (nicht verfolgt)',
      protegido: 'Geschützt (.env, FlyEnv oder Ähnliches)',
      cambio: 'Seit der Analyse geändert',
      'sin-papelera': 'Kein Papierkorb verfügbar',
      ilegible: 'Konnte nicht gelesen werden',
      error: 'Fehler beim Löschen',
    },
    verRegistros: 'Protokolle anzeigen',
    registroEn: (r) => `Protokoll dieser Bereinigung: ${r}`,
    otraVez: 'Neu beginnen',
    protegidas:
      'Nie angetastet: Daten, Sicherungen, Projekte, Datenbanken oder .env-Dateien. Verknüpfungen werden nicht verfolgt, und nichts außerhalb der Pfade dieser Liste wird berührt.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Analysierte Kategorien: ${hechas} von ${total}. Jede erscheint unten, sobald sie abgeschlossen ist.`,
  },
  temasUi: {
    modo: 'Wie das Design gewählt wird',
    modoFijo: 'Design wählen',
    modoSistema: 'System folgen',
    modoSistemaAyuda:
      'Das Design wechselt mit dem hellen oder dunklen Modus Ihres Systems. Klicken Sie ein helles Design für den hellen Modus und ein dunkles für den dunklen Modus an.',
    paraClaro: 'Heller Modus',
    paraOscuro: 'Dunkler Modus',
    buscar: 'Design suchen',
    sinResultados: 'Kein Design passt zur Suche.',
    grupos: { claro: 'Hell', oscuro: 'Dunkel', degradado: 'Mit Farbverlauf' },
    grupoDegradadoAyuda:
      'Ein sanfter Farbverlauf im Hintergrund und deckende Karten darüber, damit der Text scharf bleibt.',
    nombres: {
      claro: 'WolfCore Hell',
      oscuro: 'WolfCore Dunkel',
      aurora: 'Polarlicht',
      atardecer: 'Sonnenuntergang',
      oceano: 'Ozean',
      bosque: 'Wald',
      lavanda: 'Lavendel',
      medianoche: 'Mitternacht',
    },
    elegir: (nombre: string) => `Design ${nombre} verwenden`,
    activo: 'Aktiv',
    origen: (nombre: string, licencia: string) => `Palette ${nombre} · ${licencia}`,
    propio: 'WolfCore-Design',
    acentoDelTema: 'Vom Design',
    cristalSoloWolfcore: 'Nur in den Designs WolfCore Hell und Dunkel verfügbar.',
    masTemas: 'Weitere Designs…',
    personalizar: 'Liste anpassen',
    personalizarAyuda:
      'Haken Sie die Designs an, die Sie sehen möchten. Ausgeblendete Designs verschwinden aus der Galerie und den Menüs; Sie können sie jederzeit wieder einblenden.',
    listo: 'Fertig',
    conteo: (visibles: number, total: number) => `${visibles} von ${total} sichtbar`,
    mostrarTodos: 'Alle anzeigen',
    enLista: (nombre: string) => `Design ${nombre} in der Liste anzeigen`,
    oculto: 'Ausgeblendet',
    fijo: 'Fest',
    fijoBase: 'Die WolfCore-Basisdesigns werden immer angezeigt.',
    fijoActivo: 'Dieses Design ist in Gebrauch und kann nicht ausgeblendet werden.',
    fijoSistema: 'Es wird bei „Dem System folgen“ verwendet und kann nicht ausgeblendet werden.',
  },
  grabacionExtra: {
    resolucion: 'Ausgabeauflösung',
    resoluciones: {
      original: 'Original',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'Unten rechts',
      'inf-izq': 'Unten links',
      'sup-der': 'Oben rechts',
      'sup-izq': 'Oben links',
    },
    tamanos: { pequena: 'Klein', mediana: 'Mittel', grande: 'Groß' },
    agrandar: 'Vergrößern, wenn die Quelle kleiner ist',
    agrandarAyuda:
      'Ohne diese Option wird eine kleinere Quelle in ihrer eigenen Größe aufgenommen (Vergrößern fügt keine Details hinzu).',
    estimacionSinOrigen:
      'Wählen Sie aus, was aufgenommen wird, um die geschätzte Größe pro Minute zu sehen.',
    formato: 'Format',
    mp4NoDisponible: 'MP4 ist auf diesem Computer nicht verfügbar: Aufnahme in WebM.',
    formatoAyuda:
      'WebM (VP9 mit Opus) funktioniert immer. MP4 (H.264 mit AAC) kodiert die App selbst, ohne externe Programme, und es läuft in fast jedem Player.',
    camara: 'Webcam einblenden',
    camaraAyuda:
      'Verwendet die Standardkamera; das System kann um Erlaubnis bitten. Sie ist nur während der Aufnahme an.',
    camaraEsquina: 'Ecke der Kamera',
    camaraTamano: 'Größe der Kamera',
    soloWindows: 'Nur Windows',
    windowsMac: 'Windows und macOS',
    clicsNota:
      'Klicks hervorheben und Tasten anzeigen ist nicht verfügbar: Außerhalb der App lässt das System sie ohne separates Programm nicht zuverlässig auslesen.',
    formatoNota:
      'Gespeichert als WebM oder, wenn Ihr Computer es unterstützt, als MP4. In der Vorschau können Sie Anfang und Ende kürzen und ein kurzes GIF exportieren. Alles geschieht auf diesem Computer: Nichts wird hochgeladen.',
    alternativaNota: 'Wenn Sie möchten, hat Ihr System auch eine eigene Aufnahmefunktion:',
    editar: 'Kürzen und exportieren',
    inicio: 'Anfang (s)',
    fin: 'Ende (s)',
    marcarInicio: 'Anfang hier',
    marcarFin: 'Ende hier',
    rangoInvalido:
      'Wählen Sie einen Anfang vor dem Ende, mit mindestens einer halben Sekunde Abstand.',
    recortar: 'Kürzen',
    recortarAyuda:
      'Der gewählte Abschnitt wird neu aufgenommen (das dauert so lange wie er) und ersetzt die ungespeicherte Aufnahme.',
    recortada: 'Fertig: Die Aufnahme wurde gekürzt.',
    cancelar: 'Abbrechen',
    gif: 'GIF',
    gifFps: 'Bilder pro Sekunde',
    gifAncho: 'Breite',
    gifExportar: 'Als GIF exportieren…',
    gifGuardado: 'GIF gespeichert unter',
    errorEdicion: 'Konnte nicht abgeschlossen werden. Versuchen Sie einen kürzeren Abschnitt.',
    vistaFormatoNota: 'WebM öffnet sich in Browsern und VLC, MP4 in fast jedem Player.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `Ausgabe: ${ancho}×${alto} bei ${fps} fps, etwa ${tamano} pro Minute.`,
    recortando: (pct: number) => `Wird gekürzt… ${pct} %`,
    gifAyuda: (max: number) => `Aus dem gewählten Abschnitt, höchstens ${max} s und ohne Ton.`,
    gifProgreso: (n: number, total: number) => `Bild ${n} von ${total}…`,
    gifRecortado: (max: number) =>
      `Der Abschnitt ist länger als ${max} s: Das GIF nutzt nur die ersten ${max} s.`,
  },
  preferencias: {
    efectoCristal: 'Glaseffekt',
    efectoCristalAyuda:
      'Ein sanfter Farbverlauf im Hintergrund und leicht durchscheinende Flächen, ohne Weichzeichnung, damit der Text scharf bleibt. Schaltet sich selbst ab, wenn Ihr Computer weniger Transparenz verlangt.',
    traduccionParcial: 'Teilweise übersetzt',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: 'Willkommensrundgang',
    asistenteAyuda:
      'Sehen Sie sich den Rundgang durch die wichtigsten Bildschirme erneut an: Dienste, Projekte, Datenbanken, Werkzeuge und Doctor.',
    asistenteAbrir: 'Rundgang ansehen',
    avanzadas: 'Erweiterte Bereiche anzeigen',
    avanzadasAyuda:
      'Fügt der Seitenleiste die selten genutzten Bildschirme hinzu, etwa Container. Sie sind auch mit Strg+K erreichbar.',
    animacionInicio: 'Startanimation',
    animacionInicioAyuda:
      'Zeichnet beim Öffnen der Anwendung das Logo mit einem leuchtenden Strich. Mit einem Klick wird sie übersprungen. Wenn Windows weniger Bewegung verlangt, erscheint nur eine kurze Überblendung.',
  },
  paleta: {
    irAServicio: (nombre) => `Zum Dienst ${nombre}`,
    irAProyecto: (nombre) => `Zum Projekt ${nombre}`,
    versionesDe: (nombre) => `Versionen von ${nombre}`,
    asistente: 'Willkommensrundgang ansehen',
  },
  env: {
    bloques: {
      meilisearch: 'Meilisearch (mit seinem Schlüssel)',
    },
  },
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Noch keine Datenbank-Engine',
      texto:
        'Installieren Sie MySQL, MariaDB, PostgreSQL oder MongoDB unter Dienste, um die Datenbanken Ihrer Projekte zu erstellen und zu verwalten.',
      accion: 'Zu den Diensten',
      externos: (n: string) =>
        `Auf diesem Computer gibt es bereits ${n} aus einem anderen Programm, aber WolfCore Dev verwaltet keine externen Engines. Installieren Sie unter Dienste eine eigene, um hier Datenbanken zu erstellen, zu sichern und wiederherzustellen.`,
    },
    serviciosVacio: {
      titulo: 'Noch keine Dienste installiert',
      texto:
        'Dienste (Nginx, PHP, Datenbanken…) lassen Ihre Sites laufen. Beginnen Sie mit Nginx und PHP oder mit einer Datenbank.',
      accion: 'Dienst installieren',
    },
    registrosSinFuentes: {
      titulo: 'Noch keine Protokolle',
      texto:
        'Protokolle erscheinen, sobald ein Dienst, eine Site oder ein Prozess seine erste Zeile schreibt. Starten Sie einen Dienst und kommen Sie zurück.',
      accion: 'Zu den Diensten',
    },
    registrosElegir: {
      titulo: 'Protokoll wählen',
      texto: 'Wählen Sie oben in der Auswahl eine Quelle, um ihre Zeilen live zu verfolgen.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Noch keine Dumps eingetroffen',
      texto:
        'Wenn eine Site dump(), dd() oder wd() ausführt, erscheint der Dump sofort hier. Öffnen Sie Ihre Site und führen Sie diesen Code aus.',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'Erfassung ist aus',
      texto:
        'Bei eingeschalteter Erfassung kommen die dump()- und dd()-Aufrufe Ihrer Sites hier an, ohne den Browser anzufassen. Schalten Sie sie ein und starten Sie eine Site.',
      accion: 'Erfassung einschalten',
    },
    depuracionElegir: {
      titulo: 'Dump wählen',
      texto: 'Wählen Sie einen Dump aus der Liste, um Inhalt, Datei und Quell-URL zu sehen.',
      accion: '',
    },
    erroresVacio: {
      titulo: 'Keine Fehler in den Protokollen',
      texto:
        'Fehler von PHP, Nginx und Projekten erscheinen hier gruppiert, sobald sie geschrieben werden. Eine leere Liste ist eine gute Nachricht.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Fehler wählen',
      texto:
        'Wählen Sie einen Fehler aus der Liste, um seinen Trace zu sehen und die Datei im Editor zu öffnen.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Noch keine Prüfung durchgeführt',
      texto:
        'Doctor prüft Ports, hosts, Zertifikate und Versionen und sagt Ihnen, wie Sie beheben, was fehlschlägt. Führen Sie die erste Prüfung durch.',
      accion: 'Jetzt prüfen',
    },
    doctorSinHallazgos: {
      titulo: 'Alles in Ordnung',
      texto:
        'Die letzte Prüfung hat keine Probleme gefunden. Prüfen Sie erneut, falls etwas nicht mehr reagiert.',
      accion: 'Erneut prüfen',
    },
    contenedoresVacio: {
      titulo: 'Keine Container',
      texto:
        'Die Docker- oder Podman-Container dieses Computers erscheinen hier. Erstellen Sie einen mit docker run oder docker compose und klicken Sie auf Aktualisieren.',
      accion: 'Aktualisieren',
    },
    avisos: {
      titulo: 'Keine Hinweise',
      texto: 'Dienstausfälle, belegte Ports und ablaufende Zertifikate erscheinen hier.',
      accion: '',
    },
    instantaneas: {
      titulo: 'Noch keine Schnappschüsse',
      texto:
        'Ein Schnappschuss sichert den Zustand dieser Datenbank, damit Sie zurückkehren können, falls etwas schiefgeht. Erstellen Sie den ersten mit der Schaltfläche oben.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'Dieser Server hat keine eigenen Datenbanken',
      texto:
        'Erstellen Sie eine Datenbank für Ihr Projekt oder importieren Sie einen vorhandenen Dump.',
      accion: 'Datenbank erstellen',
    },
    iaNube: {
      titulo: 'Noch keine KI-Anbieter',
      texto:
        'Ein Anbieter (OpenAI, Anthropic, OpenRouter und andere) lässt Ihre Agenten Cloud-Modelle nutzen. Der Schlüssel wird verschlüsselt auf diesem Computer gespeichert.',
      accion: 'Eigenen Anbieter hinzufügen',
    },
    iaSinModelos: {
      titulo: 'Noch keine lokalen Modelle',
      texto: 'Laden Sie ein Modell aus der Liste unten herunter, um es offline zu nutzen.',
      accion: '',
    },
    versiones: {
      titulo: 'Keine Versionen zum Anzeigen',
      texto:
        'Die Liste wird aus dem offiziellen Katalog heruntergeladen. Prüfen Sie Ihre Verbindung und aktualisieren Sie die Liste.',
      accion: 'Liste aktualisieren',
    },
    buscar: {
      titulo: 'Keine Treffer',
      texto:
        'Nichts im Ordner entspricht Ihrer Suche. Versuchen Sie andere Wörter, deaktivieren Sie „Groß-/Kleinschreibung beachten“ oder prüfen Sie die Dateifilter.',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Falls Sie die Logo-Animation beim Öffnen nicht möchten, schalten Sie sie unter Einstellungen › Darstellung aus.',
    titulo: 'Willkommensrundgang',
    saltar: 'Später',
    terminar: 'Los geht’s',
    cerrar: 'Rundgang schließen',
    reabrir:
      'Drücken Sie Esc zum Verlassen. Sie können ihn unter Einstellungen › Darstellung erneut ansehen.',
    ir: (destino) => `Zu ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Willkommen bei WolfCore Dev',
        texto:
          'Ihre lokale Entwicklungsumgebung in einem einzigen Fenster: Dienste, .test-Sites mit HTTPS, Datenbanken, E-Mail und Werkzeuge. Dieser Rundgang dauert eine Minute und ändert nichts auf Ihrem Computer.',
      },
      servicios: {
        titulo: 'Dienste',
        texto:
          'Schalten Sie hier Nginx, PHP und die Datenbanken mit einem Schalter ein. Sind sie noch nicht installiert, lädt der Tab Versionen sie mit geprüfter Prüfsumme herunter.',
      },
      proyectos: {
        titulo: 'Projekte',
        texto:
          'Erstellen Sie ein neues Projekt oder importieren Sie einen Ordner oder ein Repository. Jede Site erhält ihre eigene .test-Adresse mit HTTPS.',
      },
      bases: {
        titulo: 'Datenbanken',
        texto:
          'Erstellen Sie Datenbanken, importieren und exportieren Sie Dumps und sichern und stellen Sie wieder her, ohne die App zu verlassen.',
      },
      herramientas: {
        titulo: 'Werkzeuge und Strg+K',
        texto:
          'Editor, Suche, Vergleich, Passwörter, Bilder und mehr, nach Bereichen gruppiert. Drücken Sie auf jedem Bildschirm Strg+K, um direkt zu dem zu springen, was Sie brauchen.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Er prüft Ports, hosts, Zertifikate und Versionen und schlägt vor, wie Sie beheben, was fehlschlägt. Öffnen Sie ihn, wenn etwas nicht reagiert.',
      },
      listo: {
        titulo: 'Alles bereit',
        texto:
          'Beginnen Sie damit, einen Dienst einzuschalten oder Ihr erstes Projekt zu erstellen. Sie können diesen Rundgang unter Einstellungen › Darstellung erneut ansehen.',
      },
    },
  },
  perfiles: {
    avisos: { instancia_no_incluida: p11cDe.ui.respaldo.instanciaNoIncluida },
    asistente: {
      versiones: {
        sustituida: (v) => `Sie ist nicht mehr im Katalog: Stattdessen wird ${v} installiert.`,
      },
      resultado: {
        sustituida: (v) => `Anstelle der Version des Profils wurde ${v} installiert.`,
      },
    },
    motivos: {
      version_sustituida:
        'Diese Version ist nicht mehr im Katalog: Es wurde die neueste derselben Nebenversion (zum Beispiel 8.3) installiert.',
    },
  },
  inspectorHttp: {
    intro:
      'Empfangen Sie Webhooks und Testanfragen an einer Adresse auf diesem Computer und sehen Sie sie sofort. Alles bleibt im Arbeitsspeicher: Nichts wird auf die Festplatte geschrieben, außer Sie exportieren es.',
    control: 'Inspektor-Steuerung',
    escuchando: 'Lauscht nur auf diesem Computer (127.0.0.1)',
    detenido: 'Gestoppt',
    puerto: 'Port',
    puertoAuto: 'Automatisch',
    iniciar: 'Starten',
    detener: 'Stoppen',
    urlCubo: 'Senden an',
    copiarUrl: 'Adresse kopieren',
    tunelActivo: 'Im Internet freigegeben:',
    tunel: 'Über einen Tunnel freigeben',
    respuestaBoton: (codigo: number) => `Antwort: ${codigo}`,
    exportar: 'Exportieren',
    exportarJson: 'JSON',
    exportarHar: 'HAR (Browser-Entwicklertools)',
    exportado: 'Datei gespeichert. Sensible Header sind ausgeblendet.',
    limpiar: 'Leeren',
    recuento: (n: number, tam: string) => `${n} ${n === 1 ? 'Anfrage' : 'Anfragen'} · ${tam}`,
    tope: 'Es werden höchstens 200 Anfragen oder 20 MB gespeichert (die ältesten zuerst entfernt) und 1 MB Body pro Anfrage. Stoppt beim Schließen des Werkzeugs oder der App.',
    vacioTitulo: 'Noch ist nichts eingegangen',
    vacioTextoActivo: 'Senden Sie eine Anfrage an die Adresse oben: Sie erscheint hier sofort.',
    vacioTextoApagado:
      'Klicken Sie auf „Starten“, um Anfragen an einer lokalen Adresse zu empfangen.',
    ejemplo: 'Aus einem Terminal testen',
    lista: 'Empfangene Anfragen',
    detalle: 'Details der Anfrage',
    seleccione: 'Wählen Sie eine Anfrage, um ihre Details zu sehen.',
    desde: (ip: string, hora: string) => `von ${ip} · ${hora}`,
    copiarCurl: 'Als cURL kopieren',
    curlCopiado: 'cURL kopiert; sensible Werte erscheinen als <secreto>.',
    curlConSecretos: 'cURL mit den sensiblen Werten kopiert, die Sie eingeblendet haben.',
    pestanas: {
      cuerpo: 'Body',
      cabeceras: 'Header',
      consulta: 'Query',
      firma: 'Signatur',
      reenviar: 'Erneut senden',
    },
    sinCuerpo: 'Die Anfrage hat keinen Body.',
    sinConsulta: 'Die Anfrage hat keine Query-Parameter.',
    verComo: 'Anzeigen als',
    vistas: { json: 'JSON', form: 'Formular', texto: 'Text', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Body gekürzt: Das erste MB von ${tam} wurde gespeichert.`,
    hexRecortado: (tam: string) => `Die ersten ${tam} werden angezeigt.`,
    oculta: 'Ausgeblendet, da sensibel',
    mostrar: 'Anzeigen',
    ocultar: 'Ausblenden',
    firma: {
      esquema: 'Anbieter der Signatur',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'Header mit der Signatur',
      secreto: 'Webhook-Secret',
      verificar: 'Prüfen',
      ayuda:
        'GitHub signiert in X-Hub-Signature-256 und Stripe in Stripe-Signature. Das Secret wird nur für diese Prüfung verwendet: Es wird weder gespeichert noch protokolliert.',
      ok: 'Gültige Signatur: Der Body wurde nicht verändert und stammt von jemandem, der das Secret kennt.',
      noCoincide: 'Die Signatur passt nicht zu diesem Secret.',
      sinCabecera: (c: string) => `Die Anfrage enthält den Header ${c} nicht.`,
      truncado: 'Prüfung nicht möglich: Der Body ist gekürzt.',
      formato: 'Der Signatur-Header hat nicht das erwartete Format.',
      antigua: (s: number) =>
        `Der signierte Zeitstempel ist ${s} s alt: Stripe lehnt solche ab, die älter als 300 s sind.`,
    },
    reenviarAyuda:
      'Wird mit derselben Methode, denselben Headern und demselben Body an die eingegebene URL gesendet (nur http und https; höchstens 10 s).',
    incluirSensibles: (n: number) => `Sensible Header einschließen (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie und Signaturen werden unverändert an die Ziel-URL gesendet: Tun Sie das nur, wenn sie Ihnen gehört.',
    cabeceraNoValida: (n: string) =>
      `Ungültiger Header: ${n}. Der Wert erlaubt nur lateinische Zeichen (kein „€“, „✓“ und keine Emojis).`,
    noReenviable:
      'Diese Anfrage kann nicht erneut gesendet werden: Ihr Body ist gekürzt oder binär.',
    urlDestino: 'Ziel-URL',
    urlDestinoEj: 'Z. B.: http://localhost:8000/webhook',
    reenviar: 'Erneut senden',
    respuestaTitulo: 'Antwort an den Absender',
    respuestaAyuda:
      'Was der Absender der Anfrage erhält: Statuscode, Header und Body (bis zu 64 KB).',
    codigo: 'Statuscode',
    cabeceras: 'Header',
    cuerpo: 'Body',
    guardarRespuesta: 'Antwort speichern',
    respuestaGuardada: 'Antwort gespeichert.',
    tuneles: {
      titulo: 'Webhook-Inspektor',
      inactivo:
        'Der Inspektor lauscht nicht. Starten Sie ihn unter Werkzeuge › HTTP-Client › Webhook-Inspektor und klicken Sie erneut auf „Über einen Tunnel freigeben“.',
      texto: (p: number) =>
        `Lauscht auf Port ${p} dieses Computers. Ein Tunnel gibt ihm eine öffentliche Adresse, um echte Webhooks von GitHub, Stripe oder anderen Diensten zu empfangen.`,
      puerto: 'Lokaler Port',
      publica: 'Öffentliche Adresse',
      proveedor: 'Anbieter',
      abrir: 'Tunnel öffnen',
      abriendo: 'Wird geöffnet…',
      cerrar: 'Tunnel schließen',
      volver: 'Zurück zum Inspektor',
      detener: 'Inspektor stoppen',
      nota: 'Der Tunnel wird geschlossen, wenn Sie den Inspektor stoppen oder die App schließen.',
      confirmarTitulo: 'Inspektor im Internet freigeben?',
      confirmarTexto: (p: number) =>
        `Jeder, der die Adresse kennt, kann Anfragen an Port ${p} dieses Computers senden und erhält die konfigurierte Antwort. Sonst wird nichts auf dem Computer freigegeben.`,
    },
  },
  registroSql: {
    boton: 'Abfrageprotokoll',
    titulo: (nombre: string) => `Abfrageprotokoll · ${nombre}`,
    descripcion:
      'Zeichnet jede Abfrage auf, die der Server erhält, damit Sie live sehen, was Ihre Anwendung tut. Die Änderung gilt für den gesamten Server und ist nur bei Servern verfügbar, die WolfCore Dev verwaltet.',
    cargando: 'Protokollstatus wird gelesen…',
    estadoTitulo: 'Protokollstatus',
    estadoActivo: 'Alle Abfragen werden protokolliert',
    estadoApagado: 'Protokoll aus',
    apagaEn: (min: number) => `Schaltet sich in ${min} min selbst aus.`,
    fines: {
      usuario: 'Sie haben es ausgeschaltet.',
      plazo: 'Es hat sich nach Ablauf der Zeit selbst ausgeschaltet.',
      tope: 'Es hat sich beim Erreichen der Größengrenze selbst ausgeschaltet.',
      arranque:
        'Es hat sich selbst abgeschaltet: Es war aus einer früheren Sitzung noch eingeschaltet.',
      cierre: 'Es wurde beim Schließen der App ausgeschaltet.',
    },
    noGestionada:
      'Dieser Server wird nicht von WolfCore Dev verwaltet: Das Einschalten seines Protokolls würde die Einstellungen eines anderen Programms ändern, daher wird es hier nicht angeboten.',
    avisoSensible:
      'Das Protokoll speichert jede Abfrage mit ihren Werten (E-Mail-Adressen, gehashte Passwörter, personenbezogene Daten) und wächst schnell: Verwenden Sie es nur, solange Sie es brauchen. Es schaltet sich selbst aus, hat eine Größengrenze und wird im Protokollordner von WolfCore Dev abgelegt.',
    avisoSinValores:
      'Dieser Server enthält Datenbanken mit echten Daten: Abfragen werden ohne ihre Werte angezeigt. Das Protokoll schaltet sich selbst aus und hat eine Größengrenze.',
    minutos: 'Ausschalten nach (min)',
    activar: 'Protokoll einschalten',
    desactivar: 'Protokoll ausschalten',
    borrar: 'Protokoll löschen',
    tamano: (actual: string, tope: string) => `Datei: ${actual} von höchstens ${tope}`,
    confirmarTitulo: 'Protokoll für den gesamten Server ändern?',
    confirmarBorrarTitulo: 'Protokolldatei löschen?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} protokolliert ${min} min lang alle Abfragen auf allen Datenbanken; danach schaltet es sich selbst aus.`,
    confirmarDesactivar: (nombre: string) => `${nombre} protokolliert keine Abfragen mehr.`,
    confirmarBorrar:
      'Die Datei mit den protokollierten Abfragen wird gelöscht. Dies kann nicht rückgängig gemacht werden.',
    confirmarBorrarPg:
      'In PostgreSQL landen die Abfragen im Protokoll des Dienstes selbst: Es wird vollständig geleert, einschließlich seiner Startmeldungen. Dies kann nicht rückgängig gemacht werden.',
    confirmarBoton: 'Ja, ändern',
    activado: 'Protokoll eingeschaltet.',
    desactivado: 'Protokoll ausgeschaltet.',
    borrado: 'Protokolldatei gelöscht.',
    filtroTexto: 'Nach Text filtern',
    filtroBase: 'Datenbank',
    filtroTipo: 'Anweisungstyp',
    umbral: 'Langsam ab (ms)',
    pausar: 'Pausieren',
    seguir: 'Fortsetzen',
    limpiarVista: 'Ansicht leeren',
    sinDuracion:
      'MySQL und MariaDB erfassen in diesem Protokoll keine Dauer: Für langsame Abfragen verwenden Sie „Langsame Abfragen“.',
    sinCoincidencias: 'Keine Abfrage entspricht dem Filter',
    vacioTitulo: 'Noch keine Abfragen',
    vacioActivo:
      'Verwenden Sie Ihre Anwendung: Die Abfragen erscheinen hier innerhalb weniger Sekunden.',
    vacioApagado: 'Schalten Sie das Protokoll ein, um Abfragen live zu sehen.',
    columnas: { hora: 'Zeit', base: 'Datenbank', tipo: 'Typ', duracion: 'Dauer', sql: 'SQL' },
    tipos: {
      select: 'Lesen',
      insert: 'Einfügen',
      update: 'Aktualisieren',
      delete: 'Löschen',
      ddl: 'Struktur',
      transaccion: 'Transaktion',
      otra: 'Sonstige',
    },
    lenta: 'Langsam',
    sqlOculto: 'SQL ausgeblendet (ohne Werte nicht darstellbar)',
  },
  consultasLentas: {
    boton: 'Langsame Abfragen',
    titulo: (motor) => `Langsame Abfragen auf ${motor}`,
    descripcion:
      'Die Abfragen, die länger als die von Ihnen gewählte Zeit dauern, von der langsamsten zur schnellsten.',
    cargando: 'Langsame Abfragen werden geladen…',
    estadoTitulo: 'Protokollstatus',
    estadoActivo: (s) =>
      `Die Protokollierung ist aktiv: Abfragen über ${s} s werden aufgezeichnet.`,
    estadoApagado: 'Die Protokollierung ist aus.',
    noGestionada:
      'WolfCore Dev verwaltet diesen Server nicht (zum Beispiel einen von einem anderen Programm gestarteten): Sie können ihn hier nur ansehen, nicht ändern.',
    umbral: 'Abfragen aufzeichnen über (Sekunden)',
    activar: 'Protokollierung einschalten',
    aplicarUmbral: 'Zeit ändern',
    desactivar: 'Protokollierung ausschalten',
    actualizar: 'Protokoll neu lesen',
    confirmarTitulo: 'Protokollierung langsamer Abfragen ändern',
    confirmarActivar: (motor, s) =>
      `Die Protokollierung wird für den gesamten ${motor}-Server eingeschaltet (Abfragen über ${s} s) und in seiner Konfiguration gespeichert. Sie betrifft alle seine Datenbanken.`,
    confirmarDesactivar: (motor) =>
      `Die Protokollierung wird für den gesamten ${motor}-Server ausgeschaltet und in seiner Konfiguration gespeichert. Bereits Aufgezeichnetes bleibt erhalten.`,
    confirmarBoton: 'Änderung bestätigen',
    cancelar: 'Abbrechen',
    activado: 'Protokollierung langsamer Abfragen eingeschaltet',
    desactivado: 'Protokollierung langsamer Abfragen ausgeschaltet',
    privacidad:
      'Das SQL wird mit durch „?“ ersetzten Werten angezeigt, weil es echte Kundendaten enthalten kann. Nichts davon verlässt diesen Computer oder wird in die Anwendungsprotokolle geschrieben.',
    columnas: {
      duracion: 'Dauer',
      filas: 'Geprüfte Zeilen',
      base: 'Datenbank',
      fecha: 'Datum',
      sql: 'Abfrage',
      acciones: 'Aktionen',
    },
    sinBase: 'Nicht zugeordnet',
    verLiteral: 'Literal anzeigen',
    ocultarLiteral: 'Literal verbergen',
    literalAviso: 'SQL unverändert, mit seinen Werten',
    sqlOculto: 'SQL verborgen',
    sqlOcultoAyuda:
      'Diese Abfrage kann nicht angezeigt werden, ohne echte Daten zu gefährden: Dieser Server hat Datenbanken mit echten Daten oder die Abfrage lässt sich nicht sicher einer Datenbank zuordnen.',
    copiar: 'Kopieren',
    copiado: 'Abfrage kopiert',
    truncado: (n) =>
      `Es werden höchstens die ${n} langsamsten Abfragen vom Ende des Protokolls (die letzten 5 MB) angezeigt.`,
    vacioTitulo: 'Noch keine langsamen Abfragen aufgezeichnet',
    vacioTextoApagado:
      'Schalten Sie die Protokollierung ein und nutzen Sie Ihre Sites: Abfragen, die länger als die gewählte Zeit dauern, erscheinen hier.',
    vacioTextoActivo:
      'Bisher hat keine Abfrage die gewählte Zeit überschritten. Nutzen Sie Ihre Sites und lesen Sie das Protokoll erneut.',
  },
  esquemaBd: {
    boton: 'Schema anzeigen',
    titulo: (base) => `Schema von ${base}`,
    descripcion:
      'Nur lesend: Tabellen, Spalten, Schlüssel und Beziehungen. Es werden keine Daten Ihrer Tabellen gelesen.',
    cargando: 'Schema wird gelesen…',
    error: 'Das Datenbankschema konnte nicht gelesen werden.',
    reintentar: 'Erneut versuchen',
    buscar: 'Nach einer Tabelle suchen',
    tablas: (n) => plural(n, 'Tabelle', 'Tabellen'),
    vista: 'Ansicht',
    truncado: (n) => `Die Liste wurde auf ${n} Tabellen gekürzt: Die Datenbank hat mehr.`,
    sinResultados: 'Keine Tabelle entspricht der Suche.',
    elegir:
      'Wählen Sie eine Tabelle aus der Liste, um ihre Spalten, Schlüssel und Beziehungen zu sehen.',
    columnas: 'Spalten',
    indices: 'Indizes',
    sinIndices: 'Diese Tabelle hat keine Indizes.',
    relaciones: 'Beziehungen',
    sinRelaciones: 'Diese Tabelle hat keine Beziehungen zu anderen.',
    salientes: 'Verweist auf',
    entrantes: 'Referenziert von',
    alBorrar: 'Beim Löschen:',
    alActualizar: 'Beim Aktualisieren:',
    irA: (tabla) => `Zur Tabelle ${tabla}`,
    col: {
      nombre: 'Spalte',
      tipo: 'Typ',
      nulo: 'Nullbar',
      defecto: 'Standard',
      clave: 'Schlüssel',
    },
    si: 'Ja',
    no: 'Nein',
    pk: 'PK',
    unico: 'eindeutig',
    vacioTitulo: 'Diese Datenbank hat keine Tabellen',
    vacioTexto:
      'Wenn Sie Tabellen erstellen (zum Beispiel mit den Migrationen Ihres Projekts), erscheinen sie hier.',
    volverAlDiagrama: 'Zurück zum Diagramm',
  },
  asistentes: {
    soloConfiguracion: 'Konfiguration gefunden; Programm nicht erkannt',
    conectadoPuente:
      'Über die Brücke wolf mcp verbunden: funktioniert, solange WolfCore Dev geöffnet ist',
    motivoSinCli:
      'Es braucht den Befehl wolf: Fügen Sie ihn in den Einstellungen (Abschnitt zum Befehl wolf) zum PATH hinzu und erkennen Sie erneut.',
    notaPuente:
      'Die Verbindung läuft über die Brücke „wolf mcp“: Die Datei enthält nur den Befehl zum Starten, niemals das Token, und es funktioniert auch, wenn Sie das Programm separat öffnen. WolfCore Dev muss geöffnet und der MCP-Server eingeschaltet sein.',
    pestana: 'Assistenten verbinden',
    explicacion:
      'Durch das Verbinden kann Ihr KI-Assistent (Claude, Codex …) Ihre WolfCore-Dev-Dienste einsehen und steuern; bei allem Heiklen wird immer Ihre Bestätigung verlangt.',
    alcance:
      'WolfCore Dev fügt in der Konfiguration jedes Programms nur seinen eigenen Eintrag „wolfcore“ hinzu oder entfernt ihn, speichert vorher eine Kopie mit Datum und schreibt Ihr Token nie in diese Dateien.',
    notaVariable:
      'Damit es funktioniert, öffnen Sie den Assistenten über WolfCore Dev (KI › Agenten › „In einem Projekt öffnen“).',
    recargar: 'Erneut erkennen',
    conectado: 'Verbunden: Öffnen Sie ihn über WolfCore Dev (KI › Agenten)',
    conectadoAppGrafica:
      'Öffnen Sie ihn über WolfCore Dev (KI › Agenten), damit er sich verbinden kann',
    noSePudoLeer: 'Nicht lesbar',
    instalado: 'Installiert, nicht verbunden',
    noInstalado: 'Nicht installiert',
    noCompatible: 'Noch nicht unterstützt',
    motivoLocales:
      'Dafür müsste das Token im Klartext gespeichert werden; es kommt mit einer sicheren Brücke.',
    motivoAppGrafica:
      'Es ist eine grafische Anwendung, und KI › Agenten kann sie noch nicht mit dem Token öffnen: „Verbinden“ bleibt deaktiviert, bis das möglich ist.',
    motivoIlegible: {
      invalido:
        'Die Konfiguration ist ungültig; WolfCore Dev rührt sie nicht an. Korrigieren Sie sie oder stellen Sie sie aus einer Kopie wieder her.',
      demasiado_grande:
        'Die Datei ist größer als 5 MB und sieht nicht nach einer Konfiguration aus; WolfCore Dev rührt sie nicht an.',
      sin_acceso:
        'Die Datei konnte nicht geöffnet werden (Berechtigungen, oder es ist keine normale Datei).',
    },
    conectar: 'Verbinden',
    quitar: 'Trennen',
    copiar: 'Konfiguration kopieren',
    carpeta: 'Konfigurationsordner öffnen',
    archivo: 'Konfigurationsdatei',
    cambios: 'Das ändert sich in der Datei:',
    omitidas: (n: number) => `… ${n} unveränderte Zeilen …`,
    titulo: (n: string) => `${n} verbinden`,
    tituloQuitar: (n: string) => `Verbindung von ${n} entfernen`,
    aceptarConectar: 'Verbinden',
    aceptarQuitar: 'Verbindung entfernen',
    preparando: 'Vorschau wird vorbereitet…',
    archivoNuevo: 'Die Datei existiert noch nicht: Sie wird erstellt.',
    sinCambios: 'Es gibt nichts zu ändern: Es ist bereits so.',
    copiaPrevia:
      'Vor dem Schreiben wird neben der Datei eine Kopie mit Datum gespeichert (die letzten 5 bleiben erhalten).',
    comentarios:
      'Achtung: Kommentare innerhalb des Eintrags „wolfcore“ gehen verloren. Der Rest der Datei bleibt unverändert.',
    finalesMezclados:
      'Achtung: Die Datei mischt Zeilenenden (CRLF und LF); da sie komplett neu geschrieben wird, werden sie vereinheitlicht.',
    hConectado: (n: string) => `${n} verbunden.`,
    hQuitado: (n: string) => `Verbindung von ${n} entfernt.`,
    hSinCambios: 'Es hat sich nichts geändert.',
    hCopia: (n: string) => `Kopie gespeichert: ${n}`,
    hTokenEscrito:
      'Die Datei enthielt das Token im Klartext: Die Kopie blendet es aus und die Datei enthält es nicht mehr.',
    hTokenSigue: (donde: string) =>
      `Das Token steht an anderer Stelle der Datei („${donde}“) weiterhin im Klartext und wurde nicht angetastet: Bitte löschen Sie es von Hand. Die vorherige Kopie speichert es maskiert (***).`,
    hCopiada: 'Konfiguration kopiert (ohne das Token).',
  },
  avisoPlegable: {
    verDetalles: 'Details anzeigen',
    ocultarDetalles: 'Details ausblenden',
    tunelesRapidos: 'So funktionieren Schnelltunnel',
    seguridadBuzones: 'Hinweise zu Mail-Fängern und Sicherheit',
    sinProveedores: 'Noch keine entfernten SMTP-Anbieter',
  },
  agentes: {
    conectado: 'Verbunden',
    desconectar: 'Trennen',
    notaMcpTitulo: 'So authentifizieren sich Agenten am MCP',
  },
  actualizaciones: {
    titulo: 'Aktualisierungen',
    dialogoTitulo: 'Es gibt eine neue Version von WolfCore Dev',
    versiones: (actual: string, nueva: string) =>
      `Installierte Version: ${actual}. Neue Version: ${nueva}.`,
    notas: 'Neuerungen',
    smartscreen:
      'Windows zeigt möglicherweise eine SmartScreen-Warnung an, weil WolfCore Dev noch nicht mit einem Codesignaturzertifikat signiert ist. Der Download wird vor der Installation mit einer Prüfsumme (sha512) verifiziert.',
    respaldoSinBases:
      'Vor der Installation wird eine Sicherung Ihrer Einstellungen gespeichert. Sie enthält weder die Datenbanken noch die Passwörter: Erstellen Sie bei Bedarf eine eigene Sicherung der Datenbanken. Ohne Ihre Bestätigung wird nichts installiert.',
    masTarde: 'Später',
    omitir: 'Diese Version überspringen',
    actualizarAhora: 'Jetzt aktualisieren',
    instalar: 'Installieren und neu starten',
    descargando: (porcentaje: number) => `Wird heruntergeladen… ${porcentaje} %`,
    lista:
      'Das Update ist heruntergeladen und geprüft. Bei der Installation schließt sich WolfCore Dev, installiert sich ohne Assistenten (Windows fragt eventuell nach Administratorrechten) und öffnet sich danach von selbst wieder.',
    ajustes: {
      sinClave:
        'Aktualisierungen sind deaktiviert: Diese Version enthält keinen konfigurierten Veröffentlichungsschlüssel und kann daher nicht prüfen, ob eine neue Version echt ist. Sie können die auf GitHub veröffentlichten Versionen ansehen und von Hand installieren.',
      abrirPagina: 'Seite mit den Versionen öffnen',
      reportar: 'Ein Problem melden oder eine Funktion wünschen',
      descripcion:
        'WolfCore Dev sucht nur unter den offiziell auf GitHub veröffentlichten Versionen nach neuen und installiert nie eine ohne Ihre Bestätigung.',
      buscarAlAbrir: 'Beim Start nach Updates suchen',
      buscarAhora: 'Jetzt suchen',
      alDia: 'WolfCore Dev ist auf dem neuesten Stand.',
      ultima: (fecha: string) => `Zuletzt geprüft: ${fecha}`,
      nunca: 'Es wurde noch nicht geprüft.',
      omitida: (version: string) => `Übersprungene Version: ${version}`,
      volverAvisar: 'Wieder benachrichtigen',
    },
  },
  diagramaBd: {
    boton: 'Diagramm anzeigen',
    titulo: (base: string) => `Diagramm von ${base}`,
    descripcion:
      'Nur Lesezugriff: Tabellen, Schlüssel und Beziehungen werden gezeichnet, mit Zoom und Ziehen. Es werden keine Daten aus Ihren Tabellen gelesen.',
    ayuda:
      'Ziehen Sie den Hintergrund, um sich zu bewegen, und nutzen Sie das Mausrad zum Vergrößern oder Verkleinern. Klicken Sie auf eine Tabelle, um ihre Beziehungen hervorzuheben.',
    calculando: 'Diagramm wird berechnet…',
    error: 'Das Diagramm der Datenbank konnte nicht gezeichnet werden.',
    recortado: (mostradas: number, total: number) =>
      `${mostradas} von ${total} Tabellen werden gezeichnet: die der gewählten am nächsten liegenden. Wählen Sie eine andere Tabelle, um sie mit ihren Beziehungen zu sehen.`,
    fueraDeVista: (n: number) => `Beziehungen zu Tabellen außerhalb der Ansicht: ${n}`,
    enfocar: 'Fokustabelle',
    buscar: 'Tabelle suchen…',
    acercar: 'Vergrößern',
    alejar: 'Verkleinern',
    ajustar: 'An Fenster anpassen',
    lienzo: 'Diagramm der Datenbanktabellen und ihrer Beziehungen',
    tabla: (nombre: string, columnas: number) => `Tabelle ${nombre} (${columnas} Spalten)`,
    otrasColumnas: (n: number) => `Weitere Spalten: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: Primärschlüssel. FK: Fremdschlüssel. Jede Linie verbindet ein Feld mit dem Feld, auf das es verweist; 1:N bedeutet, dass eine Zeile der Zieltabelle mehrere verknüpfte Zeilen haben kann, 1:1 nur eine.',
    esquema: 'Schema',
    todosEsquemas: 'Alle Schemas',
    exportarSvg: 'Als SVG exportieren',
    exportarPng: 'Als PNG exportieren',
    exportado: 'Diagramm gespeichert.',
    errorExportar: 'Das Diagramm konnte nicht exportiert werden.',
    topeAlcanzado: (n: number) =>
      `Das Limit von ${n} gelesenen Tabellen wurde erreicht: Die Datenbank enthält mehr, sie erscheinen nicht im Diagramm.`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Im Chat öffnen',
    abrirEnChatAyuda:
      'Zen-Pas antwortet nur zu WolfCore Dev. Sie können diese Frage im Chat stellen, der weder das Programm noch Ihre Projekte sieht.',
    fijas: {
      saludo:
        'Hallo! Ich bin Zen-Pas, der Assistent von WolfCore Dev. Ich kann Ihnen erklären, wie die App funktioniert, was ein Fehler oder eine Warnung bedeutet, und Verbesserungen vorschlagen. Wie kann ich helfen?',
      gracias: 'Gern geschehen! Wenn Sie noch etwas zu WolfCore Dev brauchen, bin ich da.',
      despedida: 'Bis bald! Wenn Sie mich brauchen, öffnen Sie mich über das Wolfssymbol.',
      ayuda:
        'Ich bin Zen-Pas, der Assistent von WolfCore Dev. Sie können mit mir über alles sprechen: die App, Programmierung oder jede andere Frage. Ich habe keine Werkzeuge: Ich ändere oder starte nichts selbst, ich erkläre nur, wie es geht.',
      sinModelo:
        'Zum Antworten brauche ich ein KI-Modell, und derzeit ist keines verfügbar. Option 1 (lokal und privat): Starten Sie Ollama unter Dienste und installieren Sie ein Modell unter KI › Lokale Modelle (zum Beispiel llama3.2). Option 2: Wählen Sie unten in der Auswahl einen Cloud-Anbieter.',
    },
    titulo: 'Zen-Pas-Assistent',
    abrir: 'Zen-Pas, den Assistenten, öffnen',
    cerrar: 'Zen-Pas schließen',
    ayudaMover:
      'Ziehen Sie ihn oder verschieben Sie ihn mit den Pfeiltasten; Esc schließt das Fenster',
    soloLectura:
      'Nur Lesen: Zen-Pas sieht das Handbuch und den Status der App an, ändert oder startet aber nichts.',
    conversacion: 'Unterhaltung mit Zen-Pas',
    vacio:
      'Fragen Sie mich, was Sie möchten: wie WolfCore Dev funktioniert, was ein Fehler bedeutet, eine Programmierfrage oder etwas ganz anderes.',
    rechazo: 'Ich kann nur bei WolfCore Dev helfen. Stellen Sie eine Frage zur App.',
    irA: (pantalla: string) => `Zu ${pantalla}`,
    fuentes: 'Quellen im Handbuch',
    viaLocal: (modelo: string) => `${modelo} hat auf diesem Computer geantwortet`,
    viaNube: (nombre: string) => `${nombre} hat geantwortet (die Frage hat den Computer verlassen)`,
    nuevaConversacion: 'Neue Unterhaltung',
    ocultar: {
      boton: 'Assistenten ausblenden',
      ayuda:
        'Zen-Pas ausblenden. Er erscheint wieder, wenn Sie auf „Zen-Pas um Hilfe bitten“ tippen oder in den Einstellungen.',
      mostrar: 'Den Assistenten Zen-Pas anzeigen',
      descripcion:
        'Der schwebende Wolf, der die App und ihre Fehler erklärt. Wenn Sie ihn nicht sehen möchten, können Sie ihn ausblenden; er kehrt zurück, wenn Sie Zen-Pas um Hilfe bitten oder ihn hier aktivieren.',
    },
    pensando: 'Denke nach…',
    dondeSeProcesa: 'Wo es verarbeitet wird',
    local: 'Auf diesem Computer (Ollama)',
    saleDelEquipo: 'verlässt den Computer',
    sinModeloLocal:
      'In Ollama ist kein Modell installiert: Installieren Sie eines unter KI › Lokale Modelle oder wählen Sie einen Cloud-Anbieter.',
    avisoNube: (nombre: string) =>
      `Ihre Frage, einige Auszüge aus dem Handbuch und eine Statuszusammenfassung ohne Namen verlassen diesen Computer in Richtung ${nombre}. Zen-Pas sendet nie Schlüssel oder .env-Dateien.`,
    aceptoNube: 'Ich verstehe, dass meine Frage diesen Computer verlässt',
    pregunta: 'Ihre Frage',
    ejemplo: 'Zum Beispiel: Wie lege ich eine Datenbank an?',
    cancelar: 'Abbrechen',
    preguntar: 'Fragen',
    enmascarado: 'Ein Teil der Antwort wurde ausgeblendet, weil er wie ein Geheimnis aussah.',
  },
  copias: {
    titulo: 'Datensicherungen',
    integra:
      'Sicherung unversehrt: Jede Datei stimmt mit ihrem SHA-256-Fingerabdruck überein. Unverschlüsselt lässt sich ihre Herkunft nicht prüfen.',
    sinCifrarTitulo: 'Unverschlüsselte Sicherung',
    sinCifrarTexto:
      'Unverschlüsselt: Ihre Herkunft lässt sich nicht prüfen. Jeder, der in das Ziel schreiben kann, könnte sie abgelegt haben. Öffnen Sie sie nur, wenn Sie wissen, dass sie von Ihnen ist.',
    sinCifrarAbrir: 'Trotzdem öffnen',
    soloNube: (n: number) =>
      n === 1
        ? '1 reine Cloud-Datei wurde nicht gesichert (sie liegt in OneDrive, ist aber nicht heruntergeladen).'
        : `${n} reine Cloud-Dateien wurden nicht gesichert (sie liegen in OneDrive, sind aber nicht heruntergeladen).`,
    configuracion: 'Konfiguration',
    descripcion:
      'Sicherungen Ihrer Projekte, der WolfCore-Dev-Datenbanken und Ihrer Einstellungen in einem synchronisierten Ordner (OneDrive, Google Drive, Dropbox) oder in S3-kompatiblem Speicher. Sie enthalten nie .env, Schlüssel oder node_modules.',
    sinConfigurar:
      'Es sind noch keine Sicherungen eingerichtet. Wählen Sie Ziel, Inhalt und Zeitpunkt.',
    configurar: 'Sicherungen einrichten',
    estados: {
      ok: 'Aktuell',
      error: 'Letzte fehlgeschlagen',
      sin: 'Nicht eingerichtet',
      curso: 'Sichert…',
      nunca: 'Noch keine Sicherung',
    },
    estado: 'Status',
    ultima: 'Letzte Sicherung',
    proxima: 'Nächste Sicherung',
    nunca: 'Noch keine',
    soloManual: 'Nur wenn Sie sie anstoßen',
    correcta: 'Erfolgreich',
    fallida: (motivo: string) => `Fehlgeschlagen: ${motivo}`,
    hacerAhora: 'Jetzt sichern',
    copiando: 'Sicherung läuft…',
    hecha: (n: number) =>
      n === 1
        ? 'Sicherung gespeichert. 1 Sicherung wird aufbewahrt.'
        : `Sicherung gespeichert. ${n} Sicherungen werden aufbewahrt.`,
    omitidos: (n: number) =>
      n === 1
        ? '1 Element wurde ausgelassen (z. B. eine Datenbank, deren Dienst gestoppt ist).'
        : `${n} Elemente wurden ausgelassen (z. B. eine Datenbank, deren Dienst gestoppt ist).`,
    destino: 'Ziel',
    incluir: 'Inhalt',
    cuando: 'Zeitpunkt',
    cifrado: 'Verschlüsselung',
    cambiar: 'Ändern',
    probar: 'Verbindung testen',
    probarOk: 'Verbindung in Ordnung: In das Ziel kann geschrieben werden.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Anderer Ordner',
      s3: 'S3-kompatibel',
    },
    opciones: {
      proyectos: 'Projekte',
      git: '.git-Ordner jedes Projekts',
      bases: 'Datenbanken von WolfCore Dev',
      config: 'Einstellungen von WolfCore Dev',
    },
    ayudas: {
      proyectos: 'Ohne node_modules und vendor. Nie .env oder Schlüsseldateien.',
      git: 'Der Git-Verlauf jedes Projekts (braucht mehr Platz).',
      bases:
        'Dumps der laufenden WolfCore-Dev-Instanzen. Ein MySQL oder PostgreSQL eines anderen Programms wird nie angefasst.',
      config: 'Sites, Versionen und Einstellungen, ohne Schlüssel und Geheimnisse.',
    },
    nadaIncluido: 'Nichts ausgewählt',
    frecuencias: { manual: 'Manuell', diaria: 'Täglich', semanal: 'Wöchentlich' },
    frecuencia: 'Häufigkeit',
    hora: 'Uhrzeit',
    dia: 'Tag',
    dias: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
    conservar: 'Aufbewahrte Sicherungen',
    conservarAyuda: 'Die ältesten dieses Computers werden automatisch gelöscht (1 bis 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} um ${hora} · ${conservar} aufbewahrt`,
    resumenManual: (conservar: number) => `Manuell · ${conservar} aufbewahrt`,
    programaAyuda:
      'Die Sicherung läuft, während WolfCore Dev geöffnet ist; war es zu dieser Zeit geschlossen, läuft sie beim Öffnen.',
    cifrar: 'Mit Passwort verschlüsseln',
    cifrarAyuda:
      'AES-256-GCM mit einem aus Ihrem Passwort abgeleiteten Schlüssel. Ohne Passwort lässt sich nichts wiederherstellen: Bewahren Sie es sicher auf.',
    sinCifrar: 'Unverschlüsselt',
    cifradaRecordada: 'Verschlüsselt · Passwort auf diesem Computer gespeichert',
    cifradaSinRecordar: 'Verschlüsselt · Passwort wird bei jeder Sicherung abgefragt',
    contrasena: 'Passwort',
    contrasenaRepetir: 'Passwort wiederholen',
    recordar: 'Auf diesem Computer merken (vom System verschlüsselt)',
    recordarAyuda: 'Geplante Sicherungen funktionieren nur mit gespeichertem Passwort.',
    contrasenaGuardada: 'Passwort gespeichert ✓',
    olvidar: 'Vergessen',
    problemaCorta: (n: number) => `Das Passwort muss mindestens ${n} Zeichen haben.`,
    problemaDistinta: 'Die beiden Passwörter stimmen nicht überein.',
    pedirTitulo: 'Passwort der Sicherungen',
    pedirTexto:
      'Geben Sie das Passwort ein, mit dem die Sicherungen verschlüsselt werden. Es wird nur dieses Mal verwendet.',
    continuar: 'Weiter',
    lista: 'Gespeicherte Sicherungen',
    listaVacia: 'In diesem Ziel gibt es noch keine Sicherungen.',
    actualizar: 'Aktualisieren',
    alcances: { completa: 'Vollständig', proyecto: 'Projekt', base: 'Datenbank' },
    cifradaEtiqueta: 'Verschlüsselt',
    deOtroEquipo: 'Von anderem Computer',
    restaurar: 'Wiederherstellen…',
    asistente: {
      titulo: 'Datensicherungen einrichten',
      pasos: ['Ziel', 'Inhalt', 'Zeitpunkt und Verschlüsselung'],
      atras: 'Zurück',
      siguiente: 'Weiter',
      guardar: 'Speichern',
      destinoAyuda:
        'WolfCore Dev schreibt pro Sicherung eine Datei ins Ziel; in einem synchronisierten Ordner lädt die Cloud-App sie hoch.',
      detectadas: 'Synchronisierte Ordner dieses Computers',
      otraCarpeta: 'Anderer Ordner…',
      carpetaElegida: 'Gewählter Ordner',
      s3: 'S3-kompatibler Speicher',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… Nur mit HTTPS.',
      endpoint: 'Endpoint',
      region: 'Region',
      bucket: 'Bucket',
      prefijo: 'Präfix (optional)',
      estiloRuta: 'Pfadbasierte Adressen',
      estiloRutaAyuda:
        'Für MinIO und die meisten kompatiblen Dienste aktiviert lassen; deaktivieren, wenn Ihr Anbieter bucket.domain verlangt.',
      clave: 'Zugriffsschlüssel',
      secreta: 'Geheimer Schlüssel',
      guardada: 'Gespeichert ✓',
      clavesAyuda: 'Sie werden vom System verschlüsselt gespeichert und nie wieder angezeigt.',
      ...r21De.nube.asistente,
      elegirDestino: 'Wählen Sie ein Ziel, um fortzufahren.',
      faltanClaves: 'Geben Sie Zugriffsschlüssel und geheimen Schlüssel ein.',
      incluirAyuda:
        'Nie enthalten: .env, private Schlüssel, Zugangsdaten von Werkzeugen, node_modules und vendor.',
      guardado: 'Datensicherungen eingerichtet.',
    },
    restaurarTitulo: (fecha: string) => `Sicherung vom ${fecha} wiederherstellen`,
    abrir: 'Sicherung öffnen',
    abriendo: 'Sicherung wird heruntergeladen und geprüft…',
    contrasenaCopia: 'Diese Sicherung ist verschlüsselt: Geben Sie ihr Passwort ein.',
    verificada: 'Sicherung geprüft: Jede Datei stimmt mit ihrem SHA-256-Fingerabdruck überein.',
    proyectos: 'Projekte',
    archivos: (n: number, tamano: string) =>
      n === 1 ? `1 Datei · ${tamano}` : `${n} Dateien · ${tamano}`,
    bases: 'Datenbanken',
    baseReemplaza: 'Existiert bereits: wird ersetzt (vorher wird ein Snapshot gespeichert).',
    baseNueva: 'Wird in ihrer WolfCore-Dev-Instanz angelegt.',
    baseApagada: 'Starten Sie ihre WolfCore-Dev-Instanz, um sie wiederherzustellen.',
    config: 'Einstellungen von WolfCore Dev',
    configAyuda:
      'Wird als .wolfperfil-Profil gespeichert: Importieren Sie es unter Profile, um vor dem Anwenden zu sehen, was sich ändert.',
    carpeta: 'Zielordner der Wiederherstellung',
    elegirCarpeta: 'Ordner wählen…',
    sinCarpeta: 'Kein Ordner gewählt',
    carpetaAyuda:
      'Jedes Projekt kommt in einen neuen Unterordner: Es wird nie etwas überschrieben.',
    nadaElegido: 'Wählen Sie, was wiederhergestellt werden soll.',
    confirmarTitulo: 'Jetzt wiederherstellen?',
    confirmarProyectos: (n: number) =>
      n === 1 ? '1 Projekt kommt in einen neuen Ordner.' : `${n} Projekte kommen in neue Ordner.`,
    confirmarBases: (n: number) =>
      n === 1
        ? '1 Datenbank wird in ihrer WolfCore-Dev-Instanz wiederhergestellt; existiert sie schon, wird vorher ein Snapshot gespeichert.'
        : `${n} Datenbanken werden in ihren WolfCore-Dev-Instanzen wiederhergestellt; vorhandene erhalten vorher einen Snapshot.`,
    confirmarConfig: 'Die Einstellungen werden als Profil zum späteren Import gespeichert.',
    confirmar: 'Wiederherstellen',
    restaurado: 'Wiederherstellung abgeschlossen.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `Datenbank ${base} wiederhergestellt.`,
    restauradoConfig: (archivo: string) => `Einstellungsprofil: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Sicherungen: letzte ${hace}`,
      error: (hace: string) => `Sicherungen: letzte fehlgeschlagen (${hace})`,
      nunca: 'Sicherungen: noch keine',
      curso: 'Sicherungen: Sicherung läuft…',
      sin: 'Datensicherungen nicht eingerichtet',
    },
    menuProyecto: 'Jetzt in die Cloud sichern',
    menuSinConfigurar: 'Richten Sie zuerst die Datensicherungen in den Einstellungen ein.',
    menuHecha: (nombre: string) => `Sicherung von ${nombre} in der Cloud gespeichert.`,
    respaldarNube: 'Auch in der Cloud speichern',
    respaldarNubeAyuda: (destino: string) =>
      `Zusätzlich eine Sicherung dieser Datenbank in: ${destino}`,
    respaldarNubeHecha: 'Cloud-Sicherung gespeichert.',
    respaldarNubeFallo:
      'Die lokale Sicherung ist erstellt, aber die Cloud-Sicherung ist fehlgeschlagen.',
  },
  respaldoNube: {
    titulo: 'Verschlüsseltes Cloud-Backup',
    descripcion:
      'WolfCore Dev speichert eine verschlüsselte Datei in einem Ordner, den Google Drive, OneDrive oder Dropbox synchronisiert. Es meldet sich bei keiner Cloud an und speichert Ihre Passphrase nicht: Ohne sie kann niemand das Backup öffnen.',
    aviso:
      'Bewahren Sie die Passphrase an einem sicheren Ort auf. Wenn Sie sie verlieren, lässt sich das Backup nicht wiederherstellen.',
    carpeta: 'Synchronisierter Ordner',
    sinCarpeta: 'Sie haben noch keinen Ordner ausgewählt.',
    elegir: 'Ordner auswählen…',
    sugeridas: 'Erkannte Ordner',
    copias: 'Aufzubewahrende Kopien',
    incluirBases: 'Datenbanken einbeziehen',
    incluirCa: 'CA und Zertifikate einbeziehen',
    frase: 'Passphrase zur Verschlüsselung',
    fraseRepetida: 'Passphrase wiederholen',
    problemas: {
      frase_corta: (min: number) => `Die Passphrase muss mindestens ${min} Zeichen lang sein.`,
      distinta: 'Die beiden Passphrasen stimmen nicht überein.',
    },
    respaldar: 'Jetzt sichern',
    hecho: (copias: number) => `Backup gespeichert und geprüft. Kopien im Ordner: ${copias}.`,
    listaTitulo: 'Backups im Ordner',
    vacia: 'In diesem Ordner gibt es keine Backups.',
    verificar: 'Prüfen',
    restaurar: 'Wiederherstellen…',
    verificado: 'Das Backup lässt sich mit dieser Passphrase öffnen und ist unversehrt.',
    pideFrase: 'Geben Sie die Passphrase zum Prüfen oder Wiederherstellen ein.',
  },
  nav: {
    ayuda: 'Hilfe',
    confianza: 'Zertifikate',
  },
  barra: {
    contraerBuscador: 'Suche auf die Lupe verkleinern',
    expandirBuscador: 'Vollständige Suche anzeigen',
    plegarMenu: 'Menü einklappen',
    desplegarMenu: 'Menü ausklappen',
    memoriaAyuda: 'Wählen Sie den Umfang: leicht, mittel oder tief',
    discoEtiqueta: 'Speicherplatz freigeben',
    discoAyuda:
      'Sucht temporäre Dateien und Caches, die gelöscht werden können, und zeigt Ihnen die Liste, bevor etwas gelöscht wird',
    atras: 'Zurück (Alt+←)',
    adelante: 'Vorwärts (Alt+→)',
    volverA: (pantalla: string) => `Zurück zu ${pantalla}`,
  },
  ayuda: {
    descripcion:
      'Das Handbuch von WolfCore Dev mit Suche. Drücken Sie auf jedem Bildschirm F1, um das passende Kapitel zu öffnen.',
    buscar: 'Im Handbuch suchen… (z. B. „Port ändern“, „Datenbank anlegen“)',
    capitulos: 'Kapitel',
    resultados: (n: number) => (n === 1 ? '1 Treffer' : `${n} Treffer`),
    sinResultados: (q: string) =>
      `Zu „${q}“ gibt es im Handbuch keinen Treffer. Versuchen Sie andere Wörter oder fragen Sie Zen-Pas.`,
    preguntarLobo: 'Zen-Pas fragen',
    soloEspanol: 'Das Handbuch ist vorerst nur auf Spanisch verfügbar.',
    exportar: {
      boton: 'Exportieren',
      capituloPdf: 'Dieses Kapitel als PDF',
      capituloWord: 'Dieses Kapitel als Word (.docx)',
      completoPdf: 'Gesamtes Handbuch als PDF',
      completoWord: 'Gesamtes Handbuch als Word (.docx)',
      preparando: 'Dokument wird vorbereitet…',
      hecho: 'Dokument gespeichert',
    },
    masEnManual: 'Mehr im Handbuch →',
    capituloNoExiste: 'Dieses Kapitel gibt es nicht. Wählen Sie eines aus der Liste.',
    grupoManual: 'Handbuch',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `PHP für ${dominio} wählen →`,
  },
  selectorModelo: {
    vision: 'Bild',
    grupoCombos: 'Combos (mehrere Anbieter mit Ersatz)',
    comboEtiqueta: 'Combo',
    etiqueta: 'Modell',
    automatico: 'Automatisch (erstes verfügbares lokales Modell)',
    grupoLocal: 'Auf diesem Computer',
    grupoNube: 'Cloud (die Frage verlässt den Computer)',
    nubeEtiqueta: 'Cloud',
    local: 'lokal',
    nube: 'Cloud',
    usando: 'Verwendet: {modelo} ({donde})',
    ollamaApagado: 'Ollama läuft nicht.',
    encender: 'Einschalten? (KI › Lokal)',
    sinModelos: 'Es sind keine lokalen Modelle installiert.',
    instalar: 'Eines installieren? (KI › Lokal)',
    buscar: 'Erneut suchen',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev verwaltet Ihre lokale Entwicklungsumgebung unter Windows: Dienste, .test-Sites mit HTTPS, Datenbanken, Tunnel, Werkzeuge und KI, alles in einer App.',
    licenciaPrograma: 'WolfCore Dev wird unter der MIT-Lizenz verteilt.',
    notasTitulo: (v: string) => `Neu in Version ${v}`,
    sinNotas: 'Diese Version hat keine Hinweise.',
    anteriores: 'Frühere Versionen',
    creditosTitulo: 'Danksagungen und Drittanbieter-Lizenzen',
    creditosTexto:
      'WolfCore Dev baut auf freier Software auf. Diese Liste wird aus den Produktionsabhängigkeiten erzeugt, die in der App enthalten sind, jeweils mit ihrer Lizenz.',
    verLicencias: (n: number) => `Alle ${n} Abhängigkeiten anzeigen`,
    ocultarLicencias: 'Liste ausblenden',
    buscarLicencia: 'Abhängigkeit suchen…',
    sinCoincidencias: 'Keine Treffer.',
    abrirManual: 'Handbuch öffnen',
    abrirRepositorio: 'Repository und Versionen',
  },
  plantillas: {
    renombrar: {
      titulo: 'Vorlage umbenennen',
      hecha: (nombre: string) => `Vorlage umbenannt in „${nombre}“.`,
      error: 'Die Vorlage konnte nicht umbenannt werden',
    },
    carpeta: {
      titulo: 'Vorlage aus einem Ordner',
      intro:
        'Wählen Sie den Ordner eines Projekts: Eine Kopie seiner Dateien wird als Vorlage für neue Projekte gespeichert. .env, vendor, node_modules, .git, Schlüssel und Dateien, die ein Geheimnis enthalten könnten, sind nie dabei.',
      elegir: 'Ordner wählen',
      cambiar: 'Ordner ändern',
      sinElegir: 'Sie haben noch keinen Ordner gewählt.',
    },
    lista: {
      desdeCarpeta: 'Aus einem Ordner erstellen',
      editarEtiqueta: (nombre: string) => `Vorlage ${nombre} umbenennen`,
    },
  },
  capacidadesModelo: {
    aria: 'Fähigkeiten des Modells',
    detalle: 'Familie, Größe, Quantisierung und Kontext laut Ollama',
    segunOllama: 'Laut Ollama.',
    estimada: 'Anhand des Modellnamens geschätzt: Ollama bestätigt es nicht.',
    contexto: (n: string) => `${n} Kontext`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Bilder',
      audio: 'Audio',
      herramientas: 'Werkzeuge',
      codigo: 'Code',
      razonamiento: 'Schlussfolgern',
      embeddings: 'Embeddings',
      contextoLargo: 'Langer Kontext',
    },
    descripciones: {
      vision: 'versteht Bilder',
      audio: 'versteht Audio',
      herramientas: 'kann Werkzeuge (Funktionen) Ihrer Anwendung aufrufen',
      codigo: 'zum Programmieren und Vervollständigen von Code gedacht',
      razonamiento: 'denkt Schritt für Schritt nach, bevor es antwortet',
      embeddings: 'wandelt Text in Vektoren für die Suche um; nicht zum Chatten',
      contextoLargo: 'verarbeitet lange Texte auf einmal',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Tokens pro Tag und Anbieter' : 'Geschätzte Kosten pro Tag und Anbieter',
    metrica: 'Anzeigen',
    tokens: 'Tokens',
    coste: 'Kosten',
    unidadTokens: 'Tokens',
    dias90: '90 Tage',
    totalPeriodo: (tokens: string, coste: string) => `Im Zeitraum: ${tokens} · ${coste} geschätzt`,
    otros: 'Andere',
    sinUso: 'Keine Anfragen an diesem Tag',
    solicitudes: (n: number) => (n === 1 ? '1 Anfrage' : `${n} Anfragen`),
    vacioTitulo: 'Keine Nutzung in diesem Zeitraum',
    cargando: 'Nutzungsverlauf wird geladen …',
  },
  panelDisco: {
    limpiezaCompleta: 'Weitere Bereinigungsoptionen',
    buscando: 'Suche nach dem, was bereinigt werden kann …',
    nada: 'Im Moment gibt es nichts, was sich sicher bereinigen lässt.',
    recientes:
      'Temporäre Dateien unter 24 Stunden und alles, was in Benutzung ist, bleiben unberührt.',
    limpiarX: (x: string) => `${x} bereinigen`,
    todoEnUso:
      'Nichts wurde freigegeben: Die Dateien sind in Benutzung. Schließen Sie diese Programme und versuchen Sie es erneut.',
    soloPapelera: 'Alles ging in den Papierkorb: Der Platz wird beim Leeren frei.',
    ahoraLibres: (x: string) => `Jetzt sind ${x} frei.`,
    usados: (u: string, t: string) => `${u} von ${t} belegt`,
  },
  nuevoProyecto: {
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `Es wird als „${nombre}“ angelegt (ohne Akzente, kleingeschrieben, mit Bindestrichen).`,
      irAVersiones: 'Zu Versionen',
    },
    terminal: {
      abrir: 'Am Ende ein Terminal im Ordner öffnen',
      cual: 'Terminal',
    },
    faltaRuntime: (n: string) =>
      `${n} fehlt: Installieren Sie es unter Dienste, bevor Sie das Projekt erstellen.`,
    categorias: {
      frontend: 'Frontend',
      backend: 'Backend',
      estatico: 'Statisch',
    },
    tipos: {
      php: { nombre: 'PHP-Seite', descripcion: 'Eine fertige index.php, ohne Downloads.' },
      node: {
        nombre: 'Minimales Node.js',
        descripcion: 'Ein server.js ohne Pakete zum Herunterladen.',
      },
      rails: {
        nombre: 'Ruby on Rails',
        descripcion: 'Ruby · rails new',
      },
      dotnet: {
        nombre: '.NET',
        descripcion: '.NET · dotnet new web',
      },
      go: {
        nombre: 'Go',
        descripcion: 'Go · net/http',
      },
      rust: {
        nombre: 'Rust',
        descripcion: 'Rust · Axum 0.8',
      },
      flask: {
        nombre: 'Flask',
        descripcion: 'Python · pip install flask',
      },
      django: {
        nombre: 'Django',
        descripcion: 'Python · django-admin startproject',
      },
      nest: {
        nombre: 'NestJS',
        descripcion: 'Node · nest new',
      },
      express: {
        nombre: 'Express',
        descripcion: 'Node · Express 5',
      },
      nuxt: {
        nombre: 'Nuxt',
        descripcion: 'Node · nuxi init',
      },
      next: {
        nombre: 'Next.js',
        descripcion: 'Node · Next.js 16',
      },
      astro: {
        nombre: 'Astro',
        descripcion: 'Node · create-astro',
      },
      angular: {
        nombre: 'Angular',
        descripcion: 'Node · ng new',
      },
      svelte: {
        nombre: 'Svelte',
        descripcion: 'Node · sv create',
      },
      vue: {
        nombre: 'Vue',
        descripcion: 'Node · create-vue',
      },
      react: {
        nombre: 'React',
        descripcion: 'Node · create-vite',
      },
    },
  },
  chat: {
    pestana: 'Chat',
    lista: 'Unterhaltungen',
    nueva: 'Neue Unterhaltung',
    listaVacia: 'Es gibt noch keine Unterhaltungen. Schreiben Sie Ihre erste Nachricht.',
    sinTitulo: 'Unterhaltung ohne Titel',
    renombrar: 'Umbenennen',
    renombrarTitulo: 'Name der Unterhaltung',
    borrar: 'Löschen',
    borrarTitulo: 'Diese Unterhaltung löschen?',
    borrarTexto:
      '„{titulo}“ wird von diesem Computer gelöscht. Das lässt sich nicht rückgängig machen.',
    borrarTodo: 'Alles löschen',
    borrarTodoTitulo: 'Den gesamten Chat-Verlauf löschen?',
    borrarTodoTexto:
      'Alle Unterhaltungen werden von diesem Computer gelöscht. Das lässt sich nicht rückgängig machen.',
    cancelar: 'Abbrechen',
    cerrar: 'Schließen',
    exportar: 'Als .md exportieren',
    exportado: 'Unterhaltung exportiert.',
    exportadoEl: 'Exportiert aus WolfCore Dev am',
    con: 'mit',
    usted: 'Sie',
    modelo: 'Modell',
    sinAcceso:
      'Dieser Chat sieht weder Ihr Programm noch Ihre Projekte oder Dateien: nur das, was Sie hier eingeben, einfügen oder anhängen. Er kann Dateien und Dokumente erstellen und Erinnerungen oder Notizen vorbereiten, die Sie bestätigen.',
    vacioTitulo: 'Sprechen Sie über alles, was Sie möchten',
    vacioTexto:
      'Wählen Sie oben ein Modell und schreiben Sie Ihre Nachricht. Sie können Text einfügen oder ein Dokument anhängen (PDF, Word, Excel, Text oder Code) und, mit einem Modell mit Bildverständnis, ein Bild.',
    sug1: 'Erkläre mir ein Konzept mit einem einfachen Beispiel',
    sug2: 'Hilf mir, eine formelle E-Mail zu schreiben',
    sug3: 'Prüfe und verbessere diesen Text:',
    sug4: 'Gib mir Ideen für ein kleines Projekt',
    escribir: 'Schreiben Sie Ihre Nachricht …',
    enviar: 'Senden',
    detener: 'Stopp',
    reintentar: 'Erneut versuchen',
    copiar: 'Kopieren',
    copiado: 'Kopiert',
    copiarCodigo: 'Code kopieren',
    codigo: 'Code',
    atajo: 'Eingabe sendet · Umschalt+Eingabe fügt einen Zeilenumbruch ein',
    pensando: 'Denkt nach …',
    razonamiento: 'Überlegungen des Modells',
    incompleta: 'Die Antwort wurde vor dem Ende gestoppt.',
    cortada: 'Die Antwort wurde durch das Längenlimit des Anbieters abgeschnitten.',
    respondioRespaldo: 'Das Ersatzmodell des Combos hat geantwortet.',
    enEsteEquipo: 'Auf diesem Computer',
    saleDelEquipo: 'Cloud: Der Text verlässt den Computer',
    adjuntar: 'Bild anhängen',
    sinVision:
      'Dieses Modell unterstützt keine Bilder. Wählen Sie eines mit Bildverständnis (Kennzeichnung „Bild“), um sie anzuhängen.',
    imagenTipo: 'Es werden nur PNG-, JPEG-, WebP- oder GIF-Bilder akzeptiert.',
    imagenTamano: 'Das Bild ist größer als {mb} MB.',
    imagenMaximo: 'Pro Nachricht sind bis zu {n} Bilder erlaubt.',
    imagenesMax: 'Bis zu {n} Bilder mit je {mb} (PNG, JPEG, WebP oder GIF).',
    imagenesEnviadas: 'Gesendete Bilder: {n} (werden nicht im Verlauf gespeichert).',
    quitarImagen: 'Bild entfernen',
    secretosTitulo: 'Ihre Nachricht scheint Schlüssel oder Geheimnisse zu enthalten',
    secretosTexto:
      'Was Ihren Computer verlässt, lässt sich nicht zurückholen. Sie können es vor dem Senden aus der Nachricht entfernen oder bewusst unverändert senden.',
    secretosNota:
      'Es kann ein Fehlalarm sein (zum Beispiel eine lange Kennung). Der Verlauf speichert nie Schlüssel: Sie werden beim Speichern unkenntlich gemacht.',
    secretoClave: 'Schlüssel oder Token',
    secretoRotulado: 'Passwort oder geheimer Wert',
    secretoPrivada: 'Privater Schlüssel',
    secretoOpaca: 'Verdächtig lange Zeichenfolge',
    secretoLargo: '{n} Zeichen',
    quitarYEnviar: 'Entfernen und senden',
    enviarAsi: 'Unverändert senden',
    nubeTitulo: 'Diese Nachricht verlässt Ihren Computer',
    nubeTexto:
      'Was Sie in diesem Chat schreiben (und die Bilder), wird über das Internet an {proveedores} gesendet. Der Anbieter kann es speichern, und die Nutzung kann je nach Tarif Kosten verursachen. Wenn Sie das nicht möchten, wählen Sie ein lokales Modell.',
    nubeNota:
      'Die Frage erscheint nur einmal pro Anbieter. Sie können die Zustimmung jederzeit widerrufen.',
    nubeAceptar: 'Verstanden, fortfahren',
    nubeRevocar: 'Cloud-Hinweis widerrufen',
  },
  grabadora: {
    vista: {
      titulo: 'Aufnahme beendet',
      recuperada:
        'Diese Aufnahme stammt aus einer früheren Sitzung, die vor dem Ende geschlossen wurde.',
      topeDuracion: 'Bei der maximalen Dauer gestoppt.',
      topeTamano: 'Bei der maximalen Größe gestoppt.',
      cortadaPorError:
        'Wegen eines Fehlers abgebrochen; das bis dahin Aufgenommene blieb erhalten.',
      reproductor: 'Wiedergabe der Aufnahme',
      sinVideo: 'Das Video konnte nicht geladen werden.',
      duracion: 'Dauer',
      tamano: 'Größe',
      formato: 'Format',
      guardadaEn: 'Gespeichert unter',
      rutaCopiada: 'Pfad kopiert.',
      errorAccion:
        'Der Vorgang ließ sich nicht abschließen. Wählen Sie beim Speichern einen anderen Namen oder Ordner und prüfen Sie den freien Speicherplatz.',
      confirmarDescartar:
        'Aufnahme verwerfen? Sie wird gelöscht und lässt sich nicht wiederherstellen.',
      descartarSi: 'Ja, verwerfen',
      no: 'Nein',
      guardar: 'Speichern unter …',
      copiarRuta: 'Pfad kopieren',
      abrirCarpeta: 'Ordner öffnen',
      descartar: 'Verwerfen',
      cerrar: 'Schließen',
      formatoNota:
        'WebM lässt sich in Browsern und in VLC öffnen. Für MP4 wird ffmpeg benötigt, das noch nicht im WolfCore-Dev-Katalog ist.',
    },
    titulo: 'Bildschirmaufnahme',
    empiezaEn: 'Start in',
    enPausa: 'Pausiert',
    grabando: 'Aufnahme',
    guardando: 'Wird gespeichert …',
    preparando: 'Wird vorbereitet …',
    pausar: 'Pausieren',
    reanudar: 'Fortsetzen',
    detener: 'Stoppen',
    cancelar: 'Abbrechen',
    atajo: 'Tastenkürzel zum Stoppen',
    atajoOcupado: 'Ein anderes Programm nutzt das Kürzel: nutzen Sie Stopp',
    cercaDuracion: 'Nahe der maximalen Dauer',
    cercaTamano: 'Nahe der maximalen Größe',
    audioSistema: 'Systemton',
    microfono: 'Mikrofon',
    pantalla: 'Bildschirm',
    ventana: 'Fenster',
    area: 'Bereich',
  },
  iaUso: {
    titulo: 'KI-Nutzungsverlauf',
    descripcion:
      'Jede Anfrage, die WolfCore Dev an ein Modell stellt: Zen-Pas, Chat, Telegram, Tests und Commit-Nachrichten.',
    privacidad:
      'Wird nur auf diesem Computer gespeichert und enthält nie den Text Ihrer Fragen oder der Antworten, auch keine Schlüssel. Nichts verlässt diesen Rechner.',
    periodo: 'Zeitraum',
    dias7: '7 Tage',
    dias30: '30 Tage',
    origen: 'Quelle',
    origenTodos: 'Alle Quellen',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Chat',
    origenTelegram: 'Telegram',
    origenCombo: 'Combo-Test',
    origenPrueba: 'Anbieter-Test',
    origenCommit: 'Commit-Nachricht',
    actualizar: 'Aktualisieren',
    exportar: 'Als CSV exportieren',
    borrar: 'Verlauf löschen',
    solicitudes: 'Anfragen',
    conError: 'Mit Fehler: {n}',
    tokens: 'Tokens',
    tokensEntrada: 'Eingabe',
    tokensSalida: 'Ausgabe',
    tokensEstimados: 'Geschätzt (≈ 4 Zeichen pro Token) bei {n} Anfragen',
    coste: 'Kosten',
    costeEstimado: 'geschätzt',
    sinPrecioN: 'Nicht in der Preistabelle: {n} (nicht gezählt)',
    duracion: 'Mittlere Dauer',
    vacio: 'In diesem Zeitraum gibt es noch keine Anfragen.',
    graficaTitulo: 'Tokens pro Tag',
    graficaAria: 'Diagramm der Eingabe- und Ausgabe-Tokens pro Tag',
    graficaDia: '{dia}: {solicitudes} Anfragen, {entrada} Eingabe und {salida} Ausgabe',
    tablaTitulo: 'Nach Anbieter und Modell',
    colProveedor: 'Anbieter',
    colModelo: 'Modell',
    colSolicitudes: 'Anfragen',
    colErrores: 'Fehler',
    colEntrada: 'Eingabe',
    colSalida: 'Ausgabe',
    colCoste: 'Geschätzte Kosten',
    local: 'lokal',
    sinPrecio: 'kein Preis',
    notaPrecios:
      'Die Kosten sind eine Schätzung mit einer in die App eingebauten Preistabelle (Stand: {fecha}), in US-Dollar pro Million Tokens. Preise können sich ändern und Ihr Konto kann andere Tarife haben: Das ist keine Rechnung. Lokale Modelle kosten 0.',
    retencion: '{dias} Tage lang gespeichert; Älteres wird automatisch gelöscht.',
    borrarTitulo: 'KI-Nutzungsverlauf löschen?',
    borrarTexto:
      'Alle gespeicherten Anfragen werden gelöscht. Das lässt sich nicht rückgängig machen.',
    borrarConfirmar: 'Verlauf löschen',
    borrado: 'Verlauf gelöscht',
    exportado: 'CSV-Datei gespeichert',
    errorLeer: 'Der KI-Nutzungsverlauf konnte nicht gelesen werden',
  },
  contenedores: {
    errorDetectar: 'Docker oder Podman konnte nicht geprüft werden',
    compose: {
      avisoMontajeFuera:
        'Die Datei bindet einen Ordner Ihres Rechners ein, der außerhalb des Projektordners liegt: Der Container kann diese Dateien lesen und ändern.',
      avisoCapAdd:
        'Die Datei fügt Systemfähigkeiten hinzu (cap_add): Der Container erhält zusätzliche Rechte auf Ihrem Rechner.',
      avisoDispositivos: 'Die Datei gibt Zugriff auf Geräte Ihres Rechners (devices).',
      avisoSecurityOpt:
        'Die Datei schaltet Schutzmaßnahmen des Containers ab (security_opt: unconfined, AppArmor oder seccomp).',
      avisoIpcHost: 'Die Datei teilt den Speicher zwischen Prozessen Ihres Rechners (ipc: host).',
      avisoUsernsHost:
        'Die Datei verwendet die Benutzer Ihres Rechners (userns_mode: host): Der Container ist davon nicht isoliert.',
      avisoBuildSsh:
        'Der Build verwendet Ihren SSH-Agenten (build.ssh): Er könnte Ihre Schlüssel nutzen.',
      avisoBuildFuera:
        'Der Build verwendet Dateien außerhalb des Projektordners (build.context oder zusätzliche Kontexte).',
      avisoArchivoFuera:
        'Die Datei liest env_file, Secrets oder Configs, die außerhalb des Projektordners liegen.',
      bloqueadoProveedor:
        'Diese Datei deklariert einen Provider: Compose würde auf Ihrem Rechner ein Programm aus dem Projektordner ausführen. Aus Sicherheitsgründen kann sie von hier aus weder gestartet noch beendet werden.',
      explicacion:
        'Docker Compose startet mehrere Container auf einmal anhand der Datei compose.yaml oder docker-compose.yml im Ordner eines Projekts. „Herunterfahren“ stoppt und entfernt diese Container, löscht aber nie die Volumes (deren Daten).',
      vacioTitulo: 'Kein Projekt verwendet Compose',
      vacioTexto:
        'Hier erscheinen Projekte von WolfCore Dev, die in ihrem Ordner eine Datei compose.yaml oder docker-compose.yml haben.',
      servicios: 'Dienste',
      estadoCorriendo: 'Läuft',
      estadoDetenido: 'Angehalten',
      estadoSinCrear: 'Nicht erstellt',
      resumen: (en: number, total: number) => `${en} von ${total} laufen`,
      levantar: 'Hochfahren',
      bajar: 'Herunterfahren',
      registros: 'Protokolle',
      archivo: (a: string) => `Datei: ${a}`,
      sinCompose: (m: string) =>
        `Für ${m} ist Compose nicht verfügbar. Installieren Sie das Compose-Plugin der Engine (Docker Desktop enthält es bereits).`,
      errorArchivo: 'Compose konnte die Datei nicht lesen:',
      confirmarLevantarTitulo: 'Projekt hochfahren?',
      confirmarLevantar: (n: string, a: string) =>
        `„docker compose up -d“ wird mit der Datei ${a} des Projekts „${n}“ ausgeführt. Es geschieht, was diese Datei vorgibt: Images können aus dem Internet geladen und Container erstellt werden. Prüfen Sie die Datei, wenn Sie sie nicht selbst geschrieben haben.`,
      confirmarBajarTitulo: 'Projekt herunterfahren?',
      confirmarBajar: (n: string) =>
        `Die Container des Projekts „${n}“ werden angehalten und entfernt („docker compose down“). Volumes und Images werden nicht gelöscht: Die Daten bleiben erhalten.`,
      avisoSocket:
        'Die Datei bindet den Docker- oder Podman-Socket ein: Dieser Container kann alle anderen steuern.',
      avisoPrivilegiado:
        'Die Datei verlangt einen privilegierten Container (privileged): Er hat fast dieselben Rechte wie Ihr Computer.',
      avisoRedHost:
        'Die Datei nutzt das Netzwerk Ihres Computers (network_mode: host): Der Container ist nicht vom Netzwerk isoliert.',
      avisoPidHost:
        'Die Datei teilt die Prozesse Ihres Computers (pid: host): Der Container kann die anderen Prozesse sehen.',
      hechoLevantar: (n: string) => `Projekt „${n}“ hochgefahren.`,
      hechoBajar: (n: string) => `Projekt „${n}“ heruntergefahren.`,
    },
    volumenes: {
      aviso:
        'Volumes speichern die Daten der Container (zum Beispiel eine Datenbank). Hier werden sie nur aufgelistet: WolfCore Dev löscht sie nie, damit Sie nicht versehentlich Daten verlieren.',
      vacio: 'Keine Volumes.',
      columnaNombre: 'Name',
      columnaDriver: 'Treiber',
    },
    imagenes: {
      vacioTitulo: 'Keine Images',
      vacioTexto:
        'Images sind die Vorlagen, aus denen Container entstehen. Sie erscheinen hier, sobald Docker oder Podman eines herunterlädt oder erstellt.',
      columnaNombre: 'Name',
      columnaEtiqueta: 'Tag',
      columnaTamano: 'Größe',
      columnaEstado: 'Nutzung',
      enUso: 'In Benutzung',
      sinUso: 'Ungenutzt',
      sinNombre: '(ohne Namen)',
      quitar: 'Entfernen',
      quitarEnUso: 'Ein Container verwendet es: Es kann nicht entfernt werden',
      confirmarTitulo: 'Image entfernen?',
      confirmar: (n: string) =>
        `Das Image „${n}“ wird von diesem Computer entfernt. Wenn Sie es wieder brauchen, muss es erneut heruntergeladen werden. Container und Volumes bleiben unberührt.`,
      hecho: (n: string) => `Image „${n}“ entfernt.`,
    },
    queSon:
      'Ein Container ist eine verpackte Anwendung, die isoliert auf Ihrem Computer läuft (eine Datenbank, ein Testserver …). Dafür benötigen Sie Docker oder Podman.',
    pestanaContenedores: 'Container',
    pestanaImagenes: 'Images',
    pestanaVolumenes: 'Volumes',
    pestanaCompose: 'Compose',
    abrir: 'Öffnen',
    abrirEn: (u: string) => `${u} im Browser öffnen`,
    columnaUso: 'CPU und Speicher',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: 'Löschen',
    borrarSoloDetenido: 'Nur ein angehaltener Container kann gelöscht werden',
    confirmarBorrarTitulo: 'Container löschen?',
    confirmarBorrar: (n: string) =>
      `Der Container „${n}“ wird gelöscht. Volumes (die gespeicherten Daten) bleiben unberührt. Das lässt sich nicht rückgängig machen.`,
    hechoBorrado: (n: string) => `„${n}“ gelöscht.`,
    registroPausar: 'Pausieren',
    registroSeguir: 'Folgen',
    registroCopiar: 'Kopieren',
    registroCopiado: 'Protokoll kopiert.',
    registroPausado: (n: number) => `Pausiert: ${n} neue Zeilen warten.`,
    registroTope: (n: number) => `Es werden höchstens die letzten ${n} Zeilen angezeigt.`,
  },
  multimedia: {
    pestana: 'Stimme',
    adjuntar: 'Bild anhängen',
    sinVision:
      'Dieses Modell akzeptiert keine Bilder: Wählen Sie eines mit Bildverständnis (Kennzeichen „Vision“).',
    imagenesSinVision:
      'Das gewählte Modell akzeptiert keine Bilder: Wählen Sie eines mit Bildverständnis oder entfernen Sie die Bilder.',
    imagenTipo: 'Diese Datei ist kein PNG-, JPEG-, WebP- oder GIF-Bild.',
    imagenTamano: 'Das Bild ist größer als {mb} MB.',
    imagenMaximo: 'Bis zu {n} Bilder pro Nachricht.',
    imagenPixeles: 'Das Bild hat zu viele Pixel (mehr als {mp} Megapixel).',
    quitarImagen: 'Bild entfernen',
    imagenAdjunta: 'Angehängtes Bild',
    preguntaImagen: 'Was zeigt dieses Bild und was bedeutet es in WolfCore Dev?',
    dictar: 'Mit dem Mikrofon diktieren',
    dictadoParar: 'Beenden und transkribieren',
    dictadoCancelar: 'Diktat abbrechen',
    grabando: 'Aufnahme',
    transcribiendo: 'Wird transkribiert …',
    muyCorto: 'Die Aufnahme war zu kurz.',
    sinMicrofono:
      'Das Mikrofon konnte nicht verwendet werden. Prüfen Sie, ob es angeschlossen ist und ob Windows Desktop-Apps den Zugriff erlaubt.',
    configurarVoz: 'In KI › Stimme einrichten',
    motivos: {
      desactivado: 'Das Diktat ist in KI › Stimme ausgeschaltet.',
      sinMotor:
        'Das lokale Transkriptionsprogramm fehlt: Installieren Sie es unter Werkzeuge › Sprache zu Text oder wählen Sie einen Anbieter in KI › Stimme.',
      sinModeloLocal:
        'Ein Transkriptionsmodell fehlt: Installieren Sie eines unter Werkzeuge › Sprache zu Text.',
      sinProveedor: 'Wählen Sie in KI › Stimme den Anbieter, der transkribiert.',
      proveedorSinAudio: 'Der gewählte Anbieter bietet keine Audiotranskription.',
      sinModelo: 'Geben Sie in KI › Stimme das Transkriptionsmodell des Anbieters an.',
      sinClave:
        'Für den gewählten Anbieter ist kein Schlüssel gespeichert: Fügen Sie ihn in KI › Cloud hinzu.',
      nubeSinAceptar:
        'Bestätigen Sie in KI › Stimme, dass das Audio Ihren Computer in Richtung dieses Anbieters verlässt.',
      desconocido: 'Das Diktat konnte nicht geprüft werden.',
    },
    leer: 'Vorlesen',
    pausar: 'Pause',
    seguir: 'Fortsetzen',
    parar: 'Stopp',
    bloqueCodigo: 'Codeblock',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'ein Pfad', clave: 'ein Schlüssel' },
    ajustes: {
      titulo: 'Stimme',
      intro:
        'Diktieren Sie Ihre Fragen an Zen-Pas und den Chat und hören Sie sich die Antworten an. Audio wird nie gespeichert.',
      dictadoTitulo: 'Diktat',
      dictadoIntro:
        'Wie aus dem, was Sie ins Mikrofon sprechen, Text wird (auch die Sprachnachrichten des Telegram-Bots).',
      viaLocal: 'Auf diesem Computer',
      viaProveedor: 'Mit einem Anbieter',
      viaNinguna: 'Aus',
      localExplica: 'whisper.cpp transkribiert auf Ihrem Computer: Das Audio verlässt ihn nicht.',
      faltaMotor:
        'Das Transkriptionsprogramm (whisper.cpp) fehlt. Es wird mit seiner offiziellen Prüfsumme unter Werkzeuge › Sprache zu Text installiert.',
      faltaModelo:
        'Ein Transkriptionsmodell fehlt. Installieren Sie eines unter Werkzeuge › Sprache zu Text.',
      abrirVozATexto: 'Sprache zu Text öffnen',
      modeloLocal: 'Modell',
      automatico: 'Automatisch (das beste installierte)',
      proveedorExplica:
        'Ein Anbieter aus KI › Cloud, der Audio transkribiert (OpenAI, Groq oder ein anderer kompatibler). Liegt seine Adresse nicht auf diesem Computer, verlässt das Audio ihn.',
      sinProveedores:
        'Kein Anbieter transkribiert Audio. Fügen Sie in KI › Cloud einen vom Typ OpenAI oder einen kompatiblen hinzu (zum Beispiel Groq).',
      proveedor: 'Anbieter',
      modelo: 'Transkriptionsmodell',
      modeloEjemplo: 'z. B. whisper-1',
      nube: 'Cloud',
      enEsteEquipo: 'auf diesem Computer',
      avisoNube:
        'Mit {proveedor} verlassen das diktierte Audio und die Sprachnachrichten des Telegram-Bots Ihren Computer in Richtung dieses Dienstes.',
      aceptoNube: 'Ich verstehe, dass das Audio meinen Computer verlässt',
      coste:
        'Berechnet der Anbieter die Transkription, erscheint jedes Diktat in KI › Nutzung als „kein Preis“: Die Tabelle der App hat keine Preise pro Audiominute.',
      idioma: 'Sprache des Diktats',
      idiomaApp: 'App-Sprache ({idioma})',
      idiomaAuto: 'Erkennen',
      listo: 'Bereit zum Diktieren mit {quien}.',
      guardar: 'Speichern',
      guardado: 'Spracheinstellungen gespeichert',
      sinGuardar: 'Es gibt ungespeicherte Änderungen.',
      lecturaTitulo: 'Vorlesen',
      lecturaIntroNatural:
        'Antworten werden offline mit natürlichen oder Systemstimmen vorgelesen. Codeblöcke werden nicht vorgelesen.',
      lecturaIntro:
        'Antworten werden offline mit den Windows-Stimmen vorgelesen. Codeblöcke werden nicht vorgelesen.',
      lecturaAuto: 'Antworten automatisch vorlesen (Zen-Pas und Chat)',
      voz: 'Stimme',
      vocesNaturales: 'Natürliche Stimmen',
      vocesSistema: 'Systemstimmen',
      descargarNaturales: 'Natürliche Stimmen herunterladen',
      naturalesAyuda:
        'Natürliche Stimmen werden auf diesem Rechner erzeugt und klingen viel besser als Systemstimmen. Ist keine installiert, wird die Systemstimme genutzt.',
      vozAutomatica: 'Automatisch (App-Sprache)',
      probar: 'Stimme testen',
      muestra: 'Hallo, ich bin Zen-Pas. So klingen die Antworten.',
      sinVoces:
        'Windows hat keine Stimmen für diese Sprache: Die Standardstimme wird verwendet. Stimmen fügen Sie unter Einstellungen › Zeit und Sprache › Spracherkennung hinzu.',
      sinSintesis: 'Dieser Computer bietet keine Sprachausgabe.',
      comoTranscribe: 'Wie transkribiert wird',
      agregarProveedor: 'Anbieter hinzufügen',
      guardarSinProveedor: 'Fügen Sie einen Anbieter hinzu, um speichern zu können.',
      guardarSinModelo: 'Geben Sie den Modellnamen ein, um speichern zu können.',
      guardarSinAviso:
        'Bestätigen Sie, dass das Audio Ihren Rechner verlässt, um speichern zu können.',
      agregarAyudaDictado:
        'OpenAI und Groq transkribieren mit Whisper: Wählen Sie unter „Anbieter hinzufügen“ OpenAI oder „Kompatibel“ mit der Groq-Vorlage.',
      sinAudioEtiqueta: 'transkribiert kein Audio',
      sinAudioNota: 'Transkribieren kein Audio: {nombres}.',
      nubeLecturaTitulo: 'Stimme eines Anbieters (optional)',
      modeloVoz: 'Sprachmodell',
      modeloVozEjemplo: 'z. B. gpt-4o-mini-tts',
      vozNube: 'Stimme des Anbieters',
      vozNubeEjemplo: 'z. B. alloy',
      sinVozEtiqueta: 'keine Stimmen',
      sinVozNota: 'Bieten keine Stimmen: {nombres}.',
      avisoNubeLectura:
        'Mit {proveedor} verlässt der Text der vorgelesenen Antworten Ihren Computer und geht an diesen Dienst: Antworten von Zen-Pas und aus dem Chat, auch wenn ein lokales Modell sie schreibt, einschließlich Text aus angehängten Dokumenten. Pfade und alles, was wie ein Schlüssel aussieht, werden nicht gesendet.',
      aceptoNubeLectura: 'Ich verstehe, dass der Text meinen Computer verlässt',
      costeLectura:
        'Wenn der Anbieter Stimmen berechnet, wird jedes Vorlesen unter KI › Nutzung vermerkt.',
      guardarVozNube: 'Stimme des Anbieters speichern',
      quitarVozNube: 'Stimme des Anbieters entfernen',
      vozNubeGuardada: 'Stimme des Anbieters gespeichert',
      vozNubeQuitada:
        'Stimme des Anbieters entfernt: Antworten werden auf diesem Computer vorgelesen.',
      vocesNube: 'Stimme eines Anbieters',
      listoLectura: 'Bereit zum Vorlesen mit {quien}.',
      motivosLectura: {
        sinConfigurar: 'Keine Anbieterstimme: Antworten werden auf diesem Computer vorgelesen.',
        sinProveedor: 'Der gewählte Anbieter existiert nicht mehr.',
        proveedorSinVoz: 'Der gewählte Anbieter bietet keine Stimmen.',
        sinModelo: 'Geben Sie das Sprachmodell des Anbieters an.',
        sinVoz: 'Geben Sie die Stimme des Anbieters an.',
        sinClave:
          'Für den gewählten Anbieter ist kein Schlüssel gespeichert: Fügen Sie ihn unter KI › Cloud hinzu.',
        nubeSinAceptar: 'Bestätigen Sie, dass der Text Ihren Computer zu diesem Anbieter verlässt.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Ziehen Sie den Hintergrund, um sich zu bewegen, und zoomen Sie mit dem Mausrad. Klicken Sie auf eine Tabelle (oder suchen Sie sie), um sie zu zentrieren, ihre Beziehungen hervorzuheben und rechts ihre Details zu sehen.',
    cerrar: 'Bereich schließen',
    clavePrimaria: 'Primärschlüssel',
    claveForanea: (destino: string) => `Fremdschlüssel auf ${destino}`,
    admiteNulo: 'NULL erlaubt',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `Standard ${valor}`,
    referenciaA: 'Verweist auf…',
    laReferencian: 'Wird referenziert von…',
    ninguna: 'Keine.',
    verEnEsquema: 'Im Schema anzeigen',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman hat keine Maschine',
    sinMaquina:
      'Unter Windows führt Podman Container in einer schlanken virtuellen Maschine (WSL 2) aus. Dieser Computer hat noch keine; deshalb antwortet Podman nicht.',
    avisoCrear:
      'Das offizielle Image der Podman-Maschine wird heruntergeladen (etwa 1 GB) und mit WSL 2 erstellt. Ist WSL nicht installiert, versucht Podman es zu installieren; Windows kann Administratorrechte oder einen Neustart verlangen.',
    crear: 'Podman-Maschine erstellen und starten',
    confirmarCrearTitulo: 'Podman-Maschine erstellen?',
    confirmarCrear:
      'Es wird „podman machine init --now“ mit den Standardeinstellungen von Podman ausgeführt. Das kann einige Minuten dauern und lässt sich abbrechen.',
    apagadaTitulo: (nombre: string) => `Die Podman-Maschine „${nombre}“ ist gestoppt`,
    apagada: 'Solange sie gestoppt ist, kann Podman keine Container auflisten oder ausführen.',
    encender: 'Maschine starten',
    encendida: 'Maschine läuft',
    apagar: 'Maschine stoppen',
    confirmarApagarTitulo: 'Podman-Maschine stoppen?',
    confirmarApagar: (nombre: string) =>
      `Die Maschine „${nombre}“ wird gestoppt, ebenso alle Container, die darin laufen.`,
    encendidaSinRespuesta:
      'Die Maschine läuft, aber Podman antwortet noch nicht. Warten Sie einige Sekunden und klicken Sie auf „Aktualisieren“.',
    desconocidoTitulo: 'Der Status der Podman-Maschine konnte nicht gelesen werden',
    desconocido:
      'Podman hat auf „podman machine list“ nicht geantwortet. Prüfen Sie die Installation und versuchen Sie es erneut.',
    reintentar: 'Erneut versuchen',
    cancelar: 'Abbrechen',
    paciencia: 'Beim ersten Mal werden etwa 1 GB heruntergeladen: Das kann einige Minuten dauern.',
    operacion: {
      crear: 'Podman-Maschine wird erstellt…',
      encender: 'Podman-Maschine wird gestartet…',
      apagar: 'Podman-Maschine wird gestoppt…',
    },
    hecho: {
      crear: 'Podman-Maschine erstellt und gestartet.',
      encender: 'Podman-Maschine gestartet.',
      apagar: 'Podman-Maschine gestoppt.',
    },
    cpus: (n: number) => `${n} CPU`,
    memoria: (gb: number) => `${gb} GB Arbeitsspeicher`,
    disco: (gb: number) => `${gb} GB Festplatte`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: zum Laden von PHP als Apache-Modul. WolfCore Dev nutzt PHP über FastCGI (php-cgi): Wenn Sie unsicher sind, installieren Sie NTS. Beide liegen im selben Ordner: Die Installation der einen ersetzt die andere.',
        nts: 'Non Thread Safe: die Variante, die WolfCore Dev nutzt (FastCGI mit php-cgi). Beide liegen im selben Ordner: Die Installation der einen ersetzt die andere.',
      },
    },
    notas: {
      php74:
        'PHP 7.4 erhält seit dem 28.11.2022 keine Sicherheitsupdates mehr. Es benötigt die 64-Bit-Laufzeit Visual C++ 2015–2022 (VC15) unter Windows. Nutzen Sie es nur, um ein altes Projekt auf diesem Computer zu pflegen.',
    },
    mostrar: 'Alte Versionen anzeigen',
    aviso:
      'Auch Versionen ohne Support werden angezeigt: Sie erhalten keine Sicherheitsupdates mehr. Verwenden Sie sie nur zum Testen oder für ein Projekt, das sie braucht, nie für etwas Öffentliches.',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `Port ${puerto} wird von ${nombre} (PID ${pid}) verwendet: Apache kann erst starten, wenn er frei ist.`,
    etiqueta: 'Webserver',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (mit .htaccess, hinter Nginx)',
    mostrar: 'Einrichten',
    ocultar: 'Ausblenden',
    elegir: 'Webserver der Website',
    explicacionNginx: 'Nginx liefert die Website direkt aus: am schnellsten und empfohlen.',
    explicacionApache:
      'Apache liest die .htaccess-Dateien des Projekts. Nginx bleibt davor: Domain, HTTPS, Subdomains und Ports ändern sich nicht. Apache lauscht nur auf diesem Computer (127.0.0.1).',
    noInstalado:
      'Apache ist nicht installiert. Installieren Sie ihn unter Dienste › Installieren (Apache Lounge, mit der offiziellen SHA-256-Prüfsumme verifiziert; benötigt das Visual C++ Redistributable von Microsoft).',
    irAServicios: 'Zu den Diensten',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'läuft',
    apagado: 'gestoppt',
    verVista: 'Apache-Konfiguration anzeigen',
    ocultarVista: 'Konfiguration ausblenden',
    vistaAyuda: (ruta: string) =>
      `Sie wird nur nach ${ruta} geschrieben, wenn „httpd -t“ sie akzeptiert; die vorherige bleibt als Kopie erhalten.`,
    copiar: 'Kopieren',
    copiado: 'Konfiguration kopiert',
    aplicar: 'Übernehmen',
    confirmarTitulo: 'Webserver wechseln',
    confirmarApache: (dominio: string) =>
      `${dominio} wird künftig von Apache ausgeliefert, und seine .htaccess-Dateien gelten ab sofort. Läuft Nginx, wird auch Apache gestartet.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} wird wieder nur von Nginx ausgeliefert, und seine .htaccess-Dateien gelten nicht mehr.`,
    confirmar: 'Wechseln',
    cambiado: 'Webserver gewechselt.',
    falloApache: 'Apache hat die Konfiguration abgelehnt',
    errorCargar: 'Der Webserver der Website konnte nicht gelesen werden',
  },
  pruebasSitio: {
    scripts: 'Was ausgeführt wird (package.json)',
    codigoRepo: 'Es wird Code aus dem Repository ausgeführt: die Tests und alles, was sie laden.',
    corepack: 'Beim ersten Mal kann corepack den Paketmanager des Projekts herunterladen.',
    noConfiado: p12De.confianza.pruebas,
    etiqueta: 'Tests',
    sinEjecutar: 'Noch nicht ausgeführt',
    sinPruebas: 'Keine gefunden',
    enCurso: 'Läuft…',
    mostrar: 'Anzeigen',
    ocultar: 'Ausblenden',
    ejecutor: 'Testtool',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'Befehl',
    ayuda:
      'Wird im Projektordner mit dessen PHP, Node oder Python ausgeführt. Nichts läuft, bevor Sie auf die Schaltfläche klicken.',
    vacio:
      'Keine Tests gefunden. Gesucht werden Pest und PHPUnit (vendor/bin), php artisan test, das Skript „test“ in package.json und pytest.',
    ejecutar: 'Tests ausführen',
    cancelar: 'Abbrechen',
    salida: 'Testausgabe',
    sinSalida: 'Noch keine Ausgabe.',
    enmascarado: 'Passwörter und Tokens werden in der Ausgabe ausgeblendet.',
    pasadas: (n: number) => `${n} bestanden`,
    fallidas: (n: number) => `${n} fehlgeschlagen`,
    duracion: (d: string) => `Dauer: ${d}`,
    ultimo: (fecha: string) => `Zuletzt: ${fecha}`,
    estado: {
      ok: 'Bestanden',
      fallo: 'Mit Fehlern',
      cancelada: 'Abgebrochen',
      error: 'Konnte nicht ausgeführt werden',
    },
    errorCargar: 'Der Teststatus konnte nicht gelesen werden',
  },
  insigniaCalidad: {
    baja: 'Niedrige Qualität',
    media: 'Mittlere Qualität',
    alta: 'Hohe Qualität',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Gemeinfrei',
      'no-card': 'keine Beschreibung veröffentlicht',
      'see-card': 'siehe Beschreibung der Stimme',
      'all-rights-reserved': 'Alle Rechte vorbehalten',
    },
    retirada: 'aus dem Katalog entfernt',
    noComercial: 'nur nicht kommerzielle Nutzung',
    niveles: {
      natural: 'Natürlich',
      alta: 'Hoch',
      media: 'Mittel',
      basica: 'Einfach',
    },
    generos: {
      f: 'Weibliche Stimme',
      m: 'Männliche Stimme',
    },
    licencia: 'Lizenz: {licencia}',
    kokoroTitulo: 'Kokoro-Stimmen',
    masNatural: 'Am natürlichsten',
    kokoroNombre: 'Kokoro-Stimmenpaket',
    kokoroDetalle: '{n} Stimmen in {idiomas}. Ein einziger Download für alle.',
    vocesIncluidas: 'Enthaltene Stimmen',
    piperTitulo: 'Piper-Stimmen',
    piperAyuda:
      'Ein Download pro Stimme. Das farbige Etikett zeigt die Qualität: Grün hoch, Orange mittel und Rot niedrig.',
    filtroIdioma: 'Sprache der Stimmen',
    todos: 'Alle Sprachen',
  },
  exploradorIa: {
    nube: {
      gratis: 'Kostenlos',
      creditos: 'Mit Guthaben',
      pago: 'Kostenpflichtig',
      urlBase: 'Adresse',
      modelo: 'Modell',
      crearClave: 'Schlüssel erstellen',
      cuenta: 'Ersetzen Sie ID_DE_CUENTA in der Adresse durch die ID Ihres Cloudflare-Kontos.',
      verificado: (fecha: string) =>
        `Adresse am ${fecha} in der offiziellen Dokumentation geprüft.`,
      limites: {
        gemini:
          'Kostenlose Stufe in AI Studio, ohne Karte, mit Limits pro Minute und Tag, je nach Modell.',
        groq: 'Kostenloser Plan mit Limits pro Minute und Tag für jedes Modell; aktuelle Werte stehen in Ihrer Konsole.',
        openrouter:
          'Kostenlose Modelle („openrouter/free“ wählt eines für Sie aus): 20 Anfragen pro Minute und 50 pro Tag (1000 pro Tag, wenn Sie mindestens 10 Guthaben kaufen).',
        mistral:
          'Die API ist nicht mehr kostenlos nutzbar: Der Schlüssel funktioniert nur mit Prepaid-Guthaben oder einem Pro- oder Team-Plan.',
        cerebras:
          '5 USD Testguthaben, das nach 30 Tagen verfällt; vorher muss eine verifizierte Zahlungsmethode hinterlegt werden.',
        huggingface:
          'Nutzungsabhängige Bezahlung: Kostenlose Konten kaufen Guthaben; PRO- und Team-Konten enthalten 2 USD pro Monat.',
        cloudflare:
          '10.000 kostenlose Neurons pro Tag (Rücksetzung um 00:00 UTC); manche Modelle erfordern eine Zahlungsmethode.',
        nvidia:
          'Kostenloser Zugang für Tests und Prototypen mit dem NVIDIA Developer Program; aktuelle Limits stehen auf build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Ihr Computer',
      libre: 'Frei für Modelle',
      discoModelos: 'Modell-Laufwerk',
      discoLibre: '{libre} frei',
      queSignifica: 'Was die Labels bedeuten',
      significados: {
        conversar:
          'Modelle zum Unterhalten: Fragen stellen, formulieren, zusammenfassen oder übersetzen.',
        codigo: 'Für das Programmieren trainiert: Sie schreiben, erklären und korrigieren Code.',
        vision: 'Neben Text verstehen sie Bilder: Fotos, Screenshots oder gescannte Dokumente.',
        herramientas:
          'Sie können Funktionen oder Programme aufrufen (suchen, Dateien lesen …); Agenten brauchen das.',
        razonamiento:
          'Sie denken Schritt für Schritt, bevor sie antworten: langsamer, aber besser bei schwierigen Aufgaben.',
        embeddings:
          'Sie unterhalten sich nicht: Sie wandeln Text in Zahlen um, um nach Bedeutung zu suchen (semantische Suche, RAG).',
      },
      recomendados: 'Empfohlen für Ihren Computer',
      recomendadosAyuda:
        'Sie passen mit Reserve in den Speicher Ihres Computers und laufen flüssig. Je Art eines.',
      campoOllama: 'Modellname',
      placeholderOllama: 'Namen eingeben, zum Beispiel llama3.2:3b',
      campoLmStudio: 'Auf Hugging Face suchen',
      placeholderLmStudio: 'Zum Beispiel qwen3 oder gemma',
      autores: 'Autoren (durch Kommas getrennt)',
      ordenar: 'Sortieren nach',
      orden: {
        popularidad: 'Beliebtheit',
        tamano: 'Größe',
      },
      filtrar: 'Modelle filtern',
      filtros: {
        conversar: 'Zum Unterhalten',
        codigo: 'Code',
        vision: 'Bilder',
        herramientas: 'Werkzeuge',
        razonamiento: 'Schlussfolgern',
        embeddings: 'Embeddings',
        cabe: 'Passt auf meinen Computer',
      },
      veredicto: {
        fluido: 'Läuft flüssig',
        lento: 'Läuft, aber langsam',
        no: 'Nicht empfohlen',
        desconocido: 'Keine Daten',
      },
      descripcionOriginal: 'Originalbeschreibung (Englisch)',
      tamanos: (n: number) => (n === 1 ? '1 Größe' : `${n} Größen`),
      sinTamano: 'Größe unbekannt',
      aprox: '≈',
      cuantizacion: 'Quantisierung',
      descargar: 'Herunterladen',
      confirmarGrande: (tam: string) => `Es ist ${tam} groß: herunterladen?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Es ist ${tam} groß und es blieben nur ${libre} frei: herunterladen?`,
      mostrando: (n: number, total: number) => `${n} von ${total} angezeigt`,
      sinResultadosTitulo: 'Keine Ergebnisse gefunden',
      sinResultados: 'Kein Modell passt zu den Filtern.',
      mostrarMas: 'Mehr anzeigen',
      cargando: 'Katalog wird vorbereitet …',
      errorBusqueda:
        'Die Suche auf Hugging Face ist fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
      reintentar: 'Erneut versuchen',
      catalogoIncluido: (fecha: string, dias: number) =>
        `In der App enthaltener Katalog, abgerufen am ${fecha} (vor ${dias} T.).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Katalog aktualisiert am ${fecha} (vor ${dias} T.).`,
      actualizarCatalogo: 'Katalog aktualisieren',
      catalogoListo: 'Katalog aktualisiert.',
      catalogoFallo: 'Der Katalog konnte nicht aktualisiert werden.',
      archivoDescartado: 'Der gespeicherte Katalog war ungültig und wurde verworfen.',
    },
  },
  sugerenciasIa: {
    titulo: 'Vorschläge',
    capacidades: 'Fähigkeiten',
    categorias: {
      general: 'Zum Chatten',
      codigo: 'Zum Programmieren',
      vision: 'Versteht Bilder',
      razonamiento: 'Denkt Schritt für Schritt',
      embeddings: 'Embeddings: Suche und RAG (kein Chat)',
    },
    datos: (tam: string, ram: string) => `Download ≈ ${tam} · Empfohlener RAM ≈ ${ram}`,
    instalado: 'Installiert',
    descargando: 'Wird heruntergeladen…',
    elegir: 'Auswählen',
    elegirDe: (n: string) => `${n} zum Herunterladen auswählen`,
    fueraDeLista:
      'Dieses Modell gehört nicht zu den Vorschlägen: Seine Fähigkeiten sind nach dem Herunterladen bekannt.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Erkannt',
    apagado: 'Nicht erkannt',
    local: 'Auf diesem Computer',
    comprobar: 'Erneut prüfen',
    descripcionEncendido:
      'Der lokale Server von LM Studio antwortet auf 127.0.0.1:1234. Seine Modelle können Sie bereits im Chat und in Zen-Pas verwenden; für Kombos fügen Sie ihn als lokalen Anbieter hinzu.',
    descripcionApagado: 'Der lokale LM-Studio-Server antwortet nicht auf 127.0.0.1:1234.',
    sinModelos:
      'LM Studio hat keine Modelle verfügbar: Laden Sie sie in LM Studio herunter oder laden Sie sie dort.',
    modelos: (n: number) => (n === 1 ? '1 Modell von LM Studio' : `${n} Modelle von LM Studio`),
    embedding: 'Embeddings',
    usarEnCombos: 'In Kombos verwenden',
    anadido:
      'LM Studio wurde als lokaler Anbieter hinzugefügt: Sie können es jetzt in Kombos auswählen.',
    yaEstaba: 'LM Studio ist bereits unter Ihren Anbietern.',
    irACombos: 'Zu den Kombos',
    soloLectura:
      'Modelle werden von hier mit der LM-Studio-CLI (lms) heruntergeladen; zum Laden oder Löschen verwenden Sie LM Studio.',
  },
  reglasIa: {
    explicacion:
      'WolfCore fügt Ihrem Projekt einen Anweisungsblock für KI-Assistenten wie Claude oder Cursor hinzu; Ihr eigener Text bleibt unverändert.',
    estado: 'Status',
    estados: {
      sin: 'Keine Regeln',
      alDia: 'Regeln aktuell',
      nueva: 'Neue Version verfügbar',
      rotas: 'Markierungen beschädigt',
    },
    anadir: 'WolfCore-Regeln hinzufügen',
    actualizar: 'Regeln aktualisieren',
    quitar: 'WolfCore-Regeln entfernen',
    abrirEditor: 'Datei im Editor öffnen',
    cerrarEditor: 'Editor schließen',
    ayudaAlDia: 'Die Regeln in dieser Datei entsprechen bereits dieser Version von WolfCore Dev.',
    ayudaRotas:
      'Die Markierungen des WolfCore-Dev-Blocks sind unvollständig oder doppelt: Korrigieren Sie sie im Editor, bevor Sie Regeln hinzufügen oder entfernen.',
  },
  terminalRemota: terminalRemotaDe.ui,
  agenda: agendaDe.ui.agenda,
  reloj: agendaDe.ui.reloj,
  editorPdf: editoresDe.pdf,
  editorCodigoExt: editoresDe.codigo,
  instalaciones: instalacionesDe.ui,
  exportarProyecto: exportarProyectoDe.ui,
  piezasTerminal: {
    ui: piezasTerminalDe.ui,
    piezas: piezasTerminalDe.piezas,
    integraciones: piezasTerminalDe.integraciones,
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · Hauptbildschirm' : ''}`,
      pantallaAyuda:
        'Der ganze Monitor wird mit allem aufgenommen, was darauf zu sehen ist. Bei mehreren Monitoren wählen Sie den gewünschten anhand seiner Vorschau.',
      ventanaAyuda:
        'Es wird nur das gewählte Fenster aufgenommen, ohne den Rest des Desktops. Um einen ganzen Monitor aufzunehmen, wählen Sie die Vollbild-Option.',
      sinMiniatura: 'Keine Vorschau',
    },
    captura: {
      seleccionar: 'Auswählen',
      seleccionarAyuda:
        'Auswählen: Wählen Sie eine Anmerkung, um sie zu verschieben, in der Größe zu ändern oder zu löschen',
      pincel: 'Pinsel',
      pincelAyuda: 'Pinsel: freihändig zeichnen',
      resaltarZona: 'Bereich hervorheben',
      eliminar: 'Gewählte Anmerkung löschen (Entf)',
      ayudaSeleccion: 'Ziehen zum Verschieben · Griffe zum Ändern der Größe · Entf zum Löschen',
    },
    wsl: {
      reqHyperV: 'Hyper-V (für WSL 2 nicht nötig)',
      reqHipervisor: 'Windows-Hypervisorplattform (für WSL 2 nicht nötig)',
      guiaTitulo: 'Erste WSL-Installation, Schritt für Schritt',
      guiaPaso1:
        'Aktivieren Sie „Windows-Subsystem für Linux“ und „Plattform für virtuelle Computer“: WSL 2 braucht beide.',
      guiaPaso2:
        'Hyper-V und „Windows-Hypervisorplattform“ sind für WSL 2 nicht nötig: Sie werden nur für Docker mit Hyper-V oder für virtuelle Maschinen gebraucht, und Windows Home enthält kein Hyper-V.',
      guiaPaso3:
        'Klicken Sie auf OK und starten Sie den Computer neu, wenn Windows Sie dazu auffordert.',
      guiaUac:
        'Beim Öffnen dieses Fensters fragt Windows nach Administratorrechten: Das ist normal und wird von Windows verwaltet, nicht von WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Animationen auch anzeigen, wenn Windows sie ausgeschaltet hat',
      forzarAyuda:
        'Standardmäßig wird Windows respektiert: Bei ausgeschalteten „Animationseffekten“ (Barrierefreiheit › Visuelle Effekte) ist die Startanimation nur eine kurze Einblendung. Das ist auf neuen Computern und über Remotedesktop oder AnyDesk üblich. Aktivieren Sie dies, um die vollständige Startanimation zu sehen.',
    },
  },
  topologia: topologiaDe,
  q5b: q5bDe,
  q10: q10De,
  q8: q8De,
  q11: q11De,
  qa022: { ...qa022De, palabrasClave: { ...qa022De.palabrasClave, ...p8De.palabrasClave } },
  r11: r11De,
  p8: p8De,
  r17: r17De,
  r18: r18De,
  r19: r19De,
  traslado: trasladoDe,
  p10: p10De,
  p4voz: p4vozDe,
  p4: p4De,
  p5: p5De,
  p11a: p11aDe,
  p11d: p11dDe,
  r20: r20De,
  r21: r21De,
  p11c: p11cDe.ui,
  p2: p2De,
  p3: p3De,
  prepararIa: p6De,
  p7: p7De.ui,
  p11b: p11bDe,
  p11e: p11eDe,
  reporte: reporteDe,
  telegramPantalla: telegramPantallaDe,
  github: githubDe.ui,
  primerosPasos: {
    titulo: 'Assistent für die ersten Schritte',
    pasoDe: (n: number, total: number) => `Schritt ${n} von ${total}`,
    etiquetas: {
      bienvenida: 'Willkommen',
      empezar: 'Start',
      servidor: 'Webserver',
      stack: 'Technologie',
      https: 'HTTPS',
      sitio: 'Erste Website',
    },
    hecho: 'Fertig',
    atras: 'Zurück',
    omitir: 'Schritt überspringen',
    luego: 'Später',
    continuar: 'Weiter',
    cerrar: 'Assistenten schließen',
    recomendado: 'Empfohlen',
    tardaMas: 'Dauert länger',
    yaHecho: 'Bereits erledigt',
    salir: {
      titulo: 'Assistenten verlassen?',
      texto:
        'Was bereits installiert ist, bleibt erhalten. Sie können ihn unter Einstellungen › Allgemein erneut öffnen.',
      seguir: 'Hier bleiben',
      salir: 'Verlassen',
    },
    bienvenida: {
      titulo: 'Willkommen bei WolfCore Dev',
      texto:
        'In wenigen Minuten haben Sie einen Webserver, Ihre Sprache und auf Wunsch eine Datenbank, mit Ihrer ersten Website unter https://my-site.test. Sie können jeden Schritt überspringen.',
      idioma: 'Sprache',
      tema: 'Design',
      nota: 'Es wird nichts installiert oder geändert, bis Sie die Schaltfläche des jeweiligen Schritts drücken.',
      empezar: 'Los geht’s',
    },
    empezar: {
      titulo: 'Wie möchten Sie beginnen?',
      texto:
        'Wählen Sie, wie Sie Ihr erstes Projekt starten: von Grund auf, durch Import aus einem anderen Programm oder durch Wiederherstellen eines Profils.',
      cero: 'Ganz neu anfangen',
      ceroTexto: 'Wir installieren nur, was Sie auswählen.',
      importar: 'Meine Projekte übernehmen',
      importarTexto:
        'Aus Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay oder EnvKit. Sie sehen die Liste vor dem Import.',
      encontrado: (programa: string, n: number) =>
        `Gefunden: ${programa} · ${n} ${n === 1 ? 'Projekt' : 'Projekte'}`,
      ninguno:
        'Auf diesem Computer wurde weder Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay noch EnvKit gefunden.',
      abrirImportador: 'Importer öffnen',
      perfil: 'Profil wiederherstellen',
      perfilTexto: 'Eine .wolfperfil-Datei, die auf einem anderen Computer exportiert wurde.',
      abrirPerfil: 'Profil auswählen',
      otraPila: (programa: string) =>
        `${programa} verwendet möglicherweise die Ports 80 und 3306. WolfCore Dev beendet es nicht: Schließen Sie es selbst oder wählen Sie im nächsten Schritt einen anderen Port.`,
    },
    servidor: {
      titulo: 'Webserver',
      texto: 'Er liefert Ihre .test-Websites aus. Er lauscht nur auf diesem Computer (127.0.0.1).',
      nginx: 'Schnell und leicht. Passt für die meisten Projekte.',
      apache: 'Für Websites mit .htaccess. Läuft hinter Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `Port ${puerto} wird von ${programa} verwendet. WolfCore Dev beendet es nicht.`,
      usarOtroPuerto: 'Anderen Port verwenden',
      sinArreglo:
        'Es gibt keine automatische Lösung: Schließen Sie dieses Programm oder prüfen Sie es in Doctor.',
      puertoCambiado: 'Erledigt: WolfCore Dev verwendet einen anderen Port.',
      carpeta: 'Projektordner',
      cambiar: 'Ändern…',
      vigilar: 'Neue Projekte in diesem Ordner automatisch hinzufügen',
      instalar: (nombre: string) => `${nombre} installieren`,
    },
    stack: {
      titulo: 'Wählen Sie Ihre Technologie',
      texto: 'Ein Profil wählt die üblichen Optionen aus. Sie können jedes Kästchen ändern.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Benutzerdefiniert',
      },
      lenguajes: 'Sprachen und Werkzeuge',
      base: 'Datenbank',
      ninguna: 'Keine',
      componentes: {
        php: 'Laravel, WordPress und PHP',
        composer: 'PHP-Pakete',
        node: 'JavaScript und TypeScript',
        python: 'Skripte, Django und FastAPI',
        go: 'Server und Tools mit Go',
        rust: 'Schnelle, sichere Server mit Rust',
        mailpit: 'Test-E-Mail',
        redis: 'Cache und Warteschlangen',
      },
      bases: {
        mysql: 'Die kompatibelste (8.4 LTS)',
        mariadb: 'Kompatibel mit MySQL',
        postgresql: 'Für komplexe Daten',
      },
      sinVersion: 'Keine Version mit offizieller Prüfsumme: wird nicht angeboten.',
      total: (tamano: string) =>
        `Etwa ${tamano} werden aus den offiziellen Quellen heruntergeladen. Jede Datei wird mit ihrer SHA-256-Prüfsumme verifiziert.`,
      totalSinTamano:
        'Wird aus den offiziellen Quellen heruntergeladen. Jede Datei wird mit ihrer SHA-256-Prüfsumme verifiziert.',
      nada: 'Alles Ausgewählte ist bereits installiert.',
      instalar: (n: number) => `Installieren (${n})`,
    },
    plan: {
      listo: 'Bereit',
      seInstalara: 'Wird installiert',
      cargando: 'Katalog wird gelesen…',
    },
    progreso: {
      fases: {
        esperando: 'Wartet',
        descargando: 'Wird heruntergeladen',
        verificando: 'Prüfsumme wird geprüft',
        extrayendo: 'Wird entpackt',
        compilando: 'Wird kompiliert',
        listo: 'Bereit',
        error: 'Fehler',
        cancelado: 'Abgebrochen',
      },
      cancelar: 'Abbrechen',
      reintentar: 'Erneut versuchen',
      reintentarFallidos: 'Fehlgeschlagenes wiederholen',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: '.test-Domains und HTTPS',
      texto:
        'WolfCore Dev erstellt eine Zertifizierungsstelle nur für diesen Computer, beschränkt auf .test-Namen.',
      instalada: 'Auf diesem Computer vertrauenswürdig',
      noInstalada: 'Noch nicht vertrauenswürdig',
      instalar: 'Lokale Zertifizierungsstelle installieren',
      confirmarTitulo: 'Lokale Zertifizierungsstelle installieren',
      confirmarTexto:
        'Windows zeigt Ihnen eine Sicherheitswarnung: Bestätigen Sie, dass Sie „WolfCore Dev“ vertrauen. Sie gilt nur für .test-Namen.',
      firefox: 'Auch in Firefox (vorher schließen)',
      node: 'Auch in Node.js (alle Terminals)',
      hosts:
        'Jede Website fügt der hosts-Datei die Zeile „127.0.0.1 name.test“ hinzu. Windows fragt bei der Änderung nach der Administratorberechtigung.',
      omitido:
        'Ohne sie öffnen Websites mit einer Browserwarnung. Sie können es später unter Einstellungen › HTTPS nachholen.',
    },
    sitio: {
      titulo: 'Ihre erste Website',
      texto: 'Wir erstellen sie jetzt und öffnen sie in Ihrem Browser.',
      opciones: {
        php: {
          titulo: 'PHP-Startseite',
          texto: 'Eine index.php, die die PHP-Version anzeigt.',
          coste: 'Keine Downloads · Sekunden',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Eine neue Laravel-Anwendung.',
          coste: 'Lädt Pakete herunter · einige Minuten',
        },
        node: {
          titulo: 'Node.js',
          texto: 'Ein winziger Server in server.js.',
          coste: 'Keine Downloads · Sekunden',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Ein React-Projekt mit Vite.',
          coste: 'Lädt Pakete herunter · einige Minuten',
        },
      },
      existente: 'Ich habe bereits ein Projekt',
      existenteTexto:
        'Wählen Sie den Ordner unter Projekte: Es wird dort ausgeliefert, wo es liegt, nichts wird kopiert.',
      elegirCarpeta: 'Meinen Ordner wählen',
      nombre: 'Name',
      url: (url: string) => `Wird unter ${url} geöffnet`,
      nombreInvalido: 'Verwenden Sie Kleinbuchstaben, Ziffern und Bindestriche (bis zu 40).',
      nombreUsado: 'Es gibt bereits eine Website mit diesem Namen.',
      antes: 'Vor dem Erstellen',
      sinCarpeta: 'Wählen Sie zuerst im Schritt Webserver den Projektordner.',
      crear: (dominio: string) => `${dominio} erstellen`,
      creando: 'Website wird erstellt…',
      fallo: 'Die Website konnte nicht erstellt werden.',
      deshacer: 'Erstelltes rückgängig machen',
      deshacerTitulo: 'Erstelltes rückgängig machen',
      deshacerTexto:
        'Die Website und ihre Zeile in der hosts-Datei werden entfernt. Enthält der Ordner nur, was der Assistent erstellt hat, kommt er in den Papierkorb.',
      deshecho: 'Die Website wurde entfernt.',
      deshechoCarpeta: 'Die Website wurde entfernt und ihr Ordner liegt im Papierkorb.',
    },
    final: {
      titulo: 'Alles bereit',
      comprobando: 'Website wird geprüft…',
      ok: (url: string) => `${url} antwortet.`,
      abrir: 'Im Browser öffnen',
      irProyectos: 'Zu Projekte',
      bloqueado: 'Etwas verhindert das Öffnen der Website:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} ist ausgeschaltet.`,
        puerto: (puerto: number, programa: string) =>
          `Port ${puerto} wird von ${programa} verwendet.`,
        ca: 'Der Browser vertraut der lokalen Zertifizierungsstelle noch nicht.',
        noResponde: (puerto: number) => `Auf Port ${puerto} antwortet nichts.`,
      },
      encender: 'Einschalten',
      encenderTitulo: (nombre: string) => `${nombre} einschalten`,
      encenderTexto: 'Läuft nur auf diesem Computer (127.0.0.1).',
      comprobar: 'Erneut prüfen',
      sinSitio: 'Sie haben keine Website erstellt: Das geht jederzeit unter Projekte.',
      cambios: 'Das hat sich auf Ihrem Computer geändert',
      sinCambios: 'Auf Ihrem Computer hat sich nichts geändert.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, im Datenordner von WolfCore Dev`,
        phpDefecto: (rama: string) => `PHP ${rama} ist das PHP des Terminals`,
        carpeta: (ruta: string) => `Projektordner: ${ruta}`,
        ca: 'Lokale Zertifizierungsstelle in den Zertifikaten Ihres Benutzers',
        firefox: 'Firefox vertraut der lokalen Zertifizierungsstelle',
        node: 'Die Variable NODE_EXTRA_CA_CERTS Ihres Benutzers',
        sitio: (dominio: string) => `Website ${dominio} und ihre Zeile in der hosts-Datei`,
        puerto: 'Ein Port von WolfCore Dev wurde geändert, um ein anderes Programm zu umgehen',
      },
      recorrido: 'Sollen wir Ihnen zeigen, wo sich alles befindet?',
      verRecorrido: 'Rundgang ansehen (1 Min.)',
      terminar: 'Abschließen',
    },
    reabrir: {
      ajustes: 'Assistent für die ersten Schritte',
      ajustesAyuda:
        'Richtet Webserver, Sprachen, HTTPS und eine erste Website ein. Markiert, was schon erledigt ist.',
      abrir: 'Öffnen',
      paleta: 'Assistenten für die ersten Schritte öffnen',
      vacio: 'Zum ersten Mal hier? Richten Sie Ihre Umgebung in wenigen Minuten ein.',
      vacioBoton: 'Meine Umgebung einrichten',
    },
  },
  adjuntos: {
    adjuntar: 'Bilder oder Dokumente anhängen',
    adjuntarDocumentos: 'Dokumente anhängen (dieses Modell akzeptiert keine Bilder)',
    leyendo: 'Dokument wird gelesen…',
    quitar: 'Entfernen',
    paginasUsadas: 'Die ersten {n} von {total} Seiten wurden verwendet',
    caracteresUsados: 'Die ersten {n} Zeichen wurden verwendet',
    maximo: 'Sie können bis zu {n} Dokumente pro Nachricht anhängen.',
    tipoNoAdmitido:
      '„{nombre}“ kann nicht angehängt werden: Verwenden Sie PDF, DOCX, XLSX, Text oder Code.',
    grande: '„{nombre}“ ist zu groß: höchstens {tamano}.',
    ayuda: 'Dokumente: PDF, DOCX, XLSX, Text oder Code (bis zu {n}), auf diesem Computer gelesen.',
    soltar: 'Legen Sie Ihre Bilder oder Dokumente hier ab',
    enviados: 'Angehängte Dokumente',
    nubeTitulo: 'Dokumente in die Cloud senden',
    nubeUno: 'Der Inhalt von „{nombre}“ wird an {proveedor} gesendet.',
    nubeVarios: 'Der Inhalt dieser Dokumente wird an {proveedor} gesendet:',
    nubeNota:
      'Der Text wurde auf diesem Computer extrahiert. Der Anbieter erhält ihn und verarbeitet ihn nach seinen eigenen Bedingungen.',
    recordar: 'Meine Entscheidung in dieser Unterhaltung merken',
    enviar: 'Senden',
    cancelar: 'Abbrechen',
    preguntaDocumento: 'Fassen Sie dieses Dokument zusammen.',
  },

  p12: p12De,
};
