import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (pl). Misma forma que `es.ts`. */
export const r11Pl: TextosR11 = {
  pdf: {
    pistaEditar: 'Dwukrotne kliknięcie, Enter lub jedno kliknięcie na zaznaczonym — edycja tekstu',
    editarTexto: 'Edytuj tekst',
    editarTextoAyuda:
      'Pisanie w wybranym tekście lub notatce (także dwukrotnym kliknięciem lub Enter)',
    cambiadoTitulo: 'Plik PDF zmienił się poza edytorem',
    cambiadoTexto: (nombre: string) =>
      `Inny program zmienił, przeniósł lub usunął plik ${nombre} od chwili, gdy został tu otwarty. Nic jeszcze nie zapisano: jeśli zastąpisz go teraz, ta zmiana przepadnie.`,
    cambiadoOpciones:
      'Najbezpieczniej jest zapisać swoją pracę jako kopię. „Wczytaj ponownie” pobiera to, co jest teraz na dysku, i odrzuca to, co zostało tu zmienione. „Zastąp mimo to” najpierw zapisuje kopię tego, co jest teraz na dysku.',
    cambiadoCopia: 'Zapisz jako kopię…',
    cambiadoRecargar: 'Wczytaj ponownie',
    cambiadoReemplazar: 'Zastąp mimo to',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'Kabel', otro: 'Inna sieć' },
    recomendada: 'zalecana',
    sinSalida: 'bez dostępu do internetu',
    elegir: 'Ten komputer jest w kilku sieciach. Wybierz tę, w której jest także telefon.',
    consejo:
      'Telefon musi być w tej samej sieci Wi-Fi co ten komputer (nie na danych komórkowych ani w sieci dla gości). Adresy sieci VPN nie są proponowane: telefon nie może się z nimi połączyć.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `Sprawdzono kategorii: ${hechas} z ${total}`,
    encontrado: (x: string) => `Dotychczas znaleziono: ${x}`,
    detenerYVer: 'Zatrzymaj i pokaż znalezione',
    incompleto:
      'Wyszukiwanie niepełne: widać to, co znaleziono do tej pory. „Więcej opcji czyszczenia” sprawdza wszystko.',
  },
  sandbox: {
    intro:
      'Windows Sandbox to jednorazowy system Windows wewnątrz Pańskiego komputera: można wypróbować instalator, skrypt lub podejrzany plik, a po zamknięciu wszystko, co się w nim wydarzyło, zostaje usunięte.',
    comprobar: 'Sprawdź ponownie',
    comprobando: 'Sprawdzanie Windows Sandbox…',
    estados: {
      disponible: 'Gotowe do użycia',
      'no-activada': 'Nie włączono',
      'reinicio-pendiente': 'Wymaga ponownego uruchomienia',
      'virtualizacion-apagada': 'Wirtualizacja wyłączona',
      'edicion-home': 'Brak w Windows Home',
      'no-windows': 'Tylko w systemie Windows',
    },
    motivos: {
      'no-windows': 'Windows Sandbox istnieje tylko w systemie Windows.',
      'edicion-home':
        'Windows Sandbox jest dostępny tylko w Windows Pro, Enterprise i Education. Na Pańskim komputerze jest Windows Home, więc nie można go tu włączyć.',
      'no-activada':
        'Windows Sandbox jest w Pańskim systemie Windows, ale funkcja nie jest włączona. Można ją włączyć w Narzędzia › Windows Sandbox.',
      'reinicio-pendiente':
        'Windows Sandbox jest już włączony: aby go używać, trzeba ponownie uruchomić komputer.',
      'virtualizacion-apagada':
        'Wirtualizacja procesora jest wyłączona w BIOS/UEFI, a Windows Sandbox jej wymaga.',
    },
    irActivar: 'Włącz w Narzędziach',
    homeTitulo: 'Windows Home nie zawiera Windows Sandbox',
    homeTexto:
      'Microsoft udostępnia go tylko w Windows Pro, Enterprise i Education. W Home nie ma czego włączać: aby z niego korzystać, trzeba by przejść na Windows Pro.',
    verHomeAPro: 'Zobacz „Z Home na Pro”',
    activarTitulo: 'Włącz Windows Sandbox',
    activarIntro:
      'Pański Windows go zawiera, ale jest wyłączony. WolfCore Dev włącza go za pomocą DISM, oficjalnego narzędzia Windows: system raz poprosi o uprawnienia administratora, a potem trzeba będzie uruchomić komputer ponownie.',
    activar: 'Włącz Windows Sandbox',
    activando: 'Włączanie funkcji (może potrwać kilka minut)…',
    dlgTitulo: 'Włączyć Windows Sandbox?',
    dlgOrden: 'Zostanie uruchomione, z uprawnieniami administratora:',
    dlgEfecto:
      'Włącza wyłącznie funkcję „Piaskownica systemu Windows”; nic innego się nie zmienia. Aby z niej korzystać, trzeba ponownie uruchomić komputer, a restart nigdy nie jest automatyczny.',
    dlgEntiendo: 'Rozumiem, że Windows poprosi o uprawnienia administratora',
    dlgBoton: 'Włącz',
    resActivado:
      'Windows Sandbox został włączony. Uruchom ponownie komputer, aby zacząć z niego korzystać.',
    resCancelado: 'Anulowano zgodę administratora. Nic nie zostało zmienione.',
    resTiempo: 'Nie doczekano się na czas zgody administratora. Nic nie zostało zmienione.',
    resFallo: 'Windows nie mógł włączyć funkcji. Kroki poniżej wyjaśniają, co się stało.',
    reinicioTitulo: 'Uruchom ponownie komputer',
    reinicioTexto:
      'Windows kończy instalację Windows Sandbox przy ponownym uruchomieniu. Najpierw zapisz swoją pracę, a potem wróć tutaj: zostanie to wykryte automatycznie.',
    reiniciarAhora: 'Uruchom ponownie teraz…',
    masTarde: 'Uruchom ponownie później',
    recordatorio: 'Po ponownym uruchomieniu wróć do tego narzędzia: Windows Sandbox będzie gotowy.',
    programado: 'Komputer zostanie uruchomiony ponownie za minutę.',
    horaReinicio: 'Godzina ponownego uruchomienia:',
    cancelarReinicio: 'Anuluj ponowne uruchomienie',
    reinicioCancelado: 'Ponowne uruchomienie anulowano.',
    dlgReinicioTitulo: 'Uruchomić komputer ponownie teraz?',
    dlgReinicioTexto:
      'Komputer zostanie uruchomiony ponownie za 60 sekund. Zapisz swoją pracę; można to anulować stąd, zanim to nastąpi.',
    dlgReinicioBoton: 'Uruchom ponownie za 60 sekund',
    virtTexto:
      'Włącz wirtualizację w BIOS/UEFI komputera (zwykle nazywa się Intel VT-x, AMD-V lub SVM) i sprawdź ponownie.',
    usarTitulo: 'Co chce Pan otworzyć?',
    vacio: 'Pusty Windows',
    vacioAyuda: 'Bez żadnego Pańskiego folderu: do pobrania i wypróbowania czegoś od zera.',
    conCarpeta: 'Z Pańskim folderem',
    conCarpetaAyuda: 'Folder jest widoczny w Sandboxie; domyślnie tylko do odczytu.',
    elegirCarpeta: 'Wybierz folder…',
    cambiarCarpeta: 'Zmień…',
    escritura: 'Zezwól Sandboxowi na modyfikowanie folderu',
    avisoEscritura:
      'Przy zapisie to, co Pan uruchomi w środku, może zmienić lub usunąć pliki z tego folderu na Pańskim komputerze. Proszę zostawić tylko do odczytu, chyba że jest to konieczne.',
    dondeEsta:
      'W środku folder pojawia się na Pulpicie pod nazwą „Carpeta” (tak nazywa się folder w Sandboxie).',
    abrir: 'Otwórz Windows Sandbox',
    faltaCarpeta: 'Najpierw wybierz folder.',
    confirmarVacio: 'Zostanie otwarty jednorazowy Windows bez żadnego Pańskiego folderu.',
    confirmarCarpeta: (carpeta: string) =>
      `Zostanie otwarty jednorazowy Windows z folderem „${carpeta}” tylko do odczytu.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `Zostanie otwarty jednorazowy Windows z folderem „${carpeta}” Z ZAPISEM: to, co Pan uruchomi w środku, będzie mogło go zmienić.`,
  },
  chat: {
    irAlFinal: 'Przejdź na koniec',
    irAlFinalNuevos: (n: number) => {
      const m10 = n % 10;
      const m100 = n % 100;
      const forma =
        n === 1
          ? 'nowa wiadomość'
          : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)
            ? 'nowe wiadomości'
            : 'nowych wiadomości';
      return `Przejdź na koniec: ${n} ${forma}`;
    },
  },
};
