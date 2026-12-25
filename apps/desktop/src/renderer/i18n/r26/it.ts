/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26It: TextosR26 = {
  recorridos: {
    noMientrasCorre: 'Non puoi eliminare mentre un percorso è in esecuzione.',
    paraguas: {
      titulo: 'Controlla progetto',
      funcionamiento: 'Funzionamento',
      seguridad: 'Sicurezza',
    },
    titulo: 'Percorsi',
    intro:
      'Test che percorrono il tuo sito locale come farebbe una persona: ogni passo lascia uno screenshot e, se qualcosa fallisce, ti diciamo a quale passo e come risolverlo.',
    aviso:
      'Vengono eseguiti solo contro il sito locale del progetto. Le credenziali di prova vengono salvate cifrate a parte, mai all’interno del file del percorso.',
    sinRecorridos: 'Questo progetto non ha ancora percorsi.',
    sinRecorridosNota:
      'Creane uno o descrivilo all’IA. Vengono salvati come file .md leggibili dentro .wolfcore/recorridos, per versionarli insieme al tuo progetto.',
    paso: 'passo',
    pasos: 'passi',
    noSePudoLeer: 'Impossibile leggere questo percorso',
    correr: 'Esegui',
    correrTodos: 'Esegui tutti',
    nuevo: 'Nuovo percorso',
    generarIa: 'Genera con l’IA',
    probarIa: 'Prova con l’IA',
    ia: {
      describe: 'Descriva in linguaggio naturale il percorso che vuole testare',
      marcador:
        "Per esempio: vai a /login, scrivi l'email e la password, premi «Accedi» e verifica che compaia «Pannello».",
      generar: 'Genera percorso',
      generado: 'Percorso generato. Controllalo e provalo.',
      errorGenerar:
        'Non è stato possibile generare un percorso. Provi a descriverlo in modo più dettagliato.',
      probar: 'Prova ora',
      probado: 'Percorso provato e salvato. Controllalo.',
      errorProbar: 'Impossibile completare la prova. Prova a descriverla in modo più dettagliato.',
      avisoNubePaginas:
        'Il contenuto delle tue pagine locali verrà inviato a {proveedor}. Continuare?',
    },
    informeAgente: 'Fatto da «Prova con IA»',
    credenciales: {
      titulo: 'Credenziali di prova del progetto',
      descripcion:
        'Perché «Prova con IA» possa accedere. Salvate cifrate sul tuo dispositivo; l’IA le referenzia solo per nome e non vede mai il valore.',
      campo: 'Nome (es. utente, password)',
      valor: 'Valore',
      vacias: 'Ancora nessuna credenziale di prova.',
    },
    detener: 'Ferma',
    borrar: 'Elimina',
    confirmarBorrar:
      'Eliminare il percorso «{nombre}»? Verranno eliminate anche le sue credenziali di prova.',
    corriendo: 'Riproduzione di «{nombre}»…',
    pasoActual: 'Passo {n}',
    exito: 'Tutti i passi sono stati superati.',
    falloEn: 'Fallito al passo {n}.',
    rechazado: 'Impossibile eseguire: {motivo}',
    comoArreglar: 'Come risolverlo',
    descripcionPaso: {
      ir: 'Vai a {ruta}',
      pulsar: 'Clicca su «{objetivo}»',
      escribir: 'Scrivi in «{campo}»',
      escribirSecreto: 'Scrivi una credenziale di prova in «{campo}»',
      verTexto: 'Verifica che compaia «{texto}»',
      verEstado: 'Verifica il codice di risposta {codigo}',
      esperar: 'Attendi {ms} ms',
    },
    evidenciaTitulo: 'Screenshot',
    borrarCapturas: 'Elimina screenshot',
    capturasBorradas: 'Screenshot eliminati.',
    copiarInforme: 'Copia report',
    informeCopiado: 'Report copiato.',
    nombreNuevo: 'Nuovo percorso',
    nuevoCreado: 'Percorso creato. Modificalo in .wolfcore/recorridos per aggiungere passi.',
    iaProximamente: 'L’aiuto con l’IA per i percorsi arriva in questa stessa versione.',
  },
};
