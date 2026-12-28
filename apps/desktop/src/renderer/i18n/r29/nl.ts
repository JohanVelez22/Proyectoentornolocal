/** Textos de «Optimizar Windows» (R29) en neerlandés. */
import type { TextosR29 } from './es';

export const r29Nl: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: 'Schijfruimte vrijmaken',
    titulo: 'Windows optimaliseren',
    intro:
      'OMKEERBARE instellingen voor een lichtere en privacyvriendelijkere Windows, bedoeld voor een ontwikkelcomputer. Voordat er iets wordt toegepast, wordt de vorige toestand opgeslagen en krijgt u een voorbeeld te zien; met “Ongedaan maken” herstelt u die.',
    noWindows: 'Dit hulpmiddel is alleen voor Windows.',

    guiaTitulo: 'Hoe het werkt en wat NIET wordt aangeraakt',
    guia1:
      'Kies de gewenste instellingen en klik op “Toepassen”: WolfCore Dev slaat eerst de vorige toestand op en vraagt u om een bevestiging waarin alles wordt OPGESOMD wat gaat veranderen.',
    guia2:
      'Voor de instellingen voor privacy en uiterlijk zijn geen beheerdersrechten nodig. Voor die van services en energie wel: ze worden allemaal samen toegepast met ÉÉN beheerdersprompt.',
    guia3:
      '“Ongedaan maken” herstelt precies de toestand van vóór de laatste keer dat u iets toepaste (oorspronkelijke waarde en type, of wat niet bestond wordt verwijderd).',
    guia4:
      'Wijzigingen in uiterlijk en privacy zijn pas volledig zichtbaar nadat u Verkenner opnieuw hebt gestart of u hebt afgemeld. U kunt de knop “Verkenner opnieuw starten” gebruiken wanneer u wilt.',
    guia5:
      'De beveiliging wordt NOOIT aangeraakt: niet Defender, de Firewall, Gebruikersaccountbeheer (UAC), Windows Update, SmartScreen, kernisolatie, BitLocker of het bestand “hosts”.',

    cargando: 'De huidige toestand wordt gelezen…',
    catPrivacidad: 'Privacy',
    catVisual: 'Visuele prestaties',
    catServicios: 'Overbodige services',
    catEnergia: 'Energie',
    catRendimiento: 'Prestaties',
    catComodidad: 'Gemak',

    sinAdmin: 'Zonder beheerder',
    necesitaAdmin: 'Vraagt om beheerder',
    yaAplicado: 'Al toegepast',
    noDisponible: 'Niet beschikbaar op deze computer',

    seleccionarTodo: 'Alles selecteren',
    seleccionarMinimo: 'Alleen het minimum',
    limpiar: 'Selectie wissen',
    aplicar: 'Geselecteerde toepassen',
    deshacer: 'Laatste wijziging ongedaan maken',
    reiniciarExplorador: 'Verkenner opnieuw starten',

    reversibleNota:
      'Alles is omkeerbaar: de vorige toestand wordt opgeslagen en “Ongedaan maken” herstelt die. Er wordt niets toegepast zonder uw bevestiging.',
    reinicioNota:
      'Sommige wijzigingen in het uiterlijk zijn pas volledig zichtbaar nadat u Verkenner opnieuw hebt gestart of u hebt afgemeld.',
    nadaSeleccionado: 'Kies ten minste één instelling.',
    aplicadoOk: 'Instellingen toegepast.',
    deshechoOk: 'De vorige toestand is hersteld.',
    exploradorOk: 'Verkenner is opnieuw gestart.',
    cancelado: 'Geannuleerd; er is niets gewijzigd.',
    denegado: 'Er is niet bevestigd, dus er is niets gewijzigd.',
    aislado: 'Geblokkeerd: dit is een testgegevensmap, dus er is niets echts gewijzigd.',
    error: 'De bewerking kon niet worden voltooid.',
    ignorados:
      'Sommige opgeslagen vermeldingen waren niet geldig en zijn ongemoeid gelaten (buiten de lijst is niets gewijzigd).',

    minimoEtiqueta: 'Opgenomen in «Alleen het minimum»',
    deshacerTitulo: 'Ongedaan maken: dit wordt hersteld',
    deshacerNada: 'Nog niets om ongedaan te maken.',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: 'Reclame-id',
    ajPublicidadDetalle: 'Schakelt de id uit die apps gebruiken om advertenties te personaliseren.',
    ajPublicidadRiesgo: 'Geen risico; advertenties worden minder persoonlijk.',
    ajExperienciasNombre: 'Aangepaste ervaringen',
    ajExperienciasDetalle:
      'Schakelt het gebruik van diagnostische gegevens voor persoonlijke tips en advertenties uit. Heeft geen invloed op updates.',
    ajExperienciasRiesgo: 'Geen risico.',
    ajRegistroAppsNombre: 'Bijhouden van geopende apps',
    ajRegistroAppsDetalle:
      'Houdt niet langer bij welke apps u opent om ze in Start voor te stellen.',
    ajRegistroAppsRiesgo: 'Geen risico; het menu Start stelt geen recente apps meer voor.',
    ajContenidoNombre: 'Voorgestelde inhoud en apps',
    ajContenidoDetalle:
      'Verwijdert voorgestelde inhoud en gepromote apps uit het menu Start en Instellingen.',
    ajContenidoRiesgo: 'Geen risico.',
    ajTransparenciaNombre: 'Transparantie-effecten',
    ajTransparenciaDetalle:
      'Verwijdert de transparantie-effecten om de schermopbouw te verlichten.',
    ajTransparenciaRiesgo: 'Alleen cosmetisch.',
    ajAnimacionesNombre: 'Animaties',
    ajAnimacionesDetalle:
      'Verwijdert de animaties bij het minimaliseren/maximaliseren van vensters en die van de taakbalk.',
    ajAnimacionesRiesgo: 'Alleen cosmetisch; de interface voelt sneller aan.',
    ajXboxNombre: 'Xbox-services',
    ajXboxDetalle:
      'Zet de Xbox-services op “Handmatig”, omdat een ontwikkelomgeving ze niet op de achtergrond nodig heeft.',
    ajXboxRiesgo: 'Geen risico: als u Xbox of de Game Bar gebruikt, starten ze wanneer nodig.',
    ajMapasNombre: 'Kaarten downloaden',
    ajMapasDetalle: 'Zet de service voor het downloaden van offlinekaarten op “Handmatig”.',
    ajMapasRiesgo: 'Geen risico als u geen offlinekaarten gebruikt.',
    ajTelemetriaNombre: 'Telemetrie (DiagTrack)',
    ajTelemetriaDetalle:
      'Zet de Windows-telemetrieservice (Connected User Experiences) op «Handmatig».',
    ajTelemetriaRiesgo:
      'Geen risico; de door Windows vereiste minimale telemetrie blijft aan, nooit helemaal uit.',
    ajFaxNombre: 'Faxservice',
    ajFaxDetalle: 'Zet de faxservice, die een ontwikkelomgeving niet gebruikt, op «Handmatig».',
    ajFaxRiesgo: 'Geen risico tenzij u faxen verstuurt vanaf deze pc.',
    ajSysmainNombre: 'SysMain (Superfetch)',
    ajSysmainDetalle:
      'Zet SysMain op «Handmatig». Alleen aangeboden als de Windows-schijf een SSD is, waar het vooraf laden nauwelijks helpt.',
    ajSysmainRiesgo:
      'Geen risico op SSD’s; op mechanische schijven wordt het niet eens aangeboden.',
    ajUltimoAccesoNombre: 'NTFS-stempel laatste toegang',
    ajUltimoAccesoDetalle:
      'Schakelt de NTFS-stempel «laatste toegang» uit: Windows schrijft de datum niet meer telkens als een bestand wordt gelezen.',
    ajUltimoAccesoRiesgo:
      'Geen risico bij normaal gebruik; een back-uptool dat op die datum vertrouwt, kan het merken.',
    ajPolTelemetriaNombre: 'Windows-telemetrie tot het minimum',
    ajPolTelemetriaDetalle:
      'Zet het beleid voor diagnostische gegevens op «Vereist» (het basisniveau, het laagste in Windows 11 Pro). Schakelt het niet uit: niveau 0 is alleen voor Enterprise-edities en zou de levering van updates beïnvloeden.',
    ajPolTelemetriaRiesgo:
      'Geen beveiligingsrisico; schakelt updates nooit uit. Omdat het beleid is, toont Instellingen «Sommige instellingen worden beheerd door uw organisatie».',
    ajCopilotNombre: 'Windows Copilot verwijderen',
    ajCopilotDetalle:
      'Past het beleid toe dat Windows Copilot (de ingebouwde AI-assistent) systeembreed uitschakelt. Beperkt effect op recente builds (24H2/25H2): daar wordt de Copilot-app apart verwijderd.',
    ajCopilotRiesgo:
      'Geen risico; verwijdert alleen de Copilot-knop en het deelvenster. Omkeerbaar met «Ongedaan maken».',
    ajRecallNombre: 'Recall-analyse uitschakelen',
    ajRecallDetalle:
      'Past DisableAIDataAnalysis toe: Windows analyseert geen momentopnamen meer voor Recall. Verwijdert het onderdeel niet.',
    ajRecallRiesgo:
      'Geen risico; een AI-functie die je activiteit vastlegt, stopt met verzamelen. Omkeerbaar.',
    ajBusquedaWebNombre: 'Geen webzoeken in het Startmenu',
    ajBusquedaWebDetalle:
      'Past het beleid toe dat web- en Bing-suggesties uit het zoekvak van het Startmenu haalt.',
    ajBusquedaWebRiesgo:
      'Geen risico; lokaal zoeken blijft, alleen de webopvraging stopt. Omkeerbaar.',
    ajWidgetsNombre: 'Widgets en Nieuws uitschakelen',
    ajWidgetsDetalle:
      'Past AllowNewsAndInterests=0 toe: verbergt het Widgets-paneel en «Nieuws en interesses» op de taakbalk.',
    ajWidgetsRiesgo: 'Geen risico; verwijdert alleen dat paneel. Omkeerbaar met «Ongedaan maken».',
    ajEdgeTelemetriaNombre: 'Edge-telemetrie tot het minimum',
    ajEdgeTelemetriaDetalle:
      'Past Edge-beleid toe: schakelt metrische rapportage, op diagnostiek gebaseerde personalisatie en aanbevelingen uit.',
    ajEdgeTelemetriaRiesgo:
      'Geen risico; raakt SmartScreen of de browserbeveiliging niet aan. Omkeerbaar.',
    ajArranqueRapidoNombre: 'Snel opstarten uitschakelen',
    ajArranqueRapidoDetalle:
      'Zet HiberbootEnabled op 0. Windows sluit volledig af in plaats van de kernel in slaapstand te zetten; opstarten duurt iets langer maar is schoner, zonder de slaapstand aan te raken.',
    ajArranqueRapidoRiesgo:
      'Geen risico; lost vaak onvolledige afsluitingen en problemen na updates op. Omkeerbaar met «Ongedaan maken».',
    ajHibernacionNombre: 'Sluimerstand (hibernation) uitschakelen',
    ajHibernacionDetalle:
      'Voert «powercfg /hibernate off» uit: maakt hiberfil.sys (enkele GB) vrij en verwijdert de optie Sluimerstand. Dit schakelt ook snel opstarten uit.',
    ajHibernacionRiesgo:
      'Op een laptop is er zonder sluimerstand geen hybride slaapstand: als de batterij tijdens de slaapstand leegraakt, gaat niet-opgeslagen werk verloren. Omkeerbaar met «Ongedaan maken».',
    ajEnergiaNombre: 'Energiebeheerschema “Hoge prestaties”',
    ajEnergiaDetalle:
      'Activeert het energiebeheerschema “Hoge prestaties” om vertraging bij compilaties en services te voorkomen.',
    ajEnergiaRiesgo:
      'Op een laptop verbruikt dit meer accu; u kunt terugkeren naar het vorige schema.',
    ajAppsFondoNombre: 'Apps op de achtergrond',
    ajAppsFondoDetalle:
      'Voorkomt dat Store-apps op de achtergrond draaien voor uw account (beperkt effect op Windows 11, waar dit per app wordt beheerd).',
    ajAppsFondoRiesgo: 'Geen risico; elke app werkt zodra u die opent.',
    ajAnunciosBloqueoNombre: 'Advertenties op het vergrendelscherm',
    ajAnunciosBloqueoDetalle:
      'Verwijdert weetjes, tips en advertenties van Windows Spotlight op het vergrendelscherm.',
    ajAnunciosBloqueoRiesgo: 'Geen risico; er worden geen promoties meer getoond.',
    ajGrabacionNombre: 'Opname op de achtergrond (Game Bar)',
    ajGrabacionDetalle:
      'Schakelt de achtergrondopname van de Game Bar (Xbox DVR) uit, die CPU en schijf gebruikt.',
    ajGrabacionRiesgo: 'Geen risico; u kunt nog steeds handmatig opnemen.',
    ajExtensionesNombre: 'Bestandsextensies tonen',
    ajExtensionesDetalle: 'Toont de extensie van elk bestand (.exe, .txt…) in Verkenner.',
    ajExtensionesRiesgo: 'Geen risico; helpt bestanden herkennen en misleiding voorkomen.',
    crearPuntoEtiqueta: 'Een herstelpunt maken voordat u toepast',
    crearPuntoNota:
      'Windows vraagt twee keer om toestemming: één keer voor het herstelpunt en één keer om de wijzigingen toe te passen.',
    bateriaNota:
      'Hoge prestaties is uitgevinkt gelaten om de accu te sparen; vink het aan als de computer op netstroom is aangesloten.',
    puntoRecienteTitulo: 'Er bestaat al een recent herstelpunt',
    puntoRecienteMsg:
      'Windows heeft in de afgelopen 24 uur al een herstelpunt gemaakt en maakt niet zo snel een nieuw punt. U kunt de wijzigingen toepassen met het recente punt.',
    puntoUsarlo: 'Toepassen met dat punt',
    puntoApagadaTitulo: 'Systeembeveiliging is uitgeschakeld',
    puntoApagadaMsg:
      'Er kan geen herstelpunt worden gemaakt omdat Systeembeveiliging is uitgeschakeld. U kunt dit zelf in Windows inschakelen of de wijzigingen zonder punt toepassen.',
    puntoFalloTitulo: 'Het herstelpunt kon niet worden gemaakt',
    puntoFalloMsg:
      'Windows kon het herstelpunt niet maken. U kunt het later opnieuw proberen of de wijzigingen zonder punt toepassen.',
    aplicarSinPunto: 'Zonder punt toepassen',
  },
  inicio: {
    titulo: 'Opstartprogramma’s',
    intro:
      'Welke programma’s met Windows meestarten op uw account. Een programma uitschakelen verwijdert of wist niets: Windows start het alleen niet meer, en «Ongedaan maken» zet het terug zoals het was.',
    guiaTitulo: 'Hoe het werkt en wat het NIET aanraakt',
    guia1:
      'U ziet de opstartprogramma’s van UW account (niet die van de hele computer). Gebruik de schakelaar van elk om het uit te schakelen of weer in te schakelen.',
    guia2:
      'Er zijn geen beheerdersrechten nodig: alleen de opstartstatus van uw eigen gebruikersaccount wordt gewijzigd.',
    guia3:
      'Het programma of de snelkoppeling wordt nooit verwijderd: er wordt alleen aangegeven of Windows het moet starten, net als Taakbeheer.',
    guia4: '«Ongedaan maken» herstelt exact de toestand van vóór uw laatste wijziging.',
    guia5:
      'Beveiligingsitems (antivirus, Windows-beveiliging) kunnen niet worden uitgeschakeld. Apparaatstuurprogramma’s (audio, toetsen, touchpad) worden met een waarschuwing getoond.',
    cargando: 'Opstartprogramma’s worden gelezen…',
    vacio: 'Er zijn geen opstartprogramma’s op uw account.',
    ubicRun: 'Account (register)',
    ubicRun32: 'Account (register, 32-bits)',
    ubicCarpeta: 'Opstartmap',
    estadoHabilitado: 'Ingeschakeld',
    estadoDeshabilitado: 'Uitgeschakeld',
    etiquetaSeguridad: 'Beveiliging',
    etiquetaControlador: 'Stuurprogramma',
    avisoSeguridad: 'Beveiligingsitem: kan niet worden uitgeschakeld.',
    avisoOem:
      'Dit is een apparaatstuurprogramma; het uitschakelen kan audio, toetsen of het touchpad beïnvloeden.',
    necesitaAdmin: 'Vereist beheerder',
    deshabilitar: 'Uitschakelen',
    habilitar: 'Inschakelen',
    deshacer: 'Ongedaan maken',
    recargar: 'Vernieuwen',
    deshacerTitulo: 'Laatste wijziging ongedaan maken',
    deshacerMensaje: 'De vorige opstartstatus van deze items wordt hersteld:',
    deshacerNada: 'Er is geen wijziging om ongedaan te maken.',
    hechoOk: 'Wijzigingen toegepast.',
    deshechoOk: 'De vorige toestand is hersteld.',
    omitidosNota:
      'Items die niet meer bestaan, al in die toestand waren of beveiligingsitems zijn, zijn overgeslagen.',
    aislado: 'In de geïsoleerde omgeving zijn opstartprogramma’s alleen-lezen.',
    error: 'De bewerking kon niet worden voltooid.',
  },
  fichaInicio: {
    nombre: 'Opstartprogramma’s',
    descripcion: 'Schakel omkeerbaar uit wat met Windows meestart op uw account.',
  },
  apps: {
    titulo: 'Windows-apps',
    intro:
      'Verwijder Microsoft Store-apps die u niet gebruikt (zoals Copilot) uit UW account. Dit treft alleen uw gebruiker en vereist geen beheerder. Let op: er is geen ongedaan maken; installeer ze opnieuw uit de Microsoft Store om ze terug te krijgen.',
    guiaTitulo: 'Hoe het werkt en wat het NIET aanraakt',
    guia1:
      'Vink de apps aan die u wilt verwijderen en klik op «Verwijderen». Alles begint uitgevinkt.',
    guia2: 'Dit treft alleen UW gebruiker (niet de hele computer) en vraagt GEEN beheerder.',
    guia3:
      'Alleen bekende Microsoft Store-apps worden aangeboden. Nooit de Store zelf, de browser, systeemonderdelen of iets wat Windows als niet-verwijderbaar markeert.',
    guia4:
      'Er is GEEN automatisch ongedaan maken: installeer een app opnieuw uit de Microsoft Store om hem terug te krijgen (er is een koppeling indien bekend).',
    guia5:
      'Verwijdert alleen de kopie van UW account: raakt geen andere accounts, het systeem of de beveiliging aan.',
    cargando: 'Geïnstalleerde apps worden gelezen…',
    vacio: 'Geen van de vermelde apps is in uw account geïnstalleerd.',
    desinstalar: 'Verwijderen',
    recargar: 'Vernieuwen',
    reinstalar: 'Opnieuw installeren uit Microsoft Store',
    buscarTienda: 'Zoek het in de Microsoft Store',
    hechoOk: 'Apps verwijderd.',
    fallidasNota: 'Sommige konden niet worden verwijderd.',
    aislado: 'In de geïsoleerde omgeving zijn apps alleen-lezen.',
    error: 'De bewerking kon niet worden voltooid.',
    ningunaSel: 'Vink ten minste één app aan.',
  },
  fichaApps: {
    nombre: 'Windows-apps',
    descripcion: 'Verwijder ongebruikte Store-apps uit uw account, zoals Copilot.',
  },
  servidoresDns: {
    titulo: 'DNS-servers',
    intro:
      'Zet de DNS-server van uw computer op een bekende (Cloudflare, Google of Quad9), of laat hem automatisch. Kies een aanbieder en de netwerkverbindingen waarvoor. U kunt terug met «Ongedaan maken».',
    guiaTitulo: 'Hoe het werkt en wat het niet aanraakt',
    guia1:
      'Kies een DNS-aanbieder en vink de netwerkverbindingen aan die u wilt, druk dan op «Toepassen».',
    guia2:
      'DNS is als het adresboek van internet: het vertaalt namen (voorbeeld.com) naar adressen. Wijzigen kan surfen sneller of privater maken.',
    guia3:
      'Alleen bekende aanbieders en hun vaste adressen worden aangeboden: u typt nooit zelf een adres. Alleen echte, actieve verbindingen worden getoond, nooit een VPN of virtuele adapter.',
    guia4:
      '«Automatisch (DHCP)» geeft de DNS van uw router terug. «Ongedaan maken» herstelt precies wat er voor de laatste wijziging was.',
    guia5:
      'De wijziging vraagt om beheerdersrechten in een Windows-venster. De vorige toestand wordt eerst opgeslagen, zodat het ongedaan kan.',
    cargando: 'Netwerkverbindingen worden gelezen…',
    vacio: 'Er zijn geen actieve fysieke netwerkverbindingen.',
    proveedor: 'DNS-aanbieder',
    interfaces: 'Netwerkverbindingen',
    actual: 'Nu:',
    personalizado: 'aangepast',
    aplicar: 'Toepassen',
    deshacer: 'Ongedaan maken',
    recargar: 'Vernieuwen',
    hechoOk: 'DNS-server gewijzigd.',
    deshechoOk: 'DNS hersteld naar de vorige toestand.',
    aislado: 'In de geïsoleerde omgeving zijn DNS-servers alleen-lezen.',
    fallo: 'De wijziging kon niet worden voltooid.',
    sinProveedor: 'Kies een DNS-aanbieder.',
    ningunaSel: 'Vink minstens één netwerkverbinding aan.',
    accesoAConsulta: 'DNS van een domein opzoeken',
    accesoDesdeConsulta: 'DNS-servers van de computer wijzigen',
  },
  ficha: {
    nombre: 'Windows optimaliseren',
    descripcion:
      'Omkeerbare instellingen voor privacy, prestaties en services, met “Ongedaan maken”.',
  },
  fichaServidoresDns: {
    nombre: 'DNS-servers',
    descripcion:
      'Zet de DNS van de computer op Cloudflare, Google of Quad9, of laat hem automatisch.',
  },
};
