import type { TextosR18 } from './es';

export const r18It: TextosR18 = {
  sinInstalar: {
    ayuda:
      'Ciò che può aggiungere quando serve. «Installa l’ultima» la scarica qui e mostra l’avanzamento; «Scegli versione» porta all’elenco completo.',
    ultima: 'Installa l’ultima',
    elegir: 'Scegli versione',
    buscando: 'Ricerca dell’ultima versione…',
    hecha: (v: string): string => `Versione ${v} installata.`,
    sinHuella:
      'Nessuna versione recente ha un’impronta sicura: scelga Lei la versione nell’elenco.',
  },
  remoto: {
    texto:
      'Riceva avvisi e gestisca WolfCore Dev dal telefono. Qui vede a colpo d’occhio se ogni canale è connesso; la configurazione è nella schermata Controllo remoto.',
    telegram: 'Avvisi e comandi dalla Sua chat. Gratis.',
    whatsapp: 'Solo avvisi, con l’account Meta della Sua azienda.',
    waActivo: 'Invio avvisi attivo',
    waApagado: 'Configurato, avvisi disattivati',
    waSinConfigurar: 'Non configurato',
    abrirWhatsapp: 'Apri WhatsApp',
  },
  edicion: {
    comparar: 'Scelga un’edizione per confrontare ciò che include ciascuna.',
    incluyeHome: 'Cosa include Windows Home',
    teniaHome: 'Cosa aveva prima, con Windows Home',
    si: 'Incluso',
    parte: 'Solo in parte',
    no: 'Non incluso',
    home: {
      bitlocker: 'Solo la crittografia di base del dispositivo, e non su tutti i computer.',
      hyperv: 'Nessuna macchina virtuale integrata in Windows.',
      sandbox: 'Nessun Windows usa e getta per le prove.',
      remoto: 'Può accedere ad altri computer, ma nessuno può accedere a questo.',
    },
  },
  temas: {
    ultimo: 'Deve restare almeno un preferito',
    ayuda:
      'Contrassegni con la stella fino a 5 temi: compaiono nel pulsante del tema, accanto a «Segui il sistema».',
    conteo: (n: number, max: number): string => `Preferiti: ${n} di ${max}`,
  },
  aislado: {
    nombre: 'Macchine virtuali',
    descripcion: 'Programmi per provare qualcosa in un sistema separato, senza rischi per il Suo.',
    intro:
      'Windows Sandbox esiste solo su Windows. Su questo computer può fare lo stesso con una macchina virtuale: un sistema separato in cui provare programmi e poi eliminarlo.',
    recomendado: 'Consigliato',
    web: 'Sito ufficiale',
    comando: 'Per installarlo, incolli questo comando nel terminale:',
    programas: {
      cajas: 'L’opzione più semplice su Linux: scarica il sistema e crea la macchina per Lei.',
      virtManager: 'Gestore grafico di QEMU e KVM, con più controllo sulla macchina.',
      virtualbox: 'Gratuito; funziona allo stesso modo su Linux, macOS e Windows.',
      utm: 'Gratuito e semplice; usa QEMU e la virtualizzazione di Apple.',
      parallels: 'A pagamento; molto integrato con macOS.',
      vmware: 'Gratuito; richiede un account Broadcom per scaricarlo.',
    },
  },
};
