import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (nl). Misma forma que `es.ts`. */
export const p2Nl: TextosP2 = {
  motivos: {
    sinCambios: 'Er zijn geen wijzigingen om op te slaan.',
  },
  agentes: {
    quitarRegistro: 'Registratie verwijderen',
    estados: {
      huerfano:
        'WolfCore Dev staat nog in de configuratie van een eerdere installatie. Installeer het om het te gebruiken of verwijder de registratie.',
      instalable: 'Wordt geïnstalleerd met npm, met de Node van WolfCore Dev.',
      winget: 'Wordt geïnstalleerd met winget, het officiële installatieprogramma van Windows.',
      manual: 'Wordt handmatig geïnstalleerd: de handleiding legt uit hoe.',
      sinConectar: 'Verbind het zodat het de hulpmiddelen van WolfCore Dev gebruikt.',
      conectado: 'Verbonden: het gebruikt de hulpmiddelen van WolfCore Dev.',
    },
  },
  gestor: {
    compatibles:
      'SQL-databases openen in Adminer (MySQL, MariaDB en PostgreSQL). phpMyAdmin, onder Services, opent alleen MySQL en MariaDB.',
    sinGestor:
      'MongoDB opent niet in een webbeheerder: Adminer en phpMyAdmin werken alleen met SQL-databases. Gebruik mongosh of MongoDB Compass.',
    instalarAdminer: 'Adminer installeren',
    instalarPhp: 'PHP installeren',
    encenderPhp: 'PHP starten',
    encenderMotor: (m: string) => `${m} starten`,
    motivos: {
      faltaPhp:
        'Adminer draait op PHP: installeer een PHP-versie om de databases van hier te openen.',
      noInstalado:
        'Installeer Adminer om de databases van hier te openen: het is één bestand, zonder instellingen.',
      phpApagado: 'Adminer draait op PHP: start het om de databases te openen.',
    },
  },
  ftp: {
    redLocalSi: 'Aan: andere apparaten in uw netwerk kunnen verbinden zolang de FTP-server draait.',
    redLocalNo: 'Uit: alleen deze computer kan verbinden (127.0.0.1).',
    porProyecto: 'Elk project zet zijn toegang aan onder Projecten.',
  },
  carga: {
    cargando: 'Bezig met laden…',
    tarde: 'Dit duurt langer dan normaal. U kunt wachten of annuleren.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} in gebruik (${p}%)`,
  },
};
