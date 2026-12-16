import type { TextosP11d } from './es';

/** P11 (it). Misma forma que `es.ts`. */
export const p11dIt: TextosP11d = {
  git: {
    pestana: 'Novità',
    boton: (n: number): string => `Novità (${n})`,
    botonAyuda:
      'Nuovi commit del remoto e, con GitHub collegato, nuove issue, pull request e commenti.',
    descripcion:
      'Le novità nel remoto di questo progetto. Nella sua cartella non cambia nulla finché non preme «Scarica modifiche».',
    commitsTitulo: (rama: string): string => `Nuovi commit in ${rama}`,
    commitsNinguno: 'Non ci sono nuovi commit nel remoto.',
    sinRevisar:
      'Il remoto di questo progetto non è ancora stato consultato. Prema «Aggiorna» per vederlo ora.',
    sinRemoto: 'Questo ramo non segue alcun ramo remoto: non c’è nulla da scaricare.',
    errorRemoto:
      'Impossibile consultare il remoto. Controlli la connessione e che Git abbia accesso al repository (provi «git fetch» nel Terminale) e prema «Aggiorna».',
    yMas: (n: number): string => `…e altri ${n}.`,
    traer: 'Scarica modifiche',
    consultado: (fecha: string): string => `Consultato: ${fecha}`,
    actualizar: 'Aggiorna',
    githubTitulo: 'Su GitHub',
    githubNinguna: 'Non ci sono nuove issue, pull request o commenti.',
    githubSinSesion:
      'Colleghi il suo account GitHub per vedere qui le nuove issue, pull request e i commenti di questo repository.',
    githubError:
      'Impossibile consultare GitHub. Controlli la connessione e che il suo account abbia accesso a questo repository, poi prema «Aggiorna».',
    githubLimite:
      'GitHub ha chiesto di attendere prima di una nuova consultazione. Viene mostrato l’ultimo stato noto; riprovi più tardi.',
    githubNota: 'Sola lettura: «Segna come letto» viene salvato su questo computer, non su GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Commento',
    abrir: 'Apri',
    marcarLeido: 'Segna come letto',
    marcarTodo: 'Segna tutto come letto',
    nuevo: 'Nuovo',
    errorAccion: 'Impossibile completare l’azione',
    ajustesIndice: 'Cronologia, Git ed e-mail',
  },
  remoto: {
    canalEtiqueta: 'Canale di controllo remoto',
    telegramResumen:
      'Gratuito. Servono un account Telegram e un bot creato con @BotFather (circa due minuti). Serve per ricevere avvisi e per dare ordini dalla sua chat.',
    whatsappResumen:
      'Solo avvisi. Usa l’API ufficiale di Meta (WhatsApp Cloud API): serve un account sviluppatore Meta e Meta addebita ogni avviso consegnato.',
    necesitaTitulo: 'Che cosa serve',
    necesita1:
      'Un account sviluppatore Meta e un’app con il prodotto WhatsApp. Crearli è gratuito.',
    necesita2:
      'Un numero aziendale. Meta ne fornisce uno di prova gratuito, che scrive solo ai numeri che lei autorizza (al massimo cinque). Per l’uso continuo registri un numero proprio, non in uso nell’app WhatsApp.',
    necesita3: 'Un token di accesso permanente e un modello di messaggio approvato da Meta.',
    cuestaTitulo: 'Quanto costa',
    cuesta1:
      'Meta addebita ogni messaggio consegnato in base al paese del numero che lo riceve. Consulti la tariffa in vigore prima di attivare gli avvisi.',
    cuesta2:
      'WolfCore Dev non addebita nulla e non usa intermediari: i messaggi vanno dal suo computer a Meta. Per non spendere troppo, si inviano al massimo dieci avvisi all’ora.',
    verTarifas: 'Vedi le tariffe di Meta',
    soloAvisos:
      'Con WhatsApp si inviano solo avvisi. Ricevere ordini richiederebbe di pubblicare un server su Internet; per dare ordini dal telefono usi Telegram. Non si usano programmi che automatizzano WhatsApp Web: Meta blocca i numeri che lo fanno.',
    asistenteTitulo: 'Configurare gli avvisi WhatsApp',
    p1Titulo: 'Crei l’app su Meta e copi i suoi identificatori',
    p1Texto:
      'In Meta for Developers crei un’app e aggiunga il prodotto WhatsApp. In «Configurazione API» vedrà l’identificatore del numero di telefono e quello dell’account WhatsApp Business: li copi qui (solo cifre; non sono il numero di telefono).',
    abrirMeta: 'Apri Meta for Developers',
    idNumero: 'Identificatore del numero di telefono',
    idCuenta: 'Identificatore dell’account WhatsApp Business',
    p2Titulo: 'Incolli il token di accesso',
    p2Texto:
      'Il token temporaneo del pannello scade in poche ore. Per avvisi continui crei un utente di sistema nelle impostazioni dell’azienda e generi un token permanente con le autorizzazioni whatsapp_business_messaging e whatsapp_business_management.',
    token: 'Token di accesso',
    tokenGuardado: (final: string): string =>
      `Token salvato (termina con ${final}). È conservato cifrato su questo computer.`,
    guardarComprobar: 'Salva e verifica',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta lo riconosce: ${telefono} · ${nombre}`,
    borrarToken: 'Elimina token',
    borrarTokenTexto:
      'Eliminare il token di WhatsApp da questo computer? Gli avvisi WhatsApp verranno disattivati.',
    p3Titulo: 'Indichi il suo numero WhatsApp',
    p3Texto:
      'È il numero che riceverà gli avvisi, con il prefisso del paese (per esempio 57 300 123 4567). Se usa il numero di prova di Meta, aggiunga prima il suo numero all’elenco dei destinatari nel pannello dell’API.',
    destino: 'Numero che riceve gli avvisi',
    p4Titulo: 'Invii un messaggio di prova',
    p4Texto:
      'Viene inviato il modello «hello_world» che Meta crea con ogni account. Se arriva, il token, gli identificatori e il suo numero sono corretti.',
    probar: 'Invia messaggio di prova',
    probarTitulo: 'Inviare un messaggio di prova?',
    probarTexto: (numero: string): string =>
      `Verrà inviato un vero messaggio WhatsApp al ${numero}. Meta può addebitarlo secondo la sua tariffa.`,
    enviado: 'Messaggio inviato. Controlli il suo WhatsApp.',
    p5Titulo: 'Crei il modello degli avvisi',
    p5Texto:
      'Meta consente gli avvisi solo con modelli approvati (i messaggi liberi valgono solo nelle 24 ore successive a un suo messaggio al numero). Crei questo in WhatsApp Manager › Modelli di messaggio, con la categoria «Utilità». La revisione richiede di solito pochi minuti e al massimo un giorno.',
    plantillaNombre: 'Nome del modello',
    plantillaIdioma: 'Codice lingua (es, it, en_US…)',
    plantillaCuerpoTitulo: 'Corpo del modello (da copiare così com’è)',
    plantillaCuerpo: 'Avviso di WolfCore Dev: {{1}}. Dettaglio: {{2}}. Inviato dal suo computer.',
    plantillaEjemplos:
      'Esempi per le variabili: {{1}} «Servizio arrestato» e {{2}} «Nginx si è arrestato».',
    comprobarPlantilla: 'Salva e verifica modello',
    probarPlantilla: 'Prova con questo modello',
    estadoAprobada: 'Approvato da Meta.',
    estadoPendiente: 'In revisione: verifichi di nuovo tra qualche minuto.',
    estadoRechazada:
      'Meta lo ha rifiutato o sospeso: veda il motivo in WhatsApp Manager, lo corregga e verifichi di nuovo.',
    estadoOtroIdioma:
      'Esiste, ma con un altro codice lingua: scriva qui lo stesso scelto alla creazione.',
    estadoNoExiste:
      'In questo account non c’è un modello con quel nome: lo crei con il nome esatto e verifichi di nuovo.',
    ejemploTitulo: 'Messaggio di prova',
    ejemploCuerpo: 'Se legge questo, gli avvisi WhatsApp funzionano',
    p6Titulo: 'Attivi gli avvisi e scelga quali',
    p6Texto:
      'Ogni avviso selezionato viene inviato con il suo modello: al massimo uno al minuto dalla stessa origine e dieci all’ora.',
    activar: 'Invia avvisi con WhatsApp',
    ultimoBien: (fecha: string): string => `Ultimo invio: ${fecha}. Meta lo ha accettato.`,
    ultimoMal: (fecha: string, motivo: string): string =>
      `Ultimo invio: ${fecha}. Non riuscito: ${motivo}`,
    omitidos: (n: number): string =>
      `${n} avvisi non sono stati inviati per il limite di frequenza.`,
    desvincular: 'Rimuovi WhatsApp',
    desvincularTexto:
      'Eliminare il token e tutta la configurazione di WhatsApp da questo computer? In Meta non cambia nulla.',
  },
  ia: {
    avisoGratis:
      'Le offerte gratuite hanno limiti che cambiano spesso, e alcuni fornitori usano ciò che lei invia per migliorare i propri modelli. Non invii chiavi, dati personali né codice privato tramite un’offerta gratuita. Usi sempre la sua chiave: i servizi che distribuiscono chiavi di altre persone non sono affidabili e qui non vengono proposti.',
    entrena: 'L’offerta gratuita può usare ciò che lei invia per migliorare i modelli.',
    freeTexto:
      'Programma open source (FreeLLMAPI) da installare sul suo computer; riunisce in un unico indirizzo le offerte gratuite di più fornitori. Lei aggiunge le sue chiavi; non usa quelle di nessun altro. Come chiave, incolli la chiave unificata mostrata dal programma.',
    freeAviso:
      'Pensato per prove personali: ogni fornitore mantiene i propri limiti e le proprie condizioni sull’uso dei dati. Deve essere in esecuzione sul suo computer per rispondere.',
    freeRepositorio: 'Vedi il repository e come installarlo',
    enSuEquipo: 'Sul suo computer',
  },
  codigos: {
    'whatsapp.argumento_invalido': 'Valore non valido: {campo}. Lo controlli e riprovi.',
    'whatsapp.token_invalido':
      'Quel testo non sembra un token di accesso Meta. Lo copi per intero dal pannello dell’app, senza spazi.',
    'whatsapp.token_rechazado':
      'Meta ha rifiutato il token: è scaduto o è stato revocato. Ne generi uno nuovo (meglio permanente, di un utente di sistema) e lo incolli al passaggio 2.',
    'whatsapp.sin_permiso':
      'Il token non ha autorizzazioni per questo numero. Gli assegni le autorizzazioni whatsapp_business_messaging e whatsapp_business_management e assegni l’account WhatsApp all’utente di sistema.',
    'whatsapp.destino_no_permitido':
      'Meta non consente di scrivere a quel numero. Con il numero di prova, lo aggiunga prima all’elenco dei destinatari nel pannello dell’API.',
    'whatsapp.plantilla':
      'Meta non accetta il modello: non esiste con quel nome e quella lingua, non è approvato o le variabili non corrispondono. Lo riveda al passaggio 5.',
    'whatsapp.limite':
      'Meta ha limitato gli invii per ora. Attenda qualche minuto prima di riprovare.',
    'whatsapp.no_entregable':
      'Non è stato possibile consegnare il messaggio. Verifichi che il numero abbia WhatsApp e includa il prefisso del paese.',
    'whatsapp.pago':
      'Meta richiede un metodo di pagamento valido nell’account WhatsApp Business. Lo aggiunga nelle impostazioni dell’azienda.',
    'whatsapp.dato_rechazado':
      'Meta ha rifiutato un valore. Verifichi gli identificatori del passaggio 1 e il numero di destinazione.',
    'whatsapp.fallo': 'Meta ha risposto con un errore (codice {estado}). Riprovi più tardi.',
    'whatsapp.sin_red':
      'Impossibile connettersi a Meta. Verifichi la connessione a Internet e riprovi.',
    'whatsapp.sin_confirmar': 'Confermi l’azione nella finestra di dialogo prima di continuare.',
    'whatsapp.incompleto':
      'Configurazione incompleta: completi i passaggi precedenti della procedura (identificatore, token e numero di destinazione).',
  },
};
