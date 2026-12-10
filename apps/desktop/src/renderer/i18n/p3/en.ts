import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (en). Misma forma que `es.ts`. */
export const p3En: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `Step ${n} of ${total}`,
    numero: (n: number) => `Step ${n}: `,
    hechosDe: (n: number, total: number) => `${n} of ${total} steps done`,
    completo: 'All set',
    comprobar: 'Check again',
    progreso: 'Guide progress',
    opcional: 'Optional',
    estados: {
      pendiente: 'Pending',
      ahora: 'This one is next',
      'en-curso': 'In progress',
      hecho: 'Done',
      error: 'There is a problem',
      reinicio: 'Needs a restart',
    },
    motivoBloqueado: (n: number, titulo: string) => `First complete step ${n}: ${titulo}.`,
    necesitaReinicio:
      'Restart the computer to finish this step. When you come back, this guide continues where you left it.',
    anuncio: (n: number, titulo: string, estado: string) => `Step ${n}, ${titulo}: ${estado}.`,
    siguiente: (n: number, titulo: string) => `Next is step ${n}: ${titulo}.`,
  },
  wsl: {
    titulo: 'Guide to install WSL',
    activar: {
      titulo: 'Turn on WSL in Windows',
      explicacion:
        'WSL is the part of Windows that lets you use Linux without leaving it. It is turned on only once, and Windows will ask for administrator permission.',
      hecho: 'WSL is turned on in Windows.',
      requisitos: 'What was checked on your computer',
    },
    reiniciar: {
      titulo: 'Restart the computer',
      explicacion:
        'Windows finishes turning on WSL when it restarts. The computer never restarts on its own: you decide when.',
      hecho: 'No restart needed: WSL already responds.',
    },
    distro: {
      titulo: 'Install a Linux distribution',
      explicacion:
        'A distribution is the Linux you are going to use. If you are not sure which one to pick, Ubuntu is the most common.',
      hecho: (distro: string) => `Installed: ${distro}.`,
      accion: 'Install the distribution…',
      elija: 'Pick a distribution from the list.',
    },
    usuario: {
      titulo: 'Create your Linux user',
      explicacion:
        'The first time it opens, Linux asks you for a new user name and password. They do not have to be the ones you use in Windows.',
      hecho: (distro: string) => `${distro} already has its user.`,
      abrir: (distro: string) => `Open ${distro} to create the user`,
      pasos:
        'A terminal will open. Type a user name in lowercase, press Enter and type the password twice: it does not show while you type, which is normal. Then come back here and press “Check again”.',
      desconocido:
        'It was not possible to check whether the user already exists. If the terminal does not ask you to create one when it opens, this step is already done.',
    },
    comprobar: {
      titulo: 'Check that it works',
      explicacion:
        'Open a Linux terminal to confirm that it responds. You can open it from here whenever you want.',
    },
  },
  sandbox: {
    titulo: 'Windows Sandbox guide',
    requisitos: {
      titulo: 'Check your computer',
      explicacion:
        'Windows Sandbox needs Windows Pro, Enterprise or Education, and processor virtualization turned on.',
      hecho: 'Your computer can use Windows Sandbox.',
      hechoProducto: (producto: string) => `${producto} can use Windows Sandbox.`,
    },
    activar: {
      titulo: 'Turn on the feature',
      explicacion:
        'It is included in your Windows, but turned off. It is turned on only once, and Windows will ask for administrator permission.',
      hecho: 'The feature is turned on.',
      noActivable:
        'It was not possible to confirm that your edition of Windows includes Windows Sandbox, so turning it on from here is not offered. You can turn it on yourself in “Windows Features”, by ticking “Windows Sandbox”.',
    },
    reiniciar: {
      titulo: 'Restart the computer',
      explicacion:
        'Windows finishes installing Windows Sandbox when it restarts. The computer never restarts on its own: you decide when.',
      hecho: 'No restart needed.',
    },
    abrir: {
      titulo: 'Open Windows Sandbox',
      explicacion:
        'Pick an empty Windows or one with a folder of yours, and open it. When you close it, everything that happened inside is erased.',
      hecho: 'Windows Sandbox is ready to open.',
    },
  },
  ohMyPosh: {
    titulo: 'Guide to customize the terminal',
    politica: {
      titulo: 'Allow PowerShell to load your profile',
      explicacion:
        'The profile is a file that PowerShell reads when it opens; that is where the theme is turned on. Windows is set up not to read it: you have to allow it once, only for your user.',
      hecho: 'PowerShell can now load your profile.',
      desconocido:
        'This setting could not be read. Carry on with the other steps; if you do not see the theme at the end, come back here.',
    },
    programa: {
      titulo: 'Install Oh My Posh',
      explicacion:
        'It is the program that draws the terminal line with colors and icons. It is downloaded from its official page and checked before use.',
    },
    fuente: {
      titulo: 'Install a font with icons',
      explicacion:
        'The theme icons need a “Nerd Font” type of font. Without it you see boxes instead of icons.',
    },
    perfil: {
      titulo: 'Pick a theme and apply it',
      explicacion:
        'Pick a theme and see beforehand the exact change that will be written to your profile. A copy is saved in case you want to go back.',
      hecho: (tema: string) => `Theme applied to your profile: ${tema}.`,
    },
    resultado: {
      titulo: 'See the result',
      explicacion:
        'Open a new terminal to see the theme. Here you can also adjust the colors and the font.',
      hecho: 'Everything is applied: open a new terminal to see it.',
    },
  },
  contenedores: {
    titulo: 'Guide to get started with containers',
    abrirGuia: 'Installation guide',
    cerrarGuia: 'Hide the guide',
    motor: {
      titulo: 'Pick the engine',
      explicacion:
        'The engine is the program that creates containers and makes them run. You only need one.',
      podmanTexto:
        'Free and open source, also in companies. It is lightweight and does not leave a program always running.',
      dockerTexto:
        'The best known, with its own control window. It is free for personal use; large companies need a paid license.',
      recomendado: 'Recommended',
      yaInstalado: 'Already installed',
      recomendacionPodman: 'If you do not have Docker Desktop, we recommend Podman.',
      recomendacionDocker:
        'You already have Docker Desktop: the simplest thing is to keep using it.',
      hecho: (motor: string) => `Engine chosen: ${motor}.`,
      elegir: (motor: string) => `Use ${motor}`,
    },
    instalar: {
      titulo: (motor: string) => `Install ${motor}`,
      tituloSinMotor: 'Install the engine',
      explicacion:
        'It is installed with winget, the official Windows installer, which checks the SHA-256 fingerprint of the download before running it. Windows will ask for administrator permission.',
      hecho: (motor: string) => `${motor} is installed.`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} is installed.`,
      accion: (motor: string) => `Install ${motor}`,
      despues:
        'When it finishes, press “Check again”. If it still does not show up, close WolfCore Dev and open it again.',
      paginaOficial: 'Open the official page',
    },
    maquina: {
      titulo: 'Create the first machine',
      tituloDocker: 'Start Docker Desktop',
      explicacion:
        'On Windows, containers are Linux programs. Podman runs them inside a “machine”: a small Linux that lives on your computer. It is created only once and downloads about 1 GB.',
      explicacionDocker:
        'Open Docker Desktop from the Start menu and wait until it says it is running. The first time it will ask you to accept its terms. Then press “Check again”.',
      hecho: 'The Podman machine is running.',
      hechoDocker: 'Docker Desktop is running.',
    },
    prueba: {
      titulo: 'Try it with a container',
      explicacion:
        'A very small test container is downloaded; it says hello and deletes itself. If it responds, everything works.',
      accion: 'Run the test container',
      repetir: 'Run the test again',
      confirmarTitulo: 'Run the test container?',
      confirmar: (imagen: string) =>
        `The official image “${imagen}” will be downloaded and run once. The container deletes itself when it finishes; the image stays on your computer and takes very little space.`,
      hecho: 'The test container responded: everything works.',
      salida: 'This is what the container said:',
      fallo: 'The test container could not run. Check your internet connection and try again.',
      comando: 'Equivalent command, in case you prefer to run it yourself:',
    },
  },
};
