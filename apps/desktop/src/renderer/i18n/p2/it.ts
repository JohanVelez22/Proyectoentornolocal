import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (it). Misma forma que `es.ts`. */
export const p2It: TextosP2 = {
  motivos: {
    sinCambios: 'Non ci sono modifiche da salvare.',
  },
  agentes: {
    quitarRegistro: 'Rimuovi registrazione',
    estados: {
      huerfano:
        "WolfCore Dev è ancora registrato nella sua configurazione da un'installazione precedente. Installalo per usarlo o rimuovi la registrazione.",
      instalable: 'Si installa con npm, con il Node di WolfCore Dev.',
      winget: "Si installa con winget, l'installer ufficiale di Windows.",
      manual: 'Si installa a mano: la guida spiega come.',
      sinConectar: 'Collegalo perché usi gli strumenti di WolfCore Dev.',
      conectado: 'Collegato: usa gli strumenti di WolfCore Dev.',
    },
  },
  gestor: {
    compatibles:
      'I database SQL si aprono con Adminer (MySQL, MariaDB e PostgreSQL). phpMyAdmin, in Servizi, apre solo MySQL e MariaDB.',
    sinGestor:
      'MongoDB non si apre con un gestore web: Adminer e phpMyAdmin gestiscono solo database SQL. Usa mongosh o MongoDB Compass.',
    instalarAdminer: 'Installa Adminer',
    instalarPhp: 'Installa PHP',
    encenderPhp: 'Avvia PHP',
    encenderMotor: (m: string) => `Avvia ${m}`,
    motivos: {
      faltaPhp:
        'Adminer funziona con PHP: installa una versione di PHP per aprire i database da qui.',
      noInstalado:
        'Per aprire i database da qui, installa Adminer: è un solo file e non serve configurare nulla.',
      phpApagado: 'Adminer funziona con PHP: avvialo per aprire i database.',
    },
  },
  ftp: {
    redLocalSi:
      'Attivo: gli altri dispositivi della rete possono collegarsi finché il server FTP è acceso.',
    redLocalNo: 'Disattivato: solo questo computer può collegarsi (127.0.0.1).',
    porProyecto: 'Ogni progetto attiva il suo accesso in Progetti.',
  },
  carga: {
    cargando: 'Caricamento…',
    tarde: 'Ci sta mettendo più del solito. Puoi attendere o annullare.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} occupati (${p}%)`,
  },
};
