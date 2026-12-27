import type { TextosR28 } from './es';

export const r28It: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Crea o importa un tunnel WireGuard e attivalo come servizio di Windows. Serve per connetterti in modo cifrato al tuo server o alla tua rete privata.',
    privadaNunca:
      'La chiave privata viene generata sul tuo computer e non lo lascia mai: non viene mostrata né inviata a questa schermata.',
    guiaTitulo: 'Come funziona WireGuard qui',
    guia1:
      'WireGuard è una VPN moderna: collega il tuo computer a un altro estremo (un server o una rete) tramite un tunnel cifrato.',
    guia2:
      'Quando CREI un tunnel, WolfCore Dev genera la coppia di chiavi sul tuo computer. La chiave privata viene salvata protetta e non viene mostrata; copia la chiave PUBBLICA e consegnala al server.',
    guia3:
      'Quando IMPORTI un `.conf`, viene salvata una copia pulita. Se il file contiene comandi di sistema (PostUp/PreUp/PostDown/PreDown) ti vengono mostrati, ma per sicurezza NON vengono applicati.',
    guia4:
      'ATTIVARE un tunnel lo installa come servizio di Windows e richiede l’autorizzazione di amministratore. Prima vengono confermati il nome e la destinazione (Endpoint).',
    guia5:
      'Il programma WireGuard deve essere installato sul computer (dal sito ufficiale). WolfCore Dev ne verifica la firma prima di usarlo.',
    necesitaInstalar: 'Per attivare i tunnel serve il programma WireGuard installato sul computer.',
    enlaceDescarga: 'Scarica WireGuard (sito ufficiale)',
    instalarVerificado: 'Installa WireGuard (verificato)',
    instaladoOk: 'WireGuard è stato installato.',
    errorInstalar: 'Impossibile installare WireGuard.',
    yaInstalado: 'WireGuard è già installato sul computer.',
    instalarNota:
      'WolfCore Dev scarica la versione ufficiale fissata (1.1.1), verifica l’hash e la firma e la installa con un’autorizzazione di amministratore.',

    tusTuneles: 'I tuoi tunnel',
    sinTuneles: 'Ancora nessun tunnel. Creane uno o importa un file `.conf`.',
    estadoActivo: 'Attivo',
    estadoInactivo: 'Inattivo',
    estadoAusente: 'Non installato',
    activar: 'Attiva',
    desactivar: 'Disattiva',
    verDetalle: 'Vedi dettagli',

    crearTitulo: 'Crea un tunnel',
    importarTitulo: 'Importa un .conf',

    nombre: 'Nome del tunnel',
    nombreEjemplo: 'casa, ufficio…',
    nombreAyuda:
      'Lettere, numeri e «-», «_», «.» (fino a 32). Sarà il nome del servizio di Windows.',
    direcciones: 'Indirizzi (Address)',
    direccionesAyuda: 'Il tuo IP dentro la VPN, es. 10.0.0.2/32. Separa più voci con le virgole.',
    dns: 'DNS (facoltativo)',
    dnsAyuda: 'Server DNS della VPN, es. 1.1.1.1. Separa più voci con le virgole.',
    listenPort: 'Porta di ascolto (facoltativa)',
    peerTitulo: 'Peer',
    clavePublicaPeer: 'Chiave pubblica del server',
    endpoint: 'Endpoint (host:porta)',
    endpointAyuda: 'L’indirizzo pubblico del server, es. vpn.esempio.com:51820.',
    allowedIPs: 'IP consentiti (AllowedIPs)',
    allowedIpsAyuda: 'Quale traffico passa dalla VPN. 0.0.0.0/0, ::/0 invia tutto.',
    presharedKey: 'Chiave precondivisa (facoltativa)',
    crear: 'Crea tunnel',
    creado:
      'Tunnel creato. Consegna questa chiave PUBBLICA al server per completare la connessione:',
    copiarPublica: 'Copia la chiave pubblica',
    privadaGuardada:
      'La chiave privata è stata salvata e protetta sul tuo computer; non viene mai mostrata.',
    listo: 'Fatto',

    pegar: 'Incolla qui il contenuto del file `.conf`',
    revisar: 'Rivedi',
    revisionTitulo: 'Verrà importato questo:',
    comandosAviso:
      'Il file contiene comandi di sistema (PostUp/PreUp/PostDown/PreDown). Per sicurezza NON verranno applicati:',
    importarGuardar: 'Importa e salva',
    importado: 'Tunnel importato.',

    detalleTitulo: 'Dettagli del tunnel',
    clavePublica: 'Chiave pubblica',
    clavePrivada: 'Chiave privata (nascosta)',

    borrarConfirma:
      'Il tunnel salvato verrà eliminato. Questo non disattiva un tunnel già attivo; disattivalo prima se necessario.',

    activarTitulo: 'Attiva il tunnel',
    activarTexto: (nombre: string, endpoint: string): string =>
      `«${nombre}» verrà attivato, connettendosi a ${endpoint}. Windows chiederà l’autorizzazione di amministratore.`,
    activarSinEndpoint: (nombre: string): string =>
      `«${nombre}» verrà attivato. Windows chiederà l’autorizzazione di amministratore.`,
    activarOk: 'Attiva',
    activado: 'Tunnel attivato.',
    desactivado: 'Tunnel disattivato.',
    errorActivar: 'Impossibile attivare il tunnel.',
    errorDesactivar: 'Impossibile disattivare il tunnel.',
    noCopiado: 'Impossibile copiare.',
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
    'wireguard.arch_no_soportada': 'Non c’è un installer per l’architettura di questo computer.',
    'wireguard.descarga_fallida': 'Impossibile scaricare l’installer di WireGuard.',
    'wireguard.instalador_sha':
      'L’installer scaricato non coincide con l’hash fissato; non è stato installato.',
    'wireguard.instalador_firma': 'La firma dell’installer non è valida; non è stato installato.',
    'optimizar.ajuste_desconocido': 'Questa impostazione di ottimizzazione non è riconosciuta.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'Creare o importare tunnel WireGuard e attivarli come servizio di Windows.',
  },
};
