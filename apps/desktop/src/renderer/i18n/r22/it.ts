/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22It: TextosR22 = {
  auditoria: {
    titulo: 'Controllo di sicurezza',
    intro:
      'Controlla questo progetto locale in cerca di problemi di sicurezza noti. Legge soltanto: non esegue nulla né tocca il database, e non lascia mai questo computer.',
    avisoLegal:
      'Solo per i tuoi progetti, su questo computer. È un aiuto, non una garanzia: controlla ogni risultato.',
    elegir: 'Scegli un progetto',
    sinProyectos: 'Ancora nessun progetto.',
    opcionSondas: 'Prova anche il sito in esecuzione',
    opcionSondasAyuda:
      'Richiede pagine al sito locale (sola lettura) per individuare file sensibili in vista, intestazioni, cookie e come risponde a input con «<>» o virgolette. Il progetto deve essere avviato.',
    opcionCapturas: 'Salva uno screenshot come prova',
    opcionCapturasAyuda:
      'Salva un’immagine della home del sito per il report. Potrai eliminarla dopo.',
    auditar: 'Controlla',
    auditando: 'Controllo in corso…',
    cancelar: 'Annulla',
    faseCodigo: 'Controllo del codice…',
    faseSondas: 'Prova del sito…',
    faseCapturas: 'Salvataggio dello screenshot…',
    sinHallazgos: 'Nessun problema noto trovato.',
    sinHallazgosNota: 'Non è una garanzia di sicurezza: copre i problemi più comuni.',
    estadoSinProyecto: 'Impossibile leggere il progetto.',
    estadoNoAbre: 'Il sito non ha risposto; è stato controllato solo il codice.',
    archivosMirados: 'file controllati',
    conSondas: 'Il sito in esecuzione è stato provato.',
    donde: 'Dove',
    evidencia: 'Cosa si è visto',
    comoArreglar: 'Come correggere',
    casos: 'casi',
    caso: 'caso',
    copiarInforme: 'Copia il report',
    guardarInforme: 'Salva il report',
    informeCopiado: 'Report copiato.',
    evidenciaTitulo: 'Prova',
    personalizadosTitulo: 'Audit propri del progetto',
    arregloLabel: 'Come risolverlo',
    borrarCapturas: 'Elimina gli screenshot',
    capturasBorradas: 'Screenshot eliminati.',
    resumenTitulo: 'Risultato',
    ultima: 'Ultimo controllo',
    verInforme: 'Vedi il report',
    noLocalAviso:
      'Il sito viene controllato solo se è locale (localhost o un dominio .test/.localhost).',
    niveles: {
      critico: 'Critico',
      alto: 'Alto',
      medio: 'Medio',
      bajo: 'Basso',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'Iniezione SQL',
        texto:
          'Una query viene costruita incollando dati che arrivano da fuori. Qualcuno potrebbe leggere o cancellare il database. Usa query preparate con parametri (? o :nome); non incollare mai testo.',
      },
      inyeccion_comandos: {
        titulo: 'Iniezione di comandi',
        texto:
          'Qualcosa viene eseguito sul sistema con dati esterni. Potrebbero eseguire comandi sulla tua macchina. Evita di chiamare il sistema con dati utente; se inevitabile, valida ed esegui l’escape in modo rigoroso.',
      },
      secreto_en_codigo: {
        titulo: 'Segreto nel codice',
        texto:
          'C’è una chiave, un token o una password scritta nel codice. Chi vede il codice la ha. Spostala in un .env o nel caveau dei segreti e cambiala se è già trapelata.',
      },
      env_versionado: {
        titulo: '.env nel repository',
        texto:
          'Il .env non è in .gitignore: i suoi segreti potrebbero finire nel repository. Aggiungilo a .gitignore e cambia ogni chiave già inviata.',
      },
      depuracion_activa: {
        titulo: 'Debug attivo',
        texto:
          'Il debug mostra a tutti errori, percorsi e dati interni. Disattivalo in produzione (APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: 'Output senza escape (XSS)',
        texto:
          'Dati esterni vengono stampati nella pagina senza escape. Si potrebbero iniettare script. Esegui sempre l’escape dell’output (htmlspecialchars, template con auto-escape; evita v-html o innerHTML con dati utente).',
      },
      clave_insegura: {
        titulo: 'Chiave app non sicura',
        texto:
          'La chiave dell’applicazione è vuota o quella di esempio. Genera la tua chiave casuale (es. php artisan key:generate).',
      },
      credencial_debil: {
        titulo: 'Credenziale debole',
        texto:
          'C’è una password vuota o molto comune (root, admin…). Imposta una password forte e unica.',
      },
      cors_abierto: {
        titulo: 'CORS aperto a tutti',
        texto:
          'L’accesso è permesso da qualsiasi origine (Access-Control-Allow-Origin: *). Limitalo alle origini davvero necessarie.',
      },
      archivo_expuesto: {
        titulo: 'File sensibile in vista',
        texto:
          'Un file privato è scaricabile dal web (.env, .git, backup .sql…). Bloccalo sul server o toglilo dalla cartella pubblica.',
      },
      xss_reflejado: {
        titulo: 'XSS riflesso',
        texto:
          'Il sito ha restituito un marcatore «<>» senza escape: è vulnerabile a script iniettati dall’indirizzo. Esegui l’escape dell’output.',
      },
      sql_error: {
        titulo: 'Errore SQL esposto',
        texto:
          'Aggiungendo una virgoletta a un parametro, il sito ha restituito un errore del database: possibile iniezione SQL. Usa query preparate e non mostrare gli errori.',
      },
      sin_cabeceras: {
        titulo: 'Intestazioni di sicurezza mancanti',
        texto:
          'Il sito non invia le intestazioni che proteggono il browser (X-Content-Type-Options, X-Frame-Options o CSP, Referrer-Policy…). Aggiungile sul server.',
      },
      cookie_insegura: {
        titulo: 'Cookie non sicuro',
        texto:
          'Un cookie non ha HttpOnly, Secure o SameSite, quindi è più facile da rubare o abusare. Aggiungi questi attributi.',
      },
      listado_directorios: {
        titulo: 'Elenco cartelle aperto',
        texto:
          'Il server mostra il contenuto di una cartella (Index of /). Disattiva l’elenco delle directory.',
      },
      revela_version: {
        titulo: 'Versione del server in vista',
        texto:
          'Il server dichiara la versione esatta (Server, X-Powered-By), il che aiuta un attaccante. Nascondila.',
      },
    },
  },
};
