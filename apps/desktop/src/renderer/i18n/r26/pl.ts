/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Pl: TextosR26 = {
  recorridos: {
    noMientrasCorre: 'Nie można usunąć, gdy przebieg jest uruchomiony.',
    paraguas: {
      titulo: 'Sprawdź projekt',
      funcionamiento: 'Działanie',
      seguridad: 'Bezpieczeństwo',
    },
    titulo: 'Scenariusze',
    intro:
      'Testy, które przechodzą przez Twoją lokalną witrynę tak, jak zrobiłby to człowiek: każdy krok zostawia zrzut ekranu, a jeśli coś się nie powiedzie, wskazujemy, na którym kroku i jak to naprawić.',
    aviso:
      'Uruchamiają się wyłącznie wobec lokalnej witryny projektu. Testowe dane logowania są zapisywane zaszyfrowane osobno, nigdy wewnątrz pliku scenariusza.',
    sinRecorridos: 'Ten projekt nie ma jeszcze scenariuszy.',
    sinRecorridosNota:
      'Utwórz jeden lub opisz go SI. Są zapisywane jako czytelne pliki .md w folderze .wolfcore/recorridos, aby wersjonować je razem z projektem.',
    paso: 'krok',
    pasos: 'kroki',
    noSePudoLeer: 'Nie udało się odczytać tego scenariusza',
    correr: 'Uruchom',
    correrTodos: 'Uruchom wszystkie',
    nuevo: 'Nowy scenariusz',
    generarIa: 'Wygeneruj z SI',
    probarIa: 'Przetestuj z SI',
    ia: {
      describe: 'Opisz zwykłym językiem przebieg, który chcesz przetestować',
      marcador:
        'Na przykład: wejdź na /login, wpisz e-mail i hasło, kliknij «Zaloguj» i sprawdź, że pojawia się «Panel».',
      generar: 'Utwórz przebieg',
      generado: 'Przebieg utworzony. Sprawdź go i przetestuj.',
      errorGenerar: 'Nie udało się utworzyć przebiegu. Spróbuj opisać go dokładniej.',
      probar: 'Przetestuj',
      probado: 'Przebieg przetestowany i zapisany. Sprawdź go.',
      errorProbar: 'Nie udało się ukończyć testu. Opisz go dokładniej.',
      avisoNubePaginas:
        'Zawartość Twoich lokalnych stron zostanie wysłana do {proveedor}. Kontynuować?',
    },
    informeAgente: 'Utworzone przez «Testuj z AI»',
    credenciales: {
      titulo: 'Testowe dane logowania projektu',
      descripcion:
        'Aby «Testuj z AI» mogło się zalogować. Przechowywane w postaci zaszyfrowanej na Twoim urządzeniu; AI odwołuje się do nich tylko po nazwie i nigdy nie widzi wartości.',
      campo: 'Nazwa (np. użytkownik, hasło)',
      valor: 'Wartość',
      vacias: 'Brak testowych danych logowania.',
    },
    detener: 'Zatrzymaj',
    borrar: 'Usuń',
    confirmarBorrar:
      'Usunąć scenariusz «{nombre}»? Jego testowe dane logowania również zostaną usunięte.',
    corriendo: 'Odtwarzanie «{nombre}»…',
    pasoActual: 'Krok {n}',
    exito: 'Wszystkie kroki zaliczone.',
    falloEn: 'Niepowodzenie na kroku {n}.',
    rechazado: 'Nie można uruchomić: {motivo}',
    comoArreglar: 'Jak to naprawić',
    descripcionPaso: {
      ir: 'Przejdź do {ruta}',
      pulsar: 'Kliknij «{objetivo}»',
      escribir: 'Wpisz w «{campo}»',
      escribirSecreto: 'Wpisz testowe dane logowania w «{campo}»',
      verTexto: 'Sprawdź, czy pojawia się «{texto}»',
      verEstado: 'Sprawdź kod odpowiedzi {codigo}',
      esperar: 'Poczekaj {ms} ms',
    },
    evidenciaTitulo: 'Zrzuty ekranu',
    borrarCapturas: 'Usuń zrzuty ekranu',
    capturasBorradas: 'Zrzuty ekranu usunięte.',
    copiarInforme: 'Kopiuj raport',
    informeCopiado: 'Raport skopiowany.',
    nombreNuevo: 'Nowy scenariusz',
    nuevoCreado: 'Scenariusz utworzony. Edytuj go w .wolfcore/recorridos, aby dodać kroki.',
    iaProximamente: 'Pomoc SI dla scenariuszy pojawia się w tej samej wersji.',
  },
};
