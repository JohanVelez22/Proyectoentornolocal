import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (en). Misma forma que `es.ts`. */
export const r11En: TextosR11 = {
  pdf: {
    pistaEditar:
      'Double-click, press Enter, or click once more if it is already selected to edit the text',
    editarTexto: 'Edit text',
    editarTextoAyuda: 'Type in the selected text or note (also with double-click or Enter)',
    cambiadoTitulo: 'The PDF changed outside the editor',
    cambiadoTexto: (nombre: string) =>
      `Another program changed, moved, or deleted ${nombre} since you opened it here. Nothing has been saved yet: if you replace it now, that change is lost.`,
    cambiadoOpciones:
      'The safest choice is to save your work as a copy. “Reload” brings in what is on disk now and discards what you edited here. “Replace anyway” first saves a copy of what is on disk now.',
    cambiadoCopia: 'Save as a copy…',
    cambiadoRecargar: 'Reload',
    cambiadoReemplazar: 'Replace anyway',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'Wired', otro: 'Other network' },
    recomendada: 'recommended',
    sinSalida: 'no internet access',
    elegir: 'This computer is on several networks. Choose the one your phone is also on.',
    consejo:
      'Your phone must be on the same Wi-Fi network as this computer (not on mobile data or the guest network). VPN addresses are not offered: your phone cannot reach them.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `${hechas} of ${total} categories checked`,
    encontrado: (x: string) => `Found so far: ${x}`,
    detenerYVer: 'Stop and see what was found',
    incompleto:
      'Incomplete search: what was found so far is shown. “More cleanup options” checks everything.',
  },
  sandbox: {
    intro:
      'Windows Sandbox is a disposable Windows inside your computer: try an installer, a script, or a suspicious file, and when you close it, everything that happened inside is erased.',
    comprobar: 'Check again',
    comprobando: 'Checking Windows Sandbox…',
    estados: {
      disponible: 'Ready to use',
      'no-activada': 'Not enabled',
      'reinicio-pendiente': 'Restart needed',
      'virtualizacion-apagada': 'Virtualization is off',
      'edicion-home': 'Not included in Windows Home',
      'no-windows': 'Windows only',
    },
    motivos: {
      'no-windows': 'Windows Sandbox only exists on Windows.',
      'edicion-home':
        'Windows Sandbox only comes with Windows Pro, Enterprise, and Education. Your computer has Windows Home, so it cannot be enabled here.',
      'no-activada':
        'Windows Sandbox is included in your Windows, but the feature is not enabled. You can enable it from Tools › Windows Sandbox.',
      'reinicio-pendiente':
        'Windows Sandbox is already enabled: you need to restart the computer before you can use it.',
      'virtualizacion-apagada':
        'Processor virtualization is turned off in the BIOS/UEFI, and Windows Sandbox needs it.',
    },
    irActivar: 'Enable in Tools',
    homeTitulo: 'Windows Home does not include Windows Sandbox',
    homeTexto:
      'Microsoft only includes it in Windows Pro, Enterprise, and Education. There is nothing to enable on Home: to use it you would have to upgrade to Windows Pro.',
    verHomeAPro: 'See “Home to Pro”',
    activarTitulo: 'Enable Windows Sandbox',
    activarIntro:
      'Your Windows includes it, but it is turned off. WolfCore Dev enables it with DISM, the official Windows tool: Windows will ask for administrator permission once, and then a restart is needed.',
    activar: 'Enable Windows Sandbox',
    activando: 'Enabling the feature (it can take a few minutes)…',
    dlgTitulo: 'Enable Windows Sandbox?',
    dlgOrden: 'This will run, with administrator permission:',
    dlgEfecto:
      'It only enables the “Windows Sandbox” feature; nothing else changes. You need to restart the computer to use it, and the restart is never automatic.',
    dlgEntiendo: 'I understand that Windows will ask for administrator permission',
    dlgBoton: 'Enable',
    resActivado: 'Windows Sandbox is now enabled. Restart the computer to start using it.',
    resCancelado: 'The administrator permission was canceled. Nothing was changed.',
    resTiempo: 'The administrator permission prompt was not answered in time. Nothing was changed.',
    resFallo: 'Windows could not enable the feature. The steps below explain what happened.',
    reinicioTitulo: 'Restart the computer',
    reinicioTexto:
      'Windows finishes installing Windows Sandbox when it restarts. Save your work first; then come back here: it will be detected automatically.',
    reiniciarAhora: 'Restart now',
    masTarde: 'Later',
    recordatorio: 'After you restart, come back to this tool: Windows Sandbox will be ready.',
    programado: 'The computer will restart in one minute.',
    horaReinicio: 'Restart time:',
    cancelarReinicio: 'Cancel restart',
    reinicioCancelado: 'Restart canceled.',
    dlgReinicioTitulo: 'Restart the computer now?',
    dlgReinicioTexto:
      'The computer will restart in 60 seconds. Save your work; you can cancel it from here before it happens.',
    dlgReinicioBoton: 'Restart in 60 s',
    virtTexto:
      'Turn on virtualization in the computer’s BIOS/UEFI (it is usually called Intel VT-x, AMD-V, or SVM) and check again.',
    usarTitulo: 'What do you want to open?',
    vacio: 'An empty Windows',
    vacioAyuda: 'With none of your folders: to download and try something from scratch.',
    conCarpeta: 'With one of your folders',
    conCarpetaAyuda: 'The folder is visible inside the Sandbox; read-only by default.',
    elegirCarpeta: 'Choose folder…',
    cambiarCarpeta: 'Change…',
    escritura: 'Allow the Sandbox to modify the folder',
    avisoEscritura:
      'With write access, whatever you run inside can change or delete files in that folder on your computer. Keep it read-only unless you need it.',
    dondeEsta: 'Inside, the folder appears on the Desktop as “Carpeta”.',
    abrir: 'Open Windows Sandbox',
    faltaCarpeta: 'Choose the folder first.',
    confirmarVacio: 'A disposable Windows will open with none of your folders.',
    confirmarCarpeta: (carpeta: string) =>
      `A disposable Windows will open with the folder “${carpeta}” as read-only.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `A disposable Windows will open with the folder “${carpeta}” WITH WRITE ACCESS: whatever you run inside will be able to change it.`,
  },
  chat: {
    irAlFinal: 'Go to the end',
    irAlFinalNuevos: (n: number) =>
      n === 1 ? 'Go to the end: 1 new message' : `Go to the end: ${n} new messages`,
  },
};
