import type { TextosP4Voz } from './es';

/** P4a (pl). Misma forma que `es.ts`. */
export const p4vozPl: TextosP4Voz = {
  lista: {
    titulo: 'Wszystkie głosy',
    intro:
      'Jedna lista z głosami tego komputera oraz, po skonfigurowaniu dostawcy, głosami z chmury. Filtruj według dostawcy, języka lub miejsca generowania dźwięku.',
    filtroProveedor: 'Dostawca',
    filtroIdioma: 'Język',
    filtroOrigen: 'Gdzie jest generowany',
    todosProveedores: 'Wszyscy dostawcy',
    todosIdiomas: 'Wszystkie języki',
    origenTodos: 'Ten komputer i chmura',
    origenLocal: 'Tylko na tym komputerze',
    origenNube: 'Tylko w chmurze',
    proveedores: {
      local: 'Głosy naturalne (Kokoro i Piper)',
      windows: 'Głosy systemu Windows',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Zalecany',
    recomendadaAyuda: 'Najbardziej naturalny głos dostępny dla tego języka.',
    variosIdiomas: 'Wiele języków',
    generos: { f: 'Żeński', m: 'Męski' },
    enEquipo: 'Na tym komputerze',
    enNube: 'Chmura',
    enNubeAyuda: 'Czytany tekst opuszcza ten komputer i trafia do dostawcy.',
    escuchar: 'Posłuchaj',
    detener: 'Zatrzymaj',
    usar: 'Użyj',
    enUso: 'W użyciu',
    falta: {
      programa: 'Brakuje programu głosowego',
      descarga: 'Jeszcze nie pobrano',
      configurar: 'Dostawca {proveedor} nie jest skonfigurowany',
    },
    descargar: 'Pobierz',
    instalarPrograma: 'Zainstaluj program',
    configurar: 'Skonfiguruj',
    vacia: 'Żaden głos nie pasuje do tych filtrów.',
    mostrarMas: 'Pokaż kolejne: {n}',
    actualizar: 'Odśwież',
    errorNube: 'Nie udało się pobrać głosów dostawcy {proveedor}: {motivo}',
    noSuena: 'Nie udało się odtworzyć dźwięku.',
    sinVozLocal: {
      licencia:
        'Brak lokalnego głosu dla języka {idioma}: istniejące nie mają licencji pozwalającej na użytek komercyjny. Użyj głosu systemu Windows lub dostawcy głosów.',
      motor:
        'Brak lokalnego głosu dla języka {idioma}: program głosowy nie wymawia go jeszcze dobrze. Użyj głosu systemu Windows lub dostawcy głosów.',
      ninguna:
        'Nie ma jeszcze lokalnego głosu dla języka {idioma}, który można zaoferować. Użyj głosu systemu Windows lub dostawcy głosów.',
    },
    windowsNota:
      'Głosy systemu Windows są już na komputerze: nic nie jest pobierane i nic go nie opuszcza. Naturalne głosy Narratora nie są widoczne, ponieważ Windows nie udostępnia ich innym aplikacjom.',
  },
  proveedores: {
    titulo: 'Dostawcy głosów',
    intro:
      'Są opcjonalni. Bez żadnego skonfigurowanego dostawcy wszystko jest czytane głosami tego komputera.',
    azureAyuda:
      'Użyj regionu i klucza swojego zasobu Azure AI Speech (na przykład regionu eastus).',
    elevenAyuda: 'Użyj klucza API swojego konta ElevenLabs.',
    region: 'Region',
    clave: 'Klucz',
    claveNueva: 'Wklej tutaj klucz',
    claveGuardada: 'Zapisany i zaszyfrowany. Wpisz inny, aby go zmienić.',
    aviso:
      'Przy głosie dostawcy {proveedor} czytany tekst jest wysyłany do {destino}. Ścieżki i wszystko, co wygląda jak klucz, nie są wysyłane. Może to generować koszty na Twoim koncie.',
    acepto: 'Rozumiem, że tekst opuszcza ten komputer',
    guardar: 'Zapisz',
    quitar: 'Usuń',
    confirmarQuitar: 'Usunąć dostawcę {proveedor} i skasować jego klucz z tego komputera?',
    guardado: 'Zapisano dostawcę {proveedor}.',
    quitado: 'Usunięto dostawcę {proveedor} wraz z kluczem.',
    estado: {
      listo: 'Gotowy do użycia',
      sinRegion: 'Brakuje regionu',
      sinClave: 'Brakuje klucza',
      sinAceptar: 'Nie zaakceptowano powiadomienia',
      sinConfigurar: 'Nieskonfigurowany',
    },
    motivo: {
      region: 'Wpisz region swojego zasobu.',
      regionForma: 'Region zapisuje się małymi literami i bez spacji, na przykład eastus.',
      clave: 'Wklej klucz.',
      aviso: 'Zaznacz pole powiadomienia.',
    },
  },
  grupos: { windows: 'Głosy systemu Windows', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
