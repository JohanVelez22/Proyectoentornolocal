import type { TextosR18 } from './es';

export const r18Nl: TextosR18 = {
  sinInstalar: {
    ayuda:
      'Wat u kunt toevoegen wanneer u het nodig hebt. ‘Nieuwste installeren’ downloadt het hier en toont de voortgang; ‘Versie kiezen’ brengt u naar de volledige lijst.',
    ultima: 'Nieuwste installeren',
    elegir: 'Versie kiezen',
    buscando: 'Nieuwste versie zoeken…',
    hecha: (v: string): string => `Versie ${v} geïnstalleerd.`,
    sinHuella:
      'Geen enkele recente versie heeft een veilige controlesom: kies zelf de versie in de lijst.',
  },
  remoto: {
    texto:
      'Ontvang meldingen en bedien WolfCore Dev vanaf uw telefoon. Hier ziet u in één oogopslag of elk kanaal verbonden is; de instellingen staan op het scherm Bediening op afstand.',
    telegram: 'Meldingen en opdrachten vanuit uw chat. Gratis.',
    whatsapp: 'Alleen meldingen, met het Meta-account van uw bedrijf.',
    waActivo: 'Meldingen worden verzonden',
    waApagado: 'Ingesteld, meldingen uit',
    waSinConfigurar: 'Niet ingesteld',
    abrirWhatsapp: 'WhatsApp openen',
  },
  edicion: {
    comparar: 'Kies een editie om te vergelijken wat elke editie bevat.',
    incluyeHome: 'Wat Windows Home bevat',
    teniaHome: 'Wat u eerder had met Windows Home',
    si: 'Inbegrepen',
    parte: 'Slechts deels',
    no: 'Niet inbegrepen',
    home: {
      bitlocker: 'Alleen de basisversleuteling van het apparaat, en niet op elke computer.',
      hyperv: 'Geen ingebouwde virtuele machines van Windows.',
      sandbox: 'Geen wegwerp-Windows om te testen.',
      remoto: 'U kunt verbinding maken met andere computers, maar niemand met deze.',
    },
  },
  temas: {
    ultimo: 'Er moet minstens één favoriet overblijven',
    ayuda:
      'Markeer maximaal 5 thema’s met de ster: ze verschijnen in de themaknop, naast ‘Systeem volgen’.',
    conteo: (n: number, max: number): string => `Favorieten: ${n} van ${max}`,
  },
  aislado: {
    nombre: 'Virtuele machines',
    descripcion:
      'Programma’s om iets te proberen in een apart systeem, zonder risico voor dat van u.',
    intro:
      'Windows Sandbox bestaat alleen in Windows. Op deze computer kunt u hetzelfde doen met een virtuele machine: een apart systeem om programma’s te proberen en daarna te verwijderen.',
    recomendado: 'Aanbevolen',
    web: 'Officiële site',
    comando: 'Plak deze opdracht in de terminal om het te installeren:',
    programas: {
      cajas: 'De eenvoudigste optie op Linux: downloadt het systeem en maakt de machine voor u.',
      virtManager: 'Grafisch beheer voor QEMU en KVM, met meer controle over de machine.',
      virtualbox: 'Gratis; werkt hetzelfde op Linux, macOS en Windows.',
      utm: 'Gratis en eenvoudig; gebruikt QEMU en de virtualisatie van Apple.',
      parallels: 'Betaald; sterk geïntegreerd met macOS.',
      vmware: 'Gratis; vereist een Broadcom-account om te downloaden.',
    },
  },
};
