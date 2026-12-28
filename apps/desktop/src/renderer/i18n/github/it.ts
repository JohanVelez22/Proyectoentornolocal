/** Textos del repositorio y de GitHub (P5) en italiano; misma forma que es.ts. */
const plural = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`;

export const githubIt = {
  codigos: {
    'git.destino_invalido':
      'Il repository remoto è cambiato dopo la verifica: verifichi di nuovo prima di scaricare le modifiche.',
    'git.sin_seguir_pisados':
      'Ci sono file non tracciati che l’aggiornamento sovrascriverebbe: li sposti o li elimini prima di scaricare le modifiche. Non è stato toccato nulla.',
    'git.subir_fallo': 'Invio non riuscito: {detalle}',
    'agente.ruta': 'Questo percorso non è valido nel progetto: {ruta}',
    'agente.secreto': '«{ruta}» contiene chiavi: l’IA non lo legge né lo modifica.',
    'agente.grande': '«{ruta}» è troppo grande per modificarlo con l’IA.',
    'agente.binario': '«{ruta}» non è un file di testo UTF-8 e resta com’è.',
    'agente.no_existe': '«{ruta}» non è stato trovato nel progetto.',
    'agente.no_se_pudo_escribir':
      'Impossibile scrivere «{ruta}». Controlli che non sia aperto in un altro programma e di avere i permessi.',
    'agente.sesion_no_existe': 'Quella conversazione non esiste più. Ne inizi una nuova.',
    'agente.cambio_fuera':
      '«{ruta}» è cambiato altrove e nulla è stato sovrascritto. Chieda di nuovo la modifica.',
    'agente.peticion_vacia': 'Scriva che cosa vuole cambiare.',
    'agente.ocupado': 'In questo progetto è già in corso una modifica. Attenda la fine o la fermi.',
    'agente.proyecto_grande':
      'Il progetto è troppo grande da copiare. Usi un modello di IA invece dell’abbonamento.',
    'agente.asistente_cuota':
      '{agente} dice che l’uso dell’abbonamento è esaurito. Attenda il rinnovo o ne scelga un altro.',
    'agente.asistente_sesion':
      '{agente} richiede l’accesso. Lo apra una volta in IA › Agenti, acceda e torni qui.',
    'agente.asistente_fallo':
      '{agente} non è riuscito a finire. Controlli che si apra bene in IA › Agenti e riprovi.',
    'git.ruta_sin_cambios': 'Questo file non ha più modifiche: aggiorni l’elenco.',
    'git.deshacer_sin_confirmar': 'Confermi prima di annullare le modifiche.',
    'git.deshacer_sin_commits':
      'Non c’è ancora nessun commit a cui tornare: salvi prima un commit.',
    'git.deshacer_fallo': 'Impossibile annullare le modifiche: {detalle}',
    'git.nada_que_recuperar': 'Non c’è nulla di annullato da recuperare.',
    'git.recuperar_fallo': 'Impossibile recuperare l’annullato (la copia resta salvata): {detalle}',
    'github.repo_invalido':
      'Scriva il repository come proprietario/nome o incolli il suo indirizzo di github.com.',
    'github.limite':
      "GitHub chiede di attendere un po' prima di continuare. Riprovi tra qualche minuto.",
    'github.repo_no_encontrado':
      'GitHub non trova quel repository: controlli il nome o se il suo account può vederlo.',
    'github.sin_permiso': 'GitHub non consente al suo account di farlo in questo repository.',
    'github.sin_respuesta':
      'GitHub non ha risposto. Controlli la connessione a internet e riprovi.',
    'github.demasiados_repos': 'Segue già {maximo} repository, il massimo: ne tolga prima uno.',
    'github.respuesta_invalida':
      'Scriva la risposta prima di pubblicarla (fino a 20.000 caratteri).',
    'github.confirmar_respuesta': 'Confermi di voler pubblicare la risposta su GitHub.',
    'github.gh_no_instalado': 'GitHub CLI (gh) non è installato: lo installi prima.',
    'github.sesion_en_curso': 'È già in corso un accesso a GitHub.',
    'github.sesion_fallo': 'Non è stato possibile completare l’accesso a GitHub. Riprovi.',
    'github.sesion_caducada':
      'Il codice è scaduto prima di essere autorizzato. Ne richieda uno nuovo.',
    'github.sin_sesion': 'Acceda prima a GitHub.',
    'github.cerrar_sesion_fallo': 'Non è stato possibile uscire da GitHub.',
    'github.url_no_permitida': 'Vengono aperti solo indirizzi di https://github.com.',
    'github.hilo_invalido': 'La notifica di GitHub non è valida.',
    'github.marcar_fallo': 'Non è stato possibile segnare come letto su GitHub.',
    'github.nombre_invalido':
      'Il nome del repository può contenere solo lettere, numeri, «.», «-» e «_».',
    'github.ya_tiene_remoto': 'Il progetto ha già un repository remoto: non occorre pubblicarlo.',
    'github.dentro_de_otro_repo':
      'La cartella si trova dentro un altro repository git: lo pubblichi dalla cartella principale.',
    'github.remoto_no_vacio':
      'Il repository {nombre} esiste già e non è vuoto: non è stato caricato nulla. Scelga un altro nome.',
    'github.publicar_bloqueado':
      'Sono stati trovati {cantidad} file o dati sensibili: non è stato caricato nulla.',
    'github.demasiados_archivos':
      'Ci sono più di {maximo} file: controlli il .gitignore (mancano node_modules o vendor?).',
    'github.sin_archivos': 'Scelga almeno un file da caricare.',
    'github.archivo_no_permitido':
      'Uno dei file scelti non può più essere caricato: verifichi di nuovo.',
    'github.sin_identidad':
      'Git non sa chi firma i commit: configuri nome ed e-mail in git (user.name e user.email).',
    'github.confirmar_publico':
      'Confermi che chiunque potrà vedere il codice prima di pubblicarlo in modo aperto.',
    'github.publicar_fallo':
      'Non è stato possibile pubblicare su GitHub. Controlli la connessione e riprovi; non è stato forzato nulla.',
    'github.publicar_en_curso': 'È già in corso una pubblicazione.',
  },
  tipoAviso: 'Attività di GitHub (PR, commenti, issue e revisioni)',
  ui: {
    conexion: {
      iniciarSesion: 'Accedi a GitHub',
      cerrarSesion: 'Esci',
      conectadoComo: (usuario: string) => `Connesso come @${usuario}`,
      preparando: 'Preparazione dell’accesso…',
      codigoTitulo: 'Inserisca questo codice su GitHub',
      copiarYAbrir: 'Copia il codice e apri GitHub',
      codigoCopiado: 'Codice copiato. Lo incolli nella pagina di GitHub.',
      codigoAyuda:
        'Si aprirà github.com/login/device. Acceda come preferisce (password, Google, passkey o verifica in due passaggi) e incolli il codice. Questa finestra si aggiornerà da sola.',
      vence: (hora: string) => `Il codice scade alle ${hora}.`,
      esperando: 'In attesa della sua autorizzazione su GitHub…',
      permisos: (lista: string) =>
        `Permessi richiesti da GitHub CLI: ${lista}. Il token resta nell’archivio delle credenziali del sistema; WolfCore Dev non lo vede mai.`,
      cancelado: 'Accesso annullato.',
      conectado: (usuario: string) => `Fatto: connesso come @${usuario}.`,
      cerrarTitulo: 'Uscire da GitHub?',
      cerrarTexto:
        'GitHub CLI dimenticherà la sua sessione su questo computer. Potrà accedere di nuovo quando vuole.',
      sesionCerrada: 'Sessione di GitHub chiusa.',
      alternativaToken:
        'Se preferisce non usare GitHub CLI, può salvare un token (viene conservato cifrato).',
    },
    repositorio: {
      boton: 'Vedi repository',
      titulo: (nombre: string) => `Repository di ${nombre}`,
      pestanaGrafo: 'Branch e cronologia',
      pestanaCambios: 'Modifiche',
      actualizar: 'Aggiorna',
      cargando: 'Lettura del repository…',
      sinCommits: 'In questo repository non ci sono ancora commit.',
      truncado: (n: number) => `Vengono mostrati gli ultimi ${n} commit.`,
      diagrama: 'Diagramma dei branch',
      leyenda: {
        head: 'HEAD (dove si trova)',
        local: 'Branch locale',
        remota: 'Branch remoto',
        etiqueta: 'Tag',
        fusion: 'Merge',
      },
      ramasTitulo: 'Branch locali',
      sigueA: (upstream: string) => `segue ${upstream}`,
      sinUpstream: 'nessun branch remoto',
      porSubir: (n: number) => plural(n, 'commit da inviare', 'commit da inviare'),
      porTraer: (n: number) => plural(n, 'commit da scaricare', 'commit da scaricare'),
      desaparecida: 'il branch remoto non esiste più',
      actual: 'attuale',
      ramasRemotasTitulo: 'Rami solo sul remoto',
      soloRemota: 'solo sul remoto',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'Nessuna modifica: tutto è salvato.',
      zonas: {
        conflicto: 'In conflitto',
        preparado: 'Pronti per il commit',
        sinPreparar: 'Non preparati',
        sinSeguir: 'Non tracciati (nuovi)',
      },
      estados: {
        A: 'aggiunto',
        M: 'modificato',
        D: 'eliminato',
        R: 'rinominato',
        C: 'copiato',
        T: 'tipo modificato',
        '?': 'nuovo',
        U: 'in conflitto',
      },
      cambiosTruncados: (n: number) => `Vengono mostrati i primi ${n} file.`,
      elegirArchivo: 'Scelga un file per vederne le modifiche.',
      binario: 'File binario: non può essere mostrato.',
      sensible: 'File con credenziali: il contenuto non viene mostrato per sicurezza.',
      diffTruncado: 'La modifica è molto lunga: viene mostrato solo l’inizio.',
      renombradoDesde: (origen: string) => `prima: ${origen}`,
    },
    actualizar: {
      titulo: 'Aggiorna dal repository',
      comprobando: 'Verifica del repository remoto…',
      alDia: (upstream: string) => `Già aggiornato: non ci sono nuove modifiche in ${upstream}.`,
      avance: (n: number, upstream: string) =>
        `${n === 1 ? 'C’è' : 'Ci sono'} ${plural(n, 'nuovo commit', 'nuovi commit')} in ${upstream}. Verranno scaricati con un avanzamento rapido (fast-forward), senza toccare i suoi file.`,
      yMas: (n: number) => `e altri ${n}`,
      divergida: (adelante: number, atras: number) =>
        `Il suo branch e quello remoto hanno commit diversi (${adelante} suoi e ${atras} remoti). Non si può avanzare senza fare un merge: lo risolva con git. Non è stato toccato nulla.`,
      cambiosLocales: (n: number) =>
        `Ha ${plural(n, 'file', 'file')} con modifiche non salvate. Le salvi (commit) o le scarti prima di scaricare le modifiche. Non è stato toccato nulla.`,
      sinUpstream:
        'Questo branch non segue alcun branch remoto: non c’è nulla da cui scaricare modifiche.',
      sinRama: 'Il repository è su un commit isolato (senza branch): non c’è nulla da scaricare.',
      traer: (n: number) => `Scarica ${plural(n, 'commit', 'commit')}`,
      nota: 'Non si forza mai nulla: si avanza solo se non ci sono conflitti.',
    },
    publicar: {
      sugerencia: 'Questo progetto non è ancora su GitHub.',
      boton: 'Pubblica su GitHub',
      titulo: 'Pubblica su GitHub',
      intro:
        'Crei un repository su GitHub con questo progetto. Prima di caricare qualsiasi cosa, si verifica che non ci siano password, chiavi o altri dati sensibili.',
      conectarPrimero: 'Per pubblicare, colleghi prima il suo account GitHub.',
      nombre: 'Nome del repository',
      nombreAyuda: 'Lettere, numeri, «.», «-» e «_».',
      visibilidad: 'Visibilità',
      privado: 'Privato (consigliato)',
      privadoAyuda: 'Solo lei e le persone che inviterà potranno vederlo.',
      publico: 'Pubblico',
      publicoAyuda: 'Chiunque su internet potrà vedere il codice.',
      publicoTitulo: 'Pubblicare il codice in modo aperto?',
      publicoTexto:
        'Chiunque su internet potrà vedere, scaricare e copiare tutto il codice che caricherà. Controlli che non ci siano dati privati. Vuole davvero renderlo pubblico?',
      publicoSi: 'Sì, rendilo pubblico',
      publicoNo: 'Mantieni privato',
      revisando: 'Verifica del progetto…',
      revisar: 'Verifica di nuovo',
      archivosTitulo: 'File che verranno caricati',
      elegidos: (n: number, total: number) => `${n} di ${total} selezionati`,
      elegirTodo: 'Seleziona tutto',
      quitarTodo: 'Deseleziona tutto',
      conHistorial:
        'Il progetto ha già una cronologia: i suoi commit verranno caricati così come sono. Per rimuovere un file dalla cronologia, lo faccia con git prima di pubblicare.',
      hallazgosTitulo: 'Sono stati trovati dati sensibili: non è possibile pubblicare',
      hallazgosTexto: 'Deselezioni questi file (o li elimini dal progetto) e verifichi di nuovo:',
      hallazgosHistorial:
        'Questi file erano nella cronologia di git: anche se non ci sono più, verrebbero caricati. Li rimuova dalla cronologia prima di pubblicare.',
      omitidosTitulo: 'Lasciati deselezionati per sicurezza',
      omitidosTexto:
        'Questi file sembrano contenere dati sensibili e non verranno caricati. Ne controlli il contenuto prima di selezionarli.',
      motivos: {
        archivo_sensible: 'file con credenziali o chiavi',
        clave_privada: 'chiave privata',
        token: 'possibile token o chiave',
        volcado_sql: 'dump di database',
        respaldo: 'copia di sicurezza',
        historial: 'era nella cronologia di git',
      },
      detectores: {
        privada: 'chiave privata',
        github: 'token di GitHub',
        aws: 'chiave AWS',
        slack: 'token di Slack',
        stripe: 'chiave di Stripe',
        anthropic: 'chiave di Anthropic',
        openai: 'chiave di OpenAI',
        google: 'chiave di Google',
        gitlab: 'token di GitLab',
        npm: 'token di npm',
        huggingface: 'token di Hugging Face',
        telegram: 'token di Telegram',
        asignacion: 'valore segreto',
        url: 'utente e password in un indirizzo',
      } as Record<string, string>,
      linea: (n: number) => `riga ${n}`,
      gitignoreTitulo: '.gitignore proposto',
      gitignoreAyuda:
        'Il progetto non ha un .gitignore. Questo è quello proposto e può modificarlo. I segreti, le chiavi, le dipendenze (node_modules, vendor) e le copie di sicurezza restano sempre esclusi.',
      bloqueos: {
        tiene_remoto: 'Questo progetto ha già un repository remoto.',
        dentro_de_otro_repo:
          'La cartella si trova dentro un altro repository git: lo pubblichi dalla cartella principale.',
        cambios_locales: 'Ci sono modifiche non salvate: faccia un commit prima di pubblicare.',
        demasiados: (maximo: number) =>
          `Ci sono più di ${maximo} file: controlli il .gitignore (mancano node_modules o vendor?).`,
      },
      siguiente: 'Avanti',
      volver: 'Indietro',
      confirmarTitulo: 'Conferma la pubblicazione',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `Repository: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) =>
        `${plural(n, 'file verrà caricato', 'file verranno caricati')}:`,
      resumenPush: (rama: string) =>
        `Verrà eseguito un push normale del branch ${rama}. Non si forza mai nulla.`,
      visibilidades: { privado: 'privato', publico: 'pubblico' },
      publicarAhora: 'Pubblica ora',
      pasos: {
        revisar: 'Verifica dei file…',
        preparar: 'Preparazione del primo commit…',
        crear: 'Creazione del repository su GitHub…',
        subir: 'Caricamento dei file…',
      },
      hecho: 'Pubblicato su GitHub',
      hechoTexto: (url: string) => `Il progetto è ora su ${url}.`,
      abrir: 'Apri su GitHub',
    },
    avisos: {
      titulo: 'Avvisi di GitHub',
      texto:
        'Mostra nel Centro avvisi le novità dei suoi pull request, commenti, issue e revisioni. Sola lettura: interroga GitHub ogni pochi minuti con la sua sessione di GitHub CLI. Disattivato per impostazione predefinita.',
      activar: 'Ricevi avvisi di GitHub',
      ultima: (hora: string) => `Ultima verifica: ${hora}.`,
      cada: (n: number) => `Verifica ogni ${plural(n, 'minuto', 'minuti')}.`,
      sinSesion: 'Acceda a GitHub (Progetti › Aggiungi progetto › GitHub) per ricevere gli avvisi.',
      fallo: 'Non è stato possibile interrogare GitHub; si riproverà più tardi.',
      abrir: 'Apri su GitHub',
      marcarLeido: 'Segna come letto su GitHub',
      marcado: 'Segnato come letto su GitHub.',
    },
  },
};
