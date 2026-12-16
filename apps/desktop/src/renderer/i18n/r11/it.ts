import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (it). Misma forma que `es.ts`. */
export const r11It: TextosR11 = {
  pdf: {
    pistaEditar: 'Doppio clic, Invio o un clic se è già selezionato per modificare il testo',
    editarTexto: 'Modifica testo',
    editarTextoAyuda: 'Scrivere nel testo o nella nota selezionati (anche con doppio clic o Invio)',
    cambiadoTitulo: "Il PDF è cambiato fuori dall'editor",
    cambiadoTexto: (nombre: string) =>
      `Un altro programma ha modificato, spostato o eliminato ${nombre} da quando lo ha aperto qui. Non è stato ancora salvato nulla: se lo sostituisce ora, quella modifica andrà persa.`,
    cambiadoOpciones:
      'La scelta più sicura è salvare il lavoro come copia. «Ricarica» riprende ciò che si trova ora sul disco e scarta ciò che ha modificato qui. «Sostituisci comunque» salva prima una copia di ciò che si trova ora sul disco.',
    cambiadoCopia: 'Salva come copia…',
    cambiadoRecargar: 'Ricarica',
    cambiadoReemplazar: 'Sostituisci comunque',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'Cavo', otro: 'Altra rete' },
    recomendada: 'consigliata',
    sinSalida: 'senza accesso a Internet',
    elegir:
      'Questo computer è collegato a più reti. Scelga quella in cui si trova anche il telefono.',
    consejo:
      'Il telefono deve essere sulla stessa rete Wi-Fi di questo computer (non con i dati mobili né sulla rete ospiti). Gli indirizzi di una VPN non vengono proposti: il telefono non può raggiungerli.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `${hechas} categorie su ${total} controllate`,
    encontrado: (x: string) => `Trovato finora: ${x}`,
    detenerYVer: 'Interrompi e mostra quanto trovato',
    incompleto:
      'Ricerca incompleta: viene mostrato quanto trovato finora. «Altre opzioni di pulizia» controlla tutto.',
  },
  sandbox: {
    intro:
      'Windows Sandbox è un Windows usa e getta all’interno del suo computer: provi un programma di installazione, uno script o un file dubbio e, alla chiusura, tutto ciò che è accaduto al suo interno viene eliminato.',
    comprobar: 'Ricontrolla',
    comprobando: 'Verifica di Windows Sandbox in corso…',
    estados: {
      disponible: 'Pronto all’uso',
      'no-activada': 'Non attivato',
      'reinicio-pendiente': 'Riavvio necessario',
      'virtualizacion-apagada': 'Virtualizzazione disattivata',
      'edicion-home': 'Non incluso in Windows Home',
      'no-windows': 'Solo su Windows',
    },
    motivos: {
      'no-windows': 'Windows Sandbox esiste solo su Windows.',
      'edicion-home':
        'Windows Sandbox è disponibile solo in Windows Pro, Enterprise ed Education. Il suo computer ha Windows Home, quindi qui non è possibile attivarlo.',
      'no-activada':
        'Windows Sandbox è incluso nel suo Windows, ma la funzionalità non è attivata. Può attivarla da Strumenti › Windows Sandbox.',
      'reinicio-pendiente':
        'Windows Sandbox è già attivato: per poterlo usare occorre riavviare il computer.',
      'virtualizacion-apagada':
        'La virtualizzazione del processore è disattivata nel BIOS/UEFI e Windows Sandbox ne ha bisogno.',
    },
    irActivar: 'Attiva in Strumenti',
    homeTitulo: 'Windows Home non include Windows Sandbox',
    homeTexto:
      'Microsoft lo include solo in Windows Pro, Enterprise ed Education. Su Home non c’è nulla da attivare: per usarlo dovrebbe passare a Windows Pro.',
    verHomeAPro: 'Vedi «Da Home a Pro»',
    activarTitulo: 'Attiva Windows Sandbox',
    activarIntro:
      'Il suo Windows lo include, ma è disattivato. WolfCore Dev lo attiva con DISM, lo strumento ufficiale di Windows: Windows chiederà una volta l’autorizzazione di amministratore e poi sarà necessario riavviare.',
    activar: 'Attiva Windows Sandbox',
    activando: 'Attivazione della funzionalità in corso (può richiedere alcuni minuti)…',
    dlgTitulo: 'Attivare Windows Sandbox?',
    dlgOrden: 'Verrà eseguito, con autorizzazione di amministratore:',
    dlgEfecto:
      'Attiva solo la funzionalità «Windows Sandbox»; non cambia nient’altro. Per usarla occorre riavviare il computer e il riavvio non è mai automatico.',
    dlgEntiendo: 'Capisco che Windows chiederà l’autorizzazione di amministratore',
    dlgBoton: 'Attiva',
    resActivado: 'Windows Sandbox è stato attivato. Riavvii il computer per iniziare a usarlo.',
    resCancelado:
      'L’autorizzazione di amministratore è stata annullata. Non è stato modificato nulla.',
    resTiempo:
      'Nessuna risposta in tempo alla richiesta di autorizzazione di amministratore. Non è stato modificato nulla.',
    resFallo:
      'Windows non è riuscito ad attivare la funzionalità. I passaggi qui sotto indicano cosa è successo.',
    reinicioTitulo: 'Riavvia il computer',
    reinicioTexto:
      'Windows completa l’installazione di Windows Sandbox al riavvio. Salvi prima il suo lavoro; poi torni qui: verrà rilevato automaticamente.',
    reiniciarAhora: 'Riavvia ora…',
    masTarde: 'Riavvia più tardi',
    recordatorio: 'Dopo il riavvio, torni a questo strumento: Windows Sandbox sarà pronto.',
    programado: 'Il computer si riavvierà tra un minuto.',
    horaReinicio: 'Ora del riavvio:',
    cancelarReinicio: 'Annulla riavvio',
    reinicioCancelado: 'Riavvio annullato.',
    dlgReinicioTitulo: 'Riavviare il computer ora?',
    dlgReinicioTexto:
      'Il computer si riavvierà tra 60 secondi. Salvi il suo lavoro; può annullare il riavvio da qui prima che avvenga.',
    dlgReinicioBoton: 'Riavvia tra 60 secondi',
    virtTexto:
      'Attivi la virtualizzazione nel BIOS/UEFI del computer (di solito si chiama Intel VT-x, AMD-V o SVM) e ricontrolli.',
    usarTitulo: 'Cosa desidera aprire?',
    vacio: 'Un Windows vuoto',
    vacioAyuda: 'Senza alcuna sua cartella: per scaricare e provare qualcosa da zero.',
    conCarpeta: 'Con una sua cartella',
    conCarpetaAyuda:
      'La cartella è visibile all’interno del Sandbox; per impostazione predefinita, in sola lettura.',
    elegirCarpeta: 'Scegli cartella…',
    cambiarCarpeta: 'Cambia…',
    escritura: 'Consenti al Sandbox di modificare la cartella',
    avisoEscritura:
      'Con la scrittura, ciò che esegue all’interno può modificare o eliminare i file di quella cartella sul suo computer. La lasci in sola lettura, a meno che non le serva.',
    dondeEsta: 'All’interno, la cartella compare sul Desktop con il nome «Carpeta».',
    abrir: 'Apri Windows Sandbox',
    faltaCarpeta: 'Scelga prima la cartella.',
    confirmarVacio: 'Verrà aperto un Windows usa e getta senza alcuna sua cartella.',
    confirmarCarpeta: (carpeta: string) =>
      `Verrà aperto un Windows usa e getta con la cartella «${carpeta}» in sola lettura.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `Verrà aperto un Windows usa e getta con la cartella «${carpeta}» CON SCRITTURA: ciò che esegue all’interno potrà modificarla.`,
  },
  chat: {
    irAlFinal: 'Vai alla fine',
    irAlFinalNuevos: (n: number) =>
      n === 1 ? 'Vai alla fine: 1 nuovo messaggio' : `Vai alla fine: ${n} nuovi messaggi`,
  },
};
