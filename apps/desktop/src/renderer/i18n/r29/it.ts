/** Textos de «Optimizar Windows» (R29) en italiano. */
import type { TextosR29 } from './es';

export const r29It: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: 'Liberare spazio su disco',
    titulo: 'Ottimizza Windows',
    intro:
      'Impostazioni REVERSIBILI per un Windows più leggero e riservato, pensate per un computer di sviluppo. Prima di applicare qualsiasi cosa, lo stato precedente viene salvato e Le viene mostrata un’anteprima; «Annulla» lo ripristina.',
    noWindows: 'Questo strumento è solo per Windows.',

    guiaTitulo: 'Come funziona e cosa NON tocca',
    guia1:
      'Scelga le impostazioni desiderate e prema «Applica»: WolfCore Dev salva prima lo stato precedente e Le chiede una conferma che ELENCA tutto ciò che verrà modificato.',
    guia2:
      'Le impostazioni di privacy e di aspetto non richiedono l’autorizzazione di amministratore. Quelle di servizi e alimentazione sì: vengono applicate tutte insieme con UNA sola richiesta di amministratore.',
    guia3:
      '«Annulla» ripristina esattamente lo stato esistente prima dell’ultima applicazione (valore e tipo originali, oppure viene eliminato ciò che non esisteva).',
    guia4:
      'Le modifiche di aspetto e privacy si vedono completamente dopo aver riavviato Esplora file o essersi disconnessi. Può usare il pulsante «Riavvia Esplora file» quando vuole.',
    guia5:
      'Non tocca MAI la sicurezza: né Defender, né il Firewall, né il Controllo dell’account utente (UAC), né Windows Update, né SmartScreen, né l’isolamento core, né BitLocker, né il file «hosts».',

    cargando: 'Lettura dello stato attuale…',
    catPrivacidad: 'Privacy',
    catVisual: 'Prestazioni visive',
    catServicios: 'Servizi non indispensabili',
    catEnergia: 'Alimentazione',
    catRendimiento: 'Prestazioni',
    catComodidad: 'Comodità',

    sinAdmin: 'Senza amministratore',
    necesitaAdmin: 'Richiede l’amministratore',
    yaAplicado: 'Già applicato',
    noDisponible: 'Non disponibile su questo computer',

    seleccionarTodo: 'Seleziona tutto',
    seleccionarMinimo: 'Solo il minimo',
    limpiar: 'Deseleziona',
    aplicar: 'Applica selezionati',
    deshacer: 'Annulla l’ultima modifica',
    reiniciarExplorador: 'Riavvia Esplora file',

    reversibleNota:
      'Tutto è reversibile: lo stato precedente viene salvato e «Annulla» lo ripristina. Nulla viene applicato senza la Sua conferma.',
    reinicioNota:
      'Alcune modifiche di aspetto si vedono completamente dopo aver riavviato Esplora file o essersi disconnessi.',
    nadaSeleccionado: 'Scelga almeno un’impostazione.',
    aplicadoOk: 'Impostazioni applicate.',
    deshechoOk: 'Lo stato precedente è stato ripristinato.',
    exploradorOk: 'Esplora file riavviato.',
    cancelado: 'Operazione annullata; non è stato modificato nulla.',
    denegado: 'Non è stata data conferma, quindi non è stato modificato nulla.',
    aislado:
      'Bloccato: questa è una cartella di dati di prova, quindi non è stato modificato nulla di reale.',
    error: 'Non è stato possibile completare l’operazione.',
    ignorados:
      'Alcune voci salvate non erano valide e sono state lasciate invariate (non è stato modificato nulla al di fuori dell’elenco).',

    minimoEtiqueta: 'Incluso in «Solo il minimo»',
    deshacerTitulo: 'Annulla: verrà ripristinato questo',
    deshacerNada: 'Non c’è ancora nulla da annullare.',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: 'ID pubblicità',
    ajPublicidadDetalle:
      'Disattiva l’identificatore che le app usano per personalizzare gli annunci.',
    ajPublicidadRiesgo: 'Nessun rischio; gli annunci saranno meno personalizzati.',
    ajExperienciasNombre: 'Esperienze personalizzate',
    ajExperienciasDetalle:
      'Disattiva l’uso dei dati di diagnostica per personalizzare suggerimenti e annunci. Non influisce sugli aggiornamenti.',
    ajExperienciasRiesgo: 'Nessun rischio.',
    ajRegistroAppsNombre: 'Tracciamento delle app aperte',
    ajRegistroAppsDetalle: 'Smette di registrare le app che apre per proporle nel menu Start.',
    ajRegistroAppsRiesgo: 'Nessun rischio; il menu Start smette di suggerire le app recenti.',
    ajContenidoNombre: 'Contenuti e app suggeriti',
    ajContenidoDetalle:
      'Rimuove i contenuti suggeriti e le app sponsorizzate dal menu Start e dalle Impostazioni.',
    ajContenidoRiesgo: 'Nessun rischio.',
    ajTransparenciaNombre: 'Effetti di trasparenza',
    ajTransparenciaDetalle: 'Rimuove gli effetti di trasparenza per alleggerire la composizione.',
    ajTransparenciaRiesgo: 'Solo estetico.',
    ajAnimacionesNombre: 'Animazioni',
    ajAnimacionesDetalle:
      'Rimuove le animazioni quando si riducono a icona o si ingrandiscono le finestre e quelle della barra delle applicazioni.',
    ajAnimacionesRiesgo: 'Solo estetico; l’interfaccia risulta più veloce.',
    ajXboxNombre: 'Servizi Xbox',
    ajXboxDetalle:
      'Imposta su «Manuale» i servizi Xbox, di cui un ambiente di sviluppo non ha bisogno in background.',
    ajXboxRiesgo: 'Nessun rischio: se usa Xbox o la Game Bar, si avviano quando servono.',
    ajMapasNombre: 'Download delle mappe',
    ajMapasDetalle: 'Imposta su «Manuale» il servizio di download delle mappe offline.',
    ajMapasRiesgo: 'Nessun rischio se non usa le mappe offline.',
    ajTelemetriaNombre: 'Telemetria (DiagTrack)',
    ajTelemetriaDetalle:
      'Imposta su «Manuale» il servizio di telemetria di Windows (Esperienze utente connesse).',
    ajTelemetriaRiesgo:
      'Nessun rischio; resta attiva la telemetria minima richiesta da Windows, mai disattivata del tutto.',
    ajFaxNombre: 'Servizio fax',
    ajFaxDetalle: 'Imposta su «Manuale» il servizio fax, che un ambiente di sviluppo non usa.',
    ajFaxRiesgo: 'Nessun rischio se non invii fax da questo PC.',
    ajSysmainNombre: 'SysMain (Superfetch)',
    ajSysmainDetalle:
      'Imposta su «Manuale» SysMain. Proposto solo se il disco di Windows è un SSD, dove il precaricamento aiuta poco.',
    ajSysmainRiesgo: 'Nessun rischio sugli SSD; sui dischi meccanici non viene nemmeno proposto.',
    ajUltimoAccesoNombre: 'Marca NTFS dell’ultimo accesso',
    ajUltimoAccesoDetalle:
      'Disattiva la marca NTFS «ultimo accesso»: Windows smette di scrivere la data a ogni lettura di un file.',
    ajUltimoAccesoRiesgo:
      'Nessun rischio nell’uso normale; un software di backup che usa quella data potrebbe accorgersene.',
    ajPolTelemetriaNombre: 'Telemetria di Windows al minimo',
    ajPolTelemetriaDetalle:
      'Imposta i criteri dei dati diagnostici su «Obbligatorio» (il livello base, il minimo in Windows 11 Pro). Non la disattiva: il livello 0 è solo per le edizioni Enterprise e inciderebbe sulla distribuzione degli aggiornamenti.',
    ajPolTelemetriaRiesgo:
      'Nessun rischio per la sicurezza; non disattiva mai gli aggiornamenti. Essendo un criterio, Impostazioni mostrerà «Alcune impostazioni sono gestite dall’organizzazione».',
    ajCopilotNombre: 'Rimuovere Windows Copilot',
    ajCopilotDetalle:
      'Applica il criterio che disattiva Windows Copilot (l’assistente IA integrato) a livello di sistema. Effetto limitato sulle versioni recenti (24H2/25H2): lì l’app Copilot si disinstalla a parte.',
    ajCopilotRiesgo:
      'Nessun rischio; rimuove solo il pulsante e il pannello Copilot. Reversibile con «Annulla».',
    ajRecallNombre: 'Disattivare l’analisi di Recall',
    ajRecallDetalle:
      'Applica DisableAIDataAnalysis: Windows smette di analizzare le istantanee per Recall. Non rimuove il componente.',
    ajRecallRiesgo:
      'Nessun rischio; una funzione IA che registra la tua attività smette di raccogliere. Reversibile.',
    ajBusquedaWebNombre: 'Niente ricerca web nel menu Start',
    ajBusquedaWebDetalle:
      'Applica il criterio che toglie i suggerimenti web e Bing dalla casella di ricerca del menu Start.',
    ajBusquedaWebRiesgo:
      'Nessun rischio; la ricerca locale resta, si interrompe solo la query al web. Reversibile.',
    ajWidgetsNombre: 'Disattivare Widget e Notizie',
    ajWidgetsDetalle:
      'Applica AllowNewsAndInterests=0: nasconde il pannello Widget e «Notizie e interessi» dalla barra delle applicazioni.',
    ajWidgetsRiesgo: 'Nessun rischio; rimuove solo quel pannello. Reversibile con «Annulla».',
    ajEdgeTelemetriaNombre: 'Telemetria di Edge al minimo',
    ajEdgeTelemetriaDetalle:
      'Applica criteri di Edge: disattiva l’invio di metriche, la personalizzazione da diagnostica e i consigli.',
    ajEdgeTelemetriaRiesgo:
      'Nessun rischio; non tocca SmartScreen né la sicurezza del browser. Reversibile.',
    ajArranqueRapidoNombre: 'Disattivare l’avvio rapido',
    ajArranqueRapidoDetalle:
      'Imposta HiberbootEnabled su 0. Windows si spegne del tutto invece di ibernare il kernel; l’avvio è un po’ più lento ma più pulito, senza toccare l’ibernazione.',
    ajArranqueRapidoRiesgo:
      'Nessun rischio; spesso risolve spegnimenti incompleti e problemi dopo gli aggiornamenti. Reversibile con «Annulla».',
    ajHibernacionNombre: 'Disattivare l’ibernazione',
    ajHibernacionDetalle:
      'Esegue «powercfg /hibernate off»: libera hiberfil.sys (diversi GB) e toglie l’opzione Iberna. Questo disattiva anche l’avvio rapido.',
    ajHibernacionRiesgo:
      'Su un portatile, senza ibernazione non c’è la sospensione ibrida: se la batteria si esaurisce durante la sospensione, il lavoro non salvato va perso. Reversibile con «Annulla».',
    ajEnergiaNombre: 'Combinazione «Prestazioni elevate»',
    ajEnergiaDetalle:
      'Attiva la combinazione per il risparmio di energia «Prestazioni elevate» per evitare rallentamenti nelle compilazioni e nei servizi.',
    ajEnergiaRiesgo:
      'Su un portatile consuma più batteria; si può tornare alla combinazione precedente.',
    ajAppsFondoNombre: 'App in background',
    ajAppsFondoDetalle:
      'Impedisce alle app dello Store di essere eseguite in background per il tuo account (effetto limitato su Windows 11, dove si gestisce per singola app).',
    ajAppsFondoRiesgo: 'Nessun rischio; ogni app funziona quando la apri.',
    ajAnunciosBloqueoNombre: 'Annunci nella schermata di blocco',
    ajAnunciosBloqueoDetalle:
      'Rimuove curiosità, suggerimenti e annunci di Windows Spotlight dalla schermata di blocco.',
    ajAnunciosBloqueoRiesgo: 'Nessun rischio; non mostra più promozioni.',
    ajGrabacionNombre: 'Registrazione in background (Game Bar)',
    ajGrabacionDetalle:
      'Disattiva la registrazione in background della Game Bar (Xbox DVR), che usa CPU e disco.',
    ajGrabacionRiesgo: 'Nessun rischio; puoi comunque registrare manualmente.',
    ajExtensionesNombre: 'Mostra le estensioni dei file',
    ajExtensionesDetalle: 'Mostra l’estensione di tutti i file (.exe, .txt…) in Esplora file.',
    ajExtensionesRiesgo: 'Nessun rischio; aiuta a riconoscere i file ed evitare inganni.',
    crearPuntoEtiqueta: 'Crea un punto di ripristino prima di applicare',
    crearPuntoNota:
      'Windows chiederà l’autorizzazione due volte: una per il punto di ripristino e una per applicare le modifiche.',
    bateriaNota:
      '«Prestazioni elevate» è stato lasciato deselezionato per risparmiare la batteria; selezionalo se il computer è collegato alla corrente.',
    puntoRecienteTitulo: 'Esiste già un punto di ripristino recente',
    puntoRecienteMsg:
      'Windows ha già creato un punto di ripristino nelle ultime 24 ore e non ne crea un altro così presto. Puoi applicare le modifiche usando il punto recente.',
    puntoUsarlo: 'Applica usandolo',
    puntoApagadaTitulo: 'La Protezione sistema è disattivata',
    puntoApagadaMsg:
      'Non è possibile creare un punto di ripristino perché la Protezione sistema è disattivata. Puoi attivarla tu stesso in Windows oppure applicare le modifiche senza punto.',
    puntoFalloTitulo: 'Non è stato possibile creare il punto di ripristino',
    puntoFalloMsg:
      'Windows non è riuscito a creare il punto di ripristino. Puoi riprovare più tardi oppure applicare le modifiche senza punto.',
    aplicarSinPunto: 'Applica senza punto',
  },
  inicio: {
    titulo: 'Programmi all’avvio',
    intro:
      'Quali programmi si avviano con Windows nel suo account. Disattivarne uno non lo disinstalla né elimina nulla: Windows smette solo di avviarlo e «Annulla» lo riporta com’era.',
    guiaTitulo: 'Come funziona e cosa NON tocca',
    guia1:
      'Vedrà i programmi all’avvio del SUO account (non quelli di tutto il computer). Usi l’interruttore di ciascuno per disattivarlo o riattivarlo.',
    guia2:
      'Non richiede autorizzazioni di amministratore: cambia solo lo stato di avvio del suo account utente.',
    guia3:
      'Non elimina mai il programma né il suo collegamento: indica solo se Windows deve avviarlo, proprio come Gestione attività.',
    guia4: '«Annulla» ripristina lo stato esatto precedente all’ultima modifica.',
    guia5:
      'Le voci di sicurezza (antivirus, Sicurezza di Windows) non possono essere disattivate. I driver del dispositivo (audio, tasti, touchpad) sono mostrati con un avviso.',
    cargando: 'Lettura dei programmi all’avvio…',
    vacio: 'Non ci sono programmi all’avvio nel suo account.',
    ubicRun: 'Account (registro)',
    ubicRun32: 'Account (registro, 32 bit)',
    ubicCarpeta: 'Cartella Esecuzione automatica',
    estadoHabilitado: 'Attivato',
    estadoDeshabilitado: 'Disattivato',
    etiquetaSeguridad: 'Sicurezza',
    etiquetaControlador: 'Driver',
    avisoSeguridad: 'Voce di sicurezza: non può essere disattivata.',
    avisoOem: 'È un driver del dispositivo; disattivarlo può influire su audio, tasti o touchpad.',
    necesitaAdmin: 'Richiede amministratore',
    deshabilitar: 'Disattiva',
    habilitar: 'Attiva',
    deshacer: 'Annulla',
    recargar: 'Aggiorna',
    deshacerTitulo: 'Annullare l’ultima modifica',
    deshacerMensaje: 'Verrà ripristinato lo stato di avvio precedente di queste voci:',
    deshacerNada: 'Non c’è alcuna modifica da annullare.',
    hechoOk: 'Modifiche applicate.',
    deshechoOk: 'Lo stato precedente è stato ripristinato.',
    omitidosNota:
      'Sono state saltate le voci che non esistono più, erano già così o sono di sicurezza.',
    aislado: 'Nell’ambiente isolato, i programmi all’avvio sono di sola lettura.',
    error: 'Impossibile completare l’operazione.',
  },
  fichaInicio: {
    nombre: 'Programmi all’avvio',
    descripcion: 'Disattiva ciò che si avvia con Windows nel suo account, in modo reversibile.',
  },
  apps: {
    titulo: 'App di Windows',
    intro:
      'Disinstalli dal SUO account le app di Microsoft Store che non usa (come Copilot). Riguarda solo il suo utente e non richiede l’amministratore. Attenzione: non c’è annulla; per recuperarle, le reinstalli da Microsoft Store.',
    guiaTitulo: 'Come funziona e cosa NON tocca',
    guia1:
      'Spunti le app che vuole rimuovere e prema «Disinstalla». All’inizio è tutto deselezionato.',
    guia2: 'Riguarda solo il SUO utente (non tutto il computer) e NON richiede l’amministratore.',
    guia3:
      'Vengono offerte solo app note di Microsoft Store. Mai lo Store stesso, il browser, i componenti di sistema o ciò che Windows segna come non rimovibile.',
    guia4:
      'NON c’è un annulla automatico: per recuperare un’app, la reinstalli da Microsoft Store (c’è un link quando è noto).',
    guia5:
      'Rimuove solo la copia del SUO account: non tocca altri account, né il sistema, né la sicurezza.',
    cargando: 'Lettura delle app installate…',
    vacio: 'Nessuna delle app dell’elenco è installata nel suo account.',
    desinstalar: 'Disinstalla',
    recargar: 'Aggiorna',
    reinstalar: 'Reinstalla da Microsoft Store',
    buscarTienda: 'La cerchi in Microsoft Store',
    hechoOk: 'App disinstallate.',
    fallidasNota: 'Alcune non è stato possibile disinstallarle.',
    aislado: 'Nell’ambiente isolato, le app sono di sola lettura.',
    error: 'Impossibile completare l’operazione.',
    ningunaSel: 'Spunti almeno un’app.',
  },
  fichaApps: {
    nombre: 'App di Windows',
    descripcion: 'Disinstalli dal suo account le app dello Store che non usa, come Copilot.',
  },
  servidoresDns: {
    titulo: 'Server DNS',
    intro:
      'Cambi il server DNS del computer con uno noto (Cloudflare, Google o Quad9), o lo lasci automatico. Scelga un fornitore e le connessioni di rete a cui applicarlo. Può tornare indietro con «Annulla».',
    guiaTitulo: 'Come funziona e cosa NON tocca',
    guia1:
      'Scelga un fornitore DNS e spunti le connessioni di rete dove usarlo, poi prema «Applica».',
    guia2:
      'Il DNS è come la «rubrica» di internet: traduce i nomi (esempio.com) in indirizzi. Cambiarlo può rendere la navigazione più veloce o più privata.',
    guia3:
      'Si offrono solo fornitori noti e i loro indirizzi fissi: non digita mai un indirizzo a mano. Compaiono solo connessioni reali e attive, mai una VPN o una scheda virtuale.',
    guia4:
      '«Automatico (DHCP)» ripristina il DNS dato dal router. «Annulla» ripristina esattamente ciò che c’era prima dell’ultimo cambio.',
    guia5:
      'Il cambio chiede il permesso di amministratore in una finestra di Windows. Lo stato precedente viene salvato prima, per poterlo annullare.',
    cargando: 'Lettura delle connessioni di rete…',
    vacio: 'Non ci sono connessioni di rete fisiche attive.',
    proveedor: 'Fornitore DNS',
    interfaces: 'Connessioni di rete',
    actual: 'Attuale:',
    personalizado: 'personalizzato',
    aplicar: 'Applica',
    deshacer: 'Annulla',
    recargar: 'Aggiorna',
    hechoOk: 'Server DNS cambiato.',
    deshechoOk: 'DNS ripristinato allo stato precedente.',
    aislado: 'Nell’ambiente isolato, i server DNS sono di sola lettura.',
    fallo: 'Non è stato possibile completare il cambio.',
    sinProveedor: 'Scelga un fornitore DNS.',
    ningunaSel: 'Spunti almeno una connessione di rete.',
    accesoAConsulta: 'Consultare il DNS di un dominio',
    accesoDesdeConsulta: 'Cambiare i server DNS del computer',
  },
  ficha: {
    nombre: 'Ottimizza Windows',
    descripcion: 'Impostazioni reversibili di privacy, prestazioni e servizi, con «Annulla».',
  },
  fichaServidoresDns: {
    nombre: 'Server DNS',
    descripcion: 'Cambi il DNS del computer con Cloudflare, Google o Quad9, o lo lasci automatico.',
  },
};
