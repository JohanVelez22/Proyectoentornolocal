import type { TextosExportarProyecto } from './es';

export const exportarProyectoIt: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido':
      'Scegliete nella finestra di dialogo dove salvare il file .wolfcore.',
    'portable.sin_carpeta': 'La cartella del progetto non esiste più.',
    'portable.clave_requerida':
      'È necessaria una password: il .env e il database cifrato si trasferiscono o si aprono solo con essa.',
    'portable.clave_incorrecta':
      'La password non è quella di questo file. Su questo computer non è stato modificato nulla.',
    'portable.no_existe': 'Il file non si trova più nella posizione scelta.',
    'portable.danado':
      'Il file non è un progetto WolfCore Dev valido oppure è danneggiato. Non è stato modificato nulla.',
    'portable.version_no_soportada':
      "Il file è stato creato con una versione più recente di WolfCore Dev (formato {version}). Aggiornate l'applicazione per importarlo.",
    'portable.demasiado_grande': 'Il progetto supera la dimensione massima consentita ({maximo}).',
    'portable.demasiados_archivos': 'Il progetto contiene troppi file (massimo {maximo}).',
    'portable.sin_confirmar': "Manca la conferma dell'importazione.",
    'portable.dominio_ocupado':
      'Il dominio {dominio} è già usato da un altro progetto: sceglietene un altro.',
    'portable.origen_invalido': 'Questo file non consente di recuperare i file in questo modo.',
    'portable.carpeta_invalida':
      'Questa cartella non è adatta: sceglietene un’altra che non sia di sistema, con un nome senza barre né punti finali.',
    'portable.carpeta_en_uso': 'Questa cartella appartiene già a un altro progetto.',
    'portable.carpeta_no_vacia':
      'La cartella di destinazione esiste già e non è vuota: scegliete un altro nome o un’altra cartella.',
    'portable.sin_puerto': 'Il progetto richiede una porta e il file non ne contiene una.',
    'portable.base_invalida': 'Il nome del database non è valido.',
    'portable.base_existe':
      'Esiste già un database chiamato {nombre}: inserite un altro nome per non sovrascriverlo.',
    'portable.en_curso': 'È già in corso un’esportazione o un’importazione di progetto.',
  },
  ui: {
    menu: 'Esporta progetto…',
    exportar: {
      titulo: (nombre: string) => `Esporta «${nombre}»`,
      intro:
        'Viene salvato un unico file .wolfcore per aprire questo progetto su un altro computer con WolfCore Dev.',
      siempre: 'Sempre incluso',
      siempreTexto:
        'Nome, dominio ed estensione; tipo e framework; versione di PHP e di Node ed estensioni di PHP; server web, cartella pubblica e opzioni del sito (HTTPS, sottodomini, Xdebug, php.ini personalizzato); motore e versione del database.',
      nunca:
        'Le chiavi di WolfCore Dev, i suoi token e le password dei suoi servizi non vengono mai inclusi.',
      opcional: 'Scegliete cos’altro includere',
      base: 'Dump del database',
      baseDetalle: (nombre: string, tamano: string) => `Database ${nombre} (${tamano}).`,
      baseApagada:
        'Il database non si trova su un server WolfCore Dev acceso: accendetelo per poterlo includere.',
      sinBase: 'Questo progetto non ha un database collegato.',
      archivos: 'File del progetto',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `${total} file (${tamano}). Ne restano esclusi ${fuera}: vendor, node_modules, cache, log e file con segreti.`,
      gitConRepositorio: 'Non c’è un remoto Git: la cartella .git viaggia insieme ai file.',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `La cartella .git non viaggia: vengono salvati l'indirizzo del remoto (${remoto}) e il branch (${rama}).`,
      env: 'File .env, cifrato con password',
      envAviso:
        'Il .env può contenere password e chiavi. Viaggia solo cifrato con la password inserita qui; chi riceve il file ne avrà bisogno.',
      envSinMarcar: {
        archivo: 'Se non selezionato, viene esportato il modello .env.example.',
        claves:
          'Se non selezionato, vengono esportati solo i nomi delle variabili, senza i valori.',
        ninguno: 'Questo progetto non ha un .env.',
      },
      clave: 'Password',
      claveOpcional: 'Password (facoltativa)',
      claveRepetir: 'Ripetete la password',
      claveAyuda:
        'Minimo 10 caratteri. Non viene salvata da nessuna parte: se viene dimenticata, i dati cifrati non potranno essere recuperati.',
      claveBase: 'Con la password, anche il dump del database viaggia cifrato.',
      claveCorta: 'La password deve contenere almeno 10 caratteri.',
      claveDistinta: 'Le due password non coincidono.',
      vista: 'Anteprima',
      calculando: 'Calcolo in corso…',
      tamano: (tamano: string) => `Dimensione approssimativa: ${tamano} non compressi.`,
      entra: {
        datos: 'Dati e configurazione del progetto',
        base: 'Dump del database',
        baseCifrada: 'Dump del database (cifrato)',
        archivos: (total: number) => `${total} file del progetto`,
        repositorio: 'Cartella .git',
        envCifrado: '.env cifrato',
        envEjemplo: 'Modello del .env, senza segreti',
      },
      exportarBoton: 'Esporta…',
      exportando: 'Esportazione in corso…',
      fases: {
        archivos: 'Raccolta dei file…',
        base: 'Dump del database in corso…',
        empaquetar: 'Creazione del file…',
      },
      hecho: (archivo: string, tamano: string) => `Progetto esportato in ${archivo} (${tamano}).`,
      avisos: {
        base_no_incluida: 'Il database non è stato incluso: non era disponibile.',
        base_fallo:
          'Non è stato possibile eseguire il dump del database; il file è stato creato senza.',
        env_no_incluido: 'Il .env non è stato incluso: il progetto non ne ha uno.',
      },
    },
    importar: {
      boton: 'Importa progetto WolfCore…',
      titulo: 'Importa un progetto WolfCore',
      soltar: 'Rilasciate qui il file .wolfcore per importarlo',
      pasos: {
        archivo: 'File',
        archivos: 'File',
        dominio: 'Dominio',
        requisitos: 'Requisiti',
        opciones: 'Opzioni',
        resumen: 'Riepilogo',
      },
      archivo: {
        texto:
          'Scegliete il file .wolfcore esportato su un altro computer. Viene controllato per intero prima di modificare qualsiasi cosa e nulla di ciò che contiene viene mai eseguito.',
        elegir: 'Scegli file…',
        cambiar: 'Scegli un altro file',
        ninguno: 'Nessun file scelto.',
        leyendo: 'Lettura e verifica del file in corso…',
        origen: (fecha: string, version: string) =>
          `Esportato il ${fecha} con WolfCore Dev ${version}.`,
        ignoradas: (n: number) =>
          `Verranno ignorate ${n} voci del file che non appartengono a un progetto.`,
        trae: 'Cosa contiene',
        proyecto: (nombre: string, tipo: string) => `Progetto ${nombre} (${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `Database ${nombre} (${motor})`,
        baseSinVolcado: 'senza dump',
        baseCifrada: 'dump cifrato',
        baseEnClaro: 'con dump',
        archivos: (total: number, tamano: string) => `${total} file (${tamano})`,
        sinArchivos: 'Non contiene i file del progetto.',
        remoto: (remoto: string) => `Remoto Git: ${remoto}`,
        env: {
          cifrado: '.env cifrato con password',
          ejemplo: 'Modello del .env, senza segreti',
          ninguno: 'Nessun .env',
        },
      },
      archivos: {
        titulo: 'Da dove provengono i file del progetto?',
        origenes: {
          paquete: 'Estrarli dal file',
          clonar: 'Clonarli dal remoto Git salvato',
          carpeta: 'Li ho già in una cartella di questo computer',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto} (branch ${rama})`,
        carpetaPadre: 'Cartella in cui verrà creato il progetto',
        carpetaExistente: 'Cartella del progetto',
        elegirCarpeta: 'Scegli cartella…',
        sinCarpeta: 'Nessuna cartella scelta.',
        nombre: 'Nome della nuova cartella',
        nombreInvalido:
          'Inserite un nome di cartella senza barre, senza due punti e senza punto finale.',
        destino: (ruta: string) => `Verrà creata ${ruta}.`,
        noSeToca: 'Nessun file già presente in quella cartella viene eliminato o sovrascritto.',
      },
      dominio: {
        titulo: 'Dominio su questo computer',
        nombre: 'Nome',
        ocupado: (original: string) =>
          `${original} è già usato da un altro progetto di questo computer: viene proposto un altro nome.`,
        resultado: (dominio: string) => `Il progetto si aprirà su ${dominio}.`,
        invalido: 'Inserite un nome composto da lettere, numeri o trattini.',
        faltaConfirmar: 'Selezionate la casella per confermare questa estensione.',
      },
      requisitos: {
        texto:
          'Questo è ciò di cui il progetto ha bisogno su questo computer. Potete installare subito ciò che manca oppure continuare e installarlo in seguito da Servizi.',
        seguirSin:
          'Manca ancora qualcosa da installare: il progetto verrà creato, ma non si aprirà finché non sarà installato.',
      },
      opciones: {
        titulo: 'Cosa fare durante l’importazione',
        base: 'Ripristina il database',
        baseNombre: 'Nome del database su questo computer',
        baseNoSePisa: 'Un database già esistente non viene mai sovrascritto.',
        baseNombreInvalido: 'Usate solo lettere, numeri, trattini e trattini bassi (massimo 64).',
        env: 'Usa il .env del file',
        envAjuste:
          'Il .env viene adattato a questo computer (indirizzo del sito, server e porta del database), con una copia preventiva se esisteva già.',
        envEjemplo: 'Senza il .env del file viene usato il modello e dovrete compilarne i valori.',
        clave: 'Password del file',
        claveAyuda:
          'Quella inserita durante l’esportazione. È necessaria per il .env e per il database cifrato.',
        composer: 'Esegui composer install',
        npm: 'Esegui npm install',
        sinScripts:
          'Per sicurezza vengono installate senza eseguire gli script del progetto. Esaminate il codice ed eseguiteli voi stessi se vi fidate.',
        confirmar:
          'Comprendo che il progetto verrà creato su questo computer con il contenuto del file.',
        importarBoton: 'Importa progetto',
        faltaClave: 'Inserite la password del file oppure deselezionate il .env e il database.',
        faltaConfirmar: 'Selezionate la casella di conferma.',
      },
      progreso: {
        titulo: 'Importazione del progetto in corso…',
        noCierre: 'Non chiudete WolfCore Dev finché non ha terminato.',
        fases: {
          validar: 'Verifica del file…',
          archivos: 'Preparazione dei file…',
          env: 'Preparazione del .env…',
          sitio: 'Creazione del sito…',
          base: 'Ripristino del database…',
          dependencias: 'Installazione delle dipendenze…',
        },
      },
      resumen: {
        listo: (dominio: string) => `Il progetto è stato importato su ${dominio}.`,
        parcial: 'L’importazione è terminata con alcuni punti da verificare.',
        sinSitio:
          'I file sono rimasti nella loro cartella, ma non è stato possibile creare il sito.',
        carpeta: (ruta: string) => `Cartella: ${ruta}`,
        copiaEnv: (ruta: string) => `Copia del .env precedente: ${ruta}`,
        hecho: 'Cosa è stato completato',
        falta: 'Cosa resta da fare',
        nadaPendiente: 'Non resta nulla in sospeso.',
        pasos: {
          archivos: 'File del progetto',
          env: 'File .env',
          sitio: 'Sito e dominio',
          base: 'Database',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: 'Completato', omitido: 'Non eseguito', fallo: 'Non riuscito' },
        motivos: {
          no_pedido: 'non richiesto',
          no_viene: 'il file non lo contiene',
          sin_servidor: 'non è installato alcun server di quel motore',
          base_existe: 'esisteva già un database con quel nome e non è stato toccato',
          sin_sitio: 'il sito non è stato creato',
          sin_env: 'il progetto non ha un .env',
          ya_habia_env: 'la cartella conteneva già un .env ed è stato conservato',
          sin_composer_json: 'non c’è composer.json',
          sin_package_json: 'non c’è package.json',
          error: 'si è verificato un errore',
        },
        pendientes: {
          confiar:
            'Il progetto proviene da un altro computer e non è attendibile: esaminate il suo codice e contrassegnatelo come attendibile per usare i suoi comandi e processi.',
          subdominios: 'I sottodomini non sono stati creati: aggiungeteli in Modifica progetto.',
          extensiones_php: (lista: string) =>
            `Attivate queste estensioni di PHP che il progetto usava: ${lista}.`,
          php_ini:
            'Alcune impostazioni di php.ini del file non sono state applicate per sicurezza: esaminatele in Modifica progetto.',
          xdebug: 'Xdebug è arrivato disattivato: attivatelo in Modifica progetto se vi serve.',
          apache: 'Il progetto usava Apache, che non è installato: è stato creato con Nginx.',
          env_revisar: 'Compilate i valori del .env: è stato creato a partire dal modello.',
          wp_config: 'Verificate i dati del database in wp-config.php.',
          dependencias: 'Installate le dipendenze del progetto (Composer o npm).',
          sin_scripts:
            'Le dipendenze sono state installate senza eseguire gli script: eseguiteli voi stessi se vi fidate del progetto.',
          usuario_bd:
            'Non è stato possibile creare l’utente dedicato del database: il .env conserva il precedente.',
          repositorio_sin_remoto:
            'Il repository Git è arrivato senza remoto né hook: configurate il remoto se vi serve.',
        },
        abrir: 'Apri il sito',
      },
      siguiente: 'Avanti',
      atras: 'Indietro',
    },
  },
};
