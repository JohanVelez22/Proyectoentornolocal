/** Textos de "Optimizar Windows" (R29) en inglés. */
import type { TextosR29 } from './es';

export const r29En: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: 'Free up disk space',
    titulo: 'Optimize Windows',
    intro:
      'REVERSIBLE settings for a lighter and more private Windows, designed for a development machine. Before anything is applied, the previous state is saved and you are shown a preview; “Undo” restores it.',
    noWindows: 'This tool is for Windows only.',

    guiaTitulo: 'How it works and what it does NOT touch',
    guia1:
      'Choose the settings you want and click “Apply”: WolfCore Dev first saves the previous state and asks you for a confirmation that LISTS everything that is going to change.',
    guia2:
      'Privacy and appearance settings do not require administrator permission. Service and power settings do: they are all applied together with a SINGLE administrator prompt.',
    guia3:
      '“Undo” restores exactly the state that existed before the last time you applied (original value and type, or whatever did not exist is deleted).',
    guia4:
      'Appearance and privacy changes take full effect after restarting Explorer or signing out. You can use the “Restart Explorer” button whenever you like.',
    guia5:
      'It NEVER touches security: not Defender, the Firewall, User Account Control (UAC), Windows Update, SmartScreen, core isolation, BitLocker, or the “hosts” file.',

    cargando: 'Reading the current state…',
    catPrivacidad: 'Privacy',
    catVisual: 'Visual performance',
    catServicios: 'Non-essential services',
    catEnergia: 'Power',
    catRendimiento: 'Performance',
    catComodidad: 'Convenience',

    sinAdmin: 'No administrator needed',
    necesitaAdmin: 'Requires administrator',
    yaAplicado: 'Already applied',
    noDisponible: 'Not available on this computer',

    seleccionarTodo: 'Select all',
    seleccionarMinimo: 'Only the minimum',
    limpiar: 'Clear selection',
    aplicar: 'Apply selected',
    deshacer: 'Undo the last change',
    reiniciarExplorador: 'Restart Explorer',

    reversibleNota:
      'Everything is reversible: the previous state is saved and “Undo” restores it. Nothing is applied without your confirmation.',
    reinicioNota:
      'Some appearance changes take full effect after restarting Explorer or signing out.',
    nadaSeleccionado: 'Choose at least one setting.',
    aplicadoOk: 'Settings applied.',
    deshechoOk: 'The previous state was restored.',
    exploradorOk: 'Explorer restarted.',
    cancelado: 'Cancelled; nothing was changed.',
    denegado: 'It was not confirmed, so nothing was changed.',
    aislado: 'Blocked: this is a test-data folder, so nothing real was changed.',
    error: 'The operation could not be completed.',
    ignorados:
      'Some saved entries were not valid and were left untouched (nothing outside the list was changed).',

    minimoEtiqueta: 'Included in "Only the minimum"',
    deshacerTitulo: 'Undo: this will be restored',
    deshacerNada: 'Nothing to undo yet.',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: 'Advertising ID',
    ajPublicidadDetalle: 'Turns off the identifier that apps use to personalize ads.',
    ajPublicidadRiesgo: 'No risk; ads will be less personalized.',
    ajExperienciasNombre: 'Tailored experiences',
    ajExperienciasDetalle:
      'Turns off the use of diagnostic data to personalize tips and ads. It does not affect updates.',
    ajExperienciasRiesgo: 'No risk.',
    ajRegistroAppsNombre: 'App launch tracking',
    ajRegistroAppsDetalle: 'Stops tracking the apps you open in order to suggest them in Start.',
    ajRegistroAppsRiesgo: 'No risk; the Start menu stops suggesting recent apps.',
    ajContenidoNombre: 'Suggested content and apps',
    ajContenidoDetalle:
      'Removes suggested content and promoted apps from the Start menu and Settings.',
    ajContenidoRiesgo: 'No risk.',
    ajTransparenciaNombre: 'Transparency effects',
    ajTransparenciaDetalle: 'Removes transparency effects to lighten desktop composition.',
    ajTransparenciaRiesgo: 'Cosmetic only.',
    ajAnimacionesNombre: 'Animations',
    ajAnimacionesDetalle:
      'Removes the animations when minimizing/maximizing windows and those on the taskbar.',
    ajAnimacionesRiesgo: 'Cosmetic only; the interface feels faster.',
    ajXboxNombre: 'Xbox services',
    ajXboxDetalle:
      'Sets the Xbox services to “Manual”, since a development environment does not need them in the background.',
    ajXboxRiesgo: 'No risk: if you use Xbox or the Game Bar, they start when needed.',
    ajMapasNombre: 'Map downloads',
    ajMapasDetalle: 'Sets the offline map download service to “Manual”.',
    ajMapasRiesgo: 'No risk if you do not use offline maps.',
    ajTelemetriaNombre: 'Telemetry (DiagTrack)',
    ajTelemetriaDetalle:
      'Sets the Windows telemetry service (Connected User Experiences) to "Manual".',
    ajTelemetriaRiesgo:
      'No risk; the minimum telemetry Windows requires stays on, it is never fully disabled.',
    ajFaxNombre: 'Fax service',
    ajFaxDetalle: 'Sets the Fax service, unused by a dev environment, to "Manual".',
    ajFaxRiesgo: 'No risk unless you send faxes from this PC.',
    ajSysmainNombre: 'SysMain (Superfetch)',
    ajSysmainDetalle:
      'Sets SysMain to "Manual". Offered only if the Windows disk is an SSD, where its prefetch barely helps.',
    ajSysmainRiesgo: 'No risk on SSDs; on mechanical disks it is not even offered.',
    ajUltimoAccesoNombre: 'NTFS last-access stamp',
    ajUltimoAccesoDetalle:
      'Disables the NTFS "last access" stamp, so Windows stops writing the date every time a file is read.',
    ajUltimoAccesoRiesgo:
      'No risk for normal use; a backup tool that relies on that date might notice.',
    ajPolTelemetriaNombre: 'Windows telemetry to the minimum',
    ajPolTelemetriaDetalle:
      'Sets the diagnostic-data policy to "Required" (the basic level, the lowest Windows 11 Pro allows). It does not switch it off: level 0 is for Enterprise editions only and would affect update delivery.',
    ajPolTelemetriaRiesgo:
      'No security risk; it never turns off updates. Being a policy, Settings will show "Some settings are managed by your organization".',
    ajCopilotNombre: 'Remove Windows Copilot',
    ajCopilotDetalle:
      'Applies the policy that turns off Windows Copilot (the built-in AI assistant) system-wide. Limited effect on recent builds (24H2/25H2): there the Copilot app is uninstalled separately.',
    ajCopilotRiesgo: 'No risk; it only removes the Copilot button and pane. Reversible with Undo.',
    ajRecallNombre: 'Turn off Recall analysis',
    ajRecallDetalle:
      'Applies DisableAIDataAnalysis: Windows stops analysing snapshots for Recall. It does not remove the component.',
    ajRecallRiesgo:
      'No risk; an AI feature that records your activity stops collecting. Reversible.',
    ajBusquedaWebNombre: 'No web search in the Start menu',
    ajBusquedaWebDetalle:
      'Applies the policy that removes web and Bing suggestions from the Start menu search box.',
    ajBusquedaWebRiesgo:
      'No risk; local search still works, it just stops querying the web. Reversible.',
    ajWidgetsNombre: 'Turn off Widgets and News',
    ajWidgetsDetalle:
      'Applies AllowNewsAndInterests=0: hides the Widgets board and "News and interests" from the taskbar.',
    ajWidgetsRiesgo: 'No risk; it only removes that board. Reversible with Undo.',
    ajEdgeTelemetriaNombre: 'Edge telemetry to the minimum',
    ajEdgeTelemetriaDetalle:
      'Applies Edge policies: turns off metrics reporting, diagnostic-based personalization and recommendations.',
    ajEdgeTelemetriaRiesgo:
      'No risk; it does not touch SmartScreen or browser security. Reversible.',
    ajArranqueRapidoNombre: 'Turn off fast startup',
    ajArranqueRapidoDetalle:
      'Sets HiberbootEnabled to 0. Windows shuts down fully instead of hibernating the kernel; it boots a little slower but cleaner, without touching hibernation.',
    ajArranqueRapidoRiesgo:
      'No risk; it often fixes incomplete shutdowns and post-update issues. Reversible with Undo.',
    ajHibernacionNombre: 'Turn off hibernation',
    ajHibernacionDetalle:
      'Runs “powercfg /hibernate off”: frees hiberfil.sys (several GB) and removes the Hibernate option. This also turns off fast startup.',
    ajHibernacionRiesgo:
      'On a laptop, without hibernation there is no hybrid sleep: if the battery runs out during sleep, unsaved work is lost. Reversible with Undo.',
    ajEnergiaNombre: '“High performance” plan',
    ajEnergiaDetalle:
      'Activates the “High performance” power plan to avoid throttling in builds and services.',
    ajEnergiaRiesgo: 'On a laptop it uses more battery; you can return to the previous plan.',
    ajAppsFondoNombre: 'Background apps',
    ajAppsFondoDetalle:
      'Stops Store apps from running in the background for your account (limited effect on Windows 11, where it is managed per app).',
    ajAppsFondoRiesgo: 'No risk; each app still works when you open it.',
    ajAnunciosBloqueoNombre: 'Lock screen ads',
    ajAnunciosBloqueoDetalle:
      'Removes Windows Spotlight fun facts, tips and ads from the lock screen.',
    ajAnunciosBloqueoRiesgo: 'No risk; it stops showing promotions.',
    ajGrabacionNombre: 'Background recording (Game Bar)',
    ajGrabacionDetalle:
      'Turns off Game Bar background recording (Xbox DVR), which uses CPU and disk.',
    ajGrabacionRiesgo: 'No risk; you can still record manually.',
    ajExtensionesNombre: 'Show file extensions',
    ajExtensionesDetalle: 'Shows the extension of every file (.exe, .txt…) in File Explorer.',
    ajExtensionesRiesgo: 'No risk; it helps recognize files and avoid tricks.',
    crearPuntoEtiqueta: 'Create a restore point before applying',
    crearPuntoNota:
      'Windows will ask for permission twice: once for the restore point and once to apply the changes.',
    bateriaNota:
      'High performance has been left unchecked to save battery; tick it if the computer is plugged in.',
    puntoRecienteTitulo: 'A recent restore point already exists',
    puntoRecienteMsg:
      'Windows already created a restore point in the last 24 hours and will not create another so soon. You can apply the changes using the recent point.',
    puntoUsarlo: 'Apply using it',
    puntoApagadaTitulo: 'System Protection is turned off',
    puntoApagadaMsg:
      'A restore point cannot be created because System Protection is turned off. You can turn it on yourself in Windows, or apply the changes without a point.',
    puntoFalloTitulo: 'The restore point could not be created',
    puntoFalloMsg:
      'Windows could not create the restore point. You can try again later or apply the changes without a point.',
    aplicarSinPunto: 'Apply without a point',
  },
  inicio: {
    titulo: 'Startup programs',
    intro:
      'Which programs start with Windows on your account. Disabling one doesn’t uninstall or delete anything: Windows just stops launching it, and “Undo” puts it back the way it was.',
    guiaTitulo: 'How it works and what it does NOT touch',
    guia1:
      'You’ll see the startup programs for YOUR account (not the whole computer). Use each switch to disable it or turn it back on.',
    guia2:
      'It needs no administrator permission: it only changes the startup state of your own user account.',
    guia3:
      'It never deletes the program or its shortcut: it only marks whether Windows should launch it, just like Task Manager.',
    guia4: '“Undo” restores the exact state from before your last change.',
    guia5:
      'Security entries (antivirus, Windows Security) can’t be disabled. Device drivers (audio, keys, touchpad) are shown with a warning.',
    cargando: 'Reading the startup programs…',
    vacio: 'There are no startup programs on your account.',
    ubicRun: 'Account (registry)',
    ubicRun32: 'Account (registry, 32-bit)',
    ubicCarpeta: 'Startup folder',
    estadoHabilitado: 'Enabled',
    estadoDeshabilitado: 'Disabled',
    etiquetaSeguridad: 'Security',
    etiquetaControlador: 'Driver',
    avisoSeguridad: 'Security entry: it can’t be disabled.',
    avisoOem: 'This is a device driver; disabling it may affect audio, keys or the touchpad.',
    necesitaAdmin: 'Needs administrator',
    deshabilitar: 'Disable',
    habilitar: 'Enable',
    deshacer: 'Undo',
    recargar: 'Refresh',
    deshacerTitulo: 'Undo the last change',
    deshacerMensaje: 'The previous startup state of these entries will be restored:',
    deshacerNada: 'There is no change to undo.',
    hechoOk: 'Changes applied.',
    deshechoOk: 'The previous state was restored.',
    omitidosNota:
      'Entries that no longer exist, were already in that state or are security entries were skipped.',
    aislado: 'In the isolated environment, startup programs are read-only.',
    error: 'The operation could not be completed.',
  },
  apps: {
    titulo: 'Windows apps',
    intro:
      'Uninstall Microsoft Store apps you do not use, such as Copilot, from your account. It affects only your user and needs no administrator permissions. There is no undo: to get them back, reinstall them from Microsoft Store.',
    guiaTitulo: 'How it works and what it does NOT touch',
    guia1: 'Tick the apps you want to remove and click "Uninstall". Everything starts unticked.',
    guia2: 'It affects only YOUR user (not the whole machine) and does NOT ask for administrator.',
    guia3:
      'Only known Microsoft Store apps are offered. Never the Store itself, the browser, system components, or anything Windows marks as non-removable.',
    guia4:
      'There is NO automatic undo: to get an app back, reinstall it from Microsoft Store (there is a link when known).',
    guia5:
      'It only removes the copy in YOUR account: it does not touch other accounts, the system, or security.',
    cargando: 'Reading the installed apps…',
    vacio: 'None of the listed apps are installed in your account.',
    desinstalar: 'Uninstall',
    recargar: 'Refresh',
    reinstalar: 'Reinstall from Microsoft Store',
    buscarTienda: 'Find it in Microsoft Store',
    hechoOk: 'Apps uninstalled.',
    fallidasNota: 'Some could not be uninstalled.',
    aislado: 'In the isolated environment, apps are read-only.',
    error: 'The operation could not be completed.',
    ningunaSel: 'Tick at least one app.',
  },
  fichaApps: {
    nombre: 'Windows apps',
    descripcion: 'Uninstall Store apps you do not use from your account, such as Copilot.',
  },
  servidoresDns: {
    titulo: 'DNS servers',
    intro:
      'Switch your computer DNS server to a well-known one (Cloudflare, Google or Quad9), or leave it automatic. Pick a provider and the network connections to apply it to. You can go back with Undo.',
    guiaTitulo: 'How it works and what it leaves alone',
    guia1:
      'Pick a DNS provider and tick the network connections where you want it, then press Apply.',
    guia2:
      'DNS is like the internet address book: it turns names (example.com) into addresses. Changing it can make browsing faster or more private.',
    guia3:
      'Only well-known providers and their fixed addresses are offered: you never type an address by hand. Only real, active connections are shown, never a VPN or virtual adapter.',
    guia4:
      'Automatic (DHCP) gives back the DNS from your router. Undo restores exactly what was there before the last change.',
    guia5:
      'The change asks for administrator permission in a Windows window. The previous state is saved first so it can be undone.',
    cargando: 'Reading the network connections...',
    vacio: 'There are no active physical network connections.',
    proveedor: 'DNS provider',
    interfaces: 'Network connections',
    actual: 'Current:',
    personalizado: 'custom',
    aplicar: 'Apply',
    deshacer: 'Undo',
    recargar: 'Refresh',
    hechoOk: 'DNS server changed.',
    deshechoOk: 'DNS restored to the previous state.',
    aislado: 'In the isolated environment, DNS servers are read-only.',
    fallo: 'The change could not be completed.',
    sinProveedor: 'Pick a DNS provider.',
    ningunaSel: 'Tick at least one network connection.',
    accesoAConsulta: 'Look up a domain DNS',
    accesoDesdeConsulta: 'Change the computer DNS servers',
  },
  ficha: {
    nombre: 'Optimize Windows',
    descripcion: 'Reversible privacy, performance and service settings, with “Undo”.',
  },
  fichaInicio: {
    nombre: 'Startup programs',
    descripcion: 'Disable what starts with Windows on your account, reversibly.',
  },
  fichaServidoresDns: {
    nombre: 'DNS servers',
    descripcion: 'Switch the computer DNS to Cloudflare, Google or Quad9, or leave it automatic.',
  },
};
