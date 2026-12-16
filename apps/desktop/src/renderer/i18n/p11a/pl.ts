import type { TextosP11a } from './es';

/** P11a (pl). Misma forma que `es.ts`. */
export const p11aPl: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Otwórz lokalizację',
    mas: 'Więcej działań',
    copiarRuta: 'Kopiuj ścieżkę',
    rutaCopiada: 'Skopiowano ścieżkę',
    abrirTerminal: 'Otwórz terminal tutaj',
    comprimir: 'Kompresuj…',
    descomprimir: 'Rozpakuj…',
    atajos:
      '↑ ↓ — poruszanie; Enter otwiera plik w edytorze lub pokazuje folder w eksploratorze; Esc anuluje lub wraca do tekstu.',
    filtrosActivos:
      'Aktywne są filtry (tylko pliki lub pomiń także): mogą wykluczać szukane elementy.',
    buscarSinFiltros: 'Szukaj bez filtrów',
  },
  comprimir: {
    titulo: 'Kompresja plików i folderów',
    ayuda:
      'Archiwum jest zawsze nowym plikiem: istniejący plik nigdy nie jest nadpisywany, a dowiązania nie są śledzone.',
    pasos: {
      origen: 'Co skompresować',
      opciones: 'Opcje',
      crear: 'Utwórz',
    },
    zona: 'Upuść tutaj pliki lub foldery',
    faltaOrigen: 'Dodaj co najmniej jeden plik lub folder.',
    formato: 'Format',
    noDisponible: 'niedostępny na tym komputerze',
    nivel: 'Poziom kompresji',
    niveles: {
      sin: 'Bez kompresji (tylko pakowanie)',
      rapido: 'Szybki',
      normal: 'Normalny',
      maximo: 'Maksymalny (wolniejszy)',
    },
    contrasena: 'Hasło (opcjonalne)',
    repetir: 'Powtórz hasło',
    noCoinciden: 'Hasła nie są zgodne.',
    contrasenaAyuda:
      'Szyfrowanie AES-256. Hasło nie jest nigdzie zapisywane: po jego utracie zawartości nie da się odzyskać. Nazwy plików pozostają widoczne.',
    contrasenaSoloZip: 'Hasło jest dostępne tylko dla formatu ZIP.',
    partes: 'Podziel na części',
    sinDividir: 'Nie dziel',
    personalizado: 'Inny rozmiar…',
    tamParte: 'Rozmiar każdej części (MB)',
    partesAyuda:
      'Powstają pliki .001, .002… Aby je otworzyć, wybierz dowolny z nich w narzędziu Rozpakuj: zostaną połączone automatycznie.',
    excluir: 'Wyklucz (opcjonalnie)',
    excluirAyuda: 'Nazwy lub wzorce oddzielone przecinkami. Przykład: node_modules, *.log',
    atras: 'Wstecz',
    siguiente: 'Dalej',
    crear: 'Kompresuj…',
    comprimiendo: 'Kompresowanie…',
    cancelar: 'Anuluj',
    resumenElementos: 'Elementy',
    resumenContrasena: 'Hasło',
    si: 'Tak (AES-256)',
    no: 'Nie',
    progreso: '{hechos} z {total} plików · {bytes} z {totalBytes}',
    dividiendo: 'Dzielenie na części…',
    listo: 'Utworzono archiwum: {archivo}',
    listoPartes: 'Utworzono części: {n}. Pierwsza to {archivo}',
    excluidos: 'Wykluczone przez wzorce: {n}.',
    cancelado: 'Anulowano. Nie utworzono żadnego pliku.',
    abrirCarpeta: 'Otwórz folder',
    otro: 'Skompresuj coś innego',
  },
  ayuda: {
    errorTitulo: 'Nie udało się ukończyć',
    pedir: 'Poproś Zen-Pas o pomoc',
    pregunta:
      'Podczas używania „{herramienta}” w WolfCore Dev pojawił się ten błąd: „{error}”. Co on oznacza i jak go naprawić?',
  },
  descomprimir: {
    ayuda:
      'Wybierz archiwum lub upuść je tutaj. Przed rozpakowaniem można obejrzeć zawartość, zaznaczyć elementy do wypakowania i sprawdzić, czy archiwum nie jest uszkodzone. Nic nie jest zapisywane poza folderem docelowym.',
    formatos:
      'Otwiera ZIP (także z hasłem), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz i tar.zst oraz archiwa podzielone na części (.001, .002…). Archiwów 7z i RAR chronionych hasłem nie można tutaj otworzyć.',
    pasos: {
      archivo: 'Archiwum',
      contenido: 'Zawartość i opcje',
      extraer: 'Rozpakuj',
    },
    cifradas: 'Niektóre pozycje są chronione hasłem: wpisz je, aby rozpakować lub przetestować.',
    contrasena: 'Hasło',
    faltaContrasena: 'Wpisz hasło archiwum.',
    conCandado: 'z hasłem',
    soloMarcado: 'Rozpakuj tylko zaznaczone',
    marcados: 'Zaznaczone: {n}',
    marcarTodo: 'Zaznacz wszystko',
    desmarcarTodo: 'Odznacz wszystko',
    faltaSeleccion: 'Zaznacz co najmniej jeden element.',
    colMarca: 'Rozpakuj',
    probar: 'Testuj',
    probando: 'Testowanie…',
    pruebaOk: 'Bez błędów: sprawdzono {archivos} ({bytes}).',
    pruebaMal: 'Archiwum jest uszkodzone. Pozycje z błędami: {n}.',
    pruebaCancelada: 'Test anulowany.',
    conflictos: 'Jeśli plik już istnieje',
    politica: {
      preguntar: 'Pytaj przed nadpisaniem',
      sobrescribir: 'Nadpisz',
      renombrar: 'Zachowaj oba (zmień nazwę nowego)',
      omitir: 'Pomiń już istniejące',
    },
    renombrados: 'Zmieniono nazwę, aby niczego nie nadpisać: {n}.',
    saltados: 'Pominięto, ponieważ już istniały: {n}.',
    abrirCarpeta: 'Otwórz folder',
    nombresTar:
      'W archiwach 7z, RAR i tar litery ze znakami diakrytycznymi mogą wyglądać na tej liście niepoprawnie; po rozpakowaniu nazwy są prawidłowe.',
  },
  origen: {
    sinMarca:
      'Ten plik był oznaczony jako pobrany z internetu, ale folder docelowy nie obsługuje tego oznaczenia (tak bywa na dyskach FAT, exFAT lub sieciowych): {n} plików zostało bez niego i system Windows nie ostrzeże przy ich otwieraniu. Proszę je sprawdzić przed otwarciem lub uruchomieniem.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'Hasło jest nieprawidłowe.',
    'herramientas.descomprimir_falta_contrasena':
      'Archiwum jest chronione hasłem: wpisz je, aby kontynuować.',
    'herramientas.descomprimir_partes': 'Brakuje części archiwum: {nombre}.',
    'herramientas.descomprimir_seleccion': 'Nic nie zaznaczono do rozpakowania.',
    'herramientas.comprimir_formato': 'Ten komputer nie może tworzyć archiwów {formato}.',
    'herramientas.comprimir_sin_confirmar': 'Kompresja nie została potwierdzona.',
    'herramientas.comprimir_invalido': 'Jedna z opcji kompresji jest nieprawidłowa.',
    'herramientas.comprimir_contrasena_formato': 'Hasło jest obsługiwane tylko w formacie ZIP.',
    'herramientas.comprimir_partes':
      'Powstałoby ponad {maximo} części: wybierz większy rozmiar części.',
    'herramientas.comprimir_fallo': 'Nie udało się utworzyć archiwum: {detalle}',
    'herramientas.comprimir_ocupado': 'Kompresja jest już w toku.',
  },
};
