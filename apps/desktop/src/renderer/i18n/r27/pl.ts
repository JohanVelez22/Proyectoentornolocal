import type { TextosR27 } from './es';

export const r27Pl: TextosR27 = {
  solucionar: {
    solucionar: 'Napraw',
    todo: (n: number): string => `Napraw wszystko (${n})`,
    env: 'Otwórz zmienne (.env)',
    encargo: (x: string): string =>
      `Napraw te problemy w kodzie projektu ${x}. Zmień tylko to, co konieczne, i powiedz, co zmieniono:`,
    encargoRecorrido: (x: string): string =>
      `Ścieżka „${x}” kończy się błędem na stronie. Popraw kod projektu, aby działała:`,
    queHara: 'Otwiera „Edytuj z AI” z właściwymi plikami: zobaczysz każdą zmianę przed zapisaniem.',
    claveLocal:
      'W tym pliku zapisano klucz, więc nie jest wysyłany do internetu. Wybierz model na tym komputerze i naciśnij Wyślij.',
    envNota:
      '.env zostanie dodany do .gitignore. Jeśli .env trafił już do repozytorium, usuń go poleceniem „git rm --cached .env” i zmień klucze.',
    historial: 'Naprawione stąd',
    historialNota: 'Sprawdź ponownie, czy już się nie pojawiają.',
    verCambios: 'Zobacz zmiany',
    pendiente: (n: number): string => `Do decyzji: ${n}`,
    aplicado: 'Zastosowano',
    resuelto: 'Sprawdzone: już się nie pojawia',
    sigue: 'Zastosowano, ale nadal się pojawia',
    sinCambios: 'Bez zmian',
    volver: 'Sprawdź ponownie',
    vieneDe: (x: string): string => `Naprawianie: ${x}`,
    enCurso: 'W tym projekcie trwa już zmiana. Gdy się skończy, naciśnij Wyślij.',
  },
  permiso: {
    titulo: 'WolfCore Dev potrzebuje Państwa zgody',
    motivos: {
      hosts:
        'Zapisanie domen projektów w pliku hosts komputera, aby można było otwierać je po nazwie.',
      cortafuegos: 'Zmiana reguł zapory, które wpuszczały połączenia do programów WolfCore Dev.',
      servicio: 'Zatrzymanie usługi systemowej.',
      proceso: 'Zamknięcie procesu chronionego przez system.',
      memoria: 'Opróżnienie pamięci, którą system trzyma w gotowości.',
      variables: 'Zmiana zmiennych środowiskowych całego komputera.',
      sistema: 'Instalacja lub włączenie składnika systemu.',
      general: 'Wprowadzenie w systemie zmiany, o którą właśnie poproszono.',
    },
    windows:
      'Po naciśnięciu „Zezwól” Windows otworzy swoje okno zabezpieczeń, aby to potwierdzić. Pojawi się tam nazwa „Windows PowerShell”: to narzędzie Windows, którym WolfCore Dev wprowadza zmianę bez otwierania konsoli. Proszę nacisnąć „Tak”.',
    unix: 'Po naciśnięciu „Zezwól” system otworzy własne okno i poprosi o hasło. WolfCore Dev nigdy go nie widzi.',
    permitir: 'Zezwól',
  },
  comprobado: { resuelto: 'Sprawdzono: problem rozwiązany', sigue: 'Sprawdzono: bez zmian' },
  editorIa: {
    ia: 'AI',
    mostrar: 'Pokaż panel AI',
    ocultar: 'Ukryj panel AI',
    cambios: 'Zmiany AI',
    abrir: 'Otwórz w edytorze',
    sinGuardar: (x: string): string =>
      `W ${x} są niezapisane zmiany. AI czyta zapisaną wersję: proszę je zapisać przed zadaniem pytania.`,
    pista:
      'AI widzi otwarty plik. Proszę zaznaczyć wiersze i nacisnąć Ctrl+L, aby zapytać tylko o nie.',
  },
  conexion: {
    mejoraClasica:
      'Powiększanie metodą klasyczną (Lanczos): ostro i na Twoim komputerze, bez zmyślania szczegółów.',
    tipo: 'Z czym się łączysz?',
    ssh: 'Linux lub VPS (SSH)',
    rdp: 'Windows (pulpit)',
    buscar: 'Szukaj serwera…',
    sinResultados: 'Żaden serwer nie pasuje.',
    grupo: 'Grupa (opcjonalnie)',
    grupoEjemplo: 'Klienci, Produkcja…',
    guardarYRecordar: 'Zapisz ten serwer i zapamiętaj hasło (zaszyfrowane)',
    pantalla: 'Ekran',
    pantallas: {
      completa: 'Pełny ekran',
      monitores: 'Wszystkie monitory',
      ventana: (x: string): string => `Okno ${x}`,
    },
    administrar: 'Dołącz do sesji administracyjnej serwera',
    rdpAyuda:
      'Pulpit zdalny systemu otwiera się we własnym oknie, ze wspólnym schowkiem. Na serwerze musi być włączony Pulpit zdalny.',
    abierto: {
      puesta: 'Pulpit zdalny otwarty: loguje się Twoim użytkownikiem i hasłem.',
      sistema:
        'Pulpit zdalny otwarty: Windows używa hasła zapisanego już wcześniej dla tego serwera. Aby je zmienić, otwórz Menedżera poświadczeń systemu Windows.',
      pedira: 'Pulpit zdalny otwarty: wpisz hasło w oknie, które się pojawiło.',
    },
    faltan: 'Wpisz serwer i użytkownika.',
    archivos: {
      motivoSinCarpeta: 'Najpierw otwórz folder.',
      motivoSinNombre: 'Wpisz nazwę.',
      motivoSinRuta: 'Wpisz adres zasobu.',
      boton: 'Pliki',
      titulo: 'Pliki serwera',
      carpeta: 'Folder na serwerze',
      arriba: 'Folder nadrzędny',
      recargar: 'Odczytaj ponownie',
      nueva: 'Nowy folder',
      subir: 'Wyślij pliki',
      bajar: 'Pobierz',
      renombrar: 'Zmień nazwę',
      nombre: 'Nazwa',
      vacia: 'Ten folder jest pusty.',
      leyendo: 'Odczytywanie folderu…',
      recortada: (x: number): string => `Plików jest więcej: pokazano pierwsze ${x}.`,
      subidos: (x: number): string => `Wysłane pliki: ${x}`,
      existe: (x: string): string => `„${x}” już jest na serwerze. Zastąpić?`,
      reemplazar: 'Zastąp',
      omitir: 'Pomiń',
      borrarTitulo: (x: string): string => `Usuń „${x}” z serwera`,
      borrarTexto:
        'Zostanie usunięte z serwera i nie można tego cofnąć. Folder jest usuwany tylko wtedy, gdy jest pusty.',
      dosPaneles: {
        paneles: 'Dwa panele',
        esteEquipo: 'Ten komputer',
        servidor: 'Serwer',
        alServidor: 'Kopiuj na serwer',
        aqui: 'Kopiuj tutaj',
        copiados: 'Skopiowano',
        elige: 'Wybierz pliki do skopiowania.',
        unidades: 'Dyski',
        aPapelera: 'Trafia do kosza; można go stamtąd przywrócić.',
        recursoRed: 'Zasób sieciowy',
        quitar: 'Usuń',
        conectar: 'Połącz przez Windows',
        smbPista: 'Wpisz adres zasobu; system poprosi o logowanie. Nie włączaj SMB1.',
      },
    },
  },
  google: {
    agendaVacia: 'Twój kalendarz nie ma jeszcze własnych wydarzeń do wysłania.',
  },
};
