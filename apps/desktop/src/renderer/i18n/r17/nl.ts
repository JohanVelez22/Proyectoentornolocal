import type { TextosR17 } from './es';

export const r17Nl: TextosR17 = {
  zenpas: {
    ayuda:
      'Ik ben Zen-Pas, de assistent van WolfCore Dev. U kunt met mij over alles praten en mij iets vragen: ‘herinner me morgen om 17.00 uur aan het bellen van Ana’, ‘zet een timer op 10 minuten’, ‘noteer koffie kopen’. Ik zet het klaar en u bevestigt het met een knop.',
    nota: 'Zet herinneringen, wekkers, notities en services klaar; er gebeurt niets zonder uw bevestiging.',
    listo: 'Het staat klaar. Controleer en bevestig:',
    grupo: 'Door Zen-Pas voorgestelde actie',
    tipos: {
      recordatorio: 'Herinnering',
      evento: 'Agenda-afspraak',
      alarma: 'Wekker',
      temporizador: 'Timer',
      nota: 'Notitie',
      herramienta: 'Hulpmiddel openen',
      servicio: 'Service',
    },
    hacer: {
      recordatorio: 'Herinnering maken',
      evento: 'Afspraak maken',
      alarma: 'Wekker maken',
      temporizador: 'Timer starten',
      nota: 'Notitie bewaren',
      herramienta: 'Openen',
    },
    operaciones: {
      iniciar: 'Starten',
      detener: 'Stoppen',
      reiniciar: 'Herstarten',
    },
    repite: {
      diaria: 'Elke dag',
      semanal: 'Elke week',
      mensual: 'Elke maand',
    },
    proximaVez: 'Gaat één keer af, zodra het weer zo laat is',
    duracion: (minutos: number) => `${minutos} min`,
    haciendo: 'Een moment…',
    hecho: 'Klaar',
    estaEn: 'Te vinden in',
    ver: 'Bekijken',
    descartar: 'Negeren',
    descartada: 'Genegeerd: er is niets gedaan.',
    paso: 'Dat tijdstip is al voorbij. Vraag het opnieuw met een later tijdstip.',
    servicioAusente: 'Die service is niet geïnstalleerd.',
    instalar: 'Bekijken wat nog ontbreekt',
  },
  sandbox: {
    windowsTexto:
      'Wilt u het liever zelf inschakelen, open dan het venster Windows-onderdelen en vink deze optie aan:',
    guiaTitulo: 'Wat aan te vinken, stap voor stap',
    guiaMarque:
      'Zoek ‘Windows-sandbox’ (in het Engels ‘Windows Sandbox’) en vink het vakje aan. Meer is niet nodig.',
    guiaSiGris:
      'Is het vakje grijs, schakel dan eerst virtualisatie in via het BIOS of UEFI van de computer.',
  },
  ia: {
    configurarPasos: 'Stap voor stap instellen',
    ocultarPasos: 'Stappen verbergen',
    pasosOmni: 'OmniRoute instellen, stap voor stap',
    segunLmStudio: 'Volgens LM Studio.',
    estimadoNombre: 'Geschat op basis van de modelnaam.',
  },
  motores: {
    titulo: 'Container-engines',
    descripcion: {
      docker: 'De meest gebruikte, met de meeste documentatie. Docker Desktop bevat Compose al.',
      podman: 'Vrij en licht. Geen account en geen altijd draaiende service nodig.',
    },
    enUso: 'Deze gebruikt u nu',
    usar: (motor: string) => `${motor} gebruiken`,
    instalar: (motor: string) => `${motor} stap voor stap installeren`,
    ponerEnMarcha: 'In gebruik nemen',
  },
  inicio: {
    pasos: {
      servidor: 'Het programma dat uw pagina’s op deze computer toont.',
      stack: 'De taal en de database van uw projecten.',
      https: 'Het slotje in de browser, ook lokaal.',
      sitio: 'Een eigen pagina om te zien of alles werkt.',
    },
    siguiente: 'Volgende stap',
    pendiente: 'Nog te doen',
  },
  edicion: {
    titulo: 'Van Windows Home naar Windows Pro',
    actual: 'Uw huidige editie',
    paraCasa: 'Voor thuis',
    paraTrabajar: 'Om te werken en te programmeren',
    queGana: 'Wat Windows Pro toevoegt',
    yaTiene: 'Wat u met Windows Pro al kunt gebruiken',
    ventajas: {
      bitlocker: 'Versleutelt de schijf: bij diefstal zijn uw bestanden onleesbaar.',
      hyperv: 'Virtuele machines die bij Windows horen.',
      sandbox: 'Een wegwerp-Windows om programma’s zonder risico te proberen.',
      remoto: 'Vanaf een andere computer op deze werken.',
    },
    pasoCambiar: 'Editie wijzigen',
    pasoActivar: 'Windows Pro activeren',
  },
  telegramAgenda: 'Herinneringen, notities en wekkers: maken, wijzigen en verwijderen',
};
