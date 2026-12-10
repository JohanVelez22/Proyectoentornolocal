import type { TextosP10 } from './es';

/** P10 (pl). Misma forma que `es.ts`. */
export const p10Pl: TextosP10 = {
  dominio: {
    etiqueta: 'Rozszerzenie domeny',
    etiquetas: {
      reservado: 'zalecane, nigdy nie istnieje w internecie',
      loopback: 'zawsze otwiera się na tym komputerze',
      mdns: 'sieć lokalna (może być wolno)',
      hsts: 'tylko HTTPS, zasłania prawdziwą domenę',
      publico: 'prawdziwa domena, zasłania stronę w internecie',
    },
    avisos: {
      loopback:
        'Przeglądarki zawsze kierują .localhost na ten komputer: działa nawet wtedy, gdy plik hosts zawiedzie.',
      mdns: 'Windows i macOS najpierw pytają sieć o .local (mDNS/Bonjour): pierwsze ładowanie może potrwać kilka sekund lub kolidować z innym urządzeniem o tej samej nazwie. Jeśli działa wolno, użyj .test.',
      hsts: (dominio: string) =>
        `Przeglądarki otwierają to rozszerzenie tylko przez HTTPS (lista HSTS preload). Istnieje ono też w internecie: dopóki strona istnieje, ${dominio} będzie otwierać lokalną kopię na tym komputerze.`,
      publico: (dominio: string) =>
        `To prawdziwa domena internetowa: dopóki ta strona istnieje, ${dominio} będzie otwierać na tym komputerze lokalną kopię zamiast prawdziwej strony. Używaj jej tylko, jeśli właśnie tego chcesz.`,
      https:
        'Dla HTTPS WolfCore Dev dodaje dokładnie tę domenę (nigdy całe rozszerzenie) do swojego urzędu certyfikacji; Windows poprosi o potwierdzenie raz.',
    },
    confirmarPublico: (dominio: string) =>
      `Rozumiem, że ${dominio} będzie zasłaniać prawdziwą stronę na tym komputerze, dopóki istnieje.`,
    ampliarTitulo: (dominio: string) => `Trzeba jeszcze przygotować HTTPS dla ${dominio}`,
    ampliarTexto:
      'Ze względów bezpieczeństwa urząd certyfikacji WolfCore Dev podpisuje tylko .test, .localhost i domeny zatwierdzane przez Ciebie pojedynczo. Do tego czasu strona działa przez HTTP. Po kliknięciu powstaje nowy urząd obejmujący tę domenę, Windows prosi o potwierdzenie, certyfikaty są wystawiane ponownie, a poprzedni urząd jest usuwany.',
    ampliar: 'Przygotuj HTTPS dla tej domeny',
    caAmpliada: (dominio: string) => `HTTPS dla ${dominio} gotowy.`,
    problemas: {
      vacio: 'Wpisz domenę dla strony.',
      largo: 'Domena jest za długa (maksymalnie 253 znaki).',
      etiqueta:
        'Używaj tylko liter, cyfr, łączników i kropek (bez znaków diakrytycznych i spacji); każda część między kropkami ma od 1 do 63 znaków i nie zaczyna się ani nie kończy łącznikiem.',
      sinSufijo: (dominio: string) => `Brakuje rozszerzenia, na przykład ${dominio}.test.`,
      sufijoNumerico: 'Rozszerzenie nie może składać się wyłącznie z cyfr.',
      reservado: (dominio: string) =>
        `${dominio} jest używana przez sam komputer: wybierz inną nazwę.`,
      confirmarPublico: (dominio: string) =>
        `${dominio} istnieje w internecie: zaznacz potwierdzenie pod rozszerzeniem, aby jej użyć.`,
    },
    ajustes: {
      titulo: 'Rozszerzenie nowych stron',
      ayuda:
        'Proponowane przy tworzeniu lub importowaniu projektu. Każda strona może używać innego podczas edycji. Publiczne rozszerzenia (.com, .dev…) wybiera się tylko dla pojedynczej strony, z potwierdzeniem.',
      guardado: (sufijo: string) => `Nowe strony będą używać .${sufijo}.`,
    },
  },
};
