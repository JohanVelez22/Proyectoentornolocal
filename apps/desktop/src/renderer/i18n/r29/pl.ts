/** Textos de «Optimizar Windows» (R29) en polaco. */
import type { TextosR29 } from './es';

export const r29Pl: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: 'Zwolnij miejsce na dysku',
    titulo: 'Optymalizacja Windows',
    intro:
      'ODWRACALNE ustawienia, dzięki którym Windows działa lżej i z większą dbałością o prywatność, przygotowane z myślą o komputerze programisty. Zanim cokolwiek zostanie zastosowane, poprzedni stan jest zapisywany i wyświetlany jest podgląd; „Cofnij” go przywraca.',
    noWindows: 'To narzędzie działa tylko w systemie Windows.',

    guiaTitulo: 'Jak to działa i czego NIE zmienia',
    guia1:
      'Proszę wybrać ustawienia i nacisnąć „Zastosuj”: WolfCore Dev najpierw zapisuje poprzedni stan i prosi o potwierdzenie, w którym WYMIENIONE jest wszystko, co zostanie zmienione.',
    guia2:
      'Ustawienia prywatności i wyglądu nie wymagają uprawnień administratora. Ustawienia usług i zasilania wymagają: są stosowane razem po JEDNYM monicie administratora.',
    guia3:
      '„Cofnij” przywraca dokładnie ten stan, który istniał przed ostatnim zastosowaniem (pierwotną wartość i typ, a to, czego nie było, zostaje usunięte).',
    guia4:
      'Zmiany wyglądu i prywatności są w pełni widoczne po ponownym uruchomieniu Eksploratora lub wylogowaniu. Przycisku „Uruchom ponownie Eksploratora” można użyć w dowolnej chwili.',
    guia5:
      'NIGDY nie zmienia zabezpieczeń: ani Defender, ani Firewall, ani Kontroli konta użytkownika (UAC), ani Windows Update, ani SmartScreen, ani izolacji rdzenia, ani BitLocker, ani pliku „hosts”.',

    cargando: 'Odczytywanie bieżącego stanu…',
    catPrivacidad: 'Prywatność',
    catVisual: 'Wydajność efektów wizualnych',
    catServicios: 'Zbędne usługi',
    catEnergia: 'Zasilanie',
    catRendimiento: 'Wydajność',
    catComodidad: 'Wygoda',

    sinAdmin: 'Bez administratora',
    necesitaAdmin: 'Wymaga administratora',
    yaAplicado: 'Już zastosowano',
    noDisponible: 'Niedostępne na tym komputerze',

    seleccionarTodo: 'Zaznacz wszystko',
    seleccionarMinimo: 'Tylko minimum',
    limpiar: 'Wyczyść zaznaczenie',
    aplicar: 'Zastosuj zaznaczone',
    deshacer: 'Cofnij ostatnią zmianę',
    reiniciarExplorador: 'Uruchom ponownie Eksploratora',

    reversibleNota:
      'Wszystko jest odwracalne: poprzedni stan jest zapisywany, a „Cofnij” go przywraca. Nic nie zostaje zastosowane bez potwierdzenia.',
    reinicioNota:
      'Niektóre zmiany wyglądu są w pełni widoczne po ponownym uruchomieniu Eksploratora lub wylogowaniu.',
    nadaSeleccionado: 'Proszę wybrać co najmniej jedno ustawienie.',
    aplicadoOk: 'Ustawienia zostały zastosowane.',
    deshechoOk: 'Przywrócono poprzedni stan.',
    exploradorOk: 'Eksplorator został uruchomiony ponownie.',
    cancelado: 'Anulowano; nic nie zostało zmienione.',
    denegado: 'Brak potwierdzenia, więc nic nie zostało zmienione.',
    aislado: 'Zablokowano: to folder danych testowych, więc nic rzeczywistego nie zmieniono.',
    error: 'Nie udało się ukończyć operacji.',
    ignorados:
      'Niektóre zapisane wpisy były nieprawidłowe i pozostawiono je bez zmian (nie zmieniono niczego spoza listy).',

    minimoEtiqueta: 'Zawarte w „Tylko minimum”',
    deshacerTitulo: 'Cofnij: zostanie przywrócone',
    deshacerNada: 'Nie ma jeszcze nic do cofnięcia.',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: 'Identyfikator reklamowy',
    ajPublicidadDetalle:
      'Wyłącza identyfikator, którego aplikacje używają do personalizowania reklam.',
    ajPublicidadRiesgo: 'Bez ryzyka; reklamy będą mniej spersonalizowane.',
    ajExperienciasNombre: 'Dostosowane środowiska',
    ajExperienciasDetalle:
      'Wyłącza wykorzystywanie danych diagnostycznych do personalizowania porad i reklam. Nie wpływa na aktualizacje.',
    ajExperienciasRiesgo: 'Bez ryzyka.',
    ajRegistroAppsNombre: 'Śledzenie uruchamianych aplikacji',
    ajRegistroAppsDetalle:
      'Przestaje rejestrować otwierane aplikacje w celu proponowania ich w menu Start.',
    ajRegistroAppsRiesgo: 'Bez ryzyka; menu Start przestaje sugerować ostatnie aplikacje.',
    ajContenidoNombre: 'Sugerowana zawartość i aplikacje',
    ajContenidoDetalle: 'Usuwa sugerowaną zawartość i promowane aplikacje z menu Start i Ustawień.',
    ajContenidoRiesgo: 'Bez ryzyka.',
    ajTransparenciaNombre: 'Efekty przezroczystości',
    ajTransparenciaDetalle: 'Usuwa efekty przezroczystości, aby odciążyć kompozycję obrazu.',
    ajTransparenciaRiesgo: 'Wyłącznie estetyczne.',
    ajAnimacionesNombre: 'Animacje',
    ajAnimacionesDetalle:
      'Usuwa animacje minimalizowania i maksymalizowania okien oraz animacje paska zadań.',
    ajAnimacionesRiesgo: 'Wyłącznie estetyczne; interfejs sprawia wrażenie szybszego.',
    ajXboxNombre: 'Usługi Xbox',
    ajXboxDetalle:
      'Ustawia usługi Xbox na „Ręczny”, ponieważ środowisko programistyczne nie potrzebuje ich w tle.',
    ajXboxRiesgo:
      'Bez ryzyka: jeśli korzysta się z Xbox lub Game Bar, usługi uruchomią się w razie potrzeby.',
    ajMapasNombre: 'Pobieranie map',
    ajMapasDetalle: 'Ustawia usługę pobierania map offline na „Ręczny”.',
    ajMapasRiesgo: 'Bez ryzyka, jeśli nie korzysta się z map offline.',
    ajTelemetriaNombre: 'Telemetria (DiagTrack)',
    ajTelemetriaDetalle:
      'Ustawia usługę telemetrii Windows (Connected User Experiences) na «Ręczny».',
    ajTelemetriaRiesgo:
      'Bez ryzyka; minimalna telemetria wymagana przez Windows pozostaje włączona, nigdy w pełni wyłączona.',
    ajFaxNombre: 'Usługa faksu',
    ajFaxDetalle: 'Ustawia usługę faksu, nieużywaną przez środowisko programistyczne, na «Ręczny».',
    ajFaxRiesgo: 'Bez ryzyka, o ile nie wysyłasz faksów z tego komputera.',
    ajSysmainNombre: 'SysMain (Superfetch)',
    ajSysmainDetalle:
      'Ustawia SysMain na «Ręczny». Proponowane tylko, gdy dysk Windows to SSD, gdzie wczytywanie z wyprzedzeniem prawie nie pomaga.',
    ajSysmainRiesgo: 'Bez ryzyka na SSD; na dyskach mechanicznych nie jest nawet proponowane.',
    ajUltimoAccesoNombre: 'Znacznik ostatniego dostępu NTFS',
    ajUltimoAccesoDetalle:
      'Wyłącza znacznik «ostatni dostęp» NTFS: Windows przestaje zapisywać datę przy każdym odczycie pliku.',
    ajUltimoAccesoRiesgo:
      'Bez ryzyka w normalnym użyciu; narzędzie kopii zapasowych oparte na tej dacie może to zauważyć.',
    ajPolTelemetriaNombre: 'Telemetria Windows do minimum',
    ajPolTelemetriaDetalle:
      'Ustawia zasady danych diagnostycznych na «Wymagane» (poziom podstawowy, minimum w Windows 11 Pro). Nie wyłącza jej: poziom 0 jest tylko dla edycji Enterprise i wpłynąłby na dostarczanie aktualizacji.',
    ajPolTelemetriaRiesgo:
      'Bez ryzyka dla bezpieczeństwa; nigdy nie wyłącza aktualizacji. Ponieważ to zasada, Ustawienia pokażą «Niektórymi ustawieniami zarządza Twoja organizacja».',
    ajCopilotNombre: 'Usuń Windows Copilot',
    ajCopilotDetalle:
      'Stosuje zasadę wyłączającą Windows Copilot (wbudowanego asystenta AI) w całym systemie. Ograniczony efekt na nowszych kompilacjach (24H2/25H2): tam aplikację Copilot odinstalowuje się osobno.',
    ajCopilotRiesgo:
      'Bez ryzyka; usuwa tylko przycisk i panel Copilota. Odwracalne przez «Cofnij».',
    ajRecallNombre: 'Wyłącz analizę Recall',
    ajRecallDetalle:
      'Stosuje DisableAIDataAnalysis: Windows przestaje analizować migawki dla Recall. Nie usuwa składnika.',
    ajRecallRiesgo:
      'Bez ryzyka; funkcja AI zapisująca Twoją aktywność przestaje zbierać dane. Odwracalne.',
    ajBusquedaWebNombre: 'Bez wyszukiwania w sieci w menu Start',
    ajBusquedaWebDetalle:
      'Stosuje zasadę usuwającą sugestie sieci Web i Bing z pola wyszukiwania menu Start.',
    ajBusquedaWebRiesgo:
      'Bez ryzyka; wyszukiwanie lokalne działa, ustaje tylko odpytywanie sieci. Odwracalne.',
    ajWidgetsNombre: 'Wyłącz Widżety i Wiadomości',
    ajWidgetsDetalle:
      'Stosuje AllowNewsAndInterests=0: ukrywa panel Widżetów i «Wiadomości i zainteresowania» z paska zadań.',
    ajWidgetsRiesgo: 'Bez ryzyka; usuwa tylko ten panel. Odwracalne przez «Cofnij».',
    ajEdgeTelemetriaNombre: 'Telemetria Edge do minimum',
    ajEdgeTelemetriaDetalle:
      'Stosuje zasady Edge: wyłącza raportowanie metryk, personalizację na podstawie diagnostyki i rekomendacje.',
    ajEdgeTelemetriaRiesgo:
      'Bez ryzyka; nie narusza SmartScreen ani bezpieczeństwa przeglądarki. Odwracalne.',
    ajArranqueRapidoNombre: 'Wyłącz szybki rozruch',
    ajArranqueRapidoDetalle:
      'Ustawia HiberbootEnabled na 0. Windows wyłącza się całkowicie zamiast hibernować jądro; rozruch jest nieco wolniejszy, ale czystszy, bez naruszania hibernacji.',
    ajArranqueRapidoRiesgo:
      'Bez ryzyka; często naprawia niepełne zamknięcia i problemy po aktualizacji. Odwracalne przez «Cofnij».',
    ajHibernacionNombre: 'Wyłącz hibernację',
    ajHibernacionDetalle:
      'Uruchamia «powercfg /hibernate off»: zwalnia hiberfil.sys (kilka GB) i usuwa opcję Hibernacja. To wyłącza również szybki rozruch.',
    ajHibernacionRiesgo:
      'Na laptopie bez hibernacji nie ma uśpienia hybrydowego: jeśli bateria wyczerpie się podczas uśpienia, niezapisana praca przepada. Odwracalne przez «Cofnij».',
    ajEnergiaNombre: 'Plan „Wysoka wydajność”',
    ajEnergiaDetalle:
      'Włącza plan zasilania „Wysoka wydajność”, aby uniknąć spowalniania kompilacji i usług.',
    ajEnergiaRiesgo: 'Na laptopie szybciej zużywa baterię; można wrócić do poprzedniego planu.',
    ajAppsFondoNombre: 'Aplikacje w tle',
    ajAppsFondoDetalle:
      'Uniemożliwia aplikacjom ze Sklepu działanie w tle na Twoim koncie (ograniczony efekt w Windows 11, gdzie jest zarządzane dla każdej aplikacji).',
    ajAppsFondoRiesgo: 'Bez ryzyka; każda aplikacja działa po otwarciu.',
    ajAnunciosBloqueoNombre: 'Reklamy na ekranie blokady',
    ajAnunciosBloqueoDetalle:
      'Usuwa ciekawostki, porady i reklamy Windows Spotlight z ekranu blokady.',
    ajAnunciosBloqueoRiesgo: 'Bez ryzyka; przestaje pokazywać promocje.',
    ajGrabacionNombre: 'Nagrywanie w tle (Game Bar)',
    ajGrabacionDetalle:
      'Wyłącza nagrywanie w tle Game Bar (Xbox DVR), które obciąża procesor i dysk.',
    ajGrabacionRiesgo: 'Bez ryzyka; nadal można nagrywać ręcznie.',
    ajExtensionesNombre: 'Pokaż rozszerzenia plików',
    ajExtensionesDetalle: 'Pokazuje rozszerzenie wszystkich plików (.exe, .txt…) w Eksploratorze.',
    ajExtensionesRiesgo: 'Bez ryzyka; pomaga rozpoznać pliki i uniknąć oszustw.',
    crearPuntoEtiqueta: 'Utwórz punkt przywracania przed zastosowaniem',
    crearPuntoNota:
      'Windows poprosi o pozwolenie dwa razy: raz dla punktu przywracania i raz dla zastosowania zmian.',
    bateriaNota:
      '„Wysoka wydajność” pozostała niezaznaczona, aby oszczędzać baterię; zaznacz ją, jeśli komputer jest podłączony do zasilania.',
    puntoRecienteTitulo: 'Istnieje już niedawny punkt przywracania',
    puntoRecienteMsg:
      'System Windows utworzył już punkt przywracania w ciągu ostatnich 24 godzin i nie utworzy kolejnego tak szybko. Zmiany można zastosować, korzystając z niedawnego punktu.',
    puntoUsarlo: 'Zastosuj z nim',
    puntoApagadaTitulo: 'Ochrona systemu jest wyłączona',
    puntoApagadaMsg:
      'Nie można utworzyć punktu przywracania, ponieważ ochrona systemu jest wyłączona. Możesz włączyć ją samodzielnie w systemie Windows lub zastosować zmiany bez punktu.',
    puntoFalloTitulo: 'Nie udało się utworzyć punktu przywracania',
    puntoFalloMsg:
      'System Windows nie mógł utworzyć punktu przywracania. Możesz spróbować ponownie później lub zastosować zmiany bez punktu.',
    aplicarSinPunto: 'Zastosuj bez punktu',
  },
  inicio: {
    titulo: 'Programy startowe',
    intro:
      'Programy uruchamiane razem z systemem Windows na Twoim koncie. Wyłączenie któregoś nie odinstalowuje go ani nic nie usuwa: Windows po prostu przestaje go uruchamiać, a «Cofnij» przywraca stan sprzed zmiany.',
    guiaTitulo: 'Jak to działa i czego NIE zmienia',
    guia1:
      'Zobaczysz programy startowe SWOJEGO konta (nie całego komputera). Przełącznikiem każdego z nich wyłączysz go lub ponownie włączysz.',
    guia2:
      'Nie wymaga uprawnień administratora: zmienia tylko stan startowy Twojego konta użytkownika.',
    guia3:
      'Nigdy nie usuwa programu ani jego skrótu: oznacza tylko, czy Windows ma go uruchamiać — tak jak Menedżer zadań.',
    guia4: '«Cofnij» przywraca dokładny stan sprzed ostatniej zmiany.',
    guia5:
      'Wpisów zabezpieczeń (antywirus, Zabezpieczenia Windows) nie można wyłączyć. Sterowniki urządzeń (dźwięk, klawisze, touchpad) są pokazywane z ostrzeżeniem.',
    cargando: 'Odczytywanie programów startowych…',
    vacio: 'Na Twoim koncie nie ma programów startowych.',
    ubicRun: 'Konto (rejestr)',
    ubicRun32: 'Konto (rejestr, 32-bitowy)',
    ubicCarpeta: 'Folder Autostart',
    estadoHabilitado: 'Włączony',
    estadoDeshabilitado: 'Wyłączony',
    etiquetaSeguridad: 'Zabezpieczenia',
    etiquetaControlador: 'Sterownik',
    avisoSeguridad: 'Wpis zabezpieczeń: nie można go wyłączyć.',
    avisoOem:
      'To sterownik urządzenia; jego wyłączenie może wpłynąć na dźwięk, klawisze lub touchpad.',
    necesitaAdmin: 'Wymaga administratora',
    deshabilitar: 'Wyłącz',
    habilitar: 'Włącz',
    deshacer: 'Cofnij',
    recargar: 'Odśwież',
    deshacerTitulo: 'Cofnij ostatnią zmianę',
    deshacerMensaje: 'Zostanie przywrócony poprzedni stan startowy tych wpisów:',
    deshacerNada: 'Nie ma zmiany do cofnięcia.',
    hechoOk: 'Zmiany zastosowane.',
    deshechoOk: 'Przywrócono poprzedni stan.',
    omitidosNota:
      'Pominięto wpisy, które już nie istnieją, były już w tym stanie lub są wpisami zabezpieczeń.',
    aislado: 'W środowisku izolowanym programy startowe są tylko do odczytu.',
    error: 'Nie udało się ukończyć operacji.',
  },
  fichaInicio: {
    nombre: 'Programy startowe',
    descripcion: 'Odwracalnie wyłącz to, co uruchamia się z Windows na Twoim koncie.',
  },
  apps: {
    titulo: 'Aplikacje Windows',
    intro:
      'Odinstaluj ze SWOJEGO konta aplikacje Microsoft Store, których nie używasz (np. Copilot). Dotyczy tylko Twojego użytkownika i nie wymaga administratora. Uwaga: nie ma cofania; aby je przywrócić, zainstaluj ponownie z Microsoft Store.',
    guiaTitulo: 'Jak to działa i czego NIE narusza',
    guia1:
      'Zaznacz aplikacje do usunięcia i kliknij «Odinstaluj». Na początku nic nie jest zaznaczone.',
    guia2: 'Dotyczy tylko TWOJEGO użytkownika (nie całego komputera) i NIE wymaga administratora.',
    guia3:
      'Oferowane są tylko znane aplikacje Microsoft Store. Nigdy sam Sklep, przeglądarka, składniki systemu ani nic, co Windows oznacza jako nieusuwalne.',
    guia4:
      'NIE ma automatycznego cofania: aby odzyskać aplikację, zainstaluj ją ponownie z Microsoft Store (link jest, gdy jest znany).',
    guia5: 'Usuwa tylko kopię z TWOJEGO konta: nie narusza innych kont, systemu ani zabezpieczeń.',
    cargando: 'Odczytywanie zainstalowanych aplikacji…',
    vacio: 'Żadna z aplikacji z listy nie jest zainstalowana na Twoim koncie.',
    desinstalar: 'Odinstaluj',
    recargar: 'Odśwież',
    reinstalar: 'Zainstaluj ponownie z Microsoft Store',
    buscarTienda: 'Znajdź w Microsoft Store',
    hechoOk: 'Aplikacje odinstalowane.',
    fallidasNota: 'Niektórych nie udało się odinstalować.',
    aislado: 'W środowisku izolowanym aplikacje są tylko do odczytu.',
    error: 'Nie można ukończyć operacji.',
    ningunaSel: 'Zaznacz co najmniej jedną aplikację.',
  },
  fichaApps: {
    nombre: 'Aplikacje Windows',
    descripcion: 'Odinstaluj ze swojego konta nieużywane aplikacje Sklepu, np. Copilot.',
  },
  servidoresDns: {
    titulo: 'Serwery DNS',
    intro:
      'Zmień serwer DNS komputera na znany (Cloudflare, Google lub Quad9) albo zostaw automatyczny. Wybierz dostawcę i połączenia sieciowe, do których go zastosować. Możesz cofnąć zmianę opcją «Cofnij».',
    guiaTitulo: 'Jak to działa i czego nie rusza',
    guia1:
      'Wybierz dostawcę DNS i zaznacz połączenia sieciowe, w których chcesz go użyć, a potem naciśnij «Zastosuj».',
    guia2:
      'DNS jest jak książka adresowa internetu: zamienia nazwy (przyklad.com) na adresy. Zmiana może przyspieszyć przeglądanie lub zwiększyć prywatność.',
    guia3:
      'Oferowani są tylko znani dostawcy i ich stałe adresy: nigdy nie wpisujesz adresu ręcznie. Pokazywane są tylko prawdziwe, aktywne połączenia, nigdy VPN ani adapter wirtualny.',
    guia4:
      '«Automatyczny (DHCP)» przywraca DNS podawany przez router. «Cofnij» przywraca dokładnie to, co było przed ostatnią zmianą.',
    guia5:
      'Zmiana prosi o uprawnienia administratora w oknie Windows. Poprzedni stan jest zapisywany najpierw, aby można było cofnąć.',
    cargando: 'Odczytywanie połączeń sieciowych…',
    vacio: 'Brak aktywnych fizycznych połączeń sieciowych.',
    proveedor: 'Dostawca DNS',
    interfaces: 'Połączenia sieciowe',
    actual: 'Teraz:',
    personalizado: 'niestandardowy',
    aplicar: 'Zastosuj',
    deshacer: 'Cofnij',
    recargar: 'Odśwież',
    hechoOk: 'Zmieniono serwer DNS.',
    deshechoOk: 'Przywrócono DNS do poprzedniego stanu.',
    aislado: 'W środowisku izolowanym serwery DNS są tylko do odczytu.',
    fallo: 'Nie udało się dokończyć zmiany.',
    sinProveedor: 'Wybierz dostawcę DNS.',
    ningunaSel: 'Zaznacz co najmniej jedno połączenie sieciowe.',
    accesoAConsulta: 'Sprawdź DNS domeny',
    accesoDesdeConsulta: 'Zmień serwery DNS komputera',
  },
  ficha: {
    nombre: 'Optymalizacja Windows',
    descripcion: 'Odwracalne ustawienia prywatności, wydajności i usług z funkcją „Cofnij”.',
  },
  fichaServidoresDns: {
    nombre: 'Serwery DNS',
    descripcion: 'Zmień DNS komputera na Cloudflare, Google lub Quad9, albo zostaw automatyczny.',
  },
};
