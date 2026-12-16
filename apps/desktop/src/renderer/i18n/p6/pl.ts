import type { TextosP6 } from './es';

/** „Przygotuj lokalną AI”, P6 (pl). Ten sam kształt co `es.ts`. */
export const p6Pl: TextosP6 = {
  titulo: 'Przygotuj lokalną AI',
  intro:
    'Zen-Pas i Czat mogą odpowiadać z Państwa komputera, nie wysyłając niczego do internetu. Ten przewodnik instaluje Ollamę, pobiera modele odpowiednie dla Państwa komputera i przygotowuje je do pracy. Nic nie zostanie pobrane, dopóki Państwo o to nie poproszą.',
  abrir: 'Przygotuj lokalną AI',
  abrirDetalle:
    'Przewodnik w sześciu krokach: instalacja Ollamy, wybór modeli do Państwa komputera i ich test.',
  ahoraNo: 'Nie teraz',
  ahoraNoDetalle: 'Do tego przewodnika można wrócić w każdej chwili w AI › Modele lokalne.',
  terminar: 'Zakończ',
  cargando: 'Odczytywanie komputera…',
  errorLeer: 'Nie udało się odczytać komputera. Proszę nacisnąć „Sprawdź ponownie”.',
  completo:
    'Lokalna AI jest gotowa. Zen-Pas i Czat mogą już odpowiadać bez opuszczania Państwa komputera.',
  instalar: {
    titulo: 'Zainstaluj Ollamę',
    explicacion:
      'Ollama to darmowy program, który uruchamia modele na Państwa komputerze. Jest zapisywany w folderze WolfCore Dev i niczego więcej nie zmienia.',
    hecho: (version: string) => `Ollama ${version} zainstalowana`,
    hechoSinVersion: 'Ollama zainstalowana',
    hechoExterno: 'Używana jest Ollama, która już jest na Państwa komputerze',
    accion: 'Zainstaluj Ollamę',
    huella: (version: string) =>
      `Ollama ${version} jest pobierana z oficjalnej strony, a jej suma kontrolna SHA-256 jest sprawdzana przed użyciem.`,
    sinHuella:
      'Obecnie nie ma wersji Ollamy z opublikowaną sumą kontrolną SHA-256, dlatego nie jest instalowana z tego przewodnika. Można to sprawdzić w Usługach.',
    irServicios: 'Otwórz Usługi',
    fallo:
      'Nie udało się zainstalować Ollamy. Proszę sprawdzić połączenie z internetem i spróbować ponownie.',
  },
  iniciar: {
    titulo: 'Uruchom Ollamę',
    explicacion:
      'Ollama musi być włączona, aby pobierać modele i z nich korzystać. Nasłuchuje tylko na tym komputerze (127.0.0.1).',
    hecho: 'Ollama jest włączona',
    hechoExterno: 'Państwa Ollama jest już włączona',
    accion: 'Uruchom Ollamę',
    fallo:
      'Ollama nie uruchomiła się. Proszę otworzyć Usługi, aby zobaczyć, co się stało, i spróbować ponownie.',
  },
  elegir: {
    titulo: 'Wybierz modele',
    explicacion:
      'Poziom jest zalecany na podstawie pamięci Państwa komputera. Można zmienić poziom lub odznaczyć to, czego Państwo nie chcą.',
    hecho: (n: number, tam: string) => `Modele do pobrania: ${n} · ${tam}`,
    hechoNada: 'Modele są już pobrane',
    niveles: {
      ligero: {
        nombre: 'Lekki',
        porQue: 'Dla komputerów z 8 GB RAM: szybko odpowiada na proste pytania.',
      },
      equilibrado: {
        nombre: 'Zrównoważony',
        porQue:
          'Dla 16 GB RAM lub karty graficznej 8 GB: dobra równowaga między jakością a szybkością.',
      },
      potente: {
        nombre: 'Mocny',
        porQue:
          'Dla 32 GB RAM lub karty graficznej 16 GB: najlepsze odpowiedzi kosztem większej ilości miejsca.',
      },
    },
    nivelesGrupo: 'Poziom',
    ocupa: (tam: string) => `Zajmuje ${tam}.`,
    yaTodo: 'Jest już pobrany.',
    recomendado: 'Zalecany',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `Wymaga ${ram} GB RAM lub karty graficznej ${vram} GB; Państwa komputer ma ${tiene}.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `Wymaga ${ram} GB RAM; Państwa komputer ma ${tiene}.`,
    ramDe: (ram: string) => `${ram} RAM`,
    ramYTarjeta: (ram: string, vram: string) => `${ram} RAM i kartę graficzną ${vram}`,
    memoriaDesconocida: 'pamięć, której nie udało się odczytać',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `Zalecany jest poziom ${nivel}, ponieważ Państwa karta graficzna ma ${vram} pamięci.`,
      ram: (nivel: string, ram: string) =>
        `Zalecany jest poziom ${nivel}, ponieważ Państwa komputer ma ${ram} RAM.`,
      insuficiente:
        'Państwa komputer nie ma wystarczającej ilości pamięci, aby model lokalny dobrze odpowiadał: potrzeba co najmniej 8 GB RAM.',
      desconocido:
        'Nie udało się odczytać pamięci Państwa komputera, dlatego żaden poziom nie jest zalecany. Modele można wybrać ręcznie.',
    },
    nube: 'Z Zen-Pas i Czatu można korzystać z dostawcą w chmurze: wystarczy klucz.',
    irNube: 'Otwórz AI › Chmura',
    modelos: 'Modele tego poziomu',
    usos: { chat: 'Rozmowa', codigo: 'Programowanie', incrustaciones: 'Szukanie w dokumentach' },
    idiomas: { multilingue: 'Wiele języków', ingles: 'Najlepiej po angielsku' },
    alternativa: 'Inna opcja',
    yaDescargado: 'Już pobrany',
    noCabeModelo: (ram: number) =>
      `Wymaga ${ram} GB RAM: będzie działał wolno albo się nie załaduje`,
    descarga: (tam: string, necesario: string) =>
      `Pobieranie: ${tam}. Wymagane wolne miejsce: ${necesario}.`,
    libre: (libre: string) => `Wolne na dysku modeli: ${libre}.`,
    libreDesconocido: 'Nie udało się odczytać wolnego miejsca na dysku modeli.',
    sinDisco: 'Brakuje miejsca. Proszę odznaczyć któryś model lub zwolnić miejsce na dysku.',
    sinChat: 'Proszę zaznaczyć co najmniej jeden model do rozmowy.',
    sinNivel: 'Proszę najpierw wybrać poziom.',
    confirmar: 'Użyj tego wyboru',
    cambiar: 'Zmień wybór',
    aMano: 'Wybierz modele ręcznie',
    externo:
      'Ollama, która odpowiada, nie jest tą z WolfCore Dev, a jej modelami zarządza tamten program. Aby pobierać stąd, proszę zainstalować i uruchomić Ollamę WolfCore Dev w Usługach.',
  },
  descargar: {
    titulo: 'Pobierz modele',
    explicacion:
      'Są pobierane jeden po drugim z oficjalnej biblioteki Ollamy. W tym czasie można dalej korzystać z aplikacji.',
    hecho: (n: number) => `Gotowe modele: ${n}`,
    accion: (tam: string) => `Pobierz ${tam}`,
    continuar: 'Kontynuuj pobieranie',
    cancelar: 'Anuluj pobieranie',
    estados: {
      cola: 'W kolejce',
      descargando: 'Pobieranie',
      listo: 'Pobrany',
      cancelado: 'Anulowano',
      error: 'Nie udało się pobrać',
    },
    avance: (hecho: string, total: string) => `${hecho} z ${total}`,
    progresoDe: (modelo: string) => `Pobieranie ${modelo}`,
    fallo:
      'Któreś pobieranie nie zostało ukończone. To, co już pobrano, zostaje zachowane: proszę spróbować ponownie, aby kontynuować od miejsca przerwania.',
  },
  asignar: {
    titulo: 'Przypisz modele',
    explicacion:
      'Proszę wybrać, którego modelu używa każda część aplikacji. Można to później zmienić w selektorze modelu każdej z nich.',
    zenpas: 'Zen-Pas (asystent)',
    chat: 'Czat',
    incrustaciones: 'Wyszukiwanie w dokumentach',
    ninguno: 'Żaden',
    notaIncrustaciones:
      'Pozostaje wybrany do wyszukiwania w Państwa dokumentach; nie służy do rozmowy.',
    accion: 'Użyj tych modeli',
    sinModelo: 'Proszę wybrać model dla Zen-Pas i drugi dla Czatu.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · Czat: ${chat}`,
  },
  probar: {
    titulo: 'Wypróbuj',
    explicacion:
      'Krótkie pytanie, aby sprawdzić, czy model odpowiada na Państwa komputerze. Za pierwszym razem trwa to dłużej, bo model jest ładowany do pamięci.',
    pregunta: 'Proszę odpowiedzieć jednym zdaniem: czym jest serwer WWW?',
    laPregunta: 'Pytanie',
    accion: 'Wykonaj test',
    repetir: 'Powtórz test',
    pensando: 'Model odpowiada…',
    respuesta: 'Odpowiedź',
    hecho: (modelo: string, segundos: string) => `${modelo} odpowiedział w ${segundos} s`,
    fallo:
      'Model nie odpowiedział. Proszę sprawdzić, czy Ollama nadal jest włączona, i spróbować ponownie.',
  },
  auto: {
    opcion: 'Przygotuj lokalną AI',
    detalle: (modelo: string, tam: string) =>
      `Na koniec zostanie zainstalowana Ollama i pobrany model ${modelo} (${tam}). Zen-Pas i Czat będą odpowiadać z Państwa komputera, nie wysyłając niczego do internetu.`,
    detalleYa: (modelo: string) =>
      `Model ${modelo} jest już pobrany: na koniec zostanie przypisany do Zen-Pas i Czatu, bez pobierania czegokolwiek.`,
    cambiar: 'Można ją teraz odznaczyć albo zmienić model później w AI › Modele lokalne.',
    titulo: 'Lokalna AI',
    fases: {
      instalar: 'Instalowanie Ollamy…',
      iniciar: 'Uruchamianie Ollamy…',
      descargar: 'Pobieranie modelu…',
      asignar: 'Przypisywanie modelu…',
    },
    lista: (modelo: string) => `Lokalna AI jest gotowa: Zen-Pas i Czat używają modelu ${modelo}.`,
    cancelar: 'Anuluj',
    cancelada:
      'Przygotowanie lokalnej AI zostało anulowane. To, co już pobrano, zostaje zachowane.',
    reintentar: 'Spróbuj ponownie',
    despues: 'Można to też zrobić później w AI › Modele lokalne.',
    sigue: 'Można zamknąć to okno: przygotowanie trwa dalej, a postęp widać w AI › Modele lokalne.',
  },
};
