import type { TextosP7 } from './es';

/** P7 (pl). Misma forma que `es.ts`. */
export const p7Pl: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'Rozwiązanie jest pokazywane po {intentos} próbach. Wcześniej można poprosić o wskazówkę.',
    'herramientas.juego_sin_confirmar':
      'Proszę potwierdzić przed usunięciem postępów: tej operacji nie można cofnąć.',
  },
  ui: {
    modos: {
      editor: 'Wolny edytor',
      guiados: 'Zadania z przewodnikiem',
      repaso: 'Szybka powtórka',
    },
    editor: {
      sqlAyuda:
        'SQL działa na tymczasowej bazie SQLite w pamięci, nigdy na Państwa prawdziwych bazach. Jeśli potrzebne są tabele, proszę utworzyć je w polu „Standardowe wejście”.',
      goAyuda:
        'Go jest kompilowany przed uruchomieniem: za pierwszym razem może to potrwać dłużej.',
      compilacion: 'Program się nie skompilował. Oto komunikat kompilatora:',
      instalar: 'Zainstaluj',
      faltaSql:
        'SQL korzysta z SQLite dołączonego do Pythona. Proszę zainstalować Pythona, aby z niego korzystać.',
      faltaBash:
        'Bash nie jest instalowany z WolfCore Dev: jest częścią Git dla Windows (git-scm.com). Proszę go zainstalować i ponownie otworzyć to narzędzie.',
    },
    intro:
      'Proszę napisać program, który odczyta wejście i wypisze odpowiedź. Jest uruchamiany na tym komputerze z każdym testem zadania, a jego wyjście jest porównywane z oczekiwanym.',
    marcador: {
      aria: 'Państwa postępy',
      puntos: 'Punkty',
      racha: 'Seria dni',
      mejor: 'Najlepsza: {n}',
      retos: 'Rozwiązane zadania',
      de: '{a} z {b}',
      insignias: 'Odznaki',
      faltan: 'Brakuje {n} pkt do rangi {rango}',
      rangoMaximo: 'Osiągnięto najwyższą rangę',
    },
    rangos: ['Uczeń', 'Praktyk', 'Kompetentny', 'Zaawansowany', 'Mistrz'],
    sonido: 'Dźwięk po rozwiązaniu zadania',
    reiniciar: {
      boton: 'Usuń postępy',
      titulo: 'Usunąć wszystkie postępy?',
      texto:
        'Zostaną usunięte punkty, serie, odznaki i rozwiązane zadania. Tej operacji nie można cofnąć.',
      confirmar: 'Usuń postępy',
      cancelar: 'Anuluj',
      hecho: 'Postępy usunięte.',
      motivo: 'Nie ma jeszcze postępów do usunięcia.',
    },
    mapa: {
      lenguajes: 'Język',
      aria: 'Zadania: {lenguaje}',
      niveles: {
        n1: 'Podstawowy',
        n2: 'Średni',
        n3: 'Zaawansowany',
      },
      estados: {
        superado: 'Rozwiązane',
        abierto: 'Dostępne',
        bloqueado: 'Zablokowane',
      },
      nodo: 'Zadanie {n}: {titulo}. {estado}',
      sinInstalar: 'Nie zainstalowano',
    },
    reto: {
      cabecera: 'Zadanie {n} · {nivel}',
      puntos: '{n} pkt',
      enIngles:
        'Treść tego zadania nie została jeszcze przetłumaczona na Państwa język: jest wyświetlana po angielsku.',
      ejemplos: 'Przykłady',
      datos: 'Dane przykładowe',
      entrada: 'Wejście',
      esperado: 'Oczekiwane wyjście',
      obtenido: 'Państwa wyjście',
      sinSalida: '(nic)',
      editorAria: 'Kod zadania',
      comprobar: 'Sprawdź',
      comprobando: 'Sprawdzanie…',
      detener: 'Zatrzymaj',
      restablecer: 'Przywróć kod',
      pista: 'Poproś o wskazówkę ({n} z {total})',
      sinPistas: 'Wszystkie wskazówki do tego zadania zostały już pokazane.',
      pistaTitulo: 'Wskazówka {n}',
      pistaCoste: 'Każda wskazówka odejmuje 20% punktów za zadanie.',
      verSolucion: 'Pokaż rozwiązanie',
      solucion: 'Rozwiązanie',
      solucionMotivo: 'Dostępne po {n} próbach.',
      solucionCoste:
        'Jeśli rozwiązanie zostanie wyświetlone przed rozwiązaniem zadania, zadanie da tylko 10% punktów.',
      usarSolucion: 'Kopiuj do edytora',
      vacio: 'Proszę napisać kod przed sprawdzeniem.',
      instaleMotivo: 'Proszę zainstalować {lenguaje}, aby sprawdzić to zadanie.',
      atajo: 'Ctrl+Enter sprawdza',
      siguiente: 'Następne zadanie',
      bloqueado: 'Proszę rozwiązać jedno z poprzednich zadań, aby otworzyć to.',
    },
    resultado: {
      resumen: 'Zaliczone testy: {a} z {b}',
      superado: 'Zadanie rozwiązane',
      ganados: '+{n} pkt',
      yaSuperado: 'To zadanie zostało już rozwiązane: nie daje ponownie punktów.',
      compilacion: 'Program się nie skompilował',
      detenido: 'Sprawdzanie zatrzymane. Nie liczy się jako próba.',
      prueba: 'Test {n}',
      oculta: 'ukryty',
      estados: {
        pasa: 'Poprawny',
        falla: 'Inne wyjście',
        error: 'Zakończony błędem',
        plazo: 'Przekroczono czas',
        detenido: 'Zatrzymany',
        sin_ejecutar: 'Nie uruchomiono',
      },
      error: 'Błąd',
      ocultaAyuda:
        'Ukryte testy nie pokazują swoich danych: proszę sprawdzić przypadki brzegowe z treści zadania.',
      nuevaInsignia: 'Nowa odznaka: {nombre}',
      subeRango: 'Nowa ranga: {nombre}',
    },
    insignias: {
      titulo: 'Odznaki',
      obtenida: 'Zdobyta',
      pendiente: 'Do zdobycia',
      lista: {
        primerReto: {
          nombre: 'Pierwszy krok',
          como: 'Proszę rozwiązać pierwsze zadanie.',
        },
        sinPistas: {
          nombre: 'Bez pomocy',
          como: 'Proszę rozwiązać 5 zadań bez wskazówek.',
        },
        alPrimero: {
          nombre: 'Za pierwszym razem',
          como: 'Proszę rozwiązać 3 zadania przy pierwszej próbie.',
        },
        dificil: {
          nombre: 'Duże wyzwanie',
          como: 'Proszę rozwiązać zadanie zaawansowane bez podglądania rozwiązania.',
        },
        poliglota: {
          nombre: 'Poliglota',
          como: 'Proszę rozwiązać zadania w 3 różnych językach.',
        },
        lenguajeCompleto: {
          nombre: 'Pełna mapa',
          como: 'Proszę rozwiązać wszystkie zadania z jednego języka.',
        },
        racha3: {
          nombre: 'Wytrwałość',
          como: 'Proszę rozwiązywać zadania przez 3 dni z rzędu.',
        },
        racha7: {
          nombre: 'Pełny tydzień',
          como: 'Proszę rozwiązywać zadania przez 7 dni z rzędu.',
        },
        puntos100: {
          nombre: '100 punktów',
          como: 'Proszę zdobyć 100 punktów.',
        },
        puntos300: {
          nombre: '300 punktów',
          como: 'Proszę zdobyć 300 punktów.',
        },
      },
    },
    cargando: 'Wczytywanie zadań…',
  },
};
