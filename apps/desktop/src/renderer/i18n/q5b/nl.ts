import type { TextosQ5b } from './es';

/** Ronda Q5b (nl): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bNl: TextosQ5b = {
  agregar: {
    titulo: 'Een service toevoegen',
    descripcion:
      'Hier staat wat u nog niet hebt geïnstalleerd. Kies een versie en klik op Installeren.',
    otraVersion: 'Een andere versie of de versie wijzigen?',
    irVersiones: 'Naar Versies',
    todoInstalado: 'U hebt al alle beschikbare services geïnstalleerd.',
    paraQue: {
      nginx: 'Toont uw sites in de browser. De aanbevolen webserver.',
      php: 'Voert projecten uit die in PHP zijn geschreven, zoals Laravel of WordPress.',
      apache: 'Nog een webserver; handig als uw project .htaccess-bestanden gebruikt.',
      mysql: 'Bewaart de gegevens van uw projecten; de meestgebruikte database met PHP.',
      mariadb: 'Vrij alternatief voor MySQL; geschikt voor bijna dezelfde projecten.',
      postgresql: 'Geavanceerde database, veel gebruikt met Laravel, Django en Node.',
      redis: 'Snel geheugen voor cache, sessies en taakwachtrijen.',
      mongodb: 'Documentdatabase voor projecten die JSON-achtige gegevens bewaren.',
      mongosh: 'Terminal om MongoDB te bevragen en te beheren.',
      mailpit: 'Vangt de e-mails van uw project op zonder ze echt te versturen. Aanbevolen.',
      smtp4dev: 'Testpostvak voor de e-mails van uw project, met een eigen venster.',
      inbucket: 'Testpostvak voor de e-mails van uw project, in de browser.',
      papercut: 'Testpostvak voor de e-mails van uw project, voor Windows.',
      ollama: 'Draait AI-modellen op uw computer, zonder internet of account.',
      meilisearch: 'Snelle zoekmachine voor uw project (bijvoorbeeld met Laravel Scout).',
      cloudflared: 'Geeft een project een tijdelijk openbaar adres om het aan anderen te tonen.',
      ngrok: 'Hetzelfde met uw ngrok-account: een openbaar adres om te testen of te delen.',
    },
  },
  pma: {
    abrir: 'phpMyAdmin openen',
    encenderMotor: 'Zet MySQL of MariaDB aan om phpMyAdmin te openen.',
    sinProyectos: 'Nog geen enkel project gebruikt een MySQL- of MariaDB-database.',
  },
  iaLocal: {
    cualUso: 'Welke gebruik ik?',
    cualUsoOllama:
      'Ollama is het eenvoudigst: het draait op de achtergrond en wordt aanbevolen om te beginnen.',
    cualUsoLmStudio:
      'LM Studio is een app met een eigen venster en GGUF-modellen van Hugging Face.',
    motores: 'Lokale AI-engine',
    estados: { encendido: 'Aan', apagado: 'Uit', noInstalado: 'Niet geïnstalleerd' },
    irAOllama: 'Naar AI › Lokaal › Ollama',
    irALmStudio: 'Naar AI › Lokaal › LM Studio',
  },
};
