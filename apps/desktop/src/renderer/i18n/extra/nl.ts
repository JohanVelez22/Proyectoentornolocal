import type { TextosParciales } from '../es';
import { githubNl } from '../github/nl';
import { terminalRemotaNl } from '../terminalRemota/nl';
import { agendaNl } from '../agenda/nl';
import { editoresNl } from '../editores/nl';
import { piezasTerminalNl } from '../piezasTerminal/nl';
import { instalacionesNl } from '../instalaciones/nl';
import { exportarProyectoNl } from '../exportarProyecto/nl';
import { topologiaNl } from '../topologia/nl';
import { q10Nl } from '../q10/nl';
import { q8Nl } from '../q8/nl';
import { q11Nl } from '../q11/nl';
import { qa022Nl } from '../qa022/nl';
import { r11Nl } from '../r11/nl';
import { textosP8 } from '../p8';
import { r17Nl } from '../r17';
import { r18Nl } from '../r18';
import { r19Nl } from '../r19';
import { trasladoNl } from '../traslado/nl';
import { p10Nl } from '../p10/nl';
import { p4vozNl } from '../p4voz/nl';
import { p4Nl } from '../p4/nl';
import { p5Nl } from '../p5/nl';
import { p11aNl } from '../p11a/nl';
import { p11dNl } from '../p11d/nl';
import { r20Nl } from '../r20/nl';
import { r21Nl } from '../r21/nl';
import { p11cNl } from '../p11c/nl';
import { p2Nl } from '../p2/nl';
import { p3Nl } from '../p3/nl';
import { p6Nl } from '../p6/nl';
import { p7Nl } from '../p7/nl';
import { p11bNl } from '../p11b/nl';
import { p11eNl } from '../p11e/nl';
import { reporteNl } from '../reporte/nl';
import { q5bNl } from '../q5b/nl';
import { telegramPantallaNl } from '../telegramPantalla/nl';
import { p12Nl } from '../p12/nl';

/**
 * Claves añadidas después de la traducción inicial (D47 en adelante), en este idioma. Se fusionan
 * sobre el diccionario principal al cargar (ver `i18n/index.ts`); lo que falte sale en inglés.
 * Las claves pendientes las lista `node scripts/i18n-faltantes.mjs`.
 */
const plural = (n: number, een: string, meerdere: string): string =>
  `${n} ${n === 1 ? een : meerdere}`;

const p8Nl = textosP8('nl');

export const nlExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: 'Taal per land (Accept-Language)',
    regionPlaceholder: 'Kies een land…',
    respuesta: 'Antwoord',
  },
  tarjetaProyecto: {
    detalles: 'Details',
    compartir: 'Delen',
  },
  guiaVideo: {
    noDisponible: 'Deze video is niet beschikbaar in deze versie.',
  },
  tareas: {
    repoEjecutaResumen: 'Wat in de repository staat, wordt ongewijzigd uitgevoerd',
  },
  app: {
    lema: 'Uw lokale stack, klaar om te werken',
  },
  resumenGlobal: {
    cortoApagado: 'Alles uit',
    cortoEncendidos: (n) => `${n} actief`,
    cortoErrores: (n) => plural(n, 'met fout', 'met fouten'),
    cortoCargando: 'Verbinden…',
    cortoSinConexion: 'Offline',
    irAServicios: 'Diensten openen',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: fout`,
    variosErrores: (n: number) => `${n} diensten met fouten`,
    irAlServicio: 'Naar de dienst',
    problemasInicio: (n: number) => plural(n, 'probleem in Start', 'problemen in Start'),
  },
  acciones: {
    aumentar: 'Verhogen',
    disminuir: 'Verlagen',
    irA: (destino: string) => `Ga naar ${destino}`,
    elegirOpcion: 'Kies een optie',
    ejemploPrefijo: 'Bijv.:',
    copiarCompleto: 'De volledige tekst kopiëren',
  },
  errores: {
    uacHuerfano:
      'Als er een Windows-toestemmingsvenster verschijnt, kunt u het annuleren: het doet niets meer.',
    codigos: {
      'acme.fallo': 'De aanvraag bij Let’s Encrypt kon niet worden voltooid.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt ziet het TXT-record «_acme-challenge» nog niet. Controleer of u het in de DNS van uw domein hebt aangemaakt en probeer het over enkele minuten opnieuw.',
      'acme.pedido_caducado': 'De aanvraag bij Let’s Encrypt is verlopen. Begin opnieuw.',
      ...terminalRemotaNl.codigos,
      ...agendaNl.codigos,
      ...p7Nl.codigos,
      ...editoresNl.codigos,
      ...githubNl.codigos,
      ...p11dNl.codigos,
      ...r20Nl.codigos,
      ...r21Nl.codigos,
      ...piezasTerminalNl.codigos,
      ...instalacionesNl.codigos,
      ...exportarProyectoNl.codigos,
      ...p11cNl.codigos,
      'contenedores.compose_proyecto_ajeno':
        'Er zijn al containers met de naam van dit Compose-project die vanuit een andere map zijn gestart. Er wordt niets aangeraakt, om projecten niet te mengen.',
      'contenedores.compose_proveedor':
        'Dit Compose-bestand declareert een provider: Compose zou op uw computer een programma uit de projectmap uitvoeren. Het wordt niet gestart of gestopt.',
      'contenedores.no_detenido':
        'Alleen een gestopte container kan worden verwijderd. Stop hem eerst.',
      'contenedores.imagen_en_uso':
        'Een container gebruikt dit image: het kan niet worden verwijderd.',
      'contenedores.sin_archivo_compose':
        'Dit project heeft geen compose.yaml of docker-compose.yml in zijn map.',
      'contenedores.sin_compose':
        'Voor {motor} is Compose niet beschikbaar. Installeer de Compose-plug-in van de engine (Docker Desktop bevat die al).',
      'ia.uso_destino_existe':
        'Er bestaat al een bestand met die naam (.csv is toegevoegd). Kies een andere naam om het niet te overschrijven.',
      'ia.uso_no_guardado':
        'De AI-gebruiksgeschiedenis kon niet worden opgeslagen. Controleer de schijfruimte en de rechten van de gegevensmap.',
      'ia.uso_sin_confirmar':
        'Bevestig voordat u de AI-gebruiksgeschiedenis verwijdert: dit kan niet ongedaan worden gemaakt.',
      'herramientas.juego_invalido': 'Ongeldige gegevens in het fragment: {campo}.',
      'herramientas.juego_sin_runtime':
        '{lenguaje} is niet geïnstalleerd. Installeer het via Versies.',
      'herramientas.juego_ocupado': 'Er wordt al een fragment uitgevoerd.',
      'herramientas.juego_no_lanza':
        'De interpreter kon niet worden gestart. Controleer of de versie nog is geïnstalleerd.',
      'herramientas.voz_ruta_voz':
        'De map waarin de stem is geïnstalleerd bevat tekens die het stemprogramma niet ondersteunt (bijvoorbeeld letters uit een ander alfabet). Verplaats de gegevensmap van de app naar een pad zonder die tekens.',
      'herramientas.transcripcion_ruta_modelo':
        'De map waarin het model is geïnstalleerd bevat tekens die het transcriptieprogramma niet ondersteunt (bijvoorbeeld letters uit een ander alfabet). Verplaats de gegevensmap van de app naar een pad zonder die tekens.',
      'herramientas.motor_sin_confirmar': 'Bevestig de download voordat u installeert.',
      'herramientas.motor_desconocido':
        'Dat pakket staat niet in de catalogus of is niet geïnstalleerd.',
      'herramientas.motor_ocupado': 'Er loopt al een installatie. Wacht tot die klaar is.',
      'herramientas.salida_invalida': 'Dat kan niet als dat bestandstype worden opgeslagen.',
      'herramientas.ocr_fallo': 'De tekst in de afbeelding kon niet worden gelezen.',
      'herramientas.ocr_ocupada': 'Er loopt al een leesactie. Wacht tot die klaar is.',
      'herramientas.ocr_sin_motor': 'Afbeeldingen lezen is in dit venster niet beschikbaar.',
      'herramientas.ocr_imagen_grande':
        'De afbeelding is te groot om te lezen ({ancho}×{alto} px; maximaal {maximo}).',
      'herramientas.ocr_idioma': 'Kies één tot drie van de geïnstalleerde talen.',
      'herramientas.ocr_idioma_no_instalado':
        'De taal “{idioma}” is niet geïnstalleerd. Installeer die voordat u leest.',
      'herramientas.ocr_plazo': 'Het lezen duurde langer dan {segundos} s en is geannuleerd.',
      'herramientas.ocr_cancelada': 'Lezen geannuleerd.',
      'herramientas.ocr_opciones': 'De leesopties zijn ongeldig.',
      'herramientas.voz_fallo': 'De tekst kon niet in spraak worden omgezet.',
      'herramientas.voz_ocupada': 'Er loopt al een omzetting. Wacht tot die klaar is.',
      'herramientas.voz_sin_motor': 'Het spraakprogramma is niet geïnstalleerd.',
      'herramientas.voz_no_instalada': 'Die stem is niet geïnstalleerd.',
      'herramientas.voz_texto_vacio': 'Typ de tekst die u wilt horen.',
      'herramientas.voz_texto_largo':
        'De tekst is te lang om in één keer om te zetten (maximaal {maximo} tekens).',
      'herramientas.voz_plazo': 'De omzetting duurde langer dan {segundos} s en is geannuleerd.',
      'herramientas.voz_cancelada': 'Omzetting geannuleerd.',
      'herramientas.transcripcion_fallo': 'De audio kon niet worden getranscribeerd.',
      'herramientas.transcripcion_ocupada': 'Er loopt al een transcriptie. Wacht tot die klaar is.',
      'herramientas.transcripcion_sin_motor': 'Het transcriptieprogramma is niet geïnstalleerd.',
      'herramientas.transcripcion_sin_modelo': 'Het gekozen model is niet geïnstalleerd.',
      'herramientas.transcripcion_formato':
        'Dit audioformaat kan niet worden getranscribeerd. Ondersteunde formaten: {formatos}.',
      'herramientas.transcripcion_archivo': 'Die audio kon niet worden gelezen.',
      'herramientas.transcripcion_grande': 'De audio is te lang of te groot (maximaal {maximo}).',
      'herramientas.transcripcion_vacia': 'De audio is leeg of bevat geen spraak.',
      'herramientas.transcripcion_plazo':
        'De transcriptie duurde langer dan {segundos} s en is geannuleerd.',
      'herramientas.transcripcion_cancelada': 'Transcriptie geannuleerd.',
      'grabacion.config_invalida': 'De opname-instellingen zijn ongeldig.',
      'grabacion.sin_confirmar': 'Bevestig eerst wat er wordt opgenomen.',
      'grabacion.ocupada': 'Er loopt al een opname.',
      'grabacion.fuente_invalida':
        'Dit scherm of venster is niet meer beschikbaar. Vernieuw de lijst.',
      'grabacion.area_invalida': 'Het gekozen gebied is ongeldig. Kies het opnieuw.',
      'grabacion.no_disponible': 'Het scherm kan op deze computer niet worden opgenomen.',
      'grabacion.permiso_denegado':
        'Het systeem staat schermopname niet toe. Geef toestemming in de systeeminstellingen.',
      'grabacion.sin_grabacion': 'Er is geen opname om op te slaan.',
      'grabacion.trozo_invalido': 'De recorder stuurde ongeldige gegevens en is gestopt.',
      'grabacion.escritura_fallo':
        'De opname kon niet naar schijf worden geschreven. Controleer de vrije ruimte.',
      'grabacion.destino_invalido': 'Opslaan op die locatie is niet mogelijk.',
      'grabacion.destino_existe':
        'Er bestaat al een bestand met die naam; het wordt niet overschreven.',
      'herramientas.wsl_faltan_requisitos':
        'In de distributie ontbreken programma’s ({faltan}). Installeer ze met de opdrachten uit de gids (ze vragen om uw Linux-wachtwoord) en probeer het opnieuw.',
      'herramientas.wsl_instalacion_fallo':
        'Het officiële installatieprogramma is niet goed afgerond (code {codigo}). Er is geen enkel bestand van u gewijzigd; controleer de internetverbinding en probeer het opnieuw.',
      'herramientas.config_sin_confirmar':
        'Bevestig de wijziging voordat u doorgaat: er is niets geschreven.',
      'herramientas.tema_invalido':
        'Het Oh My Posh-thema is ongeldig of is gewijzigd sinds het is gedownload. Download de thema’s opnieuw.',
      'herramientas.path_respaldo_distinto':
        'De back-up is veranderd sinds hij werd getoond en is daarom niet toegepast. Open hem opnieuw en controleer hem.',
      'herramientas.path_respaldo_ajeno':
        'Die back-up komt niet uit deze sessie en wordt niet met één klik toegepast. Open hem als voorstel en sla hem op via de gewone weg.',
      'herramientas.path_invalido':
        'PATH-item {entrada} is ongeldig ({razon}). Er is niets opgeslagen.',
      'herramientas.path_largo':
        'De resulterende PATH is {longitud} tekens lang en het maximum is {maximo}. Verwijder items en probeer opnieuw.',
      'herramientas.path_cambiado':
        'De PATH is gewijzigd tijdens het bewerken (een ander programma heeft hem aangepast). Laad hem opnieuw en herhaal de wijziging.',
      'herramientas.path_sin_confirmar': 'De bevestiging om de PATH te wijzigen ontbreekt.',
      'herramientas.path_sin_respaldo':
        'Er is geen back-up om te herstellen, of de voorafgaande back-up kon niet worden opgeslagen. Er is niets gewijzigd.',
      'herramientas.path_cancelado':
        'De beheerdersmachtiging is geannuleerd: de systeem-PATH is niet gewijzigd.',
      'herramientas.path_no_guardado': 'De PATH kon niet worden opgeslagen ({motivo}).',
      'herramientas.descomprimir_invalido':
        'Het bestand is beschadigd of is geen geldig gecomprimeerd bestand.',
      'herramientas.descomprimir_necesita_7zip':
        'Deze indeling (losse .gz, .bz2 of .xz, .cab, .iso…) kan hier niet worden geopend. ZIP, 7z, RAR, tar.gz, tar.bz2 en tar.xz wel.',
      'herramientas.descomprimir_formato':
        'Deze Windows kan {formato}-bestanden niet veilig openen: het programma “tar” ondersteunt ze niet of de inhoud kon niet worden gelezen. Probeer een andere indeling of werk Windows bij.',
      'herramientas.descomprimir_sin_confirmar': 'De bevestiging om uit te pakken ontbreekt.',
      'herramientas.descomprimir_peligroso':
        'Het archief bevat gevaarlijke paden of is gemanipuleerd: er is niets uitgepakt ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'Het archief is met een wachtwoord beveiligd en dit hulpmiddel kan het niet openen.',
      'herramientas.descomprimir_metodo':
        'Het archief gebruikt een compressiemethode die dit hulpmiddel niet ondersteunt.',
      'herramientas.descomprimir_demasiado':
        'Het archief overschrijdt een veiligheidslimiet ({limite}, maximum {maximo}). U kunt hem verhogen onder Geavanceerd als u het bestand vertrouwt.',
      'herramientas.descomprimir_pisa':
        'Sommige bestanden bestaan al en zouden worden overschreven ({cantidad}): {lista}. De bevestiging om te overschrijven ontbreekt.',
      'herramientas.descomprimir_conflicto':
        'Op de plek van een map staat een bestand (of andersom): {nombre}.',
      'herramientas.descomprimir_destino': 'De doelmap is ongeldig (het is een bestand).',
      'herramientas.descomprimir_ocupado': 'Er loopt al een uitpakbewerking.',
      ...p11aNl.errores,
      ...p11eNl.errores,
      'chat.argumento_invalido': 'Ongeldig argument: {campo}.',
      'chat.no_existe': 'Dat gesprek bestaat niet meer.',
      'chat.no_guardado':
        'De chatgeschiedenis kon niet worden opgeslagen. Controleer de schijfruimte en de rechten van de gegevensmap.',
      'chat.mensaje_vacio': 'Schrijf een bericht of voeg een afbeelding toe.',
      'chat.mensaje_largo': 'Het bericht is te lang (maximaal {maximo} tekens).',
      'chat.datos_sensibles':
        'Het bericht lijkt sleutels of geheimen te bevatten ({cantidad}). Beslis of je ze verwijdert voordat je verzendt.',
      'chat.nube_sin_aceptar': 'Accepteer vóór het verzenden de cloudmelding voor: {proveedores}.',
      'chat.sin_modelo':
        'Er is geen lokaal model beschikbaar. Installeer er een bij AI › Lokaal of kies een cloudprovider.',
      'chat.sin_vision':
        'Dit model ondersteunt geen afbeeldingen. Kies er een met beeldherkenning of verwijder de afbeeldingen.',
      'chat.imagen_invalida': 'De afbeelding is ongeldig: gebruik PNG, JPEG of WebP tot 5 MB.',
      'chat.imagen_grande':
        'De afbeelding heeft te veel pixels: hoogstens {megapixeles} megapixel.',
      'chat.demasiadas_imagenes': 'Per bericht zijn maximaal {maximo} afbeeldingen toegestaan.',
      'chat.reservado':
        'Die informatie is niet toegestaan: ik houd haar voor me uit respect voor de integriteit van het project. Ik leg u graag uit hoe u elk onderdeel van WolfCore Dev gebruikt.',
      'chat.nombre_archivo':
        'Een bestandsnaam kan op deze computer niet worden gebruikt. Vraag het model om een eenvoudigere naam.',
      'chat.fuera_de_normas':
        'Deze vraag valt buiten de regels van de Chat. Vraag Zen-Pas om hulp met WolfCore Dev.',
      'chat.ocupado': 'Dit gesprek wacht al op een antwoord.',
      'chat.demasiadas': 'Er zijn te veel antwoorden bezig. Wacht of stop er een.',
      'chat.sin_respuesta':
        'Het model gaf geen antwoord. Probeer het opnieuw of kies een ander model.',
      'chat.combo_sin_opciones':
        'Geen enkele provider in de combo is nu bruikbaar (sleutel of model ontbreekt).',
      'voz.sin_via': 'Dicteren staat uit. Zet het aan in AI › Spraak.',
      'voz.audio_invalido': 'De opgenomen audio is ongeldig. Probeer het opnieuw.',
      'voz.audio_largo': 'De audio duurt langer dan {segundos} seconden.',
      'voz.sin_texto': 'Er werd niets verstaan in de audio.',
      'voz.formato_local':
        'Lokale transcriptie ondersteunt dit audioformaat niet: kies een aanbieder in AI › Spraak.',
      'voz.nube_sin_aceptar': 'Accepteer in AI › Spraak dat de audio uw computer verlaat.',
      'voz.nube_sin_confirmar':
        'Bevestig vóór het opslaan dat u begrijpt dat de audio uw computer verlaat.',
      'voz.sin_modelo': 'Vul het transcriptiemodel in bij AI › Spraak.',
      'voz.proveedor_sin_audio': 'Die aanbieder biedt geen audiotranscriptie.',
      'voz.argumento_invalido': 'Ongeldige waarde in de spraakinstellingen: {campo}.',
      'voz.ocupado': 'Er wordt al een dictaat uitgeschreven: wacht tot het klaar is.',
      'voz.proveedor_sin_voz': 'Die aanbieder biedt geen stemmen (tekst naar spraak).',
      'voz.texto_invalido': 'De voor te lezen tekst is ongeldig.',
      'voz.lectura_sin_proveedor': 'Er is geen stem van een aanbieder gekozen in AI › Stem.',
      'voz.lectura_nube_sin_aceptar': 'Accepteer in AI › Stem dat de tekst uw computer verlaat.',
      'voz.lectura_nube_sin_confirmar':
        'Accepteer eerst de melding: de voorgelezen tekst verlaat uw computer.',
      'telegram.archivo_grande': 'Het Telegram-bestand is te groot.',
      'telegram.pin_formato': 'De pincode moet 6 tot 12 cijfers hebben.',
      'telegram.pin_incorrecto':
        'De pincode is onjuist. Nog {restantes} pogingen tot de blokkering.',
      'telegram.pin_bloqueado':
        'Acties op afstand zijn geblokkeerd door onjuiste pincodes. Probeer het over {minutos} minuten opnieuw of herstel de pincode.',
      'telegram.pin_existe':
        'Er is al een pincode. Wijzig hem met ‘Pincode wijzigen’ en de huidige pincode.',
      'telegram.sin_pin': 'Maak eerst een pincode in Beveiliging (pincode).',
      'telegram.codigo_incorrecto': 'De code is onjuist. Nog {restantes} pogingen.',
      'telegram.codigo_caducado':
        'De code is verlopen, al gebruikt of heeft geen pogingen meer. Vraag een nieuwe aan.',
      'telegram.codigo_limite':
        'Er zijn het afgelopen uur al 3 codes aangevraagd. Wacht {minutos} minuten.',
      'telegram.codigo_requerido': 'Typ de code die naar uw herstel-e-mail is gestuurd.',
      'telegram.sin_correo': 'Er is geen herstel-e-mail gekoppeld.',
      'telegram.correo_envio':
        'De e-mail kon niet worden verstuurd. Controleer de provider in E-mail.',
      'telegram.seguridad_no_guardada':
        'De poging kon niet op schijf worden opgeslagen: voor de veiligheid is de pincode niet gecontroleerd. Controleer de ruimte en rechten van de gegevensmap.',
      'telegram.autorizacion_requerida':
        'Typ uw huidige pincode of de code die naar dat e-mailadres is gestuurd om de herstel-e-mail te wijzigen of te verwijderen.',
      'chat.sin_confirmar': 'Bevestig de actie in het dialoogvenster voordat u verdergaat.',
      'chat.documento_tipo':
        'Dit bestandstype kan niet worden bijgevoegd: gebruik PDF, DOCX, XLSX, tekst of code.',
      'chat.documento_grande': 'Het document is te groot (maximaal {maximo}).',
      'chat.documento_invalido':
        'Het document is beschadigd of niet van het type dat de naam aangeeft.',
      'chat.documento_peligroso':
        'Het document lijkt gemanipuleerd (een ZIP-bom of niet-toegestane inhoud) en is niet geopend.',
      'chat.documento_cifrado':
        'De PDF is met een wachtwoord beveiligd: verwijder de beveiliging en voeg hem opnieuw bij.',
      'chat.documento_complejo':
        'Het document is te groot of te complex om te lezen: probeer het met een deel.',
      'chat.documento_vacio':
        'Het document bevat geen leesbare tekst. Is het een scan, gebruik dan „Afbeelding naar tekst” onder Hulpmiddelen.',
      'chat.documento_ocupado':
        'Er wordt een ander document gelezen of een conversie uitgevoerd: wacht u even.',
      'chat.documento_caducado':
        'Het document is niet meer gereed: verwijder het en voeg het opnieuw bij.',
      'chat.demasiados_documentos': 'Te veel documenten: maximaal {maximo} per bericht.',
      'chat.documentos_sin_confirmar':
        'Bevestig eerst dat de inhoud van de documenten naar {proveedores} wordt verzonden.',
      'telegram.token_invalido':
        'Die tekst lijkt niet op een Telegram-token. Het moet er zo uitzien: 123456789:AAH… (van @BotFather).',
      'telegram.token_rechazado':
        'Telegram accepteert dit token niet. Controleer of je het helemaal hebt gekopieerd of vraag een nieuw aan bij @BotFather.',
      'telegram.sin_chat': 'Koppel eerst een chat: stuur /start naar de bot en keur hem hier goed.',
      'telegram.sin_token': 'Sla eerst het token van de bot op.',
      'telegram.sin_red':
        'Kan geen verbinding maken met Telegram. Controleer je internetverbinding.',
      'telegram.plazo': 'Telegram reageerde niet op tijd. Probeer het opnieuw.',
      'telegram.respuesta_rara': 'Telegram gaf een onverwacht antwoord (code {estado}).',
      'telegram.limite': 'Telegram vraagt om {segundos} seconden te wachten voordat je verdergaat.',
      'telegram.conflicto':
        'Een ander programma leest de berichten van deze bot (of er is een webhook actief). Gebruik een bot alleen voor WolfCore Dev.',
      'telegram.sin_confirmar': 'Bevestig de actie in het dialoogvenster voordat u verdergaat.',
      'telegram.chat_no_pendiente':
        'Die chat staat niet meer in de lijst met wachtenden. Vraag om opnieuw /start naar de bot te sturen.',
      'telegram.ya_vinculado':
        'Er is al een chat gekoppeld. Ontkoppel die voordat je een andere goedkeurt.',
      'telegram.argumento_invalido': 'Ongeldig argument: {campo}.',
      'wsl.sin_confirmar': 'Bevestig de actie in het dialoogvenster voordat u verdergaat.',
      'wsl.virtualizacion_apagada':
        'Virtualisatie staat uit in de firmware (BIOS/UEFI) van deze computer. Zet het daar aan en probeer het opnieuw.',
      'wsl.ocupado': 'Er is al een WSL-installatie bezig.',
      'wsl.reinicio_fallo':
        'De herstart kon niet worden gepland of geannuleerd. Als er geen was gepland, valt er niets te annuleren.',
      'edicion.sin_confirmar': 'Bevestig de actie in het dialoogvenster voordat u verdergaat.',
      'edicion.sin_entender':
        'Vink het selectievakje aan dat bevestigt dat Windows niet geactiveerd blijft.',
      'edicion.no_es_home':
        'Deze Windows wordt niet meer als Home-editie weergegeven, dus er is niets gewijzigd.',
      'edicion.no_leida': 'De Windows-editie kon niet worden gelezen, dus er is niets gewijzigd.',
      'edicion.ocupado': 'Er is al een actie voor de editie bezig.',
      'red.red_cambio':
        'Het netwerk is tijdens het zoeken veranderd, dus het is gestopt. Zoek opnieuw.',
      'proyectos.paso_generar_no_omitible':
        'De stappen die het project met het officiële commando aanmaken, kunnen niet worden overgeslagen.',
      'proyectos.sin_venv':
        'De virtuele omgeving .venv ontbreekt: voer eerst ‘Virtuele omgeving maken’ uit.',
      'ia.reglas_bloque_alterado':
        'Het WolfCore Dev-blok (tussen zijn markeringen) kan hier niet worden gewijzigd, verwijderd of toegevoegd: bewerk alleen wat erbuiten staat.',
      'ia.reglas_secreto':
        'De nieuwe tekst lijkt een sleutel of geheim te bevatten: hij wordt niet opgeslagen. Deze bestanden gaan meestal naar de repository.',
      'ia.plantillas_grande':
        'Het bestand is groter dan {maximo} KB: het lijkt geen sjabloonbestand, er is niets geïmporteerd.',
      'ia.plantillas_clave':
        'Het bestand bevat een sleutelveld ("{campo}"): uit veiligheid is er niets geïmporteerd. Sjablonen bevatten nooit sleutels.',
      'ia.plantillas_url':
        'Het adres van "{nombre}" is geen veilig http(s)-adres of niet het officiële voor dat type: er is niets geïmporteerd.',
      'ia.plantillas_nombre_repetido':
        'De naam "{nombre}" komt twee keer voor: wijzig hem om te importeren.',
      'ia.plantillas_nombre_existe':
        'Er is al een aanbieder met de naam "{nombre}": geef hem een andere naam om hem te importeren.',
      'ia.plantillas_invalidas':
        'Het sjabloonbestand is ongeldig of bevat iets wat niet mag (een sleutel, een onveilig adres of extra velden): er is niets geïmporteerd.',
      'ia.plantillas_sin_confirmar': 'Bevestig dat je de aanbiedersjablonen wilt importeren.',
      'conversor.rango_invalido':
        "De opgegeven pagina's zijn ongeldig: gebruik nummers binnen het document, zoals 1-3, 5.",
      'conversor.pocos_pdf': "Om samen te voegen zijn 2 tot 50 pdf's nodig.",
      'herramientas.fuente_no_es_tuya':
        'Dat lettertype is niet voor uw gebruiker geïnstalleerd: alleen gebruikerslettertypen kunnen worden verwijderd.',
      'plantillas.sin_archivos':
        'De map heeft geen bestanden om op te slaan: alles is weggelaten (bijvoorbeeld .env, vendor of node_modules).',
      'herramientas.politica_directiva':
        'Een organisatiebeleid bepaalt het uitvoeringsbeleid van PowerShell: het kan hier niet worden gewijzigd.',
      'herramientas.fuente_fallo':
        'Het lettertype kon niet worden geïnstalleerd. Controleer uw internetverbinding en probeer het opnieuw.',
      'doctor.puerto_huerfano':
        'Poort {puerto} van {servicio} wordt bezet door een achtergebleven WolfCore Dev-proces ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} draait al buiten WolfCore Dev ({programa}). U kunt het ongewijzigd gebruiken of sluiten, zodat WolfCore Dev het beheert.',
      'respaldo_nube.carpeta_invalida':
        'Die map kan niet worden gebruikt: kies een bestaande gewone map (geen koppeling, geen stationsroot en niet de gegevensmap van WolfCore Dev).',
      'respaldo_nube.no_escribe':
        'Schrijven naar de gekozen map is mislukt. Controleer of de map bestaat en of u schrijfrechten hebt.',
      'respaldo_nube.verificacion':
        'De back-up is niet door de controle gekomen en is daarom niet opgeslagen. Er is geen eerdere kopie verwijderd.',
      'respaldo_nube.archivo_invalido': 'Dat bestand is geen back-up van WolfCore Dev.',
      'copias.sin_destino': 'Kies waar de back-ups worden opgeslagen.',
      'copias.en_curso': 'Er loopt al een back-up. Wacht tot die klaar is.',
      'copias.fallo': 'De back-up kon niet worden gemaakt.',
      'copias.nada_que_copiar': 'Met je keuze valt er niets te back-uppen.',
      'copias.nada_que_restaurar': 'Kies wat je wilt herstellen.',
      'copias.proyecto_sin_carpeta': 'De projectmap bestaat niet.',
      'copias.demasiado_grande': 'De back-up zou te groot worden (tot {maximo} GB).',
      'copias.no_escribe':
        'Kon niet naar de back-upmap schrijven. Controleer of die bestaat en of je schrijfrechten hebt.',
      'copias.verificacion': 'De back-up is niet door de controle gekomen en is niet opgeslagen.',
      'copias.no_encontrada': 'Die back-up staat niet meer op de bestemming.',
      'copias.copia_danada': 'De back-up is beschadigd of gewijzigd: er is niets hersteld.',
      'copias.contrasena_requerida': 'Typ het wachtwoord van de back-ups.',
      'copias.contrasena_incorrecta': 'Het wachtwoord is onjuist: er is niets hersteld.',
      'copias.contrasena_debil': 'Het wachtwoord moet minstens {minimo} tekens hebben.',
      'copias.clave_ilegible':
        'Een opgeslagen sleutel van de back-ups kon niet worden gelezen: typ hem opnieuw.',
      'copias.sin_cifrado_sistema':
        'Deze computer kan geen versleutelde sleutels opslaan (systeemversleuteling is niet beschikbaar).',
      'copias.confirmacion': 'Bevestig het herstel om verder te gaan.',
      'copias.no_preparada': 'Open de back-up opnieuw om hem te herstellen.',
      'copias.sin_carpeta': 'Kies de map om naar te herstellen.',
      'copias.destino_existe':
        'Op de bestemming bestaat al een map of bestand met die naam: er is niets geschreven.',
      'copias.instancia_apagada':
        'Start de WolfCore Dev-instantie {instancia} om de database te gebruiken.',
      'copias.instancia_incompatible':
        'De database gebruikt een andere engine dan instantie {instancia}.',
      'copias.s3_invalido': 'Het veld ‘{campo}’ van de S3-opslag is ongeldig.',
      'copias.s3_sin_https':
        'Het S3-endpoint moet HTTPS gebruiken (alleen 127.0.0.1 of [::1] mogen zonder).',
      'copias.s3_sin_claves': 'De S3-toegangssleutel of geheime sleutel ontbreekt.',
      'copias.s3_credenciales': 'De opslag heeft de toegangssleutels geweigerd.',
      'copias.s3_no_existe': 'De bucket bestaat niet in die opslag.',
      'copias.s3_red':
        'Kon geen verbinding maken met de S3-opslag. Controleer het endpoint en het netwerk.',
      'copias.s3_respuesta': 'De S3-opslag antwoordde met een fout ({estado}).',
      'copias.sin_cifrar':
        'Deze back-up is niet versleuteld terwijl back-ups versleuteld worden: de herkomst kan niet worden gecontroleerd.',
      'copias.nombre_no_coincide':
        'De back-up komt niet overeen met zijn naam (andere datum, computer of type): er is niets hersteld.',
      'wsl.no_disponible': 'WSL is niet beschikbaar op deze computer.',
      'wsl.distro_invalida': 'Die distributie bestaat niet of kan niet worden geopend.',
      'herramientas.ohmyposh_no_instalado':
        'Oh My Posh is niet geïnstalleerd: installeer het eerst.',
      'herramientas.ohmyposh_alterado':
        'Het programma Oh My Posh is na de installatie gewijzigd, dus uw profiel wordt niet geschreven. Installeer het opnieuw.',
      'herramientas.mejora_sin_gpu':
        'Er is geen Vulkan-compatibele GPU gevonden: de klassieke methode wordt gebruikt, en dat is geen AI.',
      'herramientas.redimension_medida':
        'De opgegeven maat voor het aanpassen van het formaat is ongeldig.',
      'herramientas.redimension_salida':
        'Het resultaat ({ancho}×{alto} px) zou de veilige limiet ({maximo}) overschrijden.',
      'herramientas.svg_invalido': 'De SVG bevat elementen die niet kunnen worden opgeslagen.',
      'herramientas.mejora_entrada_grande':
        'De afbeelding ({ancho}×{alto} px) is te groot om met die factor te verbeteren: het resultaat zou {maximo} overschrijden.',
      'herramientas.mejora_no_instalada': 'Het AI-verbeterprogramma is niet geïnstalleerd.',
      'herramientas.mejora_fallo': 'Het verbeterprogramma kon de afbeelding niet verwerken.',
      'herramientas.mejora_plazo':
        'De verbetering duurde langer dan {segundos} s en is geannuleerd.',
      'herramientas.mejora_cancelada': 'Verbetering geannuleerd.',
      'herramientas.mejora_ocupada': 'Er loopt al een verbetering: wacht tot die klaar is.',
      'bd.diagrama_invalido': 'Het diagram kon niet worden opgeslagen: de inhoud is ongeldig.',
      'ia.combo_cambio':
        'De .env is gewijzigd sinds het voorbeeld: bekijk het opnieuw voordat u de combo toepast.',
      'ia.combo_quita_clave':
        'Het AI-blok van de .env bevat een opgeslagen sleutel: de combo toepassen zou die verwijderen. Bevestig apart dat u haar wilt verwijderen.',
      'ia.reglas_sin_confirmar': 'Bevestig dat u de regels naar het projectbestand wilt schrijven.',
      'ia.reglas_cambio':
        'Het bestand is gewijzigd sinds het voorbeeld: bekijk het opnieuw voordat u schrijft.',
      'ia.reglas_marcas_rotas':
        'De WolfCore Dev-markeringen in het bestand zijn onvolledig of dubbel: herstel ze handmatig; er is niets gewijzigd.',
      'ia.reglas_demasiado_grande':
        'Het bestand is te groot (meer dan 1 MiB): het is niet gewijzigd.',
      'ia.combo_invalido':
        'De combo is ongeldig: controleer de naam, aanbieder, het model, de agent en de reserves.',
      'ia.combo_no_existe': 'De combo bestaat niet meer.',
      'lobo.pregunta_invalida': 'Typ een vraag van maximaal 800 tekens.',
      'lobo.datos_sensibles':
        'De vraag lijkt een sleutel of geheim te bevatten: er is niets verzonden.',
      'lobo.nube_sin_confirmar':
        'Om een cloudprovider te gebruiken, accepteert u eerst de melding: uw vraag verlaat deze computer.',
      'lobo.sin_modelo_local':
        'Er is geen lokaal Ollama-model beschikbaar: start Ollama en installeer een model, of kies een cloudprovider.',
      'lobo.sin_respuesta': 'De assistent gaf geen antwoord. Probeer het opnieuw.',
      'lobo.demasiadas':
        'Zen-Pas heeft al vragen in behandeling: wacht tot ze klaar zijn of annuleer ze.',
      'lobo.argumento_invalido': 'Ongeldige waarde ({campo}).',
      'ia.combo_sin_confirmar':
        'Bevestig dat u de combo wilt toepassen op het .env-bestand van het project.',
      'ia.combo_datos_sensibles':
        'De tekst lijkt een sleutel of geheim te bevatten: er is niets naar de aanbieder verzonden.',
      'actualizador.sin_clave':
        'Updates zijn uitgeschakeld: deze versie heeft geen ingestelde publicatiesleutel.',
      'actualizador.firma_invalida':
        'De handtekening van de nieuwe versie kon niet worden gecontroleerd (ontbreekt, komt niet overeen of is van een andere sleutel): er is niets gedownload of geïnstalleerd.',
      'actualizador.url_no_permitida':
        'De nieuwe versie wijst naar een download buiten GitHub: ze is geweigerd en er is niets geïnstalleerd.',
      'doctor.copia_aislada_antigua':
        'Er is een geïsoleerde kopie van de WolfCore Dev-gegevens (van een keer dat het in een MSIX-pakket draaide): het is niet de echte map en kan oude gegevens bevatten. Controleer haar en verwijder haar zo nodig met de hand.',
      'asistentes.cli_inactiva':
        'Om {asistente} te verbinden is het commando wolf nodig: voeg het toe aan het PATH via Instellingen en probeer het opnieuw.',
      'cli.mcp_apagado':
        'De MCP-server van WolfCore Dev staat uit. Zet hem aan onder Instellingen › MCP-server en probeer het opnieuw.',
      'actualizador.sin_actualizacion':
        'Er staat geen update klaar voor die actie. Zoek opnieuw naar updates.',
      'actualizador.version_invalida': 'De opgegeven versie is ongeldig.',
      'actualizador.integridad':
        'De download komt niet overeen met de gepubliceerde controlesom (sha512): hij is verworpen en er is niets geïnstalleerd.',
      'actualizador.sin_red':
        'Kan geen verbinding maken met GitHub om de update te zoeken of te downloaden. Controleer uw verbinding.',
      'actualizador.respaldo':
        'De back-up vóór de update kon niet worden gemaakt, dus er is niets geïnstalleerd. Maak ruimte vrij en probeer het opnieuw.',
      'actualizador.fallo': 'De update kon niet worden voltooid. Probeer het later opnieuw.',
      'doctor.entorno_virtualizado':
        'WolfCore Dev draait in een geïsoleerde kopie (MSIX-pakket), bijvoorbeeld gestart vanuit de terminal van een andere app: de gegevens worden opgeslagen in een geïsoleerde kopie en niet in de echte map. Sluit de app en open haar via het Startmenu.',
      'php.parche_rama_en_cambio':
        'PHP {rama} wordt nu naar een andere versie overgezet. Wacht tot het klaar is en probeer het opnieuw.',
      'php.parche_procesos_ilegibles':
        'Kon niet controleren of er PHP-processen draaien; er is niets gewijzigd.',
      'php.parche_espacio_ilegible':
        'Kon de vrije schijfruimte niet controleren; de update is niet voorbereid.',
      'php.parche_destino_invalido':
        'De map van de PHP-update is ongeldig; er is niets geïnstalleerd.',
      'php.parche_sin_novedad': 'PHP {rama} heeft al de nieuwste beschikbare patch.',
      'php.parche_no_arranca':
        'De nieuwe PHP {rama}-patch start niet met uw php.ini; hij is verwijderd en alles blijft zoals voorheen.',
      'php.parche_sin_espacio':
        'Er is niet genoeg vrije ruimte om de PHP-update voor te bereiden: ≈{necesarios} MB nodig, {libres} MB vrij.',
      'php.parche_sin_confirmar': 'De PHP-wijziging is niet bevestigd; er is niets aangeraakt.',
      'php.parche_no_preparado':
        'Er is nog geen voorbereide patch voor PHP {rama}. Bereid hem eerst voor.',
      'php.parche_sin_anterior':
        'PHP {rama} heeft geen opgeslagen vorige versie om naar terug te keren.',
      'php.parche_en_uso':
        'Er draaien nog PHP {rama}-processen (bijvoorbeeld van een project). Sluit ze af en probeer het opnieuw; er is niets gewijzigd.',
      'php.parche_revertido':
        'De wijziging van PHP {rama} kon niet worden voltooid; alles is ongedaan gemaakt en de vorige versie blijft werken.',
      'php.parche_no_revertido':
        'De wijziging van PHP {rama} kon niet worden voltooid en ook niet volledig worden teruggedraaid. Controleer Services en de PHP-logs.',
      'bd.vector_sin_bases': 'Kies minstens één database.',
      'bd.vector_demasiadas': 'Te veel databases in één bewerking.',
      'bd.vector_ocupado': 'Er loopt al een andere pgvector-bewerking. Wacht tot die klaar is.',
      'bd.vector_confirmacion': 'Bevestig de bewerking om door te gaan.',
      'bd.vector_no_instalado':
        'pgvector is niet geïnstalleerd: gebruik "pgvector installeren" bij Databases.',
      'asistentes.no_existe': 'Die assistent wordt niet ondersteund.',
      'asistentes.no_instalado': '{asistente} is niet geïnstalleerd.',
      'asistentes.no_compatible': '{asistente} kan nog niet worden gekoppeld.',
      'asistentes.enlace_rechazado':
        '{archivo} is een koppeling (symbolisch of junction): het is niet gewijzigd.',
      'asistentes.vista_desfasada':
        'Het bestand is gewijzigd na het voorbeeld. Bekijk het voorbeeld opnieuw.',
      'asistentes.sin_carpeta': 'De configuratiemap van {asistente} bestaat niet.',
      'asistentes.entrada_no_editable':
        'De wolfcore-vermelding in {archivo} heeft een indeling die niet zonder risico kan worden bewerkt; bewerk deze alstublieft handmatig.',
      'discos.sin_lectura':
        'De gezondheid van de schijven kon niet worden gelezen. Probeer het opnieuw.',
      'discos.sin_eventos': 'De schijfgebeurtenissen konden niet worden gelezen.',
      'discos.admin_cancelado': 'De beheerderstoestemming is geannuleerd: er is niets gelezen.',
      'discos.admin_tiempo':
        'De beheerderstoestemming is niet op tijd beantwoord: er is niets gelezen.',
      'discos.admin_fallo':
        'De gezondheid van de schijven kon niet met beheerdersrechten worden gelezen.',
      'doctor.disco_atencion': 'De schijf {modelo} heeft aandacht nodig.',
      'doctor.disco_critico':
        'De schijf {modelo} verkeert in een kritieke staat: maak zo snel mogelijk een back-up.',
      'servicios.no_encendio':
        '{nombre} kon niet worden gestart. Controleer Diensten en de bijbehorende logboeken.',
      'tuneles.binario_alterado':
        'Het geïnstalleerde bestand van {nombre} is niet meer het bestand dat bij de installatie is gecontroleerd en wordt daarom niet gebruikt. Installeer het opnieuw via Diensten.',
      'tuneles.sitio_no_confiable': p12Nl.codigos['tuneles.sitio_no_confiable'],
      'clientehttp.peticion_invalida': 'Ongeldige gegevens in het verzoek: {campo}.',
      'clientehttp.variable_sin_definir':
        'De variabele "{nombre}" is niet gedefinieerd in de actieve omgeving.',
      'clientehttp.secreto_faltante':
        'Een opgeslagen geheime waarde ontbreekt: voer deze opnieuw in en sla het verzoek of de omgeving op.',
      'clientehttp.secreto_no_guardado':
        'Een geheime waarde kon niet worden opgeslagen: deze mag geen regeleindes bevatten of groter zijn dan 16 KB, en de systeemversleuteling moet beschikbaar zijn.',
      'clientehttp.url_invalida': 'De URL is niet geldig.',
      'clientehttp.url_con_credenciales':
        'De URL mag geen gebruiker of wachtwoord bevatten: gebruik het tabblad voor authenticatie.',
      'clientehttp.protocolo': "Alleen URL's met http:// en https:// worden geaccepteerd.",
      'clientehttp.cabecera_invalida': 'De header "{nombre}" is niet geldig.',
      'clientehttp.cuerpo_grande': 'De berichttekst van het verzoek is groter dan 1 MB.',
      'clientehttp.plazo': 'Het verzoek heeft de time-out van {segundos} s overschreden.',
      'clientehttp.cancelado': 'Verzoek geannuleerd.',
      'clientehttp.sin_conexion':
        'Kan geen verbinding maken ({motivo}). Controleer het adres, de poort en of de server draait.',
      'clientehttp.certificado': 'Het servercertificaat kon niet worden geverifieerd ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Meer dan {max} omleidingen achter elkaar.',
      'clientehttp.curl_invalido': 'De tekst is geen geldig curl-commando.',
      'clientehttp.curl_grande': 'De curl-tekst is te groot (maximaal 64 KB).',
      'clientehttp.no_existe': 'Het item bestaat niet meer.',
      'clientehttp.limite': 'De limiet van opgeslagen items is bereikt.',
      'ejemplohttp.no_arranca': 'De voorbeeldserver kon niet worden gestart.',
      'laboratoriogit.sin_git': 'Git is niet geïnstalleerd op deze computer.',
      'laboratoriogit.orden_invalida': 'Dat commando staat niet in de lijst van het lab.',
      'laboratoriogit.nombre_invalido':
        'De naam mag alleen letters, cijfers, koppeltekens en underscores bevatten (maximaal 30 tekens).',
      'laboratoriogit.mensaje_invalido':
        'Het bericht moet uit één regel bestaan, maximaal 200 tekens lang zijn en mag niet met "-" beginnen.',
      'laboratoriogit.archivo_invalido': 'Dat bestand is geen oefenbestand.',
      'laboratoriogit.contenido_invalido': 'De inhoud moet tekst zijn van maximaal 2000 tekens.',
      'laboratoriogit.ruta_insegura':
        'De labmap is niet de verwachte, dus wordt die met rust gelaten.',
      'laboratoriogit.fallo_sistema':
        'Het systeem stond niet toe de labmap voor te bereiden of te gebruiken. Probeer "Lab resetten".',
      'buscar.ruta_vetada': 'Die map bevat gegevens van WolfCore Dev: er wordt niet in gezocht.',
      'buscar.resultado_caducado': 'Dat resultaat is niet meer beschikbaar: zoek opnieuw.',
      'buscar.resultado_invalido': 'Dat resultaat kan niet worden geopend.',
      'diff.raiz_invalida': 'Kies twee bestaande mappen die geen koppelingen zijn.',
      'diff.ruta_vetada': 'Die map bevat gegevens van WolfCore Dev: deze wordt niet vergeleken.',
      'diff.cancelado': 'Vergelijking geannuleerd.',
      'diff.plazo': 'De vergelijking duurde langer dan {segundos} s en is geannuleerd.',
      'diff.memoria':
        'De vergelijking heeft te veel geheugen nodig (meer dan {maximo}) en is geannuleerd.',
      'diff.ocupado': 'Er loopt al een vergelijking: annuleer die of wacht.',
      'diff.caducado': 'Die vergelijking is niet meer beschikbaar: vergelijk opnieuw.',
      'diff.archivo_invalido':
        'Dat bestand kan niet meer worden vergeleken: het is gewijzigd of verdwenen.',
      'diff.fallo': 'De vergelijking is mislukt.',
      'red.sin_confirmar': 'Bevestig de actie in het dialoogvenster voordat u verdergaat.',
      'red.rango_no_permitido':
        'Alleen privénetwerken (10.x, 172.16 tot 172.31 en 192.168.x) met maximaal 254 apparaten worden verkend.',
      'red.sin_adaptador': 'Er is geen actief netwerk om te verkennen.',
      'red.red_publica': 'In openbare netwerken worden geen andere apparaten verkend.',
      'red.perfil_desconocido':
        'Er kon niet worden gecontroleerd of het netwerk privé of openbaar is, dus er worden geen andere apparaten verkend.',
      'red.ocupado': 'Er loopt al een andere bewerking van Mijn netwerk: wacht tot die klaar is.',
      'red.equipo_no_valido':
        'Alleen privé-IPv4-adressen van het lokale netwerk worden geaccepteerd.',
      'red.equipo_desconocido': 'Dat apparaat staat niet in de lijst: lees het netwerk opnieuw.',
      'red.mac_invalida': 'Het MAC-adres is ongeldig.',
      'red.alias_invalido': 'Die apparaatnaam is ongeldig.',
      'red.conocidos_llenos': 'Er zijn te veel opgeslagen apparaten.',
      'red.recurso_no_valido': 'Die bron staat niet in de lijst van het apparaat.',
      'red.carpeta_no_valida': 'Die gedeelde map kan hier niet worden verwijderd.',
      'red.lectura_fallo': 'Het netwerk van deze computer kon niet worden gelezen.',
      'red.quitar_fallo': 'Het delen van de map kon niet worden gestopt.',
      'red.velocidad_fallo': 'De snelheid kon niet worden gemeten: controleer de verbinding.',
      'red.ip_publica_fallo':
        'Het openbare IP kon niet worden opgevraagd: controleer de verbinding.',
      'compartir.confirmacion_requerida':
        'Delen op internet moet worden bevestigd in het venster van WolfCore Dev.',
      'compartir.topes_invalidos':
        'De limieten zijn ongeldig: per bestand van 1 tot 4096 MB, totaal van 1 tot 16384 MB, en de limiet per bestand mag niet groter zijn dan het totaal.',
      'compartir.ftp_sin_red':
        'Deze computer is niet verbonden met een lokaal netwerk: er is niemand om via FTP mee te delen.',
      'compartir.ftp_sin_puerto':
        'Er is geen vrije poort voor de Delen-FTP (2122–2141): sluit het programma dat ze gebruikt.',
      'contenedores.sin_maquina': 'Podman heeft geen machine: maak die eerst aan bij Containers.',
      'contenedores.maquina_existe': 'Podman heeft al een machine: er wordt geen andere gemaakt.',
      'contenedores.maquina_ocupada': 'Er loopt al een bewerking op de Podman-machine.',
      'contenedores.maquina_fallo':
        'Podman kon de bewerking op de machine niet voltooien (code {codigo}). Bekijk de getoonde meldingen van Podman.',
      'contenedores.maquina_plazo':
        'De bewerking op de Podman-machine duurde te lang en is afgebroken.',
      'contenedores.maquina_cancelada': 'Bewerking op de Podman-machine geannuleerd.',
      'compartir.ftp_subir_archivo': 'Deel een map (geen bestand) om uploaden toe te staan.',
      'compartir.destino_sitio':
        'De map van een site of project (of iets daarin) kan niet worden gebruikt om bestanden te ontvangen: kies een andere.',
      'ia.ollama_ajeno':
        'Start de Ollama van WolfCore Dev om modellen te downloaden of te verwijderen: deze Ollama wordt door een ander programma beheerd.',
      'compartir.ocupado': 'Er wordt al iets gedeeld: stop eerst met delen.',
      'compartir.ruta_invalida': 'Kies een bestaande map of een bestaand bestand.',
      'compartir.duracion_invalida': 'Kies 15 minuten, 1 uur, 24 uur of 7 dagen.',
      'compartir.proveedor_invalido':
        'Die tunnel wordt niet ondersteund: gebruik Cloudflare of ngrok.',
      'compartir.raiz_unidad':
        'De hoofdmap van een station wordt niet gedeeld. Kies een map daarbinnen.',
      'compartir.carpeta_usuario':
        'De volledige persoonlijke map (of een map die deze bevat) wordt niet gedeeld. Kies een submap.',
      'compartir.carpeta_datos': 'De gegevensmap van WolfCore Dev wordt niet gedeeld.',
      'compartir.sitio_datos_reales':
        'Een site met echte gegevens (of iets daarbinnen) wordt niet gedeeld.',
      'compartir.carpeta_secretos':
        'Die map bevat sleutels (.ssh, .aws, .git…) en wordt niet gedeeld.',
      'compartir.carpeta_sistema': 'Systeemmappen worden niet gedeeld.',
      'compartir.archivo_sensible':
        'Dat bestand lijkt een geheim of echte gegevens te bevatten en wordt niet gedeeld.',
      'compartir.carpeta_perfil':
        "De gegevens van de programma's van de gebruiker (AppData, .claude, .config…) worden niet gedeeld.",
      'compartir.archivo_grande':
        'Dat bestand is te groot om te controleren en is geen mediabestand of pakket: het wordt niet gedeeld.',
      'compartir.tunel_sin_url':
        'De tunnel gaf zijn adres niet binnen {segundos} s. Probeer het opnieuw.',
      'compartir.tunel_cerrado': 'De tunnel werd gesloten voordat hij klaar was met openen.',
      'compartir.fallo': 'Delen is niet gelukt.',
      'inspector.puerto_invalido':
        'Kies een poort tussen {min} en 65535, of laat het leeg om een vrije te gebruiken.',
      'inspector.puerto_ocupado':
        'Poort {puerto} is al in gebruik. Kies een andere of laat het leeg.',
      'inspector.inactivo': 'De inspector luistert niet. Klik eerst op ‘Starten’.',
      'inspector.peticion_no_existe':
        'Dat verzoek is er niet meer: het is gewist of verwijderd door de geheugenlimiet.',
      'inspector.respuesta_invalida':
        'Het antwoord is ongeldig ({campo}). Controleer de code (200-599), de headers en de body (tot 64 KB).',
      'inspector.metodo_no_reenviable': 'De methode {metodo} kan niet opnieuw worden verzonden.',
      'inspector.cuerpo_no_reenviable':
        'De body is afgekapt of binair: hij kan niet ongewijzigd opnieuw worden verzonden.',
      'inspector.confirmacion_requerida':
        'De inspector op internet openzetten moet in het venster worden bevestigd. Er is niets geopend.',
      'inspector.secreto_invalido': 'Plak het webhookgeheim (1 tot 1024 tekens).',
      'inspector.fallo': 'De actie van de inspector kon niet worden voltooid.',
      'disco.raiz_invalida': 'Kies een bestaande, leesbare map of een station.',
      'disco.cancelado': 'Analyse geannuleerd.',
      'info.ruta_invalida': 'Het pad is ongeldig: het moet absoluut en lokaal zijn.',
      'info.no_existe': 'Het bestand of de map bestaat niet.',
      'info.sin_ruta':
        'Dit item is geen bestand op de schijf (bijvoorbeeld een bijlage of iets in een zip): sla het eerst op in een map.',
      'info.enlace': 'Dit is een koppeling: kies in plaats daarvan het doelbestand of de doelmap.',
      'info.hash_grande': 'Het bestand is groter dan {maximo} MB: de hashes worden niet berekend.',
      'disco.plazo': 'De analyse duurde langer dan {minutos} min en is geannuleerd.',
      'disco.memoria': 'De analyse heeft te veel geheugen nodig (meer dan {maximo}).',
      'disco.ocupado': 'Er loopt al een analyse: annuleer die of wacht.',
      'disco.caducado': 'Die analyse is niet meer beschikbaar: analyseer opnieuw.',
      'disco.entrada_invalida': 'Die map bestaat niet meer of is gewijzigd: analyseer opnieuw.',
      'disco.fallo': 'De analyse is mislukt.',
      'reverb.no_laravel': 'Reverb is alleen beschikbaar in Laravel-projecten.',
      'reverb.no_confiado': p12Nl.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'Het pakket laravel/reverb ontbreekt: installeer het met composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Bevestig dat u Reverb wilt inschakelen.',
      'reverb.sin_activar': 'Schakel Reverb eerst in bij het project.',
      'env.meilisearch_no_disponible':
        'Meilisearch is niet geïnstalleerd: installeer het bij Diensten.',
      'env.redis_no_disponible': 'Redis is niet geïnstalleerd: installeer het bij Diensten.',
      'bd.lentas_confirmar':
        'Het loggen van trage queries wijzigen heeft invloed op de hele server: het moet worden bevestigd. Er is niets gewijzigd.',
      'bd.lentas_umbral_invalido': 'De tijd moet tussen 0,1 en 60 seconden liggen.',
      'bd.lentas_motor_no_soportado':
        'Trage queries kunnen alleen worden gewijzigd bij MySQL, MariaDB en PostgreSQL die door WolfCore Dev worden beheerd.',
      'bd.lentas_literal_no_permitido':
        'De SQL wordt niet met zijn waarden getoond: de database bevat echte gegevens of de query kan niet aan een bekende database worden toegeschreven.',
      'bd.lentas_entrada_no_existe': 'Die query staat niet meer in het logboek. Lees het opnieuw.',
      'bd.lentas_fallo':
        'Het logboek van trage queries kon niet worden gelezen of gewijzigd. Controleer of de server draait.',
      'bd.registro_confirmar':
        'Het querylogboek geldt voor de hele server: dit moet worden bevestigd. Er is niets gewijzigd.',
      'bd.registro_motor_no_soportado': 'Het querylogboek is voor MySQL, MariaDB en PostgreSQL.',
      'bd.registro_no_gestionada':
        'Dit kan alleen op een server die WolfCore Dev beheert: op een externe server zou het de instellingen van een ander programma wijzigen.',
      'bd.registro_minutos_invalidos':
        'Het automatisch uitschakelen moet tussen {min} en {max} minuten liggen.',
      'bd.registro_fallo':
        'Het querylogboek kon niet worden gelezen of gewijzigd. Controleer of de server draait.',
      'bd.explorador_motor_no_soportado':
        'De gegevensverkenner is voor MySQL, MariaDB en PostgreSQL.',
      'bd.explorador_base_no_existe': 'De database bestaat niet op die server.',
      'bd.explorador_tabla_no_valida': 'Kies een tabel om te verkennen.',
      'bd.explorador_tabla_no_existe': 'De tabel bestaat niet in die database.',
      'bd.explorador_filtro_no_valido': 'Het filter of de sortering is ongeldig.',
      'bd.explorador_sql_vacio': 'Typ een query.',
      'bd.explorador_una_sentencia': 'Voer één instructie per schrijfbewerking uit.',
      'bd.explorador_solo_lectura':
        "In de leesmodus zijn alleen query's toegestaan (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE of VALUES). Gebruik de schrijfmodus om gegevens te wijzigen.",
      'bd.lector_no_disponible':
        'Kan de leesmodus niet openen: de alleen-lezen-gebruiker is niet beschikbaar.',
      'bd.pgadmin_no_disponible': 'pgAdmin kan hier niet worden geopend.',
      'bd.pgadmin_no_reparado':
        'pgAdmin kon niet worden hersteld. Sluit het als het open is en probeer het opnieuw.',
      'bd.pgadmin_clave_perdida':
        'Het pgAdmin-wachtwoord is verloren. Gebruik «pgAdmin opnieuw instellen» om opnieuw te beginnen.',
      'bd.pgadmin_restablecer_innecesario':
        'pgAdmin kan alleen worden hersteld wanneer het wachtwoord verloren is.',
      'herramienta.dbeaver_no_disponible': 'DBeaver kan hier niet worden geopend.',
      'bd.esquema_base_no_existe': 'De database bestaat niet op die server.',
      'bd.esquema_motor_no_soportado': 'De schemaweergave is voor MySQL, MariaDB en PostgreSQL.',
      'bd.esquema_lectura_fallo':
        'Het databaseschema kon niet worden gelezen. Controleer of de server draait.',
      'captura.atajo_invalido':
        'Die sneltoets is niet geldig: gebruik Ctrl, Alt, Shift of Super met een letter, een cijfer of een F-toets.',
      'captura.atajo_no_permitido':
        'Die sneltoets is niet toegestaan: gebruik Ctrl of Super met een andere modifier (Ctrl+Alt zonder Shift is AltGr en verhindert het typen van @) en vermijd gangbare sneltoetsen zoals Ctrl+C of Alt+F4.',
      'captura.atajo_ocupado': 'De sneltoets {atajo} wordt al door een ander programma gebruikt.',
      'captura.no_disponible': 'Schermopname is niet beschikbaar op deze computer.',
      'captura.permiso_denegado': 'De toestemming voor schermopname ontbreekt.',
      'captura.sin_imagen': 'Er is geen afbeelding om vast te leggen.',
      'captura.imagen_invalida': 'De opgenomen afbeelding is niet geldig.',
      'disco.sin_confirmar': 'Bevestig het opruimen in het dialoogvenster voordat u doorgaat.',
      'disco.categoria_invalida': 'Die opruimcategorie bestaat niet.',
      'disco.ruta_vetada':
        'De categorie raakt een beschermd pad (gegevens, back-ups, projecten of FlyEnv); er is niets opgeruimd.',
      'disco.sin_analisis':
        'Analyseer opnieuw voordat u opruimt: de analyse is verlopen of ontbreekt.',
      'disco.ocupada': 'Er loopt al een analyse of opruimactie.',
      'disco.sin_registro': 'Het opruimlogboek kon niet worden aangemaakt; er is niets verwijderd.',
      'apps.sin_confirmar': 'Bevestig het verwijderen in het dialoogvenster voordat u doorgaat.',
      'apps.id_invalido': 'Die app staat niet in de lijst met apps die verwijderd kunnen worden.',
      'dns.sin_confirmar': 'Bevestig de DNS-wijziging in het dialoogvenster voordat u doorgaat.',
      'dns.id_invalido': 'Die netwerkverbinding is niet geldig.',
      'dns.proveedor_invalido': 'Die DNS-aanbieder is niet beschikbaar.',
      'editor.sin_confirmar': 'Bevestig het opslaan voordat u doorgaat.',
      'editor.confirmacion_reforzada':
        'Dit bestand lijkt geheimen te bevatten of bij een site met echte gegevens te horen: bevestig met de extra controle om het op te slaan.',
      'editor.ruta_invalida': 'Het bestandspad is niet geldig.',
      'editor.no_existe': 'Het bestand bestaat niet.',
      'editor.no_regular': 'Alleen gewone bestanden kunnen worden bewerkt.',
      'editor.ruta_vetada':
        'Dat bestand staat in de gegevensmap van WolfCore Dev: het kan niet vanuit de editor worden geopend of opgeslagen.',
      'editor.archivo_env':
        'De .env-bestanden worden beheerd via de projectvariabelen, niet via de editor.',
      'editor.demasiado_grande': 'Het bestand is te groot voor de editor (maximaal {maximo}).',
      'editor.binario':
        'Het bestand is geen tekst (het is binair): het kan hier niet worden bewerkt.',
      'editor.codificacion':
        'Het bestand is geen UTF-8: de editor opent het niet om het niet te beschadigen.',
      'editor.no_abierto':
        'Dat bestand is niet in de editor geopend (of de versie is gewijzigd): open het opnieuw.',
      'editor.eol_mixto':
        'Het bestand bevat gemengde regeleindes: bevestig het normaliseren ervan om op te slaan.',
      'editor.contenido_invalido': 'De inhoud is geen geldige tekst.',
      'editor.huella_invalida':
        'De vingerafdruk van het geopende bestand ontbreekt: open het opnieuw.',
      'editor.archivo_cambiado':
        'Het bestand is sinds het openen buiten de editor gewijzigd. Laad het opnieuw of bevestig het overschrijven.',
      'editor.copia_fallo':
        'De back-upkopie kon niet worden gemaakt ({codigo}); er is niets opgeslagen.',
      'editor.lectura_fallo': 'Het bestand kon niet worden gelezen ({codigo}).',
      'editor.escritura_fallo':
        'Het bestand kon niet worden opgeslagen ({codigo}). Het origineel is niet aangeraakt.',
      'doctor.reparacion_tiempo':
        'De beheerderstoestemming is niet op tijd beantwoord: er is niets gewijzigd.',
      'memoria.sin_confirmar': 'Bevestig de actie in het dialoogvenster voordat u doorgaat.',
      'memoria.modo_invalido': 'Dat vrijmaakniveau bestaat niet.',
      'memoria.no_disponible':
        'Geheugen vrijmaken is hier niet beschikbaar of kon het systeem niet lezen.',
      'conversor.ocupado':
        'Er loopt al een conversie en er wacht er nog een: wacht tot die klaar is.',
      'doctor.firewall_reglas_acotadas':
        "Er zijn {cantidad|regel|regels} voor programma's van WolfCore Dev die beperkt zijn tot het lokale netwerk (alleen privéprofiel, lokaal subnet en specifieke poorten), zoals de app zelf aanbeveelt om een site te delen. Ze worden alleen getoond: vanaf hier worden ze niet verwijderd.",
      'doctor.firewall_almacen_inseguro':
        'De beveiligde kopie van de regels is niet te vertrouwen (rechten of inhoud wijken af van wat getoond werd): er is geen regel aangemaakt of gewijzigd.',
      'doctor.firewall_quitadas':
        'WolfCore Dev heeft eerder {cantidad|firewallregel|firewallregels} verwijderd en een kopie bewaard: u kunt ze opnieuw aanmaken als u ze nodig hebt.',
      'doctor.firewall_parcial':
        'Sommige regels zijn verwijderd, andere niet: ze zijn gewijzigd sinds de lijst werd getoond, waren niet van WolfCore Dev of Windows liet ze niet los. Controleer de lijst.',
      'doctor.firewall_sin_cambios':
        'Er is geen regel gewijzigd: ze komen niet meer overeen met wat getoond werd of konden niet worden gewijzigd.',
      'doctor.firewall_registro_fallido':
        'De kopie van de regels kon niet worden opgeslagen in de beveiligde registersleutel HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos: er is niets gewijzigd.',
      'catalogo.paquete_invalido':
        'Het gedownloade pakket is niet veilig (paden buiten de map, koppelingen of overmatige grootte).',
      'catalogo.extraccion_fallo':
        'Het gedownloade .7z-pakket kon niet worden gelezen of uitgepakt.',
      'runtimes.falta_runtime':
        '{nombre} is niet geïnstalleerd voor dit project: installeer het via Diensten.',
      'runtimes.falta_jdk':
        'Voor dit project is geen JDK geïnstalleerd: installeer Java via Diensten.',
      'runtimes.instalacion_incompleta':
        'De installatie van {nombre} is onvolledig: installeer het opnieuw via Diensten.',
      'procesos.escucha_publica':
        'Het proces luistert op {direccion}:{puerto} ({programa}) en is dus open voor het netwerk. Het is gestopt: het mag alleen op 127.0.0.1 luisteren.',
      'procesos.escucha_publica_livereload':
        'Het proces luistert op {direccion}:{puerto} ({programa}) en is dus open voor het netwerk. Het is gestopt: het mag alleen op 127.0.0.1 luisteren. Dit is Spring DevTools LiveReload: schakel het uit met spring.devtools.livereload.enabled=false.',
      'procesos.escucha_publica_inspector':
        'Het proces luistert op {direccion}:{puerto} ({programa}) en is dus open voor het netwerk. Het is gestopt: het mag alleen op 127.0.0.1 luisteren. Dit is de Node-inspector: gebruik --inspect=127.0.0.1.',
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) =>
        n === 1 ? 'domein niet geregistreerd' : 'domeinen niet geregistreerd',
    },
    servicios: {
      irA: (nombre) => `Naar de dienst ${nombre}`,
    },
    tuneles: {
      irA: (nombre) => `Naar het project ${nombre}`,
    },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (proces ${pid})`,
    sinParaEncenderTodo:
      'Er staat niets te wachten: Nginx, PHP en de databases van uw projecten staan al aan of zijn niet geïnstalleerd. Andere diensten start u met hun eigen knop „Inschakelen”.',
    franjaExternos: {
      texto:
        'U hebt de webserver of PHP nog niet geïnstalleerd. Externe engines zijn automatisch gedetecteerd.',
      accion: 'Nginx en PHP installeren',
    },
    externos: {
      titulo: 'Gedetecteerd op uw computer',
      ayuda: 'Een ander programma beheert ze; WolfCore Dev toont ze alleen.',
    },
    borrarDatos: {
      que: {
        meilisearch: 'alle Meilisearch-indexen',
      },
    },
    ftp: {
      redLocalAyuda:
        'Indien uit kan alleen deze computer verbinden (127.0.0.1). Elk project schakelt zijn toegang in bij Projecten.',
      compartir: {
        enlace: 'Map of bestand delen…',
        ayuda:
          'FTP wordt niet via een tunnel gedeeld: het is niet versleuteld en de tunnel draagt alleen HTTP. Om iets op internet te publiceren gebruikt u "Map of bestand delen" (HTTP, alleen-lezen); FTP blijft op het lokale netwerk.',
      },
    },
    datosConexion: 'Verbindingsgegevens',
    avisoPanel:
      'Het paneel bewaart in deze browser de sleutel die u erin plakt. Gebruik een privévenster of wis daarna de sitegegevens, en gebruik het niet in een gedeelde browser.',
    abrirPanel: 'Webpaneel openen',
    grupos: {
      complementos: 'Extra’s',
    },
    gruposAyuda: {
      complementos: 'Programma’s die uw services aanvullen: FTP en beheertools voor databases.',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'Met pgvector kunt u "vectoren" (lijsten met getallen die de betekenis van een tekst of afbeelding weergeven) opslaan en doorzoeken, handig voor zoekopdrachten met AI. In PostgreSQL wordt het per database ingeschakeld, omdat elke database zijn eigen extensies heeft.',
      variasBoton: 'In meerdere databases inschakelen',
      variasTitulo: 'pgvector in meerdere databases inschakelen',
      variasTexto:
        'Kies de databases van deze instantie waarin de extensie moet worden aangemaakt. Databases die de extensie al hebben, blijven ongewijzigd.',
      truncado:
        'Alleen de eerste 200 databases worden getoond: er zijn er meer dan in één bewerking passen.',
      variasVacio: 'Deze instantie heeft nog geen databases.',
      seleccionarTodas: 'Alles selecteren',
      quitarSeleccion: 'Selectie wissen',
      yaLaTiene: 'Al ingeschakeld',
      datosReales: 'Echte gegevens',
      variasConfirmarTitulo: 'Inschakeling bevestigen',
      variasConfirmarTexto: (n: number) =>
        `De extensie pgvector wordt aangemaakt in de gekozen databases (${n}). Er worden geen gegevens verwijderd of gewijzigd.`,
      variasActivar: (n: number) => `Inschakelen in de gekozen databases (${n})`,
      informeTitulo: 'Resultaat per database',
      estados: {
        activada: 'Ingeschakeld',
        yaEstaba: 'Was al ingeschakeld',
        error: 'Fout',
        quitada: 'Verwijderd',
        requiereAviso: 'Niet aangeraakt: echte gegevens',
      },
      motivos: {
        dependencias: 'Er zijn objecten die de extensie gebruiken',
        sistema: 'Het is een systeemdatabase',
        nombreNoValido:
          'De naam is niet geldig voor WolfCore Dev (alleen kleine letters, cijfers en underscore)',
        sinPgvector: 'pgvector is niet geïnstalleerd',
        noExiste: 'De database bestaat niet meer',
        permiso: 'Toegang geweigerd',
        conexion: 'De verbinding met PostgreSQL is verbroken',
        enUso: 'De database is in gebruik',
        otro: 'PostgreSQL heeft de bewerking geweigerd',
      },
      realesTexto: (n: number) =>
        `Van de gekozen databases bevatten er ${n} echte gegevens; die zijn niet aangeraakt. Wilt u pgvector ook daarin inschakelen, bevestig dat dan uitdrukkelijk. De extensie verwijdert geen gegevens, maar een recente back-up is raadzaam.`,
      realesBoton: 'Ook inschakelen in databases met echte gegevens',
      cerrar: 'Sluiten',
      plantilla: {
        titulo: 'Nieuwe databases',
        explicacion:
          'Maakt de extensie aan in template1, de PostgreSQL-sjabloon: databases die u daarna aanmaakt, hebben de extensie; bestaande databases veranderen niet.',
        estadoSi: 'Ingeschakeld: nieuwe databases bevatten pgvector',
        noSePudo: 'Kon niet worden gecontroleerd',
        estadoNo: 'Niet ingeschakeld: nieuwe databases bevatten pgvector niet',
        activar: 'Ook inschakelen in nieuwe databases',
        quitar: 'Verwijderen uit nieuwe databases',
        confirmarActivarTitulo: 'pgvector inschakelen in nieuwe databases',
        confirmarActivarTexto:
          'De extensie wordt aangemaakt in template1. Databases die u vanaf nu aanmaakt, hebben haar; bestaande databases veranderen niet. U kunt haar op elk moment verwijderen.',
        confirmarQuitarTitulo: 'pgvector verwijderen uit nieuwe databases',
        confirmarQuitarTexto:
          'De extensie wordt verwijderd uit template1. Nieuwe databases hebben haar dan niet meer; databases die haar al gebruiken, veranderen niet.',
        activadaOk: 'pgvector ingeschakeld in nieuwe databases',
        quitadaOk: 'pgvector verwijderd uit nieuwe databases',
        yaEstaba: 'Geen wijzigingen: het was al zo',
      },
      errorBases: 'De status van de databases kon niet worden gelezen',
    },
    dialogoConexion: {
      tituloServicio: 'Verbinding met Meilisearch',
      notaMeilisearch:
        'Om het in een project te gebruiken: Variabelen (.env) → Een blok toevoegen → Meilisearch. Er wordt een voorbeeld met gemaskeerde sleutel getoond en bevestiging is vereist. De sleutel hoort alleen bij deze computer.',
    },
  },
  instalar: {
    catalogoFijo: 'Offline: lijst die bij WolfCore Dev hoort; nieuwere versies kunnen ontbreken.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Offline: lijst van minder dan 1 u geleden; nieuwere versies kunnen ontbreken.'
        : `Offline: lijst van ${h} u geleden; nieuwere versies kunnen ontbreken.`,
    ngrokCuenta: {
      titulo: 'Uw ngrok-account koppelen',
      intro: 'ngrok heeft het authtoken van uw account nodig om tunnels te openen.',
      paso1: 'Meld u aan bij het ngrok-dashboard en kopieer uw authtoken.',
      abrirPanel: 'ngrok-dashboard openen',
      paso2: 'Plak het in dit veld.',
      etiqueta: 'ngrok-authtoken',
      marcador: 'Plak hier het authtoken',
      paso3: 'Sla het op: het wordt versleuteld op deze computer bewaard.',
      guardar: 'Authtoken opslaan',
      borrar: 'Authtoken verwijderen',
      guardado: (f) => `Authtoken opgeslagen (eindigt op ${f}).`,
      sinGuardar: 'Er is nog geen authtoken opgeslagen.',
      nota: 'WolfCore Dev geeft het alleen aan ngrok door via de omgevingsvariabele NGROK_AUTHTOKEN van het tunnelproces, samen met een eigen configuratie in uw gegevensmap. Het schrijft nooit naar de ngrok.yml van uw gebruiker en gebruikt nooit de opdrachtregel.',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: 'Openbare tunnels met uw account (ngrok)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Zoeken voor Laravel Scout (github.com/meilisearch)',
      },
    },
  },
  sitios: {
    tipos: {
      rails: 'Rails (lokale poort)',
      springboot: 'Spring Boot (lokale poort)',
      aspnet: 'ASP.NET Core (lokale poort)',
      go: 'Go (lokale poort)',
      rust: 'Rust (lokale poort)',
      bun: 'Bun (lokale poort)',
      deno: 'Deno (lokale poort)',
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
    tokenCambiar: 'Wijzigen',
    tokenGuardadoOk: 'Token opgeslagen op deze computer (versleuteld).',
    guardarSinToken: 'Het token ontbreekt: plak het om te kunnen opslaan.',
    guardarSinCuenta: 'Koppel uw Cloudflare-account om te kunnen opslaan.',
    sinAtar: 'Niet gekoppeld',
    sinAtarAyuda:
      'Deze tunnel kon niet aan het afsluiten van WolfCore Dev worden gekoppeld: als de app crasht, kan hij open blijven. Bij de volgende start wordt hij automatisch gesloten.',
    ngrokAyuda:
      'Installeer ngrok via Diensten (officiële download met geverifieerde SHA-256-controlesom) of gebruik de versie die al op deze computer staat. Het authtoken wordt daar ook opgeslagen, onder „Uw ngrok-account koppelen”. De globale configuratie van ngrok blijft ongewijzigd.',
    sinConfianza: p12Nl.confianza.tunel,
  },
  tuneles: {
    compartido: {
      titulo: 'Nu gedeelde map of bestand',
      dejar: 'Stoppen met delen',
    },
    manuales: 'Handmatige tunnels: map en FTP…',
    manualesAyuda:
      'Stapsgewijze gids met cloudflared en ngrok, met de waarschuwingen over FTP en TCP.',
    dominiosAyuda: 'Overzicht van de domeinen en subdomeinen van al uw projecten.',
    irAProyectos: 'Naar Projecten',
    compartir: {
      enlace: 'Map of bestand delen…',
      ayuda:
        'Publiceert een map of één enkel bestand (alleen-lezen), zonder dat een site nodig is.',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'Het Reverb-proces van dit project heeft niet het commando van WolfCore Dev (andere host, ander programma of andere poort). Inschakelen vervangt het door het standaardproces, dat alleen op 127.0.0.1 luistert.',
    ayuda: 'Laravel WebSockets, alleen op 127.0.0.1.',
    puerto: (p) => `Poort ${p}`,
    interruptor: (dominio) => `Reverb in- of uitschakelen voor ${dominio}`,
    activarTitulo: 'Reverb inschakelen?',
    activarTexto: (dominio) =>
      `"php artisan reverb:start" wordt uitgevoerd in ${dominio} en luistert alleen op 127.0.0.1 op een vrije poort. De code van het project draait met zijn PHP.`,
    desactivarTitulo: 'Reverb uitschakelen?',
    desactivarTexto:
      'Het proces wordt gestopt en uit het project verwijderd. De REVERB_*-variabelen in .env blijven ongemoeid.',
    activar: 'Inschakelen',
    desactivar: 'Uitschakelen',
    proponer: 'REVERB_*-variabelen voorstellen',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Gestopt',
      iniciando: 'Starten',
      encendido: 'Actief',
      error: 'Mislukt',
    },
  },
  ftpSitio: {
    compartirNota:
      'FTP is alleen voor het lokale netwerk: het wordt niet via een internettunnel gedeeld omdat het wachtwoord en bestanden onversleuteld verstuurt.',
    compartirIr: 'Een map of bestand delen met een tijdelijke link',
  },
  ia: {
    plantillas: {
      abrirArchivo: 'Een .json-bestand openen…',
      oPegar: 'Of plak de tekst van een geëxporteerd bestand:',
      guardadoArchivo: (n: number) =>
        `Sjablonen opgeslagen in het bestand (${n}), zonder sleutels.`,
      vistaPrevia: (n: number) =>
        n === 1
          ? 'Er wordt 1 aanbieder toegevoegd, zonder sleutel:'
          : `Er worden ${n} aanbieders toegevoegd, zonder sleutel:`,
      yaExiste: 'Er is al een aanbieder met deze naam: geef hem een andere om hem te importeren.',
      nuevoNombre: (nombre: string) => `Nieuwe naam voor "${nombre}"`,
      exportar: 'Sjablonen exporteren',
      importar: 'Sjablonen importeren',
      exportado: (n: number) => `Sjablonen gekopieerd (${n}), zonder sleutels.`,
      titulo: 'Aanbiedersjablonen importeren',
      pegar: 'Plak hier de geëxporteerde tekst',
      revisar: 'Controleren',
      sinClaves:
        'Sjablonen bevatten geen sleutels: elke aanbieder vraagt om zijn eigen. Bevat het bestand iets raars (een sleutel, een onveilig adres), dan wordt het helemaal geweigerd.',
      importarN: (n: number) => `${n} importeren`,
      importado: (n: number) => `${n} geïmporteerd (zonder sleutel: voeg die van elk toe).`,
    },
    dialogo: {
      nombreObligatorio: 'Typ een naam voor de provider.',
      urlInvalida:
        'Het adres moet met https:// beginnen. Alleen http://127.0.0.1 (uw eigen computer) mag zonder versleuteling, zonder gebruiker, spaties of parameters.',
      claveLarga:
        'De sleutel is te lang (maximaal 512 tekens): controleer of u alleen de sleutel hebt geplakt.',
      claveMalFormada: 'De sleutel mag geen spaties, regeleinden of letters met accenten bevatten.',
      avanzado: 'Geavanceerd',
    },
    guia: {
      titulo: 'Beknopte gids: AI in de cloud',
      queEs:
        'Een cloudprovider is een bedrijf dat AI-modellen op zijn servers draait. U gebruikt ze via internet met uw eigen account, in plaats van het model op deze computer te installeren.',
      apiKey:
        'De API-sleutel is een lang wachtwoord dat de provider u geeft. WolfCore Dev bewaart hem versleuteld op deze computer, schrijft hem nooit in configuratiebestanden en toont hem niet opnieuw.',
      plantilla: 'Deze sjabloon gebruiken',
      openrouter:
        'Eén account en één sleutel voor veel modellen van verschillende bedrijven; sommige zijn gratis. Handig om er meerdere te proberen.',
      nvidia:
        'Catalogus van build.nvidia.com met een OpenAI-compatibele interface (https://integrate.api.nvidia.com/v1). De sleutel vraagt u aan op die website.',
      omniroute:
        'Een gateway die op uw eigen computer draait (npm-pakket „omniroute”, MIT-licentie) en uw verzoeken vanaf één lokaal adres over meerdere providers verdeelt: http://127.0.0.1:20128/v1.',
      comprobando: 'OmniRoute wordt gecontroleerd…',
      instalado: 'Geïnstalleerd (versie {version}).',
      instaladoSinVersion: 'Geïnstalleerd.',
      noInstalado:
        'Niet geïnstalleerd gevonden. WolfCore Dev kan het voor u installeren met deze opdracht:',
      comprobar: 'Opnieuw controleren',
      anadir: 'OmniRoute als provider toevoegen',
      anadido: 'OmniRoute staat al in uw lijst met providers.',
      anadidoOk:
        'OmniRoute is toegevoegd. De toegangssleutel ontbreekt nog: maak hem aan in het OmniRoute-dashboard en plak hem bij het bewerken van de provider.',
      cuandoTitulo: 'Welke past bij mij?',
      cuandoOpcion: 'Optie',
      cuandoSi: 'Past bij je als…',
      cuandoLocalNombre: 'Lokale modellen',
      cuandoFilas: {
        gemini: 'je gratis wilt beginnen, zonder kaart, met de modellen van Google (AI Studio).',
        groq: 'je een gratis abonnement wilt voor open modellen zoals gpt-oss-120b.',
        openrouter:
          'je veel modellen van verschillende bedrijven wilt proberen met één account en één sleutel; die met «:free» kosten niets.',
        mistral:
          'je de modellen van Mistral wilt en bereid bent te betalen: de API is niet meer gratis te gebruiken.',
        cerebras:
          'je een groot open model zoals gpt-oss-120b wilt proberen met 5 USD tegoed; er wordt een betaalmethode gevraagd.',
        huggingface:
          'je Hugging Face al gebruikt en de modellen wilt, betalend per gebruik of met de maandelijkse tegoeden van een PRO-account.',
        cloudflare:
          'je een gratis dagquotum wilt (10.000 neuronen per dag) zonder vooraf te betalen.',
        nvidia: 'je al een NVIDIA-account hebt of de modellen wilt; toegang voor tests is gratis.',
        omniroute:
          'je meerdere providers of gratis quota gebruikt en één lokaal adres voor allemaal wilt.',
        local:
          'je niets je computer wilt laten verlaten of liever niet afhankelijk bent van internet of quota: gebruik Ollama of LM Studio, op het andere tabblad.',
      },
      omni: {
        paso1: '1. Installeren',
        paso2: '2. Starten',
        paso3: '3. Een sleutel maken in het dashboard',
        paso4: '4. Toevoegen als provider',
        iniciar: 'OmniRoute starten',
        iniciarAyuda:
          'WolfCore Dev start het op de achtergrond alleen op 127.0.0.1 (niet zichtbaar vanaf andere computers) en stopt het wanneer de app sluit.',
        arrancando: 'OmniRoute wordt gestart… De eerste keer kan dit tot een minuut duren.',
        detener: 'Stoppen',
        gestionado: 'Actief: gestart door WolfCore Dev op {host}:{puerto}.',
        ajeno:
          'Er reageert iets op {host}:{puerto} dat niet door WolfCore Dev is gestart (kan hier niet worden gestopt). Als het uw OmniRoute is, ga dan verder met stap 3.',
        terminal: 'Terminal openen met de opdracht',
        comandoAyuda: 'Of start het zelf in een terminal (de knop bindt het al aan 127.0.0.1):',
        errorProceso:
          'OmniRoute is tijdens het starten gestopt. Bekijk de laatste regels van het logboek.',
        registro: 'OmniRoute-logboek (laatste regels)',
        sinAtar:
          'Het kon niet aan het sluiten van WolfCore Dev worden gekoppeld: stop het voordat u afsluit.',
        panel: 'OmniRoute-dashboard openen',
        panelAyuda:
          'Ga in het dashboard naar ‘Endpoints’, maak een API-sleutel en kopieer die. De eerste keer wordt u gevraagd een toegangswachtwoord te maken.',
        clave: 'OmniRoute-API-sleutel',
        claveAyuda:
          'Verplicht: plak de sleutel die u in het OmniRoute-dashboard hebt gemaakt. Hij wordt, net als de andere sleutels, versleuteld op deze computer bewaard en nooit meer getoond.',
        anadirProbar: 'Toevoegen en verbinding testen',
        guardarProbar: 'Sleutel opslaan en testen',
        sigueSinResponder: 'Gecontroleerd: reageert nog steeds niet op {host}:{puerto}.',
        responde: 'Gecontroleerd: er reageert iets op {host}:{puerto}.',
        claveAuto:
          'Laat leeg om de sleutel te gebruiken die WolfCore Dev heeft gemaakt, of plak een andere uit het dashboard. Hij wordt versleuteld bewaard en nooit meer getoond.',
        claveWolf:
          'WolfCore Dev heeft het met een verplichte sleutel gestart: het maakte een eigen sleutel, bewaart die versleuteld op deze computer en stelt die zelf in bij de provider. U hoeft in het dashboard geen andere te maken.',
        ajenoSinControl:
          'Het draait buiten de controle van WolfCore; als het geen sleutel vereist, kan elk programma op uw computer het gebruiken.',
      },
      documentacion: 'Documentatie',
    },
    pestanas: {
      etiqueta: 'AI-secties',
      agentes: 'Agents',
      nube: 'Cloud',
      local: 'Lokale modellen',
    },
    nube: {
      agregarAyuda:
        'Registreert een cloud-AI-dienst met je eigen sleutel. De gidsen hierboven openen ditzelfde formulier al ingevuld; gebruik deze knop voor een dienst die er niet bij staat.',
    },
  },
  iaProyecto: {
    hostPrivado:
      'De basis-URL wijst naar een computer in uw lokale netwerk of naar een link-local adres: uw sleutel zou naar die computer worden verzonden. Bevestig dat hij van u is en vertrouwd wordt.',
    pestanas: {
      uso: 'Gebruik',
      combos: "Combo's",
      reglas: 'Regels',
    },
    reglas: {
      editarAyuda:
        'Hier kun je de rest van het bestand wijzigen. Het WolfCore Dev-blok (tussen zijn markeringen) kan niet worden bewerkt: het blijft zoals het is. De wijzigingen worden getoond en vóór het schrijven wordt een gedateerde kopie bewaard.',
      estadoExiste: (kb: string) => `Bestaat · ${kb}`,
      estadoNuevo: 'Bestaat niet: wordt aangemaakt bij het opslaan',
      guardarCambios: 'Wijzigingen opslaan',
      editorEtiqueta: 'Bestandsinhoud',
      titulo: 'AI-regels voor een project',
      proyecto: 'Project',
      archivo: 'Bestand',
      vistaPrevia: 'Voorbeeld tonen',
      cambios: 'Wijzigingen',
      acciones: {
        borrar: 'Het bestand wordt verwijderd: het bevatte alleen de WolfCore Dev-regels.',
        crear: 'Het bestand wordt met het blok aangemaakt.',
        agregar: 'Het blok wordt aan het einde toegevoegd.',
        reemplazar: 'Het bestaande blok wordt bijgewerkt.',
        quitar: 'Het blok wordt verwijderd.',
        sin_cambios: 'Er is niets te wijzigen.',
      },
      copia:
        'Voordat er wordt geschreven, wordt een kopie met datum van het huidige bestand bewaard.',
      escribir: 'In het project schrijven',
      quitar: 'Uit het project verwijderen',
      confirmarEscribir: (archivo: string) => `De regels naar ${archivo} schrijven?`,
      confirmarQuitar: (archivo: string) => `Het WolfCore Dev-blok uit ${archivo} verwijderen?`,
      hecho: (archivo: string) => `${archivo} bijgewerkt.`,
      hechoCopia: 'Er is een kopie van het vorige bestand bewaard.',
      sinProyectos: 'Er zijn nog geen projecten.',
    },
    combos: {
      salud: {
        sinDatos: 'Niet gemeten',
        sano: 'Reageert goed',
        lento: 'Traag',
        falla: 'Faalt',
        medir: 'Meten',
        ayuda:
          'Gemeten met de modellijst (er wordt niets van jou verstuurd) en met de combotests; alleen geldig in deze sessie.',
      },
      titulo: "AI-combo's",
      intro:
        'Een combo bundelt een aanbieder, een model en een agent, met reserveaanbieders voor als de hoofdaanbieder uitvalt. Hij wordt in één keer op de .env van een project toegepast. Sleutels worden niet in de combo bewaard en niet naar de .env geschreven: ze blijven in de versleutelde opslag.',
      nuevo: 'Nieuwe combo',
      vacio: "Er zijn nog geen combo's.",
      sinProveedores: 'Voeg eerst een aanbieder toe op het tabblad Cloud.',
      sinModelo: 'model van de aanbieder',
      sinAgente: 'geen agent',
      proveedorBorrado: 'Aanbieder verwijderd',
      respaldosEtiqueta: 'Reserves',
      editar: 'Bewerken',
      borrar: 'Verwijderen',
      aplicar: 'Toepassen op een project',
      probar: 'Keten testen',
      form: {
        estrategias: {
          prioridad: 'Prioriteit',
          rapida: 'Snelste',
          rotacion: 'Rotatie',
        },
        estrategia: 'Strategie',
        estrategiaAyuda:
          'Prioriteit: in de opgegeven volgorde. Snelste: begint met degene die het snelst antwoordde (gemeten met “Meten” en de tests). Rotatie: begint elke keer met een andere.',
        plazo: 'Wachten op elke aanbieder (seconden)',
        plazoAyuda:
          'Als een aanbieder blijft hangen en niet binnen die tijd antwoordt, wordt de volgende geprobeerd (3 tot 60).',
        tituloNuevo: 'Nieuwe combo',
        tituloEditar: 'Combo bewerken',
        nombre: 'Naam',
        proveedor: 'Aanbieder',
        modelo: 'Model',
        modeloAyuda: 'Leeg: het model van de aanbieder wordt gebruikt.',
        agente: 'Agent',
        respaldos: 'Reserveaanbieders',
        respaldosAyuda:
          'Ze worden op volgorde geprobeerd als de vorige uitvalt door quotum, saldo, time-out of fout. Eén poging per aanbieder.',
      },
      borrarTitulo: (nombre: string) => `De combo "${nombre}" verwijderen?`,
      borrarTexto:
        'Alleen de combo wordt verwijderd; aanbieders en hun sleutels blijven ongewijzigd.',
      aplicarDialogo: {
        quitaClave:
          'Het huidige AI-blok van de .env bevat een sleutel die met "Gebruiken in een project" is geschreven. De combo toepassen verwijdert haar uit de .env (ze blijft in de kopie met datum).',
        quitarClave: 'De sleutel uit de .env verwijderen',
        titulo: (nombre: string) => `"${nombre}" toepassen`,
        proyecto: 'Project',
        bloque: 'Blok dat naar de .env wordt geschreven',
        existeEnv: 'De .env bestaat al: er wordt een kopie met datum bewaard.',
        sinEnv: 'De .env wordt aangemaakt.',
        conflictos: (claves: string) => `De .env definieert ${claves} al met een andere waarde.`,
        reemplazar: 'Die variabelen vervangen',
        avisoClave: (proveedor: string) =>
          `Dit blok schrijft de sleutel van ${proveedor} niet. Heeft uw project die nodig, gebruik dan "Gebruiken in een project" op het tabblad Cloud; daar wordt om uw bevestiging gevraagd.`,
        escribir: 'In de .env schrijven',
        hecho: '.env bijgewerkt.',
        hechoCopia: 'Er is een kopie van de vorige .env bewaard.',
      },
      prueba: {
        titulo: 'Testbericht',
        texto:
          'Er wordt een heel kort testbericht via de keten van aanbieders verzonden en dat verbruikt tokens van uw account. Er wordt niets van uw project verzonden.',
        enviar: 'Verzenden',
        respondio: (nombre: string) => `${nombre} heeft geantwoord.`,
        respondioRespaldo: (nombre: string) => `Een reserveaanbieder heeft geantwoord: ${nombre}.`,
        fallo: 'Geen enkele aanbieder heeft geantwoord.',
        intentos: {
          ok: 'heeft geantwoord',
          limite: 'quotum op',
          sin_saldo: 'saldo op',
          plazo: 'antwoordde niet op tijd',
          sin_red: 'geen verbinding',
          error: 'serverfout',
          sin_clave: 'geen sleutel opgeslagen',
          sin_modelo: 'geen model',
          tope: 'tijdslimiet bereikt',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `nog ${t}`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `Duur ${total}: manifest ${manifiesto}, download ${descarga}, controle ${verificacion}, opslaan ${guardado}.`,
    },
    compat: {
      capacidades: {
        vision: 'Visie',
        herramientas: 'Hulpmiddelen',
        razonamiento: 'Redeneren',
        codigo: 'Code',
        embeddings: 'Embeddings',
        contextoLargo: 'Lange context',
        aviso:
          'De mogelijkheden komen uit een tabel met bekende modellen; een model dat er niet in staat, toont er geen.',
      },
      etiquetas: {
        recomendado: 'Aanbevolen',
        liviano: 'Licht',
        equilibrado: 'Gebalanceerd',
        pesado: 'Zwaar',
        dificil: 'Moeilijk op deze computer',
      },
      sugerenciaVram:
        'Voor uw computer: modellen tot ≈{b}B, die in het geheugen van de grafische kaart passen.',
      sugerenciaRam: 'Voor uw computer: modellen tot ≈{b}B, die in het werkgeheugen draaien.',
      sugerenciaPequena: 'Voor uw computer: alleen zeer kleine modellen (minder dan 1B).',
      sugerenciaDesconocida:
        'De hardware van uw computer kon niet worden gelezen, dus er is geen aanbeveling.',
      aviso: 'Dit is slechts een richtlijn: u kunt elk model downloaden.',
      comprobando: 'Uw computer wordt gecontroleerd…',
      niveles: {
        recomendado: 'Aanbevolen',
        lento: 'Kan traag zijn',
        'no-cabe': 'Past niet',
        desconocido: 'Geen gegevens',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Past ruim in het geheugen van de grafische kaart (heeft ≈{necesario} nodig van {disponible}).',
        'justo-vram':
          'Past in de grafische kaart, maar krap (heeft ≈{necesario} nodig van {disponible}).',
        'solo-ram':
          'Past niet in de grafische kaart en draait in het werkgeheugen (heeft ≈{necesario} nodig van {disponible} bruikbaar): trager.',
        'cabe-ram':
          'Past ruim in het werkgeheugen (heeft ≈{necesario} nodig van {disponible} bruikbaar).',
        'ram-justo':
          'Past in het werkgeheugen, maar krap (heeft ≈{necesario} nodig van {disponible} bruikbaar): kan traag zijn.',
        'cpu-limite':
          'Past ruim in het werkgeheugen (heeft ≈{necesario} nodig van {disponible} bruikbaar), maar zonder bruikbare videokaart rekent de CPU traag: kan traag zijn.',
        'sin-memoria':
          'Heeft ≈{necesario} geheugen nodig en uw computer beschikt over ≈{disponible}.',
        'sin-disco':
          'Er is niet genoeg vrije schijfruimte om het te downloaden ({disponible} over).',
        'tamano-desconocido':
          'De grootte van het model kon niet worden opgevraagd (geen verbinding met het register van Ollama).',
        'equipo-desconocido': 'Het geheugen van uw computer kon niet worden gelezen.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Overeenkomende modellen',
      sinCoincidencias:
        'Geen bekend model komt overeen: u kunt de exacte naam van ollama.com/library typen.',
      confirmarTexto:
        'U kunt de download op elk moment annuleren; wat al is gedownload, wordt verwijderd.',
      tamano: (t) => `Downloadgrootte: ${t}.`,
      tamanoDesconocido:
        'De grootte kon niet worden gecontroleerd (geen verbinding met het Ollama-register). Modellen zijn meestal 1 tot meer dan 40 GB.',
      libre: (l) => `Vrije ruimte op de modelschijf: ${l}.`,
      libreDesconocido: 'De vrije schijfruimte kon niet worden gemeten.',
      sinEspacio: (t, l) =>
        `Onvoldoende ruimte: het model neemt ${t} in beslag en er is slechts ${l} vrij. Maak ruimte vrij of kies een kleiner model.`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'Verbinding met GitHub controleren…',
    },
    asistente: {
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    tarjeta: {
      abrirBaseAdminer: (base: string) => `«${base}» openen in Adminer`,
      opcionPgAdmin: 'Openen in pgAdmin',
      verEnBases: 'Bekijken in Databases',
      conectarRedis: 'Verbinden met Redis',
      redisYaConectado: (url: string) => `De .env gebruikt al ${url}.`,
      redisDistintaTitulo: 'REDIS_URL heeft al een andere waarde',
      redisDistintaTexto: (url: string) =>
        `Deze wordt op dezelfde regel vervangen door ${url}. U ziet eerst het voorbeeld en er wordt een kopie van de .env bewaard.`,
      redisDistintaConfirmar: 'Wijziging bekijken',
    },
  },
  panel: {
    actividadDisco: {
      titulo: 'Schijf',
      unidad: 'Station',
      activo: 'Actief',
      ayudaActivo: 'Actieve tijd: het deel van de tijd dat het station las of schreef.',
      lectura: 'Lezen',
      escritura: 'Schrijven',
      tipo: 'Type',
      tipoAyuda:
        'Type schijf en hoe deze is aangesloten. Windows meldt de vormfactor niet (M.2 of 2,5"); een NVMe-SSD is bijna altijd M.2.',
      noDisponible: 'Schijfactiviteit is niet beschikbaar op dit systeem.',
      graficaActivo: (unidad: string, valor: string) =>
        `Grafiek van de actieve tijd van schijf ${unidad} in de laatste 5 minuten; nu ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `Grafiek van lezen en schrijven van schijf ${unidad} in de laatste 5 minuten; lezen ${lectura}, schrijven ${escritura}`,
    },
    insignias: {
      memoriaAlta: 'Hoog geheugengebruik',
    },
    discos: {
      salud: 'Schijfgezondheid',
      titulo: 'Schijfruimte',
      leyendo: 'Schijven lezen…',
      sistema: 'Systeem',
      datos: 'WolfCore-gegevens',
      ambos: 'Systeem en WolfCore-gegevens',
      libre: (unidad, libre, pct) => `${unidad} ${libre} vrij (${pct} %)`,
      poco: 'Weinig vrije ruimte',
      casiLleno: 'Bijna geen ruimte meer',
      liberar: 'Ruimte vrijmaken',
      versiones: 'Ongebruikte versies opruimen',
      temporales: 'Tijdelijke bestanden en caches van WolfCore opruimen',
      ocupaMas: 'Zien wat de meeste ruimte inneemt',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} draait al buiten WolfCore Dev (${programa}). U kunt het ongewijzigd gebruiken of sluiten, zodat WolfCore Dev het beheert.`,
      grupo: (n) => `Gevonden problemen (${n})`,
      verTodos: (n) => `Alle ${n} tonen`,
      verMenos: 'Minder tonen',
      masAcciones: 'Meer acties',
    },
    procesos: {
      resto: 'Overige diensten',
    },
  },
  captura: {
    copiarTexto: 'Tekst van de opname kopiëren (afbeelding naar tekst, op deze computer)',
    textoCopiado: (n: number) => `Tekst gekopieerd (${n} tekens)`,
    textoSinMotor: 'Afbeeldingen lezen is niet beschikbaar.',
    textoSinIdioma:
      'Installeer een taal bij Hulpmiddelen › Afbeelding naar tekst om de tekst van de opname te lezen.',
    textoVacio: 'Er is geen tekst in de opname gevonden.',
    errorTexto: 'De tekst van de opname kon niet worden gelezen.',
    grabacion: {
      errores: {
        permiso:
          'Het systeem stond opnemen niet toe. Geef toestemming voor schermopname (of microfoon) en probeer het opnieuw.',
        sin_fuente:
          'Het gekozen scherm of venster bestaat niet meer. Vernieuw de lijst en kies een ander.',
        codec: 'Deze computer kan geen WebM-video coderen.',
        escritura: 'De opname kon niet naar schijf worden geschreven. Controleer de vrije ruimte.',
        otro: 'De opname is gestopt door een fout. Wat tot dan toe was opgenomen, is zo mogelijk bewaard.',
      },
      calidades: {
        baja: 'Laag',
        media: 'Gemiddeld',
        alta: 'Hoog',
      },
      ayuda:
        'Neem het hele scherm, een venster of een gebied op in een WebM- of MP4-video. Alles gebeurt op deze computer: er wordt niets naar een dienst geüpload. Er wordt nooit iets opgenomen zonder uw bevestiging.',
      noDisponible: 'Deze computer staat schermopname nu niet toe.',
      queGrabar: 'Wat opnemen',
      pantalla: 'Volledig scherm',
      ventana: 'Eén venster',
      area: 'Eén gebied',
      actualizarLista: 'Lijst vernieuwen',
      sinPantallas: 'Er is geen scherm gevonden.',
      sinVentanas: 'Er zijn geen geopende vensters om op te nemen.',
      elegirArea: 'Gebied kiezen…',
      otraArea: 'Ander gebied kiezen…',
      areaAyuda: 'Sleep over het scherm om de rechthoek te markeren die wordt opgenomen.',
      areaElegida: (ancho, alto) => `Gekozen gebied: ${ancho}×${alto} px`,
      opciones: 'Opties',
      audioSistema: 'Systeemgeluid',
      audioSoloWindows: 'Systeemgeluid kan alleen onder Windows worden opgenomen.',
      microfono: 'Microfoon',
      microfonoDispositivo: 'Microfoonapparaat',
      microfonoPredeterminado: 'Systeemstandaard',
      buscarMicrofonos: 'Microfoons zoeken',
      microfonoAyuda:
        'Zoeken gebruikt de microfoon heel even om de namen te lezen; er wordt niets opgenomen.',
      fps: 'Frames per seconde',
      calidad: 'Kwaliteit',
      cuentaAtras: 'Aftellen van 3 seconden',
      excluirWolf: 'WolfCore verbergen in de opname',
      excluirAyuda:
        'WolfCore-vensters (en de zwevende indicator) komen niet in de video. U blijft ze wel zien.',
      atajoDetener: 'Sneltoets om te stoppen',
      pulseAtajo: 'Druk op de toetsen…',
      cambiar: 'Wijzigen',
      atajoAyuda:
        'De sneltoets is alleen geregistreerd tijdens het opnemen en wordt daarna vrijgegeven.',
      topeDuracion: 'Maximale duur',
      minutos: 'min',
      topeTamano: 'Maximale grootte',
      privacidad:
        'Alles wat op het gekozen scherm verschijnt wordt opgenomen, inclusief wachtwoorden, berichten en meldingen. Sluit wat u niet wilt tonen voordat u begint.',
      iniciar: 'Opname starten…',
      formatoNota:
        'Wordt opgeslagen als WebM (VP9 of VP8 met Opus-audio). Converteren naar MP4 vereist ffmpeg, dat nog niet in de WolfCore Dev-catalogus staat; daarom wordt niets geconverteerd of gedownload.',
      alternativaTitulo: 'Alternatief: de recorder van uw systeem',
      confirmarTitulo: 'Opname starten?',
      confirmarTexto:
        'Controleer wat er wordt opgenomen. Het begint alleen als u op “Opname starten” drukt.',
      si: 'Ja',
      no: 'Nee',
      confirmarDetener: 'Hoe te stoppen',
      confirmarDetenerValor: (atajo) => `Stopknop op de indicator of ${atajo}`,
      confirmarLimite: 'Stopt vanzelf bij',
      confirmarLimiteValor: (minutos, mb) => `${minutos} min of ${mb} MB`,
      empezar: 'Opname starten',
      cancelar: 'Annuleren',
      enCursoTitulo: 'Opname bezig',
      grabando: 'Opnemen',
      enPausa: 'Gepauzeerd',
      guardando: 'Opslaan…',
      preparando: 'Voorbereiden…',
      pausar: 'Pauzeren',
      reanudar: 'Hervatten',
      detener: 'Stoppen',
      cercaDuracion: 'De tijdslimiet nadert: de opname stopt vanzelf.',
      cercaTamano: 'De groottelimiet nadert: de opname stopt vanzelf.',
      atajoEnCurso: (atajo) => `Sneltoets om te stoppen: ${atajo}`,
      atajoOcupado: 'Een ander programma gebruikt de sneltoets; gebruik de Stopknop.',
      terminadaTitulo: 'Opname voltooid',
      recuperadaTitulo: 'Opname hersteld uit de vorige sessie',
      guardadaEn: 'Opgeslagen in',
      sinGuardar: 'Nog niet opgeslagen: staat in een tijdelijke map.',
      verVista: 'Voorbeeld openen',
      guardar: 'Opslaan als…',
      descartar: 'Weggooien',
      nueva: 'Nieuwe opname',
    },
    guiaArea: 'Sleep om het gebied te kiezen dat wordt opgenomen. Esc annuleert.',
    guiaTexto: 'Sleep om het gebied te kiezen waarvan u de tekst wilt lezen. Esc annuleert.',
    errorArea: 'Dat gebied is te klein. Kies een ander gebied.',
    realce: {
      titulo: 'Tekstaccent',
      ninguno: 'Geen',
      contorno: 'Contour',
      sombra: 'Schaduw',
    },
    barra: 'Tekengereedschap',
    herramientas: {
      recuadro: 'Kader',
      flecha: 'Pijl',
      linea: 'Lijn',
      resaltador: 'Markeerstift',
      texto: 'Tekst',
      pixelar: 'Pixeleren',
      pixelarAyuda: 'Pixeleren (niet veilig voor gevoelige gegevens: gebruik Verbergen)',
      ocultar: 'Verbergen',
      ocultarAyuda: 'Verbergen met een effen vulling (aanbevolen voor gevoelige gegevens)',
    },
    deshacer: 'Ongedaan maken',
    rehacer: 'Opnieuw',
    copiar: 'Kopiëren',
    copiarAyuda:
      'Kopiëren naar het klembord. Het Windows-klembord kan het in zijn geschiedenis bewaren of met andere apparaten synchroniseren.',
    guardar: 'Opslaan…',
    alConversor: 'Naar de afbeeldingsconverter sturen',
    cerrar: 'Annuleren (Esc)',
    nuevaSeleccion: 'Nieuwe selectie',
    color: 'Kleur',
    grosor: 'Dikte',
    formato: 'Indeling',
    cargando: 'Opname voorbereiden…',
    guiaRegion: 'Sleep om het gebied te kiezen. Esc annuleert.',
    guiaVentana: 'Kies het venster dat u wilt vastleggen. Esc annuleert.',
    sinVentanas: 'Er zijn geen vensters die kunnen worden vastgelegd.',
    textoPlaceholder: 'Typ en druk op Enter',
    copiada: 'Naar het klembord gekopieerd',
    guardada: (archivo) => `Opgeslagen in ${archivo}`,
    errorCargar: 'De opname kon niet worden geopend.',
    errorCopiar: 'De afbeelding kon niet worden gekopieerd.',
    errorGuardar: 'De afbeelding kon niet worden opgeslagen.',
    errorConversor: 'De afbeelding kon niet naar de converter worden gestuurd.',
    errorVentana: 'Dat venster kon niet worden vastgelegd.',
    dimensiones: (ancho, alto) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `Over ${segundos} s wordt het HELE scherm vastgelegd, met alles wat dan zichtbaar is (ook andere programma's).`,
      pestanas: 'Opname of vastlegging',
      pestanaCaptura: 'Schermafbeelding',
      pestanaGrabacion: 'Opname',
      ayuda:
        'Alles gebeurt op deze computer: de opname wordt niet naar een dienst geüpload en pas op schijf opgeslagen als u dat doet. Vensters van WolfCore Dev worden even verborgen zodat ze niet op de afbeelding komen.',
      region: 'Gebied',
      regionAyuda: 'Sleep over het scherm om het gebied te kiezen.',
      ventana: 'Venster',
      ventanaAyuda: 'Kies een van de geopende vensters.',
      pantalla: 'Volledig scherm',
      pantallaAyuda: 'Het scherm waar de cursor zich bevindt.',
      atajoActivo: (atajo) => `Globale sneltoets actief: ${atajo} (gebied).`,
      atajoInactivo: 'Er is geen globale sneltoets. Schakel die in bij Instellingen.',
      noDisponible: 'Schermopname is niet beschikbaar op deze computer.',
      permisoDenegado:
        'De toestemming voor schermopname ontbreekt. Schakel die voor WolfCore Dev in bij de systeeminstellingen.',
      ocupada: 'Er is al een opname bezig.',
    },
    ajustes: {
      titulo: 'Schermopname',
      descripcion:
        'Gebied, venster of volledig scherm met een snelle editor. Volledig lokaal: er wordt niets geüpload of opgeslagen totdat u dat beslist.',
      activar: 'Globale sneltoets',
      activarAyuda:
        'Standaard uit. Indien ingeschakeld wordt hij alleen geregistreerd als geen ander programma hem gebruikt, en hij wordt vrijgegeven wanneer WolfCore Dev sluit.',
      atajo: 'Combinatie',
      grabar: 'Wijzigen',
      grabando: 'Druk op de combinatie…',
      grabandoAyuda:
        'Gebruik Ctrl of Super met een andere modifier (bijvoorbeeld Ctrl+Alt+Shift) en een letter, een cijfer of een F-toets. Vermijd gangbare sneltoetsen zoals Ctrl+C.',
      formato: 'Indeling bij opslaan',
      activado: (atajo) => `Sneltoets ${atajo} ingeschakeld.`,
      desactivado: 'Sneltoets uitgeschakeld.',
      ocupado: (atajo) =>
        `De sneltoets ${atajo} wordt al door een ander programma gebruikt en er is niets gewijzigd. Probeer een andere combinatie.`,
      ocupadoInicio:
        'De opgeslagen sneltoets wordt al door een ander programma gebruikt en is niet geregistreerd. Kies een andere combinatie.',
      sinPermiso:
        'Op macOS is de toestemming voor schermopname vereist; die wordt bij de eerste opname gevraagd.',
      formatoGuardado: 'Indeling opgeslagen.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        'Aan: WolfCore Dev is verbonden met Telegram. Het maakt alleen verbinding met Telegram en opent geen poorten.',
      activoAyudaSinConexion: 'Aan, maar nog niet verbonden met Telegram.',
      vinculoTitulo: 'Gekoppelde chat',
      vinculoAyuda:
        'Slechts één privéchat kan de bot gebruiken. Stuur vanaf je Telegram-account /start naar de bot: die verschijnt hier om goed te keuren. Zolang je er geen goedkeurt, doet de bot niets.',
      esperando: 'Wachten tot iemand /start naar de bot stuurt…',
      pendientesTitulo: 'Chats die /start stuurden',
      sinUsuario: 'geen @gebruikersnaam',
      aprobar: 'Goedkeuren',
      descartar: 'Negeren',
      aprobarTitulo: 'Deze chat koppelen?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) kan de status van je services zien, ze aan- en uitzetten (met bevestiging) en vragen stellen aan Zen-Pas. Keur alleen goed als jij het bent.',
      aprobarConfirmar: 'Ja, het is mijn chat',
      vinculado: 'Gekoppeld met {nombre} ({usuario}, id {id}).',
      desvincular: 'Ontkoppelen',
      desvincularTitulo: 'Deze chat ontkoppelen?',
      desvincularTexto:
        'De bot antwoordt hem niet meer en stuurt geen meldingen meer. Daarna kun je een andere chat koppelen.',
      desvincularConfirmar: 'Ontkoppelen',
      avisosTitulo: 'Naar Telegram verstuurde meldingen',
      avisosAyuda:
        'Dezelfde als bij de bel, alleen de aangevinkte. Hooguit één per minuut van hetzelfde type en 20 per uur; de tekst bevat nooit paden of sleutels.',
      iaTitulo: 'Vragen aan Zen-Pas',
      iaAyuda:
        'Vrije tekst in de chat wordt beantwoord door Zen-Pas, met dezelfde regels en dezelfde bescherming van geheimen.',
      iaModelo: 'Model voor antwoorden',
      iaLocal: 'Lokaal model (Ollama)',
      iaNube:
        'Dit model draait in de cloud: de tekst van je vragen verlaat je computer. De bot waarschuwt je de eerste keer en wacht op je “Ja”.',
      iaNubeAceptada: 'Je hebt die waarschuwing voor dit model al geaccepteerd.',
      ignorados: 'Genegeerde berichten van andere chats: {n}',
      registroTitulo: 'Lokaal logboek',
      registroAyuda:
        'Wat de gekoppelde chat ontving en verstuurde, zonder token of sleutels. Alleen op deze computer opgeslagen.',
      registroVacio: 'Nog geen activiteit.',
      registroBorrar: 'Logboek wissen',
      sentidoRecibido: 'Ontvangen',
      sentidoEnviado: 'Verstuurd',
      sentidoSistema: 'Systeem',
      errorGuardar: 'De Telegram-wijziging kon niet worden opgeslagen',
      titulo: 'Telegram',
      descripcion:
        'Ontvang meldingen van WolfCore Dev op je telefoon en bedien je services vanuit een privéchat. Er worden geen poorten geopend: de app maakt alleen verbinding met Telegram.',
      estadoConectado: 'Verbonden',
      estadoDesconectado: 'Niet verbonden',
      estadoError: 'Fout',
      estadoSinConfigurar: 'Niet ingesteld',
      pasosTitulo: 'Je bot maken (slechts één keer)',
      paso1: '1. Zoek in Telegram naar @BotFather (met het blauwe vinkje) en stuur /newbot.',
      paso2:
        '2. Kies een naam voor de bot en daarna een gebruikersnaam die op “bot” eindigt, bijvoorbeeld mijn_wolfcore_bot.',
      paso3:
        '3. @BotFather antwoordt met een token, een regel als 123456789:AAH… Kopieer die. Wie het token heeft, bestuurt de bot: deel het niet.',
      paso4:
        '4. Plak het hieronder en klik op “Opslaan en testen”. Het wordt versleuteld op deze computer bewaard en nooit meer getoond.',
      tokenEtiqueta: 'Bot-token',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato:
        'Dit lijkt niet op een Telegram-token: cijfers, een dubbele punt en letters, zonder spaties.',
      guardarProbar: 'Opslaan en testen',
      cambiar: 'Wijzigen',
      probar: 'Testen',
      quitar: 'Token verwijderen',
      cancelar: 'Annuleren',
      tokenGuardado: 'Token opgeslagen (versleuteld)',
      botEs: 'Je bot is @{usuario}.',
      abrirBot: 'Open t.me/{usuario} in Telegram en stuur /start.',
      probarOk: 'Telegram antwoordde: de bot @{usuario} werkt.',
      quitarTitulo: 'Telegram-token verwijderen?',
      quitarTexto:
        'Het versleutelde token wordt gewist, de chat ontkoppeld en de bot werkt niet meer. Om hem opnieuw te gebruiken moet je het token opnieuw plakken.',
      quitarConfirmar: 'Token verwijderen',
      activo: 'Telegram ingeschakeld',
      activoAyuda: 'Uitgeschakeld maakt WolfCore Dev geen verbinding met Telegram.',
    },
    herramientas: {
      pathAbrirVariables: 'Omgevingsvariabelen openen',
    },
    indiceAria: 'Onderdelen van Instellingen',
    avisos: {
      tipos: {
        'salud-disco': 'Meldingen over de schijfgezondheid',
        'copia-seguridad': 'Meldingen over back-ups',
        github: githubNl.tipoAviso,
      },
    },
  },
  avisos: {
    verSaludDiscos: 'Schijfgezondheid bekijken',
    hacerRespaldo: 'Nu een back-up maken',
  },
  herramientas: {
    diff: {
      vacio: 'Typ of laad tekst om te vergelijken.',
    },
    analizadorUrl: {
      copiarConClave: 'Kopiëren (met wachtwoord)',
      copiarSinClave: 'Kopiëren zonder wachtwoord',
      avisoSinTls:
        'Er wordt een onversleuteld schema gebruikt (http, ws of ftp): wat over het netwerk gaat, kan worden gelezen en gewijzigd.',
      avisoCredenciales:
        'De URL bevat een gebruikersnaam of wachtwoord. Deel hem niet en laat hem niet zichtbaar achter: iedereen die hem ziet, kan ze gebruiken.',
      avisoHomografo:
        'De naam mengt alfabetten of gebruikt letters die Latijnse nabootsen ({etiquetas}): het kan een homograaf zijn die een andere site nabootst.',
      avisoRastreo: 'Dit lijkt een trackinglink: {claves}.',
      avisoEsquema: 'Er was geen schema: https:// is aangenomen.',
      quitarRastreo: 'Tracking verwijderen',
      resultado: 'Resulterende URL',
      componente: 'Een onderdeel coderen of decoderen',
      componenteAyuda:
        'Handig voor een parameterwaarde of padsegment (procentcodering: spatie = %20).',
      codificar: 'Coderen',
      decodificar: 'Decoderen',
      decodificarMal: 'Geen geldige %-reeks: decoderen is niet mogelijk.',
      ayuda:
        'Plak een URL om hem in delen te zien, de parameters te bewerken en tracking of verdachte links te herkennen. Alles gebeurt op deze computer: er wordt geen netwerkverzoek verstuurd.',
      entrada: 'Te analyseren URL',
      limpiar: 'Wissen',
      invalida: 'Dit ziet er niet uit als een geldige URL.',
      larga: 'De URL is te lang (maximaal {maximo} tekens).',
      esquema: 'Schema',
      usuario: 'Gebruiker',
      clave: 'Wachtwoord',
      host: 'Host',
      hostUnicode: 'In Unicode',
      puerto: 'Poort',
      puertoDefecto: '{puerto} (standaard van het schema)',
      ninguno: '(geen)',
      ruta: 'Pad',
      segmentos: 'Segmenten (gedecodeerd)',
      fragmento: 'Fragment',
      parametros: 'Queryparameters',
      colClave: 'Sleutel',
      colValor: 'Waarde',
      anadir: 'Parameter toevoegen',
      quitar: 'Parameter {clave} verwijderen',
    },
    areaJuego: {
      abrirArchivo: 'Bestand openen…',
      guardarArchivo: 'Opslaan als…',
      guardado: 'Opgeslagen in {archivo}.',
      salida: 'Standaarduitvoer',
      salidaError: 'Foutuitvoer',
      sinSalida: '(leeg)',
      truncada: 'Ingekort tot {tope}: er is meer uitvoer dan getoond.',
      codigoSalida: 'Afsluitcode',
      tiempo: 'Duur',
      finPlazo: 'Gestopt na overschrijding van de limiet van {segundos} s.',
      finDetenido: 'Gestopt voordat het klaar was.',
      senal: 'Beëindigd door signaal {senal}.',
      vacio: 'Schrijf code om uit te voeren.',
      editorAria: 'Code van het fragment',
      ayuda:
        'Schrijf een fragment, kies de taal en klik op Uitvoeren. Handig om te oefenen en je kennis te testen zonder een project aan te maken.',
      aviso:
        'De code draait op UW computer met uw rechten: hij kan uw bestanden lezen, wijzigen of verwijderen en het netwerk gebruiken. Het is geen geïsoleerde omgeving (geen sandbox). Voer alleen code uit die u begrijpt.',
      nota: 'Elke uitvoering gebruikt een eigen tijdelijke map die na afloop wordt verwijderd, een minimale omgeving (zonder variabelen of sleutels van WolfCore Dev) en er draait telkens maar één fragment.',
      lenguaje: 'Taal',
      version: 'Versie',
      predeterminada: '{version} (standaard)',
      sinRuntime: 'Er is geen versie van {lenguaje} geïnstalleerd.',
      irVersiones: 'Naar Versies',
      ejecutar: 'Uitvoeren',
      ejecutando: 'Bezig met uitvoeren…',
      detener: 'Stoppen',
      atajo: 'Ctrl+Enter om uit te voeren',
      plazo: 'Tijdslimiet (seconden)',
      entrada: 'Standaardinvoer (optioneel)',
      entradaAyuda: 'Tekst die het programma via de standaardinvoer ontvangt.',
      ejemplo: 'Voorbeeld',
      ejemploHola: 'Hallo wereld',
      ejemploBucle: 'Lus',
      ejemploFuncion: 'Functie',
      modos: 'Modus van de speeltuin',
      modoEditor: 'Editor',
      modoRetos: 'Uitdagingen',
      retos: {
        titulo: 'Leeruitdagingen',
        intro:
          'Korte vragen om te oefenen: kies het antwoord en lees de uitleg. Er wordt niets uitgevoerd en geen internet gebruikt.',
        lenguaje: 'Taal',
        nivel: 'Niveau',
        niveles: {
          todos: 'Alle',
          facil: 'Makkelijk',
          medio: 'Gemiddeld',
          dificil: 'Moeilijk',
        },
        tipos: {
          imprime: 'Wat wordt er afgedrukt?',
          completa: 'Vul het gat in (___)',
          error: 'In welke regel zit de fout?',
          orden: 'Kies de juiste opdracht',
        },
        puntos: 'Punten',
        racha: 'Reeks',
        aciertos: 'Goed',
        record: 'Record',
        recordValor: (puntos, racha) => `${puntos} ptn · reeks ${racha}`,
        progreso: (n, total) => `Uitdaging ${n} van ${total}`,
        tabla: (nombre) => `Tabel ${nombre}`,
        debeImprimir: 'Moet afdrukken:',
        linea: (numero) => `Regel ${numero}`,
        sinFilas: '(geen rijen)',
        correcto: (puntos) => `Goed! +${puntos} punten`,
        incorrecto: (respuesta) => `Dat is het niet. Het juiste antwoord is: ${respuesta}`,
        siguiente: 'Volgende uitdaging',
        terminado: (n, total, puntos) => `Ronde klaar: ${n} van ${total} goed en ${puntos} punten.`,
        otraVez: 'Nog eens spelen',
        nota: 'Het record wordt alleen op deze computer bewaard. De uitleg is in het Spaans en het Engels.',
      },
    },
    vozATexto: {
      ayuda:
        'Transcribeer een audiobestand of uw eigen stem met whisper.cpp. Alles gebeurt op deze computer: audio en tekst verlaten hem nooit.',
      avisoTiempo:
        'Zonder compatibele videokaart gebruikt de transcriptie de processor en kan het meerdere keren de lengte van de audio duren, vooral met het kleine model. Het minimale model is veel sneller, maar maakt meer fouten.',
      fuente: 'Te transcriberen audio',
      zona: 'Sleep of kies een audiobestand',
      formatos:
        'Ondersteunde formaten: {formatos}. M4A, AAC en video moeten eerst worden geconverteerd: deze versie bevat geen audioconverter.',
      elegir: 'Audio kiezen…',
      cambiar: 'Wijzigen…',
      indicador: '● OPNAME: de microfoon staat aan',
      grabacionLista: 'Opname klaar ({t}). Druk op “Transcriberen”.',
      sinMicrofono:
        'De microfoon kon niet worden gebruikt. Controleer of Windows toegang toestaat in Instellingen › Privacy › Microfoon en of er een is aangesloten.',
      muyCorta: 'De opname is te kort: houd de knop ingedrukt terwijl u praat.',
      modelo: 'Model',
      idioma: 'Taal van de audio',
      automatico: 'Automatisch detecteren',
      sinMotor: 'Installeer eerst het programma en minstens één model om te transcriberen.',
      transcribir: 'Transcriberen',
      transcribiendo: 'Transcriberen…',
      resultado: 'Getranscribeerde tekst (u kunt hem corrigeren)',
      vacio: 'Er is geen spraak in de audio gedetecteerd.',
      info: 'Duurde {segundos} s',
      detectado: 'Gedetecteerde taal: {idioma}',
      copiar: 'Kopiëren',
      copiado: 'Tekst gekopieerd.',
      guardarTxt: 'Opslaan als .txt…',
      guardarSrt: 'Ondertitels .srt opslaan…',
      guardado: 'Opgeslagen in {ruta}.',
      motorTitulo: 'whisper.cpp-programma',
      motorBloqueado:
        'Dit programma heeft geen verifieerbare officiële controlesom en wordt daarom niet geïnstalleerd.',
      modelosTitulo: 'Modellen: installeer er minstens één',
      modelosAyuda:
        'Het minimale model is het snelst en maakt de meeste fouten; het kleine is nauwkeuriger, maar groter en langzamer. Elk model wordt alleen op uw verzoek gedownload.',
      primeroPrograma: 'Installeer eerst het programma whisper.cpp om de modellen te gebruiken.',
      descripciones: {
        tiny: 'Minimaal: de snelste, voor korte notities en bescheiden computers.',
        base: 'Basis: balans tussen snelheid en nauwkeurigheid voor dagelijks gebruik.',
        small: 'Klein: nauwkeuriger, voor lange dictaten en meerdere talen.',
        'medium-q5_0': 'Gemiddeld: zeer nauwkeurig met minder geheugen (gecomprimeerd).',
        'large-v3-turbo-q5_0':
          'Turbo gecomprimeerd: bijna de nauwkeurigheid van een groot model; voor computers met 16 GB RAM of meer.',
        'large-v3-turbo':
          'Turbo volledig: de hoogste nauwkeurigheid; zwaar en vraagt meer geheugen.',
      },
      niveles: {
        rapido: 'Snel',
        equilibrado: 'Evenwichtig',
        preciso: 'Nauwkeurig',
        muyPreciso: 'Zeer nauwkeurig',
      },
      recomendado: 'Aanbevolen voor deze computer',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Minimaal (tiny)',
        base: 'Basis (base)',
        small: 'Klein (small)',
      },
      empezarGrabar: 'Klik om op te nemen',
      detenerGrabar: 'Stoppen',
      tope: 'maximaal {m} min; Esc stopt ook',
      privacidad:
        'De microfoon wordt alleen gebruikt vanaf het klikken op „Klik om op te nemen” tot het klikken op „Stoppen” (of Esc). De opname blijft in het geheugen van het venster: ze wordt niet opgeslagen en verlaat de computer niet.',
    },
    textoAVoz: {
      ayuda:
        'Zet tekst om in spraak met neurale stemmen (Kokoro en Piper, uitgevoerd door sherpa-onnx). Alles gebeurt op deze computer: de tekst gaat nergens heen.',
      voz: 'Stem',
      sinVoz: 'Installeer hieronder een stem om te beginnen.',
      texto: 'Tekst',
      placeholder: 'Typ of plak de tekst die u wilt horen…',
      contador: '{n} van {max} tekens',
      velocidad: 'Snelheid: {v}×',
      escuchar: 'Beluisteren',
      generando: 'Genereren…',
      detener: 'Stoppen',
      guardarWav: 'Opslaan als .wav…',
      guardado: 'Opgeslagen in {ruta}.',
      duracion: 'Audio van {segundos} s',
      noSuena: 'De audio kon in dit venster niet worden afgespeeld.',
      motorTitulo: 'Stemprogramma (sherpa-onnx)',
      vocesTitulo: 'Stemmen: installeer er minstens één',
      vocesAyuda:
        'Kokoro klinkt natuurlijker; Piper-stemmen zijn lichter. Elke stem wordt alleen gedownload als u daarom vraagt.',
      calidad: 'Kwaliteit: {q}',
      probar: 'Stem proberen',
      primeroPrograma:
        'Installeer eerst het stemprogramma (sherpa-onnx) om de stemmen te kunnen gebruiken.',
      calidades: {
        x_low: 'zeer laag',
        low: 'laag',
        medium: 'gemiddeld',
        high: 'hoog',
      },
    },
    imagenATexto: {
      capturar: 'Een deel van het scherm vastleggen',
      capturaPermiso: 'Toestemming om het scherm vast te leggen ontbreekt.',
      capturaOcupada: 'Er is al een schermopname geopend.',
      capturaNoDisponible: 'De schermopname kon niet worden geopend.',
      modo: 'Wat staat er in de afbeelding',
      modos: {
        texto: 'Tekst',
        codigo: 'Code of serienummer',
        tabla: 'Tabel of kolommen',
        linea: 'Eén regel',
      },
      modosAyuda: {
        texto: "Alinea's, documenten en schermafbeeldingen.",
        codigo:
          'Productsleutels, serienummers en codes: zonder woordenboek en alleen met de toegestane tekens.',
        tabla: 'Houdt de kolommen uitgelijnd met spaties.',
        linea: 'Eén regel tekst, zoals een titel of een veld.',
      },
      listaBlanca: 'Toegestane tekens',
      listaBlancaAyuda:
        'Bereiken zoals A-Z of 0-9 en losse tekens; een streepje aan het eind is een streepje.',
      patron: 'Wat er verwacht wordt',
      patrones: {
        alfanumerico: 'Letters en cijfers',
        digitos: 'Alleen cijfers',
        letras: 'Alleen letters',
      },
      corregir: 'Typische verwisselingen corrigeren (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'typische verwisselingen gecorrigeerd',
      preprocesar: 'Afbeelding verbeteren vóór het lezen',
      preprocesarAyuda:
        'Vergroot kleine tekst, zet de afbeelding recht, verwijdert ruis en zet lichte tekst op een donkere achtergrond om.',
      verProcesada: 'Bewerkte afbeelding tonen',
      ocultarProcesada: 'Bewerkte afbeelding verbergen',
      preparando: 'Afbeelding voorbereiden…',
      procesado: {
        escala: 'vergroot ×{n}',
        sinEscala: 'oorspronkelijke grootte',
        invertida: 'kleuren omgekeerd',
        girada: '{grados}° rechtgezet',
        sinRuido: 'zonder ruis',
        noDisponible:
          'Deze afbeelding kan niet worden verbeterd (te groot): ze wordt gelezen zoals ze is.',
      },
      codigos: 'Ook QR-codes en barcodes lezen',
      copiarAuto: 'Tekst na afloop naar het klembord kopiëren',
      copiadoAuto: 'Tekst gelezen en naar het klembord gekopieerd.',
      dudosas: 'Twijfelachtige woorden markeren ({n})',
      resaltar: 'Tekst met twijfelachtige woorden gemarkeerd',
      confianzaPalabra: 'Betrouwbaarheid: {confianza}%',
      codigosTitulo: 'Gelezen codes',
      enlacesTitulo: 'Gevonden links en contactgegevens',
      tipos: {
        url: 'Link',
        correo: 'E-mail',
        telefono: 'Telefoon',
      },
      abrir: 'Openen',
      historial: 'Laatste lezingen',
      historialAyuda:
        'Alleen in het geheugen van deze sessie: er wordt niets op schijf opgeslagen en alles wordt gewist bij het sluiten van de app.',
      borrarHistorial: 'Geschiedenis wissen',
      restaurar: 'Bekijken en kopiëren',
      atajo: 'Globale sneltoets ‘vastleggen en lezen’',
      atajoAyuda:
        'Met {atajo} kiest u vanuit elk programma een deel van het scherm en wordt de tekst hier gelezen. Wordt alleen geregistreerd als u het inschakelt.',
      atajoOcupado: 'Een ander programma gebruikt {atajo} al: niet ingeschakeld.',
      atajoActivado: 'Sneltoets ingeschakeld.',
      atajoDesactivado: 'Sneltoets uitgeschakeld.',
      ayuda:
        'Lees de tekst in een afbeelding of schermafbeelding met Tesseract. Alles gebeurt op deze computer: de afbeelding verlaat hem nooit.',
      zona: 'Sleep, kies of plak een afbeelding (Ctrl+V)',
      elegir: 'Afbeelding kiezen…',
      cambiar: 'Wijzigen…',
      pegar: 'Plakken van klembord',
      sinImagenPortapapeles: 'Er staat geen afbeelding op het klembord.',
      nombrePegada: 'Geplakte afbeelding',
      nombreCaptura: 'Schermafbeelding',
      idiomas: 'Talen van de tekst (maximaal drie)',
      sinIdiomas: 'Installeer minstens één taal (hierboven bij „Taalgegevens“) om te kunnen lezen.',
      leer: 'Tekst lezen',
      leyendo: 'Lezen…',
      cancelar: 'Annuleren',
      consejo:
        'Scherpe, rechte tekst met goed contrast leest het best; scheve of onscherpe foto’s mislukken vaker.',
      resultado: 'Gelezen tekst (u kunt hem corrigeren)',
      vacio: 'Er is geen tekst in de afbeelding gevonden.',
      info: 'Gemiddelde zekerheid: {confianza}% · {segundos} s',
      copiar: 'Kopiëren',
      copiado: 'Tekst gekopieerd.',
      guardar: 'Opslaan als .txt…',
      guardado: 'Opgeslagen in {ruta}.',
      datosTitulo: 'Taalgegevens (installeer er minstens één)',
      datosAyuda:
        'Elke taal is een kleine, optionele download, gecontroleerd met de controlesom die de officiële bron publiceert. Zonder uw verzoek wordt niets gedownload.',
    },
    motoresLocales: {
      instalar: 'Installeren',
      quitar: 'Verwijderen',
      instalado: 'Geïnstalleerd',
      instaladoVersion: 'Geïnstalleerd (versie {version})',
      bloqueado: 'Geblokkeerd: geen officiële controlesom',
      preparando: 'Voorbereiden…',
      descargando: 'Downloaden en controleren… {pct}%',
      cancelar: 'Download annuleren',
      confirmarTitulo: '{nombre} downloaden',
      confirmarTexto:
        'Er wordt {tam} van de officiële bron gedownload en vóór de installatie met de controlesom gecontroleerd. Dit is optioneel: er wordt niets anders gedownload en niets van wat u daarna doet verlaat uw computer.',
      confirmarSi: 'Downloaden',
      quitarTitulo: '{nombre} verwijderen',
      quitarTexto:
        'Het wordt van deze computer verwijderd. U kunt het wanneer u wilt opnieuw installeren.',
      quitarSi: 'Verwijderen',
      listo: '{nombre} geïnstalleerd.',
      quitado: '{nombre} verwijderd.',
    },
    promptWsl: {
      titulo: 'In WSL (Linux binnen Windows)',
      intro: p12Nl.wsl.intro,
      sinWsl:
        'WSL is nog niet klaar op deze computer: bereid het eerst voor met het hulpprogramma “WSL”.',
      sinDistros: 'WSL heeft nog geen geïnstalleerde distributie.',
      distro: 'Distributie',
      programa: 'Programma',
      usuario: 'Linux-gebruiker',
      porDefecto: 'standaard',
      necesarios: 'Vereiste programma’s',
      hay: 'Aanwezig',
      falta: 'Ontbreekt',
      faltan: (l: string) =>
        `Ontbreekt in de distributie: ${l}. Installeer ze in een WSL-terminal (ze vragen om uw Linux-wachtwoord) en kom hier terug:`,
      instalado: (n: string) => `${n} is geïnstalleerd voor deze gebruiker.`,
      noInstalado: (n: string) => `${n} is niet geïnstalleerd voor deze gebruiker.`,
      comandoOficial: 'Officiële opdracht die in de distributie wordt uitgevoerd:',
      aplicar: 'Toepassen in WSL',
      confirmarTitulo: (n: string, d: string) => `${n} installeren in ${d}`,
      confirmarTexto:
        'Het hierboven getoonde officiële installatieprogramma wordt zonder beheerdersrechten in de distributie uitgevoerd. Het downloadt het programma van GitHub en bewaart, als er al een shellconfiguratiebestand is, zelf een kopie voordat het een nieuw maakt. Dit kan een paar minuten duren.',
      confirmarSi: 'Ja, installeren',
      instalando: 'Installeren… (dit kan een paar minuten duren)',
      instaladoOk: 'Geïnstalleerd. U kunt nu een thema kiezen.',
      yaEstaba: 'Het was al geïnstalleerd.',
      temas: 'Thema',
      sinTemas: 'Thema’s verschijnen zodra het programma is geïnstalleerd.',
      temaAyuda:
        'Sommige thema’s (bijvoorbeeld agnoster) hebben een Nerd Font in de terminal nodig.',
      elegirTema: 'Kies een thema',
      temaEnUso: (n: string) => `Thema in gebruik: ${n}`,
      quitar: 'Thema verwijderen',
      abrirTerminal: 'Nieuwe terminal openen in deze distributie',
      sinUsuarios: 'Er is geen gebruiker gevonden in /home van deze distributie.',
    },
    fuenteTerm: {
      titulo: 'Het lettertype in uw terminals gebruiken',
      ayuda:
        'Terminals wisselen niet vanzelf van lettertype. Hier stelt u het in voor Windows Terminal en VS Code door één sleutel van hun instellingen te wijzigen; verder wordt niets aangeraakt.',
      fuente: 'Te gebruiken lettertype',
      sinFuentes: 'Installeer eerst een Nerd Font uit de lijst hierboven.',
      sinArchivo:
        'De instellingen zijn niet gevonden (het programma is niet geïnstalleerd of nooit geopend).',
      noEditable:
        'Dat bestand kan niet veilig worden bewerkt (een kapotte komma of accolade?). Er wordt niets geschreven: controleer het handmatig.',
      actual: (f: string) => `Huidig lettertype: ${f}`,
      sinFuente: 'Geen lettertype ingesteld',
      usar: (n: string) => `Gebruiken in ${n}`,
      propias: (n: number) =>
        `Profielen met een eigen lettertype: ${n}. Die nemen de wijziging niet over.`,
      yaUsa: 'Gebruikt dit lettertype al.',
      notaVsCode:
        'In VS Code komt het nieuwe lettertype vooraan en blijven de oude als reserve staan.',
    },
    temasOmp: {
      titulo: 'Thema',
      ayuda:
        'Kies een officieel Oh My Posh-thema. Het voorbeeld is bij benadering: de echte pictogrammen tekent uw Nerd Font.',
      buscar: 'Thema zoeken',
      porOmision: 'Standaardthema',
      enUso: (n: string) => `Thema in gebruik in dit profiel: ${n}`,
      elegido: (n: string) => `Gekozen thema: ${n}`,
      sinResultados: 'Geen thema komt overeen.',
      faltan:
        'De officiële thema’s zijn nog niet gedownload (ongeveer 150 KB uit dezelfde officiële release, met gecontroleerde controlesom).',
      descargar: 'Thema’s downloaden',
      descargando: 'Downloaden…',
      alterados:
        'De gedownloade thema’s zijn gewijzigd sinds het downloaden en worden daarom niet gebruikt. Download ze opnieuw.',
      descargados: 'Thema’s gedownload.',
      siguiente:
        'Druk na het kiezen van een thema op “Voorbeeld van het profiel” om precies te zien wat er wordt geschreven.',
      lista: 'Beschikbare thema’s',
      aproximada: 'Benaderde weergave',
      sinPrograma: 'Installeer eerst Oh My Posh om een thema te kiezen.',
    },
    archivoAjeno: {
      vistaPrevia: 'Voorbeeld van de wijziging',
      leyenda:
        'Regels met − worden verwijderd en regels met + worden toegevoegd; al het andere blijft hetzelfde.',
      sinCambios: 'Het is al zo: er valt niets te wijzigen.',
      escribir: 'Wijziging schrijven',
      deshacer: 'Ongedaan maken',
      deshacerAviso: (c: string) =>
        `Het HELE bestand gaat terug naar de laatste kopie (${c}): latere wijzigingen worden ook teruggedraaid, zoals het voorbeeld toont.`,
      volverCopia: 'Terug naar de kopie',
      hecho: 'Klaar.',
      hechoCopia: (c: string) => `Klaar. Back-upkopie: ${c}`,
      hechoDeshacer: 'Klaar: het bestand is teruggezet naar de laatste kopie.',
      nuevaTerminal:
        'Open een nieuwe terminal om de wijziging te zien: terminals die al open zijn nemen die niet over.',
      abrirNueva: 'Nieuwe terminal openen',
      archivo: 'Bestand',
      diffEtiqueta: 'Verschillen in het bestand',
    },
    descomprimir: {
      estados: {
        enlace: 'wordt niet gemaakt (koppeling)',
        especial: 'wordt niet gemaakt (speciaal)',
        cifrada: 'met wachtwoord',
        metodo: 'niet-ondersteunde methode',
        ruta: 'gevaarlijk pad',
        duplicada: 'herhaalde naam',
      },
      bloqueos: {
        ruta: 'Het archief bevat gevaarlijke paden (absoluut, met „..”, netwerkpaden, gereserveerde Windows-namen of „:”-streams). Het is gemanipuleerd: er wordt niets uitgepakt.',
        duplicada:
          'Er zijn herhaalde namen (hoofdletterongevoelig): een truc om bestanden te overschrijven bij het uitpakken. Er wordt niets uitgepakt.',
        cifrada:
          'Het bevat met wachtwoord beveiligde bestanden die dit hulpmiddel niet kan openen.',
        metodo: 'Het gebruikt een compressiemethode die dit hulpmiddel niet ondersteunt.',
        entradas: 'Het heeft meer items dan de ingestelde limiet (Geavanceerd).',
        bytes: 'Uitgepakt zou het zwaarder zijn dan de ingestelde limiet (Geavanceerd).',
        proporcion:
          'De verhouding uitgepakt/gecomprimeerd is verdacht: het lijkt een compressiebom.',
      },
      ayuda:
        'Kies een gecomprimeerd bestand (ZIP, 7z, RAR, tar.gz, tar.bz2 of tar.xz) of sleep het hierheen. Vóór het uitpakken ziet u alle inhoud met groottes. Er wordt niets buiten de doelmap geschreven en niets overschreven zonder uw bevestiging.',
      zona: 'Sleep het gecomprimeerde bestand hierheen',
      elegir: 'Bestand kiezen…',
      cambiar: 'Wijzigen…',
      destino: 'Doel',
      destinoNueva: 'Nieuwe map naast het bestand: {nombre}',
      elegirCarpeta: 'Andere map kiezen…',
      usarNueva: 'Nieuwe map gebruiken',
      contenido: 'Inhoud',
      resumen: '{archivos} bestanden en {carpetas} mappen',
      omitidos: 'Symbolische koppelingen of speciale bestanden die niet worden aangemaakt: {n}.',
      colNombre: 'Naam',
      colTam: 'Grootte',
      mas: 'En nog {n} die niet worden getoond.',
      pisaTitulo: '{n} bestanden zouden worden overschreven',
      pisaTexto:
        'Deze bestanden bestaan al in de doelmap en het gecomprimeerde bestand bevat andere met dezelfde naam.',
      pisaConfirmar: 'Ja, die {n} bestanden overschrijven',
      avanzado: 'Geavanceerd: veiligheidslimieten',
      limitesAyuda:
        'Ze beschermen tegen compressiebommen: een klein bestand dat na het openen gigabytes inneemt. Verhoog de waarden alleen als u het bestand vertrouwt.',
      limiteMb: 'Maximale totale grootte (MB)',
      limiteEntradas: 'Maximaal aantal items',
      limiteProporcion: 'Maximale verhouding (uitgepakt / gecomprimeerd)',
      extraer: 'Uitpakken',
      extrayendo: 'Uitpakken…',
      cancelar: 'Annuleren',
      progreso: '{hechos} van {total} bestanden · {bytes}',
      listo: 'Uitgepakt naar {ruta}: {archivos} bestanden ({bytes}).',
      cancelado:
        'Geannuleerd. Wat al was uitgepakt staat in {ruta} ({archivos} bestanden, {bytes}).',
      formatos:
        'ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 en tar.xz kunnen worden geopend. ZIP leest de app zelf; de rest wordt gelezen door het programma “tar” dat bij Windows zit (oudere Windows 10-versies lezen 7z of RAR mogelijk niet: dan wordt u gewaarschuwd).',
      contrasena:
        'Bestanden met een wachtwoord kunnen hier niet worden geopend. Verwijder het wachtwoord met het programma dat ze heeft gemaakt.',
    },
    registroPasos: {
      titulo: 'Wat is uitgevoerd',
      ok: 'Gelukt',
      fallo: 'Mislukt',
      noEjecutado: 'Niet uitgevoerd',
      desconocido: 'Onbekend',
    },
    promptTerminal: {
      intro:
        'Een “prompt” is de regel waarin u uw opdrachten typt. Met Oh My Posh, Oh My Zsh of Oh My Bash verschijnt die met kleuren, pictogrammen en Git-gegevens. Kies uw systeem en volg de stappen: de opdrachten zijn de officiële en u plakt ze in uw eigen terminal. In Windows kunt u het ook vanuit WolfCore Dev doen, met voorbeeld en bevestiging.',
      sistema: 'Uw systeem',
      detectar: 'Mijn systeem detecteren',
      detectarAyuda:
        'Kiest automatisch het besturingssysteem van deze computer, dat u nu gebruikt.',
      detectado: (n) => `Gedetecteerd systeem: ${n}`,
      esteEquipo: 'Deze computer',
      notaWsl:
        'Gebruikt u WSL, kies dan “Linux” en volg de stappen binnen uw distributie (bijvoorbeeld Ubuntu).',
      shell: 'Uw shell',
      shellAyuda:
        'Weet u niet welke u gebruikt? Voer “echo $SHELL” uit in uw terminal: het antwoord eindigt op zsh of bash.',
      hacerloAqui: 'Doen vanuit WolfCore Dev',
      hacerloMano: 'Stap voor stap met opdrachten',
      requisitosTitulo: '1. Controleer wat nodig is',
      reqWin:
        'U hebt winget nodig, dat bij een bijgewerkte Windows 10 en 11 zit. Controleer het met:',
      reqMac:
        'U hebt Zsh en Git nodig. Op macOS zijn die al aanwezig (Git komt met de Xcode-opdrachtregeltools). Controleer met:',
      reqZshLinux:
        'U hebt Zsh, Git, curl en unzip nodig. Installeer ze met de regel voor uw distributie (apt: Debian en Ubuntu; dnf: Fedora):',
      reqBash:
        'U hebt Bash 4 of nieuwer, Git, curl en unzip nodig. Controleer de versie en installeer wat ontbreekt met de regel voor uw distributie (apt: Debian en Ubuntu; dnf: Fedora):',
      instalarTitulo: '2. Installeer het',
      instWin: 'Installeer Oh My Posh met winget, het officiële installatieprogramma van Windows:',
      instZsh:
        'Voer het officiële installatieprogramma van Oh My Zsh uit. Het downloadt en voert een script van het project uit en bewaart een kopie van uw huidige .zshrc. Wilt u het eerst nakijken, lees het dan op de officiële pagina.',
      instBash:
        'Voer het officiële installatieprogramma van Oh My Bash uit. Het downloadt en voert een script van het project uit en bewaart een kopie van uw huidige .bashrc. Wilt u het eerst nakijken, lees het dan op de officiële pagina.',
      fuenteTitulo: '3. Installeer een Nerd Font',
      fuenteTexto:
        'De pictogrammen van de prompt hebben een Nerd Font nodig, bijvoorbeeld Meslo. Zonder zie u vakjes in plaats van pictogrammen. Kies het lettertype na de installatie in de instellingen van uw terminal.',
      fuenteWin: 'Op Windows, als Oh My Posh al is geïnstalleerd (zonder beheerder):',
      fuenteMac: 'Op macOS, met Homebrew:',
      fuenteLinux:
        'Op Linux downloadt u Meslo van het Nerd Fonts-project, installeert het alleen voor uw gebruiker en ververst de lettertypecache:',
      activarTitulo: '4. Activeer het en kies een thema',
      actWin:
        'Open uw PowerShell-profiel, voeg deze regel onderaan toe, sla op en open een nieuwe terminal:',
      actZsh:
        'Open “~/.zshrc”, wijzig de regel ZSH_THEME in het gewenste thema (de thema’s staan op de officiële pagina) en open een nieuwe terminal:',
      actBash:
        'Open “~/.bashrc”, wijzig de regel OSH_THEME in het gewenste thema (de thema’s staan op de officiële pagina) en open een nieuwe terminal:',
      volverTitulo: '5. Zo gaat u terug',
      volWin:
        'Verwijder de oh-my-posh-regel uit uw profiel (of gebruik “Blok verwijderen” in het paneel hierboven) en verwijder het programma als u wilt:',
      volZsh:
        'Deze opdracht verwijdert Oh My Zsh en herstelt uw vorige .zshrc. Open daarna een nieuwe terminal:',
      volBash:
        'Deze opdracht verwijdert Oh My Bash en herstelt uw vorige .bashrc. Open daarna een nieuwe terminal:',
      volShell:
        'Als het installatieprogramma uw shell op Zsh heeft gezet en u terug wilt naar Bash:',
      oficial: 'Officiële websites',
      aviso:
        'De opdrachten uit de gids draaien in uw terminal, niet in WolfCore Dev: lees ze voordat u ze plakt, want sommige downloaden en voeren een script van het officiële project uit. De knoppen van WolfCore Dev (alleen Windows) schrijven altijd met voorbeeld en uw bevestiging.',
      pasoFuente: '1. Lettertype (Nerd Font)',
      pasoTema: '2. Oh My Posh-thema',
      pasoApariencia: '3. Uiterlijk van Windows Terminal',
    },
    contrasenas: {
      pestanaGenerar: 'Genereren',
    },
    fuentesNerd: {
      titulo: 'Een Nerd Font kiezen',
      ayuda:
        'Het wordt gedownload van de officiële Nerd Fonts-release, de SHA-256-vingerafdruk wordt gecontroleerd en het wordt alleen voor uw gebruiker geïnstalleerd (zonder beheerder). Kies het daarna in de instellingen van uw terminal of editor.',
      vistaPrevia: 'Voorbeeld',
      sinVistaPrevia:
        'Het echte voorbeeld verschijnt na installatie; tot dan wordt het lettertype met vaste breedte van het systeem gebruikt.',
      instalada: 'Geïnstalleerd',
      delSistema: 'Systeembreed geïnstalleerd',
      noInstalada: 'Niet geïnstalleerd',
      instalar: 'Installeren',
      instalando: 'Downloaden en installeren…',
      quitar: 'Verwijderen',
      quitarTitulo: (nombre: string) => `${nombre} verwijderen?`,
      quitarTexto:
        'Alleen de kopie van uw gebruiker wordt verwijderd (de registerwaarde en uw lettertypemap). Er wordt niets in het systeem aangeraakt. Gebruikt een terminal het lettertype, dan ziet u de wijziging na herstarten.',
      instaladaOk: (nombre: string) =>
        `${nombre} geïnstalleerd. Kies het in de instellingen van uw terminal.`,
      quitadaOk: (nombre: string) => `${nombre} verwijderd.`,
      soloUsuario: 'Systeembrede lettertypen kunnen hier niet worden verwijderd.',
      buscar: 'Lettertype zoeken…',
      filtro: 'Welke lettertypen tonen',
      todas: (n) => `Alle (${n})`,
      soloInstaladas: 'Geïnstalleerd',
      sinResultados: 'Geen lettertype past bij de zoekopdracht.',
      peso: 'Elk lettertype toont de grootte van de download.',
      quitarVariantes:
        'Bij dit lettertype worden ook de voor uw gebruiker geïnstalleerde varianten Mono en Propo verwijderd.',
    },
    wsl: {
      comprobando: 'Controleren…',
      noSePudoComprobar: 'Controle mislukt',
      rebHora: 'Verwachte herstarttijd:',
      dlgComando: 'Opdracht die wordt uitgevoerd:',
      comprobar: 'Opnieuw controleren',
      rebTitulo: 'Een herstart is nodig',
      rebTexto:
        'Windows moet opnieuw opstarten om WSL volledig in te schakelen. Sla eerst je werk op. WolfCore Dev start zelf niets opnieuw op.',
      rebMasTarde: 'Later opnieuw opstarten',
      rebAhora: 'Nu opnieuw opstarten…',
      rebRecordatorio: 'Prima: start opnieuw op wanneer het kan. Tot die tijd werkt WSL niet.',
      rebDlgTitulo: 'De computer opnieuw opstarten',
      rebDlgTexto:
        'De computer start over 60 seconden opnieuw op en Windows sluit apps af zonder wijzigingen op te slaan. Sla je werk nu op en sluit het af. Tot dan kun je het hier annuleren.',
      rebDlgBoton: 'Over 60 seconden opnieuw opstarten',
      rebProgramado: 'Herstart gepland over 60 seconden.',
      rebCancelar: 'Herstart annuleren',
      rebCancelado: 'Herstart geannuleerd.',
      listoTitulo: 'WSL gereed',
      listoTexto:
        'WSL is geïnstalleerd en werkt. Je kunt een terminal openen binnen een distributie.',
      listoSinDistro:
        'WSL werkt, maar heeft geen distributie. Kies er een in stap 2 en druk op “WSL installeren…”.',
      listoPrimera:
        'Als je net een distributie hebt geïnstalleerd en die niet in de lijst staat, open hem dan één keer via het Startmenu (bijvoorbeeld “Ubuntu”) om de installatie af te ronden met een gebruikersnaam en wachtwoord.',
      paso2Intro:
        'Kies wat je wilt installeren. Pas nadat je dit bevestigt, voert WolfCore Dev “wsl.exe --install” uit met beheerdersrechten. Je kunt de onderdelen ook zelf in Windows inschakelen.',
      queInstalar: 'Wat installeren',
      soloMotor: 'Alleen WSL, zonder distributie (ik kies later)',
      abrirCaracteristicas: 'Windows-onderdelen openen',
      instalar: 'WSL installeren…',
      dlgTitulo: 'WSL installeren',
      dlgInstalara: 'Wordt geïnstalleerd:',
      dlgEfecto:
        'De Windows-onderdelen die WSL nodig heeft worden ingeschakeld en je keuze wordt gedownload. Dit kan enkele minuten duren en vereist een internetverbinding.',
      dlgUac:
        'Windows vraagt om beheerdersrechten (UAC). Daarmee wordt alleen wsl.exe uit de Windows-map System32 uitgevoerd, met het argument “--install”.',
      dlgReinicio:
        'Daarna is waarschijnlijk een herstart nodig. WolfCore Dev start de computer nooit zelf opnieuw op: jij bepaalt wanneer.',
      dlgEntiendo:
        'Ik begrijp dat er beheerdersrechten worden gevraagd en dat een herstart nodig kan zijn',
      dlgBoton: 'Installeren met beheerdersrechten',
      resInstalado:
        'Installatie voltooid. Als Windows erom vraagt, start dan opnieuw op om WSL af te ronden.',
      resCancelado: 'De vraag om beheerdersrechten is geannuleerd: er is niets geïnstalleerd.',
      resTiempo:
        'De wachttijd is verstreken. Het is onbekend hoever het kwam; druk op “Opnieuw controleren”.',
      resFallo: 'De installatie is niet goed afgerond. Bekijk het logboek hieronder.',
      etapaNoInstalado: 'WSL is nog niet geïnstalleerd',
      etapaVirtualizacionApagada: 'Virtualisatie moet nog worden aangezet',
      etapaReinicioPendiente: 'De computer moet nog opnieuw worden opgestart',
      etapaSinDistribucion: 'WSL is geïnstalleerd, maar zonder distributie',
      etapaListo: 'WSL gereed',
      paso1: '1. Vereisten controleren',
      paso2: '2. WSL installeren',
      paso3: '3. De computer opnieuw opstarten',
      paso4: '4. WSL gebruiken',
      reqArchivo: 'Programma wsl.exe',
      reqMotor: 'WSL-engine',
      reqMaquinaVirtual: 'Platform voor virtuele machines',
      reqSubsistema: 'Windows-subsysteem voor Linux',
      reqVirtualizacion: 'Virtualisatie in de firmware (BIOS/UEFI)',
      reqReinicio: 'Openstaande herstart in Windows',
      valEncontrado: 'Gevonden',
      valNoEncontrado: 'Niet gevonden',
      valResponde: 'Reageert',
      valNoResponde: 'Reageert niet',
      valActivada: 'Aan',
      valDesactivada: 'Uit',
      valSi: 'Ja',
      valNo: 'Nee',
      valDesconocido: 'Onbekend',
      reqNota:
        'Wat als “Onbekend” wordt getoond, kon niet zonder beheerdersrechten worden gelezen; dat betekent niet dat er een probleem is.',
      virtApagada:
        'Virtualisatie staat uit in de firmware (BIOS/UEFI) en WSL kan zo niet werken. Dat verander je niet vanuit Windows: start opnieuw op, open de firmware-instellingen (meestal met Del, F2 of F10 bij het opstarten) en zet “Intel Virtualization Technology” of “SVM Mode” (AMD) aan.',
      intro:
        'Met WSL gebruik je Linux binnen Windows. Deze gids loopt stap voor stap met je mee en wijzigt niets op je computer zonder jouw bevestiging.',
      noDisponible: 'WSL is niet beschikbaar op deze computer.',
      sinDistribuciones: 'WSL heeft geen geïnstalleerde distributies.',
      distribucion: 'Distributie',
      estado: 'Status',
      version: 'Versie',
      porDefecto: 'Standaard',
      interna: 'Intern van Docker Desktop: wordt niet geopend',
      abrirTerminal: 'Terminal openen',
      puertos:
        'WSL publiceert de poorten van een distributie zelf op 127.0.0.1; WolfCore Dev opent of stuurt geen poorten door.',
      abierta: 'Terminal geopend.',
      windowsTitulo: 'Windows-opties',
      windowsTexto:
        'Altijd bij de hand, hoe WSL er ook voor staat: het venster Windows-onderdelen openen of WSL met PowerShell als beheerder installeren (Windows vraagt om toestemming; eerst bevestigt u hier).',
      instalarPs: 'WSL installeren met PowerShell (beheerder)…',
      comandoPs: 'Gelijkwaardige opdracht om zelf uit te voeren in PowerShell als beheerder:',
      caracteristicasNo:
        'Windows-onderdelen kon niet worden geopend. Open het zelf: klik op Start, typ “Windows-onderdelen” en kies “Windows-onderdelen in- of uitschakelen”.',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Een herstelpunt maken',
      puntoDlgTexto:
        'Windows vraagt om beheerdersrechten (UAC) om met Checkpoint-Computer een herstelpunt te maken. Er verandert verder niets; als Systeembeveiliging uit staat, wordt er geen gemaakt.',
      puntoDlgBoton: 'Maken met beheerdersrechten',
      dlgTitulo: 'Overstappen van Windows Home naar Pro',
      dlgPasos:
        'Met één enkele vraag om beheerdersrechten (UAC) wordt dit in deze volgorde uitgevoerd:',
      dlgClave:
        'De sleutel is de openbare generieke sleutel van Microsoft voor editie-upgrades; het is geen licentie en activeert Windows niet.',
      dlgReinicio:
        'De wijziging eindigt met een herstart die Windows zelf uitvoert (changepk.exe), niet WolfCore Dev, en die kan direct na afloop plaatsvinden. Sla je werk op VOORDAT je bevestigt.',
      dlgEntiendo: 'Ik begrijp dat Windows niet geactiveerd blijft totdat ik een licentie koop',
      dlgBoton: 'Met beheerdersrechten overstappen naar Pro',
      resHecho:
        'De stappen zijn uitgevoerd. Windows start de computer opnieuw op of vraagt je dat te doen om af te ronden: sla je werk op.',
      resCancelado: 'De vraag om beheerdersrechten is geannuleerd: er is niets gewijzigd.',
      resTiempo:
        'De wachttijd is verstreken. Het is onbekend hoever de wijziging kwam; controleer de editie.',
      resFallo: 'De wijziging is niet goed afgerond. Bekijk het logboek hieronder.',
      aviso:
        'Dit zet de editie om naar Pro met de openbare generieke sleutel van Microsoft voor editie-upgrades (het is geen licentie). Windows blijft dan op Pro NIET GEACTIVEERD totdat je een originele Windows Pro-licentie koopt en invoert.',
      antesTitulo: 'Voordat je begint',
      antesTexto:
        'Sla je werk op en sluit het af: Windows start tijdens de wijziging opnieuw op. We raden aan eerst een herstelpunt te maken.',
      puntoBoton: 'Herstelpunt maken',
      puntoAyuda:
        'Vraagt om beheerdersrechten. Werkt alleen als Systeembeveiliging is ingeschakeld voor het Windows-station.',
      puntoCreado: 'Herstelpunt gemaakt.',
      puntoApagada:
        'Het kon niet worden gemaakt: Systeembeveiliging lijkt uit te staan. Je kunt het inschakelen onder “Systeembeveiliging”, of op eigen risico doorgaan zonder herstelpunt.',
      puntoCancelado:
        'De vraag om beheerdersrechten is geannuleerd: er is geen herstelpunt gemaakt.',
      puntoTiempo:
        'De wachttijd is verstreken: het is onbekend of het is gemaakt. Controleer het onder “Systeembeveiliging”.',
      puntoFallo: 'Het herstelpunt kon niet worden gemaakt.',
      cambiar: 'Overstappen naar Windows Pro…',
      releer: 'Editie opnieuw controleren',
      intro:
        'Toont de Windows-editie van deze computer en begeleidt je, als het Home is, bij de overstap naar Pro. Het lezen van de editie vereist geen beheerdersrechten.',
      edicion: 'Editie',
      home: 'Windows Home',
      pro: 'Pro of hoger',
      otra: 'Andere editie',
      noLeida: 'De Windows-editie kon niet worden gelezen.',
      guiaHome:
        'Deze computer heeft Windows Home. Je kunt vanaf hier overstappen naar Pro, maar lees eerst wat dat betekent.',
      pasos:
        'Als het klaar is en de computer opnieuw is opgestart, staat Windows op Pro, niet geactiveerd. Om te activeren koop je een originele Windows Pro-licentie en voer je die in via Instellingen › Activering.',
      abrir: 'Licentie kopen of invoeren (Activering)',
      noAbrio: 'Openen is niet gelukt. Open Instellingen › Systeem › Activering.',
      yaPro: 'Deze computer heeft al een Pro-editie of hoger.',
      sinClaves:
        'WolfCore Dev bevat geen activators of tools van derden en vraagt nooit om productsleutels en slaat ze niet op. Het gebruikt alleen de openbare generieke sleutel van Microsoft om van editie te wisselen, wat geen licentie is.',
      version: 'Versie',
      compilacion: (c: string) => `build ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: overstappen naar Pro mislukt vaak',
      soloIdiomaTexto:
        'Deze editie (Home Single Language) wordt standaard geleverd op veel laptops. Met de generieke Windows Pro-sleutel weigert Windows de wijziging meestal met een foutmelding, omdat deze editie geen upgrade met een generieke sleutel ondersteunt. Opties, geen enkele is verplicht:',
      soloIdiomaOpciones: [
        'Toch proberen: er gaat niets kapot als het mislukt, en bij sommige versies werkt het.',
        'Een Windows Pro-licentie kopen en invoeren bij Instellingen › Activering: Windows voert de upgrade uit met die licentie.',
        'Bij Home blijven als u de functies van Pro niet nodig hebt: WSL 2 en Docker Desktop werken op Home.',
      ],
      proteccionTitulo: 'Systeembeveiliging',
      proteccionQue:
        'Systeembeveiliging is de Windows-functie die kopieën van de systeemstatus (herstelpunten) bewaart. Als de editiewijziging misgaat, kunt u met die kopie terugkeren.',
      proteccionPorque:
        'Schakel deze in voordat u van editie wisselt: zonder systeembeveiliging kan er geen herstelpunt worden gemaakt en is er, als er iets misgaat, geen kopie om naar terug te keren.',
      proteccionEstado: 'Status',
      proteccionActiva: 'Ingeschakeld',
      proteccionApagada: 'Uitgeschakeld',
      proteccionDesconocida: 'Kon niet worden gecontroleerd',
      proteccionReleer: 'Opnieuw controleren',
      proteccionDirectiva:
        'Een beleid op deze computer (van uw organisatie of beheerder) heeft de functie uitgeschakeld: deze kan niet vanuit het Windows-venster worden ingeschakeld.',
      proteccionPasosTitulo: 'Hoe schakelt u deze in',
      proteccionPasos: [
        'Druk op Win + R, typ SystemPropertiesProtection en druk op Enter (of gebruik de knop hieronder).',
        'Kies onder “Beveiligingsinstellingen” station C: (Systeem).',
        'Klik op “Configureren…”.',
        'Selecteer “Systeembeveiliging inschakelen”.',
        'Laat onder “Maximaal gebruik” tussen 5% en 10% van de schijf staan.',
        'Klik op “OK” en sluit het venster. Klik daarna op “Opnieuw controleren”.',
      ],
      proteccionAbrir: 'Systeembeveiliging openen',
      proteccionNoAbrio:
        'Kon niet worden geopend. Druk op Win + R, typ SystemPropertiesProtection en druk op Enter.',
      puntoTitulo: 'Herstelpunt',
      puntoNecesitaProteccion:
        'Schakel eerst Systeembeveiliging in (hierboven): als deze is uitgeschakeld, kan er geen herstelpunt worden gemaakt en wordt er geen toestemming gevraagd.',
      puntoReciente:
        'Er bestaat al een recent herstelpunt; Windows maakt er slechts één per 24 uur. Met dat punt kunt u terugkeren, u kunt doorgaan.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Let op: uw huidige beleid is strenger dan het standaardbeleid (AllSigned of expliciet ingesteld). Wijzigen naar RemoteSigned VERLAAGT de beveiliging van uw gebruiker: lokale scripts hebben dan geen handtekening meer nodig.',
      politica: 'Uitvoeringsbeleid van PowerShell',
      politicaBloquea: (politica: string) =>
        `PowerShell laat uw profiel niet uitvoeren (huidig beleid: ${politica}), dus Oh My Posh verschijnt niet.`,
      politicaDirectiva:
        'Een beleid van uw organisatie bepaalt dit: WolfCore Dev kan het niet wijzigen.',
      politicaCorregir: 'Mijn profiel toestaan (RemoteSigned, alleen mijn gebruiker)',
      politicaExplica:
        'Het beleid wordt alleen voor uw gebruiker op RemoteSigned gezet (zonder beheerder): uw eigen scripts, zoals het profiel, kunnen draaien en van internet gedownloade scripts blijven een handtekening vereisen. Er wordt niets aan de computer of aan andere gebruikers gewijzigd.',
      politicaSi: 'Ja, wijzig voor mijn gebruiker',
      politicaHecha:
        'Klaar: PowerShell kan uw profiel nu uitvoeren. Open een nieuwe terminal om het te controleren.',
      politicaSigue:
        'Het beleid blokkeert het profiel nog steeds: mogelijk bepaalt een andere regel op de computer dit. Probeer het in een nieuwe terminal.',
      fuenteInstalar: 'Meslo-lettertype installeren',
      fuenteInstalando: 'Lettertype wordt geïnstalleerd…',
      fuenteInstalada:
        'Lettertype geïnstalleerd. Kies „MesloLGM Nerd Font” in de instellingen van uw terminal en open een nieuwe terminal.',
      fuenteAviso:
        'De knop downloadt het Meslo-lettertype (Nerd Font) van GitHub, uit het officiële Nerd Fonts-project, met Oh My Posh zelf en installeert het alleen voor uw gebruiker, zonder beheerder. Internet is nodig.',
      fuenteSitio: 'nerdfonts.com openen',
      abrirTerminal: 'Terminal openen',
      intro:
        'Oh My Posh toont in PowerShell een kleurrijke prompt met Git-informatie. WolfCore Dev downloadt het van de officiële release (met gecontroleerde vingerafdruk) en schrijft alleen één gemarkeerd blok in uw profiel, met voorbeeld en back-up.',
      programa: 'Programma',
      instalado: (version: string) => `Geïnstalleerd (versie ${version})`,
      noInstalado: 'Niet geïnstalleerd',
      alterado:
        'Het bestand is na de installatie gewijzigd en wordt daarom niet gebruikt. Installeer het opnieuw.',
      instalar: 'Oh My Posh installeren',
      instalando: 'Installeren…',
      perfil: 'PowerShell-profiel',
      perfilNoInstalado: 'niet geïnstalleerd',
      vistaPrevia: 'Voorbeeld van het profiel',
      sinCambios: 'Geen wijzigingen: het profiel is al zo.',
      poner: 'In het profiel schrijven',
      quitar: 'Blok verwijderen',
      aplicado: 'Profiel bijgewerkt. Open een nieuwe terminal om het te zien.',
      copia: (ruta: string) => `Kopie van het vorige profiel: ${ruta}`,
      fuente: 'Nerd Font-lettertype',
      fuenteDetectada: 'Er is een Nerd Font geïnstalleerd op deze computer.',
      fuenteNo: 'Geen Nerd Font gevonden: zonder tonen de pictogrammen van Oh My Posh als vakjes.',
      fuenteGuia:
        'Als u het liever met de hand doet, voer dan dit commando uit in PowerShell (zonder beheerder) of download een lettertype van nerdfonts.com. Kies het daarna in de instellingen van uw terminal.',
      nota: 'WolfCore Dev voert uw profiel nooit uit: het schrijft alleen het blok tussen de WolfCore Dev-markeringen en de rest blijft ongewijzigd.',
      hayBloque: 'Dit profiel bevat al het WolfCore Dev-blok.',
    },
    conversor: {
      motorAyudaResumen: 'Wat WolfCore Dev zelf converteert en wat LibreOffice toevoegt',
      necesitaMotor: 'Vereist LibreOffice',
      aproximada: 'De opmaak kan veranderen',
      variasPaginas:
        "Een pdf met meerdere pagina's wordt opgeslagen als .zip met één afbeelding per pagina.",
      avisoMotor:
        'Deze conversie vereist LibreOffice. Download het hieronder (optionele engine) of kies een andere conversie.',
      cancelar: 'Conversie annuleren',
      pdfTitulo: 'Pdf-hulpmiddelen',
      pdfAyuda:
        'Alles gebeurt op deze computer en er wordt altijd een nieuw bestand gemaakt: originelen blijven onaangeroerd.',
      unir: "Pdf's samenvoegen",
      unirAyuda: "Voegt meerdere pdf's samen tot één, in de volgorde van de lijst.",
      dividir: 'Pdf splitsen',
      dividirAyuda: "Splitst een pdf op pagina's of bereiken; meerdere delen komen in een .zip.",
      comprimir: 'Pdf comprimeren',
      comprimirAyuda:
        'Slaat het lichter opnieuw op; wordt het niet kleiner, dan ontstaat er niets.',
      rotar: 'Pdf roteren',
      rotarAyuda: "Roteert alle pagina's of alleen de opgegeven.",
      agregarPdf: "Pdf's toevoegen",
      subir: 'Omhoog',
      bajar: 'Omlaag',
      paginas: "Pagina's (optioneel)",
      paginasAyuda: "Bijvoorbeeld 1-3, 5. Leeg: alle pagina's (bij Splitsen één deel per pagina).",
      grados: 'Rotatie',
      unirBoton: 'Samenvoegen en opslaan…',
      dividirBoton: 'Splitsen en opslaan…',
      rotarBoton: 'Roteren en opslaan…',
      motorTitulo: 'LibreOffice-engine (optioneel)',
      motorSistema: 'Het op deze computer geïnstalleerde LibreOffice wordt gebruikt.',
      motorPropio: (v: string) =>
        `Het door WolfCore Dev gedownloade LibreOffice wordt gebruikt (${v}).`,
      motorNinguno:
        'Er is geen LibreOffice-engine: alleen de conversies die WolfCore Dev zelf doet zijn beschikbaar.',
      motorAyuda:
        'Zonder engine converteert WolfCore Dev zelf: Word naar HTML, Markdown en tekst; Excel en CSV onderling; Markdown en HTML naar pdf; pdf naar tekst, JPG en PNG; en afbeeldingen onderling. Met LibreOffice komen erbij: Word naar pdf en ODT, Excel naar pdf, ODS en HTML, PowerPoint naar pdf, ODS naar Excel, pdf en CSV, en pdf naar Word (de opmaak kan veranderen).',
      motorOficial:
        'De officiële MSI van The Document Foundation wordt gedownload, de SHA-256-vingerafdruk wordt gecontroleerd en het wordt uitgepakt zonder te installeren (zonder beheerder).',
      motorDescargar: (mb: number) => `LibreOffice downloaden (${mb} MB)`,
      motorDescargando: 'Downloaden en voorbereiden… dit kan enkele minuten duren.',
      motorQuitar: 'Gedownloade engine verwijderen',
      motorListo: 'LibreOffice is klaar om te converteren.',
      motorQuitado: 'Engine verwijderd.',
      cuadriculaGrados90: '90° rechtsom',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° linksom',
      avisoLibreOfficeResumen: 'Deze conversie gebruikt het al geïnstalleerde LibreOffice',
    },
    bom: {
      explicacionResumen:
        'Toont welke bestanden een BOM hebben en bewaart een kopie voor het opschonen',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `“${nombre}” is geen geldige naam of IP: gebruik letters zonder accenten, cijfers en koppeltekens (geen spaties of symbolen).`,
      comodinInvalido: (nombre: string): string =>
        `“${nombre}” is geen geldig jokerteken: gebruik *. vooraan en een domein van twee of meer delen (bijvoorbeeld *.mijnsite.test).`,
      ipInvalida: (nombre: string): string =>
        `“${nombre}” is geen geldig IP: elk getal loopt van 0 tot 255.`,
      demasiadoLargo: (nombre: string): string =>
        `“${nombre}” is te lang: maximaal 253 tekens in totaal en 63 per deel tussen de punten.`,
      sinCa:
        'De certificeringsinstantie (CA) van WolfCore Dev ontbreekt: installeer die om certificaten te kunnen uitgeven.',
      instalarCa: 'CA installeren',
      explicacionResumen: 'Ondertekent een certificaat met de lokale WolfCore Dev-CA',
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'Deze map kan door een programma zonder beheerdersrechten worden gewijzigd; toevoegen aan het systeem-PATH is riskant.',
        abrirRespaldo: 'Back-up openen als voorstel',
        respaldoAjeno:
          'Die back-up komt uit een eerdere sessie en wordt niet met één klik toegepast. Open hem als voorstel en sla hem op via de gewone weg (voorbeeld, „Ja” en beheerdersrechten).',
        rutaRealDe: 'Werkelijk pad: {ruta}',
        deshacerVista: 'Dit wordt opgeslagen als u bevestigt:',
        razones: {
          vacia: 'leeg',
          punto_y_coma: 'bevat „;”',
          comillas: 'bevat aanhalingstekens',
          control: 'bevat stuurtekens',
          caracteres: 'bevat ongeldige tekens (< > | ? *)',
          porcentaje: 'een ongepaarde „%”',
          larga: 'is te lang',
        },
        ayuda:
          'Elke rij is een map in de PATH. „Waarde” is wat is opgeslagen (met %VARIABELEN%) en „Echt pad” is het resultaat na uitbreiden. Wijzigingen worden pas opgeslagen met „Opslaan”.',
        ambitoUsuario: 'Gebruiker',
        ambitoSistema: 'Systeem',
        sistemaAviso:
          'De systeem-PATH geldt voor alle gebruikers van deze computer. Hier is hij alleen-lezen: om te wijzigen kiest u „Bewerken” en bevestigt u bij het opslaan met „Ja” en accepteert u de Windows-beheerdersmachtiging.',
        editarSistema: 'Bewerken',
        colValor: 'Waarde',
        colReal: 'Echt pad',
        colEstado: 'Status',
        noExiste: 'Bestaat niet',
        repetida: 'Dubbel',
        sinVariable: 'Niet-gedefinieerde variabele',
        red: 'Netwerkpad (niet gecontroleerd)',
        subir: 'Omhoog',
        bajar: 'Omlaag',
        editar: 'Bewerken',
        borrar: 'Verwijderen',
        aceptar: 'OK',
        anadirCarpeta: 'Map toevoegen…',
        anadirEscrita: 'Of typ een pad of %VARIABELE%\\map',
        anadir: 'Toevoegen',
        quitarInexistentes: 'Ontbrekende verwijderen ({n})',
        quitarRepetidas: 'Dubbele verwijderen ({n})',
        recargar: 'Opnieuw laden',
        abrirVariables: 'Omgevingsvariabelen openen',
        resultado: 'Resultaat',
        longitud: '{n} van {max} tekens',
        longitudAviso: 'Meer dan {n} tekens: sommige oudere programma’s kappen hem af.',
        excede: 'Overschrijdt het maximum van {n} tekens: opslaan kan niet. Verwijder items.',
        cambios: 'Wijzigingen',
        agregada: 'Toegevoegd',
        quitada: 'Verwijderd',
        movida: 'Verplaatst',
        sinCambios: 'Er zijn geen niet-opgeslagen wijzigingen.',
        invalida: 'Ongeldig item: {razon}',
        guardar: 'Opslaan',
        cancelar: 'Annuleren',
        deshacer: 'Laatste opslag ongedaan maken',
        respaldoFecha: 'Laatste back-up: {fecha}',
        guardado: 'Opgeslagen. Er is een gedateerde back-up van de vorige waarde gemaakt.',
        terminales: 'Reeds geopende terminals zien de wijziging niet: open een nieuwe terminal.',
        sistemaTitulo: 'De SYSTEEM-PATH wijzigen?',
        sistemaTexto:
          'Dit geldt voor alle gebruikers van deze computer. Windows vraagt om beheerdersmachtiging. Eerst wordt een gedateerde kopie van de huidige waarde opgeslagen en u kunt dit hier ongedaan maken.',
        sistemaSi: 'Ja, de systeem-PATH wijzigen',
        deshacerTitulo: 'Laatste opslag ongedaan maken?',
        deshacerTexto:
          'De waarde uit de back-up van {fecha} wordt hersteld. De huidige waarde wordt ook bewaard, dus u kunt opnieuw ongedaan maken.',
        deshacerSi: 'Ja, ongedaan maken',
        vacio: 'De PATH is leeg.',
      },
      discos: {
        repuestoValor: '{n} % (alarm van de fabrikant: {u} %)',
        ficha: {
          estimadoWolf: 'Schatting van WolfCore',
          estados: {
            ok: 'In orde',
            atencion: 'Let op',
            critico: 'Kritiek',
            sinDato: 'Geen gegevens',
          },
          recomendacion: {
            excelente: 'U hoeft niets te doen. Blijf uw gebruikelijke back-ups maken.',
            buena: 'Blijf belangrijke gegevens back-uppen en kijk af en toe naar dit scherm.',
            regular: 'Maak binnenkort een back-up en controleer deze schijf vaker.',
            mala: 'Maak nu een back-up van alles wat belangrijk is en plan de vervanging.',
            noDisponible:
              'Zonder gegevens kan niets concreets worden aanbevolen; maak back-ups zoals gewoonlijk.',
          },
          explicacion: {
            excelente:
              'De schijf is in zeer goede staat: Windows ziet geen problemen en er zijn geen tekenen van slijtage.',
            buena:
              'De schijf werkt goed. Er is wat normale slijtage door gebruik, maar niets zorgwekkends.',
            regular:
              'De schijf geeft waarschuwingen (slijtage, temperatuur of fouten). Hij werkt nog, maar moet in de gaten worden gehouden.',
            mala: 'De schijf vertoont ernstige tekenen van defecten. Hij kan op elk moment uitvallen.',
            noDisponible:
              'Windows gaf onvoldoende gegevens om deze schijf te beoordelen. U kunt het uitlezen met beheerdersrechten proberen.',
          },
          niveles: {
            excelente: 'Uitstekend',
            buena: 'Goed',
            regular: 'Matig',
            mala: 'Slecht',
            noDisponible: 'Niet beschikbaar',
          },
          salud: 'Gezondheid',
          rendimiento: 'Prestaties',
          estimado: 'Geschat',
          tiempoEncendido: 'Aan-tijd (dagen)',
          escrito: 'Totaal geschreven gegevens',
          escritoMotivo:
            'Windows levert deze waarde niet zonder een volledig S.M.A.R.T.-leesprogramma. Dit hulpmiddel installeert niets en vraagt geen extra rechten om haar op te halen.',
          vidaRestante: 'Geschatte resterende levensduur (jaren)',
          vidaAgotada: 'Opgebruikt',
          vidaSinBase: 'Nog niet te schatten: de gemeten slijtage is 0 % of er ontbreken gegevens.',
          vidaHdd: 'Niet van toepassing: een harde schijf meldt geen slijtage.',
          vidaUsada: 'Verbruikte levensduur',
          estimacion:
            'Gezondheid en prestaties zijn grove schattingen op basis van wat Windows levert (status, temperatuur, fouten en slijtage). Het is geen cijfer van de fabrikant en ook geen snelheidstest.',
          rendimientoSin: 'Zonder temperatuur- of foutmeting is er geen basis voor een schatting.',
          atributos: 'Door Windows geleverde kenmerken (S.M.A.R.T.-achtig)',
          colAtributo: 'Kenmerk',
          colValor: 'Waarde',
          colEstado: 'Status',
        },
        titulo: 'Gezondheid van de schijven',
        intro:
          'De status van elke schijf volgens Windows, zonder iets te installeren. Alleen lezen: er wordt niets op de schijven gewijzigd.',
        actualizar: 'Vernieuwen',
        leerAdmin: 'Lezen met beheerdersrechten',
        leerAdminAyuda:
          'Windows vraagt uw toestemming (UAC) alleen wanneer u op deze knop drukt. Er worden alleen gegevens gelezen en het gebeurt nooit uit zichzelf.',
        sinDiscos: 'Windows heeft geen enkele fysieke schijf gemeld.',
        numeroDisco: 'Schijf {n}',
        unidades: 'Stations: {u}',
        sinUnidades: 'Zonder stationsletter',
        formato: {
          particion: 'Partitietabel',
          sistemaArchivos: 'Bestandssysteem',
          ayuda: {
            gpt: 'GPT is het moderne formaat: het ondersteunt schijven groter dan 2 TB en veel partities, en wordt gebruikt door computers die via UEFI opstarten.',
            mbr: 'MBR is het oudere formaat: het benut maar tot 2 TB en 4 primaire partities; computers met klassieke BIOS-opstart gebruiken het.',
            raw: 'RAW: de schijf is niet geïnitialiseerd (hij heeft nog geen partitietabel).',
          },
        },
        datosWolf: 'Gegevens van WolfCore Dev',
        proyectos: 'Projecten',
        tipoDesconocido: 'Type niet opgegeven',
        veredictos: {
          bien: 'Goed',
          atencion: 'Aandacht',
          critico: 'Kritiek',
          no_disponible: 'Niet beschikbaar',
        },
        motivos: {
          repuesto_bajo:
            'De beschikbare reserve van de NVMe daalde naar {repuesto} % (het alarm van de fabrikant ligt bij {umbralRepuesto} %).',
          errores_medio: 'De NVMe-schijf registreert {medio} media- en gegevensintegriteitsfouten.',
          aviso_nvme:
            'De NVMe-schijf gaf zijn eigen kritieke waarschuwing (weinig reserve, temperatuur, verminderde betrouwbaarheid of alleen-lezen).',
          estado_warning: 'Windows meldt de status “Warning” (waarschuwing).',
          estado_unhealthy: 'Windows meldt de status “Unhealthy” (defect).',
          estado_operacional: 'De operationele status wijst op een storing ({estado}).',
          errores_sin_corregir:
            'Er zijn niet-gecorrigeerde fouten (lezen: {lectura}, schrijven: {escritura}).',
          prediccion_fallo: 'De schijf voorspelt een storing (SMART).',
          desgaste: 'Slijtage van {desgaste}% (drempel: {umbral}%).',
          temperatura: 'Temperatuur van {temperatura} °C (limiet: {limite} °C).',
          errores_corregidos_suben:
            'Gecorrigeerde leesfouten zijn toegenomen ten opzichte van de vorige meting (in totaal {cantidad}).',
        },
        contadores: {
          repuesto: 'Beschikbare reserve (NVMe)',
          usoVida: 'Verbruikte levensduur (NVMe)',
          erroresMedio: 'Media- en integriteitsfouten (NVMe)',
          datosLeidos: 'Totaal gelezen gegevens (NVMe)',
          apagados: 'Onveilige uitschakelingen (NVMe)',
          temperatura: 'Temperatuur',
          desgaste: 'Slijtage',
          lecturaCorregidos: 'Gecorrigeerde leesfouten',
          lecturaNoCorregidos: 'Niet-gecorrigeerde leesfouten',
          escrituraCorregidos: 'Gecorrigeerde schrijffouten',
          escrituraNoCorregidos: 'Niet-gecorrigeerde schrijffouten',
          horas: 'Draaiuren',
          prediccion: 'Storingsvoorspelling',
        },
        noDisponible: 'Niet beschikbaar',
        noDisponibleMotivo: 'Niet beschikbaar ({motivo})',
        motivoSin: {
          admin: 'vereist beheerdersrechten',
          bus: 'dit type verbinding (USB of RAID) biedt geen tellers',
          no_soportado: 'de schijf of de controller ondersteunt ze niet',
          no_leidos: 'Windows gaf geen waarden terug',
        },
        prediccionSin: {
          sin_acceso: 'vereist beheerdersrechten',
          no_disponible: 'deze computer biedt het niet aan',
        },
        prediccionSinFallo: 'Geen storing verwacht',
        prediccionFallo: 'Storing verwacht',
        bienSoloEstado: 'Goed (alleen de status die Windows meldt)',
        noAplicaHdd: 'Niet van toepassing (HDD)',
        ultimoDatoAdmin: 'Laatste gegevens met beheerdersrechten: {fecha}',
        ultimoDatoContadores: 'Laatste gegevens van de tellers: {fecha}',
        horasValor: '{n} u',
        criterios: {
          titulo: 'Hoe wordt het oordeel bepaald?',
          critico:
            'Kritiek: Windows meldt de status Warning of Unhealthy of een operationele storing, er zijn niet-gecorrigeerde fouten of de schijf voorspelt een storing.',
          atencion:
            'Aandacht: slijtage van {desgaste}% of meer, een temperatuur boven het maximum van de fabrikant (zonder dat maximum {ssd} °C of meer bij SSD en NVMe, {hdd} °C of meer bij HDD) of gecorrigeerde leesfouten die toenemen ten opzichte van de vorige meting.',
          bien: 'Goed: status Healthy en niets van het bovenstaande.',
          noDisponible: 'Niet beschikbaar: Windows gaf onvoldoende gegevens over die schijf.',
        },
        sinAdmin: {
          titulo: 'Sommige gegevens ziet alleen een beheerder',
          texto:
            'Windows geeft temperatuur, draaiuren en leesfouten alleen door aan een programma met beheerdersrechten. Daarom staan „Prestaties” en andere gegevens op „Niet beschikbaar”. Het is geen defect van de schijf.',
          conocido:
            'Ook zonder die rechten bekend: model, type, aansluiting, grootte, partities en gezondheidsstatus (hierboven).',
        },
        leidoAdmin: 'Gegevens gelezen met beheerdersrechten.',
        requiereAdminAviso:
          'Sommige gegevens vereisen beheerdersrechten. U kunt ze lezen met de knop hierboven: Windows vraagt pas dan om uw toestemming.',
        nota: 'Deze meting is een richtlijn en geen garantie: een goed teken voorkomt geen storing. Bewaar back-ups van wat belangrijk is.',
        privacidad: 'Serienummers en unieke id’s worden niet gelezen en niet getoond.',
      },
      eventosDisco: {
        titulo: 'Schijfgebeurtenissen',
        intro:
          'Vermeldingen uit het Windows-systeemlogboek over de schijven in de afgelopen {dias} dagen. Alleen lezen.',
        actualizar: 'Gebeurtenissen vernieuwen',
        copiar: 'Gebeurtenissen kopiëren',
        copiado: 'Gebeurtenissen gekopieerd',
        vacio: 'Er zijn geen schijfgebeurtenissen in de afgelopen {dias} dagen.',
        sinDisco: 'Schijf niet opgegeven',
        disco: 'Schijf {n}',
        unidad: 'Station {u}',
        gravedad: {
          info: 'Informatie',
          aviso: 'Waarschuwing',
          critico: 'Kritiek',
        },
        explicaciones: {
          disco_7: 'De schijf heeft een slecht blok.',
          disco_11: 'De controller heeft een fout op de schijf gedetecteerd.',
          disco_51: 'Er is een fout op de schijf opgetreden tijdens een pagineringsbewerking.',
          disco_52: 'De schijf voorspelt dat hij zal uitvallen.',
          disco_55: 'In het bestandssysteem van een station is beschadiging gedetecteerd.',
          disco_129: 'Windows moest de schijfcontroller resetten omdat hij niet reageerde.',
          disco_98: 'Windows heeft het volume gecontroleerd en het is in orde.',
          disco_140:
            'Het systeem kon geen gegevens naar het transactielogboek van het volume schrijven; er kan beschadiging optreden.',
          disco_153: 'Een schijfbewerking is mislukt en opnieuw geprobeerd.',
          disco_157: 'De schijf is onverwacht losgekoppeld.',
        },
        tope: 'Er worden maximaal {n} gebeurtenissen getoond.',
        cabeceraCopia: 'Schijfgebeurtenissen (laatste {dias} dagen)',
      },
      equipo: {
        titulo: 'Mijn computer',
        copiarResumen: 'Samenvatting kopiëren',
        resumenCopiado: 'Samenvatting gekopieerd',
        privacidad: 'De samenvatting bevat geen serienummers of unieke identificatiegegevens.',
        desconocido: 'onbekend',
        sinGpu: 'Geen gedetecteerd',
        so: 'Besturingssysteem',
        cpu: 'Processor',
        ram: 'Werkgeheugen (RAM)',
        gpu: 'Grafische kaart',
        placa: 'Moederbord',
        disco: 'Schijf {u}',
        compilacion: 'build {n}',
        nucleosHilos: '{n} kernen, {h} threads',
        ramDetalle: '{total} in totaal, {libre} vrij',
        vram: '{v} VRAM',
        discoDetalle: '{libre} vrij van {total}',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Computeroverzicht · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Computeroverzicht · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: 'Spreadsheet',
        word: 'Tekstdocument',
        powerpoint: 'Presentatie',
        pdf: 'PDF-document',
        imagen: 'Afbeelding',
        audio: 'Audio',
        video: 'Video',
        comprimido: 'Gecomprimeerd bestand',
        codigo: 'Code',
        texto: 'Tekst',
        ejecutable: 'Programma of script',
        basedatos: 'Database',
        carpeta: 'Map',
        otro: 'Bestand',
      },
      cambiar: 'Ander bestand kiezen',
      sueltaOtro: 'Of sleep hier een ander bestand of een andere map naartoe.',
      zona: 'Zet hier een bestand of map neer om de gegevens te zien. Er wordt alleen gelezen: er wordt niets gewijzigd.',
      soltarEnVentana: 'Zet neer om de gegevens te zien',
      ruta: 'Pad',
      mime: 'MIME-type',
      creado: 'Gemaakt',
      accedido: 'Laatst geopend',
      atributos: 'Kenmerken',
      soloLectura: 'Alleen-lezen',
      oculto: 'Verborgen',
      ninguno: 'Geen',
      dimensiones: 'Afmetingen',
      sensible: 'Gevoelig bestand: de gegevens worden getoond, nooit de inhoud.',
      esArchivo: 'Bestand',
      esCarpeta: 'Map',
      tamanoTotal: 'Totale grootte',
      archivos: 'Bestanden',
      carpetas: 'Submappen',
      analizando: 'Map analyseren…',
      cancelar: 'Annuleren',
      cancelado: 'Analyse geannuleerd.',
      abrirDisco: 'Openen in Schijfgebruik',
      incompleto:
        'Sommige items zijn niet meegeteld: koppelingen, geweigerde toegang of te grote mappen.',
      raizUnidadTitulo: 'De hele schijf analyseren?',
      raizUnidadTexto:
        'U staat op het punt {ruta}, een hele schijf, te analyseren. Dit kan lang duren omdat alle inhoud wordt doorlopen. Doorgaan?',
      raizUnidadAnalizar: 'Analyseren',
    },
    chmod: {
      permisos: 'Machtigingen',
      propietario: 'Eigenaar',
      grupo: 'Groep',
      otros: 'Anderen',
      leer: 'Lezen (r)',
      escribir: 'Schrijven (w)',
      ejecutar: 'Uitvoeren (x)',
      especiales: 'Speciale bits',
      setuid: 'setuid: draait met de rechten van de eigenaar',
      setgid:
        'setgid: draait met de rechten van de groep; bij een map erft alles wat erin wordt aangemaakt de groep',
      sticky: 'sticky: alleen de eigenaar mag in de map verwijderen',
      habituales: 'Veelgebruikte waarden',
      octal: 'Octaal',
      simbolico: 'Symbolisch',
      octalInvalido: 'Voer 3 of 4 cijfers van 0 tot 7 in (bijvoorbeeld 755).',
      simbolicoInvalido: 'Voer 9 tekens in, zoals rwxr-xr-x.',
      ejemplo: 'Voorbeeld',
      archivo: 'Bestandsnaam',
      archivoPorDefecto: 'bestand',
      nota: 'Op Windows niet van toepassing; bedoeld voor Linux- en macOS-servers.',
      avisoOtros:
        'Elke gebruiker op de server kan het wijzigen: geef «anderen» liever geen schrijfrechten.',
    },
    lista: {
      ...p8Nl.lista,
      terminalRemota: terminalRemotaNl.lista,
      grabadorTerminal: r21Nl.terminal.lista,
      grabadorVoz: r21Nl.voz.lista,
      agenda: agendaNl.lista.agenda,
      reloj: agendaNl.lista.reloj,
      editorPdf: editoresNl.lista,
      utilidadesTerminal: piezasTerminalNl.lista,
      github: r19Nl.githubFicha,
      editarIa: r19Nl.editarIaFicha,
      crearImagenes: r19Nl.crearImagenesFicha,
      revisarProyecto: r19Nl.revisarFicha,
      saludDiscos: {
        nombre: 'Schijfgezondheid',
        descripcion: 'Status van elke schijf, de gebeurtenissen en hoe het oordeel wordt bepaald.',
      },
      analizadorUrl: {
        nombre: 'URL-analyse',
        descripcion:
          'Splits een URL in onderdelen, bewerk de parameters en herken tracking en verdachte links, zonder deze computer te verlaten.',
      },
      areaJuego: {
        nombre: 'Code-speeltuin',
        descripcion: p11eNl.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Spraak naar tekst',
        descripcion:
          'Transcribeer een audiobestand of uw stem met whisper.cpp, zonder iets buiten deze computer te sturen.',
      },
      textoAVoz: {
        nombre: 'Tekst naar spraak',
        descripcion:
          'Luister naar een tekst met natuurlijke neurale stemmen die op deze computer draaien met sherpa-onnx.',
      },
      imagenATexto: {
        nombre: 'Afbeelding naar tekst (OCR)',
        descripcion:
          'Lees de tekst in een afbeelding of schermafbeelding met Tesseract, zonder iets buiten deze computer te sturen.',
      },
      descomprimir: {
        nombre: 'Uitpakken',
        descripcion:
          'Een gecomprimeerd bestand (ZIP, 7z, RAR, tar.gz…) openen, de inhoud bekijken en uitpakken met bescherming tegen kwaadaardige archieven.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Linux-distributies en een terminal erin.',
      },
      portapapeles: r21Nl.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Testmachine',
        descripcion:
          'Probeer iets in een wegwerpmachine die bij het sluiten wordt gewist. Op Windows met Windows Sandbox, op Linux met QEMU, op macOS met UTM of QEMU.',
      },
      edicionWindows: {
        nombre: 'Home naar Pro',
        descripcion: 'Windows-editie en officiële gids voor de overstap naar Pro.',
      },
      ohMyPosh: {
        nombre: 'Terminal aanpassen',
        descripcion:
          'Nerd Font, Oh My Posh-thema en uiterlijk van Windows Terminal; handleiding voor Linux en macOS.',
      },
      chmod: {
        nombre: 'chmod-machtigingen',
        descripcion: 'Selectievakjes, octaal en symbolisch, voor Linux- en macOS-servers.',
      },
      inspectorHttp: {
        nombre: 'Webhook-inspector',
        descripcion: 'HTTP-verzoeken en webhooks ontvangen en bekijken op een lokaal adres.',
      },
      clienteHttp: {
        nombre: 'HTTP-client',
        descripcion: "API's uitproberen: verzoeken, omgevingen, collecties en geschiedenis.",
      },
      captura: {
        nombre: 'Schermopname',
        descripcion:
          'Leg een gebied, venster of scherm vast met een snelle editor, of neem het op als video.',
      },
      guiaTuneles: {
        nombre: 'Tunnelgids',
        descripcion: "Cloudflare en ngrok stap voor stap, met commando's om te kopiëren.",
      },
      guiaHttp: {
        nombre: 'HTTP-gids',
        descripcion: 'Statuscodes en methoden, met zoekfunctie en voorbeelden.',
      },
      guiaGit: {
        nombre: 'Git- en GitHub-gids',
        descripcion: "Commando's en werkwijzen, met een lab om veilig te oefenen.",
      },
      limpiezaDisco: {
        nombre: 'Schijfopruiming',
        descripcion:
          'Tijdelijke bestanden en te hergenereren caches analyseren en verwijderen, met voorbeeld en bevestiging.',
      },
      editor: {
        nombre: 'Code-editor',
        descripcion:
          'Tekstbestanden bewerken met kleurmarkering, back-upkopie en bevestigd opslaan.',
      },
      compartir: {
        nombre: 'Map of bestand delen',
        descripcion:
          'Een map of een bestand op internet publiceren met een tijdelijke alleen-lezen link.',
      },
      miRed: {
        nombre: 'Mijn netwerk',
        descripcion:
          'Mappen die deze computer deelt, apparaten in het lokale netwerk en een snelheidstest. Zonder beheer op afstand.',
      },
      usoDisco: {
        nombre: 'Schijfgebruik',
        descripcion:
          'Wat ruimte inneemt op een station of in een map: boomstructuur, grootste bestanden en mappen, per extensie.',
      },
      diffCarpetas: {
        nombre: 'Mapvergelijking',
        descripcion:
          'Vergelijkt twee mappen: alleen in de ene, alleen in de andere en verschillend, met de diff van elk bestand.',
      },
      contrasenas: {
        descripcion:
          'Sterke wachtwoorden genereren en de sterkte van een wachtwoord meten, zonder dat iets de computer verlaat.',
      },
      nit: {
        nombre: 'NIT-controlecijfer',
        descripcion:
          'Het controlecijfer van een Colombiaans NIT (DIAN) berekenen en het volledige NIT kopiëren.',
      },
      listaComas: {
        nombre: 'Lijst ↔ komma’s',
        descripcion:
          'Een lijst (één per regel, zoals een Excel-kolom) omzetten naar kommagescheiden waarden voor SQL, en omgekeerd.',
      },
    },
    secciones: {
      codigo: 'Code',
      red: 'Netwerk',
      seguridad: 'Beveiliging',
      archivos: 'Bestanden en media',
      sistema: 'Systeem',
    },
    tarjetas: {
      ...p8Nl.tarjetas,
      clienteHttp: {
        nombre: 'HTTP-client',
        descripcion:
          'API’s testen en webhooks ontvangen: verzoeken, collecties, geschiedenis en inspector.',
      },
      comparar: {
        nombre: 'Vergelijken',
        descripcion: 'Teksten en mappen: de verschillen naast elkaar.',
      },
      qr: {
        nombre: 'QR',
        descripcion: 'Van een tekst of link, of zodat anderen op uw wifi kunnen komen.',
      },
      guias: {
        nombre: 'Gidsen',
        descripcion: "HTTP, tunnels en Git, met voorbeelden en commando's om te kopiëren.",
      },
    },
    pestanas: {
      ...p8Nl.pestanas,
      diff: 'Teksten',
      diffCarpetas: 'Mappen',
      qr: 'QR',
      qrWifi: 'Wifi',
      clienteHttp: 'Client',
      inspectorHttp: 'Webhook-inspector',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Tunnels',
      guiaGit: 'Git',
      optimizarWindows: 'Instellingen',
      inicioWindows: 'Opstartprogramma’s',
      appsWindows: 'Windows-apps',
      servidoresDns: 'DNS-servers',
    },
    grabar: {
      ayuda:
        'WolfCore Dev heeft geen eigen recorder: het opent die welke uw systeem al bevat. De video wordt opgeslagen waar dat programma hem bewaart.',
      abrir: 'Recorder openen',
      abierta: 'Knipprogramma geopend. Kies het schermgebied en druk op Starten.',
      noSePudo:
        'Het Knipprogramma kon van hieruit niet worden geopend. Gebruik een van de sneltoetsen uit de gids.',
      guiaTitulo: 'Zo neemt u op op uw systeem',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Druk op Win + Shift + R om op te nemen met het Knipprogramma.',
            'Als uw Knipprogramma niet up-to-date is, drukt u op Win + Alt + R om op te nemen met de Xbox Game Bar.',
            'Stop de opname met de knop op de balk die bovenaan verschijnt.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Druk op Cmd + Shift + 5 om de opnamebalk te openen.',
            'Kies of u het hele scherm of een geselecteerd deel opneemt.',
            'Klik op Opnemen en klik om te stoppen op de stopknop in de menubalk.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'Elke desktop bevat een recorder: in GNOME Ctrl + Alt + Shift + R; in KDE Spectacle.',
            'Als u er geen hebt, installeert u OBS Studio of SimpleScreenRecorder via uw pakketbeheer.',
          ],
        },
      },
    },
    errores: {
      regex: (detalle) => (detalle ? `Ongeldige expressie: ${detalle}` : 'Ongeldige expressie.'),
      regexDetalle: {
        corchete: 'een vierkant haakje "[" wordt niet gesloten.',
        parentesis: 'een ronde haak "(" wordt niet gesloten.',
        parentesisSobra: 'een sluitende ronde haak ")" heeft geen openende.',
        nadaQueRepetir: 'een kwantor ("*", "+", "?" of "{}") heeft niets om te herhalen.',
        barraAlFinal: 'het patroon mag niet eindigen op een backslash.',
        rangoInvertido: 'een bereik in een tekenklasse is omgekeerd (bijvoorbeeld "z-a").',
        cuantificador: 'de kwantor "{}" is onvolledig of de getallen staan omgekeerd.',
        grupo: 'de naam of vorm van een groep is niet geldig.',
        escape: 'een escapereeks met backslash is niet geldig.',
      },
    },
    busqueda: {
      excluir: "Ook overslaan (gescheiden door komma's)",
      incluirPesadas: 'Zware mappen meenemen (node_modules, vendor, .git…)',
      contexto: 'Contextregels',
      grupoNombres: (n) => `Op naam (${n})`,
      grupoContenido: (n) => `Op inhoud (${n})`,
      carpeta: 'map',
      listaAria: 'Zoekresultaten',
      atajos:
        '↑ ↓ om te bewegen, Enter om in de editor te openen, Esc om te annuleren of terug te gaan naar de tekst.',
      sensible: (n) => `Gevoelig bestand: treffer op regel ${n} (de inhoud wordt niet getoond).`,
      mostrarMas: (n) => `${n} meer tonen`,
      linea: (n) => `regel ${n}`,
      sinGrupo: 'Geen resultaten in deze groep.',
      topeBytes: 'De leeslimiet is bereikt: verfijn de zoekopdracht.',
    },
    compartir: {
      instaladores:
        'Programma’s en installers (.exe, .msi) worden ook boven 8 MB gedeeld, als ze naar hun inhoud echt zo’n bestand zijn.',
      navegadorBloquea:
        "Chrome, Edge en SmartScreen kunnen waarschuwen voor of blokkeren van het downloaden van programma's (.exe, .msi) van onbekende adressen: dat is een beveiliging in de browser van de downloader, geen storing. Die kan «Behouden» kiezen, of u stuurt het programma in een .zip.",
      clave: {
        pedir: 'Naast de link ook gebruikersnaam en wachtwoord vragen',
        usuario: 'Gebruikersnaam',
        clave: 'Wachtwoord',
        generar: 'Nieuw genereren',
        copiar: 'Wachtwoord kopiëren',
        ayuda:
          'Wie de link opent, ziet een browservenster dat om deze gegevens vraagt. Ze reizen versleuteld door de tunnel (HTTPS) en WolfCore Dev schrijft ze nooit naar het logboek. Deel ze via een ander kanaal, niet samen met de link.',
      },
      explicacionResumen:
        'Publiceert een map of bestand op internet, alleen-lezen en met een tijdelijke link',
      explicacion:
        'Publiceert een map of een bestand van deze computer op internet met een tijdelijke link. Alleen-lezen: iedereen met de link kan bekijken en downloaden, maar niets uploaden of wijzigen. De link bevat een geheime code, verloopt op het door u gekozen tijdstip en wordt gesloten wanneer u WolfCore Dev afsluit. .env-bestanden, sleutels, de map .git en sites met echte gegevens worden nooit gedeeld.',
      eleccion: 'Wat te delen',
      elegirCarpeta: 'Map kiezen…',
      elegirArchivo: 'Bestand kiezen…',
      elegido: 'Gekozen',
      duracion: 'Stoppen met delen na',
      duraciones: {
        m15: '15 minuten',
        h1: '1 uur',
        h4: '4 uur',
        h24: '24 uur',
        d7: '7 dagen',
      },
      recibir: {
        subcarpeta:
          'Het wordt opgeslagen in een nieuwe, lege submap („Recibidos” met datum en tijd) hierin, nooit naast wat er al in staat.',
        neutralizado: 'Hernoemd naar .txt',
        neutralizadoAyuda:
          'Windows zou het al openen of interpreteren door de map te bekijken (snelkoppelingen, desktop.ini…): .txt is toegevoegd zodat het niets doet.',
        sinEspacio:
          'Een upload is geweigerd omdat de schijf niet genoeg vrije ruimte heeft (er blijft altijd 1 GB of 5% vrij).',
        avisoTunel:
          'De tunnel kan elke upload beperken: met snelle Cloudflare kunnen bestanden boven ongeveer 100 MB mislukken, ook als de limiet hoger is.',
        resumen:
          'Publiceert een map of bestand met een tijdelijke link, of ontvangt bestanden van anderen',
        explicacion:
          'Met „Bestanden ontvangen” opent de link in plaats daarvan een uploadpagina: iedereen die hem heeft kan bestanden naar de gekozen map sturen, tot de limieten die u instelt. Namen worden opgeschoond, niets wordt overschreven, elk bestand wordt gemarkeerd als afkomstig van internet (Windows behandelt het zo voorzichtig als een download) en uitvoerbare typen worden aangegeven. Ook het ontvangen verloopt en stopt wanneer u WolfCore Dev afsluit.',
        duracion: 'Stoppen met ontvangen over',
        dejar: 'Stoppen met ontvangen',
        cierreAyuda:
          'Het sluit vanzelf bij het verlopen of wanneer de totale limiet vol is. Is er nog ruimte maar past het volgende bestand niet, dan blijft het open tot het verloopt of u het sluit.',
        sinMarca: 'Zonder internetmarkering',
        activar: 'Bestanden ontvangen in plaats van delen',
        aviso:
          'Iedereen met de link kan bestanden uploaden naar de gekozen map, tot de limieten die u instelt. Wat binnenkomt kan malware bevatten: open niets wat u niet verwachtte, vooral niet wat als uitvoerbaar is gemarkeerd.',
        destino: 'Doelmap',
        elegirDestino: 'Doelmap kiezen…',
        topeArchivo: 'Limiet per bestand (MB)',
        topeTotal: 'Totale limiet (MB)',
        topesAyuda:
          'Bij het bereiken van de totale limiet of de vervaltijd sluit het ontvangen vanzelf. Namen worden opgeschoond en niets wordt overschreven: bestaat de naam al, dan wordt (1), (2)… toegevoegd.',
        topeInvalido: 'De limiet per bestand mag niet groter zijn dan de totale limiet.',
        iniciar: 'Ontvangen…',
        vacioTitulo: 'Er worden geen bestanden ontvangen',
        vacioTexto:
          'Kies de map waarin wat u wordt gestuurd wordt opgeslagen. Er gaat niets open voordat u bevestigt.',
        confirmarTitulo: 'Bestanden ontvangen van internet',
        confirmarPregunta: 'Een uploadpagina op internet openen?',
        confirmarAviso: (dur: string, total: string) =>
          `Gedurende ${dur} vanaf het moment dat de link klaar is, kan iedereen met de link tot ${total} naar deze map uploaden.`,
        confirmarBoton: 'Uploadpagina openen',
        activa: 'Bestanden ontvangen',
        contador: (archivos: number, recibido: string, total: string) =>
          `Bestanden: ${archivos} · ${recibido} van ${total}`,
        porArchivo: (max: string) => `tot ${max} per bestand`,
        abrirCarpeta: 'Map openen',
        recibidos: 'Ontvangen bestanden',
        vacioRecibidos: 'Er is nog niets binnengekomen.',
        ejecutable: 'Uitvoerbaar',
        ejecutableAyuda:
          'Als uitvoerbaar gemarkeerde bestanden kunnen bij het openen code uitvoeren: open ze alleen als u ze verwachtte en de afzender vertrouwt.',
        col: { hora: 'Tijd', nombre: 'Naam', tamano: 'Grootte' },
        finTope: 'De limiet is bereikt: de uploadpagina en de tunnel zijn gesloten.',
        venceFecha: (cuando: string, restan: string) => `Verloopt op ${cuando} (${restan})`,
      },
      tunel: 'Tunnel',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (snel, zonder account)',
        ngrok: 'ngrok (met uw token)',
      },
      ngrokSinToken: 'ngrok heeft uw token nodig: sla het op in de tunnelopties van een site.',
      compartir: 'Delen…',
      modo: {
        enlace: 'Link (tunnel)',
        ftp: 'Lokaal netwerk via FTP',
        activo: 'Actief',
        irFtp: 'Delen op het lokale netwerk via FTP',
      },
      ftp: {
        avisoTitulo: 'FTP is niet versleuteld',
        aviso:
          'Gebruikersnaam, wachtwoord en bestanden gaan onversleuteld over het netwerk: iedereen erop kan ze zien. Gebruik het alleen op vertrouwde netwerken (thuis of op kantoor). Gebruik voor internet of openbare netwerken de link met tunnel.',
        explicacion:
          'Opent alleen tijdens het delen een FTP-server, met een nieuwe gebruikersnaam en wachtwoord voor deze keer. Computers op uw lokale netwerk maken verbinding met een FTP-client (FileZilla, WinSCP of Verkenner).',
        soloLectura:
          'Standaard alleen-lezen: bekijken en downloaden kan, maar niets wijzigen of verwijderen.',
        permitirSubir: 'Uploaden toestaan',
        permitirSubirAyuda:
          'Uploads gaan naar een nieuwe submap „Recibidos …” in de gedeelde map: met veilige namen, zonder iets te overschrijven, gemarkeerd als afkomstig van een andere computer en binnen deze limieten. Niets wordt verwijderd of hernoemd.',
        subirSoloCarpeta: 'Deel een map om uploaden toe te staan.',
        iniciar: 'Delen via FTP…',
        abriendo: 'FTP wordt geopend…',
        activa: 'Gedeeld op het lokale netwerk via FTP',
        direccion: 'Adres',
        copiarDireccion: 'FTP-adres kopiëren',
        usuario: 'Gebruiker',
        clave: 'Wachtwoord',
        mostrarClave: 'Tonen',
        ocultarClave: 'Verbergen',
        qr: 'QR-code van het FTP-adres',
        qrAviso: 'Bevat alleen het adres: het wachtwoord typt u bij het verbinden.',
        ayudaCliente:
          'Open op de andere computer het adres in Verkenner of een FTP-client (passieve modus) en typ de gebruikersnaam en het wachtwoord. Vraagt Windows naar de firewall, sta dan alleen privénetwerken toe.',
        subidaEn: (carpeta: string) => `Uploaden kan naar de map „${carpeta}”.`,
        confirmarTitulo: 'Delen op het lokale netwerk via FTP?',
        confirmarPregunta: 'Computers op uw lokale netwerk kunnen dit bekijken en downloaden:',
        confirmarAviso: (duracion: string) =>
          `Iedereen met de gebruikersnaam en het wachtwoord kan ${duracion} lang verbinden. FTP is niet versleuteld: gebruik het alleen op een vertrouwd netwerk. U kunt eerder stoppen met delen.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Iedereen met de gebruikersnaam en het wachtwoord kan ${duracion} lang verbinden en tot ${total} uploaden. FTP is niet versleuteld: gebruik het alleen op een vertrouwd netwerk. U kunt eerder stoppen met delen.`,
        confirmarBoton: 'Delen via FTP',
        fin: {
          vencio: 'FTP gesloten: de tijd is verstreken.',
          tope: 'FTP gesloten: de ontvangstlimiet is bereikt.',
        },
        finRed:
          'De FTP is gesloten: de computer is van netwerk gewisseld (ander lokaal IP) en het adres gold niet meer. Deel opnieuw om het nieuwe te krijgen.',
        entradaBloqueada: 'Adres 15 min geblokkeerd na te veel pogingen',
        intrusoPasv: 'Een andere computer probeerde het datakanaal te gebruiken (afgesloten)',
        posibleIncompleto:
          'FTP meldt de totale grootte niet: als de andere computer halverwege afbrak, kan het bestand onvolledig zijn. Vergelijk de grootte met het origineel.',
        registroAyuda:
          'Aanmeldingen, downloads en uploads van computers op uw netwerk (nooit het wachtwoord).',
        registroVacio: 'Nog niemand heeft verbinding gemaakt.',
        entrada: 'Aanmelding',
        entradaFallida: 'Aanmelding geweigerd',
        vacio: {
          titulo: 'Niets gedeeld via FTP',
          texto: 'Kies een map of bestand om te delen met computers op uw lokale netwerk.',
        },
      },
      sinFtp:
        'FTP wordt niet via een tunnel gedeeld: het is niet versleuteld en de tunnel draagt alleen HTTP.',
      vacio: {
        titulo: 'Er wordt niets gedeeld',
        texto:
          'Kies een map of een bestand om een tijdelijke openbare link te krijgen. Er wordt niets gepubliceerd totdat u het bevestigt.',
      },
      grandes:
        'Tekstbestanden of bestanden van onbekend type groter dan 8 MB worden niet gedeeld, omdat ze niet volledig gecontroleerd kunnen worden; afbeeldingen, audio, video en pakketten (zip, 7z, gz, pdf) wel. Ze staan gemarkeerd in de lijst.',
      comprimidos:
        'Een gecomprimeerd bestand (.zip, .7z, .gz) wordt gedeeld zoals het is, zonder erin te kijken: bevat het een .env-bestand of sleutels, dan worden die gepubliceerd.',
      confirmar: {
        titulo: 'Op internet delen',
        pregunta: 'Dit op internet publiceren?',
        rutaReal: 'Echt pad (koppelingen omgezet)',
        ruta: 'Exact pad',
        aviso: (dur) =>
          `Het is ${dur} openbaar op internet vanaf het moment dat de link klaar is. Iedereen met de link kan bekijken en downloaden wat er gedeeld wordt.`,
        boton: 'Op internet delen',
      },
      abriendo: 'Tunnel openen…',
      activa: 'Bezig met delen',
      enlace: 'Openbare link',
      copiar: 'Link kopiëren',
      qr: 'QR-code van de link',
      vence: (hasta, restan) => `Verloopt om ${hasta} (${restan})`,
      restan: (min) => (min <= 1 ? 'minder dan 1 minuut' : `${min} min`),
      dejar: 'Stoppen met delen',
      fin: {
        vencio: 'De tijd is om: de server en de tunnel zijn gesloten.',
        tunel: 'De tunnel is gesloten en het delen is gestopt.',
      },
      registro: {
        titulo: 'Toegangen',
        ayuda:
          'De laatste 200, alleen in het geheugen. De geheime code van de link wordt nooit getoond.',
        vacioTitulo: 'Nog geen toegangen',
        vacioTexto: 'Elke keer dat iemand de link opent, verschijnt dit hier.',
        col: {
          hora: 'Tijd',
          ip: 'IP',
          ruta: 'Pad',
          codigo: 'Code',
        },
        sinPermiso: '(zonder de juiste code)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'Uw verbinding',
        ayuda:
          'Hoe deze computer het netwerk bereikt. Gelezen op deze computer zonder iets naar het netwerk te sturen.',
        leyendo: 'Verbinding wordt gelezen…',
        sinConexion: 'Geen verbinding: geen enkele adapter bereikt het netwerk.',
        tipos: {
          wifi: 'Wifi',
          ethernet: 'Ethernet',
          vpn: 'VPN of tunnel',
          otro: 'Andere verbinding',
        },
        enUso: 'In gebruik',
        copiarIp: 'IP kopiëren',
        velocidad: 'Verbindingssnelheid',
        redWifi: 'Wifi-netwerk',
        red: 'Netwerk',
        mascara: 'Subnetmasker',
        ipv6Local: 'Link-local IPv6',
        puerta: 'Standaardgateway',
        dns: 'DNS-servers',
        asignacion: 'Toewijzing',
        dhcp: 'Automatisch (DHCP)',
        fija: 'Vast (handmatig)',
        vence: (fecha: string) => `lease tot ${fecha}`,
        perfil: 'Netwerkprofiel',
        masDetalles: 'Meer details',
        adaptador: 'Adapter',
        mac: 'MAC-adres',
        servidorDhcp: 'DHCP-server',
        obtenida: 'Lease verkregen',
        otras: (cantidad: number) => `Andere actieve verbindingen (${cantidad})`,
        sinSalida: 'Geen route naar het netwerk via deze adapter',
        ipPublica: 'Openbaar IP',
        verIpPublica: 'Openbaar IP tonen',
        ayudaIpPublica:
          'Bij een klik wordt een externe dienst (api.ipify.org) gevraagd met welk IP u op internet zichtbaar bent. Het wordt niet opgeslagen.',
      },
      explicacionResumen:
        'Bekijk uw netwerk zonder een computer te besturen: alleen lezen en opvragen',
      explicacion:
        'Bekijk uw netwerk zonder een apparaat te besturen: de mappen die deze computer deelt, de apparaten in het lokale netwerk en een snelheidstest. Er wordt alleen gelezen en opgevraagd: er is geen beheer op afstand, geen extern bureaublad en geen uitvoering op andere apparaten.',
      carpetas: {
        titulo: 'Gedeelde mappen van deze computer',
        ayuda:
          'Wat andere apparaten in het netwerk op deze computer kunnen openen. De beheershares van Windows (C$, ADMIN$, IPC$) zijn verborgen en kunnen hier niet worden verwijderd.',
        mostrarAdministrativas: 'Beheershares tonen',
        administrativa: 'Beheer',
        col: {
          nombre: 'Naam',
          ruta: 'Map',
          descripcion: 'Beschrijving',
          usuarios: 'Verbindingen',
          acciones: 'Acties',
        },
        dejar: 'Delen stoppen',
        vacioTitulo: 'Geen gedeelde mappen',
        vacioTexto: 'Er wordt geen map van deze computer in het netwerk gedeeld.',
        confirmar: {
          titulo: 'Het delen van een map stoppen',
          pregunta: (nombre: string) => `Het delen van “${nombre}” stoppen?`,
          efecto:
            'Andere apparaten zien deze map dan niet meer. De bestanden worden niet verwijderd of verplaatst.',
          uac: 'Hiervoor zijn beheerdersrechten nodig: Windows toont een melding van Gebruikersaccountbeheer (UAC) die u moet accepteren. Als u de melding annuleert of niet op tijd beantwoordt, wordt er niets gewijzigd.',
          entiendo:
            'Ik begrijp dat er beheerdersrechten worden gevraagd en dat de map niet meer wordt gedeeld.',
          boton: 'Doorgaan',
        },
        resultado: {
          quitada: (nombre: string) => `“${nombre}” wordt niet meer gedeeld.`,
          cancelado: 'De Windows-melding is geannuleerd: er is niets gewijzigd.',
          tiempo:
            'De tijd om de Windows-melding te accepteren is verstreken: er is niets gewijzigd.',
        },
      },
      equipos: {
        copiarIp: 'IP kopiëren',
        origen: {
          dns: 'Naam via omgekeerde DNS',
          netbios: 'Naam via NetBIOS',
          mdns: 'Naam via mDNS',
          este_equipo: 'Naam van deze computer',
        },
        estado: {
          enLinea: 'Online',
          soloArp: 'Gezien in de ARP-tabel',
          esteEquipo: 'Deze computer',
          puerta: 'Gateway',
          desconocido: 'Onbekend',
          suyo: 'Van u',
          ayudaSoloArp:
            'Deze computer heeft onlangs met hem gecommuniceerd, maar hij beantwoordde de ping niet: hij staat misschien uit of reageert niet.',
        },
        titulo: 'Apparaten in het lokale netwerk',
        ayuda:
          'Het lezen gebruikt de ARP-tabel van deze computer (de apparaten waarmee hij al heeft gecommuniceerd): het gaat direct en er wordt niets naar het netwerk verstuurd.',
        leer: 'Netwerk lezen',
        redActiva: 'Actief netwerk',
        perfil: {
          privado: 'privénetwerk',
          publico: 'openbaar netwerk',
          dominio: 'domeinnetwerk',
          desconocido: 'onbekend profiel',
        },
        publica:
          'In openbare netwerken worden geen andere apparaten verkend. Zo zet u het netwerk in Windows op Privé: Instellingen › Netwerk en internet › Eigenschappen › Netwerkprofiel.',
        tunel:
          'Het actieve netwerk is een VPN of een tunnel, dus er worden geen andere apparaten verkend.',
        ipEsteEquipo: 'IP-adres van dit apparaat',
        perfilDesconocido:
          'Er kon niet worden gecontroleerd of het netwerk privé of openbaar is, dus er worden geen andere apparaten verkend.',
        sinRed: 'Er is geen actief privénetwerk om te verkennen.',
        escanear: 'Apparaten zoeken',
        progreso: (hechos: number, total: number) =>
          `${hechos} van ${total} adressen gecontroleerd…`,
        escaneoListo: (cantidad: number, red: string) =>
          `Zoeken in ${red} voltooid: ${cantidad} apparaten in de lijst.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Zoeken geannuleerd na het controleren van ${hechos} van ${total} adressen.`,
        vacioTitulo: 'Geen apparaten om te tonen',
        vacioTexto:
          'Klik op “Netwerk lezen” om de apparaten te zien die deze computer al kent, zonder iets naar het netwerk te sturen. Hebt u dat al gedaan, probeer dan “Apparaten zoeken”.',
        col: {
          estado: 'Status',
          ip: 'IP-adres',
          nombre: 'Naam',
          mac: 'MAC',
          fabricante: 'Fabrikant',
        },
        ping: 'Ping uitvoeren',
        verCarpetas: 'Mappen bekijken',
        ayudaDesconocido:
          'U hebt het niet als het uwe gemarkeerd: het kan een indringer in uw netwerk zijn.',
        esMio: 'Is van mij',
        quitarConocido: 'Uit mijn apparaten verwijderen',
        alias: 'Alias',
        aliasTitulo: 'Geef dit apparaat een naam',
        aliasAyuda:
          'Een naam om het in de lijst te herkennen (bijv. «Telefoon van Ana» of «Woonkamer-tv»). Alleen u ziet hem, op deze computer.',
        bloquear: 'Blokkeren in mijn router',
        guiaBloqueo: {
          titulo: 'Dit apparaat in uw router blokkeren',
          intro:
            'De betrouwbare manier om een indringer buiten te sluiten is via het paneel van uw router, dat van u is: zo blijft hij echt buiten, niet alleen zolang uw apparaat aanstaat. WolfCore Dev verbreekt de verbinding van andere apparaten niet (dat zou een aanval zijn); de echte blokkade doet de router.',
          pasos: [
            'Kopieer het MAC-adres van het apparaat met de knop hieronder.',
            'Open het paneel van uw router. Meestal vraagt het om gebruikersnaam en wachtwoord, die op een sticker op de router staan.',
            'Zoek naar «Toegangscontrole», «MAC-filter» of de lijst met verbonden apparaten.',
            'Voeg dat MAC-adres toe aan de blokkeerlijst, of wijzig het wifi-wachtwoord (WPA2/WPA3) zodat onbekende apparaten niet meer binnenkomen.',
          ],
          abrir: 'Router openen',
          copiarMac: 'MAC kopiëren',
          sinRouter: 'De router van dit netwerk staat niet in de lijst. Lees het netwerk opnieuw.',
          cerrar: 'Begrepen',
        },
        confirmar: {
          nombres:
            'Om de namen te achterhalen wordt alleen naar de gevonden computers een naamopvraag (DNS, NetBIOS en mDNS) gestuurd. Maximaal 16 tegelijk en 40 adressen per seconde.',
          titulo: 'Apparaten in uw netwerk zoeken',
          texto: (red: string, cantidad: number) =>
            `Naar elk van de ${cantidad} adressen van ${red} wordt een ping gestuurd, een voor een en met beperkte snelheid, om apparaten te vinden.`,
          adaptador: (nombre: string) => `Netwerkadapter: ${nombre}.`,
          limites:
            'Alleen uw actieve privénetwerk wordt verkend (hoogstens 254 adressen). Er worden geen poorten getest en er wordt geen toegang tot een apparaat verkregen. U kunt op elk moment annuleren.',
          boton: 'Apparaten zoeken',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${recibidos} van ${enviados} antwoorden · gemiddeld ${media} ms`,
        sinRespuesta: (enviados: number) => `0 van ${enviados} · geen antwoord`,
      },
      recursos: {
        titulo: (ip: string) => `Gedeelde mappen van ${ip}`,
        vacio: 'Dit apparaat deelt geen zichtbare mappen.',
        ayuda:
          'Ze worden geopend in Verkenner. Vraagt het apparaat om een gebruikersnaam en wachtwoord, dan vraagt Windows erom, niet deze toepassing.',
        abrir: 'Openen',
        fallo: {
          denegado: 'Het apparaat toont zijn mappen niet zonder inloggegevens.',
          inaccesible: 'Er kon geen verbinding met het apparaat worden gemaakt.',
          error: 'De mappen van dat apparaat konden niet worden opgevraagd.',
        },
      },
      velocidad: {
        titulo: 'Snelheidstest',
        ayuda: (mb: number) =>
          `Meet de latentie en de download- en uploadsnelheid van uw internetverbinding. Er worden ongeveer ${mb} MB aan gegevens gebruikt.`,
        nota: 'Deze test meet de werkelijke snelheid van uw verbinding op dit moment, naar Cloudflare. Die kan lager zijn dan het abonnement bij uw provider (50, 100 of 200 Mb): wifi, het tijdstip van de dag en andere aangesloten apparaten spelen mee. Sluit de computer voor een vergelijking aan met een kabel.',
        medir: 'Snelheid meten',
        fases: {
          latencia: 'Latentie wordt gemeten…',
          bajada: 'Download wordt gemeten…',
          subida: 'Upload wordt gemeten…',
        },
        latencia: 'Latentie',
        bajada: 'Download',
        subida: 'Upload',
        cancelada: 'Meting geannuleerd: wat tot nu toe is gemeten, wordt getoond.',
        incompleta:
          'Een van de metingen heeft de tijdslimiet bereikt: die waarde is bij benadering.',
        confirmar: {
          titulo: 'De snelheid meten',
          texto: (bajada: number, subida: number, total: number) =>
            `Er worden ongeveer ${bajada} MB gedownload en ongeveer ${subida} MB geüpload naar Cloudflare (speed.cloudflare.com): in totaal ongeveer ${total} MB aan gegevens. Heeft uw verbinding een datalimiet, houd dan rekening met dit verbruik.`,
          privacidad:
            'Er worden geen gegevens van u verstuurd: wat wordt geüpload zijn nullen. U kunt op elk moment annuleren.',
          boton: 'Meten',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Elk blok is een map of een bestand en de oppervlakte is evenredig met de ingenomen ruimte. Klik op een map om erin te gaan en gebruik „Een niveau omhoog” of het pad erboven om terug te keren. De kleuren geven het bestandstype aan.',
        subir: 'Een niveau omhoog',
        entrar: 'Deze map openen',
        camino: 'Waar u bent',
        sinBloques: 'Hier valt niets te tekenen: de map is leeg of alles erin is erg klein.',
        tipos: 'Kleuren per bestandstype',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (${delActual} van de huidige map, ${deTotal} van het totaal)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen: 'Wat ruimte inneemt: leest alleen namen en groottes en wijzigt niets',
      explicacion:
        'Toont wat ruimte inneemt op een station of in een map. Leest alleen namen en groottes (nooit inhoud), volgt geen koppelingen of junctions en werkt in een apart proces. Het verwijdert, verplaatst of wijzigt niets.',
      unidades: 'Stations',
      unidad: (ruta, etiqueta) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre, total) => `${libre} vrij van ${total}`,
      sinUnidades: 'De lijst met stations kon niet worden gelezen. U kunt een map kiezen.',
      elegirCarpeta: 'Map kiezen…',
      analizando: 'Analyseren…',
      leyendo: 'Lezen',
      progreso: (archivos, carpetas, bytes) =>
        `${archivos} bestanden · ${carpetas} mappen · ${bytes}`,
      cancelar: 'Annuleren',
      cancelado: 'Analyse geannuleerd.',
      resumen: (total, archivos, carpetas) =>
        `${total} in ${archivos} bestanden en ${carpetas} mappen`,
      duracion: (segundos) => `Het duurde ${segundos} s.`,
      vistas: {
        mapa: 'Kaart',
        arbol: 'Boom',
        carpetas: 'Mappen',
        archivos: 'Bestanden',
        extensiones: 'Extensies',
        barras: 'Balken',
      },
      arbolAyuda:
        'Gesorteerd op grootte. Alleen mappen en bestanden die minstens 0,5% van het totaal wegen worden getoond; de rest wordt samengevat onder "Overige".',
      carpetasAyuda:
        'De 50 mappen met het meeste eigen gewicht: wat de bestanden wegen die ze rechtstreeks bevatten, zonder hun submappen.',
      archivosAyuda: 'De 50 grootste bestanden.',
      extensionesAyuda:
        'De 20 extensies die de meeste ruimte innemen; de rest gaat naar "Overige extensies".',
      col: {
        tipo: 'Type',
        uso: 'Gebruikte ruimte',
        nombre: 'Naam',
        tamano: 'Grootte',
        porcentaje: 'Van totaal',
        archivos: 'Bestanden',
        ruta: 'Pad',
        extension: 'Extensie',
      },
      otros: (n) => `Overige (${n} kleine bestanden)`,
      sinExtension: '(geen extensie)',
      otrasExtensiones: 'Overige extensies',
      expandir: (nombre) => `${nombre} uitklappen`,
      contraer: (nombre) => `${nombre} inklappen`,
      abrir: 'Openen in Verkenner',
      copiar: 'Pad kopiëren',
      denegada: 'Kon niet worden gelezen',
      avisos: {
        enlaces: (n) =>
          `${n} ${n === 1 ? 'koppeling of junction is' : 'koppelingen of junctions zijn'} niet gevolgd en ${n === 1 ? 'telt' : 'tellen'} als 0.`,
        denegados: (n) =>
          `${n} ${n === 1 ? 'item kon' : 'items konden'} niet worden gelezen (geen toestemming, of gewijzigd tijdens de analyse). Zonder beheerdersrechten kunnen sommige systeemmappen niet worden gelezen: dit hulpmiddel vraagt er niet om.`,
        enlacesDuros: (n) =>
          `${n} ${n === 1 ? 'extra naam' : 'extra namen'} van bestanden met harde koppelingen ${n === 1 ? 'is' : 'zijn'} niet dubbel geteld.`,
        enlacesDurosIncompleto:
          'Er waren zoveel harde koppelingen dat het register vol raakte: het totaal kan sommige bestanden dubbel tellen.',
        truncado: 'De maximale diepte is bereikt: sommige mappen zijn niet meegeteld.',
        tamanoLogico:
          'De groottes zijn logisch (wat elk bestand opgeeft), niet de gebruikte schijfruimte: bestanden van OneDrive die alleen online staan, gecomprimeerde bestanden en sparse-bestanden kunnen afwijken.',
        verEnlaces: 'De niet gevolgde koppelingen tonen',
      },
      limpieza: {
        titulo: 'Ruimte vrijmaken',
        texto:
          'Dit hulpmiddel meet alleen. Om tijdelijke bestanden en te hergenereren caches of ongebruikte dienstversies te verwijderen, gebruikt u wat al bestaat:',
        temporales: 'Schijfopruiming',
        versiones: 'Ongebruikte versies (Diensten)',
      },
      vacio: {
        titulo: 'Nog geen analyse',
        texto:
          'Kies een station of een map om te zien wat ruimte inneemt. Er wordt niets gewijzigd.',
      },
      sinContenido: {
        titulo: 'Niets om te tellen',
        texto: 'Die map bevat geen leesbare bestanden.',
      },
      barras: {
        ayuda:
          'Elke rij is een map of bestand in de huidige map, van groot naar klein, met percentage en grootte. Klik op een map (met ›) om erin te gaan en gebruik „Eén niveau omhoog” of het pad bovenaan om terug te gaan. De ring vat de verdeling alleen samen.',
        resto: (n: string, total: string) => `En nog ${n} kleinere items (${total} in totaal)`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Vergelijkt twee mappen zonder iets erin te wijzigen',
      explicacion:
        'Vergelijkt twee mappen zonder er iets in te wijzigen: wat alleen in de ene staat, alleen in de andere en wat verschilt. Volgt geen koppelingen en werkt in een apart proces.',
      carpetaA: 'Map A',
      carpetaB: 'Map B',
      elegir: 'Map kiezen',
      sinElegir: 'Niet gekozen',
      comparar: 'Vergelijken',
      comparando: 'Vergelijken…',
      cancelar: 'Annuleren',
      cancelada: 'Vergelijking geannuleerd.',
      iguales: 'De twee mappen zijn gelijk.',
      grupoSoloA: 'Alleen in A',
      grupoSoloB: 'Alleen in B',
      grupoDistintos: 'Verschillend',
      grupo: (nombre, n) => `${nombre} (${n})`,
      vacio: 'Geen',
      resumen: (a, b, iguales) => `A: ${a} bestanden · B: ${b} bestanden · ${iguales} identiek`,
      truncado: 'Een limiet is bereikt (bestanden, diepte of grootte): de lijst is niet volledig.',
      recortado: (mostrados, total) =>
        `Er zijn meer bestanden dan getoond (${mostrados} van ${total}).`,
      sinComparar: (n) =>
        `${n} grote bestanden met dezelfde grootte zijn niet op inhoud vergeleken.`,
      omitidos: (n) => `${n} koppelingen, junctions of speciale items zijn overgeslagen.`,
      motivoTamano: 'andere grootte',
      motivoContenido: 'zelfde grootte, andere inhoud',
      tamano: (a, b) => `A: ${a} · B: ${b}`,
      elegirArchivo: 'Kies een "verschillend" bestand uit de lijst om het verschil te zien.',
      soloEnUno: (lado) => `Dit bestand bestaat alleen in ${lado}.`,
      cargando: 'Bestanden lezen…',
      binario: 'De bestanden verschillen, maar zijn geen tekst: de diff wordt niet getoond.',
      sensible:
        'Gevoelig bestand (.env, sleutels of echte gegevens): het verschilt, maar de inhoud wordt niet getoond. U kunt het in de editor openen, die om een versterkte bevestiging vraagt.',
      tope: (kb) =>
        `De bestanden verschillen, maar zijn groter dan ${kb} KB: de tekstdiff wordt niet getoond.`,
      demasiadoDistinto:
        'De bestanden verschillen zo sterk dat de regel-voor-regel-diff niet wordt getoond.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'gemengde regeleindes',
        ninguno: 'geen regeleindes',
      },
      saltosDistintos: (a, b) => `Regeleindes: A gebruikt ${a} en B gebruikt ${b}.`,
      soloSaltos:
        'De tekst van de regels is gelijk: alleen de regeleindes (inclusief die aan het eind van het bestand) of de BOM verschillen.',
      resumenArchivo: (agregadas, quitadas) =>
        `${agregadas} regels toegevoegd, ${quitadas} verwijderd`,
      truncadoArchivo: 'Alleen de eerste regels worden getoond.',
      lineasIguales: (n) => `… ${n} identieke regels …`,
      abrirA: 'A openen in de editor',
      abrirB: 'B openen in de editor',
      atajos: '↑ ↓ om te bewegen, Enter om het verschil te zien, Esc om te annuleren.',
      listaAria: (grupo) => `Bestanden: ${grupo}`,
      detalleAria: 'Bestandsverschillen',
    },
    clienteHttp: {
      mas: 'Meer',
      pestanas: {
        etiqueta: 'Secties van de HTTP-client',
        peticion: 'Verzoek',
        coleccion: 'Collectie',
        historial: 'Geschiedenis',
        entornos: 'Omgevingen',
      },
      entorno: 'Omgeving',
      sinEntorno: 'Geen omgeving',
      metodo: 'Methode',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/pad of {{base}}/pad',
      enviar: 'Verzenden',
      enviarAtajo: 'Verzenden (Ctrl+Enter)',
      cancelar: 'Annuleren',
      nueva: 'Nieuw',
      guardar: 'Opslaan in collectie',
      nombre: 'Naam',
      nombrePlaceholder: 'Naam van het verzoek',
      guardada: 'Verzoek opgeslagen',
      ayudaVariables: 'Gebruik {{variable}} om waarden uit de geselecteerde omgeving te halen.',
      secciones: {
        params: 'Parameters',
        cabeceras: 'Headers',
        cuerpo: 'Body',
        auth: 'Authenticatie',
        opciones: 'Opties',
      },
      par: {
        clave: 'Naam',
        valor: 'Waarde',
        agregar: 'Rij toevoegen',
        quitar: 'Rij verwijderen',
        activa: 'Rij actief',
        falta: 'Het geheim ontbreekt: typ het om te kunnen verzenden.',
      },
      cuerpo: {
        tipo: 'Bodytype',
        ninguno: 'Geen',
        json: 'JSON',
        form: 'Formulier (urlencoded)',
        multipart: 'Multipart (alleen tekst)',
        raw: 'Ruwe tekst',
        tipoContenido: 'Content-Type',
        texto: 'Inhoud',
        multipartAyuda: 'Alleen tekstvelden: er worden geen bestanden van de schijf verzonden.',
      },
      auth: {
        tipo: 'Type',
        ninguna: 'Geen',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API-sleutel',
        token: 'Token',
        usuario: 'Gebruiker',
        clave: 'Wachtwoord',
        nombre: 'Naam van header of parameter',
        en: 'Verzenden in',
        cabecera: 'Header',
        query: 'Querystring',
        ayuda:
          'De waarde wordt door het systeem versleuteld opgeslagen; de collectie, de geschiedenis en de omgevingen bewaren alleen een verwijzing.',
      },
      secreto: {
        guardado: 'Opgeslagen (versleuteld). Typ om te vervangen.',
        mostrar: 'Tonen',
        ocultar: 'Verbergen',
        quitar: 'Verwijderen',
        valor: 'Opgeslagen waarde',
        porNombre: 'Het wordt versleuteld opgeslagen omdat de naam op een geheim lijkt.',
      },
      opciones: {
        plazo: 'Time-out (seconden)',
        plazoAyuda: 'Van 1 tot 120 seconden.',
        ignorarCert: 'Certificaatfouten negeren voor dit verzoek',
        ignorarAviso:
          'Gevaarlijk: de verbinding wordt niet meer geverifieerd. Geldt alleen voor dit verzoek en zijn host. WolfCore-.test-sites worden al met een eigen CA geverifieerd.',
        limites:
          'Antwoord tot 10 MB en maximaal 10 omleidingen. Geen opgeslagen cookies en geen systeemproxy.',
      },
      respuesta: {
        enviando: 'Verzenden…',
        estado: 'Status',
        tiempo: 'Tijd',
        tamano: 'Grootte',
        cuerpo: 'Body',
        cabeceras: 'Headers',
        redirecciones: 'Omleidingen',
        vacioTitulo: 'Nog geen antwoord',
        vacioTexto: 'Typ een URL en druk op Verzenden. Het verzoek gaat uit van WolfCore Dev.',
        binario: (bytes, tipo) => `Binair van ${bytes} bytes, type ${tipo || 'onbekend'}.`,
        sinCuerpo: 'Het antwoord heeft geen body.',
        truncada: 'Het antwoord overschreed 10 MB: het is afgekapt en onvolledig.',
        parcial: (mostrados) => `De eerste ${mostrados} tekens worden getoond.`,
        sinRedirecciones: 'Er waren geen omleidingen.',
        salto: (n) => `Stap ${n}`,
        urlFinal: 'Definitieve URL',
        certIgnorado: 'Certificaatfouten zijn voor dit verzoek genegeerd.',
        caWolf: 'Geverifieerd met de CA van WolfCore Dev.',
        copiar: 'Body kopiëren',
        copiado: 'Body gekopieerd',
        formato: 'Opgemaakte JSON',
        crudo: 'Originele tekst',
      },
      curl: {
        copiar: 'Kopiëren als curl',
        incluir: 'Inloggegevens opnemen',
        incluirAyuda:
          'Uitgevinkt verschijnen geheime waarden als <secreto>. Aangevinkt bevat het commando de echte inloggegevens.',
        copiado: 'curl-commando gekopieerd',
        importar: 'curl importeren',
        importarTitulo: 'Een curl-commando importeren',
        importarAyuda:
          'Plak een curl-commando. Het wordt alleen als tekst gelezen: er wordt niets uitgevoerd. Inloggegevens gaan naar de versleutelde opslag.',
        importarPlaceholder:
          "curl -X POST https://api.example.test/pad -H 'Accept: application/json'",
        importarBoton: 'Importeren',
        importada: 'Verzoek in de collectie geïmporteerd',
        avisos: {
          opcion_ignorada: (d) => `Optie genegeerd: ${d}`,
          archivo_ignorado: (d) => `Bestanden van de schijf worden niet gelezen: ${d}`,
          inseguro_ignorado:
            '-k/--insecure is genegeerd. Hebt u het nodig, schakel dan "Certificaatfouten negeren" handmatig in.',
          comando_cortado: 'Alles na een shell-operator (|, ;, &, >) is genegeerd.',
          sin_evaluar:
            'De tekst bevatte $(…), backticks of shellvariabelen: ze worden niet geëvalueerd en blijven als tekst staan.',
          url_sin_esquema: 'De URL had geen schema: http:// is gebruikt.',
          varias_urls: (d) => `Een extra argument is genegeerd: ${d}`,
          cabecera_invalida: (d) => `Een ongeldige header is genegeerd: ${d}`,
          secretos_guardados:
            'De geïmporteerde inloggegevens zijn versleuteld opgeslagen; de collectie bewaart alleen hun verwijzing.',
        },
      },
      coleccion: {
        vacioTitulo: 'De collectie is leeg',
        vacioTexto:
          'Sla een verzoek op of importeer een curl-commando om het bij de hand te hebben.',
        abrir: 'Openen',
        borrar: 'Verwijderen',
        borrada: 'Verzoek verwijderd',
      },
      historial: {
        vacioTitulo: 'Geen geschiedenis',
        vacioTexto:
          'De laatste 100 verzoeken blijven hier, zonder inloggegevens: gevoelige headers verschijnen als ***.',
        abrir: 'Openen',
        limpiar: 'Geschiedenis wissen',
        sinRespuesta: 'Geen antwoord',
      },
      entornos: {
        vacioTitulo: 'Geen omgevingen',
        vacioTexto:
          'Een omgeving definieert variabelen zoals {{base}} of {{token}}. Als geheim gemarkeerde worden versleuteld opgeslagen.',
        nuevo: 'Nieuwe omgeving',
        nombre: 'Naam van de omgeving',
        variable: 'Variabele',
        valor: 'Waarde',
        secreta: 'Geheim',
        agregar: 'Variabele toevoegen',
        quitar: 'Variabele verwijderen',
        guardar: 'Omgeving opslaan',
        guardado: 'Omgeving opgeslagen',
        borrar: 'Omgeving verwijderen',
        borrado: 'Omgeving verwijderd',
        usar: 'Deze omgeving gebruiken',
        activo: 'Actief',
        sinNombre: 'Typ een naam voor de omgeving.',
      },
    },
    imagenes: {
      accionRedimensionar: 'Formaat wijzigen',
      accionVectorizar: 'Vectoriseren naar SVG',
      accionMejorar: 'Verbeteren met AI',
      redimModo: 'Hoe het formaat wijzigen',
      porPixeles: 'In pixels',
      porPorcentaje: 'In procenten',
      porDpi: 'Op DPI',
      anchoPx: 'Breedte (px)',
      altoPx: 'Hoogte (px)',
      mantener: 'Verhoudingen behouden',
      porcentajeEtiqueta: 'Percentage',
      dpiOrigen: 'Bron-DPI',
      dpiDestino: 'Doel-DPI',
      sufijoEtiqueta: 'Achtervoegsel van de kopie',
      copiaAviso: (s) =>
        `Naast het origineel wordt een kopie met het achtervoegsel “${s}” opgeslagen. Het origineel wordt nooit gewijzigd of overschreven; bestaat de naam al, dan wordt (1) toegevoegd.`,
      tamanoResultado: (a, b) => `Resultaat: ${a}×${b} px`,
      redimensionar: 'Formaat wijzigen',
      redimensionando: 'Formaat wordt gewijzigd…',
      elegirLote: 'Meerdere afbeeldingen kiezen…',
      loteElegidas: (n) => (n === 1 ? '1 afbeelding gekozen' : `${n} afbeeldingen gekozen`),
      loteProgreso: (h, total) => `Afbeelding ${h} van ${total}`,
      loteResumen: (ok, mal) => {
        const c = ok === 1 ? 'Klaar: 1 kopie gemaakt' : `Klaar: ${ok} kopieën gemaakt`;
        return mal === 0 ? `${c}.` : `${c} en ${mal} met fout.`;
      },
      detener: 'Stoppen',
      copiaCreada: (archivo) => `Kopie gemaakt: ${archivo}`,
      midiendo: 'De snelheid van deze computer wordt gemeten…',
      tiempoEstimado: (d) => `Geschatte tijd: ${d}`,
      colores: 'Kleuren',
      detalle: 'Detail',
      detalleBajo: 'Laag',
      detalleMedio: 'Gemiddeld',
      detalleAlto: 'Hoog',
      vectorizar: 'Vectoriseren',
      vectorizando: 'Overtrekken…',
      vectorAviso:
        'De afbeelding wordt vóór het overtrekken verkleind tot 1200 px aan de langste zijde. Dit werkt goed met logo’s, tekeningen en schermafbeeldingen met weinig kleuren; een foto wordt weinig getrouw en het bestand kan groot worden.',
      trazados: (n) => (n === 1 ? '1 pad' : `${n} paden`),
      guardarSvg: 'SVG opslaan',
      errorVectorizar: 'Deze afbeelding kon niet worden gevectoriseerd (mogelijk te veel detail).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Factor',
      mejoraTipo: 'Type afbeelding',
      tipoFoto: 'Foto',
      tipoDibujo: 'Tekening',
      mejoraConIa: (gpu) =>
        `De AI draait op uw videokaart (${gpu}). Er verlaat niets deze computer.`,
      avisoNoInstalada:
        'Het AI-verbeterprogramma is niet geïnstalleerd. Intussen wordt de klassieke methode (Lanczos) gebruikt: die vergroot de afbeelding, maar is GEEN AI en verzint geen nieuw detail.',
      avisoSinGpu:
        'Er is geen Vulkan-compatibele videokaart gevonden. De klassieke methode (Lanczos) wordt gebruikt: die vergroot de afbeelding, maar is GEEN AI en verzint geen nieuw detail.',
      avisoAlterada:
        'Het verbeterprogramma is na de installatie gewijzigd en wordt niet gebruikt. De klassieke methode (Lanczos) wordt gebruikt: die vergroot de afbeelding, maar is GEEN AI.',
      mejoraDescarga:
        'Optionele download van het officiële programma (GitHub-release van het project), gecontroleerd met de SHA-256-vingerafdruk. Het is enkele MB groot en uw afbeeldingen verlaten de computer niet.',
      instalarMejora: 'Verbeterprogramma installeren',
      instalandoMejora: 'Installeren…',
      mejoraHonesta:
        'AI voegt aannemelijk detail toe; ze herstelt niet wat de afbeelding niet had. Bij kleine tekst of gezichten kan ze trekken verzinnen: controleer het resultaat.',
      mejorar: 'Verbeteren',
      mejorando: 'Verbeteren…',
      cancelarMejora: 'Annuleren',
      mejoraCancelada: 'Verbetering geannuleerd.',
      resultadoIa: (s) => `Met AI verbeterd in ${s} s.`,
      resultadoClasico: 'Vergroot met de klassieke methode (Lanczos). Dit is geen AI.',
      sufijoMejorada: '-enhanced',
      nombreCaptura: 'schermafbeelding',
    },
    nit: {
      explicacionResumen: 'Zo wordt het controlecijfer berekend',
      explicacion:
        'De DIAN vermenigvuldigt elk cijfer van het NIT, van rechts naar links, met 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 en 71, telt de producten op en deelt door 11. Is de rest 0 of 1, dan is dat het cijfer; anders is het cijfer 11 min de rest. De berekening gebeurt hier: het RUT wordt niet geraadpleegd.',
      etiqueta: 'NIT (zonder controlecijfer)',
      marcador: 'Bijv. 800.197.268',
      formatos:
        'U kunt het met punten, komma’s of spaties typen. Voegt u een streepje en een cijfer toe (800197268-4), dan wordt dat cijfer gecontroleerd.',
      dv: 'Controlecijfer',
      completo: 'Volledig NIT',
      copiar: 'NIT kopiëren',
      copiarSinPuntos: (nit) => `${nit} kopiëren`,
      dvCorrecto: (dv) => `Het ingevoerde cijfer (${dv}) klopt.`,
      dvIncorrecto: (escrito, correcto) =>
        `Het ingevoerde cijfer (${escrito}) klopt niet: het juiste is ${correcto}.`,
      errores: {
        caracteres:
          'Typ alleen cijfers (punten, komma’s, spaties en een streepje vóór het controlecijfer zijn toegestaan).',
        largo: 'Een NIT heeft hoogstens 15 cijfers.',
        dv: 'Na het streepje komt maar één cijfer.',
      },
      calculoTitulo: 'Berekening tonen',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. ${suma} gedeeld door 11 geeft rest ${residuo}, dus het cijfer is ${dv}.`,
      cedulaTitulo: 'De cédula heeft geen controlecijfer.',
      cedula:
        'Het controlecijfer bestaat alleen voor het NIT. Ook als een particulier zijn cédulanummer als NIT gebruikt, hoort het cijfer bij het NIT (het staat op het RUT), niet bij de cédula.',
      privacidad: 'Niets van wat u typt verlaat de computer of wordt opgeslagen.',
    },
    listaComas: {
      explicacionResumen: 'Waarvoor dient het',
      explicacion:
        'Plak een Excel-kolom (één per regel) en u krijgt de waarden gescheiden door komma’s, klaar voor een SQL-query (WHERE id IN (…)) of een cel. Plakt u tekst die gescheiden is door komma’s, puntkomma’s of tabs, dan wordt het een lijst, één per regel. De richting wordt automatisch herkend en alles wordt hier omgezet, zonder verbinding.',
      ejemplo:
        'Voorbeeld: een kolom met 101, 102 en 103 wordt „101,102,103”; met „In IN ( … ) zetten” wordt het „IN (101,102,103)”, klaar om in een WHERE te plakken.',
      probarEjemplo: 'Probeer een voorbeeld',
      entrada: 'Invoertekst',
      marcador: 'Plak hier een Excel-kolom of kommagescheiden tekst',
      salida: 'Resultaat',
      formas: {
        lineas: 'één per regel',
        tabulador: 'gescheiden door tabs',
        puntoComa: 'gescheiden door puntkomma’s',
        punto: 'gescheiden door punten',
        coma: 'gescheiden door komma’s',
        uno: 'één element',
        vacio: 'leeg',
      },
      direcciones: {
        aComas: 'lijst → kommagescheiden',
        aLista: 'gescheiden → lijst (één per regel)',
      },
      estado: (forma, direccion) => `Invoer: ${forma}. Omzetting: ${direccion}.`,
      forzada: '(handmatig gekozen)',
      invertir: 'Richting omdraaien',
      automatica: 'Automatische richting',
      intercambiar: 'Wisselen',
      opciones: {
        separador: 'Scheidingsteken',
        comillas: 'Aanhalingstekens',
        escapar: "Interne aanhalingstekens escapen (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Dubbele verwijderen',
        quitarVacios: 'Lege verwijderen',
        recortar: 'Spaties verwijderen',
        ordenar: 'Sorteren',
        envolverIn: 'In IN ( … ) zetten voor SQL',
      },
      separadores: {
        coma: 'Komma (,)',
        comaEspacio: 'Komma en spatie (, )',
        puntoComa: 'Puntkomma (;)',
        punto: 'Punt (.)',
        tabulador: 'Tab',
        saltoLinea: 'Regeleinde',
      },
      comillasOpciones: {
        auto: 'Automatisch',
        ninguna: 'Geen',
        simples: "Enkel ('SQL')",
        dobles: 'Dubbel (")',
      },
      numeros:
        'Alle elementen zijn getallen: met „Automatisch” en in SQL-modus staan ze zonder aanhalingstekens. Kies „Enkel” als de kolom tekst is.',
      elementos: (n) => (n === 1 ? '1 element' : `${n} elementen`),
      duplicados: (n) => `Dubbele verwijderd: ${n}`,
      vacios: (n) => `Lege verwijderd: ${n}`,
      copiar: 'Resultaat kopiëren',
      sinResultado: 'Typ of plak hierboven een tekst.',
      privacidad:
        'Alles wordt op deze computer omgezet: niets verlaat hem en niets wordt opgeslagen.',
    },
    aparienciaTerm: {
      titulo: 'Acryleffect en dekking',
      ayuda:
        'Wordt gewijzigd in de standaardwaarden van alle Windows Terminal-profielen (useAcrylic en opacity). U ziet de wijziging vóór het schrijven, er blijft een kopie met datum en alleen die twee sleutels veranderen.',
      sinTerminal:
        'De instellingen van Windows Terminal zijn niet gevonden: het is niet geïnstalleerd of nooit geopend. Installeer het via de Microsoft Store, open het één keer en kom hier terug.',
      acrilico: 'Acryleffect (doorschijnende, vervaagde achtergrond)',
      opacidad: (n) => `Dekking: ${n}%`,
      muestraNota:
        'Benaderend voorbeeld: de echte terminal hangt af van Windows en uw bureaubladachtergrond.',
      actual: (acrilico, opacidad) => `Nu: acryl ${acrilico}, dekking ${opacidad}%`,
      si: 'aan',
      no: 'uit',
      sinArchivo: 'Niet geïnstalleerd of nooit geopend.',
      noEditable: 'De settings.json kan niet veilig worden bewerkt: die wordt niet gewijzigd.',
      aplicar: (nombre) => `Toepassen op ${nombre}`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `Controle bezig sinds ${s} s. De controles van firewall en antivirus kunnen tot 15 seconden duren.`,
    perfilesFirewall: {
      Private: 'privé',
      Public: 'openbaar',
      Domain: 'domein',
      Any: 'alle',
    },
    revisiones: {
      virtualizacion: 'Geïsoleerde omgeving',
      discos: 'Gezondheid van de schijven',
    },
    evidencias: {
      proceso_aislado: 'Pakket: {paquete}',
      copia_aislada: 'Geïsoleerde kopie: {ruta}',
      disco_modelo: '{modelo} (schijf {numero})',
      disco_estado: 'Windows meldt de status {estado}.',
      disco_operacional: 'Operationele status: {estado}.',
      disco_errores: 'Niet-gecorrigeerde fouten: {lectura} bij lezen en {escritura} bij schrijven.',
      disco_prediccion: 'De schijf voorspelt een storing (SMART).',
      disco_desgaste: 'Slijtage van {desgaste}% (drempel: {umbral}%).',
      disco_temperatura: 'Temperatuur van {temperatura} °C (limiet: {limite} °C).',
      disco_corregidos: 'Gecorrigeerde leesfouten zijn toegenomen (in totaal {cantidad}).',
      disco_repuesto:
        'De beschikbare reserve van de NVMe daalde naar {repuesto} % (het alarm van de fabrikant ligt bij {umbralRepuesto} %).',
      disco_medio: 'De NVMe-schijf registreert {medio} media- en gegevensintegriteitsfouten.',
      disco_nvme:
        'De NVMe-schijf gaf zijn eigen kritieke waarschuwing (weinig reserve, temperatuur, verminderde betrouwbaarheid of alleen-lezen).',
      texto: '{texto}',
      puerto_dueno: 'Poort {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Poort {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Gereserveerd bereik {desde}-{hasta} (omvat {puerto})',
      ca_vencida: 'De CA is {dias} dagen geleden verlopen',
      ca_por_vencer: 'De CA verloopt over {dias} dagen',
      certificado_vencido: 'Het certificaat voor {dominio} is {dias} dagen geleden verlopen',
      certificado_por_vencer: 'Het certificaat voor {dominio} verloopt over {dias} dagen',
      firefox_perfiles: 'Firefox-profielen zonder vertrouwen:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (geopend)',
      firefox_perfil_fuera: '{perfil} (buiten de Firefox-map)',
      hosts_ilegible: '{ruta}: kon niet worden gelezen ({motivo})',
      hosts_codificacion: '{ruta}: codering {codificacion}',
      hosts_bloques: '{ruta}: {bloques} blokken van WolfCore Dev',
      hosts_sin_cierre: '{ruta}: een blok van WolfCore Dev heeft geen sluitmarkering',
      hosts_faltan: 'Ontbreken in hosts: {dominios}',
      hosts_solo_lectura: '{ruta}: kenmerk alleen-lezen',
      path_repetidas: 'Herhaald: {entradas}',
      path_delante: '{entrada} staat vóór de hulpmiddelen van WolfCore Dev en bevat ook {programa}',
      antivirus_sin_leer:
        'De antivirus is actief; de uitsluitingen ervan konden niet worden gelezen (beheerder nodig).',
      antivirus_sin_exclusion:
        'De antivirus is actief en de gegevensmap van WolfCore Dev is niet uitgesloten.',
      enlazador_ausente: 'De C++-hulpmiddelen van Visual Studio Build Tools zijn niet gevonden.',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) is niet geïnstalleerd.',
      firewall_no_comprobado:
        'De firewallregels konden niet worden gelezen (mogelijk is een beheerder nodig).',
      firewall_reglas: 'WolfCore Dev: {propias} · Restanten van WolfCore-tests: {pruebas}',
      firewall_acotadas: 'Regels beperkt tot het lokale netwerk:',
      firewall_ajenas: "Regels van andere programma's:",
      firewall_quitadas: 'Verwijderde regels die kunnen worden hersteld:',
    },
    ver: 'Bekijken',
    verPuertos: 'Poorten bekijken',
    detalle: {
      encontrado: 'Wat is gevonden',
      significa: 'Wat dit betekent',
      arreglo: 'Hoe lost u het op',
      sinDetalle: 'De controle heeft geen andere details bewaard dan de melding hierboven.',
      accesos: 'Snelkoppelingen',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Een ander programma luistert al op de poort die deze dienst van WolfCore Dev gebruikt, waardoor de dienst die poort niet kan gebruiken.',
        arreglo:
          'Sluit dat programma als u het niet nodig hebt of verplaats, als u het wel nodig hebt, de poort van WolfCore Dev naar een vrije poort met de reparatie van deze melding (het andere programma wordt niet aangeraakt).',
      },
      proyecto: {
        significa:
          'Het project vraagt om een versie die niet is geïnstalleerd, of een van zijn processen is met een fout gestopt, dus het opent niet in de browser.',
        arreglo:
          'Gebruik de reparatie: WolfCore Dev installeert de versie met de officiële checksum, start wat het project nodig heeft, start de processen en controleert of het opent. Mislukt er nog iets, dan brengt de link naar het project u naar de kaart ervan.',
      },
      puertoHuerfano: {
        significa:
          'Een WolfCore Dev-proces (uit de eigen gegevensmap) bleef open na een abrupte afsluiting en houdt de poort vast, dus de dienst kan hem niet gebruiken.',
        arreglo: 'Klik op Repareren: WolfCore Dev sluit dat proces en start de dienst opnieuw.',
      },
      puertoMismo: {
        significa:
          'De dienst draait al buiten WolfCore Dev (u of een ander hulpprogramma heeft hem gestart): hij werkt, maar WolfCore Dev beheert hem niet. Dit is geen storing.',
        arreglo: 'U kunt hem gebruiken zoals hij is of sluiten zodat WolfCore Dev hem beheert.',
      },
      puertoReservado: {
        significa:
          'Windows heeft een reeks poorten gereserveerd (Hyper-V, WSL of Docker) en de poort van deze dienst valt daarbinnen: geen enkel programma kan hem gebruiken zolang de reservering duurt.',
        arreglo:
          'Verplaats de poort van WolfCore Dev buiten die reeks met de reparatie van deze melding; de reeks vrijgeven beslist u zelf met de getoonde opdracht.',
      },
      ca: {
        significa:
          'De certificeringsinstantie van WolfCore Dev ondertekent de HTTPS-certificaten van uw lokale sites: als deze verloopt, vertrouwen browsers ze niet meer.',
        arreglo:
          'Gebruik de reparatie om een nieuwe certificeringsinstantie aan te maken, deze in Windows te vertrouwen en de certificaten opnieuw uit te geven (eerst wordt een kopie bewaard).',
      },
      certificado: {
        significa:
          'Het HTTPS-certificaat van een lokale site verloopt binnenkort of is al verlopen: de browser toont een beveiligingswaarschuwing wanneer u de site opent.',
        arreglo:
          'Gebruik de reparatie om de certificaten van de sites opnieuw uit te geven en Nginx opnieuw te laden.',
      },
      hosts: {
        significa:
          'WolfCore Dev registreert de domeinen van uw sites in het hosts-bestand van Windows zodat de browser ze kan vinden: als het blok ontbreekt, beschadigd is of niet kan worden geschreven, worden die domeinen niet meer geopend.',
        arreglo:
          'Gebruik de reparatie, als die wordt getoond: deze herschrijft alleen het blok van WolfCore Dev, met een voorafgaande kopie, en raakt regels van anderen niet aan.',
      },
      firefox: {
        significa:
          'Firefox gebruikt een eigen certificaatarchief en vertrouwt de certificeringsinstantie van WolfCore Dev niet, dus toont een waarschuwing op HTTPS-sites.',
        arreglo:
          'Schakel het vertrouwen in de Firefox-profielen in met de reparatie van deze melding; sluit eerst Firefox, want geopende profielen worden overgeslagen.',
      },
      pathDuplicados: {
        significa:
          'De gebruikers-PATH bevat herhaalde vermeldingen van WolfCore Dev: er gaat niets kapot, maar het wordt onoverzichtelijk.',
        arreglo:
          "Gebruik de reparatie: deze verwijdert alleen de herhaalde vermeldingen van WolfCore Dev, met een kopie van de vorige waarde; vermeldingen van andere programma's worden niet aangeraakt.",
      },
      pathAjeno: {
        significa:
          'Een andere map met hetzelfde programma staat in de PATH vóór die van WolfCore Dev, dus terminals gebruiken die versie en niet die van WolfCore Dev.',
        arreglo:
          'WolfCore Dev wijzigt dit niet uit zichzelf: als u de versie van WolfCore Dev verkiest, verplaats of verwijder die vermelding dan in de omgevingsvariabelen van Windows.',
      },
      disco: {
        significa:
          'Windows of de schijf zelf meldt tekenen van defecten of slijtage (status, niet-gecorrigeerde fouten, storingsvoorspelling, slijtage of temperatuur). WolfCore Dev meldt dit alleen: het raakt de schijf nooit aan.',
        arreglo:
          'Maak zo snel mogelijk een back-up van wat belangrijk is, vooral als de status kritiek is, en controleer elk signaal in het hulpprogramma voor schijfstatus. WolfCore Dev repareert geen schijven.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev draait in een geïsoleerde kopie (MSIX-pakket), bijvoorbeeld gestart vanuit de terminal van een andere app: de gegevens worden in die kopie opgeslagen en niet in de echte map.',
        arreglo: 'Sluit het af en open het via het menu Start van Windows.',
      },
      copiaAislada: {
        significa:
          'Er is een geïsoleerde kopie van de gegevens van WolfCore Dev achtergebleven uit een eerdere keer dat het in een MSIX-pakket draaide: dit is niet de echte map en kan oude gegevens bevatten.',
        arreglo:
          'Bekijk de hierboven getoonde map en verwijder deze handmatig als u ze niet nodig hebt; WolfCore Dev verwijdert ze niet uit zichzelf.',
      },
      vcredist: {
        significa:
          'Microsoft Visual C++ 2015-2022 (x64) ontbreekt; PHP en andere diensten hebben dit nodig om te starten.',
        arreglo:
          'Gebruik de reparatie om het met winget te installeren (het installatieprogramma van Microsoft vraagt om eigen toestemming) of installeer het handmatig via de pagina van Microsoft.',
      },
      enlazador: {
        significa:
          "Rust is geïnstalleerd, maar de C++-hulpprogramma's van Visual Studio Build Tools (MSVC-linker) ontbreken: cargo kan de programma's die het bouwt niet linken.",
        arreglo:
          "Installeer de Build Tools met de C++-hulpprogramma's via de getoonde opdracht; ze nemen enkele GB in beslag en vragen om beheerdersrechten, daarom beslist u zelf.",
      },
      antivirus: {
        significa:
          'De antivirusscanner controleert elk bestand dat PHP en de diensten lezen in de gegevensmap van WolfCore Dev, waardoor ze trager kunnen starten.',
        arreglo:
          'Voeg de gegevensmap toe aan de uitzonderingen van de antivirusscanner met de getoonde opdracht; WolfCore Dev doet dit niet uit zichzelf.',
      },
      fwReglas: {
        significa:
          "Windows heeft regels aangemaakt waarmee programma's van WolfCore Dev (nginx, PHP of databases) verbindingen van het netwerk mogen ontvangen toen de melding van de firewall werd geaccepteerd: die programma's staan open voor andere computers.",
        arreglo:
          "Gebruik de reparatie om de regels die u aanvinkt een voor een te verwijderen; er wordt een beveiligde kopie bewaard om ze opnieuw aan te maken en regels van andere programma's worden nooit aangeraakt. Hiervoor zijn beheerdersrechten nodig.",
      },
      fwNoComprobado: {
        significa:
          'De regels van de Windows-firewall konden niet worden gelezen, dus het is niet bekend of een programma van WolfCore Dev openstaat voor het netwerk.',
        arreglo:
          'Controleer opnieuw; als er niets verandert, zijn mogelijk beheerdersrechten nodig om ze te lezen. Ondertussen kunt u ze bekijken in Windows Defender Firewall met geavanceerde beveiliging.',
      },
      fwAjenas: {
        significa:
          "Er zijn binnenkomende regels van andere programma's (FlyEnv, Laragon, XAMPP of andere) voor nginx, PHP of databases: ze zijn niet van WolfCore Dev.",
        arreglo:
          'Ze worden alleen getoond: WolfCore Dev verwijdert ze nooit. Als u ze niet nodig hebt, verwijder ze dan zelf via Windows Defender Firewall met geavanceerde beveiliging.',
      },
      fwAcotadas: {
        significa:
          'Deze regels van WolfCore Dev zijn beperkt tot het lokale netwerk (privéprofiel, lokaal subnet en specifieke poorten), zoals de regels die de app aanbeveelt om een site te delen.',
        arreglo:
          'U hoeft niets te doen: ze worden alleen getoond. Gebruik het deelhulpprogramma om te stoppen met delen.',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev heeft eerder firewallregels verwijderd en een beveiligde kopie bewaard: als een programma geen verbindingen van het netwerk meer ontvangt, kan dat de oorzaak zijn.',
        arreglo:
          'Gebruik de reparatie om alleen de regels die u aanvinkt opnieuw aan te maken, met dezelfde gegevens als getoond; als alles werkt, hoeft u niets te doen.',
      },
      servicio: {
        significa: 'De dienst is met een fout gestopt en bedient uw projecten niet.',
        arreglo:
          'Gebruik de reparatie om hem opnieuw te starten; als het opnieuw mislukt, geeft het einde van het logboek (hierboven en op het logboekscherm) de reden, bijvoorbeeld een bezette poort.',
      },
    },
    dialogo: {
      reglas: 'Betrokken regels: vink de regels uit die u niet wilt aanraken.',
      sinSeleccion: 'Vink minstens één regel aan om door te gaan.',
      reglasNota:
        'Er verandert niets zonder uw bevestiging en de beheerdersmachtiging. Als een regel is gewijzigd nadat hij werd getoond, wordt hij overgeslagen.',
    },
    reparaciones: {
      firewall:
        "Verwijder die inkomende firewallregels, één voor één en op hun exacte naam. Eerst wordt een kopie opgeslagen in de beveiligde registersleutel HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos zodat ze opnieuw kunnen worden aangemaakt. Regels van andere programma's worden nooit aangeraakt.",
      firewall_restaurar:
        "Maak de regels die u aanvinkt opnieuw aan, met hetzelfde programma, profiel, protocol, dezelfde poorten en adressen als getoond, vanuit de beveiligde kopie (niet vanuit het bestand in etc/). Die programma's kunnen dan weer netwerkverbindingen accepteren.",
    },
  },
  versiones: {
    soloUltima: 'Composer wordt altijd in de nieuwste versie geïnstalleerd.',
    parchePhp: {
      noBorrada: (version: string) =>
        `De kopie ${version} kon niet worden verwijderd (misschien is een bestand in gebruik): ze neemt nog ruimte in de patchmap in.`,
      titulo: (rama: string, nueva: string) => `PHP ${rama} bijwerken naar ${nueva}`,
      tituloVolver: (rama: string) => `PHP ${rama}: terug naar de vorige versie`,
      cargando: 'Patch controleren…',
      fallaPlan: 'De PHP-patch kon niet worden gecontroleerd',
      versiones: (actual: string, nueva: string) =>
        `Huidige versie ${actual}; beschikbaar ${nueva}.`,
      preparaTexto:
        'Hij wordt gedownload met geverifieerde vingerafdruk en ernaast bewaard. Er verandert nog niets.',
      preparar: 'Voorbereiden',
      prepararFallo: 'De patch kon niet worden voorbereid',
      preparado: (actual: string) =>
        `Patch ernaast voorbereid. Uw sites blijven PHP ${actual} gebruiken tot u de wissel bevestigt.`,
      copiaHecha:
        'Voor het voorbereiden van de update is een kopie van uw php.ini en uw extensies gemaakt.',
      extensionesCopiadas: (lista: string) =>
        `Extensies van derden naar de patch verplaatst: ${lista}.`,
      avisosTitulo: 'Extensies die mogelijk niet laden',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} is gecompileerd voor ${api} en deze PHP is ${apiPhp}: ze laadt mogelijk niet. Er wordt niets uit zichzelf in- of uitgeschakeld.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Deze sites gebruiken PHP ${rama} en worden herstart: ${n}`,
      sitiosMas: (n: number) => `en nog ${n}`,
      sinSitios: (rama: string) => `Geen enkele site gebruikt PHP ${rama}.`,
      enUso: 'PHP is in gebruik: het wordt gestopt en opnieuw gestart.',
      noEnUso: 'PHP staat uit: er valt niets te herstarten.',
      comprobacion:
        'Vóór de wissel wordt gecontroleerd dat er geen php.exe of php-cgi.exe van deze versie meer draait, ook niet van een project; draait er nog een, dan wordt niets gewijzigd.',
      unaAnterior: (version: string) =>
        `Er wordt maar één vorige versie bewaard: bij de wissel wordt de kopie ${version} verwijderd.`,
      cambiar: (nueva: string) => `Overschakelen naar ${nueva}`,
      confirmarCambio: 'Wissel bevestigen',
      deshacer:
        'Gaat er halverwege iets mis, dan wordt alles ongedaan gemaakt en blijft de huidige versie werken.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} is nu ${nueva}.`,
      volver: (anterior: string) => `Terug naar de vorige versie (${anterior})`,
      confirmarVolver: 'Terugkeer bevestigen',
      cambioFallo: 'PHP kon niet worden gewisseld',
      seccionTitulo: 'Terug naar de vorige PHP-versie',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (huidig ${actual})`,
    },
    avisoMaven:
      'WolfCore Dev start Maven rechtstreeks met de JDK en leest uit veiligheidsoverwegingen noch .mvn/jvm.config noch de variabele MAVEN_OPTS. Hebt u ze voor uw project nodig, voer Maven dan uit vanuit een terminal.',
    avisoRuby:
      'Ruby wordt geïnstalleerd zonder de Devkit (MSYS2) en zonder uw PATH of het Windows-register aan te raken: er is geen installatieprogramma. Gems met native extensies zonder voorgecompileerde binary hebben de Devkit nodig. Dit is een handmatige stap: open een terminal vanuit het project en voer "ridk install" uit (het installeert MSYS2 op uw computer en downloadt van internet).',
    avisoJdk:
      'Maven en Gradle draaien met een JDK van WolfCore Dev en er is nog geen geïnstalleerd. Installeer Java (Temurin) vanuit de lijst met diensten.',
    avisoMeilisearch:
      'Elke Meilisearch-minorversie heeft eigen gegevens. Als u overstapt op een andere minorversie (bijvoorbeeld van 1.58 naar 1.59), zijn de indexen en de MEILISEARCH_KEY nieuw: u moet opnieuw indexeren en de .env van uw projecten bijwerken.',
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n) => `Eerdere patches (${n})`,
  },
  memoria: {
    subtitulos: {
      liviano: 'Alleen WolfCore Dev en zijn diensten',
      moderado: 'Ook geopende programma’s die niet kritiek zijn',
      profundo: 'Plus de bestandscache van Windows',
    },
    etiqueta: 'Geheugen vrijmaken',
    tituloEtiqueta: 'RAM-geheugen vrijmaken',
    liberando: 'Vrijmaken…',
    niveles: {
      liviano: 'Licht',
      moderado: 'Gemiddeld',
      profundo: 'Diep',
    },
    queHace: {
      liviano:
        'Verkleint het werkgeheugen van WolfCore Dev en de bijbehorende services; Windows laadt het opnieuw wanneer dat nodig is.',
      moderado:
        'Het bovenstaande, plus dat van geopende, niet-kritieke programma’s; Windows laadt het opnieuw wanneer dat nodig is. Er wordt er geen gesloten.',
      profundo:
        'Het bovenstaande, plus het legen van de bestandscache en de standbylijst van Windows.',
    },
    requiereAdmin: 'Vraagt om beheerderstoestemming',
    calculando: 'Berekenen…',
    noDisponible: 'Niet beschikbaar',
    sugerencia:
      'Beweeg de muis over een niveau of selecteer het om te zien wat het doet en hoeveel het zou vrijmaken.',
    liberaria: (cantidad: string) => `Zou ≈ ${cantidad} vrijmaken`,
    liberariaHasta: (cantidad: string) => `Zou tot ≈ ${cantidad} vrijmaken`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} uit processen`,
    procesosCifraHasta: (cantidad: string) => `Tot ≈ ${cantidad} uit processen`,
    listaEsperaCifra: (cantidad: string) => `De standbylijst (${cantidad}) wordt vrij geheugen`,
    avisoPantallaTitulo: 'Volledig scherm gedetecteerd',
    avisoPantalla:
      'Een game of toepassing draait op volledig scherm: geheugen vrijmaken kan haperingen veroorzaken.',
    notaEstimacion:
      'Dit is een schatting op basis van het geheugen van dit moment: de werkelijke waarde kan afwijken. Er wordt geen programma gesloten en er gaat niets verloren.',
    notaProfundo:
      'Programma’s hebben bij het volgende gebruik misschien even langer nodig om te laden wat ze nodig hebben.',
    profundoTitulo: 'Geheugen vrijmaken in de modus Diep',
    profundoTexto:
      'Het geheugen van de processen, de standbylijst en de bestandscache van Windows worden geleegd. Er wordt geen programma gesloten en er gaat niets verloren.',
    confirmarUac:
      'Windows toont een venster voor beheerderstoestemming (UAC) dat u moet accepteren om door te gaan. Als u het annuleert, worden alleen de processen geleegd.',
    continuar: 'Doorgaan',
    cancelar: 'Annuleren',
    aumentoTitulo: 'Nu gemeten toename',
    nivelAplicado: (nivel: string) => `Toegepast niveau: ${nivel}.`,
    antes: 'Beschikbaar geheugen vóór',
    despues: 'Beschikbaar geheugen erna',
    aumentoDisponible: 'Toename van het beschikbare geheugen',
    aumentoLibre: 'Toename van het vrije geheugen',
    procesos: (vaciados: number, omitidos: number) =>
      `Geleegde processen: ${vaciados}. Overgeslagen: ${omitidos}.`,
    purga: {
      hecha: 'De standbylijst en de bestandscache zijn geleegd.',
      cancelada: 'De beheerderstoestemming is geannuleerd: alleen de processen zijn geleegd.',
      tiempo:
        'De beheerderstoestemming is niet op tijd beantwoord: alleen de processen zijn geleegd.',
      sinCache: 'De standbylijst is geleegd, maar Windows kon de bestandscache niet legen.',
      error: 'De standbylijst kon niet worden geleegd: alleen de processen zijn geleegd.',
    },
    notaResultado:
      '“Beschikbaar” is het vrije geheugen plus de standbylijst van Windows. Dit is wat nu is gemeten: Windows gebruikt dat geheugen meteen opnieuw, dus het kan weer dalen zodra een ander programma erom vraagt.',
    cerrar: 'Sluiten',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Iedereen met de link ziet alles in de map. Deel niets met wachtwoorden, sleutels of .env-bestanden. Voor iets veiligs en met een vervaldatum gebruik je Hulpmiddelen › Delen.',
      ftpTitulo: 'Een FTP-server beschikbaar maken (TCP)',
      ftpTcp:
        'FTP is geen web: het gebruikt TCP. De gratis cloudflared-tunnel (trycloudflare.com) stuurt alleen HTTP door en werkt dus NIET voor FTP. Met ngrok heb je een account met TCP nodig (mogelijk wordt een verificatiekaart gevraagd). Met cloudflared heb je een tunnel op je eigen domein nodig en aan de andere kant cloudflared access tcp.',
      ftpClaro:
        'FTP is niet versleuteld: gebruikersnaam en wachtwoord gaan onversleuteld over internet. Gebruik een testaccount dat je daarna verwijdert, nooit dat van je echte server.',
      ftpPasivo:
        'Bovendien opent FTP aparte dataporten (passieve modus): één poort door de tunnel is vrijwel nooit genoeg. Gebruik als het kan SFTP of deel de map via het web.',
      ftpEjemplo: 'Voorbeeld met ngrok (poort 2121 van je test-FTP):',
      titulo: 'Tunnels met de hand: opdrachten per tool',
      intro:
        'Kies de tool en kopieer de opdracht voor uw situatie. Elke opdracht zet iets van uw computer op internet: gebruik die alleen zolang nodig en sluit hem daarna. WolfCore Dev voert er geen enkele uit.',
      datos: 'Waarden in de opdrachten',
      puerto: 'Lokale poort',
      sitio: 'Site (.test)',
      carpeta: 'Map',
      herramienta: 'Tunneltool',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): een snelle tunnel is gratis en zonder account; het adres verandert elke keer.',
        ngrok:
          'ngrok 3: vraagt een gratis account en het token; met verzoekinspecteur en bestandsserver.',
        expose:
          'Expose (Beyond Code): bedoeld voor .test-sites met PHP en Laravel; vraagt een account.',
        tailscale:
          'Tailscale: „serve” deelt alleen met apparaten in uw privénetwerk; „funnel” publiceert op internet.',
      },
      casos: {
        puerto: {
          titulo: 'Een lokale poort delen',
          texto: 'Een app die al op 127.0.0.1 luistert (Vite, Laravel met artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Een .test-site delen',
          texto:
            'Een Apache- of Nginx-site met .test-domein: de server moet de Host-header met die naam krijgen.',
        },
        carpeta: {
          titulo: 'Een map of bestand delen',
          texto:
            'Om bestanden te laten downloaden. Voor alleen-lezen met verloopdatum: Hulpmiddelen › Delen.',
        },
        clave: {
          titulo: 'Met wachtwoord',
          texto: 'Wie de link opent, moet zich eerst aanmelden.',
        },
        prueba: {
          titulo: 'Snel een testpoort openen',
          texto:
            'Een minimale server om te controleren of de tunnel werkt, en de tunnel ernaartoe.',
        },
        estado: {
          titulo: 'Status of inspecteur bekijken',
          texto: 'Welke tunnels open zijn en welke verzoeken binnenkomen.',
        },
        cerrar: {
          titulo: 'Sluiten',
          texto: 'Sluit na afloop de tunnel zodat hij niet meer bereikbaar is.',
        },
      },
      notas: {
        cfUrl: 'Toont een *.trycloudflare.com-adres dat bij elke start verandert.',
        cfHost:
          '--http-host-header herschrijft de Host-header zodat Apache of Nginx die site leveren.',
        servidorLocal:
          '1. Lever de map op een lokale poort (alleen 127.0.0.1; vraagt Node.js). 2. Open de tunnel naar die poort:',
        cfCorreo:
          'cloudflared heeft geen basiswachtwoord: met --allowed-mail vraagt het de bezoeker om een code die naar dat e-mailadres gaat.',
        claveServidor: 'Of zet het wachtwoord op de lokale server zelf: de browser vraagt erom.',
        servidorPrueba: 'Minimale server met Python (levert de huidige map op die poort):',
        cfHola: 'Of de testserver die in cloudflared zit:',
        cfMetricas: 'Statistieken op http://127.0.0.1:20241/metrics zolang de tunnel open is.',
        cfNombre: 'Voor tunnels met een naam (die in uw Cloudflare-account):',
        ctrlC: 'Druk in de console waarin hij draait op:',
        ngrokToken: 'Eenmalig: sla uw ngrok-token op (te zien op dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Sla dit op in een .yml-bestand (ngrok-verkeersbeleid):',
        ngrokPolitica:
          'En open de tunnel met dat beleid (ngrok 3 markeert --host-header en --basic-auth als verouderd):',
        ngrokArchivos:
          'ngrok heeft een bestandsserver: absoluut pad met twee schuine strepen na „file:”.',
        ngrokInspector:
          'Opent de webinspecteur van ngrok: elk verzoek met het antwoord, en „Replay” om het te herhalen.',
        exposeInstalar: 'Eenmalig: meld u aan met uw Expose-account.',
        exposeSitio: 'Expose deelt de .test-site op naam.',
        exposeClave: 'Basiswachtwoord van Expose (gebruiker:wachtwoord):',
        exposePanel:
          'Opent het Expose-dashboard met de verzoeken (poort 4040, dezelfde als ngrok).',
        tsFunnel:
          'Openbaar op https://<apparaat>.<netwerk>.ts.net (Funnel gebruikt alleen de poorten 443, 8443 en 10000).',
        tsServe: 'Alleen voor de apparaten in uw Tailscale-netwerk:',
        tsHost:
          'Tailscale herschrijft de Host-header niet: voeg de *.ts.net-naam toe als alias van de site in Apache of Nginx, of gebruik een eigen poort voor die site.',
        tsArchivos: 'In een beheerdersconsole en met een absoluut pad; een map toont zijn lijst.',
        tsSinClave:
          'Funnel is openbaar en zonder wachtwoord: deel alleen binnen uw netwerk met serve…',
        tsEstado: 'Wat er nu gepubliceerd wordt:',
        tsCerrar:
          'Met --bg blijft het actief na een herstart: zet het uit met reset (of herhaal de opdracht met off).',
      },
      probar: (url) => `${url} testen in de HTTP-client`,
      nota: 'Opdrachten in december 2026 gecontroleerd in de officiële documentatie van cloudflared, ngrok, Expose en Tailscale. Werkt iets niet, raadpleeg dan hun documentatie: die kan veranderen.',
      avisoPuerto:
        'De poort moet een geheel getal van 1 tot 65535 zijn: de opdrachten gebruiken 8080 tot u het verbetert.',
      avisoSitio:
        'De site mag alleen letters, cijfers, punten en streepjes bevatten (bijvoorbeeld miapp.test): de opdrachten gebruiken miapp.test tot u het verbetert.',
      avisoCarpeta:
        'De map moet een pad zijn zoals C:\\ruta\\carpeta, zonder aanhalingstekens of de tekens $ ` % ! & | ; < > ^: de opdrachten gebruiken het voorbeeldpad tot u het verbetert.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Let op: zolang de tunnel openstaat, is die poort bereikbaar vanaf internet. Sluit hem zodra u klaar bent.',
        httpTitulo: 'Webpagina (HTTP)',
        http: 'Dit doet WolfCore Dev voor u: open uw site en gebruik „Delen”. Elke provider werkt; Cloudflare snel is de eenvoudigste.',
        tcpTitulo: 'Een willekeurige poort (TCP)',
        tcp: 'Voor een eigen dienst die geen web is. Alleen providers met TCP-tunnels bieden dit (ngrok met geverifieerd account, afhankelijk van het abonnement; Tailscale in uw privénetwerk). Vervang 8080 door uw poort.',
        ftpTitulo: 'Test-FTP',
        ftp: 'FTP gebruikt een tweede kanaal voor de gegevens: via een TCP-tunnel werkt het alleen in passieve modus met een vaste datapoort en het wachtwoord gaat onversleuteld over. Gebruik voor tests een lege site; kies indien mogelijk SFTP (SSH).',
        bdTitulo: 'Database',
        bd: 'Handig om een tijdje gegevens aan iemand die u vertrouwt te laten zien. Een database die openstaat op internet krijgt meteen inlogpogingen: gebruik een sterk wachtwoord, een alleen-lezen gebruiker en sluit de tunnel na afloop. Een privénetwerk is nog beter.',
        sshTitulo: 'SSH',
        ssh: 'Hiermee kan iemand van buitenaf op deze computer inloggen. Gebruik het alleen met sleutels of sterke wachtwoorden en sluit de tunnel na afloop. Bij Cloudflare heeft wie verbindt cloudflared nodig; bij ngrok vereist TCP een geverifieerd account.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare snel: alleen HTTP/HTTPS en zonder account. Het adres verandert elke keer en beschikbaarheid is niet gegarandeerd. Niet geschikt voor TCP, FTP, databases of SSH.',
        cloudflareNombre:
          'Cloudflare met naam: vereist een account en een domein bij Cloudflare. Het publiceert HTTP; voor SSH of TCP moet wie verbindt cloudflared (of WARP) met Cloudflare Access gebruiken: het is geen openbare poort die elke client kan openen.',
        ngrok:
          'ngrok: HTTP werkt met het gratis account. TCP-tunnels (SSH, database, FTP) vragen een geverifieerd account en de limieten hangen af van het abonnement. Adres en poort kunnen veranderen.',
        expose:
          'Expose: HTTP werkt met uw account. TCP-tunnels hangen af van het abonnement: raadpleeg de documentatie voordat u erop rekent.',
        tailscale:
          'Tailscale: Serve deelt alleen met de apparaten in uw privénetwerk (geschikt voor SSH, databases en FTP als het andere apparaat ook Tailscale heeft). Funnel publiceert op internet en is vooral bedoeld voor HTTPS.',
      },
      valores: {
        si: 'Ja',
        no: 'Nee',
        cond: 'Met voorwaarden',
      },
      titulo: 'Iets delen dat geen webpagina is',
      ahora:
        'Vandaag opent WolfCore Dev HTTP-tunnels voor uw sites. Voor TCP, FTP, databases en SSH geeft deze gids u het commando dat u zelf in uw terminal uitvoert: WolfCore Dev voert het niet uit en opent geen enkele poort voor u.',
      matrizTitulo: 'Wat staat elke provider toe?',
      colProveedor: 'Provider',
      colBd: 'Database',
      leyenda:
        'Met voorwaarden: het hangt af van uw abonnement of account, of ervan dat wie verbindt ook een programma gebruikt of in uw privénetwerk zit. Lees de opmerking bij elke provider.',
      comandoNota: 'Voer het zelf uit in uw terminal; WolfCore Dev start het niet.',
      seguridad:
        'Deel geen database, SSH of FTP via internet zonder sterke wachtwoorden en laat het niet open staan: sluit het na afloop. Gebruik indien mogelijk een privénetwerk zoals Tailscale.',
    },
    tuneles: {
      titulo: 'Tunnelgids',
      copiar: 'Commando kopiëren',
    },
    http: {
      buscar: 'Zoeken op nummer, naam of tekst',
      familia: 'Familie',
      todas: 'Alle',
      verMetodos: 'Methoden',
      verCodigos: 'Statuscodes',
      resultados: (n) => `${n} ${n === 1 ? 'resultaat' : 'resultaten'}`,
      vacio: 'Niets komt overeen met de zoekopdracht.',
      seguro: 'Veilig',
      noSeguro: 'Niet veilig',
      idempotente: 'Idempotent',
      noIdempotente: 'Niet idempotent',
      noEstandar: 'Niet-standaard',
      broma: 'Grapcode (RFC 2324)',
      causas: 'Veelvoorkomende oorzaken',
      solucion: 'Hoe op te lossen',
      ejemplo: 'Voorbeeld',
      copiarEjemplo: 'Voorbeeld kopiëren',
      probar: 'Uitproberen',
      probarTitulo:
        'Probeer dit voorbeeld in de HTTP-client (er wordt niets verzonden totdat u op Verzenden drukt)',
      servidorActivo: (puerto) =>
        `Voorbeeldserver draait op 127.0.0.1:${puerto} zolang u de gids of de HTTP-client gebruikt. Hij is alleen bereikbaar vanaf deze computer en stopt wanneer u weggaat of na 10 min ongebruikt.`,
      sinTraduccion: 'Niet vertaald naar deze taal: weergegeven in het Engels.',
      familias: {
        '1xx': '1xx Informatief',
        '2xx': '2xx Geslaagd',
        '3xx': '3xx Omleiding',
        '4xx': '4xx Clientfout',
        '5xx': '5xx Serverfout',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Maak een lege repository.',
          primerCommit:
            'Doe uw eerste commit: maak een bestand, bereid het voor met git add en sla het op met git commit -m.',
          rama: 'Maak een nieuwe branch en schakel ernaar over.',
          commitEnRama:
            'Doe een commit op de nieuwe branch (maak nog een bestand, bereid het voor en commit het).',
          fusionar: 'Ga terug naar main en voeg de nieuwe branch samen met git merge.',
          deshacer:
            'Maak de laatste commit op main ongedaan en behoud de wijzigingen (git reset --soft HEAD~1).',
        },
        intro:
          'Oefen git zonder risico: deze simulator leeft alleen in het geheugen en raakt geen enkele repository of bestand op uw computer aan. Typ een commando en zie hoe het diagram verandert.',
        prompt: 'Typ een commando, bijvoorbeeld: git init',
        ejecutar: 'Uitvoeren',
        reiniciar: 'Opnieuw beginnen',
        terminal: 'Oefenterminal',
        salidaVacia: 'Hier verschijnt wat git zou afdrukken. Probeer git init.',
        ayudaTitulo: 'Commando’s die het begrijpt',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status en reset; plus touch, echo tekst > bestand, cat, ls en rm om bestanden te hebben. Typ help voor de lijst.',
        diagrama: 'Diagram van commits en branches',
        diagramaVacio:
          'Er zijn nog geen commits. Maak een bestand, bereid het voor met git add en doe uw eerste commit.',
        diagramaAyuda:
          'Elke cirkel is een commit; de labels tonen de branches en waar HEAD staat (het punt waar u werkt).',
        retosTitulo: 'Begeleide uitdagingen',
        retoNumero: 'Uitdaging {n} van {total}',
        retoHecho: 'Uitdaging voltooid!',
        todosHechos:
          'U hebt alle uitdagingen voltooid! Blijf zelf experimenteren of begin opnieuw.',
        verPista: 'Hint tonen',
        ocultarPista: 'Hint verbergen',
        saltar: 'Deze uitdaging overslaan',
      },
      verSimulador: 'Simulator',
      buscar: 'Zoek een onderwerp of commando',
      verGuia: 'Gids',
      verLaboratorio: 'Lab',
      todos: 'Alle',
      grupos: {
        basico: 'De basis',
        ramas: 'Branches',
        deshacer: 'Ongedaan maken',
        remotos: 'Remotes en tags',
        github: 'GitHub',
      },
      resultados: (n) => `${n} ${n === 1 ? 'onderwerp' : 'onderwerpen'}`,
      vacio: 'Niets komt overeen met de zoekopdracht.',
      ejemplo: 'Voorbeeld',
      errores: 'Veelgemaakte fouten',
      copiarEjemplo: 'Voorbeeld kopiëren',
      peligroso: 'Gevaarlijk',
      sinTraduccion: 'Niet vertaald naar deze taal: weergegeven in het Engels.',
      avisoGithub:
        'Dit deel is alleen uitleg: WolfCore Dev maakt geen accounts aan, logt niet in bij GitHub en gebruikt geen tokens uit deze gids. De namen en waarden in de voorbeelden zijn verzonnen.',
      irLaboratorio: 'Oefenen in het lab',
      lab: {
        intro:
          'Een oefenrepository en een lokale "remote", in een map die van WolfCore Dev is. Er wordt geen internet of GitHub gebruikt en uw projecten en uw git-instellingen blijven onaangeroerd.',
        sinGit: {
          titulo: 'Git is niet geïnstalleerd',
          texto:
            'Het lab gebruikt de git van uw systeem. Installeer het met de knop (winget, alleen voor uw gebruiker); het wordt gevonden zonder WolfCore Dev opnieuw te starten.',
        },
        cargando: 'Lab voorbereiden…',
        reiniciar: 'Lab resetten',
        reiniciarAyuda: 'Verwijdert alleen de oefenmap en zet hem terug als nieuw.',
        reiniciado: 'Lab gereset.',
        version: (v) => `git ${v}`,
        ordenes: "Commando's",
        mensaje: 'Commitbericht',
        mensajePorDefecto: 'Oefenwijziging',
        rama: 'Branch',
        etiqueta: 'Tag',
        archivo: 'Bestand',
        descripciones: {
          init: 'maakt de repository aan',
          status: 'toont wat er veranderd is',
          add: 'bereidt dat bestand voor op de commit',
          addTodo: 'bereidt alle wijzigingen voor',
          commit: 'bewaart het voorbereide met zijn bericht',
          log: 'toont de geschiedenis als boom',
          diff: 'toont wijzigingen die nog niet voorbereid zijn',
          diffStaged: 'toont de al voorbereide wijzigingen',
          branch: 'toont de branches',
          branchN: 'maakt een branch zonder ernaartoe te gaan',
          switch: 'gaat naar die branch',
          switchC: 'maakt de branch en gaat ernaartoe',
          merge: 'voegt die branch samen met de huidige',
          mergeAbort: 'breekt de lopende samenvoeging af',
          stash: 'zet wijzigingen opzij zonder te committen',
          stashList: 'toont wat opzijgezet is',
          stashPop: 'haalt het laatst opzijgezette terug',
          restore: 'verwerpt de wijzigingen in dat bestand',
          restoreStaged: 'haalt het bestand uit het voorbereide',
          resetSoft: 'maakt de laatste commit ongedaan en behoudt de wijzigingen',
          revert: 'maakt een commit die de laatste ongedaan maakt',
          remoteAdd: 'koppelt de lokale remote “origin”',
          remoteV: 'toont de ingestelde remotes',
          fetch: 'downloadt nieuws zonder samen te voegen',
          pull: 'downloadt en voegt het nieuws samen',
          push: 'stuurt de branch naar de remote',
          pushTags: 'stuurt de tags naar de remote',
          tag: 'toont de tags',
          tagN: 'markeert de huidige commit met die tag',
        },
        grupos: {
          basico: 'De basis',
          ramas: 'Branches',
          guardar: 'Opslaan en ongedaan maken',
          remoto: 'Lokale remote',
        },
        archivos: {
          titulo: 'Oefenbestanden',
          ayuda: 'Alleen deze bestanden kunnen worden bewerkt, met tekst van maximaal 2000 tekens.',
          guardar: 'Bestand opslaan',
          guardado: 'Bestand opgeslagen.',
          areaTexto: (n) => `Inhoud van ${n}`,
        },
        salida: 'Uitvoer',
        salidaVacia: 'Druk op een commando om hier het antwoord van git te zien.',
        codigo: (n) => (n === 0 ? 'Correct afgerond' : `Afgerond met code ${n}`),
        truncada: 'De uitvoer is ingekort.',
        historial: 'Geschiedenis',
        historialVacio: 'Er zijn nog geen commits: voer git init, git add en git commit uit.',
        conflicto: {
          titulo: 'Begeleide oefening: een conflict',
          intro:
            'Twee branches wijzigen dezelfde regel. U ziet hoe het conflict ontstaat en hoe u het oplost.',
          paso: (n, total) => `Stap ${n} van ${total}`,
          ejecutar: 'Deze stap uitvoeren',
          hecho: 'Klaar',
          reempezar: 'Opnieuw beginnen',
          esperado: 'Git meldde het conflict: dat is in deze stap te verwachten.',
          elegir: {
            mia: 'Die van main behouden (groen)',
            otra: 'Die van rama-a behouden (rood)',
            ambas: 'Beide behouden',
          },
          final: 'Klaar: u hebt een conflict opgelost. Bekijk de geschiedenis.',
          pasos: [
            {
              titulo: 'Het lab voorbereiden',
              texto:
                'Het lab wordt gereset en de eerste commit wordt gemaakt met colores.txt (“color: azul”).',
            },
            {
              titulo: 'De regel wijzigen op rama-a',
              texto:
                'De branch rama-a wordt aangemaakt, de regel wordt “color: rojo” en er wordt gecommit.',
            },
            {
              titulo: 'Dezelfde regel wijzigen op main',
              texto:
                'Er wordt teruggegaan naar main, de regel wordt “color: verde” en er wordt gecommit.',
            },
            {
              titulo: 'De merge proberen',
              texto:
                'rama-a wordt in main gemerged. Git kan niet kiezen welke regel blijft en laat een conflict achter.',
            },
            {
              titulo: 'Een versie kiezen',
              texto:
                'Kies welke versie van de regel blijft. colores.txt bevat nu de conflictmarkeringen.',
            },
            {
              titulo: 'De oplossing bevestigen',
              texto:
                'colores.txt wordt gestaged (add) en de commit die de merge afsluit wordt gemaakt.',
            },
          ],
          progreso: (n, total) => `${n} van ${total} stappen klaar`,
          queHace: 'Wat het doet',
          porQueTitulo: 'Waarom',
          porQue: [
            'Om te oefenen is een repository met minstens één commit nodig: het gezamenlijke vertrekpunt van beide branches.',
            'Een branch is een aparte werklijn: wat u hier wijzigt, raakt main pas bij het samenvoegen.',
            'Intussen gaat ook main verder en wijzigt DEZELFDE regel: zo ontstaat de botsing.',
            'git merge probeert beide geschiedenissen samen te voegen. Omdat beide dezelfde regel wijzigden, kan het niet zelf kiezen en stopt het.',
            'Een conflict oplossen is het bestand bewerken en de eindtekst laten staan: de markeringen <<<<<<<, ======= en >>>>>>> weghalen.',
            'git add markeert het conflict als opgelost en de commit rondt de merge af: de geschiedenis toont beide branches samengevoegd.',
          ],
          ordenes: 'Opdrachten in deze stap',
          escribe: (archivo, texto) => `Schrijft in ${archivo}: „${texto}”`,
          reinicia: 'Zet het lab terug (verwijdert alleen de oefenmap)',
          eligeAntes: 'Kies eerst een versie van de regel.',
          resultado: 'Wat git antwoordde',
          sinResultado:
            'Klik op „Deze stap uitvoeren” en u ziet hier, naast de stap, wat git antwoordt.',
          fallo: 'Een opdracht mislukte onverwacht: lees de uitvoer en probeer „Opnieuw beginnen”.',
          anterior: 'Vorige',
          siguiente: 'Volgende',
        },
        modos: 'Labmodus',
        modoGuiado: 'Begeleide oefening',
        modoLibre: 'Vrij oefenen',
      },
    },
    exportar: {
      boton: 'Exporteren',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Document voorbereiden…',
      hecho: 'Handleiding geëxporteerd',
      tituloHttp: 'Gids voor HTTP-statuscodes en -methoden',
      tituloGit: 'Gids voor Git en GitHub',
    },
  },
  editorCodigo: {
    intro: (mb) =>
      `Een lichte editor met kleurmarkering voor tekstbestanden tot ${mb} MB. Kies het bestand in het systeemvenster; opslaan vraagt altijd om bevestiging en laat eerst een kopie achter in de gegevensmap van WolfCore Dev.`,
    abrir: 'Bestand openen…',
    abriendo: 'Openen…',
    guardar: 'Opslaan',
    guardando: 'Opslaan…',
    recargar: 'Opnieuw laden van schijf',
    vacio: 'Open een bestand om te beginnen met bewerken.',
    sinCambios: 'Geen wijzigingen',
    conCambios: 'Niet-opgeslagen wijzigingen',
    posicion: (linea, columna) => `Regel ${linea}, kolom ${columna}`,
    areaTexto: (nombre) => `Code-editor: ${nombre}`,
    salirTeclado: 'Om de editor met het toetsenbord te verlaten, drukt u op Esc en daarna op Tab.',
    guardado: 'Bestand opgeslagen.',
    copiaPrevia: (ruta) => `Back-upkopie: ${ruta}`,
    cancelar: 'Annuleren',
    enlaceDuro:
      'Dit bestand heeft meer dan één naam op schijf (een harde koppeling). Opslaan verbreekt die koppeling: de andere namen behouden de oude inhoud.',
    saltosMixtos: {
      aviso:
        'Dit bestand bevat gemengde regeleindes. Bij het opslaan worden ze allemaal genormaliseerd naar LF.',
      aceptar: 'Ik ga akkoord met het normaliseren van de regeleindes',
    },
    envGestor: {
      aviso:
        'De .env-bestanden worden bewerkt in de projectvariabelen, met hun stroom voor geheimen. De knop opent de .env in de hoofdmap van het project, wat mogelijk niet het bestand is dat u wilde openen.',
      boton: 'De .env in de hoofdmap van het project openen',
    },
    huellaPerdida:
      'Opgeslagen, maar de nieuwe vingerafdruk kon niet worden gelezen: het bestand is opnieuw geladen.',
    confirmarGuardar: {
      titulo: 'Wijzigingen opslaan',
      texto: (nombre) =>
        `${nombre} staat op het punt te worden geschreven. Eerst wordt een kopie van wat nu op schijf staat opgeslagen in de gegevensmap van WolfCore Dev.`,
      boton: 'Opslaan met back-upkopie',
    },
    refuerzo: {
      abrirTitulo: 'Gevoelig bestand',
      guardarTitulo: 'Een gevoelig bestand opslaan',
      secreto:
        'Dit bestand lijkt geheimen te bevatten (privésleutels, tokens of inloggegevens). De inhoud wordt op het scherm getoond.',
      datosReales:
        'Dit bestand hoort bij een site die als site met echte gegevens is gemarkeerd. Een verkeerde wijziging kan echte informatie beïnvloeden.',
      instruccion: (nombre) => `Typ om door te gaan de bestandsnaam: ${nombre}`,
      etiqueta: 'Bestandsnaam',
      abrirBoton: 'Toch openen',
      guardarBoton: 'Toch opslaan',
    },
    cambioExterno: {
      titulo: 'Het bestand is buiten de editor gewijzigd',
      texto:
        'Een ander programma heeft het gewijzigd sinds u het opende, dus er is niets opgeslagen. U kunt het opnieuw laden (uw wijzigingen gaan verloren) of overschrijven met wat u hier hebt.',
      recargar: 'Opnieuw laden en mijn wijzigingen verwerpen',
      sobrescribir: 'Overschrijven…',
      sobrescribirTitulo: 'Het bestand overschrijven',
      sobrescribirTexto:
        'De wijzigingen van het andere programma gaan verloren. De huidige inhoud blijft bewaard in de back-upkopie.',
      sobrescribirBoton: 'Ja, overschrijven',
      volver: 'Terug',
    },
    descartar: {
      titulo: 'Niet-opgeslagen wijzigingen',
      texto: 'Er zijn niet-opgeslagen wijzigingen in de editor. Als u doorgaat, gaan ze verloren.',
      confirmar: 'Wijzigingen verwerpen',
      seguir: 'Verder bewerken',
    },
    cm: {
      'Control character': 'Stuurteken',
      'Selection deleted': 'Selectie verwijderd',
      'Go to line': 'Ga naar regel',
      go: 'ga',
      Find: 'Zoeken',
      Replace: 'Vervangen',
      next: 'volgende',
      previous: 'vorige',
      all: 'alle',
      'match case': 'hoofdlettergevoelig',
      regexp: 'regexp',
      'by word': 'heel woord',
      replace: 'vervangen',
      'replace all': 'alles vervangen',
      close: 'sluiten',
      'current match': 'huidige overeenkomst',
      'on line': 'op regel',
      'replaced match on line $': 'overeenkomst vervangen op regel $',
      'replaced $ matches': '$ overeenkomsten vervangen',
      'folded code': 'ingeklapte code',
      unfold: 'uitklappen',
      to: 'tot',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      'De schijf wordt geanalyseerd: dit kan een halve minuut duren. U kunt op elk moment annuleren.',
    nadaQueLiberar: 'Wat is aangevinkt maakt geen ruimte vrij (0 B): er valt niets op te ruimen.',
    intro:
      'Eerst wordt geanalyseerd en getoond hoeveel elk item inneemt. Er wordt niets verwijderd totdat u bevestigt, en het draait nooit uit zichzelf of op de achtergrond.',
    analizar: 'Analyseren',
    analizando: 'Analyseren…',
    cancelarAnalisis: 'Annuleren',
    analisisCancelado: 'Analyse geannuleerd: alleen de voltooide categorieën worden getoond.',
    ilegibles: (n: number) =>
      n === 1
        ? '1 item kon niet worden gelezen (geen toestemming of in gebruik) en is overgeslagen.'
        : `${n} items konden niet worden gelezen (geen toestemming of in gebruik) en zijn overgeslagen.`,
    vacio: 'Er valt niets op te ruimen.',
    categorias: {
      temp: {
        nombre: 'Tijdelijke bestanden',
        ayuda:
          'Bestanden in uw TEMP-map die ouder zijn dan 24 uur. Definitief verwijderd; ze worden vanzelf opnieuw aangemaakt.',
      },
      'cache-chrome': {
        nombre: 'Cache van Google Chrome',
        ayuda:
          'Alleen de cachemappen van elk profiel; nooit cookies, wachtwoorden of geschiedenis.',
      },
      'cache-edge': {
        nombre: 'Cache van Microsoft Edge',
        ayuda:
          'Alleen de cachemappen van elk profiel; nooit cookies, wachtwoorden of geschiedenis.',
      },
      'cache-brave': {
        nombre: 'Cache van Brave',
        ayuda:
          'Alleen de cachemappen van elk profiel; nooit cookies, wachtwoorden of geschiedenis.',
      },
      'cache-firefox': {
        nombre: 'Cache van Firefox',
        ayuda: 'Alleen de map cache2 van elk profiel; nooit cookies, wachtwoorden of geschiedenis.',
      },
      'wolfcore-descargas': {
        nombre: 'Gecachte downloads van WolfCore Dev',
        ayuda: 'Losse archieven die niet meer worden gebruikt. Naar de prullenbak verplaatst.',
      },
      'wolfcore-registros': {
        nombre: 'Logboeken van WolfCore Dev',
        ayuda: 'Logboeken ouder dan 30 dagen. Naar de prullenbak verplaatst.',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda:
          'Optioneel. Windows maakt het opnieuw aan, maar WolfCore Dev moet als beheerder draaien.',
      },
      papelera: {
        nombre: 'Prullenbak',
        ayuda: 'Leegt de Prullenbak op alle schijven. Dit kan niet ongedaan worden gemaakt.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'Browser geopend of actief op de achtergrond: sluit hem volledig om zijn cache op te ruimen (in Edge ook de opstartversnelling en achtergrondextensies uitschakelen)',
      'requiere-admin': 'Vereist dat WolfCore Dev als beheerder draait',
      'ruta-vetada': 'Beschermd pad: niet opgeruimd',
      'temp-no-seguro':
        'De variabele TEMP wijst naar een map die niet de tijdelijke map van de gebruiker is (Documenten, een heel station, een netwerkpad…): niet opgeruimd',
    },
    borradoDefinitivo: 'Definitief verwijderd (ze worden vanzelf opnieuw aangemaakt)',
    borradoPapeleraVaciar: 'Worden definitief verwijderd: kunnen niet worden hersteld',
    borradoPapelera: 'Naar de prullenbak van het systeem verplaatst',
    archivos: (n) => (n === 1 ? '1 bestand' : `${n} bestanden`),
    carpetas: 'Per map',
    truncado:
      'De analyse is bij een limiet gestopt (bestanden, doorzochte mappen of tijd) om niet te lang te duren: er is meer dan getoond.',
    marcadas: (n, t) => `${n} van ${t} categorieën geselecteerd`,
    total: (b) => `Ongeveer ${b} zou worden vrijgemaakt`,
    limpiando: 'Bezig met opschonen…',
    progresoArchivos: (a, b) => `${a} van ${b} bestanden verwerkt`,
    progresoBytes: (a, b) => `${a} vrijgemaakt van ongeveer ${b}`,
    limpiar: 'Geselecteerde opruimen',
    confirmarTitulo: 'Deze categorieën opruimen?',
    confirmarTexto: (n) => `${n} categorieën worden opgeruimd.`,
    vaciarPapeleraAviso: 'Het legen van de Prullenbak kan niet ongedaan worden gemaakt.',
    confirmarDefinitivo:
      'TEMP en caches worden definitief verwijderd (ze worden vanzelf opnieuw aangemaakt).',
    confirmarPapelera: 'Logboeken en downloads van WolfCore Dev gaan naar de prullenbak.',
    confirmarPrefetch:
      "Prefetch: Windows maakt het opnieuw aan, maar de eerste starts van programma's kunnen iets trager zijn.",
    confirmar: 'Ja, opruimen',
    cancelar: 'Annuleren',
    detener: 'Opruimen stoppen',
    resultadoTitulo: 'Resultaat',
    liberado: (b) => `Vrijgemaakt: ${b}`,
    enPapelera: (b) =>
      `Daarvan staat ${b} in de prullenbak (de ruimte komt vrij wanneer u hem leegt).`,
    saltados: (n) => `Overgeslagen bestanden: ${n}`,
    cancelado: 'Opruimen geannuleerd: wat al is verwijderd, blijft verwijderd.',
    topeEjecucion:
      'Er is een limiet van deze uitvoering bereikt (bestanden of tijd): analyseer en ruim opnieuw op om verder te gaan.',
    registroFallido:
      'Het opruimlogboek kon niet meer worden geschreven, dus het opruimen is gestopt: wat is verwijderd, staat tot dat punt in het logboek.',
    motivos: {
      'en-uso': 'In gebruik',
      enlace: 'Koppeling of reparsepunt (niet gevolgd)',
      protegido: 'Beschermd (.env, FlyEnv of vergelijkbaar)',
      cambio: 'Gewijzigd sinds de analyse',
      'sin-papelera': 'Geen prullenbak beschikbaar',
      ilegible: 'Kon niet worden gelezen',
      error: 'Fout bij het verwijderen',
    },
    verRegistros: 'Logboeken bekijken',
    registroEn: (r) => `Logboek van deze opruiming: ${r}`,
    otraVez: 'Opnieuw beginnen',
    protegidas:
      'Nooit aangeraakt: gegevens, back-ups, projecten, databases of .env-bestanden. Koppelingen worden niet gevolgd en er wordt niets buiten de paden in deze lijst aangeraakt.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Geanalyseerde categorieën: ${hechas} van ${total}. Elke categorie verschijnt hieronder zodra deze klaar is.`,
  },
  temasUi: {
    modo: 'Hoe het thema wordt gekozen',
    modoFijo: 'Een thema kiezen',
    modoSistema: 'Systeem volgen',
    modoSistemaAyuda:
      'Het thema wisselt mee met de lichte of donkere modus van uw systeem. Klik op een licht thema voor de lichte modus en op een donker thema voor de donkere modus.',
    paraClaro: 'Lichte modus',
    paraOscuro: 'Donkere modus',
    buscar: 'Thema zoeken',
    sinResultados: 'Geen thema komt overeen met de zoekopdracht.',
    grupos: { claro: 'Licht', oscuro: 'Donker', degradado: 'Met verloop' },
    grupoDegradadoAyuda:
      'Een zacht kleurverloop op de achtergrond met dekkende kaarten erboven, zodat tekst scherp blijft.',
    nombres: {
      claro: 'WolfCore licht',
      oscuro: 'WolfCore donker',
      aurora: 'Noorderlicht',
      atardecer: 'Zonsondergang',
      oceano: 'Oceaan',
      bosque: 'Bos',
      lavanda: 'Lavendel',
      medianoche: 'Middernacht',
    },
    elegir: (nombre: string) => `Thema ${nombre} gebruiken`,
    activo: 'In gebruik',
    origen: (nombre: string, licencia: string) => `Palet ${nombre} · ${licencia}`,
    propio: 'WolfCore-thema',
    acentoDelTema: 'Van het thema',
    cristalSoloWolfcore: 'Alleen beschikbaar in de thema’s WolfCore licht en donker.',
    masTemas: 'Meer thema’s…',
    personalizar: 'Lijst aanpassen',
    personalizarAyuda:
      'Vink de thema’s aan die u wilt zien. Verborgen thema’s verdwijnen uit de galerij en de menu’s; u kunt ze altijd weer tonen.',
    listo: 'Klaar',
    conteo: (visibles: number, total: number) => `${visibles} van ${total} zichtbaar`,
    mostrarTodos: 'Alles tonen',
    enLista: (nombre: string) => `Thema ${nombre} in de lijst tonen`,
    oculto: 'Verborgen',
    fijo: 'Vast',
    fijoBase: 'De basisthema’s van WolfCore worden altijd getoond.',
    fijoActivo: 'Dit thema is in gebruik en kan niet worden verborgen.',
    fijoSistema: 'Het wordt gebruikt bij «Het systeem volgen» en kan niet worden verborgen.',
  },
  grabacionExtra: {
    resolucion: 'Uitvoerresolutie',
    resoluciones: {
      original: 'Origineel',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'Rechtsonder',
      'inf-izq': 'Linksonder',
      'sup-der': 'Rechtsboven',
      'sup-izq': 'Linksboven',
    },
    tamanos: { pequena: 'Klein', mediana: 'Middel', grande: 'Groot' },
    agrandar: 'Vergroten als de bron kleiner is',
    agrandarAyuda:
      'Zonder dit wordt een bron die kleiner is dan de gekozen resolutie op eigen grootte opgenomen (vergroten voegt geen detail toe).',
    estimacionSinOrigen: 'Kies wat u opneemt om de geschatte grootte per minuut te zien.',
    formato: 'Formaat',
    mp4NoDisponible: 'MP4 is niet beschikbaar op deze computer: opname in WebM.',
    formatoAyuda:
      'WebM (VP9 met Opus) werkt altijd. MP4 (H.264 met AAC) codeert de app zelf, zonder externe programma’s, en speelt in bijna elke speler.',
    camara: 'Webcam als overlay',
    camaraAyuda:
      'Gebruikt de standaardcamera; het systeem kan om toestemming vragen. Hij staat alleen aan tijdens het opnemen.',
    camaraEsquina: 'Hoek van de camera',
    camaraTamano: 'Grootte van de camera',
    soloWindows: 'Alleen Windows',
    windowsMac: 'Windows en macOS',
    clicsNota:
      'Klikken markeren en toetsen tonen is niet beschikbaar: buiten de app laat het systeem ze niet betrouwbaar uitlezen zonder apart programma.',
    formatoNota:
      'Opgeslagen als WebM of, als uw computer het ondersteunt, als MP4. In het voorbeeld kunt u begin en einde inkorten en een korte GIF exporteren. Alles gebeurt op deze computer: er wordt niets geüpload.',
    alternativaNota: 'Als u dat liever hebt, heeft uw systeem ook een eigen recorder:',
    editar: 'Inkorten en exporteren',
    inicio: 'Begin (s)',
    fin: 'Einde (s)',
    marcarInicio: 'Begin hier',
    marcarFin: 'Einde hier',
    rangoInvalido: 'Kies een begin vóór het einde, met minstens een halve seconde ertussen.',
    recortar: 'Inkorten',
    recortarAyuda:
      'Het gekozen stuk wordt opnieuw opgenomen (dat duurt even lang) en vervangt de niet-opgeslagen opname.',
    recortada: 'Klaar: de opname is ingekort.',
    cancelar: 'Annuleren',
    gif: 'GIF',
    gifFps: 'Beelden per seconde',
    gifAncho: 'Breedte',
    gifExportar: 'GIF exporteren…',
    gifGuardado: 'GIF opgeslagen in',
    errorEdicion: 'Kon niet worden voltooid. Probeer een korter stuk.',
    vistaFormatoNota: 'WebM opent in browsers en VLC, MP4 in bijna elke speler.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `Uitvoer: ${ancho}×${alto} bij ${fps} fps, ongeveer ${tamano} per minuut.`,
    recortando: (pct: number) => `Inkorten… ${pct}%`,
    gifAyuda: (max: number) => `Uit het gekozen stuk, hoogstens ${max} s en zonder geluid.`,
    gifProgreso: (n: number, total: number) => `Beeld ${n} van ${total}…`,
    gifRecortado: (max: number) =>
      `Het stuk is langer dan ${max} s: de GIF gebruikt alleen de eerste ${max} s.`,
  },
  preferencias: {
    efectoCristal: 'Glaseffect',
    efectoCristalAyuda:
      'Een zachte kleurverloop-achtergrond en licht doorschijnende vlakken, zonder vervaging zodat tekst scherp blijft. Schakelt zichzelf uit als uw computer om minder transparantie vraagt.',
    traduccionParcial: 'Gedeeltelijke vertaling',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: 'Welkomstrondleiding',
    asistenteAyuda:
      'Bekijk de rondleiding langs de belangrijkste schermen opnieuw: diensten, projecten, databases, hulpmiddelen en Doctor.',
    asistenteAbrir: 'Rondleiding bekijken',
    avanzadas: 'Geavanceerde secties tonen',
    avanzadasAyuda:
      'Voegt de zelden gebruikte schermen toe aan de zijbalk, zoals Containers. Ze zijn ook bereikbaar met Ctrl+K.',
    animacionInicio: 'Opstartanimatie',
    animacionInicioAyuda:
      'Tekent het logo met een oplichtende lijn bij het openen van de app. Met een klik slaat u ze over. Als Windows om minder beweging vraagt, verschijnt alleen een korte overgang.',
  },
  paleta: {
    irAServicio: (nombre) => `Naar de dienst ${nombre}`,
    irAProyecto: (nombre) => `Naar het project ${nombre}`,
    versionesDe: (nombre) => `Versies van ${nombre}`,
    asistente: 'Welkomstrondleiding bekijken',
  },
  env: {
    bloques: {
      meilisearch: 'Meilisearch (met zijn sleutel)',
    },
  },
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Nog geen database-engine',
      texto:
        'Installeer MySQL, MariaDB, PostgreSQL of MongoDB via Diensten om de databases van uw projecten aan te maken en te beheren.',
      accion: 'Naar Diensten',
      externos: (n: string) =>
        `Deze computer heeft al ${n} van een ander programma, maar WolfCore Dev beheert geen externe engines. Installeer via Diensten een eigen engine om hier databases te maken, te back-uppen en te herstellen.`,
    },
    serviciosVacio: {
      titulo: 'Nog geen diensten geïnstalleerd',
      texto:
        'Diensten (Nginx, PHP, databases…) laten uw sites draaien. Begin met Nginx en PHP, of met een database.',
      accion: 'Een dienst installeren',
    },
    registrosSinFuentes: {
      titulo: 'Nog geen logboeken',
      texto:
        'Logboeken verschijnen zodra een dienst, site of proces zijn eerste regel schrijft. Schakel een dienst in en kom terug.',
      accion: 'Naar Diensten',
    },
    registrosElegir: {
      titulo: 'Kies een logboek',
      texto: 'Kies hierboven in de keuzelijst een bron om de regels live te volgen.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Er zijn nog geen dumps binnengekomen',
      texto:
        'Wanneer een site dump(), dd() of wd() uitvoert, verschijnt de dump hier meteen. Open uw site en voer die code uit.',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'Vastleggen staat uit',
      texto:
        'Met vastleggen aan komen de dump()- en dd()-aanroepen van uw sites hier aan zonder de browser aan te raken. Schakel het in en start een site.',
      accion: 'Vastleggen inschakelen',
    },
    depuracionElegir: {
      titulo: 'Kies een dump',
      texto: 'Selecteer een dump uit de lijst om de inhoud, het bestand en de bron-URL te zien.',
      accion: '',
    },
    erroresVacio: {
      titulo: 'Geen fouten in de logboeken',
      texto:
        'Fouten van PHP, Nginx en projecten verschijnen hier gegroepeerd zodra ze worden geschreven. Een lege lijst is goed nieuws.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Kies een fout',
      texto:
        'Selecteer een fout uit de lijst om de trace te zien en het bestand in de editor te openen.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Er is nog geen controle uitgevoerd',
      texto:
        'Doctor controleert poorten, hosts, certificaten en versies en vertelt u hoe u oplost wat misgaat. Voer de eerste controle uit.',
      accion: 'Nu controleren',
    },
    doctorSinHallazgos: {
      titulo: 'Alles in orde',
      texto:
        'De laatste controle vond geen problemen. Controleer opnieuw als iets niet meer reageert.',
      accion: 'Opnieuw controleren',
    },
    contenedoresVacio: {
      titulo: 'Geen containers',
      texto:
        'De Docker- of Podman-containers van deze computer verschijnen hier. Maak er een aan met docker run of docker compose en druk op Vernieuwen.',
      accion: 'Vernieuwen',
    },
    avisos: {
      titulo: 'Geen meldingen',
      texto:
        'Uitgevallen diensten, bezette poorten en bijna verlopen certificaten verschijnen hier.',
      accion: '',
    },
    instantaneas: {
      titulo: 'Nog geen momentopnamen',
      texto:
        'Een momentopname slaat de status van deze database op, zodat u terug kunt als er iets misgaat. Maak de eerste met de knop hierboven.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'Deze server heeft geen eigen databases',
      texto: 'Maak een database voor uw project of importeer een bestaande dump.',
      accion: 'Database aanmaken',
    },
    iaNube: {
      titulo: 'Nog geen AI-providers',
      texto:
        'Met een provider (OpenAI, Anthropic, OpenRouter en andere) kunnen uw agents cloudmodellen gebruiken. De sleutel wordt versleuteld opgeslagen op deze computer.',
      accion: 'Eigen provider toevoegen',
    },
    iaSinModelos: {
      titulo: 'Nog geen lokale modellen',
      texto: 'Download een model uit de lijst hieronder om het offline te gebruiken.',
      accion: '',
    },
    versiones: {
      titulo: 'Geen versies om te tonen',
      texto:
        'De lijst wordt gedownload uit de officiële catalogus. Controleer uw verbinding en vernieuw de lijst.',
      accion: 'Lijst vernieuwen',
    },
    buscar: {
      titulo: 'Geen overeenkomsten',
      texto:
        'Niets in de map komt overeen met uw zoekopdracht. Probeer andere woorden, schakel "Hoofdlettergevoelig" uit of controleer de bestandsfilters.',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Als u de logo-animatie bij het openen niet wilt, schakelt u die uit via Instellingen › Weergave.',
    titulo: 'Welkomstrondleiding',
    saltar: 'Later',
    terminar: 'Aan de slag',
    cerrar: 'Rondleiding sluiten',
    reabrir: 'Druk op Esc om te verlaten. U kunt hem opnieuw bekijken via Instellingen › Weergave.',
    ir: (destino) => `Naar ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Welkom bij WolfCore Dev',
        texto:
          'Uw lokale ontwikkelomgeving in één venster: diensten, .test-sites met HTTPS, databases, e-mail en hulpmiddelen. Deze rondleiding duurt een minuut en wijzigt niets op uw computer.',
      },
      servicios: {
        titulo: 'Diensten',
        texto:
          'Schakel hier Nginx, PHP en de databases in met een schakelaar. Zijn ze nog niet geïnstalleerd, dan downloadt het tabblad Versies ze met een geverifieerde controlesom.',
      },
      proyectos: {
        titulo: 'Projecten',
        texto:
          'Maak een nieuw project aan of importeer een map of een repository. Elke site krijgt zijn eigen .test-adres met HTTPS.',
      },
      bases: {
        titulo: 'Databases',
        texto:
          'Maak databases aan, importeer en exporteer dumps en maak back-ups en herstel zonder de app te verlaten.',
      },
      herramientas: {
        titulo: 'Hulpmiddelen en Ctrl+K',
        texto:
          'Editor, zoeken, vergelijken, wachtwoorden, afbeeldingen en meer, gegroepeerd per sectie. Druk op elk scherm op Ctrl+K om direct naar te gaan wat u nodig hebt.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Controleert poorten, hosts, certificaten en versies en stelt voor hoe u oplost wat misgaat. Open hem wanneer iets niet reageert.',
      },
      listo: {
        titulo: 'Alles klaar',
        texto:
          'Begin met het inschakelen van een dienst of het aanmaken van uw eerste project. U kunt deze rondleiding opnieuw bekijken via Instellingen › Weergave.',
      },
    },
  },
  perfiles: {
    avisos: { instancia_no_incluida: p11cNl.ui.respaldo.instanciaNoIncluida },
    asistente: {
      versiones: {
        sustituida: (v) =>
          `Het staat niet meer in de catalogus: in plaats daarvan wordt ${v} geïnstalleerd.`,
      },
      resultado: {
        sustituida: (v) => `${v} is geïnstalleerd in plaats van de versie van het profiel.`,
      },
    },
    motivos: {
      version_sustituida:
        'Die versie staat niet meer in de catalogus: de nieuwste van dezelfde minorversie (bijvoorbeeld 8.3) is geïnstalleerd.',
    },
  },
  inspectorHttp: {
    intro:
      'Ontvang webhooks en testverzoeken op een adres van deze computer en bekijk ze direct. Alles blijft in het geheugen: er wordt niets naar schijf geschreven, tenzij u het exporteert.',
    control: 'Inspectorbediening',
    escuchando: 'Luistert alleen op deze computer (127.0.0.1)',
    detenido: 'Gestopt',
    puerto: 'Poort',
    puertoAuto: 'Automatisch',
    iniciar: 'Starten',
    detener: 'Stoppen',
    urlCubo: 'Verzenden naar',
    copiarUrl: 'Adres kopiëren',
    tunelActivo: 'Bereikbaar via internet:',
    tunel: 'Openstellen via een tunnel',
    respuestaBoton: (codigo: number) => `Antwoord: ${codigo}`,
    exportar: 'Exporteren',
    exportarJson: 'JSON',
    exportarHar: 'HAR (ontwikkelaarstools van de browser)',
    exportado: 'Bestand opgeslagen. Gevoelige headers zijn verborgen.',
    limpiar: 'Wissen',
    recuento: (n: number, tam: string) => `${n} ${n === 1 ? 'verzoek' : 'verzoeken'} · ${tam}`,
    tope: 'Er worden maximaal 200 verzoeken of 20 MB bewaard (de oudste verdwijnen eerst) en 1 MB body per verzoek. Stopt bij het sluiten van de tool of de app.',
    vacioTitulo: 'Er is nog niets binnengekomen',
    vacioTextoActivo: 'Stuur een verzoek naar het adres hierboven: het verschijnt hier direct.',
    vacioTextoApagado: 'Klik op “Starten” om verzoeken op een lokaal adres te ontvangen.',
    ejemplo: 'Probeer het vanuit een terminal',
    lista: 'Ontvangen verzoeken',
    detalle: 'Details van het verzoek',
    seleccione: 'Kies een verzoek om de details te zien.',
    desde: (ip: string, hora: string) => `van ${ip} · ${hora}`,
    copiarCurl: 'Kopiëren als cURL',
    curlCopiado: 'cURL gekopieerd; gevoelige waarden staan er als <secreto>.',
    curlConSecretos: 'cURL gekopieerd met de gevoelige waarden die u hebt getoond.',
    pestanas: {
      cuerpo: 'Body',
      cabeceras: 'Headers',
      consulta: 'Query',
      firma: 'Handtekening',
      reenviar: 'Opnieuw verzenden',
    },
    sinCuerpo: 'Het verzoek heeft geen body.',
    sinConsulta: 'Het verzoek heeft geen queryparameters.',
    verComo: 'Weergeven als',
    vistas: { json: 'JSON', form: 'Formulier', texto: 'Tekst', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Body ingekort: de eerste MB van ${tam} is bewaard.`,
    hexRecortado: (tam: string) => `De eerste ${tam} worden getoond.`,
    oculta: 'Verborgen omdat het gevoelig is',
    mostrar: 'Tonen',
    ocultar: 'Verbergen',
    firma: {
      esquema: 'Aanbieder van de handtekening',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'Header met de handtekening',
      secreto: 'Webhookgeheim',
      verificar: 'Verifiëren',
      ayuda:
        'GitHub ondertekent in X-Hub-Signature-256 en Stripe in Stripe-Signature. Het geheim wordt alleen voor deze controle gebruikt: het wordt niet opgeslagen of gelogd.',
      ok: 'Geldige handtekening: de body is niet gewijzigd en is verzonden door iemand die het geheim kent.',
      noCoincide: 'De handtekening komt niet overeen met dat geheim.',
      sinCabecera: (c: string) => `Het verzoek bevat de header ${c} niet.`,
      truncado: 'Kan niet controleren: de body is ingekort.',
      formato: 'De handtekeningheader heeft niet het verwachte formaat.',
      antigua: (s: number) =>
        `De ondertekende tijdstempel is ${s} s oud: Stripe weigert tijdstempels ouder dan 300 s.`,
    },
    reenviarAyuda:
      'Wordt met dezelfde methode, headers en body verzonden naar de URL die u invoert (alleen http en https; maximaal 10 s).',
    incluirSensibles: (n: number) => `Gevoelige headers meesturen (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie en handtekeningen gaan ongewijzigd naar de doel-URL: doe dit alleen als die van u is.',
    cabeceraNoValida: (n: string) =>
      `Ongeldige header: ${n}. De waarde accepteert alleen Latijnse tekens (geen ‘€’, ‘✓’ of emoji).`,
    noReenviable: 'Dit verzoek kan niet opnieuw worden verzonden: de body is ingekort of binair.',
    urlDestino: 'Doel-URL',
    urlDestinoEj: 'Bijv.: http://localhost:8000/webhook',
    reenviar: 'Opnieuw verzenden',
    respuestaTitulo: 'Antwoord voor de afzender',
    respuestaAyuda:
      'Wat de afzender van het verzoek ontvangt: statuscode, headers en body (tot 64 KB).',
    codigo: 'Statuscode',
    cabeceras: 'Headers',
    cuerpo: 'Body',
    guardarRespuesta: 'Antwoord opslaan',
    respuestaGuardada: 'Antwoord opgeslagen.',
    tuneles: {
      titulo: 'Webhook-inspector',
      inactivo:
        'De inspector luistert niet. Start hem via Tools › HTTP-client › Webhook-inspector en klik opnieuw op “Openstellen via een tunnel”.',
      texto: (p: number) =>
        `Luistert op poort ${p} van deze computer. Een tunnel geeft hem een openbaar adres om echte webhooks van GitHub, Stripe of andere diensten te ontvangen.`,
      puerto: 'Lokale poort',
      publica: 'Openbaar adres',
      proveedor: 'Aanbieder',
      abrir: 'Tunnel openen',
      abriendo: 'Openen…',
      cerrar: 'Tunnel sluiten',
      volver: 'Terug naar de inspector',
      detener: 'Inspector stoppen',
      nota: 'De tunnel sluit wanneer u de inspector stopt of de app sluit.',
      confirmarTitulo: 'De inspector openstellen op internet?',
      confirmarTexto: (p: number) =>
        `Iedereen met het adres kan verzoeken sturen naar poort ${p} van deze computer en krijgt het ingestelde antwoord. Verder wordt niets van de computer opengesteld.`,
    },
  },
  registroSql: {
    boton: 'Querylog',
    titulo: (nombre: string) => `Querylog · ${nombre}`,
    descripcion:
      'Legt elke query vast die de server ontvangt, zodat u live ziet wat uw applicatie doet. Het is een wijziging voor de hele server en alleen beschikbaar op servers die WolfCore Dev beheert.',
    cargando: 'Status van het log lezen…',
    estadoTitulo: 'Status van het log',
    estadoActivo: 'Alle query’s worden vastgelegd',
    estadoApagado: 'Log uit',
    apagaEn: (min: number) => `Schakelt zichzelf uit over ${min} min.`,
    fines: {
      usuario: 'U hebt het uitgeschakeld.',
      plazo: 'Het schakelde zichzelf uit toen de tijd om was.',
      tope: 'Het schakelde zichzelf uit bij het bereiken van de groottelimiet.',
      arranque: 'Het is vanzelf uitgeschakeld: het stond nog aan van een eerdere sessie.',
      cierre: 'Het werd uitgeschakeld bij het sluiten van de app.',
    },
    noGestionada:
      'Deze server wordt niet door WolfCore Dev beheerd: het log inschakelen zou de configuratie van een ander programma wijzigen, dus wordt het hier niet aangeboden.',
    avisoSensible:
      'Het log slaat elke query op met de waarden (e-mailadressen, gehashte wachtwoorden, persoonsgegevens) en groeit snel: gebruik het alleen zolang u het nodig hebt. Het schakelt zichzelf uit, heeft een groottelimiet en wordt bewaard in de logmap van WolfCore Dev.',
    avisoSinValores:
      'Deze server heeft databases met echte gegevens: query’s worden zonder hun waarden getoond. Het log schakelt zichzelf uit en heeft een groottelimiet.',
    minutos: 'Uitschakelen na (min)',
    activar: 'Log inschakelen',
    desactivar: 'Log uitschakelen',
    borrar: 'Log verwijderen',
    tamano: (actual: string, tope: string) => `Bestand: ${actual} van maximaal ${tope}`,
    confirmarTitulo: 'Log van de hele server wijzigen?',
    confirmarBorrarTitulo: 'Logbestand verwijderen?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} legt ${min} min lang alle query’s op al zijn databases vast en schakelt zichzelf daarna uit.`,
    confirmarDesactivar: (nombre: string) => `${nombre} stopt met het vastleggen van query’s.`,
    confirmarBorrar:
      'Het bestand met de vastgelegde query’s wordt verwijderd. Dit kan niet ongedaan worden gemaakt.',
    confirmarBorrarPg:
      'In PostgreSQL gaan de query’s naar het eigen log van de service: dat wordt volledig geleegd, inclusief de opstartberichten. Dit kan niet ongedaan worden gemaakt.',
    confirmarBoton: 'Ja, wijzigen',
    activado: 'Log ingeschakeld.',
    desactivado: 'Log uitgeschakeld.',
    borrado: 'Logbestand verwijderd.',
    filtroTexto: 'Filteren op tekst',
    filtroBase: 'Database',
    filtroTipo: 'Type statement',
    umbral: 'Traag vanaf (ms)',
    pausar: 'Pauzeren',
    seguir: 'Hervatten',
    limpiarVista: 'Weergave wissen',
    sinDuracion:
      'MySQL en MariaDB leggen in dit log geen duur vast: gebruik voor trage query’s “Trage query’s”.',
    sinCoincidencias: 'Geen query komt overeen met het filter',
    vacioTitulo: 'Nog geen query’s',
    vacioActivo: 'Gebruik uw applicatie: de query’s verschijnen hier binnen enkele seconden.',
    vacioApagado: 'Schakel het log in om query’s live te zien.',
    columnas: { hora: 'Tijd', base: 'Database', tipo: 'Type', duracion: 'Duur', sql: 'SQL' },
    tipos: {
      select: 'Lezen',
      insert: 'Invoegen',
      update: 'Bijwerken',
      delete: 'Verwijderen',
      ddl: 'Structuur',
      transaccion: 'Transactie',
      otra: 'Overig',
    },
    lenta: 'Traag',
    sqlOculto: 'SQL verborgen (kan niet zonder waarden worden getoond)',
  },
  consultasLentas: {
    boton: 'Trage queries',
    titulo: (motor) => `Trage queries op ${motor}`,
    descripcion:
      'De queries die langer duren dan de tijd die u kiest, van de langzaamste naar de snelste.',
    cargando: 'Trage queries laden…',
    estadoTitulo: 'Status van het logboek',
    estadoActivo: (s) => `Loggen staat aan: queries van meer dan ${s} s worden vastgelegd.`,
    estadoApagado: 'Loggen staat uit.',
    noGestionada:
      'WolfCore Dev beheert deze server niet (bijvoorbeeld een server die door een ander programma is gestart): u kunt hem hier alleen bekijken, niet wijzigen.',
    umbral: 'Queries vastleggen van meer dan (seconden)',
    activar: 'Loggen inschakelen',
    aplicarUmbral: 'Tijd wijzigen',
    desactivar: 'Loggen uitschakelen',
    actualizar: 'Logboek opnieuw lezen',
    confirmarTitulo: 'Loggen van trage queries wijzigen',
    confirmarActivar: (motor, s) =>
      `Loggen wordt ingeschakeld voor de hele ${motor}-server (queries van meer dan ${s} s) en opgeslagen in zijn configuratie. Het geldt voor al zijn databases.`,
    confirmarDesactivar: (motor) =>
      `Loggen wordt uitgeschakeld voor de hele ${motor}-server en opgeslagen in zijn configuratie. Wat al is vastgelegd, blijft bewaard.`,
    confirmarBoton: 'Wijziging bevestigen',
    cancelar: 'Annuleren',
    activado: 'Loggen van trage queries ingeschakeld',
    desactivado: 'Loggen van trage queries uitgeschakeld',
    privacidad:
      'De SQL wordt getoond met zijn waarden vervangen door "?", omdat hij echte klantgegevens kan bevatten. Niets hiervan verlaat deze computer of wordt in de toepassingslogboeken geschreven.',
    columnas: {
      duracion: 'Duur',
      filas: 'Onderzochte rijen',
      base: 'Database',
      fecha: 'Datum',
      sql: 'Query',
      acciones: 'Acties',
    },
    sinBase: 'Niet toegewezen',
    verLiteral: 'Letterlijke tekst tonen',
    ocultarLiteral: 'Letterlijke tekst verbergen',
    literalAviso: 'SQL zoals hij is, met zijn waarden',
    sqlOculto: 'SQL verborgen',
    sqlOcultoAyuda:
      'Deze query kan niet worden getoond zonder echte gegevens in gevaar te brengen: deze server heeft databases met echte gegevens of de query kan niet veilig aan een database worden toegewezen.',
    copiar: 'Kopiëren',
    copiado: 'Query gekopieerd',
    truncado: (n) =>
      `Er worden hoogstens de ${n} langzaamste queries uit het einde van het logboek (de laatste 5 MB) getoond.`,
    vacioTitulo: 'Nog geen trage queries vastgelegd',
    vacioTextoApagado:
      'Schakel loggen in en gebruik uw sites: queries die langer duren dan de gekozen tijd verschijnen hier.',
    vacioTextoActivo:
      'Tot nu toe heeft geen query de gekozen tijd overschreden. Gebruik uw sites en lees het logboek opnieuw.',
  },
  esquemaBd: {
    boton: 'Schema bekijken',
    titulo: (base) => `Schema van ${base}`,
    descripcion:
      'Alleen-lezen: tabellen, kolommen, sleutels en relaties. Er worden geen gegevens uit uw tabellen gelezen.',
    cargando: 'Schema lezen…',
    error: 'Het databaseschema kon niet worden gelezen.',
    reintentar: 'Opnieuw proberen',
    buscar: 'Een tabel zoeken',
    tablas: (n) => plural(n, 'tabel', 'tabellen'),
    vista: 'view',
    truncado: (n) => `De lijst is ingekort tot ${n} tabellen: de database heeft er meer.`,
    sinResultados: 'Geen tabel komt overeen met de zoekopdracht.',
    elegir: 'Kies een tabel uit de lijst om de kolommen, sleutels en relaties te zien.',
    columnas: 'Kolommen',
    indices: 'Indexen',
    sinIndices: 'Deze tabel heeft geen indexen.',
    relaciones: 'Relaties',
    sinRelaciones: 'Deze tabel heeft geen relaties met andere.',
    salientes: 'Verwijst naar',
    entrantes: 'Waarnaar wordt verwezen door',
    alBorrar: 'Bij verwijderen:',
    alActualizar: 'Bij bijwerken:',
    irA: (tabla) => `Naar tabel ${tabla}`,
    col: {
      nombre: 'Kolom',
      tipo: 'Type',
      nulo: 'Nullable',
      defecto: 'Standaard',
      clave: 'Sleutel',
    },
    si: 'Ja',
    no: 'Nee',
    pk: 'PK',
    unico: 'uniek',
    vacioTitulo: 'Deze database heeft geen tabellen',
    vacioTexto:
      'Wanneer u tabellen aanmaakt (bijvoorbeeld met de migraties van uw project), verschijnen ze hier.',
    volverAlDiagrama: 'Terug naar het diagram',
  },
  asistentes: {
    soloConfiguracion: 'Configuratie gevonden; programma niet gedetecteerd',
    conectadoPuente: 'Verbonden via de wolf mcp-brug: werkt zolang WolfCore Dev geopend is',
    motivoSinCli:
      'Het commando wolf is nodig: voeg het toe aan het PATH via Instellingen (sectie over het commando wolf) en detecteer opnieuw.',
    notaPuente:
      'Verbindt via de brug «wolf mcp»: het bestand bevat alleen het commando dat hem start, nooit het token, en het werkt ook als u het programma los opent. WolfCore Dev moet open zijn, met de MCP-server aan.',
    pestana: 'Assistenten koppelen',
    explicacion:
      'Door te koppelen kan uw AI-assistent (Claude, Codex…) uw WolfCore Dev-services bekijken en beheren; voor gevoelige acties wordt altijd om uw bevestiging gevraagd.',
    alcance:
      'WolfCore Dev voegt alleen zijn eigen item ‘wolfcore’ toe aan of verwijdert het uit de configuratie van elk programma, bewaart eerst een kopie met datum en schrijft uw token nooit in die bestanden.',
    notaVariable:
      'Om het te laten werken opent u de assistent vanuit WolfCore Dev (AI › Agents › ‘Openen in een project’).',
    recargar: 'Opnieuw detecteren',
    conectado: 'Gekoppeld: open hem vanuit WolfCore Dev (AI › Agents)',
    conectadoAppGrafica: 'Open hem vanuit WolfCore Dev (AI › Agents) zodat hij kan koppelen',
    noSePudoLeer: 'Kon niet worden gelezen',
    instalado: 'Geïnstalleerd, niet gekoppeld',
    noInstalado: 'Niet geïnstalleerd',
    noCompatible: 'Nog niet ondersteund',
    motivoLocales:
      'Dit zou vereisen dat het token als platte tekst wordt opgeslagen; het komt er met een veilige brug.',
    motivoAppGrafica:
      'Het is een grafische toepassing en AI › Agents kan haar nog niet met het token openen: ‘Koppelen’ blijft uitgeschakeld tot dat kan.',
    motivoIlegible: {
      invalido:
        'De configuratie is ongeldig; WolfCore Dev laat haar ongemoeid. Herstel haar of zet haar terug vanuit een kopie.',
      demasiado_grande:
        'Het bestand is groter dan 5 MB en lijkt geen configuratie; WolfCore Dev laat het ongemoeid.',
      sin_acceso: 'Het bestand kon niet worden geopend (rechten, of het is geen gewoon bestand).',
    },
    conectar: 'Koppelen',
    quitar: 'Verbreken',
    copiar: 'Configuratie kopiëren',
    carpeta: 'Configuratiemap openen',
    archivo: 'Configuratiebestand',
    cambios: 'Dit verandert er in het bestand:',
    omitidas: (n: number) => `… ${n} ongewijzigde regels …`,
    titulo: (n: string) => `${n} koppelen`,
    tituloQuitar: (n: string) => `Koppeling van ${n} verwijderen`,
    aceptarConectar: 'Koppelen',
    aceptarQuitar: 'Koppeling verwijderen',
    preparando: 'Voorbeeld voorbereiden…',
    archivoNuevo: 'Het bestand bestaat nog niet: het wordt aangemaakt.',
    sinCambios: 'Er is niets te wijzigen: het is al zo.',
    copiaPrevia:
      'Vóór het schrijven wordt naast het bestand een kopie met datum bewaard (de laatste 5 blijven bestaan).',
    comentarios:
      'Let op: opmerkingen binnen het item ‘wolfcore’ gaan verloren. De rest van het bestand verandert niet.',
    finalesMezclados:
      'Let op: het bestand mengt regeleinden (CRLF en LF) en omdat het volledig opnieuw wordt geschreven, worden ze gelijkgetrokken.',
    hConectado: (n: string) => `${n} gekoppeld.`,
    hQuitado: (n: string) => `Koppeling van ${n} verwijderd.`,
    hSinCambios: 'Er is niets veranderd.',
    hCopia: (n: string) => `Kopie opgeslagen: ${n}`,
    hTokenEscrito:
      'Het bestand bevatte het token als platte tekst: de kopie verbergt het en het bestand bevat het niet meer.',
    hTokenSigue: (donde: string) =>
      `Het token staat nog als platte tekst elders in het bestand (‘${donde}’) en is niet aangeraakt: verwijder het handmatig. De vorige kopie bewaart het gemaskeerd (***).`,
    hCopiada: 'Configuratie gekopieerd (zonder het token).',
  },
  avisoPlegable: {
    verDetalles: 'Details tonen',
    ocultarDetalles: 'Details verbergen',
    tunelesRapidos: 'Hoe snelle tunnels werken',
    seguridadBuzones: 'Opmerkingen over mailvangers en beveiliging',
    sinProveedores: 'Nog geen externe SMTP-providers',
  },
  agentes: {
    conectado: 'Verbonden',
    desconectar: 'Verbreken',
    notaMcpTitulo: 'Hoe agents zich bij de MCP authenticeren',
  },
  actualizaciones: {
    titulo: 'Updates',
    dialogoTitulo: 'Er is een nieuwe versie van WolfCore Dev',
    versiones: (actual: string, nueva: string) =>
      `Geïnstalleerde versie: ${actual}. Nieuwe versie: ${nueva}.`,
    notas: 'Wat is er nieuw',
    smartscreen:
      'Windows kan een SmartScreen-waarschuwing tonen omdat WolfCore Dev nog niet is ondertekend met een codeondertekeningscertificaat. De download wordt vóór de installatie gecontroleerd met een controlesom (sha512).',
    respaldoSinBases:
      'Vóór de installatie wordt een back-up van uw instellingen opgeslagen. Die bevat geen databases en geen wachtwoorden: maak zo nodig zelf een back-up van de databases. Er wordt niets geïnstalleerd zonder uw bevestiging.',
    masTarde: 'Later',
    omitir: 'Deze versie overslaan',
    actualizarAhora: 'Nu bijwerken',
    instalar: 'Installeren en opnieuw starten',
    descargando: (porcentaje: number) => `Downloaden… ${porcentaje}%`,
    lista:
      'De update is gedownload en gecontroleerd. Bij het installeren sluit WolfCore Dev, installeert het zich zonder wizard (Windows kan om beheerdersrechten vragen) en opent het daarna vanzelf opnieuw.',
    ajustes: {
      sinClave:
        'Updates zijn uitgeschakeld: deze versie heeft geen ingestelde publicatiesleutel en kan dus niet controleren of een nieuwe versie echt is. U kunt de op GitHub gepubliceerde versies bekijken en handmatig installeren.',
      abrirPagina: 'Pagina met de versies openen',
      reportar: 'Een probleem melden of een functie aanvragen',
      descripcion:
        'WolfCore Dev zoekt alleen naar nieuwe versies onder de officieel op GitHub gepubliceerde versies en installeert er nooit een zonder uw bevestiging.',
      buscarAlAbrir: 'Bij het opstarten naar updates zoeken',
      buscarAhora: 'Nu zoeken',
      alDia: 'WolfCore Dev is up-to-date.',
      ultima: (fecha: string) => `Laatst gecontroleerd: ${fecha}`,
      nunca: 'Er is nog niet gecontroleerd.',
      omitida: (version: string) => `Overgeslagen versie: ${version}`,
      volverAvisar: 'Opnieuw melden',
    },
  },
  diagramaBd: {
    boton: 'Diagram bekijken',
    titulo: (base: string) => `Diagram van ${base}`,
    descripcion:
      'Alleen lezen: tabellen, sleutels en relaties worden getekend, met zoomen en slepen. Er worden geen gegevens uit uw tabellen gelezen.',
    ayuda:
      'Sleep de achtergrond om te verplaatsen en gebruik het muiswiel om in of uit te zoomen. Klik op een tabel om de relaties te markeren.',
    calculando: 'Diagram berekenen…',
    error: 'Het diagram van de database kon niet worden getekend.',
    recortado: (mostradas: number, total: number) =>
      `${mostradas} van ${total} tabellen getoond: die het dichtst bij de gekozen tabel liggen. Kies een andere tabel om die met haar relaties te zien.`,
    fueraDeVista: (n: number) => `Relaties met tabellen buiten beeld: ${n}`,
    enfocar: 'Focustabel',
    buscar: 'Tabel zoeken…',
    acercar: 'Inzoomen',
    alejar: 'Uitzoomen',
    ajustar: 'Aan venster aanpassen',
    lienzo: 'Diagram van de databasetabellen en hun relaties',
    tabla: (nombre: string, columnas: number) => `Tabel ${nombre} (${columnas} kolommen)`,
    otrasColumnas: (n: number) => `Overige kolommen: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: primaire sleutel. FK: refererende sleutel. Elke lijn verbindt een veld met het veld waarnaar het verwijst; 1:N betekent dat één rij van de doeltabel veel gekoppelde rijen kan hebben, en 1:1 slechts één.',
    esquema: 'Schema',
    todosEsquemas: 'Alle schema’s',
    exportarSvg: 'SVG exporteren',
    exportarPng: 'PNG exporteren',
    exportado: 'Diagram opgeslagen.',
    errorExportar: 'Het diagram kon niet worden geëxporteerd.',
    topeAlcanzado: (n: number) =>
      `De limiet van ${n} gelezen tabellen is bereikt: de database heeft er meer en die staan niet in het diagram.`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Openen in Chat',
    abrirEnChatAyuda:
      'Zen-Pas beantwoordt alleen vragen over WolfCore Dev. Je kunt deze vraag stellen in de Chat, die het programma en je projecten niet ziet.',
    fijas: {
      saludo:
        'Hallo! Ik ben Zen-Pas, de assistent van WolfCore Dev. Ik kan uitleggen hoe u de app gebruikt, wat een fout of waarschuwing betekent en verbeteringen voorstellen. Waarmee kan ik helpen?',
      gracias: 'Graag gedaan! Als u nog iets over WolfCore Dev nodig hebt, ben ik er.',
      despedida: 'Tot ziens! Als u me nodig hebt, opent u me via het wolfpictogram.',
      ayuda:
        'Ik ben Zen-Pas, de assistent van WolfCore Dev. Je kunt met me praten over alles: de app, programmeren of elke andere vraag. Ik heb geen hulpmiddelen: ik wijzig of start zelf niets, ik leg alleen uit hoe het moet.',
      sinModelo:
        'Om te antwoorden heb ik een AI-model nodig en er is er nu geen beschikbaar. Optie 1 (lokaal en privé): schakel Ollama in bij Services en installeer een model bij AI › Lokale modellen (bijvoorbeeld llama3.2). Optie 2: kies hieronder een cloudprovider.',
    },
    titulo: 'Zen-Pas-assistent',
    abrir: 'Zen-Pas, de assistent, openen',
    cerrar: 'Zen-Pas sluiten',
    ayudaMover:
      'Sleep hem of gebruik de pijltjestoetsen om hem te verplaatsen; Esc sluit het paneel',
    soloLectura:
      'Alleen lezen: Zen-Pas raadpleegt de handleiding en de status van de app, maar wijzigt of start niets.',
    conversacion: 'Gesprek met Zen-Pas',
    vacio:
      'Vraag me wat je wilt: hoe je WolfCore Dev gebruikt, wat een fout betekent, een programmeervraag of iets heel anders.',
    rechazo: 'Ik kan alleen helpen met WolfCore Dev. Probeer een vraag over de app.',
    irA: (pantalla: string) => `Naar ${pantalla}`,
    fuentes: 'Bronnen uit de handleiding',
    viaLocal: (modelo: string) => `${modelo} antwoordde op deze computer`,
    viaNube: (nombre: string) => `${nombre} antwoordde (de vraag verliet de computer)`,
    nuevaConversacion: 'Nieuw gesprek',
    ocultar: {
      boton: 'Assistent verbergen',
      ayuda:
        'Zen-Pas verbergen. Hij komt terug als u op «Zen-Pas om hulp vragen» tikt of via Instellingen.',
      mostrar: 'De assistent Zen-Pas tonen',
      descripcion:
        'De zwevende wolf die de app en de fouten uitlegt. Wilt u hem liever niet zien, dan kunt u hem verbergen; hij komt terug als u Zen-Pas om hulp vraagt of hem hier inschakelt.',
    },
    pensando: 'Aan het nadenken…',
    dondeSeProcesa: 'Waar het wordt verwerkt',
    local: 'Op deze computer (Ollama)',
    saleDelEquipo: 'verlaat de computer',
    sinModeloLocal:
      'Ollama heeft geen model geïnstalleerd: installeer er een bij AI › Lokale modellen of kies een cloudprovider.',
    avisoNube: (nombre: string) =>
      `Uw vraag, enkele fragmenten uit de handleiding en een statusoverzicht zonder namen verlaten deze computer richting ${nombre}. Zen-Pas verstuurt nooit sleutels of .env-bestanden.`,
    aceptoNube: 'Ik begrijp dat mijn vraag deze computer verlaat',
    pregunta: 'Uw vraag',
    ejemplo: 'Bijvoorbeeld: hoe maak ik een database aan?',
    cancelar: 'Annuleren',
    preguntar: 'Vragen',
    enmascarado: 'Een deel van het antwoord is verborgen omdat het op een geheim leek.',
  },
  copias: {
    titulo: 'Back-ups',
    integra:
      'Back-up intact: elk bestand komt overeen met zijn SHA-256-vingerafdruk. Hij is niet versleuteld, dus de herkomst kan niet worden gecontroleerd.',
    sinCifrarTitulo: 'Onversleutelde back-up',
    sinCifrarTexto:
      'Niet versleuteld: de herkomst kan niet worden gecontroleerd. Iedereen die naar de bestemming kan schrijven, kan hem daar hebben neergezet. Open hem alleen als je weet dat hij van jou is.',
    sinCifrarAbrir: 'Toch openen',
    soloNube: (n: number) =>
      n === 1
        ? '1 bestand dat alleen in de cloud staat is niet geback-upt (het staat in OneDrive maar is niet gedownload).'
        : `${n} bestanden die alleen in de cloud staan zijn niet geback-upt (ze staan in OneDrive maar zijn niet gedownload).`,
    configuracion: 'Configuratie',
    descripcion:
      'Back-ups van je projecten, van de WolfCore Dev-databases en van je instellingen in een gesynchroniseerde map (OneDrive, Google Drive, Dropbox) of in S3-compatibele opslag. Ze bevatten nooit .env, sleutels of node_modules.',
    sinConfigurar:
      'Er zijn nog geen back-ups ingesteld. Kies waar ze komen, wat erin gaat en wanneer ze gemaakt worden.',
    configurar: 'Back-ups instellen',
    estados: {
      ok: 'Bijgewerkt',
      error: 'Laatste mislukt',
      sin: 'Niet ingesteld',
      curso: 'Back-up bezig…',
      nunca: 'Nog geen back-ups',
    },
    estado: 'Status',
    ultima: 'Laatste back-up',
    proxima: 'Volgende back-up',
    nunca: 'Nog geen',
    soloManual: 'Alleen als je erom vraagt',
    correcta: 'Geslaagd',
    fallida: (motivo: string) => `Mislukt: ${motivo}`,
    hacerAhora: 'Nu back-uppen',
    copiando: 'Back-up wordt gemaakt…',
    hecha: (n: number) =>
      n === 1
        ? 'Back-up opgeslagen. 1 back-up wordt bewaard.'
        : `Back-up opgeslagen. ${n} back-ups worden bewaard.`,
    omitidos: (n: number) =>
      n === 1
        ? '1 item is overgeslagen (bijvoorbeeld een database waarvan de service gestopt is).'
        : `${n} items zijn overgeslagen (bijvoorbeeld een database waarvan de service gestopt is).`,
    destino: 'Bestemming',
    incluir: 'Wat erin gaat',
    cuando: 'Wanneer',
    cifrado: 'Versleuteling',
    cambiar: 'Wijzigen',
    probar: 'Verbinding testen',
    probarOk: 'Verbinding in orde: er kan naar de bestemming worden geschreven.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Andere map',
      s3: 'S3-compatibel',
    },
    opciones: {
      proyectos: 'Projecten',
      git: '.git-map van elk project',
      bases: 'Databases van WolfCore Dev',
      config: 'Instellingen van WolfCore Dev',
    },
    ayudas: {
      proyectos: 'Zonder node_modules en vendor. Nooit .env of sleutelbestanden.',
      git: 'De Git-geschiedenis van elk project (neemt meer ruimte in).',
      bases:
        'Dumps van de draaiende WolfCore Dev-instanties. Een MySQL of PostgreSQL van een ander programma wordt nooit aangeraakt.',
      config: 'Sites, versies en instellingen, zonder sleutels of geheimen.',
    },
    nadaIncluido: 'Niets gekozen',
    frecuencias: { manual: 'Handmatig', diaria: 'Elke dag', semanal: 'Elke week' },
    frecuencia: 'Frequentie',
    hora: 'Tijd',
    dia: 'Dag',
    dias: ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'],
    conservar: 'Te bewaren back-ups',
    conservarAyuda: 'De oudste van deze computer worden automatisch verwijderd (1 tot 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} om ${hora} · ${conservar} bewaard`,
    resumenManual: (conservar: number) => `Handmatig · ${conservar} bewaard`,
    programaAyuda:
      'De back-up loopt terwijl WolfCore Dev open is; was het op dat moment gesloten, dan loopt hij bij het openen.',
    cifrar: 'Versleutelen met wachtwoord',
    cifrarAyuda:
      'AES-256-GCM met een sleutel afgeleid van je wachtwoord. Zonder wachtwoord kan niets worden hersteld: bewaar het op een veilige plek.',
    sinCifrar: 'Niet versleuteld',
    cifradaRecordada: 'Versleuteld · wachtwoord onthouden op deze computer',
    cifradaSinRecordar: 'Versleuteld · wachtwoord wordt bij elke back-up gevraagd',
    contrasena: 'Wachtwoord',
    contrasenaRepetir: 'Herhaal het wachtwoord',
    recordar: 'Onthouden op deze computer (versleuteld door het systeem)',
    recordarAyuda: 'Geplande back-ups werken alleen met een onthouden wachtwoord.',
    contrasenaGuardada: 'Wachtwoord onthouden ✓',
    olvidar: 'Vergeten',
    problemaCorta: (n: number) => `Het wachtwoord moet minstens ${n} tekens hebben.`,
    problemaDistinta: 'De twee wachtwoorden komen niet overeen.',
    pedirTitulo: 'Wachtwoord van de back-ups',
    pedirTexto:
      'Typ het wachtwoord waarmee de back-ups worden versleuteld. Het wordt alleen deze keer gebruikt.',
    continuar: 'Doorgaan',
    lista: 'Opgeslagen back-ups',
    listaVacia: 'Er zijn nog geen back-ups op deze bestemming.',
    actualizar: 'Vernieuwen',
    alcances: { completa: 'Volledig', proyecto: 'Project', base: 'Database' },
    cifradaEtiqueta: 'Versleuteld',
    deOtroEquipo: 'Van een andere computer',
    restaurar: 'Herstellen…',
    asistente: {
      titulo: 'Back-ups instellen',
      pasos: ['Bestemming', 'Wat erin gaat', 'Wanneer en versleuteling'],
      atras: 'Terug',
      siguiente: 'Volgende',
      guardar: 'Opslaan',
      destinoAyuda:
        'WolfCore Dev schrijft per back-up één bestand naar de bestemming; in een gesynchroniseerde map uploadt de cloud-app het.',
      detectadas: 'Gesynchroniseerde mappen op deze computer',
      otraCarpeta: 'Andere map…',
      carpetaElegida: 'Gekozen map',
      s3: 'S3-compatibele opslag',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… Alleen HTTPS.',
      endpoint: 'Endpoint',
      region: 'Regio',
      bucket: 'Bucket',
      prefijo: 'Voorvoegsel (optioneel)',
      estiloRuta: 'Adressen in padstijl',
      estiloRutaAyuda:
        'Laat aan voor MinIO en de meeste compatibele diensten; zet uit als je provider bucket.domein vereist.',
      clave: 'Toegangssleutel',
      secreta: 'Geheime sleutel',
      guardada: 'Opgeslagen ✓',
      clavesAyuda: 'Ze worden versleuteld door het systeem opgeslagen en nooit meer getoond.',
      ...r21Nl.nube.asistente,
      elegirDestino: 'Kies een bestemming om verder te gaan.',
      faltanClaves: 'Typ de toegangssleutel en de geheime sleutel.',
      incluirAyuda:
        'Nooit inbegrepen: .env, privésleutels, inloggegevens van tools, node_modules en vendor.',
      guardado: 'Back-ups ingesteld.',
    },
    restaurarTitulo: (fecha: string) => `Back-up van ${fecha} herstellen`,
    abrir: 'Back-up openen',
    abriendo: 'Back-up downloaden en controleren…',
    contrasenaCopia: 'Deze back-up is versleuteld: typ het wachtwoord.',
    verificada: 'Back-up gecontroleerd: elk bestand komt overeen met zijn SHA-256-vingerafdruk.',
    proyectos: 'Projecten',
    archivos: (n: number, tamano: string) =>
      n === 1 ? `1 bestand · ${tamano}` : `${n} bestanden · ${tamano}`,
    bases: 'Databases',
    baseReemplaza: 'Bestaat al: wordt vervangen (eerst wordt een snapshot opgeslagen).',
    baseNueva: 'Wordt aangemaakt in de eigen WolfCore Dev-instantie.',
    baseApagada: 'Start de WolfCore Dev-instantie om deze te herstellen.',
    config: 'Instellingen van WolfCore Dev',
    configAyuda:
      'Opgeslagen als .wolfperfil-profiel: importeer het via Profielen om te zien wat er verandert voordat je het toepast.',
    carpeta: 'Map om naar te herstellen',
    elegirCarpeta: 'Map kiezen…',
    sinCarpeta: 'Geen map gekozen',
    carpetaAyuda: 'Elk project gaat naar een nieuwe submap: er wordt nooit iets overschreven.',
    nadaElegido: 'Kies wat je wilt herstellen.',
    confirmarTitulo: 'Nu herstellen?',
    confirmarProyectos: (n: number) =>
      n === 1 ? '1 project gaat naar een nieuwe map.' : `${n} projecten gaan naar nieuwe mappen.`,
    confirmarBases: (n: number) =>
      n === 1
        ? '1 database wordt hersteld in de eigen WolfCore Dev-instantie; bestaat die al, dan wordt eerst een snapshot opgeslagen.'
        : `${n} databases worden hersteld in hun WolfCore Dev-instanties; bestaande krijgen eerst een snapshot.`,
    confirmarConfig: 'De instellingen worden opgeslagen als profiel om later te importeren.',
    confirmar: 'Herstellen',
    restaurado: 'Herstel voltooid.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `Database ${base} hersteld.`,
    restauradoConfig: (archivo: string) => `Instellingenprofiel: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Back-ups: laatste ${hace}`,
      error: (hace: string) => `Back-ups: laatste mislukt (${hace})`,
      nunca: 'Back-ups: nog geen',
      curso: 'Back-ups: back-up bezig…',
      sin: 'Back-ups niet ingesteld',
    },
    menuProyecto: 'Nu back-uppen naar de cloud',
    menuSinConfigurar: 'Stel eerst de back-ups in bij Instellingen.',
    menuHecha: (nombre: string) => `Back-up van ${nombre} opgeslagen in de cloud.`,
    respaldarNube: 'Ook in de cloud opslaan',
    respaldarNubeAyuda: (destino: string) =>
      `Daarnaast een back-up van deze database in: ${destino}`,
    respaldarNubeHecha: 'Cloud-back-up opgeslagen.',
    respaldarNubeFallo: 'De lokale back-up is gemaakt, maar de cloud-back-up is mislukt.',
  },
  respaldoNube: {
    titulo: 'Versleutelde back-up in de cloud',
    descripcion:
      'WolfCore Dev slaat een versleuteld bestand op in een map die Google Drive, OneDrive of Dropbox synchroniseert. Het meldt zich bij geen enkele cloud aan en bewaart uw wachtzin niet: zonder die wachtzin kan niemand de back-up openen.',
    aviso:
      'Bewaar de wachtzin op een veilige plek. Als u hem kwijtraakt, kan de back-up niet worden hersteld.',
    carpeta: 'Gesynchroniseerde map',
    sinCarpeta: 'U hebt nog geen map gekozen.',
    elegir: 'Map kiezen…',
    sugeridas: 'Gevonden mappen',
    copias: 'Te bewaren kopieën',
    incluirBases: 'Databases opnemen',
    incluirCa: 'CA en certificaten opnemen',
    frase: 'Wachtzin voor versleuteling',
    fraseRepetida: 'Herhaal de wachtzin',
    problemas: {
      frase_corta: (min: number) => `De wachtzin moet minstens ${min} tekens bevatten.`,
      distinta: 'De twee wachtzinnen komen niet overeen.',
    },
    respaldar: 'Nu een back-up maken',
    hecho: (copias: number) => `Back-up opgeslagen en gecontroleerd. Kopieën in de map: ${copias}.`,
    listaTitulo: 'Back-ups in de map',
    vacia: 'Er staan geen back-ups in deze map.',
    verificar: 'Controleren',
    restaurar: 'Herstellen…',
    verificado: 'De back-up opent met die wachtzin en is intact.',
    pideFrase: 'Typ de wachtzin om te controleren of te herstellen.',
  },
  nav: {
    ayuda: 'Help',
    confianza: 'Certificaten',
  },
  barra: {
    contraerBuscador: 'Zoeken inklappen tot het vergrootglas',
    expandirBuscador: 'Volledige zoekbalk tonen',
    plegarMenu: 'Menu inklappen',
    desplegarMenu: 'Menu uitklappen',
    memoriaAyuda: 'Kies hoeveel: licht, gemiddeld of diep',
    discoEtiqueta: 'Schijfruimte vrijmaken',
    discoAyuda:
      'Zoekt tijdelijke bestanden en caches die kunnen worden verwijderd en toont u de lijst voordat er iets wordt verwijderd',
    atras: 'Terug (Alt+←)',
    adelante: 'Vooruit (Alt+→)',
    volverA: (pantalla: string) => `Terug naar ${pantalla}`,
  },
  ayuda: {
    descripcion:
      'De handleiding van WolfCore Dev, met zoekfunctie. Druk op F1 op elk scherm om het bijbehorende hoofdstuk te openen.',
    buscar: 'Zoek in de handleiding… (bijv. „poort wijzigen”, „database maken”)',
    capitulos: 'Hoofdstukken',
    resultados: (n: number) => (n === 1 ? '1 resultaat' : `${n} resultaten`),
    sinResultados: (q: string) =>
      `We vonden niets voor „${q}” in de handleiding. Probeer andere woorden of vraag het aan Zen-Pas.`,
    preguntarLobo: 'Vraag het aan Zen-Pas',
    soloEspanol: 'De handleiding is voorlopig alleen in het Spaans beschikbaar.',
    exportar: {
      boton: 'Exporteren',
      capituloPdf: 'Dit hoofdstuk als PDF',
      capituloWord: 'Dit hoofdstuk als Word (.docx)',
      completoPdf: 'Volledige handleiding als PDF',
      completoWord: 'Volledige handleiding als Word (.docx)',
      preparando: 'Document voorbereiden…',
      hecho: 'Document opgeslagen',
    },
    masEnManual: 'Meer in de handleiding →',
    capituloNoExiste: 'Dat hoofdstuk bestaat niet. Kies er een uit de lijst.',
    grupoManual: 'Handleiding',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `PHP voor ${dominio} kiezen →`,
  },
  selectorModelo: {
    vision: 'beeld',
    grupoCombos: 'Combo’s (meerdere providers met reserve)',
    comboEtiqueta: 'Combo',
    etiqueta: 'Model',
    automatico: 'Automatisch (eerste beschikbare lokale model)',
    grupoLocal: 'Op deze computer',
    grupoNube: 'Cloud (de vraag verlaat de computer)',
    nubeEtiqueta: 'Cloud',
    local: 'lokaal',
    nube: 'cloud',
    usando: 'In gebruik: {modelo} ({donde})',
    ollamaApagado: 'Ollama draait niet.',
    encender: 'Aanzetten? (AI › Lokaal)',
    sinModelos: 'Er zijn geen lokale modellen geïnstalleerd.',
    instalar: 'Er een installeren? (AI › Lokaal)',
    buscar: 'Opnieuw zoeken',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev beheert uw lokale ontwikkelomgeving onder Windows: services, .test-sites met HTTPS, databases, tunnels, hulpmiddelen en AI, alles in één app.',
    licenciaPrograma: 'WolfCore Dev wordt verspreid onder de MIT-licentie.',
    notasTitulo: (v: string) => `Nieuw in versie ${v}`,
    sinNotas: 'Deze versie heeft geen notities.',
    anteriores: 'Eerdere versies',
    creditosTitulo: 'Dankbetuiging en licenties van derden',
    creditosTexto:
      'WolfCore Dev is gebouwd op vrije software. Deze lijst wordt gegenereerd uit de productieafhankelijkheden in de app, met de licentie van elk.',
    verLicencias: (n: number) => `Alle ${n} afhankelijkheden tonen`,
    ocultarLicencias: 'Lijst verbergen',
    buscarLicencia: 'Afhankelijkheid zoeken…',
    sinCoincidencias: 'Geen overeenkomsten.',
    abrirManual: 'Handleiding openen',
    abrirRepositorio: 'Repository en releases',
  },
  plantillas: {
    renombrar: {
      titulo: 'Sjabloon hernoemen',
      hecha: (nombre: string) => `Sjabloon hernoemd naar “${nombre}”.`,
      error: 'De sjabloon kon niet worden hernoemd',
    },
    carpeta: {
      titulo: 'Sjabloon vanuit een map',
      intro:
        'Kies de map van een project: een kopie van de bestanden wordt opgeslagen als sjabloon voor nieuwe projecten. .env, vendor, node_modules, .git, sleutels en bestanden die een geheim lijken te bevatten, worden nooit meegenomen.',
      elegir: 'Map kiezen',
      cambiar: 'Map wijzigen',
      sinElegir: 'U hebt nog geen map gekozen.',
    },
    lista: {
      desdeCarpeta: 'Maken vanuit een map',
      editarEtiqueta: (nombre: string) => `Sjabloon ${nombre} hernoemen`,
    },
  },
  capacidadesModelo: {
    aria: 'Mogelijkheden van het model',
    detalle: 'Familie, grootte, kwantisatie en context volgens Ollama',
    segunOllama: 'Volgens Ollama.',
    estimada: 'Geschat op basis van de modelnaam: Ollama bevestigt het niet.',
    contexto: (n: string) => `${n} context`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Beeld',
      audio: 'Audio',
      herramientas: 'Tools',
      codigo: 'Code',
      razonamiento: 'Redeneren',
      embeddings: 'Embeddings',
      contextoLargo: 'Lange context',
    },
    descripciones: {
      vision: 'begrijpt afbeeldingen',
      audio: 'begrijpt audio',
      herramientas: 'kan tools (functies) van uw toepassing aanroepen',
      codigo: 'gemaakt voor programmeren en code aanvullen',
      razonamiento: 'redeneert stap voor stap voordat het antwoordt',
      embeddings: 'zet tekst om in vectoren om te zoeken; niet om mee te chatten',
      contextoLargo: 'accepteert lange teksten in één keer',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Tokens per dag en aanbieder' : 'Geschatte kosten per dag en aanbieder',
    metrica: 'Tonen',
    tokens: 'Tokens',
    coste: 'Kosten',
    unidadTokens: 'tokens',
    dias90: '90 dagen',
    totalPeriodo: (tokens: string, coste: string) =>
      `In deze periode: ${tokens} · ${coste} geschat`,
    otros: 'Overige',
    sinUso: 'Geen verzoeken op deze dag',
    solicitudes: (n: number) => (n === 1 ? '1 verzoek' : `${n} verzoeken`),
    vacioTitulo: 'Geen gebruik in deze periode',
    cargando: 'Gebruiksgeschiedenis laden…',
  },
  panelDisco: {
    limpiezaCompleta: 'Meer opschoonopties',
    buscando: 'Zoeken naar wat opgeschoond kan worden…',
    nada: 'Er is nu niets wat veilig opgeschoond kan worden.',
    recientes:
      'Tijdelijke bestanden van minder dan 24 uur en alles wat in gebruik is, blijven ongemoeid.',
    limpiarX: (x: string) => `${x} opschonen`,
    todoEnUso:
      'Er is niets vrijgemaakt: de bestanden zijn in gebruik. Sluit die programma’s en probeer het opnieuw.',
    soloPapelera: 'Alles ging naar de Prullenbak: de ruimte komt terug als u hem leegt.',
    ahoraLibres: (x: string) => `Nu ${x} vrij.`,
    usados: (u: string, t: string) => `${u} in gebruik van ${t}`,
  },
  nuevoProyecto: {
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `Wordt aangemaakt als “${nombre}” (zonder accenten, kleine letters, met koppeltekens).`,
      irAVersiones: 'Naar Versies',
    },
    terminal: {
      abrir: 'Open na afloop een terminal in de map',
      cual: 'Terminal',
    },
    faltaRuntime: (n: string) =>
      `${n} ontbreekt: installeer het via Diensten voordat je het project aanmaakt.`,
    categorias: {
      frontend: 'Frontend',
      backend: 'Backend',
      estatico: 'Statisch',
    },
    tipos: {
      php: { nombre: 'PHP-pagina', descripcion: 'Een kant-en-klare index.php, zonder downloads.' },
      node: {
        nombre: 'Minimale Node.js',
        descripcion: 'Een server.js zonder pakketten om te downloaden.',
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
    lista: 'Gesprekken',
    nueva: 'Nieuw gesprek',
    listaVacia: 'Er zijn nog geen gesprekken. Schrijf je eerste bericht.',
    sinTitulo: 'Gesprek zonder titel',
    renombrar: 'Hernoemen',
    renombrarTitulo: 'Naam van het gesprek',
    borrar: 'Verwijderen',
    borrarTitulo: 'Dit gesprek verwijderen?',
    borrarTexto:
      '‘{titulo}’ wordt van deze computer verwijderd. Dit kan niet ongedaan worden gemaakt.',
    borrarTodo: 'Alles verwijderen',
    borrarTodoTitulo: 'De hele chatgeschiedenis verwijderen?',
    borrarTodoTexto:
      'Alle gesprekken worden van deze computer verwijderd. Dit kan niet ongedaan worden gemaakt.',
    cancelar: 'Annuleren',
    cerrar: 'Sluiten',
    exportar: 'Exporteren naar .md',
    exportado: 'Gesprek geëxporteerd.',
    exportadoEl: 'Geëxporteerd uit WolfCore Dev op',
    con: 'met',
    usted: 'U',
    modelo: 'Model',
    sinAcceso:
      'Deze chat ziet je programma, projecten of bestanden niet: alleen wat je hier typt, plakt of bijvoegt. Hij kan bestanden en documenten maken en herinneringen of notities klaarzetten die jij bevestigt.',
    vacioTitulo: 'Praat over alles wat je wilt',
    vacioTexto:
      'Kies hierboven een model en schrijf je bericht. Je kunt tekst plakken of een document bijvoegen (PDF, Word, Excel, tekst of code) en, met een model met beeldherkenning, een afbeelding.',
    sug1: 'Leg een concept uit met een eenvoudig voorbeeld',
    sug2: 'Help me een formele e-mail te schrijven',
    sug3: 'Controleer en verbeter deze tekst:',
    sug4: 'Geef me ideeën voor een klein project',
    escribir: 'Schrijf je bericht…',
    enviar: 'Verzenden',
    detener: 'Stoppen',
    reintentar: 'Opnieuw proberen',
    copiar: 'Kopiëren',
    copiado: 'Gekopieerd',
    copiarCodigo: 'Code kopiëren',
    codigo: 'code',
    atajo: 'Enter verzendt · Shift+Enter voegt een regeleinde toe',
    pensando: 'Aan het denken…',
    razonamiento: 'Redenering van het model',
    incompleta: 'Het antwoord is gestopt voordat het klaar was.',
    cortada: 'Het antwoord is afgekapt door de lengtelimiet van de provider.',
    respondioRespaldo: 'De reserve van de combo heeft geantwoord.',
    enEsteEquipo: 'Op deze computer',
    saleDelEquipo: 'Cloud: de tekst verlaat de computer',
    adjuntar: 'Afbeelding bijvoegen',
    sinVision:
      'Dit model ondersteunt geen afbeeldingen. Kies een model met het label «beeld» om ze bij te voegen.',
    imagenTipo: 'Alleen PNG-, JPEG-, WebP- of GIF-afbeeldingen worden geaccepteerd.',
    imagenTamano: 'De afbeelding is groter dan {mb} MB.',
    imagenMaximo: 'Per bericht zijn maximaal {n} afbeeldingen toegestaan.',
    imagenesMax: 'Maximaal {n} afbeeldingen van elk {mb} (PNG, JPEG, WebP of GIF).',
    imagenesEnviadas: 'Verzonden afbeeldingen: {n} (niet opgeslagen in de geschiedenis).',
    quitarImagen: 'Afbeelding verwijderen',
    secretosTitulo: 'Je bericht lijkt sleutels of geheimen te bevatten',
    secretosTexto:
      'Wat je computer verlaat, kun je niet terughalen. Je kunt het vóór het verzenden uit het bericht halen of het bewust ongewijzigd verzenden.',
    secretosNota:
      'Het kan een vals alarm zijn (bijvoorbeeld een lange id). De geschiedenis slaat nooit sleutels op: ze worden bij het opslaan afgeschermd.',
    secretoClave: 'Sleutel of token',
    secretoRotulado: 'Wachtwoord of geheime waarde',
    secretoPrivada: 'Privésleutel',
    secretoOpaca: 'Verdachte lange tekenreeks',
    secretoLargo: '{n} tekens',
    quitarYEnviar: 'Verwijderen en verzenden',
    enviarAsi: 'Ongewijzigd verzenden',
    nubeTitulo: 'Dit bericht verlaat je computer',
    nubeTexto:
      'Wat je in deze chat schrijft (en de afbeeldingen) wordt via internet naar {proveedores} gestuurd. De provider kan het bewaren en het gebruik kan geld kosten, afhankelijk van je abonnement. Wil je dat niet, kies dan een lokaal model.',
    nubeNota:
      'Je wordt maar één keer per provider gevraagd. Je kunt de melding op elk moment intrekken.',
    nubeAceptar: 'Begrepen, doorgaan',
    nubeRevocar: 'Cloudmelding intrekken',
  },
  grabadora: {
    vista: {
      titulo: 'Opname voltooid',
      recuperada:
        'Deze opname is overgebleven van een vorige sessie die werd gesloten voordat hij klaar was.',
      topeDuracion: 'Gestopt bij de tijdslimiet.',
      topeTamano: 'Gestopt bij de groottelimiet.',
      cortadaPorError: 'Afgebroken door een fout; wat tot dan toe was opgenomen is bewaard.',
      reproductor: 'Speler van de opname',
      sinVideo: 'De video kon niet worden geladen.',
      duracion: 'Duur',
      tamano: 'Grootte',
      formato: 'Indeling',
      guardadaEn: 'Opgeslagen in',
      rutaCopiada: 'Pad gekopieerd.',
      errorAccion:
        'Kon niet worden voltooid. Kies bij opslaan een andere naam of map en controleer de vrije ruimte.',
      confirmarDescartar: 'Opname weggooien? Hij wordt verwijderd en kan niet worden hersteld.',
      descartarSi: 'Ja, weggooien',
      no: 'Nee',
      guardar: 'Opslaan als…',
      copiarRuta: 'Pad kopiëren',
      abrirCarpeta: 'Map openen',
      descartar: 'Weggooien',
      cerrar: 'Sluiten',
      formatoNota:
        'WebM opent in browsers en in VLC. Converteren naar MP4 vereist ffmpeg, dat nog niet in de WolfCore Dev-catalogus staat.',
    },
    titulo: 'Schermopname',
    empiezaEn: 'Begint over',
    enPausa: 'Gepauzeerd',
    grabando: 'Opnemen',
    guardando: 'Opslaan…',
    preparando: 'Voorbereiden…',
    pausar: 'Pauzeren',
    reanudar: 'Hervatten',
    detener: 'Stoppen',
    cancelar: 'Annuleren',
    atajo: 'Sneltoets om te stoppen',
    atajoOcupado: 'Sneltoets in gebruik: gebruik Stoppen',
    cercaDuracion: 'Dicht bij de tijdslimiet',
    cercaTamano: 'Dicht bij de groottelimiet',
    audioSistema: 'Systeemgeluid',
    microfono: 'Microfoon',
    pantalla: 'Scherm',
    ventana: 'Venster',
    area: 'Gebied',
  },
  iaUso: {
    titulo: 'AI-gebruiksgeschiedenis',
    descripcion:
      'Elk verzoek dat WolfCore Dev aan een model doet: Zen-Pas, Chat, Telegram, tests en commitberichten.',
    privacidad:
      'Wordt alleen op deze computer bewaard en bevat nooit de tekst van uw vragen of de antwoorden, noch sleutels. Er verlaat niets deze computer.',
    periodo: 'Periode',
    dias7: '7 dagen',
    dias30: '30 dagen',
    origen: 'Bron',
    origenTodos: 'Alle bronnen',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Chat',
    origenTelegram: 'Telegram',
    origenCombo: 'Combotest',
    origenPrueba: 'Providertest',
    origenCommit: 'Commitbericht',
    actualizar: 'Vernieuwen',
    exportar: 'Exporteren als CSV',
    borrar: 'Geschiedenis wissen',
    solicitudes: 'Verzoeken',
    conError: 'Met fout: {n}',
    tokens: 'Tokens',
    tokensEntrada: 'Invoer',
    tokensSalida: 'Uitvoer',
    tokensEstimados: 'Geschat (≈ 4 tekens per token) bij {n} verzoeken',
    coste: 'Kosten',
    costeEstimado: 'geschat',
    sinPrecioN: 'Niet in de prijstabel: {n} (niet meegeteld)',
    duracion: 'Gemiddelde duur',
    vacio: 'Er zijn in deze periode nog geen verzoeken.',
    graficaTitulo: 'Tokens per dag',
    graficaAria: 'Grafiek van invoer- en uitvoertokens per dag',
    graficaDia: '{dia}: {solicitudes} verzoeken, {entrada} invoer en {salida} uitvoer',
    tablaTitulo: 'Per provider en model',
    colProveedor: 'Provider',
    colModelo: 'Model',
    colSolicitudes: 'Verzoeken',
    colErrores: 'Fouten',
    colEntrada: 'Invoer',
    colSalida: 'Uitvoer',
    colCoste: 'Geschatte kosten',
    local: 'lokaal',
    sinPrecio: 'geen prijs',
    notaPrecios:
      'De kosten zijn een schatting met een in de app ingebouwde prijstabel (datum: {fecha}), in Amerikaanse dollars per miljoen tokens. Prijzen kunnen veranderen en uw account kan andere tarieven hebben: dit is geen factuur. Lokale modellen kosten 0.',
    retencion: '{dias} dagen bewaard; ouder wordt automatisch gewist.',
    borrarTitulo: 'De AI-gebruiksgeschiedenis wissen?',
    borrarTexto: 'Alle opgeslagen verzoeken worden gewist. Dit kan niet ongedaan worden gemaakt.',
    borrarConfirmar: 'Geschiedenis wissen',
    borrado: 'Geschiedenis gewist',
    exportado: 'CSV-bestand opgeslagen',
    errorLeer: 'De AI-gebruiksgeschiedenis kon niet worden gelezen',
  },
  contenedores: {
    errorDetectar: 'Kon niet controleren of Docker of Podman aanwezig is',
    compose: {
      avisoMontajeFuera:
        'Het bestand koppelt een map van uw computer die buiten de projectmap ligt: de container kan die bestanden lezen en wijzigen.',
      avisoCapAdd:
        'Het bestand voegt systeemrechten toe (cap_add): de container krijgt extra rechten op uw computer.',
      avisoDispositivos: 'Het bestand geeft toegang tot apparaten van uw computer (devices).',
      avisoSecurityOpt:
        'Het bestand schakelt beveiligingen van de container uit (security_opt: unconfined, AppArmor of seccomp).',
      avisoIpcHost: 'Het bestand deelt het geheugen tussen processen van uw computer (ipc: host).',
      avisoUsernsHost:
        'Het bestand gebruikt de gebruikers van uw computer (userns_mode: host): de container is er niet van afgeschermd.',
      avisoBuildSsh:
        'De build gebruikt uw SSH-agent (build.ssh): hij zou uw sleutels kunnen gebruiken.',
      avisoBuildFuera:
        'De build gebruikt bestanden van buiten de projectmap (build.context of extra contexten).',
      avisoArchivoFuera:
        'Het bestand leest env_file, geheimen of configs die buiten de projectmap liggen.',
      bloqueadoProveedor:
        'Dit bestand declareert een provider: Compose zou op uw computer een programma uit de projectmap uitvoeren. Om veiligheidsredenen kan het van hieruit niet worden gestart of gestopt.',
      explicacion:
        'Docker Compose start meerdere containers tegelijk vanuit het bestand compose.yaml of docker-compose.yml in de map van een project. ‘Omlaag’ stopt en verwijdert die containers, maar verwijdert nooit de volumes (hun gegevens).',
      vacioTitulo: 'Geen project gebruikt Compose',
      vacioTexto:
        'Hier verschijnen projecten van WolfCore Dev die een bestand compose.yaml of docker-compose.yml in hun map hebben.',
      servicios: 'Services',
      estadoCorriendo: 'Actief',
      estadoDetenido: 'Gestopt',
      estadoSinCrear: 'Niet aangemaakt',
      resumen: (en: number, total: number) => `${en} van ${total} actief`,
      levantar: 'Omhoog',
      bajar: 'Omlaag',
      registros: 'Logboeken',
      archivo: (a: string) => `Bestand: ${a}`,
      sinCompose: (m: string) =>
        `Voor ${m} is Compose niet beschikbaar. Installeer de Compose-plug-in van de engine (Docker Desktop bevat die al).`,
      errorArchivo: 'Compose kon het bestand niet lezen:',
      confirmarLevantarTitulo: 'Project omhoog brengen?',
      confirmarLevantar: (n: string, a: string) =>
        `‘docker compose up -d’ wordt uitgevoerd met het bestand ${a} van het project ‘${n}’. Het doet wat dat bestand voorschrijft: er kunnen images van internet worden gedownload en containers worden aangemaakt. Controleer het bestand als u het niet zelf hebt geschreven.`,
      confirmarBajarTitulo: 'Project omlaag brengen?',
      confirmarBajar: (n: string) =>
        `De containers van het project ‘${n}’ worden gestopt en verwijderd (‘docker compose down’). Volumes en images worden niet verwijderd: de gegevens blijven bewaard.`,
      avisoSocket:
        'Het bestand koppelt de Docker- of Podman-socket: die container kan alle andere besturen.',
      avisoPrivilegiado:
        'Het bestand vraagt om een bevoorrechte container (privileged): die krijgt bijna dezelfde rechten als uw computer.',
      avisoRedHost:
        'Het bestand gebruikt het netwerk van uw computer (network_mode: host): de container is niet van het netwerk geïsoleerd.',
      avisoPidHost:
        'Het bestand deelt de processen van uw computer (pid: host): de container kan de andere processen zien.',
      hechoLevantar: (n: string) => `Project ‘${n}’ is omhoog gebracht.`,
      hechoBajar: (n: string) => `Project ‘${n}’ is omlaag gebracht.`,
    },
    volumenes: {
      aviso:
        'Volumes bewaren de gegevens van containers (bijvoorbeeld een database). Hier worden ze alleen getoond: WolfCore Dev verwijdert ze nooit, zodat u niet per ongeluk gegevens kwijtraakt.',
      vacio: 'Geen volumes.',
      columnaNombre: 'Naam',
      columnaDriver: 'Stuurprogramma',
    },
    imagenes: {
      vacioTitulo: 'Geen images',
      vacioTexto:
        'Images zijn de sjablonen waaruit containers ontstaan. Ze verschijnen hier zodra Docker of Podman er een downloadt of bouwt.',
      columnaNombre: 'Naam',
      columnaEtiqueta: 'Tag',
      columnaTamano: 'Grootte',
      columnaEstado: 'Gebruik',
      enUso: 'In gebruik',
      sinUso: 'Ongebruikt',
      sinNombre: '(zonder naam)',
      quitar: 'Verwijderen',
      quitarEnUso: 'Een container gebruikt het: het kan niet worden verwijderd',
      confirmarTitulo: 'Image verwijderen?',
      confirmar: (n: string) =>
        `Het image ‘${n}’ wordt van deze computer verwijderd. Als u het weer nodig hebt, moet het opnieuw worden gedownload. Containers en volumes blijven ongemoeid.`,
      hecho: (n: string) => `Image ‘${n}’ verwijderd.`,
    },
    queSon:
      'Een container is een verpakte toepassing die geïsoleerd op uw computer draait (een database, een testserver…). Om ze te gebruiken hebt u Docker of Podman nodig.',
    pestanaContenedores: 'Containers',
    pestanaImagenes: 'Images',
    pestanaVolumenes: 'Volumes',
    pestanaCompose: 'Compose',
    abrir: 'Openen',
    abrirEn: (u: string) => `${u} openen in de browser`,
    columnaUso: 'CPU en geheugen',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: 'Verwijderen',
    borrarSoloDetenido: 'Alleen een gestopte container kan worden verwijderd',
    confirmarBorrarTitulo: 'Container verwijderen?',
    confirmarBorrar: (n: string) =>
      `De container ‘${n}’ wordt verwijderd. Volumes (de opgeslagen gegevens) blijven ongemoeid. Dit kan niet ongedaan worden gemaakt.`,
    hechoBorrado: (n: string) => `‘${n}’ verwijderd.`,
    registroPausar: 'Pauzeren',
    registroSeguir: 'Volgen',
    registroCopiar: 'Kopiëren',
    registroCopiado: 'Logboek gekopieerd.',
    registroPausado: (n: number) => `Gepauzeerd: ${n} nieuwe regels wachten.`,
    registroTope: (n: number) => `Er worden hoogstens de laatste ${n} regels getoond.`,
  },
  multimedia: {
    pestana: 'Spraak',
    adjuntar: 'Afbeelding bijvoegen',
    sinVision:
      'Dit model accepteert geen afbeeldingen: kies er een met beeldherkenning (label „vision”).',
    imagenesSinVision:
      'Het gekozen model accepteert geen afbeeldingen: kies er een met beeldherkenning of verwijder ze om te vragen.',
    imagenTipo: 'Dat bestand is geen PNG-, JPEG-, WebP- of GIF-afbeelding.',
    imagenTamano: 'De afbeelding is groter dan {mb} MB.',
    imagenMaximo: 'Maximaal {n} afbeeldingen per bericht.',
    imagenPixeles: 'De afbeelding heeft te veel pixels (meer dan {mp} megapixel).',
    quitarImagen: 'Afbeelding verwijderen',
    imagenAdjunta: 'Bijgevoegde afbeelding',
    preguntaImagen: 'Wat toont deze afbeelding en wat betekent het in WolfCore Dev?',
    dictar: 'Dicteren met de microfoon',
    dictadoParar: 'Stoppen en uitschrijven',
    dictadoCancelar: 'Dicteren annuleren',
    grabando: 'Opname',
    transcribiendo: 'Bezig met uitschrijven…',
    muyCorto: 'De opname was te kort.',
    sinMicrofono:
      'De microfoon kon niet worden gebruikt. Controleer of hij is aangesloten en of Windows desktop-apps toegang geeft.',
    configurarVoz: 'Instellen in AI › Spraak',
    motivos: {
      desactivado: 'Dicteren staat uit in AI › Spraak.',
      sinMotor:
        'Het lokale transcriptieprogramma ontbreekt: installeer het in Hulpmiddelen › Spraak naar tekst of kies een aanbieder in AI › Spraak.',
      sinModeloLocal:
        'Er ontbreekt een transcriptiemodel: installeer er een in Hulpmiddelen › Spraak naar tekst.',
      sinProveedor: 'Kies in AI › Spraak de aanbieder die uitschrijft.',
      proveedorSinAudio: 'De gekozen aanbieder biedt geen audiotranscriptie.',
      sinModelo: 'Vul in AI › Spraak het transcriptiemodel van de aanbieder in.',
      sinClave: 'Voor de gekozen aanbieder is geen sleutel opgeslagen: voeg die toe in AI › Cloud.',
      nubeSinAceptar:
        'Accepteer in AI › Spraak dat de audio uw computer verlaat naar die aanbieder.',
      desconocido: 'Dicteren kon niet worden gecontroleerd.',
    },
    leer: 'Voorlezen',
    pausar: 'Pauzeren',
    seguir: 'Hervatten',
    parar: 'Stoppen',
    bloqueCodigo: 'Codeblok',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'een pad', clave: 'een sleutel' },
    ajustes: {
      titulo: 'Spraak',
      intro:
        'Dicteer uw vragen aan Zen-Pas en de Chat en luister naar de antwoorden. Audio wordt nooit opgeslagen.',
      dictadoTitulo: 'Dicteren',
      dictadoIntro:
        'Hoe wat u in de microfoon zegt tekst wordt (ook de spraakberichten van de Telegram-bot).',
      viaLocal: 'Op deze computer',
      viaProveedor: 'Met een aanbieder',
      viaNinguna: 'Uit',
      localExplica: 'whisper.cpp schrijft uit op uw computer: de audio verlaat hem niet.',
      faltaMotor:
        'Het transcriptieprogramma (whisper.cpp) ontbreekt. Het wordt, met zijn officiële controlesom, geïnstalleerd in Hulpmiddelen › Spraak naar tekst.',
      faltaModelo:
        'Er ontbreekt een transcriptiemodel. Installeer er een in Hulpmiddelen › Spraak naar tekst.',
      abrirVozATexto: 'Spraak naar tekst openen',
      modeloLocal: 'Model',
      automatico: 'Automatisch (het beste geïnstalleerde)',
      proveedorExplica:
        'Een aanbieder uit AI › Cloud die audio uitschrijft (OpenAI, Groq of een andere compatibele). Als het adres niet op deze computer staat, verlaat de audio hem.',
      sinProveedores:
        'Geen enkele aanbieder schrijft audio uit. Voeg in AI › Cloud een OpenAI- of compatibele aanbieder toe (bijvoorbeeld Groq).',
      proveedor: 'Aanbieder',
      modelo: 'Transcriptiemodel',
      modeloEjemplo: 'bijv. whisper-1',
      nube: 'cloud',
      enEsteEquipo: 'op deze computer',
      avisoNube:
        'Met {proveedor} verlaten de gedicteerde audio en de spraakberichten van de Telegram-bot uw computer naar die dienst.',
      aceptoNube: 'Ik begrijp dat de audio mijn computer verlaat',
      coste:
        'Als de aanbieder transcriptie in rekening brengt, staat elk dictaat in AI › Gebruik als „geen prijs”: de tabel van de app heeft geen prijzen per minuut audio.',
      idioma: 'Taal van het dictaat',
      idiomaApp: 'Taal van de app ({idioma})',
      idiomaAuto: 'Automatisch herkennen',
      listo: 'Klaar om te dicteren met {quien}.',
      guardar: 'Opslaan',
      guardado: 'Spraakinstellingen opgeslagen',
      sinGuardar: 'Er zijn niet-opgeslagen wijzigingen.',
      lecturaTitulo: 'Voorlezen',
      lecturaIntroNatural:
        'Antwoorden worden offline voorgelezen met natuurlijke of systeemstemmen. Codeblokken worden niet voorgelezen.',
      lecturaIntro:
        'Antwoorden worden offline voorgelezen met de stemmen van Windows. Codeblokken worden niet voorgelezen.',
      lecturaAuto: 'Antwoorden automatisch voorlezen (Zen-Pas en Chat)',
      voz: 'Stem',
      vocesNaturales: 'Natuurlijke stemmen',
      vocesSistema: 'Systeemstemmen',
      descargarNaturales: 'Natuurlijke stemmen downloaden',
      naturalesAyuda:
        'Natuurlijke stemmen worden op deze computer gegenereerd en klinken veel beter dan systeemstemmen. Is er geen geïnstalleerd, dan wordt de systeemstem gebruikt.',
      vozAutomatica: 'Automatisch (taal van de app)',
      probar: 'Stem testen',
      muestra: 'Hallo, ik ben Zen-Pas. Zo klinken de antwoorden.',
      sinVoces:
        'Windows heeft geen stemmen voor deze taal: de standaardstem wordt gebruikt. U kunt stemmen toevoegen via Instellingen › Tijd en taal › Spraak.',
      sinSintesis: 'Deze computer biedt geen spraaksynthese.',
      comoTranscribe: 'Hoe er wordt getranscribeerd',
      agregarProveedor: 'Aanbieder toevoegen',
      guardarSinProveedor: 'Voeg een aanbieder toe om te kunnen opslaan.',
      guardarSinModelo: 'Vul de modelnaam in om te kunnen opslaan.',
      guardarSinAviso:
        'Vink aan dat u begrijpt dat de audio uw computer verlaat om te kunnen opslaan.',
      agregarAyudaDictado:
        'OpenAI en Groq transcriberen met Whisper: kies bij „Aanbieder toevoegen” OpenAI, of „Compatibel” met het Groq-sjabloon.',
      sinAudioEtiqueta: 'transcribeert geen audio',
      sinAudioNota: 'Transcriberen geen audio: {nombres}.',
      nubeLecturaTitulo: 'Stem van een aanbieder (optioneel)',
      modeloVoz: 'Stemmodel',
      modeloVozEjemplo: 'bijv. gpt-4o-mini-tts',
      vozNube: 'Stem van de aanbieder',
      vozNubeEjemplo: 'bijv. alloy',
      sinVozEtiqueta: 'geen stemmen',
      sinVozNota: 'Bieden geen stemmen: {nombres}.',
      avisoNubeLectura:
        'Met {proveedor} verlaat de tekst van de voorgelezen antwoorden uw computer en gaat naar die dienst: antwoorden van Zen-Pas en de Chat, ook als een lokaal model ze schrijft, inclusief tekst uit bijgevoegde documenten. Paden en alles wat op een sleutel lijkt, worden niet verzonden.',
      aceptoNubeLectura: 'Ik begrijp dat de tekst mijn computer verlaat',
      costeLectura:
        'Als de aanbieder kosten rekent voor stemmen, wordt elke voorlezing vastgelegd in AI › Gebruik.',
      guardarVozNube: 'Stem van de aanbieder opslaan',
      quitarVozNube: 'Stem van de aanbieder verwijderen',
      vozNubeGuardada: 'Stem van de aanbieder opgeslagen',
      vozNubeQuitada:
        'Stem van de aanbieder verwijderd: antwoorden worden op deze computer voorgelezen.',
      vocesNube: 'Stem van een aanbieder',
      listoLectura: 'Klaar om voor te lezen met {quien}.',
      motivosLectura: {
        sinConfigurar:
          'Geen stem van een aanbieder: antwoorden worden op deze computer voorgelezen.',
        sinProveedor: 'De gekozen aanbieder bestaat niet meer.',
        proveedorSinVoz: 'De gekozen aanbieder biedt geen stemmen.',
        sinModelo: 'Geef het stemmodel van de aanbieder op.',
        sinVoz: 'Geef de stem van de aanbieder op.',
        sinClave:
          'Voor de gekozen aanbieder is geen sleutel opgeslagen: voeg die toe in AI › Cloud.',
        nubeSinAceptar: 'Accepteer dat de tekst uw computer verlaat naar die aanbieder.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Sleep de achtergrond om te bewegen en zoom met het muiswiel. Klik op een tabel (of zoek die op) om hem te centreren, zijn relaties te markeren en rechts de details te zien.',
    cerrar: 'Paneel sluiten',
    clavePrimaria: 'Primaire sleutel',
    claveForanea: (destino: string) => `Vreemde sleutel naar ${destino}`,
    admiteNulo: 'staat NULL toe',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `standaard ${valor}`,
    referenciaA: 'Verwijst naar…',
    laReferencian: 'Waarnaar verwezen wordt door…',
    ninguna: 'Geen.',
    verEnEsquema: 'Bekijken in Schema',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman heeft geen machine',
    sinMaquina:
      'Op Windows draait Podman containers in een lichte virtuele machine (WSL 2). Deze computer heeft er nog geen; daarom reageert Podman niet.',
    avisoCrear:
      'De officiële image van de Podman-machine wordt gedownload (ongeveer 1 GB) en met WSL 2 aangemaakt. Als WSL niet geïnstalleerd is, probeert Podman het te installeren en kan Windows om beheerdersrechten of een herstart vragen.',
    crear: 'Podman-machine maken en starten',
    confirmarCrearTitulo: 'Podman-machine maken?',
    confirmarCrear:
      '„podman machine init --now” wordt uitgevoerd met de standaardinstellingen van Podman. Dit kan enkele minuten duren en kan worden geannuleerd.',
    apagadaTitulo: (nombre: string) => `De Podman-machine „${nombre}” is gestopt`,
    apagada: 'Zolang ze gestopt is, kan Podman geen containers tonen of uitvoeren.',
    encender: 'Machine starten',
    encendida: 'Machine draait',
    apagar: 'Machine stoppen',
    confirmarApagarTitulo: 'Podman-machine stoppen?',
    confirmarApagar: (nombre: string) =>
      `De machine „${nombre}” wordt gestopt, samen met alle containers die erin draaien.`,
    encendidaSinRespuesta:
      'De machine draait, maar Podman reageert nog niet. Wacht enkele seconden en klik op „Vernieuwen”.',
    desconocidoTitulo: 'De status van de Podman-machine kon niet worden gelezen',
    desconocido:
      'Podman reageerde niet op „podman machine list”. Controleer de installatie en probeer het opnieuw.',
    reintentar: 'Opnieuw proberen',
    cancelar: 'Annuleren',
    paciencia: 'De eerste keer wordt ongeveer 1 GB gedownload: dit kan enkele minuten duren.',
    operacion: {
      crear: 'Podman-machine wordt gemaakt…',
      encender: 'Podman-machine wordt gestart…',
      apagar: 'Podman-machine wordt gestopt…',
    },
    hecho: {
      crear: 'Podman-machine gemaakt en gestart.',
      encender: 'Podman-machine gestart.',
      apagar: 'Podman-machine gestopt.',
    },
    cpus: (n: number) => `${n} CPU`,
    memoria: (gb: number) => `${gb} GB geheugen`,
    disco: (gb: number) => `${gb} GB schijf`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: om PHP als Apache-module te laden. WolfCore Dev gebruikt PHP via FastCGI (php-cgi): twijfelt u, installeer dan NTS. Beide komen in dezelfde map: de ene installeren vervangt de andere.',
        nts: 'Non Thread Safe: de versie die WolfCore Dev gebruikt (FastCGI met php-cgi). Beide komen in dezelfde map: de ene installeren vervangt de andere.',
      },
    },
    notas: {
      php74:
        'PHP 7.4 krijgt sinds 28-11-2022 geen beveiligingsupdates meer. Het vereist de 64-bits Visual C++ 2015–2022 (VC15) op Windows. Gebruik het alleen om een oud project op deze computer te onderhouden.',
    },
    mostrar: 'Oude versies tonen',
    aviso:
      'Ook versies zonder ondersteuning worden getoond: ze krijgen geen beveiligingspatches meer. Gebruik ze alleen om te testen of een project te onderhouden dat ze nodig heeft, nooit voor iets dat openbaar is.',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `Poort ${puerto} wordt gebruikt door ${nombre} (PID ${pid}): Apache kan pas starten als die vrij is.`,
    etiqueta: 'Webserver',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (met .htaccess, achter Nginx)',
    mostrar: 'Instellen',
    ocultar: 'Verbergen',
    elegir: 'Webserver van de site',
    explicacionNginx: 'Nginx serveert de site rechtstreeks: het snelst en aanbevolen.',
    explicacionApache:
      'Apache leest de .htaccess-bestanden van het project. Nginx blijft ervoor staan: domein, HTTPS, subdomeinen en poorten veranderen niet. Apache luistert alleen op deze computer (127.0.0.1).',
    noInstalado:
      'Apache is niet geïnstalleerd. Installeer het via Services › Installeren (Apache Lounge, gecontroleerd met de officiële SHA-256-hash; vereist de Visual C++ Redistributable van Microsoft).',
    irAServicios: 'Naar Services',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'actief',
    apagado: 'gestopt',
    verVista: 'Apache-configuratie bekijken',
    ocultarVista: 'Configuratie verbergen',
    vistaAyuda: (ruta: string) =>
      `Wordt alleen naar ${ruta} geschreven als „httpd -t” haar accepteert; de vorige blijft als kopie bewaard.`,
    copiar: 'Kopiëren',
    copiado: 'Configuratie gekopieerd',
    aplicar: 'Toepassen',
    confirmarTitulo: 'Webserver wijzigen',
    confirmarApache: (dominio: string) =>
      `${dominio} wordt voortaan door Apache geserveerd en de .htaccess-bestanden gaan gelden. Als Nginx draait, wordt Apache ook gestart.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} wordt weer alleen door Nginx geserveerd en de .htaccess-bestanden gelden niet meer.`,
    confirmar: 'Wijzigen',
    cambiado: 'Webserver gewijzigd.',
    falloApache: 'Apache heeft de configuratie geweigerd',
    errorCargar: 'Kan de webserver van de site niet lezen',
  },
  pruebasSitio: {
    scripts: 'Wat er wordt uitgevoerd (package.json)',
    codigoRepo: 'Er wordt code uit de repository uitgevoerd: de tests en alles wat ze laden.',
    corepack: 'De eerste keer kan corepack de pakketbeheerder van het project downloaden.',
    noConfiado: p12Nl.confianza.pruebas,
    etiqueta: 'Tests',
    sinEjecutar: 'Nog niet uitgevoerd',
    sinPruebas: 'Geen gevonden',
    enCurso: 'Bezig…',
    mostrar: 'Tonen',
    ocultar: 'Verbergen',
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
    comando: 'Opdracht',
    ayuda:
      'Wordt uitgevoerd in de projectmap met de PHP, Node of Python van het project. Er gebeurt niets tot u op de knop drukt.',
    vacio:
      'Geen tests gevonden. Er wordt gezocht naar Pest en PHPUnit (vendor/bin), php artisan test, het script „test” in package.json en pytest.',
    ejecutar: 'Tests uitvoeren',
    cancelar: 'Annuleren',
    salida: 'Testuitvoer',
    sinSalida: 'Nog geen uitvoer.',
    enmascarado: 'Wachtwoorden en tokens worden in de uitvoer verborgen.',
    pasadas: (n: number) => `${n} geslaagd`,
    fallidas: (n: number) => `${n} mislukt`,
    duracion: (d: string) => `Duur: ${d}`,
    ultimo: (fecha: string) => `Laatst: ${fecha}`,
    estado: {
      ok: 'Geslaagd',
      fallo: 'Met fouten',
      cancelada: 'Geannuleerd',
      error: 'Kon niet worden uitgevoerd',
    },
    errorCargar: 'Kan de teststatus niet lezen',
  },
  insigniaCalidad: {
    baja: 'Lage kwaliteit',
    media: 'Gemiddelde kwaliteit',
    alta: 'Hoge kwaliteit',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Publiek domein',
      'no-card': 'geen kaart gepubliceerd',
      'see-card': 'zie de kaart van de stem',
      'all-rights-reserved': 'Alle rechten voorbehouden',
    },
    retirada: 'uit de catalogus gehaald',
    noComercial: 'alleen niet-commercieel gebruik',
    niveles: {
      natural: 'Natuurlijk',
      alta: 'Hoog',
      media: 'Gemiddeld',
      basica: 'Basis',
    },
    generos: {
      f: 'Vrouwenstem',
      m: 'Mannenstem',
    },
    licencia: 'Licentie: {licencia}',
    kokoroTitulo: 'Kokoro-stemmen',
    masNatural: 'Het natuurlijkst',
    kokoroNombre: 'Kokoro-stemmenpakket',
    kokoroDetalle: '{n} stemmen in {idiomas}. Eén download voor allemaal.',
    vocesIncluidas: 'Inbegrepen stemmen',
    piperTitulo: 'Piper-stemmen',
    piperAyuda:
      'Eén download per stem. Het gekleurde label toont de kwaliteit: groen hoog, oranje gemiddeld en rood laag.',
    filtroIdioma: 'Taal van de stemmen',
    todos: 'Alle talen',
  },
  exploradorIa: {
    nube: {
      gratis: 'Gratis',
      creditos: 'Met tegoed',
      pago: 'Betaald',
      urlBase: 'Adres',
      modelo: 'Model',
      crearClave: 'Sleutel aanmaken',
      cuenta: 'Vervang ID_DE_CUENTA in het adres door het ID van uw Cloudflare-account.',
      verificado: (fecha: string) =>
        `Adres gecontroleerd in de officiële documentatie op ${fecha}.`,
      limites: {
        gemini:
          'Gratis laag in AI Studio, zonder kaart, met limieten per minuut en per dag die per model verschillen.',
        groq: 'Gratis abonnement met limieten per minuut en per dag voor elk model; de actuele staan in uw console.',
        openrouter:
          'Gratis modellen (“openrouter/free” kiest er een voor u): 20 verzoeken per minuut en 50 per dag (1000 per dag als u minstens 10 tegoed koopt).',
        mistral:
          'De API is niet meer gratis te gebruiken: de sleutel werkt alleen met prepaid tegoed of een Pro- of Team-abonnement.',
        cerebras:
          '5 USD proeftegoed dat na 30 dagen vervalt; eerst moet u een geverifieerde betaalmethode toevoegen.',
        huggingface:
          'Betalen naar gebruik: gratis accounts kopen tegoed; PRO- en teamaccounts bevatten 2 USD per maand.',
        cloudflare:
          '10.000 gratis neurons per dag (reset om 00:00 UTC); sommige modellen vragen een betaalmethode.',
        nvidia:
          'Gratis toegang voor tests en prototypes met het NVIDIA Developer Program; de actuele limieten staan op build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Uw computer',
      libre: 'Vrij voor modellen',
      discoModelos: 'Modellenschijf',
      discoLibre: '{libre} vrij',
      queSignifica: 'Wat elk label betekent',
      significados: {
        conversar:
          'Modellen waarmee u kunt praten: vragen stellen, schrijven, samenvatten of vertalen.',
        codigo: 'Getraind om te programmeren: ze schrijven, verklaren en herstellen code.',
        vision:
          'Naast tekst begrijpen ze afbeeldingen: foto’s, schermafbeeldingen of gescande documenten.',
        herramientas:
          'Ze kunnen functies of programma’s aanroepen (zoeken, bestanden lezen…); agents hebben dit nodig.',
        razonamiento:
          'Ze denken stap voor stap voordat ze antwoorden: trager, maar beter bij moeilijke problemen.',
        embeddings:
          'Ze voeren geen gesprek: ze zetten tekst om in getallen om op betekenis te zoeken (semantisch zoeken, RAG).',
      },
      recomendados: 'Aanbevolen voor uw computer',
      recomendadosAyuda:
        'Ze passen ruim in het geheugen van uw computer en lopen soepel. Eén van elk soort.',
      campoOllama: 'Modelnaam',
      placeholderOllama: 'Typ een naam, bijvoorbeeld llama3.2:3b',
      campoLmStudio: 'Zoeken op Hugging Face',
      placeholderLmStudio: 'Bijvoorbeeld qwen3 of gemma',
      autores: 'Auteurs (gescheiden door komma’s)',
      ordenar: 'Sorteren op',
      orden: {
        popularidad: 'Populariteit',
        tamano: 'Grootte',
      },
      filtrar: 'Modellen filteren',
      filtros: {
        conversar: 'Om te praten',
        codigo: 'Code',
        vision: 'Beeld',
        herramientas: 'Hulpmiddelen',
        razonamiento: 'Redeneren',
        embeddings: 'Embeddings',
        cabe: 'Past op mijn computer',
      },
      veredicto: {
        fluido: 'Loopt soepel',
        lento: 'Werkt, maar traag',
        no: 'Niet aanbevolen',
        desconocido: 'Geen gegevens',
      },
      descripcionOriginal: 'Originele beschrijving (Engels)',
      tamanos: (n: number) => (n === 1 ? '1 formaat' : `${n} formaten`),
      sinTamano: 'Grootte onbekend',
      aprox: '≈',
      cuantizacion: 'Kwantisatie',
      descargar: 'Downloaden',
      confirmarGrande: (tam: string) => `Het is ${tam} groot: downloaden?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Het is ${tam} groot en er blijft maar ${libre} vrij: downloaden?`,
      mostrando: (n: number, total: number) => `${n} van ${total} getoond`,
      sinResultadosTitulo: 'Geen resultaten gevonden',
      sinResultados: 'Geen enkel model past bij de filters.',
      mostrarMas: 'Meer tonen',
      cargando: 'Catalogus voorbereiden…',
      errorBusqueda:
        'Zoeken op Hugging Face is mislukt. Controleer de verbinding en probeer het opnieuw.',
      reintentar: 'Opnieuw proberen',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Catalogus in de app, opgevraagd op ${fecha} (${dias} d geleden).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Catalogus bijgewerkt op ${fecha} (${dias} d geleden).`,
      actualizarCatalogo: 'Catalogus bijwerken',
      catalogoListo: 'Catalogus bijgewerkt.',
      catalogoFallo: 'De catalogus kon niet worden bijgewerkt.',
      archivoDescartado: 'De opgeslagen catalogus was ongeldig en is genegeerd.',
    },
  },
  sugerenciasIa: {
    titulo: 'Suggesties',
    capacidades: 'Mogelijkheden',
    categorias: {
      general: 'Om te chatten',
      codigo: 'Om te programmeren',
      vision: 'Begrijpt afbeeldingen',
      razonamiento: 'Redeneert stap voor stap',
      embeddings: 'Embeddings: zoeken en RAG (geen chat)',
    },
    datos: (tam: string, ram: string) => `Download ≈ ${tam} · Aanbevolen RAM ≈ ${ram}`,
    instalado: 'Geïnstalleerd',
    descargando: 'Downloaden…',
    elegir: 'Kiezen',
    elegirDe: (n: string) => `${n} kiezen om te downloaden`,
    fueraDeLista:
      'Dit model staat niet tussen de suggesties: de mogelijkheden worden bekend na het downloaden.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Gevonden',
    apagado: 'Niet gevonden',
    local: 'Op deze computer',
    comprobar: 'Opnieuw controleren',
    descripcionEncendido:
      'De lokale server van LM Studio antwoordt op 127.0.0.1:1234. De modellen zijn al te gebruiken in Chat en in Zen-Pas; voeg hem toe als lokale aanbieder om ze in combo’s te gebruiken.',
    descripcionApagado: 'De lokale server van LM Studio reageert niet op 127.0.0.1:1234.',
    sinModelos: 'LM Studio heeft geen modellen beschikbaar: download of laad ze in LM Studio.',
    modelos: (n: number) => (n === 1 ? '1 model van LM Studio' : `${n} modellen van LM Studio`),
    embedding: 'Embeddings',
    usarEnCombos: 'Gebruiken in combo’s',
    anadido: 'LM Studio is toegevoegd als lokale aanbieder: u kunt hem nu kiezen in Combo’s.',
    yaEstaba: 'LM Studio staat al tussen uw aanbieders.',
    irACombos: 'Naar Combo’s',
    soloLectura:
      'Modellen worden hier gedownload met de LM Studio-CLI (lms); gebruik LM Studio om ze te laden of te verwijderen.',
  },
  reglasIa: {
    explicacion:
      'WolfCore voegt aan uw project een blok instructies toe voor AI-assistenten zoals Claude of Cursor; uw eigen tekst blijft ongewijzigd.',
    estado: 'Status',
    estados: {
      sin: 'Geen regels',
      alDia: 'Regels bijgewerkt',
      nueva: 'Er is een nieuwe versie',
      rotas: 'Markeringen beschadigd',
    },
    anadir: 'WolfCore-regels toevoegen',
    actualizar: 'Regels bijwerken',
    quitar: 'WolfCore-regels verwijderen',
    abrirEditor: 'Bestand openen in de editor',
    cerrarEditor: 'Editor sluiten',
    ayudaAlDia: 'De regels in dit bestand zijn al die van deze versie van WolfCore Dev.',
    ayudaRotas:
      'De markeringen van het WolfCore Dev-blok zijn onvolledig of dubbel: herstel ze in de editor voordat u regels toevoegt of verwijdert.',
  },
  terminalRemota: terminalRemotaNl.ui,
  agenda: agendaNl.ui.agenda,
  reloj: agendaNl.ui.reloj,
  editorPdf: editoresNl.pdf,
  editorCodigoExt: editoresNl.codigo,
  instalaciones: instalacionesNl.ui,
  exportarProyecto: exportarProyectoNl.ui,
  piezasTerminal: {
    ui: piezasTerminalNl.ui,
    piezas: piezasTerminalNl.piezas,
    integraciones: piezasTerminalNl.integraciones,
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · hoofd' : ''}`,
      pantallaAyuda:
        'De hele monitor wordt opgenomen, met alles wat erop te zien is. Kies bij meerdere monitoren de gewenste op basis van de miniatuur.',
      ventanaAyuda:
        'Alleen het gekozen venster wordt opgenomen, zonder de rest van het bureaublad. Kies voor een hele monitor de optie volledig scherm.',
      sinMiniatura: 'Geen voorbeeld',
    },
    captura: {
      seleccionar: 'Selecteren',
      seleccionarAyuda:
        'Selecteren: kies een annotatie om die te verplaatsen, te vergroten of te verwijderen',
      pincel: 'Penseel',
      pincelAyuda: 'Penseel: teken uit de losse hand',
      resaltarZona: 'Gebied markeren',
      eliminar: 'Gekozen annotatie verwijderen (Del)',
      ayudaSeleccion:
        'Sleep om te verplaatsen · grepen om het formaat te wijzigen · Del om te verwijderen',
    },
    wsl: {
      reqHyperV: 'Hyper-V (niet nodig voor WSL 2)',
      reqHipervisor: 'Windows-hypervisorplatform (niet nodig voor WSL 2)',
      guiaTitulo: 'Eerste WSL-installatie, stap voor stap',
      guiaPaso1:
        'Vink “Windows-subsysteem voor Linux” en “Platform voor virtuele machines” aan: WSL 2 heeft beide nodig.',
      guiaPaso2:
        'Hyper-V en “Windows-hypervisorplatform” zijn niet nodig voor WSL 2: ze dienen alleen voor Docker met Hyper-V of voor virtuele machines, en Windows Home heeft geen Hyper-V.',
      guiaPaso3: 'Klik op OK en start de computer opnieuw op wanneer Windows daarom vraagt.',
      guiaUac:
        'Bij het openen van dat venster vraagt Windows om beheerdersrechten: dat is normaal en wordt door Windows afgehandeld, niet door WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Animaties tonen, ook als Windows ze heeft uitgezet',
      forzarAyuda:
        'Standaard wordt Windows gevolgd: met “Animatie-effecten” uitgeschakeld (Toegankelijkheid › Visuele effecten) is de openingsanimatie slechts een korte overgang. Dat komt vaak voor op nieuwe computers en via extern bureaublad of AnyDesk. Schakel dit in om de volledige openingsanimatie te zien.',
    },
  },
  topologia: topologiaNl,
  q5b: q5bNl,
  q10: q10Nl,
  q8: q8Nl,
  q11: q11Nl,
  qa022: { ...qa022Nl, palabrasClave: { ...qa022Nl.palabrasClave, ...p8Nl.palabrasClave } },
  r11: r11Nl,
  p8: p8Nl,
  r17: r17Nl,
  r18: r18Nl,
  r19: r19Nl,
  traslado: trasladoNl,
  p10: p10Nl,
  p4voz: p4vozNl,
  p4: p4Nl,
  p5: p5Nl,
  p11a: p11aNl,
  p11d: p11dNl,
  r20: r20Nl,
  r21: r21Nl,
  p11c: p11cNl.ui,
  p2: p2Nl,
  p3: p3Nl,
  prepararIa: p6Nl,
  p7: p7Nl.ui,
  p11b: p11bNl,
  p11e: p11eNl,
  reporte: reporteNl,
  telegramPantalla: telegramPantallaNl,
  github: githubNl.ui,
  primerosPasos: {
    titulo: 'Assistent eerste stappen',
    pasoDe: (n: number, total: number) => `Stap ${n} van ${total}`,
    etiquetas: {
      bienvenida: 'Welkom',
      empezar: 'Start',
      servidor: 'Webserver',
      stack: 'Technologie',
      https: 'HTTPS',
      sitio: 'Eerste site',
    },
    hecho: 'Klaar',
    atras: 'Terug',
    omitir: 'Deze stap overslaan',
    luego: 'Later doen',
    continuar: 'Doorgaan',
    cerrar: 'Assistent sluiten',
    recomendado: 'Aanbevolen',
    tardaMas: 'Duurt langer',
    yaHecho: 'Al gedaan',
    salir: {
      titulo: 'De assistent verlaten?',
      texto:
        'Wat al is geïnstalleerd, blijft staan. U kunt de assistent opnieuw openen via Instellingen › Algemeen.',
      seguir: 'Blijven',
      salir: 'Verlaten',
    },
    bienvenida: {
      titulo: 'Welkom bij WolfCore Dev',
      texto:
        'Over een paar minuten hebt u een webserver, uw taal en, als u wilt, een database, met uw eerste site op https://my-site.test. U kunt elke stap overslaan.',
      idioma: 'Taal',
      tema: 'Thema',
      nota: 'Er wordt niets geïnstalleerd of gewijzigd totdat u op de knop van een stap drukt.',
      empezar: 'Beginnen',
    },
    empezar: {
      titulo: 'Hoe wilt u beginnen?',
      texto:
        'Kies hoe u uw eerste project start: vanaf nul, door te importeren uit een ander programma of door een profiel te herstellen.',
      cero: 'Helemaal opnieuw',
      ceroTexto: 'We installeren alleen wat u kiest.',
      importar: 'Mijn projecten meenemen',
      importarTexto:
        'Uit Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay of EnvKit. U ziet de lijst vóór het importeren.',
      encontrado: (programa: string, n: number) =>
        `Gevonden: ${programa} · ${n} ${n === 1 ? 'project' : 'projecten'}`,
      ninguno:
        'We hebben Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay en EnvKit niet gevonden op deze computer.',
      abrirImportador: 'Importeur openen',
      perfil: 'Een profiel herstellen',
      perfilTexto: 'Een .wolfperfil-bestand dat op een andere computer is geëxporteerd.',
      abrirPerfil: 'Profiel kiezen',
      otraPila: (programa: string) =>
        `${programa} gebruikt mogelijk poort 80 en 3306. WolfCore Dev stopt het niet: sluit het zelf af of gebruik een andere poort in de volgende stap.`,
    },
    servidor: {
      titulo: 'Webserver',
      texto: 'Hij toont uw .test-sites en luistert alleen op deze computer (127.0.0.1).',
      nginx: 'Snel en licht. Geschikt voor de meeste projecten.',
      apache: 'Voor sites met .htaccess. Draait achter Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `Poort ${puerto} wordt gebruikt door ${programa}. WolfCore Dev stopt het niet.`,
      usarOtroPuerto: 'Andere poort gebruiken',
      sinArreglo:
        'Er is geen automatische oplossing: sluit dat programma af of controleer het in Doctor.',
      puertoCambiado: 'Klaar: WolfCore Dev gebruikt een andere poort.',
      carpeta: 'Projectenmap',
      cambiar: 'Wijzigen…',
      vigilar: 'Nieuwe projecten in deze map automatisch toevoegen',
      instalar: (nombre: string) => `${nombre} installeren`,
    },
    stack: {
      titulo: 'Kies uw technologie',
      texto: 'Een profiel vinkt de gebruikelijke keuzes aan. U kunt elk vakje wijzigen.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Eigen keuze',
      },
      lenguajes: 'Talen en hulpmiddelen',
      base: 'Database',
      ninguna: 'Geen',
      componentes: {
        php: 'Laravel, WordPress en PHP',
        composer: 'PHP-pakketten',
        node: 'JavaScript en TypeScript',
        python: 'Scripts, Django en FastAPI',
        go: 'Servers en tools in Go',
        rust: 'Snelle, veilige servers in Rust',
        mailpit: 'Test-e-mail',
        redis: 'Cache en wachtrijen',
      },
      bases: {
        mysql: 'De meest compatibele (8.4 LTS)',
        mariadb: 'Compatibel met MySQL',
        postgresql: 'Voor complexe gegevens',
      },
      sinVersion: 'Geen versie met een officiële controlesom: wordt niet aangeboden.',
      total: (tamano: string) =>
        `Ongeveer ${tamano} wordt gedownload van de officiële bronnen. Elk bestand wordt gecontroleerd met zijn SHA-256-controlesom.`,
      totalSinTamano:
        'Gedownload van de officiële bronnen. Elk bestand wordt gecontroleerd met zijn SHA-256-controlesom.',
      nada: 'Alles wat is aangevinkt, is al geïnstalleerd.',
      instalar: (n: number) => `Installeren (${n})`,
    },
    plan: {
      listo: 'Klaar',
      seInstalara: 'Wordt geïnstalleerd',
      cargando: 'Catalogus lezen…',
    },
    progreso: {
      fases: {
        esperando: 'Wachten',
        descargando: 'Downloaden',
        verificando: 'Controlesom controleren',
        extrayendo: 'Uitpakken',
        compilando: 'Compileren',
        listo: 'Klaar',
        error: 'Fout',
        cancelado: 'Geannuleerd',
      },
      cancelar: 'Annuleren',
      reintentar: 'Opnieuw proberen',
      reintentarFallidos: 'Mislukte opnieuw proberen',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: '.test-domeinen en HTTPS',
      texto:
        'WolfCore Dev maakt een certificeringsinstantie alleen voor deze computer, beperkt tot .test-namen.',
      instalada: 'Vertrouwd op deze computer',
      noInstalada: 'Nog niet vertrouwd',
      instalar: 'Lokale instantie installeren',
      confirmarTitulo: 'De lokale instantie installeren',
      confirmarTexto:
        'Windows toont een beveiligingswaarschuwing: bevestig dat u „WolfCore Dev” vertrouwt. Het werkt alleen voor .test-namen.',
      firefox: 'Ook in Firefox (sluit het eerst af)',
      node: 'Ook in Node.js (elke terminal)',
      hosts:
        'Elke site voegt de regel „127.0.0.1 naam.test” toe aan het hosts-bestand. Windows vraagt om beheerdersrechten bij een wijziging.',
      omitido:
        'Zonder dit openen sites met een browserwaarschuwing. U kunt het later doen via Instellingen › HTTPS.',
    },
    sitio: {
      titulo: 'Uw eerste site',
      texto: 'We maken hem nu en openen hem in uw browser.',
      opciones: {
        php: {
          titulo: 'PHP-startpagina',
          texto: 'Een index.php die de PHP-versie toont.',
          coste: 'Geen downloads · seconden',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Een nieuwe Laravel-applicatie.',
          coste: 'Downloadt pakketten · enkele minuten',
        },
        node: {
          titulo: 'Node.js',
          texto: 'Een piepkleine server in server.js.',
          coste: 'Geen downloads · seconden',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Een React-project met Vite.',
          coste: 'Downloadt pakketten · enkele minuten',
        },
      },
      existente: 'Ik heb al een project',
      existenteTexto:
        'Kies de map in Projecten: het project wordt getoond waar het staat, er wordt niets gekopieerd.',
      elegirCarpeta: 'Mijn map kiezen',
      nombre: 'Naam',
      url: (url: string) => `Opent op ${url}`,
      nombreInvalido: 'Gebruik kleine letters, cijfers en koppeltekens (maximaal 40).',
      nombreUsado: 'Er bestaat al een site met die naam.',
      antes: 'Voor het maken',
      sinCarpeta: 'Kies eerst de projectenmap in de stap Webserver.',
      crear: (dominio: string) => `${dominio} maken`,
      creando: 'Site maken…',
      fallo: 'De site kon niet worden gemaakt.',
      deshacer: 'Het gemaakte ongedaan maken',
      deshacerTitulo: 'Het gemaakte ongedaan maken',
      deshacerTexto:
        'De site en zijn regel in het hosts-bestand worden verwijderd. Bevat de map alleen wat de assistent heeft gemaakt, dan gaat die naar de Prullenbak.',
      deshecho: 'De site is verwijderd.',
      deshechoCarpeta: 'De site is verwijderd en zijn map staat in de Prullenbak.',
    },
    final: {
      titulo: 'Alles staat klaar',
      comprobando: 'Site controleren…',
      ok: (url: string) => `${url} reageert.`,
      abrir: 'Openen in de browser',
      irProyectos: 'Naar Projecten',
      bloqueado: 'Iets verhindert dat de site opent:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} staat uit.`,
        puerto: (puerto: number, programa: string) =>
          `Poort ${puerto} wordt gebruikt door ${programa}.`,
        ca: 'De browser vertrouwt de lokale instantie nog niet.',
        noResponde: (puerto: number) => `Er reageert niets op poort ${puerto}.`,
      },
      encender: 'Inschakelen',
      encenderTitulo: (nombre: string) => `${nombre} inschakelen`,
      encenderTexto: 'Draait alleen op deze computer (127.0.0.1).',
      comprobar: 'Opnieuw controleren',
      sinSitio: 'U hebt geen site gemaakt: dat kan op elk moment via Projecten.',
      cambios: 'Dit is er op uw computer gewijzigd',
      sinCambios: 'Er is niets gewijzigd op uw computer.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, in de gegevensmap van WolfCore Dev`,
        phpDefecto: (rama: string) => `PHP ${rama} is de PHP van de terminal`,
        carpeta: (ruta: string) => `Projectenmap: ${ruta}`,
        ca: 'Lokale instantie in de certificaten van uw gebruiker',
        firefox: 'Firefox vertrouwt de lokale instantie',
        node: 'De variabele NODE_EXTRA_CA_CERTS van uw gebruiker',
        sitio: (dominio: string) => `Site ${dominio} en zijn regel in het hosts-bestand`,
        puerto: 'Een poort van WolfCore Dev is gewijzigd om een ander programma te ontlopen',
      },
      recorrido: 'Zullen we laten zien waar alles staat?',
      verRecorrido: 'Rondleiding bekijken (1 min)',
      terminar: 'Afronden',
    },
    reabrir: {
      ajustes: 'Assistent eerste stappen',
      ajustesAyuda:
        'Richt een webserver, talen, HTTPS en een eerste site in. Markeert wat al klaar is.',
      abrir: 'Openen',
      paleta: 'Assistent eerste stappen openen',
      vacio: 'Eerste keer? Richt uw omgeving in een paar minuten in.',
      vacioBoton: 'Mijn omgeving inrichten',
    },
  },
  adjuntos: {
    adjuntar: 'Afbeeldingen of documenten bijvoegen',
    adjuntarDocumentos: 'Documenten bijvoegen (dit model accepteert geen afbeeldingen)',
    leyendo: 'Document wordt gelezen…',
    quitar: 'Verwijderen',
    paginasUsadas: 'De eerste {n} van {total} pagina’s zijn gebruikt',
    caracteresUsados: 'De eerste {n} tekens zijn gebruikt',
    maximo: 'U kunt maximaal {n} documenten per bericht bijvoegen.',
    tipoNoAdmitido:
      '„{nombre}” kan niet worden bijgevoegd: gebruik PDF, DOCX, XLSX, tekst of code.',
    grande: '„{nombre}” is te groot: maximaal {tamano}.',
    ayuda: 'Documenten: PDF, DOCX, XLSX, tekst of code (maximaal {n}), gelezen op deze computer.',
    soltar: 'Zet uw afbeeldingen of documenten hier neer',
    enviados: 'Bijgevoegde documenten',
    nubeTitulo: 'Documenten naar de cloud sturen',
    nubeUno: 'De inhoud van „{nombre}” wordt naar {proveedor} verzonden.',
    nubeVarios: 'De inhoud van deze documenten wordt naar {proveedor} verzonden:',
    nubeNota:
      'De tekst is op deze computer geëxtraheerd. De aanbieder ontvangt hem en verwerkt hem volgens zijn eigen voorwaarden.',
    recordar: 'Mijn keuze in dit gesprek onthouden',
    enviar: 'Verzenden',
    cancelar: 'Annuleren',
    preguntaDocumento: 'Vat dit document samen.',
  },

  p12: p12Nl,
};
