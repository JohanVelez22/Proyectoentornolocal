import type { TextosQ5b } from './es';

/** Ronda Q5b (it): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bIt: TextosQ5b = {
  agregar: {
    titulo: 'Aggiungi un servizio',
    descripcion:
      'Qui trova ciò che non ha ancora installato. Scelga una versione e prema Installa.',
    otraVersion: 'Un’altra versione o cambiare versione?',
    irVersiones: 'Vai a Versioni',
    todoInstalado: 'Ha già installato tutti i servizi disponibili.',
    paraQue: {
      nginx: 'Mostra i suoi siti nel browser. È il server web consigliato.',
      php: 'Esegue i progetti scritti in PHP, come Laravel o WordPress.',
      apache: 'Un altro server web; utile se il progetto usa file .htaccess.',
      mysql: 'Conserva i dati dei suoi progetti; il database più usato con PHP.',
      mariadb: 'Alternativa libera a MySQL; va bene per quasi gli stessi progetti.',
      postgresql: 'Database avanzato, molto usato con Laravel, Django e Node.',
      redis: 'Memoria veloce per cache, sessioni e code di lavoro.',
      mongodb: 'Database di documenti, per progetti che salvano dati in stile JSON.',
      mongosh: 'Terminale per interrogare e gestire MongoDB.',
      mailpit: 'Riceve le e-mail del progetto senza inviarle davvero. Consigliato.',
      smtp4dev: 'Casella di prova per le e-mail del progetto, con finestra propria.',
      inbucket: 'Casella di prova per le e-mail del progetto, dal browser.',
      papercut: 'Casella di prova per le e-mail del progetto, per Windows.',
      ollama: 'Esegue modelli di IA sul suo computer, senza internet né account.',
      meilisearch: 'Motore di ricerca veloce per il progetto (ad esempio con Laravel Scout).',
      cloudflared:
        'Dà al progetto un indirizzo pubblico temporaneo per mostrarlo ad altre persone.',
      ngrok: 'Lo stesso con il suo account ngrok: un indirizzo pubblico per provare o condividere.',
    },
  },
  pma: {
    abrir: 'Apri phpMyAdmin',
    encenderMotor: 'Avvii MySQL o MariaDB per aprire phpMyAdmin.',
    sinProyectos: 'Nessun progetto usa ancora un database MySQL o MariaDB.',
  },
  iaLocal: {
    cualUso: 'Quale uso?',
    cualUsoOllama:
      'Ollama è il più semplice: funziona in background ed è consigliato per iniziare.',
    cualUsoLmStudio: 'LM Studio è un’app con una finestra propria e modelli GGUF da Hugging Face.',
    motores: 'Motore IA locale',
    estados: { encendido: 'Acceso', apagado: 'Spento', noInstalado: 'Non installato' },
    irAOllama: 'Vai a IA › Locale › Ollama',
    irALmStudio: 'Vai a IA › Locale › LM Studio',
  },
};
