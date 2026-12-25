import type { TextosInstalaciones } from './es';

export const instalacionesEn: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada':
      'The administrator permission was cancelled: nothing was installed.',
    'ia.lmstudio_sin_cli': "LM Studio's lms tool was not found: open LM Studio once and try again.",
    'ia.catalogo_sin_red':
      'The online catalog could not be read: the one the app already has is still in use.',
    'ia.catalogo_invalido':
      'The online catalog response is not valid or is too large: it was discarded and the one the app already has is still in use.',
    'ia.lmstudio_descarga_fallo': 'LM Studio could not download the model (code {codigo}).',
    'ia.explorador_nombre': 'The model name is not valid.',
    'ia.servidor_imagen':
      'Could not connect to the local image server. Make sure ComfyUI or Stable Diffusion WebUI is running and try again.',
    'ia.respuesta_grande':
      'The provider returned an image that is too large. Try a smaller size or another provider.',
    'ia.imagen_no_generada': 'The provider returned no image.',
    'ia.sin_modelo_imagen':
      'This provider has no image-generating model: choose another or install one that supports images.',
    'ia.lmstudio_servidor_fallo': 'The LM Studio server could not be started (code {codigo}).',
    'ia.lmstudio_sin_app': 'LM Studio was not found on this computer.',
  },
  ui: {
    winget: {
      instalar: 'Install',
      actualizar: 'Update',
      seEjecutara: 'WolfCore Dev will run exactly this command:',
      confirmar: 'Yes, install',
      ejecutando: (s: number) =>
        `Installing… (${s} s). It can take a few minutes: do not close WolfCore Dev.`,
      hecho: 'Installation finished.',
      yaEstaba: 'It was already installed and up to date.',
      fallo: 'The installation did not finish well: check the notice with the details.',
      verSalida: "Show the installer's output",
      sinWinget:
        'This computer does not have winget (App Installer): install it from Microsoft Store.',
      instalado: 'Installed',
      noInstalado: 'Not installed',
      paginaOficial: 'Official page',
    },
    progreso: {
      fases: {
        preparando: 'Preparing…',
        descargando: 'Downloading…',
        verificando: 'Verifying the download…',
        instalando: 'Installing…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Installation progress',
      aviso: 'It can take a few minutes: do not close WolfCore Dev.',
      desinstalar: {
        fases: {
          deteniendo: 'Stopping…',
          quitando: 'Removing files…',
          limpiando: 'Cleaning up…',
        },
        etiqueta: 'Uninstall progress',
        aviso: 'It can take a moment: do not close WolfCore Dev.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'The modern version of PowerShell. Windows ships Windows PowerShell 5.1; several pieces on this page (such as CompletionPredictor) need PowerShell 7.',
      instalada: (v: string) => `Installed: ${v}`,
      instaladaSinVersion: 'Installed',
      noInstalada: 'Not installed',
      ultima: (v: string) => `Latest release: ${v}`,
      sinUltima: 'Could not check the latest version (offline).',
      desactualizada: 'A newer version is available',
      alDia: 'Up to date',
      instalar: 'Install PowerShell 7',
      actualizar: 'Update PowerShell 7',
      viaWinget:
        'It is installed with winget, only for your user and without administrator permission. This command will run:',
      viaMsi:
        'This computer does not have winget: the official PowerShell MSI installer will be used. These are the steps:',
      pasoDescargar: 'Download the official MSI from the github.com/PowerShell/PowerShell release.',
      pasoHuella:
        'Check its SHA-256 against the hashes.sha256 file of the same release. Without a fingerprint nothing is installed.',
      pasoMsiexec:
        'Run msiexec /package <MSI> /quiet /norestart with administrator permission (Windows will ask once).',
      hecho: 'Done. Open a new terminal to use PowerShell 7.',
      hechoMsi: (v: string) => `PowerShell ${v} is installed. Open a new terminal to use it.`,
    },
    pasos: {
      titulo: 'Install everything missing',
      ayuda:
        'Review the commands: when you confirm, WolfCore Dev runs them one after another, without administrator permission, and shows how each one goes.',
      boton: (n: number) => `Install what is missing (${n})`,
      nada: 'Nothing missing can be installed from here.',
      confirmar: 'Yes, run the commands',
      progreso: (i: number, n: number) => `Step ${i} of ${n}`,
      estado: {
        pendiente: 'Pending',
        enCurso: 'Running…',
        ok: 'Done',
        fallo: 'Failed',
      },
      terminado: (ok: number, n: number) => `Finished: ${ok} of ${n} installed.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `This computer is not ${sistema}: WolfCore Dev only installs on the system where it is open. On your ${sistema} computer, use the commands of the guide above.`,
      linuxSinWsl:
        'To install on Linux from this computer you need a WSL distribution: create one with the WSL tool.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio is not installed. It is installed with winget (ElementLabs.LMStudio), only for your user:',
      sinCli:
        'LM Studio is installed, but it has not created its lms tool yet. Open it from here and WolfCore Dev will check by itself.',
      iniciar: 'Start server',
      iniciarAyuda:
        'Starts the LM Studio server only on 127.0.0.1:1234 (not visible from other computers). It will run:',
      iniciando: (s: number) => `Starting the server… (${s} s)`,
      iniciado: 'LM Studio server started on 127.0.0.1:1234.',
      abrir: 'Open LM Studio',
      abriendo: 'Opening LM Studio…',
      esperandoCli: (s: number) => `Waiting for LM Studio to finish getting ready… (${s} s)`,
      noAparecio:
        'LM Studio has not created its lms tool yet. Let it finish loading and press “Check again”.',
      abrirFallo: 'LM Studio could not be opened.',
      listo: 'Done: the lms tool is now available.',
    },
    agentes: {
      grupoCli: 'Command line (CLI)',
      grupoCliAyuda:
        'Used from a terminal. npm packages are installed with WolfCore Dev’s Node; Antigravity CLI, with winget.',
      grupoGui: 'With interface (GUI)',
      grupoGuiAyuda:
        'Desktop applications. They are installed with winget from their official package, whose fingerprint is verified.',
      sinHermes:
        'Hermes Agent has no desktop app in winget and its installer is a script without a published fingerprint: WolfCore Dev does not run it. Follow its official guide.',
    },
    locales: {
      puerto: 'Port',
      guardarPuerto: 'Save port',
      puertoGuardado: (p: number) => `Port ${p} saved: it is used the next time it starts.`,
      autoIniciar: 'Start when WolfCore Dev starts',
      ayuda:
        'Always only on 127.0.0.1 (not visible from other computers). The port goes from 1024 to 65535 and must be free.',
    },
    omni: {
      instalar: 'Install OmniRoute',
      instalarAyuda:
        'It is installed with WolfCore Dev’s Node in its own folder (your global npm is not touched). Then it is checked automatically.',
      instalado: 'Checked: OmniRoute is installed. You can start it now.',
    },
  },
};
