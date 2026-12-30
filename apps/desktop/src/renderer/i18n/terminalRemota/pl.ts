import type { TextosTerminalRemota } from './es';

const prPl = new Intl.PluralRules('pl');
const plural = (n: number, one: string, few: string, many: string): string => {
  const cat = prPl.select(n);
  return `${n} ${cat === 'one' ? one : cat === 'few' ? few : many}`;
};

export const terminalRemotaPl: TextosTerminalRemota = {
  lista: {
    nombre: 'Połączenie zdalne (SSH, pulpit i pliki)',
    descripcion:
      'Połącz się z serwerem lub VPS przez IP, użytkownika i hasło: terminal SSH, pliki serwera i pulpit Windows, z zapisanymi serwerami w grupach.',
  },
  codigos: {
    'terminal.host_invalido': 'Serwer nie jest prawidłową nazwą ani adresem IP.',
    'terminal.puerto_invalido': 'Port musi mieścić się w zakresie od 1 do 65535.',
    'terminal.usuario_invalido':
      'Nazwa użytkownika jest nieprawidłowa (litery, cyfry oraz . _ - @ \\ $).',
    'terminal.sesion_no_existe': 'Ta sesja już nie istnieje.',
    'terminal.demasiadas_sesiones':
      'Otwartych sesji: {maximo}. Należy zamknąć jedną, aby otworzyć kolejną.',
    'terminal.demasiados_hosts':
      'Zapisanych serwerów: {maximo}. Należy usunąć jeden, aby zapisać kolejny.',
    'terminal.host_no_existe': 'Ten serwer nie jest już zapisany.',
    'terminal.confirmacion_requerida': 'Należy potwierdzić działanie w oknie WolfCore Dev.',
    'terminal.escritura_grande': 'Wklejana treść jest zbyt duża.',
    'terminal.conexion_rechazada':
      'Serwer odrzucił połączenie: należy sprawdzić port oraz to, czy usługa jest uruchomiona.',
    'terminal.host_desconocido': 'Nie znaleziono tego serwera: należy sprawdzić nazwę (DNS).',
    'terminal.plazo': 'Serwer nie odpowiedział na czas.',
    'terminal.conexion_cortada': 'Połączenie zostało przerwane.',
    'terminal.red': 'Nie udało się połączyć z serwerem.',
    'ssh.autenticacion_fallo':
      'Serwer nie zaakceptował danych logowania (użytkownik, hasło lub klucz).',
    'ssh.contrasena_no_coincide':
      'Zapamiętane hasło należy do innego serwera lub użytkownika: należy je wpisać dla tego celu.',
    'ssh.contrasena_requerida': 'Należy wpisać hasło.',
    'ssh.clave_no_elegida': 'Należy wybrać plik klucza prywatnego.',
    'ssh.clave_ilegible': 'Wybrany plik nie jest prawidłowym kluczem prywatnym.',
    'ssh.frase_requerida': 'Klucz prywatny jest chroniony hasłem.',
    'ssh.frase_incorrecta': 'Hasło klucza jest nieprawidłowe.',
    'ssh.agente_no_disponible':
      'Nie udało się użyć agenta SSH: należy sprawdzić, czy usługa OpenSSH Authentication Agent (lub Pageant) jest uruchomiona i zawiera klucze.',
    'ssh.huella_cambiada':
      'Odcisk klucza serwera się zmienił: połączenie zostało zablokowane, ponieważ może to być atak.',
    'ssh.huella_rechazada': 'Odcisk klucza serwera nie został uznany za zaufany: nie połączono.',
    'ssh.shell_fallo': 'Serwer nie otworzył sesji terminala.',
    'cast.invalido': 'Plik nie jest prawidłowym nagraniem asciicast (.cast).',
    'cast.demasiado_grande': 'Nagranie przekracza limit {megas} MB.',
    'cast.sin_grabacion': 'Brak nagrania do zapisania.',
    'cast.ya_grabando': 'Ta sesja jest już nagrywana.',
    'asciinema.servidor_invalido':
      'Serwer asciinema jest nieprawidłowy: należy podać adres https bez ścieżki (na przykład https://asciinema.org).',
    'asciinema.no_autorizado': 'Serwer asciinema nie zaakceptował tego komputera.',
    'asciinema.cuenta_requerida':
      'Serwer wymaga powiązania tego komputera z kontem: należy kliknąć „Powiąż z moim kontem” i spróbować ponownie.',
    'asciinema.demasiado_grande': 'Nagranie jest większe, niż pozwala serwer.',
    'asciinema.rechazado': 'Serwer odrzucił nagranie (nieprawidłowy format).',
    'asciinema.fallo': 'Serwer asciinema odpowiedział błędem ({estado}).',
    'asciinema.red': 'Nie udało się połączyć z serwerem asciinema.',
    'asciinema.respuesta_invalida': 'Odpowiedź serwera asciinema jest nieprawidłowa.',
  },
  ui: {
    pestanaSesiones: 'Sesje',
    pestanaReproductor: 'Odtwarzacz',
    nuevaConexion: 'Nowe połączenie',
    cerrarPestana: 'Zamknij kartę',
    guardados: 'Zapisane serwery',
    sinGuardados: 'Nie ma jeszcze zapisanych serwerów.',
    importarPutty: 'Importuj z PuTTY',
    puttyTitulo: 'Sesje zapisane w PuTTY',
    puttyAyuda:
      'Należy wybrać te, które mają zostać zapisane tutaj. Kopiowane są serwer, port, użytkownik i ścieżka klucza; nigdy hasła.',
    puttyVacio: 'Nie znaleziono sesji SSH ani Telnet zapisanych w PuTTY.',
    puttyImportar: (n: number) => `Importuj ${plural(n, 'sesję', 'sesje', 'sesji')}`,
    puttyHecho: (n: number) => `Zaimportowano ${plural(n, 'sesję', 'sesje', 'sesji')}.`,
    protocolo: 'Protokół',
    servidor: 'Serwer',
    servidorPlaceholder: 'serwer.example.com lub 192.168.1.10',
    puerto: 'Port',
    usuario: 'Użytkownik',
    autenticacion: 'Uwierzytelnianie',
    authContrasena: 'Hasło',
    authClave: 'Klucz prywatny',
    authAgente: 'Agent SSH',
    contrasena: 'Hasło',
    contrasenaAyuda:
      'Używane do tego połączenia i niezapisywane, chyba że zaznaczono „Zapamiętaj”.',
    recordar: 'Zapamiętaj hasło na tym komputerze (zaszyfrowane)',
    contrasenaGuardada: 'Dla tego serwera zapamiętano hasło.',
    olvidarContrasena: 'Zapomnij hasło',
    contrasenaOlvidada: 'Hasło zapomniane',
    clave: 'Plik klucza',
    elegirClave: 'Wybierz…',
    sinClave: 'Nie wybrano klucza',
    claveAyuda:
      'ed25519, ECDSA lub RSA (OpenSSH, PEM lub PuTTY .ppk). Jeśli klucz ma hasło, zostanie o nie poproszone przy łączeniu i nie zostanie zapisane.',
    agente: 'Agent',
    agenteOpenssh: 'OpenSSH (usługa Windows)',
    agentePageant: 'Pageant (PuTTY)',
    keepalive: 'Podtrzymuj połączenie (keep-alive)',
    nombre: 'Nazwa',
    nombrePlaceholder: 'Mój serwer',
    guardar: 'Zapisz serwer',
    guardado: 'Serwer zapisany',
    conectar: 'Połącz',
    editar: 'Edytuj',
    borrar: 'Usuń',
    borrarTitulo: 'Usuń serwer',
    borrarTexto: (n: string) =>
      `Zostanie usunięty „${n}” wraz z zapamiętanym hasłem, jeśli istnieje. Znane odciski kluczy zostaną zachowane.`,
    avisoTelnetTitulo: 'Telnet niczego nie szyfruje',
    avisoTelnet:
      'Wszystko, co zostanie wpisane, łącznie z nazwami użytkowników i hasłami, jest przesyłane przez sieć otwartym tekstem. Należy go używać tylko w zaufanych sieciach, aby sprawdzić, czy port odpowiada, lub do komunikacji ze starymi urządzeniami.',
    fases: {
      conectando: 'Łączenie…',
      huella: 'Weryfikowanie serwera…',
      autenticando: 'Uwierzytelnianie…',
      conectado: 'Połączono',
      cerrado: 'Rozłączono',
    },
    grabar: 'Nagrywaj',
    detener: 'Zatrzymaj nagrywanie',
    grabando: 'Nagrywanie',
    buscar: 'Szukaj',
    buscarPlaceholder: 'Szukaj w terminalu',
    anterior: 'Poprzedni',
    siguiente: 'Następny',
    copiar: 'Kopiuj',
    pegar: 'Wklej',
    copiado: 'Skopiowano do schowka',
    sinSeleccion: 'Aby skopiować tekst, należy zaznaczyć go w terminalu.',
    reconectar: 'Połącz ponownie',
    cerrarSesion: 'Zamknij sesję',
    atajos:
      'Ctrl+Shift+C kopiuje, a Ctrl+Shift+V wkleja (Ctrl+C nadal przerywa polecenie na serwerze).',
    guardadaNoAplica: (destino: string) =>
      `Zapamiętane hasło dotyczy ${destino}: po zmianie serwera, portu lub użytkownika nie jest używane. Należy je wpisać lub ponownie wybrać zapisany serwer.`,
    enlaceTitulo: 'Otwórz link',
    enlaceTexto: 'Ten adres zostanie otwarty w przeglądarce:',
    enlaceAbrir: 'Otwórz w przeglądarce',
    pegarControl: (n: number) =>
      `Usunięte z wklejonego tekstu znaki sterujące (np. ESC), bo mogłyby manipulować terminalem: ${n}.`,
    huellaNuevaTitulo: 'Pierwsze połączenie z tym serwerem',
    huellaNuevaTexto:
      'WolfCore Dev nie zna jeszcze klucza tego serwera. Przed zaufaniem należy porównać odcisk z tym, który podał administrator serwera (na przykład za pomocą „ssh-keygen -lf” na serwerze).',
    huellaServidor: 'Serwer',
    huellaAlgoritmo: 'Typ klucza',
    huellaHuella: 'Odcisk SHA256',
    confiar: 'Ufaj i połącz',
    noConfiar: 'Nie ufaj',
    huellaCambiadaTitulo: 'Odcisk klucza serwera SIĘ ZMIENIŁ: połączenie zablokowane',
    huellaCambiadaTexto:
      'Klucz tego serwera nie jest tym, który zapisano za pierwszym razem. Serwer mógł zostać zainstalowany ponownie lub jego klucz zmieniony, ale może to być również atak (ktoś podszywa się pod serwer). Nie należy kontynuować bez potwierdzenia u administratora serwera.',
    huellaAnterior: 'Zapisany odcisk',
    huellaNueva: 'Odcisk przedstawiony teraz',
    borrarHuella: 'Usuń stary odcisk',
    borrarHuellaTitulo: 'Usunąć zapisany odcisk?',
    borrarHuellaTexto:
      'Należy to zrobić tylko wtedy, gdy administrator serwera potwierdził zmianę klucza. Przy następnym połączeniu trzeba będzie potwierdzić nowy odcisk.',
    huellaBorrada: 'Odcisk usunięty. Należy połączyć się ponownie, aby zweryfikować nowy.',
    fraseTitulo: 'Hasło klucza',
    fraseTexto:
      'Klucz prywatny jest chroniony. Należy wpisać jego hasło: jest używane tylko do tego połączenia i nie jest zapisywane.',
    frase: 'Hasło klucza',
    contrasenaTitulo: (destino: string) => `Hasło dla ${destino}`,
    aceptar: 'OK',
    renombrar: 'Zmień nazwę',
    desbloquear: 'Odblokuj',
    agregar: 'Dodaj',
    cancelar: 'Anuluj',
    pegarTitulo: 'Wklejanie wielu wierszy',
    pegarTexto: (n: number) =>
      `Zostanie wklejonych wierszy: ${n}. Każdy znak nowego wiersza może wykonać polecenie na serwerze.`,
    pegarConfirmar: 'Wklej',
    grabarTitulo: 'Nagrywaj tę sesję',
    grabarTexto:
      'Od teraz wszystko, co pojawi się na ekranie, będzie zapisywane w formacie asciicast (.cast, formacie asciinema), łącznie z wyświetlonymi sekretami (klucze, tokeny, zmienne środowiskowe).',
    grabarEntrada: 'Nagrywaj także to, co wpisuję',
    grabarEntradaAviso:
      'Domyślnie wyłączone: przechwytywałoby to, co jest wpisywane bez echa, na przykład hasła.',
    grabarEmpezar: 'Rozpocznij nagrywanie',
    grabacionTitulo: 'Nagrywanie zatrzymane',
    grabacionResumen: (tiempo: string, kb: number) => `${tiempo} · ${kb} KB`,
    grabacionLlena: 'Nagranie osiągnęło limit rozmiaru i zatrzymało się samoczynnie.',
    grabacionPendiente: 'Istnieje niezapisane nagranie.',
    guardarCast: 'Zapisz .cast…',
    descartar: 'Odrzuć',
    guardadaEn: (ruta: string) => `Nagranie zapisano w ${ruta}`,
    reproducir: 'Odtwórz',
    subir: 'Prześlij do asciinema…',
    abrirCast: 'Otwórz .cast…',
    reproductorVacio:
      'Należy otworzyć nagranie .cast (asciicast v1, v2 lub v3), aby obejrzeć je tutaj.',
    reproducirBoton: 'Odtwórz',
    pausa: 'Pauza',
    velocidad: 'Prędkość',
    saltarSilencios: 'Pomijaj długie przerwy',
    desdeElPrincipio: 'Od początku',
    progreso: 'Postęp',
    sinTitulo: 'Bez tytułu',
    tamanoTerminal: (c: number, f: number) => `${c}×${f}`,
    subirTitulo: 'Prześlij do asciinema',
    subirAviso:
      'Nagranie zostanie opublikowane POZA tym komputerem, na wskazanym serwerze, i może zawierać sekrety, które pojawiły się na ekranie. Należy je przejrzeć przed przesłaniem.',
    titulo: 'Tytuł',
    visibilidad: 'Widoczność',
    visibilidades: {
      unlisted: 'Niepubliczne (tylko przez link)',
      private: 'Prywatne (tylko własne konto)',
      public: 'Publiczne',
    },
    servidorAsciinema: 'Serwer',
    servidorAsciinemaAyuda: 'asciinema.org lub własny (https).',
    revisando: 'Sprawdzanie nagrania…',
    secretosEncontrados: (n: number) =>
      `W tym, co widać na ekranie, znaleziono ${plural(n, 'możliwy sekret', 'możliwe sekrety', 'możliwych sekretów')}. Przed przesłaniem należy przejrzeć nagranie.`,
    sinSecretos: 'Nie znaleziono znanych sekretów (mimo to należy przejrzeć nagranie).',
    conEntrada:
      'To nagranie zawiera to, co zostało wpisane (naciśnięcia klawiszy): może zawierać hasła.',
    vincularTexto:
      'Bez powiązania nagranie jest przesyłane anonimowo, a serwer może je po pewnym czasie usunąć. Aby zachować je na swoim koncie, należy powiązać ten komputer: strona otworzy się w przeglądarce.',
    vincular: 'Powiąż z moim kontem',
    subirConfirmar: 'Prześlij',
    subida: 'Nagranie przesłane',
    copiarEnlace: 'Kopiuj link',
    abrirEnlace: 'Otwórz',
    enlaceCopiado: 'Skopiowano link',
  },
};
