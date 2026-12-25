import type { TextosInstalaciones } from './es';

export const instalacionesIt: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada':
      'Il permesso di amministratore è stato annullato: non è stato installato nulla.',
    'ia.lmstudio_sin_cli':
      'Lo strumento lms di LM Studio non è stato trovato: apra LM Studio una volta e riprovi.',
    'ia.catalogo_sin_red':
      'Impossibile leggere il catalogo online: si continua a usare quello già presente nell’app.',
    'ia.catalogo_invalido':
      'La risposta del catalogo online non è valida o è troppo grande: è stata scartata e si continua a usare quello già presente nell’app.',
    'ia.lmstudio_descarga_fallo':
      'LM Studio non è riuscito a scaricare il modello (codice {codigo}).',
    'ia.explorador_nombre': 'Il nome del modello non è valido.',
    'ia.servidor_imagen':
      'Impossibile connettersi al server locale di immagini. Verifica che ComfyUI o Stable Diffusion WebUI sia in esecuzione e riprova.',
    'ia.respuesta_grande':
      "Il provider ha restituito un'immagine troppo grande. Prova una dimensione più piccola o un altro provider.",
    'ia.imagen_no_generada': 'Il provider non ha restituito alcuna immagine.',
    'ia.sin_modelo_imagen':
      'Questo provider non ha nessun modello che generi immagini: scegline un altro o installane uno che le supporti.',
    'ia.lmstudio_servidor_fallo': 'Impossibile avviare il server di LM Studio (codice {codigo}).',
    'ia.lmstudio_sin_app': 'LM Studio non è stato trovato su questo computer.',
  },
  ui: {
    winget: {
      instalar: 'Installa',
      actualizar: 'Aggiorna',
      seEjecutara: 'WolfCore Dev eseguirà esattamente questo comando:',
      confirmar: 'Sì, installa',
      ejecutando: (s: number) =>
        `Installazione… (${s} s). Può richiedere alcuni minuti: non chiuda WolfCore Dev.`,
      hecho: 'Installazione completata.',
      yaEstaba: 'Era già installato e aggiornato.',
      fallo: 'L’installazione non è andata a buon fine: controlli l’avviso con i dettagli.',
      verSalida: 'Mostra l’output del programma di installazione',
      sinWinget:
        'Questo computer non ha winget (Programma di installazione app): lo installi da Microsoft Store.',
      instalado: 'Installato',
      noInstalado: 'Non installato',
      paginaOficial: 'Pagina ufficiale',
    },
    progreso: {
      fases: {
        preparando: 'Preparazione…',
        descargando: 'Download in corso…',
        verificando: 'Verifica del download…',
        instalando: 'Installazione…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Avanzamento dell’installazione',
      aviso: 'Può richiedere alcuni minuti: non chiudere WolfCore Dev.',
      desinstalar: {
        fases: {
          deteniendo: 'Arresto in corso…',
          quitando: 'Rimozione dei file…',
          limpiando: 'Pulizia…',
        },
        etiqueta: 'Avanzamento della disinstallazione',
        aviso: 'Può richiedere un momento: non chiudere WolfCore Dev.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'La versione moderna di PowerShell. Windows include Windows PowerShell 5.1; diversi elementi di questa pagina (come CompletionPredictor) richiedono PowerShell 7.',
      instalada: (v: string) => `Installato: ${v}`,
      instaladaSinVersion: 'Installato',
      noInstalada: 'Non installato',
      ultima: (v: string) => `Ultima pubblicata: ${v}`,
      sinUltima: 'Impossibile verificare l’ultima versione (offline).',
      desactualizada: 'È disponibile una versione più recente',
      alDia: 'Aggiornato',
      instalar: 'Installa PowerShell 7',
      actualizar: 'Aggiorna PowerShell 7',
      viaWinget:
        'Si installa con winget, solo per il suo utente e senza permesso di amministratore. Verrà eseguito questo comando:',
      viaMsi:
        'Questo computer non ha winget: verrà usato il programma di installazione MSI ufficiale di PowerShell. Questi sono i passaggi:',
      pasoDescargar: 'Scaricare l’MSI ufficiale dalla release di github.com/PowerShell/PowerShell.',
      pasoHuella:
        'Verificarne lo SHA-256 con il file hashes.sha256 della stessa release. Senza impronta non si installa nulla.',
      pasoMsiexec:
        'Eseguire msiexec /package <MSI> /quiet /norestart con permesso di amministratore (Windows lo chiederà una volta).',
      hecho: 'Fatto. Apra un nuovo terminale per usare PowerShell 7.',
      hechoMsi: (v: string) => `PowerShell ${v} è installato. Apra un nuovo terminale per usarlo.`,
    },
    pasos: {
      titulo: 'Installa tutto ciò che manca',
      ayuda:
        'Controlli i comandi: alla conferma, WolfCore Dev li esegue uno dopo l’altro, senza permesso di amministratore, e mostra l’avanzamento di ciascuno.',
      boton: (n: number) => `Installa ciò che manca (${n})`,
      nada: 'Non manca nulla che si possa installare da qui.',
      confirmar: 'Sì, esegui i comandi',
      progreso: (i: number, n: number) => `Passo ${i} di ${n}`,
      estado: {
        pendiente: 'In attesa',
        enCurso: 'In corso…',
        ok: 'Fatto',
        fallo: 'Non riuscito',
      },
      terminado: (ok: number, n: number) => `Terminato: ${ok} di ${n} installati.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Questo computer non è ${sistema}: WolfCore Dev installa solo sul sistema in cui è aperto. Sul suo computer ${sistema}, usi i comandi della guida qui sopra.`,
      linuxSinWsl:
        'Per installare su Linux da questo computer serve una distribuzione WSL: la crei con lo strumento WSL.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio non è installato. Si installa con winget (ElementLabs.LMStudio), solo per il suo utente:',
      sinCli:
        'LM Studio è installato, ma non ha ancora creato il suo strumento lms. Aprilo da qui e WolfCore Dev lo verificherà da solo.',
      iniciar: 'Avvia server',
      iniciarAyuda:
        'Avvia il server di LM Studio solo su 127.0.0.1:1234 (non visibile da altri computer). Verrà eseguito:',
      iniciando: (s: number) => `Avvio del server… (${s} s)`,
      iniciado: 'Server di LM Studio avviato su 127.0.0.1:1234.',
      abrir: 'Apri LM Studio',
      abriendo: 'Apertura di LM Studio…',
      esperandoCli: (s: number) => `In attesa che LM Studio finisca di prepararsi… (${s} s)`,
      noAparecio:
        'LM Studio non ha ancora creato il suo strumento lms. Lascialo finire di caricare e premi «Controlla di nuovo».',
      abrirFallo: 'Impossibile aprire LM Studio.',
      listo: 'Fatto: lo strumento lms è ora disponibile.',
    },
    agentes: {
      grupoCli: 'Da console (CLI)',
      grupoCliAyuda:
        'Si usano da un terminale. I pacchetti npm si installano con il Node di WolfCore Dev; Antigravity CLI, con winget.',
      grupoGui: 'Con interfaccia (GUI)',
      grupoGuiAyuda:
        'Applicazioni desktop. Si installano con winget dal loro pacchetto ufficiale, con impronta verificata.',
      sinHermes:
        'Hermes Agent non ha un’app desktop in winget e il suo programma di installazione è uno script senza impronta pubblicata: WolfCore Dev non lo esegue. Segua la guida ufficiale.',
    },
    locales: {
      puerto: 'Porta',
      guardarPuerto: 'Salva porta',
      puertoGuardado: (p: number) => `Porta ${p} salvata: verrà usata al prossimo avvio.`,
      autoIniciar: 'Accendi all’avvio di WolfCore Dev',
      ayuda:
        'Sempre solo su 127.0.0.1 (non visibile da altri computer). La porta va da 1024 a 65535 e deve essere libera.',
    },
    omni: {
      instalar: 'Installa OmniRoute',
      instalarAyuda:
        'Si installa con il Node di WolfCore Dev nella sua cartella (il suo npm globale non viene toccato). Poi viene verificato da solo.',
      instalado: 'Verificato: OmniRoute è installato. Ora può avviarlo.',
    },
  },
};
