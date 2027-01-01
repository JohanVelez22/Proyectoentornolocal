import type { TextosParciales } from '../es';
import { githubPl } from '../github/pl';
import { terminalRemotaPl } from '../terminalRemota/pl';
import { agendaPl } from '../agenda/pl';
import { editoresPl } from '../editores/pl';
import { piezasTerminalPl } from '../piezasTerminal/pl';
import { instalacionesPl } from '../instalaciones/pl';
import { exportarProyectoPl } from '../exportarProyecto/pl';
import { topologiaPl } from '../topologia/pl';
import { q10Pl } from '../q10/pl';
import { q8Pl } from '../q8/pl';
import { q11Pl } from '../q11/pl';
import { qa022Pl } from '../qa022/pl';
import { r11Pl } from '../r11/pl';
import { textosP8 } from '../p8';
import { r17Pl } from '../r17';
import { r18Pl } from '../r18';
import { r19Pl } from '../r19';
import { trasladoPl } from '../traslado/pl';
import { p10Pl } from '../p10/pl';
import { p4vozPl } from '../p4voz/pl';
import { p4Pl } from '../p4/pl';
import { p5Pl } from '../p5/pl';
import { p11aPl } from '../p11a/pl';
import { p11dPl } from '../p11d/pl';
import { r20Pl } from '../r20/pl';
import { r21Pl } from '../r21/pl';
import { p11cPl } from '../p11c/pl';
import { p2Pl } from '../p2/pl';
import { p3Pl } from '../p3/pl';
import { p6Pl } from '../p6/pl';
import { p7Pl } from '../p7/pl';
import { p11bPl } from '../p11b/pl';
import { p11ePl } from '../p11e/pl';
import { reportePl } from '../reporte/pl';
import { q5bPl } from '../q5b/pl';
import { telegramPantallaPl } from '../telegramPantalla/pl';
import { p12Pl } from '../p12/pl';

const pr = new Intl.PluralRules('pl');
/** Plural con el número delante, según la regla del idioma (uno / pocos / muchos). */
const plural = (n: number, one: string, few: string, many: string): string => {
  const cat = pr.select(n);
  return `${n} ${cat === 'one' ? one : cat === 'few' ? few : many}`;
};

/**
 * Claves añadidas después de la traducción inicial (D47 en adelante), en este idioma. Se fusionan
 * sobre el diccionario principal al cargar (ver `i18n/index.ts`); lo que falte sale en inglés.
 * Las claves pendientes las lista `node scripts/i18n-faltantes.mjs`.
 */
const p8Pl = textosP8('pl');

export const plExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: 'Język według kraju (Accept-Language)',
    regionPlaceholder: 'Wybierz kraj…',
    respuesta: 'Odpowiedź',
  },
  tarjetaProyecto: {
    detalles: 'Szczegóły',
    compartir: 'Udostępnij',
  },
  guiaVideo: {
    noDisponible: 'Ten film nie jest dostępny w tej wersji.',
  },
  tareas: {
    repoEjecutaResumen: 'To, co jest w repozytorium, jest uruchamiane bez zmian',
  },
  app: {
    lema: 'Lokalne środowisko, gotowe do pracy',
  },
  resumenGlobal: {
    cortoApagado: 'Wszystko wył.',
    cortoEncendidos: (n: number) => `${n} uruchomione`,
    cortoErrores: (n: number) => plural(n, 'z błędem', 'z błędami', 'z błędami'),
    cortoCargando: 'Łączenie…',
    cortoSinConexion: 'Brak łączności',
    irAServicios: 'Otwórz Usługi',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: błąd`,
    variosErrores: (n: number) => `${n} usług z błędami`,
    irAlServicio: 'Przejdź do usługi',
    problemasInicio: (n: number) =>
      plural(n, 'problem w Start', 'problemy w Start', 'problemów w Start'),
  },
  acciones: {
    aumentar: 'Zwiększ',
    disminuir: 'Zmniejsz',
    irA: (destino: string) => `Przejdź do: ${destino}`,
    elegirOpcion: 'Wybierz opcję',
    ejemploPrefijo: 'Np.:',
    copiarCompleto: 'Kopiuj cały tekst',
  },
  errores: {
    uacHuerfano:
      'Jeśli pojawi się okno zgody systemu Windows, można je anulować: nic już nie robi.',
    codigos: {
      'acme.fallo': 'Nie udało się zrealizować żądania do Let’s Encrypt.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt nie widzi jeszcze rekordu TXT „_acme-challenge“. Sprawdź, czy utworzono go w DNS Twojej domeny, i spróbuj ponownie za kilka minut.',
      'acme.pedido_caducado': 'Żądanie do Let’s Encrypt wygasło. Zacznij od nowa.',
      ...terminalRemotaPl.codigos,
      ...agendaPl.codigos,
      ...p7Pl.codigos,
      ...editoresPl.codigos,
      ...githubPl.codigos,
      ...p11dPl.codigos,
      ...r20Pl.codigos,
      ...r21Pl.codigos,
      ...piezasTerminalPl.codigos,
      ...instalacionesPl.codigos,
      ...exportarProyectoPl.codigos,
      ...p11cPl.codigos,
      'contenedores.compose_proyecto_ajeno':
        'Istnieją już kontenery o nazwie tego projektu Compose uruchomione z innego folderu. Nic nie jest zmieniane, aby nie mieszać projektów.',
      'contenedores.compose_proveedor':
        'Ten plik Compose deklaruje dostawcę (provider): Compose uruchomiłby na twoim komputerze program z folderu projektu. Projekt nie zostanie uruchomiony ani zatrzymany.',
      'contenedores.no_detenido': 'Można usunąć tylko zatrzymany kontener. Najpierw go zatrzymaj.',
      'contenedores.imagen_en_uso': 'Kontener używa tego obrazu: nie można go usunąć.',
      'contenedores.sin_archivo_compose':
        'W folderze tego projektu nie ma pliku compose.yaml ani docker-compose.yml.',
      'contenedores.sin_compose':
        '{motor} nie ma dostępnego Compose. Zainstaluj wtyczkę Compose silnika (Docker Desktop już ją zawiera).',
      'ia.uso_destino_existe':
        'Plik o tej nazwie już istnieje (dodano .csv). Wybierz inną nazwę, aby go nie nadpisać.',
      'ia.uso_no_guardado':
        'Nie udało się zapisać historii użycia AI. Sprawdź miejsce na dysku i uprawnienia folderu danych.',
      'ia.uso_sin_confirmar':
        'Potwierdź przed usunięciem historii użycia AI: tego nie można cofnąć.',
      'herramientas.juego_invalido': 'Nieprawidłowe dane we fragmencie: {campo}.',
      'herramientas.juego_sin_runtime':
        '{lenguaje} nie jest zainstalowany. Zainstaluj go w sekcji Wersje.',
      'herramientas.juego_ocupado': 'Fragment jest już uruchomiony.',
      'herramientas.juego_no_lanza':
        'Nie udało się uruchomić interpretera. Sprawdź, czy wersja jest nadal zainstalowana.',
      'herramientas.voz_ruta_voz':
        'Ścieżka folderu, w którym zainstalowano głos, zawiera znaki nieobsługiwane przez program głosowy (na przykład litery innego alfabetu). Przenieś folder danych aplikacji do ścieżki bez takich znaków.',
      'herramientas.transcripcion_ruta_modelo':
        'Ścieżka folderu, w którym zainstalowano model, zawiera znaki nieobsługiwane przez program do transkrypcji (na przykład litery innego alfabetu). Przenieś folder danych aplikacji do ścieżki bez takich znaków.',
      'herramientas.motor_sin_confirmar': 'Przed instalacją trzeba potwierdzić pobieranie.',
      'herramientas.motor_desconocido':
        'Tego pakietu nie ma w katalogu lub nie jest zainstalowany.',
      'herramientas.motor_ocupado': 'Instalacja już trwa. Poczekaj, aż się zakończy.',
      'herramientas.salida_invalida': 'Nie można tego zapisać w takim typie pliku.',
      'herramientas.ocr_fallo': 'Nie udało się odczytać tekstu z obrazu.',
      'herramientas.ocr_ocupada': 'Odczyt już trwa. Poczekaj, aż się zakończy.',
      'herramientas.ocr_sin_motor': 'Odczyt obrazów nie jest dostępny w tym oknie.',
      'herramientas.ocr_imagen_grande':
        'Obraz jest za duży, by go odczytać ({ancho}×{alto} px; maksimum {maximo}).',
      'herramientas.ocr_idioma': 'Wybierz od jednego do trzech zainstalowanych języków.',
      'herramientas.ocr_idioma_no_instalado':
        'Język „{idioma}” nie jest zainstalowany. Zainstaluj go przed odczytem.',
      'herramientas.ocr_plazo': 'Odczyt trwał dłużej niż {segundos} s i został anulowany.',
      'herramientas.ocr_cancelada': 'Odczyt anulowany.',
      'herramientas.ocr_opciones': 'Opcje odczytu są nieprawidłowe.',
      'herramientas.voz_fallo': 'Nie udało się zamienić tekstu na mowę.',
      'herramientas.voz_ocupada': 'Konwersja już trwa. Poczekaj, aż się zakończy.',
      'herramientas.voz_sin_motor': 'Program do mowy nie jest zainstalowany.',
      'herramientas.voz_no_instalada': 'Ten głos nie jest zainstalowany.',
      'herramientas.voz_texto_vacio': 'Wpisz tekst, który chcesz usłyszeć.',
      'herramientas.voz_texto_largo':
        'Tekst jest za długi na jedną konwersję (maksimum {maximo} znaków).',
      'herramientas.voz_plazo': 'Konwersja trwała dłużej niż {segundos} s i została anulowana.',
      'herramientas.voz_cancelada': 'Konwersja anulowana.',
      'herramientas.transcripcion_fallo': 'Nie udało się przepisać nagrania.',
      'herramientas.transcripcion_ocupada': 'Przepisywanie już trwa. Poczekaj, aż się zakończy.',
      'herramientas.transcripcion_sin_motor': 'Program do przepisywania nie jest zainstalowany.',
      'herramientas.transcripcion_sin_modelo': 'Wybrany model nie jest zainstalowany.',
      'herramientas.transcripcion_formato':
        'Tego formatu dźwięku nie można przepisać. Obsługiwane formaty: {formatos}.',
      'herramientas.transcripcion_archivo': 'Nie udało się odczytać tego nagrania.',
      'herramientas.transcripcion_grande':
        'Nagranie jest za długie lub za duże (maksimum {maximo}).',
      'herramientas.transcripcion_vacia': 'Nagranie jest puste lub nie zawiera mowy.',
      'herramientas.transcripcion_plazo':
        'Przepisywanie trwało dłużej niż {segundos} s i zostało anulowane.',
      'herramientas.transcripcion_cancelada': 'Przepisywanie anulowane.',
      'grabacion.config_invalida': 'Ustawienia nagrywania są nieprawidłowe.',
      'grabacion.sin_confirmar': 'Najpierw potwierdź, co zostanie nagrane.',
      'grabacion.ocupada': 'Nagrywanie już trwa.',
      'grabacion.fuente_invalida': 'Ten ekran lub okno nie jest już dostępne. Odśwież listę.',
      'grabacion.area_invalida': 'Wybrany obszar jest nieprawidłowy. Wybierz go ponownie.',
      'grabacion.no_disponible': 'Na tym komputerze nie można nagrać ekranu.',
      'grabacion.permiso_denegado':
        'System nie zezwala na nagrywanie ekranu. Przyznaj uprawnienie w ustawieniach systemu.',
      'grabacion.sin_grabacion': 'Brak nagrania do zapisania.',
      'grabacion.trozo_invalido': 'Rejestrator wysłał nieprawidłowe dane i zatrzymał się.',
      'grabacion.escritura_fallo':
        'Nie udało się zapisać nagrania na dysku. Sprawdź wolne miejsce.',
      'grabacion.destino_invalido': 'Nie można zapisać w tej lokalizacji.',
      'grabacion.destino_existe': 'Plik o tej nazwie już istnieje; nie zostanie nadpisany.',
      'herramientas.wsl_faltan_requisitos':
        'W dystrybucji brakuje programów ({faltan}). Zainstaluj je poleceniami z przewodnika (poproszą o hasło do Linuksa) i spróbuj ponownie.',
      'herramientas.wsl_instalacion_fallo':
        'Oficjalny instalator nie zakończył się poprawnie (kod {codigo}). Żaden z Twoich plików nie został zmieniony; sprawdź połączenie z internetem i spróbuj ponownie.',
      'herramientas.config_sin_confirmar':
        'Potwierdź zmianę przed kontynuowaniem: nic nie zapisano.',
      'herramientas.tema_invalido':
        'Motyw Oh My Posh jest nieprawidłowy lub zmienił się po pobraniu. Pobierz motywy ponownie.',
      'herramientas.path_respaldo_distinto':
        'Kopia zapasowa zmieniła się od czasu pokazania, więc nie została zastosowana. Otwórz ją ponownie i sprawdź.',
      'herramientas.path_respaldo_ajeno':
        'Ta kopia nie pochodzi z tej sesji, więc nie zastosuje się jej jednym kliknięciem. Otwórz ją jako propozycję i zapisz zwykłą drogą.',
      'herramientas.path_invalido':
        'Wpis PATH nr {entrada} jest nieprawidłowy ({razon}). Nic nie zapisano.',
      'herramientas.path_largo':
        'Wynikowy PATH ma {longitud} znaków, a maksimum to {maximo}. Usuń wpisy i spróbuj ponownie.',
      'herramientas.path_cambiado':
        'PATH zmienił się podczas edycji (zmienił go inny program). Wczytaj go ponownie i powtórz zmianę.',
      'herramientas.path_sin_confirmar': 'Brak potwierdzenia zmiany PATH.',
      'herramientas.path_sin_respaldo':
        'Brak kopii zapasowej do przywrócenia albo nie udało się zapisać kopii wstępnej. Nic nie zmieniono.',
      'herramientas.path_cancelado':
        'Anulowano zgodę administratora: systemowy PATH się nie zmienił.',
      'herramientas.path_no_guardado': 'Nie udało się zapisać PATH ({motivo}).',
      'herramientas.descomprimir_invalido':
        'Plik jest uszkodzony lub nie jest prawidłowym plikiem skompresowanym.',
      'herramientas.descomprimir_necesita_7zip':
        'Tego formatu (pojedyncze .gz, .bz2 lub .xz, .cab, .iso…) nie można tu otworzyć. ZIP, 7z, RAR, tar.gz, tar.bz2 i tar.xz można.',
      'herramientas.descomprimir_formato':
        'Ten Windows nie potrafi bezpiecznie otwierać plików {formato}: jego program „tar” ich nie obsługuje lub nie udało się odczytać ich zawartości. Spróbuj innego formatu lub zaktualizuj Windows.',
      'herramientas.descomprimir_sin_confirmar': 'Brak potwierdzenia rozpakowania.',
      'herramientas.descomprimir_peligroso':
        'Archiwum ma niebezpieczne ścieżki lub zostało zmanipulowane: nic nie rozpakowano ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'Archiwum jest chronione hasłem i to narzędzie go nie otworzy.',
      'herramientas.descomprimir_metodo':
        'Archiwum używa metody kompresji, której to narzędzie nie obsługuje.',
      'herramientas.descomprimir_demasiado':
        'Archiwum przekracza limit bezpieczeństwa ({limite}, maksimum {maximo}). Możesz go zwiększyć w Zaawansowanych, jeśli ufasz plikowi.',
      'herramientas.descomprimir_pisa':
        'Niektóre pliki już istnieją i zostałyby nadpisane ({cantidad}): {lista}. Brak potwierdzenia nadpisania.',
      'herramientas.descomprimir_conflicto':
        'Tam, gdzie miał być folder, jest plik (lub odwrotnie): {nombre}.',
      'herramientas.descomprimir_destino': 'Folder docelowy jest nieprawidłowy (to plik).',
      'herramientas.descomprimir_ocupado': 'Rozpakowywanie już trwa.',
      ...p11aPl.errores,
      ...p11ePl.errores,
      'chat.argumento_invalido': 'Nieprawidłowy argument: {campo}.',
      'chat.no_existe': 'Ta rozmowa już nie istnieje.',
      'chat.no_guardado':
        'Nie udało się zapisać historii czatu. Proszę sprawdzić miejsce na dysku i uprawnienia folderu danych.',
      'chat.mensaje_vacio': 'Proszę napisać wiadomość lub dołączyć obraz.',
      'chat.mensaje_largo': 'Wiadomość jest za długa (maksymalnie {maximo} znaków).',
      'chat.datos_sensibles':
        'Wiadomość zdaje się zawierać klucze lub sekrety ({cantidad}). Proszę zdecydować, czy usunąć je przed wysłaniem.',
      'chat.nube_sin_aceptar':
        'Przed wysłaniem proszę zaakceptować ostrzeżenie o chmurze dla: {proveedores}.',
      'chat.sin_modelo':
        'Brak dostępnego modelu lokalnego. Proszę zainstalować jeden w AI › Lokalnie lub wybrać dostawcę w chmurze.',
      'chat.sin_vision':
        'Ten model nie obsługuje obrazów. Proszę wybrać model z widzeniem lub usunąć obrazy.',
      'chat.imagen_invalida': 'Obraz jest nieprawidłowy: proszę użyć PNG, JPEG lub WebP do 5 MB.',
      'chat.imagen_grande': 'Obraz ma zbyt wiele pikseli: maksymalnie {megapixeles} megapikseli.',
      'chat.demasiadas_imagenes':
        'W jednej wiadomości można dołączyć maksymalnie {maximo} obrazów.',
      'chat.reservado':
        'Ta informacja jest zastrzeżona, aby chronić integralność projektu. Chętnie wyjaśnię, jak korzystać z dowolnej części WolfCore Dev.',
      'chat.nombre_archivo':
        'Nazwy pliku nie można użyć na tym komputerze. Poproś model o prostszą nazwę.',
      'chat.fuera_de_normas':
        'To pytanie wykracza poza zasady Czatu. Po pomoc z WolfCore Dev zwróć się do Zen-Pas.',
      'chat.ocupado': 'Ta rozmowa już czeka na odpowiedź.',
      'chat.demasiadas':
        'Zbyt wiele odpowiedzi jest w toku. Proszę poczekać lub zatrzymać jedną z nich.',
      'chat.sin_respuesta':
        'Model nie zwrócił odpowiedzi. Proszę spróbować ponownie lub wybrać inny model.',
      'chat.combo_sin_opciones':
        'Żaden dostawca z kombinacji nie może być teraz użyty (brakuje klucza lub modelu).',
      'voz.sin_via': 'Dyktowanie jest wyłączone. Włącz je w AI › Głos.',
      'voz.audio_invalido': 'Nagrany dźwięk jest nieprawidłowy. Spróbuj ponownie.',
      'voz.audio_largo': 'Nagranie trwa dłużej niż {segundos} s.',
      'voz.sin_texto': 'W nagraniu nic nie zrozumiano.',
      'voz.formato_local':
        'Lokalna transkrypcja nie obsługuje tego formatu dźwięku: wybierz dostawcę w AI › Głos.',
      'voz.nube_sin_aceptar': 'Zaakceptuj w AI › Głos, że dźwięk opuszcza komputer.',
      'voz.nube_sin_confirmar':
        'Przed zapisaniem potwierdź, że rozumiesz, iż dźwięk opuszcza komputer.',
      'voz.sin_modelo': 'Podaj model transkrypcji w AI › Głos.',
      'voz.proveedor_sin_audio': 'Ten dostawca nie oferuje transkrypcji dźwięku.',
      'voz.argumento_invalido': 'Nieprawidłowa wartość w ustawieniach głosu: {campo}.',
      'voz.ocupado': 'Trwa już przepisywanie dyktowania: poczekaj, aż się skończy.',
      'voz.proveedor_sin_voz': 'Ten dostawca nie oferuje głosów (zamiana tekstu na mowę).',
      'voz.texto_invalido': 'Tekst do przeczytania na głos jest nieprawidłowy.',
      'voz.lectura_sin_proveedor': 'W AI › Głos nie wybrano głosu dostawcy.',
      'voz.lectura_nube_sin_aceptar': 'Zaakceptuj w AI › Głos, że tekst opuszcza Twój komputer.',
      'voz.lectura_nube_sin_confirmar':
        'Najpierw zaakceptuj ostrzeżenie: czytany tekst opuszcza Twój komputer.',
      'telegram.archivo_grande': 'Plik z Telegrama jest zbyt duży.',
      'telegram.pin_formato': 'PIN musi mieć od 6 do 12 cyfr.',
      'telegram.pin_incorrecto': 'PIN jest błędny. Do blokady zostało prób: {restantes}.',
      'telegram.pin_bloqueado':
        'Akcje zdalne są zablokowane z powodu błędnych PIN-ów. Spróbuj ponownie za {minutos} min lub zresetuj PIN.',
      'telegram.pin_existe': 'PIN już istnieje. Aby go zmienić, użyj „Zmień PIN” z obecnym PIN-em.',
      'telegram.sin_pin': 'Najpierw utwórz PIN w sekcji Bezpieczeństwo (PIN).',
      'telegram.codigo_incorrecto': 'Kod jest błędny. Zostało prób: {restantes}.',
      'telegram.codigo_caducado':
        'Kod wygasł, został już użyty lub skończyły się próby. Poproś o nowy.',
      'telegram.codigo_limite':
        'W ostatniej godzinie poproszono już o 3 kody. Poczekaj {minutos} min.',
      'telegram.codigo_requerido': 'Wpisz kod wysłany na Twój e-mail odzyskiwania.',
      'telegram.sin_correo': 'Nie powiązano e-maila odzyskiwania.',
      'telegram.correo_envio': 'Nie udało się wysłać e-maila. Sprawdź dostawcę w sekcji Poczta.',
      'telegram.seguridad_no_guardada':
        'Nie udało się zapisać próby na dysku: dla bezpieczeństwa PIN nie został sprawdzony. Sprawdź miejsce i uprawnienia folderu danych.',
      'telegram.autorizacion_requerida':
        'Aby zmienić lub usunąć e-mail odzyskiwania, wpisz obecny PIN albo kod wysłany na ten e-mail.',
      'chat.sin_confirmar':
        'Proszę potwierdzić akcję w oknie dialogowym, zanim przejdą Państwo dalej.',
      'chat.documento_tipo':
        'Tego typu pliku nie można dołączyć: użyj PDF, DOCX, XLSX, tekstu lub kodu.',
      'chat.documento_grande': 'Dokument jest za duży (maksymalnie {maximo}).',
      'chat.documento_invalido': 'Dokument jest uszkodzony lub nie jest typu wskazanego w nazwie.',
      'chat.documento_peligroso':
        'Dokument wygląda na zmanipulowany (bomba ZIP lub niedozwolona zawartość) i nie został otwarty.',
      'chat.documento_cifrado':
        'PDF jest chroniony hasłem: usuń zabezpieczenie i dołącz go ponownie.',
      'chat.documento_complejo':
        'Dokument jest zbyt duży lub złożony, aby go odczytać: spróbuj z jego częścią.',
      'chat.documento_vacio':
        'Dokument nie zawiera czytelnego tekstu. Jeśli to skan, użyj „Obraz na tekst” w Narzędziach.',
      'chat.documento_ocupado': 'Trwa odczyt innego dokumentu lub konwersja: poczekaj chwilę.',
      'chat.documento_caducado': 'Dokument nie jest już przygotowany: usuń go i dołącz ponownie.',
      'chat.demasiados_documentos': 'Za dużo dokumentów: maksymalnie {maximo} na wiadomość.',
      'chat.documentos_sin_confirmar':
        'Najpierw potwierdź, że zawartość dokumentów zostanie wysłana do {proveedores}.',
      'telegram.token_invalido':
        'Ten tekst nie wygląda na token Telegrama. Powinien wyglądać tak: 123456789:AAH… (daje go @BotFather).',
      'telegram.token_rechazado':
        'Telegram nie akceptuje tego tokenu. Proszę sprawdzić, czy skopiowano go w całości, lub poprosić @BotFather o nowy.',
      'telegram.sin_chat': 'Najpierw powiąż czat: wyślij /start do bota i zatwierdź go tutaj.',
      'telegram.sin_token': 'Najpierw proszę zapisać token bota.',
      'telegram.sin_red':
        'Nie można połączyć się z Telegramem. Proszę sprawdzić połączenie z internetem.',
      'telegram.plazo': 'Telegram nie odpowiedział na czas. Proszę spróbować ponownie.',
      'telegram.respuesta_rara': 'Telegram odpowiedział czymś nieoczekiwanym (kod {estado}).',
      'telegram.limite': 'Telegram prosi o odczekanie {segundos} s przed kontynuowaniem.',
      'telegram.conflicto':
        'Inny program odczytuje wiadomości tego bota (lub aktywny jest webhook). Proszę używać bota tylko dla WolfCore Dev.',
      'telegram.sin_confirmar':
        'Proszę potwierdzić akcję w oknie dialogowym, zanim przejdą Państwo dalej.',
      'telegram.chat_no_pendiente':
        'Ten czat nie znajduje się już na liście oczekujących. Proszę poprosić o ponowne wysłanie /start do bota.',
      'telegram.ya_vinculado':
        'Czat jest już połączony. Proszę go odłączyć, zanim zatwierdzą Państwo inny.',
      'telegram.argumento_invalido': 'Nieprawidłowy argument: {campo}.',
      'wsl.sin_confirmar':
        'Proszę potwierdzić akcję w oknie dialogowym, zanim przejdą Państwo dalej.',
      'wsl.virtualizacion_apagada':
        'Wirtualizacja jest wyłączona w oprogramowaniu układowym (BIOS/UEFI) tego komputera. Proszę ją tam włączyć i spróbować ponownie.',
      'wsl.ocupado': 'Instalacja WSL jest już w toku.',
      'wsl.reinicio_fallo':
        'Nie udało się zaplanować ani anulować ponownego uruchomienia. Jeśli żadne nie było zaplanowane, nie ma czego anulować.',
      'edicion.sin_confirmar':
        'Proszę potwierdzić akcję w oknie dialogowym, zanim przejdą Państwo dalej.',
      'edicion.sin_entender':
        'Proszę zaznaczyć pole potwierdzające, że system Windows pozostanie nieaktywowany.',
      'edicion.no_es_home':
        'Ten system Windows nie jest już wykazywany jako wersja Home, więc niczego nie zmieniono.',
      'edicion.no_leida':
        'Nie udało się odczytać wersji systemu Windows, więc niczego nie zmieniono.',
      'edicion.ocupado': 'Działanie dotyczące wersji jest już w toku.',
      'red.red_cambio':
        'Sieć zmieniła się podczas wyszukiwania, więc zostało ono zatrzymane. Wyszukaj ponownie.',
      'proyectos.paso_generar_no_omitible':
        'Kroków tworzących projekt oficjalnym poleceniem nie można pominąć.',
      'proyectos.sin_venv':
        'Brak środowiska wirtualnego .venv: najpierw uruchom „Utwórz środowisko wirtualne”.',
      'ia.reglas_bloque_alterado':
        'Blok WolfCore Dev (między jego znacznikami) nie może być stąd zmieniany, usuwany ani dodawany: edytuj tylko to, co jest poza nim.',
      'ia.reglas_secreto':
        'Nowy tekst wygląda na zawierający klucz lub sekret: nie został zapisany. Takie pliki zwykle trafiają do repozytorium.',
      'ia.plantillas_grande':
        'Plik ma ponad {maximo} KB: nie wygląda na plik szablonów, niczego nie zaimportowano.',
      'ia.plantillas_clave':
        'Plik zawiera pole klucza („{campo}”): ze względów bezpieczeństwa niczego nie zaimportowano. Szablony nigdy nie zawierają kluczy.',
      'ia.plantillas_url':
        'Adres „{nombre}” nie jest bezpiecznym http(s) albo nie jest oficjalny dla swojego typu: niczego nie zaimportowano.',
      'ia.plantillas_nombre_repetido':
        'Nazwa „{nombre}” występuje dwa razy: zmień ją, aby zaimportować.',
      'ia.plantillas_nombre_existe':
        'Dostawca o nazwie „{nombre}” już istnieje: nadaj mu inną nazwę, aby go zaimportować.',
      'ia.plantillas_invalidas':
        'Plik szablonów jest nieprawidłowy lub zawiera coś niedozwolonego (klucz, niebezpieczny adres lub nadmiarowe pola): nic nie zaimportowano.',
      'ia.plantillas_sin_confirmar': 'Potwierdź, że chcesz zaimportować szablony dostawców.',
      'conversor.rango_invalido':
        'Podane strony są nieprawidłowe: użyj numerów z dokumentu, na przykład 1-3, 5.',
      'conversor.pocos_pdf': 'Do połączenia potrzeba od 2 do 50 plików PDF.',
      'herramientas.fuente_no_es_tuya':
        'Ta czcionka nie jest zainstalowana dla Twojego użytkownika: można usunąć tylko czcionki użytkownika.',
      'plantillas.sin_archivos':
        'W folderze nie ma plików do zapisania: wszystko zostało pominięte (na przykład .env, vendor lub node_modules).',
      'herramientas.politica_directiva':
        'Zasady wykonywania programu PowerShell ustawia polityka organizacji: nie można ich tu zmienić.',
      'herramientas.fuente_fallo':
        'Nie udało się zainstalować czcionki. Proszę sprawdzić połączenie z internetem i spróbować ponownie.',
      'doctor.puerto_huerfano':
        'Port {puerto} usługi {servicio} zajmuje pozostawiony proces WolfCore Dev ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} jest już uruchomiony poza WolfCore Dev ({programa}). Można go używać bez zmian albo zamknąć, aby zarządzał nim WolfCore Dev.',
      'respaldo_nube.carpeta_invalida':
        'Nie można użyć tego folderu: wybierz istniejący zwykły folder (nie łącze, nie katalog główny dysku ani folder danych WolfCore Dev).',
      'respaldo_nube.no_escribe':
        'Nie udało się zapisać w wybranym folderze. Sprawdź, czy istnieje i czy masz uprawnienia do zapisu.',
      'respaldo_nube.verificacion':
        'Kopia zapasowa nie przeszła weryfikacji, więc jej nie zapisano. Żadna wcześniejsza kopia nie została usunięta.',
      'respaldo_nube.archivo_invalido': 'Ten plik nie jest kopią zapasową WolfCore Dev.',
      'copias.sin_destino': 'Wybierz, gdzie przechowywać kopie zapasowe.',
      'copias.en_curso': 'Kopia jest już tworzona. Poczekaj, aż się zakończy.',
      'copias.fallo': 'Nie udało się utworzyć kopii zapasowej.',
      'copias.nada_que_copiar': 'Przy tym wyborze nie ma nic do skopiowania.',
      'copias.nada_que_restaurar': 'Wybierz, co przywrócić.',
      'copias.proyecto_sin_carpeta': 'Folder projektu nie istnieje.',
      'copias.demasiado_grande': 'Kopia byłaby zbyt duża (do {maximo} GB).',
      'copias.no_escribe':
        'Nie udało się zapisać w folderze kopii. Sprawdź, czy istnieje i czy masz prawo zapisu.',
      'copias.verificacion': 'Kopia nie przeszła weryfikacji i nie została zapisana.',
      'copias.no_encontrada': 'Tej kopii nie ma już w miejscu docelowym.',
      'copias.copia_danada': 'Kopia jest uszkodzona lub zmieniona: nic nie przywrócono.',
      'copias.contrasena_requerida': 'Wpisz hasło kopii.',
      'copias.contrasena_incorrecta': 'Hasło jest nieprawidłowe: nic nie przywrócono.',
      'copias.contrasena_debil': 'Hasło musi mieć co najmniej {minimo} znaków.',
      'copias.clave_ilegible': 'Nie udało się odczytać zapisanego klucza kopii: wpisz go ponownie.',
      'copias.sin_cifrado_sistema':
        'Ten komputer nie może przechowywać zaszyfrowanych kluczy (szyfrowanie systemowe jest niedostępne).',
      'copias.confirmacion': 'Potwierdź przywracanie, aby kontynuować.',
      'copias.no_preparada': 'Otwórz kopię ponownie, aby ją przywrócić.',
      'copias.sin_carpeta': 'Wybierz folder przywracania.',
      'copias.destino_existe':
        'W miejscu docelowym istnieje już folder lub plik o tej nazwie: nic nie zapisano.',
      'copias.instancia_apagada': 'Uruchom instancję WolfCore Dev {instancia}, aby użyć jej bazy.',
      'copias.instancia_incompatible': 'Baza używa innego silnika niż instancja {instancia}.',
      'copias.s3_invalido': 'Pole „{campo}” magazynu S3 jest nieprawidłowe.',
      'copias.s3_sin_https':
        'Endpoint S3 musi używać HTTPS (wyjątek tylko dla 127.0.0.1 lub [::1]).',
      'copias.s3_sin_claves': 'Brakuje klucza dostępu lub klucza tajnego S3.',
      'copias.s3_credenciales': 'Magazyn odrzucił klucze dostępu.',
      'copias.s3_no_existe': 'Taki kubeł nie istnieje w tym magazynie.',
      'copias.s3_red': 'Nie udało się połączyć z magazynem S3. Sprawdź endpoint i sieć.',
      'copias.s3_respuesta': 'Magazyn S3 odpowiedział błędem ({estado}).',
      'copias.sin_cifrar':
        'Ta kopia nie jest zaszyfrowana, choć kopie mają być szyfrowane: nie da się sprawdzić jej pochodzenia.',
      'copias.nombre_no_coincide':
        'Kopia nie odpowiada swojej nazwie (inna data, komputer lub typ): nic nie przywrócono.',
      'wsl.no_disponible': 'WSL nie jest dostępny na tym komputerze.',
      'wsl.distro_invalida': 'Ta dystrybucja nie istnieje lub nie można jej otworzyć.',
      'herramientas.ohmyposh_no_instalado':
        'Oh My Posh nie jest zainstalowany: proszę go najpierw zainstalować.',
      'herramientas.ohmyposh_alterado':
        'Program Oh My Posh zmienił się po instalacji, więc profil nie został zapisany. Proszę zainstalować go ponownie.',
      'herramientas.mejora_sin_gpu':
        'Nie znaleziono karty GPU zgodnej z Vulkan: używana jest metoda klasyczna, która nie jest AI.',
      'herramientas.redimension_medida': 'Podany rozmiar do zmiany wymiarów jest nieprawidłowy.',
      'herramientas.redimension_salida':
        'Wynik ({ancho}×{alto} px) przekroczyłby bezpieczny limit ({maximo}).',
      'herramientas.svg_invalido': 'Plik SVG zawiera elementy, których nie można zapisać.',
      'herramientas.mejora_entrada_grande':
        'Obraz ({ancho}×{alto} px) jest zbyt duży, aby poprawić go z tym współczynnikiem: wynik przekroczyłby {maximo}.',
      'herramientas.mejora_no_instalada':
        'Program do poprawy jakości za pomocą AI nie jest zainstalowany.',
      'herramientas.mejora_fallo': 'Program do poprawy jakości nie mógł przetworzyć obrazu.',
      'herramientas.mejora_plazo': 'Poprawa trwała dłużej niż {segundos} s i została anulowana.',
      'herramientas.mejora_cancelada': 'Poprawa anulowana.',
      'herramientas.mejora_ocupada': 'Poprawa jest już w toku: proszę poczekać na jej zakończenie.',
      'bd.diagrama_invalido': 'Nie udało się zapisać diagramu: jego zawartość jest nieprawidłowa.',
      'ia.combo_cambio':
        'Plik .env zmienił się od czasu podglądu: obejrzyj go ponownie przed zastosowaniem zestawu.',
      'ia.combo_quita_clave':
        'Blok AI w .env zawiera zapisany klucz: zastosowanie zestawu by go usunęło. Potwierdź osobno, że chcesz go usunąć.',
      'ia.reglas_sin_confirmar': 'Potwierdź, że chcesz zapisać reguły w pliku projektu.',
      'ia.reglas_cambio': 'Plik zmienił się od czasu podglądu: obejrzyj go ponownie przed zapisem.',
      'ia.reglas_marcas_rotas':
        'Znaczniki WolfCore Dev w pliku są niekompletne lub powtórzone: popraw je ręcznie; nic nie zostało zmienione.',
      'ia.reglas_demasiado_grande': 'Plik jest zbyt duży (ponad 1 MiB): nie został zmieniony.',
      'ia.combo_invalido':
        'Zestaw jest nieprawidłowy: sprawdź nazwę, dostawcę, model, agenta i rezerwowych.',
      'ia.combo_no_existe': 'Zestaw już nie istnieje.',
      'lobo.pregunta_invalida': 'Wpisz pytanie o długości do 800 znaków.',
      'lobo.datos_sensibles':
        'Pytanie wygląda na zawierające klucz lub sekret: nic nie zostało wysłane.',
      'lobo.nube_sin_confirmar':
        'Aby użyć dostawcy w chmurze, najpierw zaakceptuj ostrzeżenie: pytanie opuszcza ten komputer.',
      'lobo.sin_modelo_local':
        'Brak lokalnego modelu Ollama: uruchom Ollama i zainstaluj model albo wybierz dostawcę w chmurze.',
      'lobo.sin_respuesta': 'Asystent nie zwrócił odpowiedzi. Spróbuj ponownie.',
      'lobo.demasiadas':
        'Zen-Pas ma już pytania w toku: proszę poczekać na ich zakończenie lub je anulować.',
      'lobo.argumento_invalido': 'Nieprawidłowa wartość ({campo}).',
      'ia.combo_sin_confirmar': 'Potwierdź, że chcesz zastosować zestaw do pliku .env projektu.',
      'ia.combo_datos_sensibles':
        'Tekst wygląda na zawierający klucz lub sekret: nic nie zostało wysłane do dostawcy.',
      'actualizador.sin_clave':
        'Aktualizacje są wyłączone: ta wersja nie ma skonfigurowanego klucza publikacji.',
      'actualizador.firma_invalida':
        'Nie udało się zweryfikować podpisu nowej wersji (brak, niezgodność lub inny klucz): nic nie pobrano ani nie zainstalowano.',
      'actualizador.url_no_permitida':
        'Nowa wersja wskazuje pobieranie spoza GitHub: została odrzucona i nic nie zainstalowano.',
      'doctor.copia_aislada_antigua':
        'Istnieje odizolowana kopia danych WolfCore Dev (z uruchomienia wewnątrz pakietu MSIX): to nie jest prawdziwy folder i może zawierać stare dane. Proszę ją sprawdzić i w razie potrzeby usunąć ręcznie.',
      'asistentes.cli_inactiva':
        'Aby połączyć {asistente}, potrzebne jest polecenie wolf: proszę dodać je do PATH w Ustawieniach i spróbować ponownie.',
      'cli.mcp_apagado':
        'Serwer MCP WolfCore Dev jest wyłączony. Proszę włączyć go w Ustawienia › Serwer MCP i spróbować ponownie.',
      'actualizador.sin_actualizacion':
        'Brak aktualizacji gotowej do tej czynności. Proszę ponownie sprawdzić aktualizacje.',
      'actualizador.version_invalida': 'Podana wersja jest nieprawidłowa.',
      'actualizador.integridad':
        'Pobrany plik nie zgadza się z opublikowaną sumą kontrolną (sha512): został odrzucony i nic nie zainstalowano.',
      'actualizador.sin_red':
        'Nie udało się połączyć z GitHub, aby sprawdzić lub pobrać aktualizację. Proszę sprawdzić połączenie.',
      'actualizador.respaldo':
        'Nie udało się wykonać kopii zapasowej przed aktualizacją, więc nic nie zainstalowano. Proszę zwolnić miejsce i spróbować ponownie.',
      'actualizador.fallo':
        'Nie udało się ukończyć aktualizacji. Proszę spróbować ponownie później.',
      'doctor.entorno_virtualizado':
        'WolfCore Dev działa wewnątrz odizolowanej kopii (pakiet MSIX), na przykład uruchomiony z terminala innej aplikacji: jego dane są zapisywane w odizolowanej kopii, a nie w prawdziwym folderze. Proszę go zamknąć i otworzyć z menu Start.',
      'php.parche_rama_en_cambio':
        'PHP {rama} jest właśnie przełączane na inną wersję. Proszę poczekać na zakończenie i spróbować ponownie.',
      'php.parche_procesos_ilegibles':
        'Nie udało się sprawdzić, czy działają procesy PHP; niczego nie zmieniono.',
      'php.parche_espacio_ilegible':
        'Nie udało się sprawdzić wolnego miejsca na dysku; aktualizacji nie przygotowano.',
      'php.parche_destino_invalido':
        'Folder aktualizacji PHP jest nieprawidłowy; nic nie zainstalowano.',
      'php.parche_sin_novedad': 'PHP {rama} ma już najnowszą dostępną poprawkę.',
      'php.parche_no_arranca':
        'Nowa poprawka PHP {rama} nie uruchamia się z Państwa plikiem php.ini; została odrzucona i wszystko pozostaje jak wcześniej.',
      'php.parche_sin_espacio':
        'Brakuje wolnego miejsca na przygotowanie aktualizacji PHP: potrzeba ≈{necesarios} MB, a dostępne jest {libres} MB.',
      'php.parche_sin_confirmar': 'Zmiana PHP nie została potwierdzona; niczego nie zmieniono.',
      'php.parche_no_preparado':
        'Nie ma jeszcze przygotowanej poprawki dla PHP {rama}. Proszę ją najpierw przygotować.',
      'php.parche_sin_anterior':
        'PHP {rama} nie ma zapisanej poprzedniej wersji, do której można wrócić.',
      'php.parche_en_uso':
        'Nadal działają procesy PHP {rama} (na przykład z projektu). Proszę je zamknąć i spróbować ponownie; nic nie zmieniono.',
      'php.parche_revertido':
        'Nie udało się dokończyć zmiany PHP {rama}; wszystko cofnięto i poprzednia wersja nadal działa.',
      'php.parche_no_revertido':
        'Nie udało się dokończyć zmiany PHP {rama} ani w pełni jej cofnąć. Proszę sprawdzić Usługi i dzienniki PHP.',
      'bd.vector_sin_bases': 'Wybierz co najmniej jedną bazę.',
      'bd.vector_demasiadas': 'Zbyt wiele baz w jednej operacji.',
      'bd.vector_ocupado': 'Trwa już inna operacja pgvector. Proszę poczekać na jej zakończenie.',
      'bd.vector_confirmacion': 'Potwierdź operację, aby kontynuować.',
      'bd.vector_no_instalado':
        'pgvector nie jest zainstalowany: proszę użyć opcji „Zainstaluj pgvector” w sekcji Bazy danych.',
      'asistentes.no_existe': 'Ten asystent nie jest obsługiwany.',
      'asistentes.no_instalado': '{asistente} nie jest zainstalowany.',
      'asistentes.no_compatible': '{asistente} nie może jeszcze zostać połączony.',
      'asistentes.enlace_rechazado':
        '{archivo} jest dowiązaniem (symbolicznym lub złączem): nie został zmieniony.',
      'asistentes.vista_desfasada':
        'Plik zmienił się po podglądzie. Proszę sprawdzić podgląd ponownie.',
      'asistentes.sin_carpeta': 'Folder konfiguracji programu {asistente} nie istnieje.',
      'asistentes.entrada_no_editable':
        'Wpis wolfcore w pliku {archivo} ma format, którego nie można bezpiecznie edytować; proszę edytować go ręcznie.',
      'discos.sin_lectura': 'Nie udało się odczytać kondycji dysków. Proszę spróbować ponownie.',
      'discos.sin_eventos': 'Nie udało się odczytać zdarzeń dysku.',
      'discos.admin_cancelado': 'Anulowano zgodę administratora: nic nie odczytano.',
      'discos.admin_tiempo':
        'Nie odpowiedziano na czas na prośbę o zgodę administratora: nic nie odczytano.',
      'discos.admin_fallo':
        'Nie udało się odczytać kondycji dysków z uprawnieniami administratora.',
      'doctor.disco_atencion': 'Dysk {modelo} wymaga uwagi.',
      'doctor.disco_critico':
        'Dysk {modelo} jest w stanie krytycznym: proszę jak najszybciej wykonać kopię zapasową.',
      'servicios.no_encendio':
        'Nie udało się uruchomić: {nombre}. Należy sprawdzić Usługi i ich dzienniki.',
      'tuneles.binario_alterado':
        'Zainstalowany plik {nombre} nie jest już tym, który zweryfikowano podczas instalacji, dlatego nie zostanie użyty. Należy zainstalować go ponownie w sekcji Usługi.',
      'tuneles.sitio_no_confiable': p12Pl.codigos['tuneles.sitio_no_confiable'],
      'clientehttp.peticion_invalida': 'Nieprawidłowe dane w żądaniu: {campo}.',
      'clientehttp.variable_sin_definir':
        'Zmienna „{nombre}” nie jest zdefiniowana w aktywnym środowisku.',
      'clientehttp.secreto_faltante':
        'Brakuje zapisanej wartości tajnej: należy wpisać ją ponownie i zapisać żądanie lub środowisko.',
      'clientehttp.secreto_no_guardado':
        'Nie udało się zapisać wartości tajnej: nie może zawierać podziałów wiersza ani przekraczać 16 KB, a szyfrowanie systemowe musi być dostępne.',
      'clientehttp.url_invalida': 'Adres URL jest nieprawidłowy.',
      'clientehttp.url_con_credenciales':
        'Adres URL nie może zawierać użytkownika ani hasła: należy użyć karty uwierzytelniania.',
      'clientehttp.protocolo': 'Akceptowane są tylko adresy URL z http:// i https://.',
      'clientehttp.cabecera_invalida': 'Nagłówek „{nombre}” jest nieprawidłowy.',
      'clientehttp.cuerpo_grande': 'Treść żądania jest większa niż 1 MB.',
      'clientehttp.plazo': 'Żądanie przekroczyło limit czasu {segundos} s.',
      'clientehttp.cancelado': 'Żądanie anulowane.',
      'clientehttp.sin_conexion':
        'Nie udało się połączyć ({motivo}). Należy sprawdzić adres, port i czy serwer działa.',
      'clientehttp.certificado': 'Nie udało się zweryfikować certyfikatu serwera ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Więcej niż {max} przekierowań z rzędu.',
      'clientehttp.curl_invalido': 'Ten tekst nie jest prawidłowym poleceniem curl.',
      'clientehttp.curl_grande': 'Tekst curl jest zbyt duży (maksymalnie 64 KB).',
      'clientehttp.no_existe': 'Element już nie istnieje.',
      'clientehttp.limite': 'Osiągnięto limit zapisanych elementów.',
      'ejemplohttp.no_arranca': 'Nie udało się uruchomić przykładowego serwera.',
      'laboratoriogit.sin_git': 'Git nie jest zainstalowany na tym komputerze.',
      'laboratoriogit.orden_invalida': 'Tego polecenia nie ma na liście laboratorium.',
      'laboratoriogit.nombre_invalido':
        'Nazwa może zawierać tylko litery, cyfry, myślniki i podkreślenia (do 30 znaków).',
      'laboratoriogit.mensaje_invalido':
        'Komunikat musi mieć jeden wiersz, do 200 znaków i nie może zaczynać się od „-”.',
      'laboratoriogit.archivo_invalido': 'Ten plik nie należy do plików ćwiczeniowych.',
      'laboratoriogit.contenido_invalido': 'Zawartość musi być tekstem do 2000 znaków.',
      'laboratoriogit.ruta_insegura':
        'Folder laboratorium nie jest tym oczekiwanym, więc nie jest ruszany.',
      'laboratoriogit.fallo_sistema':
        'System nie pozwolił przygotować ani użyć folderu laboratorium. Należy spróbować „Zresetuj laboratorium”.',
      'buscar.ruta_vetada': 'Ten folder zawiera dane WolfCore Dev: nie jest przeszukiwany.',
      'buscar.resultado_caducado': 'Ten wynik nie jest już dostępny: wyszukaj ponownie.',
      'buscar.resultado_invalido': 'Tego wyniku nie można otworzyć.',
      'diff.raiz_invalida': 'Należy wybrać dwa istniejące foldery, które nie są dowiązaniami.',
      'diff.ruta_vetada': 'Ten folder zawiera dane WolfCore Dev: nie jest porównywany.',
      'diff.cancelado': 'Porównanie anulowane.',
      'diff.plazo': 'Porównanie trwało dłużej niż {segundos} s i zostało anulowane.',
      'diff.memoria': 'Porównanie wymaga zbyt dużo pamięci (ponad {maximo}) i zostało anulowane.',
      'diff.ocupado': 'Porównanie już trwa: należy anulować je lub poczekać.',
      'diff.caducado': 'To porównanie nie jest już dostępne: porównaj ponownie.',
      'diff.archivo_invalido': 'Tego pliku nie można już porównać: zmienił się lub zniknął.',
      'diff.fallo': 'Porównanie nie powiodło się.',
      'red.sin_confirmar':
        'Proszę potwierdzić akcję w oknie dialogowym, zanim przejdą Państwo dalej.',
      'red.rango_no_permitido':
        'Przeszukiwane są tylko sieci prywatne (10.x, od 172.16 do 172.31 i 192.168.x) do 254 urządzeń.',
      'red.sin_adaptador': 'Brak aktywnej sieci do przeszukania.',
      'red.red_publica': 'W sieciach publicznych inne urządzenia nie są przeszukiwane.',
      'red.perfil_desconocido':
        'Nie udało się sprawdzić, czy sieć jest prywatna, czy publiczna, więc inne urządzenia nie są przeszukiwane.',
      'red.ocupado': 'Trwa już inna operacja w Mojej sieci: proszę poczekać na jej zakończenie.',
      'red.equipo_no_valido': 'Akceptowane są tylko prywatne adresy IPv4 sieci lokalnej.',
      'red.equipo_desconocido': 'Tego urządzenia nie ma na liście: proszę ponownie odczytać sieć.',
      'red.mac_invalida': 'Adres MAC jest nieprawidłowy.',
      'red.alias_invalido': 'Ta nazwa urządzenia jest nieprawidłowa.',
      'red.conocidos_llenos': 'Zapisano zbyt wiele urządzeń.',
      'red.recurso_no_valido': 'Tego zasobu nie ma na liście urządzenia.',
      'red.carpeta_no_valida': 'Tego udostępnionego folderu nie można stąd usunąć.',
      'red.lectura_fallo': 'Nie udało się odczytać sieci tego komputera.',
      'red.quitar_fallo': 'Nie udało się zakończyć udostępniania folderu.',
      'red.velocidad_fallo': 'Nie udało się zmierzyć szybkości: proszę sprawdzić połączenie.',
      'red.ip_publica_fallo':
        'Nie udało się sprawdzić publicznego IP: proszę sprawdzić połączenie.',
      'compartir.confirmacion_requerida':
        'Udostępnienie w internecie trzeba potwierdzić w oknie WolfCore Dev.',
      'compartir.topes_invalidos':
        'Limity są nieprawidłowe: limit na plik wynosi od 1 do 4096 MB, łączny od 1 do 16384 MB, a limit na plik nie może przekraczać łącznego.',
      'compartir.ftp_sin_red':
        'Ten komputer nie jest podłączony do sieci lokalnej: nie ma komu udostępnić przez FTP.',
      'compartir.ftp_sin_puerto':
        'Brak wolnego portu dla FTP Udostępniania (2122–2141): zamknij program, który ich używa.',
      'contenedores.sin_maquina': 'Podman nie ma maszyny: najpierw utwórz ją w sekcji Kontenery.',
      'contenedores.maquina_existe': 'Podman ma już maszynę: kolejna nie zostanie utworzona.',
      'contenedores.maquina_ocupada': 'Trwa już operacja na maszynie Podman.',
      'contenedores.maquina_fallo':
        'Podman nie zdołał ukończyć operacji na maszynie (kod {codigo}). Sprawdź wyświetlone komunikaty Podmana.',
      'contenedores.maquina_plazo':
        'Operacja na maszynie Podman trwała zbyt długo i została przerwana.',
      'contenedores.maquina_cancelada': 'Operacja na maszynie Podman anulowana.',
      'compartir.ftp_subir_archivo': 'Aby zezwolić na wysyłanie, udostępnij folder (nie plik).',
      'compartir.destino_sitio':
        'Folder witryny lub projektu (ani nic w jego środku) nie może służyć do odbierania plików: należy wybrać inny.',
      'ia.ollama_ajeno':
        'Aby pobierać lub usuwać modele, należy uruchomić Ollamę z WolfCore Dev: tą Ollamą zarządza inny program.',
      'compartir.ocupado': 'Coś jest już udostępnione: najpierw zatrzymaj udostępnianie.',
      'compartir.ruta_invalida': 'Należy wybrać istniejący folder lub plik.',
      'compartir.duracion_invalida': 'Należy wybrać 15 minut, 1 godzinę, 24 godziny lub 7 dni.',
      'compartir.proveedor_invalido':
        'Ten tunel nie jest obsługiwany: należy użyć Cloudflare lub ngrok.',
      'compartir.raiz_unidad':
        'Katalog główny dysku nie jest udostępniany. Należy wybrać folder wewnątrz niego.',
      'compartir.carpeta_usuario':
        'Cały folder osobisty (ani folder, który go zawiera) nie jest udostępniany. Należy wybrać podfolder.',
      'compartir.carpeta_datos': 'Folder danych WolfCore Dev nie jest udostępniany.',
      'compartir.sitio_datos_reales':
        'Strona z prawdziwymi danymi (ani nic w jej wnętrzu) nie jest udostępniana.',
      'compartir.carpeta_secretos':
        'Ten folder zawiera klucze (.ssh, .aws, .git…) i nie jest udostępniany.',
      'compartir.carpeta_sistema': 'Foldery systemowe nie są udostępniane.',
      'compartir.archivo_sensible':
        'Ten plik wygląda na zawierający sekret lub prawdziwe dane i nie jest udostępniany.',
      'compartir.carpeta_perfil':
        'Dane programów użytkownika (AppData, .claude, .config…) nie są udostępniane.',
      'compartir.archivo_grande':
        'Ten plik jest zbyt duży, by go sprawdzić, i nie jest plikiem multimedialnym ani pakietem: nie jest udostępniany.',
      'compartir.tunel_sin_url':
        'Tunel nie podał swojego adresu w ciągu {segundos} s. Należy spróbować ponownie.',
      'compartir.tunel_cerrado': 'Tunel zamknął się, zanim zdążył się otworzyć.',
      'compartir.fallo': 'Nie udało się udostępnić.',
      'inspector.puerto_invalido':
        'Wybierz port od {min} do 65535 lub zostaw puste, aby użyć wolnego.',
      'inspector.puerto_ocupado': 'Port {puerto} jest już zajęty. Wybierz inny lub zostaw puste.',
      'inspector.inactivo': 'Inspektor nie nasłuchuje. Najpierw kliknij „Uruchom”.',
      'inspector.peticion_no_existe':
        'Tego żądania już nie ma: zostało wyczyszczone lub usunięte przez limit pamięci.',
      'inspector.respuesta_invalida':
        'Odpowiedź jest nieprawidłowa ({campo}). Sprawdź kod (200–599), nagłówki i treść (do 64 KB).',
      'inspector.metodo_no_reenviable': 'Metody {metodo} nie można wysłać ponownie.',
      'inspector.cuerpo_no_reenviable':
        'Treść jest obcięta lub binarna: nie można jej wysłać ponownie bez zmian.',
      'inspector.confirmacion_requerida':
        'Udostępnienie inspektora w internecie trzeba potwierdzić w oknie. Nic nie zostało otwarte.',
      'inspector.secreto_invalido': 'Wklej sekret webhooka (od 1 do 1024 znaków).',
      'inspector.fallo': 'Nie udało się wykonać akcji inspektora.',
      'disco.raiz_invalida': 'Należy wybrać istniejący folder lub dysk, który można odczytać.',
      'disco.cancelado': 'Analiza anulowana.',
      'info.ruta_invalida': 'Ścieżka jest nieprawidłowa: musi być bezwzględna i lokalna.',
      'info.no_existe': 'Plik lub folder nie istnieje.',
      'info.sin_ruta':
        'Ten element nie jest plikiem na dysku (na przykład załącznikiem lub czymś wewnątrz archiwum zip): proszę najpierw zapisać go w folderze.',
      'info.enlace': 'To jest łącze: proszę wybrać plik lub folder docelowy.',
      'info.hash_grande': 'Plik przekracza {maximo} MB: skróty nie są obliczane.',
      'disco.plazo': 'Analiza trwała dłużej niż {minutos} min i została anulowana.',
      'disco.memoria': 'Analiza wymaga zbyt dużo pamięci (ponad {maximo}).',
      'disco.ocupado': 'Analiza już trwa: należy anulować ją lub poczekać.',
      'disco.caducado': 'Ta analiza nie jest już dostępna: przeanalizuj ponownie.',
      'disco.entrada_invalida': 'Tego folderu już nie ma lub się zmienił: przeanalizuj ponownie.',
      'disco.fallo': 'Analiza nie powiodła się.',
      'reverb.no_laravel': 'Reverb jest dostępny tylko w projektach Laravel.',
      'reverb.no_confiado': p12Pl.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'Brakuje pakietu laravel/reverb: należy zainstalować go poleceniem composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Należy potwierdzić włączenie Reverb.',
      'reverb.sin_activar': 'Najpierw włącz Reverb w projekcie.',
      'env.meilisearch_no_disponible':
        'Meilisearch nie jest zainstalowany: należy zainstalować go w Usługach.',
      'env.redis_no_disponible': 'Redis nie jest zainstalowany: należy zainstalować go w Usługach.',
      'bd.lentas_confirmar':
        'Zmiana rejestrowania wolnych zapytań wpływa na cały serwer: trzeba ją potwierdzić. Nic nie zmieniono.',
      'bd.lentas_umbral_invalido': 'Czas musi mieścić się między 0,1 a 60 sekundami.',
      'bd.lentas_motor_no_soportado':
        'Wolne zapytania można zmieniać tylko w MySQL, MariaDB i PostgreSQL zarządzanych przez WolfCore Dev.',
      'bd.lentas_literal_no_permitido':
        'SQL nie jest pokazywany z wartościami: baza danych zawiera prawdziwe dane lub zapytania nie da się przypisać do znanej bazy danych.',
      'bd.lentas_entrada_no_existe': 'Tego zapytania nie ma już w dzienniku. Odczytaj je ponownie.',
      'bd.lentas_fallo':
        'Nie udało się odczytać ani zmienić dziennika wolnych zapytań. Należy sprawdzić, czy serwer działa.',
      'bd.registro_confirmar':
        'Dziennik zapytań dotyczy całego serwera: trzeba to potwierdzić. Niczego nie zmieniono.',
      'bd.registro_motor_no_soportado':
        'Dziennik zapytań jest dostępny dla MySQL, MariaDB i PostgreSQL.',
      'bd.registro_no_gestionada':
        'Można go używać tylko na serwerze zarządzanym przez WolfCore Dev: na zewnętrznym zmieniłby ustawienia innego programu.',
      'bd.registro_minutos_invalidos':
        'Automatyczne wyłączenie musi wynosić od {min} do {max} minut.',
      'bd.registro_fallo':
        'Nie udało się odczytać ani zmienić dziennika zapytań. Sprawdź, czy serwer działa.',
      'bd.explorador_motor_no_soportado':
        'Eksplorator danych działa z MySQL, MariaDB i PostgreSQL.',
      'bd.explorador_base_no_existe': 'Baza danych nie istnieje na tym serwerze.',
      'bd.explorador_tabla_no_valida': 'Wybierz tabelę do przeglądania.',
      'bd.explorador_tabla_no_existe': 'Tabela nie istnieje w tej bazie danych.',
      'bd.explorador_filtro_no_valido': 'Filtr lub sortowanie są nieprawidłowe.',
      'bd.explorador_sql_vacio': 'Wpisz zapytanie.',
      'bd.explorador_una_sentencia': 'Wykonuj jedną instrukcję na zapis.',
      'bd.explorador_solo_lectura':
        'W trybie odczytu dozwolone są tylko zapytania (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE lub VALUES). Aby zmienić dane, użyj trybu zapisu.',
      'bd.lector_no_disponible':
        'Nie można otworzyć trybu odczytu: użytkownik tylko do odczytu jest niedostępny.',
      'bd.pgadmin_no_disponible': 'Nie można otworzyć pgAdmin stąd.',
      'bd.pgadmin_no_reparado':
        'Nie udało się naprawić pgAdmin. Jeśli jest otwarty, zamknij go i spróbuj ponownie.',
      'bd.pgadmin_clave_perdida':
        'Hasło pgAdmin zostało utracone. Użyj «Zresetuj pgAdmin», aby zacząć od nowa.',
      'bd.pgadmin_restablecer_innecesario': 'pgAdmin można zresetować tylko po utracie hasła.',
      'herramienta.dbeaver_no_disponible': 'Nie można otworzyć DBeaver stąd.',
      'bd.esquema_base_no_existe': 'Ta baza danych nie istnieje na tym serwerze.',
      'bd.esquema_motor_no_soportado':
        'Podgląd schematu jest przeznaczony dla MySQL, MariaDB i PostgreSQL.',
      'bd.esquema_lectura_fallo':
        'Nie udało się odczytać schematu bazy danych. Należy sprawdzić, czy serwer działa.',
      'captura.atajo_invalido':
        'Ten skrót jest nieprawidłowy: należy użyć Ctrl, Alt, Shift lub Super z literą, cyfrą albo klawiszem F.',
      'captura.atajo_no_permitido':
        'Ten skrót jest niedozwolony: należy użyć Ctrl lub Super z innym modyfikatorem (Ctrl+Alt bez Shift to AltGr i psuje pisanie @) i unikać popularnych skrótów, takich jak Ctrl+C czy Alt+F4.',
      'captura.atajo_ocupado': 'Skrót {atajo} jest już używany przez inny program.',
      'captura.no_disponible': 'Przechwytywanie ekranu nie jest dostępne na tym komputerze.',
      'captura.permiso_denegado': 'Brakuje uprawnienia do nagrywania ekranu.',
      'captura.sin_imagen': 'Brak obrazu do przechwycenia.',
      'captura.imagen_invalida': 'Obraz przechwycenia jest nieprawidłowy.',
      'disco.sin_confirmar':
        'Przed kontynuowaniem należy potwierdzić czyszczenie w oknie dialogowym.',
      'disco.categoria_invalida': 'Taka kategoria czyszczenia nie istnieje.',
      'disco.ruta_vetada':
        'Kategoria dotyka chronionej ścieżki (dane, kopie zapasowe, projekty lub FlyEnv); nic nie wyczyszczono.',
      'disco.sin_analisis':
        'Przeanalizuj ponownie przed czyszczeniem: analiza wygasła lub jej brakuje.',
      'disco.ocupada': 'Analiza lub czyszczenie już trwa.',
      'disco.sin_registro': 'Nie udało się utworzyć dziennika czyszczenia; nic nie usunięto.',
      'apps.sin_confirmar': 'Przed kontynuacją potwierdź odinstalowanie w oknie dialogowym.',
      'apps.id_invalido': 'Tej aplikacji nie ma na liście tych, które można odinstalować.',
      'dns.sin_confirmar': 'Potwierdź zmianę DNS w oknie przed kontynuacją.',
      'dns.id_invalido': 'To połączenie sieciowe jest nieprawidłowe.',
      'dns.proveedor_invalido': 'Ten dostawca DNS jest niedostępny.',
      'editor.sin_confirmar': 'Przed kontynuowaniem należy potwierdzić zapis.',
      'editor.confirmacion_reforzada':
        'Ten plik wygląda na zawierający sekrety lub należący do strony z prawdziwymi danymi: aby go zapisać, należy potwierdzić dodatkową kontrolą.',
      'editor.ruta_invalida': 'Ścieżka pliku jest nieprawidłowa.',
      'editor.no_existe': 'Plik nie istnieje.',
      'editor.no_regular': 'Można edytować tylko zwykłe pliki.',
      'editor.ruta_vetada':
        'Ten plik znajduje się w folderze danych WolfCore Dev: nie można go otworzyć ani zapisać z edytora.',
      'editor.archivo_env': 'Plikami .env zarządza się ze zmiennych projektu, a nie z edytora.',
      'editor.demasiado_grande': 'Plik jest zbyt duży dla edytora (maksymalnie {maximo}).',
      'editor.binario': 'Plik nie jest tekstowy (jest binarny): nie można go tu edytować.',
      'editor.codificacion':
        'Plik nie jest w kodowaniu UTF-8: edytor go nie otwiera, aby go nie uszkodzić.',
      'editor.no_abierto':
        'Ten plik nie został otwarty w edytorze (lub jego wersja się zmieniła): należy otworzyć go ponownie.',
      'editor.eol_mixto':
        'Plik miesza różne zakończenia wierszy: aby zapisać, należy potwierdzić ich ujednolicenie.',
      'editor.contenido_invalido': 'Zawartość nie jest prawidłowym tekstem.',
      'editor.huella_invalida': 'Brakuje odcisku otwartego pliku: należy otworzyć go ponownie.',
      'editor.archivo_cambiado':
        'Plik zmienił się poza edytorem od chwili otwarcia. Należy wczytać go ponownie lub potwierdzić nadpisanie.',
      'editor.copia_fallo': 'Nie udało się wykonać kopii zapasowej ({codigo}); nic nie zapisano.',
      'editor.lectura_fallo': 'Nie udało się odczytać pliku ({codigo}).',
      'editor.escritura_fallo':
        'Nie udało się zapisać pliku ({codigo}). Oryginał nie został tknięty.',
      'doctor.reparacion_tiempo':
        'Nie odpowiedziano na czas na prośbę o zgodę administratora: nic nie zmieniono.',
      'memoria.sin_confirmar':
        'Przed kontynuowaniem należy potwierdzić działanie w oknie dialogowym.',
      'memoria.modo_invalido': 'Taki poziom zwalniania nie istnieje.',
      'memoria.no_disponible':
        'Zwalnianie pamięci nie jest tu dostępne lub nie mogło odczytać systemu.',
      'conversor.ocupado':
        'Jedna konwersja już trwa, a kolejna czeka: należy poczekać, aż się zakończy.',
      'doctor.firewall_reglas_acotadas':
        'Liczba reguł dla programów WolfCore Dev ograniczonych do sieci lokalnej: {cantidad} (tylko profil prywatny, podsieć lokalna i określone porty), takich jak te, które aplikacja sama zaleca do udostępniania strony. Są tylko pokazane: stąd nie są usuwane.',
      'doctor.firewall_almacen_inseguro':
        'Chronionej kopii reguł nie można ufać (uprawnienia lub zawartość różnią się od pokazanych): żadna reguła nie została utworzona ani zmieniona.',
      'doctor.firewall_quitadas':
        'WolfCore Dev usunął wcześniej reguły zapory ({cantidad}) i zachował kopię: w razie potrzeby można je utworzyć ponownie.',
      'doctor.firewall_parcial':
        'Część reguł usunięto, a inne nie: zmieniły się od pokazania listy, nie należały do WolfCore Dev lub Windows nie pozwolił ich usunąć. Należy sprawdzić listę.',
      'doctor.firewall_sin_cambios':
        'Żadna reguła nie została zmieniona: nie zgadzają się już z pokazanymi lub nie udało się ich zmienić.',
      'doctor.firewall_registro_fallido':
        'Nie udało się zapisać kopii reguł w chronionym kluczu rejestru HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos: nic nie zmieniono.',
      'catalogo.paquete_invalido':
        'Pobrany pakiet nie jest bezpieczny (ścieżki poza folderem, dowiązania lub nadmierny rozmiar).',
      'catalogo.extraccion_fallo': 'Nie udało się odczytać ani wypakować pobranego pakietu .7z.',
      'runtimes.falta_runtime':
        '{nombre} nie jest zainstalowany dla tego projektu: należy zainstalować go w Usługach.',
      'runtimes.falta_jdk':
        'Dla tego projektu nie zainstalowano JDK: należy zainstalować Javę w Usługach.',
      'runtimes.instalacion_incompleta':
        'Instalacja {nombre} jest niekompletna: należy zainstalować ją ponownie w Usługach.',
      'procesos.escucha_publica':
        'Proces nasłuchuje na {direccion}:{puerto} ({programa}) i jest otwarty na sieć. Został zatrzymany: może nasłuchiwać tylko na 127.0.0.1.',
      'procesos.escucha_publica_livereload':
        'Proces nasłuchuje na {direccion}:{puerto} ({programa}) i jest otwarty na sieć. Został zatrzymany: może nasłuchiwać tylko na 127.0.0.1. To LiveReload ze Spring DevTools: należy wyłączyć go przez spring.devtools.livereload.enabled=false.',
      'procesos.escucha_publica_inspector':
        'Proces nasłuchuje na {direccion}:{puerto} ({programa}) i jest otwarty na sieć. Został zatrzymany: może nasłuchiwać tylko na 127.0.0.1. To inspektor Node: należy użyć --inspect=127.0.0.1.',
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) => {
        const m = n % 10;
        const c = n % 100;
        return n === 1
          ? 'domena niezarejestrowana'
          : m >= 2 && m <= 4 && (c < 12 || c > 14)
            ? 'domeny niezarejestrowane'
            : 'domen niezarejestrowanych';
      },
    },
    servicios: {
      irA: (nombre: string) => `Przejdź do usługi ${nombre}`,
    },
    tuneles: {
      irA: (nombre: string) => `Przejdź do projektu ${nombre}`,
    },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (proces ${pid})`,
    borrarDatos: {
      que: {
        meilisearch: 'wszystkie indeksy Meilisearch',
      },
    },
    sinParaEncenderTodo:
      'Nic nie czeka na uruchomienie: Nginx, PHP i bazy danych projektów są już włączone albo nie są zainstalowane. Pozostałe usługi włącza się własnym przyciskiem „Uruchom”.',
    franjaExternos: {
      texto:
        'Nie zainstalowano jeszcze serwera WWW ani PHP. Zewnętrzne silniki wykryto automatycznie.',
      accion: 'Zainstaluj Nginx i PHP',
    },
    externos: {
      titulo: 'Wykryto na tym komputerze',
      ayuda: 'Zarządza nimi inny program; WolfCore Dev tylko je pokazuje.',
    },
    ftp: {
      redLocalAyuda:
        'Po wyłączeniu połączyć się można tylko z tego komputera (127.0.0.1). Dostęp każdego projektu włącza się w Projektach.',
      compartir: {
        enlace: 'Udostępnij folder lub plik…',
        ayuda:
          'FTP nie jest udostępniany przez tunel: jest niezaszyfrowany, a tunel przenosi tylko HTTP. Aby opublikować coś w internecie, należy użyć „Udostępnij folder lub plik” (HTTP, tylko do odczytu); FTP pozostaje w sieci lokalnej.',
      },
    },
    datosConexion: 'Dane połączenia',
    avisoPanel:
      'Panel zapisuje w tej przeglądarce wklejony w nim klucz. Należy używać okna prywatnego lub po zakończeniu usunąć dane witryny i nie korzystać z niego we wspólnej przeglądarce.',
    abrirPanel: 'Otwórz panel WWW',
    grupos: {
      complementos: 'Dodatki',
    },
    gruposAyuda: {
      complementos: 'Programy towarzyszące usługom: FTP i narzędzia do zarządzania bazami danych.',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'pgvector umożliwia zapisywanie i wyszukiwanie „wektorów” (list liczb reprezentujących znaczenie tekstu lub obrazu), co przydaje się w wyszukiwaniu opartym na AI. W PostgreSQL włącza się go w każdej bazie osobno, ponieważ każda baza ma własne rozszerzenia.',
      variasBoton: 'Włącz w kilku bazach',
      variasTitulo: 'Włącz pgvector w kilku bazach',
      variasTexto:
        'Wybierz bazy tej instancji, w których ma powstać rozszerzenie. Bazy, które już je mają, nie zmieniają się.',
      truncado: 'Wyświetlono tylko pierwsze 200 baz: jest ich więcej, niż mieści jedna operacja.',
      variasVacio: 'Ta instancja nie ma jeszcze baz.',
      seleccionarTodas: 'Zaznacz wszystkie',
      quitarSeleccion: 'Wyczyść zaznaczenie',
      yaLaTiene: 'Już włączone',
      datosReales: 'Prawdziwe dane',
      variasConfirmarTitulo: 'Potwierdź włączenie',
      variasConfirmarTexto: (n: number) =>
        `Rozszerzenie pgvector zostanie utworzone w wybranych bazach (${n}). Żadne dane nie zostaną usunięte ani zmienione.`,
      variasActivar: (n: number) => `Włącz w wybranych bazach (${n})`,
      informeTitulo: 'Wynik dla każdej bazy',
      estados: {
        activada: 'Włączono',
        yaEstaba: 'Było już włączone',
        error: 'Błąd',
        quitada: 'Usunięto',
        requiereAviso: 'Nie zmieniono: prawdziwe dane',
      },
      motivos: {
        dependencias: 'Obiekty używają rozszerzenia',
        sistema: 'To baza systemowa',
        nombreNoValido:
          'Nazwa jest nieprawidłowa dla WolfCore Dev (tylko małe litery, cyfry i podkreślenie)',
        sinPgvector: 'pgvector nie jest zainstalowany',
        noExiste: 'Baza już nie istnieje',
        permiso: 'Odmowa dostępu',
        conexion: 'Utracono połączenie z PostgreSQL',
        enUso: 'Baza jest w użyciu',
        otro: 'PostgreSQL odrzucił operację',
      },
      realesTexto: (n: number) =>
        `Wśród wybranych baz ${n} zawiera prawdziwe dane i nie zostało zmienionych. Jeśli chce Pan/Pani włączyć pgvector także w nich, proszę wyraźnie to potwierdzić. Rozszerzenie nie usuwa danych, ale warto mieć świeżą kopię zapasową.`,
      realesBoton: 'Włącz także w bazach z prawdziwymi danymi',
      cerrar: 'Zamknij',
      plantilla: {
        titulo: 'Nowe bazy',
        explicacion:
          'Tworzy rozszerzenie w template1, czyli w szablonie PostgreSQL: bazy tworzone później będą je miały; istniejące się nie zmienią.',
        estadoSi: 'Włączone: nowe bazy będą miały pgvector',
        noSePudo: 'Nie udało się sprawdzić',
        estadoNo: 'Niewłączone: nowe bazy nie będą miały pgvector',
        activar: 'Włącz także w nowych bazach',
        quitar: 'Usuń z nowych baz',
        confirmarActivarTitulo: 'Włącz pgvector w nowych bazach',
        confirmarActivarTexto:
          'Rozszerzenie zostanie utworzone w template1. Bazy tworzone od teraz będą je miały; istniejące się nie zmienią. Można je w każdej chwili usunąć.',
        confirmarQuitarTitulo: 'Usuń pgvector z nowych baz',
        confirmarQuitarTexto:
          'Rozszerzenie zostanie usunięte z template1. Nowe bazy nie będą go już miały; bazy, które już go używają, się nie zmienią.',
        activadaOk: 'Włączono pgvector w nowych bazach',
        quitadaOk: 'Usunięto pgvector z nowych baz',
        yaEstaba: 'Bez zmian: tak już było',
      },
      errorBases: 'Nie udało się odczytać stanu baz',
    },
    dialogoConexion: {
      tituloServicio: 'Połączenie z Meilisearch',
      notaMeilisearch:
        'Aby użyć go w projekcie: Zmienne (.env) → Dodaj blok → Meilisearch. Wyświetlany jest podgląd z zamaskowanym kluczem i wymagane jest potwierdzenie. Klucz należy tylko do tego komputera.',
    },
  },
  instalar: {
    catalogoFijo: 'Offline: lista dołączona do WolfCore Dev; może brakować nowszych wersji.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Offline: lista zapisana mniej niż 1 h temu; może brakować nowszych wersji.'
        : `Offline: lista zapisana ${h} h temu; może brakować nowszych wersji.`,
    ngrokCuenta: {
      titulo: 'Połączenie konta ngrok',
      intro: 'Aby otwierać tunele, ngrok potrzebuje authtokenu konta.',
      paso1: 'Należy zalogować się w panelu ngrok i skopiować authtoken.',
      abrirPanel: 'Otwórz panel ngrok',
      paso2: 'Należy wkleić go w to pole.',
      etiqueta: 'Authtoken ngrok',
      marcador: 'Wklej tutaj authtoken',
      paso3: 'Należy go zapisać: jest przechowywany w postaci zaszyfrowanej na tym komputerze.',
      guardar: 'Zapisz authtoken',
      borrar: 'Usuń authtoken',
      guardado: (f) => `Authtoken zapisany (kończy się na ${f}).`,
      sinGuardar: 'Nie zapisano jeszcze authtokenu.',
      nota: 'WolfCore Dev przekazuje go programowi ngrok wyłącznie przez zmienną środowiskową NGROK_AUTHTOKEN procesu tunelu, razem z własną konfiguracją w folderze danych. Nigdy nie zapisuje niczego w pliku ngrok.yml użytkownika i nie używa wiersza poleceń.',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: 'Publiczne tunele z użyciem konta (ngrok)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Wyszukiwanie dla Laravel Scout (github.com/meilisearch)',
      },
    },
  },
  tunel: {
    tokenCambiar: 'Zmień',
    tokenGuardadoOk: 'Token zapisano na tym komputerze (zaszyfrowany).',
    guardarSinToken: 'Brak tokenu: proszę go wkleić, aby móc zapisać.',
    guardarSinCuenta: 'Połącz konto Cloudflare, aby móc zapisać.',
    sinAtar: 'Niepowiązany',
    sinAtarAyuda:
      'Nie udało się powiązać tego tunelu z zamknięciem WolfCore Dev: jeśli aplikacja ulegnie awarii, tunel może pozostać otwarty. Przy następnym uruchomieniu zostanie zamknięty automatycznie.',
    ngrokAyuda:
      'Należy zainstalować ngrok w sekcji Usługi (oficjalne pobranie z zweryfikowaną sumą SHA-256) albo użyć programu już obecnego na tym komputerze. Authtoken zapisuje się tam również, w sekcji „Połączenie konta ngrok”. Globalna konfiguracja ngrok nie jest zmieniana.',
    sinConfianza: p12Pl.confianza.tunel,
  },
  tuneles: {
    compartido: {
      titulo: 'Aktualnie udostępniany folder lub plik',
      dejar: 'Przestań udostępniać',
    },
    manuales: 'Tunele ręczne: folder i FTP…',
    manualesAyuda: 'Przewodnik krok po kroku z cloudflared i ngrok, z ostrzeżeniami o FTP i TCP.',
    dominiosAyuda: 'Przegląd domen i subdomen wszystkich Twoich projektów.',
    irAProyectos: 'Przejdź do Projektów',
    compartir: {
      enlace: 'Udostępnij folder lub plik…',
      ayuda:
        'Publikuje folder lub pojedynczy plik (tylko do odczytu), bez potrzeby posiadania strony.',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'Proces Reverb tego projektu nie ma polecenia WolfCore Dev (inny host, program lub port). Włączenie zastąpi go standardowym, który nasłuchuje tylko na 127.0.0.1.',
    ayuda: 'Laravel WebSockets, tylko na 127.0.0.1.',
    puerto: (p: number) => 'Port {p}'.replace('{p}', String(p)),
    interruptor: (dominio: string) => 'Włącz lub wyłącz Reverb dla {d}'.replace('{d}', dominio),
    activarTitulo: 'Włączyć Reverb?',
    activarTexto: (dominio: string) =>
      'W {d} zostanie uruchomione „php artisan reverb:start”, nasłuchujące tylko na 127.0.0.1 na wolnym porcie. Kod projektu działa z jego PHP.'.replace(
        '{d}',
        dominio,
      ),
    desactivarTitulo: 'Wyłączyć Reverb?',
    desactivarTexto:
      'Proces zostaje zatrzymany i usunięty z projektu. Zmienne REVERB_* w .env nie są ruszane.',
    activar: 'Włącz',
    desactivar: 'Wyłącz',
    proponer: 'Zaproponuj zmienne REVERB_*',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Zatrzymany',
      iniciando: 'Uruchamianie',
      encendido: 'Działa',
      error: 'Awaria',
    },
  },
  ftpSitio: {
    compartirNota:
      'FTP jest tylko dla sieci lokalnej: nie jest udostępniany przez tunel internetowy, ponieważ przesyła hasło i pliki bez szyfrowania.',
    compartirIr: 'Udostępnij folder lub plik tymczasowym linkiem',
  },
  ia: {
    plantillas: {
      abrirArchivo: 'Otwórz plik .json…',
      oPegar: 'Albo wklej tekst wyeksportowanego pliku:',
      guardadoArchivo: (n: number) => `Szablony zapisane w pliku (${n}), bez kluczy.`,
      vistaPrevia: (n: number) => `Dostawcy do dodania: ${n}, bez kluczy:`,
      yaExiste: 'Dostawca o tej nazwie już istnieje: nadaj mu inną, aby go zaimportować.',
      nuevoNombre: (nombre: string) => `Nowa nazwa dla „${nombre}”`,
      exportar: 'Eksportuj szablony',
      importar: 'Importuj szablony',
      exportado: (n: number) => `Szablony skopiowane (${n}), bez kluczy.`,
      titulo: 'Importuj szablony dostawców',
      pegar: 'Wklej tutaj wyeksportowany tekst',
      revisar: 'Sprawdź',
      sinClaves:
        'Szablony nie zawierają kluczy: każdy dostawca poprosi o własny. Jeśli plik zawiera coś podejrzanego (klucz, niebezpieczny adres), jest odrzucany w całości.',
      importarN: (n: number) => `Importuj ${n}`,
      importado: (n: number) => `Zaimportowano ${n} (bez kluczy: dodaj klucz każdego).`,
    },
    dialogo: {
      nombreObligatorio: 'Wpisz nazwę dostawcy.',
      urlInvalida:
        'Adres musi zaczynać się od https://. Bez szyfrowania działa tylko http://127.0.0.1 (własny komputer), bez użytkownika, spacji i parametrów.',
      claveLarga: 'Klucz jest za długi (najwyżej 512 znaków): sprawdź, czy wklejono tylko klucz.',
      claveMalFormada: 'Klucz nie może zawierać spacji, łamań wiersza ani liter z akcentami.',
      avanzado: 'Zaawansowane',
    },
    guia: {
      titulo: 'Krótki przewodnik: AI w chmurze',
      queEs:
        'Dostawca w chmurze to firma, która uruchamia modele AI na swoich serwerach. Korzysta Pan/Pani z nich przez internet na własnym koncie, zamiast instalować model na tym komputerze.',
      apiKey:
        'Klucz API to długie hasło, które daje dostawca. WolfCore Dev przechowuje go zaszyfrowanego na tym komputerze, nigdy nie zapisuje go w plikach konfiguracji i nie pokazuje ponownie.',
      plantilla: 'Użyj tego szablonu',
      openrouter:
        'Jedno konto i jeden klucz do wielu modeli różnych firm; niektóre są darmowe. Wygodne do wypróbowania kilku.',
      nvidia:
        'Katalog z build.nvidia.com z interfejsem zgodnym z OpenAI (https://integrate.api.nvidia.com/v1). Klucz zamawia się na tej stronie.',
      omniroute:
        'Brama działająca na Pana/Pani komputerze (pakiet npm „omniroute”, licencja MIT), która rozdziela zapytania między kilku dostawców z jednego lokalnego adresu: http://127.0.0.1:20128/v1.',
      comprobando: 'Sprawdzanie OmniRoute…',
      instalado: 'Zainstalowano (wersja {version}).',
      instaladoSinVersion: 'Zainstalowano.',
      noInstalado:
        'Nie znaleziono instalacji. WolfCore Dev może go zainstalować za Ciebie tym poleceniem:',
      comprobar: 'Sprawdź ponownie',
      anadir: 'Dodaj OmniRoute jako dostawcę',
      anadido: 'OmniRoute jest już na Pana/Pani liście dostawców.',
      anadidoOk:
        'Dodano OmniRoute. Brakuje klucza dostępu: proszę utworzyć go w panelu OmniRoute i wkleić podczas edycji dostawcy.',
      cuandoTitulo: 'Co mi odpowiada?',
      cuandoOpcion: 'Opcja',
      cuandoSi: 'Pasuje, jeśli…',
      cuandoLocalNombre: 'Modele lokalne',
      cuandoFilas: {
        gemini: 'chcesz zacząć za darmo, bez karty, z modelami Google (AI Studio).',
        groq: 'chcesz darmowy plan dla otwartych modeli, takich jak gpt-oss-120b.',
        openrouter:
          'chcesz wypróbować wiele modeli różnych firm z jednym kontem i jednym kluczem; te oznaczone «:free» nic nie kosztują.',
        mistral: 'chcesz modele Mistral i godzisz się płacić: API nie ma już darmowego użycia.',
        cerebras:
          'chcesz wypróbować duży otwarty model, taki jak gpt-oss-120b, z kredytem 5 USD; wymagana jest metoda płatności.',
        huggingface:
          'już korzystasz z Hugging Face i chcesz jego modele, płacąc za użycie lub z miesięcznymi środkami konta PRO.',
        cloudflare:
          'chcesz darmowy dzienny limit (10 000 neuronów dziennie) bez płacenia na starcie.',
        nvidia: 'masz już konto NVIDIA lub chcesz jej modele; dostęp do testów jest darmowy.',
        omniroute:
          'używasz kilku dostawców lub darmowych limitów i chcesz jeden lokalny adres dla wszystkich.',
        local:
          'nie chcesz, by cokolwiek opuszczało Twój komputer, lub wolisz nie zależeć od internetu ani limitów: użyj Ollama lub LM Studio, na drugiej karcie.',
      },
      omni: {
        paso1: '1. Zainstaluj',
        paso2: '2. Uruchom',
        paso3: '3. Utwórz klucz w jego panelu',
        paso4: '4. Dodaj jako dostawcę',
        iniciar: 'Uruchom OmniRoute',
        iniciarAyuda:
          'WolfCore Dev uruchamia go w tle tylko na 127.0.0.1 (niewidoczny z innych komputerów) i zatrzymuje po zamknięciu aplikacji.',
        arrancando: 'Uruchamianie OmniRoute… Za pierwszym razem może to potrwać do minuty.',
        detener: 'Zatrzymaj',
        gestionado: 'Działa: uruchomiony przez WolfCore Dev na {host}:{puerto}.',
        ajeno:
          'Coś odpowiada na {host}:{puerto} i nie uruchomił tego WolfCore Dev (nie można tego stąd zatrzymać). Jeśli to Twój OmniRoute, przejdź do kroku 3.',
        terminal: 'Otwórz terminal z poleceniem',
        comandoAyuda:
          'Albo uruchom go samodzielnie w terminalu (przycisk już wiąże go z 127.0.0.1):',
        errorProceso:
          'OmniRoute zatrzymał się podczas uruchamiania. Sprawdź ostatnie wiersze jego dziennika.',
        registro: 'Dziennik OmniRoute (ostatnie wiersze)',
        sinAtar:
          'Nie udało się powiązać go z zamknięciem WolfCore Dev: zatrzymaj go przed wyjściem.',
        panel: 'Otwórz panel OmniRoute',
        panelAyuda:
          'W panelu przejdź do „Endpoints”, utwórz klucz API i skopiuj go. Za pierwszym razem poprosi o utworzenie hasła dostępu.',
        clave: 'Klucz API OmniRoute',
        claveAyuda:
          'Wymagany: wklej klucz utworzony w panelu OmniRoute. Jest zapisywany w postaci zaszyfrowanej na tym komputerze, jak inne klucze, i nie jest ponownie wyświetlany.',
        anadirProbar: 'Dodaj i przetestuj połączenie',
        guardarProbar: 'Zapisz klucz i przetestuj',
        sigueSinResponder: 'Sprawdzono: nadal brak odpowiedzi na {host}:{puerto}.',
        responde: 'Sprawdzono: coś odpowiada na {host}:{puerto}.',
        claveAuto:
          'Pozostaw puste, aby użyć klucza wygenerowanego przez WolfCore Dev, albo wklej inny utworzony w panelu. Jest zapisywany w postaci zaszyfrowanej i nie jest ponownie wyświetlany.',
        claveWolf:
          'WolfCore Dev uruchomił go z obowiązkowym kluczem: wygenerował własny klucz, przechowuje go zaszyfrowany na tym komputerze i sam ustawia go u dostawcy. Nie trzeba tworzyć innego w panelu.',
        ajenoSinControl:
          'Działa poza kontrolą WolfCore; jeśli nie wymaga klucza, może z niego korzystać każdy program na Twoim komputerze.',
      },
      documentacion: 'Dokumentacja',
    },
    pestanas: {
      etiqueta: 'Sekcje AI',
      agentes: 'Agenci',
      nube: 'Chmura',
      local: 'Modele lokalne',
    },
    nube: {
      agregarAyuda:
        'Rejestruje usługę AI w chmurze z Twoim własnym kluczem. Przewodniki powyżej otwierają ten sam formularz już wypełniony; użyj tego przycisku dla usługi, której w nich nie ma.',
    },
  },
  iaProyecto: {
    hostPrivado:
      'Bazowy adres URL wskazuje komputer w Twojej sieci lokalnej lub adres link-local: Twój klucz zostałby wysłany na ten komputer. Potwierdź, że jest Twój i zaufany.',
    pestanas: {
      uso: 'Użycie',
      combos: 'Zestawy',
      reglas: 'Reguły',
    },
    reglas: {
      editarAyuda:
        'Tutaj możesz zmieniać resztę pliku. Blok WolfCore Dev (między jego znacznikami) nie podlega edycji: zostaje bez zmian. Zmiany są pokazywane, a przed zapisem powstaje kopia z datą.',
      estadoExiste: (kb: string) => `Istnieje · ${kb}`,
      estadoNuevo: 'Nie istnieje: zostanie utworzony przy zapisie',
      guardarCambios: 'Zapisz zmiany',
      editorEtiqueta: 'Zawartość pliku',
      titulo: 'Reguły AI dla projektu',
      proyecto: 'Projekt',
      archivo: 'Plik',
      vistaPrevia: 'Pokaż podgląd',
      cambios: 'Zmiany',
      acciones: {
        borrar: 'Plik zostanie usunięty: zawierał tylko reguły WolfCore Dev.',
        crear: 'Plik zostanie utworzony z blokiem.',
        agregar: 'Blok zostanie dodany na końcu.',
        reemplazar: 'Istniejący blok zostanie zaktualizowany.',
        quitar: 'Blok zostanie usunięty.',
        sin_cambios: 'Nie ma nic do zmiany.',
      },
      copia: 'Przed zapisem zapisywana jest kopia bieżącego pliku z datą.',
      escribir: 'Zapisz w projekcie',
      quitar: 'Usuń z projektu',
      confirmarEscribir: (archivo: string) => `Zapisać reguły w ${archivo}?`,
      confirmarQuitar: (archivo: string) => `Usunąć blok WolfCore Dev z ${archivo}?`,
      hecho: (archivo: string) => `Zaktualizowano ${archivo}.`,
      hechoCopia: 'Zapisano kopię poprzedniego pliku.',
      sinProyectos: 'Nie ma jeszcze projektów.',
    },
    combos: {
      salud: {
        sinDatos: 'Nie zmierzono',
        sano: 'Odpowiada dobrze',
        lento: 'Wolno',
        falla: 'Zawodzi',
        medir: 'Zmierz',
        ayuda:
          'Mierzone listą modeli (nie wysyła niczego od Ciebie) i testami kombinacji; ważne tylko w tej sesji.',
      },
      titulo: 'Zestawy AI',
      intro:
        'Zestaw łączy dostawcę, model i agenta, z dostawcami rezerwowymi na wypadek awarii głównego. Stosuje się go jednym ruchem do pliku .env projektu. Klucze nie są zapisywane w zestawie ani w .env: pozostają w szyfrowanym magazynie.',
      nuevo: 'Nowy zestaw',
      vacio: 'Nie ma jeszcze zestawów.',
      sinProveedores: 'Najpierw dodaj dostawcę na karcie Chmura.',
      sinModelo: 'model dostawcy',
      sinAgente: 'bez agenta',
      proveedorBorrado: 'Dostawca usunięty',
      respaldosEtiqueta: 'Rezerwowi',
      editar: 'Edytuj',
      borrar: 'Usuń',
      aplicar: 'Zastosuj do projektu',
      probar: 'Przetestuj łańcuch',
      form: {
        estrategias: {
          prioridad: 'Priorytet',
          rapida: 'Najszybszy',
          rotacion: 'Rotacja',
        },
        estrategia: 'Strategia',
        estrategiaAyuda:
          'Priorytet: w podanej kolejności. Najszybszy: zaczyna od tego, który odpowiedział najszybciej (mierzone przyciskiem „Zmierz” i testami). Rotacja: za każdym razem zaczyna od innego.',
        plazo: 'Czekaj na każdego dostawcę (sekundy)',
        plazoAyuda:
          'Jeśli dostawca się zawiesi i nie odpowie w tym czasie, próbowany jest następny (od 3 do 60).',
        tituloNuevo: 'Nowy zestaw',
        tituloEditar: 'Edytuj zestaw',
        nombre: 'Nazwa',
        proveedor: 'Dostawca',
        modelo: 'Model',
        modeloAyuda: 'Puste: używany jest model dostawcy.',
        agente: 'Agent',
        respaldos: 'Dostawcy rezerwowi',
        respaldosAyuda:
          'Są próbowani po kolei, jeśli poprzedni zawiedzie z powodu limitu, salda, przekroczenia czasu lub błędu. Jedna próba na dostawcę.',
      },
      borrarTitulo: (nombre: string) => `Usunąć zestaw „${nombre}”?`,
      borrarTexto: 'Usuwany jest tylko zestaw; dostawcy i ich klucze nie zmieniają się.',
      aplicarDialogo: {
        quitaClave:
          'Bieżący blok AI w .env zawiera klucz zapisany przez „Użyj w projekcie”. Zastosowanie zestawu usuwa go z .env (zostaje w kopii z datą).',
        quitarClave: 'Usuń klucz z .env',
        titulo: (nombre: string) => `Zastosuj „${nombre}”`,
        proyecto: 'Projekt',
        bloque: 'Blok, który zostanie zapisany w .env',
        existeEnv: 'Plik .env już istnieje: zostanie zapisana kopia z datą.',
        sinEnv: 'Plik .env zostanie utworzony.',
        conflictos: (claves: string) => `Plik .env już definiuje ${claves} z inną wartością.`,
        reemplazar: 'Zastąp te zmienne',
        avisoClave: (proveedor: string) =>
          `Ten blok nie zapisuje klucza dostawcy ${proveedor}. Jeśli projekt go potrzebuje, użyj „Użyj w projekcie” na karcie Chmura, która prosi o Twoje potwierdzenie.`,
        escribir: 'Zapisz w .env',
        hecho: 'Zaktualizowano .env.',
        hechoCopia: 'Zapisano kopię poprzedniego .env.',
      },
      prueba: {
        titulo: 'Wiadomość testowa',
        texto:
          'Bardzo krótka wiadomość testowa zostanie wysłana przez łańcuch dostawców i zużywa tokeny Twojego konta. Nic z Twojego projektu nie jest wysyłane.',
        enviar: 'Wyślij',
        respondio: (nombre: string) => `Odpowiedział: ${nombre}.`,
        respondioRespaldo: (nombre: string) => `Odpowiedział dostawca rezerwowy: ${nombre}.`,
        fallo: 'Żaden dostawca nie odpowiedział.',
        intentos: {
          ok: 'odpowiedział',
          limite: 'limit wyczerpany',
          sin_saldo: 'saldo wyczerpane',
          plazo: 'nie odpowiedział na czas',
          sin_red: 'brak połączenia',
          error: 'błąd serwera',
          sin_clave: 'brak zapisanego klucza',
          sin_modelo: 'brak modelu',
          tope: 'osiągnięto limit czasu',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `zostało ${t}`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `Czas ${total}: manifest ${manifiesto}, pobieranie ${descarga}, weryfikacja ${verificacion}, zapis ${guardado}.`,
    },
    compat: {
      capacidades: {
        vision: 'Wizja',
        herramientas: 'Narzędzia',
        razonamiento: 'Rozumowanie',
        codigo: 'Kod',
        embeddings: 'Embeddingi',
        contextoLargo: 'Długi kontekst',
        aviso:
          'Możliwości pochodzą z tabeli znanych modeli; model, którego w niej nie ma, nie pokazuje żadnych.',
      },
      etiquetas: {
        recomendado: 'Zalecany',
        liviano: 'Lekki',
        equilibrado: 'Zrównoważony',
        pesado: 'Ciężki',
        dificil: 'Trudny dla tego komputera',
      },
      sugerenciaVram:
        'Dla tego komputera: modele do ≈{b}B, mieszczące się w pamięci karty graficznej.',
      sugerenciaRam: 'Dla tego komputera: modele do ≈{b}B, działające w pamięci RAM.',
      sugerenciaPequena: 'Dla tego komputera: tylko bardzo małe modele (poniżej 1B).',
      sugerenciaDesconocida: 'Nie udało się odczytać sprzętu tego komputera, więc nie ma zaleceń.',
      aviso: 'To tylko wskazówka: można pobrać dowolny model.',
      comprobando: 'Sprawdzanie komputera…',
      niveles: {
        recomendado: 'Zalecany',
        lento: 'Może działać wolno',
        'no-cabe': 'Nie mieści się',
        desconocido: 'Brak danych',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Mieści się swobodnie w pamięci karty graficznej (potrzeba ≈{necesario} z {disponible}).',
        'justo-vram':
          'Mieści się w karcie graficznej, ale na styk (potrzeba ≈{necesario} z {disponible}).',
        'solo-ram':
          'Nie mieści się w karcie graficznej i będzie działać w pamięci RAM (potrzeba ≈{necesario} z {disponible} dostępnych): wolniej.',
        'cabe-ram':
          'Mieści się swobodnie w pamięci RAM (potrzeba ≈{necesario} z {disponible} dostępnych).',
        'ram-justo':
          'Mieści się w pamięci RAM, ale na styk (potrzeba ≈{necesario} z {disponible} dostępnych): może działać wolno.',
        'cpu-limite':
          'Mieści się w pamięci RAM z zapasem (potrzeba ≈{necesario} z {disponible} dostępnych), ale bez użytecznej karty graficznej procesor liczy powoli: może działać wolno.',
        'sin-memoria': 'Potrzeba ≈{necesario} pamięci, a komputer dysponuje ≈{disponible}.',
        'sin-disco':
          'Brak wystarczającej ilości wolnego miejsca na dysku, aby pobrać model (zostało {disponible}).',
        'tamano-desconocido':
          'Nie udało się sprawdzić rozmiaru modelu (brak połączenia z rejestrem Ollama).',
        'equipo-desconocido': 'Nie udało się odczytać pamięci komputera.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Pasujące modele',
      sinCoincidencias:
        'Żaden znany model nie pasuje: można wpisać dokładną nazwę z ollama.com/library.',
      confirmarTexto:
        'Pobieranie można anulować w dowolnej chwili; to, co już pobrano, zostanie odrzucone.',
      tamano: (t: string) => `Rozmiar pobierania: ${t}.`,
      tamanoDesconocido:
        'Nie udało się sprawdzić rozmiaru (brak połączenia z rejestrem Ollama). Modele zwykle zajmują od 1 do ponad 40 GB.',
      libre: (l: string) => `Wolne miejsce na dysku modeli: ${l}.`,
      libreDesconocido: 'Nie udało się zmierzyć wolnego miejsca na dysku.',
      sinEspacio: (t: string, l: string) =>
        `Za mało miejsca: model zajmuje ${t}, a wolne jest tylko ${l}. Należy zwolnić miejsce lub wybrać mniejszy model.`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'Sprawdzanie połączenia z GitHub…',
    },
    asistente: {
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    tarjeta: {
      abrirBaseAdminer: (base: string) => `Otwórz „${base}” w Adminerze`,
      opcionPgAdmin: 'Otwórz w pgAdmin',
      verEnBases: 'Pokaż w Bazach danych',
      conectarRedis: 'Połącz z Redis',
      redisYaConectado: (url: string) => `Plik .env już używa ${url}.`,
      redisDistintaTitulo: 'REDIS_URL ma już inną wartość',
      redisDistintaTexto: (url: string) =>
        `Zostanie zastąpiona w tej samej linii przez ${url}. Najpierw pojawi się podgląd i zostanie zapisana kopia pliku .env.`,
      redisDistintaConfirmar: 'Zobacz zmianę',
    },
  },
  panel: {
    actividadDisco: {
      titulo: 'Dysk',
      unidad: 'Wybór dysku',
      activo: 'Aktywność',
      ayudaActivo: 'Czas aktywności: część czasu, w której dysk odczytywał lub zapisywał dane.',
      lectura: 'Odczyt',
      escritura: 'Zapis',
      tipo: 'Typ',
      tipoAyuda:
        'Typ dysku i sposób podłączenia. Windows nie podaje formatu (M.2 lub 2,5"); dysk SSD NVMe prawie zawsze ma format M.2.',
      noDisponible: 'Aktywność dysku nie jest dostępna w tym systemie.',
      graficaActivo: (unidad: string, valor: string) =>
        `Wykres czasu aktywności dysku ${unidad} z ostatnich 5 minut; teraz ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `Wykres odczytu i zapisu dysku ${unidad} z ostatnich 5 minut; odczyt ${lectura}, zapis ${escritura}`,
    },
    insignias: {
      memoriaAlta: 'Dużo pamięci',
    },
    discos: {
      salud: 'Stan dysku',
      titulo: 'Miejsce na dyskach',
      leyendo: 'Odczytywanie dysków…',
      sistema: 'System',
      datos: 'Dane WolfCore',
      ambos: 'System i dane WolfCore',
      libre: (unidad: string, libre: string, pct: number) => `${unidad} wolne ${libre} (${pct} %)`,
      poco: 'Mało wolnego miejsca',
      casiLleno: 'Miejsce prawie się skończyło',
      liberar: 'Zwolnij miejsce',
      versiones: 'Wyczyść nieużywane wersje',
      temporales: 'Wyczyść pliki tymczasowe i pamięci podręczne WolfCore',
      ocupaMas: 'Zobacz, co zajmuje najwięcej miejsca',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} jest już uruchomiony poza WolfCore Dev (${programa}). Można go używać bez zmian albo zamknąć, aby zarządzał nim WolfCore Dev.`,
      grupo: (n: number) => `Wykryto problemy (${n})`,
      verTodos: (n: number) => `Pokaż wszystkie (${n})`,
      verMenos: 'Pokaż mniej',
      masAcciones: 'Więcej działań',
    },
    procesos: {
      resto: 'Pozostałe usługi',
    },
  },
  captura: {
    copiarTexto: 'Kopiuj tekst z przechwytu (obraz na tekst, na tym komputerze)',
    textoCopiado: (n: number) => `Skopiowano tekst (${n} znaków)`,
    textoSinMotor: 'Odczyt obrazów jest niedostępny.',
    textoSinIdioma:
      'Zainstaluj język w Narzędzia › Obraz na tekst, aby odczytać tekst z przechwytu.',
    textoVacio: 'Nie znaleziono tekstu na przechwycie.',
    errorTexto: 'Nie udało się odczytać tekstu z przechwytu.',
    grabacion: {
      errores: {
        permiso:
          'System nie zezwolił na nagrywanie. Przyznaj uprawnienie do nagrywania ekranu (lub mikrofonu) i spróbuj ponownie.',
        sin_fuente: 'Wybrany ekran lub okno już nie istnieje. Odśwież listę i wybierz inne.',
        codec: 'Ten komputer nie może kodować wideo WebM.',
        escritura: 'Nie udało się zapisać nagrania na dysku. Sprawdź wolne miejsce.',
        otro: 'Nagrywanie zatrzymało się z powodu błędu. To, co nagrano do tej pory, zachowano, jeśli to było możliwe.',
      },
      calidades: {
        baja: 'Niska',
        media: 'Średnia',
        alta: 'Wysoka',
      },
      ayuda:
        'Nagrywaj cały ekran, okno lub obszar do wideo WebM lub MP4. Wszystko dzieje się na tym komputerze: nic nie jest wysyłane do żadnej usługi. Nic nie jest nagrywane bez Twojego potwierdzenia.',
      noDisponible: 'Ten komputer obecnie nie pozwala na nagrywanie ekranu.',
      queGrabar: 'Co nagrać',
      pantalla: 'Cały ekran',
      ventana: 'Okno',
      area: 'Obszar',
      actualizarLista: 'Odśwież listę',
      sinPantallas: 'Nie znaleziono żadnego ekranu.',
      sinVentanas: 'Brak otwartych okien do nagrania.',
      elegirArea: 'Wybierz obszar…',
      otraArea: 'Wybierz inny obszar…',
      areaAyuda: 'Przeciągnij po ekranie, aby zaznaczyć prostokąt do nagrania.',
      areaElegida: (ancho, alto) => `Wybrany obszar: ${ancho}×${alto} px`,
      opciones: 'Opcje',
      audioSistema: 'Dźwięk systemu',
      audioSoloWindows: 'Dźwięk systemu można nagrywać tylko w systemie Windows.',
      microfono: 'Mikrofon',
      microfonoDispositivo: 'Urządzenie mikrofonu',
      microfonoPredeterminado: 'Domyślne systemowe',
      buscarMicrofonos: 'Znajdź mikrofony',
      microfonoAyuda:
        'Wyszukiwanie na chwilę używa mikrofonu, aby odczytać nazwy; nic nie jest nagrywane.',
      fps: 'Klatki na sekundę',
      calidad: 'Jakość',
      cuentaAtras: 'Odliczanie 3 sekund',
      excluirWolf: 'Ukryj WolfCore w nagraniu',
      excluirAyuda:
        'Okna WolfCore (i pływający wskaźnik) nie pojawią się w wideo. Nadal je widzisz.',
      atajoDetener: 'Skrót do zatrzymania',
      pulseAtajo: 'Naciśnij klawisze…',
      cambiar: 'Zmień',
      atajoAyuda:
        'Skrót jest zarejestrowany tylko podczas nagrywania; po zakończeniu jest zwalniany.',
      topeDuracion: 'Maksymalny czas',
      minutos: 'min',
      topeTamano: 'Maksymalny rozmiar',
      privacidad:
        'Nagrane zostanie wszystko, co pojawi się na wybranym ekranie, w tym hasła, wiadomości i powiadomienia. Przed rozpoczęciem zamknij to, czego nie chcesz pokazywać.',
      iniciar: 'Rozpocznij nagrywanie…',
      formatoNota:
        'Zapisywane jest w WebM (VP9 lub VP8 z dźwiękiem Opus). Konwersja do MP4 wymaga ffmpeg, którego nie ma jeszcze w katalogu WolfCore Dev; dlatego nic nie jest konwertowane ani pobierane.',
      alternativaTitulo: 'Alternatywa: rejestrator Twojego systemu',
      confirmarTitulo: 'Rozpocząć nagrywanie?',
      confirmarTexto:
        'Sprawdź, co zostanie nagrane. Nagrywanie ruszy tylko po naciśnięciu „Rozpocznij nagrywanie”.',
      si: 'Tak',
      no: 'Nie',
      confirmarDetener: 'Jak zatrzymać',
      confirmarDetenerValor: (atajo) => `Przycisk Zatrzymaj we wskaźniku lub ${atajo}`,
      confirmarLimite: 'Zatrzymuje się samo przy',
      confirmarLimiteValor: (minutos, mb) => `${minutos} min lub ${mb} MB`,
      empezar: 'Rozpocznij nagrywanie',
      cancelar: 'Anuluj',
      enCursoTitulo: 'Trwa nagrywanie',
      grabando: 'Nagrywanie',
      enPausa: 'Wstrzymano',
      guardando: 'Zapisywanie…',
      preparando: 'Przygotowywanie…',
      pausar: 'Wstrzymaj',
      reanudar: 'Wznów',
      detener: 'Zatrzymaj',
      cercaDuracion: 'Zbliża się limit czasu: nagrywanie zatrzyma się samo.',
      cercaTamano: 'Zbliża się limit rozmiaru: nagrywanie zatrzyma się samo.',
      atajoEnCurso: (atajo) => `Skrót do zatrzymania: ${atajo}`,
      atajoOcupado: 'Skrót zajmuje inny program; użyj przycisku Zatrzymaj.',
      terminadaTitulo: 'Nagrywanie zakończone',
      recuperadaTitulo: 'Nagranie odzyskane z poprzedniej sesji',
      guardadaEn: 'Zapisano w',
      sinGuardar: 'Jeszcze nie zapisano: znajduje się w folderze tymczasowym.',
      verVista: 'Otwórz podgląd',
      guardar: 'Zapisz jako…',
      descartar: 'Odrzuć',
      nueva: 'Nowe nagranie',
    },
    guiaArea: 'Przeciągnij, aby wybrać obszar do nagrania. Esc anuluje.',
    guiaTexto: 'Przeciągnij, aby wybrać obszar, którego tekst chcesz odczytać. Esc anuluje.',
    errorArea: 'Ten obszar jest zbyt mały. Wybierz inny.',
    realce: {
      titulo: 'Wyróżnienie tekstu',
      ninguno: 'Brak',
      contorno: 'Kontur',
      sombra: 'Cień',
    },
    barra: 'Narzędzia rysowania',
    herramientas: {
      recuadro: 'Ramka',
      flecha: 'Strzałka',
      linea: 'Linia',
      resaltador: 'Zakreślacz',
      texto: 'Tekst',
      pixelar: 'Pikseluj',
      pixelarAyuda: 'Pikselowanie (niebezpieczne dla danych wrażliwych: użyj „Ukryj”)',
      ocultar: 'Ukryj',
      ocultarAyuda: 'Ukryj pełnym wypełnieniem (zalecane dla danych wrażliwych)',
    },
    deshacer: 'Cofnij',
    rehacer: 'Ponów',
    copiar: 'Kopiuj',
    copiarAyuda:
      'Kopiuj do schowka. Schowek Windows może zachować to w historii lub zsynchronizować z innymi urządzeniami.',
    guardar: 'Zapisz…',
    alConversor: 'Wyślij do konwertera obrazów',
    cerrar: 'Anuluj (Esc)',
    nuevaSeleccion: 'Nowe zaznaczenie',
    color: 'Kolor',
    grosor: 'Grubość',
    formato: 'Format',
    cargando: 'Przygotowywanie przechwycenia…',
    guiaRegion: 'Przeciągnij, aby wybrać obszar. Esc anuluje.',
    guiaVentana: 'Należy wybrać okno do przechwycenia. Esc anuluje.',
    sinVentanas: 'Brak okien, które można przechwycić.',
    textoPlaceholder: 'Wpisz tekst i naciśnij Enter',
    copiada: 'Skopiowano do schowka',
    guardada: (archivo: string) => `Zapisano w ${archivo}`,
    errorCargar: 'Nie udało się otworzyć przechwycenia.',
    errorCopiar: 'Nie udało się skopiować obrazu.',
    errorGuardar: 'Nie udało się zapisać obrazu.',
    errorConversor: 'Nie udało się wysłać obrazu do konwertera.',
    errorVentana: 'Nie udało się przechwycić tego okna.',
    dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `Za ${segundos} s zostanie zrobiony zrzut CAŁEGO ekranu, ze wszystkim, co będzie wtedy widać (także z innych programów).`,
      pestanas: 'Przechwytywanie lub nagrywanie',
      pestanaCaptura: 'Zrzut',
      pestanaGrabacion: 'Nagrywanie',
      ayuda:
        'Wszystko dzieje się na tym komputerze: przechwycenie nie jest wysyłane do żadnej usługi i nie jest zapisywane na dysku, dopóki nie zostanie zapisane. Okna WolfCore Dev na chwilę się chowają, by nie pojawiły się na obrazie.',
      region: 'Obszar',
      regionAyuda: 'Przeciągnij po ekranie, aby wybrać obszar.',
      ventana: 'Okno',
      ventanaAyuda: 'Należy wybrać jedno z otwartych okien.',
      pantalla: 'Cały ekran',
      pantallaAyuda: 'Ekran, na którym znajduje się kursor.',
      atajoActivo: (atajo: string) => `Skrót globalny aktywny: ${atajo} (obszar).`,
      atajoInactivo: 'Brak skrótu globalnego. Należy włączyć go w Ustawieniach.',
      noDisponible: 'Przechwytywanie ekranu nie jest dostępne na tym komputerze.',
      permisoDenegado:
        'Brakuje uprawnienia do nagrywania ekranu. Należy włączyć je dla WolfCore Dev w ustawieniach systemu.',
      ocupada: 'Przechwytywanie już trwa.',
    },
    ajustes: {
      titulo: 'Przechwytywanie ekranu',
      descripcion:
        'Obszar, okno lub cały ekran z szybkim edytorem. Działa w 100% lokalnie: nic nie jest wysyłane ani zapisywane, dopóki nie zapadnie decyzja.',
      activar: 'Skrót globalny',
      activarAyuda:
        'Domyślnie wyłączony. Po włączeniu jest rejestrowany tylko wtedy, gdy nie używa go inny program, i jest zwalniany przy zamknięciu WolfCore Dev.',
      atajo: 'Kombinacja',
      grabar: 'Zmień',
      grabando: 'Naciśnij kombinację…',
      grabandoAyuda:
        'Należy użyć Ctrl lub Super z innym modyfikatorem (na przykład Ctrl+Alt+Shift) i literą, cyfrą lub klawiszem F. Należy unikać popularnych skrótów, takich jak Ctrl+C.',
      formato: 'Format przy zapisie',
      activado: (atajo: string) => `Skrót ${atajo} włączony.`,
      desactivado: 'Skrót wyłączony.',
      ocupado: (atajo: string) =>
        `Skrót ${atajo} jest już używany przez inny program i nic nie zmieniono. Należy spróbować innej kombinacji.`,
      ocupadoInicio:
        'Zapisany skrót jest już używany przez inny program i nie został zarejestrowany. Należy wybrać inną kombinację.',
      sinPermiso:
        'W macOS wymagane jest uprawnienie do nagrywania ekranu; system poprosi o nie przy pierwszym przechwyceniu.',
      formatoGuardado: 'Format zapisany.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        'Włączone: WolfCore Dev jest połączony z Telegramem. Łączy się tylko z Telegramem i nie otwiera portów.',
      activoAyudaSinConexion: 'Włączone, ale jeszcze nie połączono z Telegramem.',
      vinculoTitulo: 'Połączony czat',
      vinculoAyuda:
        'Z bota może korzystać tylko jeden prywatny czat. Z konta Telegram proszę wysłać botowi /start: pojawi się tutaj do zatwierdzenia. Dopóki żaden nie zostanie zatwierdzony, bot nic nie robi.',
      esperando: 'Oczekiwanie, aż ktoś wyśle botowi /start…',
      pendientesTitulo: 'Czaty, które wysłały /start',
      sinUsuario: 'bez @nazwy',
      aprobar: 'Zatwierdź',
      descartar: 'Odrzuć',
      aprobarTitulo: 'Połączyć ten czat?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) będzie mógł(a) zobaczyć stan usług, włączać je i wyłączać (z potwierdzeniem) oraz zadawać pytania Zen-Pas. Proszę zatwierdzić tylko, jeśli to Państwo.',
      aprobarConfirmar: 'Tak, to mój czat',
      vinculado: 'Połączono z {nombre} ({usuario}, id {id}).',
      desvincular: 'Odłącz',
      desvincularTitulo: 'Odłączyć ten czat?',
      desvincularTexto:
        'Bot przestanie odpowiadać temu czatowi i wysyłać mu powiadomienia. Później można połączyć inny czat.',
      desvincularConfirmar: 'Odłącz',
      avisosTitulo: 'Powiadomienia wysyłane do Telegrama',
      avisosAyuda:
        'Te same co przy dzwonku, tylko zaznaczone. Co najwyżej jedno na minutę tego samego typu i 20 na godzinę; tekst nigdy nie zawiera ścieżek ani kluczy.',
      iaTitulo: 'Pytania do Zen-Pas',
      iaAyuda:
        'Na dowolny tekst w czacie odpowiada Zen-Pas, z tymi samymi regułami i ochroną sekretów.',
      iaModelo: 'Model do odpowiedzi',
      iaLocal: 'Model lokalny (Ollama)',
      iaNube:
        'Ten model działa w chmurze: tekst pytań opuści komputer. Bot ostrzeże za pierwszym razem i poczeka na „Tak”.',
      iaNubeAceptada: 'Ostrzeżenie dla tego modelu zostało już zaakceptowane.',
      ignorados: 'Zignorowane wiadomości z innych czatów: {n}',
      registroTitulo: 'Dziennik lokalny',
      registroAyuda:
        'Odebrane i wysłane w połączonym czacie, bez tokenu i kluczy. Zapisane tylko na tym komputerze.',
      registroVacio: 'Brak jeszcze aktywności.',
      registroBorrar: 'Wyczyść dziennik',
      sentidoRecibido: 'Odebrano',
      sentidoEnviado: 'Wysłano',
      sentidoSistema: 'System',
      errorGuardar: 'Nie udało się zapisać zmiany Telegrama',
      titulo: 'Telegram',
      descripcion:
        'Otrzymuj powiadomienia WolfCore Dev na telefonie i steruj usługami z prywatnego czatu. Nie otwiera portów: aplikacja tylko łączy się z Telegramem.',
      estadoConectado: 'Połączono',
      estadoDesconectado: 'Rozłączono',
      estadoError: 'Błąd',
      estadoSinConfigurar: 'Nie skonfigurowano',
      pasosTitulo: 'Jak utworzyć bota (tylko raz)',
      paso1:
        '1. W Telegramie proszę znaleźć @BotFather (ma niebieski znaczek weryfikacji) i wysłać mu /newbot.',
      paso2:
        '2. Proszę wybrać nazwę bota, a potem nazwę użytkownika kończącą się na „bot”, np. my_wolfcore_bot.',
      paso3:
        '3. @BotFather odpowie tokenem, linijką w rodzaju 123456789:AAH… Proszę ją skopiować. Kto ma token, ten steruje botem: nie należy go udostępniać.',
      paso4:
        '4. Proszę wkleić go poniżej i nacisnąć „Zapisz i sprawdź”. Jest zapisywany w postaci zaszyfrowanej na tym komputerze i nigdy nie jest ponownie pokazywany.',
      tokenEtiqueta: 'Token bota',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato: 'To nie wygląda na token Telegrama: cyfry, dwukropek i litery, bez spacji.',
      guardarProbar: 'Zapisz i sprawdź',
      cambiar: 'Zmień',
      probar: 'Sprawdź',
      quitar: 'Usuń token',
      cancelar: 'Anuluj',
      tokenGuardado: 'Token zapisany (zaszyfrowany)',
      botEs: 'Pański bot to @{usuario}.',
      abrirBot: 'Proszę otworzyć t.me/{usuario} w Telegramie i wysłać /start.',
      probarOk: 'Telegram odpowiedział: bot @{usuario} działa.',
      quitarTitulo: 'Usunąć token Telegrama?',
      quitarTexto:
        'Zaszyfrowany token zostanie usunięty, czat odłączony, a bot przestanie działać. Aby znów go używać, trzeba będzie ponownie wkleić token.',
      quitarConfirmar: 'Usuń token',
      activo: 'Telegram włączony',
      activoAyuda: 'Gdy wyłączony, WolfCore Dev nie łączy się z Telegramem.',
    },
    herramientas: {
      pathAbrirVariables: 'Otwórz zmienne środowiskowe',
    },
    indiceAria: 'Sekcje Ustawień',
    avisos: {
      tipos: {
        'salud-disco': 'Powiadomienia o kondycji dysku',
        'copia-seguridad': 'Powiadomienia o kopiach zapasowych',
        github: githubPl.tipoAviso,
      },
    },
  },
  avisos: {
    verSaludDiscos: 'Zobacz kondycję dysków',
    hacerRespaldo: 'Wykonaj kopię zapasową teraz',
  },
  herramientas: {
    diff: {
      vacio: 'Wpisz lub wczytaj tekst do porównania.',
    },
    analizadorUrl: {
      copiarConClave: 'Kopiuj (z hasłem)',
      copiarSinClave: 'Kopiuj bez hasła',
      avisoSinTls:
        'Używa schematu bez szyfrowania (http, ws lub ftp): to, co idzie przez sieć, można odczytać i zmienić.',
      avisoCredenciales:
        'Adres URL zawiera nazwę użytkownika lub hasło. Nie udostępniaj go i nie zostawiaj w widocznych miejscach: każdy, kto go zobaczy, może ich użyć.',
      avisoHomografo:
        'Nazwa miesza alfabety lub używa liter podobnych do łacińskich ({etiquetas}): może to być homograf podszywający się pod inną witrynę.',
      avisoRastreo: 'Wygląda na link śledzący: {claves}.',
      avisoEsquema: 'Brak schematu: przyjęto https://.',
      quitarRastreo: 'Usuń śledzenie',
      resultado: 'Wynikowy adres URL',
      componente: 'Kodowanie lub dekodowanie składnika',
      componenteAyuda:
        'Przydatne dla wartości parametru lub segmentu ścieżki (kodowanie procentowe: spacja = %20).',
      codificar: 'Zakoduj',
      decodificar: 'Zdekoduj',
      decodificarMal: 'To nie jest prawidłowa sekwencja %: nie można zdekodować.',
      ayuda:
        'Wklej adres URL, aby zobaczyć jego części, edytować parametry i wykrywać śledzenie lub podejrzane linki. Wszystko dzieje się na tym komputerze: nie jest wysyłane żadne żądanie sieciowe.',
      entrada: 'Adres URL do analizy',
      limpiar: 'Wyczyść',
      invalida: 'To nie wygląda na prawidłowy adres URL.',
      larga: 'Adres URL jest za długi (maksymalnie {maximo} znaków).',
      esquema: 'Schemat',
      usuario: 'Użytkownik',
      clave: 'Hasło',
      host: 'Host',
      hostUnicode: 'W Unicode',
      puerto: 'Port',
      puertoDefecto: '{puerto} (domyślny dla schematu)',
      ninguno: '(brak)',
      ruta: 'Ścieżka',
      segmentos: 'Segmenty (zdekodowane)',
      fragmento: 'Fragment',
      parametros: 'Parametry zapytania',
      colClave: 'Klucz',
      colValor: 'Wartość',
      anadir: 'Dodaj parametr',
      quitar: 'Usuń parametr {clave}',
    },
    areaJuego: {
      abrirArchivo: 'Otwórz plik…',
      guardarArchivo: 'Zapisz jako…',
      guardado: 'Zapisano w {archivo}.',
      salida: 'Standardowe wyjście',
      salidaError: 'Wyjście błędów',
      sinSalida: '(puste)',
      truncada: 'Przycięto do {tope}: wyjścia jest więcej, niż pokazano.',
      codigoSalida: 'Kod wyjścia',
      tiempo: 'Czas',
      finPlazo: 'Zatrzymano po przekroczeniu limitu {segundos} s.',
      finDetenido: 'Zatrzymano przed zakończeniem.',
      senal: 'Zakończono sygnałem {senal}.',
      vacio: 'Napisz kod do uruchomienia.',
      editorAria: 'Kod fragmentu',
      ayuda:
        'Napisz fragment, wybierz język i kliknij Uruchom. Przydatne do ćwiczeń i sprawdzania wiedzy bez tworzenia projektu.',
      aviso:
        'Kod działa na TWOIM komputerze z Twoimi uprawnieniami: może czytać, zmieniać i usuwać Twoje pliki oraz korzystać z sieci. To nie jest środowisko izolowane (nie piaskownica). Uruchamiaj tylko kod, który rozumiesz.',
      nota: 'Każde uruchomienie używa własnego folderu tymczasowego, usuwanego po zakończeniu, minimalnego środowiska (bez zmiennych i kluczy WolfCore Dev), a naraz działa tylko jeden fragment.',
      lenguaje: 'Język',
      version: 'Wersja',
      predeterminada: '{version} (domyślna)',
      sinRuntime: 'Nie zainstalowano żadnej wersji {lenguaje}.',
      irVersiones: 'Przejdź do Wersji',
      ejecutar: 'Uruchom',
      ejecutando: 'Uruchamianie…',
      detener: 'Zatrzymaj',
      atajo: 'Ctrl+Enter, aby uruchomić',
      plazo: 'Limit czasu (sekundy)',
      entrada: 'Standardowe wejście (opcjonalne)',
      entradaAyuda: 'Tekst, który program otrzymuje przez standardowe wejście.',
      ejemplo: 'Przykład',
      ejemploHola: 'Witaj, świecie',
      ejemploBucle: 'Pętla',
      ejemploFuncion: 'Funkcja',
      modos: 'Tryb piaskownicy',
      modoEditor: 'Edytor',
      modoRetos: 'Wyzwania',
      retos: {
        titulo: 'Wyzwania do nauki',
        intro:
          'Krótkie pytania do ćwiczeń: wybierz odpowiedź i przeczytaj wyjaśnienie. Nic nie jest uruchamiane i nie jest używany Internet.',
        lenguaje: 'Język',
        nivel: 'Poziom',
        niveles: {
          todos: 'Wszystkie',
          facil: 'Łatwy',
          medio: 'Średni',
          dificil: 'Trudny',
        },
        tipos: {
          imprime: 'Co zostanie wypisane?',
          completa: 'Uzupełnij lukę (___)',
          error: 'W którym wierszu jest błąd?',
          orden: 'Wybierz właściwe polecenie',
        },
        puntos: 'Punkty',
        racha: 'Seria',
        aciertos: 'Poprawne',
        record: 'Rekord',
        recordValor: (puntos, racha) => `${puntos} pkt · seria ${racha}`,
        progreso: (n, total) => `Wyzwanie ${n} z ${total}`,
        tabla: (nombre) => `Tabela ${nombre}`,
        debeImprimir: 'Powinno wypisać:',
        linea: (numero) => `Wiersz ${numero}`,
        sinFilas: '(brak wierszy)',
        correcto: (puntos) => `Dobrze! +${puntos} pkt`,
        incorrecto: (respuesta) => `To nie to. Poprawna odpowiedź: ${respuesta}`,
        siguiente: 'Następne wyzwanie',
        terminado: (n, total, puntos) =>
          `Runda zakończona: ${n} z ${total} poprawnych i ${puntos} pkt.`,
        otraVez: 'Zagraj jeszcze raz',
        nota: 'Rekord jest zapisywany tylko na tym komputerze. Wyjaśnienia są po hiszpańsku i angielsku.',
      },
    },
    vozATexto: {
      ayuda:
        'Przepisz nagranie lub własny głos za pomocą whisper.cpp. Wszystko dzieje się na tym komputerze: nagranie i tekst nigdy go nie opuszczają.',
      avisoTiempo:
        'Bez zgodnej karty graficznej przepisywanie korzysta z procesora i może trwać kilkukrotnie dłużej niż nagranie, zwłaszcza z modelem małym. Model minimalny jest znacznie szybszy, ale częściej się myli.',
      fuente: 'Nagranie do przepisania',
      zona: 'Upuść lub wybierz plik audio',
      formatos:
        'Obsługiwane formaty: {formatos}. M4A, AAC i wideo trzeba najpierw przekonwertować: ta wersja nie zawiera konwertera audio.',
      elegir: 'Wybierz nagranie…',
      cambiar: 'Zmień…',
      indicador: '● NAGRYWANIE: mikrofon jest włączony',
      grabacionLista: 'Nagranie gotowe ({t}). Naciśnij „Przepisz”.',
      sinMicrofono:
        'Nie udało się użyć mikrofonu. Sprawdź, czy system Windows zezwala na dostęp w Ustawienia › Prywatność › Mikrofon i czy jakiś mikrofon jest podłączony.',
      muyCorta: 'Nagranie jest za krótkie: przytrzymaj przycisk podczas mówienia.',
      modelo: 'Model',
      idioma: 'Język nagrania',
      automatico: 'Wykryj automatycznie',
      sinMotor: 'Aby transkrybować, najpierw zainstaluj program i co najmniej jeden model.',
      transcribir: 'Przepisz',
      transcribiendo: 'Przepisywanie…',
      resultado: 'Przepisany tekst (możesz go poprawić)',
      vacio: 'W nagraniu nie wykryto mowy.',
      info: 'Trwało {segundos} s',
      detectado: 'Wykryty język: {idioma}',
      copiar: 'Kopiuj',
      copiado: 'Skopiowano tekst.',
      guardarTxt: 'Zapisz jako .txt…',
      guardarSrt: 'Zapisz napisy .srt…',
      guardado: 'Zapisano w {ruta}.',
      motorTitulo: 'Program whisper.cpp',
      motorBloqueado:
        'Ten program nie ma oficjalnej, weryfikowalnej sumy kontrolnej, więc nie jest instalowany.',
      modelosTitulo: 'Modele: zainstaluj co najmniej jeden',
      modelosAyuda:
        'Model minimalny jest najszybszy i najczęściej się myli; mały jest dokładniejszy, ale większy i wolniejszy. Każdy model jest pobierany tylko na Twoją prośbę.',
      primeroPrograma: 'Aby używać modeli, najpierw zainstaluj program whisper.cpp.',
      descripciones: {
        tiny: 'Minimalny: najszybszy, do krótkich notatek i skromnych komputerów.',
        base: 'Podstawowy: równowaga szybkości i dokładności na co dzień.',
        small: 'Mały: dokładniejszy, do długich dyktand i wielu języków.',
        'medium-q5_0': 'Średni: bardzo dokładny przy mniejszej pamięci (skompresowany).',
        'large-v3-turbo-q5_0':
          'Turbo skompresowany: niemal dokładność dużego modelu; dla komputerów z 16 GB RAM lub więcej.',
        'large-v3-turbo': 'Turbo pełny: największa dokładność; duży i wymaga więcej pamięci.',
      },
      niveles: {
        rapido: 'Szybki',
        equilibrado: 'Zrównoważony',
        preciso: 'Dokładny',
        muyPreciso: 'Bardzo dokładny',
      },
      recomendado: 'Zalecany dla tego komputera',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Minimalny (tiny)',
        base: 'Podstawowy (base)',
        small: 'Mały (small)',
      },
      empezarGrabar: 'Kliknij, aby nagrać',
      detenerGrabar: 'Zatrzymaj',
      tope: 'maksymalnie {m} min; Esc też zatrzymuje',
      privacidad:
        'Mikrofon działa tylko od kliknięcia „Kliknij, aby nagrać” do kliknięcia „Zatrzymaj” (lub Esc). Nagranie zostaje w pamięci okna: nie jest zapisywane i nie opuszcza komputera.',
    },
    textoAVoz: {
      ayuda:
        'Zamieniaj tekst na mowę głosami neuronowymi (Kokoro i Piper uruchamiane przez sherpa-onnx). Wszystko dzieje się na tym komputerze: tekst nigdzie nie wychodzi.',
      voz: 'Głos',
      sinVoz: 'Zainstaluj poniżej głos, aby zacząć.',
      texto: 'Tekst',
      placeholder: 'Wpisz lub wklej tekst, który chcesz usłyszeć…',
      contador: '{n} z {max} znaków',
      velocidad: 'Prędkość: {v}×',
      escuchar: 'Posłuchaj',
      generando: 'Generowanie…',
      detener: 'Zatrzymaj',
      guardarWav: 'Zapisz jako .wav…',
      guardado: 'Zapisano w {ruta}.',
      duracion: 'Nagranie: {segundos} s',
      noSuena: 'Nie udało się odtworzyć dźwięku w tym oknie.',
      motorTitulo: 'Program głosowy (sherpa-onnx)',
      vocesTitulo: 'Głosy: zainstaluj co najmniej jeden',
      vocesAyuda:
        'Kokoro brzmi bardziej naturalnie; głosy Piper są lżejsze. Każdy głos pobiera się tylko na Twoją prośbę.',
      calidad: 'Jakość: {q}',
      probar: 'Wypróbuj głos',
      primeroPrograma: 'Aby używać głosów, najpierw zainstaluj program głosowy (sherpa-onnx).',
      calidades: {
        x_low: 'bardzo niska',
        low: 'niska',
        medium: 'średnia',
        high: 'wysoka',
      },
    },
    imagenATexto: {
      capturar: 'Przechwyć obszar ekranu',
      capturaPermiso: 'Brak uprawnienia do przechwytywania ekranu.',
      capturaOcupada: 'Przechwytywanie jest już otwarte.',
      capturaNoDisponible: 'Nie udało się otworzyć przechwytywania ekranu.',
      modo: 'Co jest na obrazie',
      modos: {
        texto: 'Tekst',
        codigo: 'Kod lub numer seryjny',
        tabla: 'Tabela lub kolumny',
        linea: 'Jeden wiersz',
      },
      modosAyuda: {
        texto: 'Akapity, dokumenty i zrzuty ekranu.',
        codigo:
          'Klucze produktów, numery seryjne i kody: bez słownika i tylko z dozwolonymi znakami.',
        tabla: 'Zachowuje kolumny wyrównane spacjami.',
        linea: 'Jeden wiersz tekstu, np. tytuł lub pole.',
      },
      listaBlanca: 'Dozwolone znaki',
      listaBlancaAyuda:
        'Zakresy, np. A-Z lub 0-9, oraz pojedyncze znaki; łącznik na końcu to łącznik.',
      patron: 'Czego się spodziewać',
      patrones: {
        alfanumerico: 'Litery i cyfry',
        digitos: 'Tylko cyfry',
        letras: 'Tylko litery',
      },
      corregir: 'Poprawiaj typowe pomyłki (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'poprawiono typowe pomyłki',
      preprocesar: 'Popraw obraz przed odczytem',
      preprocesarAyuda:
        'Powiększa mały tekst, prostuje obraz, usuwa szum i przekształca jasny tekst na ciemnym tle.',
      verProcesada: 'Pokaż przetworzony obraz',
      ocultarProcesada: 'Ukryj przetworzony obraz',
      preparando: 'Przygotowywanie obrazu…',
      procesado: {
        escala: 'powiększony ×{n}',
        sinEscala: 'rozmiar oryginalny',
        invertida: 'odwrócone kolory',
        girada: 'wyprostowany o {grados}°',
        sinRuido: 'bez szumu',
        noDisponible:
          'Tego obrazu nie da się poprawić (jest za duży): zostanie odczytany bez zmian.',
      },
      codigos: 'Odczytuj też kody QR i kody kreskowe',
      copiarAuto: 'Po zakończeniu skopiuj tekst do schowka',
      copiadoAuto: 'Tekst odczytany i skopiowany do schowka.',
      dudosas: 'Wyróżnij niepewne słowa ({n})',
      resaltar: 'Tekst z wyróżnionymi niepewnymi słowami',
      confianzaPalabra: 'Pewność: {confianza}%',
      codigosTitulo: 'Odczytane kody',
      enlacesTitulo: 'Znalezione linki i kontakty',
      tipos: {
        url: 'Link',
        correo: 'E-mail',
        telefono: 'Telefon',
      },
      abrir: 'Otwórz',
      historial: 'Ostatnie odczyty',
      historialAyuda:
        'Tylko w pamięci tej sesji: nic nie jest zapisywane na dysku, a po zamknięciu aplikacji wszystko znika.',
      borrarHistorial: 'Wyczyść historię',
      restaurar: 'Pokaż i skopiuj',
      atajo: 'Globalny skrót „przechwyć i odczytaj”',
      atajoAyuda:
        'Za pomocą {atajo} wybierasz obszar ekranu z dowolnego programu, a jego tekst jest odczytywany tutaj. Jest rejestrowany tylko wtedy, gdy go włączysz.',
      atajoOcupado: 'Inny program używa już {atajo}: nie włączono.',
      atajoActivado: 'Skrót włączony.',
      atajoDesactivado: 'Skrót wyłączony.',
      ayuda:
        'Odczytaj tekst z obrazu lub zrzutu ekranu za pomocą Tesseract. Wszystko dzieje się na tym komputerze: obraz nigdy go nie opuszcza.',
      zona: 'Upuść, wybierz lub wklej obraz (Ctrl+V)',
      elegir: 'Wybierz obraz…',
      cambiar: 'Zmień…',
      pegar: 'Wklej ze schowka',
      sinImagenPortapapeles: 'W schowku nie ma obrazu.',
      nombrePegada: 'Wklejony obraz',
      nombreCaptura: 'Zrzut ekranu',
      idiomas: 'Języki tekstu (do trzech)',
      sinIdiomas:
        'Zainstaluj co najmniej jeden język (powyżej, w „Dane językowe”), aby móc czytać.',
      leer: 'Odczytaj tekst',
      leyendo: 'Odczytywanie…',
      cancelar: 'Anuluj',
      consejo:
        'Najlepiej czyta się ostry, prosty tekst o dobrym kontraście; przechylone lub rozmazane zdjęcia częściej zawodzą.',
      resultado: 'Odczytany tekst (możesz go poprawić)',
      vacio: 'Nie znaleziono tekstu na obrazie.',
      info: 'Średnia pewność: {confianza}% · {segundos} s',
      copiar: 'Kopiuj',
      copiado: 'Skopiowano tekst.',
      guardar: 'Zapisz jako .txt…',
      guardado: 'Zapisano w {ruta}.',
      datosTitulo: 'Dane językowe (zainstaluj co najmniej jeden)',
      datosAyuda:
        'Każdy język to małe, opcjonalne pobranie, sprawdzane sumą kontrolną publikowaną przez oficjalne źródło. Nic nie jest pobierane bez Twojej prośby.',
    },
    motoresLocales: {
      instalar: 'Zainstaluj',
      quitar: 'Usuń',
      instalado: 'Zainstalowano',
      instaladoVersion: 'Zainstalowano (wersja {version})',
      bloqueado: 'Zablokowane: brak oficjalnej sumy kontrolnej',
      preparando: 'Przygotowywanie…',
      descargando: 'Pobieranie i weryfikacja… {pct}%',
      cancelar: 'Anuluj pobieranie',
      confirmarTitulo: 'Pobierz {nombre}',
      confirmarTexto:
        'Z oficjalnego źródła zostanie pobrane {tam} i sprawdzone sumą kontrolną przed instalacją. To opcjonalne: nic więcej nie jest pobierane, a nic z tego, co zrobisz potem, nie opuszcza komputera.',
      confirmarSi: 'Pobierz',
      quitarTitulo: 'Usuń {nombre}',
      quitarTexto:
        'Zostanie usunięte z tego komputera. Możesz zainstalować je ponownie w dowolnej chwili.',
      quitarSi: 'Usuń',
      listo: 'Zainstalowano: {nombre}.',
      quitado: 'Usunięto: {nombre}.',
    },
    promptWsl: {
      titulo: 'W WSL (Linux wewnątrz Windows)',
      intro: p12Pl.wsl.intro,
      sinWsl:
        'WSL nie jest jeszcze gotowy na tym komputerze: najpierw przygotuj go narzędziem „WSL”.',
      sinDistros: 'W WSL nie zainstalowano jeszcze żadnej dystrybucji.',
      distro: 'Dystrybucja',
      programa: 'Program',
      usuario: 'Użytkownik Linuksa',
      porDefecto: 'domyślna',
      necesarios: 'Wymagane programy',
      hay: 'Jest',
      falta: 'Brak',
      faltan: (l: string) =>
        `W dystrybucji brakuje: ${l}. Zainstaluj je w terminalu WSL (poproszą o hasło do Linuksa) i wróć tutaj:`,
      instalado: (n: string) => `${n} jest zainstalowany dla tego użytkownika.`,
      noInstalado: (n: string) => `${n} nie jest zainstalowany dla tego użytkownika.`,
      comandoOficial: 'Oficjalne polecenie, które zostanie uruchomione w dystrybucji:',
      aplicar: 'Zastosuj w WSL',
      confirmarTitulo: (n: string, d: string) => `Zainstaluj ${n} w ${d}`,
      confirmarTexto:
        'Pokazany wyżej oficjalny instalator zostanie uruchomiony w dystrybucji bez uprawnień administratora. Pobiera program z GitHuba, a jeśli plik konfiguracji powłoki już istnieje, instalator sam zachowuje jego kopię przed utworzeniem nowego. Może to potrwać kilka minut.',
      confirmarSi: 'Tak, zainstaluj',
      instalando: 'Instalowanie… (może potrwać kilka minut)',
      instaladoOk: 'Zainstalowano. Możesz teraz wybrać motyw.',
      yaEstaba: 'Był już zainstalowany.',
      temas: 'Motyw',
      sinTemas: 'Motywy pojawią się po zainstalowaniu programu.',
      temaAyuda: 'Niektóre motywy (np. agnoster) wymagają czcionki Nerd Font w terminalu.',
      elegirTema: 'Wybierz motyw',
      temaEnUso: (n: string) => `Używany motyw: ${n}`,
      quitar: 'Usuń motyw',
      abrirTerminal: 'Otwórz nowy terminal w tej dystrybucji',
      sinUsuarios: 'W /home tej dystrybucji nie znaleziono użytkownika.',
    },
    fuenteTerm: {
      titulo: 'Użyj czcionki w swoich terminalach',
      ayuda:
        'Terminale same nie zmieniają czcionki. Tutaj ustawia się ją w Windows Terminal i VS Code, zmieniając jeden klucz ustawień; reszta pozostaje nietknięta.',
      fuente: 'Czcionka do użycia',
      sinFuentes: 'Najpierw zainstaluj Nerd Font z listy powyżej.',
      sinArchivo:
        'Nie znaleziono ustawień (program nie jest zainstalowany albo nigdy go nie otwarto).',
      noEditable:
        'Tego pliku nie można bezpiecznie edytować (zepsuty przecinek lub nawias?). Nic nie jest zapisywane: sprawdź go ręcznie.',
      actual: (f: string) => `Bieżąca czcionka: ${f}`,
      sinFuente: 'Brak ustawionej czcionki',
      usar: (n: string) => `Użyj w ${n}`,
      propias: (n: number) => `Profile z własną czcionką: ${n}. Te nie przejmą zmiany.`,
      yaUsa: 'Już używa tej czcionki.',
      notaVsCode: 'W VS Code nowa czcionka trafia na początek, a poprzednie zostają jako zapasowe.',
    },
    temasOmp: {
      titulo: 'Motyw',
      ayuda:
        'Wybierz oficjalny motyw Oh My Posh. Podgląd jest przybliżony: prawdziwe ikony rysuje Twoja czcionka Nerd Font.',
      buscar: 'Szukaj motywu',
      porOmision: 'Motyw domyślny',
      enUso: (n: string) => `Motyw używany w tym profilu: ${n}`,
      elegido: (n: string) => `Wybrany motyw: ${n}`,
      sinResultados: 'Żaden motyw nie pasuje.',
      faltan:
        'Oficjalne motywy nie zostały jeszcze pobrane (ok. 150 KB z tego samego oficjalnego wydania, z weryfikacją sumy kontrolnej).',
      descargar: 'Pobierz motywy',
      descargando: 'Pobieranie…',
      alterados:
        'Pobrane motywy zmieniły się po pobraniu, więc nie są używane. Pobierz je ponownie.',
      descargados: 'Motywy pobrane.',
      siguiente:
        'Po wybraniu motywu naciśnij „Podgląd profilu”, aby zobaczyć dokładnie, co zostanie zapisane.',
      lista: 'Dostępne motywy',
      aproximada: 'Widok przybliżony',
      sinPrograma: 'Aby wybrać motyw, najpierw zainstaluj Oh My Posh.',
    },
    archivoAjeno: {
      vistaPrevia: 'Podgląd zmiany',
      leyenda: 'Wiersze z − są usuwane, a z + dodawane; reszta pozostaje bez zmian.',
      sinCambios: 'Już tak jest: nie ma czego zmieniać.',
      escribir: 'Zapisz zmianę',
      deshacer: 'Cofnij',
      deshacerAviso: (c: string) =>
        `Cały plik wraca do ostatniej kopii (${c}): późniejsze zmiany też zostaną cofnięte, jak pokazuje podgląd.`,
      volverCopia: 'Wróć do kopii',
      hecho: 'Gotowe.',
      hechoCopia: (c: string) => `Gotowe. Kopia zapasowa: ${c}`,
      hechoDeshacer: 'Gotowe: plik wrócił do ostatniej kopii.',
      nuevaTerminal: 'Otwórz nowy terminal, aby zobaczyć zmianę: już otwarte jej nie przejmują.',
      abrirNueva: 'Otwórz nowy terminal',
      archivo: 'Plik',
      diffEtiqueta: 'Różnice w pliku',
    },
    descomprimir: {
      estados: {
        enlace: 'nie powstanie (link)',
        especial: 'nie powstanie (specjalny)',
        cifrada: 'z hasłem',
        metodo: 'nieobsługiwana metoda',
        ruta: 'niebezpieczna ścieżka',
        duplicada: 'powtórzona nazwa',
      },
      bloqueos: {
        ruta: 'Archiwum zawiera niebezpieczne ścieżki (bezwzględne, z „..”, sieciowe, zarezerwowane nazwy Windows lub strumienie „:”). Zostało zmanipulowane: nic nie zostanie rozpakowane.',
        duplicada:
          'Są powtórzone nazwy (bez rozróżniania wielkości liter): sposób na nadpisanie plików przy rozpakowywaniu. Nic nie zostanie rozpakowane.',
        cifrada: 'Zawiera pliki chronione hasłem, których to narzędzie nie otworzy.',
        metodo: 'Używa metody kompresji, której to narzędzie nie obsługuje.',
        entradas: 'Ma więcej wpisów niż skonfigurowany limit (Zaawansowane).',
        bytes: 'Po rozpakowaniu byłoby większe niż skonfigurowany limit (Zaawansowane).',
        proporcion:
          'Stosunek rozpakowany/skompresowany jest podejrzany: wygląda na bombę kompresji.',
      },
      ayuda:
        'Wybierz skompresowany plik (ZIP, 7z, RAR, tar.gz, tar.bz2 lub tar.xz) albo upuść go tutaj. Przed wypakowaniem widzisz całą zawartość wraz z rozmiarami. Nic nie jest zapisywane poza folderem docelowym i nic nie jest nadpisywane bez Twojego potwierdzenia.',
      zona: 'Upuść tutaj skompresowany plik',
      elegir: 'Wybierz plik…',
      cambiar: 'Zmień…',
      destino: 'Cel',
      destinoNueva: 'Nowy folder obok pliku: {nombre}',
      elegirCarpeta: 'Wybierz inny folder…',
      usarNueva: 'Użyj nowego folderu',
      contenido: 'Zawartość',
      resumen: 'Plików: {archivos}, folderów: {carpetas}',
      omitidos: 'Linki symboliczne lub pliki specjalne, które nie zostaną utworzone: {n}.',
      colNombre: 'Nazwa',
      colTam: 'Rozmiar',
      mas: 'I {n} kolejnych nie pokazano.',
      pisaTitulo: 'Zostanie nadpisanych plików: {n}',
      pisaTexto:
        'Te pliki już istnieją w folderze docelowym, a skompresowany plik zawiera inne o tych samych nazwach.',
      pisaConfirmar: 'Tak, nadpisz te pliki ({n})',
      avanzado: 'Zaawansowane: limity bezpieczeństwa',
      limitesAyuda:
        'Chronią przed „bombami” kompresji: małym plikiem, który po otwarciu zajmuje gigabajty. Zwiększ wartości tylko, jeśli ufasz plikowi.',
      limiteMb: 'Maksymalny rozmiar łączny (MB)',
      limiteEntradas: 'Maksymalna liczba wpisów',
      limiteProporcion: 'Maksymalny stosunek (rozpakowany / skompresowany)',
      extraer: 'Rozpakuj',
      extrayendo: 'Rozpakowywanie…',
      cancelar: 'Anuluj',
      progreso: '{hechos} z {total} plików · {bytes}',
      listo: 'Rozpakowano do {ruta}: plików {archivos} ({bytes}).',
      cancelado:
        'Anulowano. To, co już rozpakowano, zostało w {ruta} (plików {archivos}, {bytes}).',
      formatos:
        'Można otwierać ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 i tar.xz. ZIP odczytuje sama aplikacja; pozostałe — program „tar” dołączony do Windows (starsze wersje Windows 10 mogą nie odczytywać 7z ani RAR: wtedy zostaniesz o tym poinformowany).',
      contrasena:
        'Plików chronionych hasłem nie można tu otworzyć. Usuń hasło w programie, który je utworzył.',
    },
    registroPasos: {
      titulo: 'Co uruchomiono',
      ok: 'Powodzenie',
      fallo: 'Niepowodzenie',
      noEjecutado: 'Nie uruchomiono',
      desconocido: 'Nieznane',
    },
    promptTerminal: {
      intro:
        '„Prompt” to linia, w której wpisujesz polecenia. Z Oh My Posh, Oh My Zsh lub Oh My Bash wygląda ona z kolorami, ikonami i danymi z Gita. Wybierz swój system i postępuj zgodnie z krokami: polecenia są oficjalne, a Ty wklejasz je do swojego terminala. W Windows możesz to zrobić także w WolfCore Dev, z podglądem i potwierdzeniem.',
      sistema: 'Używany system',
      detectar: 'Wykryj mój system',
      detectarAyuda:
        'Automatycznie wybiera system operacyjny tego komputera, czyli ten, z którego Państwo teraz korzystają.',
      detectado: (n) => `Wykryty system: ${n}`,
      esteEquipo: 'Ten komputer',
      notaWsl:
        'Jeśli używa Pan/Pani WSL, proszę wybrać „Linux” i wykonać kroki wewnątrz swojej dystrybucji (na przykład Ubuntu).',
      shell: 'Używana powłoka',
      shellAyuda:
        'Nie wie Pan/Pani, której używa? Proszę uruchomić „echo $SHELL” w terminalu: odpowiedź kończy się na zsh lub bash.',
      hacerloAqui: 'Zrobić to w WolfCore Dev',
      hacerloMano: 'Krok po kroku za pomocą poleceń',
      requisitosTitulo: '1. Sprawdź wymagania',
      reqWin:
        'Potrzebny jest winget, który jest w aktualnych Windows 10 i 11. Aby sprawdzić, proszę uruchomić:',
      reqMac:
        'Potrzebne są Zsh i Git. W macOS są już w systemie (Git instaluje się z narzędziami wiersza poleceń Xcode). Sprawdź poleceniami:',
      reqZshLinux:
        'Potrzebne są Zsh, Git, curl i unzip. Zainstaluj je poleceniem dla swojej dystrybucji (apt: Debian i Ubuntu; dnf: Fedora):',
      reqBash:
        'Potrzebne są Bash 4 lub nowszy, Git, curl i unzip. Sprawdź wersję, a czego brakuje, zainstaluj poleceniem dla swojej dystrybucji (apt: Debian i Ubuntu; dnf: Fedora):',
      instalarTitulo: '2. Zainstaluj',
      instWin: 'Zainstaluj Oh My Posh za pomocą winget, oficjalnego instalatora Windows:',
      instZsh:
        'Uruchom oficjalny instalator Oh My Zsh. Pobiera i uruchamia skrypt projektu oraz zachowuje kopię bieżącego pliku .zshrc. Jeśli chcesz go wcześniej przejrzeć, przeczytaj go na oficjalnej stronie.',
      instBash:
        'Uruchom oficjalny instalator Oh My Bash. Pobiera i uruchamia skrypt projektu oraz zachowuje kopię bieżącego pliku .bashrc. Jeśli chcesz go wcześniej przejrzeć, przeczytaj go na oficjalnej stronie.',
      fuenteTitulo: '3. Zainstaluj czcionkę Nerd Font',
      fuenteTexto:
        'Ikony w prompcie wymagają czcionki Nerd Font, na przykład Meslo. Bez niej zobaczysz kwadraciki zamiast ikon. Po instalacji wybierz ją w ustawieniach terminala.',
      fuenteWin: 'W Windows, gdy Oh My Posh jest już zainstalowany (bez uprawnień administratora):',
      fuenteMac: 'W macOS, przez Homebrew:',
      fuenteLinux:
        'W Linuksie pobierz Meslo z projektu Nerd Fonts, zainstaluj tylko dla swojego użytkownika i odśwież pamięć podręczną czcionek:',
      activarTitulo: '4. Włącz i wybierz motyw',
      actWin:
        'Otwórz swój profil PowerShell, dodaj na końcu tę linię, zapisz i otwórz nowy terminal:',
      actZsh:
        'Otwórz „~/.zshrc”, zmień linię ZSH_THEME na wybrany motyw (motywy są na oficjalnej stronie) i otwórz nowy terminal:',
      actBash:
        'Otwórz „~/.bashrc”, zmień linię OSH_THEME na wybrany motyw (motywy są na oficjalnej stronie) i otwórz nowy terminal:',
      volverTitulo: '5. Jak cofnąć zmiany',
      volWin:
        'Usuń linię oh-my-posh z profilu (lub użyj „Usuń blok” w panelu powyżej) i, jeśli chcesz, odinstaluj program:',
      volZsh:
        'To polecenie usuwa Oh My Zsh i przywraca poprzedni plik .zshrc. Potem otwórz nowy terminal:',
      volBash:
        'To polecenie usuwa Oh My Bash i przywraca poprzedni plik .bashrc. Potem otwórz nowy terminal:',
      volShell: 'Jeśli instalator zmienił Twoją powłokę na Zsh, a chcesz wrócić do Bash:',
      oficial: 'Oficjalne strony',
      aviso:
        'Polecenia z przewodnika uruchamiają się w Twoim terminalu, nie w WolfCore Dev: przeczytaj je przed wklejeniem, bo niektóre pobierają i uruchamiają skrypt z oficjalnego projektu. Przyciski WolfCore Dev (tylko Windows) zawsze zapisują z podglądem i Twoim potwierdzeniem.',
      pasoFuente: '1. Czcionka (Nerd Font)',
      pasoTema: '2. Motyw Oh My Posh',
      pasoApariencia: '3. Wygląd Windows Terminal',
    },
    contrasenas: {
      pestanaGenerar: 'Generuj',
    },
    fuentesNerd: {
      titulo: 'Wybierz Nerd Font',
      ayuda:
        'Jest pobierana z oficjalnego wydania Nerd Fonts, jej odcisk SHA-256 jest sprawdzany i instaluje się tylko dla Twojego użytkownika (bez administratora). Potem wybierz ją w ustawieniach terminala lub edytora.',
      vistaPrevia: 'Podgląd',
      sinVistaPrevia:
        'Prawdziwy podgląd pojawia się po instalacji; do tego czasu używana jest systemowa czcionka o stałej szerokości.',
      instalada: 'Zainstalowana',
      delSistema: 'Zainstalowana w systemie',
      noInstalada: 'Niezainstalowana',
      instalar: 'Zainstaluj',
      instalando: 'Pobieranie i instalowanie…',
      quitar: 'Usuń',
      quitarTitulo: (nombre: string) => `Usunąć ${nombre}?`,
      quitarTexto:
        'Usuwana jest tylko kopia Twojego użytkownika (wartość w rejestrze i Twój folder czcionek). Nic w systemie nie jest ruszane. Jeśli terminal jej używa, zmiana będzie widoczna po jego ponownym uruchomieniu.',
      instaladaOk: (nombre: string) =>
        `Zainstalowano ${nombre}. Wybierz ją w ustawieniach terminala.`,
      quitadaOk: (nombre: string) => `Usunięto ${nombre}.`,
      soloUsuario: 'Czcionek zainstalowanych w systemie nie można stąd usunąć.',
      buscar: 'Szukaj czcionki…',
      filtro: 'Które czcionki pokazać',
      todas: (n) => `Wszystkie (${n})`,
      soloInstaladas: 'Zainstalowane',
      sinResultados: 'Żadna czcionka nie pasuje do wyszukiwania.',
      peso: 'Każda czcionka pokazuje rozmiar pobierania.',
      quitarVariantes:
        'W przypadku tej czcionki usuwane są też jej warianty Mono i Propo zainstalowane dla Twojego użytkownika.',
    },
    wsl: {
      comprobando: 'Sprawdzanie…',
      noSePudoComprobar: 'Nie udało się sprawdzić',
      rebHora: 'Przewidywana godzina ponownego uruchomienia:',
      dlgComando: 'Polecenie, które zostanie uruchomione:',
      comprobar: 'Sprawdź ponownie',
      rebTitulo: 'Potrzebne jest ponowne uruchomienie',
      rebTexto:
        'System Windows musi zostać uruchomiony ponownie, aby dokończyć włączanie WSL. Proszę najpierw zapisać pracę. WolfCore Dev niczego nie uruchamia ponownie samodzielnie.',
      rebMasTarde: 'Uruchom ponownie później',
      rebAhora: 'Uruchom ponownie teraz…',
      rebRecordatorio:
        'W porządku: proszę uruchomić ponownie, kiedy to będzie możliwe. Do tego czasu WSL nie zadziała.',
      rebDlgTitulo: 'Ponowne uruchomienie komputera',
      rebDlgTexto:
        'Komputer zostanie uruchomiony ponownie za 60 sekund, a system Windows zamknie aplikacje bez zapisywania zmian. Proszę teraz zapisać i zamknąć pracę. W międzyczasie można to anulować stąd.',
      rebDlgBoton: 'Uruchom ponownie za 60 sekund',
      rebProgramado: 'Zaplanowano ponowne uruchomienie za 60 sekund.',
      rebCancelar: 'Anuluj ponowne uruchomienie',
      rebCancelado: 'Anulowano ponowne uruchomienie.',
      listoTitulo: 'WSL gotowy',
      listoTexto: 'WSL jest zainstalowany i działa. Można otworzyć terminal wewnątrz dystrybucji.',
      listoSinDistro:
        'WSL działa, ale nie ma żadnej dystrybucji. Proszę wybrać jedną w kroku 2 i nacisnąć „Zainstaluj WSL…”.',
      listoPrimera:
        'Jeśli dopiero co zainstalowano dystrybucję i nie ma jej na liście, proszę otworzyć ją raz z menu Start (na przykład „Ubuntu”), aby dokończyć konfigurację, podając nazwę użytkownika i hasło.',
      paso2Intro:
        'Proszę wybrać, co zainstalować. Dopiero po Państwa potwierdzeniu WolfCore Dev uruchomi „wsl.exe --install” z uprawnieniami administratora. Funkcje można też włączyć samodzielnie w systemie Windows.',
      queInstalar: 'Co zainstalować',
      soloMotor: 'Tylko WSL, bez dystrybucji (wybiorę później)',
      abrirCaracteristicas: 'Otwórz Funkcje systemu Windows',
      instalar: 'Zainstaluj WSL…',
      dlgTitulo: 'Instalacja WSL',
      dlgInstalara: 'Zostanie zainstalowane:',
      dlgEfecto:
        'Zostaną włączone funkcje systemu Windows potrzebne dla WSL i pobrane wybrane elementy. Może to potrwać kilka minut i wymaga połączenia z internetem.',
      dlgUac:
        'System Windows poprosi o uprawnienia administratora (UAC). Z nimi uruchamiany jest tylko wsl.exe z folderu System32 systemu Windows z argumentem „--install”.',
      dlgReinicio:
        'Po zakończeniu prawdopodobnie trzeba będzie uruchomić komputer ponownie. WolfCore Dev nigdy nie robi tego samodzielnie: to Państwo decydują kiedy.',
      dlgEntiendo:
        'Rozumiem, że zostaną poproszone uprawnienia administratora i że może być potrzebne ponowne uruchomienie',
      dlgBoton: 'Zainstaluj z uprawnieniami administratora',
      resInstalado:
        'Instalacja zakończona. Jeśli system Windows tego wymaga, proszę uruchomić komputer ponownie, aby dokończyć WSL.',
      resCancelado: 'Monit o uprawnienia administratora anulowano: nic nie zostało zainstalowane.',
      resTiempo:
        'Upłynął czas oczekiwania. Nie wiadomo, jak daleko to zaszło; proszę nacisnąć „Sprawdź ponownie”.',
      resFallo: 'Instalacja nie zakończyła się prawidłowo. Proszę sprawdzić poniższy dziennik.',
      etapaNoInstalado: 'WSL nie jest jeszcze zainstalowany',
      etapaVirtualizacionApagada: 'Trzeba jeszcze włączyć wirtualizację',
      etapaReinicioPendiente: 'Trzeba jeszcze uruchomić komputer ponownie',
      etapaSinDistribucion: 'WSL jest zainstalowany, ale bez żadnej dystrybucji',
      etapaListo: 'WSL gotowy',
      paso1: '1. Sprawdzenie wymagań',
      paso2: '2. Instalacja WSL',
      paso3: '3. Ponowne uruchomienie komputera',
      paso4: '4. Korzystanie z WSL',
      reqArchivo: 'Program wsl.exe',
      reqMotor: 'Silnik WSL',
      reqMaquinaVirtual: 'Platforma maszyny wirtualnej',
      reqSubsistema: 'Podsystem Windows dla systemu Linux',
      reqVirtualizacion: 'Wirtualizacja w oprogramowaniu układowym (BIOS/UEFI)',
      reqReinicio: 'Oczekujące ponowne uruchomienie systemu Windows',
      valEncontrado: 'Znaleziono',
      valNoEncontrado: 'Nie znaleziono',
      valResponde: 'Odpowiada',
      valNoResponde: 'Nie odpowiada',
      valActivada: 'Włączona',
      valDesactivada: 'Wyłączona',
      valSi: 'Tak',
      valNo: 'Nie',
      valDesconocido: 'Nieznane',
      reqNota:
        'To, co wyświetla się jako „Nieznane”, nie mogło zostać odczytane bez uprawnień administratora; nie oznacza to problemu.',
      virtApagada:
        'Wirtualizacja jest wyłączona w oprogramowaniu układowym (BIOS/UEFI) i WSL w takim stanie nie zadziała. Nie da się tego zmienić z poziomu systemu Windows: proszę uruchomić komputer ponownie, wejść do ustawień oprogramowania układowego (zwykle klawiszem Del, F2 lub F10 przy starcie) i włączyć „Intel Virtualization Technology” lub „SVM Mode” (AMD).',
      intro:
        'WSL pozwala korzystać z systemu Linux wewnątrz systemu Windows. Ten przewodnik prowadzi krok po kroku i niczego nie zmienia na komputerze bez Państwa potwierdzenia.',
      noDisponible: 'WSL nie jest dostępny na tym komputerze.',
      sinDistribuciones: 'W WSL nie zainstalowano żadnej dystrybucji.',
      distribucion: 'Dystrybucja',
      estado: 'Stan',
      version: 'Wersja',
      porDefecto: 'Domyślna',
      interna: 'Wewnętrzna dla Docker Desktop: nie jest otwierana',
      abrirTerminal: 'Otwórz terminal',
      puertos:
        'WSL sam publikuje porty dystrybucji na 127.0.0.1; WolfCore Dev nie otwiera ani nie przekierowuje portów.',
      abierta: 'Terminal otwarty.',
      windowsTitulo: 'Opcje systemu Windows',
      windowsTexto:
        'Zawsze pod ręką, niezależnie od stanu WSL: otwórz okno Funkcje systemu Windows lub zainstaluj WSL przez PowerShell jako administrator (Windows poprosi o zgodę; najpierw potwierdzasz tutaj).',
      instalarPs: 'Zainstaluj WSL przez PowerShell (administrator)…',
      comandoPs:
        'Równoważne polecenie do samodzielnego uruchomienia w PowerShell jako administrator:',
      caracteristicasNo:
        'Nie udało się otworzyć Funkcji systemu Windows. Otwórz je samodzielnie: kliknij Start, wpisz „funkcje systemu Windows” i wybierz „Włącz lub wyłącz funkcje systemu Windows”.',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Utwórz punkt przywracania',
      puntoDlgTexto:
        'System Windows poprosi o uprawnienia administratora (UAC), aby utworzyć punkt przywracania za pomocą Checkpoint-Computer. Nic innego się nie zmienia; jeśli Ochrona systemu jest wyłączona, punkt nie zostanie utworzony.',
      puntoDlgBoton: 'Utwórz z uprawnieniami administratora',
      dlgTitulo: 'Przejście z Windows Home na Pro',
      dlgPasos:
        'Przy jednym monicie o uprawnienia administratora (UAC) zostanie uruchomione, w tej kolejności:',
      dlgClave:
        'Klucz to publiczny klucz ogólny firmy Microsoft do aktualizacji wersji; nie jest licencją i nie aktywuje systemu Windows.',
      dlgReinicio:
        'Zmiana kończy się ponownym uruchomieniem wykonywanym przez sam system Windows (changepk.exe), a nie przez WolfCore Dev, i może nastąpić tuż po jej zakończeniu. Proszę zapisać pracę PRZED potwierdzeniem.',
      dlgEntiendo: 'Rozumiem, że system Windows pozostanie nieaktywowany do czasu zakupu licencji',
      dlgBoton: 'Przejdź na Pro z uprawnieniami administratora',
      resHecho:
        'Kroki zostały wykonane. System Windows uruchomi komputer ponownie lub poprosi o to, aby dokończyć: proszę zapisać pracę.',
      resCancelado: 'Monit o uprawnienia administratora anulowano: niczego nie zmieniono.',
      resTiempo:
        'Upłynął czas oczekiwania. Nie wiadomo, jak daleko zaszła zmiana; proszę sprawdzić wersję.',
      resFallo: 'Zmiana nie zakończyła się prawidłowo. Proszę sprawdzić poniższy dziennik.',
      aviso:
        'Zmienia to wersję na Pro przy użyciu publicznego klucza ogólnego firmy Microsoft do aktualizacji wersji (to nie jest licencja). System Windows pozostanie w wersji Pro BEZ AKTYWACJI, dopóki nie kupią i nie wprowadzą Państwo oryginalnej licencji Windows Pro.',
      antesTitulo: 'Zanim zaczniemy',
      antesTexto:
        'Proszę zapisać i zamknąć pracę: podczas zmiany system Windows uruchamia się ponownie. Zalecamy wcześniej utworzyć punkt przywracania.',
      puntoBoton: 'Utwórz punkt przywracania',
      puntoAyuda:
        'Wymaga uprawnień administratora. Działa tylko wtedy, gdy włączona jest Ochrona systemu dla dysku z systemem Windows.',
      puntoCreado: 'Utworzono punkt przywracania.',
      puntoApagada:
        'Nie udało się utworzyć: Ochrona systemu wydaje się wyłączona. Można ją włączyć w „Ochronie systemu” albo kontynuować bez punktu przywracania na własną odpowiedzialność.',
      puntoCancelado:
        'Monit o uprawnienia administratora anulowano: punkt przywracania nie został utworzony.',
      puntoTiempo:
        'Upłynął czas oczekiwania: nie wiadomo, czy punkt został utworzony. Proszę sprawdzić w „Ochronie systemu”.',
      puntoFallo: 'Nie udało się utworzyć punktu przywracania.',
      cambiar: 'Przejdź na Windows Pro…',
      releer: 'Sprawdź wersję ponownie',
      intro:
        'Pokazuje wersję systemu Windows na tym komputerze i, jeśli jest to Home, prowadzi przez przejście na Pro. Odczyt wersji nie wymaga uprawnień administratora.',
      edicion: 'Edycja',
      home: 'Windows Home',
      pro: 'Pro lub wyższa',
      otra: 'Inna edycja',
      noLeida: 'Nie udało się odczytać edycji systemu Windows.',
      guiaHome:
        'Ten komputer ma system Windows Home. Można stąd przejść na Pro, ale najpierw proszę przeczytać, co to oznacza.',
      pasos:
        'Po zakończeniu i ponownym uruchomieniu komputera system Windows będzie w wersji Pro bez aktywacji. Aby go aktywować, proszę kupić i wprowadzić oryginalną licencję Windows Pro w Ustawieniach › Aktywacja.',
      abrir: 'Kup lub wprowadź licencję (Aktywacja)',
      noAbrio: 'Nie udało się otworzyć. Proszę otworzyć Ustawienia › System › Aktywacja.',
      yaPro: 'Ten komputer ma już edycję Pro lub wyższą.',
      sinClaves:
        'WolfCore Dev nie zawiera aktywatorów ani narzędzi stron trzecich i nigdy nie prosi o klucze produktu ani ich nie zapisuje. Używa wyłącznie publicznego klucza ogólnego firmy Microsoft do zmiany wersji, który nie jest licencją.',
      version: 'Wersja',
      compilacion: (c: string) => `kompilacja ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: przejście na Pro często się nie udaje',
      soloIdiomaTexto:
        'Ta edycja (Home Single Language) jest fabrycznie zainstalowana w wielu laptopach. Przy użyciu ogólnego klucza Windows Pro system Windows zwykle odrzuca zmianę z błędem, ponieważ ta edycja nie obsługuje uaktualnienia za pomocą ogólnego klucza. Opcje, z których żadna nie jest obowiązkowa:',
      soloIdiomaOpciones: [
        'Spróbować mimo to: w razie niepowodzenia nic się nie uszkodzi, a w niektórych wersjach to działa.',
        'Kupić licencję Windows Pro i wprowadzić ją w Ustawienia › Aktywacja: Windows wykona uaktualnienie z użyciem tej licencji.',
        'Pozostać przy Home, jeśli nie potrzebuje Pan/Pani funkcji Pro: WSL 2 i Docker Desktop działają w Home.',
      ],
      proteccionTitulo: 'Ochrona systemu',
      proteccionQue:
        'Ochrona systemu to funkcja systemu Windows, która zapisuje kopie stanu systemu (punkty przywracania). Jeśli zmiana edycji się nie powiedzie, ta kopia pozwala wrócić do poprzedniego stanu.',
      proteccionPorque:
        'Warto włączyć ją przed zmianą edycji: bez niej nie można utworzyć punktu przywracania, a w razie problemów nie będzie kopii, do której można wrócić.',
      proteccionEstado: 'Stan',
      proteccionActiva: 'Włączona',
      proteccionApagada: 'Wyłączona',
      proteccionDesconocida: 'Nie udało się sprawdzić',
      proteccionReleer: 'Sprawdź ponownie',
      proteccionDirectiva:
        'Zasady na tym komputerze (organizacji lub administratora) mają ją wyłączoną: nie można jej włączyć z poziomu okna systemu Windows.',
      proteccionPasosTitulo: 'Jak ją włączyć',
      proteccionPasos: [
        'Naciśnij Win + R, wpisz SystemPropertiesProtection i naciśnij Enter (lub użyj przycisku poniżej).',
        'W obszarze „Ustawienia ochrony” wybierz dysk C: (System).',
        'Kliknij „Konfiguruj…”.',
        'Zaznacz „Włącz ochronę systemu”.',
        'W obszarze „Maksymalne użycie” pozostaw od 5% do 10% dysku.',
        'Kliknij „OK” i zamknij okno. Następnie kliknij „Sprawdź ponownie”.',
      ],
      proteccionAbrir: 'Otwórz Ochronę systemu',
      proteccionNoAbrio:
        'Nie udało się otworzyć. Naciśnij Win + R, wpisz SystemPropertiesProtection i naciśnij Enter.',
      puntoTitulo: 'Punkt przywracania',
      puntoNecesitaProteccion:
        'Najpierw włącz Ochronę systemu (powyżej): gdy jest wyłączona, nie można utworzyć punktu i nie jest wyświetlane żadne żądanie uprawnień.',
      puntoReciente:
        'Niedawny punkt przywracania już istnieje; system Windows tworzy tylko jeden na 24 godziny. Ten punkt pozwala wrócić do poprzedniego stanu, można kontynuować.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Uwaga: obecne zasady są ostrzejsze niż fabryczne (AllSigned lub ustawione jawnie). Zmiana na RemoteSigned OBNIŻA bezpieczeństwo Pana/Pani użytkownika: skrypty lokalne nie będą już wymagać podpisu.',
      politica: 'Zasady wykonywania programu PowerShell',
      politicaBloquea: (politica: string) =>
        `PowerShell nie pozwala uruchomić Pana/Pani profilu (obecne zasady: ${politica}), dlatego Oh My Posh się nie pojawia.`,
      politicaDirectiva:
        'Te zasady ustawia polityka Pana/Pani organizacji: WolfCore Dev nie może ich zmienić.',
      politicaCorregir: 'Zezwól na mój profil (RemoteSigned, tylko mój użytkownik)',
      politicaExplica:
        'Zasady zostaną zmienione na RemoteSigned tylko dla Pana/Pani użytkownika (bez administratora): własne skrypty, takie jak profil, będą mogły się uruchamiać, a skrypty pobrane z internetu nadal będą wymagać podpisu. Nic na komputerze ani u innych użytkowników nie zostanie zmienione.',
      politicaSi: 'Tak, zmień dla mojego użytkownika',
      politicaHecha:
        'Gotowe: PowerShell może już uruchomić Pana/Pani profil. Proszę otworzyć nowy terminal, aby to sprawdzić.',
      politicaSigue:
        'Zasady nadal blokują profil: może je ustawiać inna reguła komputera. Proszę spróbować w nowym terminalu.',
      fuenteInstalar: 'Zainstaluj czcionkę Meslo',
      fuenteInstalando: 'Instalowanie czcionki…',
      fuenteInstalada:
        'Czcionka zainstalowana. Proszę wybrać „MesloLGM Nerd Font” w ustawieniach terminala i otworzyć nowy terminal.',
      fuenteAviso:
        'Przycisk pobiera czcionkę Meslo (Nerd Font) z GitHuba, z oficjalnego projektu Nerd Fonts, za pomocą samego Oh My Posh i instaluje ją tylko dla Pana/Pani użytkownika, bez administratora. Wymaga internetu.',
      fuenteSitio: 'Otwórz nerdfonts.com',
      abrirTerminal: 'Otwórz terminal',
      intro:
        'Oh My Posh pokazuje w PowerShellu kolorowy monit z informacjami o Git. WolfCore Dev pobiera go z oficjalnego wydania (ze zweryfikowanym skrótem) i zapisuje w Pana/Pani profilu tylko jeden oznaczony blok, z podglądem i kopią zapasową.',
      programa: 'Program',
      instalado: (version: string) => `Zainstalowano (wersja ${version})`,
      noInstalado: 'Nie zainstalowano',
      alterado:
        'Plik zmienił się po instalacji, więc nie będzie używany. Proszę zainstalować go ponownie.',
      instalar: 'Zainstaluj Oh My Posh',
      instalando: 'Instalowanie…',
      perfil: 'Profil PowerShell',
      perfilNoInstalado: 'niezainstalowany',
      vistaPrevia: 'Podgląd profilu',
      sinCambios: 'Bez zmian: profil jest już taki.',
      poner: 'Zapisz w profilu',
      quitar: 'Usuń blok',
      aplicado: 'Profil zaktualizowany. Proszę otworzyć nowy terminal, aby go zobaczyć.',
      copia: (ruta: string) => `Kopia poprzedniego profilu: ${ruta}`,
      fuente: 'Czcionka Nerd Font',
      fuenteDetectada: 'Na tym komputerze jest zainstalowana czcionka Nerd Font.',
      fuenteNo: 'Nie wykryto czcionki Nerd Font: bez niej ikony Oh My Posh wyglądają jak kwadraty.',
      fuenteGuia:
        'Jeśli woli Pan/Pani zrobić to ręcznie, proszę uruchomić to polecenie w PowerShell (bez administratora) lub pobrać czcionkę z nerdfonts.com. Następnie wybrać ją w ustawieniach terminala.',
      nota: 'WolfCore Dev nigdy nie uruchamia Pana/Pani profilu: zapisuje tylko blok między znacznikami WolfCore Dev, a reszta zostaje bez zmian.',
      hayBloque: 'Ten profil ma już blok WolfCore Dev.',
    },
    conversor: {
      motorAyudaResumen: 'Co WolfCore Dev konwertuje sam, a co dodaje LibreOffice',
      necesitaMotor: 'Wymaga LibreOffice',
      aproximada: 'Układ może się zmienić',
      variasPaginas: 'Wielostronicowy PDF jest zapisywany jako .zip z jednym obrazem na stronę.',
      avisoMotor:
        'Ta konwersja wymaga LibreOffice. Pobierz go poniżej (opcjonalny silnik) albo wybierz inną konwersję.',
      cancelar: 'Anuluj konwersję',
      pdfTitulo: 'Narzędzia PDF',
      pdfAyuda:
        'Wszystko dzieje się na tym komputerze i zawsze powstaje nowy plik: oryginały nie są ruszane.',
      unir: 'Połącz PDF',
      unirAyuda: 'Łączy kilka plików PDF w jeden, w kolejności listy.',
      dividir: 'Podziel PDF',
      dividirAyuda: 'Dzieli PDF według stron lub zakresów; kilka części trafia do pliku .zip.',
      comprimir: 'Kompresuj PDF',
      comprimirAyuda: 'Zapisuje ponownie, ale lżej; jeśli nie będzie mniejszy, nic nie powstaje.',
      rotar: 'Obróć PDF',
      rotarAyuda: 'Obraca wszystkie strony albo tylko wskazane.',
      agregarPdf: 'Dodaj PDF',
      subir: 'W górę',
      bajar: 'W dół',
      paginas: 'Strony (opcjonalnie)',
      paginasAyuda:
        'Na przykład 1-3, 5. Puste: wszystkie strony (przy dzieleniu po jednej części na stronę).',
      grados: 'Obrót',
      unirBoton: 'Połącz i zapisz…',
      dividirBoton: 'Podziel i zapisz…',
      rotarBoton: 'Obróć i zapisz…',
      motorTitulo: 'Silnik LibreOffice (opcjonalnie)',
      motorSistema: 'Używany jest LibreOffice zainstalowany na tym komputerze.',
      motorPropio: (v: string) => `Używany jest LibreOffice pobrany przez WolfCore Dev (${v}).`,
      motorNinguno:
        'Brak silnika LibreOffice: dostępne są tylko konwersje, które WolfCore Dev wykonuje sam.',
      motorAyuda:
        'Bez silnika WolfCore Dev konwertuje sam: Word na HTML, Markdown i tekst; Excel i CSV nawzajem; Markdown i HTML na PDF; PDF na tekst, JPG i PNG; oraz obrazy między sobą. LibreOffice dodaje: Word na PDF i ODT, Excel na PDF, ODS i HTML, PowerPoint na PDF, ODS na Excel, PDF i CSV oraz PDF na Word (układ może się zmienić).',
      motorOficial:
        'Pobierany jest oficjalny MSI The Document Foundation, sprawdzany jest jego odcisk SHA-256 i rozpakowywany bez instalacji (bez administratora).',
      motorDescargar: (mb: number) => `Pobierz LibreOffice (${mb} MB)`,
      motorDescargando: 'Pobieranie i przygotowanie… może potrwać kilka minut.',
      motorQuitar: 'Usuń pobrany silnik',
      motorListo: 'LibreOffice jest gotowy do konwersji.',
      motorQuitado: 'Silnik usunięty.',
      cuadriculaGrados90: '90° w prawo',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° w lewo',
      avisoLibreOfficeResumen: 'Ta konwersja używa zainstalowanego już programu LibreOffice',
    },
    bom: {
      explicacionResumen: 'Pokazuje, które pliki mają BOM, i zachowuje kopię przed czyszczeniem',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `„${nombre}” nie jest prawidłową nazwą ani adresem IP: użyj liter bez akcentów, cyfr i myślników (bez spacji i symboli).`,
      comodinInvalido: (nombre: string): string =>
        `„${nombre}” nie jest prawidłowym symbolem wieloznacznym: użyj *. na początku i domeny złożonej z co najmniej dwóch części (na przykład *.mojastrona.test).`,
      ipInvalida: (nombre: string): string =>
        `„${nombre}” nie jest prawidłowym adresem IP: każda liczba mieści się w zakresie 0–255.`,
      demasiadoLargo: (nombre: string): string =>
        `„${nombre}” jest za długie: najwyżej 253 znaki łącznie i 63 w każdej części między kropkami.`,
      sinCa:
        'Brakuje urzędu certyfikacji (CA) WolfCore Dev: zainstaluj go, aby wystawiać certyfikaty.',
      instalarCa: 'Zainstaluj CA',
      explicacionResumen: 'Podpisuje certyfikat lokalnym urzędem certyfikacji WolfCore Dev',
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'Ten folder może zmodyfikować program bez uprawnień administratora; dodanie go do systemowego PATH jest ryzykowne.',
        abrirRespaldo: 'Otwórz kopię jako propozycję',
        respaldoAjeno:
          'Ta kopia pochodzi z poprzedniej sesji, więc nie zastosuje się jej jednym kliknięciem. Otwórz ją jako propozycję i zapisz zwykłą drogą (podgląd, „Tak” i zgoda administratora).',
        rutaRealDe: 'Rzeczywista ścieżka: {ruta}',
        deshacerVista: 'To zostanie zapisane po potwierdzeniu:',
        razones: {
          vacia: 'pusta',
          punto_y_coma: 'zawiera „;”',
          comillas: 'zawiera cudzysłowy',
          control: 'zawiera znaki sterujące',
          caracteres: 'zawiera niedozwolone znaki (< > | ? *)',
          porcentaje: 'niesparowany „%”',
          larga: 'jest za długa',
        },
        ayuda:
          'Każdy wiersz to folder z PATH. „Wartość” to zapisana treść (z %ZMIENNYMI%), a „Ścieżka rzeczywista” to wynik po rozwinięciu. Zmiany nie są zapisywane do czasu kliknięcia „Zapisz”.',
        ambitoUsuario: 'Użytkownika',
        ambitoSistema: 'Systemowy',
        sistemaAviso:
          'Systemowy PATH dotyczy wszystkich użytkowników tego komputera. Tutaj jest tylko do odczytu: aby go zmienić, kliknij „Edytuj”, a przy zapisie potwierdź „Tak” i zaakceptuj zgodę administratora systemu Windows.',
        editarSistema: 'Edytuj',
        colValor: 'Wartość',
        colReal: 'Ścieżka rzeczywista',
        colEstado: 'Stan',
        noExiste: 'Nie istnieje',
        repetida: 'Powtórzona',
        sinVariable: 'Niezdefiniowana zmienna',
        red: 'Ścieżka sieciowa (niesprawdzana)',
        subir: 'W górę',
        bajar: 'W dół',
        editar: 'Edytuj',
        borrar: 'Usuń',
        aceptar: 'OK',
        anadirCarpeta: 'Dodaj folder…',
        anadirEscrita: 'Albo wpisz ścieżkę lub %ZMIENNA%\\folder',
        anadir: 'Dodaj',
        quitarInexistentes: 'Usuń nieistniejące ({n})',
        quitarRepetidas: 'Usuń powtórzone ({n})',
        recargar: 'Wczytaj ponownie',
        abrirVariables: 'Otwórz zmienne środowiskowe',
        resultado: 'Wynik',
        longitud: '{n} z {max} znaków',
        longitudAviso: 'Ponad {n} znaków: niektóre starsze programy go obcinają.',
        excede: 'Przekracza maksimum {n} znaków: nie można zapisać. Usuń wpisy.',
        cambios: 'Zmiany',
        agregada: 'Dodano',
        quitada: 'Usunięto',
        movida: 'Przeniesiono',
        sinCambios: 'Brak niezapisanych zmian.',
        invalida: 'Nieprawidłowy wpis: {razon}',
        guardar: 'Zapisz',
        cancelar: 'Anuluj',
        deshacer: 'Cofnij ostatni zapis',
        respaldoFecha: 'Ostatnia kopia: {fecha}',
        guardado: 'Zapisano. Utworzono datowaną kopię poprzedniej wartości.',
        terminales: 'Już otwarte terminale nie widzą zmiany: otwórz nowy terminal.',
        sistemaTitulo: 'Zmienić systemowy PATH?',
        sistemaTexto:
          'Dotyczy wszystkich użytkowników tego komputera. System Windows poprosi o zgodę administratora. Najpierw zapisywana jest datowana kopia bieżącej wartości i możesz to cofnąć stąd.',
        sistemaSi: 'Tak, zmień systemowy PATH',
        deshacerTitulo: 'Cofnąć ostatni zapis?',
        deshacerTexto:
          'Zostanie przywrócona wartość z kopii z {fecha}. Bieżąca wartość też jest zapisywana, więc można cofnąć ponownie.',
        deshacerSi: 'Tak, cofnij',
        vacio: 'PATH jest pusty.',
      },
      discos: {
        repuestoValor: '{n} % (próg alarmu producenta: {u} %)',
        ficha: {
          estimadoWolf: 'Szacunek WolfCore',
          estados: {
            ok: 'Prawidłowo',
            atencion: 'Uwaga',
            critico: 'Krytyczne',
            sinDato: 'Brak danych',
          },
          recomendacion: {
            excelente: 'Nie trzeba nic robić. Proszę dalej tworzyć zwykłe kopie zapasowe.',
            buena:
              'Proszę dalej tworzyć kopie ważnych danych i od czasu do czasu zajrzeć na ten ekran.',
            regular: 'Proszę wkrótce wykonać kopię zapasową i częściej sprawdzać ten dysk.',
            mala: 'Proszę natychmiast wykonać kopię wszystkiego, co ważne, i zaplanować wymianę.',
            noDisponible:
              'Bez danych nie można niczego konkretnego zalecić; proszę tworzyć kopie zapasowe jak zwykle.',
          },
          explicacion: {
            excelente:
              'Dysk jest w bardzo dobrym stanie: Windows nie widzi problemów i nie ma oznak zużycia.',
            buena:
              'Dysk działa dobrze. Występuje normalne zużycie wynikające z użytkowania, ale nic niepokojącego.',
            regular:
              'Dysk zgłasza ostrzeżenia (zużycie, temperatura lub błędy). Nadal działa, ale warto go obserwować.',
            mala: 'Dysk wykazuje poważne oznaki awarii. Może przestać działać w każdej chwili.',
            noDisponible:
              'Windows nie udostępnił wystarczających danych do oceny tego dysku. Można spróbować odczytu z uprawnieniami administratora.',
          },
          niveles: {
            excelente: 'Doskonała',
            buena: 'Dobra',
            regular: 'Średnia',
            mala: 'Zła',
            noDisponible: 'Niedostępne',
          },
          salud: 'Kondycja',
          rendimiento: 'Wydajność',
          estimado: 'Szacunek',
          tiempoEncendido: 'Czas pracy (dni)',
          escrito: 'Łączna ilość zapisanych danych',
          escritoMotivo:
            'Windows nie udostępnia tej wartości bez pełnego programu do odczytu S.M.A.R.T. To narzędzie niczego nie instaluje i nie prosi o dodatkowe uprawnienia, aby ją uzyskać.',
          vidaRestante: 'Szacowana pozostała żywotność (lata)',
          vidaAgotada: 'Wyczerpana',
          vidaSinBase:
            'Na razie nie można oszacować: zmierzone zużycie wynosi 0 % lub brakuje danych.',
          vidaHdd: 'Nie dotyczy: dysk twardy nie raportuje zużycia.',
          vidaUsada: 'Zużyta żywotność',
          estimacion:
            'Kondycja i wydajność to przybliżone szacunki obliczone na podstawie danych z Windows (stan, temperatura, błędy i zużycie). Nie są wartością producenta ani testem szybkości.',
          rendimientoSin: 'Bez odczytu temperatury ani błędów nie ma podstaw do oszacowania.',
          atributos: 'Atrybuty udostępniane przez Windows (typu S.M.A.R.T.)',
          colAtributo: 'Atrybut',
          colValor: 'Wartość',
          colEstado: 'Stan',
        },
        titulo: 'Kondycja dysków',
        intro:
          'Stan każdego dysku według systemu Windows, bez instalowania czegokolwiek. Tylko odczyt: na dyskach nic nie jest zmieniane.',
        actualizar: 'Odśwież',
        leerAdmin: 'Odczytaj z uprawnieniami administratora',
        leerAdminAyuda:
          'System Windows poprosi o Pana/Pani zgodę (UAC) tylko po naciśnięciu tego przycisku. Odczytuje wyłącznie dane i nigdy nie uruchamia się samoczynnie.',
        sinDiscos: 'System Windows nie zgłosił żadnego dysku fizycznego.',
        numeroDisco: 'Dysk {n}',
        unidades: 'Dyski logiczne: {u}',
        sinUnidades: 'Bez litery dysku',
        formato: {
          particion: 'Tablica partycji',
          sistemaArchivos: 'System plików',
          ayuda: {
            gpt: 'GPT to nowoczesny format: obsługuje dyski większe niż 2 TB i wiele partycji; używają go komputery uruchamiane przez UEFI.',
            mbr: 'MBR to starszy format: wykorzystuje tylko do 2 TB i 4 partycje podstawowe; używają go komputery z klasycznym rozruchem BIOS.',
            raw: 'RAW: dysk nie jest zainicjowany (nie ma jeszcze tablicy partycji).',
          },
        },
        datosWolf: 'Dane WolfCore Dev',
        proyectos: 'Projekty',
        tipoDesconocido: 'Typ nieznany',
        veredictos: {
          bien: 'Dobry',
          atencion: 'Uwaga',
          critico: 'Krytyczny',
          no_disponible: 'Niedostępne',
        },
        motivos: {
          repuesto_bajo:
            'Dostępna rezerwa NVMe spadła do {repuesto} % (alarm producenta jest przy {umbralRepuesto} %).',
          errores_medio: 'Dysk NVMe zarejestrował błędów nośnika i integralności danych: {medio}.',
          aviso_nvme:
            'Dysk NVMe zgłosił własne ostrzeżenie krytyczne (mała rezerwa, temperatura, obniżona niezawodność lub tylko do odczytu).',
          estado_warning: 'System Windows zgłasza stan „Warning” (ostrzeżenie).',
          estado_unhealthy: 'System Windows zgłasza stan „Unhealthy” (uszkodzony).',
          estado_operacional: 'Stan operacyjny wskazuje na awarię ({estado}).',
          errores_sin_corregir: 'Są nieskorygowane błędy (odczyt: {lectura}, zapis: {escritura}).',
          prediccion_fallo: 'Dysk przewiduje awarię (SMART).',
          desgaste: 'Zużycie {desgaste}% (próg: {umbral}%).',
          temperatura: 'Temperatura {temperatura} °C (limit: {limite} °C).',
          errores_corregidos_suben:
            'Skorygowane błędy odczytu wzrosły względem poprzedniego odczytu (łącznie {cantidad}).',
        },
        contadores: {
          repuesto: 'Dostępna rezerwa (NVMe)',
          usoVida: 'Zużycie żywotności (NVMe)',
          erroresMedio: 'Błędy nośnika i integralności (NVMe)',
          datosLeidos: 'Łącznie odczytanych danych (NVMe)',
          apagados: 'Niebezpieczne wyłączenia (NVMe)',
          temperatura: 'Temperatura',
          desgaste: 'Zużycie',
          lecturaCorregidos: 'Skorygowane błędy odczytu',
          lecturaNoCorregidos: 'Nieskorygowane błędy odczytu',
          escrituraCorregidos: 'Skorygowane błędy zapisu',
          escrituraNoCorregidos: 'Nieskorygowane błędy zapisu',
          horas: 'Godziny pracy',
          prediccion: 'Przewidywanie awarii',
        },
        noDisponible: 'Niedostępne',
        noDisponibleMotivo: 'Niedostępne ({motivo})',
        motivoSin: {
          admin: 'wymaga uprawnień administratora',
          bus: 'ten rodzaj połączenia (USB lub RAID) nie udostępnia liczników',
          no_soportado: 'dysk lub jego kontroler ich nie obsługuje',
          no_leidos: 'system Windows nie zwrócił wartości',
        },
        prediccionSin: {
          sin_acceso: 'wymaga uprawnień administratora',
          no_disponible: 'ten komputer jej nie oferuje',
        },
        prediccionSinFallo: 'Awaria nie jest przewidywana',
        prediccionFallo: 'Przewidywana awaria',
        bienSoloEstado: 'Dobrze (tylko stan zgłaszany przez system Windows)',
        noAplicaHdd: 'Nie dotyczy (HDD)',
        ultimoDatoAdmin: 'Ostatnie dane z uprawnieniami administratora: {fecha}',
        ultimoDatoContadores: 'Ostatnie dane z liczników: {fecha}',
        horasValor: '{n} godz.',
        criterios: {
          titulo: 'Jak ustalana jest ocena?',
          critico:
            'Krytyczny: system Windows zgłasza stan Warning lub Unhealthy albo awarię operacyjną, są nieskorygowane błędy lub dysk przewiduje awarię.',
          atencion:
            'Uwaga: zużycie od {desgaste}%, temperatura powyżej maksimum podanego przez producenta (bez niego od {ssd} °C w dyskach SSD i NVMe lub od {hdd} °C w dyskach HDD) albo skorygowane błędy odczytu rosnące względem poprzedniego odczytu.',
          bien: 'Dobry: stan Healthy i żadna z powyższych sytuacji.',
          noDisponible: 'Niedostępne: system Windows nie podał wystarczających danych o tym dysku.',
        },
        sinAdmin: {
          titulo: 'Niektóre dane widzi tylko administrator',
          texto:
            'System Windows udostępnia temperaturę, czas pracy i błędy odczytu wyłącznie programowi z uprawnieniami administratora. Dlatego „Wydajność” i inne dane są pokazane jako „Niedostępne”. To nie jest usterka dysku.',
          conocido:
            'Bez tych uprawnień znane są: model, typ, połączenie, rozmiar, partycje i stan zdrowia (powyżej).',
        },
        leidoAdmin: 'Dane odczytano z uprawnieniami administratora.',
        requiereAdminAviso:
          'Niektóre dane wymagają uprawnień administratora. Może Pan/Pani je odczytać przyciskiem powyżej: system Windows poprosi o zgodę dopiero wtedy.',
        nota: 'Ten odczyt ma charakter orientacyjny i niczego nie gwarantuje: dobry wynik nie zapobiega awarii. Proszę przechowywać kopie zapasowe ważnych danych.',
        privacidad:
          'Numery seryjne ani unikalne identyfikatory nie są odczytywane ani wyświetlane.',
      },
      eventosDisco: {
        titulo: 'Zdarzenia dysku',
        intro:
          'Wpisy dziennika System systemu Windows dotyczące dysków z ostatnich {dias} dni. Tylko odczyt.',
        actualizar: 'Odśwież zdarzenia',
        copiar: 'Kopiuj zdarzenia',
        copiado: 'Skopiowano zdarzenia',
        vacio: 'W ciągu ostatnich {dias} dni nie było zdarzeń dysku.',
        sinDisco: 'Dysk nie został wskazany',
        disco: 'Dysk {n}',
        unidad: 'Dysk logiczny {u}',
        gravedad: {
          info: 'Informacja',
          aviso: 'Ostrzeżenie',
          critico: 'Krytyczny',
        },
        explicaciones: {
          disco_7: 'Dysk ma uszkodzony blok.',
          disco_11: 'Kontroler wykrył błąd dysku.',
          disco_51: 'Wystąpił błąd dysku podczas operacji stronicowania.',
          disco_52: 'Dysk przewiduje, że ulegnie awarii.',
          disco_55: 'Wykryto uszkodzenie systemu plików dysku logicznego.',
          disco_129: 'System Windows musiał zresetować kontroler dysku, ponieważ nie odpowiadał.',
          disco_98: 'System Windows sprawdził wolumin i jest on w dobrym stanie.',
          disco_140:
            'System nie mógł zapisać danych w dzienniku transakcji woluminu; może dojść do uszkodzenia danych.',
          disco_153: 'Operacja na dysku nie powiodła się i została ponowiona.',
          disco_157: 'Dysk został nieoczekiwanie odłączony.',
        },
        tope: 'Wyświetlanych jest najwyżej {n} zdarzeń.',
        cabeceraCopia: 'Zdarzenia dysku (ostatnie {dias} dni)',
      },
      equipo: {
        titulo: 'Ten komputer',
        copiarResumen: 'Kopiuj podsumowanie',
        resumenCopiado: 'Skopiowano podsumowanie',
        privacidad: 'Podsumowanie nie zawiera numerów seryjnych ani unikalnych identyfikatorów.',
        desconocido: 'nieznane',
        sinGpu: 'Nie wykryto',
        so: 'System operacyjny',
        cpu: 'Procesor',
        ram: 'Pamięć RAM',
        gpu: 'Karta graficzna',
        placa: 'Płyta główna',
        disco: 'Dysk {u}',
        compilacion: 'kompilacja {n}',
        nucleosHilos: 'rdzenie: {n}, wątki: {h}',
        ramDetalle: 'razem {total}, wolne {libre}',
        vram: '{v} VRAM',
        discoDetalle: 'wolne {libre} z {total}',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Podsumowanie komputera · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Podsumowanie komputera · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: 'Arkusz kalkulacyjny',
        word: 'Dokument tekstowy',
        powerpoint: 'Prezentacja',
        pdf: 'Dokument PDF',
        imagen: 'Obraz',
        audio: 'Dźwięk',
        video: 'Wideo',
        comprimido: 'Plik skompresowany',
        codigo: 'Kod',
        texto: 'Tekst',
        ejecutable: 'Program lub skrypt',
        basedatos: 'Baza danych',
        carpeta: 'Folder',
        otro: 'Plik',
      },
      cambiar: 'Zmień plik',
      sueltaOtro: 'Lub upuść tutaj inny plik albo folder.',
      zona: 'Proszę upuścić tutaj plik lub folder, aby zobaczyć informacje o nim. Dane są tylko odczytywane: nic nie jest zmieniane.',
      soltarEnVentana: 'Proszę upuścić, aby zobaczyć informacje',
      ruta: 'Ścieżka',
      mime: 'Typ MIME',
      creado: 'Utworzono',
      accedido: 'Ostatni dostęp',
      atributos: 'Atrybuty',
      soloLectura: 'Tylko do odczytu',
      oculto: 'Ukryty',
      ninguno: 'Brak',
      dimensiones: 'Wymiary',
      sensible: 'Plik poufny: wyświetlane są jego dane, nigdy zawartość.',
      esArchivo: 'Plik',
      esCarpeta: 'Folder',
      tamanoTotal: 'Łączny rozmiar',
      archivos: 'Pliki',
      carpetas: 'Podfoldery',
      analizando: 'Analizowanie folderu…',
      cancelar: 'Anuluj',
      cancelado: 'Analiza anulowana.',
      abrirDisco: 'Otwórz w narzędziu „Użycie dysku”',
      incompleto:
        'Niektóre elementy nie zostały policzone: łącza, odmowa dostępu lub zbyt duże foldery.',
      raizUnidadTitulo: 'Przeanalizować cały dysk?',
      raizUnidadTexto:
        'Za chwilę zostanie przeanalizowany {ruta} — cały dysk. Może to trwać bardzo długo, ponieważ przeglądana jest cała zawartość. Kontynuować?',
      raizUnidadAnalizar: 'Analizuj',
    },
    chmod: {
      permisos: 'Uprawnienia',
      propietario: 'Właściciel',
      grupo: 'Grupa',
      otros: 'Inni',
      leer: 'Odczyt (r)',
      escribir: 'Zapis (w)',
      ejecutar: 'Wykonanie (x)',
      especiales: 'Bity specjalne',
      setuid: 'setuid: uruchamia się z uprawnieniami właściciela',
      setgid:
        'setgid: uruchamia się z uprawnieniami grupy; w folderze wszystko, co zostanie w nim utworzone, dziedziczy grupę',
      sticky: 'sticky: w katalogu usuwać może tylko właściciel',
      habituales: 'Typowe wartości',
      octal: 'Ósemkowo',
      simbolico: 'Symbolicznie',
      octalInvalido: 'Należy wpisać 3 lub 4 cyfry od 0 do 7 (na przykład 755).',
      simbolicoInvalido: 'Należy wpisać 9 znaków, na przykład rwxr-xr-x.',
      ejemplo: 'Przykład',
      archivo: 'Nazwa pliku',
      archivoPorDefecto: 'plik',
      nota: 'W systemie Windows nie ma zastosowania; służy do serwerów Linux i macOS.',
      avisoOtros:
        'Dowolny użytkownik serwera mógłby go zmienić: lepiej nie nadawać zapisu grupie „inni”.',
    },
    lista: {
      ...p8Pl.lista,
      terminalRemota: terminalRemotaPl.lista,
      grabadorTerminal: r21Pl.terminal.lista,
      grabadorVoz: r21Pl.voz.lista,
      agenda: agendaPl.lista.agenda,
      reloj: agendaPl.lista.reloj,
      editorPdf: editoresPl.lista,
      utilidadesTerminal: piezasTerminalPl.lista,
      github: r19Pl.githubFicha,
      editarIa: r19Pl.editarIaFicha,
      crearImagenes: r19Pl.crearImagenesFicha,
      revisarProyecto: r19Pl.revisarFicha,
      saludDiscos: {
        nombre: 'Kondycja dysków',
        descripcion: 'Stan każdego dysku, jego zdarzenia i sposób ustalania werdyktu.',
      },
      analizadorUrl: {
        nombre: 'Analizator adresów URL',
        descripcion:
          'Rozłóż adres URL na części, edytuj parametry i wykrywaj śledzenie oraz podejrzane linki, nie opuszczając tego komputera.',
      },
      areaJuego: {
        nombre: 'Plac zabaw dla kodu',
        descripcion: p11ePl.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Mowa na tekst',
        descripcion:
          'Przepisz nagranie lub swój głos za pomocą whisper.cpp, nic nie wysyłając poza ten komputer.',
      },
      textoAVoz: {
        nombre: 'Tekst na mowę',
        descripcion:
          'Posłuchaj tekstu naturalnymi głosami neuronowymi, które działają na tym komputerze dzięki sherpa-onnx.',
      },
      imagenATexto: {
        nombre: 'Obraz na tekst (OCR)',
        descripcion:
          'Odczytaj tekst z obrazu lub zrzutu ekranu za pomocą Tesseract, nic nie wysyłając poza ten komputer.',
      },
      descomprimir: {
        nombre: 'Rozpakuj archiwa',
        descripcion:
          'Otwórz skompresowany plik (ZIP, 7z, RAR, tar.gz…), zobacz jego zawartość i wypakuj go z ochroną przed złośliwymi archiwami.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Dystrybucje Linuksa i terminal wewnątrz nich.',
      },
      portapapeles: r21Pl.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Maszyna testowa',
        descripcion:
          'Wypróbuj coś w jednorazowej maszynie, która znika po zamknięciu. W Windows używa Windows Sandbox, w Linuksie QEMU, w macOS UTM lub QEMU.',
      },
      edicionWindows: {
        nombre: 'Z Home na Pro',
        descripcion: 'Edycja systemu Windows i oficjalny przewodnik przejścia na Pro.',
      },
      ohMyPosh: {
        nombre: 'Dostosuj terminal',
        descripcion:
          'Czcionka Nerd Font, motyw Oh My Posh i wygląd Windows Terminal; przewodnik dla Linuksa i macOS.',
      },
      chmod: {
        nombre: 'Uprawnienia chmod',
        descripcion: 'Pola wyboru, zapis ósemkowy i symboliczny, dla serwerów Linux i macOS.',
      },
      inspectorHttp: {
        nombre: 'Inspektor webhooków',
        descripcion: 'Odbieranie i analiza żądań HTTP oraz webhooków pod adresem lokalnym.',
      },
      clienteHttp: {
        nombre: 'Klient HTTP',
        descripcion: 'Wypróbowywanie API: żądania, środowiska, kolekcje i historia.',
      },
      captura: {
        nombre: 'Przechwytywanie ekranu',
        descripcion:
          'Przechwyć obszar, okno lub ekran z szybkim edytorem albo nagraj go jako wideo.',
      },
      guiaTuneles: {
        nombre: 'Przewodnik po tunelach',
        descripcion: 'Cloudflare i ngrok krok po kroku, z poleceniami do skopiowania.',
      },
      guiaHttp: {
        nombre: 'Przewodnik po HTTP',
        descripcion: 'Kody stanu i metody, z wyszukiwaniem i przykładami.',
      },
      guiaGit: {
        nombre: 'Przewodnik po Git i GitHub',
        descripcion: 'Polecenia i procesy pracy, z laboratorium do bezpiecznych ćwiczeń.',
      },
      limpiezaDisco: {
        nombre: 'Czyszczenie dysku',
        descripcion:
          'Analizuje i usuwa pliki tymczasowe oraz odtwarzalne pamięci podręczne, z podglądem i potwierdzeniem.',
      },
      editor: {
        nombre: 'Edytor kodu',
        descripcion:
          'Edytuje pliki tekstowe z podświetlaniem składni, kopią zapasową i potwierdzanym zapisem.',
      },
      compartir: {
        nombre: 'Udostępnij folder lub plik',
        descripcion: 'Publikuje folder lub plik w internecie tymczasowym linkiem tylko do odczytu.',
      },
      miRed: {
        nombre: 'Moja sieć',
        descripcion:
          'Foldery udostępniane przez ten komputer, urządzenia w sieci lokalnej i test szybkości. Bez zdalnego sterowania.',
      },
      usoDisco: {
        nombre: 'Użycie dysku',
        descripcion:
          'Co zajmuje miejsce na dysku lub w folderze: drzewo, największe pliki i foldery, według rozszerzeń.',
      },
      diffCarpetas: {
        nombre: 'Porównanie folderów',
        descripcion:
          'Porównuje dwa foldery: tylko w jednym, tylko w drugim i różniące się, z różnicami każdego pliku.',
      },
      contrasenas: {
        descripcion: 'Generowanie silnych haseł i ocena siły hasła — wszystko na tym komputerze.',
      },
      nit: {
        nombre: 'Cyfra kontrolna NIT',
        descripcion:
          'Obliczanie cyfry kontrolnej kolumbijskiego NIT (DIAN) i kopiowanie pełnego NIT.',
      },
      listaComas: {
        nombre: 'Lista ↔ przecinki',
        descripcion:
          'Zamiana listy (jeden element w wierszu, jak kolumna z Excela) na wartości rozdzielone przecinkami dla SQL i odwrotnie.',
      },
    },
    secciones: {
      codigo: 'Kod',
      red: 'Sieć',
      seguridad: 'Bezpieczeństwo',
      archivos: 'Pliki i multimedia',
      sistema: 'System',
    },
    tarjetas: {
      ...p8Pl.tarjetas,
      clienteHttp: {
        nombre: 'Klient HTTP',
        descripcion:
          'Testowanie API i odbieranie webhooków: żądania, kolekcje, historia i inspektor.',
      },
      comparar: {
        nombre: 'Porównaj',
        descripcion: 'Teksty i foldery: różnice obok siebie.',
      },
      qr: {
        nombre: 'QR',
        descripcion: 'Z tekstu lub linku albo aby inni mogli dołączyć do sieci Wi-Fi.',
      },
      guias: {
        nombre: 'Przewodniki',
        descripcion: 'HTTP, tunele i Git, z przykładami i poleceniami do skopiowania.',
      },
    },
    pestanas: {
      ...p8Pl.pestanas,
      diff: 'Teksty',
      diffCarpetas: 'Foldery',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'Klient',
      inspectorHttp: 'Inspektor webhooków',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Tunele',
      guiaGit: 'Git',
      optimizarWindows: 'Ustawienia',
      inicioWindows: 'Programy startowe',
      appsWindows: 'Aplikacje Windows',
      servidoresDns: 'Serwery DNS',
    },
    grabar: {
      ayuda:
        'WolfCore Dev nie ma własnej nagrywarki: otwiera tę, którą system już zawiera. Wideo zapisuje się tam, gdzie zapisuje je to narzędzie.',
      abrir: 'Otwórz nagrywarkę',
      abierta: 'Otwarto Narzędzie do wycinania. Należy wybrać obszar ekranu i nacisnąć Rozpocznij.',
      noSePudo:
        'Nie udało się stąd otworzyć Narzędzia do wycinania. Należy użyć jednego ze skrótów z przewodnika.',
      guiaTitulo: 'Jak nagrywać w systemie',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Należy nacisnąć Win + Shift + R, aby nagrywać Narzędziem do wycinania.',
            'Jeśli Narzędzie do wycinania nie jest aktualne, należy nacisnąć Win + Alt + R, aby nagrywać paskiem gier Xbox.',
            'Należy zatrzymać nagrywanie przyciskiem na pasku, który pojawi się u góry.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Należy nacisnąć Cmd + Shift + 5, aby otworzyć pasek przechwytywania.',
            'Należy wybrać nagrywanie całego ekranu lub zaznaczonego fragmentu.',
            'Należy nacisnąć Nagraj, a aby zakończyć — przycisk zatrzymania na pasku menu.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'Każde środowisko graficzne ma nagrywarkę: w GNOME Ctrl + Alt + Shift + R, w KDE Spectacle.',
            'Jeśli żadna nie jest dostępna, należy zainstalować OBS Studio lub SimpleScreenRecorder z menedżera pakietów.',
          ],
        },
      },
    },
    errores: {
      regex: (detalle: string | null) =>
        detalle ? `Nieprawidłowe wyrażenie: ${detalle}` : 'Nieprawidłowe wyrażenie.',
      regexDetalle: {
        corchete: 'nawias „[” nie jest zamknięty.',
        parentesis: 'nawias „(” nie jest zamknięty.',
        parentesisSobra: 'nawias zamykający „)” nie ma otwierającego.',
        nadaQueRepetir: 'kwantyfikator („*”, „+”, „?” lub „{}”) nie ma czego powtarzać.',
        barraAlFinal: 'wzorzec nie może kończyć się ukośnikiem odwrotnym.',
        rangoInvertido: 'zakres w klasie znaków jest odwrócony (na przykład „z-a”).',
        cuantificador: 'kwantyfikator „{}” jest niekompletny lub jego liczby są odwrócone.',
        grupo: 'nazwa lub postać grupy jest nieprawidłowa.',
        escape: 'sekwencja ucieczki z ukośnikiem odwrotnym jest nieprawidłowa.',
      },
    },
    busqueda: {
      excluir: 'Pomiń także (oddzielone przecinkami)',
      incluirPesadas: 'Uwzględnij ciężkie foldery (node_modules, vendor, .git…)',
      contexto: 'Wiersze kontekstu',
      grupoNombres: (n: number) => `Według nazwy (${n})`,
      grupoContenido: (n: number) => `Według zawartości (${n})`,
      carpeta: 'folder',
      listaAria: 'Wyniki wyszukiwania',
      atajos:
        '↑ ↓ — przesuwanie, Enter — otwarcie w edytorze, Esc — anulowanie lub powrót do tekstu.',
      sensible: (n: number) =>
        `Plik wrażliwy: dopasowanie w wierszu ${n} (jego zawartość nie jest pokazywana).`,
      mostrarMas: (n: number) => `Pokaż jeszcze ${n}`,
      linea: (n: number) => `wiersz ${n}`,
      sinGrupo: 'Brak wyników w tej grupie.',
      topeBytes: 'Osiągnięto limit odczytu: zawęź wyszukiwanie.',
    },
    compartir: {
      instaladores:
        'Programy i instalatory (.exe, .msi) są udostępniane także powyżej 8 MB, jeśli faktycznie nimi są według zawartości.',
      navegadorBloquea:
        'Chrome, Edge i SmartScreen mogą ostrzegać przed pobieraniem programów (.exe, .msi) z mało znanych adresów lub je blokować: to ochrona w przeglądarce pobierającego, a nie usterka. Pobierający może wybrać „Zachowaj”, albo Pan/Pani może wysłać program w pliku .zip.',
      clave: {
        pedir: 'Wymagaj nazwy użytkownika i hasła oprócz linku',
        usuario: 'Nazwa użytkownika',
        clave: 'Hasło',
        generar: 'Wygeneruj inne',
        copiar: 'Kopiuj hasło',
        ayuda:
          'Osoba otwierająca link zobaczy okno przeglądarki z prośbą o te dane. Są one przesyłane szyfrowanym tunelem (HTTPS), a WolfCore Dev nigdy nie zapisuje ich w dzienniku. Proszę przekazać je innym kanałem, nie razem z linkiem.',
      },
      explicacionResumen:
        'Publikuje folder lub plik w internecie, tylko do odczytu i z tymczasowym linkiem',
      explicacion:
        'Publikuje folder lub plik z tego komputera w internecie tymczasowym linkiem. Tylko do odczytu: każdy, kto ma link, może przeglądać i pobierać, ale nie przesyłać ani niczego zmieniać. Link zawiera tajny kod, wygasa o wybranej porze i zamyka się po zamknięciu WolfCore Dev. Pliki .env, klucze, folder .git i strony z prawdziwymi danymi nigdy nie są udostępniane.',
      eleccion: 'Co udostępnić',
      elegirCarpeta: 'Wybierz folder…',
      elegirArchivo: 'Wybierz plik…',
      elegido: 'Wybrano',
      duracion: 'Zakończ udostępnianie za',
      duraciones: {
        m15: '15 minut',
        h1: '1 godzinę',
        h4: '4 godziny',
        h24: '24 godziny',
        d7: '7 dni',
      },
      recibir: {
        subcarpeta:
          'Zostanie zapisane w nowym, pustym podfolderze („Recibidos” z datą i godziną) wewnątrz tego folderu, nigdy obok tego, co już zawiera.',
        neutralizado: 'Zmieniono nazwę na .txt',
        neutralizadoAyuda:
          'Windows otworzyłby lub zinterpretował ten plik już przy wyświetleniu folderu (skróty, desktop.ini…): dodano .txt, aby nic nie robił.',
        sinEspacio:
          'Przesyłanie odrzucono, ponieważ na dysku brakuje wolnego miejsca (zawsze zostaje 1 GB lub 5% wolnego).',
        avisoTunel:
          'Tunel może ograniczać każde przesłanie: przy szybkim Cloudflare pliki powyżej ok. 100 MB mogą się nie udać, nawet jeśli limit jest wyższy.',
        resumen: 'Publikuje folder lub plik z tymczasowym linkiem albo odbiera pliki od innych',
        explicacion:
          'W trybie „Odbieraj pliki” link otwiera stronę przesyłania: każdy, kto go ma, może przesłać pliki do wybranego folderu w ustalonych limitach. Nazwy są oczyszczane, nic nie jest nadpisywane, każdy plik jest oznaczany jako pochodzący z internetu (Windows traktuje go ostrożnie jak pobrany) i typy wykonywalne są wyróżniane. Odbieranie również wygasa i kończy się po zamknięciu WolfCore Dev.',
        duracion: 'Zakończ odbieranie za',
        dejar: 'Zakończ odbieranie',
        cierreAyuda:
          'Zamyka się samo po wygaśnięciu lub po zapełnieniu limitu łącznego. Jeśli zostało miejsce, ale kolejny plik się nie mieści, pozostaje otwarte do wygaśnięcia lub do ręcznego zamknięcia.',
        sinMarca: 'Bez znacznika internetu',
        activar: 'Odbieraj pliki zamiast udostępniać',
        aviso:
          'Każdy, kto ma link, będzie mógł przesyłać pliki do wybranego folderu w ustalonych limitach. To, co przyjdzie, może zawierać wirusy: nie należy otwierać niczego niespodziewanego, zwłaszcza plików oznaczonych jako wykonywalne.',
        destino: 'Folder docelowy',
        elegirDestino: 'Wybierz folder docelowy…',
        topeArchivo: 'Limit na plik (MB)',
        topeTotal: 'Limit łączny (MB)',
        topesAyuda:
          'Po osiągnięciu limitu łącznego lub czasu wygaśnięcia odbieranie zamyka się samo. Nazwy są oczyszczane i nic nie jest nadpisywane: jeśli nazwa istnieje, dodawane jest (1), (2)…',
        topeInvalido: 'Limit na plik nie może być większy niż łączny.',
        iniciar: 'Odbieraj…',
        vacioTitulo: 'Pliki nie są odbierane',
        vacioTexto:
          'Należy wybrać folder, w którym zostanie zapisane to, co zostanie przesłane. Nic nie zostanie otwarte bez potwierdzenia.',
        confirmarTitulo: 'Odbieranie plików z internetu',
        confirmarPregunta: 'Otworzyć stronę przesyłania w internecie?',
        confirmarAviso: (dur: string, total: string) =>
          `Przez ${dur} od chwili, gdy link będzie gotowy, każdy, kto go ma, będzie mógł przesłać do tego folderu do ${total}.`,
        confirmarBoton: 'Otwórz stronę przesyłania',
        activa: 'Odbieranie plików',
        contador: (archivos: number, recibido: string, total: string) =>
          `Pliki: ${archivos} · ${recibido} z ${total}`,
        porArchivo: (max: string) => `do ${max} na plik`,
        abrirCarpeta: 'Otwórz folder',
        recibidos: 'Odebrane pliki',
        vacioRecibidos: 'Nic jeszcze nie dotarło.',
        ejecutable: 'Wykonywalny',
        ejecutableAyuda:
          'Pliki oznaczone jako wykonywalne mogą uruchomić kod po otwarciu: należy je otwierać tylko, jeśli były oczekiwane, a nadawca jest zaufany.',
        col: { hora: 'Godzina', nombre: 'Nazwa', tamano: 'Rozmiar' },
        finTope: 'Osiągnięto limit: strona przesyłania i tunel zostały zamknięte.',
        venceFecha: (cuando: string, restan: string) => `Wygasa ${cuando} (${restan})`,
      },
      tunel: 'Tunel',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (szybki, bez konta)',
        ngrok: 'ngrok (z tokenem)',
      },
      ngrokSinToken: 'ngrok potrzebuje tokenu: należy zapisać go w opcjach tunelu jakiejś strony.',
      compartir: 'Udostępnij…',
      modo: {
        enlace: 'Link (tunel)',
        ftp: 'Sieć lokalna przez FTP',
        activo: 'Aktywne',
        irFtp: 'Udostępnij w sieci lokalnej przez FTP',
      },
      ftp: {
        avisoTitulo: 'FTP nie jest szyfrowany',
        aviso:
          'Nazwa użytkownika, hasło i pliki płyną przez sieć jawnie: każdy w tej sieci mógłby je zobaczyć. Używaj tylko w zaufanych sieciach (dom lub biuro). Do internetu lub sieci publicznych użyj linku z tunelem.',
        explicacion:
          'Otwiera serwer FTP tylko na czas udostępniania, z nową nazwą użytkownika i hasłem na ten raz. Komputery w sieci lokalnej łączą się klientem FTP (FileZilla, WinSCP lub Eksplorator plików).',
        soloLectura:
          'Domyślnie tylko do odczytu: można przeglądać i pobierać, ale niczego zmienić ani usunąć.',
        permitirSubir: 'Zezwól na wysyłanie plików',
        permitirSubirAyuda:
          'Wysłane pliki trafiają do nowego podfolderu «Recibidos …» w udostępnionym folderze: z bezpiecznymi nazwami, bez nadpisywania, oznaczone jako pochodzące z innego komputera i w tych limitach. Nic nie jest usuwane ani zmieniane.',
        subirSoloCarpeta: 'Aby zezwolić na wysyłanie, udostępnij folder.',
        iniciar: 'Udostępnij przez FTP…',
        abriendo: 'Otwieranie FTP…',
        activa: 'Udostępnione w sieci lokalnej przez FTP',
        direccion: 'Adres',
        copiarDireccion: 'Kopiuj adres FTP',
        usuario: 'Użytkownik',
        clave: 'Hasło',
        mostrarClave: 'Pokaż',
        ocultarClave: 'Ukryj',
        qr: 'Kod QR adresu FTP',
        qrAviso: 'Zawiera tylko adres: hasło wpisuje się przy łączeniu.',
        ayudaCliente:
          'Na drugim komputerze otwórz adres w Eksploratorze plików lub kliencie FTP (tryb pasywny) i wpisz nazwę użytkownika i hasło. Jeśli Windows zapyta o zaporę, zezwól tylko na sieci prywatne.',
        subidaEn: (carpeta: string) => `Można wysyłać do folderu «${carpeta}».`,
        confirmarTitulo: 'Udostępnić w sieci lokalnej przez FTP?',
        confirmarPregunta: 'Komputery w sieci lokalnej będą mogły przeglądać i pobierać to:',
        confirmarAviso: (duracion: string) =>
          `Każdy, kto ma nazwę użytkownika i hasło, może się łączyć przez ${duracion}. FTP nie jest szyfrowany: używaj go tylko w zaufanej sieci. Udostępnianie możesz zakończyć wcześniej.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Każdy, kto ma nazwę użytkownika i hasło, może się łączyć przez ${duracion} i wysłać do ${total}. FTP nie jest szyfrowany: używaj go tylko w zaufanej sieci. Udostępnianie możesz zakończyć wcześniej.`,
        confirmarBoton: 'Udostępnij przez FTP',
        fin: {
          vencio: 'FTP zamknięty: czas minął.',
          tope: 'FTP zamknięty: osiągnięto limit odbioru.',
        },
        finRed:
          'FTP został zamknięty: komputer zmienił sieć (inny lokalny IP) i adres przestał być ważny. Udostępnij ponownie, aby otrzymać nowy.',
        entradaBloqueada: 'Adres zablokowany na 15 min po zbyt wielu próbach',
        intrusoPasv: 'Inny komputer próbował użyć kanału danych (odcięty)',
        posibleIncompleto:
          'FTP nie podaje całkowitego rozmiaru: jeśli drugi komputer przerwał przesyłanie, plik może być niekompletny. Porównaj jego rozmiar z oryginałem.',
        registroAyuda: 'Logowania, pobrania i wysyłki z komputerów w Twojej sieci (nigdy hasło).',
        registroVacio: 'Nikt się jeszcze nie połączył.',
        entrada: 'Logowanie',
        entradaFallida: 'Logowanie odrzucone',
        vacio: {
          titulo: 'Nic nie udostępniono przez FTP',
          texto: 'Wybierz folder lub plik, aby udostępnić go komputerom w sieci lokalnej.',
        },
      },
      sinFtp:
        'FTP nie jest udostępniany przez tunel: jest niezaszyfrowany, a tunel przenosi tylko HTTP.',
      vacio: {
        titulo: 'Nic nie jest udostępnione',
        texto:
          'Należy wybrać folder lub plik, aby otrzymać tymczasowy link publiczny. Nic nie jest publikowane, dopóki nie zostanie to potwierdzone.',
      },
      grandes:
        'Pliki tekstowe lub pliki nieznanego typu większe niż 8 MB nie są udostępniane, ponieważ nie da się ich w pełni sprawdzić; obrazy, dźwięk, wideo i pakiety (zip, 7z, gz, pdf) są. Na liście są oznaczone.',
      comprimidos:
        'Plik skompresowany (.zip, .7z, .gz) jest udostępniany takim, jaki jest, bez zaglądania do środka: jeśli zawiera plik .env lub klucze, zostaną opublikowane.',
      confirmar: {
        titulo: 'Udostępnij w internecie',
        pregunta: 'Opublikować to w internecie?',
        rutaReal: 'Rzeczywista ścieżka (dowiązania rozwiązane)',
        ruta: 'Dokładna ścieżka',
        aviso: (dur: string) =>
          `Będzie publicznie dostępne w internecie przez ${dur} od chwili, gdy link będzie gotowy. Każdy, kto ma link, będzie mógł przeglądać i pobierać udostępnione elementy.`,
        boton: 'Udostępnij w internecie',
      },
      abriendo: 'Otwieranie tunelu…',
      activa: 'Udostępnianie',
      enlace: 'Link publiczny',
      copiar: 'Kopiuj link',
      qr: 'Kod QR linku',
      vence: (hasta: string, restan: string) => `Wygasa o ${hasta} (${restan})`,
      restan: (min: number) => (min <= 1 ? 'mniej niż 1 minuta' : `${min} min`),
      dejar: 'Zakończ udostępnianie',
      fin: {
        vencio: 'Czas minął: serwer i tunel zostały zamknięte.',
        tunel: 'Tunel się zamknął i udostępnianie zakończono.',
      },
      registro: {
        titulo: 'Dostępy',
        ayuda: 'Ostatnie 200, tylko w pamięci. Nigdy nie pokazują tajnego kodu linku.',
        vacioTitulo: 'Brak dostępów',
        vacioTexto: 'Za każdym razem, gdy ktoś otworzy link, pojawi się tutaj.',
        col: {
          hora: 'Godzina',
          ip: 'IP',
          ruta: 'Ścieżka',
          codigo: 'Kod',
        },
        sinPermiso: '(bez właściwego kodu)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'Twoje połączenie',
        ayuda:
          'Jak ten komputer wychodzi do sieci. Odczytywane z tego komputera, bez wysyłania czegokolwiek do sieci.',
        leyendo: 'Odczytywanie połączenia…',
        sinConexion: 'Brak połączenia: żadna karta sieciowa nie ma wyjścia do sieci.',
        tipos: {
          wifi: 'Wi-Fi',
          ethernet: 'Ethernet',
          vpn: 'VPN lub tunel',
          otro: 'Inne połączenie',
        },
        enUso: 'W użyciu',
        copiarIp: 'Kopiuj IP',
        velocidad: 'Szybkość łącza',
        redWifi: 'Sieć Wi-Fi',
        red: 'Sieć',
        mascara: 'Maska podsieci',
        ipv6Local: 'IPv6 łącza lokalnego',
        puerta: 'Brama domyślna',
        dns: 'Serwery DNS',
        asignacion: 'Przydział',
        dhcp: 'Automatyczny (DHCP)',
        fija: 'Stały (ręczny)',
        vence: (fecha: string) => `dzierżawa do ${fecha}`,
        perfil: 'Profil sieci',
        masDetalles: 'Więcej szczegółów',
        adaptador: 'Karta sieciowa',
        mac: 'Adres MAC',
        servidorDhcp: 'Serwer DHCP',
        obtenida: 'Dzierżawa uzyskana',
        otras: (cantidad: number) => `Inne aktywne połączenia (${cantidad})`,
        sinSalida: 'Brak wyjścia do sieci przez tę kartę',
        ipPublica: 'Publiczny IP',
        verIpPublica: 'Pokaż publiczny IP',
        ayudaIpPublica:
          'Po kliknięciu zewnętrzna usługa (api.ipify.org) podaje, pod jakim IP widać Cię w internecie. Nic nie jest zapisywane.',
      },
      explicacionResumen:
        'Proszę zobaczyć sieć bez sterowania żadnym komputerem: tylko odczyt i zapytania',
      explicacion:
        'Proszę zobaczyć swoją sieć bez sterowania żadnym urządzeniem: foldery udostępniane przez ten komputer, urządzenia w sieci lokalnej i test szybkości. Aplikacja tylko odczytuje i odpytuje: nie ma zdalnego sterowania, pulpitu zdalnego ani uruchamiania na innych urządzeniach.',
      carpetas: {
        titulo: 'Foldery udostępniane przez ten komputer',
        ayuda:
          'To, co inne urządzenia w sieci mogą otworzyć na tym komputerze. Udziały administracyjne systemu Windows (C$, ADMIN$, IPC$) są ukryte i nie można ich stąd usunąć.',
        mostrarAdministrativas: 'Pokaż udziały administracyjne',
        administrativa: 'Administracyjny',
        col: {
          nombre: 'Nazwa',
          ruta: 'Folder',
          descripcion: 'Opis',
          usuarios: 'Połączenia',
          acciones: 'Akcje',
        },
        dejar: 'Zakończ udostępnianie',
        vacioTitulo: 'Brak udostępnianych folderów',
        vacioTexto: 'Żaden folder tego komputera nie jest udostępniany w sieci.',
        confirmar: {
          titulo: 'Zakończenie udostępniania folderu',
          pregunta: (nombre: string) => `Zakończyć udostępnianie „${nombre}”?`,
          efecto:
            'Inne urządzenia przestaną widzieć ten folder. Jego pliki nie są usuwane ani przenoszone.',
          uac: 'Wymaga to uprawnień administratora: system Windows wyświetli monit Kontroli konta użytkownika (UAC), który trzeba zaakceptować. Jeśli Państwo go anulują lub nie odpowiedzą na czas, nic nie zostanie zmienione.',
          entiendo:
            'Rozumiem, że zostaną wymagane uprawnienia administratora i że folder przestanie być udostępniany.',
          boton: 'Kontynuuj',
        },
        resultado: {
          quitada: (nombre: string) => `Folder „${nombre}” nie jest już udostępniany.`,
          cancelado: 'Monit systemu Windows został anulowany: nic nie zmieniono.',
          tiempo: 'Upłynął czas na zaakceptowanie monitu systemu Windows: nic nie zmieniono.',
        },
      },
      equipos: {
        copiarIp: 'Kopiuj IP',
        origen: {
          dns: 'Nazwa z odwrotnego DNS',
          netbios: 'Nazwa z NetBIOS',
          mdns: 'Nazwa z mDNS',
          este_equipo: 'Nazwa tego komputera',
        },
        estado: {
          enLinea: 'Online',
          soloArp: 'Widoczny w tabeli ARP',
          esteEquipo: 'Ten komputer',
          puerta: 'Brama sieciowa',
          desconocido: 'Nieznane',
          suyo: 'Twoje',
          ayudaSoloArp:
            'Ten komputer niedawno z nim rozmawiał, ale nie odpowiedział na ping: może być wyłączony albo nie odpowiadać.',
        },
        titulo: 'Urządzenia w sieci lokalnej',
        ayuda:
          'Odczyt korzysta z tablicy ARP tego komputera (urządzeń, z którymi już się komunikował): jest natychmiastowy i nic nie wysyła do sieci.',
        leer: 'Odczytaj sieć',
        redActiva: 'Aktywna sieć',
        perfil: {
          privado: 'sieć prywatna',
          publico: 'sieć publiczna',
          dominio: 'sieć domenowa',
          desconocido: 'nieznany profil',
        },
        publica:
          'W sieciach publicznych inne urządzenia nie są przeszukiwane. Aby zmienić sieć na prywatną w systemie Windows: Ustawienia › Sieć i Internet › Właściwości › Profil sieci.',
        tunel: 'Aktywna sieć to VPN lub tunel, więc inne urządzenia nie są przeszukiwane.',
        ipEsteEquipo: 'IP tego urządzenia',
        perfilDesconocido:
          'Nie udało się sprawdzić, czy sieć jest prywatna, czy publiczna, więc inne urządzenia nie są przeszukiwane.',
        sinRed: 'Brak aktywnej sieci prywatnej do przeszukania.',
        escanear: 'Szukaj urządzeń',
        progreso: (hechos: number, total: number) => `Sprawdzono ${hechos} z ${total} adresów…`,
        escaneoListo: (cantidad: number, red: string) =>
          `Wyszukiwanie w ${red} zakończone: ${cantidad} urządzeń na liście.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Wyszukiwanie anulowano po sprawdzeniu ${hechos} z ${total} adresów.`,
        vacioTitulo: 'Brak urządzeń do pokazania',
        vacioTexto:
          'Proszę kliknąć „Odczytaj sieć”, aby zobaczyć urządzenia, które ten komputer już zna, bez wysyłania czegokolwiek do sieci. Jeśli już to zrobiono, proszę spróbować „Szukaj urządzeń”.',
        col: {
          estado: 'Stan',
          ip: 'Adres IP',
          nombre: 'Nazwa',
          mac: 'MAC',
          fabricante: 'Producent',
        },
        ping: 'Wyślij ping',
        verCarpetas: 'Pokaż foldery',
        ayudaDesconocido: 'Nie oznaczono go jako swojego: to może być intruz w Twojej sieci.',
        esMio: 'Jest moje',
        quitarConocido: 'Usuń z moich urządzeń',
        alias: 'Alias',
        aliasTitulo: 'Nadaj nazwę temu urządzeniu',
        aliasAyuda:
          'Nazwa, aby rozpoznać je na liście (np. «Telefon Any» lub «TV w salonie»). Widzi ją tylko Ty, na tym komputerze.',
        bloquear: 'Zablokuj w routerze',
        guiaBloqueo: {
          titulo: 'Zablokuj to urządzenie w routerze',
          intro:
            'Pewnym sposobem na wykluczenie intruza jest panel Twojego routera, który należy do Ciebie: wtedy naprawdę zostaje poza siecią, a nie tylko gdy Twoje urządzenie jest włączone. WolfCore Dev nie przerywa połączenia innych urządzeń (to byłby atak); prawdziwą blokadę wykonuje router.',
          pasos: [
            'Skopiuj adres MAC urządzenia przyciskiem poniżej.',
            'Otwórz panel routera. Zwykle prosi o nazwę użytkownika i hasło, które są na naklejce na routerze.',
            'Znajdź „Kontrolę dostępu”, „Filtrowanie MAC” lub listę podłączonych urządzeń.',
            'Dodaj ten adres MAC do listy blokowania albo zmień hasło Wi-Fi (WPA2/WPA3), aby nieznane urządzenia przestały się łączyć.',
          ],
          abrir: 'Otwórz router',
          copiarMac: 'Kopiuj MAC',
          sinRouter: 'Routera tej sieci nie ma na liście. Odczytaj sieć ponownie.',
          cerrar: 'Rozumiem',
        },
        confirmar: {
          nombres:
            'Aby poznać nazwy, zapytanie o nazwę (DNS, NetBIOS i mDNS) jest wysyłane tylko do znalezionych komputerów. Po 16 naraz i najwyżej 40 adresów na sekundę.',
          titulo: 'Wyszukiwanie urządzeń w Państwa sieci',
          texto: (red: string, cantidad: number) =>
            `Ping zostanie wysłany pod każdy z ${cantidad} adresów w ${red}, jeden po drugim i z ograniczoną szybkością, aby znaleźć urządzenia.`,
          adaptador: (nombre: string) => `Karta sieciowa: ${nombre}.`,
          limites:
            'Przeszukiwana jest tylko Państwa aktywna sieć prywatna (najwyżej 254 adresy). Nie są testowane porty ani nie ma dostępu do żadnego urządzenia. Można anulować w dowolnej chwili.',
          boton: 'Szukaj urządzeń',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${recibidos} z ${enviados} odpowiedzi · średnio ${media} ms`,
        sinRespuesta: (enviados: number) => `0 z ${enviados} · brak odpowiedzi`,
      },
      recursos: {
        titulo: (ip: string) => `Foldery udostępniane przez ${ip}`,
        vacio: 'To urządzenie nie udostępnia widocznych folderów.',
        ayuda:
          'Otwierają się w Eksploratorze plików. Jeśli urządzenie prosi o nazwę użytkownika i hasło, prosi o nie system Windows, a nie ta aplikacja.',
        abrir: 'Otwórz',
        fallo: {
          denegado: 'Urządzenie nie pokazuje swoich folderów bez poświadczeń.',
          inaccesible: 'Nie udało się połączyć z urządzeniem.',
          error: 'Nie udało się odpytać folderów tego urządzenia.',
        },
      },
      velocidad: {
        titulo: 'Test szybkości',
        ayuda: (mb: number) =>
          `Mierzy opóźnienie oraz szybkość pobierania i wysyłania Państwa połączenia z internetem. Zużywa około ${mb} MB danych.`,
        nota: 'Ten test mierzy rzeczywistą prędkość połączenia w tej chwili, względem Cloudflare. Może być niższa niż prędkość z umowy z dostawcą (50, 100 lub 200 Mb): wpływają na nią Wi-Fi, pora dnia i inne podłączone urządzenia. Aby porównać, proszę podłączyć komputer kablem.',
        medir: 'Zmierz szybkość',
        fases: {
          latencia: 'Pomiar opóźnienia…',
          bajada: 'Pomiar pobierania…',
          subida: 'Pomiar wysyłania…',
        },
        latencia: 'Opóźnienie',
        bajada: 'Pobieranie',
        subida: 'Wysyłanie',
        cancelada: 'Pomiar anulowany: pokazano to, co zmierzono do tej pory.',
        incompleta: 'Jeden z pomiarów osiągnął limit czasu: ta wartość jest przybliżona.',
        confirmar: {
          titulo: 'Pomiar szybkości',
          texto: (bajada: number, subida: number, total: number) =>
            `Zostanie pobranych około ${bajada} MB i wysłanych około ${subida} MB do Cloudflare (speed.cloudflare.com): łącznie około ${total} MB danych. Jeśli połączenie ma limit danych, proszę uwzględnić to zużycie.`,
          privacidad:
            'Żadne Państwa dane nie są wysyłane: wysyłane są same zera. Można anulować w dowolnej chwili.',
          boton: 'Zmierz',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Każdy blok to folder lub plik, a jego powierzchnia jest proporcjonalna do zajmowanego miejsca. Kliknij folder, aby do niego wejść, a aby wrócić, użyj „W górę o jeden poziom” lub ścieżki powyżej. Kolory oznaczają typ pliku.',
        subir: 'W górę o jeden poziom',
        entrar: 'Wejdź do tego folderu',
        camino: 'Gdzie jesteś',
        sinBloques:
          'Nie ma tu nic do narysowania: folder jest pusty albo wszystko w nim jest bardzo małe.',
        tipos: 'Kolory według typu pliku',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (${delActual} bieżącego folderu, ${deTotal} całości)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen:
        'Co zajmuje miejsce: odczytuje tylko nazwy i rozmiary, niczego nie zmienia',
      explicacion:
        'Pokazuje, co zajmuje miejsce na dysku lub w folderze. Odczytuje tylko nazwy i rozmiary (nigdy zawartość), nie podąża za dowiązaniami ani punktami połączenia i działa w osobnym procesie. Niczego nie usuwa, nie przenosi ani nie zmienia.',
      unidades: 'Dyski',
      unidad: (ruta: string, etiqueta: string) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre: string, total: string) => `wolne ${libre} z ${total}`,
      sinUnidades: 'Nie udało się odczytać listy dysków. Można wybrać folder.',
      elegirCarpeta: 'Wybierz folder…',
      analizando: 'Analizowanie…',
      leyendo: 'Odczyt',
      progreso: (archivos: string, carpetas: string, bytes: string) =>
        `plików: ${archivos} · folderów: ${carpetas} · ${bytes}`,
      cancelar: 'Anuluj',
      cancelado: 'Analiza anulowana.',
      resumen: (total: string, archivos: string, carpetas: string) =>
        `${total}; plików: ${archivos}, folderów: ${carpetas}`,
      duracion: (segundos: string) => `Zajęło ${segundos} s.`,
      vistas: {
        mapa: 'Mapa',
        arbol: 'Drzewo',
        carpetas: 'Foldery',
        archivos: 'Pliki',
        extensiones: 'Rozszerzenia',
        barras: 'Słupki',
      },
      arbolAyuda:
        'Posortowane według rozmiaru. Pokazano tylko foldery i pliki ważące co najmniej 0,5% całości; reszta jest zsumowana w „Pozostałe”.',
      carpetasAyuda:
        '50 folderów o największej wadze własnej: ile ważą pliki znajdujące się bezpośrednio w nich, bez podfolderów.',
      archivosAyuda: '50 największych plików.',
      extensionesAyuda:
        '20 rozszerzeń zajmujących najwięcej; reszta trafia do „Pozostałe rozszerzenia”.',
      col: {
        tipo: 'Typ',
        uso: 'Zajęte miejsce',
        nombre: 'Nazwa',
        tamano: 'Rozmiar',
        porcentaje: 'Z całości',
        archivos: 'Pliki',
        ruta: 'Ścieżka',
        extension: 'Rozszerzenie',
      },
      otros: (n: string) => `Pozostałe (małych plików: ${n})`,
      sinExtension: '(bez rozszerzenia)',
      otrasExtensiones: 'Pozostałe rozszerzenia',
      expandir: (nombre: string) => `Rozwiń ${nombre}`,
      contraer: (nombre: string) => `Zwiń ${nombre}`,
      abrir: 'Otwórz w Eksploratorze',
      copiar: 'Kopiuj ścieżkę',
      denegada: 'Nie udało się odczytać',
      avisos: {
        enlaces: (n: number) =>
          `${plural(n, 'dowiązanie lub punkt połączenia nie został prześledzony i liczy się', 'dowiązania lub punkty połączenia nie zostały prześledzone i liczą się', 'dowiązań lub punktów połączenia nie prześledzono i liczą się')} jako 0.`,
        denegados: (n: number) =>
          `${plural(n, 'element nie mógł zostać odczytany', 'elementy nie mogły zostać odczytane', 'elementów nie mogło zostać odczytanych')} (brak uprawnień lub zmiana w trakcie analizy). Bez uprawnień administratora niektórych folderów systemowych nie da się odczytać: to narzędzie ich nie żąda.`,
        enlacesDuros: (n: number) =>
          `${plural(n, 'dodatkowa nazwa', 'dodatkowe nazwy', 'dodatkowych nazw')} plików z twardymi dowiązaniami nie została policzona dwukrotnie.`,
        enlacesDurosIncompleto:
          'Twardych dowiązań było tak wiele, że rejestr się zapełnił: w sumie jakiś plik może być policzony dwa razy.',
        truncado: 'Osiągnięto maksymalną głębokość: niektóre foldery nie zostały policzone.',
        tamanoLogico:
          'Rozmiary są logiczne (to, co zgłasza każdy plik), a nie zajęte miejsce na dysku: pliki OneDrive tylko online, pliki skompresowane i rzadkie mogą się różnić.',
        verEnlaces: 'Pokaż dowiązania, za którymi nie podążono',
      },
      limpieza: {
        titulo: 'Zwolnij miejsce',
        texto:
          'To narzędzie tylko mierzy. Aby usunąć pliki tymczasowe i odtwarzalne pamięci podręczne lub nieużywane wersje usług, należy skorzystać z tego, co już istnieje:',
        temporales: 'Czyszczenie dysku',
        versiones: 'Nieużywane wersje (Usługi)',
      },
      vacio: {
        titulo: 'Brak analizy',
        texto:
          'Należy wybrać dysk lub folder, aby zobaczyć, co zajmuje miejsce. Nic nie jest zmieniane.',
      },
      sinContenido: {
        titulo: 'Nie ma czego liczyć',
        texto: 'Ten folder nie zawiera plików, które można odczytać.',
      },
      barras: {
        ayuda:
          'Każdy wiersz to folder lub plik w bieżącym folderze, od największego, z udziałem procentowym i rozmiarem. Kliknij folder (oznaczony ›), aby do niego wejść, a wróć przyciskiem „Poziom wyżej” lub ścieżką u góry. Pierścień tylko podsumowuje podział.',
        resto: (n: string, total: string) => `Oraz ${n} mniejszych elementów (łącznie ${total})`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Porównuje dwa foldery, niczego w nich nie zmieniając',
      explicacion:
        'Porównuje dwa foldery, niczego w nich nie zmieniając: co jest tylko w jednym, tylko w drugim i co się różni. Nie podąża za dowiązaniami i działa w osobnym procesie.',
      carpetaA: 'Folder A',
      carpetaB: 'Folder B',
      elegir: 'Wybierz folder',
      sinElegir: 'Nie wybrano',
      comparar: 'Porównaj',
      comparando: 'Porównywanie…',
      cancelar: 'Anuluj',
      cancelada: 'Porównanie anulowane.',
      iguales: 'Oba foldery są takie same.',
      grupoSoloA: 'Tylko w A',
      grupoSoloB: 'Tylko w B',
      grupoDistintos: 'Różne',
      grupo: (nombre: string, n: number) => `${nombre} (${n})`,
      vacio: 'Brak',
      resumen: (a: number, b: number, iguales: number) =>
        `A: plików ${a} · B: plików ${b} · identycznych ${iguales}`,
      truncado: 'Osiągnięto limit (pliki, głębokość lub rozmiar): lista nie jest kompletna.',
      recortado: (mostrados: number, total: number) =>
        `Plików jest więcej, niż pokazano (${mostrados} z ${total}).`,
      sinComparar: (n: number) =>
        `${plural(n, 'duży plik', 'duże pliki', 'dużych plików')} o tym samym rozmiarze nie porównano według zawartości.`,
      omitidos: (n: number) =>
        `${plural(n, 'dowiązanie, punkt połączenia lub element specjalny pominięto', 'dowiązania, punkty połączenia lub elementy specjalne pominięto', 'dowiązań, punktów połączenia lub elementów specjalnych pominięto')}.`,
      motivoTamano: 'inny rozmiar',
      motivoContenido: 'ten sam rozmiar, inna zawartość',
      tamano: (a: string, b: string) => `A: ${a} · B: ${b}`,
      elegirArchivo: 'Należy wybrać z listy plik „różny”, aby zobaczyć jego różnicę.',
      soloEnUno: (lado: string) => `Ten plik istnieje tylko w ${lado}.`,
      cargando: 'Odczytywanie plików…',
      binario: 'Pliki są różne, ale nie są tekstowe: różnica nie jest pokazywana.',
      sensible:
        'Plik wrażliwy (.env, klucze lub prawdziwe dane): jest inny, ale jego zawartość nie jest pokazywana. Można go otworzyć w edytorze, który poprosi o wzmocnione potwierdzenie.',
      tope: (kb: number) =>
        `Pliki są różne, ale przekraczają ${kb} KB: różnica tekstowa nie jest pokazywana.`,
      demasiadoDistinto:
        'Pliki różnią się tak bardzo, że różnica wiersz po wierszu nie jest pokazywana.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'mieszane zakończenia wierszy',
        ninguno: 'bez zakończeń wierszy',
      },
      saltosDistintos: (a: string, b: string) =>
        `Zakończenia wierszy: A używa ${a}, a B używa ${b}.`,
      soloSaltos:
        'Tekst wierszy jest taki sam: zmieniają się tylko zakończenia wierszy (także to na końcu pliku) lub BOM.',
      resumenArchivo: (agregadas: number, quitadas: number) =>
        `${plural(agregadas, 'wiersz dodany', 'wiersze dodane', 'wierszy dodanych')}, ${quitadas} usuniętych`,
      truncadoArchivo: 'Pokazano tylko pierwsze wiersze.',
      lineasIguales: (n: number) => `… identycznych wierszy: ${n} …`,
      abrirA: 'Otwórz A w edytorze',
      abrirB: 'Otwórz B w edytorze',
      atajos: '↑ ↓ — przesuwanie, Enter — zobacz różnicę, Esc — anulowanie.',
      listaAria: (grupo: string) => `Pliki: ${grupo}`,
      detalleAria: 'Różnice plików',
    },
    clienteHttp: {
      mas: 'Więcej',
      pestanas: {
        etiqueta: 'Sekcje klienta HTTP',
        peticion: 'Żądanie',
        coleccion: 'Kolekcja',
        historial: 'Historia',
        entornos: 'Środowiska',
      },
      entorno: 'Środowisko',
      sinEntorno: 'Bez środowiska',
      metodo: 'Metoda',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/path lub {{base}}/path',
      enviar: 'Wyślij',
      enviarAtajo: 'Wyślij (Ctrl+Enter)',
      cancelar: 'Anuluj',
      nueva: 'Nowe',
      guardar: 'Zapisz w kolekcji',
      nombre: 'Nazwa',
      nombrePlaceholder: 'Nazwa żądania',
      guardada: 'Żądanie zapisane',
      ayudaVariables: 'Należy użyć {{variable}}, aby pobierać wartości z wybranego środowiska.',
      secciones: {
        params: 'Parametry',
        cabeceras: 'Nagłówki',
        cuerpo: 'Treść',
        auth: 'Uwierzytelnianie',
        opciones: 'Opcje',
      },
      par: {
        clave: 'Nazwa',
        valor: 'Wartość',
        agregar: 'Dodaj wiersz',
        quitar: 'Usuń wiersz',
        activa: 'Wiersz włączony',
        falta: 'Brakuje sekretu: należy wpisać go, aby móc wysłać.',
      },
      cuerpo: {
        tipo: 'Typ treści',
        ninguno: 'Brak',
        json: 'JSON',
        form: 'Formularz (urlencoded)',
        multipart: 'Multipart (tylko tekst)',
        raw: 'Surowy tekst',
        tipoContenido: 'Content-Type',
        texto: 'Zawartość',
        multipartAyuda: 'Tylko pola tekstowe: pliki z dysku nie są wysyłane.',
      },
      auth: {
        tipo: 'Typ',
        ninguna: 'Brak',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'Klucz API',
        token: 'Token',
        usuario: 'Użytkownik',
        clave: 'Hasło',
        nombre: 'Nazwa nagłówka lub parametru',
        en: 'Wyślij w',
        cabecera: 'Nagłówku',
        query: 'Ciągu zapytania',
        ayuda:
          'Wartość jest przechowywana zaszyfrowana przez system; kolekcja, historia i środowiska zachowują tylko odwołanie do niej.',
      },
      secreto: {
        guardado: 'Zapisano (zaszyfrowane). Należy wpisać, aby zastąpić.',
        mostrar: 'Pokaż',
        ocultar: 'Ukryj',
        quitar: 'Usuń',
        valor: 'Zapisana wartość',
        porNombre: 'Zostanie zapisana zaszyfrowana, ponieważ nazwa wygląda na sekret.',
      },
      opciones: {
        plazo: 'Limit czasu (sekundy)',
        plazoAyuda: 'Od 1 do 120 sekund.',
        ignorarCert: 'Ignoruj błędy certyfikatu dla tego żądania',
        ignorarAviso:
          'Niebezpieczne: połączenie nie jest już weryfikowane. Dotyczy tylko tego żądania i jego hosta. Strony WolfCore .test są już weryfikowane własnym urzędem certyfikacji.',
        limites:
          'Odpowiedź do 10 MB i najwyżej 10 przekierowań. Bez zapisanych plików cookie i bez proxy systemowego.',
      },
      respuesta: {
        enviando: 'Wysyłanie…',
        estado: 'Status',
        tiempo: 'Czas',
        tamano: 'Rozmiar',
        cuerpo: 'Treść',
        cabeceras: 'Nagłówki',
        redirecciones: 'Przekierowania',
        vacioTitulo: 'Brak odpowiedzi',
        vacioTexto: 'Należy wpisać adres URL i nacisnąć Wyślij. Żądanie wychodzi z WolfCore Dev.',
        binario: (bytes: number, tipo: string) =>
          `Dane binarne, ${bytes} bajtów, typ ${tipo || 'nieznany'}.`,
        sinCuerpo: 'Odpowiedź nie ma treści.',
        truncada: 'Odpowiedź przekroczyła 10 MB: została obcięta i jest niekompletna.',
        parcial: (mostrados: number) => `Pokazano pierwsze ${mostrados} znaków.`,
        sinRedirecciones: 'Nie było przekierowań.',
        salto: (n: number) => `Przeskok ${n}`,
        urlFinal: 'Końcowy URL',
        certIgnorado: 'Błędy certyfikatu zostały zignorowane dla tego żądania.',
        caWolf: 'Zweryfikowano urzędem certyfikacji WolfCore Dev.',
        copiar: 'Kopiuj treść',
        copiado: 'Treść skopiowana',
        formato: 'Sformatowany JSON',
        crudo: 'Tekst oryginalny',
      },
      curl: {
        copiar: 'Kopiuj jako curl',
        incluir: 'Dołącz dane uwierzytelniające',
        incluirAyuda:
          'Bez zaznaczenia wartości tajne wychodzą jako <secreto>. Po zaznaczeniu polecenie zawiera prawdziwe dane uwierzytelniające.',
        copiado: 'Polecenie curl skopiowane',
        importar: 'Importuj curl',
        importarTitulo: 'Importuj polecenie curl',
        importarAyuda:
          'Należy wkleić polecenie curl. Jest czytane tylko jako tekst: nic nie jest uruchamiane. Dane uwierzytelniające trafiają do zaszyfrowanego magazynu.',
        importarPlaceholder:
          "curl -X POST https://api.example.test/path -H 'Accept: application/json'",
        importarBoton: 'Importuj',
        importada: 'Żądanie zaimportowane do kolekcji',
        avisos: {
          opcion_ignorada: (d: string) => `Opcja zignorowana: ${d}`,
          archivo_ignorado: (d: string) => `Pliki z dysku nie są odczytywane: ${d}`,
          inseguro_ignorado:
            '-k/--insecure zignorowano. Jeśli jest potrzebna, należy włączyć ręcznie „Ignoruj błędy certyfikatu”.',
          comando_cortado:
            'Wszystko, co następuje po operatorze powłoki (|, ;, &, >), zostało zignorowane.',
          sin_evaluar:
            'Tekst zawierał $(…), odwrócone apostrofy lub zmienne powłoki: nie są wartościowane i pozostają tekstem.',
          url_sin_esquema: 'Adres URL nie miał schematu: użyto http://.',
          varias_urls: (d: string) => `Zignorowano dodatkowy argument: ${d}`,
          cabecera_invalida: (d: string) => `Zignorowano nieprawidłowy nagłówek: ${d}`,
          secretos_guardados:
            'Zaimportowane dane uwierzytelniające zapisano zaszyfrowane; kolekcja zachowuje tylko odwołanie do nich.',
        },
      },
      coleccion: {
        vacioTitulo: 'Kolekcja jest pusta',
        vacioTexto: 'Należy zapisać żądanie lub zaimportować polecenie curl, aby mieć je pod ręką.',
        abrir: 'Otwórz',
        borrar: 'Usuń',
        borrada: 'Żądanie usunięte',
      },
      historial: {
        vacioTitulo: 'Brak historii',
        vacioTexto:
          'Ostatnie 100 żądań zostaje tutaj, bez danych uwierzytelniających: nagłówki wrażliwe pokazują się jako ***.',
        abrir: 'Otwórz',
        limpiar: 'Wyczyść historię',
        sinRespuesta: 'Brak odpowiedzi',
      },
      entornos: {
        vacioTitulo: 'Brak środowisk',
        vacioTexto:
          'Środowisko definiuje zmienne, takie jak {{base}} czy {{token}}. Oznaczone jako tajne są przechowywane zaszyfrowane.',
        nuevo: 'Nowe środowisko',
        nombre: 'Nazwa środowiska',
        variable: 'Zmienna',
        valor: 'Wartość',
        secreta: 'Tajna',
        agregar: 'Dodaj zmienną',
        quitar: 'Usuń zmienną',
        guardar: 'Zapisz środowisko',
        guardado: 'Środowisko zapisane',
        borrar: 'Usuń środowisko',
        borrado: 'Środowisko usunięte',
        usar: 'Użyj tego środowiska',
        activo: 'Aktywne',
        sinNombre: 'Należy wpisać nazwę środowiska.',
      },
    },
    imagenes: {
      accionRedimensionar: 'Zmień rozmiar',
      accionVectorizar: 'Wektoryzuj do SVG',
      accionMejorar: 'Popraw za pomocą AI',
      redimModo: 'Jak zmienić rozmiar',
      porPixeles: 'W pikselach',
      porPorcentaje: 'W procentach',
      porDpi: 'Według DPI',
      anchoPx: 'Szerokość (px)',
      altoPx: 'Wysokość (px)',
      mantener: 'Zachowaj proporcje',
      porcentajeEtiqueta: 'Procent',
      dpiOrigen: 'Źródłowe DPI',
      dpiDestino: 'Docelowe DPI',
      sufijoEtiqueta: 'Przyrostek kopii',
      copiaAviso: (s) =>
        `Obok oryginału zapisywana jest kopia z przyrostkiem „${s}”. Oryginał nigdy nie jest zmieniany ani nadpisywany; jeśli nazwa już istnieje, dodawane jest (1).`,
      tamanoResultado: (a, b) => `Wynik: ${a}×${b} px`,
      redimensionar: 'Zmień rozmiar',
      redimensionando: 'Zmiana rozmiaru…',
      elegirLote: 'Wybierz kilka obrazów…',
      loteElegidas: (n) => (n === 1 ? 'Wybrano 1 obraz' : `Wybrano obrazów: ${n}`),
      loteProgreso: (h, total) => `Obraz ${h} z ${total}`,
      loteResumen: (ok, mal) =>
        mal === 0
          ? `Gotowe: utworzono kopii: ${ok}.`
          : `Gotowe: utworzono kopii: ${ok}, z błędem: ${mal}.`,
      detener: 'Zatrzymaj',
      copiaCreada: (archivo) => `Utworzono kopię: ${archivo}`,
      midiendo: 'Mierzenie szybkości tego komputera…',
      tiempoEstimado: (d) => `Szacowany czas: ${d}`,
      colores: 'Kolory',
      detalle: 'Szczegółowość',
      detalleBajo: 'Niska',
      detalleMedio: 'Średnia',
      detalleAlto: 'Wysoka',
      vectorizar: 'Wektoryzuj',
      vectorizando: 'Śledzenie…',
      vectorAviso:
        'Przed śledzeniem obraz jest zmniejszany do 1200 px dłuższego boku. Dobrze sprawdza się przy logotypach, rysunkach i zrzutach ekranu z małą liczbą kolorów; fotografia wypada mało wiernie, a plik może być duży.',
      trazados: (n) => `Ścieżek: ${n}`,
      guardarSvg: 'Zapisz SVG',
      errorVectorizar: 'Nie udało się zwektoryzować tego obrazu (może mieć zbyt wiele szczegółów).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Współczynnik',
      mejoraTipo: 'Rodzaj obrazu',
      tipoFoto: 'Zdjęcie',
      tipoDibujo: 'Rysunek',
      mejoraConIa: (gpu) =>
        `AI zostanie uruchomiona na Państwa karcie graficznej (${gpu}). Nic nie opuszcza tego komputera.`,
      avisoNoInstalada:
        'Program do poprawy jakości za pomocą AI nie jest zainstalowany. Do tego czasu używana jest metoda klasyczna (Lanczos): powiększa obraz, ale to NIE jest AI i nie dodaje nowych szczegółów.',
      avisoSinGpu:
        'Nie znaleziono karty graficznej zgodnej z Vulkan. Używana jest metoda klasyczna (Lanczos): powiększa obraz, ale to NIE jest AI i nie dodaje nowych szczegółów.',
      avisoAlterada:
        'Program do poprawy jakości zmienił się po instalacji i nie jest używany. Używana jest metoda klasyczna (Lanczos): powiększa obraz, ale to NIE jest AI.',
      mejoraDescarga:
        'Opcjonalne pobranie oficjalnego programu (wydanie projektu w serwisie GitHub), zweryfikowane odciskiem SHA-256. Zajmuje kilka MB, a Państwa obrazy nie opuszczają komputera.',
      instalarMejora: 'Zainstaluj program do poprawy jakości',
      instalandoMejora: 'Instalowanie…',
      mejoraHonesta:
        'AI dodaje wiarygodne szczegóły; nie odzyskuje tego, czego obraz nie zawierał. Przy drobnym tekście lub twarzach może wymyślać rysy: proszę sprawdzić wynik.',
      mejorar: 'Popraw',
      mejorando: 'Poprawianie…',
      cancelarMejora: 'Anuluj',
      mejoraCancelada: 'Poprawa anulowana.',
      resultadoIa: (s) => `Poprawiono za pomocą AI w ${s} s.`,
      resultadoClasico: 'Powiększono metodą klasyczną (Lanczos). To nie jest AI.',
      sufijoMejorada: '-enhanced',
      nombreCaptura: 'screenshot',
    },
    nit: {
      explicacionResumen: 'Jak obliczana jest cyfra kontrolna',
      explicacion:
        'DIAN mnoży każdą cyfrę NIT, od prawej do lewej, przez 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 i 71, sumuje iloczyny i dzieli przez 11. Jeśli reszta wynosi 0 lub 1, to jest cyfra kontrolna; w przeciwnym razie cyfra to 11 minus reszta. Obliczenie odbywa się tutaj: RUT nie jest sprawdzany.',
      etiqueta: 'NIT (bez cyfry kontrolnej)',
      marcador: 'Np. 800.197.268',
      formatos:
        'Można wpisać z kropkami, przecinkami lub spacjami. Jeśli dodasz myślnik i cyfrę (800197268-4), ta cyfra zostanie sprawdzona.',
      dv: 'Cyfra kontrolna',
      completo: 'Pełny NIT',
      copiar: 'Kopiuj NIT',
      copiarSinPuntos: (nit) => `Kopiuj ${nit}`,
      dvCorrecto: (dv) => `Wpisana cyfra (${dv}) jest poprawna.`,
      dvIncorrecto: (escrito, correcto) =>
        `Wpisana cyfra (${escrito}) się nie zgadza: poprawna to ${correcto}.`,
      errores: {
        caracteres:
          'Wpisz tylko cyfry (dozwolone są kropki, przecinki, spacje i myślnik przed cyfrą kontrolną).',
        largo: 'NIT ma najwyżej 15 cyfr.',
        dv: 'Po myślniku jest tylko jedna cyfra.',
      },
      calculoTitulo: 'Pokaż obliczenie',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. ${suma} podzielone przez 11 daje resztę ${residuo}, więc cyfra to ${dv}.`,
      cedulaTitulo: 'Cédula (dowód osobisty) nie ma cyfry kontrolnej.',
      cedula:
        'Cyfra kontrolna istnieje tylko dla NIT. Nawet gdy osoba fizyczna używa numeru cédula jako NIT, cyfra należy do NIT (widnieje w RUT), a nie do cédula.',
      privacidad: 'Nic z tego, co wpiszesz, nie opuszcza komputera ani nie jest zapisywane.',
    },
    listaComas: {
      explicacionResumen: 'Do czego służy',
      explicacion:
        'Wklej kolumnę z Excela (jeden element w wierszu), a otrzymasz wartości rozdzielone przecinkami, gotowe do zapytania SQL (WHERE id IN (…)) lub komórki. Jeśli wkleisz tekst rozdzielony przecinkami, średnikami lub tabulatorami, zamieni go na listę, jeden element w wierszu. Kierunek wykrywa się sam, a wszystko jest konwertowane tutaj, bez połączenia.',
      ejemplo:
        'Przykład: kolumna z 101, 102 i 103 zmienia się w „101,102,103”; z opcją „Otocz IN ( … )” w „IN (101,102,103)”, gotowe do wklejenia w WHERE.',
      probarEjemplo: 'Wypróbuj przykład',
      entrada: 'Tekst wejściowy',
      marcador: 'Wklej tutaj kolumnę z Excela lub tekst rozdzielony przecinkami',
      salida: 'Wynik',
      formas: {
        lineas: 'jeden w wierszu',
        tabulador: 'rozdzielony tabulatorami',
        puntoComa: 'rozdzielony średnikami',
        punto: 'rozdzielone kropkami',
        coma: 'rozdzielony przecinkami',
        uno: 'jeden element',
        vacio: 'pusty',
      },
      direcciones: {
        aComas: 'lista → rozdzielone przecinkami',
        aLista: 'rozdzielone → lista (jeden w wierszu)',
      },
      estado: (forma, direccion) => `Wejście: ${forma}. Konwersja: ${direccion}.`,
      forzada: '(wybrane ręcznie)',
      invertir: 'Odwróć kierunek',
      automatica: 'Kierunek automatyczny',
      intercambiar: 'Zamień',
      opciones: {
        separador: 'Separator',
        comillas: 'Cudzysłowy',
        escapar: "Podwajaj wewnętrzne cudzysłowy (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Usuń duplikaty',
        quitarVacios: 'Usuń puste',
        recortar: 'Usuń spacje',
        ordenar: 'Sortuj',
        envolverIn: 'Otocz IN ( … ) dla SQL',
      },
      separadores: {
        coma: 'Przecinek (,)',
        comaEspacio: 'Przecinek i spacja (, )',
        puntoComa: 'Średnik (;)',
        punto: 'Kropka (.)',
        tabulador: 'Tabulator',
        saltoLinea: 'Nowy wiersz',
      },
      comillasOpciones: {
        auto: 'Automatyczne',
        ninguna: 'Brak',
        simples: "Pojedyncze ('SQL')",
        dobles: 'Podwójne (")',
      },
      numeros:
        'Wszystkie elementy są liczbami: przy „Automatyczne” i w trybie SQL są bez cudzysłowów. Wybierz „Pojedyncze”, jeśli kolumna zawiera tekst.',
      elementos: (n) => `Elementy: ${n}`,
      duplicados: (n) => `Usunięte duplikaty: ${n}`,
      vacios: (n) => `Usunięte puste: ${n}`,
      copiar: 'Kopiuj wynik',
      sinResultado: 'Wpisz lub wklej tekst powyżej.',
      privacidad:
        'Wszystko jest konwertowane na tym komputerze: nic go nie opuszcza ani nie jest zapisywane.',
    },
    aparienciaTerm: {
      titulo: 'Efekt akrylu i krycie',
      ayuda:
        'Zmienia się w ustawieniach domyślnych wszystkich profili Windows Terminal (useAcrylic i opacity). Zmianę widać przed zapisem, zostaje kopia z datą i zmieniane są tylko te dwa klucze.',
      sinTerminal:
        'Nie znaleziono ustawień Windows Terminal: nie jest zainstalowany lub nigdy nie był otwierany. Zainstaluj go ze sklepu Microsoft Store, otwórz raz i wróć tutaj.',
      acrilico: 'Efekt akrylu (półprzezroczyste, rozmyte tło)',
      opacidad: (n) => `Krycie: ${n}%`,
      muestraNota: 'Przybliżony podgląd: prawdziwy terminal zależy od Windows i tła pulpitu.',
      actual: (acrilico, opacidad) => `Teraz: akryl ${acrilico}, krycie ${opacidad}%`,
      si: 'tak',
      no: 'nie',
      sinArchivo: 'Nie zainstalowany lub nigdy nie otwierany.',
      noEditable: 'Jego settings.json nie da się bezpiecznie edytować: nie jest zmieniany.',
      aplicar: (nombre) => `Zastosuj w ${nombre}`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `Sprawdzanie trwa ${s} s. Kontrola zapory i antywirusa może potrwać do 15 sekund.`,
    perfilesFirewall: {
      Private: 'prywatny',
      Public: 'publiczny',
      Domain: 'domenowy',
      Any: 'dowolny',
    },
    revisiones: {
      virtualizacion: 'Odizolowane środowisko',
      discos: 'Kondycja dysków',
    },
    evidencias: {
      proceso_aislado: 'Pakiet: {paquete}',
      copia_aislada: 'Odizolowana kopia: {ruta}',
      disco_modelo: '{modelo} (dysk {numero})',
      disco_estado: 'System Windows zgłasza stan {estado}.',
      disco_operacional: 'Stan operacyjny: {estado}.',
      disco_errores: 'Nieskorygowane błędy: {lectura} odczytu i {escritura} zapisu.',
      disco_prediccion: 'Dysk przewiduje awarię (SMART).',
      disco_desgaste: 'Zużycie {desgaste}% (próg: {umbral}%).',
      disco_temperatura: 'Temperatura {temperatura} °C (limit: {limite} °C).',
      disco_corregidos: 'Skorygowane błędy odczytu wzrosły (łącznie {cantidad}).',
      disco_repuesto:
        'Dostępna rezerwa NVMe spadła do {repuesto} % (alarm producenta jest przy {umbralRepuesto} %).',
      disco_medio: 'Dysk NVMe zarejestrował błędów nośnika i integralności danych: {medio}.',
      disco_nvme:
        'Dysk NVMe zgłosił własne ostrzeżenie krytyczne (mała rezerwa, temperatura, obniżona niezawodność lub tylko do odczytu).',
      texto: '{texto}',
      puerto_dueno: 'Port {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Port {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Zarezerwowany zakres {desde}-{hasta} (obejmuje {puerto})',
      ca_vencida: 'Urząd certyfikacji wygasł {dias} dni temu',
      ca_por_vencer: 'Urząd certyfikacji wygasa za {dias} dni',
      certificado_vencido: 'Certyfikat dla {dominio} wygasł {dias} dni temu',
      certificado_por_vencer: 'Certyfikat dla {dominio} wygasa za {dias} dni',
      firefox_perfiles: 'Profile Firefoksa bez zaufania:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (otwarty)',
      firefox_perfil_fuera: '{perfil} (poza folderem Firefoksa)',
      hosts_ilegible: '{ruta}: nie udało się odczytać ({motivo})',
      hosts_codificacion: '{ruta}: kodowanie {codificacion}',
      hosts_bloques: '{ruta}: bloków WolfCore Dev — {bloques}',
      hosts_sin_cierre: '{ruta}: blok WolfCore Dev nie ma znacznika zamykającego',
      hosts_faltan: 'Brakuje w hosts: {dominios}',
      hosts_solo_lectura: '{ruta}: atrybut tylko do odczytu',
      path_repetidas: 'Powtórzone: {entradas}',
      path_delante: '{entrada} występuje przed narzędziami WolfCore Dev i zawiera także {programa}',
      antivirus_sin_leer:
        'Antywirus jest aktywny; nie udało się odczytać jego wykluczeń (potrzebny administrator).',
      antivirus_sin_exclusion:
        'Antywirus jest aktywny, a folder danych WolfCore Dev nie jest wykluczony.',
      enlazador_ausente: 'Nie znaleziono narzędzi C++ z Visual Studio Build Tools.',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) nie jest zainstalowany.',
      firewall_no_comprobado:
        'Nie udało się odczytać reguł zapory (może być potrzebny administrator).',
      firewall_reglas: 'WolfCore Dev: {propias} · Pozostałości po testach WolfCore: {pruebas}',
      firewall_acotadas: 'Reguły ograniczone do sieci lokalnej:',
      firewall_ajenas: 'Reguły innych programów:',
      firewall_quitadas: 'Usunięte reguły, które można przywrócić:',
    },
    ver: 'Zobacz',
    verPuertos: 'Zobacz porty',
    detalle: {
      encontrado: 'Co wykryto',
      significa: 'Co to oznacza',
      arreglo: 'Jak to naprawić',
      sinDetalle: 'Sprawdzenie nie zachowało szczegółów poza powyższym komunikatem.',
      accesos: 'Skróty',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Inny program już nasłuchuje na porcie używanym przez tę usługę WolfCore Dev, więc usługa nie może z niego korzystać.',
        arreglo:
          'Należy zamknąć ten program, jeśli nie jest potrzebny, a jeśli jest — przenieść port WolfCore Dev na wolny za pomocą naprawy z tego komunikatu (drugi program nie jest zmieniany).',
      },
      proyecto: {
        significa:
          'Projekt wymaga wersji, która nie jest zainstalowana, albo jeden z jego procesów zatrzymał się z błędem, więc nie otwiera się w przeglądarce.',
        arreglo:
          'Użyj naprawy: WolfCore Dev instaluje wersję z oficjalną sumą kontrolną, uruchamia to, czego potrzebuje projekt, startuje jego procesy i sprawdza, czy się otwiera. Jeśli coś nadal nie działa, odnośnik do projektu przeniesie Cię do jego karty.',
      },
      puertoHuerfano: {
        significa:
          'Proces WolfCore Dev (z jego folderu danych) pozostał otwarty po nagłym zamknięciu i trzyma port, więc usługa nie może go użyć.',
        arreglo: 'Kliknij Napraw: WolfCore Dev zamknie ten proces i ponownie uruchomi usługę.',
      },
      puertoMismo: {
        significa:
          'Usługa jest już uruchomiona poza WolfCore Dev (uruchomił ją użytkownik lub inne narzędzie): działa, ale WolfCore Dev nią nie zarządza. To nie jest awaria.',
        arreglo:
          'Można z niej korzystać w obecnej postaci albo ją zamknąć, aby zarządzał nią WolfCore Dev.',
      },
      puertoReservado: {
        significa:
          'System Windows zarezerwował zakres portów (Hyper-V, WSL lub Docker), a port tej usługi mieści się w tym zakresie: żaden program nie może z niego korzystać, dopóki trwa rezerwacja.',
        arreglo:
          'Należy przenieść port WolfCore Dev poza ten zakres za pomocą naprawy z tego komunikatu; zwolnienie zakresu zależy od użytkownika i wymaga wykonania wyświetlonego polecenia.',
      },
      ca: {
        significa:
          'Urząd certyfikacji WolfCore Dev podpisuje certyfikaty HTTPS lokalnych stron: jeśli wygaśnie, przeglądarki przestaną im ufać.',
        arreglo:
          'Należy użyć naprawy, aby utworzyć nowy urząd certyfikacji, dodać go do zaufanych w systemie Windows i ponownie wystawić certyfikaty (wcześniej zapisywana jest kopia).',
      },
      certificado: {
        significa:
          'Certyfikat HTTPS lokalnej strony wkrótce wygaśnie lub już wygasł: przeglądarka wyświetli ostrzeżenie o zabezpieczeniach podczas jej otwierania.',
        arreglo:
          'Należy użyć naprawy, aby ponownie wystawić certyfikaty stron i przeładować Nginx.',
      },
      hosts: {
        significa:
          'WolfCore Dev rejestruje domeny stron w pliku hosts systemu Windows, aby przeglądarka mogła je znaleźć: jeśli blok jest nieobecny, uszkodzony lub nie można go zapisać, te domeny przestaną się otwierać.',
        arreglo:
          'Należy użyć naprawy, jeśli jest dostępna: przepisuje ona wyłącznie blok WolfCore Dev, wcześniej zapisując kopię, i nie zmienia cudzych wierszy.',
      },
      firefox: {
        significa:
          'Firefox korzysta z własnego magazynu certyfikatów i nie ufa urzędowi certyfikacji WolfCore Dev, więc na stronach HTTPS wyświetli ostrzeżenie.',
        arreglo:
          'Należy włączyć zaufanie w profilach Firefoksa za pomocą naprawy z tego komunikatu; najpierw trzeba zamknąć Firefoksa, ponieważ otwarte profile są pomijane.',
      },
      pathDuplicados: {
        significa:
          'Zmienna PATH użytkownika zawiera powtórzone wpisy WolfCore Dev: nic się nie psuje, ale robi się bałagan.',
        arreglo:
          'Należy użyć naprawy: usuwa ona tylko powtórzone wpisy WolfCore Dev, zapisując kopię poprzedniej wartości; wpisy innych programów nie są zmieniane.',
      },
      pathAjeno: {
        significa:
          'Inny folder z tym samym programem znajduje się w zmiennej PATH przed folderem WolfCore Dev, więc terminale używają tamtej wersji, a nie wersji WolfCore Dev.',
        arreglo:
          'WolfCore Dev nie zmienia tego samodzielnie: jeśli użytkownik woli wersję WolfCore Dev, powinien przenieść lub usunąć ten wpis w zmiennych środowiskowych systemu Windows.',
      },
      disco: {
        significa:
          'System Windows lub sam dysk zgłaszają oznaki awarii lub zużycia (stan, niepoprawione błędy, przewidywanie awarii, zużycie lub temperatura). WolfCore Dev tylko o tym informuje: nigdy nie zmienia dysku.',
        arreglo:
          'Należy jak najszybciej wykonać kopię zapasową ważnych danych, zwłaszcza gdy stan jest krytyczny, i sprawdzić każdy sygnał w narzędziu do kontroli kondycji dysków. WolfCore Dev nie naprawia dysków.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev działa wewnątrz odizolowanej kopii (pakiet MSIX), na przykład uruchomiony z terminala innej aplikacji: jego dane są zapisywane w tej kopii, a nie w rzeczywistym folderze.',
        arreglo: 'Należy go zamknąć i otworzyć z menu Start systemu Windows.',
      },
      copiaAislada: {
        significa:
          'Pozostała odizolowana kopia danych WolfCore Dev z czasu, gdy działał wewnątrz pakietu MSIX: to nie jest rzeczywisty folder i może zawierać stare dane.',
        arreglo:
          'Należy sprawdzić folder wskazany powyżej i usunąć go ręcznie, jeśli nie jest potrzebny; WolfCore Dev nie usuwa go samodzielnie.',
      },
      vcredist: {
        significa:
          'Brakuje pakietu Microsoft Visual C++ 2015-2022 (x64), którego PHP i inne usługi potrzebują do uruchomienia.',
        arreglo:
          'Należy użyć naprawy, aby zainstalować go za pomocą winget (instalator Microsoft prosi o własne uprawnienia), albo zainstalować go ręcznie ze strony Microsoft.',
      },
      enlazador: {
        significa:
          'Rust jest zainstalowany, ale brakuje narzędzi C++ z pakietu Visual Studio Build Tools (konsolidatora MSVC): cargo nie będzie mógł konsolidować budowanych programów.',
        arreglo:
          'Należy zainstalować Build Tools z narzędziami C++ za pomocą wyświetlonego polecenia; zajmują kilka GB i wymagają uprawnień administratora, dlatego decyzja należy do użytkownika.',
      },
      antivirus: {
        significa:
          'Program antywirusowy skanuje każdy plik, który PHP i usługi odczytują w folderze danych WolfCore Dev, więc mogą one uruchamiać się wolniej.',
        arreglo:
          'Należy dodać folder danych do wyjątków programu antywirusowego za pomocą wyświetlonego polecenia; WolfCore Dev nie robi tego samodzielnie.',
      },
      fwReglas: {
        significa:
          'System Windows utworzył reguły zezwalające programom WolfCore Dev (nginx, PHP lub bazom danych) na odbieranie połączeń z sieci, gdy zaakceptowano komunikat zapory: te programy są otwarte na inne komputery.',
        arreglo:
          'Należy użyć naprawy, aby usunąć zaznaczone reguły, jedna po drugiej; zapisywana jest chroniona kopia umożliwiająca ich ponowne utworzenie, a reguły innych programów nigdy nie są zmieniane. Wymaga uprawnień administratora.',
      },
      fwNoComprobado: {
        significa:
          'Nie udało się odczytać reguł Zapory systemu Windows, więc nie wiadomo, czy jakikolwiek program WolfCore Dev jest otwarty na sieć.',
        arreglo:
          'Należy sprawdzić ponownie; jeśli nic się nie zmieni, do ich odczytania mogą być potrzebne uprawnienia administratora. W międzyczasie można je zobaczyć w Zaporze Windows Defender z zabezpieczeniami zaawansowanymi.',
      },
      fwAjenas: {
        significa:
          'Istnieją reguły przychodzące innych programów (FlyEnv, Laragon, XAMPP lub innych) dla nginx, PHP lub baz danych: nie należą one do WolfCore Dev.',
        arreglo:
          'Są tylko wyświetlane: WolfCore Dev nigdy ich nie usuwa. Jeśli nie są potrzebne, należy je usunąć samodzielnie w Zaporze Windows Defender z zabezpieczeniami zaawansowanymi.',
      },
      fwAcotadas: {
        significa:
          'Te reguły WolfCore Dev są ograniczone do sieci lokalnej (profil prywatny, podsieć lokalna i określone porty), tak jak te, które aplikacja zaleca do udostępniania strony.',
        arreglo:
          'Nie trzeba nic robić: są tylko wyświetlane. Aby zakończyć udostępnianie, należy użyć narzędzia udostępniania.',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev usunął wcześniej reguły zapory i zapisał chronioną kopię: jeśli jakiś program przestał odbierać połączenia z sieci, może to być przyczyną.',
        arreglo:
          'Należy użyć naprawy, aby ponownie utworzyć tylko zaznaczone reguły, z tymi samymi danymi, które są wyświetlane; jeśli wszystko działa, nie trzeba nic robić.',
      },
      servicio: {
        significa: 'Usługa zatrzymała się z błędem i nie obsługuje projektów.',
        arreglo:
          'Należy użyć naprawy, aby uruchomić ją ponownie; jeśli znów się nie uda, koniec jej dziennika (powyżej oraz na ekranie dzienników) wskaże przyczynę, na przykład zajęty port.',
      },
    },
    dialogo: {
      reglas: 'Dotknięte reguły: należy odznaczyć te, których nie należy ruszać.',
      sinSeleccion: 'Należy zaznaczyć co najmniej jedną regułę, aby kontynuować.',
      reglasNota:
        'Nic się nie zmieni bez potwierdzenia i uprawnienia administratora. Jeśli reguła zmieniła się po pokazaniu, zostanie pominięta.',
    },
    reparaciones: {
      firewall:
        'Usuń te przychodzące reguły zapory, jedna po drugiej, według ich dokładnej nazwy. Najpierw kopia jest zapisywana w chronionym kluczu rejestru HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos, aby można je było utworzyć ponownie. Reguły innych programów nigdy nie są ruszane.',
      firewall_restaurar:
        'Utwórz ponownie zaznaczone reguły z tym samym programem, profilem, protokołem, portami i adresami, które są pokazane, z chronionej kopii (a nie z pliku w etc/). Te programy znów będą mogły przyjmować połączenia sieciowe.',
    },
  },
  versiones: {
    soloUltima: 'Composer jest zawsze instalowany w najnowszej wersji.',
    parchePhp: {
      noBorrada: (version: string) =>
        `Nie udało się usunąć kopii ${version} (być może plik jest używany): nadal zajmuje miejsce w folderze poprawek.`,
      titulo: (rama: string, nueva: string) => `Aktualizacja PHP ${rama} do ${nueva}`,
      tituloVolver: (rama: string) => `PHP ${rama}: powrót do poprzedniej wersji`,
      cargando: 'Sprawdzanie poprawki…',
      fallaPlan: 'Nie udało się sprawdzić poprawki PHP',
      versiones: (actual: string, nueva: string) => `Bieżąca wersja ${actual}; dostępna ${nueva}.`,
      preparaTexto:
        'Jest pobierana ze zweryfikowanym odciskiem i odkładana obok. Na razie nic się nie zmienia.',
      preparar: 'Przygotuj',
      prepararFallo: 'Nie udało się przygotować poprawki',
      preparado: (actual: string) =>
        `Poprawka przygotowana obok. Państwa witryny nadal używają PHP ${actual}, dopóki Państwo nie potwierdzą zmiany.`,
      copiaHecha: 'Przed przygotowaniem aktualizacji wykonano kopię pliku php.ini i rozszerzeń.',
      extensionesCopiadas: (lista: string) =>
        `Rozszerzenia innych firm przeniesione do poprawki: ${lista}.`,
      avisosTitulo: 'Rozszerzenia, które mogą się nie załadować',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} skompilowano dla ${api}, a to PHP to ${apiPhp}: może się nie załadować. Nic nie jest włączane ani wyłączane samoczynnie.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Te witryny używają PHP ${rama} i zostaną uruchomione ponownie: ${n}`,
      sitiosMas: (n: number) => `i ${n} więcej`,
      sinSitios: (rama: string) => `Żadna witryna nie używa PHP ${rama}.`,
      enUso: 'PHP jest używane: zostanie zatrzymane i uruchomione ponownie.',
      noEnUso: 'PHP jest wyłączone: nie ma czego uruchamiać ponownie.',
      comprobacion:
        'Przed zmianą sprawdza się, czy nie działa żaden php.exe ani php-cgi.exe tej wersji, także z projektu; jeśli któryś działa, nic nie zostanie zmienione.',
      unaAnterior: (version: string) =>
        `Przechowywana jest tylko jedna poprzednia wersja: przy zmianie kopia ${version} zostanie usunięta.`,
      cambiar: (nueva: string) => `Przełącz na ${nueva}`,
      confirmarCambio: 'Potwierdź zmianę',
      deshacer:
        'Jeśli coś zawiedzie w trakcie, wszystko zostanie cofnięte, a bieżąca wersja nadal będzie działać.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} to teraz ${nueva}.`,
      volver: (anterior: string) => `Wróć do poprzedniej wersji (${anterior})`,
      confirmarVolver: 'Potwierdź powrót',
      cambioFallo: 'Nie udało się przełączyć PHP',
      seccionTitulo: 'Powrót do poprzedniej wersji PHP',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (bieżąca ${actual})`,
    },
    avisoMaven:
      'WolfCore Dev uruchamia Mavena bezpośrednio z JDK i ze względów bezpieczeństwa nie czyta .mvn/jvm.config ani zmiennej MAVEN_OPTS. Jeśli projekt ich potrzebuje, należy uruchomić Mavena z terminala.',
    avisoRuby:
      'Ruby jest instalowany bez Devkit (MSYS2) i bez ruszania PATH ani rejestru Windows: nie ma instalatora. Gemy z rozszerzeniami natywnymi bez gotowego pliku binarnego wymagają Devkit. To krok ręczny: należy otworzyć terminal z projektu i uruchomić „ridk install” (instaluje MSYS2 na tym komputerze i pobiera dane z internetu).',
    avisoJdk:
      'Maven i Gradle działają z JDK od WolfCore Dev, a żadne nie jest jeszcze zainstalowane. Należy zainstalować Javę (Temurin) z listy usług.',
    avisoMeilisearch:
      'Każda wersja minor Meilisearch ma własne dane. Po przełączeniu na inną wersję minor (na przykład z 1.58 na 1.59), jej indeksy i MEILISEARCH_KEY będą nowe: trzeba będzie ponownie zaindeksować i zaktualizować .env projektów.',
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n: number) => `Wcześniejsze poprawki (${n})`,
  },
  memoria: {
    subtitulos: {
      liviano: 'Tylko WolfCore Dev i jego usługi',
      moderado: 'Także otwarte programy, które nie są krytyczne',
      profundo: 'Do tego pamięć podręczna plików Windows',
    },
    etiqueta: 'Zwolnij pamięć',
    tituloEtiqueta: 'Zwolnij pamięć RAM',
    liberando: 'Zwalnianie…',
    niveles: {
      liviano: 'Lekki',
      moderado: 'Umiarkowany',
      profundo: 'Głęboki',
    },
    queHace: {
      liviano:
        'Zmniejsza zestaw roboczy pamięci WolfCore Dev i jego usług; system Windows wczytuje go ponownie, gdy jest potrzebny.',
      moderado:
        'To, co powyżej, oraz otwartych programów niekrytycznych; system Windows wczytuje go ponownie, gdy jest potrzebny. Żaden z nich nie zostanie zamknięty.',
      profundo:
        'To, co powyżej, oraz opróżnienie pamięci podręcznej plików i listy gotowości systemu Windows.',
    },
    requiereAdmin: 'Wymaga zgody administratora',
    calculando: 'Obliczanie…',
    noDisponible: 'Niedostępne',
    sugerencia: 'Należy wskazać poziom myszą lub zaznaczyć go, aby zobaczyć, co robi i ile zwolni.',
    liberaria: (cantidad: string) => `Zwolni ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `Zwolni do ≈ ${cantidad}`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} z procesów`,
    procesosCifraHasta: (cantidad: string) => `Do ≈ ${cantidad} z procesów`,
    listaEsperaCifra: (cantidad: string) =>
      `Lista gotowości (${cantidad}) staje się wolną pamięcią`,
    avisoPantallaTitulo: 'Wykryto pełny ekran',
    avisoPantalla:
      'Gra lub aplikacja działa na pełnym ekranie: zwalnianie pamięci może powodować przycięcia.',
    notaEstimacion:
      'To szacunek na podstawie pamięci z tej chwili: rzeczywisty wynik może się różnić. Żaden program nie zostanie zamknięty i nic nie zostanie utracone.',
    notaProfundo:
      'Programy mogą przy następnym użyciu potrzebować chwili dłużej, aby ponownie wczytać to, czego potrzebują.',
    profundoTitulo: 'Zwolnij pamięć w trybie Głębokim',
    profundoTexto:
      'Zostaną opróżnione pamięć procesów, lista gotowości i pamięć podręczna plików systemu Windows. Żaden program nie zostanie zamknięty i nic nie zostanie utracone.',
    confirmarUac:
      'System Windows wyświetli okno zgody administratora (UAC), które trzeba zaakceptować, aby kontynuować. Jeśli zostanie anulowane, opróżnione zostaną tylko procesy.',
    continuar: 'Kontynuuj',
    cancelar: 'Anuluj',
    aumentoTitulo: 'Wzrost zmierzony teraz',
    nivelAplicado: (nivel: string) => `Zastosowany poziom: ${nivel}.`,
    antes: 'Dostępna pamięć przed',
    despues: 'Dostępna pamięć po',
    aumentoDisponible: 'Wzrost dostępnej pamięci',
    aumentoLibre: 'Wzrost wolnej pamięci',
    procesos: (vaciados: number, omitidos: number) =>
      `Opróżnione procesy: ${vaciados}. Pominięte: ${omitidos}.`,
    purga: {
      hecha: 'Lista gotowości i pamięć podręczna plików zostały opróżnione.',
      cancelada: 'Zgoda administratora została anulowana: opróżniono tylko procesy.',
      tiempo:
        'Nie odpowiedziano na czas na prośbę o zgodę administratora: opróżniono tylko procesy.',
      sinCache:
        'Lista gotowości została opróżniona, ale system Windows nie mógł opróżnić pamięci podręcznej plików.',
      error: 'Nie udało się opróżnić listy gotowości: opróżniono tylko procesy.',
    },
    notaResultado:
      '„Dostępna” to pamięć wolna plus lista gotowości systemu Windows. To wartość zmierzona teraz: system Windows od razu ponownie wykorzystuje tę pamięć, więc może ona znów spaść, gdy tylko poprosi o nią inny program.',
    cerrar: 'Zamknij',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Każdy z linkiem zobaczy całą zawartość folderu. Nie udostępniaj niczego z hasłami, kluczami ani plikami .env. Do bezpiecznego udostępniania z terminem użyj Narzędzia › Udostępnij.',
      ftpTitulo: 'Udostępnianie serwera FTP (TCP)',
      ftpTcp:
        'FTP to nie web: używa TCP. Darmowy tunel cloudflared (trycloudflare.com) przekazuje tylko HTTP, więc NIE nadaje się do FTP. W ngrok potrzebujesz konta z włączonym TCP (może wymagać karty weryfikacyjnej). W cloudflared potrzebny byłby tunel na własnej domenie i po drugiej stronie cloudflared access tcp.',
      ftpClaro:
        'FTP nie jest szyfrowany: login i hasło idą przez Internet otwartym tekstem. Użyj konta testowego, które potem usuniesz, nigdy konta prawdziwego serwera.',
      ftpPasivo:
        'Ponadto FTP otwiera osobne porty danych (tryb pasywny): pojedynczy port przez tunel prawie nigdy nie wystarcza. Jeśli możesz, użyj SFTP lub udostępnij folder przez sieć.',
      ftpEjemplo: 'Przykład z ngrok (port 2121 Twojego testowego FTP):',
      titulo: 'Tunele ręcznie: polecenia według narzędzia',
      intro:
        'Wybierz narzędzie i skopiuj polecenie dla swojego przypadku. Każde polecenie udostępnia coś z komputera w Internecie: używaj go tylko tak długo, jak trzeba, i zamknij po skończeniu. WolfCore Dev nie uruchamia żadnego z nich.',
      datos: 'Wartości poleceń',
      puerto: 'Port lokalny',
      sitio: 'Witryna (.test)',
      carpeta: 'Folder',
      herramienta: 'Narzędzie tunelu',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): szybki tunel za darmo i bez konta; adres zmienia się za każdym razem.',
        ngrok: 'ngrok 3: wymaga darmowego konta i jego tokenu; ma inspektor żądań i serwer plików.',
        expose: 'Expose (Beyond Code): dla witryn .test w PHP i Laravel; wymaga konta.',
        tailscale:
          'Tailscale: „serve” udostępnia tylko urządzeniom w Twojej sieci prywatnej; „funnel” publikuje w Internecie.',
      },
      casos: {
        puerto: {
          titulo: 'Udostępnić port lokalny',
          texto:
            'Aplikacja, która już nasłuchuje na 127.0.0.1 (Vite, Laravel z artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Udostępnić witrynę .test',
          texto:
            'Witryna Apache lub Nginx z domeną .test: serwer musi dostać nagłówek Host z tą nazwą.',
        },
        carpeta: {
          titulo: 'Udostępnić folder lub plik',
          texto:
            'Aby pozwolić pobierać pliki. Do udostępniania tylko do odczytu i z terminem użyj Narzędzia › Udostępnij.',
        },
        clave: {
          titulo: 'Z hasłem',
          texto: 'Kto otworzy link, musi się najpierw uwierzytelnić.',
        },
        prueba: {
          titulo: 'Szybko otworzyć port testowy',
          texto: 'Minimalny serwer do sprawdzenia, czy tunel działa, i jego tunel.',
        },
        estado: {
          titulo: 'Zobaczyć stan lub inspektor',
          texto: 'Które tunele są otwarte i jakie żądania przychodzą.',
        },
        cerrar: {
          titulo: 'Zamknąć',
          texto: 'Po skończeniu zamknij tunel, aby przestał być dostępny.',
        },
      },
      notas: {
        cfUrl: 'Wypisuje adres *.trycloudflare.com, który zmienia się przy każdym uruchomieniu.',
        cfHost:
          '--http-host-header przepisuje nagłówek Host, aby Apache lub Nginx podały tę witrynę.',
        servidorLocal:
          '1. Udostępnij folder na porcie lokalnym (tylko 127.0.0.1; wymaga Node.js). 2. Otwórz tunel do tego portu:',
        cfCorreo:
          'cloudflared nie ma prostego hasła: z --allowed-mail prosi odwiedzającego o kod wysłany na ten adres e-mail.',
        claveServidor: 'Albo ustaw hasło na samym serwerze lokalnym: przeglądarka o nie zapyta.',
        servidorPrueba: 'Minimalny serwer w Pythonie (udostępnia bieżący folder na tym porcie):',
        cfHola: 'Albo serwer testowy wbudowany w cloudflared:',
        cfMetricas: 'Metryki pod http://127.0.0.1:20241/metrics, dopóki tunel jest otwarty.',
        cfNombre: 'Dla tuneli nazwanych (tych z Twojego konta Cloudflare):',
        ctrlC: 'Naciśnij w konsoli, w której działa:',
        ngrokToken: 'Jednorazowo: zapisz token ngrok (widoczny na dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Zapisz to w pliku .yml (polityka ruchu ngrok):',
        ngrokPolitica:
          'I otwórz tunel z tą polityką (ngrok 3 oznacza --host-header i --basic-auth jako przestarzałe):',
        ngrokArchivos: 'ngrok ma serwer plików: ścieżka bezwzględna z dwoma ukośnikami po „file:”.',
        ngrokInspector:
          'Otwiera inspektor WWW ngrok: każde żądanie z odpowiedzią i „Replay”, aby je powtórzyć.',
        exposeInstalar: 'Jednorazowo: zaloguj się kontem Expose.',
        exposeSitio: 'Expose udostępnia witrynę .test po nazwie.',
        exposeClave: 'Proste hasło Expose (użytkownik:hasło):',
        exposePanel: 'Otwiera panel Expose z żądaniami (port 4040, ten sam co ngrok).',
        tsFunnel:
          'Publicznie pod https://<urządzenie>.<sieć>.ts.net (Funnel używa tylko portów 443, 8443 i 10000).',
        tsServe: 'Tylko dla urządzeń w Twojej sieci Tailscale:',
        tsHost:
          'Tailscale nie przepisuje nagłówka Host: dodaj nazwę *.ts.net jako alias witryny w Apache lub Nginx albo użyj dla niej osobnego portu.',
        tsArchivos:
          'W konsoli administratora i ze ścieżką bezwzględną; folder pokazuje swoją listę.',
        tsSinClave:
          'Funnel jest publiczny i bez hasła: udostępniaj tylko w swojej sieci przez serve…',
        tsEstado: 'Co jest teraz publikowane:',
        tsCerrar:
          'Z --bg działa nadal po ponownym uruchomieniu: wyłącz przez reset (albo powtórz polecenie z off).',
      },
      probar: (url) => `Wypróbuj ${url} w kliencie HTTP`,
      nota: 'Polecenia sprawdzono w oficjalnej dokumentacji cloudflared, ngrok, Expose i Tailscale w grudniu 2026. Jeśli coś nie działa, zajrzyj do dokumentacji: może się zmienić.',
      avisoPuerto:
        'Port musi być liczbą całkowitą od 1 do 65535: polecenia używają 8080, dopóki go nie poprawisz.',
      avisoSitio:
        'Witryna może zawierać tylko litery, cyfry, kropki i myślniki (np. miapp.test): polecenia używają miapp.test, dopóki jej nie poprawisz.',
      avisoCarpeta:
        'Folder musi być ścieżką w rodzaju C:\\ruta\\carpeta, bez cudzysłowów i znaków $ ` % ! & | ; < > ^: polecenia używają ścieżki przykładowej, dopóki go nie poprawisz.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Uwaga: dopóki tunel jest otwarty, ten port jest dostępny z internetu. Proszę zamknąć go zaraz po zakończeniu.',
        httpTitulo: 'Strona WWW (HTTP)',
        http: 'To właśnie robi za Pana/Panią WolfCore Dev: proszę otworzyć witrynę i użyć „Udostępnij”. Działa każdy dostawca; najprostszy jest Cloudflare szybki.',
        tcpTitulo: 'Dowolny port (TCP)',
        tcp: 'Dla własnej usługi, która nie jest stroną WWW. Oferują to tylko dostawcy z tunelami TCP (ngrok z zweryfikowanym kontem, zależnie od planu; Tailscale w sieci prywatnej). Proszę zamienić 8080 na swój port.',
        ftpTitulo: 'Testowy FTP',
        ftp: 'FTP używa drugiego kanału do danych: przez tunel TCP działa tylko w trybie pasywnym ze stałym portem danych, a hasło jest przesyłane bez szyfrowania. Do testów proszę użyć pustej witryny; jeśli to możliwe, lepiej SFTP (SSH).',
        bdTitulo: 'Baza danych',
        bd: 'Przydatne, by na chwilę pokazać dane zaufanej osobie. Baza otwarta w internecie od razu dostaje próby logowania: proszę użyć silnego hasła, użytkownika tylko do odczytu i zamknąć tunel po zakończeniu. Jeszcze lepsza jest sieć prywatna.',
        sshTitulo: 'SSH',
        ssh: 'Pozwala logować się do tego komputera z zewnątrz. Proszę używać tylko z kluczami lub silnymi hasłami i zamykać tunel po zakończeniu. W Cloudflare łączący się potrzebuje cloudflared; w ngrok TCP wymaga zweryfikowanego konta.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare szybki: tylko HTTP/HTTPS i bez konta. Adres zmienia się przy każdym użyciu, a dostępność nie jest gwarantowana. Nie nadaje się do TCP, FTP, baz danych ani SSH.',
        cloudflareNombre:
          'Cloudflare nazwany: wymaga konta i domeny w Cloudflare. Publikuje HTTP; w przypadku SSH lub TCP łączący się musi użyć cloudflared (lub WARP) z Cloudflare Access: to nie jest publiczny port, który otworzy każdy klient.',
        ngrok:
          'ngrok: HTTP działa z kontem darmowym. Tunele TCP (SSH, baza danych, FTP) wymagają zweryfikowanego konta, a limity zależą od planu. Adres i port mogą się zmieniać.',
        expose:
          'Expose: HTTP działa z Pana/Pani kontem. Tunele TCP zależą od planu: przed poleganiem na nich proszę sprawdzić dokumentację.',
        tailscale:
          'Tailscale: Serve udostępnia tylko urządzeniom w Pana/Pani sieci prywatnej (nadaje się do SSH, baz danych i FTP, jeśli drugie urządzenie też ma Tailscale). Funnel publikuje w internecie i służy głównie do HTTPS.',
      },
      valores: {
        si: 'Tak',
        no: 'Nie',
        cond: 'Warunkowo',
      },
      titulo: 'Udostępnianie czegoś, co nie jest stroną WWW',
      ahora:
        'Obecnie WolfCore Dev otwiera tunele HTTP dla Pana/Pani witryn. W przypadku TCP, FTP, baz danych i SSH ten przewodnik podaje polecenie, które uruchamia Pan/Pani sam(a) w terminalu: WolfCore Dev nie uruchamia go ani nie otwiera żadnego portu za Pana/Panią.',
      matrizTitulo: 'Co umożliwia każdy dostawca?',
      colProveedor: 'Dostawca',
      colBd: 'Baza danych',
      leyenda:
        'Warunkowo: zależy od planu lub konta albo od tego, czy łączący się również używa programu lub jest w Pana/Pani sieci prywatnej. Proszę przeczytać notę każdego dostawcy.',
      comandoNota: 'Proszę uruchomić je samodzielnie w terminalu; WolfCore Dev go nie uruchamia.',
      seguridad:
        'Proszę nie udostępniać bazy danych, SSH ani FTP w internecie bez silnych haseł ani nie zostawiać ich otwartych: po skończeniu należy je zamknąć. Jeśli to możliwe, proszę użyć sieci prywatnej, np. Tailscale.',
    },
    tuneles: {
      titulo: 'Przewodnik po tunelach',
      copiar: 'Kopiuj polecenie',
    },
    http: {
      buscar: 'Szukaj według numeru, nazwy lub tekstu',
      familia: 'Rodzina',
      todas: 'Wszystkie',
      verMetodos: 'Metody',
      verCodigos: 'Kody stanu',
      resultados: (n: number) => plural(n, 'wynik', 'wyniki', 'wyników'),
      vacio: 'Nic nie pasuje do wyszukiwania.',
      seguro: 'Bezpieczna',
      noSeguro: 'Niebezpieczna',
      idempotente: 'Idempotentna',
      noIdempotente: 'Nieidempotentna',
      noEstandar: 'Niestandardowy',
      broma: 'Kod żartobliwy (RFC 2324)',
      causas: 'Częste przyczyny',
      solucion: 'Jak to naprawić',
      ejemplo: 'Przykład',
      copiarEjemplo: 'Kopiuj przykład',
      probar: 'Wypróbuj',
      probarTitulo:
        'Wypróbuj ten przykład w kliencie HTTP (nic nie jest wysyłane, dopóki nie zostanie naciśnięty Wyślij)',
      servidorActivo: (puerto: number) =>
        `Przykładowy serwer działa pod adresem 127.0.0.1:${puerto}, dopóki używany jest przewodnik lub klient HTTP. Jest dostępny tylko z tego komputera i zatrzymuje się po wyjściu lub po 10 min bez użycia.`,
      sinTraduccion: 'Nieprzetłumaczone na ten język: pokazano po angielsku.',
      familias: {
        '1xx': '1xx Informacyjne',
        '2xx': '2xx Powodzenie',
        '3xx': '3xx Przekierowanie',
        '4xx': '4xx Błąd klienta',
        '5xx': '5xx Błąd serwera',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Proszę utworzyć puste repozytorium.',
          primerCommit:
            'Proszę wykonać pierwszy commit: utworzyć plik, dodać go przez git add i zapisać przez git commit -m.',
          rama: 'Proszę utworzyć nową gałąź i przełączyć się na nią.',
          commitEnRama:
            'Proszę wykonać commit na nowej gałęzi (utworzyć kolejny plik, dodać go i zatwierdzić).',
          fusionar: 'Proszę wrócić na main i scalić nową gałąź poleceniem git merge.',
          deshacer:
            'Proszę cofnąć ostatni commit na main, zachowując zmiany (git reset --soft HEAD~1).',
        },
        intro:
          'Proszę ćwiczyć git bez ryzyka: ten symulator działa tylko w pamięci i nie dotyka żadnego repozytorium ani pliku na komputerze. Wpisz polecenie i obserwuj zmiany diagramu.',
        prompt: 'Wpisz polecenie, np.: git init',
        ejecutar: 'Uruchom',
        reiniciar: 'Zacznij od nowa',
        terminal: 'Terminal ćwiczeń',
        salidaVacia: 'Tutaj pojawi się to, co wypisałby git. Proszę spróbować git init.',
        ayudaTitulo: 'Obsługiwane polecenia',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status i reset oraz touch, echo tekst > plik, cat, ls i rm, aby mieć pliki do pracy. Wpisz help, aby zobaczyć listę.',
        diagrama: 'Diagram commitów i gałęzi',
        diagramaVacio:
          'Nie ma jeszcze commitów. Proszę utworzyć plik, dodać go przez git add i wykonać pierwszy commit.',
        diagramaAyuda:
          'Każde koło to commit; etykiety pokazują gałęzie i miejsce HEAD (punkt, w którym Pan/Pani pracuje).',
        retosTitulo: 'Wyzwania z przewodnikiem',
        retoNumero: 'Wyzwanie {n} z {total}',
        retoHecho: 'Wyzwanie ukończone!',
        todosHechos:
          'Ukończył(a) Pan/Pani wszystkie wyzwania! Można eksperymentować dalej samodzielnie lub zacząć od nowa.',
        verPista: 'Pokaż podpowiedź',
        ocultarPista: 'Ukryj podpowiedź',
        saltar: 'Pomiń to wyzwanie',
      },
      verSimulador: 'Symulator',
      buscar: 'Szukaj tematu lub polecenia',
      verGuia: 'Przewodnik',
      verLaboratorio: 'Laboratorium',
      todos: 'Wszystkie',
      grupos: {
        basico: 'Podstawy',
        ramas: 'Gałęzie',
        deshacer: 'Cofanie zmian',
        remotos: 'Zdalne repozytoria i tagi',
        github: 'GitHub',
      },
      resultados: (n: number) => plural(n, 'temat', 'tematy', 'tematów'),
      vacio: 'Nic nie pasuje do wyszukiwania.',
      ejemplo: 'Przykład',
      errores: 'Częste błędy',
      copiarEjemplo: 'Kopiuj przykład',
      peligroso: 'Niebezpieczne',
      sinTraduccion: 'Nieprzetłumaczone na ten język: pokazano po angielsku.',
      avisoGithub:
        'Ta część ma charakter wyłącznie objaśniający: WolfCore Dev nie zakłada kont, nie loguje się do GitHuba ani nie używa tokenów z tego przewodnika. Nazwy i wartości w przykładach są zmyślone.',
      irLaboratorio: 'Poćwicz w laboratorium',
      lab: {
        intro:
          'Repozytorium ćwiczeniowe i lokalne „zdalne repozytorium” w folderze należącym do WolfCore Dev. Nie korzysta z internetu ani GitHuba i nie rusza projektów ani ustawień git.',
        sinGit: {
          titulo: 'Git nie jest zainstalowany',
          texto:
            'Laboratorium używa git z Twojego systemu. Zainstaluj go przyciskiem (winget, tylko dla Twojego użytkownika); zostanie wykryty bez ponownego uruchamiania WolfCore Dev.',
        },
        cargando: 'Przygotowywanie laboratorium…',
        reiniciar: 'Zresetuj laboratorium',
        reiniciarAyuda: 'Usuwa tylko folder ćwiczeniowy i przywraca go do stanu jak nowy.',
        reiniciado: 'Laboratorium zresetowane.',
        version: (v: string) => `git ${v}`,
        ordenes: 'Polecenia',
        mensaje: 'Komunikat commitu',
        mensajePorDefecto: 'Zmiana ćwiczeniowa',
        rama: 'Gałąź',
        etiqueta: 'Tag',
        archivo: 'Plik',
        descripciones: {
          init: 'tworzy repozytorium',
          status: 'pokazuje, co się zmieniło',
          add: 'przygotowuje ten plik do commita',
          addTodo: 'przygotowuje wszystkie zmiany',
          commit: 'zapisuje przygotowane zmiany z komunikatem',
          log: 'pokazuje historię w postaci drzewa',
          diff: 'pokazuje zmiany jeszcze nieprzygotowane',
          diffStaged: 'pokazuje zmiany już przygotowane',
          branch: 'wyświetla listę gałęzi',
          branchN: 'tworzy gałąź bez przełączania się na nią',
          switch: 'przełącza na tę gałąź',
          switchC: 'tworzy gałąź i przełącza na nią',
          merge: 'scala tę gałąź z bieżącą',
          mergeAbort: 'anuluje trwające scalanie',
          stash: 'odkłada zmiany bez zapisywania',
          stashList: 'wyświetla listę odłożonych zmian',
          stashPop: 'przywraca ostatnio odłożone zmiany',
          restore: 'odrzuca zmiany w tym pliku',
          restoreStaged: 'zdejmuje plik z przygotowanych',
          resetSoft: 'cofa ostatni commit i zachowuje zmiany',
          revert: 'tworzy commit, który znosi poprzedni',
          remoteAdd: 'łączy z lokalnym zdalnym repozytorium „origin”',
          remoteV: 'pokazuje skonfigurowane zdalne repozytoria',
          fetch: 'pobiera nowości bez scalania',
          pull: 'pobiera i scala nowości',
          push: 'wysyła gałąź do zdalnego repozytorium',
          pushTags: 'wysyła tagi do zdalnego repozytorium',
          tag: 'wyświetla listę tagów',
          tagN: 'oznacza bieżący commit tym tagiem',
        },
        grupos: {
          basico: 'Podstawy',
          ramas: 'Gałęzie',
          guardar: 'Zapis i cofanie',
          remoto: 'Lokalne repozytorium zdalne',
        },
        archivos: {
          titulo: 'Pliki ćwiczeniowe',
          ayuda: 'Można edytować tylko te pliki, tekstem do 2000 znaków.',
          guardar: 'Zapisz plik',
          guardado: 'Plik zapisany.',
          areaTexto: (n: string) => `Zawartość ${n}`,
        },
        salida: 'Wynik',
        salidaVacia: 'Należy nacisnąć polecenie, aby zobaczyć tutaj odpowiedź git.',
        codigo: (n: number) => (n === 0 ? 'Zakończono pomyślnie' : `Zakończono z kodem ${n}`),
        truncada: 'Wynik został obcięty.',
        historial: 'Historia',
        historialVacio: 'Nie ma jeszcze commitów: należy uruchomić git init, git add i git commit.',
        conflicto: {
          titulo: 'Ćwiczenie z przewodnikiem: konflikt',
          intro:
            'Dwie gałęzie zmieniają ten sam wiersz. Widać, jak powstaje konflikt i jak go rozwiązać.',
          paso: (n: number, total: number) => `Krok ${n} z ${total}`,
          ejecutar: 'Wykonaj ten krok',
          hecho: 'Gotowe',
          reempezar: 'Zacznij od nowa',
          esperado: 'Git zgłosił konflikt: na tym kroku jest to oczekiwane.',
          elegir: {
            mia: 'Zachowaj ten z main (zielony)',
            otra: 'Zachowaj ten z rama-a (czerwony)',
            ambas: 'Zachowaj oba',
          },
          final: 'Gotowe: konflikt rozwiązano. Można obejrzeć historię.',
          pasos: [
            {
              titulo: 'Przygotuj laboratorium',
              texto:
                'Laboratorium jest resetowane i wykonywany jest pierwszy commit z colores.txt („color: azul”).',
            },
            {
              titulo: 'Zmień wiersz w rama-a',
              texto:
                'Tworzona jest gałąź rama-a, wiersz zmienia się na „color: rojo” i jest commitowany.',
            },
            {
              titulo: 'Zmień ten sam wiersz w main',
              texto: 'Powrót do main, wiersz zmienia się na „color: verde” i jest commitowany.',
            },
            {
              titulo: 'Spróbuj scalenia',
              texto:
                'rama-a jest scalana z main. Git nie wie, który wiersz zachować, i zostawia konflikt.',
            },
            {
              titulo: 'Wybierz wersję',
              texto:
                'Należy wybrać, którą wersję wiersza zachować. colores.txt zawiera teraz znaczniki konfliktu.',
            },
            {
              titulo: 'Potwierdź rozwiązanie',
              texto:
                'colores.txt trafia do poczekalni (add) i wykonywany jest commit kończący scalenie.',
            },
          ],
          progreso: (n, total) => `Ukończono ${n} z ${total} kroków`,
          queHace: 'Co robi',
          porQueTitulo: 'Dlaczego',
          porQue: [
            'Do ćwiczeń potrzebne jest repozytorium z co najmniej jednym commitem: to wspólny punkt startu obu gałęzi.',
            'Gałąź to osobna linia pracy: zmiany tutaj nie dotykają main aż do scalenia.',
            'W tym czasie main też idzie naprzód i zmienia TEN SAM wiersz: tak powstaje konflikt.',
            'git merge próbuje połączyć obie historie. Ponieważ obie zmieniły ten sam wiersz, nie może sam zdecydować i się zatrzymuje.',
            'Rozwiązanie konfliktu to edycja pliku i pozostawienie tekstu końcowego: usunięcie znaczników <<<<<<<, ======= i >>>>>>>.',
            'git add oznacza konflikt jako rozwiązany, a commit kończy scalanie: historia pokazuje połączone gałęzie.',
          ],
          ordenes: 'Polecenia w tym kroku',
          escribe: (archivo, texto) => `Zapisuje do ${archivo}: „${texto}”`,
          reinicia: 'Resetuje laboratorium (usuwa tylko folder ćwiczeń)',
          eligeAntes: 'Najpierw wybierz wersję wiersza.',
          resultado: 'Co odpowiedział git',
          sinResultado: 'Kliknij „Wykonaj ten krok”, a odpowiedź gita zobaczysz tutaj, obok kroku.',
          fallo:
            'Polecenie nieoczekiwanie się nie powiodło: przeczytaj wynik i spróbuj „Zacznij od nowa”.',
          anterior: 'Wstecz',
          siguiente: 'Dalej',
        },
        modos: 'Tryb laboratorium',
        modoGuiado: 'Ćwiczenie z przewodnikiem',
        modoLibre: 'Swobodna praktyka',
      },
    },
    exportar: {
      boton: 'Eksportuj',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Przygotowywanie dokumentu…',
      hecho: 'Przewodnik wyeksportowany',
      tituloHttp: 'Przewodnik po kodach i metodach HTTP',
      tituloGit: 'Przewodnik po Git i GitHub',
    },
  },
  editorCodigo: {
    intro: (mb: number) =>
      `Lekki edytor z podświetlaniem dla plików tekstowych do ${mb} MB. Należy wybrać plik w oknie systemowym; zapis zawsze prosi o potwierdzenie i najpierw zostawia kopię w folderze danych WolfCore Dev.`,
    abrir: 'Otwórz plik…',
    abriendo: 'Otwieranie…',
    guardar: 'Zapisz',
    guardando: 'Zapisywanie…',
    recargar: 'Wczytaj ponownie z dysku',
    vacio: 'Należy otworzyć plik, aby zacząć edycję.',
    sinCambios: 'Bez zmian',
    conCambios: 'Niezapisane zmiany',
    posicion: (linea: number, columna: number) => `Wiersz ${linea}, kolumna ${columna}`,
    areaTexto: (nombre: string) => `Edytor kodu: ${nombre}`,
    salirTeclado: 'Aby opuścić edytor klawiaturą, należy nacisnąć Esc, a potem Tab.',
    guardado: 'Plik zapisany.',
    copiaPrevia: (ruta: string) => `Kopia zapasowa: ${ruta}`,
    cancelar: 'Anuluj',
    enlaceDuro:
      'Ten plik ma na dysku więcej niż jedną nazwę (twarde dowiązanie). Zapis przerywa to powiązanie: pozostałe nazwy zachowają starą zawartość.',
    saltosMixtos: {
      aviso: 'Ten plik miesza różne zakończenia wierszy. Zapis ujednolici je wszystkie do LF.',
      aceptar: 'Zgadzam się na ujednolicenie zakończeń wierszy',
    },
    envGestor: {
      aviso:
        'Pliki .env edytuje się w zmiennych projektu, z ich przepływem obsługi sekretów. Przycisk otwiera .env w katalogu głównym projektu, który może nie być plikiem, który próbowano otworzyć.',
      boton: 'Otwórz .env w katalogu głównym projektu',
    },
    huellaPerdida:
      'Zapisano, ale nie udało się odczytać nowego odcisku: plik został wczytany ponownie.',
    confirmarGuardar: {
      titulo: 'Zapisz zmiany',
      texto: (nombre: string) =>
        `Za chwilę zostanie zapisany plik ${nombre}. Najpierw kopia tego, co jest teraz na dysku, zostaje zapisana w folderze danych WolfCore Dev.`,
      boton: 'Zapisz z kopią zapasową',
    },
    refuerzo: {
      abrirTitulo: 'Plik wrażliwy',
      guardarTitulo: 'Zapis pliku wrażliwego',
      secreto:
        'Ten plik wygląda na zawierający sekrety (klucze prywatne, tokeny lub dane uwierzytelniające). Jego zawartość zostanie pokazana na ekranie.',
      datosReales:
        'Ten plik należy do strony oznaczonej jako zawierająca prawdziwe dane. Błędna zmiana może wpłynąć na prawdziwe informacje.',
      instruccion: (nombre: string) => `Aby kontynuować, należy wpisać nazwę pliku: ${nombre}`,
      etiqueta: 'Nazwa pliku',
      abrirBoton: 'Otwórz mimo to',
      guardarBoton: 'Zapisz mimo to',
    },
    cambioExterno: {
      titulo: 'Plik zmienił się poza edytorem',
      texto:
        'Inny program zmodyfikował go od chwili otwarcia, więc nic nie zapisano. Można wczytać go ponownie (zmiany zostaną utracone) lub nadpisać tym, co jest w edytorze.',
      recargar: 'Wczytaj ponownie i odrzuć moje zmiany',
      sobrescribir: 'Nadpisz…',
      sobrescribirTitulo: 'Nadpisz plik',
      sobrescribirTexto:
        'Zmiany wprowadzone przez inny program zostaną utracone. Jego bieżąca zawartość pozostanie w kopii zapasowej.',
      sobrescribirBoton: 'Tak, nadpisz',
      volver: 'Wróć',
    },
    descartar: {
      titulo: 'Niezapisane zmiany',
      texto: 'W edytorze są niezapisane zmiany. Kontynuowanie spowoduje ich utratę.',
      confirmar: 'Odrzuć zmiany',
      seguir: 'Kontynuuj edycję',
    },
    cm: {
      'Control character': 'Znak sterujący',
      'Selection deleted': 'Zaznaczenie usunięte',
      'Go to line': 'Przejdź do wiersza',
      go: 'przejdź',
      Find: 'Znajdź',
      Replace: 'Zamień',
      next: 'dalej',
      previous: 'wstecz',
      all: 'wszystkie',
      'match case': 'rozróżniaj wielkość liter',
      regexp: 'regexp',
      'by word': 'według słowa',
      replace: 'zamień',
      'replace all': 'zamień wszystkie',
      close: 'zamknij',
      'current match': 'bieżące dopasowanie',
      'on line': 'w wierszu',
      'replaced match on line $': 'zamieniono dopasowanie w wierszu $',
      'replaced $ matches': 'zamieniono dopasowań: $',
      'folded code': 'zwinięty kod',
      unfold: 'rozwiń',
      to: 'do',
    },
  },
  limpiezaDisco: {
    analizandoLargo: 'Trwa analiza dysku: może potrwać pół minuty. W każdej chwili można anulować.',
    nadaQueLiberar:
      'Zaznaczone elementy nie zwolnią miejsca (0 B): nie ma tam nic do wyczyszczenia.',
    intro:
      'Najpierw analizuje i pokazuje, ile zajmuje każda pozycja. Nic nie jest usuwane, dopóki nie zostanie to potwierdzone, i nigdy nie działa samo ani w tle.',
    analizar: 'Analizuj',
    analizando: 'Analizowanie…',
    cancelarAnalisis: 'Anuluj',
    analisisCancelado: 'Analiza anulowana: widoczne są tylko ukończone kategorie.',
    ilegibles: (n: number) =>
      `Pominięto elementy, których nie udało się odczytać (brak uprawnień lub w użyciu): ${n}.`,
    vacio: 'Nie ma nic do wyczyszczenia.',
    categorias: {
      temp: {
        nombre: 'Pliki tymczasowe',
        ayuda:
          'Pliki w folderze TEMP starsze niż 24 godziny. Usuwane na stałe; tworzą się ponownie same.',
      },
      'cache-chrome': {
        nombre: 'Pamięć podręczna Google Chrome',
        ayuda:
          'Tylko foldery pamięci podręcznej każdego profilu; nigdy pliki cookie, hasła ani historia.',
      },
      'cache-edge': {
        nombre: 'Pamięć podręczna Microsoft Edge',
        ayuda:
          'Tylko foldery pamięci podręcznej każdego profilu; nigdy pliki cookie, hasła ani historia.',
      },
      'cache-brave': {
        nombre: 'Pamięć podręczna Brave',
        ayuda:
          'Tylko foldery pamięci podręcznej każdego profilu; nigdy pliki cookie, hasła ani historia.',
      },
      'cache-firefox': {
        nombre: 'Pamięć podręczna Firefoksa',
        ayuda: 'Tylko folder cache2 każdego profilu; nigdy pliki cookie, hasła ani historia.',
      },
      'wolfcore-descargas': {
        nombre: 'Pobrane pliki w pamięci podręcznej WolfCore Dev',
        ayuda: 'Luźne archiwa, które nie są już używane. Przenoszone do kosza.',
      },
      'wolfcore-registros': {
        nombre: 'Dzienniki WolfCore Dev',
        ayuda: 'Dzienniki starsze niż 30 dni. Przenoszone do kosza.',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda:
          'Opcjonalne. Windows tworzy go ponownie, ale wymaga to uruchomienia WolfCore Dev jako administrator.',
      },
      papelera: {
        nombre: 'Kosz',
        ayuda: 'Opróżnia Kosz na wszystkich dyskach. Nie można tego cofnąć.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'Przeglądarka jest otwarta lub działa w tle: zamknij ją całkowicie, aby wyczyścić jej pamięć podręczną (w Edge wyłącz też przyspieszone uruchamianie i rozszerzenia w tle)',
      'requiere-admin': 'Wymaga uruchomienia WolfCore Dev jako administrator',
      'ruta-vetada': 'Ścieżka chroniona: nie jest czyszczona',
      'temp-no-seguro':
        'Zmienna TEMP wskazuje folder, który nie jest tymczasowym folderem użytkownika (Dokumenty, cały dysk, ścieżka sieciowa…): nie jest czyszczona',
    },
    borradoDefinitivo: 'Usuwane na stałe (tworzą się ponownie same)',
    borradoPapeleraVaciar: 'Są usuwane trwale: nie można ich odzyskać',
    borradoPapelera: 'Przenoszone do kosza systemowego',
    archivos: (n: number) => plural(n, 'plik', 'pliki', 'plików'),
    carpetas: 'Według folderów',
    truncado:
      'Analiza zatrzymała się na limicie (plików, przejrzanych folderów lub czasu), aby nie trwała zbyt długo: jest więcej, niż pokazano.',
    marcadas: (n: number, t: number) => `Wybrano kategorii: ${n} z ${t}`,
    total: (b: string) => `Zwolnione zostałoby około ${b}`,
    limpiando: 'Czyszczenie…',
    progresoArchivos: (a, b) => `Przetworzono ${a} z ${b} plików`,
    progresoBytes: (a, b) => `Zwolniono ${a} z około ${b}`,
    limpiar: 'Wyczyść zaznaczone',
    confirmarTitulo: 'Wyczyścić te kategorie?',
    confirmarTexto: (n: number) => `Zostanie wyczyszczonych kategorii: ${n}.`,
    vaciarPapeleraAviso: 'Opróżnienia Kosza nie można cofnąć.',
    confirmarDefinitivo: 'TEMP i pamięci podręczne są usuwane na stałe (tworzą się ponownie same).',
    confirmarPapelera: 'Dzienniki i pobrane pliki WolfCore Dev trafiają do kosza.',
    confirmarPrefetch:
      'Prefetch: Windows tworzy go ponownie, ale pierwsze uruchomienia programów mogą być nieco wolniejsze.',
    confirmar: 'Tak, wyczyść',
    cancelar: 'Anuluj',
    detener: 'Zatrzymaj czyszczenie',
    resultadoTitulo: 'Wynik',
    liberado: (b: string) => `Zwolniono: ${b}`,
    enPapelera: (b: string) =>
      `Z tego ${b} znajduje się w koszu (miejsce wróci po jego opróżnieniu).`,
    saltados: (n: number) => `Pominięto plików: ${n}`,
    cancelado: 'Czyszczenie anulowane: to, co już usunięto, pozostaje usunięte.',
    topeEjecucion:
      'Osiągnięto limit tego przebiegu (plików lub czasu): proszę ponownie przeanalizować i wyczyścić, aby kontynuować.',
    registroFallido:
      'Nie udało się już zapisywać dziennika czyszczenia, więc czyszczenie zatrzymano: to, co usunięto, jest zapisane w dzienniku do tego momentu.',
    motivos: {
      'en-uso': 'W użyciu',
      enlace: 'Dowiązanie lub punkt ponownej analizy (nie jest śledzony)',
      protegido: 'Chronione (.env, FlyEnv lub podobne)',
      cambio: 'Zmieniło się od analizy',
      'sin-papelera': 'Kosz niedostępny',
      ilegible: 'Nie udało się odczytać',
      error: 'Błąd podczas usuwania',
    },
    verRegistros: 'Zobacz dzienniki',
    registroEn: (r: string) => `Dziennik tego czyszczenia: ${r}`,
    otraVez: 'Zacznij od nowa',
    protegidas:
      'Nigdy nie są ruszane: dane, kopie zapasowe, projekty, bazy danych ani pliki .env. Dowiązania nie są śledzone i nic poza ścieżkami z tej listy nie jest ruszane.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Przeanalizowane kategorie: ${hechas} z ${total}. Każda pojawia się poniżej zaraz po zakończeniu.`,
  },
  temasUi: {
    modo: 'Sposób wyboru motywu',
    modoFijo: 'Wybierz motyw',
    modoSistema: 'Zgodnie z systemem',
    modoSistemaAyuda:
      'Motyw zmienia się razem z jasnym lub ciemnym trybem systemu. Kliknij jasny motyw dla trybu jasnego i ciemny dla trybu ciemnego.',
    paraClaro: 'Tryb jasny',
    paraOscuro: 'Tryb ciemny',
    buscar: 'Szukaj motywu',
    sinResultados: 'Żaden motyw nie pasuje do wyszukiwania.',
    grupos: { claro: 'Jasne', oscuro: 'Ciemne', degradado: 'Z gradientem' },
    grupoDegradadoAyuda: 'Łagodny gradient w tle i pełne karty na wierzchu, aby tekst był wyraźny.',
    nombres: {
      claro: 'WolfCore jasny',
      oscuro: 'WolfCore ciemny',
      aurora: 'Zorza',
      atardecer: 'Zachód słońca',
      oceano: 'Ocean',
      bosque: 'Las',
      lavanda: 'Lawenda',
      medianoche: 'Północ',
    },
    elegir: (nombre: string) => `Użyj motywu ${nombre}`,
    activo: 'W użyciu',
    origen: (nombre: string, licencia: string) => `Paleta ${nombre} · ${licencia}`,
    propio: 'Motyw WolfCore',
    acentoDelTema: 'Z motywu',
    cristalSoloWolfcore: 'Dostępne tylko w motywach WolfCore jasny i ciemny.',
    masTemas: 'Więcej motywów…',
    personalizar: 'Dostosuj listę',
    personalizarAyuda:
      'Zaznacz motywy, które chcesz widzieć. Ukryte motywy znikają z galerii i menu; możesz je w każdej chwili pokazać ponownie.',
    listo: 'Gotowe',
    conteo: (visibles: number, total: number) => `Widoczne: ${visibles} z ${total}`,
    mostrarTodos: 'Pokaż wszystkie',
    enLista: (nombre: string) => `Pokaż motyw ${nombre} na liście`,
    oculto: 'Ukryty',
    fijo: 'Stały',
    fijoBase: 'Podstawowe motywy WolfCore są zawsze widoczne.',
    fijoActivo: 'Ten motyw jest używany i nie można go ukryć.',
    fijoSistema: 'Jest używany w trybie «Podążaj za systemem» i nie można go ukryć.',
  },
  grabacionExtra: {
    resolucion: 'Rozdzielczość wyjściowa',
    resoluciones: {
      original: 'Oryginalna',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'Na dole po prawej',
      'inf-izq': 'Na dole po lewej',
      'sup-der': 'U góry po prawej',
      'sup-izq': 'U góry po lewej',
    },
    tamanos: { pequena: 'Mała', mediana: 'Średnia', grande: 'Duża' },
    agrandar: 'Powiększ, jeśli źródło jest mniejsze',
    agrandarAyuda:
      'Bez tego źródło mniejsze od wybranej rozdzielczości nagrywa się w swoim rozmiarze (powiększanie nie dodaje szczegółów).',
    estimacionSinOrigen: 'Wybierz, co nagrać, aby zobaczyć szacowany rozmiar na minutę.',
    formato: 'Format',
    mp4NoDisponible: 'MP4 nie jest dostępny na tym komputerze: nagrywanie w WebM.',
    formatoAyuda:
      'WebM (VP9 z Opus) działa zawsze. MP4 (H.264 z AAC) koduje sama aplikacja, bez zewnętrznych programów; otwiera się w prawie każdym odtwarzaczu.',
    camara: 'Nakładka z kamery',
    camaraAyuda:
      'Używa domyślnej kamery; system może poprosić o zgodę. Jest włączona tylko podczas nagrywania.',
    camaraEsquina: 'Róg kamery',
    camaraTamano: 'Rozmiar kamery',
    soloWindows: 'Tylko Windows',
    windowsMac: 'Windows i macOS',
    clicsNota:
      'Wyróżnianie kliknięć i pokazywanie klawiszy nie jest dostępne: poza aplikacją system nie pozwala ich niezawodnie odczytać bez osobnego programu.',
    formatoNota:
      'Zapisuje w WebM lub, jeśli komputer to obsługuje, w MP4. W podglądzie możesz przyciąć początek i koniec oraz wyeksportować krótki GIF. Wszystko dzieje się na tym komputerze: nic nie jest wysyłane.',
    alternativaNota: 'Jeśli wolisz, system ma też własny rejestrator:',
    editar: 'Przycinanie i eksport',
    inicio: 'Początek (s)',
    fin: 'Koniec (s)',
    marcarInicio: 'Początek tutaj',
    marcarFin: 'Koniec tutaj',
    rangoInvalido: 'Wybierz początek przed końcem, co najmniej pół sekundy wcześniej.',
    recortar: 'Przytnij',
    recortarAyuda:
      'Wybrany fragment nagrywa się ponownie (trwa tyle, ile on) i zastępuje niezapisane nagranie.',
    recortada: 'Gotowe: nagranie zostało przycięte.',
    cancelar: 'Anuluj',
    gif: 'GIF',
    gifFps: 'Klatki na sekundę',
    gifAncho: 'Szerokość',
    gifExportar: 'Eksportuj GIF…',
    gifGuardado: 'GIF zapisano w',
    errorEdicion: 'Nie udało się dokończyć. Spróbuj krótszego fragmentu.',
    vistaFormatoNota: 'WebM otwiera się w przeglądarkach i VLC, MP4 w prawie każdym odtwarzaczu.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `Wyjście: ${ancho}×${alto}, ${fps} kl./s, około ${tamano} na minutę.`,
    recortando: (pct: number) => `Przycinanie… ${pct}%`,
    gifAyuda: (max: number) => `Z wybranego fragmentu, najwyżej ${max} s i bez dźwięku.`,
    gifProgreso: (n: number, total: number) => `Klatka ${n} z ${total}…`,
    gifRecortado: (max: number) =>
      `Fragment przekracza ${max} s: GIF używa tylko pierwszych ${max} s.`,
  },
  preferencias: {
    efectoCristal: 'Efekt szkła',
    efectoCristalAyuda:
      'Tło z delikatnym gradientem i lekko półprzezroczyste powierzchnie, bez rozmycia, aby tekst był ostry. Wyłącza się samo, jeśli komputer prosi o mniejszą przezroczystość.',
    traduccionParcial: 'Tłumaczenie częściowe',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: 'Wycieczka powitalna',
    asistenteAyuda:
      'Obejrzyj ponownie wycieczkę po głównych ekranach: usługi, projekty, bazy danych, narzędzia i Doctor.',
    asistenteAbrir: 'Obejrzyj wycieczkę',
    avanzadas: 'Pokaż sekcje zaawansowane',
    avanzadasAyuda:
      'Dodaje do paska bocznego rzadko używane ekrany, takie jak Kontenery. Są też dostępne przez Ctrl+K.',
    animacionInicio: 'Animacja startowa',
    animacionInicioAyuda:
      'Rysuje logo świecącą kreską po otwarciu aplikacji. Można ją pominąć kliknięciem. Jeśli system Windows wymaga ograniczenia ruchu, pojawi się tylko krótkie wygaszenie.',
  },
  paleta: {
    irAServicio: (nombre: string) => `Przejdź do usługi ${nombre}`,
    irAProyecto: (nombre: string) => `Przejdź do projektu ${nombre}`,
    versionesDe: (nombre: string) => `Wersje ${nombre}`,
    asistente: 'Obejrzyj wycieczkę powitalną',
  },
  env: {
    bloques: {
      meilisearch: 'Meilisearch (z kluczem)',
    },
  },
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Brak jeszcze silnika baz danych',
      texto:
        'Należy zainstalować MySQL, MariaDB, PostgreSQL lub MongoDB w Usługach, aby tworzyć bazy danych swoich projektów i nimi zarządzać.',
      accion: 'Przejdź do Usług',
      externos: (n: string) =>
        `Na komputerze jest już ${n} z innego programu, ale WolfCore Dev nie zarządza zewnętrznymi silnikami. Aby tworzyć, archiwizować i przywracać tu bazy, należy zainstalować własny silnik w sekcji Usługi.`,
    },
    serviciosVacio: {
      titulo: 'Nie zainstalowano jeszcze żadnych usług',
      texto:
        'Usługi (Nginx, PHP, bazy danych…) sprawiają, że strony działają. Należy zacząć od Nginx i PHP lub od bazy danych.',
      accion: 'Zainstaluj usługę',
    },
    registrosSinFuentes: {
      titulo: 'Brak dzienników',
      texto:
        'Dzienniki pojawiają się, gdy tylko usługa, strona lub proces zapisze pierwszy wiersz. Należy włączyć usługę i wrócić.',
      accion: 'Przejdź do Usług',
    },
    registrosElegir: {
      titulo: 'Wybierz dziennik',
      texto: 'Należy wybrać źródło w selektorze powyżej, aby śledzić jego wiersze na żywo.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Nie nadeszły jeszcze żadne zrzuty',
      texto:
        'Gdy strona wykonuje dump(), dd() lub wd(), zrzut pojawia się tutaj natychmiast. Należy otworzyć swoją stronę i uruchomić ten kod.',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'Przechwytywanie jest wyłączone',
      texto:
        'Przy włączonym przechwytywaniu wywołania dump() i dd() stron trafiają tutaj bez ruszania przeglądarki. Należy włączyć je i uruchomić stronę.',
      accion: 'Włącz przechwytywanie',
    },
    depuracionElegir: {
      titulo: 'Wybierz zrzut',
      texto: 'Należy wybrać zrzut z listy, aby zobaczyć jego zawartość, plik i źródłowy adres URL.',
      accion: '',
    },
    erroresVacio: {
      titulo: 'Brak błędów w dziennikach',
      texto:
        'Błędy PHP, Nginx i projektów pojawiają się tutaj pogrupowane, gdy tylko zostaną zapisane. Pusta lista to dobra wiadomość.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Wybierz błąd',
      texto: 'Należy wybrać błąd z listy, aby zobaczyć jego ślad i otworzyć plik w edytorze.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Nie uruchomiono jeszcze żadnej kontroli',
      texto:
        'Doctor sprawdza porty, hosts, certyfikaty i wersje oraz podpowiada, jak naprawić to, co nie działa. Należy uruchomić pierwszą kontrolę.',
      accion: 'Sprawdź teraz',
    },
    doctorSinHallazgos: {
      titulo: 'Wszystko w porządku',
      texto:
        'Ostatnia kontrola nie wykryła problemów. Należy sprawdzić ponownie, jeśli coś przestanie odpowiadać.',
      accion: 'Sprawdź ponownie',
    },
    contenedoresVacio: {
      titulo: 'Brak kontenerów',
      texto:
        'Kontenery Docker lub Podman z tego komputera pojawiają się tutaj. Należy utworzyć kontener poleceniem docker run lub docker compose i nacisnąć Odśwież.',
      accion: 'Odśwież',
    },
    avisos: {
      titulo: 'Brak powiadomień',
      texto: 'Tutaj pojawią się awarie usług, zajęte porty i wygasające certyfikaty.',
      accion: '',
    },
    instantaneas: {
      titulo: 'Brak migawek',
      texto:
        'Migawka zapisuje stan tej bazy danych, aby można było do niego wrócić, jeśli coś pójdzie nie tak. Pierwszą można utworzyć przyciskiem powyżej.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'Ten serwer nie ma własnych baz danych',
      texto: 'Należy utworzyć bazę danych dla swojego projektu lub zaimportować istniejący zrzut.',
      accion: 'Utwórz bazę danych',
    },
    iaNube: {
      titulo: 'Brak dostawców AI',
      texto:
        'Dostawca (OpenAI, Anthropic, OpenRouter i inni) pozwala agentom korzystać z modeli w chmurze. Klucz jest przechowywany zaszyfrowany na tym komputerze.',
      accion: 'Dodaj własnego dostawcę',
    },
    iaSinModelos: {
      titulo: 'Brak modeli lokalnych',
      texto: 'Należy pobrać model z listy poniżej, aby używać go offline.',
      accion: '',
    },
    versiones: {
      titulo: 'Brak wersji do pokazania',
      texto:
        'Lista jest pobierana z oficjalnego katalogu. Należy sprawdzić połączenie i odświeżyć listę.',
      accion: 'Odśwież listę',
    },
    buscar: {
      titulo: 'Brak dopasowań',
      texto:
        'Nic w folderze nie pasuje do wyszukiwania. Należy spróbować innych słów, odznaczyć „Rozróżniaj wielkość liter” lub sprawdzić filtry plików.',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Jeśli nie chcą Państwo animacji logo przy otwarciu, można ją wyłączyć w Ustawienia › Wygląd.',
    titulo: 'Wycieczka powitalna',
    saltar: 'Pomiń',
    terminar: 'Zaczynamy',
    cerrar: 'Zamknij wycieczkę',
    reabrir: 'Należy nacisnąć Esc, aby wyjść. Można ją obejrzeć ponownie w Ustawienia › Wygląd.',
    ir: (destino: string) => `Przejdź: ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Witamy w WolfCore Dev',
        texto:
          'Lokalne środowisko programistyczne w jednym oknie: usługi, strony .test z HTTPS, bazy danych, poczta i narzędzia. Wycieczka trwa minutę i niczego nie zmienia na tym komputerze.',
      },
      servicios: {
        titulo: 'Usługi',
        texto:
          'Tutaj przełącznikiem włącza się Nginx, PHP i bazy danych. Jeśli nie są jeszcze zainstalowane, karta Wersje pobierze je ze zweryfikowaną sumą kontrolną.',
      },
      proyectos: {
        titulo: 'Projekty',
        texto:
          'Należy utworzyć nowy projekt lub zaimportować folder albo repozytorium. Każda strona dostaje własny adres .test z HTTPS.',
      },
      bases: {
        titulo: 'Bazy danych',
        texto:
          'Tworzenie baz danych, import i eksport zrzutów oraz kopie zapasowe i ich przywracanie bez wychodzenia z aplikacji.',
      },
      herramientas: {
        titulo: 'Narzędzia i Ctrl+K',
        texto:
          'Edytor, wyszukiwanie, porównywanie, hasła, obrazy i więcej, pogrupowane według sekcji. Należy nacisnąć Ctrl+K na dowolnym ekranie, aby przejść do tego, czego potrzebujesz.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Sprawdza porty, hosts, certyfikaty i wersje oraz podpowiada, jak naprawić to, co nie działa. Należy otworzyć go, gdy coś nie odpowiada.',
      },
      listo: {
        titulo: 'Wszystko gotowe',
        texto:
          'Należy zacząć od włączenia usługi lub utworzenia pierwszego projektu. Tę wycieczkę można obejrzeć ponownie w Ustawienia › Wygląd.',
      },
    },
  },
  perfiles: {
    avisos: { instancia_no_incluida: p11cPl.ui.respaldo.instanciaNoIncluida },
    asistente: {
      versiones: {
        sustituida: (v: string) =>
          `Nie ma jej już w katalogu: zamiast niej zostanie zainstalowana ${v}.`,
      },
      resultado: {
        sustituida: (v: string) => `Zamiast wersji z profilu zainstalowano ${v}.`,
      },
    },
    motivos: {
      version_sustituida:
        'Tej wersji nie ma już w katalogu: zainstalowano najnowszą z tej samej wersji minor (na przykład 8.3).',
    },
  },
  inspectorHttp: {
    intro:
      'Odbieraj webhooki i żądania testowe pod adresem tego komputera i przeglądaj je od razu. Wszystko pozostaje w pamięci: nic nie trafia na dysk bez eksportu.',
    control: 'Sterowanie inspektorem',
    escuchando: 'Nasłuchuje tylko na tym komputerze (127.0.0.1)',
    detenido: 'Zatrzymany',
    puerto: 'Port',
    puertoAuto: 'Automatycznie',
    iniciar: 'Uruchom',
    detener: 'Zatrzymaj',
    urlCubo: 'Wysyłaj na',
    copiarUrl: 'Kopiuj adres',
    tunelActivo: 'Udostępniony w internecie:',
    tunel: 'Udostępnij przez tunel',
    respuestaBoton: (codigo: number) => `Odpowiedź: ${codigo}`,
    exportar: 'Eksportuj',
    exportarJson: 'JSON',
    exportarHar: 'HAR (narzędzia deweloperskie przeglądarki)',
    exportado: 'Plik zapisany. Poufne nagłówki są ukryte.',
    limpiar: 'Wyczyść',
    recuento: (n: number, tam: string) => `Żądania: ${n} · ${tam}`,
    tope: 'Przechowywanych jest maksymalnie 200 żądań lub 20 MB (najstarsze są usuwane jako pierwsze) i 1 MB treści na żądanie. Zatrzymuje się po zamknięciu narzędzia lub aplikacji.',
    vacioTitulo: 'Nic jeszcze nie dotarło',
    vacioTextoActivo: 'Wyślij żądanie na adres powyżej: od razu pojawi się tutaj.',
    vacioTextoApagado: 'Naciśnij „Uruchom”, aby odbierać żądania pod adresem lokalnym.',
    ejemplo: 'Wypróbuj w terminalu',
    lista: 'Odebrane żądania',
    detalle: 'Szczegóły żądania',
    seleccione: 'Wybierz żądanie, aby zobaczyć szczegóły.',
    desde: (ip: string, hora: string) => `od ${ip} · ${hora}`,
    copiarCurl: 'Kopiuj jako cURL',
    curlCopiado: 'Skopiowano cURL; poufne wartości mają postać <secreto>.',
    curlConSecretos: 'Skopiowano cURL z odsłoniętymi poufnymi wartościami.',
    pestanas: {
      cuerpo: 'Treść',
      cabeceras: 'Nagłówki',
      consulta: 'Zapytanie',
      firma: 'Podpis',
      reenviar: 'Wyślij ponownie',
    },
    sinCuerpo: 'Żądanie nie ma treści.',
    sinConsulta: 'Żądanie nie ma parametrów zapytania.',
    verComo: 'Pokaż jako',
    vistas: { json: 'JSON', form: 'Formularz', texto: 'Tekst', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Treść obcięta: zapisano pierwszy MB z ${tam}.`,
    hexRecortado: (tam: string) => `Pokazano pierwsze ${tam}.`,
    oculta: 'Ukryte, bo poufne',
    mostrar: 'Pokaż',
    ocultar: 'Ukryj',
    firma: {
      esquema: 'Dostawca podpisu',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'Nagłówek z podpisem',
      secreto: 'Sekret webhooka',
      verificar: 'Zweryfikuj',
      ayuda:
        'GitHub podpisuje w X-Hub-Signature-256, a Stripe w Stripe-Signature. Sekret służy wyłącznie do tej weryfikacji: nie jest zapisywany ani rejestrowany.',
      ok: 'Podpis prawidłowy: treść nie została zmieniona i wysłał ją ktoś, kto zna sekret.',
      noCoincide: 'Podpis nie pasuje do tego sekretu.',
      sinCabecera: (c: string) => `Żądanie nie zawiera nagłówka ${c}.`,
      truncado: 'Nie można zweryfikować: treść jest obcięta.',
      formato: 'Nagłówek podpisu ma nieoczekiwany format.',
      antigua: (s: number) =>
        `Podpisany znacznik czasu ma ${s} s: Stripe odrzuca znaczniki starsze niż 300 s.`,
    },
    reenviarAyuda:
      'Żądanie zostanie wysłane z tą samą metodą, nagłówkami i treścią na wpisany URL (tylko http i https; maksymalnie 10 s).',
    incluirSensibles: (n: number) => `Dołącz wrażliwe nagłówki (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie i podpisy zostaną wysłane bez zmian na docelowy URL: zrób to tylko, jeśli należy do Ciebie.',
    cabeceraNoValida: (n: string) =>
      `Nieprawidłowy nagłówek: ${n}. Wartość przyjmuje tylko znaki łacińskie (bez „€”, „✓” i emoji).`,
    noReenviable: 'Tego żądania nie można wysłać ponownie: jego treść jest obcięta lub binarna.',
    urlDestino: 'Docelowy URL',
    urlDestinoEj: 'Np.: http://localhost:8000/webhook',
    reenviar: 'Wyślij ponownie',
    respuestaTitulo: 'Odpowiedź dla nadawcy',
    respuestaAyuda: 'Co otrzymuje nadawca żądania: kod stanu, nagłówki i treść (do 64 KB).',
    codigo: 'Kod stanu',
    cabeceras: 'Nagłówki',
    cuerpo: 'Treść',
    guardarRespuesta: 'Zapisz odpowiedź',
    respuestaGuardada: 'Odpowiedź zapisana.',
    tuneles: {
      titulo: 'Inspektor webhooków',
      inactivo:
        'Inspektor nie nasłuchuje. Uruchom go w Narzędzia › Klient HTTP › Inspektor webhooków i ponownie naciśnij „Udostępnij przez tunel”.',
      texto: (p: number) =>
        `Nasłuchuje na porcie ${p} tego komputera. Tunel nadaje mu publiczny adres, aby odbierać prawdziwe webhooki z GitHub, Stripe lub innych usług.`,
      puerto: 'Port lokalny',
      publica: 'Adres publiczny',
      proveedor: 'Dostawca',
      abrir: 'Otwórz tunel',
      abriendo: 'Otwieranie…',
      cerrar: 'Zamknij tunel',
      volver: 'Wróć do inspektora',
      detener: 'Zatrzymaj inspektora',
      nota: 'Tunel zamyka się po zatrzymaniu inspektora lub zamknięciu aplikacji.',
      confirmarTitulo: 'Udostępnić inspektora w internecie?',
      confirmarTexto: (p: number) =>
        `Każdy, kto zna adres, będzie mógł wysyłać żądania na port ${p} tego komputera i otrzyma skonfigurowaną odpowiedź. Nic innego na komputerze nie zostanie udostępnione.`,
    },
  },
  registroSql: {
    boton: 'Dziennik zapytań',
    titulo: (nombre: string) => `Dziennik zapytań · ${nombre}`,
    descripcion:
      'Zapisuje każde zapytanie odbierane przez serwer, aby można było na żywo zobaczyć, co robi aplikacja. To zmiana dotycząca całego serwera, dostępna tylko na serwerach zarządzanych przez WolfCore Dev.',
    cargando: 'Odczytywanie stanu dziennika…',
    estadoTitulo: 'Stan dziennika',
    estadoActivo: 'Zapisywanie wszystkich zapytań',
    estadoApagado: 'Dziennik wyłączony',
    apagaEn: (min: number) => `Wyłączy się samoczynnie za ${min} min.`,
    fines: {
      usuario: 'Wyłączono ręcznie.',
      plazo: 'Wyłączył się samoczynnie po upływie czasu.',
      tope: 'Wyłączył się samoczynnie po osiągnięciu limitu rozmiaru.',
      arranque: 'Wyłączył się sam: pozostał włączony z poprzedniej sesji.',
      cierre: 'Wyłączono przy zamykaniu aplikacji.',
    },
    noGestionada:
      'Ten serwer nie jest zarządzany przez WolfCore Dev: włączenie jego dziennika zmieniłoby konfigurację innego programu, dlatego ta opcja nie jest tu dostępna.',
    avisoSensible:
      'Dziennik zapisuje każde zapytanie wraz z wartościami (adresy e-mail, skróty haseł, dane osobowe) i szybko rośnie: należy go używać tylko wtedy, gdy jest potrzebny. Wyłącza się samoczynnie, ma limit rozmiaru i jest przechowywany w folderze dzienników WolfCore Dev.',
    avisoSinValores:
      'Ten serwer ma bazy z prawdziwymi danymi: zapytania są wyświetlane bez wartości. Dziennik wyłącza się samoczynnie i ma limit rozmiaru.',
    minutos: 'Wyłącz po (min)',
    activar: 'Włącz dziennik',
    desactivar: 'Wyłącz dziennik',
    borrar: 'Usuń dziennik',
    tamano: (actual: string, tope: string) => `Plik: ${actual} z maksymalnie ${tope}`,
    confirmarTitulo: 'Zmienić dziennik całego serwera?',
    confirmarBorrarTitulo: 'Usunąć plik dziennika?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} będzie zapisywać wszystkie zapytania do wszystkich swoich baz przez ${min} min, a potem wyłączy się samoczynnie.`,
    confirmarDesactivar: (nombre: string) => `${nombre} przestanie zapisywać zapytania.`,
    confirmarBorrar:
      'Plik z zapisanymi zapytaniami zostanie usunięty. Tej operacji nie można cofnąć.',
    confirmarBorrarPg:
      'W PostgreSQL zapytania trafiają do dziennika samej usługi: zostanie on całkowicie wyczyszczony, łącznie z komunikatami startowymi. Tej operacji nie można cofnąć.',
    confirmarBoton: 'Tak, zmień',
    activado: 'Dziennik włączony.',
    desactivado: 'Dziennik wyłączony.',
    borrado: 'Plik dziennika usunięty.',
    filtroTexto: 'Filtruj według tekstu',
    filtroBase: 'Baza',
    filtroTipo: 'Typ instrukcji',
    umbral: 'Wolne od (ms)',
    pausar: 'Wstrzymaj',
    seguir: 'Wznów',
    limpiarVista: 'Wyczyść widok',
    sinDuracion:
      'MySQL i MariaDB nie zapisują w tym dzienniku czasu trwania: do wolnych zapytań służy narzędzie „Wolne zapytania”.',
    sinCoincidencias: 'Żadne zapytanie nie pasuje do filtra',
    vacioTitulo: 'Brak zapytań',
    vacioActivo: 'Wystarczy używać aplikacji: zapytania pojawią się tu w ciągu kilku sekund.',
    vacioApagado: 'Włącz dziennik, aby widzieć zapytania na żywo.',
    columnas: { hora: 'Godzina', base: 'Baza', tipo: 'Typ', duracion: 'Czas trwania', sql: 'SQL' },
    tipos: {
      select: 'Odczyt',
      insert: 'Wstawienie',
      update: 'Aktualizacja',
      delete: 'Usunięcie',
      ddl: 'Struktura',
      transaccion: 'Transakcja',
      otra: 'Inne',
    },
    lenta: 'Wolne',
    sqlOculto: 'SQL ukryty (nie można go wyświetlić bez wartości)',
  },
  consultasLentas: {
    boton: 'Wolne zapytania',
    titulo: (motor: string) => `Wolne zapytania w ${motor}`,
    descripcion: 'Zapytania trwające dłużej niż wybrany czas, od najwolniejszego do najszybszego.',
    cargando: 'Wczytywanie wolnych zapytań…',
    estadoTitulo: 'Stan dziennika',
    estadoActivo: (s: string) =>
      `Rejestrowanie jest włączone: zapytania dłuższe niż ${s} s są zapisywane.`,
    estadoApagado: 'Rejestrowanie jest wyłączone.',
    noGestionada:
      'WolfCore Dev nie zarządza tym serwerem (na przykład uruchomionym przez inny program): tutaj można go tylko przeglądać, nie zmieniać.',
    umbral: 'Zapisuj zapytania dłuższe niż (sekundy)',
    activar: 'Włącz rejestrowanie',
    aplicarUmbral: 'Zmień czas',
    desactivar: 'Wyłącz rejestrowanie',
    actualizar: 'Odczytaj dziennik ponownie',
    confirmarTitulo: 'Zmień rejestrowanie wolnych zapytań',
    confirmarActivar: (motor: string, s: string) =>
      `Rejestrowanie zostanie włączone dla całego serwera ${motor} (zapytania dłuższe niż ${s} s) i zapisane w jego konfiguracji. Dotyczy wszystkich jego baz danych.`,
    confirmarDesactivar: (motor: string) =>
      `Rejestrowanie zostanie wyłączone dla całego serwera ${motor} i zapisane w jego konfiguracji. To, co już zapisano, zostaje zachowane.`,
    confirmarBoton: 'Potwierdź zmianę',
    cancelar: 'Anuluj',
    activado: 'Rejestrowanie wolnych zapytań włączone',
    desactivado: 'Rejestrowanie wolnych zapytań wyłączone',
    privacidad:
      'SQL jest pokazywany z wartościami zastąpionymi przez „?”, ponieważ może zawierać prawdziwe dane klientów. Nic z tego nie opuszcza tego komputera ani nie jest zapisywane w dziennikach aplikacji.',
    columnas: {
      duracion: 'Czas trwania',
      filas: 'Przejrzane wiersze',
      base: 'Baza danych',
      fecha: 'Data',
      sql: 'Zapytanie',
      acciones: 'Działania',
    },
    sinBase: 'Nieprzypisane',
    verLiteral: 'Pokaż dosłownie',
    ocultarLiteral: 'Ukryj wartości',
    literalAviso: 'SQL taki, jaki jest, z wartościami',
    sqlOculto: 'SQL ukryty',
    sqlOcultoAyuda:
      'Tego zapytania nie można pokazać bez ryzyka dla prawdziwych danych: ten serwer ma bazy danych z prawdziwymi danymi lub zapytania nie da się bezpiecznie przypisać do bazy danych.',
    copiar: 'Kopiuj',
    copiado: 'Zapytanie skopiowane',
    truncado: (n: number) =>
      `Pokazano co najwyżej ${n} najwolniejszych zapytań z końca dziennika (ostatnie 5 MB).`,
    vacioTitulo: 'Nie zapisano jeszcze wolnych zapytań',
    vacioTextoApagado:
      'Należy włączyć rejestrowanie i korzystać ze swoich stron: zapytania trwające dłużej niż wybrany czas pojawią się tutaj.',
    vacioTextoActivo:
      'Jak dotąd żadne zapytanie nie przekroczyło wybranego czasu. Należy korzystać ze stron i ponownie odczytać dziennik.',
  },
  esquemaBd: {
    boton: 'Zobacz schemat',
    titulo: (base: string) => `Schemat ${base}`,
    descripcion:
      'Tylko do odczytu: tabele, kolumny, klucze i relacje. Dane z tabel nie są odczytywane.',
    cargando: 'Odczytywanie schematu…',
    error: 'Nie udało się odczytać schematu bazy danych.',
    reintentar: 'Spróbuj ponownie',
    buscar: 'Szukaj tabeli',
    tablas: (n: number) => plural(n, 'tabela', 'tabele', 'tabel'),
    vista: 'widok',
    truncado: (n: number) => `Listę obcięto do ${n} tabel: baza danych ma ich więcej.`,
    sinResultados: 'Żadna tabela nie pasuje do wyszukiwania.',
    elegir: 'Należy wybrać tabelę z listy, aby zobaczyć jej kolumny, klucze i relacje.',
    columnas: 'Kolumny',
    indices: 'Indeksy',
    sinIndices: 'Ta tabela nie ma indeksów.',
    relaciones: 'Relacje',
    sinRelaciones: 'Ta tabela nie ma relacji z innymi.',
    salientes: 'Odwołuje się do',
    entrantes: 'Odwołują się do niej',
    alBorrar: 'Przy usuwaniu:',
    alActualizar: 'Przy aktualizacji:',
    irA: (tabla: string) => `Przejdź do tabeli ${tabla}`,
    col: {
      nombre: 'Kolumna',
      tipo: 'Typ',
      nulo: 'Dopuszcza NULL',
      defecto: 'Domyślnie',
      clave: 'Klucz',
    },
    si: 'Tak',
    no: 'Nie',
    pk: 'PK',
    unico: 'unikalny',
    vacioTitulo: 'Ta baza danych nie ma tabel',
    vacioTexto: 'Po utworzeniu tabel (na przykład migracjami swojego projektu), pojawią się tutaj.',
    volverAlDiagrama: 'Wróć do diagramu',
  },
  sitios: {
    tipos: {
      rails: 'Rails (port lokalny)',
      springboot: 'Spring Boot (port lokalny)',
      aspnet: 'ASP.NET Core (port lokalny)',
      go: 'Go (port lokalny)',
      rust: 'Rust (port lokalny)',
      bun: 'Bun (port lokalny)',
      deno: 'Deno (port lokalny)',
    },
    tiposCortos: {
      rails: 'Rails',
      springboot: 'Spring Boot',
      aspnet: 'ASP.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
    },
  },
  asistentes: {
    soloConfiguracion: 'Znaleziono konfigurację; nie wykryto programu',
    conectadoPuente: 'Połączono przez most wolf mcp: działa, dopóki WolfCore Dev jest otwarty',
    motivoSinCli:
      'Potrzebne jest polecenie wolf: proszę dodać je do PATH w Ustawieniach (sekcja polecenia wolf) i wykryć ponownie.',
    notaPuente:
      'Łączy się przez most «wolf mcp»: plik zawiera tylko polecenie, które go uruchamia, nigdy token, i działa także wtedy, gdy program zostanie otwarty osobno. WolfCore Dev musi być otwarty, z włączonym serwerem MCP.',
    pestana: 'Połącz asystentów',
    explicacion:
      'Po połączeniu asystent AI (Claude, Codex…) może przeglądać usługi WolfCore Dev i nimi zarządzać; każda wrażliwa operacja zawsze wymaga potwierdzenia.',
    alcance:
      'WolfCore Dev dodaje lub usuwa tylko własny wpis „wolfcore” w konfiguracji każdego programu, wcześniej zapisuje kopię z datą i nigdy nie zapisuje tokenu w tych plikach.',
    notaVariable:
      'Aby działało, proszę otworzyć asystenta z poziomu WolfCore Dev (AI › Agenci › „Otwórz w projekcie”).',
    recargar: 'Wykryj ponownie',
    conectado: 'Połączony: proszę otworzyć go z WolfCore Dev (AI › Agenci)',
    conectadoAppGrafica: 'Proszę otworzyć go z WolfCore Dev (AI › Agenci), aby mógł się połączyć',
    noSePudoLeer: 'Nie można odczytać',
    instalado: 'Zainstalowany, niepołączony',
    noInstalado: 'Niezainstalowany',
    noCompatible: 'Jeszcze nieobsługiwany',
    motivoLocales:
      'Wymagałoby to zapisania tokenu jawnym tekstem; pojawi się razem z bezpiecznym pośrednikiem.',
    motivoAppGrafica:
      'To aplikacja graficzna, a AI › Agenci nie potrafi jeszcze otworzyć jej z tokenem: „Połącz” pozostaje wyłączone, dopóki nie będzie to możliwe.',
    motivoIlegible: {
      invalido:
        'Jego konfiguracja jest nieprawidłowa; WolfCore Dev jej nie rusza. Proszę ją poprawić lub przywrócić z kopii.',
      demasiado_grande:
        'Plik przekracza 5 MB i nie wygląda na konfigurację; WolfCore Dev go nie rusza.',
      sin_acceso: 'Nie udało się otworzyć pliku (uprawnienia lub to nie jest zwykły plik).',
    },
    conectar: 'Połącz',
    quitar: 'Rozłącz',
    copiar: 'Kopiuj konfigurację',
    carpeta: 'Otwórz folder konfiguracji',
    archivo: 'Plik konfiguracji',
    cambios: 'To zmieni się w pliku:',
    omitidas: (n: number) => `… ${n} niezmienionych wierszy …`,
    titulo: (n: string) => `Połącz ${n}`,
    tituloQuitar: (n: string) => `Usuń połączenie z ${n}`,
    aceptarConectar: 'Połącz',
    aceptarQuitar: 'Usuń połączenie',
    preparando: 'Przygotowywanie podglądu…',
    archivoNuevo: 'Plik jeszcze nie istnieje: zostanie utworzony.',
    sinCambios: 'Nie ma nic do zmiany: już tak jest.',
    copiaPrevia:
      'Przed zapisem obok pliku zapisywana jest kopia z datą (zachowywanych jest ostatnich 5).',
    comentarios:
      'Uwaga: komentarze wewnątrz wpisu „wolfcore” zostaną utracone. Reszta pliku się nie zmienia.',
    finalesMezclados:
      'Uwaga: plik miesza zakończenia wierszy (CRLF i LF), a ponieważ jest zapisywany w całości, zostaną ujednolicone.',
    hConectado: (n: string) => `${n} połączony.`,
    hQuitado: (n: string) => `Usunięto połączenie z ${n}.`,
    hSinCambios: 'Nic się nie zmieniło.',
    hCopia: (n: string) => `Zapisano kopię: ${n}`,
    hTokenEscrito:
      'Plik zawierał token jawnym tekstem: kopia go ukrywa, a plik już go nie zawiera.',
    hTokenSigue: (donde: string) =>
      `Token nadal jest zapisany jawnym tekstem w innym miejscu pliku („${donde}”) i nie został ruszony: proszę usunąć go ręcznie. Poprzednia kopia przechowuje go zamaskowany (***).`,
    hCopiada: 'Skopiowano konfigurację (bez tokenu).',
  },
  avisoPlegable: {
    verDetalles: 'Pokaż szczegóły',
    ocultarDetalles: 'Ukryj szczegóły',
    tunelesRapidos: 'Jak działają szybkie tunele',
    seguridadBuzones: 'Uwagi o przechwytywaczach poczty i bezpieczeństwie',
    sinProveedores: 'Nie ma jeszcze zdalnych dostawców SMTP',
  },
  agentes: {
    conectado: 'Połączono',
    desconectar: 'Rozłącz',
    notaMcpTitulo: 'Jak agenci uwierzytelniają się w MCP',
  },
  actualizaciones: {
    titulo: 'Aktualizacje',
    dialogoTitulo: 'Dostępna jest nowa wersja WolfCore Dev',
    versiones: (actual: string, nueva: string) =>
      `Zainstalowana wersja: ${actual}. Nowa wersja: ${nueva}.`,
    notas: 'Nowości',
    smartscreen:
      'System Windows może wyświetlić ostrzeżenie SmartScreen, ponieważ WolfCore Dev nie jest jeszcze podpisany certyfikatem podpisywania kodu. Pobrany plik jest przed instalacją weryfikowany sumą kontrolną (sha512).',
    respaldoSinBases:
      'Przed instalacją zapisywana jest kopia zapasowa ustawień. Nie obejmuje ona baz danych ani haseł: w razie potrzeby proszę samodzielnie wykonać kopię baz. Nic nie jest instalowane bez Państwa potwierdzenia.',
    masTarde: 'Później',
    omitir: 'Pomiń tę wersję',
    actualizarAhora: 'Zaktualizuj teraz',
    instalar: 'Zainstaluj i uruchom ponownie',
    descargando: (porcentaje: number) => `Pobieranie… ${porcentaje}%`,
    lista:
      'Aktualizacja została pobrana i zweryfikowana. Podczas instalacji WolfCore Dev zamknie się, zainstaluje bez kreatora (Windows może poprosić o uprawnienia administratora) i sam uruchomi się ponownie.',
    ajustes: {
      sinClave:
        'Aktualizacje są wyłączone: ta wersja nie ma skonfigurowanego klucza publikacji, więc nie może sprawdzić autentyczności nowej wersji. Mogą Państwo zobaczyć wersje opublikowane na GitHub i zainstalować je ręcznie.',
      abrirPagina: 'Otwórz stronę z wersjami',
      reportar: 'Zgłoś problem lub poproś o funkcję',
      descripcion:
        'WolfCore Dev szuka nowych wersji wyłącznie wśród oficjalnie opublikowanych na GitHub i nigdy nie instaluje żadnej bez Państwa potwierdzenia.',
      buscarAlAbrir: 'Sprawdzaj aktualizacje po uruchomieniu',
      buscarAhora: 'Sprawdź teraz',
      alDia: 'WolfCore Dev jest aktualny.',
      ultima: (fecha: string) => `Ostatnie sprawdzenie: ${fecha}`,
      nunca: 'Jeszcze nie sprawdzano.',
      omitida: (version: string) => `Pominięta wersja: ${version}`,
      volverAvisar: 'Powiadamiaj ponownie',
    },
  },
  diagramaBd: {
    boton: 'Pokaż diagram',
    titulo: (base: string) => `Diagram bazy ${base}`,
    descripcion:
      'Tylko do odczytu: tabele, klucze i relacje są rysowane, z powiększaniem i przeciąganiem. Żadne dane z Państwa tabel nie są odczytywane.',
    ayuda:
      'Proszę przeciągnąć tło, aby się przemieszczać, i użyć kółka myszy do powiększania lub pomniejszania. Kliknięcie tabeli wyróżnia jej relacje.',
    calculando: 'Obliczanie diagramu…',
    error: 'Nie udało się narysować diagramu bazy.',
    recortado: (mostradas: number, total: number) =>
      `Narysowano ${mostradas} z ${total} tabel: najbliższe wybranej. Proszę wybrać inną tabelę, aby zobaczyć ją wraz z relacjami.`,
    fueraDeVista: (n: number) => `Relacje z tabelami poza widokiem: ${n}`,
    enfocar: 'Tabela główna',
    buscar: 'Szukaj tabeli…',
    acercar: 'Powiększ',
    alejar: 'Pomniejsz',
    ajustar: 'Dopasuj do okna',
    lienzo: 'Diagram tabel bazy danych i ich relacji',
    tabla: (nombre: string, columnas: number) => `Tabela ${nombre} (kolumny: ${columnas})`,
    otrasColumnas: (n: number) => `Pozostałe kolumny: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: klucz główny. FK: klucz obcy. Każda linia łączy pole z polem, na które wskazuje; 1:N oznacza, że jeden wiersz tabeli docelowej może mieć wiele powiązanych wierszy, a 1:1 — tylko jeden.',
    esquema: 'Schemat',
    todosEsquemas: 'Wszystkie schematy',
    exportarSvg: 'Eksportuj SVG',
    exportarPng: 'Eksportuj PNG',
    exportado: 'Diagram zapisany.',
    errorExportar: 'Nie udało się wyeksportować diagramu.',
    topeAlcanzado: (n: number) =>
      `Osiągnięto limit ${n} odczytanych tabel: baza zawiera ich więcej i nie pojawiają się na diagramie.`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Otwórz w czacie',
    abrirEnChatAyuda:
      'Zen-Pas odpowiada tylko na pytania o WolfCore Dev. Możesz zadać to pytanie w czacie, który nie widzi programu ani Twoich projektów.',
    fijas: {
      saludo:
        'Dzień dobry! Jestem Zen-Pas, asystent WolfCore Dev. Mogę wyjaśnić, jak korzystać z aplikacji, co oznacza błąd lub ostrzeżenie, i podpowiedzieć usprawnienia. W czym mogę pomóc?',
      gracias:
        'Cała przyjemność po mojej stronie! Jeśli potrzeba czegoś jeszcze w sprawie WolfCore Dev, jestem tutaj.',
      despedida: 'Do zobaczenia! Gdy będę potrzebny, proszę otworzyć mnie ikoną wilka.',
      ayuda:
        'Jestem Zen-Pas, asystent WolfCore Dev. Możesz rozmawiać ze mną o wszystkim: o aplikacji, programowaniu czy dowolnym pytaniu. Nie mam narzędzi: niczego sam nie zmieniam ani nie uruchamiam, tylko wyjaśniam, jak to zrobić.',
      sinModelo:
        'Aby odpowiedzieć, potrzebuję modelu AI, a teraz żaden nie jest dostępny. Opcja 1 (lokalna i prywatna): proszę włączyć Ollamę w Usługach i zainstalować model w AI › Modele lokalne (na przykład llama3.2). Opcja 2: proszę wybrać dostawcę chmurowego w selektorze poniżej.',
    },
    titulo: 'Asystent Zen-Pas',
    abrir: 'Otwórz Zen-Pas, asystenta',
    cerrar: 'Zamknij Zen-Pas',
    ayudaMover: 'Proszę przeciągnąć go lub użyć strzałek, aby go przesunąć; Esc zamyka panel',
    soloLectura:
      'Tylko odczyt: Zen-Pas korzysta z podręcznika i stanu aplikacji, ale niczego nie zmienia ani nie uruchamia.',
    conversacion: 'Rozmowa z Zen-Pas',
    vacio:
      'Zapytaj, o co chcesz: jak korzystać z WolfCore Dev, co oznacza błąd, pytanie o programowanie lub cokolwiek innego.',
    rechazo:
      'Mogę pomóc tylko w sprawach WolfCore Dev. Proszę spróbować zadać pytanie o aplikację.',
    irA: (pantalla: string) => `Przejdź do: ${pantalla}`,
    fuentes: 'Źródła z podręcznika',
    viaLocal: (modelo: string) => `${modelo} odpowiedział na tym komputerze`,
    viaNube: (nombre: string) => `${nombre} odpowiedział (pytanie opuściło komputer)`,
    nuevaConversacion: 'Nowa rozmowa',
    ocultar: {
      boton: 'Ukryj asystenta',
      ayuda: 'Ukryj Zen-Pas. Wróci po naciśnięciu „Poproś Zen-Pas o pomoc” lub z Ustawień.',
      mostrar: 'Pokaż asystenta Zen-Pas',
      descripcion:
        'Pływający wilk, który objaśnia aplikację i jej błędy. Jeśli wolisz go nie widzieć, możesz go ukryć; wróci, gdy poprosisz Zen-Pas o pomoc lub włączysz go tutaj.',
    },
    pensando: 'Myślę…',
    dondeSeProcesa: 'Gdzie jest przetwarzane',
    local: 'Na tym komputerze (Ollama)',
    saleDelEquipo: 'opuszcza komputer',
    sinModeloLocal:
      'Ollama nie ma zainstalowanego żadnego modelu: proszę zainstalować go w IA › Modele lokalne lub wybrać dostawcę w chmurze.',
    avisoNube: (nombre: string) =>
      `Pytanie, kilka fragmentów podręcznika i podsumowanie stanu bez nazw opuszczą ten komputer w kierunku: ${nombre}. Zen-Pas nigdy nie wysyła kluczy ani plików .env.`,
    aceptoNube: 'Rozumiem, że moje pytanie opuszcza ten komputer',
    pregunta: 'Pytanie',
    ejemplo: 'Na przykład: jak utworzyć bazę danych?',
    cancelar: 'Anuluj',
    preguntar: 'Zadaj pytanie',
    enmascarado: 'Część odpowiedzi ukryto, bo wyglądała jak sekret.',
  },
  copias: {
    titulo: 'Kopie zapasowe',
    integra:
      'Kopia nienaruszona: każdy plik zgadza się ze swoim odciskiem SHA-256. Bez szyfrowania nie da się sprawdzić jej pochodzenia.',
    sinCifrarTitulo: 'Kopia bez szyfrowania',
    sinCifrarTexto:
      'Bez szyfrowania: nie da się sprawdzić jej pochodzenia. Mógł ją tam zostawić każdy, kto może zapisywać w miejscu docelowym. Otwórz ją tylko, jeśli wiesz, że jest Twoja.',
    sinCifrarAbrir: 'Otwórz mimo to',
    soloNube: (n: number) =>
      n === 1
        ? '1 plik dostępny tylko w chmurze nie został skopiowany (jest w OneDrive, ale nie został pobrany).'
        : `Pliki dostępne tylko w chmurze nieskopiowane: ${n} (są w OneDrive, ale nie zostały pobrane).`,
    configuracion: 'Konfiguracja',
    descripcion:
      'Kopie Twoich projektów, baz WolfCore Dev i ustawień w synchronizowanym folderze (OneDrive, Google Drive, Dropbox) lub w magazynie zgodnym z S3. Nigdy nie zawierają .env, kluczy ani node_modules.',
    sinConfigurar:
      'Kopie zapasowe nie są jeszcze skonfigurowane. Wybierz, gdzie je przechowywać, co uwzględnić i kiedy je tworzyć.',
    configurar: 'Skonfiguruj kopie',
    estados: {
      ok: 'Aktualne',
      error: 'Ostatnia nieudana',
      sin: 'Nieskonfigurowane',
      curso: 'Tworzenie kopii…',
      nunca: 'Brak kopii',
    },
    estado: 'Stan',
    ultima: 'Ostatnia kopia',
    proxima: 'Następna kopia',
    nunca: 'Jeszcze żadnej',
    soloManual: 'Tylko na Twoje żądanie',
    correcta: 'Udana',
    fallida: (motivo: string) => `Nieudana: ${motivo}`,
    hacerAhora: 'Utwórz kopię teraz',
    copiando: 'Tworzenie kopii…',
    hecha: (n: number) => `Kopia zapisana. Liczba przechowywanych kopii: ${n}.`,
    omitidos: (n: number) => `Pominięte elementy: ${n} (np. baza, której usługa jest zatrzymana).`,
    destino: 'Miejsce docelowe',
    incluir: 'Zawartość',
    cuando: 'Kiedy',
    cifrado: 'Szyfrowanie',
    cambiar: 'Zmień',
    probar: 'Testuj połączenie',
    probarOk: 'Połączenie w porządku: można zapisywać w miejscu docelowym.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Inny folder',
      s3: 'Zgodny z S3',
    },
    opciones: {
      proyectos: 'Projekty',
      git: 'Folder .git każdego projektu',
      bases: 'Bazy danych WolfCore Dev',
      config: 'Ustawienia WolfCore Dev',
    },
    ayudas: {
      proyectos: 'Bez node_modules i vendor. Nigdy .env ani plików kluczy.',
      git: 'Historia Git każdego projektu (zajmuje więcej miejsca).',
      bases:
        'Zrzuty działających instancji WolfCore Dev. MySQL ani PostgreSQL innego programu nigdy nie są ruszane.',
      config: 'Witryny, wersje i ustawienia, bez kluczy i sekretów.',
    },
    nadaIncluido: 'Nic nie wybrano',
    frecuencias: { manual: 'Ręcznie', diaria: 'Codziennie', semanal: 'Co tydzień' },
    frecuencia: 'Częstotliwość',
    hora: 'Godzina',
    dia: 'Dzień',
    dias: ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'],
    conservar: 'Przechowywane kopie',
    conservarAyuda: 'Najstarsze kopie z tego komputera są usuwane automatycznie (od 1 do 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} o ${hora} · przechowywane: ${conservar}`,
    resumenManual: (conservar: number) => `Ręcznie · przechowywane: ${conservar}`,
    programaAyuda:
      'Kopia powstaje, gdy WolfCore Dev jest otwarty; jeśli o tej porze był zamknięty, powstaje przy jego otwarciu.',
    cifrar: 'Szyfruj hasłem',
    cifrarAyuda:
      'AES-256-GCM z kluczem wyprowadzonym z Twojego hasła. Bez hasła nic nie da się przywrócić: przechowuj je w bezpiecznym miejscu.',
    sinCifrar: 'Bez szyfrowania',
    cifradaRecordada: 'Szyfrowane · hasło zapamiętane na tym komputerze',
    cifradaSinRecordar: 'Szyfrowane · hasło jest pytane przy każdej kopii',
    contrasena: 'Hasło',
    contrasenaRepetir: 'Powtórz hasło',
    recordar: 'Zapamiętaj na tym komputerze (szyfrowane przez system)',
    recordarAyuda: 'Kopie zaplanowane działają tylko z zapamiętanym hasłem.',
    contrasenaGuardada: 'Hasło zapamiętane ✓',
    olvidar: 'Zapomnij',
    problemaCorta: (n: number) => `Hasło musi mieć co najmniej ${n} znaków.`,
    problemaDistinta: 'Hasła nie są zgodne.',
    pedirTitulo: 'Hasło kopii',
    pedirTexto: 'Wpisz hasło, którym szyfrowane są kopie. Zostanie użyte tylko tym razem.',
    continuar: 'Dalej',
    lista: 'Zapisane kopie',
    listaVacia: 'W tym miejscu docelowym nie ma jeszcze kopii.',
    actualizar: 'Odśwież',
    alcances: { completa: 'Pełna', proyecto: 'Projekt', base: 'Baza danych' },
    cifradaEtiqueta: 'Szyfrowana',
    deOtroEquipo: 'Z innego komputera',
    restaurar: 'Przywróć…',
    asistente: {
      titulo: 'Konfiguracja kopii zapasowych',
      pasos: ['Miejsce docelowe', 'Zawartość', 'Kiedy i szyfrowanie'],
      atras: 'Wstecz',
      siguiente: 'Dalej',
      guardar: 'Zapisz',
      destinoAyuda:
        'WolfCore Dev zapisuje jeden plik na kopię w miejscu docelowym; w synchronizowanym folderze wysyła go aplikacja chmury.',
      detectadas: 'Synchronizowane foldery tego komputera',
      otraCarpeta: 'Inny folder…',
      carpetaElegida: 'Wybrany folder',
      s3: 'Magazyn zgodny z S3',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… Tylko HTTPS.',
      endpoint: 'Endpoint',
      region: 'Region',
      bucket: 'Kubeł',
      prefijo: 'Prefiks (opcjonalnie)',
      estiloRuta: 'Adresy w stylu ścieżki',
      estiloRutaAyuda:
        'Zostaw włączone dla MinIO i większości zgodnych usług; wyłącz, jeśli dostawca wymaga bucket.domena.',
      clave: 'Klucz dostępu',
      secreta: 'Klucz tajny',
      guardada: 'Zapisany ✓',
      clavesAyuda:
        'Są przechowywane w postaci zaszyfrowanej przez system i nigdy więcej nie są pokazywane.',
      ...r21Pl.nube.asistente,
      elegirDestino: 'Wybierz miejsce docelowe, aby kontynuować.',
      faltanClaves: 'Wpisz klucz dostępu i klucz tajny.',
      incluirAyuda:
        'Nigdy nie są uwzględniane: .env, klucze prywatne, poświadczenia narzędzi, node_modules i vendor.',
      guardado: 'Kopie zapasowe skonfigurowane.',
    },
    restaurarTitulo: (fecha: string) => `Przywróć kopię z ${fecha}`,
    abrir: 'Otwórz kopię',
    abriendo: 'Pobieranie i weryfikacja kopii…',
    contrasenaCopia: 'Ta kopia jest zaszyfrowana: wpisz jej hasło.',
    verificada: 'Kopia zweryfikowana: każdy plik zgadza się ze swoim odciskiem SHA-256.',
    proyectos: 'Projekty',
    archivos: (n: number, tamano: string) => `Pliki: ${n} · ${tamano}`,
    bases: 'Bazy danych',
    baseReemplaza: 'Już istnieje: zostanie zastąpiona (najpierw zapisywana jest migawka).',
    baseNueva: 'Zostanie utworzona w swojej instancji WolfCore Dev.',
    baseApagada: 'Uruchom jej instancję WolfCore Dev, aby ją przywrócić.',
    config: 'Ustawienia WolfCore Dev',
    configAyuda:
      'Zapisywane jako profil .wolfperfil: zaimportuj go w Profilach, aby zobaczyć zmiany przed zastosowaniem.',
    carpeta: 'Folder przywracania',
    elegirCarpeta: 'Wybierz folder…',
    sinCarpeta: 'Nie wybrano folderu',
    carpetaAyuda: 'Każdy projekt trafia do nowego podfolderu: nic nie jest nadpisywane.',
    nadaElegido: 'Wybierz, co przywrócić.',
    confirmarTitulo: 'Przywrócić teraz?',
    confirmarProyectos: (n: number) => `Projekty do nowych folderów: ${n}.`,
    confirmarBases: (n: number) =>
      `Bazy przywracane w instancjach WolfCore Dev: ${n}; dla istniejących najpierw zapisywana jest migawka.`,
    confirmarConfig: 'Ustawienia zapisywane są jako profil do późniejszego importu.',
    confirmar: 'Przywróć',
    restaurado: 'Przywracanie zakończone.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `Baza ${base} przywrócona.`,
    restauradoConfig: (archivo: string) => `Profil ustawień: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Kopie: ostatnia ${hace}`,
      error: (hace: string) => `Kopie: ostatnia nieudana (${hace})`,
      nunca: 'Kopie: jeszcze żadnej',
      curso: 'Kopie: tworzenie kopii…',
      sin: 'Kopie zapasowe nieskonfigurowane',
    },
    menuProyecto: 'Kopia do chmury teraz',
    menuSinConfigurar: 'Najpierw skonfiguruj kopie zapasowe w Ustawieniach.',
    menuHecha: (nombre: string) => `Kopia ${nombre} zapisana w chmurze.`,
    respaldarNube: 'Zapisz także w chmurze',
    respaldarNubeAyuda: (destino: string) => `Dodatkowo kopia tej bazy w: ${destino}`,
    respaldarNubeHecha: 'Kopia w chmurze zapisana.',
    respaldarNubeFallo: 'Lokalna kopia jest gotowa, ale kopia do chmury się nie udała.',
  },
  respaldoNube: {
    titulo: 'Szyfrowana kopia zapasowa w chmurze',
    descripcion:
      'WolfCore Dev zapisuje zaszyfrowany plik w folderze synchronizowanym przez Google Drive, OneDrive lub Dropbox. Nie loguje się do żadnej chmury i nie przechowuje Pana/Pani hasła: bez niego nikt nie otworzy kopii zapasowej.',
    aviso:
      'Proszę przechowywać hasło w bezpiecznym miejscu. Po jego utracie kopii zapasowej nie da się odzyskać.',
    carpeta: 'Folder synchronizowany',
    sinCarpeta: 'Nie wybrano jeszcze żadnego folderu.',
    elegir: 'Wybierz folder…',
    sugeridas: 'Wykryte foldery',
    copias: 'Liczba przechowywanych kopii',
    incluirBases: 'Uwzględnij bazy danych',
    incluirCa: 'Uwzględnij urząd certyfikacji i certyfikaty',
    frase: 'Hasło szyfrowania',
    fraseRepetida: 'Powtórz hasło',
    problemas: {
      frase_corta: (min: number) => `Hasło musi mieć co najmniej ${min} znaków.`,
      distinta: 'Oba hasła nie są takie same.',
    },
    respaldar: 'Utwórz kopię teraz',
    hecho: (copias: number) => `Kopia zapisana i zweryfikowana. Kopie w folderze: ${copias}.`,
    listaTitulo: 'Kopie zapasowe w folderze',
    vacia: 'W tym folderze nie ma kopii zapasowych.',
    verificar: 'Sprawdź',
    restaurar: 'Przywróć…',
    verificado: 'Kopię zapasową można otworzyć tym hasłem i jest nienaruszona.',
    pideFrase: 'Wpisz hasło, aby sprawdzić lub przywrócić.',
  },
  nav: {
    ayuda: 'Pomoc',
    confianza: 'Certyfikaty',
  },
  barra: {
    contraerBuscador: 'Zwiń wyszukiwarkę do lupy',
    expandirBuscador: 'Pokaż pełną wyszukiwarkę',
    plegarMenu: 'Zwiń menu',
    desplegarMenu: 'Rozwiń menu',
    memoriaAyuda: 'Proszę wybrać zakres: lekki, umiarkowany lub głęboki',
    discoEtiqueta: 'Zwolnij miejsce na dysku',
    discoAyuda:
      'Wyszukuje pliki tymczasowe i pamięci podręczne, które można usunąć, i pokazuje listę przed usunięciem czegokolwiek',
    atras: 'Wstecz (Alt+←)',
    adelante: 'Dalej (Alt+→)',
    volverA: (pantalla: string) => `Wróć do: ${pantalla}`,
  },
  ayuda: {
    descripcion:
      'Podręcznik WolfCore Dev z wyszukiwarką. Naciśnięcie F1 na dowolnym ekranie otwiera jego rozdział.',
    buscar: 'Szukaj w podręczniku… (np. „zmiana portu”, „tworzenie bazy”)',
    capitulos: 'Rozdziały',
    resultados: (n: number) => `Wyniki: ${n}`,
    sinResultados: (q: string) =>
      `Nie znaleziono „${q}” w podręczniku. Proszę spróbować innych słów lub zapytać Zen-Pas.`,
    preguntarLobo: 'Zapytaj Zen-Pas',
    soloEspanol: 'Podręcznik jest na razie dostępny tylko po hiszpańsku.',
    exportar: {
      boton: 'Eksportuj',
      capituloPdf: 'Ten rozdział jako PDF',
      capituloWord: 'Ten rozdział jako Word (.docx)',
      completoPdf: 'Cały podręcznik jako PDF',
      completoWord: 'Cały podręcznik jako Word (.docx)',
      preparando: 'Przygotowywanie dokumentu…',
      hecho: 'Dokument zapisany',
    },
    masEnManual: 'Więcej w podręczniku →',
    capituloNoExiste: 'Taki rozdział nie istnieje. Proszę wybrać jeden z listy.',
    grupoManual: 'Podręcznik',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `Wybierz PHP dla ${dominio} →`,
  },
  selectorModelo: {
    vision: 'wizja',
    grupoCombos: 'Kombinacje (kilku dostawców z zapasowym)',
    comboEtiqueta: 'Kombinacja',
    etiqueta: 'Model',
    automatico: 'Automatycznie (pierwszy dostępny model lokalny)',
    grupoLocal: 'Na tym komputerze',
    grupoNube: 'Chmura (pytanie opuszcza komputer)',
    nubeEtiqueta: 'Chmura',
    local: 'lokalnie',
    nube: 'chmura',
    usando: 'Używany: {modelo} ({donde})',
    ollamaApagado: 'Ollama nie jest uruchomiona.',
    encender: 'Włączyć? (AI › Lokalne)',
    sinModelos: 'Brak zainstalowanych modeli lokalnych.',
    instalar: 'Zainstalować jeden? (AI › Lokalne)',
    buscar: 'Szukaj ponownie',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev zarządza lokalnym środowiskiem programistycznym w systemie Windows: usługami, witrynami .test z HTTPS, bazami danych, tunelami, narzędziami i AI, wszystko w jednej aplikacji.',
    licenciaPrograma: 'WolfCore Dev jest rozpowszechniany na licencji MIT.',
    notasTitulo: (v: string) => `Nowości w wersji ${v}`,
    sinNotas: 'Ta wersja nie ma notatek.',
    anteriores: 'Poprzednie wersje',
    creditosTitulo: 'Podziękowania i licencje stron trzecich',
    creditosTexto:
      'WolfCore Dev opiera się na wolnym oprogramowaniu. Lista powstaje z zależności produkcyjnych dołączonych do aplikacji, z licencją każdej z nich.',
    verLicencias: (n: number) => `Pokaż wszystkie zależności (${n})`,
    ocultarLicencias: 'Ukryj listę',
    buscarLicencia: 'Szukaj zależności…',
    sinCoincidencias: 'Brak dopasowań.',
    abrirManual: 'Otwórz podręcznik',
    abrirRepositorio: 'Repozytorium i wydania',
  },
  plantillas: {
    renombrar: {
      titulo: 'Zmień nazwę szablonu',
      hecha: (nombre: string) => `Zmieniono nazwę szablonu na „${nombre}”.`,
      error: 'Nie udało się zmienić nazwy szablonu',
    },
    carpeta: {
      titulo: 'Szablon z folderu',
      intro:
        'Wybierz folder projektu: kopia jego plików zostanie zapisana jako szablon do zakładania nowych projektów. Nigdy nie są dołączane .env, vendor, node_modules, .git, klucze ani pliki wyglądające na zawierające sekret.',
      elegir: 'Wybierz folder',
      cambiar: 'Zmień folder',
      sinElegir: 'Nie wybrano jeszcze folderu.',
    },
    lista: {
      desdeCarpeta: 'Utwórz z folderu',
      editarEtiqueta: (nombre: string) => `Zmień nazwę szablonu ${nombre}`,
    },
  },
  capacidadesModelo: {
    aria: 'Możliwości modelu',
    detalle: 'Rodzina, rozmiar, kwantyzacja i kontekst według Ollama',
    segunOllama: 'Według Ollama.',
    estimada: 'Oszacowano na podstawie nazwy modelu: Ollama tego nie potwierdza.',
    contexto: (n: string) => `kontekst ${n}`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Obraz',
      audio: 'Dźwięk',
      herramientas: 'Narzędzia',
      codigo: 'Kod',
      razonamiento: 'Rozumowanie',
      embeddings: 'Embeddingi',
      contextoLargo: 'Długi kontekst',
    },
    descripciones: {
      vision: 'rozumie obrazy',
      audio: 'rozumie dźwięk',
      herramientas: 'może wywoływać narzędzia (funkcje) aplikacji',
      codigo: 'stworzony do programowania i uzupełniania kodu',
      razonamiento: 'rozumuje krok po kroku przed odpowiedzią',
      embeddings: 'zamienia tekst na wektory do wyszukiwania; nie służy do rozmowy',
      contextoLargo: 'przyjmuje długie teksty naraz',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Tokeny według dnia i dostawcy' : 'Szacowany koszt według dnia i dostawcy',
    metrica: 'Pokaż',
    tokens: 'Tokeny',
    coste: 'Koszt',
    unidadTokens: 'tokenów',
    dias90: '90 dni',
    totalPeriodo: (tokens: string, coste: string) => `W okresie: ${tokens} · szacunkowo ${coste}`,
    otros: 'Inne',
    sinUso: 'Brak zapytań tego dnia',
    solicitudes: (n: number) => `Zapytania: ${n}`,
    vacioTitulo: 'Brak użycia w tym okresie',
    cargando: 'Wczytywanie historii użycia…',
  },
  panelDisco: {
    limpiezaCompleta: 'Więcej opcji czyszczenia',
    buscando: 'Szukanie tego, co można wyczyścić…',
    nada: 'Teraz nie ma nic, co można bezpiecznie wyczyścić.',
    recientes:
      'Pliki tymczasowe młodsze niż 24 godziny i wszystko, co jest w użyciu, pozostają nietknięte.',
    limpiarX: (x: string) => `Wyczyść ${x}`,
    todoEnUso: 'Nic nie zwolniono: pliki są w użyciu. Zamknij te programy i spróbuj ponownie.',
    soloPapelera: 'Wszystko trafiło do Kosza: miejsce wróci po jego opróżnieniu.',
    ahoraLibres: (x: string) => `Teraz wolne: ${x}.`,
    usados: (u: string, t: string) => `Zajęte ${u} z ${t}`,
  },
  nuevoProyecto: {
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `Zostanie utworzony jako „${nombre}” (bez akcentów, małymi literami, z myślnikami).`,
      irAVersiones: 'Przejdź do Wersji',
    },
    terminal: {
      abrir: 'Po zakończeniu otwórz terminal w folderze',
      cual: 'Terminal',
    },
    faltaRuntime: (n: string) => `Brak ${n}: zainstaluj to w Usługach przed utworzeniem projektu.`,
    categorias: {
      frontend: 'Frontend',
      backend: 'Backend',
      estatico: 'Statyczny',
    },
    tipos: {
      php: { nombre: 'Strona PHP', descripcion: 'Gotowy index.php, bez pobierania.' },
      node: { nombre: 'Minimalny Node.js', descripcion: 'server.js bez pakietów do pobrania.' },
      rails: {
        nombre: 'Ruby on Rails',
        descripcion: 'Ruby · rails new',
      },
      dotnet: {
        nombre: '.NET',
        descripcion: '.NET · dotnet new web',
      },
      go: {
        nombre: 'Go',
        descripcion: 'Go · net/http',
      },
      rust: {
        nombre: 'Rust',
        descripcion: 'Rust · Axum 0.8',
      },
      flask: {
        nombre: 'Flask',
        descripcion: 'Python · pip install flask',
      },
      django: {
        nombre: 'Django',
        descripcion: 'Python · django-admin startproject',
      },
      nest: {
        nombre: 'NestJS',
        descripcion: 'Node · nest new',
      },
      express: {
        nombre: 'Express',
        descripcion: 'Node · Express 5',
      },
      nuxt: {
        nombre: 'Nuxt',
        descripcion: 'Node · nuxi init',
      },
      next: {
        nombre: 'Next.js',
        descripcion: 'Node · Next.js 16',
      },
      astro: {
        nombre: 'Astro',
        descripcion: 'Node · create-astro',
      },
      angular: {
        nombre: 'Angular',
        descripcion: 'Node · ng new',
      },
      svelte: {
        nombre: 'Svelte',
        descripcion: 'Node · sv create',
      },
      vue: {
        nombre: 'Vue',
        descripcion: 'Node · create-vue',
      },
      react: {
        nombre: 'React',
        descripcion: 'Node · create-vite',
      },
    },
  },
  chat: {
    pestana: 'Czat',
    lista: 'Rozmowy',
    nueva: 'Nowa rozmowa',
    listaVacia: 'Nie ma jeszcze rozmów. Proszę napisać pierwszą wiadomość.',
    sinTitulo: 'Rozmowa bez tytułu',
    renombrar: 'Zmień nazwę',
    renombrarTitulo: 'Nazwa rozmowy',
    borrar: 'Usuń',
    borrarTitulo: 'Usunąć tę rozmowę?',
    borrarTexto:
      'Rozmowa „{titulo}” zostanie usunięta z tego komputera. Tej operacji nie można cofnąć.',
    borrarTodo: 'Usuń wszystko',
    borrarTodoTitulo: 'Usunąć całą historię czatu?',
    borrarTodoTexto:
      'Wszystkie rozmowy zostaną usunięte z tego komputera. Tej operacji nie można cofnąć.',
    cancelar: 'Anuluj',
    cerrar: 'Zamknij',
    exportar: 'Eksportuj do .md',
    exportado: 'Rozmowa została wyeksportowana.',
    exportadoEl: 'Wyeksportowano z WolfCore Dev dnia',
    con: 'przez',
    usted: 'Ty',
    modelo: 'Model',
    sinAcceso:
      'Ten czat nie widzi programu, projektów ani plików: tylko to, co tutaj wpiszesz, wkleisz lub dołączysz. Może tworzyć pliki i dokumenty oraz przygotowywać przypomnienia lub notatki, które potwierdzasz.',
    vacioTitulo: 'Rozmawiaj o czym chcesz',
    vacioTexto:
      'Wybierz model powyżej i napisz wiadomość. Możesz wkleić tekst lub dołączyć dokument (PDF, Word, Excel, tekst lub kod) oraz, z modelem z widzeniem, obraz.',
    sug1: 'Wyjaśnij pojęcie na prostym przykładzie',
    sug2: 'Pomóż mi napisać formalny e-mail',
    sug3: 'Sprawdź i popraw ten tekst:',
    sug4: 'Daj mi pomysły na mały projekt',
    escribir: 'Napisz wiadomość…',
    enviar: 'Wyślij',
    detener: 'Zatrzymaj',
    reintentar: 'Spróbuj ponownie',
    copiar: 'Kopiuj',
    copiado: 'Skopiowano',
    copiarCodigo: 'Kopiuj kod',
    codigo: 'kod',
    atajo: 'Enter wysyła · Shift+Enter dodaje nowy wiersz',
    pensando: 'Myślę…',
    razonamiento: 'Rozumowanie modelu',
    incompleta: 'Odpowiedź została zatrzymana przed zakończeniem.',
    cortada: 'Odpowiedź została ucięta przez limit długości dostawcy.',
    respondioRespaldo: 'Odpowiedział zapasowy dostawca z kombinacji.',
    enEsteEquipo: 'Na tym komputerze',
    saleDelEquipo: 'Chmura: tekst opuszcza komputer',
    adjuntar: 'Dołącz obraz',
    sinVision:
      'Ten model nie obsługuje obrazów. Aby dołączyć obrazy, wybierz model z etykietą «wizja».',
    imagenTipo: 'Akceptowane są tylko obrazy PNG, JPEG, WebP lub GIF.',
    imagenTamano: 'Obraz jest większy niż {mb} MB.',
    imagenMaximo: 'W jednej wiadomości można dołączyć maksymalnie {n} obrazów.',
    imagenesMax: 'Do {n} obrazów po {mb} (PNG, JPEG, WebP lub GIF).',
    imagenesEnviadas: 'Wysłane obrazy: {n} (nie są zapisywane w historii).',
    quitarImagen: 'Usuń obraz',
    secretosTitulo: 'Twoja wiadomość zdaje się zawierać klucze lub sekrety',
    secretosTexto:
      'To, co opuści komputer, nie wróci. Możesz usunąć to z wiadomości przed wysłaniem albo świadomie wysłać ją bez zmian.',
    secretosNota:
      'To może być fałszywy alarm (na przykład długi identyfikator). Historia nigdy nie zapisuje kluczy: są zakrywane przy zapisie.',
    secretoClave: 'Klucz lub token',
    secretoRotulado: 'Hasło lub wartość tajna',
    secretoPrivada: 'Klucz prywatny',
    secretoOpaca: 'Podejrzanie długi ciąg znaków',
    secretoLargo: '{n} znaków',
    quitarYEnviar: 'Usuń i wyślij',
    enviarAsi: 'Wyślij bez zmian',
    nubeTitulo: 'Ta wiadomość opuści Twój komputer',
    nubeTexto:
      'To, co napiszesz w tym czacie (oraz obrazy), zostanie wysłane przez internet do {proveedores}. Dostawca może to przechowywać, a użycie może być płatne zależnie od planu. Jeśli tego nie chcesz, wybierz model lokalny.',
    nubeNota: 'Pytamy tylko raz dla każdego dostawcy. Zgodę można wycofać w dowolnym momencie.',
    nubeAceptar: 'Rozumiem, kontynuuj',
    nubeRevocar: 'Wycofaj zgodę na chmurę',
  },
  grabadora: {
    vista: {
      titulo: 'Nagrywanie zakończone',
      recuperada: 'To nagranie pozostało z poprzedniej sesji, zamkniętej przed zakończeniem.',
      topeDuracion: 'Zatrzymano przy limicie czasu.',
      topeTamano: 'Zatrzymano przy limicie rozmiaru.',
      cortadaPorError: 'Przerwane z powodu błędu; to, co nagrano do tej pory, zachowano.',
      reproductor: 'Odtwarzacz nagrania',
      sinVideo: 'Nie udało się wczytać wideo.',
      duracion: 'Czas trwania',
      tamano: 'Rozmiar',
      formato: 'Format',
      guardadaEn: 'Zapisano w',
      rutaCopiada: 'Skopiowano ścieżkę.',
      errorAccion:
        'Nie udało się dokończyć. Jeśli to był zapis, wybierz inną nazwę lub folder i sprawdź wolne miejsce.',
      confirmarDescartar: 'Odrzucić nagranie? Zostanie usunięte bez możliwości odzyskania.',
      descartarSi: 'Tak, odrzuć',
      no: 'Nie',
      guardar: 'Zapisz jako…',
      copiarRuta: 'Kopiuj ścieżkę',
      abrirCarpeta: 'Otwórz folder',
      descartar: 'Odrzuć',
      cerrar: 'Zamknij',
      formatoNota:
        'WebM otwiera się w przeglądarkach i w VLC. Konwersja do MP4 wymaga ffmpeg, którego nie ma jeszcze w katalogu WolfCore Dev.',
    },
    titulo: 'Nagrywanie ekranu',
    empiezaEn: 'Start za',
    enPausa: 'Wstrzymano',
    grabando: 'Nagrywanie',
    guardando: 'Zapisywanie…',
    preparando: 'Przygotowywanie…',
    pausar: 'Wstrzymaj',
    reanudar: 'Wznów',
    detener: 'Zatrzymaj',
    cancelar: 'Anuluj',
    atajo: 'Skrót do zatrzymania',
    atajoOcupado: 'Skrót zajęty: użyj Zatrzymaj',
    cercaDuracion: 'Blisko limitu czasu',
    cercaTamano: 'Blisko limitu rozmiaru',
    audioSistema: 'Dźwięk systemu',
    microfono: 'Mikrofon',
    pantalla: 'Ekran',
    ventana: 'Okno',
    area: 'Obszar',
  },
  iaUso: {
    titulo: 'Historia użycia AI',
    descripcion:
      'Każde zapytanie, które WolfCore Dev wysyła do modelu: Zen-Pas, czat, Telegram, testy i komunikaty commitów.',
    privacidad:
      'Przechowywana tylko na tym komputerze; nigdy nie zawiera treści pytań ani odpowiedzi, ani kluczy. Nic stąd nie wychodzi.',
    periodo: 'Okres',
    dias7: '7 dni',
    dias30: '30 dni',
    origen: 'Źródło',
    origenTodos: 'Wszystkie źródła',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Czat',
    origenTelegram: 'Telegram',
    origenCombo: 'Test kombo',
    origenPrueba: 'Test dostawcy',
    origenCommit: 'Komunikat commita',
    actualizar: 'Odśwież',
    exportar: 'Eksportuj CSV',
    borrar: 'Usuń historię',
    solicitudes: 'Zapytania',
    conError: 'Z błędem: {n}',
    tokens: 'Tokeny',
    tokensEntrada: 'Wejście',
    tokensSalida: 'Wyjście',
    tokensEstimados: 'Szacowane (≈ 4 znaki na token) w {n} zapytaniach',
    coste: 'Koszt',
    costeEstimado: 'szacowany',
    sinPrecioN: 'Brak w tabeli cen: {n} (nie liczone)',
    duracion: 'Średni czas',
    vacio: 'W tym okresie nie ma jeszcze zapytań.',
    graficaTitulo: 'Tokeny dziennie',
    graficaAria: 'Wykres tokenów wejściowych i wyjściowych dziennie',
    graficaDia: '{dia}: {solicitudes} zapytań, {entrada} wejścia i {salida} wyjścia',
    tablaTitulo: 'Według dostawcy i modelu',
    colProveedor: 'Dostawca',
    colModelo: 'Model',
    colSolicitudes: 'Zapytania',
    colErrores: 'Błędy',
    colEntrada: 'Wejście',
    colSalida: 'Wyjście',
    colCoste: 'Szacowany koszt',
    local: 'lokalny',
    sinPrecio: 'brak ceny',
    notaPrecios:
      'Koszt to szacunek na podstawie tabeli cen wbudowanej w aplikację (data: {fecha}), w dolarach amerykańskich za milion tokenów. Ceny mogą się zmieniać, a Twoje konto może mieć inne stawki: to nie jest faktura. Modele lokalne kosztują 0.',
    retencion: 'Przechowywane {dias} dni; starsze wpisy są usuwane automatycznie.',
    borrarTitulo: 'Usunąć historię użycia AI?',
    borrarTexto: 'Wszystkie zapisane zapytania zostaną usunięte. Nie można tego cofnąć.',
    borrarConfirmar: 'Usuń historię',
    borrado: 'Historia usunięta',
    exportado: 'Zapisano plik CSV',
    errorLeer: 'Nie udało się odczytać historii użycia AI',
  },
  contenedores: {
    errorDetectar: 'Nie udało się sprawdzić, czy jest Docker lub Podman',
    compose: {
      avisoMontajeFuera:
        'Plik montuje folder twojego komputera spoza folderu projektu: kontener będzie mógł odczytywać i zmieniać te pliki.',
      avisoCapAdd:
        'Plik dodaje uprawnienia systemowe (cap_add): kontener otrzyma dodatkowe uprawnienia na twoim komputerze.',
      avisoDispositivos: 'Plik daje dostęp do urządzeń twojego komputera (devices).',
      avisoSecurityOpt:
        'Plik wyłącza zabezpieczenia kontenera (security_opt: unconfined, AppArmor lub seccomp).',
      avisoIpcHost: 'Plik współdzieli pamięć międzyprocesową twojego komputera (ipc: host).',
      avisoUsernsHost:
        'Plik używa użytkowników twojego komputera (userns_mode: host): kontener nie jest od nich odizolowany.',
      avisoBuildSsh: 'Budowanie używa twojego agenta SSH (build.ssh): może użyć twoich kluczy.',
      avisoBuildFuera:
        'Budowanie używa plików spoza folderu projektu (build.context lub dodatkowe konteksty).',
      avisoArchivoFuera:
        'Plik odczytuje env_file, sekrety lub konfiguracje spoza folderu projektu.',
      bloqueadoProveedor:
        'Ten plik deklaruje dostawcę (provider): Compose uruchomiłby na twoim komputerze program z folderu projektu. Ze względów bezpieczeństwa nie można go stąd uruchomić ani zatrzymać.',
      explicacion:
        'Docker Compose uruchamia kilka kontenerów naraz na podstawie pliku compose.yaml lub docker-compose.yml w folderze projektu. „Wyłącz” zatrzymuje i usuwa te kontenery, ale nigdy nie usuwa woluminów (ich danych).',
      vacioTitulo: 'Żaden projekt nie używa Compose',
      vacioTexto:
        'Tutaj pojawiają się projekty WolfCore Dev, które mają w folderze plik compose.yaml lub docker-compose.yml.',
      servicios: 'Usługi',
      estadoCorriendo: 'Działa',
      estadoDetenido: 'Zatrzymany',
      estadoSinCrear: 'Nie utworzono',
      resumen: (en: number, total: number) => `Działa ${en} z ${total}`,
      levantar: 'Uruchom',
      bajar: 'Wyłącz',
      registros: 'Dzienniki',
      archivo: (a: string) => `Plik: ${a}`,
      sinCompose: (m: string) =>
        `${m} nie ma dostępnego Compose. Zainstaluj wtyczkę Compose silnika (Docker Desktop już ją zawiera).`,
      errorArchivo: 'Compose nie mógł odczytać pliku:',
      confirmarLevantarTitulo: 'Uruchomić projekt?',
      confirmarLevantar: (n: string, a: string) =>
        `Zostanie uruchomione „docker compose up -d” z plikiem ${a} projektu „${n}”. Wykona to, co jest w tym pliku: może pobrać obrazy z Internetu i utworzyć kontenery. Jeśli nie Pan/Pani go pisał(a), proszę sprawdzić plik.`,
      confirmarBajarTitulo: 'Wyłączyć projekt?',
      confirmarBajar: (n: string) =>
        `Kontenery projektu „${n}” zostaną zatrzymane i usunięte („docker compose down”). Woluminy i obrazy nie są usuwane: dane zostają zachowane.`,
      avisoSocket:
        'Plik montuje gniazdo Dockera lub Podmana: ten kontener będzie mógł kontrolować wszystkie pozostałe.',
      avisoPrivilegiado:
        'Plik żąda kontenera uprzywilejowanego (privileged): będzie miał niemal takie same uprawnienia jak komputer.',
      avisoRedHost:
        'Plik używa sieci komputera (network_mode: host): kontener nie jest odizolowany od sieci.',
      avisoPidHost:
        'Plik współdzieli procesy komputera (pid: host): kontener widzi pozostałe procesy.',
      hechoLevantar: (n: string) => `Projekt „${n}” uruchomiony.`,
      hechoBajar: (n: string) => `Projekt „${n}” wyłączony.`,
    },
    volumenes: {
      aviso:
        'Woluminy przechowują dane kontenerów (na przykład bazę danych). Tutaj są tylko wyświetlane: WolfCore Dev nigdy ich nie usuwa, aby nie stracić danych przez pomyłkę.',
      vacio: 'Brak woluminów.',
      columnaNombre: 'Nazwa',
      columnaDriver: 'Sterownik',
    },
    imagenes: {
      vacioTitulo: 'Brak obrazów',
      vacioTexto:
        'Obrazy to szablony, z których powstają kontenery. Pojawią się tutaj, gdy Docker lub Podman pobierze lub zbuduje obraz.',
      columnaNombre: 'Nazwa',
      columnaEtiqueta: 'Tag',
      columnaTamano: 'Rozmiar',
      columnaEstado: 'Użycie',
      enUso: 'Używany',
      sinUso: 'Nieużywany',
      sinNombre: '(bez nazwy)',
      quitar: 'Usuń',
      quitarEnUso: 'Używa go kontener: nie można go usunąć',
      confirmarTitulo: 'Usunąć obraz?',
      confirmar: (n: string) =>
        `Obraz „${n}” zostanie usunięty z tego komputera. Jeśli będzie znów potrzebny, trzeba go będzie pobrać ponownie. Kontenery i woluminy pozostają nietknięte.`,
      hecho: (n: string) => `Usunięto obraz „${n}”.`,
    },
    queSon:
      'Kontener to spakowana aplikacja działająca w izolacji na Pana/Pani komputerze (baza danych, serwer testowy…). Do ich używania potrzebny jest Docker lub Podman.',
    pestanaContenedores: 'Kontenery',
    pestanaImagenes: 'Obrazy',
    pestanaVolumenes: 'Woluminy',
    pestanaCompose: 'Compose',
    abrir: 'Otwórz',
    abrirEn: (u: string) => `Otwórz ${u} w przeglądarce`,
    columnaUso: 'CPU i pamięć',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: 'Usuń',
    borrarSoloDetenido: 'Można usunąć tylko zatrzymany kontener',
    confirmarBorrarTitulo: 'Usunąć kontener?',
    confirmarBorrar: (n: string) =>
      `Kontener „${n}” zostanie usunięty. Woluminy (zapisane dane) pozostają nietknięte. Tego nie można cofnąć.`,
    hechoBorrado: (n: string) => `Usunięto „${n}”.`,
    registroPausar: 'Wstrzymaj',
    registroSeguir: 'Śledź',
    registroCopiar: 'Kopiuj',
    registroCopiado: 'Skopiowano dziennik.',
    registroPausado: (n: number) => `Wstrzymano: ${n} nowych wierszy czeka.`,
    registroTope: (n: number) => `Wyświetlane jest co najwyżej ostatnie ${n} wierszy.`,
  },
  multimedia: {
    pestana: 'Głos',
    adjuntar: 'Dołącz obraz',
    sinVision:
      'Ten model nie przyjmuje obrazów: wybierz model z rozpoznawaniem obrazu (etykieta „wizja”).',
    imagenesSinVision:
      'Wybrany model nie przyjmuje obrazów: wybierz model z rozpoznawaniem obrazu albo usuń obrazy, aby zapytać.',
    imagenTipo: 'Ten plik nie jest obrazem PNG, JPEG, WebP ani GIF.',
    imagenTamano: 'Obraz jest większy niż {mb} MB.',
    imagenMaximo: 'Do {n} obrazów na wiadomość.',
    imagenPixeles: 'Obraz ma zbyt wiele pikseli (ponad {mp} megapikseli).',
    quitarImagen: 'Usuń obraz',
    imagenAdjunta: 'Dołączony obraz',
    preguntaImagen: 'Co przedstawia ten obraz i co oznacza w WolfCore Dev?',
    dictar: 'Dyktuj przez mikrofon',
    dictadoParar: 'Zatrzymaj i przepisz',
    dictadoCancelar: 'Anuluj dyktowanie',
    grabando: 'Nagrywanie',
    transcribiendo: 'Przepisywanie…',
    muyCorto: 'Nagranie było zbyt krótkie.',
    sinMicrofono:
      'Nie można użyć mikrofonu. Sprawdź, czy jest podłączony i czy Windows pozwala aplikacjom klasycznym z niego korzystać.',
    configurarVoz: 'Skonfiguruj w AI › Głos',
    motivos: {
      desactivado: 'Dyktowanie jest wyłączone w AI › Głos.',
      sinMotor:
        'Brakuje lokalnego programu do transkrypcji: zainstaluj go w Narzędzia › Mowa na tekst albo wybierz dostawcę w AI › Głos.',
      sinModeloLocal: 'Brakuje modelu transkrypcji: zainstaluj go w Narzędzia › Mowa na tekst.',
      sinProveedor: 'Wybierz w AI › Głos dostawcę, który przepisuje.',
      proveedorSinAudio: 'Wybrany dostawca nie oferuje transkrypcji dźwięku.',
      sinModelo: 'Podaj w AI › Głos model transkrypcji dostawcy.',
      sinClave: 'Wybrany dostawca nie ma zapisanego klucza: dodaj go w AI › Chmura.',
      nubeSinAceptar:
        'Zaakceptuj w AI › Głos, że dźwięk opuszcza komputer i trafia do tego dostawcy.',
      desconocido: 'Nie udało się sprawdzić dyktowania.',
    },
    leer: 'Czytaj na głos',
    pausar: 'Wstrzymaj',
    seguir: 'Wznów',
    parar: 'Zatrzymaj',
    bloqueCodigo: 'Blok kodu',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'ścieżka', clave: 'klucz' },
    ajustes: {
      titulo: 'Głos',
      intro:
        'Dyktuj pytania do Zen-Pas i do Czatu oraz słuchaj odpowiedzi. Dźwięk nigdy nie jest zapisywany.',
      dictadoTitulo: 'Dyktowanie',
      dictadoIntro:
        'Jak to, co mówisz do mikrofonu, zmienia się w tekst (także wiadomości głosowe bota Telegram).',
      viaLocal: 'Na tym komputerze',
      viaProveedor: 'Przez dostawcę',
      viaNinguna: 'Wyłączone',
      localExplica: 'whisper.cpp przepisuje na Twoim komputerze: dźwięk go nie opuszcza.',
      faltaMotor:
        'Brakuje programu do transkrypcji (whisper.cpp). Instaluje się go, z oficjalną sumą kontrolną, w Narzędzia › Mowa na tekst.',
      faltaModelo: 'Brakuje modelu transkrypcji. Zainstaluj go w Narzędzia › Mowa na tekst.',
      abrirVozATexto: 'Otwórz Mowa na tekst',
      modeloLocal: 'Model',
      automatico: 'Automatycznie (najlepszy zainstalowany)',
      proveedorExplica:
        'Dostawca z AI › Chmura, który przepisuje dźwięk (OpenAI, Groq lub inny zgodny). Jeśli jego adres nie jest na tym komputerze, dźwięk go opuszcza.',
      sinProveedores:
        'Żaden dostawca nie przepisuje dźwięku. Dodaj w AI › Chmura dostawcę typu OpenAI lub zgodnego (np. Groq).',
      proveedor: 'Dostawca',
      modelo: 'Model transkrypcji',
      modeloEjemplo: 'np. whisper-1',
      nube: 'chmura',
      enEsteEquipo: 'na tym komputerze',
      avisoNube:
        'Z {proveedor} dyktowany dźwięk i wiadomości głosowe bota Telegram opuszczają komputer i trafiają do tej usługi.',
      aceptoNube: 'Rozumiem, że dźwięk opuszcza mój komputer',
      coste:
        'Jeśli dostawca pobiera opłatę za transkrypcję, każde dyktowanie pojawia się w AI › Użycie jako „brak ceny”: tabela aplikacji nie ma cen za minutę dźwięku.',
      idioma: 'Język dyktowania',
      idiomaApp: 'Język aplikacji ({idioma})',
      idiomaAuto: 'Wykryj',
      listo: 'Gotowe do dyktowania z {quien}.',
      guardar: 'Zapisz',
      guardado: 'Ustawienia głosu zapisane',
      sinGuardar: 'Są niezapisane zmiany.',
      lecturaTitulo: 'Czytanie na głos',
      lecturaIntroNatural:
        'Odpowiedzi są czytane naturalnymi lub systemowymi głosami, offline. Bloki kodu nie są czytane.',
      lecturaIntro:
        'Odpowiedzi są czytane głosami Windows, bez połączenia. Bloki kodu nie są czytane.',
      lecturaAuto: 'Czytaj odpowiedzi automatycznie (Zen-Pas i Czat)',
      voz: 'Głos',
      vocesNaturales: 'Głosy naturalne',
      vocesSistema: 'Głosy systemowe',
      descargarNaturales: 'Pobierz głosy naturalne',
      naturalesAyuda:
        'Głosy naturalne są generowane na tym komputerze i brzmią znacznie lepiej niż systemowe. Jeśli żaden nie jest zainstalowany, używany jest głos systemowy.',
      vozAutomatica: 'Automatyczny (język aplikacji)',
      probar: 'Wypróbuj głos',
      muestra: 'Cześć, jestem Zen-Pas. Tak będą brzmieć odpowiedzi.',
      sinVoces:
        'Windows nie ma głosów dla tego języka: zostanie użyty domyślny. Głosy dodasz w Ustawienia › Czas i język › Mowa.',
      sinSintesis: 'Ten komputer nie oferuje syntezy mowy.',
      comoTranscribe: 'Sposób transkrypcji',
      agregarProveedor: 'Dodaj dostawcę',
      guardarSinProveedor: 'Dodaj dostawcę, aby móc zapisać.',
      guardarSinModelo: 'Wpisz nazwę modelu, aby móc zapisać.',
      guardarSinAviso: 'Zaznacz, że rozumiesz, iż dźwięk opuszcza Twój komputer, aby móc zapisać.',
      agregarAyudaDictado:
        'OpenAI i Groq transkrybują za pomocą Whisper: w „Dodaj dostawcę” wybierz OpenAI albo „Zgodny” z szablonem Groq.',
      sinAudioEtiqueta: 'nie transkrybuje dźwięku',
      sinAudioNota: 'Nie transkrybują dźwięku: {nombres}.',
      nubeLecturaTitulo: 'Głos dostawcy (opcjonalnie)',
      modeloVoz: 'Model głosu',
      modeloVozEjemplo: 'np. gpt-4o-mini-tts',
      vozNube: 'Głos dostawcy',
      vozNubeEjemplo: 'np. alloy',
      sinVozEtiqueta: 'bez głosów',
      sinVozNota: 'Nie oferują głosów: {nombres}.',
      avisoNubeLectura:
        'Z {proveedor} tekst odpowiedzi czytanych na głos opuszcza Twój komputer i trafia do tej usługi: odpowiedzi Zen-Pas i Czatu, także gdy pisze je model lokalny, łącznie z tekstem z załączonych dokumentów. Ścieżki i wszystko, co wygląda na klucz, nie są wysyłane.',
      aceptoNubeLectura: 'Rozumiem, że tekst opuszcza mój komputer',
      costeLectura:
        'Jeśli dostawca pobiera opłaty za głosy, każde czytanie jest zapisywane w AI › Użycie.',
      guardarVozNube: 'Zapisz głos dostawcy',
      quitarVozNube: 'Usuń głos dostawcy',
      vozNubeGuardada: 'Głos dostawcy zapisany',
      vozNubeQuitada: 'Usunięto głos dostawcy: odpowiedzi są czytane na tym komputerze.',
      vocesNube: 'Głos dostawcy',
      listoLectura: 'Gotowe do czytania: {quien}.',
      motivosLectura: {
        sinConfigurar: 'Brak głosu dostawcy: odpowiedzi są czytane na tym komputerze.',
        sinProveedor: 'Wybrany dostawca już nie istnieje.',
        proveedorSinVoz: 'Wybrany dostawca nie oferuje głosów.',
        sinModelo: 'Podaj model głosu dostawcy.',
        sinVoz: 'Podaj głos dostawcy.',
        sinClave: 'Wybrany dostawca nie ma zapisanego klucza: dodaj go w AI › Chmura.',
        nubeSinAceptar: 'Zaakceptuj, że tekst opuszcza Twój komputer i trafia do tego dostawcy.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Przeciągnij tło, aby się przesuwać, i używaj kółka myszy do powiększania. Kliknij tabelę (lub wyszukaj ją), aby ją wyśrodkować, wyróżnić jej relacje i zobaczyć szczegóły po prawej.',
    cerrar: 'Zamknij panel',
    clavePrimaria: 'Klucz główny',
    claveForanea: (destino: string) => `Klucz obcy do ${destino}`,
    admiteNulo: 'dopuszcza NULL',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `domyślnie ${valor}`,
    referenciaA: 'Odwołuje się do…',
    laReferencian: 'Odwołują się do niej…',
    ninguna: 'Brak.',
    verEnEsquema: 'Pokaż w schemacie',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman nie ma maszyny',
    sinMaquina:
      'W systemie Windows Podman uruchamia kontenery w lekkiej maszynie wirtualnej (WSL 2). Ten komputer jeszcze jej nie ma, dlatego Podman nie odpowiada.',
    avisoCrear:
      'Pobierany jest oficjalny obraz maszyny Podman (około 1 GB) i tworzona jest maszyna w WSL 2. Jeśli WSL nie jest zainstalowany, Podman spróbuje go zainstalować, a Windows może poprosić o uprawnienia administratora lub ponowne uruchomienie.',
    crear: 'Utwórz i uruchom maszynę Podman',
    confirmarCrearTitulo: 'Utworzyć maszynę Podman?',
    confirmarCrear:
      'Zostanie wykonane „podman machine init --now” z domyślnymi ustawieniami Podmana. Może to potrwać kilka minut i można to anulować.',
    apagadaTitulo: (nombre: string) => `Maszyna Podman „${nombre}” jest zatrzymana`,
    apagada: 'Dopóki jest zatrzymana, Podman nie może wyświetlać ani uruchamiać kontenerów.',
    encender: 'Uruchom maszynę',
    encendida: 'Maszyna działa',
    apagar: 'Zatrzymaj maszynę',
    confirmarApagarTitulo: 'Zatrzymać maszynę Podman?',
    confirmarApagar: (nombre: string) =>
      `Maszyna „${nombre}” zostanie zatrzymana razem ze wszystkimi kontenerami, które w niej działają.`,
    encendidaSinRespuesta:
      'Maszyna działa, ale Podman jeszcze nie odpowiada. Odczekaj kilka sekund i kliknij „Odśwież”.',
    desconocidoTitulo: 'Nie udało się odczytać stanu maszyny Podman',
    desconocido:
      'Podman nie odpowiedział na „podman machine list”. Sprawdź instalację i spróbuj ponownie.',
    reintentar: 'Spróbuj ponownie',
    cancelar: 'Anuluj',
    paciencia: 'Za pierwszym razem pobiera około 1 GB: może to potrwać kilka minut.',
    operacion: {
      crear: 'Tworzenie maszyny Podman…',
      encender: 'Uruchamianie maszyny Podman…',
      apagar: 'Zatrzymywanie maszyny Podman…',
    },
    hecho: {
      crear: 'Maszyna Podman utworzona i uruchomiona.',
      encender: 'Maszyna Podman uruchomiona.',
      apagar: 'Maszyna Podman zatrzymana.',
    },
    cpus: (n: number) => `${n} CPU`,
    memoria: (gb: number) => `${gb} GB pamięci`,
    disco: (gb: number) => `${gb} GB dysku`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: do ładowania PHP jako modułu Apache. WolfCore Dev uruchamia PHP przez FastCGI (php-cgi): jeśli nie wiesz, którą wybrać, zainstaluj NTS. Obie trafiają do tego samego folderu: instalacja jednej zastępuje drugą.',
        nts: 'Non Thread Safe: wersja używana przez WolfCore Dev (FastCGI z php-cgi). Obie trafiają do tego samego folderu: instalacja jednej zastępuje drugą.',
      },
    },
    notas: {
      php74:
        'PHP 7.4 nie otrzymuje poprawek bezpieczeństwa od 28.11.2022. Wymaga 64-bitowego Visual C++ 2015–2022 (VC15) w systemie Windows. Używaj go tylko do utrzymania starego projektu na tym komputerze.',
    },
    mostrar: 'Pokaż stare wersje',
    aviso:
      'Wyświetlane są też wersje bez wsparcia: nie otrzymują już poprawek bezpieczeństwa. Należy używać ich tylko do testów lub utrzymania projektu, który ich wymaga, nigdy w czymś publicznie dostępnym.',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `Port ${puerto} jest używany przez ${nombre} (PID ${pid}): Apache nie uruchomi się, dopóki nie zostanie zwolniony.`,
    etiqueta: 'Serwer WWW',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (z .htaccess, za Nginx)',
    mostrar: 'Konfiguruj',
    ocultar: 'Ukryj',
    elegir: 'Serwer WWW witryny',
    explicacionNginx: 'Nginx obsługuje witrynę bezpośrednio: najszybciej i zalecane.',
    explicacionApache:
      'Apache czyta pliki .htaccess projektu. Nginx pozostaje z przodu: domena, HTTPS, subdomeny i porty się nie zmieniają. Apache nasłuchuje tylko na tym komputerze (127.0.0.1).',
    noInstalado:
      'Apache nie jest zainstalowany. Zainstaluj go w Usługi › Instaluj (Apache Lounge, zweryfikowany oficjalnym skrótem SHA-256; wymaga pakietu Visual C++ Redistributable firmy Microsoft).',
    irAServicios: 'Przejdź do Usług',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'działa',
    apagado: 'zatrzymany',
    verVista: 'Pokaż konfigurację Apache',
    ocultarVista: 'Ukryj konfigurację',
    vistaAyuda: (ruta: string) =>
      `Zapisywana w ${ruta} tylko wtedy, gdy „httpd -t” ją zaakceptuje; poprzednia zostaje jako kopia.`,
    copiar: 'Kopiuj',
    copiado: 'Skopiowano konfigurację',
    aplicar: 'Zastosuj',
    confirmarTitulo: 'Zmień serwer WWW',
    confirmarApache: (dominio: string) =>
      `${dominio} będzie obsługiwana przez Apache, a jej pliki .htaccess zaczną obowiązywać. Jeśli Nginx działa, zostanie uruchomiony także Apache.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} znów będzie obsługiwana tylko przez Nginx, a jej pliki .htaccess przestaną obowiązywać.`,
    confirmar: 'Zmień',
    cambiado: 'Zmieniono serwer WWW.',
    falloApache: 'Apache odrzucił konfigurację',
    errorCargar: 'Nie udało się odczytać serwera WWW witryny',
  },
  pruebasSitio: {
    scripts: 'Co jest uruchamiane (package.json)',
    codigoRepo: 'Uruchamiany jest kod z repozytorium: testy i wszystko, co ładują.',
    corepack: 'Za pierwszym razem corepack może pobrać menedżer pakietów projektu.',
    noConfiado: p12Pl.confianza.pruebas,
    etiqueta: 'Testy',
    sinEjecutar: 'Nie uruchomiono',
    sinPruebas: 'Nie znaleziono',
    enCurso: 'Uruchamianie…',
    mostrar: 'Pokaż',
    ocultar: 'Ukryj',
    ejecutor: 'Narzędzie',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'Polecenie',
    ayuda:
      'Uruchamiane w folderze projektu z jego PHP, Node lub Pythonem. Nic nie zostanie uruchomione, dopóki nie naciśniesz przycisku.',
    vacio:
      'Nie znaleziono testów. Szukane są Pest i PHPUnit (vendor/bin), php artisan test, skrypt „test” w package.json oraz pytest.',
    ejecutar: 'Uruchom testy',
    cancelar: 'Anuluj',
    salida: 'Wynik testów',
    sinSalida: 'Brak danych wyjściowych.',
    enmascarado: 'Hasła i tokeny są ukryte w wyniku.',
    pasadas: (n: number) => `Zaliczone: ${n}`,
    fallidas: (n: number) => `Nieudane: ${n}`,
    duracion: (d: string) => `Czas: ${d}`,
    ultimo: (fecha: string) => `Ostatnio: ${fecha}`,
    estado: {
      ok: 'Zaliczone',
      fallo: 'Z błędami',
      cancelada: 'Anulowano',
      error: 'Nie udało się uruchomić',
    },
    errorCargar: 'Nie udało się odczytać stanu testów',
  },
  insigniaCalidad: {
    baja: 'Niska jakość',
    media: 'Średnia jakość',
    alta: 'Wysoka jakość',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Domena publiczna',
      'no-card': 'brak opublikowanej karty',
      'see-card': 'zobacz kartę głosu',
      'all-rights-reserved': 'Wszelkie prawa zastrzeżone',
    },
    retirada: 'wycofany z katalogu',
    noComercial: 'tylko użytek niekomercyjny',
    niveles: {
      natural: 'Naturalna',
      alta: 'Wysoka',
      media: 'Średnia',
      basica: 'Podstawowa',
    },
    generos: {
      f: 'Głos żeński',
      m: 'Głos męski',
    },
    licencia: 'Licencja: {licencia}',
    kokoroTitulo: 'Głosy Kokoro',
    masNatural: 'Najbardziej naturalne',
    kokoroNombre: 'Pakiet głosów Kokoro',
    kokoroDetalle: 'Głosy: {n}, języki: {idiomas}. Jedno pobranie dla wszystkich.',
    vocesIncluidas: 'Głosy w pakiecie',
    piperTitulo: 'Głosy Piper',
    piperAyuda:
      'Każdy głos pobiera się osobno. Kolorowa etykieta pokazuje jakość: zielona wysoka, pomarańczowa średnia, czerwona niska.',
    filtroIdioma: 'Język głosów',
    todos: 'Wszystkie języki',
  },
  exploradorIa: {
    nube: {
      gratis: 'Za darmo',
      creditos: 'Z kredytami',
      pago: 'Płatne',
      urlBase: 'Adres',
      modelo: 'Model',
      crearClave: 'Utwórz klucz',
      cuenta: 'Zastąp ID_DE_CUENTA w adresie identyfikatorem swojego konta Cloudflare.',
      verificado: (fecha: string) => `Adres sprawdzony w oficjalnej dokumentacji dnia ${fecha}.`,
      limites: {
        gemini:
          'Darmowy poziom w AI Studio, bez karty, z limitami na minutę i na dzień zależnymi od modelu.',
        groq: 'Plan darmowy z limitami na minutę i na dzień dla każdego modelu; aktualne limity są w konsoli.',
        openrouter:
          'Darmowe modele („openrouter/free” wybiera jeden za Ciebie): 20 zapytań na minutę i 50 dziennie (1000 dziennie po zakupie co najmniej 10 kredytów).',
        mistral:
          'API nie ma już darmowego użycia: klucz działa tylko z kredytami prepaid albo z planem Pro lub Team.',
        cerebras:
          '5 USD kredytu próbnego, który wygasa po 30 dniach; najpierw trzeba dodać zweryfikowaną metodę płatności.',
        huggingface:
          'Płatność za użycie: konta darmowe kupują kredyty; konta PRO i zespołowe zawierają 2 USD miesięcznie.',
        cloudflare:
          '10 000 darmowych neuronów dziennie (zerowanie o 00:00 UTC); niektóre modele wymagają metody płatności.',
        nvidia:
          'Darmowy dostęp do testów i prototypów w ramach NVIDIA Developer Program; aktualne limity są na build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Twój komputer',
      libre: 'Wolne na modele',
      discoModelos: 'Dysk modeli',
      discoLibre: '{libre} wolne',
      queSignifica: 'Co oznacza każda etykieta',
      significados: {
        conversar: 'Modele, z którymi można rozmawiać: pytać, pisać, streszczać lub tłumaczyć.',
        codigo: 'Wytrenowane do programowania: piszą, wyjaśniają i poprawiają kod.',
        vision: 'Oprócz tekstu rozumieją obrazy: zdjęcia, zrzuty ekranu lub zeskanowane dokumenty.',
        herramientas:
          'Mogą wywoływać funkcje lub programy (szukać, czytać pliki…); potrzebują tego agenci.',
        razonamiento:
          'Myślą krok po kroku przed odpowiedzią: wolniej, ale trafniej przy trudnych problemach.',
        embeddings:
          'Nie rozmawiają: zamieniają tekst na liczby, by szukać według znaczenia (wyszukiwanie semantyczne, RAG).',
      },
      recomendados: 'Polecane dla Twojego komputera',
      recomendadosAyuda:
        'Mieszczą się z zapasem w pamięci komputera, więc będą działać płynnie. Po jednym z każdego rodzaju.',
      campoOllama: 'Nazwa modelu',
      placeholderOllama: 'Wpisz nazwę, na przykład llama3.2:3b',
      campoLmStudio: 'Szukaj w Hugging Face',
      placeholderLmStudio: 'Na przykład qwen3 lub gemma',
      autores: 'Autorzy (oddzieleni przecinkami)',
      ordenar: 'Sortuj według',
      orden: {
        popularidad: 'Popularności',
        tamano: 'Rozmiaru',
      },
      filtrar: 'Filtruj modele',
      filtros: {
        conversar: 'Do rozmowy',
        codigo: 'Kod',
        vision: 'Obraz',
        herramientas: 'Narzędzia',
        razonamiento: 'Rozumowanie',
        embeddings: 'Embeddings',
        cabe: 'Mieści się w moim komputerze',
      },
      veredicto: {
        fluido: 'Działa płynnie',
        lento: 'Działa, ale wolno',
        no: 'Niezalecany',
        desconocido: 'Brak danych',
      },
      descripcionOriginal: 'Opis oryginalny (angielski)',
      tamanos: (n: number) =>
        n === 1
          ? '1 rozmiar'
          : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)
            ? `${n} rozmiary`
            : `${n} rozmiarów`,
      sinTamano: 'Rozmiar nieznany',
      aprox: '≈',
      cuantizacion: 'Kwantyzacja',
      descargar: 'Pobierz',
      confirmarGrande: (tam: string) => `Waży ${tam}: pobrać?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Waży ${tam} i zostałoby tylko ${libre} wolnego miejsca: pobrać?`,
      mostrando: (n: number, total: number) => `Pokazano ${n} z ${total}`,
      sinResultadosTitulo: 'Nie znaleziono wyników',
      sinResultados: 'Żaden model nie pasuje do filtrów.',
      mostrarMas: 'Pokaż więcej',
      cargando: 'Przygotowywanie katalogu…',
      errorBusqueda:
        'Nie udało się przeszukać Hugging Face. Sprawdź połączenie i spróbuj ponownie.',
      reintentar: 'Spróbuj ponownie',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Katalog dołączony do aplikacji, pobrany ${fecha} (${dias} d temu).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Katalog zaktualizowany ${fecha} (${dias} d temu).`,
      actualizarCatalogo: 'Aktualizuj katalog',
      catalogoListo: 'Katalog zaktualizowany.',
      catalogoFallo: 'Nie udało się zaktualizować katalogu.',
      archivoDescartado: 'Zapisany katalog był nieprawidłowy i został odrzucony.',
    },
  },
  sugerenciasIa: {
    titulo: 'Propozycje',
    capacidades: 'Możliwości',
    categorias: {
      general: 'Do rozmowy',
      codigo: 'Do programowania',
      vision: 'Rozumie obrazy',
      razonamiento: 'Rozumuje krok po kroku',
      embeddings: 'Embeddingi: wyszukiwanie i RAG (bez czatu)',
    },
    datos: (tam: string, ram: string) => `Pobieranie ≈ ${tam} · Zalecana pamięć RAM ≈ ${ram}`,
    instalado: 'Zainstalowany',
    descargando: 'Pobieranie…',
    elegir: 'Wybierz',
    elegirDe: (n: string) => `Wybierz ${n}, aby go pobrać`,
    fueraDeLista: 'Tego modelu nie ma w propozycjach: jego możliwości poznasz po pobraniu.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Wykryto',
    apagado: 'Nie wykryto',
    local: 'Na tym komputerze',
    comprobar: 'Sprawdź ponownie',
    descripcionEncendido:
      'Lokalny serwer LM Studio odpowiada pod 127.0.0.1:1234. Jego modeli można już używać w Czacie i w Zen-Pas; aby używać ich w kombinacjach, dodaj go jako dostawcę lokalnego.',
    descripcionApagado: 'Lokalny serwer LM Studio nie odpowiada na 127.0.0.1:1234.',
    sinModelos: 'LM Studio nie ma dostępnych modeli: pobierz je lub załaduj w LM Studio.',
    modelos: (n: number) => `Modele LM Studio: ${n}`,
    embedding: 'Embeddingi',
    usarEnCombos: 'Użyj w kombinacjach',
    anadido: 'Dodano LM Studio jako dostawcę lokalnego: możesz go już wybrać w Kombinacjach.',
    yaEstaba: 'LM Studio jest już wśród Twoich dostawców.',
    irACombos: 'Przejdź do Kombinacji',
    soloLectura:
      'Modele pobiera się stąd za pomocą CLI LM Studio (lms); aby je załadować lub usunąć, użyj LM Studio.',
  },
  reglasIa: {
    explicacion:
      'WolfCore dodaje do projektu blok instrukcji dla asystentów AI, takich jak Claude czy Cursor; Twój własny tekst pozostaje nietknięty.',
    estado: 'Stan',
    estados: {
      sin: 'Brak reguł',
      alDia: 'Reguły aktualne',
      nueva: 'Jest nowa wersja',
      rotas: 'Uszkodzone znaczniki',
    },
    anadir: 'Dodaj reguły WolfCore',
    actualizar: 'Zaktualizuj reguły',
    quitar: 'Usuń reguły WolfCore',
    abrirEditor: 'Otwórz plik w edytorze',
    cerrarEditor: 'Zamknij edytor',
    ayudaAlDia: 'Reguły w tym pliku są już regułami tej wersji WolfCore Dev.',
    ayudaRotas:
      'Znaczniki bloku WolfCore Dev są niepełne lub powtórzone: popraw je w edytorze przed dodaniem lub usunięciem reguł.',
  },
  terminalRemota: terminalRemotaPl.ui,
  agenda: agendaPl.ui.agenda,
  reloj: agendaPl.ui.reloj,
  editorPdf: editoresPl.pdf,
  editorCodigoExt: editoresPl.codigo,
  instalaciones: instalacionesPl.ui,
  exportarProyecto: exportarProyectoPl.ui,
  piezasTerminal: {
    ui: piezasTerminalPl.ui,
    piezas: piezasTerminalPl.piezas,
    integraciones: piezasTerminalPl.integraciones,
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · główny' : ''}`,
      pantallaAyuda:
        'Nagrywany jest cały monitor wraz ze wszystkim, co na nim widać. Przy kilku monitorach wybierz właściwy po miniaturze.',
      ventanaAyuda:
        'Nagrywane jest tylko wybrane okno, bez reszty pulpitu. Aby nagrać cały monitor, wybierz opcję pełnego ekranu.',
      sinMiniatura: 'Brak podglądu',
    },
    captura: {
      seleccionar: 'Zaznacz',
      seleccionarAyuda:
        'Zaznacz: wybierz adnotację, aby ją przesunąć, zmienić jej rozmiar lub usunąć',
      pincel: 'Pędzel',
      pincelAyuda: 'Pędzel: rysuj odręcznie',
      resaltarZona: 'Podświetl obszar',
      eliminar: 'Usuń zaznaczoną adnotację (Del)',
      ayudaSeleccion: 'Przeciągnij, aby przesunąć · uchwyty zmieniają rozmiar · Del usuwa',
    },
    wsl: {
      reqHyperV: 'Hyper-V (niepotrzebny dla WSL 2)',
      reqHipervisor: 'Platforma hiperwizora Windows (niepotrzebna dla WSL 2)',
      guiaTitulo: 'Pierwsza instalacja WSL krok po kroku',
      guiaPaso1:
        'Zaznacz „Podsystem Windows dla systemu Linux” i „Platforma maszyny wirtualnej”: WSL 2 potrzebuje obu.',
      guiaPaso2:
        'Hyper-V i „Platforma hiperwizora Windows” nie są potrzebne dla WSL 2: służą tylko do Dockera z Hyper-V lub do maszyn wirtualnych, a Windows Home nie ma Hyper-V.',
      guiaPaso3: 'Kliknij OK i uruchom ponownie komputer, gdy Windows o to poprosi.',
      guiaUac:
        'Po otwarciu tego okna Windows poprosi o uprawnienia administratora: to normalne i obsługuje to Windows, a nie WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Pokazuj animacje, nawet gdy Windows ma je wyłączone',
      forzarAyuda:
        'Domyślnie szanowane są ustawienia Windows: gdy „Efekty animacji” są wyłączone (Ułatwienia dostępu › Efekty wizualne), animacja startowa to tylko krótkie przejście. To częste na nowych komputerach oraz przez pulpit zdalny lub AnyDesk. Włącz, aby zobaczyć pełną animację startową.',
    },
  },
  topologia: topologiaPl,
  q5b: q5bPl,
  q10: q10Pl,
  q8: q8Pl,
  q11: q11Pl,
  qa022: { ...qa022Pl, palabrasClave: { ...qa022Pl.palabrasClave, ...p8Pl.palabrasClave } },
  r11: r11Pl,
  p8: p8Pl,
  r17: r17Pl,
  r18: r18Pl,
  r19: r19Pl,
  traslado: trasladoPl,
  p10: p10Pl,
  p4voz: p4vozPl,
  p4: p4Pl,
  p5: p5Pl,
  p11a: p11aPl,
  p11d: p11dPl,
  r20: r20Pl,
  r21: r21Pl,
  p11c: p11cPl.ui,
  p2: p2Pl,
  p3: p3Pl,
  prepararIa: p6Pl,
  p7: p7Pl.ui,
  p11b: p11bPl,
  p11e: p11ePl,
  reporte: reportePl,
  telegramPantalla: telegramPantallaPl,
  github: githubPl.ui,
  primerosPasos: {
    titulo: 'Kreator pierwszych kroków',
    pasoDe: (n: number, total: number) => `Krok ${n} z ${total}`,
    etiquetas: {
      bienvenida: 'Witamy',
      empezar: 'Start',
      servidor: 'Serwer WWW',
      stack: 'Technologia',
      https: 'HTTPS',
      sitio: 'Pierwsza strona',
    },
    hecho: 'Gotowe',
    atras: 'Wstecz',
    omitir: 'Pomiń ten krok',
    luego: 'Zrobię to później',
    continuar: 'Dalej',
    cerrar: 'Zamknij kreator',
    recomendado: 'Zalecane',
    tardaMas: 'Trwa dłużej',
    yaHecho: 'Już zrobione',
    salir: {
      titulo: 'Wyjść z kreatora?',
      texto:
        'Wszystko, co zostało zainstalowane, zostanie. Kreator otworzysz ponownie w Ustawienia › Ogólne.',
      seguir: 'Zostań',
      salir: 'Wyjdź',
    },
    bienvenida: {
      titulo: 'Witaj w WolfCore Dev',
      texto:
        'Za kilka minut będziesz mieć serwer WWW, swój język i, jeśli chcesz, bazę danych, a także pierwszą stronę pod adresem https://my-site.test. Każdy krok możesz pominąć.',
      idioma: 'Język',
      tema: 'Motyw',
      nota: 'Nic nie zostanie zainstalowane ani zmienione, dopóki nie klikniesz przycisku danego kroku.',
      empezar: 'Zaczynamy',
    },
    empezar: {
      titulo: 'Jak chcesz zacząć?',
      texto:
        'Wybierz, jak uruchomić pierwszy projekt: od zera, importując z innego programu lub przywracając profil.',
      cero: 'Od zera',
      ceroTexto: 'Instalujemy tylko to, co wybierzesz.',
      importar: 'Przenieś moje projekty',
      importarTexto:
        'Z Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay lub EnvKit. Przed importem zobaczysz listę.',
      encontrado: (programa: string, n: number) =>
        `Znaleziono: ${programa} · ${n} ${n === 1 ? 'projekt' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'projekty' : 'projektów'}`,
      ninguno:
        'Nie znaleźliśmy Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay ani EnvKit na tym komputerze.',
      abrirImportador: 'Otwórz import',
      perfil: 'Przywróć profil',
      perfilTexto: 'Plik .wolfperfil wyeksportowany na innym komputerze.',
      abrirPerfil: 'Wybierz profil',
      otraPila: (programa: string) =>
        `${programa} może używać portów 80 i 3306. WolfCore Dev go nie zatrzyma: zamknij go sam lub użyj innego portu w następnym kroku.`,
    },
    servidor: {
      titulo: 'Serwer WWW',
      texto: 'Obsługuje Twoje strony .test. Nasłuchuje tylko na tym komputerze (127.0.0.1).',
      nginx: 'Szybki i lekki. Obsłuży większość projektów.',
      apache: 'Dla stron z .htaccess. Działa za Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `Port ${puerto} jest zajęty przez ${programa}. WolfCore Dev go nie zatrzyma.`,
      usarOtroPuerto: 'Użyj innego portu',
      sinArreglo: 'Nie ma automatycznej poprawki: zamknij ten program lub sprawdź go w Doctor.',
      puertoCambiado: 'Gotowe: WolfCore Dev użyje innego portu.',
      carpeta: 'Folder projektów',
      cambiar: 'Zmień…',
      vigilar: 'Automatycznie dodawaj nowe projekty z tego folderu',
      instalar: (nombre: string) => `Zainstaluj ${nombre}`,
    },
    stack: {
      titulo: 'Wybierz technologię',
      texto: 'Profil zaznacza typowe opcje. Każde pole możesz zmienić.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Własny',
      },
      lenguajes: 'Języki i narzędzia',
      base: 'Baza danych',
      ninguna: 'Brak',
      componentes: {
        php: 'Laravel, WordPress i PHP',
        composer: 'Pakiety PHP',
        node: 'JavaScript i TypeScript',
        python: 'Skrypty, Django i FastAPI',
        go: 'Serwery i narzędzia w Go',
        rust: 'Szybkie i bezpieczne serwery w Rust',
        mailpit: 'Testowa poczta',
        redis: 'Pamięć podręczna i kolejki',
      },
      bases: {
        mysql: 'Najbardziej kompatybilna (8.4 LTS)',
        mariadb: 'Zgodna z MySQL',
        postgresql: 'Do złożonych danych',
      },
      sinVersion: 'Brak wersji z oficjalną sumą kontrolną: nie jest oferowana.',
      total: (tamano: string) =>
        `Z oficjalnych źródeł zostanie pobrane około ${tamano}. Każdy plik jest weryfikowany sumą kontrolną SHA-256.`,
      totalSinTamano:
        'Pobieranie z oficjalnych źródeł. Każdy plik jest weryfikowany sumą kontrolną SHA-256.',
      nada: 'Wszystko, co zaznaczono, jest już zainstalowane.',
      instalar: (n: number) => `Zainstaluj (${n})`,
    },
    plan: {
      listo: 'Gotowe',
      seInstalara: 'Zostanie zainstalowane',
      cargando: 'Wczytywanie katalogu…',
    },
    progreso: {
      fases: {
        esperando: 'Oczekiwanie',
        descargando: 'Pobieranie',
        verificando: 'Weryfikacja sumy',
        extrayendo: 'Rozpakowywanie',
        compilando: 'Kompilowanie',
        listo: 'Gotowe',
        error: 'Błąd',
        cancelado: 'Anulowano',
      },
      cancelar: 'Anuluj',
      reintentar: 'Ponów',
      reintentarFallidos: 'Ponów to, co się nie udało',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: 'Domeny .test i HTTPS',
      texto:
        'WolfCore Dev tworzy urząd certyfikacji tylko dla tego komputera, ograniczony do nazw .test.',
      instalada: 'Zaufany na tym komputerze',
      noInstalada: 'Jeszcze niezaufany',
      instalar: 'Zainstaluj lokalny urząd',
      confirmarTitulo: 'Instalacja lokalnego urzędu certyfikacji',
      confirmarTexto:
        'Windows pokaże ostrzeżenie bezpieczeństwa: potwierdź, że ufasz „WolfCore Dev”. Działa tylko dla nazw .test.',
      firefox: 'Także w Firefox (najpierw go zamknij)',
      node: 'Także w Node.js (w każdym terminalu)',
      hosts:
        'Każda strona dodaje do pliku hosts wiersz „127.0.0.1 nazwa.test”. Przy zmianie Windows prosi o uprawnienia administratora.',
      omitido:
        'Bez tego strony otwierają się z ostrzeżeniem przeglądarki. Możesz to zrobić później w Ustawienia › HTTPS.',
    },
    sitio: {
      titulo: 'Twoja pierwsza strona',
      texto: 'Utworzymy ją teraz i otworzymy w przeglądarce.',
      opciones: {
        php: {
          titulo: 'Strona startowa PHP',
          texto: 'Plik index.php pokazujący wersję PHP.',
          coste: 'Bez pobierania · sekundy',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Nowa aplikacja Laravel.',
          coste: 'Pobiera pakiety · kilka minut',
        },
        node: {
          titulo: 'Node.js',
          texto: 'Malutki serwer w server.js.',
          coste: 'Bez pobierania · sekundy',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Projekt React z Vite.',
          coste: 'Pobiera pakiety · kilka minut',
        },
      },
      existente: 'Mam już projekt',
      existenteTexto:
        'Wybierz jego folder w Projekty: działa tam, gdzie jest, nic nie jest kopiowane.',
      elegirCarpeta: 'Wybierz mój folder',
      nombre: 'Nazwa',
      url: (url: string) => `Otworzy się pod adresem ${url}`,
      nombreInvalido: 'Użyj małych liter, cyfr i myślników (do 40).',
      nombreUsado: 'Strona o tej nazwie już istnieje.',
      antes: 'Przed utworzeniem',
      sinCarpeta: 'Najpierw wybierz folder projektów w kroku Serwer WWW.',
      crear: (dominio: string) => `Utwórz ${dominio}`,
      creando: 'Tworzenie strony…',
      fallo: 'Nie udało się utworzyć strony.',
      deshacer: 'Cofnij utworzone',
      deshacerTitulo: 'Cofnij utworzone',
      deshacerTexto:
        'Strona i jej wiersz w pliku hosts zostaną usunięte. Jeśli folder zawiera tylko to, co utworzył kreator, trafi do Kosza.',
      deshecho: 'Strona została usunięta.',
      deshechoCarpeta: 'Strona została usunięta, a jej folder jest w Koszu.',
    },
    final: {
      titulo: 'Wszystko gotowe',
      comprobando: 'Sprawdzanie strony…',
      ok: (url: string) => `${url} odpowiada.`,
      abrir: 'Otwórz w przeglądarce',
      irProyectos: 'Przejdź do Projektów',
      bloqueado: 'Coś uniemożliwia otwarcie strony:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} jest wyłączony.`,
        puerto: (puerto: number, programa: string) =>
          `Port ${puerto} jest zajęty przez ${programa}.`,
        ca: 'Przeglądarka jeszcze nie ufa lokalnemu urzędowi.',
        noResponde: (puerto: number) => `Nic nie odpowiada na porcie ${puerto}.`,
      },
      encender: 'Włącz',
      encenderTitulo: (nombre: string) => `Włącz ${nombre}`,
      encenderTexto: 'Działa tylko na tym komputerze (127.0.0.1).',
      comprobar: 'Sprawdź ponownie',
      sinSitio: 'Nie utworzono strony: możesz to zrobić w dowolnej chwili w Projekty.',
      cambios: 'Oto, co zmieniło się na Twoim komputerze',
      sinCambios: 'Nic się nie zmieniło na Twoim komputerze.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, w folderze danych WolfCore Dev`,
        phpDefecto: (rama: string) => `PHP ${rama} jest PHP terminala`,
        carpeta: (ruta: string) => `Folder projektów: ${ruta}`,
        ca: 'Lokalny urząd w certyfikatach Twojego użytkownika',
        firefox: 'Firefox ufa lokalnemu urzędowi',
        node: 'Zmienna NODE_EXTRA_CA_CERTS Twojego użytkownika',
        sitio: (dominio: string) => `Strona ${dominio} i jej wiersz w pliku hosts`,
        puerto: 'Port WolfCore Dev zmieniono, aby nie kolidował z innym programem',
      },
      recorrido: 'Pokazać, gdzie co jest?',
      verRecorrido: 'Zobacz przewodnik (1 min)',
      terminar: 'Zakończ',
    },
    reabrir: {
      ajustes: 'Kreator pierwszych kroków',
      ajustesAyuda:
        'Konfiguruje serwer WWW, języki, HTTPS i pierwszą stronę. Zaznacza to, co już zrobione.',
      abrir: 'Otwórz',
      paleta: 'Otwórz kreator pierwszych kroków',
      vacio: 'Pierwszy raz? Skonfiguruj środowisko w kilka minut.',
      vacioBoton: 'Skonfiguruj moje środowisko',
    },
  },
  adjuntos: {
    adjuntar: 'Dołącz obrazy lub dokumenty',
    adjuntarDocumentos: 'Dołącz dokumenty (ten model nie przyjmuje obrazów)',
    leyendo: 'Odczytywanie dokumentu…',
    quitar: 'Usuń',
    paginasUsadas: 'Użyto pierwszych {n} z {total} stron',
    caracteresUsados: 'Użyto pierwszych {n} znaków',
    maximo: 'Możesz dołączyć do {n} dokumentów na wiadomość.',
    tipoNoAdmitido: 'Nie można dołączyć „{nombre}”: użyj PDF, DOCX, XLSX, tekstu lub kodu.',
    grande: '„{nombre}” jest za duży: maksymalnie {tamano}.',
    ayuda: 'Dokumenty: PDF, DOCX, XLSX, tekst lub kod (do {n}), odczytywane na tym komputerze.',
    soltar: 'Upuść tutaj obrazy lub dokumenty',
    enviados: 'Dołączone dokumenty',
    nubeTitulo: 'Wyślij dokumenty do chmury',
    nubeUno: 'Zawartość „{nombre}” zostanie wysłana do {proveedor}.',
    nubeVarios: 'Zawartość tych dokumentów zostanie wysłana do {proveedor}:',
    nubeNota:
      'Tekst został wyodrębniony na tym komputerze. Dostawca go otrzyma i przetworzy zgodnie z własnymi warunkami.',
    recordar: 'Zapamiętaj moją decyzję w tej rozmowie',
    enviar: 'Wyślij',
    cancelar: 'Anuluj',
    preguntaDocumento: 'Podsumuj ten dokument.',
  },

  p12: p12Pl,
};
