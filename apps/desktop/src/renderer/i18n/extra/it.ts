import type { TextosParciales } from '../es';
import { githubIt } from '../github/it';
import { terminalRemotaIt } from '../terminalRemota/it';
import { agendaIt } from '../agenda/it';
import { editoresIt } from '../editores/it';
import { piezasTerminalIt } from '../piezasTerminal/it';
import { instalacionesIt } from '../instalaciones/it';
import { exportarProyectoIt } from '../exportarProyecto/it';
import { topologiaIt } from '../topologia/it';
import { q10It } from '../q10/it';
import { q8It } from '../q8/it';
import { q11It } from '../q11/it';
import { qa022It } from '../qa022/it';
import { r11It } from '../r11/it';
import { textosP8 } from '../p8';
import { r17It } from '../r17';
import { r18It } from '../r18';
import { r19It } from '../r19';
import { trasladoIt } from '../traslado/it';
import { p10It } from '../p10/it';
import { p4vozIt } from '../p4voz/it';
import { p4It } from '../p4/it';
import { p5It } from '../p5/it';
import { p11aIt } from '../p11a/it';
import { p11dIt } from '../p11d/it';
import { r20It } from '../r20/it';
import { r21It } from '../r21/it';
import { p11cIt } from '../p11c/it';
import { p2It } from '../p2/it';
import { p3It } from '../p3/it';
import { p6It } from '../p6/it';
import { p7It } from '../p7/it';
import { p11bIt } from '../p11b/it';
import { p11eIt } from '../p11e/it';
import { reporteIt } from '../reporte/it';
import { q5bIt } from '../q5b/it';
import { telegramPantallaIt } from '../telegramPantalla/it';
import { p12It } from '../p12/it';

/**
 * Claves añadidas después de la traducción inicial (D47 en adelante), en este idioma. Se fusionan
 * sobre el diccionario principal al cargar (ver `i18n/index.ts`); lo que falte sale en inglés.
 * Las claves pendientes las lista `node scripts/i18n-faltantes.mjs`.
 */
const plural = (n: number, uno: string, molti: string): string => `${n} ${n === 1 ? uno : molti}`;

const p8It = textosP8('it');

export const itExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: 'Lingua per paese (Accept-Language)',
    regionPlaceholder: 'Scegli un paese…',
    respuesta: 'Risposta',
  },
  tarjetaProyecto: {
    detalles: 'Dettagli',
    compartir: 'Condividi',
  },
  guiaVideo: {
    noDisponible: 'Questo video non è disponibile in questa versione.',
  },
  tareas: {
    repoEjecutaResumen: 'Ciò che c’è nel repository viene eseguito così com’è',
  },
  app: {
    lema: 'Il suo stack locale, pronto per lavorare',
  },
  resumenGlobal: {
    cortoApagado: 'Tutto spento',
    cortoEncendidos: (n) => `${n} attivi`,
    cortoErrores: (n) => plural(n, 'con errore', 'con errori'),
    cortoCargando: 'Connessione…',
    cortoSinConexion: 'Offline',
    irAServicios: 'Apri Servizi',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: errore`,
    variosErrores: (n: number) => `${n} servizi con errori`,
    irAlServicio: 'Vai al servizio',
    problemasInicio: (n: number) => plural(n, 'problema in Home', 'problemi in Home'),
  },
  acciones: {
    aumentar: 'Aumenta',
    disminuir: 'Diminuisci',
    irA: (destino: string) => `Vai a ${destino}`,
    elegirOpcion: "Scelga un'opzione",
    ejemploPrefijo: 'Es.:',
    copiarCompleto: 'Copia il testo completo',
  },
  errores: {
    uacHuerfano:
      'Se compare una finestra di autorizzazione di Windows, può annullarla: non fa più nulla.',
    codigos: {
      'acme.fallo': 'Non è stato possibile completare la richiesta a Let’s Encrypt.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt non vede ancora il record TXT «_acme-challenge». Verifica di averlo creato nel DNS del tuo dominio e riprova tra qualche minuto.',
      'acme.pedido_caducado': 'La richiesta a Let’s Encrypt è scaduta. Ricomincia.',
      ...terminalRemotaIt.codigos,
      ...agendaIt.codigos,
      ...p7It.codigos,
      ...editoresIt.codigos,
      ...githubIt.codigos,
      ...p11dIt.codigos,
      ...r20It.codigos,
      ...r21It.codigos,
      ...piezasTerminalIt.codigos,
      ...instalacionesIt.codigos,
      ...exportarProyectoIt.codigos,
      ...p11cIt.codigos,
      'contenedores.compose_proyecto_ajeno':
        "Esistono già contenitori con il nome di questo progetto Compose avviati da un'altra cartella. Non viene toccato nulla, per non mescolare i progetti.",
      'contenedores.compose_proveedor':
        'Questo file Compose dichiara un provider: Compose eseguirebbe sul suo computer un programma della cartella del progetto. Non viene avviato né fermato.',
      'contenedores.no_detenido': 'Si può eliminare solo un contenitore fermo. Lo fermi prima.',
      'contenedores.imagen_en_uso': 'Un contenitore usa questa immagine: non può essere rimossa.',
      'contenedores.sin_archivo_compose':
        'Questo progetto non ha compose.yaml né docker-compose.yml nella sua cartella.',
      'contenedores.sin_compose':
        '{motor} non ha Compose disponibile. Installi il plugin Compose del motore (Docker Desktop lo include già).',
      'ia.uso_destino_existe':
        'Esiste già un file con questo nome (è stato aggiunto .csv). Scegli un altro nome per non sovrascriverlo.',
      'ia.uso_no_guardado':
        "Impossibile salvare la cronologia d'uso dell'IA. Controlli lo spazio su disco e i permessi della cartella dei dati.",
      'ia.uso_sin_confirmar':
        "Confermi prima di cancellare la cronologia d'uso dell'IA: non si può annullare.",
      'herramientas.juego_invalido': 'Dato non valido nel frammento: {campo}.',
      'herramientas.juego_sin_runtime': '{lenguaje} non è installato. Lo installi da Versioni.',
      'herramientas.juego_ocupado': 'C’è già un frammento in esecuzione.',
      'herramientas.juego_no_lanza':
        'Impossibile avviare l’interprete. Verifichi che la versione sia ancora installata.',
      'herramientas.voz_ruta_voz':
        "La cartella in cui è installata la voce contiene caratteri che il programma vocale non supporta (ad esempio lettere di un altro alfabeto). Sposta la cartella dei dati dell'applicazione in un percorso senza questi caratteri.",
      'herramientas.transcripcion_ruta_modelo':
        "La cartella in cui è installato il modello contiene caratteri che il programma di trascrizione non supporta (ad esempio lettere di un altro alfabeto). Sposta la cartella dei dati dell'applicazione in un percorso senza questi caratteri.",
      'herramientas.motor_sin_confirmar': 'Bisogna confermare il download prima di installare.',
      'herramientas.motor_desconocido': 'Questo pacchetto non è nel catalogo o non è installato.',
      'herramientas.motor_ocupado': 'C’è già un’installazione in corso. Attenda che finisca.',
      'herramientas.salida_invalida': 'Questo non si può salvare con quel tipo di file.',
      'herramientas.ocr_fallo': 'Impossibile leggere il testo dell’immagine.',
      'herramientas.ocr_ocupada': 'C’è già una lettura in corso. Attenda che finisca.',
      'herramientas.ocr_sin_motor':
        'La lettura delle immagini non è disponibile in questa finestra.',
      'herramientas.ocr_imagen_grande':
        'L’immagine è troppo grande per essere letta ({ancho}×{alto} px; massimo {maximo}).',
      'herramientas.ocr_idioma': 'Scelga da una a tre lingue tra quelle installate.',
      'herramientas.ocr_idioma_no_instalado':
        'La lingua «{idioma}» non è installata. La installi prima di leggere.',
      'herramientas.ocr_plazo': 'La lettura ha richiesto più di {segundos} s ed è stata annullata.',
      'herramientas.ocr_cancelada': 'Lettura annullata.',
      'herramientas.ocr_opciones': 'Le opzioni di lettura non sono valide.',
      'herramientas.voz_fallo': 'Impossibile convertire il testo in voce.',
      'herramientas.voz_ocupada': 'C’è già una conversione in corso. Attenda che finisca.',
      'herramientas.voz_sin_motor': 'Il programma vocale non è installato.',
      'herramientas.voz_no_instalada': 'Quella voce non è installata.',
      'herramientas.voz_texto_vacio': 'Scriva il testo che vuole ascoltare.',
      'herramientas.voz_texto_largo':
        'Il testo è troppo lungo per essere convertito in una volta (massimo {maximo} caratteri).',
      'herramientas.voz_plazo':
        'La conversione ha richiesto più di {segundos} s ed è stata annullata.',
      'herramientas.voz_cancelada': 'Conversione annullata.',
      'herramientas.transcripcion_fallo': 'Impossibile trascrivere l’audio.',
      'herramientas.transcripcion_ocupada':
        'C’è già una trascrizione in corso. Attenda che finisca.',
      'herramientas.transcripcion_sin_motor': 'Il programma di trascrizione non è installato.',
      'herramientas.transcripcion_sin_modelo': 'Il modello scelto non è installato.',
      'herramientas.transcripcion_formato':
        'Questo formato audio non può essere trascritto. Formati supportati: {formatos}.',
      'herramientas.transcripcion_archivo': 'Impossibile leggere quell’audio.',
      'herramientas.transcripcion_grande':
        'L’audio è troppo lungo o troppo pesante (massimo {maximo}).',
      'herramientas.transcripcion_vacia': 'L’audio è vuoto o non contiene voce.',
      'herramientas.transcripcion_plazo':
        'La trascrizione ha richiesto più di {segundos} s ed è stata annullata.',
      'herramientas.transcripcion_cancelada': 'Trascrizione annullata.',
      'grabacion.config_invalida': 'Le impostazioni della registrazione non sono valide.',
      'grabacion.sin_confirmar': 'Manca la conferma di ciò che verrà registrato.',
      'grabacion.ocupada': 'È già in corso una registrazione.',
      'grabacion.fuente_invalida':
        'Questo schermo o questa finestra non è più disponibile. Aggiorni l’elenco.',
      'grabacion.area_invalida': 'L’area scelta non è valida. La scelga di nuovo.',
      'grabacion.no_disponible': 'Non è possibile registrare lo schermo su questo computer.',
      'grabacion.permiso_denegado':
        'Il sistema non consente di registrare lo schermo. Conceda il permesso nelle impostazioni del sistema.',
      'grabacion.sin_grabacion': 'Non c’è nessuna registrazione da salvare.',
      'grabacion.trozo_invalido': 'Il registratore ha inviato dati non validi e si è fermato.',
      'grabacion.escritura_fallo':
        'Non è stato possibile scrivere la registrazione su disco. Controlli lo spazio libero.',
      'grabacion.destino_invalido': 'Non è possibile salvare in quella destinazione.',
      'grabacion.destino_existe': 'Esiste già un file con quel nome; non viene sovrascritto.',
      'herramientas.wsl_faltan_requisitos':
        'Nella distribuzione mancano dei programmi ({faltan}). Li installi con i comandi della guida (chiedono la sua password di Linux) e riprovi.',
      'herramientas.wsl_instalacion_fallo':
        'Il programma di installazione ufficiale non è terminato correttamente (codice {codigo}). Nessun suo file è stato modificato; controlli la connessione a internet e riprovi.',
      'herramientas.config_sin_confirmar':
        'Confermi la modifica prima di continuare: non è stato scritto nulla.',
      'herramientas.tema_invalido':
        'Il tema di Oh My Posh non è valido o è cambiato dopo il download. Scarichi di nuovo i temi.',
      'herramientas.path_respaldo_distinto':
        'La copia di sicurezza è cambiata da quando è stata mostrata, quindi non è stata applicata. Riaprila e controllala.',
      'herramientas.path_respaldo_ajeno':
        'Questa copia non è di questa sessione: non si applica con un clic. Aprila come proposta e salvala nel modo normale.',
      'herramientas.path_invalido':
        'La voce {entrada} del PATH non è valida ({razon}). Non è stato salvato nulla.',
      'herramientas.path_largo':
        'Il PATH risultante è lungo {longitud} caratteri e il massimo consentito è {maximo}. Rimuova delle voci e riprovi.',
      'herramientas.path_cambiado':
        'Il PATH è cambiato mentre lo modificava (un altro programma lo ha alterato). Lo ricarichi e ripeta la modifica.',
      'herramientas.path_sin_confirmar': 'Manca la conferma per modificare il PATH.',
      'herramientas.path_sin_respaldo':
        'Non c’è un backup da ripristinare, oppure non è stato possibile salvare il backup precedente. Non è cambiato nulla.',
      'herramientas.path_cancelado':
        'Il permesso di amministratore è stato annullato: il PATH di sistema non è cambiato.',
      'herramientas.path_no_guardado': 'Non è stato possibile salvare il PATH ({motivo}).',
      'herramientas.descomprimir_invalido':
        'Il file è danneggiato o non è un archivio compresso valido.',
      'herramientas.descomprimir_necesita_7zip':
        'Questo formato (.gz, .bz2 o .xz singoli, .cab, .iso…) non può essere aperto qui. ZIP, 7z, RAR, tar.gz, tar.bz2 e tar.xz sì.',
      'herramientas.descomprimir_formato':
        'Questo Windows non può aprire in sicurezza i file {formato}: il suo programma «tar» non li supporta o non è stato possibile leggerne il contenuto. Provi con un altro formato o aggiorni Windows.',
      'herramientas.descomprimir_sin_confirmar': 'Manca la conferma per estrarre.',
      'herramientas.descomprimir_peligroso':
        'L’archivio contiene percorsi pericolosi o è manomesso: non è stato estratto nulla ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'L’archivio è protetto da password e questo strumento non può aprirlo.',
      'herramientas.descomprimir_metodo':
        'L’archivio usa un metodo di compressione che questo strumento non supporta.',
      'herramientas.descomprimir_demasiado':
        'L’archivio supera un limite di sicurezza ({limite}, massimo {maximo}). Può aumentarlo in Avanzate se si fida del file.',
      'herramientas.descomprimir_pisa':
        'Alcuni file esistono già e verrebbero sovrascritti ({cantidad}): {lista}. Manca la conferma per sovrascrivere.',
      'herramientas.descomprimir_conflicto':
        'C’è un file dove andrebbe una cartella (o viceversa): {nombre}.',
      'herramientas.descomprimir_destino': 'La cartella di destinazione non è valida (è un file).',
      'herramientas.descomprimir_ocupado': 'È già in corso un’estrazione.',
      ...p11aIt.errores,
      ...p11eIt.errores,
      'chat.argumento_invalido': 'Argomento non valido: {campo}.',
      'chat.no_existe': 'Quella conversazione non esiste più.',
      'chat.no_guardado':
        'Impossibile salvare la cronologia della Chat. Verifichi lo spazio su disco e i permessi della cartella dei dati.',
      'chat.mensaje_vacio': 'Scriva un messaggio o alleghi un’immagine.',
      'chat.mensaje_largo': 'Il messaggio è troppo lungo (massimo {maximo} caratteri).',
      'chat.datos_sensibles':
        'Il messaggio sembra contenere chiavi o segreti ({cantidad}). Decida se rimuoverli prima di inviare.',
      'chat.nube_sin_aceptar': 'Prima di inviare, accetti l’avviso sul cloud per: {proveedores}.',
      'chat.sin_modelo':
        'Nessun modello locale disponibile. Ne installi uno in IA › Locale o scelga un provider cloud.',
      'chat.sin_vision':
        'Questo modello non supporta le immagini. Ne scelga uno con visione o rimuova le immagini.',
      'chat.imagen_invalida': 'L’immagine non è valida: usi PNG, JPEG o WebP fino a 5 MB.',
      'chat.imagen_grande': 'L’immagine ha troppi pixel: al massimo {megapixeles} megapixel.',
      'chat.demasiadas_imagenes': 'Sono ammesse fino a {maximo} immagini per messaggio.',
      'chat.reservado':
        "Questa informazione non è consentita: la tengo riservata per rispettare l'integrità del progetto. Le spiego volentieri come usare qualsiasi parte di WolfCore Dev.",
      'chat.nombre_archivo':
        'Il nome di un file non può essere usato su questo computer. Chieda al modello un nome più semplice.',
      'chat.fuera_de_normas':
        'Questa domanda è fuori dalle regole della Chat. Per aiuto con WolfCore Dev, chieda a Zen-Pas.',
      'chat.ocupado': 'Questa conversazione è già in attesa di una risposta.',
      'chat.demasiadas': 'Ci sono troppe risposte in corso. Attenda o ne interrompa una.',
      'chat.sin_respuesta':
        'Il modello non ha restituito alcuna risposta. Riprovi o scelga un altro modello.',
      'chat.combo_sin_opciones':
        'Nessun provider del combo è utilizzabile ora (manca la chiave o il modello).',
      'voz.sin_via': 'La dettatura vocale è disattivata. La attivi in IA › Voce.',
      'voz.audio_invalido': 'L’audio registrato non è valido. Riprovi.',
      'voz.audio_largo': 'L’audio dura più di {segundos} secondi.',
      'voz.sin_texto': 'Non si è capito nulla nell’audio.',
      'voz.formato_local':
        'La trascrizione locale non supporta questo formato audio: scelga un fornitore in IA › Voce.',
      'voz.nube_sin_aceptar': 'Accetti in IA › Voce che l’audio esca dal suo computer.',
      'voz.nube_sin_confirmar':
        'Confermi di aver capito che l’audio esce dal suo computer prima di salvare.',
      'voz.sin_modelo': 'Indichi il modello di trascrizione in IA › Voce.',
      'voz.proveedor_sin_audio': 'Quel fornitore non offre la trascrizione audio.',
      'voz.argumento_invalido': 'Valore non valido nelle impostazioni voce: {campo}.',
      'voz.ocupado': 'È già in corso la trascrizione di una dettatura: attenda che finisca.',
      'voz.proveedor_sin_voz': 'Quel fornitore non offre voci (sintesi vocale).',
      'voz.texto_invalido': 'Il testo da leggere ad alta voce non è valido.',
      'voz.lectura_sin_proveedor': 'Non è scelta nessuna voce di fornitore in IA › Voce.',
      'voz.lectura_nube_sin_aceptar': 'Accetti in IA › Voce che il testo esce dal suo computer.',
      'voz.lectura_nube_sin_confirmar':
        'Accetti prima l’avviso: il testo letto esce dal suo computer.',
      'telegram.archivo_grande': 'Il file di Telegram è troppo grande.',
      'telegram.pin_formato': 'Il PIN deve avere da 6 a 12 cifre.',
      'telegram.pin_incorrecto':
        'Il PIN non è corretto. Le restano {restantes} tentativi prima del blocco.',
      'telegram.pin_bloqueado':
        'Le azioni remote sono bloccate per PIN errati. Riprovi tra {minutos} minuti o reimposti il PIN.',
      'telegram.pin_existe':
        'Esiste già un PIN. Per cambiarlo usi «Cambia PIN» con quello attuale.',
      'telegram.sin_pin': 'Crei prima un PIN in Sicurezza (PIN).',
      'telegram.codigo_incorrecto': 'Il codice non è corretto. Le restano {restantes} tentativi.',
      'telegram.codigo_caducado':
        'Il codice è scaduto, è già stato usato o ha esaurito i tentativi. Ne chieda uno nuovo.',
      'telegram.codigo_limite':
        'Nell’ultima ora sono già stati chiesti 3 codici. Attenda {minutos} minuti.',
      'telegram.codigo_requerido': 'Scriva il codice inviato alla sua e-mail di recupero.',
      'telegram.sin_correo': 'Non c’è un’e-mail di recupero collegata.',
      'telegram.correo_envio': 'Impossibile inviare l’e-mail. Controlli il provider in Posta.',
      'telegram.seguridad_no_guardada':
        'Impossibile salvare il tentativo su disco: per sicurezza il PIN non è stato verificato. Controlli lo spazio e i permessi della cartella dei dati.',
      'telegram.autorizacion_requerida':
        'Per cambiare o rimuovere l’e-mail di recupero, scriva il PIN attuale o il codice inviato a quell’e-mail.',
      'chat.sin_confirmar': 'Confermi l’azione nella finestra prima di continuare.',
      'chat.documento_tipo':
        'Questo tipo di file non può essere allegato: usi PDF, DOCX, XLSX, testo o codice.',
      'chat.documento_grande': 'Il documento è troppo grande (fino a {maximo}).',
      'chat.documento_invalido': 'Il documento è danneggiato o non è del tipo indicato dal nome.',
      'chat.documento_peligroso':
        'Il documento sembra manomesso (una bomba ZIP o contenuto non consentito) e non è stato aperto.',
      'chat.documento_cifrado':
        'Il PDF è protetto da password: rimuova la protezione e lo alleghi di nuovo.',
      'chat.documento_complejo':
        'Il documento è troppo grande o complesso da leggere: provi con una parte.',
      'chat.documento_vacio':
        'Il documento non contiene testo leggibile. Se è una scansione, usi «Immagine in testo» in Strumenti.',
      'chat.documento_ocupado':
        'È in lettura un altro documento o è in corso una conversione: attenda un momento.',
      'chat.documento_caducado': 'Il documento non è più pronto: lo rimuova e lo alleghi di nuovo.',
      'chat.demasiados_documentos': 'Troppi documenti: fino a {maximo} per messaggio.',
      'chat.documentos_sin_confirmar':
        'Confermi prima che il contenuto dei documenti sarà inviato a {proveedores}.',
      'telegram.token_invalido':
        'Questo testo non sembra un token di Telegram. Deve essere simile a 123456789:AAH… (fornito da @BotFather).',
      'telegram.token_rechazado':
        'Telegram non accetta questo token. Verifichi di averlo copiato per intero o ne chieda uno nuovo a @BotFather.',
      'telegram.sin_chat': 'Collega prima una chat: invia /start al bot e approvala qui.',
      'telegram.sin_token': 'Salvi prima il token del bot.',
      'telegram.sin_red':
        'Impossibile connettersi a Telegram. Controlli la connessione a internet.',
      'telegram.plazo': 'Telegram non ha risposto in tempo. Riprovi.',
      'telegram.respuesta_rara': 'Telegram ha risposto qualcosa di inatteso (codice {estado}).',
      'telegram.limite': 'Telegram chiede di attendere {segundos} secondi prima di continuare.',
      'telegram.conflicto':
        'Un altro programma sta leggendo i messaggi di questo bot (o c’è un webhook attivo). Usi un bot solo per WolfCore Dev.',
      'telegram.sin_confirmar': 'Confermi l’azione nella finestra prima di continuare.',
      'telegram.chat_no_pendiente':
        'Quella chat non è più nell’elenco in attesa. Chieda di inviare di nuovo /start al bot.',
      'telegram.ya_vinculado':
        'Una chat è già collegata. La scolleghi prima di approvarne un’altra.',
      'telegram.argumento_invalido': 'Argomento non valido: {campo}.',
      'wsl.sin_confirmar': 'Confermi l’azione nella finestra prima di continuare.',
      'wsl.virtualizacion_apagada':
        'La virtualizzazione è disattivata nel firmware (BIOS/UEFI) di questo computer. La attivi lì e riprovi.',
      'wsl.ocupado': 'È già in corso un’installazione di WSL.',
      'wsl.reinicio_fallo':
        'Non è stato possibile programmare né annullare il riavvio. Se non ne era stato programmato nessuno, non c’è nulla da annullare.',
      'edicion.sin_confirmar': 'Confermi l’azione nella finestra prima di continuare.',
      'edicion.sin_entender': 'Selezioni la casella che conferma che Windows resterà non attivato.',
      'edicion.no_es_home':
        'Questo Windows non risulta più un’edizione Home, quindi non è stato modificato nulla.',
      'edicion.no_leida':
        'Non è stato possibile leggere l’edizione di Windows, quindi non è stato modificato nulla.',
      'edicion.ocupado': 'È già in corso un’azione sull’edizione.',
      'red.red_cambio':
        'La rete è cambiata durante la ricerca, quindi è stata interrotta. Cerchi di nuovo.',
      'proyectos.paso_generar_no_omitible':
        'I passaggi che creano il progetto con il comando ufficiale non possono essere saltati.',
      'proyectos.sin_venv':
        'Manca l’ambiente virtuale .venv: esegua prima «Crea l’ambiente virtuale».',
      'ia.reglas_bloque_alterado':
        'Il blocco di WolfCore Dev (tra i suoi segnaposto) non si può cambiare, togliere né aggiungere da qui: modifica solo ciò che sta fuori.',
      'ia.reglas_secreto':
        'Il nuovo testo sembra contenere una chiave o un segreto: non viene salvato. Questi file di solito finiscono nel repository.',
      'ia.plantillas_grande':
        'Il file supera {maximo} KB: non sembra un file di modelli e non è stato importato nulla.',
      'ia.plantillas_clave':
        'Il file contiene un campo di chiave («{campo}»): per sicurezza non è stato importato nulla. I modelli non contengono mai chiavi.',
      'ia.plantillas_url':
        "L'indirizzo di «{nombre}» non è un http(s) sicuro o non è quello ufficiale del suo tipo: non è stato importato nulla.",
      'ia.plantillas_nombre_repetido':
        'Il nome «{nombre}» compare due volte: cambialo per importare.',
      'ia.plantillas_nombre_existe':
        'Esiste già un fornitore chiamato «{nombre}»: dagli un altro nome per importarlo.',
      'ia.plantillas_invalidas':
        'Il file di modelli non è valido o contiene ciò che non dovrebbe (una chiave, un indirizzo non sicuro o campi in più): non è stato importato nulla.',
      'ia.plantillas_sin_confirmar': 'Conferma di voler importare i modelli di provider.',
      'conversor.rango_invalido':
        'Le pagine indicate non sono valide: usa numeri presenti nel documento, ad esempio 1-3, 5.',
      'conversor.pocos_pdf': 'Servono da 2 a 50 PDF da unire.',
      'herramientas.fuente_no_es_tuya':
        'Questo carattere non è installato per il tuo utente: si possono rimuovere solo quelli utente.',
      'plantillas.sin_archivos':
        'La cartella non ha file da salvare: tutto è stato escluso (per esempio .env, vendor o node_modules).',
      'herramientas.politica_directiva':
        'Un criterio della sua organizzazione imposta i criteri di esecuzione di PowerShell: non si possono cambiare da qui.',
      'herramientas.fuente_fallo':
        'Impossibile installare il font. Verifichi la connessione a Internet e riprovi.',
      'doctor.puerto_huerfano':
        'La porta {puerto} di {servicio} è occupata da un processo di WolfCore Dev rimasto aperto ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} è già aperto fuori da WolfCore Dev ({programa}). Può usarlo così com’è oppure chiuderlo perché lo gestisca WolfCore Dev.',
      'respaldo_nube.carpeta_invalida':
        "Impossibile usare questa cartella: scelga una cartella normale esistente (non un collegamento, né la radice di un'unità, né la cartella dei dati di WolfCore Dev).",
      'respaldo_nube.no_escribe':
        'Impossibile scrivere nella cartella scelta. Verifichi che esista e di avere il permesso di scrittura.',
      'respaldo_nube.verificacion':
        'Il backup non ha superato la verifica e quindi non è stato salvato. Nessuna copia precedente è stata eliminata.',
      'respaldo_nube.archivo_invalido': 'Questo file non è un backup di WolfCore Dev.',
      'copias.sin_destino': 'Scegli dove salvare i backup.',
      'copias.en_curso': 'C’è già un backup in corso. Attendi che finisca.',
      'copias.fallo': 'Non è stato possibile fare il backup.',
      'copias.nada_que_copiar': 'Con ciò che hai scelto non c’è nulla da salvare.',
      'copias.nada_que_restaurar': 'Scegli cosa ripristinare.',
      'copias.proyecto_sin_carpeta': 'La cartella del progetto non esiste.',
      'copias.demasiado_grande': 'Il backup sarebbe troppo grande (fino a {maximo} GB).',
      'copias.no_escribe':
        'Impossibile scrivere nella cartella dei backup. Verifica che esista e che tu abbia i permessi di scrittura.',
      'copias.verificacion': 'Il backup non ha superato la verifica e non è stato salvato.',
      'copias.no_encontrada': 'Quel backup non è più nella destinazione.',
      'copias.copia_danada':
        'Il backup è danneggiato o è stato modificato: non è stato ripristinato nulla.',
      'copias.contrasena_requerida': 'Scrivi la password dei backup.',
      'copias.contrasena_incorrecta': 'La password non è corretta: non è stato ripristinato nulla.',
      'copias.contrasena_debil': 'La password deve avere almeno {minimo} caratteri.',
      'copias.clave_ilegible':
        'Impossibile leggere una chiave salvata dei backup: scrivila di nuovo.',
      'copias.sin_cifrado_sistema':
        'Questo computer non può salvare chiavi cifrate (la cifratura di sistema non è disponibile).',
      'copias.confirmacion': 'Conferma il ripristino per continuare.',
      'copias.no_preparada': 'Apri di nuovo il backup per ripristinarlo.',
      'copias.sin_carpeta': 'Scegli la cartella di ripristino.',
      'copias.destino_existe':
        'Nella destinazione esiste già una cartella o un file con quel nome: non è stato scritto nulla.',
      'copias.instancia_apagada':
        'Avvia l’istanza {instancia} di WolfCore Dev per usare il suo database.',
      'copias.instancia_incompatible':
        'Il database usa un motore diverso dall’istanza {instancia}.',
      'copias.s3_invalido': 'Il campo «{campo}» dello storage S3 non è valido.',
      'copias.s3_sin_https':
        'L’endpoint S3 deve usare HTTPS (solo 127.0.0.1 o [::1] possono farne a meno).',
      'copias.s3_sin_claves': 'Manca la chiave di accesso o la chiave segreta di S3.',
      'copias.s3_credenciales': 'Lo storage ha rifiutato le chiavi di accesso.',
      'copias.s3_no_existe': 'Il bucket non esiste in quello storage.',
      'copias.s3_red': 'Impossibile connettersi allo storage S3. Verifica l’endpoint e la rete.',
      'copias.s3_respuesta': 'Lo storage S3 ha risposto con un errore ({estado}).',
      'copias.sin_cifrar':
        'Questo backup non è cifrato mentre i backup lo sono: la sua origine non si può verificare.',
      'copias.nombre_no_coincide':
        'Il backup non corrisponde al suo nome (data, computer o tipo diversi): non è stato ripristinato nulla.',
      'wsl.no_disponible': 'WSL non è disponibile su questo computer.',
      'wsl.distro_invalida': 'Questa distribuzione non esiste o non può essere aperta.',
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh non è installato: lo installi prima.',
      'herramientas.ohmyposh_alterado':
        'Il programma Oh My Posh è cambiato dopo l’installazione, quindi il suo profilo non viene scritto. Lo reinstalli.',
      'herramientas.mejora_sin_gpu':
        'Non è stata trovata una GPU compatibile con Vulkan: viene usato il metodo classico, che non è IA.',
      'herramientas.redimension_medida': 'La misura per il ridimensionamento non è valida.',
      'herramientas.redimension_salida':
        'Il risultato ({ancho}×{alto} px) supererebbe il limite di sicurezza ({maximo}).',
      'herramientas.svg_invalido': 'L’SVG contiene elementi che non possono essere salvati.',
      'herramientas.mejora_entrada_grande':
        'L’immagine ({ancho}×{alto} px) è troppo grande per essere migliorata con quel fattore: il risultato supererebbe {maximo}.',
      'herramientas.mejora_no_instalada': 'Il programma di miglioramento con IA non è installato.',
      'herramientas.mejora_fallo':
        'Il programma di miglioramento non è riuscito a elaborare l’immagine.',
      'herramientas.mejora_plazo':
        'Il miglioramento ha richiesto più di {segundos} s ed è stato annullato.',
      'herramientas.mejora_cancelada': 'Miglioramento annullato.',
      'herramientas.mejora_ocupada': 'Un miglioramento è già in corso: attenda che termini.',
      'bd.diagrama_invalido':
        'Non è stato possibile salvare il diagramma: il contenuto non è valido.',
      'ia.combo_cambio':
        "Il .env è cambiato dopo l'anteprima: la riveda prima di applicare il combo.",
      'ia.combo_quita_clave':
        'Il blocco di IA del .env contiene una chiave salvata: applicare il combo la rimuoverebbe. Confermi a parte di volerla rimuovere.',
      'ia.reglas_sin_confirmar': 'Confermi di voler scrivere le regole nel file del progetto.',
      'ia.reglas_cambio': "Il file è cambiato dopo l'anteprima: la riveda prima di scrivere.",
      'ia.reglas_marcas_rotas':
        'I segnali di WolfCore Dev nel file sono incompleti o ripetuti: li corregga a mano; non è stato modificato nulla.',
      'ia.reglas_demasiado_grande':
        'Il file è troppo grande (oltre 1 MiB): non è stato modificato.',
      'ia.combo_invalido':
        'Il combo non è valido: controlli nome, provider, modello, agente e riserve.',
      'ia.combo_no_existe': 'Il combo non esiste più.',
      'lobo.pregunta_invalida': 'Scriva una domanda di al massimo 800 caratteri.',
      'lobo.datos_sensibles':
        'La domanda sembra contenere una chiave o un segreto: non è stato inviato nulla.',
      'lobo.nube_sin_confirmar':
        'Per usare un provider cloud, accetti prima l’avviso: la domanda esce da questo computer.',
      'lobo.sin_modelo_local':
        'Nessun modello Ollama locale disponibile: avvii Ollama e installi un modello, oppure scelga un provider cloud.',
      'lobo.sin_respuesta': 'L’assistente non ha restituito alcuna risposta. Riprovi.',
      'lobo.demasiadas': 'Zen-Pas ha già domande in corso: attenda che terminino o le annulli.',
      'lobo.argumento_invalido': 'Valore non valido ({campo}).',
      'ia.combo_sin_confirmar': 'Confermi di voler applicare il combo al file .env del progetto.',
      'ia.combo_datos_sensibles':
        'Il testo sembra contenere una chiave o un segreto: non è stato inviato nulla al provider.',
      'actualizador.sin_clave':
        'Gli aggiornamenti sono disattivati: questa versione non ha una chiave di pubblicazione configurata.',
      'actualizador.firma_invalida':
        "Non è stato possibile verificare la firma della nuova versione (manca, non corrisponde o è di un'altra chiave): non è stato scaricato né installato nulla.",
      'actualizador.url_no_permitida':
        'La nuova versione punta a un download fuori da GitHub: è stata rifiutata e non è stato installato nulla.',
      'doctor.copia_aislada_antigua':
        'Esiste una copia isolata dei dati di WolfCore Dev (di quando è stato eseguito in un pacchetto MSIX): non è la cartella reale e può contenere dati vecchi. La controlli e la elimini a mano se non le serve.',
      'asistentes.cli_inactiva':
        'Per collegare {asistente} serve il comando wolf: lo aggiunga al PATH da Impostazioni e riprovi.',
      'cli.mcp_apagado':
        'Il server MCP di WolfCore Dev è spento. Lo attivi in Impostazioni › Server MCP e riprovi.',
      'actualizador.sin_actualizacion':
        'Nessun aggiornamento è pronto per questa azione. Cerchi di nuovo gli aggiornamenti.',
      'actualizador.version_invalida': 'La versione indicata non è valida.',
      'actualizador.integridad':
        "Il download non corrisponde all'impronta pubblicata (sha512): è stato scartato e non è stato installato nulla.",
      'actualizador.sin_red':
        "Impossibile connettersi a GitHub per cercare o scaricare l'aggiornamento. Controlli la connessione.",
      'actualizador.respaldo':
        'Non è stato possibile fare il backup preliminare, quindi non è stato installato nulla. Liberi spazio e riprovi.',
      'actualizador.fallo': "Non è stato possibile completare l'aggiornamento. Riprovi più tardi.",
      'doctor.entorno_virtualizado':
        "WolfCore Dev è in esecuzione all'interno di una copia isolata (pacchetto MSIX), ad esempio avviato dal terminale di un'altra app: i dati vengono salvati in una copia isolata e non nella cartella reale. Lo chiuda e lo apra dal menu Start.",
      'php.parche_rama_en_cambio':
        'PHP {rama} sta cambiando versione in questo momento. Attenda la fine e riprovi.',
      'php.parche_procesos_ilegibles':
        'Impossibile verificare se ci sono processi PHP in esecuzione; non è stato modificato nulla.',
      'php.parche_espacio_ilegible':
        'Impossibile verificare lo spazio libero sul disco; l’aggiornamento non è stato preparato.',
      'php.parche_destino_invalido':
        'La cartella dell’aggiornamento di PHP non è valida; non è stato installato nulla.',
      'php.parche_sin_novedad': 'PHP {rama} è già all’ultima patch disponibile.',
      'php.parche_no_arranca':
        'La nuova patch di PHP {rama} non si avvia con il suo php.ini; è stata scartata e tutto resta come prima.',
      'php.parche_sin_espacio':
        'Non c’è abbastanza spazio libero per preparare l’aggiornamento di PHP: servono ≈{necesarios} MB e ne restano {libres} MB.',
      'php.parche_sin_confirmar':
        'Manca la conferma del cambio di PHP; non è stato modificato nulla.',
      'php.parche_no_preparado':
        'Non c’è ancora una patch preparata per PHP {rama}. La prepari prima.',
      'php.parche_sin_anterior': 'PHP {rama} non ha una versione precedente salvata a cui tornare.',
      'php.parche_en_uso':
        'Ci sono ancora processi PHP {rama} in esecuzione (ad esempio di un progetto). Li chiuda e riprovi; non è stato modificato nulla.',
      'php.parche_revertido':
        'Non è stato possibile completare il cambio di PHP {rama}; tutto è stato annullato e la versione precedente continua a funzionare.',
      'php.parche_no_revertido':
        'Il cambio di PHP {rama} non è stato completato né annullato del tutto. Controlli Servizi e i registri di PHP.',
      'bd.vector_sin_bases': 'Scelga almeno un database.',
      'bd.vector_demasiadas': 'Troppi database in una sola operazione.',
      'bd.vector_ocupado': 'È già in corso un’altra operazione di pgvector. Attenda che termini.',
      'bd.vector_confirmacion': "Confermi l'operazione per continuare.",
      'bd.vector_no_instalado': 'pgvector non è installato: usi «Installa pgvector» in Database.',
      'asistentes.no_existe': 'Questo assistente non è supportato.',
      'asistentes.no_instalado': '{asistente} non è installato.',
      'asistentes.no_compatible': '{asistente} non può ancora essere collegato.',
      'asistentes.enlace_rechazado':
        '{archivo} è un collegamento (simbolico o giunzione): non è stato modificato.',
      'asistentes.vista_desfasada':
        'Il file è cambiato dopo l’anteprima. Riveda di nuovo l’anteprima.',
      'asistentes.sin_carpeta': 'La cartella di configurazione di {asistente} non esiste.',
      'asistentes.entrada_no_editable':
        'La voce wolfcore di {archivo} ha un formato che non si può modificare senza rischi; la modifichi a mano.',
      'discos.sin_lectura': 'Non è stato possibile leggere lo stato di salute dei dischi. Riprovi.',
      'discos.sin_eventos': 'Non è stato possibile leggere gli eventi del disco.',
      'discos.admin_cancelado':
        'Il permesso di amministratore è stato annullato: non è stato letto nulla.',
      'discos.admin_tiempo':
        'Nessuna risposta all’autorizzazione di amministratore in tempo: non è stato letto nulla.',
      'discos.admin_fallo':
        'Non è stato possibile leggere lo stato di salute dei dischi con permessi di amministratore.',
      'doctor.disco_atencion': 'Il disco {modelo} richiede attenzione.',
      'doctor.disco_critico':
        'Il disco {modelo} è in stato critico: faccia una copia di sicurezza il prima possibile.',
      'servicios.no_encendio':
        '{nombre} non è riuscito ad avviarsi. Controlli Servizi e i relativi log.',
      'tuneles.binario_alterado':
        'Il file di {nombre} installato non è più quello verificato durante l’installazione, quindi non verrà usato. Lo reinstalli da Servizi.',
      'tuneles.sitio_no_confiable': p12It.codigos['tuneles.sitio_no_confiable'],
      'clientehttp.peticion_invalida': 'Dati non validi nella richiesta: {campo}.',
      'clientehttp.variable_sin_definir':
        "La variabile «{nombre}» non è definita nell'ambiente attivo.",
      'clientehttp.secreto_faltante':
        "Manca un valore segreto memorizzato: lo digiti di nuovo e salvi la richiesta o l'ambiente.",
      'clientehttp.secreto_no_guardado':
        'Non è stato possibile memorizzare un valore segreto: non può contenere a capo né superare 16 KB, e la cifratura del sistema deve essere disponibile.',
      'clientehttp.url_invalida': "L'URL non è valido.",
      'clientehttp.url_con_credenciales':
        "L'URL non può contenere utente o password: usi la scheda di autenticazione.",
      'clientehttp.protocolo': 'Sono accettati solo URL http:// e https://.',
      'clientehttp.cabecera_invalida': "L'intestazione «{nombre}» non è valida.",
      'clientehttp.cuerpo_grande': 'Il corpo della richiesta supera 1 MB.',
      'clientehttp.plazo': 'La richiesta ha superato il timeout di {segundos} s.',
      'clientehttp.cancelado': 'Richiesta annullata.',
      'clientehttp.sin_conexion':
        "Impossibile connettersi ({motivo}). Controlli l'indirizzo, la porta e che il server sia in esecuzione.",
      'clientehttp.certificado':
        'Non è stato possibile verificare il certificato del server ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Più di {max} reindirizzamenti consecutivi.',
      'clientehttp.curl_invalido': 'Il testo non è un comando curl valido.',
      'clientehttp.curl_grande': 'Il testo curl è troppo grande (64 KB al massimo).',
      'clientehttp.no_existe': "L'elemento non esiste più.",
      'clientehttp.limite': 'È stato raggiunto il limite di elementi memorizzati.',
      'ejemplohttp.no_arranca': 'Non è stato possibile avviare il server di esempio.',
      'laboratoriogit.sin_git': 'Git non è installato su questo computer.',
      'laboratoriogit.orden_invalida': "Quel comando non è nell'elenco del laboratorio.",
      'laboratoriogit.nombre_invalido':
        'Il nome può contenere solo lettere, numeri, trattini e trattini bassi (fino a 30 caratteri).',
      'laboratoriogit.mensaje_invalido':
        'Il messaggio deve essere di una sola riga, di massimo 200 caratteri, e non iniziare con «-».',
      'laboratoriogit.archivo_invalido': 'Quel file non è uno dei file di pratica.',
      'laboratoriogit.contenido_invalido':
        'Il contenuto deve essere testo di massimo 2000 caratteri.',
      'laboratoriogit.ruta_insegura':
        'La cartella del laboratorio non è quella prevista, quindi non viene toccata.',
      'laboratoriogit.fallo_sistema':
        'Il sistema non ha consentito di preparare o usare la cartella del laboratorio. Provi «Reimposta laboratorio».',
      'buscar.ruta_vetada': 'Quella cartella contiene dati di WolfCore Dev: non viene cercata.',
      'buscar.resultado_caducado': 'Quel risultato non è più disponibile: cerchi di nuovo.',
      'buscar.resultado_invalido': 'Quel risultato non può essere aperto.',
      'diff.raiz_invalida': 'Scelga due cartelle esistenti che non siano collegamenti.',
      'diff.ruta_vetada': 'Quella cartella contiene dati di WolfCore Dev: non viene confrontata.',
      'diff.cancelado': 'Confronto annullato.',
      'diff.plazo': 'Il confronto ha richiesto più di {segundos} s ed è stato annullato.',
      'diff.memoria': 'Il confronto richiede troppa memoria (oltre {maximo}) ed è stato annullato.',
      'diff.ocupado': 'Un confronto è già in corso: lo annulli o attenda.',
      'diff.caducado': 'Quel confronto non è più disponibile: confronti di nuovo.',
      'diff.archivo_invalido':
        'Quel file non può più essere confrontato: è cambiato o è scomparso.',
      'diff.fallo': 'Il confronto non è riuscito.',
      'red.sin_confirmar': 'Confermi l’azione nella finestra prima di continuare.',
      'red.rango_no_permitido':
        'Si esplorano solo reti private (10.x, da 172.16 a 172.31 e 192.168.x), fino a 254 dispositivi.',
      'red.sin_adaptador': 'Non c’è una rete attiva da esplorare.',
      'red.red_publica': 'Nelle reti pubbliche non si esplorano altri dispositivi.',
      'red.perfil_desconocido':
        'Non è stato possibile verificare se la rete è privata o pubblica, quindi non si esplorano altri dispositivi.',
      'red.ocupado': 'È già in corso un’altra operazione di La mia rete: attenda che termini.',
      'red.equipo_no_valido': 'Sono accettati solo indirizzi IPv4 privati della rete locale.',
      'red.equipo_desconocido': 'Quel dispositivo non è nell’elenco: legga di nuovo la rete.',
      'red.mac_invalida': 'L’indirizzo MAC non è valido.',
      'red.alias_invalido': 'Questo nome del dispositivo non è valido.',
      'red.conocidos_llenos': 'Ci sono troppi dispositivi salvati.',
      'red.recurso_no_valido': 'Quella risorsa non è nell’elenco del dispositivo.',
      'red.carpeta_no_valida': 'Quella cartella condivisa non può essere rimossa da qui.',
      'red.lectura_fallo': 'Non è stato possibile leggere la rete di questo computer.',
      'red.quitar_fallo': 'Non è stato possibile interrompere la condivisione della cartella.',
      'red.velocidad_fallo':
        'Non è stato possibile misurare la velocità: controlli la connessione.',
      'red.ip_publica_fallo':
        'Non è stato possibile consultare l’IP pubblico: controlli la connessione.',
      'compartir.confirmacion_requerida':
        'La condivisione su internet deve essere confermata nella finestra di WolfCore Dev.',
      'compartir.topes_invalidos':
        'I limiti non sono validi: quello per file va da 1 a 4096 MB, quello totale da 1 a 16384 MB e quello per file non può superare il totale.',
      'compartir.ftp_sin_red':
        'Questo computer non è collegato a una rete locale: non c’è nessuno con cui condividere via FTP.',
      'compartir.ftp_sin_puerto':
        'Non c’è una porta libera per l’FTP di Condividi (2122–2141): chiuda il programma che le usa.',
      'contenedores.sin_maquina': 'Podman non ha una macchina: la crei prima in Container.',
      'contenedores.maquina_existe': 'Podman ha già una macchina: non ne viene creata un’altra.',
      'contenedores.maquina_ocupada': 'È già in corso un’operazione sulla macchina di Podman.',
      'contenedores.maquina_fallo':
        'Podman non è riuscito a completare l’operazione sulla macchina (codice {codigo}). Controlli i messaggi di Podman mostrati.',
      'contenedores.maquina_plazo':
        'L’operazione sulla macchina di Podman è durata troppo ed è stata interrotta.',
      'contenedores.maquina_cancelada': 'Operazione sulla macchina di Podman annullata.',
      'compartir.ftp_subir_archivo':
        'Per consentire il caricamento, condivida una cartella (non un file).',
      'compartir.destino_sitio':
        'La cartella di un sito o progetto (né nulla al suo interno) non può ricevere file: ne scelga un’altra.',
      'ia.ollama_ajeno':
        'Avvii l’Ollama di WolfCore Dev per scaricare o eliminare modelli: questo Ollama è gestito da un altro programma.',
      'compartir.ocupado': 'Qualcosa è già condiviso: interrompa prima la condivisione.',
      'compartir.ruta_invalida': 'Scelga una cartella o un file esistente.',
      'compartir.duracion_invalida': 'Scelga 15 minuti, 1 ora, 24 ore o 7 giorni.',
      'compartir.proveedor_invalido': 'Quel tunnel non è supportato: usi Cloudflare o ngrok.',
      'compartir.raiz_unidad':
        "La radice di un'unità non viene condivisa. Scelga una cartella al suo interno.",
      'compartir.carpeta_usuario':
        "L'intera cartella personale (o una che la contenga) non viene condivisa. Scelga una sottocartella.",
      'compartir.carpeta_datos': 'La cartella dei dati di WolfCore Dev non viene condivisa.',
      'compartir.sitio_datos_reales':
        'Un sito con dati reali (o qualsiasi cosa al suo interno) non viene condiviso.',
      'compartir.carpeta_secretos':
        'Quella cartella contiene chiavi (.ssh, .aws, .git…) e non viene condivisa.',
      'compartir.carpeta_sistema': 'Le cartelle di sistema non vengono condivise.',
      'compartir.archivo_sensible':
        'Quel file sembra contenere un segreto o dati reali e non viene condiviso.',
      'compartir.carpeta_perfil':
        "I dati dei programmi dell'utente (AppData, .claude, .config…) non vengono condivisi.",
      'compartir.archivo_grande':
        'Quel file è troppo grande per essere controllato e non è un file multimediale né un pacchetto: non viene condiviso.',
      'compartir.tunel_sin_url':
        'Il tunnel non ha fornito il suo indirizzo entro {segundos} s. Riprovi.',
      'compartir.tunel_cerrado': 'Il tunnel si è chiuso prima di finire di aprirsi.',
      'compartir.fallo': 'Impossibile condividere.',
      'inspector.puerto_invalido':
        'Scegli una porta tra {min} e 65535, oppure lascia vuoto per usarne una libera.',
      'inspector.puerto_ocupado':
        'La porta {puerto} è già in uso. Scegline un’altra o lascia vuoto per usarne una libera.',
      'inspector.inactivo': 'L’ispettore non è in ascolto. Premi prima «Avvia».',
      'inspector.peticion_no_existe':
        'Quella richiesta non c’è più: è stata cancellata o rimossa dal limite di memoria.',
      'inspector.respuesta_invalida':
        'La risposta non è valida ({campo}). Controlla il codice (200-599), le intestazioni e il corpo (fino a 64 KB).',
      'inspector.metodo_no_reenviable': 'Il metodo {metodo} non può essere reinviato.',
      'inspector.cuerpo_no_reenviable':
        'Il corpo è troncato o binario: non può essere reinviato così com’è.',
      'inspector.confirmacion_requerida':
        'Esporre l’ispettore su internet va confermato nella finestra. Non è stato aperto nulla.',
      'inspector.secreto_invalido': 'Incolla il segreto del webhook (da 1 a 1024 caratteri).',
      'inspector.fallo': 'Impossibile completare l’azione dell’ispettore.',
      'disco.raiz_invalida': "Scelga una cartella o un'unità esistente e leggibile.",
      'disco.cancelado': 'Analisi annullata.',
      'info.ruta_invalida': 'Il percorso non è valido: deve essere assoluto e locale.',
      'info.no_existe': 'Il file o la cartella non esiste.',
      'info.sin_ruta':
        'Questo elemento non è un file del disco (ad esempio un allegato o qualcosa dentro uno zip): lo salvi prima in una cartella.',
      'info.enlace': 'È un collegamento: scelga il file o la cartella di destinazione.',
      'info.hash_grande': 'Il file supera {maximo} MB: gli hash non vengono calcolati.',
      'disco.plazo': "L'analisi ha richiesto più di {minutos} min ed è stata annullata.",
      'disco.memoria': "L'analisi richiede troppa memoria (oltre {maximo}).",
      'disco.ocupado': "Un'analisi è già in corso: la annulli o attenda.",
      'disco.caducado': "Quell'analisi non è più disponibile: analizzi di nuovo.",
      'disco.entrada_invalida': 'Quella cartella non esiste più o è cambiata: analizzi di nuovo.',
      'disco.fallo': "L'analisi non è riuscita.",
      'reverb.no_laravel': 'Reverb è disponibile solo nei progetti Laravel.',
      'reverb.no_confiado': p12It.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'Manca il pacchetto laravel/reverb: lo installi con composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Confermi di voler attivare Reverb.',
      'reverb.sin_activar': 'Attivi prima Reverb nel progetto.',
      'env.meilisearch_no_disponible': 'Meilisearch non è installato: lo installi in Servizi.',
      'env.redis_no_disponible': 'Redis non è installato: lo installi in Servizi.',
      'bd.lentas_confirmar':
        "Modificare la registrazione delle query lente riguarda l'intero server: va confermato. Non è stato modificato nulla.",
      'bd.lentas_umbral_invalido': 'Il tempo deve essere compreso tra 0,1 e 60 secondi.',
      'bd.lentas_motor_no_soportado':
        'Le query lente si possono modificare solo su MySQL, MariaDB e PostgreSQL gestiti da WolfCore Dev.',
      'bd.lentas_literal_no_permitido':
        "L'SQL non viene mostrato con i suoi valori: il database contiene dati reali oppure la query non può essere attribuita a un database noto.",
      'bd.lentas_entrada_no_existe': 'Quella query non è più nel log. La legga di nuovo.',
      'bd.lentas_fallo':
        'Non è stato possibile leggere o modificare il log delle query lente. Controlli che il server sia in esecuzione.',
      'bd.registro_confirmar':
        'Il registro delle query riguarda tutto il server: va confermato. Non è stato cambiato nulla.',
      'bd.registro_motor_no_soportado':
        'Il registro delle query è per MySQL, MariaDB e PostgreSQL.',
      'bd.registro_no_gestionada':
        'Si può usare solo su un server gestito da WolfCore Dev: su uno esterno cambierebbe la configurazione di un altro programma.',
      'bd.registro_minutos_invalidos':
        'Lo spegnimento automatico deve essere tra {min} e {max} minuti.',
      'bd.registro_fallo':
        'Impossibile leggere o cambiare il registro delle query. Controlla che il server sia acceso.',
      'bd.explorador_motor_no_soportado':
        "L'esploratore di dati è per MySQL, MariaDB e PostgreSQL.",
      'bd.explorador_base_no_existe': 'Il database non esiste su quel server.',
      'bd.explorador_tabla_no_valida': 'Scegli una tabella da esplorare.',
      'bd.explorador_tabla_no_existe': 'La tabella non esiste in quel database.',
      'bd.explorador_filtro_no_valido': "Il filtro o l'ordinamento non è valido.",
      'bd.explorador_sql_vacio': 'Scrivi una query.',
      'bd.explorador_una_sentencia': 'Esegui una sola istruzione per ogni scrittura.',
      'bd.explorador_solo_lectura':
        'In modalità lettura sono consentite solo query (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE o VALUES). Usa la modalità scrittura per modificare i dati.',
      'bd.lector_no_disponible':
        'Impossibile aprire la modalità lettura: l’utente di sola lettura non è disponibile.',
      'bd.pgadmin_no_disponible': 'Impossibile aprire pgAdmin da qui.',
      'bd.pgadmin_no_reparado': 'Impossibile riparare pgAdmin. Se è aperto, chiudilo e riprova.',
      'bd.pgadmin_clave_perdida':
        'La password di pgAdmin è andata persa. Usa «Reimposta pgAdmin» per ricominciare.',
      'bd.pgadmin_restablecer_innecesario':
        'pgAdmin può essere reimpostato solo quando la password è stata persa.',
      'herramienta.dbeaver_no_disponible': 'DBeaver non può essere aperto da qui.',
      'bd.esquema_base_no_existe': 'Il database non esiste su quel server.',
      'bd.esquema_motor_no_soportado':
        'Il visualizzatore dello schema è per MySQL, MariaDB e PostgreSQL.',
      'bd.esquema_lectura_fallo':
        'Non è stato possibile leggere lo schema del database. Controlli che il server sia in esecuzione.',
      'captura.atajo_invalido':
        'Quella scorciatoia non è valida: usi Ctrl, Alt, Maiusc o Super con una lettera, un numero o un tasto F.',
      'captura.atajo_no_permitido':
        'Quella scorciatoia non è consentita: usi Ctrl o Super con un altro modificatore (Ctrl+Alt senza Maiusc è AltGr e impedisce di scrivere @) ed eviti scorciatoie comuni come Ctrl+C o Alt+F4.',
      'captura.atajo_ocupado': 'La scorciatoia {atajo} è già usata da un altro programma.',
      'captura.no_disponible': "L'acquisizione dello schermo non è disponibile su questo computer.",
      'captura.permiso_denegado': "Manca l'autorizzazione per la registrazione dello schermo.",
      'captura.sin_imagen': "Non c'è nessuna immagine da acquisire.",
      'captura.imagen_invalida': "L'immagine acquisita non è valida.",
      'disco.sin_confirmar': 'Confermi la pulizia nella finestra di dialogo prima di continuare.',
      'disco.categoria_invalida': 'Quella categoria di pulizia non esiste.',
      'disco.ruta_vetada':
        'La categoria tocca un percorso protetto (dati, backup, progetti o FlyEnv): non è stato pulito nulla.',
      'disco.sin_analisis': "Analizzi di nuovo prima di pulire: l'analisi è scaduta o manca.",
      'disco.ocupada': "Un'analisi o una pulizia è già in corso.",
      'disco.sin_registro':
        'Non è stato possibile creare il registro della pulizia: non è stato eliminato nulla.',
      'apps.sin_confirmar':
        'Confermi la disinstallazione nella finestra di dialogo prima di continuare.',
      'apps.id_invalido': 'Questa app non è tra quelle che si possono disinstallare.',
      'dns.sin_confirmar': 'Confermi il cambio di DNS nella finestra prima di continuare.',
      'dns.id_invalido': 'Questa connessione di rete non è valida.',
      'dns.proveedor_invalido': 'Questo fornitore DNS non è disponibile.',
      'editor.sin_confirmar': 'Confermi il salvataggio prima di continuare.',
      'editor.confirmacion_reforzada':
        'Questo file sembra contenere segreti o appartenere a un sito con dati reali: confermi con la verifica aggiuntiva per salvarlo.',
      'editor.ruta_invalida': 'Il percorso del file non è valido.',
      'editor.no_existe': 'Il file non esiste.',
      'editor.no_regular': 'È possibile modificare solo file normali.',
      'editor.ruta_vetada':
        "Quel file si trova nella cartella dei dati di WolfCore Dev: non può essere aperto né salvato dall'editor.",
      'editor.archivo_env':
        "I file .env si gestiscono dalle variabili del progetto, non dall'editor.",
      'editor.demasiado_grande': "Il file è troppo grande per l'editor (massimo {maximo}).",
      'editor.binario': 'Il file non è testo (è binario): non può essere modificato qui.',
      'editor.codificacion': "Il file non è UTF-8: l'editor non lo apre per non danneggiarlo.",
      'editor.no_abierto':
        "Quel file non è stato aperto nell'editor (o la sua versione è cambiata): lo apra di nuovo.",
      'editor.eol_mixto':
        'Il file mescola diversi tipi di fine riga: confermi la normalizzazione per salvare.',
      'editor.contenido_invalido': 'Il contenuto non è un testo valido.',
      'editor.huella_invalida': "Manca l'impronta del file aperto: lo apra di nuovo.",
      'editor.archivo_cambiado':
        "Il file è stato modificato fuori dall'editor dopo l'apertura. Lo ricarichi o confermi la sovrascrittura.",
      'editor.copia_fallo':
        'Non è stato possibile creare la copia di backup ({codigo}): non è stato salvato nulla.',
      'editor.lectura_fallo': 'Non è stato possibile leggere il file ({codigo}).',
      'editor.escritura_fallo':
        "Non è stato possibile salvare il file ({codigo}). L'originale non è stato toccato.",
      'doctor.reparacion_tiempo':
        'Nessuna risposta all’autorizzazione di amministratore in tempo: non è stato modificato nulla.',
      'memoria.sin_confirmar': "Confermi l'azione nella finestra di dialogo prima di continuare.",
      'memoria.modo_invalido': 'Quel livello di liberazione non esiste.',
      'memoria.no_disponible':
        'La liberazione della memoria non è disponibile qui o non ha potuto leggere il sistema.',
      'conversor.ocupado':
        "Una conversione è già in corso e un'altra è in attesa: attenda che termini.",
      'doctor.firewall_reglas_acotadas':
        "Ci sono {cantidad} regole per programmi di WolfCore Dev limitate alla rete locale (solo profilo privato, sottorete locale e porte specifiche), come quelle che l'app stessa consiglia per condividere un sito. Vengono solo mostrate: da qui non vengono rimosse.",
      'doctor.firewall_almacen_inseguro':
        'La copia protetta delle regole non è affidabile (permessi o contenuto diversi da quanto mostrato): non è stata creata né modificata alcuna regola.',
      'doctor.firewall_quitadas':
        'WolfCore Dev ha rimosso in precedenza {cantidad} regole del firewall e ne ha conservato una copia: può ricrearle se ne ha bisogno.',
      'doctor.firewall_parcial':
        "Alcune regole sono state rimosse, altre no: sono cambiate dopo aver mostrato l'elenco, non erano di WolfCore Dev oppure Windows non le ha lasciate andare. Controlli l'elenco.",
      'doctor.firewall_sin_cambios':
        'Non è stata modificata alcuna regola: non corrispondono più a quanto mostrato oppure non è stato possibile modificarle.',
      'doctor.firewall_registro_fallido':
        'Non è stato possibile salvare la copia delle regole nella chiave di registro protetta HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos: non è stato modificato nulla.',
      'catalogo.paquete_invalido':
        'Il pacchetto scaricato non è sicuro (percorsi fuori dalla cartella, collegamenti o dimensioni eccessive).',
      'catalogo.extraccion_fallo':
        'Non è stato possibile leggere o estrarre il pacchetto .7z scaricato.',
      'runtimes.falta_runtime':
        '{nombre} non è installato per questo progetto: lo installi da Servizi.',
      'runtimes.falta_jdk':
        'Per questo progetto non è installato alcun JDK: installi Java da Servizi.',
      'runtimes.instalacion_incompleta':
        "L'installazione di {nombre} è incompleta: la reinstalli da Servizi.",
      'procesos.escucha_publica':
        'Il processo è in ascolto su {direccion}:{puerto} ({programa}), aperto alla rete. È stato arrestato: può restare in ascolto solo su 127.0.0.1.',
      'procesos.escucha_publica_livereload':
        'Il processo è in ascolto su {direccion}:{puerto} ({programa}), aperto alla rete. È stato arrestato: può restare in ascolto solo su 127.0.0.1. Si tratta di Spring DevTools LiveReload: lo disattivi con spring.devtools.livereload.enabled=false.',
      'procesos.escucha_publica_inspector':
        "Il processo è in ascolto su {direccion}:{puerto} ({programa}), aperto alla rete. È stato arrestato: può restare in ascolto solo su 127.0.0.1. Si tratta dell'inspector di Node: usi --inspect=127.0.0.1.",
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) =>
        n === 1 ? 'dominio non registrato' : 'domini non registrati',
    },
    servicios: {
      irA: (nombre) => `Vai al servizio ${nombre}`,
    },
    tuneles: {
      irA: (nombre) => `Vai al progetto ${nombre}`,
    },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (processo ${pid})`,
    sinParaEncenderTodo:
      'Non c’è nulla in sospeso: Nginx, PHP e i database dei suoi progetti sono già accesi oppure non installati. Gli altri servizi si avviano con il loro pulsante «Avviare».',
    franjaExternos: {
      texto:
        'Non ha ancora installato il server web o PHP. Sono stati rilevati automaticamente motori esterni.',
      accion: 'Installa Nginx e PHP',
    },
    externos: {
      titulo: 'Rilevati sul suo computer',
      ayuda: 'Li gestisce un altro programma; WolfCore Dev si limita a mostrarli.',
    },
    borrarDatos: {
      que: {
        meilisearch: 'tutti gli indici di Meilisearch',
      },
    },
    ftp: {
      redLocalAyuda:
        'Se disattivato, può connettersi solo questo computer (127.0.0.1). Ogni progetto abilita il proprio accesso in Progetti.',
      compartir: {
        enlace: 'Condividi cartella o file…',
        ayuda:
          'FTP non si condivide tramite tunnel: non è cifrato e il tunnel trasporta solo HTTP. Per pubblicare qualcosa su internet usi «Condividi cartella o file» (HTTP, sola lettura); FTP resta nella rete locale.',
      },
    },
    datosConexion: 'Dati di connessione',
    avisoPanel:
      'Il pannello salva in questo browser la chiave che vi incolla. Lo usi in una finestra privata o cancelli i dati del sito al termine, e non lo usi in un browser condiviso.',
    abrirPanel: 'Apri pannello web',
    grupos: {
      complementos: 'Componenti aggiuntivi',
    },
    gruposAyuda: {
      complementos:
        'Programmi che accompagnano i suoi servizi: FTP e strumenti di amministrazione dei database.',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'pgvector consente di salvare e cercare "vettori" (elenchi di numeri che rappresentano il significato di un testo o di un\'immagine), utile per le ricerche con l\'IA. In PostgreSQL si attiva database per database, perché ogni database ha le proprie estensioni.',
      variasBoton: 'Attiva su più database',
      variasTitulo: 'Attivare pgvector su più database',
      variasTexto:
        "Scelga i database di questa istanza in cui creare l'estensione. Quelli che ce l'hanno già non cambiano.",
      truncado:
        'Sono mostrati solo i primi 200 database: ce ne sono più di quanti ne stiano in un’operazione.',
      variasVacio: 'Questa istanza non ha ancora database.',
      seleccionarTodas: 'Seleziona tutti',
      quitarSeleccion: 'Cancella la selezione',
      yaLaTiene: 'Già attiva',
      datosReales: 'Dati reali',
      variasConfirmarTitulo: "Conferma l'attivazione",
      variasConfirmarTexto: (n: number) =>
        `L'estensione pgvector verrà creata nei database scelti (${n}). Nessun dato viene eliminato o modificato.`,
      variasActivar: (n: number) => `Attiva nei database scelti (${n})`,
      informeTitulo: 'Risultato per database',
      estados: {
        activada: 'Attivata',
        yaEstaba: 'Era già attiva',
        error: 'Errore',
        quitada: 'Rimossa',
        requiereAviso: 'Non modificato: dati reali',
      },
      motivos: {
        dependencias: 'Alcuni oggetti usano l’estensione',
        sistema: 'È un database di sistema',
        nombreNoValido:
          'Il nome non è valido per WolfCore Dev (solo minuscole, numeri e trattino basso)',
        sinPgvector: 'pgvector non è installato',
        noExiste: 'Il database non esiste più',
        permiso: 'Permesso negato',
        conexion: 'La connessione a PostgreSQL è andata persa',
        enUso: 'Il database è in uso',
        otro: "PostgreSQL ha rifiutato l'operazione",
      },
      realesTexto: (n: number) =>
        `Tra i database scelti, ${n} contengono dati reali e non sono stati modificati. Se desidera attivare pgvector anche in questi, lo confermi espressamente. L'estensione non elimina dati, ma è consigliabile avere un backup recente.`,
      realesBoton: 'Attiva anche nei database con dati reali',
      cerrar: 'Chiudi',
      plantilla: {
        titulo: 'Nuovi database',
        explicacion:
          "Crea l'estensione in template1, il modello di PostgreSQL: i database creati in seguito la avranno; quelli esistenti non cambiano.",
        estadoSi: 'Attiva: i nuovi database avranno pgvector',
        noSePudo: 'Impossibile verificare',
        estadoNo: 'Non attiva: i nuovi database non hanno pgvector',
        activar: 'Attiva anche nei nuovi database',
        quitar: 'Rimuovi dai nuovi database',
        confirmarActivarTitulo: 'Attivare pgvector nei nuovi database',
        confirmarActivarTexto:
          "L'estensione verrà creata in template1. I database che creerà da ora in poi la avranno; quelli esistenti non cambiano. Potrà rimuoverla quando vuole.",
        confirmarQuitarTitulo: 'Rimuovere pgvector dai nuovi database',
        confirmarQuitarTexto:
          "L'estensione verrà rimossa da template1. I nuovi database non la avranno più; quelli che già la usano non cambiano.",
        activadaOk: 'pgvector attivato nei nuovi database',
        quitadaOk: 'pgvector rimosso dai nuovi database',
        yaEstaba: 'Nessuna modifica: era già così',
      },
      errorBases: 'Impossibile leggere lo stato dei database',
    },
    dialogoConexion: {
      tituloServicio: 'Connessione a Meilisearch',
      notaMeilisearch:
        "Per usarlo in un progetto: Variabili (.env) → Aggiungi un blocco → Meilisearch. Viene mostrata un'anteprima con la chiave mascherata ed è richiesta una conferma. La chiave appartiene solo a questo computer.",
    },
  },
  instalar: {
    catalogoFijo: 'Offline: elenco incluso in WolfCore Dev; potrebbero mancare versioni nuove.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Offline: elenco salvato meno di 1 h fa; potrebbero mancare versioni nuove.'
        : `Offline: elenco salvato ${h} h fa; potrebbero mancare versioni nuove.`,
    ngrokCuenta: {
      titulo: 'Collegare il suo account ngrok',
      intro: 'ngrok ha bisogno dell’authtoken del suo account per aprire i tunnel.',
      paso1: 'Acceda alla dashboard di ngrok e copi il suo authtoken.',
      abrirPanel: 'Aprire la dashboard di ngrok',
      paso2: 'Lo incolli in questo campo.',
      etiqueta: 'Authtoken di ngrok',
      marcador: 'Incolli qui l’authtoken',
      paso3: 'Lo salvi: viene conservato cifrato su questo computer.',
      guardar: 'Salvare l’authtoken',
      borrar: 'Eliminare l’authtoken',
      guardado: (f) => `Authtoken salvato (termina con ${f}).`,
      sinGuardar: 'Nessun authtoken è ancora stato salvato.',
      nota: 'WolfCore Dev lo consegna a ngrok solo tramite la variabile d’ambiente NGROK_AUTHTOKEN del processo del tunnel, insieme a una configurazione propria all’interno della sua cartella dei dati. Non scrive mai nel file ngrok.yml del suo utente e non usa la riga di comando.',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: 'Tunnel pubblici con il suo account (ngrok)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Ricerca per Laravel Scout (github.com/meilisearch)',
      },
    },
  },
  sitios: {
    tipos: {
      rails: 'Rails (porta locale)',
      springboot: 'Spring Boot (porta locale)',
      aspnet: 'ASP.NET Core (porta locale)',
      go: 'Go (porta locale)',
      rust: 'Rust (porta locale)',
      bun: 'Bun (porta locale)',
      deno: 'Deno (porta locale)',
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
    tokenCambiar: 'Cambia',
    tokenGuardadoOk: 'Token salvato su questo computer (cifrato).',
    guardarSinToken: 'Manca il token: lo incolli per poter salvare.',
    guardarSinCuenta: 'Colleghi il suo account Cloudflare per poter salvare.',
    sinAtar: 'Non vincolato',
    sinAtarAyuda:
      "Non è stato possibile vincolare questo tunnel alla chiusura di WolfCore Dev: se l'applicazione si blocca, potrebbe restare aperto. Alla riapertura verrà chiuso automaticamente.",
    ngrokAyuda:
      'Installi ngrok da Servizi (download ufficiale con impronta SHA-256 verificata) oppure usi quello già presente su questo computer. L’authtoken si salva anche lì, in «Collegare il suo account ngrok». La sua configurazione globale non viene modificata.',
    sinConfianza: p12It.confianza.tunel,
  },
  tuneles: {
    compartido: {
      titulo: 'Cartella o file condiviso ora',
      dejar: 'Smetti di condividere',
    },
    manuales: 'Tunnel manuali: cartella e FTP…',
    manualesAyuda: 'Guida passo passo con cloudflared e ngrok, con gli avvisi su FTP e TCP.',
    dominiosAyuda: 'Panoramica dei domini e sottodomini di tutti i suoi progetti.',
    irAProyectos: 'Vai a Progetti',
    compartir: {
      enlace: 'Condividi cartella o file…',
      ayuda: 'Pubblica una cartella o un singolo file (sola lettura), senza bisogno di un sito.',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'Il processo Reverb di questo progetto non ha il comando di WolfCore Dev (altro host, programma o porta). Attivandolo viene sostituito con quello standard, che resta in ascolto solo su 127.0.0.1.',
    ayuda: 'Laravel WebSockets, solo su 127.0.0.1.',
    puerto: (p) => `Porta ${p}`,
    interruptor: (dominio) => `Attiva o disattiva Reverb per ${dominio}`,
    activarTitulo: 'Attivare Reverb?',
    activarTexto: (dominio) =>
      `«php artisan reverb:start» verrà eseguito in ${dominio}, in ascolto solo su 127.0.0.1 su una porta libera. Il codice del progetto viene eseguito con il suo PHP.`,
    desactivarTitulo: 'Disattivare Reverb?',
    desactivarTexto:
      'Il processo si arresta e viene rimosso dal progetto. Le variabili REVERB_* in .env non vengono toccate.',
    activar: 'Attiva',
    desactivar: 'Disattiva',
    proponer: 'Suggerisci variabili REVERB_*',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Arrestato',
      iniciando: 'Avvio in corso',
      encendido: 'In esecuzione',
      error: 'Non riuscito',
    },
  },
  ftpSitio: {
    compartirNota:
      'FTP è solo per la rete locale: non si condivide tramite un tunnel internet perché invia password e file senza cifratura.',
    compartirIr: 'Condividi una cartella o un file con un link temporaneo',
  },
  ia: {
    plantillas: {
      abrirArchivo: 'Apri un file .json…',
      oPegar: 'Oppure incolla il testo di un file esportato:',
      guardadoArchivo: (n: number) => `Modelli salvati nel file (${n}), senza chiavi.`,
      vistaPrevia: (n: number) =>
        n === 1
          ? 'Verrà aggiunto 1 fornitore, senza chiave:'
          : `Verranno aggiunti ${n} fornitori, senza chiave:`,
      yaExiste: 'Esiste già un fornitore con questo nome: dagliene un altro per importarlo.',
      nuevoNombre: (nombre: string) => `Nuovo nome per «${nombre}»`,
      exportar: 'Esporta modelli',
      importar: 'Importa modelli',
      exportado: (n: number) => `Modelli copiati (${n}), senza chiavi.`,
      titulo: 'Importa modelli di provider',
      pegar: 'Incolla qui il testo esportato',
      revisar: 'Verifica',
      sinClaves:
        'I modelli non contengono chiavi: ogni provider chiederà la sua. Se il file contiene qualcosa di strano (una chiave, un indirizzo non sicuro), viene rifiutato per intero.',
      importarN: (n: number) => `Importa ${n}`,
      importado: (n: number) => `${n} importati (senza chiave: aggiungi quella di ciascuno).`,
    },
    dialogo: {
      nombreObligatorio: 'Scriva un nome per il fornitore.',
      urlInvalida:
        'L’indirizzo deve iniziare con https://. Solo http://127.0.0.1 (il suo computer) può essere non cifrato, senza utente, spazi né parametri.',
      claveLarga:
        'La chiave è troppo lunga (al massimo 512 caratteri): controlli di aver incollato solo la chiave.',
      claveMalFormada: 'La chiave non può contenere spazi, a capo né lettere accentate.',
      avanzado: 'Avanzate',
    },
    guia: {
      titulo: 'Guida rapida: IA nel cloud',
      queEs:
        'Un provider cloud è un’azienda che esegue modelli di IA sui propri server. Lei li usa via internet con il proprio account, invece di installare il modello su questo computer.',
      apiKey:
        'La chiave API è una lunga password che le fornisce il provider. WolfCore Dev la conserva cifrata su questo computer, non la scrive mai nei file di configurazione e non la mostra più.',
      plantilla: 'Usa questo modello',
      openrouter:
        'Un solo account e una sola chiave per molti modelli di aziende diverse; alcuni sono gratuiti. Comodo per provarne diversi.',
      nvidia:
        'Catalogo di build.nvidia.com con interfaccia compatibile con OpenAI (https://integrate.api.nvidia.com/v1). La chiave si richiede su quel sito.',
      omniroute:
        'Gateway che gira sul suo computer (pacchetto npm «omniroute», licenza MIT) e distribuisce le richieste tra più provider da un unico indirizzo locale: http://127.0.0.1:20128/v1.',
      comprobando: 'Controllo di OmniRoute…',
      instalado: 'Installato (versione {version}).',
      instaladoSinVersion: 'Installato.',
      noInstalado:
        'Non risulta installato. WolfCore Dev può installarlo per lei con questo comando:',
      comprobar: 'Ricontrolla',
      anadir: 'Aggiungi OmniRoute come provider',
      anadido: 'OmniRoute è già nel suo elenco di provider.',
      anadidoOk:
        'OmniRoute aggiunto. Manca la chiave di accesso: la crei nel pannello di OmniRoute e la incolli modificando il provider.',
      cuandoTitulo: 'Quale mi conviene?',
      cuandoOpcion: 'Opzione',
      cuandoSi: 'Ti conviene se…',
      cuandoLocalNombre: 'Modelli locali',
      cuandoFilas: {
        gemini: 'vuoi iniziare gratis, senza carta, con i modelli di Google (AI Studio).',
        groq: 'vuoi un piano gratuito per modelli aperti come gpt-oss-120b.',
        openrouter:
          'vuoi provare molti modelli di aziende diverse con un solo account e una sola chiave; quelli con «:free» non costano nulla.',
        mistral:
          'vuoi i modelli di Mistral e accetti di pagare: la sua API non ha più un uso gratuito.',
        cerebras:
          'vuoi provare un grande modello aperto come gpt-oss-120b con 5 USD di credito; chiede un metodo di pagamento.',
        huggingface:
          'usi già Hugging Face e vuoi i suoi modelli, pagando a consumo o con i crediti mensili di un account PRO.',
        cloudflare:
          'vuoi una quota giornaliera gratuita (10 000 neuroni al giorno) senza pagare all’inizio.',
        nvidia:
          'hai già un account NVIDIA o vuoi i suoi modelli; l’accesso per le prove è gratuito.',
        omniroute: 'usi più provider o quote gratuite e vuoi un solo indirizzo locale per tutti.',
        local:
          'non vuoi che nulla esca dal tuo computer o preferisci non dipendere da internet né da quote: usa Ollama o LM Studio, nell’altra scheda.',
      },
      omni: {
        paso1: '1. Installare',
        paso2: '2. Avviare',
        paso3: '3. Creare una chiave nel pannello',
        paso4: '4. Aggiungerlo come provider',
        iniciar: 'Avvia OmniRoute',
        iniciarAyuda:
          'WolfCore Dev lo avvia in background solo su 127.0.0.1 (non visibile da altri computer) e lo arresta alla chiusura dell’app.',
        arrancando: 'Avvio di OmniRoute… La prima volta può richiedere fino a un minuto.',
        detener: 'Arresta',
        gestionado: 'In esecuzione: avviato da WolfCore Dev su {host}:{puerto}.',
        ajeno:
          'Qualcosa risponde su {host}:{puerto} e non è stato avviato da WolfCore Dev (non si può arrestare da qui). Se è il tuo OmniRoute, prosegui con il passo 3.',
        terminal: 'Apri un terminale con il comando',
        comandoAyuda: 'Oppure avvialo tu in un terminale (il pulsante lo lega già a 127.0.0.1):',
        errorProceso:
          'OmniRoute si è arrestato durante l’avvio. Controlla le ultime righe del suo registro.',
        registro: 'Registro di OmniRoute (ultime righe)',
        sinAtar:
          'Non è stato possibile legarlo alla chiusura di WolfCore Dev: arrestalo prima di uscire.',
        panel: 'Apri il pannello di OmniRoute',
        panelAyuda:
          'Nel pannello vai su «Endpoints», crea una chiave API e copiala. La prima volta ti chiederà di creare una password di accesso.',
        clave: 'Chiave API di OmniRoute',
        claveAyuda:
          'Obbligatoria: incolli la chiave creata nel pannello di OmniRoute. Viene salvata cifrata su questo computer, come le altre chiavi, e non viene più mostrata.',
        anadirProbar: 'Aggiungi e prova la connessione',
        guardarProbar: 'Salva la chiave e prova',
        sigueSinResponder: 'Verificato: continua a non rispondere su {host}:{puerto}.',
        responde: 'Verificato: qualcosa risponde su {host}:{puerto}.',
        claveAuto:
          'La lasci vuota per usare la chiave generata da WolfCore Dev, oppure incolli un’altra creata nel pannello. Viene salvata cifrata e non viene più mostrata.',
        claveWolf:
          'WolfCore Dev lo ha avviato con chiave obbligatoria: ha generato una chiave propria, la salva cifrata su questo computer e la imposta da solo nel fornitore. Non serve crearne un’altra nel pannello.',
        ajenoSinControl:
          'È in esecuzione senza il controllo di WolfCore; se non richiede una chiave, qualsiasi programma del suo computer può usarlo.',
      },
      documentacion: 'Documentazione',
    },
    pestanas: {
      etiqueta: 'Sezioni IA',
      agentes: 'Agenti',
      nube: 'Cloud',
      local: 'Modelli locali',
    },
    nube: {
      agregarAyuda:
        'Registra un servizio di IA nel cloud con la tua chiave. Le guide qui sopra aprono questo stesso modulo già compilato; usa questo pulsante per un servizio che non è presente.',
    },
  },
  iaProyecto: {
    hostPrivado:
      "L'URL di base punta a un computer della sua rete locale o a un indirizzo link-local: la sua chiave verrebbe inviata a quel computer. Confermi che è suo e fidato.",
    pestanas: {
      uso: 'Utilizzo',
      combos: 'Combo',
      reglas: 'Regole',
    },
    reglas: {
      editarAyuda:
        'Qui puoi cambiare il resto del file. Il blocco di WolfCore Dev (tra i suoi segnaposto) non si può modificare: resta com’è. Le modifiche vengono mostrate e prima di scrivere si salva una copia con data.',
      estadoExiste: (kb: string) => `Esiste · ${kb}`,
      estadoNuevo: 'Non esiste: verrà creato al salvataggio',
      guardarCambios: 'Salva modifiche',
      editorEtiqueta: 'Contenuto del file',
      titulo: 'Regole di IA per un progetto',
      proyecto: 'Progetto',
      archivo: 'File',
      vistaPrevia: 'Mostra anteprima',
      cambios: 'Modifiche',
      acciones: {
        borrar: 'Il file verrà eliminato: conteneva solo le regole di WolfCore Dev.',
        crear: 'Il file verrà creato con il blocco.',
        agregar: 'Il blocco verrà aggiunto alla fine.',
        reemplazar: 'Il blocco esistente verrà aggiornato.',
        quitar: 'Il blocco verrà rimosso.',
        sin_cambios: "Non c'è nulla da cambiare.",
      },
      copia: 'Prima di scrivere viene salvata una copia con data del file attuale.',
      escribir: 'Scrivi nel progetto',
      quitar: 'Rimuovi dal progetto',
      confirmarEscribir: (archivo: string) => `Scrivere le regole in ${archivo}?`,
      confirmarQuitar: (archivo: string) => `Rimuovere il blocco di WolfCore Dev da ${archivo}?`,
      hecho: (archivo: string) => `${archivo} aggiornato.`,
      hechoCopia: 'È stata salvata una copia del file precedente.',
      sinProyectos: 'Non ci sono ancora progetti.',
    },
    combos: {
      salud: {
        sinDatos: 'Non misurato',
        sano: 'Risponde bene',
        lento: 'Lento',
        falla: 'Non funziona',
        medir: 'Misura',
        ayuda:
          'Misurato con l’elenco dei modelli (non invia nulla di tuo) e con i test dei combo; vale solo per questa sessione.',
      },
      titulo: 'Combo di IA',
      intro:
        "Un combo raggruppa un provider, un modello e un agente, con provider di riserva nel caso in cui il principale fallisca. Si applica in un colpo solo al .env di un progetto. Le chiavi non vengono salvate nel combo né scritte nel .env: restano nell'archivio cifrato.",
      nuevo: 'Nuovo combo',
      vacio: 'Non ci sono ancora combo.',
      sinProveedores: 'Aggiunga prima un provider nella scheda Cloud.',
      sinModelo: 'modello del provider',
      sinAgente: 'senza agente',
      proveedorBorrado: 'Provider rimosso',
      respaldosEtiqueta: 'Riserve',
      editar: 'Modifica',
      borrar: 'Elimina',
      aplicar: 'Applica a un progetto',
      probar: 'Prova la catena',
      form: {
        estrategias: {
          prioridad: 'Priorità',
          rapida: 'Più veloce',
          rotacion: 'Rotazione',
        },
        estrategia: 'Strategia',
        estrategiaAyuda:
          'Priorità: nell’ordine indicato. Più veloce: parte da quello che ha risposto prima (misurato con «Misura» e con i test). Rotazione: parte ogni volta da uno diverso.',
        plazo: 'Attendere ogni provider (secondi)',
        plazoAyuda:
          'Se un provider si blocca e non risponde in quel tempo, si passa al successivo (da 3 a 60).',
        tituloNuevo: 'Nuovo combo',
        tituloEditar: 'Modifica combo',
        nombre: 'Nome',
        proveedor: 'Provider',
        modelo: 'Modello',
        modeloAyuda: 'Vuoto: si usa il modello del provider.',
        agente: 'Agente',
        respaldos: 'Provider di riserva',
        respaldosAyuda:
          'Vengono provati in ordine se il precedente fallisce per quota, saldo, tempo o errore. Un solo tentativo per provider.',
      },
      borrarTitulo: (nombre: string) => `Eliminare il combo «${nombre}»?`,
      borrarTexto: 'Viene eliminato solo il combo; i provider e le loro chiavi non cambiano.',
      aplicarDialogo: {
        quitaClave:
          'Il blocco di IA attuale del .env contiene una chiave scritta con «Usare in un progetto». Applicare il combo la rimuove dal .env (resta nella copia con data).',
        quitarClave: 'Rimuovi la chiave dal .env',
        titulo: (nombre: string) => `Applica «${nombre}»`,
        proyecto: 'Progetto',
        bloque: 'Blocco che verrà scritto nel .env',
        existeEnv: 'Il .env esiste già: verrà salvata una copia con data.',
        sinEnv: 'Il .env verrà creato.',
        conflictos: (claves: string) => `Il .env definisce già ${claves} con un altro valore.`,
        reemplazar: 'Sostituisci queste variabili',
        avisoClave: (proveedor: string) =>
          `Questo blocco non scrive la chiave di ${proveedor}. Se il suo progetto ne ha bisogno, usi «Usare in un progetto» nella scheda Cloud, che chiede la sua conferma.`,
        escribir: 'Scrivi nel .env',
        hecho: '.env aggiornato.',
        hechoCopia: 'È stata salvata una copia del .env precedente.',
      },
      prueba: {
        titulo: 'Messaggio di prova',
        texto:
          'Verrà inviato un messaggio di prova brevissimo attraverso la catena di provider e consuma token del suo account. Non viene inviato nulla del suo progetto.',
        enviar: 'Invia',
        respondio: (nombre: string) => `${nombre} ha risposto.`,
        respondioRespaldo: (nombre: string) => `Ha risposto un provider di riserva: ${nombre}.`,
        fallo: 'Nessun provider ha risposto.',
        intentos: {
          ok: 'ha risposto',
          limite: 'quota esaurita',
          sin_saldo: 'saldo esaurito',
          plazo: 'non ha risposto in tempo',
          sin_red: 'nessuna connessione',
          error: 'errore del server',
          sin_clave: 'nessuna chiave salvata',
          sin_modelo: 'nessun modello',
          tope: 'limite di tempo raggiunto',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `restano ${t}`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `Durata ${total}: manifesto ${manifiesto}, download ${descarga}, verifica ${verificacion}, salvataggio ${guardado}.`,
    },
    compat: {
      capacidades: {
        vision: 'Visione',
        herramientas: 'Strumenti',
        razonamiento: 'Ragionamento',
        codigo: 'Codice',
        embeddings: 'Embedding',
        contextoLargo: 'Contesto lungo',
        aviso:
          'Le capacità provengono da una tabella di modelli noti; un modello che non c’è non ne mostra nessuna.',
      },
      etiquetas: {
        recomendado: 'Consigliato',
        liviano: 'Leggero',
        equilibrado: 'Bilanciato',
        pesado: 'Pesante',
        dificil: 'Difficile su questo computer',
      },
      sugerenciaVram:
        'Per il suo computer: modelli fino a ≈{b}B, che entrano nella memoria della scheda grafica.',
      sugerenciaRam: 'Per il suo computer: modelli fino a ≈{b}B, che girano nella RAM.',
      sugerenciaPequena: 'Per il suo computer: solo modelli molto piccoli (meno di 1B).',
      sugerenciaDesconocida:
        'Non è stato possibile leggere l’hardware del suo computer, quindi non c’è alcun consiglio.',
      aviso: 'È solo un’indicazione: può scaricare qualsiasi modello.',
      comprobando: 'Verifica del suo computer in corso…',
      niveles: {
        recomendado: 'Consigliato',
        lento: 'Potrebbe essere lento',
        'no-cabe': 'Non entra',
        desconocido: 'Nessun dato',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Entra comodamente nella memoria della scheda grafica (richiede ≈{necesario} su {disponible}).',
        'justo-vram':
          'Entra nella scheda grafica, ma appena (richiede ≈{necesario} su {disponible}).',
        'solo-ram':
          'Non entra nella scheda grafica e girerà nella RAM (richiede ≈{necesario} su {disponible} utilizzabili): più lento.',
        'cabe-ram':
          'Entra comodamente nella RAM (richiede ≈{necesario} su {disponible} utilizzabili).',
        'ram-justo':
          'Entra nella RAM, ma appena (richiede ≈{necesario} su {disponible} utilizzabili): potrebbe essere lento.',
        'cpu-limite':
          'Entra nella RAM con margine (richiede ≈{necesario} su {disponible} utilizzabili), ma senza una scheda grafica utile la CPU lo calcola lentamente: potrebbe essere lento.',
        'sin-memoria':
          'Richiede ≈{necesario} di memoria e il suo computer dispone di ≈{disponible}.',
        'sin-disco':
          'Non c’è abbastanza spazio libero su disco per scaricarlo (restano {disponible}).',
        'tamano-desconocido':
          'Non è stato possibile consultare la dimensione del modello (nessuna connessione al registro di Ollama).',
        'equipo-desconocido': 'Non è stato possibile leggere la memoria del suo computer.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Modelli corrispondenti',
      sinCoincidencias:
        'Nessun modello noto corrisponde: può digitare il nome esatto da ollama.com/library.',
      confirmarTexto:
        'Può annullare il download in qualsiasi momento; ciò che è già stato scaricato viene scartato.',
      tamano: (t) => `Dimensione del download: ${t}.`,
      tamanoDesconocido:
        'Non è stato possibile verificare la dimensione (nessuna connessione al registro di Ollama). I modelli pesano di solito da 1 a oltre 40 GB.',
      libre: (l) => `Spazio libero sul disco dei modelli: ${l}.`,
      libreDesconocido: 'Non è stato possibile misurare lo spazio libero su disco.',
      sinEspacio: (t, l) =>
        `Spazio insufficiente: il modello occupa ${t} e sono liberi solo ${l}. Liberi dello spazio o scelga un modello più piccolo.`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'Verifica della connessione a GitHub…',
    },
    asistente: {
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    tarjeta: {
      abrirBaseAdminer: (base: string) => `Apri «${base}» in Adminer`,
      opcionPgAdmin: 'Apri in pgAdmin',
      verEnBases: 'Mostra in Database',
      conectarRedis: 'Connetti a Redis',
      redisYaConectado: (url: string) => `Il .env usa già ${url}.`,
      redisDistintaTitulo: 'REDIS_URL ha già un altro valore',
      redisDistintaTexto: (url: string) =>
        `Verrà sostituita nella sua riga con ${url}. Prima vedrà l’anteprima e verrà salvata una copia del .env.`,
      redisDistintaConfirmar: 'Vedi la modifica',
    },
  },
  panel: {
    actividadDisco: {
      titulo: 'Disco',
      unidad: 'Unità disco',
      activo: 'Attivo',
      ayudaActivo: "Tempo attivo: parte del tempo in cui l'unità stava leggendo o scrivendo.",
      lectura: 'Lettura',
      escritura: 'Scrittura',
      tipo: 'Tipo',
      tipoAyuda:
        'Tipo di unità e come è collegata. Windows non indica il formato (M.2 o 2,5"); un SSD NVMe è quasi sempre M.2.',
      noDisponible: "L'attività del disco non è disponibile su questo sistema.",
      graficaActivo: (unidad: string, valor: string) =>
        `Grafico del tempo attivo del disco ${unidad} negli ultimi 5 minuti; ora ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `Grafico di lettura e scrittura del disco ${unidad} negli ultimi 5 minuti; lettura ${lectura}, scrittura ${escritura}`,
    },
    insignias: {
      memoriaAlta: 'Memoria elevata',
    },
    discos: {
      salud: 'Salute del disco',
      titulo: 'Spazio su disco',
      leyendo: 'Lettura dei dischi…',
      sistema: 'Sistema',
      datos: 'Dati di WolfCore',
      ambos: 'Sistema e dati di WolfCore',
      libre: (unidad, libre, pct) => `${unidad} ${libre} liberi (${pct} %)`,
      poco: 'Poco spazio libero',
      casiLleno: 'Spazio quasi esaurito',
      liberar: 'Libera spazio',
      versiones: 'Pulisci le versioni inutilizzate',
      temporales: 'Pulisci file temporanei e cache di WolfCore',
      ocupaMas: 'Vedi cosa occupa più spazio',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} è già aperto fuori da WolfCore Dev (${programa}). Può usarlo così com’è oppure chiuderlo perché lo gestisca WolfCore Dev.`,
      grupo: (n) => `Problemi rilevati (${n})`,
      verTodos: (n) => `Mostra tutti (${n})`,
      verMenos: 'Mostra meno',
      masAcciones: 'Altre azioni',
    },
    procesos: {
      resto: 'Altri servizi',
    },
  },
  captura: {
    copiarTexto: 'Copia il testo della schermata (da immagine a testo, su questo computer)',
    textoCopiado: (n: number) => `Testo copiato (${n} caratteri)`,
    textoSinMotor: 'La lettura delle immagini non è disponibile.',
    textoSinIdioma:
      'Installi una lingua in Strumenti › Da immagine a testo per poter leggere il testo della schermata.',
    textoVacio: 'Nessun testo trovato nella schermata.',
    errorTexto: 'Impossibile leggere il testo della schermata.',
    grabacion: {
      errores: {
        permiso:
          'Il sistema non ha consentito di registrare. Conceda il permesso di registrazione dello schermo (o del microfono) e riprovi.',
        sin_fuente:
          'Lo schermo o la finestra scelta non esiste più. Aggiorni l’elenco e ne scelga un altro.',
        codec: 'Questo computer non può codificare video WebM.',
        escritura:
          'Non è stato possibile scrivere la registrazione su disco. Controlli lo spazio libero.',
        otro: 'La registrazione si è interrotta per un errore. Quanto registrato fino a quel punto è stato conservato, se possibile.',
      },
      calidades: {
        baja: 'Bassa',
        media: 'Media',
        alta: 'Alta',
      },
      ayuda:
        'Registri l’intero schermo, una finestra o un’area in un video WebM o MP4. Tutto avviene su questo computer: nulla viene inviato a un servizio. Non si registra mai nulla senza la sua conferma.',
      noDisponible: 'Questo computer al momento non consente di registrare lo schermo.',
      queGrabar: 'Cosa registrare',
      pantalla: 'Schermo intero',
      ventana: 'Una finestra',
      area: 'Un’area',
      actualizarLista: 'Aggiorna l’elenco',
      sinPantallas: 'Nessuno schermo trovato.',
      sinVentanas: 'Non ci sono finestre aperte da registrare.',
      elegirArea: 'Scegli l’area…',
      otraArea: 'Scegli un’altra area…',
      areaAyuda: 'Trascini sullo schermo per segnare il rettangolo da registrare.',
      areaElegida: (ancho, alto) => `Area scelta: ${ancho}×${alto} px`,
      opciones: 'Opzioni',
      audioSistema: 'Audio di sistema',
      audioSoloWindows: 'L’audio di sistema può essere registrato solo su Windows.',
      microfono: 'Microfono',
      microfonoDispositivo: 'Dispositivo microfono',
      microfonoPredeterminado: 'Predefinito di sistema',
      buscarMicrofonos: 'Cerca microfoni',
      microfonoAyuda:
        'La ricerca usa il microfono per un istante per leggerne i nomi; non si registra nulla.',
      fps: 'Fotogrammi al secondo',
      calidad: 'Qualità',
      cuentaAtras: 'Conto alla rovescia di 3 secondi',
      excluirWolf: 'Nascondi WolfCore dalla registrazione',
      excluirAyuda:
        'Le finestre di WolfCore (e l’indicatore mobile) non compariranno nel video. Lei le vede comunque.',
      atajoDetener: 'Scorciatoia per fermare',
      pulseAtajo: 'Prema i tasti…',
      cambiar: 'Cambia',
      atajoAyuda:
        'La scorciatoia è registrata solo durante la registrazione; al termine viene rilasciata.',
      topeDuracion: 'Durata massima',
      minutos: 'min',
      topeTamano: 'Dimensione massima',
      privacidad:
        'Verrà registrato tutto ciò che appare sullo schermo scelto, comprese password, messaggi e notifiche. Chiuda ciò che non vuole mostrare prima di iniziare.',
      iniciar: 'Avvia registrazione…',
      formatoNota:
        'Viene salvato in WebM (VP9 o VP8 con audio Opus). Convertire in MP4 richiede ffmpeg, che non è ancora nel catalogo di WolfCore Dev; per questo non si converte né si scarica nulla.',
      alternativaTitulo: 'Alternativa: il registratore del suo sistema',
      confirmarTitulo: 'Iniziare a registrare?',
      confirmarTexto: 'Controlli cosa verrà registrato. Parte solo se preme «Inizia a registrare».',
      si: 'Sì',
      no: 'No',
      confirmarDetener: 'Come fermare',
      confirmarDetenerValor: (atajo) => `Pulsante Ferma dell’indicatore o ${atajo}`,
      confirmarLimite: 'Si ferma da sola a',
      confirmarLimiteValor: (minutos, mb) => `${minutos} min o ${mb} MB`,
      empezar: 'Inizia a registrare',
      cancelar: 'Annulla',
      enCursoTitulo: 'Registrazione in corso',
      grabando: 'In registrazione',
      enPausa: 'In pausa',
      guardando: 'Salvataggio…',
      preparando: 'Preparazione…',
      pausar: 'Pausa',
      reanudar: 'Riprendi',
      detener: 'Ferma',
      cercaDuracion: 'Sta per raggiungere il limite di durata: si fermerà da sola.',
      cercaTamano: 'Sta per raggiungere il limite di dimensione: si fermerà da sola.',
      atajoEnCurso: (atajo) => `Scorciatoia per fermare: ${atajo}`,
      atajoOcupado: 'Un altro programma usa la scorciatoia; usi il pulsante Ferma.',
      terminadaTitulo: 'Registrazione terminata',
      recuperadaTitulo: 'Registrazione recuperata dalla sessione precedente',
      guardadaEn: 'Salvata in',
      sinGuardar: 'Non è ancora salvata: si trova in una cartella temporanea.',
      verVista: 'Apri l’anteprima',
      guardar: 'Salva con nome…',
      descartar: 'Scarta',
      nueva: 'Nuova registrazione',
    },
    guiaArea: 'Trascini per scegliere l’area da registrare. Esc annulla.',
    guiaTexto: "Trascina per scegliere l'area di cui vuoi leggere il testo. Esc annulla.",
    errorArea: 'Quell’area è troppo piccola. Ne scelga un’altra.',
    realce: {
      titulo: 'Evidenziazione del testo',
      ninguno: 'Nessuno',
      contorno: 'Contorno',
      sombra: 'Ombra',
    },
    barra: 'Strumenti di disegno',
    herramientas: {
      recuadro: 'Riquadro',
      flecha: 'Freccia',
      linea: 'Linea',
      resaltador: 'Evidenziatore',
      texto: 'Testo',
      pixelar: 'Pixelizza',
      pixelarAyuda: 'Pixelizza (non sicuro per dati sensibili: usi Nascondi)',
      ocultar: 'Nascondi',
      ocultarAyuda: 'Nascondi con un riempimento pieno (consigliato per dati sensibili)',
    },
    deshacer: 'Annulla',
    rehacer: 'Ripeti',
    copiar: 'Copia',
    copiarAyuda:
      'Copia negli appunti. Gli appunti di Windows possono conservarla nella cronologia o sincronizzarla con altri dispositivi.',
    guardar: 'Salva…',
    alConversor: 'Invia al convertitore di immagini',
    cerrar: 'Annulla (Esc)',
    nuevaSeleccion: 'Nuova selezione',
    color: 'Colore',
    grosor: 'Spessore',
    formato: 'Formato',
    cargando: "Preparazione dell'acquisizione…",
    guiaRegion: "Trascini per scegliere l'area. Esc annulla.",
    guiaVentana: 'Scelga la finestra da acquisire. Esc annulla.',
    sinVentanas: 'Non ci sono finestre che si possano acquisire.',
    textoPlaceholder: 'Scriva e prema Invio',
    copiada: 'Copiata negli appunti',
    guardada: (archivo) => `Salvata in ${archivo}`,
    errorCargar: "Non è stato possibile aprire l'acquisizione.",
    errorCopiar: "Non è stato possibile copiare l'immagine.",
    errorGuardar: "Non è stato possibile salvare l'immagine.",
    errorConversor: "Non è stato possibile inviare l'immagine al convertitore.",
    errorVentana: 'Non è stato possibile acquisire quella finestra.',
    dimensiones: (ancho, alto) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `TUTTO lo schermo verrà catturato tra ${segundos} s, con tutto ciò che sarà visibile in quel momento (anche altri programmi).`,
      pestanas: 'Cattura o registrazione',
      pestanaCaptura: 'Cattura',
      pestanaGrabacion: 'Registrazione',
      ayuda:
        "Tutto avviene su questo computer: l'acquisizione non viene caricata su alcun servizio e non viene salvata su disco finché non la salva. Le finestre di WolfCore Dev si nascondono per un istante per non comparire nell'immagine.",
      region: 'Area',
      regionAyuda: "Trascini sullo schermo per scegliere l'area.",
      ventana: 'Finestra',
      ventanaAyuda: 'Scelga una delle finestre aperte.',
      pantalla: 'Schermo intero',
      pantallaAyuda: 'Lo schermo in cui si trova il cursore.',
      atajoActivo: (atajo) => `Scorciatoia globale attiva: ${atajo} (area).`,
      atajoInactivo: "Non c'è alcuna scorciatoia globale. La attivi in Impostazioni.",
      noDisponible: "L'acquisizione dello schermo non è disponibile su questo computer.",
      permisoDenegado:
        "Manca l'autorizzazione per la registrazione dello schermo. La attivi per WolfCore Dev nelle impostazioni di sistema.",
      ocupada: "Un'acquisizione è già in corso.",
    },
    ajustes: {
      titulo: 'Acquisizione schermo',
      descripcion:
        'Area, finestra o schermo intero con un editor rapido. È al 100% locale: nulla viene caricato o salvato finché non decide lei.',
      activar: 'Scorciatoia globale',
      activarAyuda:
        'Disattivata per impostazione predefinita. Se attivata, viene registrata solo se nessun altro programma la usa e viene rilasciata alla chiusura di WolfCore Dev.',
      atajo: 'Combinazione',
      grabar: 'Cambia',
      grabando: 'Prema la combinazione…',
      grabandoAyuda:
        'Usi Ctrl o Super con un altro modificatore (ad esempio Ctrl+Alt+Maiusc) e una lettera, un numero o un tasto F. Eviti scorciatoie comuni come Ctrl+C.',
      formato: 'Formato di salvataggio',
      activado: (atajo) => `Scorciatoia ${atajo} attivata.`,
      desactivado: 'Scorciatoia disattivata.',
      ocupado: (atajo) =>
        `La scorciatoia ${atajo} è già usata da un altro programma e non è stato modificato nulla. Provi un'altra combinazione.`,
      ocupadoInicio:
        "La scorciatoia salvata è già usata da un altro programma e non è stata registrata. Scelga un'altra combinazione.",
      sinPermiso:
        "Su macOS è necessaria l'autorizzazione per la registrazione dello schermo; verrà richiesta alla prima acquisizione.",
      formatoGuardado: 'Formato salvato.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        'Attivo: WolfCore Dev è connesso a Telegram. Si collega solo a Telegram e non apre porte.',
      activoAyudaSinConexion: 'Attivo, ma non ancora connesso a Telegram.',
      vinculoTitulo: 'Chat collegata',
      vinculoAyuda:
        'Solo una chat privata può usare il bot. Dal suo account Telegram scriva /start al bot: apparirà qui per l’approvazione. Finché non ne approva una, il bot non fa nulla.',
      esperando: 'In attesa che qualcuno scriva /start al bot…',
      pendientesTitulo: 'Chat che hanno scritto /start',
      sinUsuario: 'senza @utente',
      aprobar: 'Approva',
      descartar: 'Scarta',
      aprobarTitulo: 'Collegare questa chat?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) potrà vedere lo stato dei servizi, accenderli e spegnerli (con conferma) e fare domande a Zen-Pas. Approvi solo se è lei.',
      aprobarConfirmar: 'Sì, è la mia chat',
      vinculado: 'Collegato a {nombre} ({usuario}, id {id}).',
      desvincular: 'Scollega',
      desvincularTitulo: 'Scollegare questa chat?',
      desvincularTexto:
        'Il bot smetterà di rispondere e di inviare avvisi a questa chat. Potrà collegarne un’altra in seguito.',
      desvincularConfirmar: 'Scollega',
      avisosTitulo: 'Avvisi inviati a Telegram',
      avisosAyuda:
        'Gli stessi della campanella, solo quelli che seleziona. Al massimo uno al minuto dello stesso tipo e 20 all’ora; il testo non contiene mai percorsi né chiavi.',
      iaTitulo: 'Domande a Zen-Pas',
      iaAyuda:
        'Il testo libero scritto nella chat riceve risposta da Zen-Pas, con le stesse regole e la stessa protezione dei segreti.',
      iaModelo: 'Modello per rispondere',
      iaLocal: 'Modello locale (Ollama)',
      iaNube:
        'Questo modello funziona nel cloud: il testo delle sue domande uscirà dal suo computer. Il bot la avviserà la prima volta e attenderà il suo «Sì».',
      iaNubeAceptada: 'Ha già accettato questo avviso per questo modello.',
      ignorados: 'Messaggi ignorati da altre chat: {n}',
      registroTitulo: 'Registro locale',
      registroAyuda:
        'Ciò che è stato ricevuto e inviato dalla chat collegata, senza token né chiavi. Salvato solo su questo computer.',
      registroVacio: 'Ancora nessuna attività.',
      registroBorrar: 'Cancella registro',
      sentidoRecibido: 'Ricevuto',
      sentidoEnviado: 'Inviato',
      sentidoSistema: 'Sistema',
      errorGuardar: 'Impossibile salvare la modifica di Telegram',
      titulo: 'Telegram',
      descripcion:
        'Riceva gli avvisi di WolfCore Dev sul telefono e controlli i servizi da una chat privata. Non apre porte: l’app si collega solo a Telegram.',
      estadoConectado: 'Connesso',
      estadoDesconectado: 'Disconnesso',
      estadoError: 'Errore',
      estadoSinConfigurar: 'Non configurato',
      pasosTitulo: 'Come creare il bot (una sola volta)',
      paso1: '1. In Telegram cerchi @BotFather (ha il segno blu di verifica) e gli scriva /newbot.',
      paso2:
        '2. Scelga un nome per il bot e poi un nome utente che termini con «bot», ad esempio mio_wolfcore_bot.',
      paso3:
        '3. @BotFather risponderà con un token, una riga come 123456789:AAH… La copi. Chi ha quel token controlla il bot: non lo condivida.',
      paso4:
        '4. La incolli qui sotto e prema «Salva e prova». Viene salvata cifrata su questo computer e non viene più mostrata.',
      tokenEtiqueta: 'Token del bot',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato: 'Non sembra un token di Telegram: numeri, due punti e lettere, senza spazi.',
      guardarProbar: 'Salva e prova',
      cambiar: 'Cambia',
      probar: 'Prova',
      quitar: 'Rimuovi token',
      cancelar: 'Annulla',
      tokenGuardado: 'Token salvato (cifrato)',
      botEs: 'Il suo bot è @{usuario}.',
      abrirBot: 'Apra t.me/{usuario} in Telegram e scriva /start.',
      probarOk: 'Telegram ha risposto: il bot @{usuario} funziona.',
      quitarTitulo: 'Rimuovere il token di Telegram?',
      quitarTexto:
        'Il token cifrato viene eliminato, la chat scollegata e il bot smette di funzionare. Per riusarlo dovrà incollare di nuovo il token.',
      quitarConfirmar: 'Rimuovi token',
      activo: 'Telegram attivato',
      activoAyuda: 'Disattivato, WolfCore Dev non si collega a Telegram.',
    },
    herramientas: {
      pathAbrirVariables: "Apri Variabili d'ambiente",
    },
    indiceAria: 'Sezioni delle Impostazioni',
    avisos: {
      tipos: {
        'salud-disco': 'Avvisi sulla salute del disco',
        'copia-seguridad': 'Avvisi dei backup',
        github: githubIt.tipoAviso,
      },
    },
  },
  avisos: {
    verSaludDiscos: 'Vedi stato dei dischi',
    hacerRespaldo: 'Eseguire il backup ora',
  },
  herramientas: {
    diff: {
      vacio: 'Scriva o carichi del testo da confrontare.',
    },
    analizadorUrl: {
      copiarConClave: 'Copia (include la password)',
      copiarSinClave: 'Copia senza la password',
      avisoSinTls:
        'Usa uno schema non cifrato (http, ws o ftp): ciò che viaggia in rete può essere letto e modificato.',
      avisoCredenciales:
        'L’URL contiene utente o password. Non la condivida né la lasci in luoghi visibili: chi la vede può usarli.',
      avisoHomografo:
        'Il nome mescola alfabeti o usa lettere che imitano quelle latine ({etiquetas}): potrebbe essere un omografo che imita un altro sito.',
      avisoRastreo: 'Sembra un link di tracciamento: {claves}.',
      avisoEsquema: 'Non aveva schema: si è assunto https://.',
      quitarRastreo: 'Rimuovi tracciamento',
      resultado: 'URL risultante',
      componente: 'Codificare o decodificare un componente',
      componenteAyuda:
        'Utile per il valore di un parametro o un segmento del percorso (codifica percentuale: spazio = %20).',
      codificar: 'Codifica',
      decodificar: 'Decodifica',
      decodificarMal: 'Non è una sequenza % valida: impossibile decodificare.',
      ayuda:
        'Incolli un URL per vederlo a pezzi, modificarne i parametri e individuare tracciamento o link sospetti. Tutto avviene su questo computer: non viene inviata alcuna richiesta di rete.',
      entrada: 'URL da analizzare',
      limpiar: 'Pulisci',
      invalida: 'Non sembra un URL valido.',
      larga: 'L’URL è troppo lungo (massimo {maximo} caratteri).',
      esquema: 'Schema',
      usuario: 'Utente',
      clave: 'Password',
      host: 'Host',
      hostUnicode: 'In Unicode',
      puerto: 'Porta',
      puertoDefecto: '{puerto} (quello dello schema)',
      ninguno: '(nessuno)',
      ruta: 'Percorso',
      segmentos: 'Segmenti (decodificati)',
      fragmento: 'Frammento',
      parametros: 'Parametri della query',
      colClave: 'Chiave',
      colValor: 'Valore',
      anadir: 'Aggiungi parametro',
      quitar: 'Rimuovi il parametro {clave}',
    },
    areaJuego: {
      abrirArchivo: 'Apri file…',
      guardarArchivo: 'Salva con nome…',
      guardado: 'Salvato in {archivo}.',
      salida: 'Output standard',
      salidaError: 'Output di errore',
      sinSalida: '(vuoto)',
      truncada: 'Ridotto a {tope}: c’è più output di quello mostrato.',
      codigoSalida: 'Codice di uscita',
      tiempo: 'Tempo',
      finPlazo: 'Interrotto allo scadere del limite di {segundos} s.',
      finDetenido: 'Interrotto prima della fine.',
      senal: 'Terminato dal segnale {senal}.',
      vacio: 'Scriva del codice da eseguire.',
      editorAria: 'Codice del frammento',
      ayuda:
        'Scriva un frammento, scelga il linguaggio e prema Esegui. Utile per esercitarsi e mettere alla prova ciò che sa, senza creare un progetto.',
      aviso:
        'Il codice viene eseguito sul SUO computer, con i suoi permessi: può leggere, modificare o eliminare i suoi file e usare la rete. Non è un ambiente isolato (non è una sandbox). Esegua solo codice che comprende.',
      nota: 'Ogni esecuzione usa una cartella temporanea propria, eliminata al termine, un ambiente minimo (senza variabili né chiavi di WolfCore Dev) e viene eseguito un solo frammento alla volta.',
      lenguaje: 'Linguaggio',
      version: 'Versione',
      predeterminada: '{version} (predefinita)',
      sinRuntime: 'Non è installata alcuna versione di {lenguaje}.',
      irVersiones: 'Vai a Versioni',
      ejecutar: 'Esegui',
      ejecutando: 'In esecuzione…',
      detener: 'Interrompi',
      atajo: 'Ctrl+Invio per eseguire',
      plazo: 'Limite di tempo (secondi)',
      entrada: 'Input standard (facoltativo)',
      entradaAyuda: 'Testo che il programma riceve dall’input standard.',
      ejemplo: 'Esempio',
      ejemploHola: 'Ciao mondo',
      ejemploBucle: 'Ciclo',
      ejemploFuncion: 'Funzione',
      modos: 'Modalità dell’area di gioco',
      modoEditor: 'Editor',
      modoRetos: 'Sfide',
      retos: {
        titulo: 'Sfide di apprendimento',
        intro:
          'Domande brevi per esercitarsi: scegli la risposta e leggi la spiegazione. Non si esegue nulla e non si usa Internet.',
        lenguaje: 'Linguaggio',
        nivel: 'Livello',
        niveles: {
          todos: 'Tutti',
          facil: 'Facile',
          medio: 'Medio',
          dificil: 'Difficile',
        },
        tipos: {
          imprime: 'Cosa stampa?',
          completa: 'Completa lo spazio (___)',
          error: 'In quale riga è l’errore?',
          orden: 'Scegli il comando giusto',
        },
        puntos: 'Punti',
        racha: 'Serie',
        aciertos: 'Risposte esatte',
        record: 'Record',
        recordValor: (puntos, racha) => `${puntos} pt · serie ${racha}`,
        progreso: (n, total) => `Sfida ${n} di ${total}`,
        tabla: (nombre) => `Tabella ${nombre}`,
        debeImprimir: 'Deve stampare:',
        linea: (numero) => `Riga ${numero}`,
        sinFilas: '(nessuna riga)',
        correcto: (puntos) => `Esatto! +${puntos} punti`,
        incorrecto: (respuesta) => `Non è questa. La risposta giusta è: ${respuesta}`,
        siguiente: 'Sfida successiva',
        terminado: (n, total, puntos) => `Turno finito: ${n} esatte su ${total} e ${puntos} punti.`,
        otraVez: 'Gioca ancora',
        nota: 'Il record si salva solo su questo computer. Le spiegazioni sono in spagnolo e in inglese.',
      },
    },
    vozATexto: {
      ayuda:
        'Trascriva un audio o la sua voce con whisper.cpp. Tutto avviene su questo computer: l’audio e il testo non ne escono.',
      avisoTiempo:
        'Senza una scheda grafica compatibile, la trascrizione usa il processore e può richiedere più volte la durata dell’audio, soprattutto con il modello piccolo. Il modello minimo è molto più veloce, ma sbaglia di più.',
      fuente: 'Audio da trascrivere',
      zona: 'Trascini o scelga un file audio',
      formatos:
        'Formati supportati: {formatos}. M4A, AAC e video andrebbero convertiti prima: questa versione non include un convertitore audio.',
      elegir: 'Scegli audio…',
      cambiar: 'Cambia…',
      indicador: '● REGISTRAZIONE: il microfono è acceso',
      grabacionLista: 'Registrazione pronta ({t}). Prema «Trascrivi».',
      sinMicrofono:
        'Impossibile usare il microfono. Verifichi che Windows consenta l’accesso in Impostazioni › Privacy › Microfono e che ce ne sia uno collegato.',
      muyCorta: 'La registrazione è troppo breve: tenga premuto il pulsante mentre parla.',
      modelo: 'Modello',
      idioma: 'Lingua dell’audio',
      automatico: 'Rileva automaticamente',
      sinMotor: 'Per trascrivere, installa prima il programma e almeno un modello.',
      transcribir: 'Trascrivi',
      transcribiendo: 'Trascrizione…',
      resultado: 'Testo trascritto (può correggerlo)',
      vacio: 'Nessuna voce rilevata nell’audio.',
      info: 'Ha richiesto {segundos} s',
      detectado: 'Lingua rilevata: {idioma}',
      copiar: 'Copia',
      copiado: 'Testo copiato.',
      guardarTxt: 'Salva come .txt…',
      guardarSrt: 'Salva sottotitoli .srt…',
      guardado: 'Salvato in {ruta}.',
      motorTitulo: 'Programma whisper.cpp',
      motorBloqueado:
        'Questo programma non ha un’impronta ufficiale verificabile, quindi non viene installato.',
      modelosTitulo: 'Modelli: installane almeno uno',
      modelosAyuda:
        'Il modello minimo è il più veloce e quello che sbaglia di più; il piccolo è più preciso, ma più pesante e lento. Ogni modello si scarica solo se lo chiede.',
      primeroPrograma: 'Installi prima il programma whisper.cpp per usare i modelli.',
      descripciones: {
        tiny: 'Minimo: il più veloce, per note brevi e computer modesti.',
        base: 'Base: equilibrio tra velocità e precisione per l’uso quotidiano.',
        small: 'Piccolo: più preciso, per dettature lunghe e più lingue.',
        'medium-q5_0': 'Medio: molto preciso con meno memoria (compresso).',
        'large-v3-turbo-q5_0':
          'Turbo compresso: quasi la precisione di un modello grande; per computer con 16 GB di RAM o più.',
        'large-v3-turbo': 'Turbo completo: la massima precisione; pesante e richiede più memoria.',
      },
      niveles: {
        rapido: 'Veloce',
        equilibrado: 'Equilibrato',
        preciso: 'Preciso',
        muyPreciso: 'Molto preciso',
      },
      recomendado: 'Consigliato per questo computer',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Minimo (tiny)',
        base: 'Base',
        small: 'Piccolo (small)',
      },
      empezarGrabar: 'Fai clic per registrare',
      detenerGrabar: 'Ferma',
      tope: 'massimo {m} min; anche Esc ferma',
      privacidad:
        'Il microfono si usa solo da quando fai clic su «Fai clic per registrare» finché fai clic su «Ferma» (o premi Esc). La registrazione resta nella memoria della finestra: non viene salvata né esce dal computer.',
    },
    textoAVoz: {
      ayuda:
        'Converti il testo in voce con voci neurali (Kokoro e Piper, eseguite da sherpa-onnx). Tutto avviene su questo computer: il testo non esce da qui.',
      voz: 'Voce',
      sinVoz: 'Installi una voce, più sotto, per iniziare.',
      texto: 'Testo',
      placeholder: 'Scriva o incolli il testo da ascoltare…',
      contador: '{n} di {max} caratteri',
      velocidad: 'Velocità: {v}×',
      escuchar: 'Ascolta',
      generando: 'Generazione…',
      detener: 'Ferma',
      guardarWav: 'Salva come .wav…',
      guardado: 'Salvato in {ruta}.',
      duracion: 'Audio di {segundos} s',
      noSuena: 'Impossibile riprodurre l’audio in questa finestra.',
      motorTitulo: 'Programma vocale (sherpa-onnx)',
      vocesTitulo: 'Voci: installane almeno una',
      vocesAyuda:
        'Kokoro suona più naturale; le voci Piper sono più leggere. Ogni voce si scarica solo se lo chiedi.',
      calidad: 'Qualità {q}',
      probar: 'Prova la voce',
      primeroPrograma: 'Installa prima il programma vocale (sherpa-onnx) per poter usare le voci.',
      calidades: {
        x_low: 'molto bassa',
        low: 'bassa',
        medium: 'media',
        high: 'alta',
      },
    },
    imagenATexto: {
      capturar: "Cattura un'area dello schermo",
      capturaPermiso: "Manca l'autorizzazione a catturare lo schermo.",
      capturaOcupada: "C'è già una cattura aperta.",
      capturaNoDisponible: 'Impossibile aprire la cattura dello schermo.',
      modo: "Cosa c'è nell'immagine",
      modos: {
        texto: 'Testo',
        codigo: 'Codice o seriale',
        tabla: 'Tabella o colonne',
        linea: 'Una riga',
      },
      modosAyuda: {
        texto: 'Paragrafi, documenti e screenshot.',
        codigo:
          'Chiavi di prodotto, numeri di serie e codici: senza dizionario e solo con i caratteri consentiti.',
        tabla: 'Mantiene le colonne allineate con spazi.',
        linea: 'Una sola riga di testo, come un titolo o un campo.',
      },
      listaBlanca: 'Caratteri consentiti',
      listaBlancaAyuda:
        'Intervalli come A-Z o 0-9 e caratteri singoli; un trattino alla fine è un trattino.',
      patron: 'Cosa ci si aspetta',
      patrones: {
        alfanumerico: 'Lettere e numeri',
        digitos: 'Solo numeri',
        letras: 'Solo lettere',
      },
      corregir: 'Correggi gli scambi tipici (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'scambi tipici corretti',
      preprocesar: "Migliora l'immagine prima di leggere",
      preprocesarAyuda:
        "Ingrandisce il testo piccolo, raddrizza l'immagine, rimuove il rumore e converte il testo chiaro su sfondo scuro.",
      verProcesada: 'Mostra immagine elaborata',
      ocultarProcesada: 'Nascondi immagine elaborata',
      preparando: "Preparazione dell'immagine…",
      procesado: {
        escala: 'ingrandita ×{n}',
        sinEscala: 'dimensione originale',
        invertida: 'colori invertiti',
        girada: 'raddrizzata di {grados}°',
        sinRuido: 'senza rumore',
        noDisponible:
          "Questa immagine non può essere migliorata (è troppo grande): verrà letta così com'è.",
      },
      codigos: 'Leggi anche codici QR e codici a barre',
      copiarAuto: 'Copia il testo negli appunti al termine',
      copiadoAuto: 'Testo letto e copiato negli appunti.',
      dudosas: 'Evidenzia le parole incerte ({n})',
      resaltar: 'Testo con le parole incerte evidenziate',
      confianzaPalabra: 'Affidabilità: {confianza}%',
      codigosTitulo: 'Codici letti',
      enlacesTitulo: 'Link e contatti trovati',
      tipos: {
        url: 'Link',
        correo: 'E-mail',
        telefono: 'Telefono',
      },
      abrir: 'Apri',
      historial: 'Ultime letture',
      historialAyuda:
        "Solo nella memoria di questa sessione: nulla viene salvato su disco e si cancella alla chiusura dell'app.",
      borrarHistorial: 'Cancella cronologia',
      restaurar: 'Vedi e copia',
      atajo: 'Scorciatoia globale «cattura e leggi»',
      atajoAyuda:
        "Con {atajo} scegli un'area dello schermo da qualsiasi programma e il suo testo viene letto qui. Viene registrata solo se la attivi.",
      atajoOcupado: 'Un altro programma usa già {atajo}: non è stata attivata.',
      atajoActivado: 'Scorciatoia attivata.',
      atajoDesactivado: 'Scorciatoia disattivata.',
      ayuda:
        'Legga il testo di un’immagine o di una schermata con Tesseract. Tutto avviene su questo computer: l’immagine non ne esce.',
      zona: 'Trascini, scelga o incolli un’immagine (Ctrl+V)',
      elegir: 'Scegli immagine…',
      cambiar: 'Cambia…',
      pegar: 'Incolla dagli appunti',
      sinImagenPortapapeles: 'Negli appunti non c’è nessuna immagine.',
      nombrePegada: 'Immagine incollata',
      nombreCaptura: 'Schermata',
      idiomas: 'Lingue del testo (fino a tre)',
      sinIdiomas: 'Installi almeno una lingua (in «Dati di lingua», più sopra) per poter leggere.',
      leer: 'Leggi testo',
      leyendo: 'Lettura…',
      cancelar: 'Annulla',
      consejo:
        'Il testo nitido, dritto e ben contrastato si legge meglio; le foto storte o sfocate falliscono più spesso.',
      resultado: 'Testo letto (può correggerlo)',
      vacio: 'Nessun testo trovato nell’immagine.',
      info: 'Affidabilità media: {confianza}% · {segundos} s',
      copiar: 'Copia',
      copiado: 'Testo copiato.',
      guardar: 'Salva come .txt…',
      guardado: 'Salvato in {ruta}.',
      datosTitulo: 'Dati di lingua (installi almeno una lingua)',
      datosAyuda:
        'Ogni lingua è un piccolo download facoltativo, verificato con l’impronta pubblicata dalla fonte ufficiale. Non si scarica nulla se non lo chiede.',
    },
    motoresLocales: {
      instalar: 'Installa',
      quitar: 'Rimuovi',
      instalado: 'Installato',
      instaladoVersion: 'Installato (versione {version})',
      bloqueado: 'Bloccato: nessuna impronta ufficiale',
      preparando: 'Preparazione…',
      descargando: 'Download e verifica… {pct}%',
      cancelar: 'Annulla il download',
      confirmarTitulo: 'Scarica {nombre}',
      confirmarTexto:
        'Verranno scaricati {tam} dalla fonte ufficiale e verificati con la loro impronta prima dell’installazione. È facoltativo: non si scarica altro e nulla di ciò che farà dopo esce dal suo computer.',
      confirmarSi: 'Scarica',
      quitarTitulo: 'Rimuovi {nombre}',
      quitarTexto: 'Verrà eliminato da questo computer. Potrà installarlo di nuovo quando vuole.',
      quitarSi: 'Rimuovi',
      listo: '{nombre} installato.',
      quitado: '{nombre} rimosso.',
    },
    promptWsl: {
      titulo: 'In WSL (Linux dentro Windows)',
      intro: p12It.wsl.intro,
      sinWsl:
        'WSL non è ancora pronto su questo computer: lo prepari prima con lo strumento «WSL».',
      sinDistros: 'WSL non ha ancora nessuna distribuzione installata.',
      distro: 'Distribuzione',
      programa: 'Programma',
      usuario: 'Utente Linux',
      porDefecto: 'predefinita',
      necesarios: 'Programmi necessari',
      hay: 'Presente',
      falta: 'Manca',
      faltan: (l: string) =>
        `Mancano nella distribuzione: ${l}. Li installi in un terminale WSL (chiedono la sua password di Linux) e torni qui:`,
      instalado: (n: string) => `${n} è installato per questo utente.`,
      noInstalado: (n: string) => `${n} non è installato per questo utente.`,
      comandoOficial: 'Comando ufficiale che verrà eseguito nella distribuzione:',
      aplicar: 'Applica in WSL',
      confirmarTitulo: (n: string, d: string) => `Installare ${n} in ${d}`,
      confirmarTexto:
        'L’installer ufficiale mostrato sopra verrà eseguito nella distribuzione, senza permessi di amministratore. Scarica il programma da GitHub e, se esiste già un file di configurazione della shell, l’installer ne conserva una copia prima di crearne uno nuovo. Può richiedere un paio di minuti.',
      confirmarSi: 'Sì, installa',
      instalando: 'Installazione… (può richiedere alcuni minuti)',
      instaladoOk: 'Installato. Ora può scegliere un tema.',
      yaEstaba: 'Era già installato.',
      temas: 'Tema',
      sinTemas: 'I temi compaiono quando il programma è installato.',
      temaAyuda: 'Alcuni temi (agnoster, per esempio) richiedono un Nerd Font nel terminale.',
      elegirTema: 'Scelga un tema',
      temaEnUso: (n: string) => `Tema in uso: ${n}`,
      quitar: 'Rimuovi il tema',
      abrirTerminal: 'Apri un nuovo terminale in questa distribuzione',
      sinUsuarios: 'Nessun utente trovato in /home di questa distribuzione.',
    },
    fuenteTerm: {
      titulo: 'Usare il carattere nei suoi terminali',
      ayuda:
        'I terminali non cambiano carattere da soli. Qui lo imposta in Windows Terminal e VS Code modificando una sola chiave della configurazione; il resto non viene toccato.',
      fuente: 'Carattere da usare',
      sinFuentes: 'Installi prima un Nerd Font dall’elenco qui sopra.',
      sinArchivo:
        'La configurazione non è stata trovata (il programma non è installato o non è mai stato aperto).',
      noEditable:
        'Quel file non si può modificare in sicurezza (una virgola o una graffa rotta?). Non viene scritto nulla: lo controlli a mano.',
      actual: (f: string) => `Carattere attuale: ${f}`,
      sinFuente: 'Nessun carattere impostato',
      usar: (n: string) => `Usa in ${n}`,
      propias: (n: number) =>
        `Profili con un proprio carattere: ${n}. Quelli non recepiranno la modifica.`,
      yaUsa: 'Usa già questo carattere.',
      notaVsCode:
        'In VS Code il nuovo carattere va per primo e quelli precedenti restano come alternativa.',
    },
    temasOmp: {
      titulo: 'Tema',
      ayuda:
        'Scelga un tema ufficiale di Oh My Posh. L’anteprima è approssimativa: le icone reali le disegna il suo carattere Nerd Font.',
      buscar: 'Cerca un tema',
      porOmision: 'Tema predefinito',
      enUso: (n: string) => `Tema in uso in questo profilo: ${n}`,
      elegido: (n: string) => `Tema scelto: ${n}`,
      sinResultados: 'Nessun tema corrisponde.',
      faltan:
        'I temi ufficiali non sono ancora stati scaricati (circa 150 KB dalla stessa versione ufficiale, con impronta verificata).',
      descargar: 'Scarica i temi',
      descargando: 'Download in corso…',
      alterados:
        'I temi scaricati sono cambiati dopo il download, quindi non vengono usati. Li scarichi di nuovo.',
      descargados: 'Temi scaricati.',
      siguiente:
        'Dopo aver scelto un tema, premi «Anteprima del profilo» per vedere esattamente cosa verrà scritto.',
      lista: 'Temi disponibili',
      aproximada: 'Vista approssimativa',
      sinPrograma: 'Installi prima Oh My Posh per scegliere un tema.',
    },
    archivoAjeno: {
      vistaPrevia: 'Anteprima della modifica',
      leyenda:
        'Le righe con − vengono rimosse e quelle con + vengono aggiunte; tutto il resto resta uguale.',
      sinCambios: 'È già così: non c’è nulla da cambiare.',
      escribir: 'Scrivi la modifica',
      deshacer: 'Annulla',
      deshacerAviso: (c: string) =>
        `Questo riporta TUTTO il file alla sua ultima copia (${c}): anche ciò che è cambiato dopo viene annullato, come mostra l’anteprima.`,
      volverCopia: 'Torna alla copia',
      hecho: 'Fatto.',
      hechoCopia: (c: string) => `Fatto. Copia di sicurezza: ${c}`,
      hechoDeshacer: 'Fatto: il file è tornato alla sua ultima copia.',
      nuevaTerminal:
        'Apra un nuovo terminale per vedere la modifica: quelli già aperti non la recepiscono.',
      abrirNueva: 'Apri un nuovo terminale',
      archivo: 'File',
      diffEtiqueta: 'Differenze del file',
    },
    descomprimir: {
      estados: {
        enlace: 'non creato (collegamento)',
        especial: 'non creato (speciale)',
        cifrada: 'con password',
        metodo: 'metodo non supportato',
        ruta: 'percorso pericoloso',
        duplicada: 'nome ripetuto',
      },
      bloqueos: {
        ruta: 'L’archivio contiene percorsi pericolosi (assoluti, con «..», di rete, nomi riservati di Windows o flussi «:»). È stato manomesso: non verrà estratto nulla.',
        duplicada:
          'Ci sono nomi ripetuti (senza distinguere le maiuscole): serve a sovrascrivere file durante l’estrazione. Non verrà estratto nulla.',
        cifrada: 'Contiene file protetti da password, che questo strumento non può aprire.',
        metodo: 'Usa un metodo di compressione che questo strumento non supporta.',
        entradas: 'Ha più voci del limite configurato (Avanzate).',
        bytes: 'Estratto peserebbe più del limite configurato (Avanzate).',
        proporcion: 'Il rapporto estratto/compresso è sospetto: sembra una bomba di compressione.',
      },
      ayuda:
        'Scelga un archivio compresso (ZIP, 7z, RAR, tar.gz, tar.bz2 o tar.xz) o lo trascini qui. Prima di estrarre vede tutto il contenuto con le dimensioni. Nulla viene scritto fuori dalla cartella di destinazione e nulla viene sovrascritto senza la sua conferma.',
      zona: 'Trascini qui l’archivio compresso',
      elegir: 'Scegli file…',
      cambiar: 'Cambia…',
      destino: 'Destinazione',
      destinoNueva: 'Nuova cartella accanto al file: {nombre}',
      elegirCarpeta: 'Scegli un’altra cartella…',
      usarNueva: 'Usa una nuova cartella',
      contenido: 'Contenuto',
      resumen: '{archivos} file e {carpetas} cartelle',
      omitidos: 'Collegamenti simbolici o file speciali che non verranno creati: {n}.',
      colNombre: 'Nome',
      colTam: 'Dimensione',
      mas: 'E altri {n} non mostrati.',
      pisaTitulo: 'Verrebbero sovrascritti {n} file',
      pisaTexto:
        'Questi file esistono già nella cartella di destinazione e l’archivio ne contiene altri con lo stesso nome.',
      pisaConfirmar: 'Sì, sovrascrivi questi {n} file',
      avanzado: 'Avanzate: limiti di sicurezza',
      limitesAyuda:
        'Proteggono dalle «bombe» di compressione: un file piccolo che occupa gigabyte una volta aperto. Aumenti i valori solo se si fida del file.',
      limiteMb: 'Dimensione totale massima (MB)',
      limiteEntradas: 'Numero massimo di voci',
      limiteProporcion: 'Rapporto massimo (estratto / compresso)',
      extraer: 'Estrai',
      extrayendo: 'Estrazione…',
      cancelar: 'Annulla',
      progreso: '{hechos} di {total} file · {bytes}',
      listo: 'Estratto in {ruta}: {archivos} file ({bytes}).',
      cancelado: 'Annullato. Quanto già estratto resta in {ruta} ({archivos} file, {bytes}).',
      formatos:
        'Si aprono ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 e tar.xz. Gli ZIP li legge l’applicazione stessa; gli altri il programma «tar» incluso in Windows (le versioni più vecchie di Windows 10 potrebbero non leggere 7z né RAR: in tal caso viene avvisato).',
      contrasena:
        'I file protetti da password non possono essere aperti qui. Rimuova la password con il programma che li ha creati.',
    },
    registroPasos: {
      titulo: 'Cosa è stato eseguito',
      ok: 'Riuscito',
      fallo: 'Non riuscito',
      noEjecutado: 'Non eseguito',
      desconocido: 'Sconosciuto',
    },
    promptTerminal: {
      intro:
        'Un «prompt» è la riga in cui scrive i comandi. Con Oh My Posh, Oh My Zsh o Oh My Bash appare con colori, icone e dati di Git. Scelga il suo sistema e segua i passaggi: i comandi sono quelli ufficiali e li incolla nel suo terminale. In Windows può farlo anche da WolfCore Dev, con anteprima e conferma.',
      sistema: 'Il suo sistema',
      detectar: 'Rileva il mio sistema',
      detectarAyuda:
        'Sceglie automaticamente il sistema operativo di questo computer, quello che sta usando ora.',
      detectado: (n) => `Sistema rilevato: ${n}`,
      esteEquipo: 'Questo computer',
      notaWsl:
        'Se usa WSL, scelga «Linux» e segua i passaggi all’interno della sua distribuzione (per esempio Ubuntu).',
      shell: 'La sua shell',
      shellAyuda:
        'Non sa quale usa? Esegua «echo $SHELL» nel terminale: la risposta termina con zsh o bash.',
      hacerloAqui: 'Farlo da WolfCore Dev',
      hacerloMano: 'Passo dopo passo con i comandi',
      requisitosTitulo: '1. Verifichi i requisiti',
      reqWin: 'Serve winget, incluso in Windows 10 e 11 aggiornati. Per verificarlo, esegua:',
      reqMac:
        'Servono Zsh e Git. Su macOS sono già inclusi (Git si installa con gli strumenti da riga di comando di Xcode). Verifichi con:',
      reqZshLinux:
        'Servono Zsh, Git, curl e unzip. Li installi con la riga della sua distribuzione (apt: Debian e Ubuntu; dnf: Fedora):',
      reqBash:
        'Servono Bash 4 o successivo, Git, curl e unzip. Controlli la versione e, se manca qualcosa, lo installi con la riga della sua distribuzione (apt: Debian e Ubuntu; dnf: Fedora):',
      instalarTitulo: '2. Lo installi',
      instWin: 'Installi Oh My Posh con winget, l’installatore ufficiale di Windows:',
      instZsh:
        'Esegua l’installatore ufficiale di Oh My Zsh. Scarica ed esegue uno script del progetto e conserva una copia del suo .zshrc attuale. Se preferisce controllarlo prima, lo legga sulla pagina ufficiale.',
      instBash:
        'Esegua l’installatore ufficiale di Oh My Bash. Scarica ed esegue uno script del progetto e conserva una copia del suo .bashrc attuale. Se preferisce controllarlo prima, lo legga sulla pagina ufficiale.',
      fuenteTitulo: '3. Installi un font Nerd Font',
      fuenteTexto:
        'Le icone del prompt richiedono un font Nerd Font, per esempio Meslo. Senza, vedrà dei quadratini al posto delle icone. Dopo averlo installato, lo scelga nelle impostazioni del terminale.',
      fuenteWin: 'Su Windows, con Oh My Posh già installato (senza amministratore):',
      fuenteMac: 'Su macOS, con Homebrew:',
      fuenteLinux:
        'Su Linux, scarichi Meslo dal progetto Nerd Fonts, la installi solo per il suo utente e aggiorni la cache dei font:',
      activarTitulo: '4. Lo attivi e scelga un tema',
      actWin:
        'Apra il suo profilo PowerShell, aggiunga questa riga in fondo, salvi e apra un nuovo terminale:',
      actZsh:
        'Apra «~/.zshrc», cambi la riga ZSH_THEME con il tema che preferisce (i temi sono sulla pagina ufficiale) e apra un nuovo terminale:',
      actBash:
        'Apra «~/.bashrc», cambi la riga OSH_THEME con il tema che preferisce (i temi sono sulla pagina ufficiale) e apra un nuovo terminale:',
      volverTitulo: '5. Come tornare indietro',
      volWin:
        'Tolga la riga oh-my-posh dal suo profilo (oppure usi «Rimuovi il blocco» nel pannello qui sopra) e, se vuole, lo disinstalli:',
      volZsh:
        'Questo comando rimuove Oh My Zsh e ripristina il suo .zshrc precedente. Poi apra un nuovo terminale:',
      volBash:
        'Questo comando rimuove Oh My Bash e ripristina il suo .bashrc precedente. Poi apra un nuovo terminale:',
      volShell: 'Se l’installatore ha cambiato la sua shell in Zsh e vuole tornare a Bash:',
      oficial: 'Siti ufficiali',
      aviso:
        'I comandi della guida vengono eseguiti nel suo terminale, non in WolfCore Dev: li legga prima di incollarli, perché alcuni scaricano ed eseguono uno script del progetto ufficiale. I pulsanti di WolfCore Dev (solo Windows) scrivono sempre con anteprima e la sua conferma.',
      pasoFuente: '1. Font (Nerd Font)',
      pasoTema: '2. Tema di Oh My Posh',
      pasoApariencia: '3. Aspetto di Windows Terminal',
    },
    contrasenas: {
      pestanaGenerar: 'Genera',
    },
    fuentesNerd: {
      titulo: 'Scegli una Nerd Font',
      ayuda:
        "Viene scaricata dalla release ufficiale di Nerd Fonts, ne viene verificata l'impronta SHA-256 e si installa solo per il tuo utente (senza amministratore). Poi sceglila nelle impostazioni del terminale o dell'editor.",
      vistaPrevia: 'Anteprima',
      sinVistaPrevia:
        "L'anteprima reale compare dopo l'installazione; nel frattempo viene usato il carattere monospazio di sistema.",
      instalada: 'Installata',
      delSistema: 'Installata nel sistema',
      noInstalada: 'Non installata',
      instalar: 'Installa',
      instalando: 'Download e installazione…',
      quitar: 'Rimuovi',
      quitarTitulo: (nombre: string) => `Rimuovere ${nombre}?`,
      quitarTexto:
        'Viene rimossa solo la copia del tuo utente (il valore nel registro e la tua cartella dei caratteri). Non si tocca nulla del sistema. Se un terminale la sta usando, la modifica si vedrà al riavvio.',
      instaladaOk: (nombre: string) =>
        `${nombre} installata. Sceglila nelle impostazioni del terminale.`,
      quitadaOk: (nombre: string) => `${nombre} rimossa.`,
      soloUsuario: 'I caratteri installati nel sistema non si possono rimuovere da qui.',
      buscar: 'Cerca un font…',
      filtro: 'Quali font mostrare',
      todas: (n) => `Tutti (${n})`,
      soloInstaladas: 'Installati',
      sinResultados: 'Nessun font corrisponde alla ricerca.',
      peso: 'Ogni font indica il peso del suo download.',
      quitarVariantes:
        'Per questo font si rimuovono anche le varianti Mono e Propo installate per il tuo utente.',
    },
    wsl: {
      comprobando: 'Verifica in corso…',
      noSePudoComprobar: 'Verifica non riuscita',
      rebHora: 'Ora prevista del riavvio:',
      dlgComando: 'Comando che verrà eseguito:',
      comprobar: 'Ricontrolla',
      rebTitulo: 'Serve un riavvio',
      rebTexto:
        'Windows deve riavviarsi per completare l’attivazione di WSL. Salvi prima il suo lavoro. WolfCore Dev non riavvia nulla da solo.',
      rebMasTarde: 'Riavvia più tardi',
      rebAhora: 'Riavvia ora…',
      rebRecordatorio: 'D’accordo: riavvii quando può. Fino ad allora WSL non funzionerà.',
      rebDlgTitulo: 'Riavviare il computer',
      rebDlgTexto:
        'Il computer si riavvierà tra 60 secondi e Windows chiuderà le applicazioni senza salvare le modifiche. Salvi e chiuda subito il suo lavoro. Nel frattempo può annullare da qui.',
      rebDlgBoton: 'Riavvia tra 60 secondi',
      rebProgramado: 'Riavvio programmato tra 60 secondi.',
      rebCancelar: 'Annulla riavvio',
      rebCancelado: 'Riavvio annullato.',
      listoTitulo: 'WSL pronto',
      listoTexto:
        'WSL è installato e funziona. Può aprire un terminale all’interno di una distribuzione.',
      listoSinDistro:
        'WSL funziona, ma non ha alcuna distribuzione. Ne scelga una al passo 2 e prema «Installa WSL…».',
      listoPrimera:
        'Se ha appena installato una distribuzione e non compare nell’elenco, la apra una volta dal menu Start (ad esempio «Ubuntu») per completarne la configurazione con un utente e una password.',
      paso2Intro:
        'Scelga cosa installare. Solo dopo la sua conferma, WolfCore Dev esegue «wsl.exe --install» con i privilegi di amministratore. Può anche attivare le funzionalità da sé, da Windows.',
      queInstalar: 'Cosa installare',
      soloMotor: 'Solo WSL, senza distribuzione (la scelgo dopo)',
      abrirCaracteristicas: 'Apri Funzionalità di Windows',
      instalar: 'Installa WSL…',
      dlgTitulo: 'Installare WSL',
      dlgInstalara: 'Verrà installato:',
      dlgEfecto:
        'Verranno attivate le funzionalità di Windows necessarie a WSL e scaricato ciò che ha scelto. Può richiedere diversi minuti e serve una connessione a internet.',
      dlgUac:
        'Windows chiederà i privilegi di amministratore (UAC). Con essi viene eseguito solo wsl.exe, dalla cartella System32 di Windows, con l’argomento «--install».',
      dlgReinicio:
        'Al termine sarà probabilmente necessario riavviare. WolfCore Dev non riavvia mai il computer da solo: decide lei quando.',
      dlgEntiendo:
        'Capisco che vengono richiesti i privilegi di amministratore e che può servire un riavvio',
      dlgBoton: 'Installa con i privilegi di amministratore',
      resInstalado: 'Installazione terminata. Se Windows lo richiede, riavvii per completare WSL.',
      resCancelado:
        'La richiesta dei privilegi di amministratore è stata annullata: non è stato installato nulla.',
      resTiempo:
        'Il tempo di attesa è scaduto. Non si sa fin dove sia arrivata; prema «Ricontrolla».',
      resFallo: 'L’installazione non è terminata correttamente. Controlli il registro qui sotto.',
      etapaNoInstalado: 'WSL non è ancora installato',
      etapaVirtualizacionApagada: 'Manca l’attivazione della virtualizzazione',
      etapaReinicioPendiente: 'Manca il riavvio del computer',
      etapaSinDistribucion: 'WSL è installato, ma senza alcuna distribuzione',
      etapaListo: 'WSL pronto',
      paso1: '1. Verificare i requisiti',
      paso2: '2. Installare WSL',
      paso3: '3. Riavviare il computer',
      paso4: '4. Usare WSL',
      reqArchivo: 'Programma wsl.exe',
      reqMotor: 'Motore WSL',
      reqMaquinaVirtual: 'Piattaforma macchina virtuale',
      reqSubsistema: 'Sottosistema Windows per Linux',
      reqVirtualizacion: 'Virtualizzazione nel firmware (BIOS/UEFI)',
      reqReinicio: 'Riavvio in sospeso in Windows',
      valEncontrado: 'Trovato',
      valNoEncontrado: 'Non trovato',
      valResponde: 'Risponde',
      valNoResponde: 'Non risponde',
      valActivada: 'Attivata',
      valDesactivada: 'Disattivata',
      valSi: 'Sì',
      valNo: 'No',
      valDesconocido: 'Sconosciuto',
      reqNota:
        'Ciò che appare come «Sconosciuto» non si è potuto leggere senza i privilegi di amministratore; non significa che ci sia un problema.',
      virtApagada:
        'La virtualizzazione è disattivata nel firmware (BIOS/UEFI) e WSL non può funzionare così. Non si cambia da Windows: riavvii, entri nella configurazione del firmware (di solito con Canc, F2 o F10 all’accensione) e attivi «Intel Virtualization Technology» o «SVM Mode» (AMD).',
      intro:
        'WSL permette di usare Linux dentro Windows. Questa guida l’accompagna passo dopo passo e non modifica nulla sul suo computer senza la sua conferma.',
      noDisponible: 'WSL non è disponibile su questo computer.',
      sinDistribuciones: 'WSL non ha alcuna distribuzione installata.',
      distribucion: 'Distribuzione',
      estado: 'Stato',
      version: 'Versione',
      porDefecto: 'Predefinita',
      interna: 'Interna di Docker Desktop: non si apre',
      abrirTerminal: 'Apri terminale',
      puertos:
        'WSL pubblica da sé le porte di una distribuzione su 127.0.0.1; WolfCore Dev non apre né inoltra porte.',
      abierta: 'Terminale aperto.',
      windowsTitulo: 'Opzioni di Windows',
      windowsTexto:
        'Sempre a portata di mano, qualunque sia lo stato di WSL: aprire la finestra Funzionalità di Windows o installare WSL con PowerShell come amministratore (Windows chiederà il permesso; prima confermi qui).',
      instalarPs: 'Installa WSL con PowerShell (amministratore)…',
      comandoPs: 'Comando equivalente, da eseguire tu in PowerShell come amministratore:',
      caracteristicasNo:
        'Impossibile aprire Funzionalità di Windows. La apra lei: faccia clic su Start, digiti «funzionalità di Windows» e scelga «Attiva o disattiva funzionalità di Windows».',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Creare un punto di ripristino',
      puntoDlgTexto:
        'Windows chiederà i privilegi di amministratore (UAC) per creare un punto di ripristino con Checkpoint-Computer. Non cambia nient’altro; se la Protezione sistema è disattivata, non viene creato.',
      puntoDlgBoton: 'Crea con i privilegi di amministratore',
      dlgTitulo: 'Passare da Windows Home a Pro',
      dlgPasos:
        'Con un’unica richiesta di privilegi di amministratore (UAC) verrà eseguito, in quest’ordine:',
      dlgClave:
        'La chiave è quella generica pubblica di Microsoft per l’aggiornamento di edizione; non è una licenza e non attiva Windows.',
      dlgReinicio:
        'Il cambio termina con un riavvio eseguito da Windows stesso (changepk.exe), non da WolfCore Dev, e può avvenire appena finito. Salvi il suo lavoro PRIMA di confermare.',
      dlgEntiendo: 'Capisco che Windows resterà non attivato finché non acquisterò una licenza',
      dlgBoton: 'Passa a Pro con i privilegi di amministratore',
      resHecho:
        'I passaggi sono stati eseguiti. Windows riavvierà il computer o le chiederà di riavviare per completare: salvi il suo lavoro.',
      resCancelado:
        'La richiesta dei privilegi di amministratore è stata annullata: non è stato modificato nulla.',
      resTiempo:
        'Il tempo di attesa è scaduto. Non si sa fin dove sia arrivato il cambio; controlli l’edizione.',
      resFallo: 'Il cambio non è terminato correttamente. Controlli il registro qui sotto.',
      aviso:
        'Questo cambia l’edizione in Pro con la chiave generica pubblica di Microsoft per l’aggiornamento di edizione (non è una licenza). Windows resterà in Pro NON ATTIVATO finché non acquisterà e inserirà una licenza originale di Windows Pro.',
      antesTitulo: 'Prima di iniziare',
      antesTexto:
        'Salvi e chiuda il suo lavoro: Windows si riavvia durante il cambio. Le consigliamo di creare prima un punto di ripristino.',
      puntoBoton: 'Crea punto di ripristino',
      puntoAyuda:
        'Richiede i privilegi di amministratore. Funziona solo se la Protezione sistema è attiva sull’unità di Windows.',
      puntoCreado: 'Punto di ripristino creato.',
      puntoApagada:
        'Impossibile crearlo: la Protezione sistema sembra disattivata. Può attivarla in «Protezione sistema», oppure continuare senza punto di ripristino a suo rischio.',
      puntoCancelado:
        'La richiesta dei privilegi di amministratore è stata annullata: nessun punto di ripristino creato.',
      puntoTiempo:
        'Il tempo di attesa è scaduto: non si sa se sia stato creato. Controlli in «Protezione sistema».',
      puntoFallo: 'Non è stato possibile creare il punto di ripristino.',
      cambiar: 'Passa a Windows Pro…',
      releer: 'Ricontrolla l’edizione',
      intro:
        'Mostra l’edizione di Windows di questo computer e, se è Home, la guida a passare a Pro. Leggere l’edizione non richiede privilegi di amministratore.',
      edicion: 'Edizione',
      home: 'Windows Home',
      pro: 'Pro o superiore',
      otra: 'Altra edizione',
      noLeida: 'Impossibile leggere l’edizione di Windows.',
      guiaHome:
        'Questo computer ha Windows Home. Può passare a Pro da qui, ma legga prima cosa comporta.',
      pasos:
        'Al termine e dopo il riavvio, Windows sarà in Pro, non attivato. Per attivarlo, acquisti e inserisca una licenza originale di Windows Pro in Impostazioni › Attivazione.',
      abrir: 'Acquista o inserisci una licenza (Attivazione)',
      noAbrio: 'Impossibile aprire. Apra Impostazioni › Sistema › Attivazione.',
      yaPro: 'Questo computer ha già un’edizione Pro o superiore.',
      sinClaves:
        'WolfCore Dev non include attivatori né strumenti di terzi e non chiede né salva mai chiavi del prodotto. Usa solo la chiave generica pubblica di Microsoft per cambiare edizione, che non è una licenza.',
      version: 'Versione',
      compilacion: (c: string) => `build ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: il passaggio a Pro spesso non riesce',
      soloIdiomaTexto:
        "Questa edizione (Home Single Language) è preinstallata su molti portatili. Con la chiave generica di Windows Pro, Windows di solito rifiuta la modifica con un errore, perché questa edizione non supporta l'aggiornamento tramite chiave generica. Opzioni, nessuna obbligatoria:",
      soloIdiomaOpciones: [
        'Provare comunque: se non riesce non si danneggia nulla e in alcune versioni funziona.',
        "Acquistare una licenza di Windows Pro e inserirla in Impostazioni › Attivazione: Windows esegue l'aggiornamento con quella licenza.",
        'Restare su Home se non servono le funzioni di Pro: WSL 2 e Docker Desktop funzionano su Home.',
      ],
      proteccionTitulo: 'Protezione del sistema',
      proteccionQue:
        'La Protezione del sistema è la funzione di Windows che conserva copie dello stato del sistema (punti di ripristino). Se il cambio di edizione va male, questa copia consente di tornare indietro.',
      proteccionPorque:
        'È importante attivarla prima di cambiare edizione: senza di essa non è possibile creare il punto di ripristino e, se qualcosa va storto, non ci sarà alcuna copia a cui tornare.',
      proteccionEstado: 'Stato',
      proteccionActiva: 'Attivata',
      proteccionApagada: 'Disattivata',
      proteccionDesconocida: 'Impossibile verificare',
      proteccionReleer: 'Verifica di nuovo',
      proteccionDirectiva:
        "Un criterio di questo computer (della sua organizzazione o dell'amministratore) la tiene disattivata: non è possibile attivarla dalla finestra di Windows.",
      proteccionPasosTitulo: 'Come attivarla',
      proteccionPasos: [
        'Prema Win + R, digiti SystemPropertiesProtection e prema Invio (oppure usi il pulsante qui sotto).',
        "In «Impostazioni di protezione» scelga l'unità C: (Sistema).",
        'Faccia clic su «Configura…».',
        'Selezioni «Attiva protezione sistema».',
        'In «Utilizzo massimo» lasci tra il 5% e il 10% del disco.',
        'Faccia clic su «OK» e chiuda la finestra. Poi faccia clic su «Verifica di nuovo».',
      ],
      proteccionAbrir: 'Apri Protezione del sistema',
      proteccionNoAbrio:
        'Impossibile aprirla. Prema Win + R, digiti SystemPropertiesProtection e prema Invio.',
      puntoTitulo: 'Punto di ripristino',
      puntoNecesitaProteccion:
        'Attivi prima la Protezione del sistema (sopra): se è disattivata non è possibile creare il punto e non viene richiesto alcun permesso.',
      puntoReciente:
        'Esiste già un punto recente; Windows ne crea solo uno ogni 24 ore. Quel punto consente di tornare indietro, può continuare.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Attenzione: il criterio attuale è più restrittivo di quello di fabbrica (AllSigned o impostato esplicitamente). Passare a RemoteSigned RIDUCE la sicurezza del suo utente: gli script locali non richiederanno più la firma.',
      politica: 'Criteri di esecuzione di PowerShell',
      politicaBloquea: (politica: string) =>
        `PowerShell non consente di eseguire il suo profilo (criterio attuale: ${politica}), quindi Oh My Posh non compare.`,
      politicaDirectiva:
        'Un criterio della sua organizzazione imposta questa regola: WolfCore Dev non può modificarla.',
      politicaCorregir: 'Consenti il mio profilo (RemoteSigned, solo il mio utente)',
      politicaExplica:
        'Il criterio passerà a RemoteSigned solo per il suo utente (senza amministratore): i suoi script, come il profilo, potranno essere eseguiti e gli script scaricati da Internet continueranno a richiedere una firma. Non viene toccato nulla del computer né degli altri utenti.',
      politicaSi: 'Sì, modificala per il mio utente',
      politicaHecha:
        'Fatto: PowerShell ora può eseguire il suo profilo. Apra un nuovo terminale per verificare.',
      politicaSigue:
        "Il criterio continua a bloccare il profilo: forse un'altra regola del computer lo imposta. Provi in un nuovo terminale.",
      fuenteInstalar: 'Installa il font Meslo',
      fuenteInstalando: 'Installazione del font…',
      fuenteInstalada:
        'Font installato. Scelga «MesloLGM Nerd Font» nelle impostazioni del terminale e apra un nuovo terminale.',
      fuenteAviso:
        'Il pulsante scarica il font Meslo (Nerd Font) da GitHub, dal progetto ufficiale Nerd Fonts, con lo stesso Oh My Posh e lo installa solo per il suo utente, senza amministratore. Serve Internet.',
      fuenteSitio: 'Apri nerdfonts.com',
      abrirTerminal: 'Apri terminale',
      intro:
        'Oh My Posh mostra in PowerShell un prompt colorato con informazioni su Git. WolfCore Dev lo scarica dalla release ufficiale (con impronta verificata) e scrive solo un blocco contrassegnato nel suo profilo, con anteprima e copia.',
      programa: 'Programma',
      instalado: (version: string) => `Installato (versione ${version})`,
      noInstalado: 'Non installato',
      alterado: 'Il file è cambiato dopo l’installazione, quindi non verrà usato. Lo reinstalli.',
      instalar: 'Installa Oh My Posh',
      instalando: 'Installazione…',
      perfil: 'Profilo PowerShell',
      perfilNoInstalado: 'non installato',
      vistaPrevia: 'Anteprima del profilo',
      sinCambios: 'Nessuna modifica: il profilo è già così.',
      poner: 'Scrivi nel profilo',
      quitar: 'Rimuovi il blocco',
      aplicado: 'Profilo aggiornato. Apra un nuovo terminale per vederlo.',
      copia: (ruta: string) => `Copia del profilo precedente: ${ruta}`,
      fuente: 'Font Nerd Font',
      fuenteDetectada: 'Su questo computer è installata una Nerd Font.',
      fuenteNo: 'Nessuna Nerd Font rilevata: senza, le icone di Oh My Posh appaiono come quadrati.',
      fuenteGuia:
        'Se preferisce farlo a mano, esegua questo comando in PowerShell (senza amministratore) o scarichi un font da nerdfonts.com. Poi lo scelga nelle impostazioni del terminale.',
      nota: 'WolfCore Dev non esegue mai il suo profilo: scrive solo il blocco tra i contrassegni di WolfCore Dev e il resto resta uguale.',
      hayBloque: 'Questo profilo ha già il blocco di WolfCore Dev.',
    },
    conversor: {
      motorAyudaResumen: 'Cosa converte WolfCore Dev da solo e cosa aggiunge LibreOffice',
      necesitaMotor: 'Richiede LibreOffice',
      aproximada: "L'impaginazione può cambiare",
      variasPaginas: "Un PDF di più pagine viene salvato come .zip con un'immagine per pagina.",
      avisoMotor:
        "Questa conversione richiede LibreOffice. Scaricalo qui sotto (motore opzionale) o scegli un'altra conversione.",
      cancelar: 'Annulla conversione',
      pdfTitulo: 'Strumenti PDF',
      pdfAyuda:
        'Tutto avviene su questo computer e si crea sempre un nuovo file: gli originali non vengono toccati.',
      unir: 'Unisci PDF',
      unirAyuda: "Unisce più PDF in uno, nell'ordine dell'elenco.",
      dividir: 'Dividi PDF',
      dividirAyuda: 'Divide un PDF per pagine o intervalli; più parti vanno in un .zip.',
      comprimir: 'Comprimi PDF',
      comprimirAyuda: 'Lo salva di nuovo più leggero; se non pesa meno, non crea nulla.',
      rotar: 'Ruota PDF',
      rotarAyuda: 'Ruota tutte le pagine o solo quelle indicate.',
      agregarPdf: 'Aggiungi PDF',
      subir: 'Su',
      bajar: 'Giù',
      paginas: 'Pagine (facoltativo)',
      paginasAyuda: 'Ad esempio 1-3, 5. Vuoto: tutte le pagine (in Dividi, una parte per pagina).',
      grados: 'Rotazione',
      unirBoton: 'Unisci e salva…',
      dividirBoton: 'Dividi e salva…',
      rotarBoton: 'Ruota e salva…',
      motorTitulo: 'Motore LibreOffice (opzionale)',
      motorSistema: 'Uso del LibreOffice installato su questo computer.',
      motorPropio: (v: string) => `Uso del LibreOffice scaricato da WolfCore Dev (${v}).`,
      motorNinguno:
        "Non c'è un motore LibreOffice: sono disponibili solo le conversioni che WolfCore Dev fa da solo.",
      motorAyuda:
        "Senza il motore, WolfCore Dev converte da solo: Word in HTML, Markdown e testo; Excel e CSV tra loro; Markdown e HTML in PDF; PDF in testo, JPG e PNG; e immagini tra loro. Con LibreOffice si aggiungono Word in PDF e ODT, Excel in PDF, ODS e HTML, PowerPoint in PDF, ODS in Excel, PDF e CSV, e PDF in Word (l'impaginazione può cambiare).",
      motorOficial:
        "Viene scaricato l'MSI ufficiale di The Document Foundation, se ne verifica l'impronta SHA-256 e lo si estrae senza installarlo (senza amministratore).",
      motorDescargar: (mb: number) => `Scarica LibreOffice (${mb} MB)`,
      motorDescargando: 'Download e preparazione… può richiedere diversi minuti.',
      motorQuitar: 'Rimuovi il motore scaricato',
      motorListo: 'LibreOffice è pronto per convertire.',
      motorQuitado: 'Motore rimosso.',
      cuadriculaGrados90: '90° a destra',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° a sinistra',
      avisoLibreOfficeResumen: 'Questa conversione usa LibreOffice, già installato',
    },
    bom: {
      explicacionResumen: 'Mostra quali file hanno un BOM e conserva una copia prima di pulire',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `«${nombre}» non è un nome né un IP valido: usi lettere senza accenti, numeri e trattini (senza spazi né simboli).`,
      comodinInvalido: (nombre: string): string =>
        `«${nombre}» non è un carattere jolly valido: usi *. all’inizio e un dominio di due o più parti (ad esempio *.misito.test).`,
      ipInvalida: (nombre: string): string =>
        `«${nombre}» non è un IP valido: ogni numero va da 0 a 255.`,
      demasiadoLargo: (nombre: string): string =>
        `«${nombre}» è troppo lungo: al massimo 253 caratteri in totale e 63 per ogni parte tra i punti.`,
      sinCa:
        'Manca l’autorità di certificazione (CA) di WolfCore Dev: la installi per poter emettere certificati.',
      instalarCa: 'Installa la CA',
      explicacionResumen: 'Firma un certificato con la CA locale di WolfCore Dev',
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'Questa cartella può essere modificata da un programma senza permessi di amministratore; aggiungerla al PATH di sistema è rischioso.',
        abrirRespaldo: 'Apri la copia come proposta',
        respaldoAjeno:
          'Questa copia è di una sessione precedente: non si applica con un solo clic. Aprila come proposta e salvala nel modo normale (anteprima, «Sì» e permesso di amministratore).',
        rutaRealDe: 'Percorso reale: {ruta}',
        deshacerVista: 'Questo è ciò che verrà salvato se confermi:',
        razones: {
          vacia: 'vuota',
          punto_y_coma: 'contiene «;»',
          comillas: 'contiene virgolette',
          control: 'contiene caratteri di controllo',
          caracteres: 'contiene caratteri non validi (< > | ? *)',
          porcentaje: 'un «%» senza coppia',
          larga: 'è troppo lunga',
        },
        ayuda:
          'Ogni riga è una cartella del PATH. «Valore» è ciò che è salvato (con %VARIABILI%) e «Percorso reale» è il risultato dopo l’espansione. Le modifiche non vengono salvate finché non preme «Salva».',
        ambitoUsuario: 'Utente',
        ambitoSistema: 'Di sistema',
        sistemaAviso:
          'Il PATH di sistema riguarda tutti gli utenti di questo computer. Qui è in sola lettura: per modificarlo premere «Modifica» e, al salvataggio, confermare con «Sì» e accettare il permesso di amministratore di Windows.',
        editarSistema: 'Modifica',
        colValor: 'Valore',
        colReal: 'Percorso reale',
        colEstado: 'Stato',
        noExiste: 'Non esiste',
        repetida: 'Duplicata',
        sinVariable: 'Variabile non definita',
        red: 'Percorso di rete (non verificato)',
        subir: 'Su',
        bajar: 'Giù',
        editar: 'Modifica',
        borrar: 'Rimuovi',
        aceptar: 'OK',
        anadirCarpeta: 'Aggiungi cartella…',
        anadirEscrita: 'Oppure scriva un percorso o %VARIABILE%\\cartella',
        anadir: 'Aggiungi',
        quitarInexistentes: 'Rimuovi inesistenti ({n})',
        quitarRepetidas: 'Rimuovi duplicate ({n})',
        recargar: 'Ricarica',
        abrirVariables: 'Apri Variabili d’ambiente',
        resultado: 'Risultato',
        longitud: '{n} di {max} caratteri',
        longitudAviso: 'Oltre {n} caratteri: alcuni programmi datati lo troncano.',
        excede: 'Supera il massimo di {n} caratteri: impossibile salvare. Rimuova delle voci.',
        cambios: 'Modifiche',
        agregada: 'Aggiunta',
        quitada: 'Rimossa',
        movida: 'Spostata',
        sinCambios: 'Nessuna modifica non salvata.',
        invalida: 'Voce non valida: {razon}',
        guardar: 'Salva',
        cancelar: 'Annulla',
        deshacer: 'Annulla l’ultimo salvataggio',
        respaldoFecha: 'Ultimo backup: {fecha}',
        guardado: 'Salvato. È stato creato un backup datato del valore precedente.',
        terminales: 'I terminali già aperti non vedono la modifica: ne apra uno nuovo.',
        sistemaTitulo: 'Modificare il PATH di SISTEMA?',
        sistemaTexto:
          'Riguarda tutti gli utenti di questo computer. Windows chiederà il permesso di amministratore. Prima viene salvata una copia datata del valore attuale e potrà annullare da qui.',
        sistemaSi: 'Sì, modifica il PATH di sistema',
        deshacerTitulo: 'Annullare l’ultimo salvataggio?',
        deshacerTexto:
          'Verrà ripristinato il valore del backup del {fecha}. Anche il valore attuale viene salvato, quindi potrà annullare di nuovo.',
        deshacerSi: 'Sì, annulla',
        vacio: 'Il PATH è vuoto.',
      },
      discos: {
        repuestoValor: '{n} % (allarme del produttore: {u} %)',
        ficha: {
          estimadoWolf: 'Stima di WolfCore',
          estados: {
            ok: 'Corretto',
            atencion: 'Attenzione',
            critico: 'Critico',
            sinDato: 'Nessun dato',
          },
          recomendacion: {
            excelente: 'Non serve fare nulla. Mantenga il suo backup abituale.',
            buena:
              'Continui a fare il backup di ciò che conta e controlli questa schermata di tanto in tanto.',
            regular: 'Faccia presto un backup e controlli questo disco più spesso.',
            mala: 'Faccia subito un backup di tutto ciò che è importante e pianifichi la sostituzione.',
            noDisponible:
              'Senza dati non si può consigliare nulla di concreto; faccia i backup come sempre.',
          },
          explicacion: {
            excelente:
              'Il disco è in ottime condizioni: Windows non rileva problemi e non ci sono segni di usura.',
            buena:
              'Il disco funziona bene. C’è una normale usura dovuta all’uso, ma nulla di preoccupante.',
            regular:
              'Il disco presenta avvisi (usura, temperatura o errori). Funziona ancora, ma conviene tenerlo d’occhio.',
            mala: 'Il disco mostra segnali seri di guasto. Potrebbe smettere di funzionare in qualsiasi momento.',
            noDisponible:
              'Windows non ha fornito dati sufficienti per valutare questo disco. Può provare la lettura con permessi di amministratore.',
          },
          niveles: {
            excelente: 'Eccellente',
            buena: 'Buona',
            regular: 'Discreta',
            mala: 'Scarsa',
            noDisponible: 'Non disponibile',
          },
          salud: 'Salute',
          rendimiento: 'Prestazioni',
          estimado: 'Stimato',
          tiempoEncendido: 'Tempo di accensione (giorni)',
          escrito: 'Dati scritti in totale',
          escritoMotivo:
            'Windows non fornisce questo dato senza un programma completo di lettura S.M.A.R.T. Questo strumento non installa nulla né chiede altri permessi per ottenerlo.',
          vidaRestante: 'Vita residua stimata (anni)',
          vidaAgotada: 'Esaurita',
          vidaSinBase: 'Non ancora stimabile: l’usura misurata è 0 % o mancano dati.',
          vidaHdd: 'Non applicabile: un disco rigido non segnala l’usura.',
          vidaUsada: 'Vita utile consumata',
          estimacion:
            'Salute e prestazioni sono stime indicative calcolate con ciò che fornisce Windows (stato, temperatura, errori e usura). Non sono un valore del produttore né un test di velocità.',
          rendimientoSin: 'Senza lettura di temperatura o errori non c’è base per stimarlo.',
          atributos: 'Attributi forniti da Windows (tipo S.M.A.R.T.)',
          colAtributo: 'Attributo',
          colValor: 'Valore',
          colEstado: 'Stato',
        },
        titulo: 'Stato di salute dei dischi',
        intro:
          'Lo stato di ogni disco secondo Windows, senza installare nulla. Sola lettura: sui dischi non viene modificato nulla.',
        actualizar: 'Aggiorna',
        leerAdmin: 'Leggi con permessi di amministratore',
        leerAdminAyuda:
          'Windows chiederà il suo permesso (UAC) solo quando preme questo pulsante. Legge soltanto dati e non avviene mai in automatico.',
        sinDiscos: 'Windows non ha segnalato alcun disco fisico.',
        numeroDisco: 'Disco {n}',
        unidades: 'Unità: {u}',
        sinUnidades: 'Senza lettera di unità',
        formato: {
          particion: 'Tabella delle partizioni',
          sistemaArchivos: 'File system',
          ayuda: {
            gpt: 'GPT è il formato moderno: supporta dischi oltre 2 TB e molte partizioni, ed è quello dei computer con avvio UEFI.',
            mbr: 'MBR è il formato più vecchio: sfrutta solo fino a 2 TB e 4 partizioni primarie; lo usano i computer con avvio BIOS classico.',
            raw: 'RAW: il disco non è inizializzato (non ha ancora una tabella delle partizioni).',
          },
        },
        datosWolf: 'Dati di WolfCore Dev',
        proyectos: 'Progetti',
        tipoDesconocido: 'Tipo non indicato',
        veredictos: {
          bien: 'Buono',
          atencion: 'Attenzione',
          critico: 'Critico',
          no_disponible: 'Non disponibile',
        },
        motivos: {
          repuesto_bajo:
            "La riserva disponibile dell'NVMe è scesa al {repuesto} % (l'allarme del produttore è al {umbralRepuesto} %).",
          errores_medio: 'Il disco NVMe registra {medio} errori di supporto e integrità dei dati.',
          aviso_nvme:
            'Il disco NVMe ha attivato il proprio avviso critico (riserva bassa, temperatura, affidabilità ridotta o sola lettura).',
          estado_warning: 'Windows segnala lo stato «Warning» (avviso).',
          estado_unhealthy: 'Windows segnala lo stato «Unhealthy» (con guasti).',
          estado_operacional: 'Lo stato operativo indica un guasto ({estado}).',
          errores_sin_corregir:
            'Ci sono errori non corretti (lettura: {lectura}, scrittura: {escritura}).',
          prediccion_fallo: 'Il disco prevede un guasto (SMART).',
          desgaste: 'Usura del {desgaste}% (soglia: {umbral}%).',
          temperatura: 'Temperatura di {temperatura} °C (limite: {limite} °C).',
          errores_corregidos_suben:
            'Gli errori di lettura corretti sono aumentati rispetto alla lettura precedente ({cantidad} in totale).',
        },
        contadores: {
          repuesto: 'Riserva disponibile (NVMe)',
          usoVida: 'Vita utile usata (NVMe)',
          erroresMedio: 'Errori di supporto e integrità (NVMe)',
          datosLeidos: 'Dati letti in totale (NVMe)',
          apagados: 'Spegnimenti non sicuri (NVMe)',
          temperatura: 'Temperatura',
          desgaste: 'Usura',
          lecturaCorregidos: 'Errori di lettura corretti',
          lecturaNoCorregidos: 'Errori di lettura non corretti',
          escrituraCorregidos: 'Errori di scrittura corretti',
          escrituraNoCorregidos: 'Errori di scrittura non corretti',
          horas: 'Ore di accensione',
          prediccion: 'Previsione di guasto',
        },
        noDisponible: 'Non disponibile',
        noDisponibleMotivo: 'Non disponibile ({motivo})',
        motivoSin: {
          admin: 'richiede permessi di amministratore',
          bus: 'questo tipo di connessione (USB o RAID) non espone contatori',
          no_soportado: 'il disco o il suo controller non li supporta',
          no_leidos: 'Windows non ha restituito valori',
        },
        prediccionSin: {
          sin_acceso: 'richiede permessi di amministratore',
          no_disponible: 'questo computer non la offre',
        },
        prediccionSinFallo: 'Nessun guasto previsto',
        prediccionFallo: 'Guasto previsto',
        bienSoloEstado: 'Buono (solo lo stato indicato da Windows)',
        noAplicaHdd: 'Non applicabile (HDD)',
        ultimoDatoAdmin: 'Ultimi dati con permessi di amministratore: {fecha}',
        ultimoDatoContadores: 'Ultimi dati dei contatori: {fecha}',
        horasValor: '{n} h',
        criterios: {
          titulo: 'Come viene deciso il verdetto?',
          critico:
            'Critico: Windows segnala lo stato Warning o Unhealthy oppure un guasto operativo, ci sono errori non corretti o il disco prevede un guasto.',
          atencion:
            'Attenzione: usura del {desgaste}% o superiore, temperatura oltre il massimo del produttore (in sua assenza, {ssd} °C o più su SSD e NVMe, {hdd} °C o più su HDD) oppure errori di lettura corretti in aumento rispetto alla lettura precedente.',
          bien: 'Buono: stato Healthy e nessuna delle condizioni precedenti.',
          noDisponible: 'Non disponibile: Windows non ha fornito dati sufficienti su quel disco.',
        },
        sinAdmin: {
          titulo: 'Alcuni dati li vede solo un amministratore',
          texto:
            'Windows fornisce temperatura, ore di utilizzo ed errori di lettura soltanto a un programma con permessi di amministratore. Per questo «Prestazioni» e altri dati risultano «Non disponibile». Non è un guasto del disco.',
          conocido:
            'Anche senza questi permessi si conoscono: modello, tipo, connessione, dimensione, partizioni e stato di salute (sopra).',
        },
        leidoAdmin: 'Dati letti con permessi di amministratore.',
        requiereAdminAviso:
          'Alcuni dati richiedono permessi di amministratore. Può leggerli con il pulsante qui sopra: Windows chiederà il suo permesso solo allora.',
        nota: 'Questa lettura è indicativa e non garantisce nulla: un buon segnale non impedisce un guasto. Conservi copie di sicurezza di ciò che è importante.',
        privacidad: 'I numeri di serie e gli identificatori univoci non vengono letti né mostrati.',
      },
      eventosDisco: {
        titulo: 'Eventi del disco',
        intro:
          'Voci del registro System di Windows relative ai dischi negli ultimi {dias} giorni. Sola lettura.',
        actualizar: 'Aggiorna gli eventi',
        copiar: 'Copia gli eventi',
        copiado: 'Eventi copiati',
        vacio: 'Non ci sono eventi del disco negli ultimi {dias} giorni.',
        sinDisco: 'Disco non indicato',
        disco: 'Disco {n}',
        unidad: 'Unità {u}',
        gravedad: {
          info: 'Informativo',
          aviso: 'Avviso',
          critico: 'Critico',
        },
        explicaciones: {
          disco_7: 'Il disco ha un blocco difettoso.',
          disco_11: 'Il controller ha rilevato un errore sul disco.',
          disco_51: 'Si è verificato un errore sul disco durante un’operazione di paging.',
          disco_52: 'Il disco prevede che si guasterà.',
          disco_55: 'È stata rilevata una corruzione nel file system di un’unità.',
          disco_129: 'Windows ha dovuto reimpostare il controller del disco perché non rispondeva.',
          disco_98: 'Windows ha controllato il volume ed è in buono stato.',
          disco_140:
            'Il sistema non è riuscito a scrivere i dati nel registro delle transazioni del volume; potrebbe verificarsi un danneggiamento.',
          disco_153: 'Un’operazione del disco è fallita ed è stata ritentata.',
          disco_157: 'Il disco è stato scollegato in modo imprevisto.',
        },
        tope: 'Vengono mostrati al massimo {n} eventi.',
        cabeceraCopia: 'Eventi del disco (ultimi {dias} giorni)',
      },
      equipo: {
        titulo: 'Il mio computer',
        copiarResumen: 'Copia riepilogo',
        resumenCopiado: 'Riepilogo copiato',
        privacidad: 'Il riepilogo non include numeri di serie né identificatori univoci.',
        desconocido: 'sconosciuto',
        sinGpu: 'Nessuna rilevata',
        so: 'Sistema operativo',
        cpu: 'Processore',
        ram: 'Memoria RAM',
        gpu: 'Scheda grafica',
        placa: 'Scheda madre',
        disco: 'Disco {u}',
        compilacion: 'build {n}',
        nucleosHilos: '{n} core, {h} thread',
        ramDetalle: '{total} in totale, {libre} liberi',
        vram: '{v} di VRAM',
        discoDetalle: '{libre} liberi su {total}',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Riepilogo del computer · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Riepilogo del computer · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: 'Foglio di calcolo',
        word: 'Documento di testo',
        powerpoint: 'Presentazione',
        pdf: 'Documento PDF',
        imagen: 'Immagine',
        audio: 'Audio',
        video: 'Video',
        comprimido: 'File compresso',
        codigo: 'Codice',
        texto: 'Testo',
        ejecutable: 'Programma o script',
        basedatos: 'Database',
        carpeta: 'Cartella',
        otro: 'File',
      },
      cambiar: 'Cambia file',
      sueltaOtro: 'Oppure trascini qui un altro file o cartella.',
      zona: 'Trascini qui un file o una cartella per vederne le informazioni. Viene solo letto: non viene modificato nulla.',
      soltarEnVentana: 'Rilasci per vedere le informazioni',
      ruta: 'Percorso',
      mime: 'Tipo MIME',
      creado: 'Creato',
      accedido: 'Ultimo accesso',
      atributos: 'Attributi',
      soloLectura: 'Sola lettura',
      oculto: 'Nascosto',
      ninguno: 'Nessuno',
      dimensiones: 'Dimensioni',
      sensible: 'File sensibile: ne vengono mostrati i dati, mai il contenuto.',
      esArchivo: 'File',
      esCarpeta: 'Cartella',
      tamanoTotal: 'Dimensione totale',
      archivos: 'File',
      carpetas: 'Sottocartelle',
      analizando: 'Analisi della cartella…',
      cancelar: 'Annulla',
      cancelado: 'Analisi annullata.',
      abrirDisco: 'Apri in Utilizzo del disco',
      incompleto:
        'Alcuni elementi non sono stati conteggiati: collegamenti, accessi negati o cartelle troppo grandi.',
      raizUnidadTitulo: 'Analizzare l’intera unità?',
      raizUnidadTexto:
        'Sta per analizzare {ruta}, un’unità intera. Può richiedere molto tempo e scorre tutto il contenuto. Continuare?',
      raizUnidadAnalizar: 'Analizza',
    },
    chmod: {
      permisos: 'Permessi',
      propietario: 'Proprietario',
      grupo: 'Gruppo',
      otros: 'Altri',
      leer: 'Lettura (r)',
      escribir: 'Scrittura (w)',
      ejecutar: 'Esecuzione (x)',
      especiales: 'Bit speciali',
      setuid: 'setuid: viene eseguito con i permessi del proprietario',
      setgid:
        'setgid: viene eseguito con i permessi del gruppo; su una cartella, ciò che vi si crea eredita il gruppo',
      sticky: 'sticky: solo il proprietario può eliminare nella cartella',
      habituales: 'Valori comuni',
      octal: 'Ottale',
      simbolico: 'Simbolico',
      octalInvalido: 'Inserisca 3 o 4 cifre da 0 a 7 (per esempio 755).',
      simbolicoInvalido: 'Inserisca 9 caratteri come rwxr-xr-x.',
      ejemplo: 'Esempio',
      archivo: 'Nome del file',
      archivoPorDefecto: 'file',
      nota: 'Su Windows non si applica; serve per i server Linux e macOS.',
      avisoOtros:
        'Qualsiasi utente del server potrebbe modificarlo: eviti di dare scrittura a «altri».',
    },
    lista: {
      ...p8It.lista,
      terminalRemota: terminalRemotaIt.lista,
      grabadorTerminal: r21It.terminal.lista,
      grabadorVoz: r21It.voz.lista,
      agenda: agendaIt.lista.agenda,
      reloj: agendaIt.lista.reloj,
      editorPdf: editoresIt.lista,
      utilidadesTerminal: piezasTerminalIt.lista,
      github: r19It.githubFicha,
      editarIa: r19It.editarIaFicha,
      crearImagenes: r19It.crearImagenesFicha,
      revisarProyecto: r19It.revisarFicha,
      saludDiscos: {
        nombre: 'Salute dei dischi',
        descripcion: 'Stato di ogni disco, i suoi eventi e come si decide il verdetto.',
      },
      analizadorUrl: {
        nombre: 'Analizzatore di URL',
        descripcion:
          'Scomponga un URL, modifichi i parametri e individui tracciamento e link sospetti, senza uscire da questo computer.',
      },
      areaJuego: {
        nombre: 'Area di prova del codice',
        descripcion: p11eIt.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Da voce a testo',
        descripcion:
          'Trascrivere un audio o la sua voce con whisper.cpp, senza inviare nulla fuori da questo computer.',
      },
      textoAVoz: {
        nombre: 'Da testo a voce',
        descripcion:
          'Ascoltare un testo con voci neurali naturali che funzionano su questo computer, con sherpa-onnx.',
      },
      imagenATexto: {
        nombre: 'Da immagine a testo (OCR)',
        descripcion:
          'Leggere il testo di un’immagine o di una schermata con Tesseract, senza inviare nulla fuori da questo computer.',
      },
      descomprimir: {
        nombre: 'Estrai archivi',
        descripcion:
          'Aprire un archivio compresso (ZIP, 7z, RAR, tar.gz…), vederne il contenuto ed estrarlo con protezioni contro gli archivi dannosi.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Distribuzioni Linux e un terminale al loro interno.',
      },
      portapapeles: r21It.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Macchina di prova',
        descripcion:
          'Prova qualcosa in una macchina usa e getta che si cancella alla chiusura. Su Windows usa Windows Sandbox; su Linux, QEMU; su macOS, UTM o QEMU.',
      },
      edicionWindows: {
        nombre: 'Da Home a Pro',
        descripcion: 'Edizione di Windows e guida ufficiale per passare a Pro.',
      },
      ohMyPosh: {
        nombre: 'Personalizza terminale',
        descripcion:
          'Font Nerd Font, tema di Oh My Posh e aspetto di Windows Terminal; guida per Linux e macOS.',
      },
      chmod: {
        nombre: 'Permessi chmod',
        descripcion: 'Caselle, ottale e simbolico, per server Linux e macOS.',
      },
      inspectorHttp: {
        nombre: 'Ispettore webhook',
        descripcion: 'Ricevere ed esaminare richieste HTTP e webhook su un indirizzo locale.',
      },
      clienteHttp: {
        nombre: 'Client HTTP',
        descripcion: 'Provi le API: richieste, ambienti, raccolte e cronologia.',
      },
      captura: {
        nombre: 'Acquisizione schermo',
        descripcion:
          'Catturi una regione, una finestra o lo schermo con un editor rapido, oppure lo registri in video.',
      },
      guiaTuneles: {
        nombre: 'Guida ai tunnel',
        descripcion: 'Cloudflare e ngrok passo dopo passo, con comandi da copiare.',
      },
      guiaHttp: {
        nombre: 'Guida HTTP',
        descripcion: 'Codici di stato e metodi, con ricerca ed esempi.',
      },
      guiaGit: {
        nombre: 'Guida a Git e GitHub',
        descripcion: 'Comandi e flussi di lavoro, con un laboratorio per esercitarsi in sicurezza.',
      },
      limpiezaDisco: {
        nombre: 'Pulizia del disco',
        descripcion:
          'Analizza ed elimina file temporanei e cache rigenerabili, con anteprima e conferma.',
      },
      editor: {
        nombre: 'Editor di codice',
        descripcion:
          'Modifichi file di testo con evidenziazione, copia di backup e salvataggio confermato.',
      },
      compartir: {
        nombre: 'Condividi cartella o file',
        descripcion:
          'Pubblichi una cartella o un file su internet con un link temporaneo di sola lettura.',
      },
      miRed: {
        nombre: 'La mia rete',
        descripcion:
          'Cartelle condivise da questo computer, dispositivi della rete locale e test di velocità. Senza controllo remoto.',
      },
      usoDisco: {
        nombre: 'Utilizzo del disco',
        descripcion:
          "Cosa occupa spazio in un'unità o in una cartella: albero, file e cartelle più grandi, per estensione.",
      },
      diffCarpetas: {
        nombre: 'Confronto cartelle',
        descripcion:
          "Confronta due cartelle: solo in una, solo nell'altra e diversi, con il diff di ogni file.",
      },
      contrasenas: {
        descripcion:
          'Genera password sicure e misura la robustezza di una password, senza uscire dal computer.',
      },
      nit: {
        nombre: 'Cifra di controllo del NIT',
        descripcion:
          'Calcola la cifra di controllo di un NIT colombiano (DIAN) e copia il NIT completo.',
      },
      listaComas: {
        nombre: 'Elenco ↔ virgole',
        descripcion:
          'Trasformare un elenco (uno per riga, come una colonna di Excel) in valori separati da virgole per SQL, e viceversa.',
      },
    },
    secciones: {
      codigo: 'Codice',
      red: 'Rete',
      seguridad: 'Sicurezza',
      archivos: 'File e multimedia',
      sistema: 'Sistema',
    },
    tarjetas: {
      ...p8It.tarjetas,
      clienteHttp: {
        nombre: 'Client HTTP',
        descripcion: 'Testare API e ricevere webhook: richieste, raccolte, cronologia e ispettore.',
      },
      comparar: {
        nombre: 'Confronta',
        descripcion: 'Testi e cartelle: le differenze affiancate.',
      },
      qr: {
        nombre: 'QR',
        descripcion: 'Da un testo o un link, oppure perché altri possano collegarsi al suo Wi-Fi.',
      },
      guias: {
        nombre: 'Guide',
        descripcion: 'HTTP, tunnel e Git, con esempi e comandi da copiare.',
      },
    },
    pestanas: {
      ...p8It.pestanas,
      diff: 'Testi',
      diffCarpetas: 'Cartelle',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'Client',
      inspectorHttp: 'Ispettore webhook',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Tunnel',
      guiaGit: 'Git',
      optimizarWindows: 'Impostazioni',
      inicioWindows: 'Programmi all’avvio',
      appsWindows: 'App di Windows',
      servidoresDns: 'Server DNS',
    },
    grabar: {
      ayuda:
        'WolfCore Dev non ha un registratore proprio: apre quello già incluso nel sistema. Il video viene salvato dove lo salva quello strumento.',
      abrir: 'Apri il registratore',
      abierta: "Strumento di cattura aperto. Scelga l'area dello schermo e prema Avvia.",
      noSePudo:
        'Non è stato possibile aprire lo Strumento di cattura da qui. Usi una delle scorciatoie della guida.',
      guiaTitulo: 'Come registrare sul suo sistema',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Prema Win + Maiusc + R per registrare con lo Strumento di cattura.',
            'Se il suo Strumento di cattura non è aggiornato, prema Win + Alt + R per registrare con la Xbox Game Bar.',
            'Interrompa la registrazione con il pulsante sulla barra che compare in alto.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Prema Cmd + Maiusc + 5 per aprire la barra di acquisizione.',
            "Scelga se registrare l'intero schermo o una parte selezionata.",
            'Prema Registra e, per terminare, il pulsante di stop nella barra dei menu.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'Ogni desktop include un registratore: in GNOME, Ctrl + Alt + Maiusc + R; in KDE, Spectacle.',
            'Se non ne ha nessuno, installi OBS Studio o SimpleScreenRecorder dal suo gestore di pacchetti.',
          ],
        },
      },
    },
    errores: {
      regex: (detalle) =>
        detalle ? `Espressione non valida: ${detalle}` : 'Espressione non valida.',
      regexDetalle: {
        corchete: 'una parentesi quadra «[» non è chiusa.',
        parentesis: 'una parentesi tonda «(» non è chiusa.',
        parentesisSobra: 'una parentesi tonda di chiusura «)» non ha quella di apertura.',
        nadaQueRepetir: 'un quantificatore («*», «+», «?» o «{}») non ha nulla da ripetere.',
        barraAlFinal: 'il modello non può terminare con una barra rovesciata.',
        rangoInvertido: 'un intervallo in una classe di caratteri è invertito (ad esempio «z-a»).',
        cuantificador: 'il quantificatore «{}» è incompleto o i suoi numeri sono invertiti.',
        grupo: 'il nome o la forma di un gruppo non è valido.',
        escape: 'una sequenza di escape con barra rovesciata non è valida.',
      },
    },
    busqueda: {
      excluir: 'Salta anche (separati da virgole)',
      incluirPesadas: 'Includi cartelle pesanti (node_modules, vendor, .git…)',
      contexto: 'Righe di contesto',
      grupoNombres: (n) => `Per nome (${n})`,
      grupoContenido: (n) => `Per contenuto (${n})`,
      carpeta: 'cartella',
      listaAria: 'Risultati della ricerca',
      atajos:
        "↑ ↓ per spostarsi, Invio per aprire nell'editor, Esc per annullare o tornare al testo.",
      sensible: (n) =>
        `File sensibile: corrispondenza alla riga ${n} (il suo contenuto non viene mostrato).`,
      mostrarMas: (n) => `Mostra altri ${n}`,
      linea: (n) => `riga ${n}`,
      sinGrupo: 'Nessun risultato in questo gruppo.',
      topeBytes: 'È stato raggiunto il limite di lettura: restringa la ricerca.',
    },
    compartir: {
      instaladores:
        'Anche i programmi e gli installer (.exe, .msi) si condividono oltre 8 MB, se lo sono davvero per contenuto.',
      navegadorBloquea:
        'Chrome, Edge e SmartScreen possono avvisare o bloccare il download di programmi (.exe, .msi) da indirizzi poco noti: è una protezione del browser di chi scarica, non un guasto. Chi scarica può scegliere «Mantieni», oppure lei può inviare il programma in un .zip.',
      clave: {
        pedir: 'Richiedi nome utente e password oltre al link',
        usuario: 'Nome utente',
        clave: 'Password',
        generar: "Generane un'altra",
        copiar: 'Copia password',
        ayuda:
          'Chi apre il link vedrà una finestra del browser che chiede questi dati. Viaggiano cifrati attraverso il tunnel (HTTPS) e WolfCore Dev non li scrive mai nel registro. Li condivida con un altro canale, non insieme al link.',
      },
      explicacionResumen:
        'Pubblica una cartella o un file su Internet, in sola lettura e con un link temporaneo',
      explicacion:
        "Pubblica su internet una cartella o un file di questo computer con un link temporaneo. È di sola lettura: chiunque abbia il link può vedere e scaricare, ma non caricare né modificare nulla. Il link contiene un codice segreto, scade all'ora che sceglie e si chiude quando esce da WolfCore Dev. I file .env, le chiavi, la cartella .git e i siti con dati reali non vengono mai condivisi.",
      eleccion: 'Cosa condividere',
      elegirCarpeta: 'Scegli cartella…',
      elegirArchivo: 'Scegli file…',
      elegido: 'Scelto',
      duracion: 'Interrompi la condivisione tra',
      duraciones: {
        m15: '15 minuti',
        h1: '1 ora',
        h4: '4 ore',
        h24: '24 ore',
        d7: '7 giorni',
      },
      recibir: {
        subcarpeta:
          'Verrà salvato in una nuova sottocartella vuota («Recibidos» con data e ora) al suo interno, mai accanto a ciò che contiene già.',
        neutralizado: 'Rinominato in .txt',
        neutralizadoAyuda:
          'Windows lo aprirebbe o interpreterebbe solo visualizzando la cartella (collegamenti, desktop.ini…): è stato aggiunto .txt perché non faccia nulla.',
        sinEspacio:
          'Un caricamento è stato rifiutato perché sul disco non c’è abbastanza spazio libero (si lasciano sempre liberi 1 GB o il 5 %).',
        avisoTunel:
          'Il tunnel può limitare ogni invio: con Cloudflare rapido i file oltre circa 100 MB possono non riuscire anche se il limite è più alto.',
        resumen: 'Pubblica una cartella o un file con link temporaneo, o riceve file da altri',
        explicacion:
          'Con «Ricevere file» il link apre invece una pagina di caricamento: chi lo ha può inviarle file nella cartella scelta, fino ai limiti impostati. I nomi vengono ripuliti, nulla viene sovrascritto, ogni file viene contrassegnato come proveniente da internet (Windows lo tratta con la cautela di un download) e i tipi eseguibili vengono segnalati. Anche la ricezione scade e si chiude all’uscita da WolfCore Dev.',
        duracion: 'Smetti di ricevere tra',
        dejar: 'Smetti di ricevere',
        cierreAyuda:
          'Si chiude da sola alla scadenza o quando il limite totale è pieno. Se resta spazio ma il file successivo non ci sta, resta aperta finché scade o finché la chiude lei.',
        sinMarca: 'Senza marchio internet',
        activar: 'Ricevere file invece di condividere',
        aviso:
          'Chi ha il link potrà caricare file nella cartella scelta, fino ai limiti impostati. Ciò che arriva può contenere virus: non apra nulla che non si aspettava, soprattutto ciò che è segnato come eseguibile.',
        destino: 'Cartella di destinazione',
        elegirDestino: 'Scegli cartella di destinazione…',
        topeArchivo: 'Limite per file (MB)',
        topeTotal: 'Limite totale (MB)',
        topesAyuda:
          'Al raggiungimento del limite totale, o dell’ora di scadenza, la ricezione si chiude da sola. I nomi vengono ripuliti e nulla viene sovrascritto: se esiste già, si aggiunge (1), (2)…',
        topeInvalido: 'Il limite per file non può superare quello totale.',
        iniciar: 'Ricevi…',
        vacioTitulo: 'Nessuna ricezione in corso',
        vacioTexto:
          'Scelga la cartella in cui salvare ciò che le inviano. Nulla si apre finché non conferma.',
        confirmarTitulo: 'Ricevere file da internet',
        confirmarPregunta: 'Aprire una pagina di caricamento su internet?',
        confirmarAviso: (dur: string, total: string) =>
          `Per ${dur} da quando il link è pronto, chiunque abbia il link potrà caricare fino a ${total} in questa cartella.`,
        confirmarBoton: 'Apri la pagina di caricamento',
        activa: 'Ricezione di file',
        contador: (archivos: number, recibido: string, total: string) =>
          `File: ${archivos} · ${recibido} di ${total}`,
        porArchivo: (max: string) => `fino a ${max} per file`,
        abrirCarpeta: 'Apri cartella',
        recibidos: 'File ricevuti',
        vacioRecibidos: 'Non è ancora arrivato nulla.',
        ejecutable: 'Eseguibile',
        ejecutableAyuda:
          'I file segnati come eseguibili possono eseguire codice all’apertura: li apra solo se li aspettava e si fida del mittente.',
        col: { hora: 'Ora', nombre: 'Nome', tamano: 'Dimensione' },
        finTope:
          'Il limite è stato raggiunto: la pagina di caricamento e il tunnel sono stati chiusi.',
        venceFecha: (cuando: string, restan: string) => `Scade il ${cuando} (${restan})`,
      },
      tunel: 'Tunnel',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (rapido, senza account)',
        ngrok: 'ngrok (con il suo token)',
      },
      ngrokSinToken: 'ngrok richiede il suo token: lo salvi nelle opzioni del tunnel di un sito.',
      compartir: 'Condividi…',
      modo: {
        enlace: 'Link (tunnel)',
        ftp: 'Rete locale via FTP',
        activo: 'Attivo',
        irFtp: 'Condividi nella rete locale via FTP',
      },
      ftp: {
        avisoTitulo: 'L’FTP non è cifrato',
        aviso:
          'Nome utente, password e file viaggiano in chiaro sulla rete: chiunque vi sia collegato potrebbe vederli. Lo usi solo in reti fidate (casa o ufficio). Per internet o reti pubbliche usi il link con tunnel.',
        explicacion:
          'Apre un server FTP solo durante la condivisione, con nome utente e password nuovi per questa volta. I computer della sua rete locale si collegano con un client FTP (FileZilla, WinSCP o Esplora file).',
        soloLectura:
          'Per impostazione predefinita è di sola lettura: si può vedere e scaricare, ma non modificare né eliminare nulla.',
        permitirSubir: 'Consenti il caricamento di file',
        permitirSubirAyuda:
          'I file caricati vanno in una nuova sottocartella «Recibidos …» nella cartella condivisa: con nomi sicuri, senza sovrascrivere nulla, contrassegnati come provenienti da un altro computer ed entro questi limiti. Nulla viene eliminato o rinominato.',
        subirSoloCarpeta: 'Per consentire il caricamento, condivida una cartella.',
        iniciar: 'Condividi via FTP…',
        abriendo: 'Apertura dell’FTP…',
        activa: 'Condiviso nella rete locale via FTP',
        direccion: 'Indirizzo',
        copiarDireccion: 'Copia l’indirizzo FTP',
        usuario: 'Utente',
        clave: 'Password',
        mostrarClave: 'Mostra',
        ocultarClave: 'Nascondi',
        qr: 'Codice QR dell’indirizzo FTP',
        qrAviso: 'Contiene solo l’indirizzo: la password si digita al collegamento.',
        ayudaCliente:
          'Sull’altro computer apra l’indirizzo in Esplora file o in un client FTP (modalità passiva) e digiti utente e password. Se Windows chiede del firewall, consenta solo le reti private.',
        subidaEn: (carpeta: string) => `Si può caricare nella cartella «${carpeta}».`,
        confirmarTitulo: 'Condividere nella rete locale via FTP?',
        confirmarPregunta: 'I computer della sua rete locale potranno vedere e scaricare questo:',
        confirmarAviso: (duracion: string) =>
          `Chi ha utente e password potrà collegarsi per ${duracion}. L’FTP non è cifrato: lo usi solo in una rete fidata. Può interrompere la condivisione prima.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Chi ha utente e password potrà collegarsi per ${duracion} e caricare fino a ${total}. L’FTP non è cifrato: lo usi solo in una rete fidata. Può interrompere la condivisione prima.`,
        confirmarBoton: 'Condividi via FTP',
        fin: {
          vencio: 'L’FTP si è chiuso: il tempo è scaduto.',
          tope: 'L’FTP si è chiuso: è stato raggiunto il limite di ricezione.',
        },
        finRed:
          'L’FTP è stato chiuso: il computer ha cambiato rete (altro IP locale) e l’indirizzo non era più valido. Condivida di nuovo per ottenere quello nuovo.',
        entradaBloqueada: 'Indirizzo bloccato per 15 min dopo troppi tentativi',
        intrusoPasv: 'Un altro computer ha provato a usare il canale dati (interrotto)',
        posibleIncompleto:
          'L’FTP non indica la dimensione totale: se l’altro computer si è interrotto a metà, il file può essere incompleto. Confronti la dimensione con quella dell’originale.',
        registroAyuda:
          'Accessi, download e caricamenti dei computer della sua rete (mai la password).',
        registroVacio: 'Nessuno si è ancora collegato.',
        entrada: 'Accesso',
        entradaFallida: 'Accesso rifiutato',
        vacio: {
          titulo: 'Niente condiviso via FTP',
          texto:
            'Scelga una cartella o un file da condividere con i computer della sua rete locale.',
        },
      },
      sinFtp: 'FTP non si condivide tramite tunnel: non è cifrato e il tunnel trasporta solo HTTP.',
      vacio: {
        titulo: 'Non è condiviso nulla',
        texto:
          'Scelga una cartella o un file per ottenere un link pubblico temporaneo. Non viene pubblicato nulla finché non lo conferma.',
      },
      grandes:
        "I file di testo o di tipo sconosciuto superiori a 8 MB non vengono condivisi, perché non si possono controllare completamente; le immagini, l'audio, i video e i pacchetti (zip, 7z, gz, pdf) sì. Compaiono contrassegnati nell'elenco.",
      comprimidos:
        "Un file compresso (.zip, .7z, .gz) viene condiviso così com'è, senza guardare al suo interno: se contiene un file .env o chiavi, vengono pubblicati.",
      confirmar: {
        titulo: 'Condividi su internet',
        pregunta: 'Pubblicare questo su internet?',
        rutaReal: 'Percorso reale (collegamenti risolti)',
        ruta: 'Percorso esatto',
        aviso: (dur) =>
          `Sarà pubblico su internet per ${dur} dal momento in cui il link è pronto. Chiunque abbia il link potrà vedere e scaricare ciò che viene condiviso.`,
        boton: 'Condividi su internet',
      },
      abriendo: 'Apertura del tunnel…',
      activa: 'Condivisione attiva',
      enlace: 'Link pubblico',
      copiar: 'Copia link',
      qr: 'Codice QR del link',
      vence: (hasta, restan) => `Scade alle ${hasta} (${restan})`,
      restan: (min) => (min <= 1 ? 'meno di 1 minuto' : `${min} min`),
      dejar: 'Interrompi la condivisione',
      fin: {
        vencio: 'Il tempo è scaduto: il server e il tunnel sono stati chiusi.',
        tunel: 'Il tunnel si è chiuso e la condivisione è terminata.',
      },
      registro: {
        titulo: 'Accessi',
        ayuda: 'Gli ultimi 200, solo in memoria. Non mostrano mai il codice segreto del link.',
        vacioTitulo: 'Ancora nessun accesso',
        vacioTexto: 'Ogni volta che qualcuno aprirà il link comparirà qui.',
        col: {
          hora: 'Ora',
          ip: 'IP',
          ruta: 'Percorso',
          codigo: 'Codice',
        },
        sinPermiso: '(senza il codice corretto)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'La sua connessione',
        ayuda:
          'Come questo computer esce in rete. Letto da questo computer senza inviare nulla in rete.',
        leyendo: 'Lettura della connessione…',
        sinConexion: 'Nessuna connessione: nessun adattatore raggiunge la rete.',
        tipos: {
          wifi: 'Wi-Fi',
          ethernet: 'Ethernet',
          vpn: 'VPN o tunnel',
          otro: 'Altra connessione',
        },
        enUso: 'In uso',
        copiarIp: 'Copia IP',
        velocidad: 'Velocità di collegamento',
        redWifi: 'Rete Wi-Fi',
        red: 'Rete',
        mascara: 'Maschera',
        ipv6Local: 'IPv6 link-local',
        puerta: 'Gateway',
        dns: 'Server DNS',
        asignacion: 'Assegnazione',
        dhcp: 'Automatica (DHCP)',
        fija: 'Statica (manuale)',
        vence: (fecha: string) => `lease fino al ${fecha}`,
        perfil: 'Profilo di rete',
        masDetalles: 'Altri dettagli',
        adaptador: 'Adattatore',
        mac: 'Indirizzo MAC',
        servidorDhcp: 'Server DHCP',
        obtenida: 'Lease ottenuto',
        otras: (cantidad: number) => `Altre connessioni attive (${cantidad})`,
        sinSalida: 'Nessuna uscita in rete da questo adattatore',
        ipPublica: 'IP pubblico',
        verIpPublica: 'Mostra IP pubblico',
        ayudaIpPublica:
          'Facendo clic si interroga un servizio esterno (api.ipify.org) per sapere con quale IP la si vede su internet. Non viene salvato.',
      },
      explicacionResumen:
        'Veda la sua rete senza controllare alcun computer: legge e interroga soltanto',
      explicacion:
        'Veda la sua rete senza controllare alcun dispositivo: le cartelle condivise da questo computer, i dispositivi della rete locale e un test di velocità. Si limita a leggere e consultare: non ci sono controllo remoto, desktop remoto né esecuzione su altri dispositivi.',
      carpetas: {
        titulo: 'Cartelle condivise da questo computer',
        ayuda:
          'Ciò che gli altri dispositivi della rete possono aprire su questo computer. Le condivisioni amministrative di Windows (C$, ADMIN$, IPC$) sono nascoste e non si possono rimuovere da qui.',
        mostrarAdministrativas: 'Mostra le condivisioni amministrative',
        administrativa: 'Amministrativa',
        col: {
          nombre: 'Nome',
          ruta: 'Cartella',
          descripcion: 'Descrizione',
          usuarios: 'Connessioni',
          acciones: 'Azioni',
        },
        dejar: 'Interrompi la condivisione',
        vacioTitulo: 'Nessuna cartella condivisa',
        vacioTexto: 'Nessuna cartella di questo computer è condivisa in rete.',
        confirmar: {
          titulo: 'Interrompere la condivisione di una cartella',
          pregunta: (nombre: string) => `Interrompere la condivisione di «${nombre}»?`,
          efecto:
            'Gli altri dispositivi non vedranno più questa cartella. I suoi file non vengono eliminati né spostati.',
          uac: 'Sono necessari i permessi di amministratore: Windows mostrerà un avviso di controllo dell’account utente (UAC) che Lei deve accettare. Se lo annulla o non risponde in tempo, non viene modificato nulla.',
          entiendo:
            'Comprendo che verranno richiesti i permessi di amministratore e che la cartella non sarà più condivisa.',
          boton: 'Continua',
        },
        resultado: {
          quitada: (nombre: string) => `«${nombre}» non è più condivisa.`,
          cancelado: 'L’avviso di Windows è stato annullato: non è stato modificato nulla.',
          tiempo:
            'Il tempo per accettare l’avviso di Windows è scaduto: non è stato modificato nulla.',
        },
      },
      equipos: {
        copiarIp: 'Copia IP',
        origen: {
          dns: 'Nome da DNS inverso',
          netbios: 'Nome da NetBIOS',
          mdns: 'Nome da mDNS',
          este_equipo: 'Nome di questo computer',
        },
        estado: {
          enLinea: 'Online',
          soloArp: 'Visto nella tabella ARP',
          esteEquipo: 'Questo computer',
          puerta: 'Gateway',
          desconocido: 'Sconosciuto',
          suyo: 'Tuo',
          ayudaSoloArp:
            'Questo computer ha comunicato con lui di recente, ma non ha risposto al ping: potrebbe essere spento o non rispondere.',
        },
        titulo: 'Dispositivi della rete locale',
        ayuda:
          'La lettura usa la tabella ARP di questo computer (i dispositivi con cui ha già comunicato): è immediata e non invia nulla alla rete.',
        leer: 'Leggi la rete',
        redActiva: 'Rete attiva',
        perfil: {
          privado: 'rete privata',
          publico: 'rete pubblica',
          dominio: 'rete di dominio',
          desconocido: 'profilo sconosciuto',
        },
        publica:
          'Nelle reti pubbliche non si esplorano altri dispositivi. Per impostare la rete su Privata in Windows: Impostazioni › Rete e Internet › Proprietà › Profilo di rete.',
        tunel: 'La rete attiva è una VPN o un tunnel, quindi non si esplorano altri dispositivi.',
        ipEsteEquipo: 'IP di questo dispositivo',
        perfilDesconocido:
          'Non è stato possibile verificare se la rete è privata o pubblica, quindi non si esplorano altri dispositivi.',
        sinRed: 'Non c’è una rete privata attiva da esplorare.',
        escanear: 'Cerca dispositivi',
        progreso: (hechos: number, total: number) => `Controllati ${hechos} indirizzi su ${total}…`,
        escaneoListo: (cantidad: number, red: string) =>
          `Ricerca terminata in ${red}: ${cantidad} dispositivi nell’elenco.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Ricerca annullata dopo aver controllato ${hechos} indirizzi su ${total}.`,
        vacioTitulo: 'Nessun dispositivo da mostrare',
        vacioTexto:
          'Faccia clic su «Leggi la rete» per vedere i dispositivi che questo computer già conosce, senza inviare nulla alla rete. Se l’ha già fatto, provi «Cerca dispositivi».',
        col: {
          estado: 'Stato',
          ip: 'Indirizzo IP',
          nombre: 'Nome',
          mac: 'MAC',
          fabricante: 'Produttore',
        },
        ping: 'Esegui ping',
        verCarpetas: 'Vedi cartelle',
        ayudaDesconocido:
          'Non l’hai contrassegnato come tuo: potrebbe essere un intruso nella tua rete.',
        esMio: 'È mio',
        quitarConocido: 'Rimuovi dai miei dispositivi',
        alias: 'Alias',
        aliasTitulo: 'Dai un nome a questo dispositivo',
        aliasAyuda:
          'Un nome per riconoscerlo nell’elenco (es. «Telefono di Ana» o «TV del salotto»). Lo vede solo lei, su questo computer.',
        bloquear: 'Blocca nel router',
        guiaBloqueo: {
          titulo: 'Bloccare questo dispositivo nel router',
          intro:
            'Il modo affidabile per escludere un intruso è dal pannello del tuo router, che è tuo: così resta davvero fuori, non solo finché il tuo dispositivo è acceso. WolfCore Dev non interrompe la connessione di altri dispositivi (sarebbe un attacco); il blocco vero lo fa il router.',
          pasos: [
            'Copia l’indirizzo MAC del dispositivo con il pulsante qui sotto.',
            'Apri il pannello del tuo router. Di solito chiede nome utente e password, riportati su un’etichetta del router stesso.',
            'Cerca «Controllo accessi», «Filtro MAC» o l’elenco dei dispositivi connessi.',
            'Aggiungi quel MAC all’elenco di blocco, oppure cambia la password del Wi-Fi (WPA2/WPA3) perché i dispositivi sconosciuti non entrino più.',
          ],
          abrir: 'Apri il router',
          copiarMac: 'Copia il MAC',
          sinRouter: 'Il router di questa rete non è nell’elenco. Rileggi la rete.',
          cerrar: 'Ho capito',
        },
        confirmar: {
          nombres:
            'Per scoprire i nomi si invia una richiesta di nome (DNS, NetBIOS e mDNS) solo ai computer trovati. Procede a 16 per volta e al massimo 40 indirizzi al secondo.',
          titulo: 'Cercare dispositivi nella sua rete',
          texto: (red: string, cantidad: number) =>
            `Verrà inviato un ping a ciascuno dei ${cantidad} indirizzi di ${red}, uno dopo l’altro e con velocità limitata, per trovare dispositivi.`,
          adaptador: (nombre: string) => `Scheda di rete: ${nombre}.`,
          limites:
            'Viene esplorata solo la sua rete privata attiva (al massimo 254 indirizzi). Non si testano porte né si accede ad alcun dispositivo. Può annullare in qualsiasi momento.',
          boton: 'Cerca dispositivi',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${recibidos} risposte su ${enviados} · media ${media} ms`,
        sinRespuesta: (enviados: number) => `0 su ${enviados} · nessuna risposta`,
      },
      recursos: {
        titulo: (ip: string) => `Cartelle condivise di ${ip}`,
        vacio: 'Questo dispositivo non condivide cartelle visibili.',
        ayuda:
          'Si aprono in Esplora file. Se il dispositivo chiede nome utente e password, li chiede Windows, non questa applicazione.',
        abrir: 'Apri',
        fallo: {
          denegado: 'Il dispositivo non consente di vedere le sue cartelle senza credenziali.',
          inaccesible: 'Non è stato possibile connettersi al dispositivo.',
          error: 'Non è stato possibile consultare le cartelle di quel dispositivo.',
        },
      },
      velocidad: {
        titulo: 'Test di velocità',
        ayuda: (mb: number) =>
          `Misura la latenza, il download e l’upload della sua connessione a internet. Usa circa ${mb} MB di dati.`,
        nota: 'Questo test misura la velocità reale della sua connessione in questo momento, verso Cloudflare. Può essere inferiore a quella del suo abbonamento (50, 100 o 200 Mb): influiscono il Wi-Fi, l’ora del giorno e gli altri dispositivi collegati. Per un confronto, colleghi il computer con un cavo.',
        medir: 'Misura la velocità',
        fases: {
          latencia: 'Misurazione della latenza…',
          bajada: 'Misurazione del download…',
          subida: 'Misurazione dell’upload…',
        },
        latencia: 'Latenza',
        bajada: 'Download',
        subida: 'Upload',
        cancelada: 'Misurazione annullata: viene mostrato quanto misurato fino a quel momento.',
        incompleta:
          'Una delle misurazioni ha raggiunto il limite di tempo: quel valore è approssimativo.',
        confirmar: {
          titulo: 'Misurare la velocità',
          texto: (bajada: number, subida: number, total: number) =>
            `Verranno scaricati circa ${bajada} MB e caricati circa ${subida} MB su Cloudflare (speed.cloudflare.com): circa ${total} MB di dati in totale. Se la sua connessione ha un limite di dati, tenga conto di questo consumo.`,
          privacidad:
            'Non viene inviato alcun suo dato: ciò che si carica sono zeri. Può annullare in qualsiasi momento.',
          boton: 'Misura',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Ogni blocco è una cartella o un file e la sua superficie è proporzionale allo spazio che occupa. Faccia clic su una cartella per entrarvi e usi «Su di un livello» o il percorso in alto per tornare. I colori indicano il tipo di file.',
        subir: 'Su di un livello',
        entrar: 'Entra in questa cartella',
        camino: 'Dove si trova',
        sinBloques:
          'Qui non c’è nulla da disegnare: la cartella è vuota o tutto ciò che contiene è molto piccolo.',
        tipos: 'Colori per tipo di file',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (${delActual} della cartella corrente, ${deTotal} del totale)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen: 'Cosa occupa spazio: legge solo nomi e dimensioni, non modifica nulla',
      explicacion:
        "Mostra cosa occupa spazio in un'unità o in una cartella. Legge solo nomi e dimensioni (mai i contenuti), non segue collegamenti né junction e lavora in un processo separato. Non elimina, sposta né modifica nulla.",
      unidades: 'Unità',
      unidad: (ruta, etiqueta) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre, total) => `${libre} liberi su ${total}`,
      sinUnidades:
        "Non è stato possibile leggere l'elenco delle unità. Può scegliere una cartella.",
      elegirCarpeta: 'Scegli cartella…',
      analizando: 'Analisi in corso…',
      leyendo: 'Lettura',
      progreso: (archivos, carpetas, bytes) => `${archivos} file · ${carpetas} cartelle · ${bytes}`,
      cancelar: 'Annulla',
      cancelado: 'Analisi annullata.',
      resumen: (total, archivos, carpetas) => `${total} in ${archivos} file e ${carpetas} cartelle`,
      duracion: (segundos) => `Ha richiesto ${segundos} s.`,
      vistas: {
        mapa: 'Mappa',
        arbol: 'Albero',
        carpetas: 'Cartelle',
        archivos: 'File',
        extensiones: 'Estensioni',
        barras: 'Barre',
      },
      arbolAyuda:
        'Ordinato per dimensione. Vengono mostrate solo le cartelle e i file che pesano almeno lo 0,5% del totale; il resto è riassunto in «Altri».',
      carpetasAyuda:
        'Le 50 cartelle con più peso proprio: quanto pesano i file che contengono direttamente, senza contare le sottocartelle.',
      archivosAyuda: 'I 50 file più grandi.',
      extensionesAyuda:
        'Le 20 estensioni che occupano più spazio; il resto va in «Altre estensioni».',
      col: {
        tipo: 'Tipo',
        uso: 'Spazio usato',
        nombre: 'Nome',
        tamano: 'Dimensione',
        porcentaje: 'Del totale',
        archivos: 'File',
        ruta: 'Percorso',
        extension: 'Estensione',
      },
      otros: (n) => `Altri (${n} file piccoli)`,
      sinExtension: '(senza estensione)',
      otrasExtensiones: 'Altre estensioni',
      expandir: (nombre) => `Espandi ${nombre}`,
      contraer: (nombre) => `Comprimi ${nombre}`,
      abrir: 'Apri in Esplora risorse',
      copiar: 'Copia percorso',
      denegada: 'Non è stato possibile leggerlo',
      avisos: {
        enlaces: (n) =>
          `${n} ${n === 1 ? 'collegamento o junction non è stato seguito' : 'collegamenti o junction non sono stati seguiti'} e ${n === 1 ? 'conta' : 'contano'} come 0.`,
        denegados: (n) =>
          `${n} ${n === 1 ? 'elemento non è stato leggibile' : 'elementi non sono stati leggibili'} (nessun permesso, o modificati durante l'analisi). Senza diritti di amministratore alcune cartelle di sistema non si possono leggere: questo strumento non li richiede.`,
        enlacesDuros: (n) =>
          `${n} ${n === 1 ? 'nome aggiuntivo' : 'nomi aggiuntivi'} di file con collegamenti reali ${n === 1 ? 'non è stato contato' : 'non sono stati contati'} due volte.`,
        enlacesDurosIncompleto:
          "C'erano così tanti collegamenti reali che il registro si è riempito: il totale potrebbe contare due volte qualche file.",
        truncado:
          'È stata raggiunta la profondità massima: alcune cartelle non sono state conteggiate.',
        tamanoLogico:
          'Le dimensioni sono logiche (quelle che ogni file dichiara), non lo spazio usato su disco: i file di OneDrive solo online, i file compressi e quelli sparsi possono differire.',
        verEnlaces: 'Mostra i collegamenti non seguiti',
      },
      limpieza: {
        titulo: 'Libera spazio',
        texto:
          'Questo strumento si limita a misurare. Per eliminare file temporanei e cache rigenerabili, o versioni di servizi inutilizzate, usi ciò che già esiste:',
        temporales: 'Pulizia del disco',
        versiones: 'Versioni inutilizzate (Servizi)',
      },
      vacio: {
        titulo: 'Ancora nessuna analisi',
        texto:
          "Scelga un'unità o una cartella per vedere cosa occupa spazio. Non viene modificato nulla.",
      },
      sinContenido: {
        titulo: 'Niente da contare',
        texto: 'Quella cartella non contiene file leggibili.',
      },
      barras: {
        ayuda:
          'Ogni riga è una cartella o un file della cartella corrente, dal più grande al più piccolo, con percentuale e dimensione. Fai clic su una cartella (quelle con ›) per entrarci e usa «Su di un livello» o il percorso in alto per tornare. L’anello riassume solo la ripartizione.',
        resto: (n: string, total: string) =>
          `E altri ${n} elementi più piccoli (${total} in totale)`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Confronta due cartelle senza modificare nulla al loro interno',
      explicacion:
        "Confronta due cartelle senza modificare nulla al loro interno: cosa c'è solo in una, solo nell'altra e cosa è diverso. Non segue i collegamenti e lavora in un processo separato.",
      carpetaA: 'Cartella A',
      carpetaB: 'Cartella B',
      elegir: 'Scegli cartella',
      sinElegir: 'Non scelta',
      comparar: 'Confronta',
      comparando: 'Confronto in corso…',
      cancelar: 'Annulla',
      cancelada: 'Confronto annullato.',
      iguales: 'Le due cartelle sono uguali.',
      grupoSoloA: 'Solo in A',
      grupoSoloB: 'Solo in B',
      grupoDistintos: 'Diversi',
      grupo: (nombre, n) => `${nombre} (${n})`,
      vacio: 'Nessuno',
      resumen: (a, b, iguales) => `A: ${a} file · B: ${b} file · ${iguales} identici`,
      truncado:
        "È stato raggiunto un limite (file, profondità o dimensione): l'elenco non è completo.",
      recortado: (mostrados, total) =>
        `Ci sono più file di quelli mostrati (${mostrados} su ${total}).`,
      sinComparar: (n) =>
        `${n} file grandi con la stessa dimensione non sono stati confrontati per contenuto.`,
      omitidos: (n) => `${n} collegamenti, junction o elementi speciali sono stati saltati.`,
      motivoTamano: 'dimensione diversa',
      motivoContenido: 'stessa dimensione, contenuto diverso',
      tamano: (a, b) => `A: ${a} · B: ${b}`,
      elegirArchivo: "Scelga dall'elenco un file «diverso» per vederne la differenza.",
      soloEnUno: (lado) => `Questo file esiste solo in ${lado}.`,
      cargando: 'Lettura dei file…',
      binario: 'I file sono diversi, ma non sono testo: il diff non viene mostrato.',
      sensible:
        "File sensibile (.env, chiavi o dati reali): è diverso, ma il suo contenuto non viene mostrato. Può aprirlo nell'editor, che richiede una conferma rafforzata.",
      tope: (kb) =>
        `I file sono diversi, ma superano ${kb} KB: il diff del testo non viene mostrato.`,
      demasiadoDistinto: 'I file sono così diversi che il diff riga per riga non viene mostrato.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'fine riga miste',
        ninguno: 'nessuna fine riga',
      },
      saltosDistintos: (a, b) => `Fine riga: A usa ${a} e B usa ${b}.`,
      soloSaltos:
        'Il testo delle righe è lo stesso: cambiano solo le fine riga (compresa quella alla fine del file) o il BOM.',
      resumenArchivo: (agregadas, quitadas) => `${agregadas} righe aggiunte, ${quitadas} rimosse`,
      truncadoArchivo: 'Vengono mostrate solo le prime righe.',
      lineasIguales: (n) => `… ${n} righe identiche …`,
      abrirA: "Apri A nell'editor",
      abrirB: "Apri B nell'editor",
      atajos: '↑ ↓ per spostarsi, Invio per vedere la differenza, Esc per annullare.',
      listaAria: (grupo) => `File: ${grupo}`,
      detalleAria: 'Differenze del file',
    },
    clienteHttp: {
      mas: 'Altro',
      pestanas: {
        etiqueta: 'Sezioni del client HTTP',
        peticion: 'Richiesta',
        coleccion: 'Raccolta',
        historial: 'Cronologia',
        entornos: 'Ambienti',
      },
      entorno: 'Ambiente',
      sinEntorno: 'Nessun ambiente',
      metodo: 'Metodo',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/percorso o {{base}}/percorso',
      enviar: 'Invia',
      enviarAtajo: 'Invia (Ctrl+Invio)',
      cancelar: 'Annulla',
      nueva: 'Nuova',
      guardar: 'Salva nella raccolta',
      nombre: 'Nome',
      nombrePlaceholder: 'Nome della richiesta',
      guardada: 'Richiesta salvata',
      ayudaVariables: "Usi {{variable}} per prendere i valori dall'ambiente selezionato.",
      secciones: {
        params: 'Parametri',
        cabeceras: 'Intestazioni',
        cuerpo: 'Corpo',
        auth: 'Autenticazione',
        opciones: 'Opzioni',
      },
      par: {
        clave: 'Nome',
        valor: 'Valore',
        agregar: 'Aggiungi riga',
        quitar: 'Rimuovi riga',
        activa: 'Riga attiva',
        falta: 'Manca il segreto: lo digiti per poter inviare.',
      },
      cuerpo: {
        tipo: 'Tipo di corpo',
        ninguno: 'Nessuno',
        json: 'JSON',
        form: 'Modulo (urlencoded)',
        multipart: 'Multipart (solo testo)',
        raw: 'Testo grezzo',
        tipoContenido: 'Content-Type',
        texto: 'Contenuto',
        multipartAyuda: 'Solo campi di testo: non vengono inviati file del disco.',
      },
      auth: {
        tipo: 'Tipo',
        ninguna: 'Nessuna',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'Chiave API',
        token: 'Token',
        usuario: 'Utente',
        clave: 'Password',
        nombre: "Nome dell'intestazione o del parametro",
        en: 'Invia in',
        cabecera: 'Intestazione',
        query: 'Query string',
        ayuda:
          'Il valore viene memorizzato cifrato dal sistema; la raccolta, la cronologia e gli ambienti ne conservano solo un riferimento.',
      },
      secreto: {
        guardado: 'Memorizzato (cifrato). Digiti per sostituirlo.',
        mostrar: 'Mostra',
        ocultar: 'Nascondi',
        quitar: 'Rimuovi',
        valor: 'Valore memorizzato',
        porNombre: 'Verrà memorizzato cifrato perché il nome sembra quello di un segreto.',
      },
      opciones: {
        plazo: 'Timeout (secondi)',
        plazoAyuda: 'Da 1 a 120 secondi.',
        ignorarCert: 'Ignora gli errori di certificato per questa richiesta',
        ignorarAviso:
          'Pericoloso: la connessione non viene più verificata. Vale solo per questa richiesta e per il suo host. I siti .test di WolfCore sono già verificati con la propria CA.',
        limites:
          'Risposta fino a 10 MB e al massimo 10 reindirizzamenti. Nessun cookie memorizzato e nessun proxy di sistema.',
      },
      respuesta: {
        enviando: 'Invio in corso…',
        estado: 'Stato',
        tiempo: 'Tempo',
        tamano: 'Dimensione',
        cuerpo: 'Corpo',
        cabeceras: 'Intestazioni',
        redirecciones: 'Reindirizzamenti',
        vacioTitulo: 'Ancora nessuna risposta',
        vacioTexto: 'Digiti un URL e prema Invia. La richiesta parte da WolfCore Dev.',
        binario: (bytes, tipo) => `Binario di ${bytes} byte, tipo ${tipo || 'sconosciuto'}.`,
        sinCuerpo: 'La risposta non ha corpo.',
        truncada: 'La risposta ha superato 10 MB: è stata troncata ed è incompleta.',
        parcial: (mostrados) => `Vengono mostrati i primi ${mostrados} caratteri.`,
        sinRedirecciones: 'Non ci sono stati reindirizzamenti.',
        salto: (n) => `Salto ${n}`,
        urlFinal: 'URL finale',
        certIgnorado: 'Per questa richiesta sono stati ignorati gli errori di certificato.',
        caWolf: 'Verificato con la CA di WolfCore Dev.',
        copiar: 'Copia il corpo',
        copiado: 'Corpo copiato',
        formato: 'JSON formattato',
        crudo: 'Testo originale',
      },
      curl: {
        copiar: 'Copia come curl',
        incluir: 'Includi le credenziali',
        incluirAyuda:
          'Disattivato, i valori segreti compaiono come <secreto>. Attivato, il comando contiene le credenziali reali.',
        copiado: 'Comando curl copiato',
        importar: 'Importa curl',
        importarTitulo: 'Importa un comando curl',
        importarAyuda:
          "Incolli un comando curl. Viene letto solo come testo: non viene eseguito nulla. Le credenziali vanno nell'archivio cifrato.",
        importarPlaceholder:
          "curl -X POST https://api.example.test/percorso -H 'Accept: application/json'",
        importarBoton: 'Importa',
        importada: 'Richiesta importata nella raccolta',
        avisos: {
          opcion_ignorada: (d) => `Opzione ignorata: ${d}`,
          archivo_ignorado: (d) => `I file del disco non vengono letti: ${d}`,
          inseguro_ignorado:
            '-k/--insecure è stato ignorato. Se le serve, attivi a mano «Ignora gli errori di certificato».',
          comando_cortado:
            'Tutto ciò che segue un operatore della shell (|, ;, &, >) è stato ignorato.',
          sin_evaluar:
            'Il testo conteneva $(…), apici inversi o variabili della shell: non vengono valutati e restano come testo.',
          url_sin_esquema: "L'URL non aveva lo schema: è stato usato http://.",
          varias_urls: (d) => `Un argomento aggiuntivo è stato ignorato: ${d}`,
          cabecera_invalida: (d) => `Un'intestazione non valida è stata ignorata: ${d}`,
          secretos_guardados:
            'Le credenziali importate sono state memorizzate cifrate; la raccolta ne conserva solo il riferimento.',
        },
      },
      coleccion: {
        vacioTitulo: 'La raccolta è vuota',
        vacioTexto: 'Salvi una richiesta o importi un comando curl per averla a portata di mano.',
        abrir: 'Apri',
        borrar: 'Elimina',
        borrada: 'Richiesta eliminata',
      },
      historial: {
        vacioTitulo: 'Nessuna cronologia',
        vacioTexto:
          'Le ultime 100 richieste restano qui, senza credenziali: le intestazioni sensibili compaiono come ***.',
        abrir: 'Apri',
        limpiar: 'Cancella cronologia',
        sinRespuesta: 'Nessuna risposta',
      },
      entornos: {
        vacioTitulo: 'Nessun ambiente',
        vacioTexto:
          'Un ambiente definisce variabili come {{base}} o {{token}}. Quelle contrassegnate come segrete vengono memorizzate cifrate.',
        nuevo: 'Nuovo ambiente',
        nombre: "Nome dell'ambiente",
        variable: 'Variabile',
        valor: 'Valore',
        secreta: 'Segreta',
        agregar: 'Aggiungi variabile',
        quitar: 'Rimuovi variabile',
        guardar: 'Salva ambiente',
        guardado: 'Ambiente salvato',
        borrar: 'Elimina ambiente',
        borrado: 'Ambiente eliminato',
        usar: 'Usa questo ambiente',
        activo: 'Attivo',
        sinNombre: "Digiti un nome per l'ambiente.",
      },
    },
    imagenes: {
      accionRedimensionar: 'Ridimensiona',
      accionVectorizar: 'Vettorizza in SVG',
      accionMejorar: 'Migliora con l’IA',
      redimModo: 'Come cambiare le dimensioni',
      porPixeles: 'In pixel',
      porPorcentaje: 'In percentuale',
      porDpi: 'In DPI',
      anchoPx: 'Larghezza (px)',
      altoPx: 'Altezza (px)',
      mantener: 'Mantieni le proporzioni',
      porcentajeEtiqueta: 'Percentuale',
      dpiOrigen: 'DPI di origine',
      dpiDestino: 'DPI di destinazione',
      sufijoEtiqueta: 'Suffisso della copia',
      copiaAviso: (s) =>
        `Accanto all’originale viene salvata una copia con il suffisso «${s}». L’originale non viene mai modificato né sovrascritto; se il nome esiste già, si aggiunge (1).`,
      tamanoResultado: (a, b) => `Risultato: ${a}×${b} px`,
      redimensionar: 'Ridimensiona',
      redimensionando: 'Ridimensionamento…',
      elegirLote: 'Scegli più immagini…',
      loteElegidas: (n) => (n === 1 ? '1 immagine scelta' : `${n} immagini scelte`),
      loteProgreso: (h, total) => `Immagine ${h} di ${total}`,
      loteResumen: (ok, mal) => {
        const c = ok === 1 ? 'Fatto: 1 copia creata' : `Fatto: ${ok} copie create`;
        return mal === 0 ? `${c}.` : `${c} e ${mal} con errore.`;
      },
      detener: 'Ferma',
      copiaCreada: (archivo) => `Copia creata: ${archivo}`,
      midiendo: 'Misurazione della velocità di questo computer…',
      tiempoEstimado: (d) => `Tempo stimato: ${d}`,
      colores: 'Colori',
      detalle: 'Dettaglio',
      detalleBajo: 'Basso',
      detalleMedio: 'Medio',
      detalleAlto: 'Alto',
      vectorizar: 'Vettorizza',
      vectorizando: 'Tracciamento…',
      vectorAviso:
        'Prima del tracciamento l’immagine viene ridotta a 1200 px sul lato maggiore. Funziona bene con loghi, disegni e schermate con pochi colori; una fotografia risulta poco fedele e il file può essere pesante.',
      trazados: (n) => (n === 1 ? '1 tracciato' : `${n} tracciati`),
      guardarSvg: 'Salva SVG',
      errorVectorizar: 'Impossibile vettorizzare questa immagine (potrebbe avere troppi dettagli).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Fattore',
      mejoraTipo: 'Tipo di immagine',
      tipoFoto: 'Foto',
      tipoDibujo: 'Disegno',
      mejoraConIa: (gpu) =>
        `L’IA verrà eseguita sulla sua scheda grafica (${gpu}). Nulla lascia questo computer.`,
      avisoNoInstalada:
        'Il programma di miglioramento con IA non è installato. Nel frattempo si usa il metodo classico (Lanczos): ingrandisce l’immagine, ma NON è IA e non inventa dettagli nuovi.',
      avisoSinGpu:
        'Non è stata trovata una scheda grafica compatibile con Vulkan. Si usa il metodo classico (Lanczos): ingrandisce l’immagine, ma NON è IA e non inventa dettagli nuovi.',
      avisoAlterada:
        'Il programma di miglioramento è cambiato dopo l’installazione e non viene usato. Si usa il metodo classico (Lanczos): ingrandisce l’immagine, ma NON è IA.',
      mejoraDescarga:
        'Download facoltativo del programma ufficiale (release GitHub del progetto), verificato con la sua impronta SHA-256. Pesa pochi MB e le sue immagini non lasciano il computer.',
      instalarMejora: 'Installa il programma di miglioramento',
      instalandoMejora: 'Installazione…',
      mejoraHonesta:
        'L’IA aggiunge dettagli plausibili; non recupera ciò che l’immagine non conteneva. Su testo piccolo o volti può inventare tratti: controlli il risultato.',
      mejorar: 'Migliora',
      mejorando: 'Miglioramento…',
      cancelarMejora: 'Annulla',
      mejoraCancelada: 'Miglioramento annullato.',
      resultadoIa: (s) => `Migliorata con l’IA in ${s} s.`,
      resultadoClasico: 'Ingrandita con il metodo classico (Lanczos). Non è IA.',
      sufijoMejorada: '-enhanced',
      nombreCaptura: 'schermata',
    },
    nit: {
      explicacionResumen: 'Come si calcola la cifra di controllo',
      explicacion:
        'La DIAN moltiplica ogni cifra del NIT, da destra a sinistra, per 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 e 71, somma i prodotti e divide per 11. Se il resto è 0 o 1, quella è la cifra; altrimenti la cifra è 11 meno il resto. Il calcolo avviene qui: il RUT non viene consultato.',
      etiqueta: 'NIT (senza cifra di controllo)',
      marcador: 'Es.: 800.197.268',
      formatos:
        'Puoi scriverlo con punti, virgole o spazi. Se aggiungi un trattino e una cifra (800197268-4), quella cifra viene verificata.',
      dv: 'Cifra di controllo',
      completo: 'NIT completo',
      copiar: 'Copia NIT',
      copiarSinPuntos: (nit) => `Copia ${nit}`,
      dvCorrecto: (dv) => `La cifra inserita (${dv}) è corretta.`,
      dvIncorrecto: (escrito, correcto) =>
        `La cifra inserita (${escrito}) non corrisponde: quella corretta è ${correcto}.`,
      errores: {
        caracteres:
          'Scrivi solo cifre (sono ammessi punti, virgole, spazi e un trattino prima della cifra).',
        largo: 'Un NIT ha al massimo 15 cifre.',
        dv: 'Dopo il trattino va una sola cifra.',
      },
      calculoTitulo: 'Mostra il calcolo',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. ${suma} diviso 11 dà resto ${residuo}, quindi la cifra è ${dv}.`,
      cedulaTitulo: 'La cédula non ha cifra di controllo.',
      cedula:
        'La cifra di controllo esiste solo per il NIT. Anche se una persona fisica usa il numero della cédula come NIT, la cifra appartiene al NIT (compare nel RUT), non alla cédula.',
      privacidad: 'Nulla di ciò che scrivi esce dal computer o viene salvato.',
    },
    listaComas: {
      explicacionResumen: 'A cosa serve',
      explicacion:
        'Incolli una colonna di Excel (uno per riga) e otterrà i valori separati da virgole, pronti per una query SQL (WHERE id IN (…)) o per una cella. Se incolla un testo separato da virgole, punti e virgola o tabulazioni, diventa un elenco, uno per riga. La direzione si rileva da sola e tutto si converte qui, senza connessione.',
      ejemplo:
        'Esempio: una colonna con 101, 102 e 103 diventa «101,102,103»; con «Racchiudi in IN ( … )», diventa «IN (101,102,103)», pronta da incollare in un WHERE.',
      probarEjemplo: 'Prova con un esempio',
      entrada: 'Testo di ingresso',
      marcador: 'Incolli qui una colonna di Excel o un testo separato da virgole',
      salida: 'Risultato',
      formas: {
        lineas: 'uno per riga',
        tabulador: 'separato da tabulazioni',
        puntoComa: 'separato da punti e virgola',
        punto: 'separato da punti',
        coma: 'separato da virgole',
        uno: 'un solo elemento',
        vacio: 'vuoto',
      },
      direcciones: {
        aComas: 'elenco → separato da virgole',
        aLista: 'separato → elenco (uno per riga)',
      },
      estado: (forma, direccion) => `Ingresso: ${forma}. Conversione: ${direccion}.`,
      forzada: '(scelta a mano)',
      invertir: 'Inverti direzione',
      automatica: 'Direzione automatica',
      intercambiar: 'Scambia',
      opciones: {
        separador: 'Separatore',
        comillas: 'Virgolette',
        escapar: "Raddoppia le virgolette interne (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Rimuovi duplicati',
        quitarVacios: 'Rimuovi vuoti',
        recortar: 'Rimuovi spazi',
        ordenar: 'Ordina',
        envolverIn: 'Racchiudi in IN ( … ) per SQL',
      },
      separadores: {
        coma: 'Virgola (,)',
        comaEspacio: 'Virgola e spazio (, )',
        puntoComa: 'Punto e virgola (;)',
        punto: 'Punto (.)',
        tabulador: 'Tabulazione',
        saltoLinea: 'A capo',
      },
      comillasOpciones: {
        auto: 'Automatiche',
        ninguna: 'Nessuna',
        simples: "Singole ('SQL')",
        dobles: 'Doppie (")',
      },
      numeros:
        'Tutti gli elementi sono numeri: con «Automatiche» e in modalità SQL restano senza virgolette. Scelga «Singole» se la colonna è di testo.',
      elementos: (n) => (n === 1 ? '1 elemento' : `${n} elementi`),
      duplicados: (n) => `Duplicati rimossi: ${n}`,
      vacios: (n) => `Vuoti rimossi: ${n}`,
      copiar: 'Copia risultato',
      sinResultado: 'Scriva o incolli un testo qui sopra.',
      privacidad: 'Tutto si converte sul computer: nulla esce né viene salvato.',
    },
    aparienciaTerm: {
      titulo: 'Effetto acrilico e opacità',
      ayuda:
        'Si cambia nei valori predefiniti di tutti i profili di Windows Terminal (useAcrylic e opacity). Vedi la modifica prima di scriverla, si conserva una copia datata e si toccano solo quelle due chiavi.',
      sinTerminal:
        'Configurazione di Windows Terminal non trovata: non è installato o non è mai stato aperto. Installalo dal Microsoft Store, aprilo una volta e torna qui.',
      acrilico: 'Effetto acrilico (sfondo traslucido e sfocato)',
      opacidad: (n) => `Opacità: ${n}%`,
      muestraNota:
        'Anteprima approssimativa: il terminale reale dipende da Windows e dallo sfondo del desktop.',
      actual: (acrilico, opacidad) => `Ora: acrilico ${acrilico}, opacità ${opacidad}%`,
      si: 'sì',
      no: 'no',
      sinArchivo: 'Non installato o mai aperto.',
      noEditable: 'Il suo settings.json non si può modificare in sicurezza: non viene cambiato.',
      aplicar: (nombre) => `Applica a ${nombre}`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `Controllo in corso da ${s} s. Firewall e antivirus possono richiedere fino a 15 secondi.`,
    perfilesFirewall: {
      Private: 'privato',
      Public: 'pubblico',
      Domain: 'di dominio',
      Any: 'qualsiasi',
    },
    revisiones: {
      virtualizacion: 'Ambiente isolato',
      discos: 'Stato di salute dei dischi',
    },
    evidencias: {
      proceso_aislado: 'Pacchetto: {paquete}',
      copia_aislada: 'Copia isolata: {ruta}',
      disco_modelo: '{modelo} (disco {numero})',
      disco_estado: 'Windows segnala lo stato {estado}.',
      disco_operacional: 'Stato operativo: {estado}.',
      disco_errores: 'Errori non corretti: {lectura} in lettura e {escritura} in scrittura.',
      disco_prediccion: 'Il disco prevede un guasto (SMART).',
      disco_desgaste: 'Usura del {desgaste}% (soglia: {umbral}%).',
      disco_temperatura: 'Temperatura di {temperatura} °C (limite: {limite} °C).',
      disco_corregidos: 'Gli errori di lettura corretti sono aumentati ({cantidad} in totale).',
      disco_repuesto:
        "La riserva disponibile dell'NVMe è scesa al {repuesto} % (l'allarme del produttore è al {umbralRepuesto} %).",
      disco_medio: 'Il disco NVMe registra {medio} errori di supporto e integrità dei dati.',
      disco_nvme:
        'Il disco NVMe ha attivato il proprio avviso critico (riserva bassa, temperatura, affidabilità ridotta o sola lettura).',
      texto: '{texto}',
      puerto_dueno: 'Porta {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Porta {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Intervallo riservato {desde}-{hasta} (include {puerto})',
      ca_vencida: 'La CA è scaduta {dias} giorni fa',
      ca_por_vencer: 'La CA scade tra {dias} giorni',
      certificado_vencido: 'Il certificato per {dominio} è scaduto {dias} giorni fa',
      certificado_por_vencer: 'Il certificato per {dominio} scade tra {dias} giorni',
      firefox_perfiles: 'Profili di Firefox senza fiducia:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (aperto)',
      firefox_perfil_fuera: '{perfil} (fuori dalla cartella di Firefox)',
      hosts_ilegible: '{ruta}: non è stato possibile leggerlo ({motivo})',
      hosts_codificacion: '{ruta}: codifica {codificacion}',
      hosts_bloques: '{ruta}: {bloques} blocchi di WolfCore Dev',
      hosts_sin_cierre: '{ruta}: un blocco di WolfCore Dev non ha il marcatore di chiusura',
      hosts_faltan: 'Mancano in hosts: {dominios}',
      hosts_solo_lectura: '{ruta}: attributo di sola lettura',
      path_repetidas: 'Ripetute: {entradas}',
      path_delante:
        '{entrada} viene prima degli strumenti di WolfCore Dev e contiene anche {programa}',
      antivirus_sin_leer:
        "L'antivirus è attivo; non è stato possibile leggere le sue esclusioni (serve un amministratore).",
      antivirus_sin_exclusion:
        "L'antivirus è attivo e la cartella dei dati di WolfCore Dev non è esclusa.",
      enlazador_ausente: 'Non sono stati trovati gli strumenti C++ di Visual Studio Build Tools.',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) non è installato.',
      firewall_no_comprobado:
        'Non è stato possibile leggere le regole del firewall (potrebbe servire un amministratore).',
      firewall_reglas: 'WolfCore Dev: {propias} · Residui dei test di WolfCore: {pruebas}',
      firewall_acotadas: 'Regole limitate alla rete locale:',
      firewall_ajenas: 'Regole di altri programmi:',
      firewall_quitadas: 'Regole rimosse che si possono ripristinare:',
    },
    ver: 'Mostra',
    verPuertos: 'Mostra le porte',
    detalle: {
      encontrado: 'Cosa è stato rilevato',
      significa: 'Cosa significa',
      arreglo: 'Come correggerlo',
      sinDetalle: 'La diagnosi non ha salvato altri dettagli oltre all’avviso qui sopra.',
      accesos: 'Collegamenti rapidi',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Un altro programma è già in ascolto sulla porta utilizzata da questo servizio di WolfCore Dev, quindi il servizio non può usare quella porta.',
        arreglo:
          'Chiuda quel programma se non le serve oppure, se le serve, sposti la porta di WolfCore Dev su una libera con la correzione di questo avviso (l’altro programma non viene toccato).',
      },
      proyecto: {
        significa:
          'Il progetto richiede una versione non installata, oppure uno dei suoi processi si è fermato con un errore, quindi non si apre nel browser.',
        arreglo:
          'Usa la riparazione: WolfCore Dev installa la versione con il suo checksum ufficiale, avvia ciò che serve al progetto, avvia i suoi processi e verifica che si apra. Se qualcosa continua a non funzionare, il collegamento al progetto ti porta alla sua scheda.',
      },
      puertoHuerfano: {
        significa:
          'Un processo di WolfCore Dev (della sua cartella dati) è rimasto aperto dopo una chiusura brusca e trattiene la porta, quindi il servizio non può usarla.',
        arreglo: 'Premi Ripara: WolfCore Dev chiude quel processo e riavvia il servizio.',
      },
      puertoMismo: {
        significa:
          'Il servizio è già in esecuzione al di fuori di WolfCore Dev (l’ha avviato Lei o un altro strumento): funziona, ma WolfCore Dev non lo gestisce. Non è un guasto.',
        arreglo: 'Può usarlo così com’è oppure chiuderlo affinché lo gestisca WolfCore Dev.',
      },
      puertoReservado: {
        significa:
          'Windows ha riservato un intervallo di porte (Hyper-V, WSL o Docker) e la porta di questo servizio vi rientra: nessun programma può usarla finché dura la riserva.',
        arreglo:
          'Sposti la porta di WolfCore Dev fuori dall’intervallo con la correzione di questo avviso; liberare l’intervallo è una decisione Sua, con il comando mostrato.',
      },
      ca: {
        significa:
          'L’autorità di certificazione di WolfCore Dev firma i certificati HTTPS dei Suoi siti locali: se scade, i browser smettono di considerarli attendibili.',
        arreglo:
          'Usi la correzione per creare una nuova autorità, renderla attendibile in Windows e riemettere i certificati (prima viene salvata una copia).',
      },
      certificado: {
        significa:
          'Il certificato HTTPS di un sito locale sta per scadere o è già scaduto: il browser mostrerà un avviso di sicurezza all’apertura.',
        arreglo: 'Usi la correzione per riemettere i certificati dei siti e ricaricare Nginx.',
      },
      hosts: {
        significa:
          'WolfCore Dev registra i domini dei Suoi siti nel file hosts di Windows affinché il browser li trovi: se il blocco manca, è danneggiato o non si può scrivere, quei domini non si aprono più.',
        arreglo:
          'Usi la correzione, se compare: riscrive soltanto il blocco di WolfCore Dev, con una copia preventiva, e non tocca le righe di terzi.',
      },
      firefox: {
        significa:
          'Firefox usa un proprio archivio di certificati e non considera attendibile l’autorità di WolfCore Dev, quindi mostrerà un avviso sui siti HTTPS.',
        arreglo:
          'Attivi l’attendibilità nei profili di Firefox con la correzione di questo avviso; chiuda prima Firefox, perché i profili aperti vengono saltati.',
      },
      pathDuplicados: {
        significa:
          'Il PATH dell’utente ripete voci di WolfCore Dev: non si rompe nulla, ma risulta disordinato.',
        arreglo:
          'Usi la correzione: rimuove soltanto le voci ripetute di WolfCore Dev, con una copia del valore precedente; quelle di altri programmi non vengono toccate.',
      },
      pathAjeno: {
        significa:
          'Un’altra cartella con lo stesso programma precede quella di WolfCore Dev nel PATH, quindi i terminali usano quella versione e non quella di WolfCore Dev.',
        arreglo:
          'WolfCore Dev non modifica questo aspetto automaticamente: se preferisce la propria versione, sposti o rimuova quella voce nelle variabili d’ambiente di Windows.',
      },
      disco: {
        significa:
          'Windows o il disco stesso segnalano indizi di guasto o di usura (stato, errori non corretti, previsione di guasto, usura o temperatura). WolfCore Dev si limita a informare: non tocca mai il disco.',
        arreglo:
          'Faccia al più presto un backup di ciò che è importante, soprattutto se lo stato è critico, e verifichi ogni segnale nello strumento di stato dei dischi. WolfCore Dev non ripara i dischi.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev è in esecuzione all’interno di una copia isolata (pacchetto MSIX), per esempio avviato dal terminale di un’altra applicazione: i suoi dati vengono salvati in quella copia e non nella cartella reale.',
        arreglo: 'Lo chiuda e lo apra dal menu Start di Windows.',
      },
      copiaAislada: {
        significa:
          'È rimasta una copia isolata dei dati di WolfCore Dev, risalente a un’esecuzione all’interno di un pacchetto MSIX: non è la cartella reale e può contenere dati vecchi.',
        arreglo:
          'Controlli la cartella indicata qui sopra e la elimini a mano se non le serve; WolfCore Dev non la elimina automaticamente.',
      },
      vcredist: {
        significa:
          'Manca Microsoft Visual C++ 2015-2022 (x64), di cui PHP e altri servizi hanno bisogno per avviarsi.',
        arreglo:
          'Usi la correzione per installarlo con winget (il programma di installazione di Microsoft chiede un proprio permesso) oppure lo installi a mano dalla pagina di Microsoft.',
      },
      enlazador: {
        significa:
          'Rust è installato, ma mancano gli strumenti C++ di Visual Studio Build Tools (linker MSVC): cargo non potrà collegare i programmi che compila.',
        arreglo:
          'Installi le Build Tools con gli strumenti C++ usando il comando mostrato; pesano diversi GB e richiedono i permessi di amministratore, quindi la decisione spetta a Lei.',
      },
      antivirus: {
        significa:
          'L’antivirus analizza ogni file che PHP e i servizi leggono nella cartella dei dati di WolfCore Dev, e per questo possono avviarsi più lentamente.',
        arreglo:
          'Aggiunga la cartella dei dati alle esclusioni dell’antivirus con il comando mostrato; WolfCore Dev non lo fa automaticamente.',
      },
      fwReglas: {
        significa:
          'Windows ha creato regole che consentono l’ingresso dalla rete a programmi di WolfCore Dev (nginx, PHP o database) quando ne è stato accettato l’avviso del firewall: quei programmi risultano aperti agli altri computer.',
        arreglo:
          'Usi la correzione per rimuovere le regole che seleziona, una per una; viene salvata una copia protetta per ricrearle e quelle di altri programmi non vengono mai toccate. Richiede i permessi di amministratore.',
      },
      fwNoComprobado: {
        significa:
          'Non è stato possibile leggere le regole del firewall di Windows, quindi non si sa se un programma di WolfCore Dev sia aperto alla rete.',
        arreglo:
          'Controlli di nuovo; se nulla cambia, potrebbero servire i permessi di amministratore per leggerle. Nel frattempo può vederle in Windows Firewall con sicurezza avanzata.',
      },
      fwAjenas: {
        significa:
          'Esistono regole in ingresso di altri programmi (FlyEnv, Laragon, XAMPP o altri) per nginx, PHP o database: non appartengono a WolfCore Dev.',
        arreglo:
          'Vengono solo mostrate: WolfCore Dev non le rimuove mai. Se non le servono, le rimuova Lei stesso da Windows Firewall con sicurezza avanzata.',
      },
      fwAcotadas: {
        significa:
          'Queste regole di WolfCore Dev sono limitate alla rete locale (profilo privato, sottorete locale e porte specifiche), come quelle che l’applicazione consiglia per condividere un sito.',
        arreglo:
          'Non occorre fare nulla: vengono solo mostrate. Per smettere di condividere, usi lo strumento di condivisione.',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev ha rimosso in precedenza regole del firewall e ha salvato una copia protetta: se un programma ha smesso di ricevere connessioni dalla rete, potrebbe essere questo il motivo.',
        arreglo:
          'Usi la correzione per ricreare solo le regole che seleziona, con gli stessi dati mostrati; se tutto funziona, non occorre fare nulla.',
      },
      servicio: {
        significa: 'Il servizio si è fermato con un errore e non sta servendo i Suoi progetti.',
        arreglo:
          'Usi la correzione per riavviarlo; se fallisce di nuovo, la parte finale del suo registro (qui sopra e nella schermata dei registri) ne indica il motivo, per esempio una porta occupata.',
      },
    },
    dialogo: {
      reglas: 'Regole interessate: deselezioni quelle che non vuole toccare.',
      sinSeleccion: 'Selezioni almeno una regola per continuare.',
      reglasNota:
        "Nulla cambia senza la sua conferma e l'autorizzazione di amministratore. Se una regola è cambiata dopo essere stata mostrata, viene saltata.",
    },
    reparaciones: {
      firewall:
        'Rimuove queste regole in entrata del firewall, una per una e con il loro nome esatto. Prima viene salvata una copia nella chiave di registro protetta HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos per poterle ricreare. Le regole di altri programmi non vengono mai toccate.',
      firewall_restaurar:
        'Ricrea le regole che seleziona, con lo stesso programma, profilo, protocollo, porte e indirizzi mostrati, dalla copia protetta (non dal file in etc/). Quei programmi potranno di nuovo accettare connessioni di rete.',
    },
  },
  versiones: {
    soloUltima: 'Composer viene sempre installato nella sua versione più recente.',
    parchePhp: {
      noBorrada: (version: string) =>
        `La copia ${version} non si è potuta eliminare (forse un file è in uso): occupa ancora spazio nella cartella delle patch.`,
      titulo: (rama: string, nueva: string) => `Aggiornare PHP ${rama} a ${nueva}`,
      tituloVolver: (rama: string) => `PHP ${rama}: tornare alla versione precedente`,
      cargando: 'Verifica della patch in corso…',
      fallaPlan: 'Impossibile verificare la patch di PHP',
      versiones: (actual: string, nueva: string) =>
        `Versione attuale ${actual}; disponibile ${nueva}.`,
      preparaTexto:
        'Viene scaricata con l’impronta verificata e messa accanto. Per ora non cambia nulla.',
      preparar: 'Prepara',
      prepararFallo: 'Impossibile preparare la patch',
      preparado: (actual: string) =>
        `Patch preparata accanto. I suoi siti continuano a usare PHP ${actual} finché non conferma il cambio.`,
      copiaHecha:
        'Prima di preparare l’aggiornamento è stata fatta una copia del suo php.ini e delle sue estensioni.',
      extensionesCopiadas: (lista: string) =>
        `Estensioni di terze parti spostate nella patch: ${lista}.`,
      avisosTitulo: 'Estensioni che potrebbero non caricarsi',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} è compilata per ${api} e questo PHP è ${apiPhp}: potrebbe non caricarsi. Nulla viene attivato o disattivato da solo.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Questi siti usano PHP ${rama} e verranno riavviati: ${n}`,
      sitiosMas: (n: number) => `e altri ${n}`,
      sinSitios: (rama: string) => `Nessun sito usa PHP ${rama}.`,
      enUso: 'PHP in uso: verrà fermato e riavviato.',
      noEnUso: 'PHP è spento: non c’è nulla da riavviare.',
      comprobacion:
        'Prima del cambio si verifica che nessun php.exe né php-cgi.exe di questa versione sia ancora in esecuzione, nemmeno di un progetto; se ne resta uno, non viene modificato nulla.',
      unaAnterior: (version: string) =>
        `Viene conservata una sola versione precedente: con il cambio si elimina la copia ${version}.`,
      cambiar: (nueva: string) => `Passa a ${nueva}`,
      confirmarCambio: 'Conferma il cambio',
      deshacer:
        'Se qualcosa non va a metà, tutto viene annullato e la versione attuale continua a funzionare.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} ora è ${nueva}.`,
      volver: (anterior: string) => `Torna alla versione precedente (${anterior})`,
      confirmarVolver: 'Conferma il ritorno',
      cambioFallo: 'Impossibile cambiare PHP',
      seccionTitulo: 'Tornare alla versione precedente di PHP',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (attuale ${actual})`,
    },
    avisoMaven:
      'WolfCore Dev avvia Maven direttamente con il JDK e, per sicurezza, non legge .mvn/jvm.config né la variabile MAVEN_OPTS. Se il suo progetto ne ha bisogno, esegua Maven da un terminale.',
    avisoRuby:
      "Ruby viene installato senza il Devkit (MSYS2) e senza toccare il suo PATH né il registro di Windows: non c'è un programma di installazione. Le gemme con estensioni native senza binario precompilato richiedono il Devkit. È un passaggio manuale: apra un terminale dal progetto ed esegua «ridk install» (installa MSYS2 sul suo computer e scarica da internet).",
    avisoJdk:
      "Maven e Gradle funzionano con un JDK di WolfCore Dev e non ne è ancora installato nessuno. Installi Java (Temurin) dall'elenco dei servizi.",
    avisoMeilisearch:
      "Ogni versione secondaria di Meilisearch ha i propri dati. Se passa a un'altra versione secondaria (ad esempio da 1.58 a 1.59), i suoi indici e MEILISEARCH_KEY saranno nuovi: dovrà reindicizzare e aggiornare il .env dei suoi progetti.",
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n) => `Patch precedenti (${n})`,
  },
  memoria: {
    subtitulos: {
      liviano: 'Solo WolfCore Dev e i suoi servizi',
      moderado: 'Anche i programmi aperti non critici',
      profundo: 'Inoltre la cache dei file di Windows',
    },
    etiqueta: 'Libera memoria',
    tituloEtiqueta: 'Libera memoria RAM',
    liberando: 'Liberazione…',
    niveles: {
      liviano: 'Leggero',
      moderado: 'Moderato',
      profundo: 'Profondo',
    },
    queHace: {
      liviano:
        'Riduce la memoria di lavoro di WolfCore Dev e dei suoi servizi; Windows la ricarica quando serve.',
      moderado:
        'Quanto sopra, più quella dei programmi aperti non critici; Windows la ricarica quando serve. Non ne chiude nessuno.',
      profundo:
        'Quanto sopra, più lo svuotamento della cache dei file e della lista di standby di Windows.',
    },
    requiereAdmin: 'Richiede l’autorizzazione di amministratore',
    calculando: 'Calcolo in corso…',
    noDisponible: 'Non disponibile',
    sugerencia:
      'Passi il mouse su un livello o lo selezioni con la tastiera per vedere cosa fa e quanto libererebbe.',
    liberaria: (cantidad: string) => `Libererebbe ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `Libererebbe fino a ≈ ${cantidad}`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} dai processi`,
    procesosCifraHasta: (cantidad: string) => `Fino a ≈ ${cantidad} dai processi`,
    listaEsperaCifra: (cantidad: string) =>
      `La lista di standby (${cantidad}) diventa memoria libera`,
    avisoPantallaTitulo: 'Schermo intero rilevato',
    avisoPantalla:
      'Un gioco o un’applicazione è a schermo intero: liberare memoria può causare scatti.',
    notaEstimacion:
      'È una stima con la memoria di questo momento: il valore reale può variare. Nessun programma viene chiuso e nulla va perso.',
    notaProfundo:
      'I programmi possono impiegare un istante in più al prossimo utilizzo, mentre ricaricano ciò che serve.',
    profundoTitulo: 'Libera memoria in modalità Profondo',
    profundoTexto:
      'Verranno svuotate la memoria dei processi, la lista di standby e la cache dei file di Windows. Nessun programma viene chiuso e nulla va perso.',
    confirmarUac:
      'Windows mostrerà una finestra di autorizzazione di amministratore (UAC) che dovrà accettare per continuare. Se la annulla, verranno svuotati solo i processi.',
    continuar: 'Continua',
    cancelar: 'Annulla',
    aumentoTitulo: 'Aumento misurato adesso',
    nivelAplicado: (nivel: string) => `Livello applicato: ${nivel}.`,
    antes: 'Memoria disponibile prima',
    despues: 'Memoria disponibile dopo',
    aumentoDisponible: 'Aumento della memoria disponibile',
    aumentoLibre: 'Aumento della memoria libera',
    procesos: (vaciados: number, omitidos: number) =>
      `Processi svuotati: ${vaciados}. Ignorati: ${omitidos}.`,
    purga: {
      hecha: 'La lista di standby e la cache dei file sono state svuotate.',
      cancelada:
        'L’autorizzazione di amministratore è stata annullata: sono stati svuotati solo i processi.',
      tiempo:
        'Nessuna risposta all’autorizzazione di amministratore in tempo: sono stati svuotati solo i processi.',
      sinCache:
        'La lista di standby è stata svuotata, ma Windows non è riuscito a svuotare la cache dei file.',
      error:
        'Non è stato possibile svuotare la lista di standby: sono stati svuotati solo i processi.',
    },
    notaResultado:
      '«Disponibile» è la memoria libera più la lista di standby di Windows. È quanto misurato adesso: Windows riutilizza subito quella memoria, quindi può tornare a scendere non appena un altro programma la richiede.',
    cerrar: 'Chiudi',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Chi ha il link vedrà tutto il contenuto della cartella. Non condividere nulla con password, chiavi o file .env. Per qualcosa di sicuro e con scadenza usa Strumenti › Condividi.',
      ftpTitulo: 'Esporre un server FTP (TCP)',
      ftpTcp:
        'FTP non è web: usa TCP. Il tunnel gratuito di cloudflared (trycloudflare.com) inoltra solo HTTP, quindi NON va bene per FTP. Con ngrok serve un account con TCP abilitato (può chiedere una carta di verifica). Con cloudflared servirebbe un tunnel sul tuo dominio e, all’altro capo, cloudflared access tcp.',
      ftpClaro:
        'FTP non è cifrato: utente e password viaggiano in chiaro su Internet. Usa un account di prova da eliminare dopo, mai quello del tuo server reale.',
      ftpPasivo:
        'Inoltre FTP apre porte dati separate (modalità passiva): una sola porta nel tunnel non basta quasi mai. Se puoi, usa SFTP o condividi la cartella sul web.',
      ftpEjemplo: 'Esempio con ngrok (porta 2121 del tuo FTP di prova):',
      titulo: 'Tunnel a mano: comandi per strumento',
      intro:
        'Scegli lo strumento e copia il comando del caso che ti serve. Ogni comando pubblica qualcosa del tuo computer su Internet: usalo solo per il tempo necessario e chiudilo alla fine. WolfCore Dev non ne esegue nessuno.',
      datos: 'Valori dei comandi',
      puerto: 'Porta locale',
      sitio: 'Sito (.test)',
      carpeta: 'Cartella',
      herramienta: 'Strumento di tunnel',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): gratis e senza account per un tunnel rapido; l’indirizzo cambia ogni volta.',
        ngrok:
          'ngrok 3: serve un account gratuito e il suo token; include ispettore delle richieste e server di file.',
        expose: 'Expose (Beyond Code): pensato per i siti .test PHP e Laravel; serve un account.',
        tailscale:
          'Tailscale: «serve» condivide solo con i dispositivi della tua rete privata; «funnel» pubblica su Internet.',
      },
      casos: {
        puerto: {
          titulo: 'Condividere una porta locale',
          texto: 'Un’app che ascolta già su 127.0.0.1 (Vite, Laravel con artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Condividere un sito .test',
          texto:
            'Un sito Apache o Nginx con dominio .test: il server deve ricevere l’intestazione Host con quel nome.',
        },
        carpeta: {
          titulo: 'Condividere una cartella o un file',
          texto:
            'Per far scaricare file. Per qualcosa di sola lettura e con scadenza usa Strumenti › Condividi.',
        },
        clave: {
          titulo: 'Con password',
          texto: 'Chi apre il link deve prima identificarsi.',
        },
        prueba: {
          titulo: 'Aprire una porta di prova veloce',
          texto: 'Un server minimo per verificare che il tunnel funzioni, e il suo tunnel.',
        },
        estado: {
          titulo: 'Vedere lo stato o l’ispettore',
          texto: 'Quali tunnel sono aperti e quali richieste arrivano.',
        },
        cerrar: {
          titulo: 'Chiudere',
          texto: 'Alla fine chiudi il tunnel perché non sia più raggiungibile.',
        },
      },
      notas: {
        cfUrl: 'Mostra un indirizzo *.trycloudflare.com che cambia a ogni avvio.',
        cfHost:
          '--http-host-header riscrive l’intestazione Host perché Apache o Nginx servano quel sito.',
        servidorLocal:
          '1. Servi la cartella su una porta locale (solo 127.0.0.1; serve Node.js). 2. Apri il tunnel verso quella porta:',
        cfCorreo:
          'cloudflared non ha password di base: con --allowed-mail chiede al visitatore un codice ricevuto a quell’e-mail.',
        claveServidor: 'Oppure metti la password nel server locale stesso: la chiederà il browser.',
        servidorPrueba: 'Server minimo con Python (serve la cartella corrente su quella porta):',
        cfHola: 'Oppure il server di prova incluso in cloudflared:',
        cfMetricas: 'Metriche su http://127.0.0.1:20241/metrics mentre il tunnel è aperto.',
        cfNombre: 'Per i tunnel con nome (quelli del tuo account Cloudflare):',
        ctrlC: 'Premi nella console dove gira:',
        ngrokToken: 'Una sola volta: salva il tuo token ngrok (lo vedi su dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Salva questo in un file .yml (policy di traffico di ngrok):',
        ngrokPolitica:
          'E apri il tunnel con quella policy (ngrok 3 segna --host-header e --basic-auth come obsoleti):',
        ngrokArchivos: 'ngrok ha un server di file: percorso assoluto con due barre dopo «file:».',
        ngrokInspector:
          'Apre l’ispettore web di ngrok: ogni richiesta con la sua risposta e «Replay» per ripeterla.',
        exposeInstalar: 'Una sola volta: accedi con il tuo account Expose.',
        exposeSitio: 'Expose condivide il sito .test per nome.',
        exposeClave: 'Password di base di Expose (utente:password):',
        exposePanel: 'Apre il pannello di Expose con le richieste (usa la porta 4040, come ngrok).',
        tsFunnel:
          'Pubblico su https://<dispositivo>.<rete>.ts.net (Funnel usa solo le porte 443, 8443 e 10000).',
        tsServe: 'Solo per i dispositivi della tua rete Tailscale:',
        tsHost:
          'Tailscale non riscrive l’intestazione Host: aggiungi il nome *.ts.net come alias del sito in Apache o Nginx, oppure usa una porta dedicata.',
        tsArchivos:
          'In una console da amministratore e con percorso assoluto; una cartella mostra il suo elenco.',
        tsSinClave: 'Funnel è pubblico e senza password: condividi solo nella tua rete con serve…',
        tsEstado: 'Cosa si sta pubblicando:',
        tsCerrar:
          'Con --bg resta attivo dopo il riavvio: spegnilo con reset (o ripetendo il comando con off).',
      },
      probar: (url) => `Prova ${url} nel client HTTP`,
      nota: 'Comandi verificati nella documentazione ufficiale di cloudflared, ngrok, Expose e Tailscale a dicembre 2026. Se qualcosa non funziona, consulta la loro documentazione: possono cambiare.',
      avisoPuerto:
        'La porta deve essere un intero da 1 a 65535: i comandi usano 8080 finché non la correggi.',
      avisoSitio:
        'Il sito può contenere solo lettere, cifre, punti e trattini (ad esempio miapp.test): i comandi usano miapp.test finché non lo correggi.',
      avisoCarpeta:
        'La cartella deve essere un percorso come C:\\ruta\\carpeta, senza virgolette né i caratteri $ ` % ! & | ; < > ^: i comandi usano il percorso di esempio finché non la correggi.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Attenzione: finché il tunnel è aperto, quella porta è raggiungibile da Internet. Lo chiuda appena ha finito.',
        httpTitulo: 'Pagina web (HTTP)',
        http: 'È ciò che WolfCore Dev fa per lei: apra il suo sito e usi «Condividi». Va bene qualsiasi provider; Cloudflare rapido è il più semplice.',
        tcpTitulo: 'Una porta qualsiasi (TCP)',
        tcp: 'Per un servizio proprio che non è web. Lo offrono solo i provider con tunnel TCP (ngrok con account verificato, secondo il piano; Tailscale nella sua rete privata). Sostituisca 8080 con la sua porta.',
        ftpTitulo: 'FTP di prova',
        ftp: 'FTP usa un secondo canale per i dati: tramite un tunnel TCP funziona solo in modalità passiva con una porta dati fissa e la password viaggia in chiaro. Per le prove usi un sito vuoto; se può, preferisca SFTP (SSH).',
        bdTitulo: 'Database',
        bd: 'Utile per mostrare dei dati a una persona di fiducia per un po’. Un database aperto su internet riceve subito tentativi di accesso: usi una password robusta, un utente di sola lettura e chiuda il tunnel al termine. Meglio ancora, una rete privata.',
        sshTitulo: 'SSH',
        ssh: 'Permette di accedere a questo computer dall’esterno. Lo usi solo con chiavi o password robuste e chiuda il tunnel al termine. Con Cloudflare, chi si connette ha bisogno di cloudflared; con ngrok il TCP richiede un account verificato.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare rapido: solo HTTP/HTTPS e senza account. L’indirizzo cambia a ogni uso e non c’è garanzia di disponibilità. Non va bene per TCP, FTP, database o SSH.',
        cloudflareNombre:
          'Cloudflare con nome: richiede un account e un dominio su Cloudflare. Pubblica HTTP; per SSH o TCP chi si connette deve usare cloudflared (o WARP) con Cloudflare Access: non è una porta pubblica che qualsiasi client possa aprire.',
        ngrok:
          'ngrok: HTTP funziona con l’account gratuito. I tunnel TCP (SSH, database, FTP) richiedono un account verificato e i limiti dipendono dal piano. Indirizzo e porta possono cambiare.',
        expose:
          'Expose: HTTP funziona con il suo account. I tunnel TCP dipendono dal piano: controlli la documentazione prima di farci affidamento.',
        tailscale:
          'Tailscale: Serve condivide solo con i dispositivi della sua rete privata (va bene per SSH, database e FTP se anche l’altro dispositivo ha Tailscale). Funnel pubblica su internet ed è pensato soprattutto per HTTPS.',
      },
      valores: {
        si: 'Sì',
        no: 'No',
        cond: 'Con condizioni',
      },
      titulo: 'Condividere qualcosa che non è una pagina web',
      ahora:
        'Oggi WolfCore Dev apre tunnel HTTP per i suoi siti. Per TCP, FTP, database e SSH, questa guida le dà il comando da eseguire nel suo terminale: WolfCore Dev non lo esegue e non apre alcuna porta al suo posto.',
      matrizTitulo: 'Cosa permette ciascun provider?',
      colProveedor: 'Provider',
      colBd: 'Database',
      leyenda:
        'Con condizioni: dipende dal suo piano o account, oppure dal fatto che chi si connette usi anche un programma o sia nella sua rete privata. Legga la nota di ciascun provider.',
      comandoNota: 'Lo esegua lei nel suo terminale; WolfCore Dev non lo avvia.',
      seguridad:
        'Non condivida un database, SSH o FTP su internet senza password robuste né lo lasci aperto: lo chiuda al termine. Se può, usi una rete privata come Tailscale.',
    },
    tuneles: {
      titulo: 'Guida ai tunnel',
      copiar: 'Copia il comando',
    },
    http: {
      buscar: 'Cerca per numero, nome o testo',
      familia: 'Famiglia',
      todas: 'Tutte',
      verMetodos: 'Metodi',
      verCodigos: 'Codici di stato',
      resultados: (n) => `${n} ${n === 1 ? 'risultato' : 'risultati'}`,
      vacio: 'Nessun elemento corrisponde alla ricerca.',
      seguro: 'Sicuro',
      noSeguro: 'Non sicuro',
      idempotente: 'Idempotente',
      noIdempotente: 'Non idempotente',
      noEstandar: 'Non standard',
      broma: 'Codice scherzoso (RFC 2324)',
      causas: 'Cause comuni',
      solucion: 'Come risolverlo',
      ejemplo: 'Esempio',
      copiarEjemplo: "Copia l'esempio",
      probar: 'Provalo',
      probarTitulo:
        'Provi questo esempio nel client HTTP (non viene inviato nulla finché non preme Invia)',
      servidorActivo: (puerto) =>
        `Server di esempio in esecuzione su 127.0.0.1:${puerto} mentre usa la guida o il client HTTP. È raggiungibile solo da questo computer e si arresta quando esce o dopo 10 min di inutilizzo.`,
      sinTraduccion: 'Non tradotto in questa lingua: mostrato in inglese.',
      familias: {
        '1xx': '1xx Informativi',
        '2xx': '2xx Successo',
        '3xx': '3xx Reindirizzamento',
        '4xx': '4xx Errore del client',
        '5xx': '5xx Errore del server',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Crei un repository vuoto.',
          primerCommit:
            'Faccia il suo primo commit: crei un file, lo prepari con git add e lo salvi con git commit -m.',
          rama: 'Crei un nuovo branch e vi si sposti.',
          commitEnRama:
            'Faccia un commit sul nuovo branch (crei un altro file, lo prepari e lo confermi).',
          fusionar: 'Torni su main e unisca il nuovo branch con git merge.',
          deshacer:
            'Annulli l’ultimo commit di main conservandone le modifiche (git reset --soft HEAD~1).',
        },
        intro:
          'Si eserciti con git senza rischi: questo simulatore vive solo in memoria e non tocca alcun repository né file del suo computer. Digiti un comando e guardi cambiare il diagramma.',
        prompt: 'Digiti un comando, ad esempio: git init',
        ejecutar: 'Esegui',
        reiniciar: 'Ricomincia da zero',
        terminal: 'Terminale di pratica',
        salidaVacia: 'Qui apparirà ciò che git stamperebbe. Provi git init.',
        ayudaTitulo: 'Comandi che capisce',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status e reset; più touch, echo testo > file, cat, ls e rm per avere file con cui lavorare. Digiti help per vedere l’elenco.',
        diagrama: 'Diagramma di commit e branch',
        diagramaVacio:
          'Non ci sono ancora commit. Crei un file, lo prepari con git add e faccia il suo primo commit.',
        diagramaAyuda:
          'Ogni cerchio è un commit; le etichette mostrano i branch e dove si trova HEAD (il punto in cui lavora).',
        retosTitulo: 'Sfide guidate',
        retoNumero: 'Sfida {n} di {total}',
        retoHecho: 'Sfida superata!',
        todosHechos:
          'Ha completato tutte le sfide! Continui a provare da solo o ricominci da zero.',
        verPista: 'Mostra il suggerimento',
        ocultarPista: 'Nascondi il suggerimento',
        saltar: 'Salta questa sfida',
      },
      verSimulador: 'Simulatore',
      buscar: 'Cerca un argomento o un comando',
      verGuia: 'Guida',
      verLaboratorio: 'Laboratorio',
      todos: 'Tutti',
      grupos: {
        basico: 'Le basi',
        ramas: 'Rami',
        deshacer: 'Annullare',
        remotos: 'Remoti e tag',
        github: 'GitHub',
      },
      resultados: (n) => `${n} ${n === 1 ? 'argomento' : 'argomenti'}`,
      vacio: 'Nessun elemento corrisponde alla ricerca.',
      ejemplo: 'Esempio',
      errores: 'Errori comuni',
      copiarEjemplo: "Copia l'esempio",
      peligroso: 'Pericoloso',
      sinTraduccion: 'Non tradotto in questa lingua: mostrato in inglese.',
      avisoGithub:
        'Questa parte è solo una spiegazione: WolfCore Dev non crea account, non accede a GitHub né usa token da questa guida. I nomi e i valori degli esempi sono inventati.',
      irLaboratorio: 'Eserciti nel laboratorio',
      lab: {
        intro:
          'Un repository di pratica e un «remoto» locale, in una cartella che appartiene a WolfCore Dev. Non usa internet né GitHub e non tocca i suoi progetti né le sue impostazioni di git.',
        sinGit: {
          titulo: 'Git non è installato',
          texto:
            'Il laboratorio usa il git del suo sistema. Lo installi con il pulsante (winget, solo per il suo utente) e verrà rilevato senza riavviare WolfCore Dev.',
        },
        cargando: 'Preparazione del laboratorio…',
        reiniciar: 'Reimposta laboratorio',
        reiniciarAyuda: 'Elimina solo la cartella di pratica e la lascia come nuova.',
        reiniciado: 'Laboratorio reimpostato.',
        version: (v) => `git ${v}`,
        ordenes: 'Comandi',
        mensaje: 'Messaggio del commit',
        mensajePorDefecto: 'Modifica di pratica',
        rama: 'Ramo',
        etiqueta: 'Tag',
        archivo: 'File',
        descripciones: {
          init: 'crea il repository',
          status: 'mostra cosa è cambiato',
          add: 'prepara quel file per il commit',
          addTodo: 'prepara tutte le modifiche',
          commit: 'salva ciò che è preparato con il suo messaggio',
          log: 'mostra la cronologia come albero',
          diff: 'mostra le modifiche non ancora preparate',
          diffStaged: 'mostra le modifiche già preparate',
          branch: 'elenca i rami',
          branchN: 'crea un ramo senza passarci',
          switch: 'passa a quel ramo',
          switchC: 'crea il ramo e ci passa',
          merge: 'unisce quel ramo a quello attuale',
          mergeAbort: 'annulla l’unione in corso',
          stash: 'mette da parte le modifiche senza salvarle',
          stashList: 'elenca ciò che è stato messo da parte',
          stashPop: 'recupera l’ultimo elemento messo da parte',
          restore: 'scarta le modifiche di quel file',
          restoreStaged: 'toglie il file da ciò che è preparato',
          resetSoft: 'annulla l’ultimo commit e mantiene le modifiche',
          revert: 'crea un commit che annulla l’ultimo',
          remoteAdd: 'collega il remoto locale «origin»',
          remoteV: 'mostra i remoti configurati',
          fetch: 'scarica le novità senza unirle',
          pull: 'scarica e unisce le novità',
          push: 'invia il ramo al remoto',
          pushTags: 'invia i tag al remoto',
          tag: 'elenca i tag',
          tagN: 'contrassegna il commit attuale con quel tag',
        },
        grupos: {
          basico: 'Le basi',
          ramas: 'Rami',
          guardar: 'Salvare e annullare',
          remoto: 'Remoto locale',
        },
        archivos: {
          titulo: 'File di pratica',
          ayuda: 'Si possono modificare solo questi file, con testo fino a 2000 caratteri.',
          guardar: 'Salva file',
          guardado: 'File salvato.',
          areaTexto: (n) => `Contenuto di ${n}`,
        },
        salida: 'Output',
        salidaVacia: 'Prema un comando per vedere qui la risposta di git.',
        codigo: (n) => (n === 0 ? 'Terminato correttamente' : `Terminato con codice ${n}`),
        truncada: "L'output è stato troncato.",
        historial: 'Cronologia',
        historialVacio: 'Non ci sono ancora commit: esegua git init, git add e git commit.',
        conflicto: {
          titulo: 'Esercizio guidato: un conflitto',
          intro:
            'Due rami modificano la stessa riga. Vedrà come compare il conflitto e come risolverlo.',
          paso: (n, total) => `Passo ${n} di ${total}`,
          ejecutar: 'Esegui questo passo',
          hecho: 'Fatto',
          reempezar: 'Ricomincia',
          esperado: 'Git ha segnalato il conflitto: è ciò che ci si aspetta in questo passo.',
          elegir: {
            mia: 'Mantieni quella di main (verde)',
            otra: 'Mantieni quella di rama-a (rosso)',
            ambas: 'Mantieni entrambe',
          },
          final: 'Fatto: ha risolto un conflitto. Guardi la cronologia.',
          pasos: [
            {
              titulo: 'Preparare il laboratorio',
              texto:
                'Il laboratorio viene reimpostato e viene creato il primo commit con colores.txt («color: azul»).',
            },
            {
              titulo: 'Modificare la riga su rama-a',
              texto:
                'Viene creato il ramo rama-a, la riga diventa «color: rojo» e viene fatto il commit.',
            },
            {
              titulo: 'Modificare la stessa riga su main',
              texto: 'Si torna a main, la riga diventa «color: verde» e viene fatto il commit.',
            },
            {
              titulo: 'Provare il merge',
              texto:
                'rama-a viene unito a main. Git non sa quale riga mantenere e lascia un conflitto.',
            },
            {
              titulo: 'Scegliere una versione',
              texto:
                'Scelga quale versione della riga mantenere. colores.txt ora contiene i marcatori del conflitto.',
            },
            {
              titulo: 'Confermare la risoluzione',
              texto:
                "colores.txt viene aggiunto all'area di staging (add) e viene fatto il commit che chiude il merge.",
            },
          ],
          progreso: (n, total) => `${n} passi su ${total} fatti`,
          queHace: 'Cosa fa',
          porQueTitulo: 'Perché',
          porQue: [
            'Per esercitarsi serve un repository con almeno un commit: è il punto di partenza comune dei due branch.',
            'Un branch è una linea di lavoro a parte: ciò che cambi qui non tocca main finché non viene unito.',
            'Intanto anche main va avanti e cambia la STESSA riga: così si prepara lo scontro.',
            'git merge prova a unire le due storie. Siccome entrambe hanno cambiato la stessa riga, non può decidere da solo e si ferma.',
            'Risolvere un conflitto significa modificare il file e lasciare il testo finale: togliere i marcatori <<<<<<<, ======= e >>>>>>>.',
            'git add segna il conflitto come risolto e il commit conclude il merge: la cronologia mostra i due branch uniti.',
          ],
          ordenes: 'Comandi di questo passo',
          escribe: (archivo, texto) => `Scrive in ${archivo}: «${texto}»`,
          reinicia: 'Reimposta il laboratorio (cancella solo la cartella di pratica)',
          eligeAntes: 'Scegli prima una versione della riga.',
          resultado: 'Cosa ha risposto git',
          sinResultado:
            'Fai clic su «Esegui questo passo» e vedrai qui, accanto al passo, cosa risponde git.',
          fallo:
            'Un comando non è riuscito in modo imprevisto: leggi l’output e prova «Ricomincia».',
          anterior: 'Indietro',
          siguiente: 'Avanti',
        },
        modos: 'Modalità del laboratorio',
        modoGuiado: 'Esercizio guidato',
        modoLibre: 'Pratica libera',
      },
    },
    exportar: {
      boton: 'Esporta',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Preparazione del documento…',
      hecho: 'Guida esportata',
      tituloHttp: 'Guida ai codici di stato e ai metodi HTTP',
      tituloGit: 'Guida a Git e GitHub',
    },
  },
  editorCodigo: {
    intro: (mb) =>
      `Un editor leggero con evidenziazione per file di testo fino a ${mb} MB. Scelga il file nella finestra di sistema; il salvataggio chiede sempre conferma e prima lascia una copia nella cartella dei dati di WolfCore Dev.`,
    abrir: 'Apri file…',
    abriendo: 'Apertura in corso…',
    guardar: 'Salva',
    guardando: 'Salvataggio in corso…',
    recargar: 'Ricarica dal disco',
    vacio: 'Apra un file per iniziare a modificare.',
    sinCambios: 'Nessuna modifica',
    conCambios: 'Modifiche non salvate',
    posicion: (linea, columna) => `Riga ${linea}, colonna ${columna}`,
    areaTexto: (nombre) => `Editor di codice: ${nombre}`,
    salirTeclado: "Per uscire dall'editor con la tastiera, prema Esc e poi Tab.",
    guardado: 'File salvato.',
    copiaPrevia: (ruta) => `Copia di backup: ${ruta}`,
    cancelar: 'Annulla',
    enlaceDuro:
      'Questo file ha più di un nome su disco (un collegamento reale). Salvandolo si spezza quel collegamento: gli altri nomi mantengono il contenuto precedente.',
    saltosMixtos: {
      aviso:
        'Questo file mescola diversi tipi di fine riga. Salvando vengono tutti normalizzati a LF.',
      aceptar: 'Accetto di normalizzare le fine riga',
    },
    envGestor: {
      aviso:
        'I file .env si modificano nelle variabili del progetto, con il loro flusso per i segreti. Il pulsante apre il .env nella radice del progetto, che potrebbe non essere il file che ha tentato di aprire.',
      boton: 'Apri il .env nella radice del progetto',
    },
    huellaPerdida:
      'Salvato, ma non è stato possibile leggere la nuova impronta: il file è stato ricaricato.',
    confirmarGuardar: {
      titulo: 'Salva le modifiche',
      texto: (nombre) =>
        `Sta per essere scritto ${nombre}. Prima viene salvata una copia di ciò che è ora su disco nella cartella dei dati di WolfCore Dev.`,
      boton: 'Salva con copia di backup',
    },
    refuerzo: {
      abrirTitulo: 'File sensibile',
      guardarTitulo: 'Salva un file sensibile',
      secreto:
        'Questo file sembra contenere segreti (chiavi private, token o credenziali). Il suo contenuto verrà mostrato sullo schermo.',
      datosReales:
        'Questo file appartiene a un sito contrassegnato come contenente dati reali. Una modifica sbagliata può influire su informazioni reali.',
      instruccion: (nombre) => `Per continuare, digiti il nome del file: ${nombre}`,
      etiqueta: 'Nome del file',
      abrirBoton: 'Apri comunque',
      guardarBoton: 'Salva comunque',
    },
    cambioExterno: {
      titulo: "Il file è cambiato fuori dall'editor",
      texto:
        'Un altro programma lo ha modificato dopo che lo ha aperto, quindi non è stato salvato nulla. Può ricaricarlo (le sue modifiche vanno perse) o sovrascriverlo con ciò che ha qui.',
      recargar: 'Ricarica e scarta le mie modifiche',
      sobrescribir: 'Sovrascrivi…',
      sobrescribirTitulo: 'Sovrascrivi il file',
      sobrescribirTexto:
        "Le modifiche fatte dall'altro programma andranno perse. Il suo contenuto attuale resterà nella copia di backup.",
      sobrescribirBoton: 'Sì, sovrascrivi',
      volver: 'Indietro',
    },
    descartar: {
      titulo: 'Modifiche non salvate',
      texto: "Nell'editor ci sono modifiche non salvate. Se continua, vanno perse.",
      confirmar: 'Scarta le modifiche',
      seguir: 'Continua a modificare',
    },
    cm: {
      'Control character': 'Carattere di controllo',
      'Selection deleted': 'Selezione eliminata',
      'Go to line': 'Vai alla riga',
      go: 'vai',
      Find: 'Trova',
      Replace: 'Sostituisci',
      next: 'successivo',
      previous: 'precedente',
      all: 'tutti',
      'match case': 'maiuscole/minuscole',
      regexp: 'regexp',
      'by word': 'parola intera',
      replace: 'sostituisci',
      'replace all': 'sostituisci tutto',
      close: 'chiudi',
      'current match': 'corrispondenza attuale',
      'on line': 'alla riga',
      'replaced match on line $': 'corrispondenza sostituita alla riga $',
      'replaced $ matches': '$ corrispondenze sostituite',
      'folded code': 'codice compresso',
      unfold: 'espandi',
      to: 'a',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      'Analisi del disco in corso: può richiedere mezzo minuto. Può annullare in qualsiasi momento.',
    nadaQueLiberar: 'Ciò che è selezionato non libera spazio (0 B): non c’è nulla da pulire.',
    intro:
      'Prima analizza e mostra quanto occupa ogni elemento. Nulla viene eliminato finché non conferma, e non si avvia mai da solo né in background.',
    analizar: 'Analizza',
    analizando: 'Analisi in corso…',
    cancelarAnalisis: 'Annulla',
    analisisCancelado: 'Analisi annullata: sono mostrate solo le categorie completate.',
    ilegibles: (n: number) =>
      n === 1
        ? '1 elemento non è stato letto (senza permesso o in uso) ed è stato saltato.'
        : `${n} elementi non sono stati letti (senza permesso o in uso) e sono stati saltati.`,
    vacio: "Non c'è nulla da pulire.",
    categorias: {
      temp: {
        nombre: 'File temporanei',
        ayuda:
          'File nella sua cartella TEMP più vecchi di 24 ore. Eliminati definitivamente; si rigenerano da soli.',
      },
      'cache-chrome': {
        nombre: 'Cache di Google Chrome',
        ayuda: 'Solo le cartelle della cache di ogni profilo; mai cookie, password o cronologia.',
      },
      'cache-edge': {
        nombre: 'Cache di Microsoft Edge',
        ayuda: 'Solo le cartelle della cache di ogni profilo; mai cookie, password o cronologia.',
      },
      'cache-brave': {
        nombre: 'Cache di Brave',
        ayuda: 'Solo le cartelle della cache di ogni profilo; mai cookie, password o cronologia.',
      },
      'cache-firefox': {
        nombre: 'Cache di Firefox',
        ayuda: 'Solo la cartella cache2 di ogni profilo; mai cookie, password o cronologia.',
      },
      'wolfcore-descargas': {
        nombre: 'Download in cache di WolfCore Dev',
        ayuda: 'Archivi sciolti che non servono più. Spostati nel cestino.',
      },
      'wolfcore-registros': {
        nombre: 'Log di WolfCore Dev',
        ayuda: 'Log più vecchi di 30 giorni. Spostati nel cestino.',
      },
      prefetch: {
        nombre: 'Prefetch di Windows',
        ayuda:
          'Facoltativo. Windows lo rigenera, ma richiede che WolfCore Dev sia eseguito come amministratore.',
      },
      papelera: {
        nombre: 'Cestino',
        ayuda: 'Svuota il Cestino di tutte le unità. Non può essere annullato.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        "Browser aperto o in esecuzione in background: lo chiuda completamente per pulire la sua cache (in Edge disattivi anche l'avvio rapido e le estensioni in background)",
      'requiere-admin': "Richiede l'esecuzione di WolfCore Dev come amministratore",
      'ruta-vetada': 'Percorso protetto: non viene pulito',
      'temp-no-seguro':
        "La variabile TEMP punta a una cartella che non è la cartella temporanea dell'utente (Documenti, un'intera unità, un percorso di rete…): non viene pulita",
    },
    borradoDefinitivo: 'Eliminati definitivamente (si rigenerano da soli)',
    borradoPapeleraVaciar: 'Vengono eliminati definitivamente: non si possono recuperare',
    borradoPapelera: 'Spostati nel cestino di sistema',
    archivos: (n) => (n === 1 ? '1 file' : `${n} file`),
    carpetas: 'Per cartella',
    truncado:
      "L'analisi si è fermata a un limite (file, cartelle esaminate o tempo) per non durare troppo: c'è più di quanto mostrato.",
    marcadas: (n, t) => `${n} categorie su ${t} selezionate`,
    total: (b) => `Verrebbero liberati circa ${b}`,
    limpiando: 'Pulizia in corso…',
    progresoArchivos: (a, b) => `${a} file su ${b} elaborati`,
    progresoBytes: (a, b) => `${a} liberati su circa ${b}`,
    limpiar: 'Pulisci selezionati',
    confirmarTitulo: 'Pulire queste categorie?',
    confirmarTexto: (n) => `Verranno pulite ${n} categorie.`,
    vaciarPapeleraAviso: 'Svuotare il Cestino non può essere annullato.',
    confirmarDefinitivo: 'TEMP e cache vengono eliminati definitivamente (si rigenerano da soli).',
    confirmarPapelera: 'I log e i download di WolfCore Dev vanno nel cestino.',
    confirmarPrefetch:
      "Prefetch: Windows lo rigenera, ma i primi avvii dei programmi possono essere un po' più lenti.",
    confirmar: 'Sì, pulisci',
    cancelar: 'Annulla',
    detener: 'Interrompi la pulizia',
    resultadoTitulo: 'Risultato',
    liberado: (b) => `Liberati: ${b}`,
    enPapelera: (b) => `Di questi, ${b} sono nel cestino (lo spazio torna quando lo svuota).`,
    saltados: (n) => `File saltati: ${n}`,
    cancelado: 'Pulizia annullata: ciò che è già stato eliminato resta eliminato.',
    topeEjecucion:
      'È stato raggiunto un limite di questa esecuzione (file o tempo): analizzi e pulisca di nuovo per continuare.',
    registroFallido:
      'Non è stato più possibile scrivere il registro della pulizia, quindi la pulizia si è interrotta: ciò che è stato eliminato è registrato fino a quel punto.',
    motivos: {
      'en-uso': 'In uso',
      enlace: 'Collegamento o reparse point (non seguito)',
      protegido: 'Protetto (.env, FlyEnv o simili)',
      cambio: "Modificato dopo l'analisi",
      'sin-papelera': 'Nessun cestino disponibile',
      ilegible: 'Non è stato possibile leggerlo',
      error: "Errore durante l'eliminazione",
    },
    verRegistros: 'Mostra i log',
    registroEn: (r) => `Registro di questa pulizia: ${r}`,
    otraVez: 'Ricomincia',
    protegidas:
      'Mai toccati: dati, backup, progetti, database o file .env. I collegamenti non vengono seguiti e non viene toccato nulla al di fuori dei percorsi di questo elenco.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Categorie analizzate: ${hechas} di ${total}. Ognuna compare qui sotto non appena termina.`,
  },
  temasUi: {
    modo: 'Come si sceglie il tema',
    modoFijo: 'Scegli un tema',
    modoSistema: 'Segui il sistema',
    modoSistemaAyuda:
      'Il tema cambia con la modalità chiara o scura del sistema. Fai clic su un tema chiaro per la modalità chiara e su uno scuro per quella scura.',
    paraClaro: 'Modalità chiara',
    paraOscuro: 'Modalità scura',
    buscar: 'Cerca un tema',
    sinResultados: 'Nessun tema corrisponde alla ricerca.',
    grupos: { claro: 'Chiari', oscuro: 'Scuri', degradado: 'Con sfumatura' },
    grupoDegradadoAyuda:
      'Una sfumatura delicata sullo sfondo e schede piene sopra, perché il testo resti nitido.',
    nombres: {
      claro: 'WolfCore chiaro',
      oscuro: 'WolfCore scuro',
      aurora: 'Aurora',
      atardecer: 'Tramonto',
      oceano: 'Oceano',
      bosque: 'Foresta',
      lavanda: 'Lavanda',
      medianoche: 'Mezzanotte',
    },
    elegir: (nombre: string) => `Usa il tema ${nombre}`,
    activo: 'In uso',
    origen: (nombre: string, licencia: string) => `Palette ${nombre} · ${licencia}`,
    propio: 'Tema WolfCore',
    acentoDelTema: 'Del tema',
    cristalSoloWolfcore: 'Disponibile solo nei temi WolfCore chiaro e scuro.',
    masTemas: 'Altri temi…',
    personalizar: 'Personalizza elenco',
    personalizarAyuda:
      'Seleziona i temi che vuoi vedere. Quelli nascosti scompaiono dalla galleria e dai menu; puoi mostrarli di nuovo quando vuoi.',
    listo: 'Fatto',
    conteo: (visibles: number, total: number) => `${visibles} di ${total} visibili`,
    mostrarTodos: 'Mostra tutti',
    enLista: (nombre: string) => `Mostra il tema ${nombre} nell’elenco`,
    oculto: 'Nascosto',
    fijo: 'Fisso',
    fijoBase: 'I temi base di WolfCore sono sempre visibili.',
    fijoActivo: 'Questo tema è in uso: non può essere nascosto.',
    fijoSistema: 'È usato con «Segui il sistema»: non può essere nascosto.',
  },
  grabacionExtra: {
    resolucion: 'Risoluzione di uscita',
    resoluciones: {
      original: 'Originale',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'In basso a destra',
      'inf-izq': 'In basso a sinistra',
      'sup-der': 'In alto a destra',
      'sup-izq': 'In alto a sinistra',
    },
    tamanos: { pequena: 'Piccola', mediana: 'Media', grande: 'Grande' },
    agrandar: 'Ingrandisci se la sorgente è più piccola',
    agrandarAyuda:
      'Senza questa opzione, una sorgente più piccola della risoluzione scelta viene registrata alla sua dimensione (ingrandire non aggiunge dettagli).',
    estimacionSinOrigen: 'Scegli cosa registrare per vedere la dimensione stimata al minuto.',
    formato: 'Formato',
    mp4NoDisponible: 'MP4 non è disponibile su questo computer: si registra in WebM.',
    formatoAyuda:
      'WebM (VP9 con Opus) funziona sempre. MP4 (H.264 con AAC) è codificato dall’app stessa, senza programmi esterni, e si apre in quasi tutti i lettori.',
    camara: 'Webcam in sovrimpressione',
    camaraAyuda:
      'Usa la fotocamera predefinita; il sistema può chiedere il permesso. È accesa solo durante la registrazione.',
    camaraEsquina: 'Angolo della webcam',
    camaraTamano: 'Dimensione della webcam',
    soloWindows: 'Solo Windows',
    windowsMac: 'Windows e macOS',
    clicsNota:
      'Evidenziare i clic e mostrare i tasti non è disponibile: fuori dall’app il sistema non permette di leggerli in modo affidabile senza un programma a parte.',
    formatoNota:
      'Salvato in WebM o, se il computer lo supporta, in MP4. Nell’anteprima puoi tagliare inizio e fine ed esportare una breve GIF. Tutto avviene su questo computer: non si carica nulla.',
    alternativaNota: 'Se preferisci, il tuo sistema ha anche un registratore proprio:',
    editar: 'Taglia ed esporta',
    inicio: 'Inizio (s)',
    fin: 'Fine (s)',
    marcarInicio: 'Inizio qui',
    marcarFin: 'Fine qui',
    rangoInvalido: 'Scegli un inizio prima della fine, con almeno mezzo secondo di distanza.',
    recortar: 'Taglia',
    recortarAyuda:
      'Il tratto scelto viene registrato di nuovo (richiede la sua durata) e sostituisce la registrazione non salvata.',
    recortada: 'Fatto: la registrazione è stata tagliata.',
    cancelar: 'Annulla',
    gif: 'GIF',
    gifFps: 'Fotogrammi al secondo',
    gifAncho: 'Larghezza',
    gifExportar: 'Esporta GIF…',
    gifGuardado: 'GIF salvata in',
    errorEdicion: 'Impossibile completare. Prova con un tratto più breve.',
    vistaFormatoNota: 'WebM si apre nei browser e in VLC; MP4 in quasi tutti i lettori.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `Uscita a ${ancho}×${alto} a ${fps} fps: circa ${tamano} al minuto.`,
    recortando: (pct: number) => `Taglio in corso… ${pct} %`,
    gifAyuda: (max: number) => `Dal tratto scelto, al massimo ${max} s e senza audio.`,
    gifProgreso: (n: number, total: number) => `Fotogramma ${n} di ${total}…`,
    gifRecortado: (max: number) => `Il tratto supera ${max} s: la GIF usa solo i primi ${max} s.`,
  },
  preferencias: {
    efectoCristal: 'Effetto vetro',
    efectoCristalAyuda:
      'Sfondo con una sfumatura delicata e superfici leggermente traslucide, senza sfocatura perché il testo resti nitido. Si disattiva da solo se il computer chiede meno trasparenza.',
    traduccionParcial: 'Traduzione parziale',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: 'Tour di benvenuto',
    asistenteAyuda:
      'Riveda il tour delle schermate principali: servizi, progetti, database, strumenti e Doctor.',
    asistenteAbrir: 'Guarda il tour',
    avanzadas: 'Mostra le sezioni avanzate',
    avanzadasAyuda:
      'Aggiunge alla barra laterale le schermate usate di rado, come Container. Sono raggiungibili anche con Ctrl+K.',
    animacionInicio: 'Animazione di avvio',
    animacionInicioAyuda:
      'Disegna il logo con un tratto luminoso all’apertura dell’applicazione. La si salta con un clic. Se Windows chiede di ridurre il movimento, compare solo una breve dissolvenza.',
  },
  paleta: {
    irAServicio: (nombre) => `Vai al servizio ${nombre}`,
    irAProyecto: (nombre) => `Vai al progetto ${nombre}`,
    versionesDe: (nombre) => `Versioni di ${nombre}`,
    asistente: 'Guarda il tour di benvenuto',
  },
  env: {
    bloques: {
      meilisearch: 'Meilisearch (con la sua chiave)',
    },
  },
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Ancora nessun motore di database',
      texto:
        'Installi MySQL, MariaDB, PostgreSQL o MongoDB da Servizi per creare e gestire i database dei suoi progetti.',
      accion: 'Vai a Servizi',
      externos: (n: string) =>
        `Il computer ha già ${n} di un altro programma, ma WolfCore Dev non gestisce motori esterni. Ne installi uno proprio da Servizi per creare, salvare e ripristinare database qui.`,
    },
    serviciosVacio: {
      titulo: 'Ancora nessun servizio installato',
      texto:
        'I servizi (Nginx, PHP, database…) fanno funzionare i suoi siti. Inizi con Nginx e PHP, oppure con un database.',
      accion: 'Installa un servizio',
    },
    registrosSinFuentes: {
      titulo: 'Ancora nessun log',
      texto:
        'I log compaiono appena un servizio, un sito o un processo scrive la sua prima riga. Avvii un servizio e torni qui.',
      accion: 'Vai a Servizi',
    },
    registrosElegir: {
      titulo: 'Scelga un log',
      texto: 'Scelga una fonte nel selettore qui sopra per seguirne le righe in tempo reale.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Non è ancora arrivato alcun dump',
      texto:
        "Quando un sito esegue dump(), dd() o wd(), il dump compare qui all'istante. Apra il suo sito ed esegua quel codice.",
      accion: '',
    },
    depuracionApagado: {
      titulo: "L'acquisizione è disattivata",
      texto:
        "Con l'acquisizione attiva, le chiamate dump() e dd() dei suoi siti arrivano qui senza toccare il browser. La attivi e avvii un sito.",
      accion: "Attiva l'acquisizione",
    },
    depuracionElegir: {
      titulo: 'Scelga un dump',
      texto: "Selezioni un dump dall'elenco per vederne il contenuto, il file e l'URL di origine.",
      accion: '',
    },
    erroresVacio: {
      titulo: 'Nessun errore nei log',
      texto:
        'Gli errori di PHP, Nginx e dei progetti compaiono qui, raggruppati, appena vengono scritti. Un elenco vuoto è una buona notizia.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Scelga un errore',
      texto: "Selezioni un errore dall'elenco per vederne la traccia e aprire il file nell'editor.",
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Non è ancora stato eseguito alcun controllo',
      texto:
        'Doctor controlla porte, hosts, certificati e versioni, e le dice come risolvere ciò che non funziona. Esegua il primo controllo.',
      accion: 'Controlla ora',
    },
    doctorSinHallazgos: {
      titulo: 'Tutto in ordine',
      texto:
        "L'ultimo controllo non ha trovato problemi. Controlli di nuovo se qualcosa smette di rispondere.",
      accion: 'Controlla di nuovo',
    },
    contenedoresVacio: {
      titulo: 'Nessun container',
      texto:
        'I container Docker o Podman di questo computer compaiono qui. Ne crei uno con docker run o docker compose e prema Aggiorna.',
      accion: 'Aggiorna',
    },
    avisos: {
      titulo: 'Nessun avviso',
      texto:
        'Qui compariranno i servizi interrotti, le porte occupate e i certificati in scadenza.',
      accion: '',
    },
    instantaneas: {
      titulo: 'Ancora nessuna istantanea',
      texto:
        "Un'istantanea salva lo stato di questo database per poter tornare indietro se qualcosa va storto. Crei la prima con il pulsante qui sopra.",
      accion: '',
    },
    basesSinBases: {
      titulo: 'Questo server non ha database propri',
      texto: 'Crei un database per il suo progetto o importi un dump esistente.',
      accion: 'Crea database',
    },
    iaNube: {
      titulo: 'Ancora nessun provider IA',
      texto:
        'Un provider (OpenAI, Anthropic, OpenRouter e altri) permette ai suoi agenti di usare modelli nel cloud. La chiave viene memorizzata cifrata su questo computer.',
      accion: 'Aggiungi un provider personale',
    },
    iaSinModelos: {
      titulo: 'Ancora nessun modello locale',
      texto: "Scarichi un modello dall'elenco qui sotto per usarlo offline.",
      accion: '',
    },
    versiones: {
      titulo: 'Nessuna versione da mostrare',
      texto:
        "L'elenco viene scaricato dal catalogo ufficiale. Controlli la connessione e aggiorni l'elenco.",
      accion: 'Aggiorna elenco',
    },
    buscar: {
      titulo: 'Nessuna corrispondenza',
      texto:
        'Nulla nella cartella corrisponde alla sua ricerca. Provi altre parole, deselezioni «Maiuscole/minuscole» o controlli i filtri dei file.',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Se non desidera l’animazione del logo all’apertura, la disattivi in Impostazioni › Aspetto.',
    titulo: 'Tour di benvenuto',
    saltar: 'Salta',
    terminar: 'Inizia',
    cerrar: 'Chiudi il tour',
    reabrir: 'Prema Esc per uscire. Può rivederlo da Impostazioni › Aspetto.',
    ir: (destino) => `Vai a ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Benvenuto in WolfCore Dev',
        texto:
          "Il suo ambiente di sviluppo locale in un'unica finestra: servizi, siti .test con HTTPS, database, posta e strumenti. Questo tour dura un minuto e non modifica nulla sul suo computer.",
      },
      servicios: {
        titulo: 'Servizi',
        texto:
          'Attivi da qui Nginx, PHP e i database con un interruttore. Se non sono ancora installati, la scheda Versioni li scarica con un checksum verificato.',
      },
      proyectos: {
        titulo: 'Progetti',
        texto:
          'Crei un nuovo progetto o importi una cartella o un repository. Ogni sito ottiene il proprio indirizzo .test con HTTPS.',
      },
      bases: {
        titulo: 'Database',
        texto:
          "Crei database, importi ed esporti dump, ed esegua backup e ripristini senza uscire dall'app.",
      },
      herramientas: {
        titulo: 'Strumenti e Ctrl+K',
        texto:
          'Editor, ricerca, confronto, password, immagini e altro, raggruppati per sezione. Prema Ctrl+K in qualsiasi schermata per saltare a ciò che le serve.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Controlla porte, hosts, certificati e versioni, e suggerisce come risolvere ciò che non funziona. Lo apra quando qualcosa non risponde.',
      },
      listo: {
        titulo: 'Tutto pronto',
        texto:
          'Inizi attivando un servizio o creando il suo primo progetto. Può rivedere questo tour da Impostazioni › Aspetto.',
      },
    },
  },
  perfiles: {
    avisos: { instancia_no_incluida: p11cIt.ui.respaldo.instanciaNoIncluida },
    asistente: {
      versiones: {
        sustituida: (v) => `Non è più nel catalogo: verrà installata ${v} al suo posto.`,
      },
      resultado: {
        sustituida: (v) => `È stata installata ${v} al posto della versione del profilo.`,
      },
    },
    motivos: {
      version_sustituida:
        'Quella versione non è più nel catalogo: è stata installata la più recente della stessa versione secondaria (ad esempio 8.3).',
    },
  },
  inspectorHttp: {
    intro:
      'Riceva webhook e richieste di prova su un indirizzo di questo computer e li visualizzi all’istante. Tutto resta in memoria: nulla viene scritto su disco a meno che non lo esporti.',
    control: 'Controllo dell’ispettore',
    escuchando: 'In ascolto solo su questo computer (127.0.0.1)',
    detenido: 'Arrestato',
    puerto: 'Porta',
    puertoAuto: 'Automatica',
    iniciar: 'Avvia',
    detener: 'Arresta',
    urlCubo: 'Invii a',
    copiarUrl: 'Copia indirizzo',
    tunelActivo: 'Esposto su internet:',
    tunel: 'Esponi con un tunnel',
    respuestaBoton: (codigo: number) => `Risposta: ${codigo}`,
    exportar: 'Esporta',
    exportarJson: 'JSON',
    exportarHar: 'HAR (strumenti del browser)',
    exportado: 'File salvato. Le intestazioni sensibili sono nascoste.',
    limpiar: 'Svuota',
    recuento: (n: number, tam: string) => `${n} ${n === 1 ? 'richiesta' : 'richieste'} · ${tam}`,
    tope: 'Si conservano al massimo 200 richieste o 20 MB (le più vecchie escono per prime) e 1 MB di corpo per richiesta. Si arresta alla chiusura dello strumento o dell’app.',
    vacioTitulo: 'Non è ancora arrivato nulla',
    vacioTextoActivo: 'Invii una richiesta all’indirizzo qui sopra: comparirà qui all’istante.',
    vacioTextoApagado: 'Prema «Avvia» per ricevere richieste su un indirizzo locale.',
    ejemplo: 'Provi da un terminale',
    lista: 'Richieste ricevute',
    detalle: 'Dettagli della richiesta',
    seleccione: 'Scelga una richiesta per vederne i dettagli.',
    desde: (ip: string, hora: string) => `da ${ip} · ${hora}`,
    copiarCurl: 'Copia come cURL',
    curlCopiado: 'cURL copiato; i valori sensibili compaiono come <secreto>.',
    curlConSecretos: 'cURL copiato con i valori sensibili che ha mostrato.',
    pestanas: {
      cuerpo: 'Corpo',
      cabeceras: 'Intestazioni',
      consulta: 'Query',
      firma: 'Firma',
      reenviar: 'Reinvia',
    },
    sinCuerpo: 'La richiesta non ha un corpo.',
    sinConsulta: 'La richiesta non ha parametri di query.',
    verComo: 'Visualizza come',
    vistas: { json: 'JSON', form: 'Modulo', texto: 'Testo', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Corpo troncato: è stato salvato il primo MB di ${tam}.`,
    hexRecortado: (tam: string) => `Vengono mostrati i primi ${tam}.`,
    oculta: 'Nascosta perché sensibile',
    mostrar: 'Mostra',
    ocultar: 'Nascondi',
    firma: {
      esquema: 'Provider della firma',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'Intestazione con la firma',
      secreto: 'Segreto del webhook',
      verificar: 'Verifica',
      ayuda:
        'GitHub firma in X-Hub-Signature-256 e Stripe in Stripe-Signature. Il segreto viene usato solo per questa verifica: non viene salvato né registrato.',
      ok: 'Firma valida: il corpo non è stato alterato ed è stato inviato da chi conosce il segreto.',
      noCoincide: 'La firma non corrisponde a questo segreto.',
      sinCabecera: (c: string) => `La richiesta non contiene l’intestazione ${c}.`,
      truncado: 'Impossibile verificare: il corpo è troncato.',
      formato: 'L’intestazione della firma non ha il formato previsto.',
      antigua: (s: number) =>
        `Il timestamp firmato risale a ${s} s fa: Stripe rifiuta quelli più vecchi di 300 s.`,
    },
    reenviarAyuda:
      'Viene inviata con lo stesso metodo, le stesse intestazioni e lo stesso corpo all’URL indicato (solo http e https; al massimo 10 s).',
    incluirSensibles: (n: number) => `Includi le intestazioni sensibili (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie e le firme verranno inviati così come sono all’URL di destinazione: fallo solo se è tua.',
    cabeceraNoValida: (n: string) =>
      `Intestazione non valida: ${n}. Il valore accetta solo caratteri latini (niente «€», «✓» né emoji).`,
    noReenviable: 'Questa richiesta non può essere reinviata: il corpo è troncato o binario.',
    urlDestino: 'URL di destinazione',
    urlDestinoEj: 'Es.: http://localhost:8000/webhook',
    reenviar: 'Reinvia',
    respuestaTitulo: 'Risposta per il mittente',
    respuestaAyuda:
      'Ciò che riceve chi invia la richiesta: codice di stato, intestazioni e corpo (fino a 64 KB).',
    codigo: 'Codice di stato',
    cabeceras: 'Intestazioni',
    cuerpo: 'Corpo',
    guardarRespuesta: 'Salva risposta',
    respuestaGuardada: 'Risposta salvata.',
    tuneles: {
      titulo: 'Ispettore webhook',
      inactivo:
        'L’ispettore non è in ascolto. Lo avvii in Strumenti › Client HTTP › Ispettore webhook e prema di nuovo «Esponi con un tunnel».',
      texto: (p: number) =>
        `In ascolto sulla porta ${p} di questo computer. Un tunnel gli assegna un indirizzo pubblico per ricevere webhook reali da GitHub, Stripe o altri servizi.`,
      puerto: 'Porta locale',
      publica: 'Indirizzo pubblico',
      proveedor: 'Provider',
      abrir: 'Apri tunnel',
      abriendo: 'Apertura…',
      cerrar: 'Chiudi tunnel',
      volver: 'Torna all’ispettore',
      detener: 'Arresta ispettore',
      nota: 'Il tunnel si chiude all’arresto dell’ispettore o alla chiusura dell’app.',
      confirmarTitulo: 'Esporre l’ispettore su internet?',
      confirmarTexto: (p: number) =>
        `Chiunque abbia l’indirizzo potrà inviare richieste alla porta ${p} di questo computer e riceverà la risposta configurata. Nient’altro del computer viene esposto.`,
    },
  },
  registroSql: {
    boton: 'Log delle query',
    titulo: (nombre: string) => `Log delle query · ${nombre}`,
    descripcion:
      'Registra ogni query ricevuta dal server per vedere in tempo reale cosa fa l’applicazione. È una modifica che riguarda l’intero server ed è disponibile solo sui server gestiti da WolfCore Dev.',
    cargando: 'Lettura dello stato del log…',
    estadoTitulo: 'Stato del log',
    estadoActivo: 'Registrazione di tutte le query in corso',
    estadoApagado: 'Log disattivato',
    apagaEn: (min: number) => `Si disattiva da solo tra ${min} min.`,
    fines: {
      usuario: 'Disattivato manualmente.',
      plazo: 'Si è disattivato da solo allo scadere del tempo.',
      tope: 'Si è disattivato da solo al raggiungimento del limite di dimensione.',
      arranque: 'Si è spento da solo: era rimasto acceso da una sessione precedente.',
      cierre: 'È stato disattivato alla chiusura dell’app.',
    },
    noGestionada:
      'Questo server non è gestito da WolfCore Dev: attivarne il log modificherebbe la configurazione di un altro programma, quindi qui non è disponibile.',
    avisoSensible:
      'Il log salva ogni query con i relativi valori (email, password con hash, dati personali) e cresce rapidamente: usarlo solo per il tempo necessario. Si disattiva da solo, ha un limite di dimensione e viene salvato nella cartella dei log di WolfCore Dev.',
    avisoSinValores:
      'Questo server contiene database con dati reali: le query vengono mostrate senza i relativi valori. Il log si disattiva da solo e ha un limite di dimensione.',
    minutos: 'Disattiva dopo (min)',
    activar: 'Attiva log',
    desactivar: 'Disattiva log',
    borrar: 'Elimina log',
    tamano: (actual: string, tope: string) => `File: ${actual} su un massimo di ${tope}`,
    confirmarTitulo: 'Modificare il log dell’intero server?',
    confirmarBorrarTitulo: 'Eliminare il file di log?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} registrerà tutte le query di tutti i suoi database per ${min} min; poi si disattiverà da solo.`,
    confirmarDesactivar: (nombre: string) => `${nombre} smetterà di registrare le query.`,
    confirmarBorrar:
      'Il file con le query registrate verrà eliminato. L’operazione non può essere annullata.',
    confirmarBorrarPg:
      'In PostgreSQL le query finiscono nel log del servizio stesso: verrà svuotato completamente, compresi i messaggi di avvio. L’operazione non può essere annullata.',
    confirmarBoton: 'Sì, modifica',
    activado: 'Log attivato.',
    desactivado: 'Log disattivato.',
    borrado: 'File di log eliminato.',
    filtroTexto: 'Filtra per testo',
    filtroBase: 'Database',
    filtroTipo: 'Tipo di istruzione',
    umbral: 'Lenta da (ms)',
    pausar: 'Pausa',
    seguir: 'Riprendi',
    limpiarVista: 'Pulisci vista',
    sinDuracion:
      'MySQL e MariaDB non registrano la durata in questo log: per le query lente, usare «Query lente».',
    sinCoincidencias: 'Nessuna query corrisponde al filtro',
    vacioTitulo: 'Ancora nessuna query',
    vacioActivo: 'Usare l’applicazione: le query compariranno qui entro pochi secondi.',
    vacioApagado: 'Attivare il log per vedere le query in tempo reale.',
    columnas: { hora: 'Ora', base: 'Database', tipo: 'Tipo', duracion: 'Durata', sql: 'SQL' },
    tipos: {
      select: 'Lettura',
      insert: 'Inserimento',
      update: 'Aggiornamento',
      delete: 'Eliminazione',
      ddl: 'Struttura',
      transaccion: 'Transazione',
      otra: 'Altro',
    },
    lenta: 'Lenta',
    sqlOculto: 'SQL nascosto (non visualizzabile senza valori)',
  },
  consultasLentas: {
    boton: 'Query lente',
    titulo: (motor) => `Query lente su ${motor}`,
    descripcion:
      'Le query che richiedono più del tempo che sceglie, dalla più lenta alla più veloce.',
    cargando: 'Caricamento delle query lente…',
    estadoTitulo: 'Stato del log',
    estadoActivo: (s) => `La registrazione è attiva: vengono registrate le query oltre ${s} s.`,
    estadoApagado: 'La registrazione è disattivata.',
    noGestionada:
      'WolfCore Dev non gestisce questo server (ad esempio uno avviato da un altro programma): qui può solo vederlo, non modificarlo.',
    umbral: 'Registra le query oltre (secondi)',
    activar: 'Attiva la registrazione',
    aplicarUmbral: 'Cambia il tempo',
    desactivar: 'Disattiva la registrazione',
    actualizar: 'Rileggi il log',
    confirmarTitulo: 'Cambia la registrazione delle query lente',
    confirmarActivar: (motor, s) =>
      `La registrazione verrà attivata per l'intero server ${motor} (query oltre ${s} s) e salvata nella sua configurazione. Riguarda tutti i suoi database.`,
    confirmarDesactivar: (motor) =>
      `La registrazione verrà disattivata per l'intero server ${motor} e salvata nella sua configurazione. Ciò che è già stato registrato viene conservato.`,
    confirmarBoton: 'Conferma la modifica',
    cancelar: 'Annulla',
    activado: 'Registrazione delle query lente attivata',
    desactivado: 'Registrazione delle query lente disattivata',
    privacidad:
      "L'SQL viene mostrato con i valori sostituiti da «?», perché può contenere dati reali dei clienti. Nulla di tutto ciò lascia questo computer né viene scritto nei log dell'applicazione.",
    columnas: {
      duracion: 'Durata',
      filas: 'Righe esaminate',
      base: 'Database',
      fecha: 'Data',
      sql: 'Query',
      acciones: 'Azioni',
    },
    sinBase: 'Non attribuita',
    verLiteral: 'Mostra il letterale',
    ocultarLiteral: 'Nascondi il letterale',
    literalAviso: "SQL così com'è, con i suoi valori",
    sqlOculto: 'SQL nascosto',
    sqlOcultoAyuda:
      'Questa query non può essere mostrata senza mettere a rischio dati reali: questo server ha database con dati reali oppure la query non può essere attribuita in modo sicuro a un database.',
    copiar: 'Copia',
    copiado: 'Query copiata',
    truncado: (n) =>
      `Vengono mostrate al massimo le ${n} query più lente dalla coda del log (gli ultimi 5 MB).`,
    vacioTitulo: 'Ancora nessuna query lenta registrata',
    vacioTextoApagado:
      'Attivi la registrazione e usi i suoi siti: le query che richiedono più del tempo scelto compariranno qui.',
    vacioTextoActivo:
      'Finora nessuna query ha superato il tempo scelto. Usi i suoi siti e rilegga il log.',
  },
  esquemaBd: {
    boton: 'Vedi schema',
    titulo: (base) => `Schema di ${base}`,
    descripcion:
      'Sola lettura: tabelle, colonne, chiavi e relazioni. Non viene letto alcun dato delle sue tabelle.',
    cargando: 'Lettura dello schema…',
    error: 'Non è stato possibile leggere lo schema del database.',
    reintentar: 'Riprova',
    buscar: 'Cerca una tabella',
    tablas: (n) => plural(n, 'tabella', 'tabelle'),
    vista: 'vista',
    truncado: (n) => `L'elenco è stato ridotto a ${n} tabelle: il database ne ha di più.`,
    sinResultados: 'Nessuna tabella corrisponde alla ricerca.',
    elegir: "Scelga una tabella dall'elenco per vederne colonne, chiavi e relazioni.",
    columnas: 'Colonne',
    indices: 'Indici',
    sinIndices: 'Questa tabella non ha indici.',
    relaciones: 'Relazioni',
    sinRelaciones: 'Questa tabella non ha relazioni con altre.',
    salientes: 'Fa riferimento a',
    entrantes: 'Referenziata da',
    alBorrar: "All'eliminazione:",
    alActualizar: "All'aggiornamento:",
    irA: (tabla) => `Vai alla tabella ${tabla}`,
    col: {
      nombre: 'Colonna',
      tipo: 'Tipo',
      nulo: 'Nullable',
      defecto: 'Predefinito',
      clave: 'Chiave',
    },
    si: 'Sì',
    no: 'No',
    pk: 'PK',
    unico: 'univoco',
    vacioTitulo: 'Questo database non ha tabelle',
    vacioTexto:
      'Quando creerà delle tabelle (ad esempio con le migrazioni del suo progetto) compariranno qui.',
    volverAlDiagrama: 'Torna al diagramma',
  },
  asistentes: {
    soloConfiguracion: 'Configurazione trovata; programma non rilevato',
    conectadoPuente: 'Connesso tramite il ponte wolf mcp: funziona finché WolfCore Dev è aperto',
    motivoSinCli:
      'Serve il comando wolf: lo aggiunga al PATH da Impostazioni (sezione del comando wolf) e rilevi di nuovo.',
    notaPuente:
      'Si connette tramite il ponte «wolf mcp»: il file contiene solo il comando che lo avvia, mai il token, e funziona anche se apre il programma per conto suo. WolfCore Dev deve essere aperto, con il server MCP acceso.',
    pestana: 'Collega assistenti',
    explicacion:
      'Collegare permette al Suo assistente IA (Claude, Codex…) di vedere e gestire i Suoi servizi di WolfCore Dev; ciò che è delicato richiede sempre la Sua conferma.',
    alcance:
      'WolfCore Dev aggiunge o rimuove solo la propria voce «wolfcore» nella configurazione di ogni programma, salva prima una copia con data e non scrive mai il Suo token in quei file.',
    notaVariable:
      'Perché funzioni, apra l’assistente da WolfCore Dev (IA › Agenti › «Apri in un progetto»).',
    recargar: 'Rileva di nuovo',
    conectado: 'Collegato: lo apra da WolfCore Dev (IA › Agenti)',
    conectadoAppGrafica: 'Lo apra da WolfCore Dev (IA › Agenti) perché possa collegarsi',
    noSePudoLeer: 'Impossibile leggere',
    instalado: 'Installato, non collegato',
    noInstalado: 'Non installato',
    noCompatible: 'Non ancora compatibile',
    motivoLocales: 'Obbligherebbe a salvare il token in chiaro; arriverà con un ponte sicuro.',
    motivoAppGrafica:
      'È un’applicazione grafica e IA › Agenti non sa ancora aprirla con il token: «Collega» resta disattivato finché non sarà possibile.',
    motivoIlegible: {
      invalido:
        'La sua configurazione non è valida; WolfCore Dev non la tocca. La corregga o la ripristini da una copia.',
      demasiado_grande:
        'Il file supera i 5 MB e non sembra una configurazione; WolfCore Dev non lo tocca.',
      sin_acceso: 'Non è stato possibile aprire il file (permessi, oppure non è un file normale).',
    },
    conectar: 'Collega',
    quitar: 'Disconnetti',
    copiar: 'Copia configurazione',
    carpeta: 'Apri cartella di configurazione',
    archivo: 'File di configurazione',
    cambios: 'Ecco cosa cambierà nel file:',
    omitidas: (n: number) => `… ${n} righe invariate …`,
    titulo: (n: string) => `Collega ${n}`,
    tituloQuitar: (n: string) => `Rimuovi il collegamento di ${n}`,
    aceptarConectar: 'Collega',
    aceptarQuitar: 'Rimuovi collegamento',
    preparando: 'Preparazione dell’anteprima…',
    archivoNuevo: 'Il file non esiste ancora: verrà creato.',
    sinCambios: 'Non c’è nulla da cambiare: è già così.',
    copiaPrevia:
      'Prima di scrivere, accanto al file viene salvata una copia con data (si conservano le ultime 5).',
    comentarios:
      'Attenzione: i commenti all’interno della voce «wolfcore» andranno persi. Il resto del file non cambia.',
    finalesMezclados:
      'Attenzione: il file mescola fine riga diverse (CRLF e LF) e, venendo riscritto per intero, saranno uniformate.',
    hConectado: (n: string) => `${n} collegato.`,
    hQuitado: (n: string) => `Collegamento rimosso da ${n}.`,
    hSinCambios: 'Non è cambiato nulla.',
    hCopia: (n: string) => `Copia salvata: ${n}`,
    hTokenEscrito:
      'Il file conteneva il token in chiaro: la copia lo nasconde e il file non lo contiene più.',
    hTokenSigue: (donde: string) =>
      `Il token è ancora scritto in chiaro in un’altra parte del file («${donde}») e non è stato toccato: lo elimini a mano. La copia precedente lo conserva mascherato (***).`,
    hCopiada: 'Configurazione copiata (senza il token).',
  },
  avisoPlegable: {
    verDetalles: 'Mostra dettagli',
    ocultarDetalles: 'Nascondi dettagli',
    tunelesRapidos: 'Come funzionano i tunnel rapidi',
    seguridadBuzones: 'Note su catturatori e sicurezza',
    sinProveedores: 'Nessun provider SMTP remoto per ora',
  },
  agentes: {
    conectado: 'Connesso',
    desconectar: 'Disconnetti',
    notaMcpTitulo: 'Come si autenticano gli agenti sull’MCP',
  },
  actualizaciones: {
    titulo: 'Aggiornamenti',
    dialogoTitulo: 'È disponibile una nuova versione di WolfCore Dev',
    versiones: (actual: string, nueva: string) =>
      `Versione installata: ${actual}. Nuova versione: ${nueva}.`,
    notas: 'Novità',
    smartscreen:
      "Windows può mostrare un avviso di SmartScreen perché WolfCore Dev non è ancora firmato con un certificato di firma del codice. Il download viene verificato con un'impronta (sha512) prima dell'installazione.",
    respaldoSinBases:
      'Prima di installare viene salvato un backup delle sue impostazioni. Non include i database né le password: se serve, faccia un backup dei database per conto suo. Nulla viene installato senza la sua conferma.',
    masTarde: 'Più tardi',
    omitir: 'Salta questa versione',
    actualizarAhora: 'Aggiorna ora',
    instalar: 'Installa e riavvia',
    descargando: (porcentaje: number) => `Download in corso… ${porcentaje}%`,
    lista:
      "L'aggiornamento è scaricato e verificato. All'installazione, WolfCore Dev si chiude, si installa senza procedura guidata (Windows può chiedere il permesso di amministratore) e si riapre da solo.",
    ajustes: {
      sinClave:
        "Gli aggiornamenti sono disattivati: questa versione non ha una chiave di pubblicazione configurata e non può quindi verificare l'autenticità di una nuova versione. Può consultare le versioni pubblicate su GitHub e installarle a mano.",
      abrirPagina: 'Apri la pagina delle versioni',
      reportar: 'Segnala un problema o chiedi una funzione',
      descripcion:
        'WolfCore Dev cerca nuove versioni solo tra quelle pubblicate ufficialmente su GitHub e non ne installa mai una senza la sua conferma.',
      buscarAlAbrir: "Cerca aggiornamenti all'avvio",
      buscarAhora: 'Cerca ora',
      alDia: 'WolfCore Dev è aggiornato.',
      ultima: (fecha: string) => `Ultimo controllo: ${fecha}`,
      nunca: 'Non è stato ancora controllato.',
      omitida: (version: string) => `Versione saltata: ${version}`,
      volverAvisar: 'Avvisa di nuovo',
    },
  },
  diagramaBd: {
    boton: 'Vedi diagramma',
    titulo: (base: string) => `Diagramma di ${base}`,
    descripcion:
      'Sola lettura: tabelle, chiavi e relazioni disegnate, con zoom e trascinamento. Nessun dato delle sue tabelle viene letto.',
    ayuda:
      'Trascini lo sfondo per spostarsi e usi la rotella del mouse per ingrandire o ridurre. Faccia clic su una tabella per evidenziarne le relazioni.',
    calculando: 'Calcolo del diagramma…',
    error: 'Non è stato possibile disegnare il diagramma del database.',
    recortado: (mostradas: number, total: number) =>
      `Sono disegnate ${mostradas} tabelle su ${total}: quelle più vicine alla tabella scelta. Scelga un’altra tabella per vederla con le sue relazioni.`,
    fueraDeVista: (n: number) => `Relazioni con tabelle fuori vista: ${n}`,
    enfocar: 'Tabella di riferimento',
    buscar: 'Cerca una tabella…',
    acercar: 'Ingrandisci',
    alejar: 'Riduci',
    ajustar: 'Adatta alla finestra',
    lienzo: 'Diagramma delle tabelle del database e delle loro relazioni',
    tabla: (nombre: string, columnas: number) => `Tabella ${nombre} (${columnas} colonne)`,
    otrasColumnas: (n: number) => `Altre colonne: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: chiave primaria. FK: chiave esterna. Ogni linea collega un campo al campo a cui punta; 1:N significa che una riga della tabella di destinazione può avere molte righe collegate, 1:1 una sola.',
    esquema: 'Schema',
    todosEsquemas: 'Tutti gli schemi',
    exportarSvg: 'Esporta SVG',
    exportarPng: 'Esporta PNG',
    exportado: 'Diagramma salvato.',
    errorExportar: 'Non è stato possibile esportare il diagramma.',
    topeAlcanzado: (n: number) =>
      `È stato raggiunto il limite di ${n} tabelle lette: il database ne contiene di più e non compaiono nel diagramma.`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Apri nella Chat',
    abrirEnChatAyuda:
      'Zen-Pas risponde solo su WolfCore Dev. Può fare questa domanda nella Chat, che non vede il programma né i suoi progetti.',
    fijas: {
      saludo:
        "Salve! Sono Zen-Pas, l'assistente di WolfCore Dev. Posso spiegarle come usare l'app, cosa significa un errore o un avviso e suggerirle dei miglioramenti. Come posso aiutarla?",
      gracias: 'Con piacere! Se ha bisogno di altro su WolfCore Dev, sono qui.',
      despedida: "A presto! Quando ha bisogno di me, mi apra dall'icona del lupo.",
      ayuda:
        "Sono Zen-Pas, l'assistente di WolfCore Dev. Puoi parlarmi di tutto: l'app, la programmazione o qualsiasi domanda. Non ho strumenti: non modifico né eseguo nulla da solo, ti spiego solo come farlo.",
      sinModelo:
        "Per rispondere mi serve un modello di IA e al momento non ce n'è nessuno. Opzione 1 (locale e privata): avvii Ollama in Servizi e installi un modello in IA › Modelli locali (ad esempio llama3.2). Opzione 2: scelga un provider cloud nel selettore qui sotto.",
    },
    titulo: 'Assistente Zen-Pas',
    abrir: 'Apri Zen-Pas, l’assistente',
    cerrar: 'Chiudi Zen-Pas',
    ayudaMover: 'Lo trascini o usi le frecce per spostarlo; Esc chiude il pannello',
    soloLectura:
      'Sola lettura: Zen-Pas consulta il manuale e lo stato dell’app, ma non modifica né esegue nulla.',
    conversacion: 'Conversazione con Zen-Pas',
    vacio:
      'Chiedimi quello che vuoi: come usare WolfCore Dev, cosa significa un errore, un dubbio di programmazione o qualsiasi altra cosa.',
    rechazo: 'Posso aiutarla solo con WolfCore Dev. Provi con una domanda sull’app.',
    irA: (pantalla: string) => `Vai a ${pantalla}`,
    fuentes: 'Fonti del manuale',
    viaLocal: (modelo: string) => `${modelo} ha risposto su questo computer`,
    viaNube: (nombre: string) => `${nombre} ha risposto (la domanda ha lasciato il computer)`,
    nuevaConversacion: 'Nuova conversazione',
    ocultar: {
      boton: 'Nascondi l’assistente',
      ayuda:
        'Nascondi Zen-Pas. Riappare quando premi «Chiedi aiuto a Zen-Pas» o dalle Impostazioni.',
      mostrar: 'Mostra l’assistente Zen-Pas',
      descripcion:
        'Il lupo fluttuante che spiega l’app e i suoi errori. Se preferisci non vederlo, puoi nasconderlo; torna quando chiedi aiuto a Zen-Pas o quando lo attivi qui.',
    },
    pensando: 'Sto pensando…',
    dondeSeProcesa: 'Dove viene elaborata',
    local: 'Su questo computer (Ollama)',
    saleDelEquipo: 'esce dal computer',
    sinModeloLocal:
      'Ollama non ha alcun modello installato: ne installi uno in IA › Modelli locali o scelga un provider cloud.',
    avisoNube: (nombre: string) =>
      `La sua domanda, alcuni estratti del manuale e un riepilogo dello stato senza nomi lasceranno questo computer verso ${nombre}. Zen-Pas non invia mai chiavi né file .env.`,
    aceptoNube: 'Capisco che la mia domanda esce da questo computer',
    pregunta: 'La sua domanda',
    ejemplo: 'Ad esempio: come creo un database?',
    cancelar: 'Annulla',
    preguntar: 'Chiedi',
    enmascarado: 'Una parte della risposta è stata nascosta perché sembrava un segreto.',
  },
  copias: {
    titulo: 'Backup',
    integra:
      'Backup integro: ogni file corrisponde alla sua impronta SHA-256. Non essendo cifrato, la sua origine non si può verificare.',
    sinCifrarTitulo: 'Backup non cifrato',
    sinCifrarTexto:
      'Non cifrato: la sua origine non si può verificare. Chiunque possa scrivere nella destinazione potrebbe averlo lasciato lì. Aprilo solo se sai che è tuo.',
    sinCifrarAbrir: 'Apri comunque',
    soloNube: (n: number) =>
      n === 1
        ? '1 file solo nel cloud non è stato copiato (è in OneDrive ma non scaricato).'
        : `${n} file solo nel cloud non sono stati copiati (sono in OneDrive ma non scaricati).`,
    configuracion: 'Configurazione',
    descripcion:
      'Backup dei tuoi progetti, dei database di WolfCore Dev e della tua configurazione in una cartella sincronizzata (OneDrive, Google Drive, Dropbox) o in uno storage compatibile S3. Non contengono mai .env, chiavi né node_modules.',
    sinConfigurar:
      'Nessun backup è ancora configurato. Scegli dove salvarli, cosa includere e quando farli.',
    configurar: 'Configura i backup',
    estados: {
      ok: 'Aggiornati',
      error: 'L’ultimo non è riuscito',
      sin: 'Non configurati',
      curso: 'Backup in corso…',
      nunca: 'Ancora nessun backup',
    },
    estado: 'Stato',
    ultima: 'Ultimo backup',
    proxima: 'Prossimo backup',
    nunca: 'Ancora nessuno',
    soloManual: 'Solo quando lo chiedi tu',
    correcta: 'Riuscito',
    fallida: (motivo: string) => `Non riuscito: ${motivo}`,
    hacerAhora: 'Fai il backup ora',
    copiando: 'Backup in corso…',
    hecha: (n: number) =>
      n === 1
        ? 'Backup salvato. Si conserva 1 backup.'
        : `Backup salvato. Si conservano ${n} backup.`,
    omitidos: (n: number) =>
      n === 1
        ? '1 elemento è stato escluso (ad esempio un database con il servizio spento).'
        : `${n} elementi sono stati esclusi (ad esempio un database con il servizio spento).`,
    destino: 'Destinazione',
    incluir: 'Cosa includere',
    cuando: 'Quando',
    cifrado: 'Cifratura',
    cambiar: 'Modifica',
    probar: 'Prova connessione',
    probarOk: 'Connessione corretta: si può scrivere nella destinazione.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Altra cartella',
      s3: 'Compatibile S3',
    },
    opciones: {
      proyectos: 'Progetti',
      git: 'Cartella .git di ogni progetto',
      bases: 'Database di WolfCore Dev',
      config: 'Configurazione di WolfCore Dev',
    },
    ayudas: {
      proyectos: 'Senza node_modules né vendor. Mai .env né file di chiavi.',
      git: 'La cronologia Git di ogni progetto (occupa più spazio).',
      bases:
        'Dump delle istanze di WolfCore Dev accese. Un MySQL o PostgreSQL di un altro programma non viene mai toccato.',
      config: 'Siti, versioni e impostazioni, senza chiavi né segreti.',
    },
    nadaIncluido: 'Niente selezionato',
    frecuencias: { manual: 'Manuale', diaria: 'Ogni giorno', semanal: 'Ogni settimana' },
    frecuencia: 'Frequenza',
    hora: 'Ora',
    dia: 'Giorno',
    dias: ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'],
    conservar: 'Backup da conservare',
    conservarAyuda: 'I più vecchi di questo computer vengono eliminati da soli (da 1 a 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} alle ${hora} · se ne conservano ${conservar}`,
    resumenManual: (conservar: number) => `Manuale · se ne conservano ${conservar}`,
    programaAyuda:
      'Il backup si fa con WolfCore Dev aperto; se a quell’ora era chiuso, si fa all’apertura.',
    cifrar: 'Cifra con password',
    cifrarAyuda:
      'AES-256-GCM con una chiave derivata dalla tua password. Senza la password non si può ripristinare: conservala in un posto sicuro.',
    sinCifrar: 'Non cifrati',
    cifradaRecordada: 'Cifrati · password memorizzata su questo computer',
    cifradaSinRecordar: 'Cifrati · la password viene chiesta a ogni backup',
    contrasena: 'Password',
    contrasenaRepetir: 'Ripeti la password',
    recordar: 'Memorizza su questo computer (cifrata dal sistema)',
    recordarAyuda: 'I backup programmati funzionano solo con la password memorizzata.',
    contrasenaGuardada: 'Password memorizzata ✓',
    olvidar: 'Dimentica',
    problemaCorta: (n: number) => `La password deve avere almeno ${n} caratteri.`,
    problemaDistinta: 'Le due password non coincidono.',
    pedirTitulo: 'Password dei backup',
    pedirTexto: 'Scrivi la password con cui si cifrano i backup. Si usa solo questa volta.',
    continuar: 'Continua',
    lista: 'Backup salvati',
    listaVacia: 'Non ci sono ancora backup in questa destinazione.',
    actualizar: 'Aggiorna',
    alcances: { completa: 'Completo', proyecto: 'Progetto', base: 'Database' },
    cifradaEtiqueta: 'Cifrato',
    deOtroEquipo: 'Da un altro computer',
    restaurar: 'Ripristina…',
    asistente: {
      titulo: 'Configura i backup',
      pasos: ['Destinazione', 'Cosa includere', 'Quando e cifratura'],
      atras: 'Indietro',
      siguiente: 'Avanti',
      guardar: 'Salva',
      destinoAyuda:
        'WolfCore Dev scrive un file per backup nella destinazione; in una cartella sincronizzata, l’app cloud lo carica.',
      detectadas: 'Cartelle sincronizzate di questo computer',
      otraCarpeta: 'Altra cartella…',
      carpetaElegida: 'Cartella scelta',
      s3: 'Storage compatibile S3',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… Solo con HTTPS.',
      endpoint: 'Endpoint',
      region: 'Regione',
      bucket: 'Bucket',
      prefijo: 'Prefisso (facoltativo)',
      estiloRuta: 'Indirizzi in stile percorso',
      estiloRutaAyuda:
        'Lascialo attivo per MinIO e per la maggior parte dei servizi compatibili; disattivalo se il tuo provider richiede bucket.dominio.',
      clave: 'Chiave di accesso',
      secreta: 'Chiave segreta',
      guardada: 'Salvata ✓',
      clavesAyuda: 'Vengono salvate cifrate dal sistema e non vengono più mostrate.',
      ...r21It.nube.asistente,
      elegirDestino: 'Scegli una destinazione per continuare.',
      faltanClaves: 'Scrivi la chiave di accesso e la chiave segreta.',
      incluirAyuda:
        'Mai inclusi: .env, chiavi private, credenziali degli strumenti, node_modules e vendor.',
      guardado: 'Backup configurati.',
    },
    restaurarTitulo: (fecha: string) => `Ripristina il backup del ${fecha}`,
    abrir: 'Apri il backup',
    abriendo: 'Download e verifica del backup…',
    contrasenaCopia: 'Questo backup è cifrato: scrivi la sua password.',
    verificada: 'Backup verificato: ogni file corrisponde alla sua impronta SHA-256.',
    proyectos: 'Progetti',
    archivos: (n: number, tamano: string) =>
      n === 1 ? `1 file · ${tamano}` : `${n} file · ${tamano}`,
    bases: 'Database',
    baseReemplaza: 'Esiste già: viene sostituito (prima si salva uno snapshot).',
    baseNueva: 'Viene creato nella sua istanza di WolfCore Dev.',
    baseApagada: 'Avvia la sua istanza di WolfCore Dev per ripristinarlo.',
    config: 'Configurazione di WolfCore Dev',
    configAyuda:
      'Si salva come profilo .wolfperfil: importalo da Profili per vedere cosa cambia prima di applicarlo.',
    carpeta: 'Cartella di ripristino',
    elegirCarpeta: 'Scegli cartella…',
    sinCarpeta: 'Nessuna cartella scelta',
    carpetaAyuda: 'Ogni progetto va in una nuova sottocartella: non si sovrascrive mai nulla.',
    nadaElegido: 'Scegli cosa ripristinare.',
    confirmarTitulo: 'Ripristinare ora?',
    confirmarProyectos: (n: number) =>
      n === 1
        ? '1 progetto andrà in una nuova cartella.'
        : `${n} progetti andranno in nuove cartelle.`,
    confirmarBases: (n: number) =>
      n === 1
        ? '1 database viene ripristinato nella sua istanza di WolfCore Dev; se esiste già, prima si salva uno snapshot.'
        : `${n} database vengono ripristinati nelle loro istanze di WolfCore Dev; quelli esistenti hanno prima uno snapshot.`,
    confirmarConfig: 'La configurazione si salva come profilo da importare dopo.',
    confirmar: 'Ripristina',
    restaurado: 'Ripristino completato.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `Database ${base} ripristinato.`,
    restauradoConfig: (archivo: string) => `Profilo di configurazione: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Backup: ultimo ${hace}`,
      error: (hace: string) => `Backup: l’ultimo non è riuscito (${hace})`,
      nunca: 'Backup: ancora nessuno',
      curso: 'Backup: backup in corso…',
      sin: 'Backup non configurati',
    },
    menuProyecto: 'Backup nel cloud ora',
    menuSinConfigurar: 'Configura prima i backup in Impostazioni.',
    menuHecha: (nombre: string) => `Backup di ${nombre} salvato nel cloud.`,
    respaldarNube: 'Salva anche nel cloud',
    respaldarNubeAyuda: (destino: string) => `Inoltre, un backup di questo database in: ${destino}`,
    respaldarNubeHecha: 'Backup nel cloud salvato.',
    respaldarNubeFallo: 'Il backup locale è fatto, ma il backup nel cloud non è riuscito.',
  },
  respaldoNube: {
    titulo: 'Backup cifrato nel cloud',
    descripcion:
      'WolfCore Dev salva un file cifrato in una cartella sincronizzata da Google Drive, OneDrive o Dropbox. Non accede a nessun cloud e non conserva la sua passphrase: senza di essa nessuno può aprire il backup.',
    aviso:
      'Conservi la passphrase in un luogo sicuro. Se la perde, il backup non può essere recuperato.',
    carpeta: 'Cartella sincronizzata',
    sinCarpeta: 'Non ha ancora scelto nessuna cartella.',
    elegir: 'Scegli cartella…',
    sugeridas: 'Cartelle rilevate',
    copias: 'Copie da conservare',
    incluirBases: 'Includi i database',
    incluirCa: 'Includi la CA e i certificati',
    frase: 'Passphrase di cifratura',
    fraseRepetida: 'Ripeta la passphrase',
    problemas: {
      frase_corta: (min: number) => `La passphrase deve contenere almeno ${min} caratteri.`,
      distinta: 'Le due passphrase non coincidono.',
    },
    respaldar: 'Esegui il backup ora',
    hecho: (copias: number) => `Backup salvato e verificato. Copie nella cartella: ${copias}.`,
    listaTitulo: 'Backup nella cartella',
    vacia: 'In questa cartella non ci sono backup.',
    verificar: 'Verifica',
    restaurar: 'Ripristina…',
    verificado: 'Il backup si apre con questa passphrase ed è integro.',
    pideFrase: 'Digiti la passphrase per verificare o ripristinare.',
  },
  nav: {
    ayuda: 'Aiuto',
    confianza: 'Certificati',
  },
  barra: {
    contraerBuscador: 'Riduci la ricerca alla lente',
    expandirBuscador: 'Mostra la ricerca completa',
    plegarMenu: 'Comprimi menu',
    desplegarMenu: 'Espandi menu',
    memoriaAyuda: 'Scelga quanto: leggero, moderato o profondo',
    discoEtiqueta: 'Libera spazio su disco',
    discoAyuda:
      'Cerca file temporanei e cache eliminabili e le mostra l’elenco prima di eliminare qualsiasi cosa',
    atras: 'Indietro (Alt+←)',
    adelante: 'Avanti (Alt+→)',
    volverA: (pantalla: string) => `Torna a ${pantalla}`,
  },
  ayuda: {
    descripcion:
      'Il manuale di WolfCore Dev, con ricerca. Prema F1 in qualsiasi schermata per aprire il relativo capitolo.',
    buscar: 'Cerchi nel manuale… (ad es. «cambiare la porta», «creare un database»)',
    capitulos: 'Capitoli',
    resultados: (n: number) => (n === 1 ? '1 risultato' : `${n} risultati`),
    sinResultados: (q: string) =>
      `Non abbiamo trovato «${q}» nel manuale. Provi con altre parole o chieda a Zen-Pas.`,
    preguntarLobo: 'Chiedi a Zen-Pas',
    soloEspanol: 'Per ora il manuale è disponibile solo in spagnolo.',
    exportar: {
      boton: 'Esporta',
      capituloPdf: 'Questo capitolo in PDF',
      capituloWord: 'Questo capitolo in Word (.docx)',
      completoPdf: 'Manuale completo in PDF',
      completoWord: 'Manuale completo in Word (.docx)',
      preparando: 'Preparazione del documento…',
      hecho: 'Documento salvato',
    },
    masEnManual: 'Altro nel manuale →',
    capituloNoExiste: 'Quel capitolo non esiste. Ne scelga uno dall’elenco.',
    grupoManual: 'Manuale',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `Scegli il PHP di ${dominio} →`,
  },
  selectorModelo: {
    vision: 'visione',
    grupoCombos: 'Combo (più provider con backup)',
    comboEtiqueta: 'Combo',
    etiqueta: 'Modello',
    automatico: 'Automatico (primo modello locale disponibile)',
    grupoLocal: 'Su questo computer',
    grupoNube: 'Cloud (la domanda esce dal computer)',
    nubeEtiqueta: 'Cloud',
    local: 'locale',
    nube: 'cloud',
    usando: 'In uso: {modelo} ({donde})',
    ollamaApagado: 'Ollama non è acceso.',
    encender: 'Accenderlo? (IA › Locale)',
    sinModelos: 'Non ci sono modelli locali installati.',
    instalar: 'Installarne uno? (IA › Locale)',
    buscar: 'Cerca di nuovo',
  },
  acercaDe: {
    queEs:
      "WolfCore Dev gestisce il tuo ambiente di sviluppo locale su Windows: servizi, siti .test con HTTPS, database, tunnel, strumenti e IA, tutto in un'unica app.",
    licenciaPrograma: 'WolfCore Dev è distribuito con licenza MIT.',
    notasTitulo: (v: string) => `Novità della versione ${v}`,
    sinNotas: 'Questa versione non ha note.',
    anteriores: 'Versioni precedenti',
    creditosTitulo: 'Crediti e licenze di terze parti',
    creditosTexto:
      "WolfCore Dev si basa su software libero. Questo elenco è generato dalle dipendenze di produzione incluse nell'app, con la licenza di ciascuna.",
    verLicencias: (n: number) => `Mostra le ${n} dipendenze`,
    ocultarLicencias: "Nascondi l'elenco",
    buscarLicencia: 'Cerca una dipendenza…',
    sinCoincidencias: 'Nessuna corrispondenza.',
    abrirManual: 'Apri il manuale',
    abrirRepositorio: 'Repository e versioni',
  },
  plantillas: {
    renombrar: {
      titulo: 'Rinomina il modello',
      hecha: (nombre: string) => `Modello rinominato in «${nombre}».`,
      error: 'Impossibile rinominare il modello',
    },
    carpeta: {
      titulo: 'Modello da una cartella',
      intro:
        'Scegli la cartella di un progetto: una copia dei suoi file viene salvata come modello per iniziare nuovi progetti. Non vengono mai inclusi .env, vendor, node_modules, .git, chiavi né file che sembrano contenere un segreto.',
      elegir: 'Scegli cartella',
      cambiar: 'Cambia cartella',
      sinElegir: 'Non hai ancora scelto una cartella.',
    },
    lista: {
      desdeCarpeta: 'Crea da una cartella',
      editarEtiqueta: (nombre: string) => `Rinomina il modello ${nombre}`,
    },
  },
  capacidadesModelo: {
    aria: 'Capacità del modello',
    detalle: 'Famiglia, dimensione, quantizzazione e contesto secondo Ollama',
    segunOllama: 'Secondo Ollama.',
    estimada: 'Stimato dal nome del modello: Ollama non lo conferma.',
    contexto: (n: string) => `${n} di contesto`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Visione',
      audio: 'Audio',
      herramientas: 'Strumenti',
      codigo: 'Codice',
      razonamiento: 'Ragionamento',
      embeddings: 'Embedding',
      contextoLargo: 'Contesto lungo',
    },
    descripciones: {
      vision: 'comprende le immagini',
      audio: "comprende l'audio",
      herramientas: 'può chiamare strumenti (funzioni) della sua applicazione',
      codigo: 'pensato per programmare e completare codice',
      razonamiento: 'ragiona passo dopo passo prima di rispondere',
      embeddings: 'converte il testo in vettori per le ricerche; non serve per conversare',
      contextoLargo: 'accetta testi lunghi in una volta',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Token per giorno e fornitore' : 'Costo stimato per giorno e fornitore',
    metrica: 'Mostra',
    tokens: 'Token',
    coste: 'Costo',
    unidadTokens: 'token',
    dias90: '90 giorni',
    totalPeriodo: (tokens: string, coste: string) => `Nel periodo: ${tokens} · ${coste} stimati`,
    otros: 'Altri',
    sinUso: 'Nessuna richiesta in questo giorno',
    solicitudes: (n: number) => (n === 1 ? '1 richiesta' : `${n} richieste`),
    vacioTitulo: 'Nessun utilizzo in questo periodo',
    cargando: "Caricamento della cronologia d'uso…",
  },
  panelDisco: {
    limpiezaCompleta: 'Altre opzioni di pulizia',
    buscando: 'Ricerca di ciò che si può pulire…',
    nada: 'Al momento non c’è nulla di sicuro da pulire.',
    recientes: 'I file temporanei di meno di 24 ore e ciò che è in uso non vengono toccati.',
    limpiarX: (x: string) => `Pulisci ${x}`,
    todoEnUso: 'Non è stato liberato nulla: i file sono in uso. Chiudi quei programmi e riprova.',
    soloPapelera: 'Tutto è finito nel cestino: lo spazio torna quando lo svuoti.',
    ahoraLibres: (x: string) => `Ora ci sono ${x} liberi.`,
    usados: (u: string, t: string) => `${u} usati su ${t}`,
  },
  nuevoProyecto: {
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `Verrà creato come «${nombre}» (senza accenti, in minuscolo e con trattini).`,
      irAVersiones: 'Vai a Versioni',
    },
    terminal: {
      abrir: 'Apri un terminale nella cartella al termine',
      cual: 'Terminale',
    },
    faltaRuntime: (n: string) => `Manca ${n}: installalo da Servizi prima di creare il progetto.`,
    categorias: {
      frontend: 'Frontend',
      backend: 'Backend',
      estatico: 'Statico',
    },
    tipos: {
      php: { nombre: 'Pagina PHP', descripcion: 'Un index.php pronto, senza download.' },
      node: { nombre: 'Node.js minimo', descripcion: 'Un server.js senza pacchetti da scaricare.' },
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
    lista: 'Conversazioni',
    nueva: 'Nuova conversazione',
    listaVacia: 'Non ci sono ancora conversazioni. Scriva il suo primo messaggio.',
    sinTitulo: 'Conversazione senza titolo',
    renombrar: 'Rinomina',
    renombrarTitulo: 'Nome della conversazione',
    borrar: 'Elimina',
    borrarTitulo: 'Eliminare questa conversazione?',
    borrarTexto:
      '«{titulo}» verrà eliminata da questo computer. L’operazione non si può annullare.',
    borrarTodo: 'Elimina tutto',
    borrarTodoTitulo: 'Eliminare tutta la cronologia della Chat?',
    borrarTodoTexto:
      'Tutte le conversazioni verranno eliminate da questo computer. L’operazione non si può annullare.',
    cancelar: 'Annulla',
    cerrar: 'Chiudi',
    exportar: 'Esporta in .md',
    exportado: 'Conversazione esportata.',
    exportadoEl: 'Esportata da WolfCore Dev il',
    con: 'con',
    usted: 'Lei',
    modelo: 'Modello',
    sinAcceso:
      'Questa chat non vede il programma, i progetti né i file: solo ciò che scrive, incolla o allega qui. Può creare file e documenti e preparare promemoria o note che lei conferma.',
    vacioTitulo: 'Parli di ciò che vuole',
    vacioTexto:
      'Scelga un modello qui sopra e scriva il suo messaggio. Può incollare testo o allegare un documento (PDF, Word, Excel, testo o codice) e, con un modello con visione, un’immagine.',
    sug1: 'Mi spieghi un concetto con un esempio semplice',
    sug2: 'Mi aiuti a scrivere un’email formale',
    sug3: 'Rivedi e migliora questo testo:',
    sug4: 'Mi dia idee per un piccolo progetto',
    escribir: 'Scriva il suo messaggio…',
    enviar: 'Invia',
    detener: 'Interrompi',
    reintentar: 'Riprova',
    copiar: 'Copia',
    copiado: 'Copiato',
    copiarCodigo: 'Copia il codice',
    codigo: 'codice',
    atajo: 'Invio invia · Maiusc+Invio va a capo',
    pensando: 'Sto pensando…',
    razonamiento: 'Ragionamento del modello',
    incompleta: 'La risposta si è interrotta prima della fine.',
    cortada: 'La risposta è stata troncata dal limite di lunghezza del provider.',
    respondioRespaldo: 'Ha risposto il backup del combo.',
    enEsteEquipo: 'Su questo computer',
    saleDelEquipo: 'Cloud: il testo esce dal computer',
    adjuntar: 'Allega immagine',
    sinVision:
      'Questo modello non supporta le immagini. Ne scelga uno con visione (etichetta «visione») per allegarle.',
    imagenTipo: 'Sono ammesse solo immagini PNG, JPEG, WebP o GIF.',
    imagenTamano: 'L’immagine supera {mb} MB.',
    imagenMaximo: 'Sono ammesse fino a {n} immagini per messaggio.',
    imagenesMax: 'Fino a {n} immagini da {mb} (PNG, JPEG, WebP o GIF).',
    imagenesEnviadas: 'Immagini inviate: {n} (non salvate nella cronologia).',
    quitarImagen: 'Rimuovi immagine',
    secretosTitulo: 'Il suo messaggio sembra contenere chiavi o segreti',
    secretosTexto:
      'Ciò che lascia il computer non si può recuperare. Può rimuoverlo dal messaggio prima di inviarlo oppure inviarlo così com’è, consapevolmente.',
    secretosNota:
      'Può essere un falso positivo (per esempio un identificatore lungo). La cronologia non salva mai chiavi: vengono oscurate al salvataggio.',
    secretoClave: 'Chiave o token',
    secretoRotulado: 'Password o valore segreto',
    secretoPrivada: 'Chiave privata',
    secretoOpaca: 'Stringa lunga sospetta',
    secretoLargo: '{n} caratteri',
    quitarYEnviar: 'Rimuovi e invia',
    enviarAsi: 'Invia così',
    nubeTitulo: 'Questo messaggio uscirà dal suo computer',
    nubeTexto:
      'Ciò che scrive in questa chat (e le immagini) verrà inviato via internet a {proveedores}. Il provider può conservarlo e l’uso può avere un costo secondo il suo piano. Se non lo desidera, scelga un modello locale.',
    nubeNota: 'Glielo chiediamo una sola volta per provider. Può revocare l’avviso quando vuole.',
    nubeAceptar: 'Ho capito, continua',
    nubeRevocar: 'Revoca avviso cloud',
  },
  grabadora: {
    vista: {
      titulo: 'Registrazione terminata',
      recuperada:
        'Questa registrazione proviene da una sessione precedente chiusa prima della fine.',
      topeDuracion: 'Si è fermata al limite di durata.',
      topeTamano: 'Si è fermata al limite di dimensione.',
      cortadaPorError:
        'Interrotta da un errore; quanto registrato fino a quel punto è stato conservato.',
      reproductor: 'Lettore della registrazione',
      sinVideo: 'Impossibile caricare il video.',
      duracion: 'Durata',
      tamano: 'Dimensione',
      formato: 'Formato',
      guardadaEn: 'Salvata in',
      rutaCopiada: 'Percorso copiato.',
      errorAccion:
        'Impossibile completare. Se stava salvando, scelga un altro nome o cartella e controlli lo spazio libero.',
      confirmarDescartar: 'Scartare la registrazione? Viene eliminata e non si può recuperare.',
      descartarSi: 'Sì, scarta',
      no: 'No',
      guardar: 'Salva con nome…',
      copiarRuta: 'Copia il percorso',
      abrirCarpeta: 'Apri la cartella',
      descartar: 'Scarta',
      cerrar: 'Chiudi',
      formatoNota:
        'WebM si apre nei browser e in VLC. Convertire in MP4 richiede ffmpeg, che non è ancora nel catalogo di WolfCore Dev.',
    },
    titulo: 'Registrazione dello schermo',
    empiezaEn: 'Inizia tra',
    enPausa: 'In pausa',
    grabando: 'In registrazione',
    guardando: 'Salvataggio…',
    preparando: 'Preparazione…',
    pausar: 'Pausa',
    reanudar: 'Riprendi',
    detener: 'Ferma',
    cancelar: 'Annulla',
    atajo: 'Scorciatoia per fermare',
    atajoOcupado: 'Un altro programma usa la scorciatoia: usi Ferma',
    cercaDuracion: 'Vicino al limite di durata',
    cercaTamano: 'Vicino al limite di dimensione',
    audioSistema: 'Audio di sistema',
    microfono: 'Microfono',
    pantalla: 'Schermo',
    ventana: 'Finestra',
    area: 'Area',
  },
  iaUso: {
    titulo: "Cronologia d'uso dell'IA",
    descripcion:
      'Ogni richiesta che WolfCore Dev fa a un modello: Zen-Pas, Chat, Telegram, prove e messaggi di commit.',
    privacidad:
      'Resta solo su questo computer e non include mai il testo delle sue domande né delle risposte, né chiavi. Nulla esce da qui.',
    periodo: 'Periodo',
    dias7: '7 giorni',
    dias30: '30 giorni',
    origen: 'Origine',
    origenTodos: 'Tutte le origini',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Chat',
    origenTelegram: 'Telegram',
    origenCombo: 'Prova di combo',
    origenPrueba: 'Prova del provider',
    origenCommit: 'Messaggio di commit',
    actualizar: 'Aggiorna',
    exportar: 'Esporta CSV',
    borrar: 'Cancella cronologia',
    solicitudes: 'Richieste',
    conError: 'Con errore: {n}',
    tokens: 'Token',
    tokensEntrada: 'Ingresso',
    tokensSalida: 'Uscita',
    tokensEstimados: 'Stimati (≈ 4 caratteri per token) in {n} richieste',
    coste: 'Costo',
    costeEstimado: 'stimato',
    sinPrecioN: 'Senza prezzo in tabella: {n} (non contate)',
    duracion: 'Durata media',
    vacio: 'Non ci sono ancora richieste in questo periodo.',
    graficaTitulo: 'Token al giorno',
    graficaAria: 'Grafico dei token in ingresso e in uscita per giorno',
    graficaDia: '{dia}: {solicitudes} richieste, {entrada} in ingresso e {salida} in uscita',
    tablaTitulo: 'Per provider e modello',
    colProveedor: 'Provider',
    colModelo: 'Modello',
    colSolicitudes: 'Richieste',
    colErrores: 'Errori',
    colEntrada: 'Ingresso',
    colSalida: 'Uscita',
    colCoste: 'Costo stimato',
    local: 'locale',
    sinPrecio: 'senza prezzo',
    notaPrecios:
      "Il costo è una stima con una tabella di prezzi inclusa nell'app (data: {fecha}), in dollari per milione di token. I prezzi possono variare e il suo account può avere altre tariffe: non è una fattura. I modelli locali costano 0.",
    retencion: 'Si conservano {dias} giorni; il più vecchio si cancella da solo.',
    borrarTitulo: "Cancellare la cronologia d'uso dell'IA?",
    borrarTexto: 'Tutte le richieste salvate vengono cancellate. Non si può annullare.',
    borrarConfirmar: 'Cancella cronologia',
    borrado: 'Cronologia cancellata',
    exportado: 'File CSV salvato',
    errorLeer: "Impossibile leggere la cronologia d'uso dell'IA",
  },
  contenedores: {
    errorDetectar: 'Impossibile verificare la presenza di Docker o Podman',
    compose: {
      avisoMontajeFuera:
        'Il file monta una cartella del suo computer che si trova fuori dalla cartella del progetto: il contenitore potrà leggere e modificare quei file.',
      avisoCapAdd:
        'Il file aggiunge capacità di sistema (cap_add): il contenitore avrà permessi extra sul suo computer.',
      avisoDispositivos: 'Il file dà accesso a dispositivi del suo computer (devices).',
      avisoSecurityOpt:
        'Il file disattiva protezioni del contenitore (security_opt: unconfined, AppArmor o seccomp).',
      avisoIpcHost: 'Il file condivide la memoria tra processi del suo computer (ipc: host).',
      avisoUsernsHost:
        'Il file usa gli utenti del suo computer (userns_mode: host): il contenitore non ne è isolato.',
      avisoBuildSsh:
        'La costruzione usa il suo agente SSH (build.ssh): potrebbe usare le sue chiavi.',
      avisoBuildFuera:
        'La costruzione usa file esterni alla cartella del progetto (build.context o contesti aggiuntivi).',
      avisoArchivoFuera:
        'Il file legge env_file, segreti o configurazioni che si trovano fuori dalla cartella del progetto.',
      bloqueadoProveedor:
        'Questo file dichiara un provider: Compose eseguirebbe sul suo computer un programma della cartella del progetto. Per sicurezza non può essere avviato né fermato da qui.',
      explicacion:
        'Docker Compose avvia più contenitori insieme a partire dal file compose.yaml o docker-compose.yml nella cartella di un progetto. «Abbassa» ferma e rimuove quei contenitori, ma non elimina mai i volumi (i loro dati).',
      vacioTitulo: 'Nessun progetto usa Compose',
      vacioTexto:
        'Qui compaiono i progetti di WolfCore Dev che hanno un file compose.yaml o docker-compose.yml nella cartella.',
      servicios: 'Servizi',
      estadoCorriendo: 'In esecuzione',
      estadoDetenido: 'Fermo',
      estadoSinCrear: 'Non creato',
      resumen: (en: number, total: number) => `${en} di ${total} in esecuzione`,
      levantar: 'Avvia',
      bajar: 'Abbassa',
      registros: 'Registri',
      archivo: (a: string) => `File: ${a}`,
      sinCompose: (m: string) =>
        `${m} non ha Compose disponibile. Installi il plugin Compose del motore (Docker Desktop lo include già).`,
      errorArchivo: 'Compose non è riuscito a leggere il file:',
      confirmarLevantarTitulo: 'Avviare il progetto?',
      confirmarLevantar: (n: string, a: string) =>
        `Verrà eseguito «docker compose up -d» con il file ${a} del progetto «${n}». Farà ciò che quel file indica: può scaricare immagini da Internet e creare contenitori. Controlli il file se non l'ha scritto lei.`,
      confirmarBajarTitulo: 'Abbassare il progetto?',
      confirmarBajar: (n: string) =>
        `I contenitori del progetto «${n}» verranno fermati e rimossi («docker compose down»). Volumi e immagini non vengono eliminati: i dati restano.`,
      avisoSocket:
        'Il file monta il socket di Docker o Podman: quel contenitore potrà controllare tutti gli altri.',
      avisoPrivilegiado:
        'Il file richiede un contenitore privilegiato (privileged): avrà quasi gli stessi permessi del suo computer.',
      avisoRedHost:
        'Il file usa la rete del suo computer (network_mode: host): il contenitore non è isolato dalla rete.',
      avisoPidHost:
        'Il file condivide i processi del suo computer (pid: host): il contenitore può vedere gli altri processi.',
      hechoLevantar: (n: string) => `Progetto «${n}» avviato.`,
      hechoBajar: (n: string) => `Progetto «${n}» abbassato.`,
    },
    volumenes: {
      aviso:
        'I volumi conservano i dati dei contenitori (per esempio un database). Qui sono solo elencati: WolfCore Dev non li elimina mai, così non perde dati per errore.',
      vacio: 'Nessun volume.',
      columnaNombre: 'Nome',
      columnaDriver: 'Driver',
    },
    imagenes: {
      vacioTitulo: 'Nessuna immagine',
      vacioTexto:
        'Le immagini sono i modelli da cui nascono i contenitori. Compaiono qui quando Docker o Podman ne scarica o ne costruisce una.',
      columnaNombre: 'Nome',
      columnaEtiqueta: 'Tag',
      columnaTamano: 'Dimensione',
      columnaEstado: 'Utilizzo',
      enUso: 'In uso',
      sinUso: 'Non usata',
      sinNombre: '(senza nome)',
      quitar: 'Rimuovi',
      quitarEnUso: 'Un contenitore la usa: non si può rimuovere',
      confirmarTitulo: "Rimuovere l'immagine?",
      confirmar: (n: string) =>
        `L'immagine «${n}» verrà rimossa da questo computer. Se servirà di nuovo, andrà scaricata ancora. Contenitori e volumi non vengono toccati.`,
      hecho: (n: string) => `Immagine «${n}» rimossa.`,
    },
    queSon:
      "Un contenitore è un'applicazione impacchettata che gira isolata sul suo computer (un database, un server di prova…). Per usarli servono Docker o Podman.",
    pestanaContenedores: 'Contenitori',
    pestanaImagenes: 'Immagini',
    pestanaVolumenes: 'Volumi',
    pestanaCompose: 'Compose',
    abrir: 'Apri',
    abrirEn: (u: string) => `Apri ${u} nel browser`,
    columnaUso: 'CPU e memoria',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: 'Elimina',
    borrarSoloDetenido: 'Si può eliminare solo un contenitore fermo',
    confirmarBorrarTitulo: 'Eliminare il contenitore?',
    confirmarBorrar: (n: string) =>
      `Il contenitore «${n}» verrà eliminato. I volumi (i dati salvati) non vengono toccati. Non si può annullare.`,
    hechoBorrado: (n: string) => `«${n}» eliminato.`,
    registroPausar: 'Pausa',
    registroSeguir: 'Segui',
    registroCopiar: 'Copia',
    registroCopiado: 'Registro copiato.',
    registroPausado: (n: number) => `In pausa: ${n} nuove righe in attesa.`,
    registroTope: (n: number) => `Vengono mostrate al massimo le ultime ${n} righe.`,
  },
  multimedia: {
    pestana: 'Voce',
    adjuntar: 'Allega immagine',
    sinVision: 'Questo modello non accetta immagini: scelga uno con visione (etichetta «visione»).',
    imagenesSinVision:
      'Il modello scelto non accetta immagini: scelga uno con visione o le rimuova per chiedere.',
    imagenTipo: 'Questo file non è un’immagine PNG, JPEG, WebP o GIF.',
    imagenTamano: 'L’immagine supera {mb} MB.',
    imagenMaximo: 'Fino a {n} immagini per messaggio.',
    imagenPixeles: 'L’immagine ha troppi pixel (più di {mp} megapixel).',
    quitarImagen: 'Rimuovi immagine',
    imagenAdjunta: 'Immagine allegata',
    preguntaImagen: 'Che cosa mostra questa immagine e che cosa significa in WolfCore Dev?',
    dictar: 'Detta con il microfono',
    dictadoParar: 'Ferma e trascrivi',
    dictadoCancelar: 'Annulla la dettatura',
    grabando: 'Registrazione',
    transcribiendo: 'Trascrizione…',
    muyCorto: 'La registrazione è stata troppo breve.',
    sinMicrofono:
      'Impossibile usare il microfono. Verifichi che sia collegato e che Windows consenta alle app desktop di usarlo.',
    configurarVoz: 'Configura in IA › Voce',
    motivos: {
      desactivado: 'La dettatura vocale è disattivata in IA › Voce.',
      sinMotor:
        'Manca il programma di trascrizione locale: lo installi in Strumenti › Da voce a testo o scelga un fornitore in IA › Voce.',
      sinModeloLocal:
        'Manca un modello di trascrizione: lo installi in Strumenti › Da voce a testo.',
      sinProveedor: 'Scelga in IA › Voce il fornitore che trascrive.',
      proveedorSinAudio: 'Il fornitore scelto non offre la trascrizione audio.',
      sinModelo: 'Indichi in IA › Voce il modello di trascrizione del fornitore.',
      sinClave: 'Il fornitore scelto non ha una chiave salvata: la aggiunga in IA › Cloud.',
      nubeSinAceptar:
        'Accetti in IA › Voce che l’audio esca dal suo computer verso quel fornitore.',
      desconocido: 'Impossibile verificare la dettatura vocale.',
    },
    leer: 'Leggi ad alta voce',
    pausar: 'Pausa',
    seguir: 'Riprendi',
    parar: 'Ferma',
    bloqueCodigo: 'Blocco di codice',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'un percorso', clave: 'una chiave' },
    ajustes: {
      titulo: 'Voce',
      intro:
        'Detti le sue domande a Zen-Pas e alla Chat e ascolti le risposte. L’audio non viene mai salvato.',
      dictadoTitulo: 'Dettatura vocale',
      dictadoIntro:
        'Come ciò che dice al microfono diventa testo (anche i messaggi vocali del bot di Telegram).',
      viaLocal: 'Su questo computer',
      viaProveedor: 'Con un fornitore',
      viaNinguna: 'Disattivata',
      localExplica: 'whisper.cpp trascrive sul suo computer: l’audio non ne esce.',
      faltaMotor:
        'Manca il programma di trascrizione (whisper.cpp). Si installa, con la sua impronta ufficiale, in Strumenti › Da voce a testo.',
      faltaModelo:
        'Manca un modello di trascrizione. Ne installi uno in Strumenti › Da voce a testo.',
      abrirVozATexto: 'Apri Da voce a testo',
      modeloLocal: 'Modello',
      automatico: 'Automatico (il migliore installato)',
      proveedorExplica:
        'Un fornitore di IA › Cloud che trascrive l’audio (OpenAI, Groq o un altro compatibile). Se il suo indirizzo non è su questo computer, l’audio ne esce.',
      sinProveedores:
        'Nessun fornitore trascrive audio. Ne aggiunga uno di tipo OpenAI o compatibile (ad esempio Groq) in IA › Cloud.',
      proveedor: 'Fornitore',
      modelo: 'Modello di trascrizione',
      modeloEjemplo: 'es. whisper-1',
      nube: 'cloud',
      enEsteEquipo: 'su questo computer',
      avisoNube:
        'Con {proveedor}, l’audio che detta e i messaggi vocali del bot di Telegram escono dal suo computer verso quel servizio.',
      aceptoNube: 'Capisco che l’audio esce dal mio computer',
      coste:
        'Se il fornitore fa pagare la trascrizione, ogni dettatura compare in IA › Utilizzo come «senza prezzo»: la tabella dell’app non ha prezzi al minuto di audio.',
      idioma: 'Lingua della dettatura',
      idiomaApp: 'Lingua dell’app ({idioma})',
      idiomaAuto: 'Rilevarla',
      listo: 'Pronto per dettare con {quien}.',
      guardar: 'Salva',
      guardado: 'Impostazioni voce salvate',
      sinGuardar: 'Ci sono modifiche non salvate.',
      lecturaTitulo: 'Lettura ad alta voce',
      lecturaIntroNatural:
        'Le risposte vengono lette con voci naturali o di sistema, offline. I blocchi di codice non vengono letti.',
      lecturaIntro:
        'Le risposte vengono lette con le voci di Windows, offline. I blocchi di codice non vengono letti.',
      lecturaAuto: 'Leggi le risposte automaticamente (Zen-Pas e Chat)',
      voz: 'Voce',
      vocesNaturales: 'Voci naturali',
      vocesSistema: 'Voci di sistema',
      descargarNaturales: 'Scarica voci naturali',
      naturalesAyuda:
        'Le voci naturali sono generate su questo computer e suonano molto meglio di quelle di sistema. Se non ne è installata nessuna, si usa la voce di sistema.',
      vozAutomatica: 'Automatica (lingua dell’app)',
      probar: 'Prova la voce',
      muestra: 'Ciao, sono Zen-Pas. Ecco come suoneranno le risposte.',
      sinVoces:
        'Windows non ha voci per questa lingua: verrà usata quella predefinita. Può aggiungere voci in Impostazioni › Data/ora e lingua › Voce.',
      sinSintesis: 'Questo computer non offre la sintesi vocale.',
      comoTranscribe: 'Come si trascrive',
      agregarProveedor: 'Aggiungi fornitore',
      guardarSinProveedor: 'Aggiunga un provider per poter salvare.',
      guardarSinModelo: 'Inserisca il nome del modello per poter salvare.',
      guardarSinAviso: 'Spunti che ha capito che l’audio esce dal suo computer per poter salvare.',
      agregarAyudaDictado:
        'OpenAI e Groq trascrivono con Whisper: in «Aggiungi fornitore» scelga OpenAI, oppure «Compatibile» con il modello di Groq.',
      sinAudioEtiqueta: 'non trascrive audio',
      sinAudioNota: 'Non trascrivono audio: {nombres}.',
      nubeLecturaTitulo: 'Voce di un fornitore (facoltativa)',
      modeloVoz: 'Modello vocale',
      modeloVozEjemplo: 'es. gpt-4o-mini-tts',
      vozNube: 'Voce del fornitore',
      vozNubeEjemplo: 'es. alloy',
      sinVozEtiqueta: 'senza voci',
      sinVozNota: 'Non offrono voci: {nombres}.',
      avisoNubeLectura:
        'Con {proveedor}, il testo delle risposte lette ad alta voce esce dal suo computer verso quel servizio: quelle di Zen-Pas e della Chat, anche quando le scrive un modello locale, compreso il testo preso dai documenti allegati. I percorsi e ciò che sembra una chiave non vengono inviati.',
      aceptoNubeLectura: 'Capisco che il testo esce dal mio computer',
      costeLectura:
        'Se il fornitore fa pagare le voci, ogni lettura viene annotata in IA › Utilizzo.',
      guardarVozNube: 'Salva la voce del fornitore',
      quitarVozNube: 'Rimuovi la voce del fornitore',
      vozNubeGuardada: 'Voce del fornitore salvata',
      vozNubeQuitada: 'Voce del fornitore rimossa: le risposte vengono lette su questo computer.',
      vocesNube: 'Voce di un fornitore',
      listoLectura: 'Pronta a leggere con {quien}.',
      motivosLectura: {
        sinConfigurar: 'Nessuna voce di fornitore: le risposte vengono lette su questo computer.',
        sinProveedor: 'Il fornitore scelto non esiste più.',
        proveedorSinVoz: 'Il fornitore scelto non offre voci.',
        sinModelo: 'Indichi il modello vocale del fornitore.',
        sinVoz: 'Indichi la voce del fornitore.',
        sinClave: 'Il fornitore scelto non ha una chiave salvata: la aggiunga in IA › Cloud.',
        nubeSinAceptar: 'Accetti che il testo esca dal suo computer verso quel fornitore.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Trascini lo sfondo per spostarsi e usi la rotellina del mouse per lo zoom. Clicchi una tabella (o la cerchi) per centrarla, evidenziarne le relazioni e vederne i dettagli a destra.',
    cerrar: 'Chiudi il pannello',
    clavePrimaria: 'Chiave primaria',
    claveForanea: (destino: string) => `Chiave esterna verso ${destino}`,
    admiteNulo: 'ammette NULL',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `predefinito ${valor}`,
    referenciaA: 'Fa riferimento a…',
    laReferencian: 'Referenziata da…',
    ninguna: 'Nessuna.',
    verEnEsquema: 'Vedi nello schema',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman non ha una macchina',
    sinMaquina:
      'Su Windows, Podman esegue i container dentro una macchina virtuale leggera (WSL 2). Questo computer non ne ha ancora una; per questo Podman non risponde.',
    avisoCrear:
      'Viene scaricata l’immagine ufficiale della macchina di Podman (circa 1 GB) e creata con WSL 2. Se WSL non è installato, Podman proverà a installarlo e Windows potrebbe chiedere permessi di amministratore o un riavvio.',
    crear: 'Crea e avvia la macchina di Podman',
    confirmarCrearTitulo: 'Creare la macchina di Podman?',
    confirmarCrear:
      'Verrà eseguito «podman machine init --now» con la configurazione predefinita di Podman. Può richiedere diversi minuti e si può annullare.',
    apagadaTitulo: (nombre: string) => `La macchina di Podman «${nombre}» è spenta`,
    apagada: 'Finché è spenta, Podman non può elencare né eseguire container.',
    encender: 'Avvia macchina',
    encendida: 'Macchina accesa',
    apagar: 'Spegni macchina',
    confirmarApagarTitulo: 'Spegnere la macchina di Podman?',
    confirmarApagar: (nombre: string) =>
      `La macchina «${nombre}» verrà spenta e tutti i container in esecuzione al suo interno verranno fermati.`,
    encendidaSinRespuesta:
      'La macchina è accesa, ma Podman non risponde ancora. Attenda qualche secondo e clicchi «Aggiorna».',
    desconocidoTitulo: 'Impossibile leggere lo stato della macchina di Podman',
    desconocido:
      'Podman non ha risposto a «podman machine list». Verifichi l’installazione e riprovi.',
    reintentar: 'Riprova',
    cancelar: 'Annulla',
    paciencia: 'La prima volta scarica circa 1 GB: può richiedere diversi minuti.',
    operacion: {
      crear: 'Creazione della macchina di Podman…',
      encender: 'Avvio della macchina di Podman…',
      apagar: 'Spegnimento della macchina di Podman…',
    },
    hecho: {
      crear: 'Macchina di Podman creata e avviata.',
      encender: 'Macchina di Podman avviata.',
      apagar: 'Macchina di Podman spenta.',
    },
    cpus: (n: number) => `${n} CPU`,
    memoria: (gb: number) => `${gb} GB di memoria`,
    disco: (gb: number) => `${gb} GB di disco`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: per caricare PHP come modulo di Apache. WolfCore Dev usa PHP tramite FastCGI (php-cgi): se non sa quale scegliere, installi la NTS. Entrambe vanno nella stessa cartella: installarne una sostituisce l’altra.',
        nts: 'Non Thread Safe: quella usata da WolfCore Dev (FastCGI con php-cgi). Entrambe vanno nella stessa cartella: installarne una sostituisce l’altra.',
      },
    },
    notas: {
      php74:
        'PHP 7.4 non riceve più patch di sicurezza dal 28-11-2022. Richiede Visual C++ 2015–2022 a 64 bit (VC15) installato su Windows. Lo usi solo per mantenere un vecchio progetto su questo computer.',
    },
    mostrar: 'Mostra versioni vecchie',
    aviso:
      'Vengono mostrate anche le versioni senza supporto: non ricevono più patch di sicurezza. Le usi solo per provare o mantenere un progetto che ne ha bisogno, mai su qualcosa di esposto.',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `La porta ${puerto} è usata da ${nombre} (PID ${pid}): Apache non potrà avviarsi finché non si libera.`,
    etiqueta: 'Server web',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (con .htaccess, dietro Nginx)',
    mostrar: 'Configura',
    ocultar: 'Nascondi',
    elegir: 'Server web del sito',
    explicacionNginx: 'Nginx serve il sito direttamente: è la scelta più veloce e consigliata.',
    explicacionApache:
      'Apache legge i file .htaccess del progetto. Nginx resta davanti: dominio, HTTPS, sottodomini e porte non cambiano. Apache ascolta solo su questo computer (127.0.0.1).',
    noInstalado:
      'Apache non è installato. Installalo in Servizi › Installa (Apache Lounge, verificato con la sua impronta SHA-256 ufficiale; richiede il Visual C++ Redistributable di Microsoft).',
    irAServicios: 'Vai a Servizi',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'attivo',
    apagado: 'fermo',
    verVista: 'Mostra la configurazione di Apache',
    ocultarVista: 'Nascondi la configurazione',
    vistaAyuda: (ruta: string) =>
      `Viene scritta in ${ruta} solo se «httpd -t» la accetta; la precedente resta come copia.`,
    copiar: 'Copia',
    copiado: 'Configurazione copiata',
    aplicar: 'Applica',
    confirmarTitulo: 'Cambia server web',
    confirmarApache: (dominio: string) =>
      `${dominio} sarà servito da Apache e i suoi .htaccess inizieranno ad applicarsi. Se Nginx è attivo, verrà avviato anche Apache.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} tornerà a essere servito solo da Nginx e i suoi .htaccess non si applicheranno più.`,
    confirmar: 'Cambia',
    cambiado: 'Server web cambiato.',
    falloApache: 'Apache ha rifiutato la configurazione',
    errorCargar: 'Impossibile leggere il server web del sito',
  },
  pruebasSitio: {
    scripts: 'Cosa viene eseguito (package.json)',
    codigoRepo: 'Viene eseguito codice del repository: i test e ciò che caricano.',
    corepack: 'La prima volta corepack può scaricare il gestore del progetto.',
    noConfiado: p12It.confianza.pruebas,
    etiqueta: 'Test',
    sinEjecutar: 'Mai eseguiti',
    sinPruebas: 'Nessuno trovato',
    enCurso: 'In esecuzione…',
    mostrar: 'Mostra',
    ocultar: 'Nascondi',
    ejecutor: 'Esecutore',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'Comando',
    ayuda:
      'Viene eseguito nella cartella del progetto con il suo PHP, Node o Python. Non parte nulla finché non premi il pulsante.',
    vacio:
      'Nessun test trovato. Si cercano Pest e PHPUnit (vendor/bin), php artisan test, lo script «test» di package.json e pytest.',
    ejecutar: 'Esegui test',
    cancelar: 'Annulla',
    salida: 'Output dei test',
    sinSalida: 'Ancora nessun output.',
    enmascarado: 'Password e token sono nascosti nell’output.',
    pasadas: (n: number) => `${n} superati`,
    fallidas: (n: number) => `${n} falliti`,
    duracion: (d: string) => `Durata: ${d}`,
    ultimo: (fecha: string) => `Ultimo: ${fecha}`,
    estado: {
      ok: 'Superati',
      fallo: 'Con errori',
      cancelada: 'Annullato',
      error: 'Impossibile eseguire',
    },
    errorCargar: 'Impossibile leggere lo stato dei test',
  },
  insigniaCalidad: {
    baja: 'Qualità bassa',
    media: 'Qualità media',
    alta: 'Qualità alta',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Pubblico dominio',
      'no-card': 'nessuna scheda pubblicata',
      'see-card': 'vedi la scheda della voce',
      'all-rights-reserved': 'Tutti i diritti riservati',
    },
    retirada: 'ritirata dal catalogo',
    noComercial: 'solo uso non commerciale',
    niveles: {
      natural: 'Naturale',
      alta: 'Alta',
      media: 'Media',
      basica: 'Base',
    },
    generos: {
      f: 'Voce femminile',
      m: 'Voce maschile',
    },
    licencia: 'Licenza: {licencia}',
    kokoroTitulo: 'Voci Kokoro',
    masNatural: 'Le più naturali',
    kokoroNombre: 'Pacchetto di voci Kokoro',
    kokoroDetalle: '{n} voci in {idiomas}. Un solo download per tutte.',
    vocesIncluidas: 'Voci incluse',
    piperTitulo: 'Voci Piper',
    piperAyuda:
      'Un download per voce. L’etichetta colorata indica la qualità: verde alta, arancione media e rosso bassa.',
    filtroIdioma: 'Lingua delle voci',
    todos: 'Tutte le lingue',
  },
  exploradorIa: {
    nube: {
      gratis: 'Gratis',
      creditos: 'Con crediti',
      pago: 'A pagamento',
      urlBase: 'Indirizzo',
      modelo: 'Modello',
      crearClave: 'Crea la chiave',
      cuenta:
        'Sostituisca ID_DE_CUENTA nell’indirizzo con l’identificativo del suo account Cloudflare.',
      verificado: (fecha: string) =>
        `Indirizzo verificato nella documentazione ufficiale il ${fecha}.`,
      limites: {
        gemini:
          'Livello gratuito in AI Studio, senza carta, con limiti al minuto e al giorno che cambiano in base al modello.',
        groq: 'Piano gratuito con limiti al minuto e al giorno per ogni modello; consulti quelli attuali nella sua console.',
        openrouter:
          'Modelli gratuiti («openrouter/free» ne sceglie uno per lei): 20 richieste al minuto e 50 al giorno (1000 al giorno se acquista almeno 10 crediti).',
        mistral:
          'La sua API non ha più un uso gratuito: la chiave funziona solo con crediti prepagati o con un piano Pro o Team.',
        cerebras:
          '5 USD di credito di prova che scadono dopo 30 giorni; prima occorre aggiungere un metodo di pagamento verificato.',
        huggingface:
          'Pagamento a consumo: gli account gratuiti acquistano crediti; quelli PRO e di team includono 2 USD al mese.',
        cloudflare:
          '10.000 neuroni gratis al giorno (si azzerano alle 00:00 UTC); alcuni modelli richiedono un metodo di pagamento.',
        nvidia:
          'Accesso gratuito per prove e prototipi con il Programma sviluppatori di NVIDIA; consulti i limiti attuali su build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Il suo computer',
      libre: 'Libero per i modelli',
      discoModelos: 'Disco dei modelli',
      discoLibre: '{libre} liberi',
      queSignifica: 'Cosa significa ogni etichetta',
      significados: {
        conversar:
          'Modelli con cui si può conversare: fare domande, scrivere, riassumere o tradurre.',
        codigo: 'Addestrati per programmare: scrivono, spiegano e correggono codice.',
        vision: 'Oltre al testo, capiscono le immagini: foto, schermate o documenti scansionati.',
        herramientas:
          'Possono richiamare funzioni o programmi (cercare, leggere file…); servono agli agenti.',
        razonamiento:
          'Ragionano passo dopo passo prima di rispondere: più lenti, ma più precisi nei problemi difficili.',
        embeddings:
          'Non conversano: trasformano il testo in numeri per cercare per significato (ricerca semantica, RAG).',
      },
      recomendados: 'Consigliati per il suo computer',
      recomendadosAyuda:
        'Stanno con ampio margine nella memoria del suo computer: andranno fluidi. Uno per tipo.',
      campoOllama: 'Nome del modello',
      placeholderOllama: 'Scriva un nome, ad esempio llama3.2:3b',
      campoLmStudio: 'Cerca su Hugging Face',
      placeholderLmStudio: 'Ad esempio qwen3 o gemma',
      autores: 'Autori (separati da virgole)',
      ordenar: 'Ordina per',
      orden: {
        popularidad: 'Popolarità',
        tamano: 'Dimensione',
      },
      filtrar: 'Filtra i modelli',
      filtros: {
        conversar: 'Per conversare',
        codigo: 'Codice',
        vision: 'Visione',
        herramientas: 'Strumenti',
        razonamiento: 'Ragionamento',
        embeddings: 'Embeddings',
        cabe: 'Sta nel mio computer',
      },
      veredicto: {
        fluido: 'Va fluido',
        lento: 'Va, ma lento',
        no: 'Sconsigliato',
        desconocido: 'Senza dati',
      },
      descripcionOriginal: 'Descrizione originale (inglese)',
      tamanos: (n: number) => (n === 1 ? '1 dimensione' : `${n} dimensioni`),
      sinTamano: 'Dimensione sconosciuta',
      aprox: '≈',
      cuantizacion: 'Quantizzazione',
      descargar: 'Scarica',
      confirmarGrande: (tam: string) => `Pesa ${tam}: scaricarlo?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Pesa ${tam} e resterebbero liberi solo ${libre}: scaricarlo?`,
      mostrando: (n: number, total: number) => `Mostrati ${n} di ${total}`,
      sinResultadosTitulo: 'Nessun risultato trovato',
      sinResultados: 'Nessun modello corrisponde ai filtri.',
      mostrarMas: 'Mostra altri',
      cargando: 'Preparazione del catalogo…',
      errorBusqueda: 'Impossibile cercare su Hugging Face. Controlli la connessione e riprovi.',
      reintentar: 'Riprova',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Catalogo incluso nell’app, consultato il ${fecha} (${dias} g fa).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Catalogo aggiornato il ${fecha} (${dias} g fa).`,
      actualizarCatalogo: 'Aggiorna catalogo',
      catalogoListo: 'Catalogo aggiornato.',
      catalogoFallo: 'Impossibile aggiornare il catalogo.',
      archivoDescartado: 'Il catalogo salvato non era valido ed è stato scartato.',
    },
  },
  sugerenciasIa: {
    titulo: 'Suggerimenti',
    capacidades: 'Capacità',
    categorias: {
      general: 'Per conversare',
      codigo: 'Per programmare',
      vision: 'Capisce le immagini',
      razonamiento: 'Ragiona passo dopo passo',
      embeddings: 'Embeddings: ricerca e RAG (non conversa)',
    },
    datos: (tam: string, ram: string) => `Download ≈ ${tam} · RAM consigliata ≈ ${ram}`,
    instalado: 'Installato',
    descargando: 'Download in corso…',
    elegir: 'Scegli',
    elegirDe: (n: string) => `Scegli ${n} per scaricarlo`,
    fueraDeLista:
      'Questo modello non è tra i suggerimenti: le sue capacità si conosceranno dopo averlo scaricato.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Rilevato',
    apagado: 'Non rilevato',
    local: 'Su questo computer',
    comprobar: 'Controlla di nuovo',
    descripcionEncendido:
      'Il server locale di LM Studio risponde su 127.0.0.1:1234. I suoi modelli si possono già usare nella Chat e in Zen-Pas; per usarli nelle combo, aggiungilo come fornitore locale.',
    descripcionApagado: 'Il server locale di LM Studio non risponde su 127.0.0.1:1234.',
    sinModelos: 'LM Studio non ha modelli disponibili: scaricali o caricali da LM Studio.',
    modelos: (n: number) => (n === 1 ? '1 modello di LM Studio' : `${n} modelli di LM Studio`),
    embedding: 'Embeddings',
    usarEnCombos: 'Usa nelle combo',
    anadido: 'LM Studio è stato aggiunto come fornitore locale: ora puoi sceglierlo in Combo.',
    yaEstaba: 'LM Studio è già tra i tuoi fornitori.',
    irACombos: 'Vai a Combo',
    soloLectura:
      'I modelli si scaricano da qui con la CLI di LM Studio (lms); per caricarli o eliminarli, usi LM Studio.',
  },
  reglasIa: {
    explicacion:
      'WolfCore aggiunge al tuo progetto un blocco di istruzioni per assistenti di IA come Claude o Cursor; il tuo testo non viene toccato.',
    estado: 'Stato',
    estados: {
      sin: 'Nessuna regola',
      alDia: 'Regole aggiornate',
      nueva: 'C’è una nuova versione',
      rotas: 'Marcatori rotti',
    },
    anadir: 'Aggiungi le regole di WolfCore',
    actualizar: 'Aggiorna le regole',
    quitar: 'Rimuovi le regole di WolfCore',
    abrirEditor: 'Apri il file nell’editor',
    cerrarEditor: 'Chiudi l’editor',
    ayudaAlDia: 'Le regole di questo file sono già quelle di questa versione di WolfCore Dev.',
    ayudaRotas:
      'I marcatori del blocco di WolfCore Dev sono incompleti o ripetuti: correggili nell’editor prima di aggiungere o rimuovere regole.',
  },
  terminalRemota: terminalRemotaIt.ui,
  agenda: agendaIt.ui.agenda,
  reloj: agendaIt.ui.reloj,
  editorPdf: editoresIt.pdf,
  editorCodigoExt: editoresIt.codigo,
  instalaciones: instalacionesIt.ui,
  exportarProyecto: exportarProyectoIt.ui,
  piezasTerminal: {
    ui: piezasTerminalIt.ui,
    piezas: piezasTerminalIt.piezas,
    integraciones: piezasTerminalIt.integraciones,
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · principale' : ''}`,
      pantallaAyuda:
        'Viene registrato l’intero monitor, con tutto ciò che vi appare. Con più monitor, scelga quello desiderato dalla miniatura.',
      ventanaAyuda:
        'Viene registrata solo la finestra scelta, senza il resto del desktop. Per registrare un intero monitor, scelga l’opzione a schermo intero.',
      sinMiniatura: 'Nessuna anteprima',
    },
    captura: {
      seleccionar: 'Seleziona',
      seleccionarAyuda:
        'Seleziona: scelga un’annotazione per spostarla, ridimensionarla o eliminarla',
      pincel: 'Pennello',
      pincelAyuda: 'Pennello: disegni a mano libera',
      resaltarZona: 'Evidenzia area',
      eliminar: 'Elimina l’annotazione scelta (Canc)',
      ayudaSeleccion: 'Trascini per spostare · maniglie per ridimensionare · Canc per eliminare',
    },
    wsl: {
      reqHyperV: 'Hyper-V (non necessario per WSL 2)',
      reqHipervisor: 'Piattaforma hypervisor Windows (non necessaria per WSL 2)',
      guiaTitulo: 'Prima installazione di WSL, passo dopo passo',
      guiaPaso1:
        'Selezioni «Sottosistema Windows per Linux» e «Piattaforma macchina virtuale»: WSL 2 le richiede entrambe.',
      guiaPaso2:
        'Hyper-V e «Piattaforma hypervisor Windows» non servono per WSL 2: servono solo per Docker con Hyper-V o per le macchine virtuali, e Windows Home non include Hyper-V.',
      guiaPaso3: 'Faccia clic su OK e riavvii il computer quando Windows lo richiede.',
      guiaUac:
        'All’apertura di quella finestra Windows chiederà il permesso di amministratore: è normale e lo gestisce Windows, non WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Mostra le animazioni anche se Windows le ha disattivate',
      forzarAyuda:
        'Per impostazione predefinita si rispetta Windows: con gli «Effetti di animazione» disattivati (Accessibilità › Effetti visivi), l’animazione iniziale è solo una breve dissolvenza. È frequente sui computer nuovi e tramite desktop remoto o AnyDesk. Attivi l’opzione per vedere l’animazione iniziale completa.',
    },
  },
  topologia: topologiaIt,
  q5b: q5bIt,
  q10: q10It,
  q8: q8It,
  q11: q11It,
  qa022: { ...qa022It, palabrasClave: { ...qa022It.palabrasClave, ...p8It.palabrasClave } },
  r11: r11It,
  p8: p8It,
  r17: r17It,
  r18: r18It,
  r19: r19It,
  traslado: trasladoIt,
  p10: p10It,
  p4voz: p4vozIt,
  p4: p4It,
  p5: p5It,
  p11a: p11aIt,
  p11d: p11dIt,
  r20: r20It,
  r21: r21It,
  p11c: p11cIt.ui,
  p2: p2It,
  p3: p3It,
  prepararIa: p6It,
  p7: p7It.ui,
  p11b: p11bIt,
  p11e: p11eIt,
  reporte: reporteIt,
  telegramPantalla: telegramPantallaIt,
  github: githubIt.ui,
  primerosPasos: {
    titulo: 'Assistente per i primi passi',
    pasoDe: (n: number, total: number) => `Passo ${n} di ${total}`,
    etiquetas: {
      bienvenida: 'Benvenuto',
      empezar: 'Inizio',
      servidor: 'Server web',
      stack: 'Tecnologia',
      https: 'HTTPS',
      sitio: 'Primo sito',
    },
    hecho: 'Fatto',
    atras: 'Indietro',
    omitir: 'Salta questo passo',
    luego: 'Lo farò dopo',
    continuar: 'Continua',
    cerrar: 'Chiudi l’assistente',
    recomendado: 'Consigliato',
    tardaMas: 'Richiede più tempo',
    yaHecho: 'Già fatto',
    salir: {
      titulo: 'Uscire dall’assistente?',
      texto:
        'Quanto è già installato resta al suo posto. Può riaprirlo da Impostazioni › Generale.',
      seguir: 'Resta qui',
      salir: 'Esci',
    },
    bienvenida: {
      titulo: 'Benvenuto in WolfCore Dev',
      texto:
        'In pochi minuti avrà un server web, il suo linguaggio e, se vuole, un database, con il suo primo sito su https://my-site.test. Può saltare qualsiasi passo.',
      idioma: 'Lingua',
      tema: 'Tema',
      nota: 'Non viene installato né modificato nulla finché non preme il pulsante di ciascun passo.',
      empezar: 'Inizia',
    },
    empezar: {
      titulo: 'Come vuole iniziare?',
      texto:
        'Scelga come avviare il suo primo progetto: da zero, importando da un altro programma o ripristinando un profilo.',
      cero: 'Partire da zero',
      ceroTexto: 'Installiamo solo ciò che sceglie.',
      importar: 'Porta i miei progetti',
      importarTexto:
        'Da Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay o EnvKit. Vedrà l’elenco prima di importare.',
      encontrado: (programa: string, n: number) =>
        `Trovato: ${programa} · ${n} ${n === 1 ? 'progetto' : 'progetti'}`,
      ninguno:
        'Non abbiamo trovato Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay né EnvKit su questo computer.',
      abrirImportador: 'Apri l’importatore',
      perfil: 'Ripristina un profilo',
      perfilTexto: 'Un file .wolfperfil esportato da un altro computer.',
      abrirPerfil: 'Scegli il profilo',
      otraPila: (programa: string) =>
        `${programa} potrebbe usare le porte 80 e 3306. WolfCore Dev non lo fermerà: lo chiuda lei oppure usi un’altra porta nel passo successivo.`,
    },
    servidor: {
      titulo: 'Server web',
      texto: 'Serve i suoi siti .test. Resta in ascolto solo su questo computer (127.0.0.1).',
      nginx: 'Veloce e leggero. Va bene per la maggior parte dei progetti.',
      apache: 'Per siti con .htaccess. Funziona dietro Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `La porta ${puerto} è usata da ${programa}. WolfCore Dev non lo fermerà.`,
      usarOtroPuerto: 'Usa un’altra porta',
      sinArreglo:
        'Non esiste una correzione automatica: chiuda quel programma o lo controlli in Doctor.',
      puertoCambiado: 'Fatto: WolfCore Dev userà un’altra porta.',
      carpeta: 'Cartella dei progetti',
      cambiar: 'Cambia…',
      vigilar: 'Aggiungi automaticamente i nuovi progetti di questa cartella',
      instalar: (nombre: string) => `Installa ${nombre}`,
    },
    stack: {
      titulo: 'Scelga la sua tecnologia',
      texto: 'Un profilo seleziona le opzioni più comuni. Può cambiare ogni casella.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Personalizzato',
      },
      lenguajes: 'Linguaggi e strumenti',
      base: 'Database',
      ninguna: 'Nessuno',
      componentes: {
        php: 'Laravel, WordPress e PHP',
        composer: 'Pacchetti PHP',
        node: 'JavaScript e TypeScript',
        python: 'Script, Django e FastAPI',
        go: 'Server e strumenti in Go',
        rust: 'Server veloci e sicuri in Rust',
        mailpit: 'E-mail di prova',
        redis: 'Cache e code',
      },
      bases: {
        mysql: 'Il più compatibile (8.4 LTS)',
        mariadb: 'Compatibile con MySQL',
        postgresql: 'Per dati complessi',
      },
      sinVersion: 'Nessuna versione con checksum ufficiale: non viene proposto.',
      total: (tamano: string) =>
        `Verranno scaricati circa ${tamano} dalle fonti ufficiali. Ogni file viene verificato con il suo checksum SHA-256.`,
      totalSinTamano:
        'Scaricato dalle fonti ufficiali. Ogni file viene verificato con il suo checksum SHA-256.',
      nada: 'Tutto ciò che è selezionato è già installato.',
      instalar: (n: number) => `Installa (${n})`,
    },
    plan: {
      listo: 'Pronto',
      seInstalara: 'Verrà installato',
      cargando: 'Lettura del catalogo…',
    },
    progreso: {
      fases: {
        esperando: 'In attesa',
        descargando: 'Download',
        verificando: 'Verifica del checksum',
        extrayendo: 'Estrazione',
        compilando: 'Compilazione',
        listo: 'Pronto',
        error: 'Errore',
        cancelado: 'Annullato',
      },
      cancelar: 'Annulla',
      reintentar: 'Riprova',
      reintentarFallidos: 'Riprova ciò che è fallito',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: 'Domini .test e HTTPS',
      texto:
        'WolfCore Dev crea un’autorità di certificazione solo per questo computer, limitata ai nomi .test.',
      instalada: 'Attendibile su questo computer',
      noInstalada: 'Non ancora attendibile',
      instalar: 'Installa l’autorità locale',
      confirmarTitulo: 'Installa l’autorità locale',
      confirmarTexto:
        'Windows mostrerà un avviso di sicurezza: confermi di fidarsi di «WolfCore Dev». Vale solo per i nomi .test.',
      firefox: 'Anche in Firefox (lo chiuda prima)',
      node: 'Anche in Node.js (ogni terminale)',
      hosts:
        'Ogni sito aggiunge la riga «127.0.0.1 nome.test» al file hosts. Windows chiede il permesso di amministratore quando cambia.',
      omitido:
        'Senza di essa, i siti si aprono con un avviso del browser. Può farlo più tardi in Impostazioni › HTTPS.',
    },
    sitio: {
      titulo: 'Il suo primo sito',
      texto: 'Lo creiamo ora e lo apriamo nel browser.',
      opciones: {
        php: {
          titulo: 'Pagina iniziale PHP',
          texto: 'Un index.php che mostra la versione di PHP.',
          coste: 'Nessun download · secondi',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Una nuova applicazione Laravel.',
          coste: 'Scarica pacchetti · alcuni minuti',
        },
        node: {
          titulo: 'Node.js',
          texto: 'Un piccolo server in server.js.',
          coste: 'Nessun download · secondi',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Un progetto React con Vite.',
          coste: 'Scarica pacchetti · alcuni minuti',
        },
      },
      existente: 'Ho già un progetto',
      existenteTexto:
        'Scelga la sua cartella in Progetti: viene servito dove si trova, non si copia nulla.',
      elegirCarpeta: 'Scegli la mia cartella',
      nombre: 'Nome',
      url: (url: string) => `Si aprirà su ${url}`,
      nombreInvalido: 'Usi lettere minuscole, numeri e trattini (fino a 40).',
      nombreUsado: 'Esiste già un sito con quel nome.',
      antes: 'Prima di creare',
      sinCarpeta: 'Scelga prima la cartella dei progetti nel passo Server web.',
      crear: (dominio: string) => `Crea ${dominio}`,
      creando: 'Creazione del sito…',
      fallo: 'Non è stato possibile creare il sito.',
      deshacer: 'Annulla ciò che è stato creato',
      deshacerTitulo: 'Annulla ciò che è stato creato',
      deshacerTexto:
        'Il sito e la sua riga nel file hosts verranno rimossi. Se la cartella contiene solo ciò che ha creato l’assistente, va nel Cestino.',
      deshecho: 'Il sito è stato rimosso.',
      deshechoCarpeta: 'Il sito è stato rimosso e la sua cartella è nel Cestino.',
    },
    final: {
      titulo: 'Tutto pronto',
      comprobando: 'Verifica del sito…',
      ok: (url: string) => `${url} risponde.`,
      abrir: 'Apri nel browser',
      irProyectos: 'Vai a Progetti',
      bloqueado: 'Qualcosa impedisce l’apertura del sito:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} è spento.`,
        puerto: (puerto: number, programa: string) => `La porta ${puerto} è usata da ${programa}.`,
        ca: 'Il browser non considera ancora attendibile l’autorità locale.',
        noResponde: (puerto: number) => `Nulla risponde sulla porta ${puerto}.`,
      },
      encender: 'Accendi',
      encenderTitulo: (nombre: string) => `Accendi ${nombre}`,
      encenderTexto: 'Funziona solo su questo computer (127.0.0.1).',
      comprobar: 'Verifica di nuovo',
      sinSitio: 'Non ha creato un sito: può farlo quando vuole da Progetti.',
      cambios: 'Ecco cosa è cambiato sul suo computer',
      sinCambios: 'Sul suo computer non è cambiato nulla.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, nella cartella dati di WolfCore Dev`,
        phpDefecto: (rama: string) => `PHP ${rama} è il PHP del terminale`,
        carpeta: (ruta: string) => `Cartella dei progetti: ${ruta}`,
        ca: 'Autorità locale nei certificati del suo utente',
        firefox: 'Firefox si fida dell’autorità locale',
        node: 'La variabile NODE_EXTRA_CA_CERTS del suo utente',
        sitio: (dominio: string) => `Sito ${dominio} e la sua riga nel file hosts`,
        puerto: 'Una porta di WolfCore Dev è cambiata per evitare un altro programma',
      },
      recorrido: 'Le mostriamo dove si trova tutto?',
      verRecorrido: 'Guarda il tour (1 min)',
      terminar: 'Termina',
    },
    reabrir: {
      ajustes: 'Assistente per i primi passi',
      ajustesAyuda:
        'Configura un server web, linguaggi, HTTPS e un primo sito. Indica ciò che è già fatto.',
      abrir: 'Apri',
      paleta: 'Apri l’assistente per i primi passi',
      vacio: 'Prima volta? Configuri il suo ambiente in pochi minuti.',
      vacioBoton: 'Configura il mio ambiente',
    },
  },
  adjuntos: {
    adjuntar: 'Allega immagini o documenti',
    adjuntarDocumentos: 'Allega documenti (questo modello non accetta immagini)',
    leyendo: 'Lettura del documento…',
    quitar: 'Rimuovi',
    paginasUsadas: 'Sono state usate le prime {n} pagine su {total}',
    caracteresUsados: 'Sono stati usati i primi {n} caratteri',
    maximo: 'Può allegare fino a {n} documenti per messaggio.',
    tipoNoAdmitido: '«{nombre}» non può essere allegato: usi PDF, DOCX, XLSX, testo o codice.',
    grande: '«{nombre}» è troppo grande: fino a {tamano}.',
    ayuda: 'Documenti: PDF, DOCX, XLSX, testo o codice (fino a {n}), letti su questo computer.',
    soltar: 'Trascini qui le sue immagini o i suoi documenti',
    enviados: 'Documenti allegati',
    nubeTitulo: 'Inviare documenti al cloud',
    nubeUno: 'Il contenuto di «{nombre}» sarà inviato a {proveedor}.',
    nubeVarios: 'Il contenuto di questi documenti sarà inviato a {proveedor}:',
    nubeNota:
      'Il testo è stato estratto su questo computer. Il fornitore lo riceverà e lo tratterà secondo le proprie condizioni.',
    recordar: 'Ricorda la mia scelta in questa conversazione',
    enviar: 'Invia',
    cancelar: 'Annulla',
    preguntaDocumento: 'Riassuma questo documento.',
  },

  p12: p12It,
};
