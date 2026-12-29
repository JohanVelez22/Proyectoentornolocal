import type { TextosR27 } from './es';

export const r27En: TextosR27 = {
  solucionar: {
    solucionar: 'Fix it',
    todo: (n: number): string => `Fix everything (${n})`,
    env: 'Open the variables (.env)',
    encargo: (x: string): string =>
      `Fix these problems in the code of the project ${x}. Change only what is needed and say what you changed:`,
    encargoRecorrido: (x: string): string =>
      `The journey “${x}” fails on the site. Fix the project's code so it works:`,
    queHara:
      'Opens “Edit with AI” with the exact files: you will see every change before saving it.',
    claveLocal:
      'That file has a key written in it, so it is not sent to the internet. Choose a model on this computer and press Send.',
    envNota:
      '.env is added to .gitignore. If .env was already pushed to the repository, remove it with “git rm --cached .env” and change its keys.',
    historial: 'Fixes made from here',
    historialNota: 'Check again to make sure they no longer appear.',
    verCambios: 'See changes',
    pendiente: (n: number): string => `${n} to decide`,
    aplicado: 'Applied',
    resuelto: 'Verified: it no longer appears',
    sigue: 'Applied, but it still appears',
    sinCambios: 'No changes',
    volver: 'Check again',
    vieneDe: (x: string): string => `Fixing: ${x}`,
    enCurso: 'A change is already running in this project. When it finishes, press Send.',
  },
  permiso: {
    titulo: 'WolfCore Dev needs your permission',
    motivos: {
      hosts:
        'Write your projects’ domains to this computer’s hosts file, so you can open them by name.',
      cortafuegos: 'Change firewall rules that let connections in to WolfCore Dev programs.',
      servicio: 'Stop a system service.',
      proceso: 'Close a process protected by the system.',
      memoria: 'Clear the memory the system keeps on standby.',
      variables: 'Change the environment variables for the whole computer.',
      sistema: 'Install or turn on a system component.',
      general: 'Make a system change you just asked for.',
    },
    windows:
      'When you press “Allow”, Windows will open its security window to confirm. It will show the name “Windows PowerShell”: that is the Windows tool WolfCore Dev uses to make the change, without opening any console. Press “Yes”.',
    unix: 'When you press “Allow”, the system will open its own window and ask for your password. WolfCore Dev never sees it.',
    permitir: 'Allow',
  },
  comprobado: { resuelto: 'Checked: it is fixed', sigue: 'Checked: nothing has changed' },
  editorIa: {
    ia: 'AI',
    mostrar: 'Show the AI panel',
    ocultar: 'Hide the AI panel',
    cambios: 'AI changes',
    abrir: 'Open in the editor',
    sinGuardar: (x: string): string =>
      `You have unsaved changes in ${x}. The AI reads what is saved: save them before asking about them.`,
    pista: 'The AI sees the open file. Select some lines and press Ctrl+L to ask only about them.',
  },
  conexion: {
    mejoraClasica:
      'Enlarged with the classic method (Lanczos): sharp and on your computer, without inventing detail.',
    tipo: 'What are you connecting to?',
    ssh: 'Linux or VPS (SSH)',
    rdp: 'Windows (desktop)',
    buscar: 'Search servers…',
    sinResultados: 'No server matches.',
    grupo: 'Group (optional)',
    grupoEjemplo: 'Clients, Production…',
    guardarYRecordar: 'Save this server and remember the password (encrypted)',
    pantalla: 'Screen',
    pantallas: {
      completa: 'Full screen',
      monitores: 'All monitors',
      ventana: (x: string): string => `${x} window`,
    },
    administrar: "Join the server's administration session",
    rdpAyuda:
      "Your system's Remote Desktop opens in its own window, with a shared clipboard. Remote Desktop must be turned on at the server.",
    abierto: {
      puesta: 'Remote Desktop opened: it signs in with your user name and password.',
      sistema:
        'Remote Desktop opened: Windows is using the password you had already saved for this server. To change it, open Windows Credential Manager.',
      pedira: 'Remote Desktop opened: type the password in the window that appeared.',
    },
    faltan: 'Enter the server and the user name.',
    archivos: {
      motivoSinCarpeta: 'Open a folder first.',
      motivoSinNombre: 'Type a name.',
      motivoSinRuta: 'Type the share address.',
      boton: 'Files',
      titulo: 'Server files',
      carpeta: 'Server folder',
      arriba: 'Parent folder',
      recargar: 'Read again',
      nueva: 'New folder',
      subir: 'Upload files',
      bajar: 'Download',
      renombrar: 'Rename',
      nombre: 'Name',
      vacia: 'This folder is empty.',
      leyendo: 'Reading the folder…',
      recortada: (x: number): string => `There are more files: the first ${x} are shown.`,
      subidos: (x: number): string => `Files uploaded: ${x}`,
      existe: (x: string): string => `“${x}” is already on the server. Replace it?`,
      reemplazar: 'Replace',
      omitir: 'Skip',
      borrarTitulo: (x: string): string => `Delete “${x}” from the server`,
      borrarTexto:
        'It is deleted from the server and cannot be undone. A folder is only deleted if it is empty.',
      dosPaneles: {
        paneles: 'Two panels',
        esteEquipo: 'This computer',
        servidor: 'Server',
        alServidor: 'Copy to the server',
        aqui: 'Copy here',
        copiados: 'Copied',
        elige: 'Choose files to copy.',
        unidades: 'Drives',
        aPapelera: 'It goes to the Recycle Bin; you can restore it from there.',
        recursoRed: 'Network share',
        quitar: 'Remove',
        conectar: 'Connect with Windows',
        smbPista:
          'Type the share address; the system will ask for your sign-in. Do not enable SMB1.',
      },
    },
  },
  google: {
    agendaVacia: 'Your calendar has no events of its own to send yet.',
  },
};
