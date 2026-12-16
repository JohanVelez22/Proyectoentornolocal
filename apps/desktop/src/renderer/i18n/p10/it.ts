import type { TextosP10 } from './es';

/** P10 (it). Misma forma que `es.ts`. */
export const p10It: TextosP10 = {
  dominio: {
    etiqueta: 'Estensione del dominio',
    etiquetas: {
      reservado: 'consigliata, non esiste mai su Internet',
      loopback: 'si apre sempre su questo computer',
      mdns: 'rete locale (può essere lenta)',
      hsts: 'solo con HTTPS, copre il dominio reale',
      publico: 'dominio reale, copre il sito su Internet',
    },
    avisos: {
      loopback:
        'I browser inviano sempre .localhost a questo computer: funziona anche se il file hosts non va.',
      mdns: 'Windows e macOS chiedono prima .local alla rete (mDNS/Bonjour): il primo caricamento può richiedere qualche secondo o andare in conflitto con un altro dispositivo con lo stesso nome. Se è lento, usi .test.',
      hsts: (dominio: string) =>
        `I browser aprono questa estensione solo con HTTPS (elenco HSTS precaricato). Inoltre esiste su Internet: finché il sito esiste, ${dominio} aprirà la copia locale su questo computer.`,
      publico: (dominio: string) =>
        `È un dominio reale di Internet: finché questo sito esiste, ${dominio} aprirà la copia locale su questo computer e non il sito reale. Lo usi solo se è ciò che desidera.`,
      https:
        'Per HTTPS, WolfCore Dev aggiunge questo dominio preciso (mai l’intera estensione) alla sua autorità di certificazione; Windows le chiederà di confermare una volta.',
    },
    confirmarPublico: (dominio: string) =>
      `Capisco che ${dominio} coprirà il sito reale su questo computer finché esiste.`,
    ampliarTitulo: (dominio: string) => `Manca da preparare HTTPS per ${dominio}`,
    ampliarTexto:
      'Per sicurezza, l’autorità di certificazione di WolfCore Dev firma solo .test, .localhost e i domini che lei approva uno per uno. Nel frattempo il sito funziona in HTTP. Cliccando, viene creata una nuova autorità che include questo dominio, Windows le chiede di confermarla, i certificati vengono riemessi e quella precedente viene rimossa.',
    ampliar: 'Prepara HTTPS per questo dominio',
    caAmpliada: (dominio: string) => `HTTPS pronto per ${dominio}.`,
    problemas: {
      vacio: 'Scriva un dominio per il sito.',
      largo: 'Il dominio è troppo lungo (massimo 253 caratteri).',
      etiqueta:
        'Usi solo lettere, numeri, trattini e punti (senza accenti né spazi); ogni parte tra i punti da 1 a 63 caratteri, senza trattino all’inizio o alla fine.',
      sinSufijo: (dominio: string) => `Manca l’estensione, per esempio ${dominio}.test.`,
      sufijoNumerico: 'L’estensione non può essere composta solo da numeri.',
      reservado: (dominio: string) =>
        `${dominio} è usato dal computer stesso: scelga un altro nome.`,
      confirmarPublico: (dominio: string) =>
        `${dominio} esiste su Internet: spunti la conferma sotto l’estensione per usarlo.`,
    },
    ajustes: {
      titulo: 'Estensione dei nuovi siti',
      ayuda:
        'Quella proposta quando si crea o si importa un progetto. Ogni sito può usarne un’altra quando lo si modifica. Le estensioni pubbliche (.com, .dev…) si scelgono solo sito per sito, con conferma.',
      guardado: (sufijo: string) => `I nuovi siti useranno .${sufijo}.`,
    },
  },
  base: {
    titulo: 'Database',
    origen: (archivo: string) =>
      `Secondo il ${archivo} del progetto (la password non viene mostrata).`,
    servidor: (servidor: string, puerto: string) => `${servidor}, porta ${puerto}`,
    tamano: (tamano: string) => `Occupa ${tamano}`,
    estados: {
      existe: 'Esiste',
      noExiste: 'Non esiste',
      apagado: 'Server spento',
      externa: 'Su un altro computer',
      sinServidor: 'Nessun server',
    },
    explicaciones: {
      sinBase:
        'Questo progetto non usa un database: né il suo .env né un wp-config.php ne dichiarano uno.',
      noExiste: (base: string) =>
        `Il progetto punta al database ${base}, ma non esiste sul server. Lo crei perché il progetto possa connettersi.`,
      apagado:
        'Il server di questo database è spento: lo accenda per verificarlo e usare il progetto.',
      externa: (host: string) =>
        `Il database è su un altro computer (${host}): WolfCore Dev non lo gestisce.`,
      sinServidor: (motor: string) =>
        `Non c’è un server ${motor} di WolfCore Dev dove il progetto lo cerca. Lo installi in Servizi o controlli la porta nel .env.`,
    },
    acciones: {
      abrir: 'Apri nel gestore',
      respaldar: 'Esegui backup',
      encender: 'Accendi il server',
      crear: 'Crea il database',
      verEnBases: 'Vedi in Database',
    },
    creada: (base: string) => `Il database ${base} è stato creato.`,
    columnaProyecto: 'Progetto',
    sinProyecto: 'Nessun progetto',
    irAlProyecto: (proyecto: string) => `Vai al progetto ${proyecto}`,
    ayudaColumna: 'Progetto il cui .env o wp-config.php usa questo database.',
  },
};
