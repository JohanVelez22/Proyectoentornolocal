import type { TextosP10 } from './es';

/** P10 (nl). Misma forma que `es.ts`. */
export const p10Nl: TextosP10 = {
  dominio: {
    etiqueta: 'Domeinextensie',
    etiquetas: {
      reservado: 'aanbevolen, bestaat nooit op internet',
      loopback: 'opent altijd op deze computer',
      mdns: 'lokaal netwerk (kan traag zijn)',
      hsts: 'alleen HTTPS, verbergt het echte domein',
      publico: 'echt domein, verbergt de site op internet',
    },
    avisos: {
      loopback:
        'Browsers sturen .localhost altijd naar deze computer: het werkt ook als het hosts-bestand faalt.',
      mdns: 'Windows en macOS vragen .local eerst aan het netwerk (mDNS/Bonjour): de eerste keer laden kan enkele seconden duren of botsen met een ander apparaat met dezelfde naam. Is het traag, gebruik dan .test.',
      hsts: (dominio: string) =>
        `Browsers openen deze extensie alleen via HTTPS (HSTS-preloadlijst). Bovendien bestaat ze op internet: zolang de site bestaat, opent ${dominio} op deze computer uw lokale kopie.`,
      publico: (dominio: string) =>
        `Dit is een echt internetdomein: zolang deze site bestaat, opent ${dominio} op deze computer uw lokale kopie in plaats van de echte site. Gebruik het alleen als u dat wilt.`,
      https:
        'Voor HTTPS voegt WolfCore Dev precies dit domein (nooit de hele extensie) toe aan zijn certificeringsinstantie; Windows vraagt één keer om bevestiging.',
    },
    confirmarPublico: (dominio: string) =>
      `Ik begrijp dat ${dominio} de echte site op deze computer verbergt zolang het bestaat.`,
    ampliarTitulo: (dominio: string) => `HTTPS voor ${dominio} moet nog worden ingesteld`,
    ampliarTexto:
      'Om veiligheidsredenen ondertekent de certificeringsinstantie van WolfCore Dev alleen .test, .localhost en de domeinen die u één voor één goedkeurt. Intussen werkt de site via HTTP. Na het klikken wordt een nieuwe instantie met dit domein gemaakt, vraagt Windows om bevestiging, worden de certificaten opnieuw uitgegeven en wordt de vorige verwijderd.',
    ampliar: 'HTTPS voor dit domein instellen',
    caAmpliada: (dominio: string) => `HTTPS voor ${dominio} is klaar.`,
    problemas: {
      vacio: 'Typ een domein voor de site.',
      largo: 'Het domein is te lang (maximaal 253 tekens).',
      etiqueta:
        'Gebruik alleen letters, cijfers, koppeltekens en punten (zonder accenten of spaties); elk deel tussen punten 1 tot 63 tekens, zonder koppelteken aan het begin of einde.',
      sinSufijo: (dominio: string) => `De extensie ontbreekt, bijvoorbeeld ${dominio}.test.`,
      sufijoNumerico: 'De extensie mag niet alleen uit cijfers bestaan.',
      reservado: (dominio: string) =>
        `${dominio} wordt door de computer zelf gebruikt: kies een andere naam.`,
      confirmarPublico: (dominio: string) =>
        `${dominio} bestaat op internet: vink de bevestiging onder de extensie aan om het te gebruiken.`,
    },
    ajustes: {
      titulo: 'Extensie voor nieuwe sites',
      ayuda:
        'De extensie die wordt voorgesteld bij het maken of importeren van een project. Elke site kan bij het bewerken een andere gebruiken. Openbare extensies (.com, .dev…) kiest u alleen per site, met bevestiging.',
      guardado: (sufijo: string) => `Nieuwe sites gebruiken .${sufijo}.`,
    },
  },
};
