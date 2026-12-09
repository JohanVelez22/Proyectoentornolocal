import type { TextosQ5b } from './es';

/** Ronda Q5b (en): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bEn: TextosQ5b = {
  agregar: {
    titulo: 'Add a service',
    descripcion: 'Here is what you have not installed yet. Pick a version and press Install.',
    otraVersion: 'Another version or change the version?',
    irVersiones: 'Go to Versions',
    todoInstalado: 'You already have every available service installed.',
    paraQue: {
      nginx: 'Shows your sites in the browser. The recommended web server.',
      php: 'Runs projects written in PHP, such as Laravel or WordPress.',
      apache: 'Another web server; useful if your project uses .htaccess files.',
      mysql: 'Stores your projects’ data; the database most used with PHP.',
      mariadb: 'Free alternative to MySQL; works for almost the same projects.',
      postgresql: 'Advanced database, widely used with Laravel, Django and Node.',
      redis: 'Fast memory for cache, sessions and job queues.',
      mongodb: 'Document database, for projects that store JSON-like data.',
      mongosh: 'Terminal to query and manage MongoDB.',
      mailpit: 'Catches your project’s emails without really sending them. Recommended.',
      smtp4dev: 'Test inbox for your project’s emails, with its own window.',
      inbucket: 'Test inbox for your project’s emails, from the browser.',
      papercut: 'Test inbox for your project’s emails, for Windows.',
      ollama: 'Runs AI models on your computer, with no internet or account.',
      meilisearch: 'Fast search engine for your project (for example, with Laravel Scout).',
      cloudflared: 'Gives a project a temporary public address to show it to other people.',
      ngrok: 'The same with your ngrok account: a public address to test or share.',
    },
  },
  pma: {
    abrir: 'Open phpMyAdmin',
    encenderMotor: 'Turn on MySQL or MariaDB to open phpMyAdmin.',
    sinProyectos: 'No project uses a MySQL or MariaDB database yet.',
  },
  iaLocal: {
    cualUso: 'Which one should I use?',
    cualUsoOllama: 'Ollama is the simplest: it runs in the background and is recommended to start.',
    cualUsoLmStudio: 'LM Studio is an app with its own window and GGUF models from Hugging Face.',
    motores: 'Local AI engine',
    estados: { encendido: 'On', apagado: 'Off', noInstalado: 'Not installed' },
    irAOllama: 'Go to AI › Local › Ollama',
    irALmStudio: 'Go to AI › Local › LM Studio',
  },
};
