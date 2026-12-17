import type { TextosR17 } from './es';

export const r17En: TextosR17 = {
  zenpas: {
    ayuda:
      'I’m Zen-Pas, the WolfCore Dev assistant. You can talk to me about anything and ask me for things: “remind me to call Ana tomorrow at 5”, “set a timer for 10 minutes”, “note buy coffee”. I prepare it and you confirm it with a button.',
    nota: 'Prepares reminders, alarms, notes and services; nothing happens until you confirm it.',
    listo: 'It is ready. Check it and confirm:',
    grupo: 'Action suggested by Zen-Pas',
    tipos: {
      recordatorio: 'Reminder',
      evento: 'Calendar event',
      alarma: 'Alarm',
      temporizador: 'Timer',
      nota: 'Note',
      herramienta: 'Open tool',
      servicio: 'Service',
    },
    hacer: {
      recordatorio: 'Create reminder',
      evento: 'Create event',
      alarma: 'Create alarm',
      temporizador: 'Start timer',
      nota: 'Save note',
      herramienta: 'Open',
    },
    operaciones: {
      iniciar: 'Start',
      detener: 'Stop',
      reiniciar: 'Restart',
    },
    repite: {
      diaria: 'Every day',
      semanal: 'Every week',
      mensual: 'Every month',
    },
    proximaVez: 'Rings once, the next time it is that hour',
    duracion: (minutos: number) => `${minutos} min`,
    haciendo: 'One moment…',
    hecho: 'Done',
    estaEn: 'It is in',
    ver: 'View',
    descartar: 'Dismiss',
    descartada: 'Dismissed: nothing was done.',
    paso: 'That time has already passed. Ask me again with a future time.',
    servicioAusente: 'That service is not installed.',
    instalar: 'See what is left to install',
  },
  sandbox: {
    windowsTexto:
      'If you would rather turn it on yourself, open the Windows Features window and tick this option:',
    guiaTitulo: 'What to tick, step by step',
    guiaMarque: 'Find “Windows Sandbox” and tick its box. You do not need to tick anything else.',
    guiaSiGris:
      'If the box is greyed out, virtualization still has to be turned on in the computer’s BIOS or UEFI.',
  },
  ia: {
    configurarPasos: 'Set up step by step',
    ocultarPasos: 'Hide the steps',
    pasosOmni: 'Set up OmniRoute, step by step',
    segunLmStudio: 'According to LM Studio.',
    estimadoNombre: 'Estimated from the model name.',
  },
  motores: {
    titulo: 'Container engines',
    descripcion: {
      docker: 'The most widely used, with the most documentation. Docker Desktop includes Compose.',
      podman: 'Free and lightweight. It needs neither an account nor a service that is always on.',
    },
    enUso: 'The one you are using',
    usar: (motor: string) => `Use ${motor}`,
    instalar: (motor: string) => `Install ${motor} step by step`,
    ponerEnMarcha: 'Start it up',
  },
  inicio: {
    pasos: {
      servidor: 'The program that shows your pages on this computer.',
      stack: 'The language and the database your projects use.',
      https: 'The browser padlock, on your own computer too.',
      sitio: 'A page of your own to check that everything works.',
    },
    siguiente: 'Next step',
    pendiente: 'Pending',
  },
  edicion: {
    titulo: 'From Windows Home to Windows Pro',
    actual: 'The one you have now',
    paraCasa: 'For use at home',
    paraTrabajar: 'For work and programming',
    queGana: 'What Windows Pro adds',
    yaTiene: 'What you can already use with Windows Pro',
    ventajas: {
      bitlocker: 'Encrypts the disk: if the computer is stolen, your files cannot be read.',
      hyperv: 'Virtual machines included in Windows.',
      sandbox: 'A disposable Windows to try programs safely.',
      remoto: 'Use this computer from another one.',
    },
    pasoCambiar: 'Change the edition',
    pasoActivar: 'Activate Windows Pro',
  },
  telegramAgenda: 'Reminders, notes and alarms: create, change and delete',
};
