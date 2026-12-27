import type { TextosR28 } from './es';

export const r28En: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Create or import a WireGuard tunnel and turn it on as a Windows service. Use it to connect securely to your server or private network.',
    privadaNunca:
      'The private key is generated on your computer and never leaves it: it is not shown or sent to this screen.',
    guiaTitulo: 'How WireGuard works here',
    guia1:
      'WireGuard is a modern VPN: it connects your computer to another endpoint (a server or a network) through an encrypted tunnel.',
    guia2:
      'When you CREATE a tunnel, WolfCore Dev generates the key pair on your computer. The private key is stored protected and never shown; copy the PUBLIC key and give it to the server.',
    guia3:
      'When you IMPORT a `.conf`, a clean copy is saved. If the file carries system commands (PostUp/PreUp/PostDown/PreDown) they are shown to you, but for safety they are NOT applied.',
    guia4:
      'TURNING ON a tunnel installs it as a Windows service and needs administrator permission. The name and destination (Endpoint) are confirmed first.',
    guia5:
      'The WireGuard program must be installed on the computer (from the official site). WolfCore Dev checks its signature before using it.',
    necesitaInstalar:
      'To turn tunnels on you need the WireGuard program installed on the computer.',
    enlaceDescarga: 'Download WireGuard (official site)',
    instalarVerificado: 'Install WireGuard (verified)',
    instaladoOk: 'WireGuard has been installed.',
    errorInstalar: 'WireGuard could not be installed.',
    yaInstalado: 'WireGuard is already installed on this computer.',
    instalarNota:
      'WolfCore Dev downloads the pinned official version (1.1.1), checks its hash and its signature, and installs it with one administrator permission.',

    tusTuneles: 'Your tunnels',
    sinTuneles: 'No tunnels yet. Create one or import a `.conf` file.',
    estadoActivo: 'On',
    estadoInactivo: 'Off',
    estadoAusente: 'Not installed',
    activar: 'Turn on',
    desactivar: 'Turn off',
    verDetalle: 'View details',

    crearTitulo: 'Create a tunnel',
    importarTitulo: 'Import a .conf',

    nombre: 'Tunnel name',
    nombreEjemplo: 'home, office…',
    nombreAyuda:
      'Letters, numbers and "-", "_", "." (up to 32). It will be the Windows service name.',
    direcciones: 'Addresses (Address)',
    direccionesAyuda: 'Your IP inside the VPN, e.g. 10.0.0.2/32. Separate several with commas.',
    dns: 'DNS (optional)',
    dnsAyuda: 'VPN DNS servers, e.g. 1.1.1.1. Separate several with commas.',
    listenPort: 'Listen port (optional)',
    peerTitulo: 'Peer',
    clavePublicaPeer: "Server's public key",
    endpoint: 'Endpoint (host:port)',
    endpointAyuda: "The server's public address, e.g. vpn.example.com:51820.",
    allowedIPs: 'Allowed IPs (AllowedIPs)',
    allowedIpsAyuda: 'Which traffic goes through the VPN. 0.0.0.0/0, ::/0 sends everything.',
    presharedKey: 'Preshared key (optional)',
    crear: 'Create tunnel',
    creado: 'Tunnel created. Give this PUBLIC key to the server to complete the connection:',
    copiarPublica: 'Copy the public key',
    privadaGuardada: 'The private key was saved and protected on your computer; it is never shown.',
    listo: 'Done',

    pegar: 'Paste the contents of the `.conf` file here',
    revisar: 'Review',
    revisionTitulo: 'This will be imported:',
    comandosAviso:
      'The file carries system commands (PostUp/PreUp/PostDown/PreDown). For safety they will NOT be applied:',
    importarGuardar: 'Import and save',
    importado: 'Tunnel imported.',

    detalleTitulo: 'Tunnel details',
    clavePublica: 'Public key',
    clavePrivada: 'Private key (hidden)',

    borrarConfirma:
      'The saved tunnel will be deleted. This does not turn off a tunnel that is already on; turn it off first if needed.',

    activarTitulo: 'Turn the tunnel on',
    activarTexto: (nombre: string, endpoint: string): string =>
      `"${nombre}" will be turned on, connecting to ${endpoint}. Windows will ask for administrator permission.`,
    activarSinEndpoint: (nombre: string): string =>
      `"${nombre}" will be turned on. Windows will ask for administrator permission.`,
    activarOk: 'Turn on',
    activado: 'Tunnel turned on.',
    desactivado: 'Tunnel turned off.',
    errorActivar: 'The tunnel could not be turned on.',
    errorDesactivar: 'The tunnel could not be turned off.',
    noCopiado: 'Could not copy.',
  },
  codigos: {
    'archivos.ruta_invalida': 'That path is not valid.',
    'archivos.nombre_invalido':
      'That name is not valid: do not use folder separators or special characters.',
    'archivos.no_existe': 'That is no longer here: read the folder again.',
    'archivos.no_carpeta': 'That is not a folder.',
    'archivos.sin_permiso': 'You do not have permission for that.',
    'archivos.disco_lleno': 'There is no space left on the disk.',
    'archivos.fallo': 'The file operation could not be completed.',
    'archivos.ya_existe': 'There is already something named "{nombre}".',
    'archivos.sin_confirmar': 'The deletion needs to be confirmed.',
    'archivos.no_borrado': 'It could not be sent to the Recycle Bin.',
    'red.ruta_invalida': 'That network path is not valid.',
    'red.nombre_invalido': 'That name is not valid.',
    'red.sin_acceso':
      'Windows does not have access to that share yet. Use "Connect with Windows" to sign in.',
    'red.no_encontrado': 'That network share was not found.',
    'red.no_carpeta': 'That is not a folder.',
    'red.fallo': 'The network share could not be read.',
    'red.ya_existe': 'There is already something named "{nombre}".',
    'red.no_agregado': 'That network share isn’t on the list. Add it first.',
    'wireguard.ya_existe': 'There is already a tunnel named "{nombre}".',
    'wireguard.sin_confirmacion': 'The action needs to be confirmed.',
    'wireguard.no_borrado': 'The tunnel could not be sent to the Recycle Bin.',
    'wireguard.arch_no_soportada': 'There is no installer for this computer’s architecture.',
    'wireguard.descarga_fallida': 'The WireGuard installer could not be downloaded.',
    'wireguard.instalador_sha':
      'The downloaded installer does not match the pinned hash; it was not installed.',
    'wireguard.instalador_firma': 'The installer’s signature is not valid; it was not installed.',
    'optimizar.ajuste_desconocido': 'That optimization setting is not recognized.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'Create or import WireGuard tunnels and turn them on as a Windows service.',
  },
};
