import type { TextosR28 } from './es';

export const r28Nl: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Maak of importeer een WireGuard-tunnel en schakel hem in als Windows-service. Zo verbind je versleuteld met je server of privénetwerk.',
    privadaNunca:
      'De privésleutel wordt op je computer gemaakt en verlaat die nooit: hij wordt niet getoond of naar dit scherm gestuurd.',
    guiaTitulo: 'Hoe WireGuard hier werkt',
    guia1:
      'WireGuard is een moderne VPN: hij verbindt je computer via een versleutelde tunnel met een ander eindpunt (een server of een netwerk).',
    guia2:
      'Bij het MAKEN van een tunnel genereert WolfCore Dev het sleutelpaar op je computer. De privésleutel wordt beschermd opgeslagen en niet getoond; kopieer de OPENBARE sleutel en geef die aan de server.',
    guia3:
      'Bij het IMPORTEREN van een `.conf` wordt een opgeschoonde kopie opgeslagen. Bevat het bestand systeemcommando’s (PostUp/PreUp/PostDown/PreDown), dan worden ze getoond, maar om veiligheidsredenen NIET uitgevoerd.',
    guia4:
      'Een tunnel INSCHAKELEN installeert hem als Windows-service en vereist beheerdersrechten. De naam en bestemming (Endpoint) worden eerst bevestigd.',
    guia5:
      'Het programma WireGuard moet op de computer geïnstalleerd zijn (van de officiële site). WolfCore Dev controleert eerst de handtekening ervan.',
    necesitaInstalar:
      'Om tunnels in te schakelen moet het programma WireGuard op de computer geïnstalleerd zijn.',
    enlaceDescarga: 'WireGuard downloaden (officiële site)',
    instalarVerificado: 'WireGuard installeren (geverifieerd)',
    instaladoOk: 'WireGuard is geïnstalleerd.',
    errorInstalar: 'WireGuard kon niet worden geïnstalleerd.',
    yaInstalado: 'WireGuard is al op deze computer geïnstalleerd.',
    instalarNota:
      'WolfCore Dev downloadt de vastgezette officiële versie (1.1.1), controleert de hash en de handtekening en installeert die met één beheerdersrecht.',

    tusTuneles: 'Je tunnels',
    sinTuneles: 'Nog geen tunnels. Maak er een of importeer een `.conf`-bestand.',
    estadoActivo: 'Aan',
    estadoInactivo: 'Uit',
    estadoAusente: 'Niet geïnstalleerd',
    activar: 'Inschakelen',
    desactivar: 'Uitschakelen',
    verDetalle: 'Details bekijken',

    crearTitulo: 'Een tunnel maken',
    importarTitulo: 'Een .conf importeren',

    nombre: 'Tunnelnaam',
    nombreEjemplo: 'thuis, kantoor…',
    nombreAyuda:
      'Letters, cijfers en «-», «_», «.» (tot 32). Dit wordt de naam van de Windows-service.',
    direcciones: 'Adressen (Address)',
    direccionesAyuda: 'Je IP binnen de VPN, bijv. 10.0.0.2/32. Scheid meerdere met komma’s.',
    dns: 'DNS (optioneel)',
    dnsAyuda: 'DNS-servers van de VPN, bijv. 1.1.1.1. Scheid meerdere met komma’s.',
    listenPort: 'Luisterpoort (optioneel)',
    peerTitulo: 'Peer',
    clavePublicaPeer: 'Openbare sleutel van de server',
    endpoint: 'Endpoint (host:poort)',
    endpointAyuda: 'Het openbare adres van de server, bijv. vpn.voorbeeld.com:51820.',
    allowedIPs: 'Toegestane IP’s (AllowedIPs)',
    allowedIpsAyuda: 'Welk verkeer via de VPN gaat. 0.0.0.0/0, ::/0 stuurt alles.',
    presharedKey: 'Vooraf gedeelde sleutel (optioneel)',
    crear: 'Tunnel maken',
    creado:
      'Tunnel gemaakt. Geef deze OPENBARE sleutel aan de server om de verbinding te voltooien:',
    copiarPublica: 'Openbare sleutel kopiëren',
    privadaGuardada:
      'De privésleutel is beschermd opgeslagen op je computer; hij wordt nooit getoond.',
    listo: 'Klaar',

    pegar: 'Plak hier de inhoud van het `.conf`-bestand',
    revisar: 'Controleren',
    revisionTitulo: 'Dit wordt geïmporteerd:',
    comandosAviso:
      'Het bestand bevat systeemcommando’s (PostUp/PreUp/PostDown/PreDown). Om veiligheidsredenen worden ze NIET uitgevoerd:',
    importarGuardar: 'Importeren en opslaan',
    importado: 'Tunnel geïmporteerd.',

    detalleTitulo: 'Tunneldetails',
    clavePublica: 'Openbare sleutel',
    clavePrivada: 'Privésleutel (verborgen)',

    borrarConfirma:
      'De opgeslagen tunnel wordt verwijderd. Dit schakelt een al actieve tunnel niet uit; schakel hem zo nodig eerst uit.',

    activarTitulo: 'Tunnel inschakelen',
    activarTexto: (nombre: string, endpoint: string): string =>
      `«${nombre}» wordt ingeschakeld en verbindt met ${endpoint}. Windows vraagt om beheerdersrechten.`,
    activarSinEndpoint: (nombre: string): string =>
      `«${nombre}» wordt ingeschakeld. Windows vraagt om beheerdersrechten.`,
    activarOk: 'Inschakelen',
    activado: 'Tunnel ingeschakeld.',
    desactivado: 'Tunnel uitgeschakeld.',
    errorActivar: 'De tunnel kon niet worden ingeschakeld.',
    errorDesactivar: 'De tunnel kon niet worden uitgeschakeld.',
    noCopiado: 'Kopiëren niet gelukt.',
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
    'archivos.ya_existe': 'There is already something named «{nombre}».',
    'archivos.sin_confirmar': 'The deletion needs to be confirmed.',
    'archivos.no_borrado': 'It could not be sent to the Recycle Bin.',
    'red.ruta_invalida': 'That network path is not valid.',
    'red.nombre_invalido': 'That name is not valid.',
    'red.sin_acceso':
      'Windows does not have access to that share yet. Use «Connect with Windows» to sign in.',
    'red.no_encontrado': 'That network share was not found.',
    'red.no_carpeta': 'That is not a folder.',
    'red.fallo': 'The network share could not be read.',
    'red.ya_existe': 'There is already something named «{nombre}».',
    'red.no_agregado': 'That network share isn’t on the list. Add it first.',
    'wireguard.ya_existe': 'There is already a tunnel named «{nombre}».',
    'wireguard.sin_confirmacion': 'The action needs to be confirmed.',
    'wireguard.no_borrado': 'The tunnel could not be sent to the Recycle Bin.',
    'wireguard.arch_no_soportada':
      'Er is geen installatieprogramma voor de architectuur van deze computer.',
    'wireguard.descarga_fallida':
      'Het installatieprogramma van WireGuard kon niet worden gedownload.',
    'wireguard.instalador_sha':
      'Het gedownloade installatieprogramma komt niet overeen met de vastgezette hash; niet geïnstalleerd.',
    'wireguard.instalador_firma':
      'De handtekening van het installatieprogramma is ongeldig; niet geïnstalleerd.',
    'optimizar.ajuste_desconocido': 'Die optimalisatie-instelling wordt niet herkend.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'WireGuard-tunnels maken of importeren en inschakelen als Windows-service.',
  },
};
