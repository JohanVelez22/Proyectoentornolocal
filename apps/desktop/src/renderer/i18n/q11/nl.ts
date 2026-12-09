import type { TextosQ11 } from './es';

/** Ronda Q11 (nl): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11Nl: TextosQ11 = {
  hablar: {
    boton: 'Praten',
    abrir: 'Praten met je stem',
    parar: 'Stoppen',
    pararAyuda: 'Spraakgesprek beëindigen (Esc)',
    region: 'Spraakgesprek',
    estados: {
      escuchando: 'Luistert…',
      transcribiendo: 'Uitschrijven…',
      pensando: 'Denkt na…',
      hablando: 'Spreekt…',
    },
    pistas: {
      escuchando: 'Spreek wanneer u wilt; als u stil bent, wordt het verstuurd.',
      transcribiendo: 'Uw stem wordt omgezet in tekst.',
      pensando: 'Het antwoord wordt voorbereid. Spreek om te onderbreken.',
      hablando: 'Spreek om te onderbreken.',
    },
    manosLibres: 'Handsfree',
    manosLibresAyuda: 'Na het antwoord luistert het vanzelf weer.',
    nivel: 'Microfoonniveau',
    noEntendido: 'Dat heb ik niet verstaan. Herhaal het gerust.',
    detenido: {
      silencio: 'Een tijd lang was er niets te horen, dus er wordt niet meer geluisterd.',
      microfono:
        'De microfoon kon niet worden gebruikt. Controleer of hij is aangesloten en of Windows het toestaat.',
      pausa: 'Lees de melding op het scherm en klik opnieuw op Praten.',
      error: 'Het spraakgesprek is gestopt door een fout.',
    },
    sinTranscripcionTitulo: 'Spraak naar tekst ontbreekt',
    sinTranscripcionTexto:
      'Om met de assistent te praten, moet uw stem worden omgezet in tekst. Stel dit in bij AI › Stem; met een lokaal model werkt het zonder internet.',
    configurar: 'Spraak naar tekst instellen',
    vozSistema:
      'Het antwoord klinkt met de systeemstem. Kies voor een natuurlijkere stem een neurale stem bij AI › Stem.',
    soloTexto:
      'Deze computer heeft geen stem om voor te lezen: het antwoord verschijnt alleen op het scherm.',
    cerrar: 'Sluiten',
  },
  chat: {
    fueraDeNormas:
      'Deze vraag valt buiten de regels van de Chat. Vraag Zen-Pas om hulp met WolfCore Dev.',
    abrirZenPas: 'Zen-Pas openen',
    guardarArchivo: 'Opslaan als bestand',
    guardarArchivoAyuda: 'Deze code opslaan in een bestand op uw computer',
    archivoGuardado: 'Bestand opgeslagen.',
    pegarAyuda: 'Plak schermafbeeldingen met Ctrl+V of sleep bestanden naar het gesprek.',
  },
};
