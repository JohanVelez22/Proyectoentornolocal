import type { TextosR27 } from './es';

export const r27It: TextosR27 = {
  solucionar: {
    solucionar: 'Risolvi',
    todo: (n: number): string => `Risolvi tutto (${n})`,
    env: 'Apri le variabili (.env)',
    encargo: (x: string): string =>
      `Correggi questi problemi nel codice del progetto ${x}. Cambia solo il necessario e di' che cosa hai cambiato:`,
    encargoRecorrido: (x: string): string =>
      `Il percorso «${x}» non riesce sul sito. Correggi il codice del progetto perché funzioni:`,
    queHara: 'Apre «Modifica con IA» con i file esatti: vedrai ogni modifica prima di salvarla.',
    claveLocal:
      'Quel file contiene una chiave, quindi non viene inviato a internet. Scegli un modello di questo computer e premi Invia.',
    envNota:
      '.env viene aggiunto a .gitignore. Se .env era già nel repository, toglilo con «git rm --cached .env» e cambia le sue chiavi.',
    historial: 'Correzioni fatte da qui',
    historialNota: 'Ricontrolla per verificare che non compaiano più.',
    verCambios: 'Vedi modifiche',
    pendiente: (n: number): string => `${n} da decidere`,
    aplicado: 'Applicato',
    resuelto: 'Verificato: non compare più',
    sigue: 'Applicato, ma compare ancora',
    sinCambios: 'Nessuna modifica',
    volver: 'Ricontrolla',
    vieneDe: (x: string): string => `Correzione: ${x}`,
    enCurso: "C'è già una modifica in corso in questo progetto. Al termine, premi Invia.",
  },
  permiso: {
    titulo: 'WolfCore Dev ha bisogno del suo permesso',
    motivos: {
      hosts:
        'Scrivere i domini dei suoi progetti nel file hosts del computer, per aprirli con il loro nome.',
      cortafuegos:
        'Modificare regole del firewall che lasciavano entrare connessioni verso programmi di WolfCore Dev.',
      servicio: 'Arrestare un servizio di sistema.',
      proceso: 'Chiudere un processo protetto dal sistema.',
      memoria: 'Svuotare la memoria che il sistema tiene in attesa.',
      variables: 'Modificare le variabili d’ambiente di tutto il computer.',
      sistema: 'Installare o attivare un componente del sistema.',
      general: 'Eseguire una modifica al sistema che ha appena richiesto.',
    },
    windows:
      'Premendo «Consenti», Windows aprirà la sua finestra di sicurezza per confermare. Lì vedrà il nome «Windows PowerShell»: è lo strumento di Windows con cui WolfCore Dev esegue la modifica, senza aprire alcuna console. Prema «Sì».',
    unix: 'Premendo «Consenti», il sistema aprirà la propria finestra e chiederà la password. WolfCore Dev non la vede mai.',
    permitir: 'Consenti',
  },
  comprobado: { resuelto: 'Verificato: è risolto', sigue: 'Verificato: non è cambiato nulla' },
  editorIa: {
    ia: 'IA',
    mostrar: 'Mostra il pannello IA',
    ocultar: 'Nascondi il pannello IA',
    cambios: 'Modifiche dell’IA',
    abrir: 'Apri nell’editor',
    sinGuardar: (x: string): string =>
      `Ci sono modifiche non salvate in ${x}. L’IA legge ciò che è salvato: le salvi prima di chiedere qualcosa al riguardo.`,
    pista:
      'L’IA vede il file aperto. Selezioni alcune righe e prema Ctrl+L per chiedere solo di quelle.',
  },
  conexion: {
    mejoraClasica:
      'Si ingrandisce con il metodo classico (Lanczos): nitido e sul suo computer, senza inventare dettagli.',
    tipo: 'A cosa si connette?',
    ssh: 'Linux o VPS (SSH)',
    rdp: 'Windows (desktop)',
    buscar: 'Cerca server…',
    sinResultados: 'Nessun server corrisponde.',
    grupo: 'Gruppo (facoltativo)',
    grupoEjemplo: 'Clienti, Produzione…',
    guardarYRecordar: 'Salva questo server e ricorda la password (cifrata)',
    pantalla: 'Schermo',
    pantallas: {
      completa: 'Schermo intero',
      monitores: 'Tutti i monitor',
      ventana: (x: string): string => `Finestra da ${x}`,
    },
    administrar: 'Entra nella sessione di amministrazione del server',
    rdpAyuda:
      'Desktop remoto del suo sistema si apre nella propria finestra, con gli appunti condivisi. Sul server Desktop remoto deve essere attivato.',
    abierto: {
      puesta: 'Desktop remoto aperto: accede con il suo utente e la sua password.',
      sistema:
        'Desktop remoto aperto: Windows usa la password che aveva già salvato per questo server. Per cambiarla apra Gestione credenziali di Windows.',
      pedira: 'Desktop remoto aperto: scriva la password nella finestra che è apparsa.',
    },
    faltan: 'Scriva il server e l’utente.',
    archivos: {
      motivoSinCarpeta: 'Apri prima una cartella.',
      motivoSinNombre: 'Scrivi un nome.',
      motivoSinRuta: 'Scrivi l’indirizzo della risorsa.',
      boton: 'File',
      titulo: 'File del server',
      carpeta: 'Cartella del server',
      arriba: 'Cartella superiore',
      recargar: 'Rileggi',
      nueva: 'Nuova cartella',
      subir: 'Carica file',
      bajar: 'Scarica',
      renombrar: 'Rinomina',
      nombre: 'Nome',
      vacia: 'Questa cartella è vuota.',
      leyendo: 'Lettura della cartella…',
      recortada: (x: number): string => `Ci sono altri file: vengono mostrati i primi ${x}.`,
      subidos: (x: number): string => `File caricati: ${x}`,
      existe: (x: string): string => `«${x}» è già sul server. Sostituirlo?`,
      reemplazar: 'Sostituisci',
      omitir: 'Salta',
      borrarTitulo: (x: string): string => `Elimina «${x}» dal server`,
      borrarTexto:
        'Viene eliminato dal server e non si può annullare. Una cartella si elimina solo se è vuota.',
      dosPaneles: {
        paneles: 'Due pannelli',
        esteEquipo: 'Questo computer',
        servidor: 'Server',
        alServidor: 'Copia sul server',
        aqui: 'Copia qui',
        copiados: 'Copiati',
        elige: 'Scegli i file da copiare.',
        unidades: 'Unità',
        aPapelera: 'Va nel cestino; puoi ripristinarlo da lì.',
        recursoRed: 'Risorsa di rete',
        quitar: 'Rimuovi',
        conectar: 'Connetti con Windows',
        smbPista:
          'Digita l’indirizzo della risorsa; il sistema chiederà le credenziali. Non attivare SMB1.',
      },
    },
  },
  google: {
    agendaVacia: 'La tua agenda non ha ancora eventi propri da inviare.',
  },
};
