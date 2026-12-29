import type { TextosR28 } from './es';

export const r28Pl: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Utwórz lub zaimportuj tunel WireGuard i włącz go jako usługę systemu Windows. Służy do szyfrowanego łączenia się z Twoim serwerem lub siecią prywatną.',
    privadaNunca:
      'Klucz prywatny jest tworzony na Twoim komputerze i nigdy go nie opuszcza: nie jest pokazywany ani wysyłany na ten ekran.',
    guiaTitulo: 'Jak działa tu WireGuard',
    guia1:
      'WireGuard to nowoczesny VPN: łączy Twój komputer z drugim punktem końcowym (serwerem lub siecią) przez szyfrowany tunel.',
    guia2:
      'Podczas TWORZENIA tunelu WolfCore Dev generuje parę kluczy na Twoim komputerze. Klucz prywatny jest zapisywany w sposób chroniony i nie jest pokazywany; skopiuj klucz PUBLICZNY i przekaż go serwerowi.',
    guia3:
      'Podczas IMPORTU pliku `.conf` zapisywana jest oczyszczona kopia. Jeśli plik zawiera polecenia systemowe (PostUp/PreUp/PostDown/PreDown), są one pokazywane, ale ze względów bezpieczeństwa NIE są wykonywane.',
    guia4:
      'WŁĄCZENIE tunelu instaluje go jako usługę systemu Windows i wymaga uprawnień administratora. Najpierw potwierdzane są nazwa i cel (Endpoint).',
    guia5:
      'Program WireGuard musi być zainstalowany na komputerze (z oficjalnej strony). WolfCore Dev sprawdza wcześniej jego podpis.',
    necesitaInstalar: 'Aby włączać tunele, program WireGuard musi być zainstalowany na komputerze.',
    enlaceDescarga: 'Pobierz WireGuard (oficjalna strona)',
    instalarVerificado: 'Zainstaluj WireGuard (zweryfikowano)',
    instaladoOk: 'WireGuard został zainstalowany.',
    errorInstalar: 'Nie udało się zainstalować WireGuard.',
    yaInstalado: 'WireGuard jest już zainstalowany na tym komputerze.',
    instalarNota:
      'WolfCore Dev pobiera przypiętą oficjalną wersję (1.1.1), sprawdza jej sumę kontrolną i podpis, a następnie instaluje ją z jednym uprawnieniem administratora.',

    tusTuneles: 'Twoje tunele',
    sinTuneles: 'Na razie brak tuneli. Utwórz jeden lub zaimportuj plik `.conf`.',
    estadoActivo: 'Aktywny',
    estadoInactivo: 'Nieaktywny',
    estadoAusente: 'Nie zainstalowano',
    activar: 'Włącz',
    desactivar: 'Wyłącz',
    verDetalle: 'Zobacz szczegóły',

    crearTitulo: 'Utwórz tunel',
    importarTitulo: 'Importuj .conf',

    nombre: 'Nazwa tunelu',
    nombreEjemplo: 'dom, biuro…',
    nombreAyuda:
      'Litery, cyfry oraz „-”, „_”, „.” (do 32). Będzie to nazwa usługi systemu Windows.',
    direcciones: 'Adresy (Address)',
    direccionesAyuda: 'Twój adres IP w sieci VPN, np. 10.0.0.2/32. Kilka oddziel przecinkami.',
    dns: 'DNS (opcjonalnie)',
    dnsAyuda: 'Serwery DNS sieci VPN, np. 1.1.1.1. Kilka oddziel przecinkami.',
    listenPort: 'Port nasłuchu (opcjonalnie)',
    peerTitulo: 'Peer',
    clavePublicaPeer: 'Klucz publiczny serwera',
    endpoint: 'Endpoint (host:port)',
    endpointAyuda: 'Publiczny adres serwera, np. vpn.przyklad.com:51820.',
    allowedIPs: 'Dozwolone adresy IP (AllowedIPs)',
    allowedIpsAyuda: 'Jaki ruch przechodzi przez VPN. 0.0.0.0/0, ::/0 wysyła wszystko.',
    presharedKey: 'Klucz współdzielony (opcjonalnie)',
    crear: 'Utwórz tunel',
    creado: 'Tunel utworzony. Przekaż ten klucz PUBLICZNY serwerowi, aby ukończyć połączenie:',
    copiarPublica: 'Kopiuj klucz publiczny',
    privadaGuardada:
      'Klucz prywatny został zapisany i zabezpieczony na Twoim komputerze; nigdy nie jest pokazywany.',
    listo: 'Gotowe',

    pegar: 'Wklej tutaj zawartość pliku `.conf`',
    revisar: 'Sprawdź',
    revisionTitulo: 'To zostanie zaimportowane:',
    comandosAviso:
      'Plik zawiera polecenia systemowe (PostUp/PreUp/PostDown/PreDown). Ze względów bezpieczeństwa NIE zostaną wykonane:',
    importarGuardar: 'Importuj i zapisz',
    importado: 'Tunel zaimportowany.',

    detalleTitulo: 'Szczegóły tunelu',
    clavePublica: 'Klucz publiczny',
    clavePrivada: 'Klucz prywatny (ukryty)',

    borrarConfirma:
      'Zapisany tunel zostanie usunięty. Nie wyłącza to tunelu, który jest już aktywny; w razie potrzeby wyłącz go najpierw.',

    activarTitulo: 'Włącz tunel',
    activarTexto: (nombre: string, endpoint: string): string =>
      `„${nombre}” zostanie włączony i połączy się z ${endpoint}. Windows poprosi o uprawnienia administratora.`,
    activarSinEndpoint: (nombre: string): string =>
      `„${nombre}” zostanie włączony. Windows poprosi o uprawnienia administratora.`,
    activarOk: 'Włącz',
    activado: 'Tunel włączony.',
    desactivado: 'Tunel wyłączony.',
    errorActivar: 'Nie udało się włączyć tunelu.',
    errorDesactivar: 'Nie udało się wyłączyć tunelu.',
    noCopiado: 'Nie udało się skopiować.',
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
    'wireguard.arch_no_soportada': 'Brak instalatora dla architektury tego komputera.',
    'wireguard.descarga_fallida': 'Nie udało się pobrać instalatora WireGuard.',
    'wireguard.instalador_sha':
      'Pobrany instalator nie zgadza się z przypiętą sumą kontrolną; nie zainstalowano.',
    'wireguard.instalador_firma': 'Podpis instalatora jest nieprawidłowy; nie zainstalowano.',
    'optimizar.ajuste_desconocido': 'Ta opcja optymalizacji nie jest rozpoznawana.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'Tworzenie lub import tuneli WireGuard i włączanie ich jako usługi Windows.',
  },
};
