import type { TextosR28 } from './es';

export const r28De: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Erstellen oder importieren Sie einen WireGuard-Tunnel und aktivieren Sie ihn als Windows-Dienst. Damit verbinden Sie sich verschlüsselt mit Ihrem Server oder privaten Netzwerk.',
    privadaNunca:
      'Der private Schlüssel wird auf Ihrem Computer erzeugt und verlässt ihn nie: Er wird weder angezeigt noch an diesen Bildschirm gesendet.',
    guiaTitulo: 'So funktioniert WireGuard hier',
    guia1:
      'WireGuard ist ein modernes VPN: Es verbindet Ihren Computer über einen verschlüsselten Tunnel mit einem anderen Endpunkt (einem Server oder Netzwerk).',
    guia2:
      'Beim ERSTELLEN eines Tunnels erzeugt WolfCore Dev das Schlüsselpaar auf Ihrem Computer. Der private Schlüssel wird geschützt gespeichert und nicht angezeigt; kopieren Sie den ÖFFENTLICHEN Schlüssel und geben Sie ihn dem Server.',
    guia3:
      'Beim IMPORTIEREN einer `.conf` wird eine bereinigte Kopie gespeichert. Enthält die Datei Systembefehle (PostUp/PreUp/PostDown/PreDown), werden sie Ihnen gezeigt, aber aus Sicherheitsgründen NICHT ausgeführt.',
    guia4:
      'Das AKTIVIEREN eines Tunnels installiert ihn als Windows-Dienst und benötigt Administratorrechte. Name und Ziel (Endpoint) werden vorher bestätigt.',
    guia5:
      'Das Programm WireGuard muss auf dem Computer installiert sein (von der offiziellen Website). WolfCore Dev prüft vorher dessen Signatur.',
    necesitaInstalar:
      'Zum Aktivieren von Tunneln muss das Programm WireGuard auf dem Computer installiert sein.',
    enlaceDescarga: 'WireGuard herunterladen (offizielle Website)',

    tusTuneles: 'Ihre Tunnel',
    sinTuneles: 'Noch keine Tunnel. Erstellen Sie einen oder importieren Sie eine `.conf`-Datei.',
    estadoActivo: 'Aktiv',
    estadoInactivo: 'Inaktiv',
    estadoAusente: 'Nicht installiert',
    activar: 'Aktivieren',
    desactivar: 'Deaktivieren',
    verDetalle: 'Details ansehen',

    crearTitulo: 'Tunnel erstellen',
    importarTitulo: '.conf importieren',

    nombre: 'Tunnelname',
    nombreEjemplo: 'zuhause, büro…',
    nombreAyuda:
      'Buchstaben, Zahlen und „-“, „_“, „.“ (bis 32). Das wird der Name des Windows-Dienstes.',
    direcciones: 'Adressen (Address)',
    direccionesAyuda: 'Ihre IP im VPN, z. B. 10.0.0.2/32. Mehrere mit Kommas trennen.',
    dns: 'DNS (optional)',
    dnsAyuda: 'DNS-Server des VPN, z. B. 1.1.1.1. Mehrere mit Kommas trennen.',
    listenPort: 'Abhör-Port (optional)',
    peerTitulo: 'Gegenstelle (Peer)',
    clavePublicaPeer: 'Öffentlicher Schlüssel des Servers',
    endpoint: 'Endpoint (Host:Port)',
    endpointAyuda: 'Die öffentliche Adresse des Servers, z. B. vpn.beispiel.com:51820.',
    allowedIPs: 'Erlaubte IPs (AllowedIPs)',
    allowedIpsAyuda: 'Welcher Verkehr durch das VPN geht. 0.0.0.0/0, ::/0 sendet alles.',
    presharedKey: 'Vorgeteilter Schlüssel (optional)',
    crear: 'Tunnel erstellen',
    creado:
      'Tunnel erstellt. Geben Sie diesen ÖFFENTLICHEN Schlüssel an den Server, um die Verbindung abzuschließen:',
    copiarPublica: 'Öffentlichen Schlüssel kopieren',
    privadaGuardada:
      'Der private Schlüssel wurde auf Ihrem Computer geschützt gespeichert; er wird nie angezeigt.',
    listo: 'Fertig',

    pegar: 'Fügen Sie hier den Inhalt der `.conf`-Datei ein',
    revisar: 'Prüfen',
    revisionTitulo: 'Das wird importiert:',
    comandosAviso:
      'Die Datei enthält Systembefehle (PostUp/PreUp/PostDown/PreDown). Aus Sicherheitsgründen werden sie NICHT ausgeführt:',
    importarGuardar: 'Importieren und speichern',
    importado: 'Tunnel importiert.',

    detalleTitulo: 'Tunnel-Details',
    clavePublica: 'Öffentlicher Schlüssel',
    clavePrivada: 'Privater Schlüssel (verborgen)',

    borrarConfirma:
      'Der gespeicherte Tunnel wird gelöscht. Ein bereits aktiver Tunnel wird dadurch nicht deaktiviert; deaktivieren Sie ihn ggf. vorher.',

    activarTitulo: 'Tunnel aktivieren',
    activarTexto: (nombre: string, endpoint: string): string =>
      `„${nombre}“ wird aktiviert und verbindet sich mit ${endpoint}. Windows fragt nach Administratorrechten.`,
    activarSinEndpoint: (nombre: string): string =>
      `„${nombre}“ wird aktiviert. Windows fragt nach Administratorrechten.`,
    activarOk: 'Aktivieren',
    activado: 'Tunnel aktiviert.',
    desactivado: 'Tunnel deaktiviert.',
    errorActivar: 'Der Tunnel konnte nicht aktiviert werden.',
    errorDesactivar: 'Der Tunnel konnte nicht deaktiviert werden.',
    noCopiado: 'Kopieren nicht möglich.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'WireGuard-Tunnel erstellen oder importieren und als Windows-Dienst aktivieren.',
  },
};
