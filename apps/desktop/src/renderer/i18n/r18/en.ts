import type { TextosR18 } from './es';

export const r18En: TextosR18 = {
  sinInstalar: {
    ayuda:
      'What you can add when you need it. “Install latest” downloads it right here and shows the progress; “Choose version” takes you to the full list.',
    ultima: 'Install latest',
    elegir: 'Choose version',
    buscando: 'Looking for the latest version…',
    hecha: (v: string): string => `Version ${v} installed.`,
    sinHuella:
      'No recent version has a strong checksum: please choose the version from the list yourself.',
  },
  remoto: {
    texto:
      'Get notifications and control WolfCore Dev from your phone. Here you can see at a glance whether each channel is connected; set them up on the Remote control screen.',
    telegram: 'Notifications and commands from your chat. Free.',
    whatsapp: 'Notifications only, with your company’s Meta account.',
    waActivo: 'Sending notifications',
    waApagado: 'Set up, notifications off',
    waSinConfigurar: 'Not set up',
    abrirWhatsapp: 'Open WhatsApp',
  },
  edicion: {
    comparar: 'Choose an edition to compare what each one includes.',
    incluyeHome: 'What Windows Home includes',
    teniaHome: 'What you had before, with Windows Home',
    si: 'Included',
    parte: 'Partly included',
    no: 'Not included',
    home: {
      bitlocker: 'Only basic device encryption, and not on every computer.',
      hyperv: 'No virtual machines built into Windows.',
      sandbox: 'No disposable Windows for testing.',
      remoto: 'You can connect to other computers, but nobody can connect to this one.',
    },
  },
  temas: {
    ultimo: 'At least one favorite must remain',
    ayuda: 'Star up to 5 themes: they appear in the theme button, next to “Follow the system”.',
    conteo: (n: number, max: number): string => `Favorites: ${n} of ${max}`,
  },
  aislado: {
    nombre: 'Virtual machines',
    descripcion: 'Programs for trying things in a separate system, without risk to yours.',
    intro:
      'Windows Sandbox only exists on Windows. On this computer you can do the same with a virtual machine: a separate system where you can try programs and delete it afterwards.',
    recomendado: 'Recommended',
    web: 'Official site',
    comando: 'To install it, paste this command into the terminal:',
    programas: {
      cajas:
        'The simplest option on Linux: it downloads the system and creates the machine for you.',
      virtManager: 'Graphical manager for QEMU and KVM, with more control over the machine.',
      virtualbox: 'Free; works the same on Linux, macOS and Windows.',
      utm: 'Free and simple; uses QEMU and Apple’s virtualization.',
      parallels: 'Paid; closely integrated with macOS.',
      vmware: 'Free; requires a Broadcom account to download.',
    },
  },
};
