import type { TextosP11c } from './es';
import { p12It } from '../p12/it';

/** Refuerzos de seguridad (it). Misma forma que `es.ts`. */
export const p11cIt: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      'Il repository contiene sottomoduli, che portano una propria configurazione e possono eseguire programmi su questo computer. Questa operazione non viene eseguita in un progetto non attendibile: se ne conoscete l’origine, usate «Considera attendibile questo progetto».',
    'bd.respaldo_peligroso':
      'Il backup contiene istruzioni di cui un backup non ha bisogno e che possono leggere o scrivere file o eseguire programmi su questo computer ({motivo}). Non è stato ripristinato nulla.',
    'git.config_no_confiable': p12It.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'La cartella contiene un carattere ({caracter}) che i server web non accettano in un percorso. Usi una cartella senza $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Il programma «{nombre}» non è stato trovato nel PATH. Lo installi o scriva il percorso completo nel comando.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'Viaggia l’intera cronologia git: tutto ciò che è stato registrato, anche ciò che è stato eliminato in seguito. Verificate che nei vecchi commit non ci siano chiavi prima di condividere il file.',
      avisoPlantillaEnv:
        '{archivos} viaggia così com’è, senza cifratura: verificate che contenga solo valori di esempio e nessuna chiave reale.',
    },
    confianza: {
      gitApagado:
        'Progetto non attendibile: gli hook e i filtri git di questo repository sono disattivati.',
      remotoApagado:
        'Progetto non attendibile: WolfCore Dev non consulta il remoto di propria iniziativa, quindi qui non compaiono novità.',
      confiar: 'Considera attendibile questo progetto',
      titulo: 'Considerare attendibile questo progetto?',
      texto:
        'Se lo considerate attendibile, git eseguirà gli hook e i filtri definiti da questo repository e WolfCore Dev potrà consultare il remoto ed eseguire la ricetta. Fatelo solo se conoscete l’origine del codice.',
      hecho: 'Progetto contrassegnato come attendibile.',
    },
    correo: {
      reintentar: 'Riprova',
      reanudado: 'Avvisi via e-mail ripresi: il prossimo avviso verrà inviato.',
    },
    respaldo: {
      incompleta: 'Incompleta',
      tituloNube: 'Il backup è stato salvato, ma è incompleto',
      tituloCopia: 'L’ultima copia è incompleta',
      intro:
        'Non è entrato tutto ciò che era stato richiesto. Le copie complete precedenti non sono state eliminate.',
      mas: 'E altri {n}.',
      instanciaNoIncluida:
        'I database di {instancia} non sono stati inclusi: l’istanza è spenta o non risponde.',
    },
    mcp: {
      sinPreguntar: 'Consenti senza chiedere',
      sinPreguntarAyuda:
        'Se disattivato, WolfCore Dev chiede conferma ogni volta che un assistente vuole fermare un servizio, chiudere un tunnel, scaricare modifiche git o creare un evento nella tua agenda. Se era già attivo, ora vale anche per creare eventi. Attivalo solo se ti fidi degli assistenti collegati. Eliminare, ripristinare, pubblicare ed eseguire ricette chiedono sempre conferma.',
      avisoAgenda:
        'Gli assistenti collegati possono leggere la tua agenda, anche gli eventi presi da Google Calendar. Collega solo assistenti di cui ti fidi.',
      campoServicio: 'Servizio',
      notaModo:
        'Per impostazione predefinita ogni assistente si collega tramite «wolf mcp»: il suo file contiene solo il comando che lo avvia, senza token, e la connessione resta valida anche se WolfCore Dev si riavvia. Uno collegato via HTTP funziona solo se aperto da WolfCore Dev (IA › Agenti).',
      antiguo: 'Collegato via HTTP: smette di funzionare a ogni riavvio di WolfCore Dev.',
      cambiarPuente: 'Passa a wolf mcp',
      conectarHttp: 'Collega via HTTP',
      copiarAyudaPuente:
        'Copia il comando che registra il server in Claude Code tramite «wolf mcp»: non contiene token e resta valido anche se WolfCore Dev si riavvia. Include l’alternativa HTTP: il suo comando vale in PowerShell e bash; in cmd usate il blocco JSON.',
      tokenCambiaPuente:
        'Il token cambia a ogni avvio del server. Gli assistenti collegati tramite «wolf mcp» non ne risentono; uno collegato via HTTP smette di connettersi: cambiatelo in Collega assistenti.',
      reconectar: 'Ricollega assistenti',
      regenerado: 'Token rigenerato. Riapra i suoi agenti da WolfCore Dev.',
    },
  },
};
