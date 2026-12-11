import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (it). Misma forma que `es.ts`. */
export const p3It: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `Passaggio ${n} di ${total}`,
    numero: (n: number) => `Passaggio ${n}: `,
    hechosDe: (n: number, total: number) => `${n} passaggi completati su ${total}`,
    completo: 'Tutto pronto',
    comprobar: 'Ricontrolla',
    progreso: 'Avanzamento della guida',
    opcional: 'Facoltativo',
    estados: {
      pendiente: 'In attesa',
      ahora: 'Ora tocca a questo',
      'en-curso': 'In corso',
      hecho: 'Fatto',
      error: 'C’è un problema',
      reinicio: 'Richiede il riavvio',
    },
    motivoBloqueado: (n: number, titulo: string) => `Completi prima il passaggio ${n}: ${titulo}.`,
    necesitaReinicio:
      'Riavvii il computer per completare questo passaggio. Al ritorno, questa guida riprende da dove l’ha lasciata.',
    anuncio: (n: number, titulo: string, estado: string) => `Passaggio ${n}, ${titulo}: ${estado}.`,
    siguiente: (n: number, titulo: string) => `Ora tocca al passaggio ${n}: ${titulo}.`,
  },
  wsl: {
    titulo: 'Guida per installare WSL',
    activar: {
      titulo: 'Attivare WSL in Windows',
      explicacion:
        'WSL è la parte di Windows che permette di usare Linux senza uscirne. Si attiva una sola volta e Windows le chiederà l’autorizzazione di amministratore.',
      hecho: 'WSL è attivato in Windows.',
      requisitos: 'Cosa è stato verificato sul suo computer',
    },
    reiniciar: {
      titulo: 'Riavviare il computer',
      explicacion:
        'Windows completa l’attivazione di WSL al riavvio. Il computer non si riavvia mai da solo: decide lei quando.',
      hecho: 'Non serve riavviare: WSL risponde già.',
    },
    distro: {
      titulo: 'Installare una distribuzione Linux',
      explicacion:
        'Una distribuzione è il Linux che userà. Se non sa quale scegliere, Ubuntu è la più diffusa.',
      hecho: (distro: string) => `Installata: ${distro}.`,
      accion: 'Installa la distribuzione…',
      elija: 'Scelga una distribuzione dall’elenco.',
    },
    usuario: {
      titulo: 'Creare il suo utente Linux',
      explicacion:
        'Alla prima apertura, Linux le chiede un nuovo nome utente e una nuova password. Non devono essere quelli di Windows.',
      hecho: (distro: string) => `${distro} ha già il suo utente.`,
      abrir: (distro: string) => `Apri ${distro} per creare l’utente`,
      pasos:
        'Si aprirà un terminale. Scriva un nome utente in minuscolo, prema Invio e scriva la password due volte: non si vede mentre la scrive, è normale. Poi torni qui e prema «Ricontrolla».',
      desconocido:
        'Non è stato possibile verificare se l’utente esiste già. Se all’apertura il terminale non le chiede di crearne uno, questo passaggio è già fatto.',
    },
    comprobar: {
      titulo: 'Verificare che funzioni',
      explicacion:
        'Apra un terminale Linux per confermare che risponde. Da qui può aprirlo quando vuole.',
    },
  },
  sandbox: {
    titulo: 'Guida di Windows Sandbox',
    requisitos: {
      titulo: 'Verificare il suo computer',
      explicacion:
        'Windows Sandbox richiede Windows Pro, Enterprise o Education e la virtualizzazione del processore attiva.',
      hecho: 'Il suo computer può usare Windows Sandbox.',
      hechoProducto: (producto: string) => `${producto} può usare Windows Sandbox.`,
    },
    activar: {
      titulo: 'Attivare la funzionalità',
      explicacion:
        'È inclusa nel suo Windows, ma spenta. Si accende una sola volta e Windows le chiederà l’autorizzazione di amministratore.',
      hecho: 'La funzionalità è attivata.',
      noActivable:
        'Non è stato possibile confermare che la sua edizione di Windows includa Windows Sandbox, quindi non viene proposto di attivarlo da qui. Può attivarlo lei in «Funzionalità di Windows», selezionando «Sandbox di Windows».',
    },
    reiniciar: {
      titulo: 'Riavviare il computer',
      explicacion:
        'Windows completa l’installazione di Windows Sandbox al riavvio. Il computer non si riavvia mai da solo: decide lei quando.',
      hecho: 'Non serve riavviare.',
    },
    abrir: {
      titulo: 'Aprire Windows Sandbox',
      explicacion:
        'Scelga un Windows vuoto o con una sua cartella e lo apra. Alla chiusura, tutto ciò che è successo all’interno viene cancellato.',
      hecho: 'Windows Sandbox è pronto per essere aperto.',
    },
  },
  ohMyPosh: {
    titulo: 'Guida per personalizzare il terminale',
    politica: {
      titulo: 'Consentire a PowerShell di caricare il suo profilo',
      explicacion:
        'Il profilo è un file che PowerShell legge all’apertura; è lì che si attiva il tema. Windows è configurato per non leggerlo: va consentito una volta, solo per il suo utente.',
      hecho: 'PowerShell ora può caricare il suo profilo.',
      desconocido:
        'Non è stato possibile leggere questa impostazione. Prosegua con gli altri passaggi; se alla fine non vede il tema, torni qui.',
    },
    programa: {
      titulo: 'Installare Oh My Posh',
      explicacion:
        'È il programma che disegna la riga del terminale con colori e icone. Viene scaricato dalla sua pagina ufficiale e verificato prima dell’uso.',
    },
    fuente: {
      titulo: 'Installare un font con icone',
      explicacion:
        'Le icone del tema richiedono un font di tipo «Nerd Font». Senza, si vedono dei quadratini al posto delle icone.',
    },
    perfil: {
      titulo: 'Scegliere un tema e applicarlo',
      explicacion:
        'Scelga un tema e veda prima la modifica esatta che verrà scritta nel suo profilo. Viene salvata una copia nel caso voglia tornare indietro.',
      hecho: (tema: string) => `Tema applicato al suo profilo: ${tema}.`,
    },
    resultado: {
      titulo: 'Vedere il risultato',
      explicacion:
        'Apra un nuovo terminale per vedere il tema. Qui può anche regolare i colori e il carattere.',
      hecho: 'È tutto applicato: apra un nuovo terminale per vederlo.',
    },
  },
  contenedores: {
    titulo: 'Guida per iniziare con i container',
    abrirGuia: 'Guida all’installazione',
    cerrarGuia: 'Nascondi la guida',
    motor: {
      titulo: 'Scegliere il motore',
      explicacion:
        'Il motore è il programma che crea i container e li fa funzionare. Ne basta uno.',
      podmanTexto:
        'Gratuito e open source, anche nelle aziende. È leggero e non lascia un programma sempre in esecuzione.',
      dockerTexto:
        'Il più conosciuto, con una propria finestra di controllo. È gratuito per uso personale; le grandi aziende necessitano di una licenza a pagamento.',
      recomendado: 'Consigliato',
      yaInstalado: 'Già installato',
      recomendacionPodman: 'Se non ha Docker Desktop, le consigliamo Podman.',
      recomendacionDocker: 'Ha già Docker Desktop: la cosa più semplice è continuare con quello.',
      hecho: (motor: string) => `Motore scelto: ${motor}.`,
      elegir: (motor: string) => `Usa ${motor}`,
    },
    instalar: {
      titulo: (motor: string) => `Installare ${motor}`,
      tituloSinMotor: 'Installare il motore',
      explicacion:
        'Si installa con winget, il programma di installazione ufficiale di Windows, che verifica l’impronta SHA-256 del download prima di eseguirlo. Windows le chiederà l’autorizzazione di amministratore.',
      hecho: (motor: string) => `${motor} è installato.`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} è installato.`,
      accion: (motor: string) => `Installa ${motor}`,
      despues:
        'Al termine, prema «Ricontrolla». Se ancora non compare, chiuda WolfCore Dev e lo riapra.',
      paginaOficial: 'Apri la pagina ufficiale',
    },
    maquina: {
      titulo: 'Creare la prima macchina',
      tituloDocker: 'Avviare Docker Desktop',
      explicacion:
        'In Windows i container sono programmi Linux. Podman li fa funzionare dentro una «macchina»: un piccolo Linux che vive nel suo computer. Si crea una sola volta e scarica circa 1 GB.',
      explicacionDocker:
        'Apra Docker Desktop dal menu Start e attenda finché non indica di essere in esecuzione. La prima volta le chiederà di accettare le sue condizioni. Poi prema «Ricontrolla».',
      hecho: 'La macchina di Podman è accesa.',
      hechoDocker: 'Docker Desktop è in esecuzione.',
    },
    prueba: {
      titulo: 'Provare con un container',
      explicacion:
        'Viene scaricato un container di prova molto piccolo, che saluta e si elimina da solo. Se risponde, funziona tutto.',
      accion: 'Esegui il container di prova',
      repetir: 'Ripeti la prova',
      confirmarTitulo: 'Eseguire il container di prova?',
      confirmar: (imagen: string) =>
        `L’immagine ufficiale «${imagen}» verrà scaricata ed eseguita una volta. Il container si elimina da solo al termine; l’immagine resta sul suo computer e occupa pochissimo spazio.`,
      hecho: 'Il container di prova ha risposto: funziona tutto.',
      salida: 'Ecco cosa ha detto il container:',
      fallo:
        'Non è stato possibile eseguire il container di prova. Controlli la connessione a Internet e riprovi.',
      comando: 'Comando equivalente, se preferisce eseguirlo lei:',
    },
  },
};
