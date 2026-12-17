import type { TextosR17 } from './es';

export const r17Pl: TextosR17 = {
  zenpas: {
    ayuda:
      'Jestem Zen-Pas, asystent WolfCore Dev. Można ze mną rozmawiać o wszystkim i o coś poprosić: „przypomnij mi jutro o 17, żeby zadzwonić do Any”, „ustaw minutnik na 10 minut”, „zanotuj kupić kawę”. Ja to przygotuję, a Pan/Pani potwierdzi przyciskiem.',
    nota: 'Przygotowuje przypomnienia, budziki, notatki i usługi; nic nie dzieje się bez potwierdzenia.',
    listo: 'Gotowe do zatwierdzenia. Proszę sprawdzić i potwierdzić:',
    grupo: 'Działanie zaproponowane przez Zen-Pas',
    tipos: {
      recordatorio: 'Przypomnienie',
      evento: 'Wydarzenie w kalendarzu',
      alarma: 'Budzik',
      temporizador: 'Minutnik',
      nota: 'Notatka',
      herramienta: 'Otwórz narzędzie',
      servicio: 'Usługa',
    },
    hacer: {
      recordatorio: 'Utwórz przypomnienie',
      evento: 'Utwórz wydarzenie',
      alarma: 'Utwórz budzik',
      temporizador: 'Uruchom minutnik',
      nota: 'Zapisz notatkę',
      herramienta: 'Otwórz',
    },
    operaciones: {
      iniciar: 'Uruchom',
      detener: 'Zatrzymaj',
      reiniciar: 'Uruchom ponownie',
    },
    repite: {
      diaria: 'Codziennie',
      semanal: 'Co tydzień',
      mensual: 'Co miesiąc',
    },
    proximaVez: 'Zadzwoni raz, gdy następnym razem będzie ta godzina',
    duracion: (minutos: number) => `${minutos} min`,
    haciendo: 'Chwileczkę…',
    hecho: 'Gotowe',
    estaEn: 'Miejsce:',
    ver: 'Pokaż',
    descartar: 'Odrzuć',
    descartada: 'Odrzucono: nic nie zrobiono.',
    paso: 'Ta godzina już minęła. Proszę podać przyszłą.',
    servicioAusente: 'Ta usługa nie jest zainstalowana.',
    instalar: 'Zobacz, co zostało do zainstalowania',
  },
  sandbox: {
    windowsTexto:
      'Aby włączyć samodzielnie, proszę otworzyć okno Funkcje systemu Windows i zaznaczyć tę opcję:',
    guiaTitulo: 'Co zaznaczyć, krok po kroku',
    guiaMarque:
      'Proszę znaleźć „Piaskownica systemu Windows” (po angielsku „Windows Sandbox”) i zaznaczyć pole. Nic więcej nie trzeba zaznaczać.',
    guiaSiGris:
      'Jeśli pole jest szare, najpierw trzeba włączyć wirtualizację w BIOS-ie lub UEFI komputera.',
  },
  ia: {
    configurarPasos: 'Skonfiguruj krok po kroku',
    ocultarPasos: 'Ukryj kroki',
    pasosOmni: 'Konfiguracja OmniRoute krok po kroku',
    segunLmStudio: 'Według LM Studio.',
    estimadoNombre: 'Oszacowano na podstawie nazwy modelu.',
  },
  motores: {
    titulo: 'Silniki kontenerów',
    descripcion: {
      docker: 'Najpopularniejszy i najlepiej udokumentowany. Docker Desktop zawiera już Compose.',
      podman: 'Wolny i lekki. Nie wymaga konta ani stale działającej usługi.',
    },
    enUso: 'Ten jest używany',
    usar: (motor: string) => `Użyj ${motor}`,
    instalar: (motor: string) => `Zainstaluj ${motor} krok po kroku`,
    ponerEnMarcha: 'Uruchom',
  },
  inicio: {
    pasos: {
      servidor: 'Program, który pokazuje strony na tym komputerze.',
      stack: 'Język i baza danych używane w projektach.',
      https: 'Kłódka w przeglądarce, także lokalnie.',
      sitio: 'Własna strona, aby sprawdzić, że wszystko działa.',
    },
    siguiente: 'Następny krok',
    pendiente: 'Oczekuje',
  },
  edicion: {
    titulo: 'Od Windows Home do Windows Pro',
    actual: 'Obecna edycja',
    paraCasa: 'Do użytku domowego',
    paraTrabajar: 'Do pracy i programowania',
    queGana: 'Co dodaje Windows Pro',
    yaTiene: 'Z czego można już korzystać w Windows Pro',
    ventajas: {
      bitlocker: 'Szyfruje dysk: po kradzieży komputera plików nie da się odczytać.',
      hyperv: 'Maszyny wirtualne wbudowane w Windows.',
      sandbox: 'Jednorazowy Windows do bezpiecznego testowania programów.',
      remoto: 'Dostęp do tego komputera z innego.',
    },
    pasoCambiar: 'Zmiana edycji',
    pasoActivar: 'Aktywacja Windows Pro',
  },
  telegramAgenda: 'Przypomnienia, notatki i budziki: tworzenie, zmienianie i usuwanie',
};
