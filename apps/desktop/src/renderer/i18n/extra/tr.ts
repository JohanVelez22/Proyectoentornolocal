import type { TextosParciales } from '../es';
import { githubTr } from '../github/tr';
import { terminalRemotaTr } from '../terminalRemota/tr';
import { agendaTr } from '../agenda/tr';
import { editoresTr } from '../editores/tr';
import { piezasTerminalTr } from '../piezasTerminal/tr';
import { instalacionesTr } from '../instalaciones/tr';
import { exportarProyectoTr } from '../exportarProyecto/tr';
import { topologiaTr } from '../topologia/tr';
import { q10Tr } from '../q10/tr';
import { q8Tr } from '../q8/tr';
import { q11Tr } from '../q11/tr';
import { qa022Tr } from '../qa022/tr';
import { r11Tr } from '../r11/tr';
import { textosP8 } from '../p8';
import { r17Tr } from '../r17';
import { r18Tr } from '../r18';
import { r19Tr } from '../r19';
import { trasladoTr } from '../traslado/tr';
import { p10Tr } from '../p10/tr';
import { p4vozTr } from '../p4voz/tr';
import { p4Tr } from '../p4/tr';
import { p5Tr } from '../p5/tr';
import { p11aTr } from '../p11a/tr';
import { p11dTr } from '../p11d/tr';
import { r20Tr } from '../r20/tr';
import { r21Tr } from '../r21/tr';
import { p11cTr } from '../p11c/tr';
import { p2Tr } from '../p2/tr';
import { p3Tr } from '../p3/tr';
import { p6Tr } from '../p6/tr';
import { p7Tr } from '../p7/tr';
import { p11bTr } from '../p11b/tr';
import { p11eTr } from '../p11e/tr';
import { reporteTr } from '../reporte/tr';
import { q5bTr } from '../q5b/tr';
import { telegramPantallaTr } from '../telegramPantalla/tr';
import { p12Tr } from '../p12/tr';

const plural = (n: number, tekil: string, cogul: string): string =>
  `${n} ${n === 1 ? tekil : cogul}`;

/**
 * Claves añadidas después de la traducción inicial (D47 en adelante), en este idioma. Se fusionan
 * sobre el diccionario principal al cargar (ver `i18n/index.ts`); lo que falte sale en inglés.
 * Las claves pendientes las lista `node scripts/i18n-faltantes.mjs`.
 */
const p8Tr = textosP8('tr');

export const trExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: 'Ülkeye göre dil (Accept-Language)',
    regionPlaceholder: 'Bir ülke seçin…',
    respuesta: 'Yanıt',
  },
  tarjetaProyecto: {
    detalles: 'Ayrıntılar',
    compartir: 'Paylaş',
  },
  guiaVideo: {
    noDisponible: 'Bu video bu sürümde mevcut değil.',
  },
  tareas: {
    repoEjecutaResumen: 'Depodakiler olduğu gibi çalıştırılır',
  },
  app: { lema: 'Yerel geliştirme ortamınız, çalışmaya hazır' },
  resumenGlobal: {
    cortoApagado: 'Hepsi kapalı',
    cortoEncendidos: (n) => `${n} çalışıyor`,
    cortoErrores: (n) => plural(n, 'hatalı', 'hatalı'),
    cortoCargando: 'Bağlanıyor…',
    cortoSinConexion: 'Çevrimdışı',
    irAServicios: 'Hizmetleri aç',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: hata`,
    variosErrores: (n: number) => `${n} hizmette hata`,
    irAlServicio: 'Hizmete git',
    problemasInicio: (n: number) => `Başlangıç’ta ${n} sorun`,
  },
  acciones: {
    aumentar: 'Artır',
    disminuir: 'Azalt',
    irA: (destino: string) => `${destino} sayfasına git`,
    elegirOpcion: 'Bir seçenek seçin',
    ejemploPrefijo: 'Örn.:',
    copiarCompleto: 'Metnin tamamını kopyala',
  },
  errores: {
    uacHuerfano:
      'Bir Windows izin penceresi görünürse iptal edebilirsiniz: artık hiçbir şey yapmaz.',
    codigos: {
      'acme.fallo': 'Let’s Encrypt isteği tamamlanamadı.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt «_acme-challenge» TXT kaydını henüz görmüyor. Alan adınızın DNS’inde oluşturduğunuzdan emin olun ve birkaç dakika sonra tekrar deneyin.',
      'acme.pedido_caducado': 'Let’s Encrypt isteğinin süresi doldu. Yeniden başlayın.',
      ...terminalRemotaTr.codigos,
      ...agendaTr.codigos,
      ...p7Tr.codigos,
      ...editoresTr.codigos,
      ...githubTr.codigos,
      ...p11dTr.codigos,
      ...r20Tr.codigos,
      ...r21Tr.codigos,
      ...piezasTerminalTr.codigos,
      ...instalacionesTr.codigos,
      ...exportarProyectoTr.codigos,
      ...p11cTr.codigos,
      'contenedores.compose_proyecto_ajeno':
        'Bu Compose projesinin adını taşıyan kapsayıcılar zaten başka bir klasörden başlatılmış. Projeler karışmasın diye hiçbir şeye dokunulmaz.',
      'contenedores.compose_proveedor':
        'Bu Compose dosyası bir sağlayıcı (provider) tanımlıyor: Compose, proje klasöründeki bir programı bilgisayarınızda çalıştırırdı. Başlatılmaz ve durdurulmaz.',
      'contenedores.no_detenido': 'Yalnızca durdurulmuş bir kapsayıcı silinebilir. Önce durdurun.',
      'contenedores.imagen_en_uso': 'Bir kapsayıcı bu imajı kullanıyor: kaldırılamaz.',
      'contenedores.sin_archivo_compose':
        'Bu projenin klasöründe compose.yaml veya docker-compose.yml dosyası yok.',
      'contenedores.sin_compose':
        '{motor} için Compose kullanılamıyor. Motorun Compose eklentisini kurun (Docker Desktop zaten içerir).',
      'ia.uso_destino_existe':
        'Bu adda bir dosya zaten var (.csv eklendi). Üzerine yazılmaması için başka bir ad seçin.',
      'ia.uso_no_guardado':
        'Yapay zekâ kullanım geçmişi kaydedilemedi. Disk alanını ve veri klasörünün izinlerini kontrol edin.',
      'ia.uso_sin_confirmar':
        'Yapay zekâ kullanım geçmişini silmeden önce onaylayın: geri alınamaz.',
      'herramientas.juego_invalido': 'Kod parçasında geçersiz veri: {campo}.',
      'herramientas.juego_sin_runtime': '{lenguaje} kurulu değil. Sürümler bölümünden kurun.',
      'herramientas.juego_ocupado': 'Zaten çalışan bir kod parçası var.',
      'herramientas.juego_no_lanza':
        'Yorumlayıcı başlatılamadı. Sürümün hâlâ kurulu olduğunu kontrol edin.',
      'herramientas.voz_ruta_voz':
        'Sesin kurulu olduğu klasörün yolunda ses programının desteklemediği karakterler var (örneğin başka bir alfabenin harfleri). Uygulamanın veri klasörünü bu karakterler olmayan bir yola taşıyın.',
      'herramientas.transcripcion_ruta_modelo':
        'Modelin kurulu olduğu klasörün yolunda yazıya dökme programının desteklemediği karakterler var (örneğin başka bir alfabenin harfleri). Uygulamanın veri klasörünü bu karakterler olmayan bir yola taşıyın.',
      'herramientas.motor_sin_confirmar': 'Kurmadan önce indirmeyi onaylamanız gerekir.',
      'herramientas.motor_desconocido': 'Bu paket katalogda yok veya kurulu değil.',
      'herramientas.motor_ocupado': 'Zaten devam eden bir kurulum var. Bitmesini bekleyin.',
      'herramientas.salida_invalida': 'Bu dosya türü olarak kaydedilemez.',
      'herramientas.ocr_fallo': 'Görüntüdeki metin okunamadı.',
      'herramientas.ocr_ocupada': 'Zaten devam eden bir okuma var. Bitmesini bekleyin.',
      'herramientas.ocr_sin_motor': 'Görüntü okuma bu pencerede kullanılamıyor.',
      'herramientas.ocr_imagen_grande':
        'Görüntü okunamayacak kadar büyük ({ancho}×{alto} px; en fazla {maximo}).',
      'herramientas.ocr_idioma': 'Kurulu dillerden bir ila üç tanesini seçin.',
      'herramientas.ocr_idioma_no_instalado': '“{idioma}” dili kurulu değil. Okumadan önce kurun.',
      'herramientas.ocr_plazo': 'Okuma {segundos} saniyeden uzun sürdü ve iptal edildi.',
      'herramientas.ocr_cancelada': 'Okuma iptal edildi.',
      'herramientas.ocr_opciones': 'Okuma seçenekleri geçersiz.',
      'herramientas.voz_fallo': 'Metin sese dönüştürülemedi.',
      'herramientas.voz_ocupada': 'Zaten devam eden bir dönüştürme var. Bitmesini bekleyin.',
      'herramientas.voz_sin_motor': 'Ses programı kurulu değil.',
      'herramientas.voz_no_instalada': 'Bu ses kurulu değil.',
      'herramientas.voz_texto_vacio': 'Dinlemek istediğiniz metni yazın.',
      'herramientas.voz_texto_largo':
        'Metin tek seferde dönüştürülemeyecek kadar uzun (en fazla {maximo} karakter).',
      'herramientas.voz_plazo': 'Dönüştürme {segundos} saniyeden uzun sürdü ve iptal edildi.',
      'herramientas.voz_cancelada': 'Dönüştürme iptal edildi.',
      'herramientas.transcripcion_fallo': 'Ses yazıya dökülemedi.',
      'herramientas.transcripcion_ocupada':
        'Zaten devam eden bir yazıya dökme var. Bitmesini bekleyin.',
      'herramientas.transcripcion_sin_motor': 'Yazıya dökme programı kurulu değil.',
      'herramientas.transcripcion_sin_modelo': 'Seçilen model kurulu değil.',
      'herramientas.transcripcion_formato':
        'Bu ses biçimi yazıya dökülemez. Desteklenen biçimler: {formatos}.',
      'herramientas.transcripcion_archivo': 'Bu ses okunamadı.',
      'herramientas.transcripcion_grande': 'Ses çok uzun veya çok büyük (en fazla {maximo}).',
      'herramientas.transcripcion_vacia': 'Ses boş veya konuşma içermiyor.',
      'herramientas.transcripcion_plazo':
        'Yazıya dökme {segundos} saniyeden uzun sürdü ve iptal edildi.',
      'herramientas.transcripcion_cancelada': 'Yazıya dökme iptal edildi.',
      'grabacion.config_invalida': 'Kayıt ayarları geçerli değil.',
      'grabacion.sin_confirmar': 'Önce nelerin kaydedileceğini onaylamalısınız.',
      'grabacion.ocupada': 'Zaten devam eden bir kayıt var.',
      'grabacion.fuente_invalida': 'Bu ekran veya pencere artık kullanılamıyor. Listeyi yenileyin.',
      'grabacion.area_invalida': 'Seçilen alan geçerli değil. Yeniden seçin.',
      'grabacion.no_disponible': 'Bu bilgisayarda ekran kaydedilemiyor.',
      'grabacion.permiso_denegado':
        'Sistem ekran kaydına izin vermiyor. Sistem ayarlarından izin verin.',
      'grabacion.sin_grabacion': 'Kaydedilecek bir kayıt yok.',
      'grabacion.trozo_invalido': 'Kaydedici geçersiz veri gönderdi ve durdu.',
      'grabacion.escritura_fallo': 'Kayıt diske yazılamadı. Boş alanı kontrol edin.',
      'grabacion.destino_invalido': 'Bu konuma kaydedilemez.',
      'grabacion.destino_existe': 'Bu ada sahip bir dosya zaten var; üzerine yazılmaz.',
      'herramientas.wsl_faltan_requisitos':
        'Dağıtımda eksik programlar var ({faltan}). Kılavuzdaki komutlarla kurun (Linux parolanızı ister) ve yeniden deneyin.',
      'herramientas.wsl_instalacion_fallo':
        'Resmî kurulum programı düzgün tamamlanmadı (kod {codigo}). Dosyalarınızdan hiçbiri değiştirilmedi; internet bağlantınızı kontrol edip yeniden deneyin.',
      'herramientas.config_sin_confirmar':
        'Devam etmeden önce değişikliği onaylayın: hiçbir şey yazılmadı.',
      'herramientas.tema_invalido':
        'Oh My Posh teması geçerli değil veya indirildikten sonra değişti. Temaları yeniden indirin.',
      'herramientas.path_respaldo_distinto':
        'Yedek gösterildikten sonra değişti, bu yüzden uygulanmadı. Yeniden açıp gözden geçirin.',
      'herramientas.path_respaldo_ajeno':
        'Bu yedek bu oturuma ait değil; tek tıkla uygulanmaz. Öneri olarak açıp normal yoldan kaydedin.',
      'herramientas.path_invalido':
        'PATH’in {entrada}. girdisi geçerli değil ({razon}). Hiçbir şey kaydedilmedi.',
      'herramientas.path_largo':
        'Ortaya çıkan PATH {longitud} karakter ve izin verilen en çok {maximo}. Girdileri kaldırıp yeniden deneyin.',
      'herramientas.path_cambiado':
        'Siz düzenlerken PATH değişti (başka bir program değiştirdi). Yeniden yükleyip değişikliği tekrarlayın.',
      'herramientas.path_sin_confirmar': 'PATH’i değiştirme onayı eksik.',
      'herramientas.path_sin_respaldo':
        'Geri yüklenecek yedek yok veya önceki yedek kaydedilemedi. Hiçbir şey değiştirilmedi.',
      'herramientas.path_cancelado': 'Yönetici izni iptal edildi: sistem PATH’i değişmedi.',
      'herramientas.path_no_guardado': 'PATH kaydedilemedi ({motivo}).',
      'herramientas.descomprimir_invalido':
        'Dosya hasarlı veya geçerli bir sıkıştırılmış dosya değil.',
      'herramientas.descomprimir_necesita_7zip':
        'Bu biçim (tek başına .gz, .bz2 veya .xz, .cab, .iso…) burada açılamaz. ZIP, 7z, RAR, tar.gz, tar.bz2 ve tar.xz açılabilir.',
      'herramientas.descomprimir_formato':
        'Bu Windows {formato} dosyalarını güvenle açamıyor: «tar» programı bunları desteklemiyor veya içerikleri okunamadı. Başka bir biçim deneyin veya Windows’u güncelleyin.',
      'herramientas.descomprimir_sin_confirmar': 'Çıkarma onayı eksik.',
      'herramientas.descomprimir_peligroso':
        'Arşivde tehlikeli yollar var ya da üzerinde oynanmış: hiçbir şey çıkarılmadı ({nombre}).',
      'herramientas.descomprimir_cifrado': 'Arşiv parola korumalı ve bu araç onu açamaz.',
      'herramientas.descomprimir_metodo':
        'Arşiv, bu aracın desteklemediği bir sıkıştırma yöntemi kullanıyor.',
      'herramientas.descomprimir_demasiado':
        'Arşiv bir güvenlik sınırını aşıyor ({limite}, en çok {maximo}). Dosyaya güveniyorsanız Gelişmiş’ten artırabilirsiniz.',
      'herramientas.descomprimir_pisa':
        'Zaten var olan ve ezilecek dosyalar var ({cantidad}): {lista}. Üzerine yazma onayı eksik.',
      'herramientas.descomprimir_conflicto':
        'Klasör olacak yerde dosya var (veya tersi): {nombre}.',
      'herramientas.descomprimir_destino': 'Hedef klasör geçerli değil (bir dosya).',
      'herramientas.descomprimir_ocupado': 'Zaten bir çıkarma işlemi sürüyor.',
      ...p11aTr.errores,
      ...p11eTr.errores,
      'chat.argumento_invalido': 'Geçersiz bağımsız değişken: {campo}.',
      'chat.no_existe': 'Bu konuşma artık yok.',
      'chat.no_guardado':
        'Sohbet geçmişi kaydedilemedi. Disk alanını ve veri klasörünün izinlerini kontrol edin.',
      'chat.mensaje_vacio': 'Bir ileti yazın veya bir görsel ekleyin.',
      'chat.mensaje_largo': 'İleti çok uzun (en fazla {maximo} karakter).',
      'chat.datos_sensibles':
        'İletide anahtar veya gizli bilgi var gibi görünüyor ({cantidad}). Göndermeden önce kaldırıp kaldırmayacağınıza karar verin.',
      'chat.nube_sin_aceptar': 'Göndermeden önce şu bulut uyarısını kabul edin: {proveedores}.',
      'chat.sin_modelo':
        'Kullanılabilir yerel model yok. Yapay Zekâ › Yerel bölümünden bir model kurun veya bir bulut sağlayıcısı seçin.',
      'chat.sin_vision':
        'Bu model görselleri desteklemiyor. Görsel destekli bir model seçin veya görselleri kaldırın.',
      'chat.imagen_invalida':
        'Görsel geçerli değil: en fazla 5 MB’lık PNG, JPEG veya WebP kullanın.',
      'chat.imagen_grande': 'Görselde çok fazla piksel var: en fazla {megapixeles} megapiksel.',
      'chat.demasiadas_imagenes': 'Her iletiye en fazla {maximo} görsel eklenebilir.',
      'chat.reservado':
        "Projenin bütünlüğüne saygı gereği bu bilgiye izin verilmiyor. WolfCore Dev'in herhangi bir bölümünü nasıl kullanacağınızı memnuniyetle açıklarım.",
      'chat.nombre_archivo':
        'Bir dosya adı bu bilgisayarda kullanılamıyor. Modelden daha basit bir ad isteyin.',
      'chat.fuera_de_normas':
        'Bu soru Sohbet kurallarının dışında. WolfCore Dev ile ilgili yardım için Zen-Pas’a sorun.',
      'chat.ocupado': 'Bu konuşma zaten bir yanıt bekliyor.',
      'chat.demasiadas': 'Çok fazla yanıt sürüyor. Bekleyin veya birini durdurun.',
      'chat.sin_respuesta':
        'Model hiçbir yanıt döndürmedi. Yeniden deneyin veya başka bir model seçin.',
      'chat.combo_sin_opciones':
        'Kombodaki hiçbir sağlayıcı şu an kullanılamıyor (anahtar veya model eksik).',
      'voz.sin_via': 'Sesle dikte kapalı. Yapay Zekâ › Ses’te açın.',
      'voz.audio_invalido': 'Kaydedilen ses geçersiz. Yeniden deneyin.',
      'voz.audio_largo': 'Ses {segundos} saniyeden uzun.',
      'voz.sin_texto': 'Seste hiçbir şey anlaşılamadı.',
      'voz.formato_local':
        'Yerel yazıya dökme bu ses biçimini desteklemiyor: Yapay Zekâ › Ses’te bir sağlayıcı seçin.',
      'voz.nube_sin_aceptar': 'Yapay Zekâ › Ses’te sesin bilgisayarınızdan çıktığını kabul edin.',
      'voz.nube_sin_confirmar':
        'Kaydetmeden önce sesin bilgisayarınızdan çıktığını anladığınızı işaretleyin.',
      'voz.sin_modelo': 'Yazıya dökme modelini Yapay Zekâ › Ses’te girin.',
      'voz.proveedor_sin_audio': 'Bu sağlayıcı ses yazıya dökme sunmuyor.',
      'voz.argumento_invalido': 'Ses ayarlarında geçersiz değer: {campo}.',
      'voz.ocupado': 'Bir dikte zaten yazıya dökülüyor: bitmesini bekleyin.',
      'voz.proveedor_sin_voz': 'Bu sağlayıcı ses sunmuyor (metinden konuşmaya).',
      'voz.texto_invalido': 'Sesli okunacak metin geçerli değil.',
      'voz.lectura_sin_proveedor': 'YZ › Ses’te seçili bir sağlayıcı sesi yok.',
      'voz.lectura_nube_sin_aceptar': 'YZ › Ses’te metnin bilgisayarınızdan çıktığını kabul edin.',
      'voz.lectura_nube_sin_confirmar':
        'Önce uyarıyı kabul edin: okunan metin bilgisayarınızdan çıkar.',
      'telegram.archivo_grande': 'Telegram dosyası çok büyük.',
      'telegram.pin_formato': 'PIN 6 ile 12 rakam arasında olmalıdır.',
      'telegram.pin_incorrecto':
        'PIN doğru değil. Kilitlenmeden önce {restantes} deneme hakkınız kaldı.',
      'telegram.pin_bloqueado':
        'Yanlış PIN’ler nedeniyle uzaktan işlemler kilitli. {minutos} dakika sonra yeniden deneyin veya PIN’i sıfırlayın.',
      'telegram.pin_existe':
        'Zaten bir PIN var. Değiştirmek için mevcut PIN ile “PIN’i değiştir”i kullanın.',
      'telegram.sin_pin': 'Önce Güvenlik (PIN) bölümünde bir PIN oluşturun.',
      'telegram.codigo_incorrecto': 'Kod doğru değil. {restantes} deneme hakkınız kaldı.',
      'telegram.codigo_caducado':
        'Kodun süresi doldu, kullanıldı veya deneme hakkı bitti. Yeni bir kod isteyin.',
      'telegram.codigo_limite': 'Son bir saatte zaten 3 kod istendi. {minutos} dakika bekleyin.',
      'telegram.codigo_requerido': 'Kurtarma e-postanıza gönderilen kodu yazın.',
      'telegram.sin_correo': 'Bağlı bir kurtarma e-postası yok.',
      'telegram.correo_envio': 'E-posta gönderilemedi. E-posta bölümünde sağlayıcıyı kontrol edin.',
      'telegram.seguridad_no_guardada':
        'Deneme diske kaydedilemedi: güvenlik için PIN denetlenmedi. Veri klasörünün alanını ve izinlerini kontrol edin.',
      'telegram.autorizacion_requerida':
        'Kurtarma e-postasını değiştirmek veya kaldırmak için mevcut PIN’inizi ya da o e-postaya gönderilen kodu yazın.',
      'chat.sin_confirmar': 'Devam etmeden önce eylemi iletişim kutusunda onaylayın.',
      'chat.documento_tipo': 'Bu dosya türü eklenemez: PDF, DOCX, XLSX, metin veya kod kullanın.',
      'chat.documento_grande': 'Belge çok büyük (en fazla {maximo}).',
      'chat.documento_invalido': 'Belge bozuk veya adının belirttiği türde değil.',
      'chat.documento_peligroso':
        'Belge kurcalanmış görünüyor (bir ZIP bombası veya izin verilmeyen içerik) ve açılmadı.',
      'chat.documento_cifrado': 'PDF parola korumalı: korumayı kaldırıp yeniden ekleyin.',
      'chat.documento_complejo':
        'Belge okunamayacak kadar büyük veya karmaşık: bir bölümüyle deneyin.',
      'chat.documento_vacio':
        'Belgede okunabilir metin yok. Taranmış bir belgeyse Araçlar’daki «Görüntüden metne» özelliğini kullanın.',
      'chat.documento_ocupado':
        'Başka bir belge okunuyor veya bir dönüştürme sürüyor: lütfen biraz bekleyin.',
      'chat.documento_caducado': 'Belge artık hazır değil: kaldırıp yeniden ekleyin.',
      'chat.demasiados_documentos': 'Çok fazla belge var: ileti başına en fazla {maximo}.',
      'chat.documentos_sin_confirmar':
        'Önce belgelerin içeriğinin {proveedores} hizmetine gönderileceğini onaylayın.',
      'telegram.token_invalido':
        'Bu metin bir Telegram belirtecine benzemiyor. 123456789:AAH… gibi görünmelidir (@BotFather verir).',
      'telegram.token_rechazado':
        'Telegram bu belirteci kabul etmiyor. Tamamını kopyaladığınızdan emin olun veya @BotFather’dan yenisini isteyin.',
      'telegram.sin_chat': 'Önce bir sohbet eşleyin: bota /start gönderin ve burada onaylayın.',
      'telegram.sin_token': 'Önce botun belirtecini kaydedin.',
      'telegram.sin_red': 'Telegram’a bağlanılamadı. İnternet bağlantınızı kontrol edin.',
      'telegram.plazo': 'Telegram zamanında yanıt vermedi. Tekrar deneyin.',
      'telegram.respuesta_rara': 'Telegram beklenmedik bir yanıt verdi (kod {estado}).',
      'telegram.limite': 'Telegram devam etmeden önce {segundos} saniye beklemenizi istiyor.',
      'telegram.conflicto':
        'Başka bir program bu botun iletilerini okuyor (veya etkin bir webhook var). Yalnızca WolfCore Dev için ayrı bir bot kullanın.',
      'telegram.sin_confirmar': 'Devam etmeden önce eylemi iletişim kutusunda onaylayın.',
      'telegram.chat_no_pendiente':
        'Bu sohbet artık bekleyenler listesinde değil. Bota yeniden /start göndermesini isteyin.',
      'telegram.ya_vinculado':
        'Zaten bağlı bir sohbet var. Başkasını onaylamadan önce bağlantısını kaldırın.',
      'telegram.argumento_invalido': 'Geçersiz bağımsız değişken: {campo}.',
      'wsl.sin_confirmar': 'Devam etmeden önce eylemi iletişim kutusunda onaylayın.',
      'wsl.virtualizacion_apagada':
        'Bu bilgisayarın üretici yazılımında (BIOS/UEFI) sanallaştırma kapalı. Orada açın ve yeniden deneyin.',
      'wsl.ocupado': 'Zaten devam eden bir WSL kurulumu var.',
      'wsl.reinicio_fallo':
        'Yeniden başlatma zamanlanamadı veya iptal edilemedi. Zamanlanmış bir işlem yoksa iptal edilecek bir şey de yoktur.',
      'edicion.sin_confirmar': 'Devam etmeden önce eylemi iletişim kutusunda onaylayın.',
      'edicion.sin_entender':
        'Windows’un etkinleştirilmemiş kalacağını onaylayan kutuyu işaretleyin.',
      'edicion.no_es_home':
        'Bu Windows artık Home sürümü olarak görünmüyor, bu yüzden hiçbir şey değiştirilmedi.',
      'edicion.no_leida': 'Windows sürümü okunamadı, bu yüzden hiçbir şey değiştirilmedi.',
      'edicion.ocupado': 'Zaten devam eden bir sürüm işlemi var.',
      'red.red_cambio': 'Arama sırasında ağ değişti, bu yüzden durduruldu. Yeniden arayın.',
      'proyectos.paso_generar_no_omitible': 'Projeyi resmî komutla oluşturan adımlar atlanamaz.',
      'proyectos.sin_venv':
        '.venv sanal ortamı yok: önce “Sanal ortamı oluştur” adımını çalıştırın.',
      'ia.reglas_bloque_alterado':
        'WolfCore Dev bloğu (işaretleri arasındaki) buradan değiştirilemez, kaldırılamaz veya eklenemez: yalnızca dışındakini düzenleyin.',
      'ia.reglas_secreto':
        'Yeni metin bir anahtar veya gizli bilgi içeriyor gibi: kaydedilmedi. Bu dosyalar genellikle depoya gönderilir.',
      'ia.plantillas_grande':
        'Dosya {maximo} KB’tan büyük: bir şablon dosyasına benzemiyor, hiçbir şey içe aktarılmadı.',
      'ia.plantillas_clave':
        'Dosyada bir anahtar alanı var ("{campo}"): güvenlik için hiçbir şey içe aktarılmadı. Şablonlar asla anahtar içermez.',
      'ia.plantillas_url':
        '"{nombre}" adresi güvenli bir http(s) adresi değil ya da türünün resmî adresi değil: hiçbir şey içe aktarılmadı.',
      'ia.plantillas_nombre_repetido':
        '"{nombre}" adı iki kez geçiyor: içe aktarmak için değiştirin.',
      'ia.plantillas_nombre_existe':
        '"{nombre}" adında bir sağlayıcı zaten var: içe aktarmak için başka bir ad verin.',
      'ia.plantillas_invalidas':
        'Şablon dosyası geçerli değil veya olmaması gereken bir şey içeriyor (anahtar, güvensiz adres ya da fazla alanlar): hiçbir şey içe aktarılmadı.',
      'ia.plantillas_sin_confirmar': 'Sağlayıcı şablonlarını içe aktarmak istediğinizi onaylayın.',
      'conversor.rango_invalido':
        'Girilen sayfalar geçerli değil: belge içindeki sayıları kullanın, örneğin 1-3, 5.',
      'conversor.pocos_pdf': 'Birleştirmek için 2 ile 50 arasında PDF gerekir.',
      'herramientas.fuente_no_es_tuya':
        'Bu yazı tipi kullanıcınız için yüklü değil: yalnızca kullanıcı yazı tipleri kaldırılabilir.',
      'plantillas.sin_archivos':
        'Klasörde kaydedilecek dosya yok: her şey dışarıda bırakıldı (örneğin .env, vendor veya node_modules).',
      'herramientas.politica_directiva':
        'PowerShell yürütme ilkesi kuruluşunuzun bir ilkesiyle belirlenmiş: buradan değiştirilemez.',
      'herramientas.fuente_fallo':
        'Yazı tipi yüklenemedi. İnternet bağlantınızı denetleyip yeniden deneyin.',
      'doctor.puerto_huerfano':
        '{servicio} hizmetinin {puerto} bağlantı noktasını açık kalmış bir WolfCore Dev işlemi tutuyor ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} zaten WolfCore Dev dışında açık ({programa}). Olduğu gibi kullanabilir ya da WolfCore Dev yönetsin diye kapatabilirsiniz.',
      'respaldo_nube.carpeta_invalida':
        'Bu klasör kullanılamaz: var olan sıradan bir klasör seçin (bağlantı, sürücü kökü veya WolfCore Dev veri klasörü olmamalıdır).',
      'respaldo_nube.no_escribe':
        'Seçilen klasöre yazılamadı. Klasörün var olduğunu ve yazma izninizin bulunduğunu kontrol edin.',
      'respaldo_nube.verificacion':
        'Yedek doğrulamadan geçemedi, bu yüzden kaydedilmedi. Önceki hiçbir kopya silinmedi.',
      'respaldo_nube.archivo_invalido': 'Bu dosya bir WolfCore Dev yedeği değil.',
      'copias.sin_destino': 'Yedeklerin nereye kaydedileceğini seçin.',
      'copias.en_curso': 'Zaten bir yedek alınıyor. Bitmesini bekleyin.',
      'copias.fallo': 'Yedek alınamadı.',
      'copias.nada_que_copiar': 'Seçtiklerinizle yedeklenecek bir şey yok.',
      'copias.nada_que_restaurar': 'Neyin geri yükleneceğini seçin.',
      'copias.proyecto_sin_carpeta': 'Proje klasörü yok.',
      'copias.demasiado_grande': 'Yedek çok büyük olurdu ({maximo} GB’a kadar).',
      'copias.no_escribe':
        'Yedek klasörüne yazılamadı. Var olduğunu ve yazma izninizin olduğunu kontrol edin.',
      'copias.verificacion': 'Yedek doğrulamayı geçemedi ve kaydedilmedi.',
      'copias.no_encontrada': 'Bu yedek artık hedefte değil.',
      'copias.copia_danada': 'Yedek bozuk veya değiştirilmiş: hiçbir şey geri yüklenmedi.',
      'copias.contrasena_requerida': 'Yedek parolasını yazın.',
      'copias.contrasena_incorrecta': 'Parola doğru değil: hiçbir şey geri yüklenmedi.',
      'copias.contrasena_debil': 'Parola en az {minimo} karakter olmalıdır.',
      'copias.clave_ilegible': 'Kaydedilmiş bir yedek anahtarı okunamadı: yeniden yazın.',
      'copias.sin_cifrado_sistema':
        'Bu bilgisayar şifreli anahtar saklayamıyor (sistem şifrelemesi kullanılamıyor).',
      'copias.confirmacion': 'Devam etmek için geri yüklemeyi onaylayın.',
      'copias.no_preparada': 'Geri yüklemek için yedeği yeniden açın.',
      'copias.sin_carpeta': 'Geri yükleme klasörünü seçin.',
      'copias.destino_existe':
        'Hedefte bu adda bir klasör veya dosya zaten var: hiçbir şey yazılmadı.',
      'copias.instancia_apagada':
        'Veritabanını kullanmak için WolfCore Dev örneği {instancia} başlatın.',
      'copias.instancia_incompatible':
        'Veritabanı, {instancia} örneğinden farklı bir motor kullanıyor.',
      'copias.s3_invalido': 'S3 depolamanın “{campo}” alanı geçerli değil.',
      'copias.s3_sin_https':
        'S3 uç noktası HTTPS kullanmalıdır (yalnızca 127.0.0.1 veya [::1] hariç).',
      'copias.s3_sin_claves': 'S3 erişim anahtarı veya gizli anahtar eksik.',
      'copias.s3_credenciales': 'Depolama erişim anahtarlarını reddetti.',
      'copias.s3_no_existe': 'Bu depolamada kova yok.',
      'copias.s3_red': 'S3 depolamaya bağlanılamadı. Uç noktayı ve ağı kontrol edin.',
      'copias.s3_respuesta': 'S3 depolama bir hatayla yanıt verdi ({estado}).',
      'copias.sin_cifrar':
        'Yedekler şifreli olarak ayarlı ama bu yedek şifresiz: kaynağı doğrulanamaz.',
      'copias.nombre_no_coincide':
        'Yedek adıyla eşleşmiyor (farklı tarih, bilgisayar veya tür): hiçbir şey geri yüklenmedi.',
      'wsl.no_disponible': 'WSL bu bilgisayarda kullanılamıyor.',
      'wsl.distro_invalida': 'Bu dağıtım yok veya açılamıyor.',
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh yüklü değil: önce yükleyin.',
      'herramientas.ohmyposh_alterado':
        'Oh My Posh programı yüklendikten sonra değişti, bu yüzden profiliniz yazılmadı. Lütfen yeniden yükleyin.',
      'herramientas.mejora_sin_gpu':
        'Vulkan uyumlu bir GPU bulunamadı: klasik yöntem kullanılır, bu yapay zekâ değildir.',
      'herramientas.redimension_medida': 'Yeniden boyutlandırma için verilen ölçü geçerli değil.',
      'herramientas.redimension_salida':
        'Sonuç ({ancho}×{alto} px) güvenli sınırı ({maximo}) aşardı.',
      'herramientas.svg_invalido': 'SVG, kaydedilemeyen öğeler içeriyor.',
      'herramientas.mejora_entrada_grande':
        'Görsel ({ancho}×{alto} px) bu katsayıyla iyileştirilemeyecek kadar büyük: sonuç {maximo} değerini aşardı.',
      'herramientas.mejora_no_instalada': 'Yapay zekâ iyileştirme programı yüklü değil.',
      'herramientas.mejora_fallo': 'İyileştirme programı görseli işleyemedi.',
      'herramientas.mejora_plazo': 'İyileştirme {segundos} sn’den uzun sürdü ve iptal edildi.',
      'herramientas.mejora_cancelada': 'İyileştirme iptal edildi.',
      'herramientas.mejora_ocupada':
        'Zaten devam eden bir iyileştirme var: lütfen bitmesini bekleyin.',
      'bd.diagrama_invalido': 'Diyagram kaydedilemedi: içeriği geçerli değil.',
      'ia.combo_cambio':
        '.env önizlemeden sonra değişti: komboyu uygulamadan önce yeniden inceleyin.',
      'ia.combo_quita_clave':
        '.env dosyasındaki YZ bloğunda kayıtlı bir anahtar var: komboyu uygulamak onu kaldırır. Kaldırmak istediğinizi ayrıca onaylayın.',
      'ia.reglas_sin_confirmar': 'Kuralları proje dosyasına yazmak istediğinizi onaylayın.',
      'ia.reglas_cambio': 'Dosya önizlemeden sonra değişti: yazmadan önce yeniden inceleyin.',
      'ia.reglas_marcas_rotas':
        'Dosyadaki WolfCore Dev işaretleri eksik veya yinelenmiş: elle düzeltin; hiçbir şey değiştirilmedi.',
      'ia.reglas_demasiado_grande': 'Dosya çok büyük (1 MiB üzeri): değiştirilmedi.',
      'ia.combo_invalido':
        'Kombo geçerli değil: adı, sağlayıcıyı, modeli, aracıyı ve yedekleri kontrol edin.',
      'ia.combo_no_existe': 'Kombo artık yok.',
      'lobo.pregunta_invalida': 'En çok 800 karakterlik bir soru yazın.',
      'lobo.datos_sensibles':
        'Soru bir anahtar veya sır içeriyor gibi görünüyor: hiçbir şey gönderilmedi.',
      'lobo.nube_sin_confirmar':
        'Bir bulut sağlayıcısını kullanmak için önce uyarıyı kabul edin: sorunuz bu bilgisayardan çıkar.',
      'lobo.sin_modelo_local':
        'Yerel bir Ollama modeli yok: Ollama’yı başlatıp bir model kurun veya bir bulut sağlayıcısı seçin.',
      'lobo.sin_respuesta': 'Asistan yanıt vermedi. Yeniden deneyin.',
      'lobo.demasiadas':
        'Zen-Pas’nun zaten devam eden soruları var: bitmelerini bekleyin veya iptal edin.',
      'lobo.argumento_invalido': 'Geçersiz değer ({campo}).',
      'ia.combo_sin_confirmar': 'Komboyu projenin .env dosyasına uygulamak istediğinizi onaylayın.',
      'ia.combo_datos_sensibles':
        'Metin bir anahtar veya gizli bilgi içeriyor gibi görünüyor: sağlayıcıya hiçbir şey gönderilmedi.',
      'actualizador.sin_clave':
        'Güncellemeler kapalı: bu sürümde yapılandırılmış bir yayın anahtarı yok.',
      'actualizador.firma_invalida':
        'Yeni sürümün imzası doğrulanamadı (eksik, eşleşmiyor veya başka bir anahtara ait): hiçbir şey indirilmedi veya yüklenmedi.',
      'actualizador.url_no_permitida':
        'Yeni sürüm GitHub dışındaki bir indirmeye işaret ediyor: reddedildi ve hiçbir şey yüklenmedi.',
      'doctor.copia_aislada_antigua':
        'WolfCore Dev verilerinin yalıtılmış bir kopyası var (MSIX paketi içinde çalıştığı bir seferden kalma): gerçek klasör değildir ve eski veriler içerebilir. İnceleyin ve gerekmiyorsa elle silin.',
      'asistentes.cli_inactiva':
        '{asistente} bağlamak için wolf komutu gerekir: Ayarlar’dan PATH’e ekleyin ve yeniden deneyin.',
      'cli.mcp_apagado':
        'WolfCore Dev MCP sunucusu kapalı. Ayarlar › MCP sunucusu bölümünden açın ve yeniden deneyin.',
      'actualizador.sin_actualizacion':
        'Bu eylem için hazır bir güncelleme yok. Lütfen güncellemeleri yeniden denetleyin.',
      'actualizador.version_invalida': 'Belirtilen sürüm geçerli değil.',
      'actualizador.integridad':
        'İndirilen dosya yayımlanan sağlama toplamıyla (sha512) eşleşmiyor: atıldı ve hiçbir şey yüklenmedi.',
      'actualizador.sin_red':
        "Güncellemeyi aramak veya indirmek için GitHub'a bağlanılamadı. Lütfen bağlantınızı denetleyin.",
      'actualizador.respaldo':
        'Güncellemeden önceki yedek alınamadı, bu yüzden hiçbir şey yüklenmedi. Lütfen yer açıp yeniden deneyin.',
      'actualizador.fallo': 'Güncelleme tamamlanamadı. Lütfen daha sonra yeniden deneyin.',
      'doctor.entorno_virtualizado':
        'WolfCore Dev yalıtılmış bir kopyanın (MSIX paketi) içinde çalışıyor; örneğin başka bir uygulamanın terminalinden başlatılmış: verileri gerçek klasöre değil, yalıtılmış bir kopyaya kaydedilir. Lütfen uygulamayı kapatın ve Başlat menüsünden açın.',
      'php.parche_rama_en_cambio':
        'PHP {rama} şu anda başka bir sürüme geçiriliyor. Bitmesini bekleyin ve yeniden deneyin.',
      'php.parche_procesos_ilegibles':
        'Çalışan PHP işlemi olup olmadığı denetlenemedi; hiçbir şey değiştirilmedi.',
      'php.parche_espacio_ilegible': 'Diskteki boş alan denetlenemedi; güncelleme hazırlanmadı.',
      'php.parche_destino_invalido': 'PHP güncelleme klasörü geçerli değil; hiçbir şey kurulmadı.',
      'php.parche_sin_novedad': 'PHP {rama} zaten mevcut en son yamada.',
      'php.parche_no_arranca':
        'PHP {rama} için yeni yama php.ini dosyanızla başlamıyor; atıldı ve her şey eskisi gibi kalıyor.',
      'php.parche_sin_espacio':
        'PHP güncellemesini hazırlamak için yeterli boş alan yok: ≈{necesarios} MB gerekiyor, {libres} MB kaldı.',
      'php.parche_sin_confirmar': 'PHP değişikliği onaylanmadı; hiçbir şeye dokunulmadı.',
      'php.parche_no_preparado': 'PHP {rama} için henüz hazırlanmış bir yama yok. Önce hazırlayın.',
      'php.parche_sin_anterior': 'PHP {rama} için geri dönülecek kayıtlı bir önceki sürüm yok.',
      'php.parche_en_uso':
        'PHP {rama} süreçleri hâlâ çalışıyor (örneğin bir projeden). Bunları kapatıp yeniden deneyin; hiçbir şey değiştirilmedi.',
      'php.parche_revertido':
        'PHP {rama} değişikliği tamamlanamadı; her şey geri alındı ve önceki sürüm çalışmaya devam ediyor.',
      'php.parche_no_revertido':
        'PHP {rama} değişikliği ne tamamlanabildi ne de tamamen geri alınabildi. Hizmetler’i ve PHP günlüklerini kontrol edin.',
      'bd.vector_sin_bases': 'En az bir veritabanı seçin.',
      'bd.vector_demasiadas': 'Tek işlemde çok fazla veritabanı var.',
      'bd.vector_ocupado': 'Başka bir pgvector işlemi zaten sürüyor. Bitmesini bekleyin.',
      'bd.vector_confirmacion': 'Devam etmek için işlemi onaylayın.',
      'bd.vector_no_instalado':
        'pgvector yüklü değil: Veritabanları bölümündeki "pgvector\'ü yükle" seçeneğini kullanın.',
      'asistentes.no_existe': 'Bu asistan desteklenmiyor.',
      'asistentes.no_instalado': '{asistente} yüklü değil.',
      'asistentes.no_compatible': '{asistente} henüz bağlanamıyor.',
      'asistentes.enlace_rechazado':
        '{archivo} bir bağlantı (sembolik veya birleşim noktası): değiştirilmedi.',
      'asistentes.vista_desfasada':
        'Dosya önizlemeden sonra değişti. Lütfen önizlemeyi yeniden inceleyin.',
      'asistentes.sin_carpeta': '{asistente} yapılandırma klasörü yok.',
      'asistentes.entrada_no_editable':
        '{archivo} içindeki wolfcore girdisi güvenle düzenlenemeyen bir biçime sahip; lütfen elle düzenleyiniz.',
      'discos.sin_lectura': 'Disk sağlığı okunamadı. Lütfen yeniden deneyin.',
      'discos.sin_eventos': 'Disk olayları okunamadı.',
      'discos.admin_cancelado': 'Yönetici izni iptal edildi: hiçbir şey okunmadı.',
      'discos.admin_tiempo': 'Yönetici izni zamanında yanıtlanmadı: hiçbir şey okunmadı.',
      'discos.admin_fallo': 'Disk sağlığı yönetici izinleriyle okunamadı.',
      'doctor.disco_atencion': '{modelo} diski dikkat gerektiriyor.',
      'doctor.disco_critico': '{modelo} diski kritik durumda: lütfen en kısa sürede yedek alın.',
      'servicios.no_encendio':
        '{nombre} başlatılamadı. Hizmetler bölümünü ve günlüklerini kontrol edin.',
      'tuneles.binario_alterado':
        'Yüklü {nombre} dosyası, kurulum sırasında doğrulanan dosyayla aynı olmadığından kullanılmayacak. Hizmetler bölümünden yeniden yükleyin.',
      'tuneles.sitio_no_confiable': p12Tr.codigos['tuneles.sitio_no_confiable'],
      'clientehttp.peticion_invalida': 'İstekte geçersiz veri: {campo}.',
      'clientehttp.variable_sin_definir': '“{nombre}” değişkeni etkin ortamda tanımlı değil.',
      'clientehttp.secreto_faltante':
        'Saklanan bir gizli değer eksik: yeniden yazın ve isteği veya ortamı kaydedin.',
      'clientehttp.secreto_no_guardado':
        "Bir gizli değer saklanamadı: satır sonu içeremez, 16 KB'ı aşamaz ve sistem şifrelemesi kullanılabilir olmalıdır.",
      'clientehttp.url_invalida': 'URL geçerli değil.',
      'clientehttp.url_con_credenciales':
        'URL kullanıcı adı veya parola içeremez: kimlik doğrulama sekmesini kullanın.',
      'clientehttp.protocolo': "Yalnızca http:// ve https:// URL'leri kabul edilir.",
      'clientehttp.cabecera_invalida': '“{nombre}” başlığı geçerli değil.',
      'clientehttp.cuerpo_grande': "İstek gövdesi 1 MB'tan büyük.",
      'clientehttp.plazo': 'İstek {segundos} sn zaman aşımını aştı.',
      'clientehttp.cancelado': 'İstek iptal edildi.',
      'clientehttp.sin_conexion':
        'Bağlanılamadı ({motivo}). Adresi, bağlantı noktasını ve sunucunun çalıştığını kontrol edin.',
      'clientehttp.certificado': 'Sunucu sertifikası doğrulanamadı ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Art arda {max} yönlendirmeden fazlası.',
      'clientehttp.curl_invalido': 'Metin geçerli bir curl komutu değil.',
      'clientehttp.curl_grande': 'curl metni çok büyük (en fazla 64 KB).',
      'clientehttp.no_existe': 'Öğe artık mevcut değil.',
      'clientehttp.limite': 'Saklanabilecek öğe sınırına ulaşıldı.',
      'ejemplohttp.no_arranca': 'Örnek sunucu başlatılamadı.',
      'laboratoriogit.sin_git': 'Bu bilgisayarda Git yüklü değil.',
      'laboratoriogit.orden_invalida': 'Bu komut laboratuvar listesinde yok.',
      'laboratoriogit.nombre_invalido':
        'Ad yalnızca harf, rakam, tire ve alt çizgi içerebilir (en fazla 30 karakter).',
      'laboratoriogit.mensaje_invalido':
        'İleti tek satır olmalı, en fazla 200 karakter içermeli ve “-” ile başlamamalıdır.',
      'laboratoriogit.archivo_invalido': 'Bu dosya alıştırma dosyalarından biri değil.',
      'laboratoriogit.contenido_invalido': 'İçerik en fazla 2000 karakterlik bir metin olmalıdır.',
      'laboratoriogit.ruta_insegura':
        'Laboratuvar klasörü beklenen klasör değil, bu yüzden dokunulmadı.',
      'laboratoriogit.fallo_sistema':
        'Sistem, laboratuvar klasörünün hazırlanmasına veya kullanılmasına izin vermedi. «Laboratuvarı sıfırla» seçeneğini deneyin.',
      'buscar.ruta_vetada': 'Bu klasör WolfCore Dev verilerini içeriyor: aranmaz.',
      'buscar.resultado_caducado': 'Bu sonuç artık kullanılamıyor: yeniden arayın.',
      'buscar.resultado_invalido': 'Bu sonuç açılamıyor.',
      'diff.raiz_invalida': 'Var olan ve bağlantı olmayan iki klasör seçin.',
      'diff.ruta_vetada': 'Bu klasör WolfCore Dev verilerini içeriyor: karşılaştırılmaz.',
      'diff.cancelado': 'Karşılaştırma iptal edildi.',
      'diff.plazo': "Karşılaştırma {segundos} sn'den uzun sürdü ve iptal edildi.",
      'diff.memoria':
        'Karşılaştırma çok fazla bellek gerektiriyor ({maximo} üzeri) ve iptal edildi.',
      'diff.ocupado': 'Bir karşılaştırma zaten çalışıyor: iptal edin veya bekleyin.',
      'diff.caducado': 'Bu karşılaştırma artık kullanılamıyor: yeniden karşılaştırın.',
      'diff.archivo_invalido': 'Bu dosya artık karşılaştırılamıyor: değişti veya kayboldu.',
      'diff.fallo': 'Karşılaştırma başarısız oldu.',
      'red.sin_confirmar': 'Devam etmeden önce eylemi iletişim kutusunda onaylayın.',
      'red.rango_no_permitido':
        'Yalnızca en fazla 254 cihazlık özel ağlar (10.x, 172.16 ile 172.31 arası ve 192.168.x) taranır.',
      'red.sin_adaptador': 'Taranacak etkin bir ağ yok.',
      'red.red_publica': 'Genel ağlarda diğer cihazlar taranmaz.',
      'red.perfil_desconocido':
        'Ağın özel mi genel mi olduğu denetlenemedi, bu nedenle diğer cihazlar taranmaz.',
      'red.ocupado': 'Ağım’ın başka bir işlemi zaten sürüyor: bitmesini bekleyin.',
      'red.equipo_no_valido': 'Yalnızca yerel ağın özel IPv4 adresleri kabul edilir.',
      'red.equipo_desconocido': 'Bu cihaz listede yok: ağı yeniden okuyun.',
      'red.mac_invalida': 'MAC adresi geçersiz.',
      'red.alias_invalido': 'Bu cihaz adı geçerli değil.',
      'red.conocidos_llenos': 'Çok fazla kayıtlı cihaz var.',
      'red.recurso_no_valido': 'Bu kaynak, cihazın listesinde yok.',
      'red.carpeta_no_valida': 'Bu paylaşılan klasör buradan kaldırılamaz.',
      'red.lectura_fallo': 'Bu bilgisayarın ağı okunamadı.',
      'red.quitar_fallo': 'Klasörün paylaşımı durdurulamadı.',
      'red.velocidad_fallo': 'Hız ölçülemedi: bağlantıyı denetleyin.',
      'red.ip_publica_fallo': 'Genel IP sorgulanamadı: bağlantıyı denetleyin.',
      'compartir.confirmacion_requerida':
        'İnternette paylaşım WolfCore Dev penceresinde onaylanmalıdır.',
      'compartir.topes_invalidos':
        'Sınırlar geçersiz: dosya başına sınır 1–4096 MB, toplam 1–16384 MB ve dosya başına sınır toplamdan büyük olamaz.',
      'compartir.ftp_sin_red':
        'Bu bilgisayar bir yerel ağa bağlı değil: FTP ile paylaşılacak kimse yok.',
      'compartir.ftp_sin_puerto':
        'Paylaşım FTP’si için boş bağlantı noktası yok (2122–2141): bunları kullanan programı kapatın.',
      'contenedores.sin_maquina': 'Podman’ın makinesi yok: önce Kapsayıcılar bölümünde oluşturun.',
      'contenedores.maquina_existe': 'Podman’ın zaten bir makinesi var: başka biri oluşturulmaz.',
      'contenedores.maquina_ocupada': 'Podman makinesiyle ilgili bir işlem zaten sürüyor.',
      'contenedores.maquina_fallo':
        'Podman makineyle ilgili işlemi tamamlayamadı (kod {codigo}). Gösterilen Podman iletilerini inceleyin.',
      'contenedores.maquina_plazo': 'Podman makinesiyle ilgili işlem çok uzun sürdü ve durduruldu.',
      'contenedores.maquina_cancelada': 'Podman makinesi işlemi iptal edildi.',
      'compartir.ftp_subir_archivo':
        'Yüklemeye izin vermek için bir klasör paylaşın (dosya değil).',
      'compartir.destino_sitio':
        'Bir sitenin veya projenin klasörü (ya da içindeki herhangi bir şey) dosya almak için kullanılamaz: başka birini seçin.',
      'ia.ollama_ajeno':
        'Model indirmek veya silmek için WolfCore Dev’in Ollama’sını başlatın: bu Ollama’yı başka bir program yönetiyor.',
      'compartir.ocupado': 'Zaten bir şey paylaşılıyor: önce paylaşımı durdurun.',
      'compartir.ruta_invalida': 'Var olan bir klasör veya dosya seçin.',
      'compartir.duracion_invalida': '15 dakika, 1 saat, 24 saat veya 7 gün seçin.',
      'compartir.proveedor_invalido': 'Bu tünel desteklenmiyor: Cloudflare veya ngrok kullanın.',
      'compartir.raiz_unidad': 'Sürücünün kök dizini paylaşılmaz. İçindeki bir klasörü seçin.',
      'compartir.carpeta_usuario':
        'Kişisel klasörün tamamı (veya onu içeren bir klasör) paylaşılmaz. Bir alt klasör seçin.',
      'compartir.carpeta_datos': 'WolfCore Dev veri klasörü paylaşılmaz.',
      'compartir.sitio_datos_reales':
        'Gerçek veri içeren bir site (veya içindeki herhangi bir şey) paylaşılmaz.',
      'compartir.carpeta_secretos':
        'Bu klasör anahtarlar içeriyor (.ssh, .aws, .git…) ve paylaşılmaz.',
      'compartir.carpeta_sistema': 'Sistem klasörleri paylaşılmaz.',
      'compartir.archivo_sensible':
        'Bu dosya bir gizli bilgi veya gerçek veri içeriyor gibi görünüyor ve paylaşılmaz.',
      'compartir.carpeta_perfil':
        'Kullanıcının programlarının verileri (AppData, .claude, .config…) paylaşılmaz.',
      'compartir.archivo_grande':
        'Bu dosya denetlenemeyecek kadar büyük ve bir medya dosyası veya paket değil: paylaşılmaz.',
      'compartir.tunel_sin_url': 'Tünel adresini {segundos} sn içinde vermedi. Yeniden deneyin.',
      'compartir.tunel_cerrado': 'Tünel açılmayı bitirmeden kapandı.',
      'compartir.fallo': 'Paylaşılamadı.',
      'inspector.puerto_invalido':
        '{min} ile 65535 arasında bir bağlantı noktası seçin veya boş bir tane için boş bırakın.',
      'inspector.puerto_ocupado':
        '{puerto} bağlantı noktası zaten kullanımda. Başka birini seçin veya boş bırakın.',
      'inspector.inactivo': 'Denetleyici dinlemiyor. Önce “Başlat”a basın.',
      'inspector.peticion_no_existe':
        'Bu istek artık yok: temizlendi veya bellek sınırı nedeniyle çıkarıldı.',
      'inspector.respuesta_invalida':
        'Yanıt geçerli değil ({campo}). Kodu (200-599), başlıkları ve gövdeyi (en fazla 64 KB) kontrol edin.',
      'inspector.metodo_no_reenviable': '{metodo} yöntemi yeniden gönderilemez.',
      'inspector.cuerpo_no_reenviable':
        'Gövde kesilmiş veya ikili: olduğu gibi yeniden gönderilemez.',
      'inspector.confirmacion_requerida':
        'Denetleyiciyi internete açmak pencerede onaylanmalıdır. Hiçbir şey açılmadı.',
      'inspector.secreto_invalido': 'Webhook gizli anahtarını yapıştırın (1 ile 1024 karakter).',
      'inspector.fallo': 'Denetleyici işlemi tamamlanamadı.',
      'disco.raiz_invalida': 'Var olan ve okunabilen bir klasör veya sürücü seçin.',
      'disco.cancelado': 'Çözümleme iptal edildi.',
      'info.ruta_invalida': 'Yol geçerli değil: mutlak ve yerel olmalıdır.',
      'info.no_existe': 'Dosya veya klasör yok.',
      'info.sin_ruta':
        'Bu öğe diskteki bir dosya değil (örneğin bir ek ya da zip içindeki bir şey): lütfen önce bir klasöre kaydedin.',
      'info.enlace': 'Bu bir bağlantıdır: lütfen bunun yerine hedef dosyayı veya klasörü seçin.',
      'info.hash_grande': 'Dosya {maximo} MB’ı aşıyor: karmalar hesaplanmaz.',
      'disco.plazo': "Çözümleme {minutos} dk'dan uzun sürdü ve iptal edildi.",
      'disco.memoria': 'Çözümleme çok fazla bellek gerektiriyor ({maximo} üzeri).',
      'disco.ocupado': 'Bir çözümleme zaten çalışıyor: iptal edin veya bekleyin.',
      'disco.caducado': 'Bu çözümleme artık kullanılamıyor: yeniden çözümleyin.',
      'disco.entrada_invalida': 'Bu klasör artık yok veya değişti: yeniden çözümleyin.',
      'disco.fallo': 'Çözümleme başarısız oldu.',
      'reverb.no_laravel': 'Reverb yalnızca Laravel projelerinde kullanılabilir.',
      'reverb.no_confiado': p12Tr.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'laravel/reverb paketi eksik: composer require laravel/reverb ile yükleyin.',
      'reverb.sin_confirmar': "Reverb'i açmak istediğinizi onaylayın.",
      'reverb.sin_activar': "Önce projede Reverb'i açın.",
      'env.meilisearch_no_disponible': 'Meilisearch yüklü değil: Hizmetler bölümünden yükleyin.',
      'env.redis_no_disponible': 'Redis yüklü değil: Hizmetler bölümünden yükleyin.',
      'bd.lentas_confirmar':
        'Yavaş sorgu günlüğünü değiştirmek tüm sunucuyu etkiler: onaylanması gerekir. Hiçbir şey değiştirilmedi.',
      'bd.lentas_umbral_invalido': 'Süre 0,1 ile 60 saniye arasında olmalıdır.',
      'bd.lentas_motor_no_soportado':
        'Yavaş sorgular yalnızca WolfCore Dev tarafından yönetilen MySQL, MariaDB ve PostgreSQL üzerinde değiştirilebilir.',
      'bd.lentas_literal_no_permitido':
        'SQL değerleriyle birlikte gösterilmez: veritabanı gerçek veri içeriyor veya sorgu bilinen bir veritabanına atfedilemiyor.',
      'bd.lentas_entrada_no_existe': 'Bu sorgu artık günlükte yok. Yeniden okuyun.',
      'bd.lentas_fallo':
        'Yavaş sorgu günlüğü okunamadı veya değiştirilemedi. Sunucunun çalıştığını kontrol edin.',
      'bd.registro_confirmar':
        'Sorgu günlüğü tüm sunucuyu etkiler: onaylanması gerekir. Hiçbir şey değiştirilmedi.',
      'bd.registro_motor_no_soportado': 'Sorgu günlüğü MySQL, MariaDB ve PostgreSQL içindir.',
      'bd.registro_no_gestionada':
        'Yalnızca WolfCore Dev tarafından yönetilen bir sunucuda kullanılabilir: harici bir sunucuda başka bir programın ayarlarını değiştirirdi.',
      'bd.registro_minutos_invalidos':
        'Otomatik kapanma {min} ile {max} dakika arasında olmalıdır.',
      'bd.registro_fallo':
        'Sorgu günlüğü okunamadı veya değiştirilemedi. Sunucunun çalıştığını kontrol edin.',
      'bd.explorador_motor_no_soportado': 'Veri gezgini MySQL, MariaDB ve PostgreSQL içindir.',
      'bd.explorador_base_no_existe': 'Veritabanı o sunucuda yok.',
      'bd.explorador_tabla_no_valida': 'İncelemek için bir tablo seçin.',
      'bd.explorador_tabla_no_existe': 'Tablo o veritabanında yok.',
      'bd.explorador_filtro_no_valido': 'Filtre veya sıralama geçerli değil.',
      'bd.explorador_sql_vacio': 'Bir sorgu yazın.',
      'bd.explorador_una_sentencia': 'Her yazma işleminde tek bir ifade çalıştırın.',
      'bd.explorador_solo_lectura':
        'Okuma modunda yalnızca sorgulara izin verilir (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE veya VALUES). Verileri değiştirmek için yazma modunu kullanın.',
      'bd.lector_no_disponible': 'Okuma modu açılamıyor: salt okunur kullanıcı kullanılamıyor.',
      'bd.pgadmin_no_disponible': 'pgAdmin buradan açılamıyor.',
      'bd.pgadmin_no_reparado': 'pgAdmin onarılamadı. Açıksa kapatıp yeniden deneyin.',
      'bd.pgadmin_clave_perdida':
        'pgAdmin parolası kayboldu. Yeniden başlamak için «pgAdmin’i sıfırla» kullanın.',
      'bd.pgadmin_restablecer_innecesario': 'pgAdmin yalnızca parola kaybolduğunda sıfırlanabilir.',
      'herramienta.dbeaver_no_disponible': 'DBeaver buradan açılamıyor.',
      'bd.esquema_base_no_existe': 'Veritabanı o sunucuda mevcut değil.',
      'bd.esquema_motor_no_soportado': 'Şema görüntüleyici MySQL, MariaDB ve PostgreSQL içindir.',
      'bd.esquema_lectura_fallo':
        'Veritabanı şeması okunamadı. Sunucunun çalıştığını kontrol edin.',
      'captura.atajo_invalido':
        'Bu kısayol geçerli değil: Ctrl, Alt, Shift veya Super ile bir harf, rakam veya F tuşu kullanın.',
      'captura.atajo_no_permitido':
        "Bu kısayola izin verilmiyor: Ctrl veya Super ile başka bir değiştirici tuş kullanın (Shift olmadan Ctrl+Alt aslında AltGr'dir ve @ yazmayı bozar) ve Ctrl+C veya Alt+F4 gibi yaygın kısayollardan kaçının.",
      'captura.atajo_ocupado': '{atajo} kısayolu başka bir program tarafından zaten kullanılıyor.',
      'captura.no_disponible': 'Ekran yakalama bu bilgisayarda kullanılamıyor.',
      'captura.permiso_denegado': 'Ekran kaydı izni eksik.',
      'captura.sin_imagen': 'Yakalanacak bir görüntü yok.',
      'captura.imagen_invalida': 'Yakalanan görüntü geçerli değil.',
      'disco.sin_confirmar': 'Devam etmeden önce temizliği iletişim kutusunda onaylayın.',
      'disco.categoria_invalida': 'Bu temizlik kategorisi mevcut değil.',
      'disco.ruta_vetada':
        'Kategori korumalı bir yola dokunuyor (veriler, yedekler, projeler veya FlyEnv); hiçbir şey temizlenmedi.',
      'disco.sin_analisis':
        'Temizlemeden önce yeniden çözümleyin: çözümlemenin süresi dolmuş veya yok.',
      'disco.ocupada': 'Bir çözümleme veya temizlik zaten çalışıyor.',
      'disco.sin_registro': 'Temizlik günlüğü oluşturulamadı; hiçbir şey silinmedi.',
      'apps.sin_confirmar': 'Devam etmeden önce iletişim kutusunda kaldırmayı onaylayın.',
      'apps.id_invalido': 'Bu uygulama, kaldırılabilecek uygulamalar listesinde yok.',
      'dns.sin_confirmar': 'Devam etmeden önce DNS değişikliğini pencerede onaylayın.',
      'dns.id_invalido': 'Bu ağ bağlantısı geçerli değil.',
      'dns.proveedor_invalido': 'Bu DNS sağlayıcısı kullanılamıyor.',
      'editor.sin_confirmar': 'Devam etmeden önce kaydetmeyi onaylayın.',
      'editor.confirmacion_reforzada':
        'Bu dosya gizli bilgiler içeriyor veya gerçek veri içeren bir siteye ait gibi görünüyor: kaydetmek için ek denetimle onaylayın.',
      'editor.ruta_invalida': 'Dosya yolu geçerli değil.',
      'editor.no_existe': 'Dosya mevcut değil.',
      'editor.no_regular': 'Yalnızca normal dosyalar düzenlenebilir.',
      'editor.ruta_vetada':
        'Bu dosya WolfCore Dev veri klasörünün içinde: düzenleyiciden açılamaz veya kaydedilemez.',
      'editor.archivo_env':
        '.env dosyaları düzenleyiciden değil, projenin değişkenlerinden yönetilir.',
      'editor.demasiado_grande': 'Dosya düzenleyici için çok büyük (en fazla {maximo}).',
      'editor.binario': 'Dosya metin değil (ikili): burada düzenlenemez.',
      'editor.codificacion': 'Dosya UTF-8 değil: düzenleyici zarar vermemek için onu açmaz.',
      'editor.no_abierto':
        'Bu dosya düzenleyicide açılmamıştı (veya sürümü değişti): yeniden açın.',
      'editor.eol_mixto':
        'Dosyada karışık satır sonları var: kaydetmek için bunların normalleştirilmesini onaylayın.',
      'editor.contenido_invalido': 'İçerik geçerli bir metin değil.',
      'editor.huella_invalida': 'Açık dosyanın parmak izi eksik: yeniden açın.',
      'editor.archivo_cambiado':
        'Dosya açıldığından beri düzenleyicinin dışında değişti. Yeniden yükleyin veya üzerine yazmayı onaylayın.',
      'editor.copia_fallo': 'Yedek kopya oluşturulamadı ({codigo}); hiçbir şey kaydedilmedi.',
      'editor.lectura_fallo': 'Dosya okunamadı ({codigo}).',
      'editor.escritura_fallo': 'Dosya kaydedilemedi ({codigo}). Asıl dosyaya dokunulmadı.',
      'doctor.reparacion_tiempo':
        'Yönetici izni zamanında yanıtlanmadı: hiçbir şey değiştirilmedi.',
      'memoria.sin_confirmar': 'Devam etmeden önce işlemi iletişim kutusunda onaylayın.',
      'memoria.modo_invalido': 'Böyle bir boşaltma düzeyi yok.',
      'memoria.no_disponible': 'Belleği boşaltma burada kullanılamıyor veya sistemi okuyamadı.',
      'conversor.ocupado':
        'Bir dönüştürme zaten çalışıyor ve bir diğeri bekliyor: bitmesini bekleyin.',
      'doctor.firewall_reglas_acotadas':
        'WolfCore Dev programları için yerel ağla sınırlı {cantidad} kural var (yalnızca özel profil, yerel alt ağ ve belirli bağlantı noktaları); uygulamanın bir siteyi paylaşmak için kendisinin önerdiği kurallarla aynı. Yalnızca gösterilirler: buradan kaldırılmazlar.',
      'doctor.firewall_almacen_inseguro':
        'Kuralların korumalı kopyasına güvenilemez (izinler veya içerik gösterilenden farklı): hiçbir kural oluşturulmadı veya değiştirilmedi.',
      'doctor.firewall_quitadas':
        'WolfCore Dev daha önce {cantidad} güvenlik duvarı kuralını kaldırdı ve bir kopyasını sakladı: gerekirse yeniden oluşturabilirsiniz.',
      'doctor.firewall_parcial':
        "Bazı kurallar kaldırıldı, bazıları kaldırılmadı: liste gösterildikten sonra değişmiş, WolfCore Dev'e ait olmamış veya Windows kaldırılmalarına izin vermemiş olabilir. Listeyi kontrol edin.",
      'doctor.firewall_sin_cambios':
        'Hiçbir kural değiştirilmedi: artık gösterilenle eşleşmiyorlar veya değiştirilemediler.',
      'doctor.firewall_registro_fallido':
        'Kuralların kopyası HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos korumalı kayıt defteri anahtarına kaydedilemedi: hiçbir şey değiştirilmedi.',
      'catalogo.paquete_invalido':
        'İndirilen paket güvenli değil (klasör dışındaki yollar, bağlantılar veya aşırı boyut).',
      'catalogo.extraccion_fallo': 'İndirilen .7z paketi okunamadı veya çıkarılamadı.',
      'runtimes.falta_runtime':
        'Bu proje için {nombre} yüklü değil: Hizmetler bölümünden yükleyin.',
      'runtimes.falta_jdk':
        "Bu proje için hiçbir JDK yüklü değil: Java'yı Hizmetler bölümünden yükleyin.",
      'runtimes.instalacion_incompleta':
        '{nombre} kurulumu eksik: Hizmetler bölümünden yeniden yükleyin.',
      'procesos.escucha_publica':
        'İşlem {direccion}:{puerto} ({programa}) adresinde dinliyor ve ağa açık. Durduruldu: yalnızca 127.0.0.1 üzerinde dinleyebilir.',
      'procesos.escucha_publica_livereload':
        'İşlem {direccion}:{puerto} ({programa}) adresinde dinliyor ve ağa açık. Durduruldu: yalnızca 127.0.0.1 üzerinde dinleyebilir. Bu, Spring DevTools LiveReload: spring.devtools.livereload.enabled=false ile kapatın.',
      'procesos.escucha_publica_inspector':
        'İşlem {direccion}:{puerto} ({programa}) adresinde dinliyor ve ağa açık. Durduruldu: yalnızca 127.0.0.1 üzerinde dinleyebilir. Bu, Node denetçisi: --inspect=127.0.0.1 kullanın.',
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) => (n > 0 ? 'alan adı kayıtlı değil' : ''),
    },
    servicios: { irA: (nombre) => `${nombre} hizmetine git` },
    tuneles: { irA: (nombre) => `${nombre} projesine git` },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (işlem ${pid})`,
    sinParaEncenderTodo:
      'Bekleyen bir şey yok: Nginx, PHP ve projelerinizin veritabanları ya zaten açık ya da kurulu değil. Diğer hizmetleri kendi “Başlat” düğmeleriyle başlatın.',
    franjaExternos: {
      texto:
        "Henüz web sunucusunu veya PHP'yi yüklemediniz. Harici motorlar otomatik olarak algılandı.",
      accion: "Nginx ve PHP'yi yükle",
    },
    externos: {
      titulo: 'Bilgisayarınızda algılananlar',
      ayuda: 'Bunları başka bir program yönetir; WolfCore Dev yalnızca gösterir.',
    },
    borrarDatos: { que: { meilisearch: 'tüm Meilisearch dizinleri' } },
    ftp: {
      redLocalAyuda:
        'Kapalıyken yalnızca bu bilgisayar bağlanabilir (127.0.0.1). Her proje erişimini Projeler bölümünde etkinleştirir.',
      compartir: {
        enlace: 'Klasör veya dosya paylaş…',
        ayuda:
          'FTP bir tünel üzerinden paylaşılmaz: şifrelenmemiştir ve tünel yalnızca HTTP taşır. İnternette bir şey yayınlamak için “Klasör veya dosya paylaş” seçeneğini (HTTP, salt okunur) kullanın; FTP yerel ağda kalır.',
      },
    },
    datosConexion: 'Bağlantı bilgileri',
    avisoPanel:
      'Panel, içine yapıştırdığınız anahtarı bu tarayıcıda saklar. Gizli pencerede kullanın veya bitince site verilerini silin; paylaşılan bir tarayıcıda kullanmayın.',
    abrirPanel: 'Web panelini aç',
    grupos: {
      complementos: 'Eklentiler',
    },
    gruposAyuda: {
      complementos:
        'Hizmetlerinizle birlikte çalışan programlar: FTP ve veritabanı yönetim araçları.',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'pgvector, "vektörleri" (bir metnin veya görselin anlamını temsil eden sayı listeleri) saklamanıza ve aramanıza olanak tanır; yapay zekâ destekli aramalar için kullanışlıdır. PostgreSQL\'de her veritabanının kendi eklentileri olduğu için eklenti veritabanı veritabanı etkinleştirilir.',
      variasBoton: 'Birkaç veritabanında etkinleştir',
      variasTitulo: "pgvector'ü birkaç veritabanında etkinleştir",
      variasTexto:
        'Bu örnekteki veritabanlarından eklentinin oluşturulacağı olanları seçin. Eklentiye zaten sahip olanlar değişmez.',
      truncado: 'Yalnızca ilk 200 veritabanı gösteriliyor: Tek işleme sığandan fazlası var.',
      variasVacio: 'Bu örnekte henüz veritabanı yok.',
      seleccionarTodas: 'Tümünü seç',
      quitarSeleccion: 'Seçimi kaldır',
      yaLaTiene: 'Zaten etkin',
      datosReales: 'Gerçek veri',
      variasConfirmarTitulo: 'Etkinleştirmeyi onaylayın',
      variasConfirmarTexto: (n: number) =>
        `pgvector eklentisi seçilen veritabanlarında (${n}) oluşturulacak. Hiçbir veri silinmez veya değiştirilmez.`,
      variasActivar: (n: number) => `Seçilen veritabanlarında etkinleştir (${n})`,
      informeTitulo: 'Veritabanı başına sonuç',
      estados: {
        activada: 'Etkinleştirildi',
        yaEstaba: 'Zaten etkindi',
        error: 'Hata',
        quitada: 'Kaldırıldı',
        requiereAviso: 'Dokunulmadı: gerçek veri',
      },
      motivos: {
        dependencias: 'Eklentiyi kullanan nesneler var',
        sistema: 'Bir sistem veritabanıdır',
        nombreNoValido:
          'Adı WolfCore Dev için geçerli değil (yalnızca küçük harf, rakam ve alt çizgi)',
        sinPgvector: 'pgvector yüklü değil',
        noExiste: 'Veritabanı artık yok',
        permiso: 'İzin reddedildi',
        conexion: 'PostgreSQL bağlantısı kesildi',
        enUso: 'Veritabanı kullanımda',
        otro: 'PostgreSQL işlemi reddetti',
      },
      realesTexto: (n: number) =>
        `Seçilen veritabanlarından ${n} tanesi gerçek veri içeriyor ve onlara dokunulmadı. pgvector'ü bunlarda da etkinleştirmek istiyorsanız açıkça onaylayın. Eklenti veri silmez, ancak yakın tarihli bir yedek bulundurmanız önerilir.`,
      realesBoton: 'Gerçek verili veritabanlarında da etkinleştir',
      cerrar: 'Kapat',
      plantilla: {
        titulo: 'Yeni veritabanları',
        explicacion:
          "Eklentiyi PostgreSQL şablonu olan template1'de oluşturur: sonradan oluşturulan veritabanlarında bulunur; mevcutlar değişmez.",
        estadoSi: 'Etkin: yeni veritabanlarında pgvector olacak',
        noSePudo: 'Denetlenemedi',
        estadoNo: 'Etkin değil: yeni veritabanlarında pgvector olmayacak',
        activar: 'Yeni veritabanlarında da etkinleştir',
        quitar: 'Yeni veritabanlarından kaldır',
        confirmarActivarTitulo: "pgvector'ü yeni veritabanlarında etkinleştir",
        confirmarActivarTexto:
          "Eklenti template1'de oluşturulacak. Bundan sonra oluşturacağınız veritabanlarında bulunur; mevcutlar değişmez. İstediğiniz zaman kaldırabilirsiniz.",
        confirmarQuitarTitulo: "pgvector'ü yeni veritabanlarından kaldır",
        confirmarQuitarTexto:
          "Eklenti template1'den kaldırılacak. Yeni veritabanlarında artık bulunmaz; onu zaten kullananlar değişmez.",
        activadaOk: 'pgvector yeni veritabanlarında etkinleştirildi',
        quitadaOk: 'pgvector yeni veritabanlarından kaldırıldı',
        yaEstaba: 'Değişiklik yok: zaten böyleydi',
      },
      errorBases: 'Veritabanlarının durumu okunamadı',
    },
    dialogoConexion: {
      tituloServicio: 'Meilisearch bağlantısı',
      notaMeilisearch:
        'Bir projede kullanmak için: Değişkenler (.env) → Blok ekle → Meilisearch. Anahtarı gizlenmiş bir önizleme gösterilir ve onay gerekir. Anahtar yalnızca bu bilgisayara aittir.',
    },
  },
  instalar: {
    catalogoFijo: 'Çevrimdışı: WolfCore Dev ile gelen liste; yeni sürümler eksik olabilir.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Çevrimdışı: liste 1 saatten kısa süre önce kaydedildi; yeni sürümler eksik olabilir.'
        : `Çevrimdışı: liste ${h} saat önce kaydedildi; yeni sürümler eksik olabilir.`,
    ngrokCuenta: {
      titulo: 'ngrok hesabınızı bağlayın',
      intro: 'ngrok, tünel açabilmek için hesabınızın authtoken değerine ihtiyaç duyar.',
      paso1: 'ngrok panosunda oturum açın ve authtoken değerinizi kopyalayın.',
      abrirPanel: 'ngrok panosunu aç',
      paso2: 'Bu alana yapıştırın.',
      etiqueta: 'ngrok authtoken',
      marcador: 'Authtoken değerini buraya yapıştırın',
      paso3: 'Kaydedin: bu bilgisayarda şifrelenmiş olarak saklanır.',
      guardar: 'Authtoken değerini kaydet',
      borrar: 'Authtoken değerini sil',
      guardado: (f) => `Authtoken kaydedildi (${f} ile biter).`,
      sinGuardar: 'Henüz kaydedilmiş bir authtoken yok.',
      nota: 'WolfCore Dev bunu ngrok’a yalnızca tünel işleminin NGROK_AUTHTOKEN ortam değişkeni üzerinden ve veri klasörünüzün içindeki kendi yapılandırmasıyla birlikte iletir. Kullanıcınızın ngrok.yml dosyasına hiçbir zaman yazmaz ve komut satırını kullanmaz.',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: 'Hesabınızla herkese açık tüneller (ngrok)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Laravel Scout için arama (github.com/meilisearch)',
      },
    },
  },
  sitios: {
    tipos: {
      rails: 'Rails (yerel bağlantı noktası)',
      springboot: 'Spring Boot (yerel bağlantı noktası)',
      aspnet: 'ASP.NET Core (yerel bağlantı noktası)',
      go: 'Go (yerel bağlantı noktası)',
      rust: 'Rust (yerel bağlantı noktası)',
      bun: 'Bun (yerel bağlantı noktası)',
      deno: 'Deno (yerel bağlantı noktası)',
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
  tunel: {
    tokenCambiar: 'Değiştir',
    tokenGuardadoOk: 'Belirteç bu bilgisayara (şifreli) kaydedildi.',
    guardarSinToken: 'Belirteç eksik: kaydedebilmek için yapıştırın.',
    guardarSinCuenta: 'Kaydedebilmek için Cloudflare hesabınızı bağlayın.',
    sinAtar: 'Bağlanmadı',
    sinAtarAyuda:
      'Bu tünel WolfCore Dev kapanışına bağlanamadı: uygulama çökerse açık kalabilir. Uygulama bir sonraki açılışta tüneli kendiliğinden kapatır.',
    ngrokAyuda:
      'ngrok’u Hizmetler bölümünden kurun (doğrulanmış SHA-256 sağlama toplamıyla resmî indirme) ya da bu bilgisayarda zaten bulunanı kullanın. Authtoken da orada, «ngrok hesabınızı bağlayın» bölümünde kaydedilir. ngrok’un genel yapılandırmasına dokunulmaz.',
    sinConfianza: p12Tr.confianza.tunel,
  },
  tuneles: {
    compartido: {
      titulo: 'Şu anda paylaşılan klasör veya dosya',
      dejar: 'Paylaşımı durdur',
    },
    manuales: 'Elle tüneller: klasör ve FTP…',
    manualesAyuda: 'cloudflared ve ngrok ile adım adım kılavuz; FTP ve TCP uyarılarıyla.',
    dominiosAyuda: 'Tüm projelerinizin alan adları ve alt alan adlarına genel bakış.',
    irAProyectos: 'Projelere git',
    compartir: {
      enlace: 'Klasör veya dosya paylaş…',
      ayuda: 'Bir site gerektirmeden bir klasörü veya tek bir dosyayı (salt okunur) yayınlar.',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      "Bu projenin Reverb işleminde WolfCore Dev'in komutu yok (başka bir ana makine, program veya bağlantı noktası). Açmak onu yalnızca 127.0.0.1 üzerinde dinleyen standart işlemle değiştirir.",
    ayuda: 'Laravel WebSockets, yalnızca 127.0.0.1 üzerinde.',
    puerto: (p) => 'Bağlantı noktası {p}'.replace('{p}', String(p)),
    interruptor: (dominio) => "{d} için Reverb'i aç veya kapat".replace('{d}', dominio),
    activarTitulo: 'Reverb açılsın mı?',
    activarTexto: (dominio) =>
      "{d} içinde “php artisan reverb:start” çalışacak ve boş bir bağlantı noktasında yalnızca 127.0.0.1 üzerinde dinleyecek. Projenin kodu kendi PHP'si ile çalışır.".replace(
        '{d}',
        dominio,
      ),
    desactivarTitulo: 'Reverb kapatılsın mı?',
    desactivarTexto:
      'İşlem durdurulur ve projeden kaldırılır. .env içindeki REVERB_* değişkenlerine dokunulmaz.',
    activar: 'Aç',
    desactivar: 'Kapat',
    proponer: 'REVERB_* değişkenlerini öner',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Durduruldu',
      iniciando: 'Başlıyor',
      encendido: 'Çalışıyor',
      error: 'Başarısız',
    },
  },
  ftpSitio: {
    compartirNota:
      'FTP yalnızca yerel ağ içindir: parolayı ve dosyaları şifresiz gönderdiği için bir internet tüneli üzerinden paylaşılmaz.',
    compartirIr: 'Bir klasörü veya dosyayı geçici bir bağlantıyla paylaş',
  },
  ia: {
    plantillas: {
      abrirArchivo: 'Bir .json dosyası aç…',
      oPegar: 'Ya da dışa aktarılmış bir dosyanın metnini yapıştırın:',
      guardadoArchivo: (n: number) => `Şablonlar dosyaya kaydedildi (${n}), anahtarsız.`,
      vistaPrevia: (n: number) => `${n} sağlayıcı anahtarsız olarak eklenecek:`,
      yaExiste: 'Bu adda bir sağlayıcı zaten var: içe aktarmak için başka bir ad verin.',
      nuevoNombre: (nombre: string) => `"${nombre}" için yeni ad`,
      exportar: 'Şablonları dışa aktar',
      importar: 'Şablonları içe aktar',
      exportado: (n: number) => `Şablonlar kopyalandı (${n}), anahtarsız.`,
      titulo: 'Sağlayıcı şablonlarını içe aktar',
      pegar: 'Dışa aktardığınız metni buraya yapıştırın',
      revisar: 'İncele',
      sinClaves:
        'Şablonlarda anahtar bulunmaz: her sağlayıcı kendi anahtarını ister. Dosyada tuhaf bir şey (anahtar, güvensiz adres) varsa bütünüyle reddedilir.',
      importarN: (n: number) => `${n} içe aktar`,
      importado: (n: number) => `${n} içe aktarıldı (anahtarsız: her birine anahtarını ekleyin).`,
    },
    dialogo: {
      nombreObligatorio: 'Sağlayıcı için bir ad yazın.',
      urlInvalida:
        'Adres https:// ile başlamalı. Şifrelenmeden yalnızca http://127.0.0.1 (kendi bilgisayarınız) kullanılabilir; kullanıcı, boşluk veya parametre olmadan.',
      claveLarga:
        'Anahtar çok uzun (en fazla 512 karakter): yalnızca anahtarı yapıştırdığınızı denetleyin.',
      claveMalFormada: 'Anahtar boşluk, satır sonu veya aksanlı harf içeremez.',
      avanzado: 'Gelişmiş',
    },
    guia: {
      titulo: 'Hızlı rehber: bulutta yapay zekâ',
      queEs:
        'Bulut sağlayıcı, yapay zekâ modellerini kendi sunucularında çalıştıran bir şirkettir. Modeli bu bilgisayara kurmak yerine kendi hesabınızla internet üzerinden kullanırsınız.',
      apiKey:
        'API anahtarı, sağlayıcının size verdiği uzun bir paroladır. WolfCore Dev onu bu bilgisayarda şifreli saklar, yapılandırma dosyalarına asla yazmaz ve bir daha göstermez.',
      plantilla: 'Bu şablonu kullan',
      openrouter:
        'Farklı şirketlerin birçok modeli için tek hesap ve tek anahtar; bazıları ücretsiz. Birkaçını denemek için kullanışlı.',
      nvidia:
        'build.nvidia.com kataloğu, OpenAI uyumlu arayüzle (https://integrate.api.nvidia.com/v1). Anahtar o web sitesinden istenir.',
      omniroute:
        'Kendi bilgisayarınızda çalışan bir ağ geçidi (npm paketi “omniroute”, MIT lisansı); isteklerinizi tek bir yerel adresten birden çok sağlayıcıya dağıtır: http://127.0.0.1:20128/v1.',
      comprobando: 'OmniRoute denetleniyor…',
      instalado: 'Kurulu (sürüm {version}).',
      instaladoSinVersion: 'Kurulu.',
      noInstalado: 'Kurulu bulunamadı. WolfCore Dev bu komutla sizin yerinize kurabilir:',
      comprobar: 'Yeniden denetle',
      anadir: 'OmniRoute’u sağlayıcı olarak ekle',
      anadido: 'OmniRoute zaten sağlayıcı listenizde.',
      anadidoOk:
        'OmniRoute eklendi. Erişim anahtarı henüz yok: OmniRoute panelinde oluşturun ve sağlayıcıyı düzenlerken yapıştırın.',
      cuandoTitulo: 'Hangisi bana uygun?',
      cuandoOpcion: 'Seçenek',
      cuandoSi: 'Şu durumda size uygun:',
      cuandoLocalNombre: 'Yerel modeller',
      cuandoFilas: {
        gemini: 'kartsız ve ücretsiz olarak Google modelleriyle (AI Studio) başlamak istiyorsanız.',
        groq: 'gpt-oss-120b gibi açık modeller için ücretsiz bir plan istiyorsanız.',
        openrouter:
          'tek hesap ve tek anahtarla farklı şirketlerin birçok modelini denemek istiyorsanız; «:free» işaretli olanlar ücretsizdir.',
        mistral:
          'Mistral modellerini istiyor ve ödemeyi kabul ediyorsanız (API’sinin artık ücretsiz kullanımı yok).',
        cerebras:
          'gpt-oss-120b gibi büyük bir açık modeli 5 USD krediyle denemek istiyorsanız (ödeme yöntemi istenir).',
        huggingface:
          'zaten Hugging Face kullanıyor ve modellerini kullandıkça ödeyerek veya PRO hesabın aylık kredileriyle istiyorsanız.',
        cloudflare:
          'peşin ödeme yapmadan günlük ücretsiz bir kota (günde 10.000 nöron) istiyorsanız.',
        nvidia:
          'zaten bir NVIDIA hesabınız varsa veya modellerini istiyorsanız; test amaçlı erişim ücretsizdir.',
        omniroute:
          'birden fazla sağlayıcı veya ücretsiz kota kullanıyor ve hepsi için tek bir yerel adres istiyorsanız.',
        local:
          'hiçbir şeyin bilgisayarınızdan çıkmasını istemiyor veya internete ve kotalara bağlı kalmak istemiyorsanız: diğer sekmede Ollama veya LM Studio kullanın.',
      },
      omni: {
        paso1: '1. Yükleyin',
        paso2: '2. Başlatın',
        paso3: '3. Panelinde bir anahtar oluşturun',
        paso4: '4. Sağlayıcı olarak ekleyin',
        iniciar: 'OmniRoute’u başlat',
        iniciarAyuda:
          'WolfCore Dev onu arka planda yalnızca 127.0.0.1 üzerinde başlatır (diğer bilgisayarlardan görünmez) ve uygulama kapanınca durdurur.',
        arrancando: 'OmniRoute başlatılıyor… İlk seferde bir dakikaya kadar sürebilir.',
        detener: 'Durdur',
        gestionado: 'Çalışıyor: WolfCore Dev tarafından {host}:{puerto} üzerinde başlatıldı.',
        ajeno:
          '{host}:{puerto} üzerinde bir şey yanıt veriyor ve onu WolfCore Dev başlatmadı (buradan durdurulamaz). Sizin OmniRoute’unuzsa 3. adıma geçin.',
        terminal: 'Komutla bir terminal aç',
        comandoAyuda:
          'Ya da kendiniz bir terminalde başlatın (düğme onu zaten 127.0.0.1’e bağlar):',
        errorProceso: 'OmniRoute başlarken durdu. Günlüğünün son satırlarına bakın.',
        registro: 'OmniRoute günlüğü (son satırlar)',
        sinAtar: 'WolfCore Dev’in kapanmasına bağlanamadı: çıkmadan önce durdurun.',
        panel: 'OmniRoute panelini aç',
        panelAyuda:
          'Panelde “Endpoints” bölümüne gidin, bir API anahtarı oluşturup kopyalayın. İlk seferde bir erişim parolası oluşturmanızı ister.',
        clave: 'OmniRoute API anahtarı',
        claveAyuda:
          'Zorunlu: OmniRoute panelinde oluşturduğunuz anahtarı yapıştırın. Diğer anahtarlar gibi bu bilgisayarda şifreli saklanır ve bir daha gösterilmez.',
        anadirProbar: 'Ekle ve bağlantıyı test et',
        guardarProbar: 'Anahtarı kaydet ve test et',
        sigueSinResponder: 'Denetlendi: {host}:{puerto} üzerinde hâlâ yanıt yok.',
        responde: 'Denetlendi: {host}:{puerto} üzerinde bir şey yanıt veriyor.',
        claveAuto:
          'WolfCore Dev’in oluşturduğu anahtarı kullanmak için boş bırakın ya da panelde oluşturduğunuz başka bir anahtarı yapıştırın. Şifreli saklanır ve bir daha gösterilmez.',
        claveWolf:
          'WolfCore Dev bunu zorunlu anahtarla başlattı: kendi anahtarını oluşturdu, bu bilgisayarda şifreli saklıyor ve sağlayıcıya kendisi ekliyor. Panelde başka bir anahtar oluşturmanız gerekmez.',
        ajenoSinControl:
          'WolfCore’un denetimi dışında çalışıyor; anahtar istemiyorsa bilgisayarınızdaki herhangi bir program onu kullanabilir.',
      },
      documentacion: 'Belgeler',
    },
    pestanas: {
      etiqueta: 'Yapay zekâ bölümleri',
      agentes: 'Ajanlar',
      nube: 'Bulut',
      local: 'Yerel modeller',
    },
    nube: {
      agregarAyuda:
        'Bulut tabanlı bir yapay zekâ hizmetini kendi anahtarınızla kaydeder. Yukarıdaki kılavuzlar aynı formu önceden doldurulmuş olarak açar; onlarda olmayan bir hizmet için bu düğmeyi kullanın.',
    },
  },
  iaProyecto: {
    hostPrivado:
      'Temel URL, yerel ağınızdaki bir bilgisayara veya bağlantı-yerel bir adrese işaret ediyor: anahtarınız o bilgisayara gönderilir. Bilgisayarın size ait ve güvenilir olduğunu onaylayın.',
    pestanas: {
      uso: 'Kullanım',
      combos: 'Komboler',
      reglas: 'Kurallar',
    },
    reglas: {
      editarAyuda:
        'Burada dosyanın geri kalanını değiştirebilirsiniz. WolfCore Dev bloğu (işaretleri arasındaki) düzenlenemez: olduğu gibi kalır. Değişiklikler gösterilir ve yazmadan önce tarihli bir kopya kaydedilir.',
      estadoExiste: (kb: string) => `Var · ${kb}`,
      estadoNuevo: 'Yok: kaydedilirken oluşturulacak',
      guardarCambios: 'Değişiklikleri kaydet',
      editorEtiqueta: 'Dosya içeriği',
      titulo: 'Bir proje için YZ kuralları',
      proyecto: 'Proje',
      archivo: 'Dosya',
      vistaPrevia: 'Önizlemeyi göster',
      cambios: 'Değişiklikler',
      acciones: {
        borrar: 'Dosya silinecek: yalnızca WolfCore Dev kurallarını içeriyordu.',
        crear: 'Dosya blokla birlikte oluşturulacak.',
        agregar: 'Blok sonuna eklenecek.',
        reemplazar: 'Mevcut blok güncellenecek.',
        quitar: 'Blok kaldırılacak.',
        sin_cambios: 'Değiştirilecek bir şey yok.',
      },
      copia: 'Yazmadan önce geçerli dosyanın tarihli bir kopyası kaydedilir.',
      escribir: 'Projeye yaz',
      quitar: 'Projeden kaldır',
      confirmarEscribir: (archivo: string) => `Kurallar ${archivo} dosyasına yazılsın mı?`,
      confirmarQuitar: (archivo: string) =>
        `WolfCore Dev bloğu ${archivo} dosyasından kaldırılsın mı?`,
      hecho: (archivo: string) => `${archivo} güncellendi.`,
      hechoCopia: 'Önceki dosyanın bir kopyası kaydedildi.',
      sinProyectos: 'Henüz proje yok.',
    },
    combos: {
      salud: {
        sinDatos: 'Ölçülmedi',
        sano: 'İyi yanıt veriyor',
        lento: 'Yavaş',
        falla: 'Başarısız',
        medir: 'Ölç',
        ayuda:
          'Model listesiyle (sizden hiçbir şey göndermez) ve kombo testleriyle ölçülür; yalnızca bu oturumda geçerlidir.',
      },
      titulo: 'YZ komboları',
      intro:
        'Bir kombo; bir sağlayıcıyı, bir modeli ve bir aracıyı, ana sağlayıcı başarısız olursa devreye girecek yedek sağlayıcılarla birlikte gruplar. Bir projenin .env dosyasına tek seferde uygulanır. Anahtarlar komboda saklanmaz ve .env dosyasına yazılmaz: şifreli depoda kalır.',
      nuevo: 'Yeni kombo',
      vacio: 'Henüz kombo yok.',
      sinProveedores: 'Önce Bulut sekmesinde bir sağlayıcı ekleyin.',
      sinModelo: 'sağlayıcının modeli',
      sinAgente: 'aracı yok',
      proveedorBorrado: 'Sağlayıcı silindi',
      respaldosEtiqueta: 'Yedekler',
      editar: 'Düzenle',
      borrar: 'Sil',
      aplicar: 'Bir projeye uygula',
      probar: 'Zinciri sına',
      form: {
        estrategias: {
          prioridad: 'Öncelik',
          rapida: 'En hızlı',
          rotacion: 'Dönüşümlü',
        },
        estrategia: 'Strateji',
        estrategiaAyuda:
          'Öncelik: verilen sırayla. En hızlı: en çabuk yanıt verenle başlar (“Ölç” ve testlerle ölçülür). Dönüşümlü: her seferinde farklı biriyle başlar.',
        plazo: 'Her sağlayıcıyı bekleme süresi (saniye)',
        plazoAyuda:
          'Bir sağlayıcı takılır ve bu sürede yanıt vermezse sıradakine geçilir (3 ile 60 arası).',
        tituloNuevo: 'Yeni kombo',
        tituloEditar: 'Komboyu düzenle',
        nombre: 'Ad',
        proveedor: 'Sağlayıcı',
        modelo: 'Model',
        modeloAyuda: 'Boş: sağlayıcının modeli kullanılır.',
        agente: 'Aracı',
        respaldos: 'Yedek sağlayıcılar',
        respaldosAyuda:
          'Önceki kota, bakiye, zaman aşımı veya hata nedeniyle başarısız olursa sırayla denenirler. Sağlayıcı başına yalnızca bir deneme.',
      },
      borrarTitulo: (nombre: string) => `"${nombre}" kombosu silinsin mi?`,
      borrarTexto: 'Yalnızca kombo silinir; sağlayıcılar ve anahtarları değişmez.',
      aplicarDialogo: {
        quitaClave:
          '.env dosyasındaki mevcut YZ bloğunda "Projede kullan" ile yazılmış bir anahtar var. Komboyu uygulamak onu .env dosyasından kaldırır (tarihli kopyada kalır).',
        quitarClave: 'Anahtarı .env dosyasından kaldır',
        titulo: (nombre: string) => `"${nombre}" uygula`,
        proyecto: 'Proje',
        bloque: '.env dosyasına yazılacak blok',
        existeEnv: '.env zaten var: tarihli bir kopya kaydedilecek.',
        sinEnv: '.env oluşturulacak.',
        conflictos: (claves: string) =>
          `.env zaten ${claves} değişkenlerini başka bir değerle tanımlıyor.`,
        reemplazar: 'Bu değişkenleri değiştir',
        avisoClave: (proveedor: string) =>
          `Bu blok ${proveedor} anahtarını yazmaz. Projeniz buna ihtiyaç duyuyorsa Bulut sekmesindeki "Projede kullan" seçeneğini kullanın; onayınızı ister.`,
        escribir: '.env dosyasına yaz',
        hecho: '.env güncellendi.',
        hechoCopia: 'Önceki .env dosyasının bir kopyası kaydedildi.',
      },
      prueba: {
        titulo: 'Deneme iletisi',
        texto:
          'Sağlayıcı zinciri üzerinden çok kısa bir deneme iletisi gönderilecek ve hesabınızın jetonlarını harcar. Projenizden hiçbir şey gönderilmez.',
        enviar: 'Gönder',
        respondio: (nombre: string) => `${nombre} yanıt verdi.`,
        respondioRespaldo: (nombre: string) => `Bir yedek sağlayıcı yanıt verdi: ${nombre}.`,
        fallo: 'Hiçbir sağlayıcı yanıt vermedi.',
        intentos: {
          ok: 'yanıt verdi',
          limite: 'kota doldu',
          sin_saldo: 'bakiye bitti',
          plazo: 'zamanında yanıt vermedi',
          sin_red: 'bağlantı yok',
          error: 'sunucu hatası',
          sin_clave: 'kayıtlı anahtar yok',
          sin_modelo: 'model yok',
          tope: 'zaman sınırına ulaşıldı',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `${t} kaldı`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `Süre ${total}: bildirim ${manifiesto}, indirme ${descarga}, doğrulama ${verificacion}, kaydetme ${guardado}.`,
    },
    compat: {
      capacidades: {
        vision: 'Görü',
        herramientas: 'Araçlar',
        razonamiento: 'Akıl yürütme',
        codigo: 'Kod',
        embeddings: 'Gömme',
        contextoLargo: 'Uzun bağlam',
        aviso:
          'Yetenekler bilinen modeller tablosundan gelir; tabloda olmayan bir model hiçbirini göstermez.',
      },
      etiquetas: {
        recomendado: 'Önerilen',
        liviano: 'Hafif',
        equilibrado: 'Dengeli',
        pesado: 'Ağır',
        dificil: 'Bu bilgisayarda zor',
      },
      sugerenciaVram: 'Bilgisayarınız için: ≈{b}B’ye kadar modeller, ekran kartı belleğine sığar.',
      sugerenciaRam: 'Bilgisayarınız için: ≈{b}B’ye kadar modeller, RAM’de çalışır.',
      sugerenciaPequena: 'Bilgisayarınız için: yalnızca çok küçük modeller (1B’den az).',
      sugerenciaDesconocida: 'Bilgisayarınızın donanımı okunamadı, bu yüzden öneri yok.',
      aviso: 'Bu yalnızca bir yönlendirmedir: istediğiniz modeli indirebilirsiniz.',
      comprobando: 'Bilgisayarınız denetleniyor…',
      niveles: {
        recomendado: 'Önerilir',
        lento: 'Yavaş olabilir',
        'no-cabe': 'Sığmaz',
        desconocido: 'Veri yok',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Ekran kartı belleğine rahatça sığar (≈{necesario} gerekir, {disponible} var).',
        'justo-vram': 'Ekran kartına sığar ama zar zor (≈{necesario} gerekir, {disponible} var).',
        'solo-ram':
          'Ekran kartına sığmaz ve RAM’de çalışır (≈{necesario} gerekir, {disponible} kullanılabilir): daha yavaş.',
        'cabe-ram': 'RAM’e rahatça sığar (≈{necesario} gerekir, {disponible} kullanılabilir).',
        'ram-justo':
          'RAM’e sığar ama zar zor (≈{necesario} gerekir, {disponible} kullanılabilir): yavaş olabilir.',
        'cpu-limite':
          'RAM’e rahatça sığar (≈{necesario} gerekir, {disponible} kullanılabilir), ancak kullanılabilir bir ekran kartı olmadan işlemci yavaş hesaplar: yavaş olabilir.',
        'sin-memoria': '≈{necesario} bellek gerekir, bilgisayarınızda ≈{disponible} var.',
        'sin-disco': 'İndirmek için diskte yeterli boş alan yok ({disponible} kaldı).',
        'tamano-desconocido': 'Modelin boyutu sorgulanamadı (Ollama kayıt defterine bağlantı yok).',
        'equipo-desconocido': 'Bilgisayarınızın belleği okunamadı.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Eşleşen modeller',
      sinCoincidencias:
        'Eşleşen bilinen model yok: ollama.com/library adresindeki tam adı yazabilirsiniz.',
      confirmarTexto:
        'İndirmeyi istediğiniz zaman iptal edebilirsiniz; o ana kadar indirilenler atılır.',
      tamano: (t) => `İndirme boyutu: ${t}.`,
      tamanoDesconocido:
        "Boyut denetlenemedi (Ollama kayıt defterine bağlantı yok). Modeller genellikle 1 ile 40 GB'ın üzerinde yer kaplar.",
      libre: (l) => `Modeller diskindeki boş alan: ${l}.`,
      libreDesconocido: 'Boş disk alanı ölçülemedi.',
      sinEspacio: (t, l) =>
        `Yeterli alan yok: model ${t} kaplıyor ve yalnızca ${l} boş. Biraz yer açın veya daha küçük bir model seçin.`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'GitHub bağlantısı denetleniyor…',
    },
    asistente: { ruby: 'Ruby', maven: 'Maven', gradle: 'Gradle' },
    tarjeta: {
      abrirBaseAdminer: (base: string) => `«${base}» veritabanını Adminer'de aç`,
      opcionPgAdmin: "pgAdmin'de aç",
      verEnBases: 'Veritabanlarında görüntüle',
      conectarRedis: 'Redis’e bağlan',
      redisYaConectado: (url: string) => `.env zaten ${url} kullanıyor.`,
      redisDistintaTitulo: 'REDIS_URL zaten başka bir değere sahip',
      redisDistintaTexto: (url: string) =>
        `Kendi satırında ${url} ile değiştirilecek. Önce önizlemeyi göreceksiniz ve .env dosyasının bir kopyası kaydedilecek.`,
      redisDistintaConfirmar: 'Değişikliği gör',
    },
  },
  panel: {
    actividadDisco: {
      titulo: 'Disk',
      unidad: 'Sürücü',
      activo: 'Etkin',
      ayudaActivo: 'Etkin süre: sürücünün okuma veya yazma yaptığı zamanın oranı.',
      lectura: 'Okuma',
      escritura: 'Yazma',
      tipo: 'Tür',
      tipoAyuda:
        'Sürücü türü ve bağlantı şekli. Windows form faktörünü (M.2 veya 2,5") bildirmez; NVMe SSD neredeyse her zaman M.2’dir.',
      noDisponible: 'Disk etkinliği bu sistemde kullanılamıyor.',
      graficaActivo: (unidad: string, valor: string) =>
        `${unidad} diskinin son 5 dakikalık etkin süre grafiği; şu an ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `${unidad} diskinin son 5 dakikalık okuma ve yazma grafiği; okuma ${lectura}, yazma ${escritura}`,
    },
    insignias: { memoriaAlta: 'Yüksek bellek' },
    discos: {
      salud: 'Disk sağlığı',
      titulo: 'Disk alanı',
      leyendo: 'Diskler okunuyor…',
      sistema: 'Sistem',
      datos: 'WolfCore verileri',
      ambos: 'Sistem ve WolfCore verileri',
      libre: (unidad, libre, pct) => `${unidad} ${libre} boş (%${pct})`,
      poco: 'Boş alan az',
      casiLleno: 'Alan neredeyse bitti',
      liberar: 'Yer aç',
      versiones: 'Kullanılmayan sürümleri temizle',
      temporales: 'WolfCore geçici dosyalarını ve önbelleklerini temizle',
      ocupaMas: 'En çok yeri neyin kapladığını gör',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} zaten WolfCore Dev dışında açık (${programa}). Olduğu gibi kullanabilir ya da WolfCore Dev yönetsin diye kapatabilirsiniz.`,
      grupo: (n) => `Bulunan sorunlar (${n})`,
      verTodos: (n) => `${n} öğenin tümünü göster`,
      verMenos: 'Daha az göster',
      masAcciones: 'Diğer işlemler',
    },
    procesos: { resto: 'Diğer hizmetler' },
  },
  captura: {
    copiarTexto: 'Yakalamadaki metni kopyala (görüntüden metne, bu bilgisayarda)',
    textoCopiado: (n: number) => `Metin kopyalandı (${n} karakter)`,
    textoSinMotor: 'Görüntü okuma kullanılamıyor.',
    textoSinIdioma:
      'Yakalamadaki metni okumak için Araçlar › Görüntüden metne bölümünde bir dil kurun.',
    textoVacio: 'Yakalamada metin bulunamadı.',
    errorTexto: 'Yakalamadaki metin okunamadı.',
    grabacion: {
      errores: {
        permiso:
          'Sistem kayda izin vermedi. Ekran kaydı (veya mikrofon) iznini verin ve yeniden deneyin.',
        sin_fuente: 'Seçilen ekran veya pencere artık yok. Listeyi yenileyip başka birini seçin.',
        codec: 'Bu bilgisayar WebM videosu kodlayamıyor.',
        escritura: 'Kayıt diske yazılamadı. Boş alanı kontrol edin.',
        otro: 'Kayıt bir hata nedeniyle durdu. O ana kadar kaydedilenler mümkünse korundu.',
      },
      calidades: {
        baja: 'Düşük',
        media: 'Orta',
        alta: 'Yüksek',
      },
      ayuda:
        'Tam ekranı, bir pencereyi veya bir alanı WebM veya MP4 videosuna kaydedin. Her şey bu bilgisayarda olur: hiçbir hizmete bir şey yüklenmez. Siz onaylamadan hiçbir zaman kayıt yapılmaz.',
      noDisponible: 'Bu bilgisayar şu anda ekran kaydına izin vermiyor.',
      queGrabar: 'Ne kaydedilsin',
      pantalla: 'Tam ekran',
      ventana: 'Bir pencere',
      area: 'Bir alan',
      actualizarLista: 'Listeyi yenile',
      sinPantallas: 'Hiç ekran bulunamadı.',
      sinVentanas: 'Kaydedilecek açık pencere yok.',
      elegirArea: 'Alanı seç…',
      otraArea: 'Başka alan seç…',
      areaAyuda: 'Kaydedilecek dikdörtgeni belirlemek için ekranda sürükleyin.',
      areaElegida: (ancho, alto) => `Seçilen alan: ${ancho}×${alto} px`,
      opciones: 'Seçenekler',
      audioSistema: 'Sistem sesi',
      audioSoloWindows: 'Sistem sesi yalnızca Windows’ta kaydedilebilir.',
      microfono: 'Mikrofon',
      microfonoDispositivo: 'Mikrofon aygıtı',
      microfonoPredeterminado: 'Sistem varsayılanı',
      buscarMicrofonos: 'Mikrofonları bul',
      microfonoAyuda:
        'Arama, adları okumak için mikrofonu bir an kullanır; hiçbir şey kaydedilmez.',
      fps: 'Saniyedeki kare',
      calidad: 'Kalite',
      cuentaAtras: '3 saniyelik geri sayım',
      excluirWolf: 'WolfCore’u kayıttan gizle',
      excluirAyuda:
        'WolfCore pencereleri (ve yüzen gösterge) videoda görünmez. Siz onları görmeye devam edersiniz.',
      atajoDetener: 'Durdurma kısayolu',
      pulseAtajo: 'Tuşlara basın…',
      cambiar: 'Değiştir',
      atajoAyuda: 'Kısayol yalnızca kayıt sırasında kayıtlıdır; bitince serbest bırakılır.',
      topeDuracion: 'En uzun süre',
      minutos: 'dk',
      topeTamano: 'En büyük boyut',
      privacidad:
        'Seçilen ekranda görünen her şey kaydedilir; parolalar, iletiler ve bildirimler dahil. Başlamadan önce göstermek istemediklerinizi kapatın.',
      iniciar: 'Kaydı başlat…',
      formatoNota:
        'WebM olarak kaydedilir (Opus sesli VP9 veya VP8). MP4’e dönüştürmek için ffmpeg gerekir; o henüz WolfCore Dev kataloğunda yok, bu yüzden hiçbir şey dönüştürülmez veya indirilmez.',
      alternativaTitulo: 'Alternatif: sisteminizin kaydedicisi',
      confirmarTitulo: 'Kayda başlansın mı?',
      confirmarTexto:
        'Nelerin kaydedileceğini gözden geçirin. Yalnızca “Kaydı başlat”a basarsanız başlar.',
      si: 'Evet',
      no: 'Hayır',
      confirmarDetener: 'Nasıl durdurulur',
      confirmarDetenerValor: (atajo) => `Göstergedeki Durdur düğmesi veya ${atajo}`,
      confirmarLimite: 'Şuna ulaşınca kendiliğinden durur',
      confirmarLimiteValor: (minutos, mb) => `${minutos} dk veya ${mb} MB`,
      empezar: 'Kaydı başlat',
      cancelar: 'İptal',
      enCursoTitulo: 'Kayıt sürüyor',
      grabando: 'Kaydediliyor',
      enPausa: 'Duraklatıldı',
      guardando: 'Kaydediliyor…',
      preparando: 'Hazırlanıyor…',
      pausar: 'Duraklat',
      reanudar: 'Sürdür',
      detener: 'Durdur',
      cercaDuracion: 'Süre sınırına yaklaşıyor: kendiliğinden duracak.',
      cercaTamano: 'Boyut sınırına yaklaşıyor: kendiliğinden duracak.',
      atajoEnCurso: (atajo) => `Durdurma kısayolu: ${atajo}`,
      atajoOcupado: 'Kısayolu başka bir program kullanıyor; Durdur düğmesini kullanın.',
      terminadaTitulo: 'Kayıt tamamlandı',
      recuperadaTitulo: 'Önceki oturumdan kurtarılan kayıt',
      guardadaEn: 'Kaydedildi:',
      sinGuardar: 'Henüz kaydedilmedi: geçici bir klasörde.',
      verVista: 'Önizlemeyi aç',
      guardar: 'Farklı kaydet…',
      descartar: 'At',
      nueva: 'Yeni kayıt',
    },
    guiaArea: 'Kaydedilecek alanı seçmek için sürükleyin. Esc iptal eder.',
    guiaTexto: 'Metnini okumak istediğiniz alanı seçmek için sürükleyin. Esc iptal eder.',
    errorArea: 'Bu alan çok küçük. Başka bir alan seçin.',
    realce: {
      titulo: 'Metin vurgusu',
      ninguno: 'Yok',
      contorno: 'Kontur',
      sombra: 'Gölge',
    },
    barra: 'Çizim araçları',
    herramientas: {
      recuadro: 'Kutu',
      flecha: 'Ok',
      linea: 'Çizgi',
      resaltador: 'Vurgulayıcı',
      texto: 'Metin',
      pixelar: 'Pikselleştir',
      pixelarAyuda: "Pikselleştir (hassas veriler için güvenli değil: Gizle'yi kullanın)",
      ocultar: 'Gizle',
      ocultarAyuda: 'Düz dolguyla gizle (hassas veriler için önerilir)',
    },
    deshacer: 'Geri al',
    rehacer: 'Yinele',
    copiar: 'Kopyala',
    copiarAyuda:
      'Panoya kopyala. Windows panosu bunu geçmişinde tutabilir veya diğer cihazlarla eşitleyebilir.',
    guardar: 'Kaydet…',
    alConversor: 'Görüntü dönüştürücüye gönder',
    cerrar: 'İptal (Esc)',
    nuevaSeleccion: 'Yeni seçim',
    color: 'Renk',
    grosor: 'Kalınlık',
    formato: 'Biçim',
    cargando: 'Yakalama hazırlanıyor…',
    guiaRegion: 'Alanı seçmek için sürükleyin. Esc iptal eder.',
    guiaVentana: 'Yakalamak istediğiniz pencereyi seçin. Esc iptal eder.',
    sinVentanas: 'Yakalanabilecek pencere yok.',
    textoPlaceholder: "Yazın ve Enter'a basın",
    copiada: 'Panoya kopyalandı',
    guardada: (archivo) => `${archivo} konumuna kaydedildi`,
    errorCargar: 'Yakalama açılamadı.',
    errorCopiar: 'Görüntü kopyalanamadı.',
    errorGuardar: 'Görüntü kaydedilemedi.',
    errorConversor: 'Görüntü dönüştürücüye gönderilemedi.',
    errorVentana: 'Bu pencere yakalanamadı.',
    dimensiones: (ancho, alto) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `${segundos} sn sonra TÜM ekran yakalanacak; o anda görünen her şey (diğer programlar dahil) çıkacak.`,
      pestanas: 'Yakalama veya kayıt',
      pestanaCaptura: 'Yakalama',
      pestanaGrabacion: 'Kayıt',
      ayuda:
        'Her şey bu bilgisayarda gerçekleşir: yakalama hiçbir hizmete yüklenmez ve siz kaydedene kadar diske kaydedilmez. WolfCore Dev pencereleri görüntüde görünmesin diye bir an gizlenir.',
      region: 'Bölge',
      regionAyuda: 'Alanı seçmek için ekranda sürükleyin.',
      ventana: 'Pencere',
      ventanaAyuda: 'Açık pencerelerden birini seçin.',
      pantalla: 'Tam ekran',
      pantallaAyuda: 'İmlecin bulunduğu ekran.',
      atajoActivo: (atajo) => `Genel kısayol etkin: ${atajo} (bölge).`,
      atajoInactivo: "Genel kısayol yok. Ayarlar'dan açın.",
      noDisponible: 'Ekran yakalama bu bilgisayarda kullanılamıyor.',
      permisoDenegado: 'Ekran kaydı izni eksik. Sistem ayarlarından WolfCore Dev için açın.',
      ocupada: 'Bir yakalama zaten sürüyor.',
    },
    ajustes: {
      titulo: 'Ekran yakalama',
      descripcion:
        'Bölge, pencere veya tam ekran; hızlı bir düzenleyiciyle. %100 yereldir: siz karar verene kadar hiçbir şey yüklenmez veya kaydedilmez.',
      activar: 'Genel kısayol',
      activarAyuda:
        'Varsayılan olarak kapalı. Açıldığında yalnızca başka bir program kullanmıyorsa kaydedilir ve WolfCore Dev kapanınca serbest bırakılır.',
      atajo: 'Tuş birleşimi',
      grabar: 'Değiştir',
      grabando: 'Tuş birleşimine basın…',
      grabandoAyuda:
        'Ctrl veya Super ile başka bir değiştirici tuş (örneğin Ctrl+Alt+Shift) ve bir harf, rakam veya F tuşu kullanın. Ctrl+C gibi yaygın kısayollardan kaçının.',
      formato: 'Kaydederken biçim',
      activado: (atajo) => `${atajo} kısayolu açıldı.`,
      desactivado: 'Kısayol kapatıldı.',
      ocupado: (atajo) =>
        `${atajo} kısayolu başka bir program tarafından zaten kullanılıyor ve hiçbir şey değiştirilmedi. Başka bir tuş birleşimi deneyin.`,
      ocupadoInicio:
        'Kayıtlı kısayol başka bir program tarafından zaten kullanılıyor ve kaydedilmedi. Başka bir tuş birleşimi seçin.',
      sinPermiso: "macOS'ta ekran kaydı izni gereklidir; ilk yakalamanızda sorulacaksınız.",
      formatoGuardado: 'Biçim kaydedildi.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        "Açık: WolfCore Dev Telegram'a bağlı. Yalnızca Telegram'a çıkar, hiçbir bağlantı noktası açmaz.",
      activoAyudaSinConexion: "Açık, ancak henüz Telegram'a bağlı değil.",
      vinculoTitulo: 'Bağlı sohbet',
      vinculoAyuda:
        'Botu yalnızca bir özel sohbet kullanabilir. Telegram hesabınızdan bota /start yazın: onay için burada görünür. Birini onaylayana kadar bot hiçbir şey yapmaz.',
      esperando: 'Birinin bota /start yazması bekleniyor…',
      pendientesTitulo: '/start yazan sohbetler',
      sinUsuario: '@kullanıcı adı yok',
      aprobar: 'Onayla',
      descartar: 'Yoksay',
      aprobarTitulo: 'Bu sohbet bağlansın mı?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) hizmetlerinizin durumunu görebilecek, onay alarak açıp kapatabilecek ve Zen-Pas’a soru sorabilecek. Yalnızca siz iseniz onaylayın.',
      aprobarConfirmar: 'Evet, benim sohbetim',
      vinculado: '{nombre} ({usuario}, id {id}) ile bağlı.',
      desvincular: 'Bağlantıyı kaldır',
      desvincularTitulo: 'Bu sohbetin bağlantısı kaldırılsın mı?',
      desvincularTexto:
        'Bot artık ona yanıt vermeyecek ve bildirim göndermeyecek. Daha sonra başka bir sohbet bağlayabilirsiniz.',
      desvincularConfirmar: 'Bağlantıyı kaldır',
      avisosTitulo: 'Telegram’a gönderilen bildirimler',
      avisosAyuda:
        'Çandakilerle aynı, yalnızca işaretlediklerinizi. Aynı türden dakikada en fazla bir, saatte 20; metinde asla yol veya anahtar olmaz.',
      iaTitulo: 'Zen-Pas’a sorular',
      iaAyuda:
        'Sohbete yazdığınız serbest metne Zen-Pas aynı kurallar ve gizli bilgi korumasıyla yanıt verir.',
      iaModelo: 'Yanıt için model',
      iaLocal: 'Yerel model (Ollama)',
      iaNube:
        'Bu model bulutta çalışır: sorularınızın metni bilgisayarınızdan çıkar. Bot ilk seferde sizi uyarır ve “Evet” yanıtınızı bekler.',
      iaNubeAceptada: 'Bu model için bu uyarıyı zaten kabul ettiniz.',
      ignorados: 'Diğer sohbetlerden yok sayılan iletiler: {n}',
      registroTitulo: 'Yerel kayıt',
      registroAyuda:
        'Bağlı sohbetten alınan ve gönderilenler; belirteç ve anahtar yok. Yalnızca bu bilgisayarda saklanır.',
      registroVacio: 'Henüz hareket yok.',
      registroBorrar: 'Kaydı sil',
      sentidoRecibido: 'Alındı',
      sentidoEnviado: 'Gönderildi',
      sentidoSistema: 'Sistem',
      errorGuardar: 'Telegram değişikliği kaydedilemedi',
      titulo: 'Telegram',
      descripcion:
        'WolfCore Dev bildirimlerini telefonunuzda alın ve hizmetlerinizi özel bir sohbetten yönetin. Port açmaz: uygulama yalnızca Telegram’a bağlanır.',
      estadoConectado: 'Bağlı',
      estadoDesconectado: 'Bağlı değil',
      estadoError: 'Hata',
      estadoSinConfigurar: 'Kurulmadı',
      pasosTitulo: 'Botunuzu nasıl oluşturursunuz (yalnızca bir kez)',
      paso1: '1. Telegram’da @BotFather’ı bulun (mavi doğrulama işareti var) ve ona /newbot yazın.',
      paso2:
        '2. Bot için bir ad seçin, ardından “bot” ile biten bir kullanıcı adı seçin, örneğin my_wolfcore_bot.',
      paso3:
        '3. @BotFather size 123456789:AAH… gibi bir satır olan belirteci verecek. Kopyalayın. Belirtece sahip olan botu yönetir: paylaşmayın.',
      paso4:
        '4. Aşağıya yapıştırın ve “Kaydet ve dene” düğmesine basın. Bu bilgisayarda şifreli olarak saklanır ve bir daha gösterilmez.',
      tokenEtiqueta: 'Bot belirteci',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato: 'Telegram belirtecine benzemiyor: rakamlar, iki nokta ve harfler, boşluk yok.',
      guardarProbar: 'Kaydet ve dene',
      cambiar: 'Değiştir',
      probar: 'Dene',
      quitar: 'Belirteci kaldır',
      cancelar: 'İptal',
      tokenGuardado: 'Belirteç kaydedildi (şifreli)',
      botEs: 'Botunuz @{usuario}.',
      abrirBot: 'Telegram’da t.me/{usuario} adresini açın ve /start yazın.',
      probarOk: 'Telegram yanıt verdi: @{usuario} botu çalışıyor.',
      quitarTitulo: 'Telegram belirteci kaldırılsın mı?',
      quitarTexto:
        'Şifreli belirteç silinir, sohbetin bağlantısı kalkar ve bot çalışmayı bırakır. Yeniden kullanmak için belirteci tekrar yapıştırmanız gerekir.',
      quitarConfirmar: 'Belirteci kaldır',
      activo: 'Telegram etkin',
      activoAyuda: 'Kapalıyken WolfCore Dev Telegram’a bağlanmaz.',
    },
    herramientas: {
      pathAbrirVariables: "Ortam Değişkenleri'ni aç",
    },
    indiceAria: 'Ayarlar bölümleri',
    avisos: {
      tipos: {
        'salud-disco': 'Disk sağlığı uyarıları',
        'copia-seguridad': 'Yedekleme uyarıları',
        github: githubTr.tipoAviso,
      },
    },
  },
  avisos: {
    verSaludDiscos: 'Disk sağlığını gör',
    hacerRespaldo: 'Şimdi yedek al',
  },
  herramientas: {
    diff: {
      vacio: 'Karşılaştırmak için bir metin yazın veya yükleyin.',
    },
    analizadorUrl: {
      copiarConClave: 'Kopyala (parola dahil)',
      copiarSinClave: 'Parolasız kopyala',
      avisoSinTls:
        'Şifrelenmemiş bir şema (http, ws veya ftp) kullanıyor: ağ üzerinden giden her şey okunabilir ve değiştirilebilir.',
      avisoCredenciales:
        'URL kullanıcı adı veya parola içeriyor. Paylaşmayın ve görünür yerlerde bırakmayın: görenler bunları kullanabilir.',
      avisoHomografo:
        'Ad, alfabeleri karıştırıyor veya Latin harflerine benzeyen harfler kullanıyor ({etiquetas}): başka bir siteyi taklit eden bir homograf olabilir.',
      avisoRastreo: 'Bir izleme bağlantısına benziyor: {claves}.',
      avisoEsquema: 'Şema yoktu: https:// varsayıldı.',
      quitarRastreo: 'İzlemeyi kaldır',
      resultado: 'Sonuç URL',
      componente: 'Bir bileşeni kodla veya çöz',
      componenteAyuda:
        'Bir parametre değeri veya yol bölümü için kullanışlı (yüzde kodlama: boşluk = %20).',
      codificar: 'Kodla',
      decodificar: 'Çöz',
      decodificarMal: 'Geçerli bir % dizisi değil: çözülemiyor.',
      ayuda:
        'Bir URL yapıştırın; parçalarını görün, parametrelerini düzenleyin, izleme veya şüpheli bağlantıları tespit edin. Her şey bu bilgisayarda olur: hiçbir ağ isteği gönderilmez.',
      entrada: 'Çözümlenecek URL',
      limpiar: 'Temizle',
      invalida: "Bu geçerli bir URL'ye benzemiyor.",
      larga: 'URL çok uzun (en fazla {maximo} karakter).',
      esquema: 'Şema',
      usuario: 'Kullanıcı',
      clave: 'Parola',
      host: 'Ana bilgisayar (host)',
      hostUnicode: 'Unicode olarak',
      puerto: 'Bağlantı noktası',
      puertoDefecto: '{puerto} (şemanın varsayılanı)',
      ninguno: '(yok)',
      ruta: 'Yol',
      segmentos: 'Bölümler (çözülmüş)',
      fragmento: 'Parça',
      parametros: 'Sorgu parametreleri',
      colClave: 'Anahtar',
      colValor: 'Değer',
      anadir: 'Parametre ekle',
      quitar: '{clave} parametresini kaldır',
    },
    areaJuego: {
      abrirArchivo: 'Dosya aç…',
      guardarArchivo: 'Farklı kaydet…',
      guardado: '{archivo} konumuna kaydedildi.',
      salida: 'Standart çıktı',
      salidaError: 'Hata çıktısı',
      sinSalida: '(boş)',
      truncada: '{tope} ile sınırlandı: gösterilenden daha fazla çıktı var.',
      codigoSalida: 'Çıkış kodu',
      tiempo: 'Süre',
      finPlazo: "{segundos} sn'lik süre sınırı aşıldığı için durduruldu.",
      finDetenido: 'Bitmeden durduruldu.',
      senal: '{senal} sinyaliyle sonlandı.',
      vacio: 'Çalıştırmak için biraz kod yazın.',
      editorAria: 'Kod parçası',
      ayuda:
        "Bir kod parçası yazın, dili seçin ve Çalıştır'a basın. Proje oluşturmadan pratik yapmak ve bildiklerinizi sınamak için kullanışlıdır.",
      aviso:
        'Kod, SİZİN bilgisayarınızda, sizin izinlerinizle çalışır: dosyalarınızı okuyabilir, değiştirebilir veya silebilir ve ağı kullanabilir. Yalıtılmış bir ortam (sandbox) değildir. Yalnızca anladığınız kodu çalıştırın.',
      nota: 'Her çalıştırma kendi geçici klasörünü (bitince silinir) ve en az düzeyde bir ortamı (WolfCore Dev değişkenleri veya anahtarları yok) kullanır; aynı anda yalnızca bir kod parçası çalışır.',
      lenguaje: 'Dil',
      version: 'Sürüm',
      predeterminada: '{version} (varsayılan)',
      sinRuntime: '{lenguaje} için kurulu bir sürüm yok.',
      irVersiones: "Sürümler'e git",
      ejecutar: 'Çalıştır',
      ejecutando: 'Çalışıyor…',
      detener: 'Durdur',
      atajo: 'Çalıştırmak için Ctrl+Enter',
      plazo: 'Süre sınırı (saniye)',
      entrada: 'Standart girdi (isteğe bağlı)',
      entradaAyuda: 'Programın standart girdiden aldığı metin.',
      ejemplo: 'Örnek',
      ejemploHola: 'Merhaba dünya',
      ejemploBucle: 'Döngü',
      ejemploFuncion: 'Fonksiyon',
      modos: 'Oyun alanı modu',
      modoEditor: 'Düzenleyici',
      modoRetos: 'Görevler',
      retos: {
        titulo: 'Öğrenme görevleri',
        intro:
          'Pratik için kısa sorular: cevabı seçin ve açıklamayı okuyun. Hiçbir şey çalıştırılmaz, İnternet kullanılmaz.',
        lenguaje: 'Dil',
        nivel: 'Düzey',
        niveles: {
          todos: 'Tümü',
          facil: 'Kolay',
          medio: 'Orta',
          dificil: 'Zor',
        },
        tipos: {
          imprime: 'Ne yazdırır?',
          completa: 'Boşluğu doldurun (___)',
          error: 'Hata hangi satırda?',
          orden: 'Doğru komutu seçin',
        },
        puntos: 'Puan',
        racha: 'Seri',
        aciertos: 'Doğru',
        record: 'Rekor',
        recordValor: (puntos, racha) => `${puntos} puan · seri ${racha}`,
        progreso: (n, total) => `Görev ${n} / ${total}`,
        tabla: (nombre) => `Tablo ${nombre}`,
        debeImprimir: 'Yazdırması gereken:',
        linea: (numero) => `Satır ${numero}`,
        sinFilas: '(satır yok)',
        correcto: (puntos) => `Doğru! +${puntos} puan`,
        incorrecto: (respuesta) => `O değil. Doğru cevap: ${respuesta}`,
        siguiente: 'Sonraki görev',
        terminado: (n, total, puntos) =>
          `Tur bitti: ${total} sorudan ${n} doğru ve ${puntos} puan.`,
        otraVez: 'Tekrar oyna',
        nota: 'Rekor yalnızca bu bilgisayarda saklanır. Açıklamalar İspanyolca ve İngilizcedir.',
      },
    },
    vozATexto: {
      ayuda:
        'whisper.cpp ile bir sesi veya kendi sesinizi yazıya dökün. Her şey bu bilgisayarda olur: ses ve metin buradan çıkmaz.',
      avisoTiempo:
        'Uyumlu bir ekran kartı yoksa yazıya dökme işlemciyi kullanır ve özellikle küçük modelle ses süresinin birkaç katı sürebilir. En küçük model çok daha hızlıdır ama daha çok hata yapar.',
      fuente: 'Yazıya dökülecek ses',
      zona: 'Bir ses dosyasını bırakın veya seçin',
      formatos:
        'Desteklenen biçimler: {formatos}. M4A, AAC ve video önce dönüştürülmelidir: bu sürümde ses dönüştürücü yok.',
      elegir: 'Ses seç…',
      cambiar: 'Değiştir…',
      indicador: '● KAYIT: mikrofon açık',
      grabacionLista: 'Kayıt hazır ({t}). “Yazıya dök”e basın.',
      sinMicrofono:
        'Mikrofon kullanılamadı. Windows’un Ayarlar › Gizlilik › Mikrofon bölümünde erişime izin verdiğini ve bir mikrofonun bağlı olduğunu kontrol edin.',
      muyCorta: 'Kayıt çok kısa: konuşurken düğmeyi basılı tutun.',
      modelo: 'Model',
      idioma: 'Sesin dili',
      automatico: 'Otomatik algıla',
      sinMotor: 'Yazıya dökmek için önce programı ve en az bir modeli kurun.',
      transcribir: 'Yazıya dök',
      transcribiendo: 'Yazıya dökülüyor…',
      resultado: 'Yazıya dökülen metin (düzeltebilirsiniz)',
      vacio: 'Seste konuşma algılanmadı.',
      info: '{segundos} sn sürdü',
      detectado: 'Algılanan dil: {idioma}',
      copiar: 'Kopyala',
      copiado: 'Metin kopyalandı.',
      guardarTxt: '.txt olarak kaydet…',
      guardarSrt: 'Altyazı .srt kaydet…',
      guardado: '{ruta} konumuna kaydedildi.',
      motorTitulo: 'whisper.cpp programı',
      motorBloqueado:
        'Bu programın doğrulanabilir resmî bir sağlama toplamı yok, bu yüzden kurulmaz.',
      modelosTitulo: 'Modeller: en az birini kurun',
      modelosAyuda:
        'En küçük model en hızlısıdır ve en çok hata yapar; small daha doğrudur ama daha büyük ve yavaştır. Her model yalnızca siz isterseniz indirilir.',
      primeroPrograma: 'Modelleri kullanmak için önce whisper.cpp programını kurun.',
      descripciones: {
        tiny: 'Minimum: en hızlı, kısa notlar ve mütevazı bilgisayarlar için.',
        base: 'Temel: günlük kullanım için hız ve doğruluk dengesi.',
        small: 'Küçük: daha doğru, uzun dikteler ve birden çok dil için.',
        'medium-q5_0': 'Orta: daha az bellekle çok doğru (sıkıştırılmış).',
        'large-v3-turbo-q5_0':
          'Sıkıştırılmış turbo: büyük bir modelin neredeyse doğruluğu; 16 GB RAM veya daha fazlası olan bilgisayarlar için.',
        'large-v3-turbo': 'Tam turbo: en yüksek doğruluk; ağır ve daha fazla bellek ister.',
      },
      niveles: {
        rapido: 'Hızlı',
        equilibrado: 'Dengeli',
        preciso: 'Doğru',
        muyPreciso: 'Çok doğru',
      },
      recomendado: 'Bu bilgisayar için önerilir',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'En küçük (tiny)',
        base: 'Temel (base)',
        small: 'Küçük (small)',
      },
      empezarGrabar: 'Kaydetmek için tıklayın',
      detenerGrabar: 'Durdur',
      tope: 'en fazla {m} dk; Esc de durdurur',
      privacidad:
        'Mikrofon yalnızca «Kaydetmek için tıklayın» düğmesine bastığınızdan «Durdur» düğmesine (veya Esc tuşuna) basana kadar kullanılır. Kayıt pencerenin belleğinde kalır: kaydedilmez ve bilgisayardan çıkmaz.',
    },
    textoAVoz: {
      ayuda:
        'Metni sinirsel seslerle (sherpa-onnx’in çalıştırdığı Kokoro ve Piper) sese dönüştürün. Her şey bu bilgisayarda olur: metin buradan çıkmaz.',
      voz: 'Ses',
      sinVoz: 'Başlamak için aşağıdan bir ses kurun.',
      texto: 'Metin',
      placeholder: 'Dinlemek istediğiniz metni yazın veya yapıştırın…',
      contador: '{n} / {max} karakter',
      velocidad: 'Hız: {v}×',
      escuchar: 'Dinle',
      generando: 'Oluşturuluyor…',
      detener: 'Durdur',
      guardarWav: '.wav olarak kaydet…',
      guardado: '{ruta} konumuna kaydedildi.',
      duracion: '{segundos} sn’lik ses',
      noSuena: 'Ses bu pencerede oynatılamadı.',
      motorTitulo: 'Ses programı (sherpa-onnx)',
      vocesTitulo: 'Sesler: en az birini kurun',
      vocesAyuda:
        'Kokoro daha doğal duyulur; Piper sesleri daha hafiftir. Her ses yalnızca siz isterseniz indirilir.',
      calidad: 'Kalite: {q}',
      probar: 'Sesi dene',
      primeroPrograma: 'Sesleri kullanmak için önce ses programını (sherpa-onnx) kurun.',
      calidades: {
        x_low: 'çok düşük',
        low: 'düşük',
        medium: 'orta',
        high: 'yüksek',
      },
    },
    imagenATexto: {
      capturar: 'Ekranın bir alanını yakala',
      capturaPermiso: 'Ekranı yakalama izni yok.',
      capturaOcupada: 'Zaten açık bir yakalama var.',
      capturaNoDisponible: 'Ekran yakalama açılamadı.',
      modo: 'Görüntüde ne var',
      modos: {
        texto: 'Metin',
        codigo: 'Kod veya seri numarası',
        tabla: 'Tablo veya sütunlar',
        linea: 'Tek satır',
      },
      modosAyuda: {
        texto: 'Paragraflar, belgeler ve ekran görüntüleri.',
        codigo:
          'Ürün anahtarları, seri numaraları ve kodlar: sözlüksüz ve yalnızca izin verilen karakterlerle.',
        tabla: 'Sütunları boşluklarla hizalı tutar.',
        linea: 'Başlık veya alan gibi tek satırlık metin.',
      },
      listaBlanca: 'İzin verilen karakterler',
      listaBlancaAyuda: 'A-Z veya 0-9 gibi aralıklar ve tek karakterler; sondaki tire bir tiredir.',
      patron: 'Beklenen',
      patrones: {
        alfanumerico: 'Harf ve rakam',
        digitos: 'Yalnızca rakam',
        letras: 'Yalnızca harf',
      },
      corregir: 'Tipik karışıklıkları düzelt (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'tipik karışıklıklar düzeltildi',
      preprocesar: 'Okumadan önce görüntüyü iyileştir',
      preprocesarAyuda:
        'Küçük metni büyütür, görüntüyü düzeltir, gürültüyü giderir ve koyu arka plandaki açık metni dönüştürür.',
      verProcesada: 'İşlenmiş görüntüyü göster',
      ocultarProcesada: 'İşlenmiş görüntüyü gizle',
      preparando: 'Görüntü hazırlanıyor…',
      procesado: {
        escala: '×{n} büyütüldü',
        sinEscala: 'özgün boyut',
        invertida: 'renkler ters çevrildi',
        girada: '{grados}° düzeltildi',
        sinRuido: 'gürültü giderildi',
        noDisponible: 'Bu görüntü iyileştirilemiyor (çok büyük): olduğu gibi okunacak.',
      },
      codigos: 'QR kodlarını ve barkodları da oku',
      copiarAuto: 'Bitince metni panoya kopyala',
      copiadoAuto: 'Metin okundu ve panoya kopyalandı.',
      dudosas: 'Şüpheli sözcükleri vurgula ({n})',
      resaltar: 'Şüpheli sözcükleri vurgulanmış metin',
      confianzaPalabra: 'Güven: %{confianza}',
      codigosTitulo: 'Okunan kodlar',
      enlacesTitulo: 'Bulunan bağlantılar ve kişiler',
      tipos: {
        url: 'Bağlantı',
        correo: 'E-posta',
        telefono: 'Telefon',
      },
      abrir: 'Aç',
      historial: 'Son okumalar',
      historialAyuda:
        'Yalnızca bu oturumun belleğinde: diske kaydedilmez ve uygulama kapanınca silinir.',
      borrarHistorial: 'Geçmişi temizle',
      restaurar: 'Gör ve kopyala',
      atajo: 'Genel kısayol “yakala ve oku”',
      atajoAyuda:
        '{atajo} ile herhangi bir programdan ekranın bir alanını seçersiniz ve metni burada okunur. Yalnızca açarsanız kaydedilir.',
      atajoOcupado: '{atajo} başka bir program tarafından kullanılıyor: açılmadı.',
      atajoActivado: 'Kısayol açıldı.',
      atajoDesactivado: 'Kısayol kapatıldı.',
      ayuda:
        'Tesseract ile bir görüntü veya ekran görüntüsündeki metni okuyun. Her şey bu bilgisayarda olur: görüntü buradan çıkmaz.',
      zona: 'Bir görüntüyü bırakın, seçin veya yapıştırın (Ctrl+V)',
      elegir: 'Görüntü seç…',
      cambiar: 'Değiştir…',
      pegar: 'Panodan yapıştır',
      sinImagenPortapapeles: 'Panoda görüntü yok.',
      nombrePegada: 'Yapıştırılan görüntü',
      nombreCaptura: 'Ekran görüntüsü',
      idiomas: 'Metnin dilleri (en fazla üç)',
      sinIdiomas: 'Okumak için yukarıdaki “Dil verileri” bölümünden en az bir dil kurun.',
      leer: 'Metni oku',
      leyendo: 'Okunuyor…',
      cancelar: 'İptal',
      consejo:
        'Net, düz ve iyi kontrastlı metin en iyi okunur; eğri veya bulanık fotoğraflar daha sık başarısız olur.',
      resultado: 'Okunan metin (düzeltebilirsiniz)',
      vacio: 'Görüntüde metin bulunamadı.',
      info: 'Ortalama güven: %{confianza} · {segundos} sn',
      copiar: 'Kopyala',
      copiado: 'Metin kopyalandı.',
      guardar: '.txt olarak kaydet…',
      guardado: '{ruta} konumuna kaydedildi.',
      datosTitulo: 'Dil verileri (en az birini yükleyin)',
      datosAyuda:
        'Her dil küçük, isteğe bağlı bir indirmedir ve resmî kaynağının yayımladığı sağlama toplamıyla doğrulanır. İstemezseniz hiçbir şey indirilmez.',
    },
    motoresLocales: {
      instalar: 'Kur',
      quitar: 'Kaldır',
      instalado: 'Kurulu',
      instaladoVersion: 'Kurulu (sürüm {version})',
      bloqueado: 'Engellendi: resmî sağlama toplamı yok',
      preparando: 'Hazırlanıyor…',
      descargando: 'İndiriliyor ve doğrulanıyor… %{pct}',
      cancelar: 'İndirmeyi iptal et',
      confirmarTitulo: '{nombre} indir',
      confirmarTexto:
        'Resmî kaynaktan {tam} indirilecek ve kurmadan önce sağlama toplamıyla doğrulanacak. Bu isteğe bağlıdır: başka bir şey indirilmez ve sonrasında yaptığınız hiçbir şey bilgisayarınızdan çıkmaz.',
      confirmarSi: 'İndir',
      quitarTitulo: '{nombre} kaldır',
      quitarTexto: 'Bu bilgisayardan silinecek. İstediğiniz zaman yeniden kurabilirsiniz.',
      quitarSi: 'Kaldır',
      listo: '{nombre} kuruldu.',
      quitado: '{nombre} kaldırıldı.',
    },
    promptWsl: {
      titulo: 'WSL’de (Windows içinde Linux)',
      intro: p12Tr.wsl.intro,
      sinWsl: 'WSL bu bilgisayarda henüz hazır değil: önce “WSL” aracıyla hazırlayın.',
      sinDistros: 'WSL’de henüz kurulu bir dağıtım yok.',
      distro: 'Dağıtım',
      programa: 'Program',
      usuario: 'Linux kullanıcısı',
      porDefecto: 'varsayılan',
      necesarios: 'Gerekli programlar',
      hay: 'Var',
      falta: 'Eksik',
      faltan: (l: string) =>
        `Dağıtımda eksik olanlar: ${l}. Bunları bir WSL terminalinde kurun (Linux parolanızı ister) ve buraya dönün:`,
      instalado: (n: string) => `${n} bu kullanıcı için kurulu.`,
      noInstalado: (n: string) => `${n} bu kullanıcı için kurulu değil.`,
      comandoOficial: 'Dağıtımın içinde çalıştırılacak resmî komut:',
      aplicar: 'WSL’de uygula',
      confirmarTitulo: (n: string, d: string) => `${n} programını ${d} içine kur`,
      confirmarTexto:
        'Yukarıda gösterilen resmî kurulum programı, yönetici hakları olmadan dağıtımın içinde çalıştırılır. Programı GitHub’dan indirir; zaten bir kabuk yapılandırma dosyanız varsa yenisini oluşturmadan önce kurulum programı kendisi bir kopyasını saklar. Birkaç dakika sürebilir.',
      confirmarSi: 'Evet, kur',
      instalando: 'Kuruluyor… (birkaç dakika sürebilir)',
      instaladoOk: 'Kuruldu. Artık bir tema seçebilirsiniz.',
      yaEstaba: 'Zaten kuruluydu.',
      temas: 'Tema',
      sinTemas: 'Temalar, program kurulunca görünür.',
      temaAyuda: 'Bazı temalar (örneğin agnoster) terminalde bir Nerd Font gerektirir.',
      elegirTema: 'Bir tema seçin',
      temaEnUso: (n: string) => `Kullanılan tema: ${n}`,
      quitar: 'Temayı kaldır',
      abrirTerminal: 'Bu dağıtımda yeni terminal aç',
      sinUsuarios: 'Bu dağıtımın /home dizininde kullanıcı bulunamadı.',
    },
    fuenteTerm: {
      titulo: 'Yazı tipini terminallerinizde kullanın',
      ayuda:
        'Terminaller yazı tipini kendiliğinden değiştirmez. Burada Windows Terminal ve VS Code ayarlarındaki tek bir anahtar değiştirilerek ayarlanır; başka hiçbir şeye dokunulmaz.',
      fuente: 'Kullanılacak yazı tipi',
      sinFuentes: 'Önce yukarıdaki listeden bir Nerd Font kurun.',
      sinArchivo: 'Ayarları bulunamadı (program kurulu değil ya da hiç açılmadı).',
      noEditable:
        'Bu dosya güvenle düzenlenemiyor (bozuk bir virgül veya parantez mi?). Hiçbir şey yazılmaz: elle kontrol edin.',
      actual: (f: string) => `Geçerli yazı tipi: ${f}`,
      sinFuente: 'Yazı tipi belirlenmemiş',
      usar: (n: string) => `${n} içinde kullan`,
      propias: (n: number) => `Kendi yazı tipi olan profiller: ${n}. Bunlar değişikliği almaz.`,
      yaUsa: 'Zaten bu yazı tipini kullanıyor.',
      notaVsCode: 'VS Code’da yeni yazı tipi en başa gelir, eskiler yedek olarak kalır.',
    },
    temasOmp: {
      titulo: 'Tema',
      ayuda:
        'Resmî bir Oh My Posh teması seçin. Önizleme yaklaşıktır: gerçek simgeleri Nerd Font yazı tipiniz çizer.',
      buscar: 'Tema ara',
      porOmision: 'Varsayılan tema',
      enUso: (n: string) => `Bu profilde kullanılan tema: ${n}`,
      elegido: (n: string) => `Seçilen tema: ${n}`,
      sinResultados: 'Eşleşen tema yok.',
      faltan:
        'Resmî temalar henüz indirilmedi (aynı resmî sürümden yaklaşık 150 KB, özeti doğrulanır).',
      descargar: 'Temaları indir',
      descargando: 'İndiriliyor…',
      alterados:
        'İndirilen temalar indirildikten sonra değişti, bu yüzden kullanılmıyor. Yeniden indirin.',
      descargados: 'Temalar indirildi.',
      siguiente:
        'Bir tema seçtikten sonra tam olarak neyin yazılacağını görmek için “Profil önizlemesi”ne basın.',
      lista: 'Kullanılabilir temalar',
      aproximada: 'Yaklaşık görünüm',
      sinPrograma: 'Tema seçmek için önce Oh My Posh’u kurun.',
    },
    archivoAjeno: {
      vistaPrevia: 'Değişiklik önizlemesi',
      leyenda:
        '− işaretli satırlar kaldırılır, + işaretli satırlar eklenir; geri kalan her şey aynı kalır.',
      sinCambios: 'Zaten böyle: değiştirilecek bir şey yok.',
      escribir: 'Değişikliği yaz',
      deshacer: 'Geri al',
      deshacerAviso: (c: string) =>
        `Dosyanın TAMAMI son kopyasına (${c}) döner: sonradan yapılan değişiklikler de geri alınır, önizlemede görüldüğü gibi.`,
      volverCopia: 'Kopyaya dön',
      hecho: 'Tamam.',
      hechoCopia: (c: string) => `Tamam. Yedek kopya: ${c}`,
      hechoDeshacer: 'Tamam: dosya son kopyasına döndü.',
      nuevaTerminal:
        'Değişikliği görmek için yeni bir terminal açın: zaten açık olanlar bunu almaz.',
      abrirNueva: 'Yeni terminal aç',
      archivo: 'Dosya',
      diffEtiqueta: 'Dosya farkları',
    },
    descomprimir: {
      estados: {
        enlace: 'oluşturulmaz (bağlantı)',
        especial: 'oluşturulmaz (özel)',
        cifrada: 'parolalı',
        metodo: 'desteklenmeyen yöntem',
        ruta: 'tehlikeli yol',
        duplicada: 'tekrarlanan ad',
      },
      bloqueos: {
        ruta: 'Arşivde tehlikeli yollar var (mutlak, “..” içeren, ağ yolları, Windows’un ayrılmış adları veya “:” akışları). Üzerinde oynanmış: hiçbir şey çıkarılmayacak.',
        duplicada:
          'Tekrarlanan adlar var (büyük/küçük harf ayırmadan): çıkarırken dosyaları ezmek için kullanılır. Hiçbir şey çıkarılmayacak.',
        cifrada: 'Parola korumalı dosyalar içeriyor; bu araç bunları açamaz.',
        metodo: 'Bu aracın desteklemediği bir sıkıştırma yöntemi kullanıyor.',
        entradas: 'Yapılandırılan sınırdan (Gelişmiş) daha fazla girdi içeriyor.',
        bytes: 'Açıldığında yapılandırılan sınırı (Gelişmiş) aşacak boyutta olurdu.',
        proporcion: 'Açılmış/sıkıştırılmış oranı şüpheli: bir sıkıştırma bombasına benziyor.',
      },
      ayuda:
        'Bir sıkıştırılmış dosya seçin (ZIP, 7z, RAR, tar.gz, tar.bz2 veya tar.xz) ya da buraya bırakın. Çıkarmadan önce tüm içeriği boyutlarıyla görürsünüz. Hedef klasörün dışına hiçbir şey yazılmaz ve onayınız olmadan hiçbir şeyin üzerine yazılmaz.',
      zona: 'Sıkıştırılmış dosyayı buraya bırakın',
      elegir: 'Dosya seç…',
      cambiar: 'Değiştir…',
      destino: 'Hedef',
      destinoNueva: 'Dosyanın yanında yeni klasör: {nombre}',
      elegirCarpeta: 'Başka klasör seç…',
      usarNueva: 'Yeni klasör kullan',
      contenido: 'İçerik',
      resumen: '{archivos} dosya ve {carpetas} klasör',
      omitidos: 'Oluşturulmayacak sembolik bağlantılar veya özel dosyalar: {n}.',
      colNombre: 'Ad',
      colTam: 'Boyut',
      mas: 'Ve {n} tane daha gösterilmiyor.',
      pisaTitulo: '{n} dosya ezilecek',
      pisaTexto:
        'Bu dosyalar hedef klasörde zaten var ve sıkıştırılmış dosyada aynı adlı başkaları bulunuyor.',
      pisaConfirmar: 'Evet, bu {n} dosyanın üzerine yaz',
      avanzado: 'Gelişmiş: güvenlik sınırları',
      limitesAyuda:
        'Sıkıştırma “bombalarına” karşı korur: açılınca gigabaytlarca yer kaplayan küçük bir dosya. Değerleri yalnızca dosyaya güveniyorsanız artırın.',
      limiteMb: 'En büyük toplam boyut (MB)',
      limiteEntradas: 'En fazla girdi',
      limiteProporcion: 'En yüksek oran (açılmış / sıkıştırılmış)',
      extraer: 'Çıkar',
      extrayendo: 'Çıkarılıyor…',
      cancelar: 'İptal',
      progreso: '{total} dosyanın {hechos} tanesi · {bytes}',
      listo: '{ruta} konumuna çıkarıldı: {archivos} dosya ({bytes}).',
      cancelado: 'İptal edildi. Çıkarılanlar {ruta} içinde kaldı ({archivos} dosya, {bytes}).',
      formatos:
        'ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 ve tar.xz açılabilir. ZIP’i uygulamanın kendisi okur; diğerlerini Windows ile gelen «tar» programı okur (eski Windows 10 sürümleri 7z veya RAR okumayabilir: öyleyse bilgilendirilirsiniz).',
      contrasena:
        'Parola korumalı dosyalar burada açılamaz. Parolayı, dosyaları oluşturan programla kaldırın.',
    },
    registroPasos: {
      titulo: 'Neler çalıştırıldı',
      ok: 'Başarılı',
      fallo: 'Başarısız',
      noEjecutado: 'Çalıştırılmadı',
      desconocido: 'Bilinmiyor',
    },
    promptTerminal: {
      intro:
        '“İstem” (prompt), komutlarınızı yazdığınız satırdır. Oh My Posh, Oh My Zsh veya Oh My Bash ile renkler, simgeler ve Git bilgileriyle görünür. Sisteminizi seçin ve adımları izleyin: komutlar resmî olanlardır ve kendi terminalinize yapıştırırsınız. Windows’ta bunu WolfCore Dev içinden de önizleme ve onayla yapabilirsiniz.',
      sistema: 'Sisteminiz',
      detectar: 'Sistemimi algıla',
      detectarAyuda:
        'Bu bilgisayarın işletim sistemini, yani şu anda kullandığınız sistemi otomatik olarak seçer.',
      detectado: (n) => `Algılanan sistem: ${n}`,
      esteEquipo: 'Bu bilgisayar',
      notaWsl:
        'WSL kullanıyorsanız «Linux»u seçin ve adımları dağıtımınızın (örneğin Ubuntu) içinde izleyin.',
      shell: 'Kabuğunuz',
      shellAyuda:
        'Hangisini kullandığınızı bilmiyor musunuz? Terminalde «echo $SHELL» çalıştırın: yanıt zsh veya bash ile biter.',
      hacerloAqui: 'WolfCore Dev’den yapın',
      hacerloMano: 'Komutlarla adım adım',
      requisitosTitulo: '1. Gerekenleri kontrol edin',
      reqWin:
        'winget gerekir; güncel Windows 10 ve 11 ile birlikte gelir. Denetlemek için şunu çalıştırın:',
      reqMac:
        'Zsh ve Git gerekir. macOS’ta ikisi de hazır gelir (Git, Xcode komut satırı araçlarıyla kurulur). Şununla denetleyin:',
      reqZshLinux:
        'Zsh, Git, curl ve unzip gerekir. Bunları dağıtımınızın satırıyla kurun (apt: Debian ve Ubuntu; dnf: Fedora):',
      reqBash:
        'Bash 4 veya üstü, Git, curl ve unzip gerekir. Sürümü denetleyin; eksik olanı dağıtımınızın satırıyla kurun (apt: Debian ve Ubuntu; dnf: Fedora):',
      instalarTitulo: '2. Kurun',
      instWin: 'Oh My Posh’u, Windows’un resmî yükleyicisi winget ile kurun:',
      instZsh:
        'Oh My Zsh’ın resmî yükleyicisini çalıştırın. Projenin bir betiğini indirip çalıştırır ve mevcut .zshrc dosyanızın bir kopyasını saklar. Önce incelemek isterseniz resmî sayfada okuyabilirsiniz.',
      instBash:
        'Oh My Bash’in resmî yükleyicisini çalıştırın. Projenin bir betiğini indirip çalıştırır ve mevcut .bashrc dosyanızın bir kopyasını saklar. Önce incelemek isterseniz resmî sayfada okuyabilirsiniz.',
      fuenteTitulo: '3. Nerd Font yazı tipi kurun',
      fuenteTexto:
        'İstemin simgeleri için Meslo gibi bir Nerd Font gerekir. Olmazsa simgeler yerine kutular görürsünüz. Kurduktan sonra terminal ayarlarınızda seçin.',
      fuenteWin: 'Windows’ta, Oh My Posh kurulduktan sonra (yönetici gerekmez):',
      fuenteMac: 'macOS’ta, Homebrew ile:',
      fuenteLinux:
        'Linux’ta, Meslo’yu Nerd Fonts projesinden indirin, yalnızca kullanıcınız için kurun ve yazı tipi önbelleğini yenileyin:',
      activarTitulo: '4. Etkinleştirin ve tema seçin',
      actWin:
        'PowerShell profilinizi açın, sonuna bu satırı ekleyin, kaydedin ve yeni bir terminal açın:',
      actZsh:
        '«~/.zshrc» dosyasını açın, ZSH_THEME satırını istediğiniz temayla değiştirin (temalar resmî sayfadadır) ve yeni bir terminal açın:',
      actBash:
        '«~/.bashrc» dosyasını açın, OSH_THEME satırını istediğiniz temayla değiştirin (temalar resmî sayfadadır) ve yeni bir terminal açın:',
      volverTitulo: '5. Nasıl geri alınır',
      volWin:
        'Profilinizdeki oh-my-posh satırını silin (veya yukarıdaki panelde «Bloğu kaldır»ı kullanın) ve isterseniz programı kaldırın:',
      volZsh:
        'Bu komut Oh My Zsh’ı kaldırır ve önceki .zshrc dosyanızı geri yükler. Ardından yeni bir terminal açın:',
      volBash:
        'Bu komut Oh My Bash’i kaldırır ve önceki .bashrc dosyanızı geri yükler. Ardından yeni bir terminal açın:',
      volShell: 'Yükleyici kabuğunuzu Zsh yaptıysa ve Bash’e dönmek istiyorsanız:',
      oficial: 'Resmî siteler',
      aviso:
        'Kılavuzdaki komutlar WolfCore Dev’de değil, sizin terminalinizde çalışır: yapıştırmadan önce okuyun, çünkü bazıları resmî projenin bir betiğini indirip çalıştırır. WolfCore Dev düğmeleri (yalnızca Windows) her zaman önizleme ve onayınızla yazar.',
      pasoFuente: '1. Yazı tipi (Nerd Font)',
      pasoTema: '2. Oh My Posh teması',
      pasoApariencia: '3. Windows Terminal görünümü',
    },
    contrasenas: {
      pestanaGenerar: 'Oluştur',
    },
    fuentesNerd: {
      titulo: 'Nerd Font seç',
      ayuda:
        'Resmî Nerd Fonts sürümünden indirilir, SHA-256 parmak izi doğrulanır ve yalnızca kullanıcınız için kurulur (yönetici gerekmez). Sonra terminal veya düzenleyici ayarlarından seçin.',
      vistaPrevia: 'Önizleme',
      sinVistaPrevia:
        'Gerçek önizleme kurulumdan sonra görünür; o zamana kadar sistemin sabit genişlikli yazı tipiyle gösterilir.',
      instalada: 'Yüklü',
      delSistema: 'Sistemde yüklü',
      noInstalada: 'Yüklü değil',
      instalar: 'Kur',
      instalando: 'İndiriliyor ve kuruluyor…',
      quitar: 'Kaldır',
      quitarTitulo: (nombre: string) => `${nombre} kaldırılsın mı?`,
      quitarTexto:
        'Yalnızca kullanıcınızın kopyası kaldırılır (kayıt defteri değeri ve yazı tipi klasörünüz). Sistemde hiçbir şeye dokunulmaz. Bir terminal kullanıyorsa değişiklik yeniden başlatınca görünür.',
      instaladaOk: (nombre: string) => `${nombre} kuruldu. Terminal ayarlarınızdan seçin.`,
      quitadaOk: (nombre: string) => `${nombre} kaldırıldı.`,
      soloUsuario: 'Sistemde yüklü yazı tipleri buradan kaldırılamaz.',
      buscar: 'Yazı tipi ara…',
      filtro: 'Hangi yazı tipleri gösterilsin',
      todas: (n) => `Tümü (${n})`,
      soloInstaladas: 'Yüklü',
      sinResultados: 'Aramayla eşleşen yazı tipi yok.',
      peso: 'Her yazı tipi indirme boyutunu gösterir.',
      quitarVariantes:
        'Bu yazı tipinde, kullanıcınız için yüklü Mono ve Propo çeşitleri de kaldırılır.',
    },
    wsl: {
      comprobando: 'Denetleniyor…',
      noSePudoComprobar: 'Denetlenemedi',
      rebHora: 'Beklenen yeniden başlatma saati:',
      dlgComando: 'Çalıştırılacak komut:',
      comprobar: 'Yeniden denetle',
      rebTitulo: 'Yeniden başlatma gerekiyor',
      rebTexto:
        'WSL’nin etkinleştirilmesini tamamlamak için Windows’un yeniden başlatılması gerekiyor. Önce çalışmanızı kaydedin. WolfCore Dev kendiliğinden hiçbir şeyi yeniden başlatmaz.',
      rebMasTarde: 'Daha sonra yeniden başlat',
      rebAhora: 'Şimdi yeniden başlat…',
      rebRecordatorio: 'Tamam: uygun olduğunuzda yeniden başlatın. O zamana kadar WSL çalışmaz.',
      rebDlgTitulo: 'Bilgisayarı yeniden başlat',
      rebDlgTexto:
        'Bilgisayar 60 saniye içinde yeniden başlayacak ve Windows uygulamaları değişiklikleri kaydetmeden kapatacak. Çalışmanızı şimdi kaydedip kapatın. O zamana kadar buradan iptal edebilirsiniz.',
      rebDlgBoton: '60 saniye içinde yeniden başlat',
      rebProgramado: 'Yeniden başlatma 60 saniye sonrasına zamanlandı.',
      rebCancelar: 'Yeniden başlatmayı iptal et',
      rebCancelado: 'Yeniden başlatma iptal edildi.',
      listoTitulo: 'WSL hazır',
      listoTexto: 'WSL kurulu ve çalışıyor. Bir dağıtımın içinde terminal açabilirsiniz.',
      listoSinDistro:
        'WSL çalışıyor ancak hiç dağıtımı yok. 2. adımda birini seçin ve “WSL’yi kur…” düğmesine basın.',
      listoPrimera:
        'Bir dağıtımı yeni kurduysanız ve listede görünmüyorsa, kurulumunu bir kullanıcı adı ve parolayla tamamlamak için Başlat menüsünden bir kez açın (örneğin “Ubuntu”).',
      paso2Intro:
        'Neyin kurulacağını seçin. Yalnızca siz onayladıktan sonra WolfCore Dev, yönetici izinleriyle “wsl.exe --install” komutunu çalıştırır. Özellikleri Windows’tan kendiniz de açabilirsiniz.',
      queInstalar: 'Neyi kuracaksınız',
      soloMotor: 'Yalnızca WSL, dağıtım olmadan (sonra seçeceğim)',
      abrirCaracteristicas: 'Windows Özellikleri’ni aç',
      instalar: 'WSL’yi kur…',
      dlgTitulo: 'WSL kurulumu',
      dlgInstalara: 'Kurulacak olan:',
      dlgEfecto:
        'WSL’nin ihtiyaç duyduğu Windows özellikleri açılacak ve seçtiğiniz öğe indirilecek. Birkaç dakika sürebilir ve internet bağlantısı gerekir.',
      dlgUac:
        'Windows yönetici izinleri (UAC) isteyecek. Bu izinlerle yalnızca Windows’un System32 klasöründeki wsl.exe, “--install” bağımsız değişkeniyle çalışır.',
      dlgReinicio:
        'İşlem bittiğinde büyük olasılıkla yeniden başlatma gerekecek. WolfCore Dev bilgisayarı asla kendiliğinden yeniden başlatmaz: ne zaman yapılacağına siz karar verirsiniz.',
      dlgEntiendo:
        'Yönetici izinlerinin isteneceğini ve yeniden başlatmanın gerekebileceğini anlıyorum',
      dlgBoton: 'Yönetici izinleriyle kur',
      resInstalado:
        'Kurulum tamamlandı. Windows gerektiriyorsa, WSL’yi tamamlamak için yeniden başlatın.',
      resCancelado: 'Yönetici izni isteği iptal edildi: hiçbir şey kurulmadı.',
      resTiempo:
        'Bekleme süresi doldu. Nereye kadar gelindiği bilinmiyor; “Yeniden denetle”ye basın.',
      resFallo: 'Kurulum düzgün tamamlanmadı. Aşağıdaki kaydı inceleyin.',
      etapaNoInstalado: 'WSL henüz kurulu değil',
      etapaVirtualizacionApagada: 'Sanallaştırmanın açılması gerekiyor',
      etapaReinicioPendiente: 'Bilgisayarın yeniden başlatılması gerekiyor',
      etapaSinDistribucion: 'WSL kurulu, ancak hiç dağıtım yok',
      etapaListo: 'WSL hazır',
      paso1: '1. Gereksinimleri denetleyin',
      paso2: '2. WSL’yi kurun',
      paso3: '3. Bilgisayarı yeniden başlatın',
      paso4: '4. WSL’yi kullanın',
      reqArchivo: 'wsl.exe programı',
      reqMotor: 'WSL altyapısı',
      reqMaquinaVirtual: 'Sanal Makine Platformu',
      reqSubsistema: 'Linux için Windows Alt Sistemi',
      reqVirtualizacion: 'Üretici yazılımında (BIOS/UEFI) sanallaştırma',
      reqReinicio: 'Windows’ta bekleyen yeniden başlatma',
      valEncontrado: 'Bulundu',
      valNoEncontrado: 'Bulunamadı',
      valResponde: 'Yanıt veriyor',
      valNoResponde: 'Yanıt vermiyor',
      valActivada: 'Açık',
      valDesactivada: 'Kapalı',
      valSi: 'Evet',
      valNo: 'Hayır',
      valDesconocido: 'Bilinmiyor',
      reqNota:
        '“Bilinmiyor” olarak görünenler yönetici izinleri olmadan okunamadı; bu bir sorun olduğu anlamına gelmez.',
      virtApagada:
        'Üretici yazılımında (BIOS/UEFI) sanallaştırma kapalı ve WSL bu şekilde çalışamaz. Bu Windows’tan değiştirilemez: yeniden başlatın, üretici yazılımı ayarlarına girin (genellikle açılışta Del, F2 veya F10) ve “Intel Virtualization Technology” ya da “SVM Mode” (AMD) seçeneğini açın.',
      intro:
        'WSL, Windows içinde Linux kullanmanızı sağlar. Bu rehber sizi adım adım yönlendirir ve onayınız olmadan bilgisayarınızda hiçbir şeyi değiştirmez.',
      noDisponible: 'WSL bu bilgisayarda kullanılamıyor.',
      sinDistribuciones: "WSL'de yüklü hiçbir dağıtım yok.",
      distribucion: 'Dağıtım',
      estado: 'Durum',
      version: 'Sürüm',
      porDefecto: 'Varsayılan',
      interna: "Docker Desktop'a ait dahili: açılmaz",
      abrirTerminal: 'Terminal aç',
      puertos:
        'WSL, bir dağıtımın bağlantı noktalarını kendisi 127.0.0.1 üzerinde yayımlar; WolfCore Dev bağlantı noktası açmaz veya yönlendirmez.',
      abierta: 'Terminal açıldı.',
      windowsTitulo: 'Windows seçenekleri',
      windowsTexto:
        'WSL hangi durumda olursa olsun her zaman elinizin altında: Windows Özellikleri penceresini açın ya da WSL’yi yönetici olarak PowerShell ile kurun (Windows izin ister; önce burada onaylarsınız).',
      instalarPs: 'WSL’yi PowerShell ile kur (yönetici)…',
      comandoPs: 'Yönetici PowerShell’de kendiniz çalıştırmak için eşdeğer komut:',
      caracteristicasNo:
        'Windows Özellikleri açılamadı. Kendiniz açın: Başlat’a tıklayın, «Windows özellikleri» yazın ve «Windows özelliklerini aç veya kapat» seçeneğini seçin.',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Geri yükleme noktası oluştur',
      puntoDlgTexto:
        'Windows, Checkpoint-Computer ile bir geri yükleme noktası oluşturmak için yönetici izni (UAC) isteyecek. Başka hiçbir şey değişmez; Sistem Koruması kapalıysa oluşturulmaz.',
      puntoDlgBoton: 'Yönetici izinleriyle oluştur',
      dlgTitulo: 'Windows Home’dan Pro’ya geçiş',
      dlgPasos: 'Tek bir yönetici izni (UAC) ile şu sırayla çalıştırılacak:',
      dlgClave:
        'Anahtar, Microsoft’un sürüm yükseltmesi için yayımladığı genel anahtardır; lisans değildir ve Windows’u etkinleştirmez.',
      dlgReinicio:
        'Değişiklik, WolfCore Dev’in değil Windows’un kendisinin (changepk.exe) yaptığı bir yeniden başlatmayla sona erer ve biter bitmez gerçekleşebilir. Onaylamadan ÖNCE çalışmanızı kaydedin.',
      dlgEntiendo:
        'Bir lisans satın alana kadar Windows’un etkinleştirilmemiş kalacağını anlıyorum',
      dlgBoton: 'Yönetici izinleriyle Pro’ya geç',
      resHecho:
        'Adımlar çalıştırıldı. Windows tamamlamak için bilgisayarı yeniden başlatacak ya da sizden yeniden başlatmanızı isteyecek: çalışmanızı kaydedin.',
      resCancelado: 'Yönetici izni isteği iptal edildi: hiçbir şey değiştirilmedi.',
      resTiempo:
        'Bekleme süresi doldu. Değişikliğin nereye kadar ilerlediği bilinmiyor; sürümü denetleyin.',
      resFallo: 'Değişiklik düzgün tamamlanmadı. Aşağıdaki kaydı inceleyin.',
      aviso:
        'Bu işlem, Microsoft’un sürüm yükseltmesi için yayımladığı genel anahtarla sürümü Pro’ya çevirir (bu bir lisans değildir). Orijinal bir Windows Pro lisansı satın alıp girene kadar Windows, Pro sürümünde ETKİNLEŞTİRİLMEMİŞ kalır.',
      antesTitulo: 'Başlamadan önce',
      antesTexto:
        'Çalışmanızı kaydedip kapatın: değişiklik sırasında Windows yeniden başlar. Önce bir geri yükleme noktası oluşturmanızı öneririz.',
      puntoBoton: 'Geri yükleme noktası oluştur',
      puntoAyuda:
        'Yönetici izinleri ister. Yalnızca Windows sürücüsünde Sistem Koruması açıksa çalışır.',
      puntoCreado: 'Geri yükleme noktası oluşturuldu.',
      puntoApagada:
        'Oluşturulamadı: Sistem Koruması kapalı görünüyor. “Sistem Koruması” bölümünden açabilir ya da kendi sorumluluğunuzda geri yükleme noktası olmadan devam edebilirsiniz.',
      puntoCancelado: 'Yönetici izni isteği iptal edildi: geri yükleme noktası oluşturulmadı.',
      puntoTiempo:
        'Bekleme süresi doldu: oluşturulup oluşturulmadığı bilinmiyor. “Sistem Koruması” bölümünden denetleyin.',
      puntoFallo: 'Geri yükleme noktası oluşturulamadı.',
      cambiar: 'Windows Pro’ya geç…',
      releer: 'Sürümü yeniden denetle',
      intro:
        'Bu bilgisayarın Windows sürümünü gösterir ve Home ise Pro’ya geçmeniz için size rehberlik eder. Sürümü okumak için yönetici izni gerekmez.',
      edicion: 'Sürüm',
      home: 'Windows Home',
      pro: 'Pro veya üzeri',
      otra: 'Diğer sürüm',
      noLeida: 'Windows sürümü okunamadı.',
      guiaHome:
        'Bu bilgisayarda Windows Home var. Buradan Pro’ya geçebilirsiniz, ancak önce bunun ne anlama geldiğini okuyun.',
      pasos:
        'Bittiğinde ve bilgisayar yeniden başladığında Windows, Pro sürümünde etkinleştirilmemiş olacak. Etkinleştirmek için orijinal bir Windows Pro lisansı satın alıp Ayarlar › Etkinleştirme bölümüne girin.',
      abrir: 'Lisans satın al veya gir (Etkinleştirme)',
      noAbrio: "Açılamadı. Ayarlar › Sistem › Etkinleştirme'yi açın.",
      yaPro: 'Bu bilgisayarda zaten Pro veya üzeri bir sürüm var.',
      sinClaves:
        'WolfCore Dev etkinleştirme araçları veya üçüncü taraf araçlar içermez ve ürün anahtarı istemez ya da saklamaz. Yalnızca sürüm değiştirmek için Microsoft’un genel anahtarını kullanır; bu bir lisans değildir.',
      version: 'Sürüm',
      compilacion: (c: string) => `derleme ${c}`,
      soloIdiomaTitulo: "Windows Home Single Language: Pro'ya geçiş çoğu zaman başarısız olur",
      soloIdiomaTexto:
        "Bu sürüm (Home Single Language) birçok dizüstü bilgisayarda hazır olarak gelir. Windows Pro'nun genel anahtarıyla Windows, bu sürüm genel anahtarla yükseltmeyi desteklemediği için değişikliği genellikle bir hatayla reddeder. Seçenekler (hiçbiri zorunlu değildir):",
      soloIdiomaOpciones: [
        'Yine de denemek: başarısız olursa hiçbir şey zarar görmez ve bazı sürümlerde çalışır.',
        'Bir Windows Pro lisansı satın alıp Ayarlar › Etkinleştirme bölümüne girmek: Windows yükseltmeyi bu lisansla yapar.',
        "Pro özelliklerine ihtiyacınız yoksa Home'da kalmak: WSL 2 ve Docker Desktop Home'da çalışır.",
      ],
      proteccionTitulo: 'Sistem Koruması',
      proteccionQue:
        'Sistem Koruması, sistem durumunun kopyalarını (geri yükleme noktaları) saklayan Windows özelliğidir. Sürüm değişikliği kötü giderse bu kopya geri dönmenizi sağlar.',
      proteccionPorque:
        'Sürümü değiştirmeden önce etkinleştirmeniz önemlidir: etkin değilse geri yükleme noktası oluşturulamaz ve bir sorun olursa geri dönülecek bir kopya bulunmaz.',
      proteccionEstado: 'Durum',
      proteccionActiva: 'Açık',
      proteccionApagada: 'Kapalı',
      proteccionDesconocida: 'Denetlenemedi',
      proteccionReleer: 'Yeniden denetle',
      proteccionDirectiva:
        'Bu bilgisayardaki bir ilke (kuruluşunuzun veya yöneticinin) bunu kapatmış: Windows penceresinden etkinleştirilemez.',
      proteccionPasosTitulo: 'Nasıl etkinleştirilir',
      proteccionPasos: [
        'Win + R tuşlarına basın, SystemPropertiesProtection yazın ve Enter tuşuna basın (veya aşağıdaki düğmeyi kullanın).',
        '“Koruma Ayarları” altında C: sürücüsünü (Sistem) seçin.',
        '“Yapılandır…” düğmesine tıklayın.',
        '“Sistem korumasını aç” seçeneğini işaretleyin.',
        '“En Fazla Kullanım” altında diskin %5 ile %10’u arasında bir değer bırakın.',
        '“Tamam”a tıklayıp pencereyi kapatın. Ardından “Yeniden denetle”ye tıklayın.',
      ],
      proteccionAbrir: 'Sistem Korumasını aç',
      proteccionNoAbrio:
        'Açılamadı. Win + R tuşlarına basın, SystemPropertiesProtection yazın ve Enter tuşuna basın.',
      puntoTitulo: 'Geri yükleme noktası',
      puntoNecesitaProteccion:
        'Önce Sistem Korumasını etkinleştirin (yukarıda): kapalıyken nokta oluşturulamaz ve hiçbir izin istenmez.',
      puntoReciente:
        'Yakın zamanlı bir geri yükleme noktası zaten var; Windows 24 saatte yalnızca bir tane oluşturur. Bu nokta geri dönmenizi sağlar, devam edebilirsiniz.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Dikkat: Geçerli ilkeniz fabrika ilkesinden daha katı (AllSigned veya açıkça ayarlanmış). RemoteSigned olarak değiştirmek kullanıcınızın güvenliğini DÜŞÜRÜR: yerel betikler artık imza istemeyecek.',
      politica: 'PowerShell yürütme ilkesi',
      politicaBloquea: (politica: string) =>
        `PowerShell profilinizin çalışmasına izin vermiyor (geçerli ilke: ${politica}); bu yüzden Oh My Posh görünmüyor.`,
      politicaDirectiva:
        'Bu ilke kuruluşunuzun bir ilkesiyle belirlenmiş: WolfCore Dev bunu değiştiremez.',
      politicaCorregir: 'Profilime izin ver (RemoteSigned, yalnızca kullanıcım)',
      politicaExplica:
        'İlke, yalnızca kullanıcınız için (yönetici olmadan) RemoteSigned olarak değiştirilecek: profil gibi kendi betikleriniz çalışabilecek, internetten indirilen betikler ise imza istemeye devam edecek. Bilgisayarda veya diğer kullanıcılarda hiçbir şey değişmez.',
      politicaSi: 'Evet, kullanıcım için değiştir',
      politicaHecha:
        'Tamam: PowerShell artık profilinizi çalıştırabilir. Denetlemek için yeni bir terminal açın.',
      politicaSigue:
        'İlke hâlâ profili engelliyor: bilgisayardaki başka bir kural belirliyor olabilir. Yeni bir terminalde deneyin.',
      fuenteInstalar: 'Meslo yazı tipini yükle',
      fuenteInstalando: 'Yazı tipi yükleniyor…',
      fuenteInstalada:
        'Yazı tipi yüklendi. Terminal ayarlarınızda «MesloLGM Nerd Font» seçin ve yeni bir terminal açın.',
      fuenteAviso:
        "Düğme, GitHub'daki resmî Nerd Fonts projesinden Meslo yazı tipini (Nerd Font) Oh My Posh ile indirir ve yönetici olmadan yalnızca kullanıcınız için yükler. İnternet gerekir.",
      fuenteSitio: "nerdfonts.com'u aç",
      abrirTerminal: 'Terminali aç',
      intro:
        'Oh My Posh, PowerShell’de renkli ve Git bilgili bir komut istemi gösterir. WolfCore Dev onu resmî sürümden indirir (doğrulanmış parmak iziyle) ve profilinize yalnızca işaretli tek bir blok yazar; önizleme ve yedek ile birlikte.',
      programa: 'Program',
      instalado: (version: string) => `Yüklü (sürüm ${version})`,
      noInstalado: 'Yüklü değil',
      alterado:
        'Dosya yüklendikten sonra değişti, bu yüzden kullanılmayacak. Lütfen yeniden yükleyin.',
      instalar: 'Oh My Posh’u yükle',
      instalando: 'Yükleniyor…',
      perfil: 'PowerShell profili',
      perfilNoInstalado: 'yüklü değil',
      vistaPrevia: 'Profil önizlemesi',
      sinCambios: 'Değişiklik yok: profil zaten böyle.',
      poner: 'Profile yaz',
      quitar: 'Bloğu kaldır',
      aplicado: 'Profil güncellendi. Görmek için yeni bir terminal açın.',
      copia: (ruta: string) => `Önceki profilin yedeği: ${ruta}`,
      fuente: 'Nerd Font yazı tipi',
      fuenteDetectada: 'Bu bilgisayarda bir Nerd Font yüklü.',
      fuenteNo: 'Nerd Font bulunamadı: olmadan Oh My Posh simgeleri kutu olarak görünür.',
      fuenteGuia:
        "Elle yapmayı tercih ederseniz bu komutu PowerShell'de (yönetici olmadan) çalıştırın veya nerdfonts.com'dan bir yazı tipi indirin. Ardından terminal ayarlarınızda seçin.",
      nota: 'WolfCore Dev profilinizi asla çalıştırmaz: yalnızca WolfCore Dev işaretleri arasına bloğu yazar, geri kalanı olduğu gibi kalır.',
      hayBloque: 'Bu profilde zaten WolfCore Dev bloğu var.',
    },
    conversor: {
      motorAyudaResumen: "WolfCore Dev'in kendi yaptıkları ve LibreOffice'in eklediği",
      necesitaMotor: 'LibreOffice gerekir',
      aproximada: 'Düzen değişebilir',
      variasPaginas: 'Çok sayfalı bir PDF, sayfa başına bir görüntü içeren .zip olarak kaydedilir.',
      avisoMotor:
        'Bu dönüştürme için LibreOffice gerekir. Aşağıdan indirin (isteğe bağlı motor) veya başka bir dönüştürme seçin.',
      cancelar: 'Dönüştürmeyi iptal et',
      pdfTitulo: 'PDF araçları',
      pdfAyuda:
        'Her şey bu bilgisayarda yapılır ve her zaman yeni bir dosya oluşturulur: orijinallere dokunulmaz.',
      unir: 'PDF birleştir',
      unirAyuda: "Birden çok PDF'yi liste sırasıyla tek dosyada birleştirir.",
      dividir: 'PDF böl',
      dividirAyuda: "PDF'yi sayfa veya aralığa göre böler; birden çok parça .zip içinde gelir.",
      comprimir: 'PDF sıkıştır',
      comprimirAyuda:
        'Daha hafif olarak yeniden kaydeder; daha küçük olmazsa hiçbir şey oluşturmaz.',
      rotar: 'PDF döndür',
      rotarAyuda: 'Tüm sayfaları veya yalnızca belirttiklerinizi döndürür.',
      agregarPdf: 'PDF ekle',
      subir: 'Yukarı',
      bajar: 'Aşağı',
      paginas: 'Sayfalar (isteğe bağlı)',
      paginasAyuda: "Örneğin 1-3, 5. Boş: tüm sayfalar (Böl'de sayfa başına bir parça).",
      grados: 'Döndürme',
      unirBoton: 'Birleştir ve kaydet…',
      dividirBoton: 'Böl ve kaydet…',
      rotarBoton: 'Döndür ve kaydet…',
      motorTitulo: 'LibreOffice motoru (isteğe bağlı)',
      motorSistema: 'Bu bilgisayarda kurulu LibreOffice kullanılıyor.',
      motorPropio: (v: string) => `WolfCore Dev'in indirdiği LibreOffice kullanılıyor (${v}).`,
      motorNinguno:
        "LibreOffice motoru yok: yalnızca WolfCore Dev'in kendi yaptığı dönüştürmeler var.",
      motorAyuda:
        "Motor olmadan WolfCore Dev kendi başına şunları yapar: Word'den HTML, Markdown ve metne; Excel ile CSV arasında; Markdown ve HTML'den PDF'ye; PDF'den metin, JPG ve PNG'ye; görüntüler arasında. LibreOffice ile şunlar eklenir: Word'den PDF ve ODT'ye, Excel'den PDF, ODS ve HTML'ye, PowerPoint'ten PDF'ye, ODS'den Excel, PDF ve CSV'ye, PDF'den Word'e (düzen değişebilir).",
      motorOficial:
        "The Document Foundation'ın resmî MSI dosyası indirilir, SHA-256 parmak izi doğrulanır ve kurulmadan açılır (yönetici gerekmez).",
      motorDescargar: (mb: number) => `LibreOffice'i indir (${mb} MB)`,
      motorDescargando: 'İndiriliyor ve hazırlanıyor… birkaç dakika sürebilir.',
      motorQuitar: 'İndirilen motoru kaldır',
      motorListo: 'LibreOffice dönüştürmeye hazır.',
      motorQuitado: 'Motor kaldırıldı.',
      cuadriculaGrados90: '90° sağa',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° sola',
      avisoLibreOfficeResumen: 'Bu dönüştürme, kurulu olan LibreOffice’i kullanır',
    },
    bom: {
      explicacionResumen:
        'Hangi dosyaların BOM içerdiğini gösterir ve temizlemeden önce kopya saklar',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `“${nombre}” geçerli bir ad veya IP değil: aksansız harfler, rakamlar ve tire kullanın (boşluk veya simge olmadan).`,
      comodinInvalido: (nombre: string): string =>
        `“${nombre}” geçerli bir joker karakter değil: başta *. kullanın ve iki veya daha fazla parçalı bir alan adı yazın (örneğin *.sitem.test).`,
      ipInvalida: (nombre: string): string =>
        `“${nombre}” geçerli bir IP değil: her sayı 0 ile 255 arasındadır.`,
      demasiadoLargo: (nombre: string): string =>
        `“${nombre}” çok uzun: toplamda en çok 253 karakter, noktalar arasındaki her parça için en çok 63.`,
      sinCa:
        'WolfCore Dev sertifika otoritesi (CA) eksik: sertifika oluşturabilmek için önce yükleyin.',
      instalarCa: 'CA’yı yükle',
      explicacionResumen: 'Bir sertifikayı WolfCore Dev yerel CA’sı ile imzalar',
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          "Bu klasörü yönetici izni olmayan bir program değiştirebilir; sistem PATH'ine eklemek risklidir.",
        abrirRespaldo: 'Yedeği öneri olarak aç',
        respaldoAjeno:
          'Bu yedek önceki bir oturuma ait; tek tıkla uygulanmaz. Öneri olarak açıp normal yoldan kaydedin (önizleme, «Evet» ve yönetici izni).',
        rutaRealDe: 'Gerçek yol: {ruta}',
        deshacerVista: 'Onaylarsanız şu kaydedilecek:',
        razones: {
          vacia: 'boş',
          punto_y_coma: '“;” içeriyor',
          comillas: 'tırnak içeriyor',
          control: 'denetim karakterleri içeriyor',
          caracteres: 'geçersiz karakterler içeriyor (< > | ? *)',
          porcentaje: 'eşi olmayan bir “%”',
          larga: 'çok uzun',
        },
        ayuda:
          'Her satır PATH’teki bir klasördür. “Değer” kayıtlı olandır (%DEĞİŞKENLER% ile), “Gerçek yol” genişletilmiş sonuçtur. “Kaydet”e basana kadar değişiklikler kaydedilmez.',
        ambitoUsuario: 'Kullanıcı',
        ambitoSistema: 'Sistem',
        sistemaAviso:
          'Sistem PATH’i bu bilgisayarın tüm kullanıcılarını etkiler. Burada yalnızca görüntülenir: değiştirmek için “Düzenle”ye basın, kaydederken “Evet” ile onaylayın ve Windows yönetici iznini kabul edin.',
        editarSistema: 'Düzenle',
        colValor: 'Değer',
        colReal: 'Gerçek yol',
        colEstado: 'Durum',
        noExiste: 'Yok',
        repetida: 'Tekrar',
        sinVariable: 'Tanımsız değişken',
        red: 'Ağ yolu (denetlenmez)',
        subir: 'Yukarı',
        bajar: 'Aşağı',
        editar: 'Düzenle',
        borrar: 'Kaldır',
        aceptar: 'Tamam',
        anadirCarpeta: 'Klasör ekle…',
        anadirEscrita: 'Veya bir yol ya da %DEĞİŞKEN%\\klasör yazın',
        anadir: 'Ekle',
        quitarInexistentes: 'Olmayanları kaldır ({n})',
        quitarRepetidas: 'Tekrarları kaldır ({n})',
        recargar: 'Yeniden yükle',
        abrirVariables: 'Ortam Değişkenlerini aç',
        resultado: 'Sonuç',
        longitud: '{max} karakterin {n} tanesi',
        longitudAviso: '{n} karakteri aşıyor: bazı eski programlar bunu keser.',
        excede: 'En çok {n} karakteri aşıyor: kaydedilemez. Girdileri kaldırın.',
        cambios: 'Değişiklikler',
        agregada: 'Eklendi',
        quitada: 'Kaldırıldı',
        movida: 'Taşındı',
        sinCambios: 'Kaydedilmemiş değişiklik yok.',
        invalida: 'Geçersiz girdi: {razon}',
        guardar: 'Kaydet',
        cancelar: 'İptal',
        deshacer: 'Son kaydı geri al',
        respaldoFecha: 'Son yedek: {fecha}',
        guardado: 'Kaydedildi. Önceki değerin tarihli bir yedeği alındı.',
        terminales: 'Zaten açık olan terminaller değişikliği görmez: yeni bir terminal açın.',
        sistemaTitulo: 'SİSTEM PATH’i değiştirilsin mi?',
        sistemaTexto:
          'Bu bilgisayarın tüm kullanıcılarını etkiler. Windows yönetici izni isteyecek. Önce geçerli değerin tarihli bir kopyası kaydedilir ve buradan geri alabilirsiniz.',
        sistemaSi: 'Evet, sistem PATH’ini değiştir',
        deshacerTitulo: 'Son kayıt geri alınsın mı?',
        deshacerTexto:
          '{fecha} tarihli yedeğin değeri geri yüklenecek. Geçerli değer de yedeklenir, böylece yeniden geri alabilirsiniz.',
        deshacerSi: 'Evet, geri al',
        vacio: 'PATH boş.',
      },
      discos: {
        repuestoValor: '{n} % (üretici alarm eşiği: {u} %)',
        ficha: {
          estimadoWolf: 'WolfCore tahmini',
          estados: {
            ok: 'Normal',
            atencion: 'Dikkat',
            critico: 'Kritik',
            sinDato: 'Veri yok',
          },
          recomendacion: {
            excelente: 'Yapılacak bir şey yok. Olağan yedeklerinizi sürdürün.',
            buena: 'Önemli verileri yedeklemeye devam edin ve bu ekranı ara sıra kontrol edin.',
            regular: 'Yakında bir yedek alın ve bu diski daha sık kontrol edin.',
            mala: 'Önemli her şeyi hemen yedekleyin ve değiştirmeyi planlayın.',
            noDisponible:
              'Veri olmadan somut bir öneri yapılamaz; her zamanki gibi yedek almaya devam edin.',
          },
          explicacion: {
            excelente: 'Disk çok iyi durumda: Windows bir sorun görmüyor ve aşınma belirtisi yok.',
            buena:
              'Disk iyi çalışıyor. Kullanımdan kaynaklanan normal bir aşınma var, ancak endişe verici bir şey yok.',
            regular:
              'Diskte uyarılar var (aşınma, sıcaklık veya hatalar). Hâlâ çalışıyor ama izlenmesi gerekir.',
            mala: 'Diskte ciddi arıza belirtileri var. Her an çalışmayı durdurabilir.',
            noDisponible:
              'Windows bu diski değerlendirmek için yeterli veri vermedi. Yönetici izniyle okumayı deneyebilirsiniz.',
          },
          niveles: {
            excelente: 'Mükemmel',
            buena: 'İyi',
            regular: 'Orta',
            mala: 'Kötü',
            noDisponible: 'Kullanılamıyor',
          },
          salud: 'Sağlık',
          rendimiento: 'Performans',
          estimado: 'Tahmini',
          tiempoEncendido: 'Açık kalma süresi (gün)',
          escrito: 'Toplam yazılan veri',
          escritoMotivo:
            'Windows, tam bir S.M.A.R.T. okuyucu olmadan bu değeri vermez. Bu araç bunu almak için hiçbir şey kurmaz ve ek izin istemez.',
          vidaRestante: 'Tahmini kalan ömür (yıl)',
          vidaAgotada: 'Tükenmiş',
          vidaSinBase: 'Henüz tahmin edilemiyor: ölçülen aşınma %0 veya veri eksik.',
          vidaHdd: 'Geçerli değil: sabit disk aşınma bilgisi vermez.',
          vidaUsada: 'Kullanılan ömür',
          estimacion:
            'Sağlık ve performans, Windows’un verdiği bilgilerden (durum, sıcaklık, hatalar ve aşınma) hesaplanan yaklaşık tahminlerdir. Üreticinin bir değeri veya hız testi değildir.',
          rendimientoSin: 'Sıcaklık veya hata okuması olmadan tahmin için bir temel yoktur.',
          atributos: 'Windows’un verdiği öznitelikler (S.M.A.R.T. benzeri)',
          colAtributo: 'Öznitelik',
          colValor: 'Değer',
          colEstado: 'Durum',
        },
        titulo: 'Disk sağlığı',
        intro:
          'Windows’a göre her diskin durumu; hiçbir şey kurmadan. Salt okunur: disklerde hiçbir şey değiştirilmez.',
        actualizar: 'Yenile',
        leerAdmin: 'Yönetici izinleriyle oku',
        leerAdminAyuda:
          'Windows, izninizi (UAC) yalnızca bu düğmeye bastığınızda ister. Yalnızca veri okur ve hiçbir zaman kendiliğinden çalışmaz.',
        sinDiscos: 'Windows herhangi bir fiziksel disk bildirmedi.',
        numeroDisco: 'Disk {n}',
        unidades: 'Sürücüler: {u}',
        sinUnidades: 'Sürücü harfi yok',
        formato: {
          particion: 'Bölüm tablosu',
          sistemaArchivos: 'Dosya sistemi',
          ayuda: {
            gpt: 'GPT modern biçimdir: 2 TB’tan büyük diskleri ve çok sayıda bölümü destekler; UEFI ile açılan bilgisayarlar bunu kullanır.',
            mbr: 'MBR eski biçimdir: yalnızca 2 TB’a ve 4 birincil bölüme kadar kullanır; klasik BIOS ile açılan bilgisayarlar bunu kullanır.',
            raw: 'RAW: disk başlatılmamış (henüz bölüm tablosu yok).',
          },
        },
        datosWolf: 'WolfCore Dev verileri',
        proyectos: 'Projeler',
        tipoDesconocido: 'Tür belirtilmedi',
        veredictos: {
          bien: 'İyi',
          atencion: 'Dikkat',
          critico: 'Kritik',
          no_disponible: 'Kullanılamıyor',
        },
        motivos: {
          repuesto_bajo:
            "NVMe'nin kullanılabilir yedeği %{repuesto} değerine düştü (üretici alarmı %{umbralRepuesto}).",
          errores_medio: 'NVMe sürücüsü {medio} ortam ve veri bütünlüğü hatası kaydetmiş.',
          aviso_nvme:
            'NVMe sürücüsü kendi kritik uyarısını verdi (düşük yedek, sıcaklık, bozulmuş güvenilirlik veya salt okunur).',
          estado_warning: 'Windows “Warning” (uyarı) durumunu bildiriyor.',
          estado_unhealthy: 'Windows “Unhealthy” (sağlıksız) durumunu bildiriyor.',
          estado_operacional: 'Çalışma durumu bir arızaya işaret ediyor ({estado}).',
          errores_sin_corregir: 'Düzeltilmemiş hatalar var (okuma: {lectura}, yazma: {escritura}).',
          prediccion_fallo: 'Disk bir arıza öngörüyor (SMART).',
          desgaste: '%{desgaste} aşınma (eşik: %{umbral}).',
          temperatura: 'Sıcaklık {temperatura} °C (sınır: {limite} °C).',
          errores_corregidos_suben:
            'Düzeltilen okuma hataları önceki okumaya göre arttı (toplam {cantidad}).',
        },
        contadores: {
          repuesto: 'Kullanılabilir yedek (NVMe)',
          usoVida: 'Kullanılan ömür (NVMe)',
          erroresMedio: 'Ortam ve bütünlük hataları (NVMe)',
          datosLeidos: 'Toplam okunan veri (NVMe)',
          apagados: 'Güvenli olmayan kapanmalar (NVMe)',
          temperatura: 'Sıcaklık',
          desgaste: 'Aşınma',
          lecturaCorregidos: 'Düzeltilen okuma hataları',
          lecturaNoCorregidos: 'Düzeltilmemiş okuma hataları',
          escrituraCorregidos: 'Düzeltilen yazma hataları',
          escrituraNoCorregidos: 'Düzeltilmemiş yazma hataları',
          horas: 'Açık kalma saati',
          prediccion: 'Arıza öngörüsü',
        },
        noDisponible: 'Kullanılamıyor',
        noDisponibleMotivo: 'Kullanılamıyor ({motivo})',
        motivoSin: {
          admin: 'yönetici izinleri gerekiyor',
          bus: 'bu bağlantı türü (USB veya RAID) sayaçları sunmuyor',
          no_soportado: 'disk veya denetleyicisi bunları desteklemiyor',
          no_leidos: 'Windows değer döndürmedi',
        },
        prediccionSin: {
          sin_acceso: 'yönetici izinleri gerekiyor',
          no_disponible: 'bu bilgisayar bunu sunmuyor',
        },
        prediccionSinFallo: 'Arıza beklenmiyor',
        prediccionFallo: 'Arıza bekleniyor',
        bienSoloEstado: 'İyi (yalnızca Windows’un bildirdiği durum)',
        noAplicaHdd: 'Uygulanamaz (HDD)',
        ultimoDatoAdmin: 'Yönetici izinleriyle alınan son veri: {fecha}',
        ultimoDatoContadores: 'Sayaçlardan alınan son veri: {fecha}',
        horasValor: '{n} sa',
        criterios: {
          titulo: 'Değerlendirme nasıl belirlenir?',
          critico:
            'Kritik: Windows Warning veya Unhealthy durumunu ya da bir çalışma arızasını bildiriyor, düzeltilmemiş hatalar var veya disk bir arıza öngörüyor.',
          atencion:
            'Dikkat: %{desgaste} veya daha fazla aşınma, üreticinin en yüksek değerinin üzerinde sıcaklık (o yoksa SSD ve NVMe için {ssd} °C ve üzeri, HDD için {hdd} °C ve üzeri) ya da önceki okumaya göre artan düzeltilmiş okuma hataları.',
          bien: 'İyi: Healthy durumu ve yukarıdakilerin hiçbiri yok.',
          noDisponible: 'Kullanılamıyor: Windows o disk için yeterli veri vermedi.',
        },
        sinAdmin: {
          titulo: 'Bazı verileri yalnızca yönetici görebilir',
          texto:
            'Windows; sıcaklığı, çalışma saatlerini ve okuma hatalarını yalnızca yönetici izinli bir programa verir. Bu yüzden “Performans” ve diğer veriler “Kullanılamıyor” görünür. Bu bir disk arızası değildir.',
          conocido:
            'Bu izinler olmadan da bilinenler: model, tür, bağlantı, boyut, bölümler ve sağlık durumu (yukarıda).',
        },
        leidoAdmin: 'Veriler yönetici izinleriyle okundu.',
        requiereAdminAviso:
          'Bazı veriler yönetici izinleri gerektirir. Bunları yukarıdaki düğmeyle okuyabilirsiniz: Windows izninizi yalnızca o zaman ister.',
        nota: 'Bu okuma yol göstericidir, garanti vermez: iyi bir işaret arızayı önlemez. Önemli olanların yedeğini bulundurun.',
        privacidad: 'Seri numaraları ve benzersiz tanımlayıcılar ne okunur ne de gösterilir.',
      },
      eventosDisco: {
        titulo: 'Disk olayları',
        intro:
          'Windows System günlüğündeki, son {dias} güne ait disklerle ilgili kayıtlar. Salt okunur.',
        actualizar: 'Olayları yenile',
        copiar: 'Olayları kopyala',
        copiado: 'Olaylar kopyalandı',
        vacio: 'Son {dias} günde disk olayı yok.',
        sinDisco: 'Disk belirtilmedi',
        disco: 'Disk {n}',
        unidad: 'Sürücü {u}',
        gravedad: {
          info: 'Bilgi',
          aviso: 'Uyarı',
          critico: 'Kritik',
        },
        explicaciones: {
          disco_7: 'Diskte bozuk bir blok var.',
          disco_11: 'Denetleyici diskte bir hata algıladı.',
          disco_51: 'Bir disk belleği işlemi sırasında diskte hata oluştu.',
          disco_52: 'Disk, arızalanacağını öngörüyor.',
          disco_55: 'Bir sürücünün dosya sisteminde bozulma algılandı.',
          disco_129:
            'Disk denetleyicisi yanıt vermediği için Windows onu sıfırlamak zorunda kaldı.',
          disco_98: 'Windows birimi denetledi ve birim sağlıklı.',
          disco_140: 'Sistem, birimin işlem günlüğüne veri yazamadı; veri bozulması olabilir.',
          disco_153: 'Bir disk işlemi başarısız oldu ve yeniden denendi.',
          disco_157: 'Disk beklenmedik şekilde bağlantıyı kaybetti.',
        },
        tope: 'En fazla {n} olay gösterilir.',
        cabeceraCopia: 'Disk olayları (son {dias} gün)',
      },
      equipo: {
        titulo: 'Bilgisayarım',
        copiarResumen: 'Özeti kopyala',
        resumenCopiado: 'Özet kopyalandı',
        privacidad: 'Özet seri numarası veya benzersiz tanımlayıcı içermez.',
        desconocido: 'bilinmiyor',
        sinGpu: 'Algılanmadı',
        so: 'İşletim sistemi',
        cpu: 'İşlemci',
        ram: 'Bellek (RAM)',
        gpu: 'Ekran kartı',
        placa: 'Anakart',
        disco: 'Sürücü {u}',
        compilacion: 'derleme {n}',
        nucleosHilos: '{n} çekirdek, {h} iş parçacığı',
        ramDetalle: 'toplam {total}, boş {libre}',
        vram: '{v} VRAM',
        discoDetalle: '{total} içinde {libre} boş',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Bilgisayar özeti · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Bilgisayar özeti · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: 'Elektronik tablo',
        word: 'Metin belgesi',
        powerpoint: 'Sunum',
        pdf: 'PDF belgesi',
        imagen: 'Görüntü',
        audio: 'Ses',
        video: 'Video',
        comprimido: 'Sıkıştırılmış dosya',
        codigo: 'Kod',
        texto: 'Metin',
        ejecutable: 'Program veya betik',
        basedatos: 'Veritabanı',
        carpeta: 'Klasör',
        otro: 'Dosya',
      },
      cambiar: 'Dosyayı değiştir',
      sueltaOtro: 'Veya başka bir dosya ya da klasörü buraya bırakın.',
      zona: 'Bilgilerini görmek için bir dosyayı veya klasörü buraya bırakın. Yalnızca okunur: hiçbir şey değiştirilmez.',
      soltarEnVentana: 'Bilgileri görmek için bırakın',
      ruta: 'Yol',
      mime: 'MIME türü',
      creado: 'Oluşturulma',
      accedido: 'Son erişim',
      atributos: 'Öznitelikler',
      soloLectura: 'Salt okunur',
      oculto: 'Gizli',
      ninguno: 'Yok',
      dimensiones: 'Boyutlar',
      sensible: 'Hassas dosya: ayrıntıları gösterilir, içeriği asla gösterilmez.',
      esArchivo: 'Dosya',
      esCarpeta: 'Klasör',
      tamanoTotal: 'Toplam boyut',
      archivos: 'Dosyalar',
      carpetas: 'Alt klasörler',
      analizando: 'Klasör çözümleniyor…',
      cancelar: 'İptal',
      cancelado: 'Çözümleme iptal edildi.',
      abrirDisco: 'Disk kullanımında aç',
      incompleto:
        'Bazı öğeler sayılmadı: bağlantılar, erişimi reddedilenler veya çok büyük klasörler.',
      raizUnidadTitulo: 'Sürücünün tamamı analiz edilsin mi?',
      raizUnidadTexto:
        '{ruta} sürücüsünün tamamını analiz etmek üzeresiniz. Tüm içeriği taradığı için uzun sürebilir. Devam edilsin mi?',
      raizUnidadAnalizar: 'Analiz et',
    },
    chmod: {
      permisos: 'İzinler',
      propietario: 'Sahip',
      grupo: 'Grup',
      otros: 'Diğerleri',
      leer: 'Okuma (r)',
      escribir: 'Yazma (w)',
      ejecutar: 'Çalıştırma (x)',
      especiales: 'Özel bitler',
      setuid: 'setuid: sahibin izinleriyle çalışır',
      setgid:
        'setgid: grubun izinleriyle çalışır; bir klasörde, içinde yeni oluşturulanlar grubu devralır',
      sticky: 'sticky: klasörde yalnızca sahibi silebilir',
      habituales: 'Sık kullanılan değerler',
      octal: 'Sekizlik (octal)',
      simbolico: 'Sembolik',
      octalInvalido: '0 ile 7 arasında 3 veya 4 rakam girin (örneğin 755).',
      simbolicoInvalido: 'rwxr-xr-x gibi 9 karakter girin.',
      ejemplo: 'Örnek',
      archivo: 'Dosya adı',
      archivoPorDefecto: 'dosya',
      nota: 'Windows’ta geçerli değildir; Linux ve macOS sunucuları içindir.',
      avisoOtros:
        'Sunucudaki herhangi bir kullanıcı bunu değiştirebilir: «diğerleri» için yazma izni vermekten kaçının.',
    },
    lista: {
      ...p8Tr.lista,
      terminalRemota: terminalRemotaTr.lista,
      grabadorTerminal: r21Tr.terminal.lista,
      grabadorVoz: r21Tr.voz.lista,
      agenda: agendaTr.lista.agenda,
      reloj: agendaTr.lista.reloj,
      editorPdf: editoresTr.lista,
      utilidadesTerminal: piezasTerminalTr.lista,
      github: r19Tr.githubFicha,
      editarIa: r19Tr.editarIaFicha,
      crearImagenes: r19Tr.crearImagenesFicha,
      revisarProyecto: r19Tr.revisarFicha,
      saludDiscos: {
        nombre: 'Disk sağlığı',
        descripcion: 'Her diskin durumu, olayları ve kararın nasıl verildiği.',
      },
      analizadorUrl: {
        nombre: 'URL çözümleyici',
        descripcion:
          "Bir URL'yi parçalarına ayırın, parametrelerini düzenleyin, izleme ve şüpheli bağlantıları tespit edin; hepsi bu bilgisayarda.",
      },
      areaJuego: {
        nombre: 'Kod oyun alanı',
        descripcion: p11eTr.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Sesten metne',
        descripcion:
          'whisper.cpp ile bir sesi veya kendi sesinizi yazıya dökün; bu bilgisayardan dışarı hiçbir şey gönderilmez.',
      },
      textoAVoz: {
        nombre: 'Metinden sese',
        descripcion:
          'Bu bilgisayarda sherpa-onnx ile çalışan doğal sinirsel seslerle bir metni dinleyin.',
      },
      imagenATexto: {
        nombre: 'Görüntüden metne (OCR)',
        descripcion:
          'Tesseract ile bir görüntü veya ekran görüntüsündeki metni okuyun; bu bilgisayardan dışarı hiçbir şey gönderilmez.',
      },
      descomprimir: {
        nombre: 'Arşivden çıkar',
        descripcion:
          'Bir sıkıştırılmış dosyayı (ZIP, 7z, RAR, tar.gz…) açın, içeriğini görün ve kötü amaçlı arşivlere karşı korumayla çıkarın.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Linux dağıtımları ve içlerinde bir terminal.',
      },
      portapapeles: r21Tr.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Test makinesi',
        descripcion:
          'Kapatınca silinen tek kullanımlık bir makinede deneyin. Windows’ta Windows Sandbox, Linux’ta QEMU, macOS’ta UTM veya QEMU kullanılır.',
      },
      edicionWindows: {
        nombre: "Home'dan Pro'ya",
        descripcion: "Windows sürümü ve Pro'ya geçiş için resmi kılavuz.",
      },
      ohMyPosh: {
        nombre: 'Terminali özelleştir',
        descripcion:
          'Nerd Font yazı tipi, Oh My Posh teması ve Windows Terminal görünümü; Linux ve macOS rehberi.',
      },
      chmod: {
        nombre: 'chmod izinleri',
        descripcion:
          'Onay kutuları, sekizlik ve sembolik gösterim; Linux ve macOS sunucuları için.',
      },
      inspectorHttp: {
        nombre: 'Webhook denetleyicisi',
        descripcion: 'HTTP isteklerini ve webhook’ları yerel bir adreste alın ve inceleyin.',
      },
      clienteHttp: {
        nombre: 'HTTP istemcisi',
        descripcion: "API'leri deneyin: istekler, ortamlar, koleksiyonlar ve geçmiş.",
      },
      captura: {
        nombre: 'Ekran yakalama',
        descripcion:
          'Bir bölgeyi, pencereyi veya ekranı yakalayıp hızlıca düzenleyin ya da videoya kaydedin.',
      },
      guiaTuneles: {
        nombre: 'Tünel kılavuzu',
        descripcion: 'Cloudflare ve ngrok adım adım, kopyalanabilir komutlarla.',
      },
      guiaHttp: {
        nombre: 'HTTP kılavuzu',
        descripcion: 'Durum kodları ve yöntemler; arama ve örneklerle.',
      },
      guiaGit: {
        nombre: 'Git ve GitHub kılavuzu',
        descripcion:
          'Komutlar ve iş akışları; güvenle alıştırma yapabileceğiniz bir laboratuvarla.',
      },
      limpiezaDisco: {
        nombre: 'Disk temizliği',
        descripcion:
          'Geçici dosyaları ve yeniden üretilebilir önbellekleri çözümleyin ve silin; önizleme ve onayla.',
      },
      editor: {
        nombre: 'Kod düzenleyici',
        descripcion:
          'Metin dosyalarını söz dizimi vurgulama, yedek kopya ve onaylı kaydetmeyle düzenleyin.',
      },
      compartir: {
        nombre: 'Klasör veya dosya paylaş',
        descripcion:
          'Bir klasörü veya dosyayı geçici, salt okunur bir bağlantıyla internette yayınlayın.',
      },
      miRed: {
        nombre: 'Ağım',
        descripcion:
          'Bu bilgisayarın paylaştığı klasörler, yerel ağdaki cihazlar ve hız testi. Uzaktan denetim yoktur.',
      },
      usoDisco: {
        nombre: 'Disk kullanımı',
        descripcion:
          'Bir sürücüde veya klasörde yeri neyin kapladığı: ağaç, en büyük dosyalar ve klasörler, uzantıya göre.',
      },
      diffCarpetas: {
        nombre: 'Klasör karşılaştırma',
        descripcion:
          'İki klasörü karşılaştırır: yalnızca birinde olanlar, yalnızca diğerinde olanlar ve farklı olanlar; her dosyanın farkıyla.',
      },
      contrasenas: {
        descripcion:
          'Güçlü parolalar oluşturun ve bir parolanın gücünü ölçün; hiçbir şey bilgisayardan çıkmaz.',
      },
      nit: {
        nombre: 'NIT kontrol hanesi',
        descripcion:
          'Kolombiya NIT’inin (DIAN) kontrol hanesini hesaplayın ve tam NIT’i kopyalayın.',
      },
      listaComas: {
        nombre: 'Liste ↔ virgül',
        descripcion:
          'Bir listeyi (Excel sütunu gibi satır başına bir öğe) SQL için virgülle ayrılmış değerlere ve tersine dönüştürün.',
      },
    },
    secciones: {
      codigo: 'Kod',
      red: 'Ağ',
      seguridad: 'Güvenlik',
      archivos: 'Dosyalar ve medya',
      sistema: 'Sistem',
    },
    tarjetas: {
      ...p8Tr.tarjetas,
      clienteHttp: {
        nombre: 'HTTP istemcisi',
        descripcion:
          'API’leri test edin ve webhook alın: istekler, koleksiyonlar, geçmiş ve denetleyici.',
      },
      comparar: { nombre: 'Karşılaştır', descripcion: 'Metinler ve klasörler: farklar yan yana.' },
      qr: {
        nombre: 'QR',
        descripcion:
          'Bir metinden veya bağlantıdan ya da başkalarının Wi-Fi ağınıza katılabilmesi için.',
      },
      guias: {
        nombre: 'Kılavuzlar',
        descripcion: 'HTTP, tüneller ve Git; örnekler ve kopyalanabilir komutlarla.',
      },
    },
    pestanas: {
      ...p8Tr.pestanas,
      diff: 'Metinler',
      diffCarpetas: 'Klasörler',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'İstemci',
      inspectorHttp: 'Webhook denetleyicisi',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Tüneller',
      guiaGit: 'Git',
      optimizarWindows: 'Ayarlar',
      inicioWindows: 'Başlangıç programları',
      appsWindows: 'Windows uygulamaları',
      servidoresDns: 'DNS sunucuları',
    },
    grabar: {
      ayuda:
        "WolfCore Dev'in kendi kaydedicisi yoktur: sisteminizde zaten bulunanı açar. Video, o aracın kaydettiği yere kaydedilir.",
      abrir: 'Kaydediciyi aç',
      abierta: "Ekran Alıntısı Aracı açıldı. Ekran alanını seçin ve Başlat'a basın.",
      noSePudo:
        'Ekran Alıntısı Aracı buradan açılamadı. Kılavuzdaki kısayollardan birini kullanın.',
      guiaTitulo: 'Sisteminizde nasıl kayıt yapılır',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Ekran Alıntısı Aracı ile kayıt yapmak için Win + Shift + R tuşlarına basın.',
            'Ekran Alıntısı Aracınız güncel değilse, Xbox Game Bar ile kayıt yapmak için Win + Alt + R tuşlarına basın.',
            'Kaydı, üstte beliren çubuktaki düğmeyle durdurun.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Yakalama çubuğunu açmak için Cmd + Shift + 5 tuşlarına basın.',
            'Tüm ekranı veya seçili bir bölümü kaydetmeyi seçin.',
            "Kaydet'e basın ve bitirmek için menü çubuğundaki durdurma düğmesine basın.",
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            "Her masaüstünde bir kaydedici bulunur: GNOME'da Ctrl + Alt + Shift + R; KDE'de Spectacle.",
            'Hiçbiri yoksa paket yöneticinizden OBS Studio veya SimpleScreenRecorder yükleyin.',
          ],
        },
      },
    },
    errores: {
      regex: (detalle) => (detalle ? `Geçersiz ifade: ${detalle}` : 'Geçersiz ifade.'),
      regexDetalle: {
        corchete: 'bir köşeli ayraç “[” kapatılmamış.',
        parentesis: 'bir parantez “(” kapatılmamış.',
        parentesisSobra: 'kapatan bir parantez “)” için açan parantez yok.',
        nadaQueRepetir: 'bir niceleyicinin (“*”, “+”, “?” veya “{}”) tekrarlayacağı bir şey yok.',
        barraAlFinal: 'desen ters eğik çizgiyle bitemez.',
        rangoInvertido: 'bir karakter sınıfındaki aralık ters (örneğin “z-a”).',
        cuantificador: '“{}” niceleyicisi eksik veya sayıları ters.',
        grupo: 'bir grubun adı veya biçimi geçerli değil.',
        escape: 'bir ters eğik çizgi kaçış dizisi geçerli değil.',
      },
    },
    busqueda: {
      excluir: 'Şunları da atla (virgülle ayırın)',
      incluirPesadas: 'Ağır klasörleri dahil et (node_modules, vendor, .git…)',
      contexto: 'Bağlam satırları',
      grupoNombres: (n) => `Ada göre (${n})`,
      grupoContenido: (n) => `İçeriğe göre (${n})`,
      carpeta: 'klasör',
      listaAria: 'Arama sonuçları',
      atajos:
        '↑ ↓ ile gezinin, düzenleyicide açmak için Enter, iptal etmek veya metne dönmek için Esc.',
      sensible: (n) => `Hassas dosya: ${n}. satırda eşleşme (içeriği gösterilmez).`,
      mostrarMas: (n) => `${n} tane daha göster`,
      linea: (n) => `satır ${n}`,
      sinGrupo: 'Bu grupta sonuç yok.',
      topeBytes: 'Okuma sınırına ulaşıldı: aramayı daraltın.',
    },
    compartir: {
      instaladores:
        'Programlar ve yükleyiciler (.exe, .msi), içeriğiyle gerçekten öyleyse 8 MB’ı aşsalar da paylaşılır.',
      navegadorBloquea:
        'Chrome, Edge ve SmartScreen, az bilinen adreslerden program (.exe, .msi) indirmeyi uyarabilir veya engelleyebilir: bu, indiren kişinin tarayıcısının bir korumasıdır, arıza değildir. İndiren kişi «Sakla»yı seçebilir veya siz programı bir .zip içinde gönderebilirsiniz.',
      clave: {
        pedir: 'Bağlantıya ek olarak kullanıcı adı ve parola iste',
        usuario: 'Kullanıcı adı',
        clave: 'Parola',
        generar: 'Yenisini üret',
        copiar: 'Parolayı kopyala',
        ayuda:
          'Bağlantıyı açan kişi, bu bilgileri isteyen bir tarayıcı kutusu görür. Bilgiler tünelden (HTTPS) şifreli gider ve WolfCore Dev bunları asla kayda yazmaz. Bağlantıyla birlikte değil, başka bir yolla paylaşın.',
      },
      explicacionResumen:
        'Bir klasörü veya dosyayı internette yayınlar: salt okunur ve geçici bağlantıyla',
      explicacion:
        "Bu bilgisayardaki bir klasörü veya dosyayı geçici bir bağlantıyla internette yayınlar. Salt okunurdur: bağlantıya sahip herkes görüntüleyip indirebilir, ancak yükleyemez veya bir şeyi değiştiremez. Bağlantı gizli bir kod taşır, seçtiğiniz zamanda sona erer ve WolfCore Dev'den çıktığınızda kapanır. .env dosyaları, anahtarlar, .git klasörü ve gerçek veri içeren siteler asla paylaşılmaz.",
      eleccion: 'Ne paylaşılacak',
      elegirCarpeta: 'Klasör seç…',
      elegirArchivo: 'Dosya seç…',
      elegido: 'Seçilen',
      duracion: 'Paylaşımı durdur',
      duraciones: { m15: '15 dakika', h1: '1 saat', h4: '4 saat', h24: '24 saat', d7: '7 gün' },
      recibir: {
        subcarpeta:
          'Bunun içinde yeni ve boş bir alt klasöre (tarih ve saatli «Recibidos») kaydedilir; içinde zaten olanların yanına asla kaydedilmez.',
        neutralizado: '.txt olarak yeniden adlandırıldı',
        neutralizadoAyuda:
          'Windows bu dosyayı yalnızca klasöre bakarken açar veya yorumlar (kısayollar, desktop.ini…): hiçbir şey yapmaması için .txt eklendi.',
        sinEspacio:
          'Diskte yeterli boş alan olmadığı için bir yükleme reddedildi (her zaman 1 GB veya %5 boş bırakılır).',
        avisoTunel:
          'Tünel her gönderimi sınırlayabilir: Hızlı Cloudflare ile yaklaşık 100 MB üzerindeki dosyalar, sınır daha yüksek olsa bile başarısız olabilir.',
        resumen: 'Geçici bağlantıyla bir klasör veya dosya yayımlar ya da başkalarından dosya alır',
        explicacion:
          '“Dosya al” ile bağlantı bunun yerine bir yükleme sayfası açar: bağlantıya sahip olan herkes, belirlediğiniz sınırlar dahilinde seçtiğiniz klasöre dosya gönderebilir. Adlar temizlenir, hiçbir şeyin üzerine yazılmaz, her dosya internetten gelmiş olarak işaretlenir (Windows onu bir indirme kadar dikkatli ele alır) ve yürütülebilir türler belirtilir. Alım da sona erer ve WolfCore Dev kapatılınca kapanır.',
        duracion: 'Almayı durdurma süresi',
        dejar: 'Almayı durdur',
        cierreAyuda:
          'Süresi dolunca veya toplam sınır dolunca kendiliğinden kapanır. Yer kalmışsa ama sonraki dosya sığmıyorsa, süresi dolana veya siz kapatana kadar açık kalır.',
        sinMarca: 'İnternet işareti yok',
        activar: 'Paylaşmak yerine dosya al',
        aviso:
          'Bağlantıya sahip herkes, belirlediğiniz sınırlar dahilinde seçtiğiniz klasöre dosya yükleyebilir. Gelenler virüs içerebilir: beklemediğiniz hiçbir şeyi, özellikle yürütülebilir olarak işaretlenenleri açmayın.',
        destino: 'Hedef klasör',
        elegirDestino: 'Hedef klasörü seç…',
        topeArchivo: 'Dosya başına sınır (MB)',
        topeTotal: 'Toplam sınır (MB)',
        topesAyuda:
          'Toplam sınıra veya bitiş saatine ulaşıldığında alım kendiliğinden kapanır. Adlar temizlenir ve hiçbir şeyin üzerine yazılmaz: ad zaten varsa (1), (2)… eklenir.',
        topeInvalido: 'Dosya başına sınır toplamdan büyük olamaz.',
        iniciar: 'Al…',
        vacioTitulo: 'Dosya alınmıyor',
        vacioTexto:
          'Size gönderilenlerin kaydedileceği klasörü seçin. Siz onaylayana kadar hiçbir şey açılmaz.',
        confirmarTitulo: 'İnternetten dosya al',
        confirmarPregunta: 'İnternette bir yükleme sayfası açılsın mı?',
        confirmarAviso: (dur: string, total: string) =>
          `Bağlantı hazır olduktan sonra ${dur} boyunca bağlantıya sahip herkes bu klasöre en fazla ${total} yükleyebilir.`,
        confirmarBoton: 'Yükleme sayfasını aç',
        activa: 'Dosyalar alınıyor',
        contador: (archivos: number, recibido: string, total: string) =>
          `Dosyalar: ${archivos} · ${recibido} / ${total}`,
        porArchivo: (max: string) => `dosya başına en fazla ${max}`,
        abrirCarpeta: 'Klasörü aç',
        recibidos: 'Alınan dosyalar',
        vacioRecibidos: 'Henüz bir şey gelmedi.',
        ejecutable: 'Yürütülebilir',
        ejecutableAyuda:
          'Yürütülebilir olarak işaretlenen dosyalar açıldığında kod çalıştırabilir: yalnızca bekliyorsanız ve gönderene güveniyorsanız açın.',
        col: { hora: 'Saat', nombre: 'Ad', tamano: 'Boyut' },
        finTope: 'Sınıra ulaşıldı: yükleme sayfası ve tünel kapatıldı.',
        venceFecha: (cuando: string, restan: string) => `${cuando} tarihinde sona erer (${restan})`,
      },
      tunel: 'Tünel',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (hızlı, hesapsız)',
        ngrok: 'ngrok (sizin belirtecinizle)',
      },
      ngrokSinToken: 'ngrok belirtecinizi gerektirir: bir sitenin tünel seçeneklerine kaydedin.',
      compartir: 'Paylaş…',
      modo: {
        enlace: 'Bağlantı (tünel)',
        ftp: 'Yerel ağda FTP',
        activo: 'Etkin',
        irFtp: 'Yerel ağda FTP ile paylaş',
      },
      ftp: {
        avisoTitulo: 'FTP şifrelenmez',
        aviso:
          'Kullanıcı adı, parola ve dosyalar ağda şifrelenmeden iletilir: ağdaki herkes görebilir. Yalnızca güvenilir ağlarda (ev veya ofis) kullanın. İnternet veya ortak ağlar için tünelli bağlantıyı kullanın.',
        explicacion:
          'Yalnızca paylaşım sürerken, bu sefere özel yeni bir kullanıcı adı ve parolayla bir FTP sunucusu açar. Yerel ağınızdaki bilgisayarlar bir FTP istemcisiyle (FileZilla, WinSCP veya Dosya Gezgini) bağlanır.',
        soloLectura:
          'Varsayılan olarak salt okunurdur: görülebilir ve indirilebilir, ancak hiçbir şey değiştirilemez veya silinemez.',
        permitirSubir: 'Dosya yüklemeye izin ver',
        permitirSubirAyuda:
          'Yüklenenler paylaşılan klasörün içinde yeni bir «Recibidos …» alt klasörüne gider: güvenli adlarla, hiçbir şeyin üzerine yazmadan, başka bir bilgisayardan geldiği işaretlenerek ve bu sınırlar içinde. Hiçbir şey silinmez veya yeniden adlandırılmaz.',
        subirSoloCarpeta: 'Yüklemeye izin vermek için bir klasör paylaşın.',
        iniciar: 'FTP ile paylaş…',
        abriendo: 'FTP açılıyor…',
        activa: 'Yerel ağda FTP ile paylaşılıyor',
        direccion: 'Adres',
        copiarDireccion: 'FTP adresini kopyala',
        usuario: 'Kullanıcı',
        clave: 'Parola',
        mostrarClave: 'Göster',
        ocultarClave: 'Gizle',
        qr: 'FTP adresinin QR kodu',
        qrAviso: 'Yalnızca adresi içerir: parola bağlanırken yazılır.',
        ayudaCliente:
          'Diğer bilgisayarda adresi Dosya Gezgini’nde veya bir FTP istemcisinde (pasif mod) açın ve kullanıcı adını ve parolayı yazın. Windows güvenlik duvarını sorarsa yalnızca özel ağlara izin verin.',
        subidaEn: (carpeta: string) => `«${carpeta}» klasörüne yükleme yapılabilir.`,
        confirmarTitulo: 'Yerel ağda FTP ile paylaşılsın mı?',
        confirmarPregunta: 'Yerel ağınızdaki bilgisayarlar bunu görebilecek ve indirebilecek:',
        confirmarAviso: (duracion: string) =>
          `Kullanıcı adı ve parolaya sahip olan herkes ${duracion} boyunca bağlanabilir. FTP şifrelenmez: yalnızca güvenilir bir ağda kullanın. Paylaşımı daha önce durdurabilirsiniz.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Kullanıcı adı ve parolaya sahip olan herkes ${duracion} boyunca bağlanabilir ve en fazla ${total} yükleyebilir. FTP şifrelenmez: yalnızca güvenilir bir ağda kullanın. Paylaşımı daha önce durdurabilirsiniz.`,
        confirmarBoton: 'FTP ile paylaş',
        fin: {
          vencio: 'FTP kapandı: süre doldu.',
          tope: 'FTP kapandı: alınabilecek sınıra ulaşıldı.',
        },
        finRed:
          'FTP kapatıldı: bilgisayar ağ değiştirdi (başka bir yerel IP) ve adres artık geçerli değildi. Yenisini almak için yeniden paylaşın.',
        entradaBloqueada: 'Çok fazla denemeden sonra adres 15 dk engellendi',
        intrusoPasv: 'Başka bir bilgisayar veri kanalını kullanmaya çalıştı (kesildi)',
        posibleIncompleto:
          'FTP toplam boyutu bildirmez: diğer bilgisayar yarıda koptuysa dosya eksik olabilir. Boyutunu özgün dosyayla karşılaştırın.',
        registroAyuda:
          'Ağınızdaki bilgisayarların girişleri, indirmeleri ve yüklemeleri (parola asla kaydedilmez).',
        registroVacio: 'Henüz kimse bağlanmadı.',
        entrada: 'Giriş',
        entradaFallida: 'Giriş reddedildi',
        vacio: {
          titulo: 'FTP ile paylaşılan bir şey yok',
          texto: 'Yerel ağınızdaki bilgisayarlarla paylaşmak için bir klasör veya dosya seçin.',
        },
      },
      sinFtp: 'FTP bir tünel üzerinden paylaşılmaz: şifrelenmemiştir ve tünel yalnızca HTTP taşır.',
      vacio: {
        titulo: 'Hiçbir şey paylaşılmıyor',
        texto:
          'Geçici bir herkese açık bağlantı almak için bir klasör veya dosya seçin. Siz onaylayana kadar hiçbir şey yayınlanmaz.',
      },
      grandes:
        "8 MB'tan büyük metin dosyaları veya türü bilinmeyen dosyalar tam olarak denetlenemediği için paylaşılmaz; görüntüler, ses, video ve paketler (zip, 7z, gz, pdf) paylaşılır. Listede işaretli görünürler.",
      comprimidos:
        'Sıkıştırılmış bir dosya (.zip, .7z, .gz) içine bakılmadan olduğu gibi paylaşılır: içinde bir .env dosyası veya anahtarlar varsa yayınlanırlar.',
      confirmar: {
        titulo: 'İnternette paylaş',
        pregunta: 'Bu internette yayınlansın mı?',
        rutaReal: 'Gerçek yol (bağlantılar çözümlenmiş)',
        ruta: 'Tam yol',
        aviso: (dur) =>
          `Bağlantı hazır olduğu andan itibaren ${dur} boyunca internette herkese açık olacak. Bağlantıya sahip herkes paylaşılanı görüntüleyip indirebilecek.`,
        boton: 'İnternette paylaş',
      },
      abriendo: 'Tünel açılıyor…',
      activa: 'Paylaşılıyor',
      enlace: 'Herkese açık bağlantı',
      copiar: 'Bağlantıyı kopyala',
      qr: 'Bağlantının QR kodu',
      vence: (hasta, restan) => `${hasta} saatinde sona erer (${restan})`,
      restan: (min) => (min <= 1 ? '1 dakikadan az' : `${min} dk`),
      dejar: 'Paylaşımı durdur',
      fin: {
        vencio: 'Süre doldu: sunucu ve tünel kapatıldı.',
        tunel: 'Tünel kapandı ve paylaşım durdu.',
      },
      registro: {
        titulo: 'Erişimler',
        ayuda: 'Son 200, yalnızca bellekte. Bağlantının gizli kodunu asla göstermezler.',
        vacioTitulo: 'Henüz erişim yok',
        vacioTexto: 'Biri bağlantıyı her açtığında burada görünecek.',
        col: { hora: 'Saat', ip: 'IP', ruta: 'Yol', codigo: 'Kod' },
        sinPermiso: '(doğru kod olmadan)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'Bağlantınız',
        ayuda:
          'Bu bilgisayarın ağa nasıl çıktığı. Bu bilgisayardan okunur, ağa hiçbir şey gönderilmez.',
        leyendo: 'Bağlantı okunuyor…',
        sinConexion: 'Bağlantı yok: hiçbir bağdaştırıcı ağa çıkamıyor.',
        tipos: {
          wifi: 'Wi-Fi',
          ethernet: 'Ethernet',
          vpn: 'VPN veya tünel',
          otro: 'Diğer bağlantı',
        },
        enUso: 'Kullanımda',
        copiarIp: 'IP’yi kopyala',
        velocidad: 'Bağlantı hızı',
        redWifi: 'Wi-Fi ağı',
        red: 'Ağ',
        mascara: 'Alt ağ maskesi',
        ipv6Local: 'Bağlantı yerel IPv6',
        puerta: 'Varsayılan ağ geçidi',
        dns: 'DNS sunucuları',
        asignacion: 'Atama',
        dhcp: 'Otomatik (DHCP)',
        fija: 'Sabit (elle)',
        vence: (fecha: string) => `kira süresi ${fecha} tarihine kadar`,
        perfil: 'Ağ profili',
        masDetalles: 'Diğer ayrıntılar',
        adaptador: 'Bağdaştırıcı',
        mac: 'MAC adresi',
        servidorDhcp: 'DHCP sunucusu',
        obtenida: 'Kira alındı',
        otras: (cantidad: number) => `Diğer etkin bağlantılar (${cantidad})`,
        sinSalida: 'Bu bağdaştırıcıdan ağa çıkış yok',
        ipPublica: 'Genel IP',
        verIpPublica: 'Genel IP’yi göster',
        ayudaIpPublica:
          'Tıkladığınızda, internette hangi IP ile göründüğünüzü öğrenmek için harici bir hizmete (api.ipify.org) sorulur. Kaydedilmez.',
      },
      explicacionResumen:
        'Hiçbir bilgisayarı denetlemeden ağınızı görün: yalnızca okur ve sorgular',
      explicacion:
        'Hiçbir cihazı denetlemeden ağınızı görün: bu bilgisayarın paylaştığı klasörler, yerel ağdaki cihazlar ve bir hız testi. Yalnızca okur ve sorgular: uzaktan denetim, uzak masaüstü veya diğer cihazlarda çalıştırma yoktur.',
      carpetas: {
        titulo: 'Bu bilgisayarın paylaştığı klasörler',
        ayuda:
          'Ağdaki diğer cihazların bu bilgisayarda açabildikleri. Windows’un yönetimsel paylaşımları (C$, ADMIN$, IPC$) gizlidir ve buradan kaldırılamaz.',
        mostrarAdministrativas: 'Yönetimsel paylaşımları göster',
        administrativa: 'Yönetimsel',
        col: {
          nombre: 'Ad',
          ruta: 'Klasör',
          descripcion: 'Açıklama',
          usuarios: 'Bağlantılar',
          acciones: 'İşlemler',
        },
        dejar: 'Paylaşımı durdur',
        vacioTitulo: 'Paylaşılan klasör yok',
        vacioTexto: 'Bu bilgisayarın hiçbir klasörü ağda paylaşılmıyor.',
        confirmar: {
          titulo: 'Bir klasörün paylaşımını durdur',
          pregunta: (nombre: string) => `“${nombre}” paylaşımı durdurulsun mu?`,
          efecto:
            'Diğer cihazlar bu klasörü artık göremez. Klasördeki dosyalar silinmez veya taşınmaz.',
          uac: 'Yönetici izinleri gerekir: Windows, onaylamanız gereken bir Kullanıcı Hesabı Denetimi (UAC) uyarısı gösterecektir. Uyarıyı iptal ederseniz veya zamanında yanıtlamazsanız hiçbir şey değiştirilmez.',
          entiendo:
            'Yönetici izinlerinin isteneceğini ve klasörün artık paylaşılmayacağını anlıyorum.',
          boton: 'Devam',
        },
        resultado: {
          quitada: (nombre: string) => `“${nombre}” artık paylaşılmıyor.`,
          cancelado: 'Windows uyarısı iptal edildi: hiçbir şey değiştirilmedi.',
          tiempo: 'Windows uyarısını onaylama süresi doldu: hiçbir şey değiştirilmedi.',
        },
      },
      equipos: {
        copiarIp: 'IP’yi kopyala',
        origen: {
          dns: 'Ters DNS’ten ad',
          netbios: 'NetBIOS’tan ad',
          mdns: 'mDNS’ten ad',
          este_equipo: 'Bu bilgisayarın adı',
        },
        estado: {
          enLinea: 'Çevrimiçi',
          soloArp: 'ARP tablosunda görüldü',
          esteEquipo: 'Bu bilgisayar',
          puerta: 'Ağ geçidi',
          desconocido: 'Bilinmiyor',
          suyo: 'Sizin',
          ayudaSoloArp:
            'Bu bilgisayar kısa süre önce onunla konuştu ama ping’e yanıt vermedi: kapalı olabilir veya yanıt vermiyor olabilir.',
        },
        titulo: 'Yerel ağdaki cihazlar',
        ayuda:
          'Okuma, bu bilgisayarın ARP tablosunu (daha önce iletişim kurduğu cihazlar) kullanır: anında olur ve ağa hiçbir şey göndermez.',
        leer: 'Ağı oku',
        redActiva: 'Etkin ağ',
        perfil: {
          privado: 'özel ağ',
          publico: 'genel ağ',
          dominio: 'etki alanı ağı',
          desconocido: 'profil bilinmiyor',
        },
        publica:
          'Genel ağlarda diğer cihazlar taranmaz. Windows’ta ağı Özel olarak değiştirmek için: Ayarlar › Ağ ve İnternet › Özellikler › Ağ profili.',
        tunel: 'Etkin ağ bir VPN veya tünel olduğundan diğer cihazlar taranmaz.',
        ipEsteEquipo: 'Bu cihazın IP’si',
        perfilDesconocido:
          'Ağın özel mi genel mi olduğu denetlenemedi, bu nedenle diğer cihazlar taranmaz.',
        sinRed: 'Taranacak etkin bir özel ağ yok.',
        escanear: 'Cihaz ara',
        progreso: (hechos: number, total: number) =>
          `${total} adresten ${hechos} tanesi denetlendi…`,
        escaneoListo: (cantidad: number, red: string) =>
          `${red} içindeki arama tamamlandı: listede ${cantidad} cihaz var.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `${total} adresten ${hechos} tanesi denetlendikten sonra arama iptal edildi.`,
        vacioTitulo: 'Gösterilecek cihaz yok',
        vacioTexto:
          'Ağa hiçbir şey göndermeden bu bilgisayarın zaten bildiği cihazları görmek için “Ağı oku” düğmesine tıklayın. Zaten okuduysanız “Cihaz ara” seçeneğini deneyin.',
        col: {
          estado: 'Durum',
          ip: 'IP adresi',
          nombre: 'Ad',
          mac: 'MAC',
          fabricante: 'Üretici',
        },
        ping: 'Ping at',
        verCarpetas: 'Klasörleri gör',
        ayudaDesconocido:
          'Kendinize ait olarak işaretlemediniz: ağınızda bir davetsiz misafir olabilir.',
        esMio: 'Benim',
        quitarConocido: 'Cihazlarımdan çıkar',
        alias: 'Takma ad',
        aliasTitulo: 'Bu cihaza bir ad verin',
        aliasAyuda:
          'Listede tanımak için bir ad (örn. «Ana’nın telefonu» veya «Oturma odası TV’si»). Yalnızca siz görürsünüz, bu bilgisayarda.',
        bloquear: 'Yönlendiricimde engelle',
        guiaBloqueo: {
          titulo: 'Bu cihazı yönlendiricinizde engelleyin',
          intro:
            'Bir davetsiz misafiri dışarıda tutmanın güvenilir yolu, size ait olan yönlendiricinizin panelidir: böylece yalnızca cihazınız açıkken değil, gerçekten dışarıda kalır. WolfCore Dev başka cihazların bağlantısını kesmez (bu bir saldırı olurdu); gerçek engellemeyi yönlendirici yapar.',
          pasos: [
            'Aşağıdaki düğmeyle cihazın MAC adresini kopyalayın.',
            'Yönlendiricinizin panelini açın. Genellikle kullanıcı adı ve parola ister; bunlar yönlendiricinin üzerindeki etikettedir.',
            '«Erişim denetimi», «MAC filtreleme» ya da bağlı cihazlar listesini bulun.',
            'Bu MAC’i engelleme listesine ekleyin ya da bilinmeyen cihazlar artık girmesin diye Wi-Fi parolasını (WPA2/WPA3) değiştirin.',
          ],
          abrir: 'Yönlendiriciyi aç',
          copiarMac: 'MAC’i kopyala',
          sinRouter: 'Bu ağın yönlendiricisi listede yok. Ağı yeniden okuyun.',
          cerrar: 'Anlaşıldı',
        },
        confirmar: {
          nombres:
            'Adları öğrenmek için yalnızca bulunan bilgisayarlara ad sorgusu (DNS, NetBIOS ve mDNS) gönderilir. Aynı anda en fazla 16, saniyede en fazla 40 adres.',
          titulo: 'Ağınızda cihaz arayın',
          texto: (red: string, cantidad: number) =>
            `Cihazları bulmak için ${red} içindeki ${cantidad} adresin her birine, hız sınırlı olarak ve sırayla bir ping gönderilecek.`,
          adaptador: (nombre: string) => `Ağ bağdaştırıcısı: ${nombre}.`,
          limites:
            'Yalnızca etkin özel ağınız taranır (en fazla 254 adres). Hiçbir bağlantı noktası denenmez ve hiçbir cihaza erişilmez. İstediğiniz zaman iptal edebilirsiniz.',
          boton: 'Cihaz ara',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${enviados} yanıttan ${recibidos} tanesi geldi · ortalama ${media} ms`,
        sinRespuesta: (enviados: number) => `${enviados} yanıttan 0 · yanıt yok`,
      },
      recursos: {
        titulo: (ip: string) => `${ip} cihazının paylaştığı klasörler`,
        vacio: 'Bu cihaz görünür klasör paylaşmıyor.',
        ayuda:
          'Dosya Gezgini’nde açılırlar. Cihaz kullanıcı adı ve parola isterse bunları bu uygulama değil, Windows ister.',
        abrir: 'Aç',
        fallo: {
          denegado: 'Cihaz, kimlik bilgileri olmadan klasörlerini göstermiyor.',
          inaccesible: 'Cihaza bağlanılamadı.',
          error: 'Bu cihazın klasörleri sorgulanamadı.',
        },
      },
      velocidad: {
        titulo: 'Hız testi',
        ayuda: (mb: number) =>
          `İnternet bağlantınızın gecikmesini, indirme ve yükleme hızını ölçer. Yaklaşık ${mb} MB veri kullanır.`,
        nota: 'Bu test, bağlantınızın şu andaki gerçek hızını Cloudflare’e karşı ölçer. Sağlayıcınızla anlaştığınız hızdan (50, 100 veya 200 Mb) düşük olabilir: Wi-Fi, günün saati ve bağlı diğer cihazlar etkiler. Karşılaştırmak için bilgisayarı kabloyla bağlayın.',
        medir: 'Hızı ölç',
        fases: {
          latencia: 'Gecikme ölçülüyor…',
          bajada: 'İndirme hızı ölçülüyor…',
          subida: 'Yükleme hızı ölçülüyor…',
        },
        latencia: 'Gecikme',
        bajada: 'İndirme',
        subida: 'Yükleme',
        cancelada: 'Ölçüm iptal edildi: o ana kadar ölçülenler gösteriliyor.',
        incompleta: 'Ölçümlerden biri süre sınırına ulaştı: bu değer yaklaşıktır.',
        confirmar: {
          titulo: 'Hızı ölç',
          texto: (bajada: number, subida: number, total: number) =>
            `Cloudflare’e (speed.cloudflare.com) yaklaşık ${bajada} MB indirilecek ve yaklaşık ${subida} MB yüklenecek: toplam yaklaşık ${total} MB veri. Bağlantınızda veri sınırı varsa bu tüketimi göz önünde bulundurun.`,
          privacidad:
            'Hiçbir verinizi göndermez: yüklenen yalnızca sıfırlardır. İstediğiniz zaman iptal edebilirsiniz.',
          boton: 'Ölç',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Her blok bir klasör ya da dosyadır ve alanı kapladığı yerle orantılıdır. İçine girmek için bir klasöre tıklayın; geri dönmek için “Bir üst seviye” düğmesini veya yukarıdaki yolu kullanın. Renkler dosya türünü gösterir.',
        subir: 'Bir üst seviye',
        entrar: 'Bu klasöre gir',
        camino: 'Neredesiniz',
        sinBloques: 'Burada çizilecek bir şey yok: klasör boş ya da içindeki her şey çok küçük.',
        tipos: 'Dosya türüne göre renkler',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (geçerli klasörün ${delActual}, toplamın ${deTotal})`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen:
        'Neyin yer kapladığı: yalnızca adları ve boyutları okur, hiçbir şeyi değiştirmez',
      explicacion:
        'Bir sürücüde veya klasörde yeri neyin kapladığını gösterir. Yalnızca adları ve boyutları okur (içeriği asla), bağlantıları veya birleşim noktalarını izlemez ve ayrı bir işlemde çalışır. Hiçbir şeyi silmez, taşımaz veya değiştirmez.',
      unidades: 'Sürücüler',
      unidad: (ruta, etiqueta) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre, total) => `${total} içinden ${libre} boş`,
      sinUnidades: 'Sürücü listesi okunamadı. Bir klasör seçebilirsiniz.',
      elegirCarpeta: 'Klasör seç…',
      analizando: 'Çözümleniyor…',
      leyendo: 'Okunuyor',
      progreso: (archivos, carpetas, bytes) => `${archivos} dosya · ${carpetas} klasör · ${bytes}`,
      cancelar: 'İptal',
      cancelado: 'Çözümleme iptal edildi.',
      resumen: (total, archivos, carpetas) => `${archivos} dosya ve ${carpetas} klasörde ${total}`,
      duracion: (segundos) => `${segundos} sn sürdü.`,
      vistas: {
        mapa: 'Harita',
        arbol: 'Ağaç',
        carpetas: 'Klasörler',
        archivos: 'Dosyalar',
        extensiones: 'Uzantılar',
        barras: 'Çubuklar',
      },
      arbolAyuda:
        "Boyuta göre sıralı. Yalnızca toplamın en az %0,5'i ağırlığındaki klasörler ve dosyalar gösterilir; geri kalanı “Diğerleri” içinde toplanır.",
      carpetasAyuda:
        'Kendi ağırlığı en fazla olan 50 klasör: doğrudan içerdikleri dosyaların ağırlığı, alt klasörleri saymadan.',
      archivosAyuda: 'En büyük 50 dosya.',
      extensionesAyuda: 'En çok yer kaplayan 20 uzantı; geri kalanı “Diğer uzantılar” içine girer.',
      col: {
        tipo: 'Tür',
        uso: 'Kullanım',
        nombre: 'Ad',
        tamano: 'Boyut',
        porcentaje: 'Toplamdaki payı',
        archivos: 'Dosyalar',
        ruta: 'Yol',
        extension: 'Uzantı',
      },
      otros: (n) => `Diğerleri (${n} küçük dosya)`,
      sinExtension: '(uzantısız)',
      otrasExtensiones: 'Diğer uzantılar',
      expandir: (nombre) => `${nombre} öğesini genişlet`,
      contraer: (nombre) => `${nombre} öğesini daralt`,
      abrir: "Gezgin'de aç",
      copiar: 'Yolu kopyala',
      denegada: 'Okunamadı',
      avisos: {
        enlaces: (n) => `${n} bağlantı veya birleşim noktası izlenmedi ve 0 sayıldı.`,
        denegados: (n) =>
          `${n} öğe okunamadı (izin yok veya çözümleme sırasında değişti). Yönetici hakları olmadan bazı sistem klasörleri okunamaz: bu araç bunları istemez.`,
        enlacesDuros: (n) => `Sabit bağlantılı dosyaların ${n} ek adı iki kez sayılmadı.`,
        enlacesDurosIncompleto:
          'O kadar çok sabit bağlantı vardı ki kayıt doldu: toplam bazı dosyaları iki kez sayıyor olabilir.',
        truncado: 'En büyük derinliğe ulaşıldı: bazı klasörler sayılmadı.',
        tamanoLogico:
          'Boyutlar mantıksaldır (her dosyanın bildirdiği), diskte kullanılan alan değil: yalnızca çevrimiçi OneDrive dosyaları, sıkıştırılmış dosyalar ve seyrek dosyalar farklı olabilir.',
        verEnlaces: 'İzlenmeyen bağlantıları göster',
      },
      limpieza: {
        titulo: 'Yer aç',
        texto:
          'Bu araç yalnızca ölçer. Geçici dosyaları ve yeniden üretilebilir önbellekleri veya kullanılmayan hizmet sürümlerini silmek için zaten var olanları kullanın:',
        temporales: 'Disk temizliği',
        versiones: 'Kullanılmayan sürümler (Hizmetler)',
      },
      vacio: {
        titulo: 'Henüz çözümleme yok',
        texto:
          'Yeri neyin kapladığını görmek için bir sürücü veya klasör seçin. Hiçbir şey değiştirilmez.',
      },
      sinContenido: {
        titulo: 'Sayılacak bir şey yok',
        texto: 'Bu klasörde okunabilecek dosya yok.',
      },
      barras: {
        ayuda:
          'Her satır, geçerli klasördeki bir klasör ya da dosyadır; büyükten küçüğe, yüzdesi ve boyutuyla. İçine girmek için bir klasöre (› işaretli) tıklayın; geri dönmek için «Bir düzey yukarı» düğmesini ya da üstteki yolu kullanın. Halka yalnızca dağılımı özetler.',
        resto: (n: string, total: string) => `Ve ${n} küçük öğe daha (toplam ${total})`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'İki klasörü içlerinde hiçbir şeyi değiştirmeden karşılaştırır',
      explicacion:
        'İki klasörü, içlerinde hiçbir şeyi değiştirmeden karşılaştırır: yalnızca birinde olanlar, yalnızca diğerinde olanlar ve farklı olanlar. Bağlantıları izlemez ve ayrı bir işlemde çalışır.',
      carpetaA: 'A klasörü',
      carpetaB: 'B klasörü',
      elegir: 'Klasör seç',
      sinElegir: 'Seçilmedi',
      comparar: 'Karşılaştır',
      comparando: 'Karşılaştırılıyor…',
      cancelar: 'İptal',
      cancelada: 'Karşılaştırma iptal edildi.',
      iguales: 'İki klasör aynı.',
      grupoSoloA: "Yalnızca A'da",
      grupoSoloB: "Yalnızca B'de",
      grupoDistintos: 'Farklı',
      grupo: (nombre, n) => `${nombre} (${n})`,
      vacio: 'Yok',
      resumen: (a, b, iguales) => `A: ${a} dosya · B: ${b} dosya · ${iguales} özdeş`,
      truncado: 'Bir sınıra ulaşıldı (dosyalar, derinlik veya boyut): liste eksik.',
      recortado: (mostrados, total) =>
        `Gösterilenden daha fazla dosya var (${total} içinden ${mostrados}).`,
      sinComparar: (n) => `Aynı boyuttaki ${n} büyük dosya içeriğe göre karşılaştırılmadı.`,
      omitidos: (n) => `${n} bağlantı, birleşim noktası veya özel öğe atlandı.`,
      motivoTamano: 'farklı boyut',
      motivoContenido: 'aynı boyut, farklı içerik',
      tamano: (a, b) => `A: ${a} · B: ${b}`,
      elegirArchivo: 'Farkını görmek için listeden “farklı” bir dosya seçin.',
      soloEnUno: (lado) => `Bu dosya yalnızca ${lado} içinde var.`,
      cargando: 'Dosyalar okunuyor…',
      binario: 'Dosyalar farklı ama metin değil: fark gösterilmez.',
      sensible:
        'Hassas dosya (.env, anahtarlar veya gerçek veri): farklı ama içeriği gösterilmez. Güçlendirilmiş onay isteyen düzenleyicide açabilirsiniz.',
      tope: (kb) => `Dosyalar farklı ama ${kb} KB'ı aşıyor: metin farkı gösterilmez.`,
      demasiadoDistinto: 'Dosyalar o kadar farklı ki satır satır fark gösterilmez.',
      saltos: { lf: 'LF', crlf: 'CRLF', mixto: 'karışık satır sonları', ninguno: 'satır sonu yok' },
      saltosDistintos: (a, b) => `Satır sonları: A ${a}, B ${b} kullanıyor.`,
      soloSaltos:
        'Satırların metni aynı: yalnızca satır sonları (dosya sonundaki dahil) veya BOM değişti.',
      resumenArchivo: (agregadas, quitadas) =>
        `${agregadas} satır eklendi, ${quitadas} satır silindi`,
      truncadoArchivo: 'Yalnızca ilk satırlar gösteriliyor.',
      lineasIguales: (n) => `… ${n} özdeş satır …`,
      abrirA: "A'yı düzenleyicide aç",
      abrirB: "B'yi düzenleyicide aç",
      atajos: '↑ ↓ ile gezinin, farkı görmek için Enter, iptal etmek için Esc.',
      listaAria: (grupo) => `Dosyalar: ${grupo}`,
      detalleAria: 'Dosya farkları',
    },
    clienteHttp: {
      mas: 'Daha fazla',
      pestanas: {
        etiqueta: 'HTTP istemcisi bölümleri',
        peticion: 'İstek',
        coleccion: 'Koleksiyon',
        historial: 'Geçmiş',
        entornos: 'Ortamlar',
      },
      entorno: 'Ortam',
      sinEntorno: 'Ortam yok',
      metodo: 'Yöntem',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/path veya {{base}}/path',
      enviar: 'Gönder',
      enviarAtajo: 'Gönder (Ctrl+Enter)',
      cancelar: 'İptal',
      nueva: 'Yeni',
      guardar: 'Koleksiyona kaydet',
      nombre: 'Ad',
      nombrePlaceholder: 'İstek adı',
      guardada: 'İstek kaydedildi',
      ayudaVariables: 'Seçili ortamdan değer almak için {{variable}} kullanın.',
      secciones: {
        params: 'Parametreler',
        cabeceras: 'Başlıklar',
        cuerpo: 'Gövde',
        auth: 'Kimlik doğrulama',
        opciones: 'Seçenekler',
      },
      par: {
        clave: 'Ad',
        valor: 'Değer',
        agregar: 'Satır ekle',
        quitar: 'Satırı kaldır',
        activa: 'Satır etkin',
        falta: 'Gizli değer eksik: gönderebilmek için yazın.',
      },
      cuerpo: {
        tipo: 'Gövde türü',
        ninguno: 'Yok',
        json: 'JSON',
        form: 'Form (urlencoded)',
        multipart: 'Multipart (yalnızca metin)',
        raw: 'Ham metin',
        tipoContenido: 'Content-Type',
        texto: 'İçerik',
        multipartAyuda: 'Yalnızca metin alanları: diskten dosya gönderilmez.',
      },
      auth: {
        tipo: 'Tür',
        ninguna: 'Yok',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API anahtarı',
        token: 'Belirteç',
        usuario: 'Kullanıcı',
        clave: 'Parola',
        nombre: 'Başlık veya parametre adı',
        en: 'Şuraya gönder',
        cabecera: 'Başlık',
        query: 'Sorgu dizesi',
        ayuda:
          'Değer sistem tarafından şifrelenmiş olarak saklanır; koleksiyon, geçmiş ve ortamlar yalnızca bir başvuru tutar.',
      },
      secreto: {
        guardado: 'Saklandı (şifreli). Değiştirmek için yazın.',
        mostrar: 'Göster',
        ocultar: 'Gizle',
        quitar: 'Kaldır',
        valor: 'Saklanan değer',
        porNombre: 'Ad bir gizli değere benzediği için şifreli olarak saklanacak.',
      },
      opciones: {
        plazo: 'Zaman aşımı (saniye)',
        plazoAyuda: '1 ile 120 saniye arası.',
        ignorarCert: 'Bu istek için sertifika hatalarını yok say',
        ignorarAviso:
          "Tehlikeli: bağlantı artık doğrulanmaz. Yalnızca bu istek ve ana makinesi için geçerlidir. WolfCore .test siteleri zaten kendi CA'sıyla doğrulanır.",
        limites:
          "En fazla 10 MB yanıt ve en fazla 10 yönlendirme. Saklanan çerez ve sistem proxy'si yok.",
      },
      respuesta: {
        enviando: 'Gönderiliyor…',
        estado: 'Durum',
        tiempo: 'Süre',
        tamano: 'Boyut',
        cuerpo: 'Gövde',
        cabeceras: 'Başlıklar',
        redirecciones: 'Yönlendirmeler',
        vacioTitulo: 'Henüz yanıt yok',
        vacioTexto: "Bir URL yazın ve Gönder'e basın. İstek WolfCore Dev'den çıkar.",
        binario: (bytes, tipo) => `${bytes} baytlık ikili veri, tür ${tipo || 'bilinmiyor'}.`,
        sinCuerpo: 'Yanıtın gövdesi yok.',
        truncada: "Yanıt 10 MB'ı aştı: kesildi ve eksik.",
        parcial: (mostrados) => `İlk ${mostrados} karakter gösteriliyor.`,
        sinRedirecciones: 'Yönlendirme olmadı.',
        salto: (n) => `Atlama ${n}`,
        urlFinal: 'Son URL',
        certIgnorado: 'Bu istek için sertifika hataları yok sayıldı.',
        caWolf: "WolfCore Dev CA'sıyla doğrulandı.",
        copiar: 'Gövdeyi kopyala',
        copiado: 'Gövde kopyalandı',
        formato: 'Biçimlendirilmiş JSON',
        crudo: 'Özgün metin',
      },
      curl: {
        copiar: 'curl olarak kopyala',
        incluir: 'Kimlik bilgilerini dahil et',
        incluirAyuda:
          'İşaretli değilken gizli değerler <secreto> olarak çıkar. İşaretliyken komut gerçek kimlik bilgilerini taşır.',
        copiado: 'curl komutu kopyalandı',
        importar: 'curl içe aktar',
        importarTitulo: 'Bir curl komutunu içe aktar',
        importarAyuda:
          'Bir curl komutu yapıştırın. Yalnızca metin olarak okunur: hiçbir şey çalıştırılmaz. Kimlik bilgileri şifreli depoya gider.',
        importarPlaceholder:
          "curl -X POST https://api.example.test/path -H 'Accept: application/json'",
        importarBoton: 'İçe aktar',
        importada: 'İstek koleksiyona aktarıldı',
        avisos: {
          opcion_ignorada: (d) => `Seçenek yok sayıldı: ${d}`,
          archivo_ignorado: (d) => `Diskteki dosyalar okunmaz: ${d}`,
          inseguro_ignorado:
            '-k/--insecure yok sayıldı. Gerekiyorsa «Sertifika hatalarını yok say» seçeneğini elle açın.',
          comando_cortado: 'Bir kabuk işlecinden (|, ;, &, >) sonra gelen her şey yok sayıldı.',
          sin_evaluar:
            'Metinde $(…), ters tırnak veya kabuk değişkenleri vardı: değerlendirilmezler ve metin olarak kalırlar.',
          url_sin_esquema: "URL'de şema yoktu: http:// kullanıldı.",
          varias_urls: (d) => `Fazladan bir bağımsız değişken yok sayıldı: ${d}`,
          cabecera_invalida: (d) => `Geçersiz bir başlık yok sayıldı: ${d}`,
          secretos_guardados:
            'İçe aktarılan kimlik bilgileri şifreli olarak saklandı; koleksiyon yalnızca başvurularını tutar.',
        },
      },
      coleccion: {
        vacioTitulo: 'Koleksiyon boş',
        vacioTexto:
          'Elinizin altında tutmak için bir isteği kaydedin veya bir curl komutu içe aktarın.',
        abrir: 'Aç',
        borrar: 'Sil',
        borrada: 'İstek silindi',
      },
      historial: {
        vacioTitulo: 'Geçmiş yok',
        vacioTexto:
          'Son 100 istek burada kimlik bilgileri olmadan kalır: hassas başlıklar *** olarak görünür.',
        abrir: 'Aç',
        limpiar: 'Geçmişi temizle',
        sinRespuesta: 'Yanıt yok',
      },
      entornos: {
        vacioTitulo: 'Ortam yok',
        vacioTexto:
          'Bir ortam {{base}} veya {{token}} gibi değişkenleri tanımlar. Gizli olarak işaretlenenler şifreli olarak saklanır.',
        nuevo: 'Yeni ortam',
        nombre: 'Ortam adı',
        variable: 'Değişken',
        valor: 'Değer',
        secreta: 'Gizli',
        agregar: 'Değişken ekle',
        quitar: 'Değişkeni kaldır',
        guardar: 'Ortamı kaydet',
        guardado: 'Ortam kaydedildi',
        borrar: 'Ortamı sil',
        borrado: 'Ortam silindi',
        usar: 'Bu ortamı kullan',
        activo: 'Etkin',
        sinNombre: 'Ortam için bir ad yazın.',
      },
    },
    imagenes: {
      nombreCaptura: 'ekran-goruntusu',
      accionRedimensionar: 'Yeniden boyutlandır',
      accionVectorizar: 'SVG’ye vektörleştir',
      accionMejorar: 'Yapay zekâyla iyileştir',
      redimModo: 'Boyut nasıl değiştirilsin',
      porPixeles: 'Piksel olarak',
      porPorcentaje: 'Yüzde olarak',
      porDpi: 'DPI ile',
      anchoPx: 'Genişlik (px)',
      altoPx: 'Yükseklik (px)',
      mantener: 'En boy oranını koru',
      porcentajeEtiqueta: 'Yüzde',
      dpiOrigen: 'Kaynak DPI',
      dpiDestino: 'Hedef DPI',
      sufijoEtiqueta: 'Kopya soneki',
      copiaAviso: (s) =>
        `Özgün dosyanın yanına “${s}” sonekiyle bir kopya kaydedilir. Özgün dosya asla değiştirilmez veya üzerine yazılmaz; ad zaten varsa (1) eklenir.`,
      tamanoResultado: (a, b) => `Sonuç: ${a}×${b} px`,
      redimensionar: 'Yeniden boyutlandır',
      redimensionando: 'Yeniden boyutlandırılıyor…',
      elegirLote: 'Birden çok görsel seç…',
      loteElegidas: (n) => `${n} görsel seçildi`,
      loteProgreso: (h, total) => `Görsel ${h} / ${total}`,
      loteResumen: (ok, mal) =>
        mal === 0
          ? `Tamamlandı: ${ok} kopya oluşturuldu.`
          : `Tamamlandı: ${ok} kopya oluşturuldu, ${mal} hatalı.`,
      detener: 'Durdur',
      copiaCreada: (archivo) => `Kopya oluşturuldu: ${archivo}`,
      midiendo: 'Bu bilgisayarın hızı ölçülüyor…',
      tiempoEstimado: (d) => `Tahmini süre: ${d}`,
      colores: 'Renkler',
      detalle: 'Ayrıntı',
      detalleBajo: 'Düşük',
      detalleMedio: 'Orta',
      detalleAlto: 'Yüksek',
      vectorizar: 'Vektörleştir',
      vectorizando: 'İzleniyor…',
      vectorAviso:
        'İzlemeden önce görselin uzun kenarı 1200 px’e küçültülür. Logolar, çizimler ve az renkli ekran görüntüleri için iyi çalışır; fotoğraf pek aslına uygun çıkmaz ve dosya büyük olabilir.',
      trazados: (n) => `${n} yol`,
      guardarSvg: 'SVG’yi kaydet',
      errorVectorizar: 'Bu görsel vektörleştirilemedi (çok fazla ayrıntı içeriyor olabilir).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Katsayı',
      mejoraTipo: 'Görsel türü',
      tipoFoto: 'Fotoğraf',
      tipoDibujo: 'Çizim',
      mejoraConIa: (gpu) =>
        `Yapay zekâ ekran kartınızda (${gpu}) çalışacak. Hiçbir şey bu bilgisayardan çıkmaz.`,
      avisoNoInstalada:
        'Yapay zekâ iyileştirme programı yüklü değil. O zamana kadar klasik yöntem (Lanczos) kullanılır: görseli büyütür, ancak yapay zekâ DEĞİLDİR ve yeni ayrıntı uydurmaz.',
      avisoSinGpu:
        'Vulkan uyumlu bir ekran kartı bulunamadı. Klasik yöntem (Lanczos) kullanılır: görseli büyütür, ancak yapay zekâ DEĞİLDİR ve yeni ayrıntı uydurmaz.',
      avisoAlterada:
        'İyileştirme programı kurulumdan sonra değişti ve kullanılmıyor. Klasik yöntem (Lanczos) kullanılır: görseli büyütür, ancak yapay zekâ DEĞİLDİR.',
      mejoraDescarga:
        'Resmî programın isteğe bağlı indirmesi (projenin GitHub sürümü), SHA-256 parmak iziyle doğrulanır. Birkaç MB boyutundadır ve görselleriniz bilgisayardan çıkmaz.',
      instalarMejora: 'İyileştirme programını yükle',
      instalandoMejora: 'Yükleniyor…',
      mejoraHonesta:
        'Yapay zekâ inandırıcı ayrıntı ekler; görselde olmayanı geri getirmez. Küçük yazıda veya yüzlerde özellik uydurabilir: sonucu kontrol edin.',
      mejorar: 'İyileştir',
      mejorando: 'İyileştiriliyor…',
      cancelarMejora: 'İptal',
      mejoraCancelada: 'İyileştirme iptal edildi.',
      resultadoIa: (s) => `Yapay zekâyla ${s} sn’de iyileştirildi.`,
      resultadoClasico: 'Klasik yöntemle (Lanczos) büyütüldü. Yapay zekâ değildir.',
      sufijoMejorada: '-enhanced',
    },
    nit: {
      explicacionResumen: 'Kontrol hanesi nasıl hesaplanır',
      explicacion:
        'DIAN, NIT’in her rakamını sağdan sola 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 ve 71 ile çarpar, çarpımları toplar ve 11’e böler. Kalan 0 ya da 1 ise hane odur; değilse hane 11 eksi kalandır. Hesap burada yapılır: RUT sorgulanmaz.',
      etiqueta: 'NIT (kontrol hanesi olmadan)',
      marcador: 'Örn.: 800.197.268',
      formatos:
        'Nokta, virgül veya boşlukla yazabilirsiniz. Kısa çizgi ve bir rakam eklerseniz (800197268-4) o rakam kontrol edilir.',
      dv: 'Kontrol hanesi',
      completo: 'Tam NIT',
      copiar: 'NIT’i kopyala',
      copiarSinPuntos: (nit) => `${nit} kopyala`,
      dvCorrecto: (dv) => `Yazdığınız rakam (${dv}) doğru.`,
      dvIncorrecto: (escrito, correcto) =>
        `Yazdığınız rakam (${escrito}) uyuşmuyor: doğrusu ${correcto}.`,
      errores: {
        caracteres:
          'Yalnızca rakam yazın (nokta, virgül, boşluk ve kontrol hanesinden önce kısa çizgi kullanılabilir).',
        largo: 'Bir NIT en fazla 15 rakamdır.',
        dv: 'Kısa çizgiden sonra tek bir rakam gelir.',
      },
      calculoTitulo: 'Hesabı göster',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. ${suma} sayısının 11’e bölümünden kalan ${residuo}, bu yüzden hane ${dv}.`,
      cedulaTitulo: 'Cédula’nın (kimlik kartı) kontrol hanesi yoktur.',
      cedula:
        'Kontrol hanesi yalnızca NIT için vardır. Bir kişi cédula numarasını NIT olarak kullansa bile bu hane NIT’e aittir (RUT’ta görünür), cédula’ya değil.',
      privacidad: 'Yazdığınız hiçbir şey bilgisayardan çıkmaz ve kaydedilmez.',
    },
    listaComas: {
      explicacionResumen: 'Ne işe yarar',
      explicacion:
        'Bir Excel sütunu yapıştırın (satır başına bir öğe); değerler virgülle ayrılmış olarak, bir SQL sorgusu (WHERE id IN (…)) veya bir hücre için hazır gelir. Virgül, noktalı virgül veya sekmeyle ayrılmış bir metin yapıştırırsanız, satır başına bir öğe olan bir listeye dönüşür. Yön kendiliğinden algılanır ve her şey burada, bağlantı olmadan dönüştürülür.',
      ejemplo:
        'Örnek: 101, 102 ve 103 içeren bir sütun “101,102,103” olur; “IN ( … ) içine al” ile “IN (101,102,103)” olur ve bir WHERE’e yapıştırmaya hazırdır.',
      probarEjemplo: 'Bir örnekle deneyin',
      entrada: 'Giriş metni',
      marcador: 'Buraya bir Excel sütunu veya virgülle ayrılmış metin yapıştırın',
      salida: 'Sonuç',
      formas: {
        lineas: 'satır başına bir',
        tabulador: 'sekmeyle ayrılmış',
        puntoComa: 'noktalı virgülle ayrılmış',
        punto: 'noktalarla ayrılmış',
        coma: 'virgülle ayrılmış',
        uno: 'tek bir öğe',
        vacio: 'boş',
      },
      direcciones: {
        aComas: 'liste → virgülle ayrılmış',
        aLista: 'ayrılmış → liste (satır başına bir)',
      },
      estado: (forma, direccion) => `Giriş: ${forma}. Dönüşüm: ${direccion}.`,
      forzada: '(elle seçildi)',
      invertir: 'Yönü ters çevir',
      automatica: 'Otomatik yön',
      intercambiar: 'Yer değiştir',
      opciones: {
        separador: 'Ayırıcı',
        comillas: 'Tırnaklar',
        escapar: "İç tırnakları kaçır (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Yinelenenleri kaldır',
        quitarVacios: 'Boşları kaldır',
        recortar: 'Boşlukları kırp',
        ordenar: 'Sırala',
        envolverIn: 'SQL için IN ( … ) içine al',
      },
      separadores: {
        coma: 'Virgül (,)',
        comaEspacio: 'Virgül ve boşluk (, )',
        puntoComa: 'Noktalı virgül (;)',
        punto: 'Nokta (.)',
        tabulador: 'Sekme',
        saltoLinea: 'Satır sonu',
      },
      comillasOpciones: {
        auto: 'Otomatik',
        ninguna: 'Yok',
        simples: "Tek ('SQL')",
        dobles: 'Çift (")',
      },
      numeros:
        'Tüm öğeler sayı: “Otomatik” ile SQL modunda tırnaksız yazılır. Sütun metinse “Tek” seçin.',
      elementos: (n) => `${n} öğe`,
      duplicados: (n) => `Kaldırılan yinelenen: ${n}`,
      vacios: (n) => `Kaldırılan boş: ${n}`,
      copiar: 'Sonucu kopyala',
      sinResultado: 'Yukarıya bir metin yazın veya yapıştırın.',
      privacidad:
        'Her şey bu bilgisayarda dönüştürülür: hiçbir şey dışarı çıkmaz veya kaydedilmez.',
    },
    aparienciaTerm: {
      titulo: 'Akrilik efekt ve opaklık',
      ayuda:
        'Tüm Windows Terminal profillerinin varsayılanlarında (useAcrylic ve opacity) değiştirilir. Yazmadan önce değişikliği görürsünüz, tarihli bir kopya saklanır ve yalnızca bu iki anahtar değişir.',
      sinTerminal:
        'Windows Terminal ayarları bulunamadı: yüklü değil ya da hiç açılmadı. Microsoft Store’dan yükleyin, bir kez açın ve buraya dönün.',
      acrilico: 'Akrilik efekt (yarı saydam, bulanık arka plan)',
      opacidad: (n) => `Opaklık: %${n}`,
      muestraNota:
        'Yaklaşık önizleme: gerçek terminal Windows’a ve masaüstü arka planınıza bağlıdır.',
      actual: (acrilico, opacidad) => `Şu an: akrilik ${acrilico}, opaklık %${opacidad}`,
      si: 'açık',
      no: 'kapalı',
      sinArchivo: 'Yüklü değil ya da hiç açılmadı.',
      noEditable: 'settings.json dosyası güvenle düzenlenemiyor: değiştirilmez.',
      aplicar: (nombre) => `${nombre} için uygula`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `${s} sn’dir denetleniyor. Güvenlik duvarı ve antivirüs denetimleri 15 saniyeye kadar sürebilir.`,
    perfilesFirewall: {
      Private: 'özel',
      Public: 'genel',
      Domain: 'etki alanı',
      Any: 'tümü',
    },
    revisiones: {
      virtualizacion: 'Yalıtılmış ortam',
      discos: 'Disk sağlığı',
    },
    evidencias: {
      proceso_aislado: 'Paket: {paquete}',
      copia_aislada: 'Yalıtılmış kopya: {ruta}',
      disco_modelo: '{modelo} (disk {numero})',
      disco_estado: 'Windows {estado} durumunu bildiriyor.',
      disco_operacional: 'Çalışma durumu: {estado}.',
      disco_errores: 'Düzeltilmemiş hatalar: {lectura} okuma ve {escritura} yazma.',
      disco_prediccion: 'Disk bir arıza öngörüyor (SMART).',
      disco_desgaste: '%{desgaste} aşınma (eşik: %{umbral}).',
      disco_temperatura: 'Sıcaklık {temperatura} °C (sınır: {limite} °C).',
      disco_corregidos: 'Düzeltilen okuma hataları arttı (toplam {cantidad}).',
      disco_repuesto:
        "NVMe'nin kullanılabilir yedeği %{repuesto} değerine düştü (üretici alarmı %{umbralRepuesto}).",
      disco_medio: 'NVMe sürücüsü {medio} ortam ve veri bütünlüğü hatası kaydetmiş.',
      disco_nvme:
        'NVMe sürücüsü kendi kritik uyarısını verdi (düşük yedek, sıcaklık, bozulmuş güvenilirlik veya salt okunur).',
      texto: '{texto}',
      puerto_dueno: 'Bağlantı noktası {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Bağlantı noktası {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Ayrılmış aralık {desde}-{hasta} ({puerto} dahil)',
      ca_vencida: "CA'nın süresi {dias} gün önce doldu",
      ca_por_vencer: "CA'nın süresi {dias} gün içinde dolacak",
      certificado_vencido: '{dominio} sertifikasının süresi {dias} gün önce doldu',
      certificado_por_vencer: '{dominio} sertifikasının süresi {dias} gün içinde dolacak',
      firefox_perfiles: 'Güveni olmayan Firefox profilleri:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (açık)',
      firefox_perfil_fuera: '{perfil} (Firefox klasörünün dışında)',
      hosts_ilegible: '{ruta}: okunamadı ({motivo})',
      hosts_codificacion: '{ruta}: {codificacion} kodlaması',
      hosts_bloques: '{ruta}: {bloques} WolfCore Dev bloğu',
      hosts_sin_cierre: '{ruta}: bir WolfCore Dev bloğunun kapanış işareti yok',
      hosts_faltan: 'hosts içinde eksik: {dominios}',
      hosts_solo_lectura: '{ruta}: salt okunur özniteliği',
      path_repetidas: 'Tekrarlananlar: {entradas}',
      path_delante:
        '{entrada}, WolfCore Dev araçlarından önce geliyor ve ayrıca {programa} içeriyor',
      antivirus_sin_leer: 'Antivirüs etkin; dışlamaları okunamadı (yönetici gerekir).',
      antivirus_sin_exclusion: 'Antivirüs etkin ve WolfCore Dev veri klasörü dışlanmamış.',
      enlazador_ausente: "Visual Studio Build Tools'un C++ araçları bulunamadı.",
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) yüklü değil.',
      firewall_no_comprobado: 'Güvenlik duvarı kuralları okunamadı (yönetici gerekebilir).',
      firewall_reglas: 'WolfCore Dev: {propias} · WolfCore testlerinden kalanlar: {pruebas}',
      firewall_acotadas: 'Yerel ağla sınırlı kurallar:',
      firewall_ajenas: 'Diğer programların kuralları:',
      firewall_quitadas: 'Geri yüklenebilecek kaldırılmış kurallar:',
    },
    ver: 'Görüntüle',
    verPuertos: 'Bağlantı noktalarını görüntüle',
    detalle: {
      encontrado: 'Bulunan',
      significa: 'Ne anlama geliyor',
      arreglo: 'Nasıl düzeltilir',
      sinDetalle: 'Denetim, yukarıdaki uyarıdan fazla ayrıntı kaydetmedi.',
      accesos: 'Kısayollar',
    },
    guia: {
      puertoOcupado: {
        significa:
          "Başka bir program, WolfCore Dev'in bu hizmetinin kullandığı bağlantı noktasını zaten dinliyor; bu nedenle hizmet o bağlantı noktasını kullanamıyor.",
        arreglo:
          'Gerekmiyorsa o programı kapatın; gerekiyorsa bu uyarının düzeltmesiyle WolfCore Dev bağlantı noktasını boş bir noktaya taşıyın (diğer programa dokunulmaz).',
      },
      proyecto: {
        significa:
          'Proje kurulu olmayan bir sürüm istiyor ya da süreçlerinden biri hatayla durdu, bu yüzden tarayıcıda açılmıyor.',
        arreglo:
          'Onarımı kullanın: WolfCore Dev sürümü resmi sağlama toplamıyla kurar, projenin ihtiyaç duyduklarını ve süreçlerini başlatır, ardından açıldığını kontrol eder. Hâlâ bir sorun varsa projeye giden bağlantı sizi kartına götürür.',
      },
      puertoHuerfano: {
        significa:
          'Bir WolfCore Dev işlemi (kendi veri klasöründen) ani bir kapanıştan sonra açık kaldı ve bağlantı noktasını tutuyor; hizmet onu kullanamıyor.',
        arreglo: "Onar'a tıklayın: WolfCore Dev bu işlemi kapatır ve hizmeti yeniden başlatır.",
      },
      puertoMismo: {
        significa:
          'Hizmet zaten WolfCore Dev dışında çalışıyor (siz veya başka bir araç başlattı): çalışıyor, ancak WolfCore Dev onu yönetmiyor. Bu bir arıza değildir.',
        arreglo: 'Olduğu gibi kullanabilir ya da WolfCore Dev yönetsin diye kapatabilirsiniz.',
      },
      puertoReservado: {
        significa:
          'Windows bir bağlantı noktası aralığını ayırdı (Hyper-V, WSL veya Docker) ve bu hizmetin bağlantı noktası bu aralığın içinde kalıyor: ayırma sürdükçe hiçbir program onu kullanamaz.',
        arreglo:
          'Bu uyarının düzeltmesiyle WolfCore Dev bağlantı noktasını aralığın dışına taşıyın; aralığı serbest bırakmak, gösterilen komutla sizin kararınızdır.',
      },
      ca: {
        significa:
          'WolfCore Dev sertifika otoritesi, yerel sitelerinizin HTTPS sertifikalarını imzalar: süresi dolarsa tarayıcılar bunlara güvenmeyi bırakır.',
        arreglo:
          "Düzeltmeyi kullanarak yeni bir otorite oluşturun, Windows'ta ona güvenin ve sertifikaları yeniden düzenleyin (önce bir kopya kaydedilir).",
      },
      certificado: {
        significa:
          'Yerel bir sitenin HTTPS sertifikasının süresi dolmak üzere veya doldu: tarayıcı siteyi açarken bir güvenlik uyarısı gösterecektir.',
        arreglo:
          "Düzeltmeyi kullanarak sitelerin sertifikalarını yeniden düzenleyin ve Nginx'i yeniden yükleyin.",
      },
      hosts: {
        significa:
          'WolfCore Dev, tarayıcının bulabilmesi için sitelerinizin alan adlarını Windows hosts dosyasına kaydeder: blok eksikse, bozuksa veya yazılamıyorsa bu alan adları açılmaz.',
        arreglo:
          'Düzeltme görünüyorsa kullanın: yalnızca WolfCore Dev bloğunu, önceden bir kopya alarak yeniden yazar ve başkalarına ait satırlara dokunmaz.',
      },
      firefox: {
        significa:
          'Firefox kendi sertifika deposunu kullanır ve WolfCore Dev otoritesine güvenmez; bu nedenle HTTPS sitelerinde bir uyarı gösterecektir.',
        arreglo:
          "Bu uyarının düzeltmesiyle Firefox profillerinde güveni etkinleştirin; önce Firefox'u kapatın, çünkü açık profiller atlanır.",
      },
      pathDuplicados: {
        significa:
          "Kullanıcı PATH'i WolfCore Dev girdilerini yineliyor: hiçbir şeyi bozmaz, ancak dağınık hâle getirir.",
        arreglo:
          'Düzeltmeyi kullanın: yalnızca yinelenen WolfCore Dev girdilerini, önceki değerin bir kopyasını alarak kaldırır; diğer programlara ait girdilere dokunulmaz.',
      },
      pathAjeno: {
        significa:
          "Aynı programa ait başka bir klasör, PATH'te WolfCore Dev'inkinden önce geliyor; bu nedenle terminaller WolfCore Dev'in sürümü yerine o sürümü kullanıyor.",
        arreglo:
          'WolfCore Dev bunu kendiliğinden değiştirmez: kendi sürümünü tercih ediyorsanız, Windows ortam değişkenlerinde o girdiyi taşıyın veya kaldırın.',
      },
      disco: {
        significa:
          'Windows veya disk kendisi arıza ya da aşınma belirtileri bildiriyor (durum, düzeltilemeyen hatalar, arıza tahmini, aşınma veya sıcaklık). WolfCore Dev yalnızca bilgi verir: diske asla dokunmaz.',
        arreglo:
          'Özellikle durum kritikse, önemli verilerinizin yedeğini en kısa sürede alın ve her belirtiyi disk sağlığı aracında inceleyin. WolfCore Dev diskleri onarmaz.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev yalıtılmış bir kopyanın (MSIX paketi) içinde çalışıyor; örneğin başka bir uygulamanın terminalinden başlatılmış: verileri gerçek klasöre değil, bu kopyaya kaydedilir.',
        arreglo: 'Uygulamayı kapatın ve Windows Başlat menüsünden açın.',
      },
      copiaAislada: {
        significa:
          'WolfCore Dev verilerinin yalıtılmış bir kopyası kalmış; uygulamanın bir MSIX paketi içinde çalıştığı bir seferden kalma: gerçek klasör değildir ve eski veriler içerebilir.',
        arreglo:
          'Yukarıda belirtilen klasörü inceleyin ve gerekmiyorsa elle silin; WolfCore Dev onu kendiliğinden silmez.',
      },
      vcredist: {
        significa:
          'Microsoft Visual C++ 2015-2022 (x64) eksik; PHP ve diğer hizmetlerin başlayabilmesi için buna ihtiyaç vardır.',
        arreglo:
          'Düzeltmeyi kullanarak winget ile yükleyin (Microsoft yükleyicisi kendi iznini ister) veya Microsoft sayfasından elle yükleyin.',
      },
      enlazador: {
        significa:
          "Rust yüklü, ancak Visual Studio Build Tools'un C++ araçları (MSVC bağlayıcı) eksik: cargo, derlediği programları bağlayamayacaktır.",
        arreglo:
          "Build Tools'u C++ araçlarıyla birlikte gösterilen komutla yükleyin; birkaç GB yer kaplar ve yönetici izni ister, bu yüzden karar sizindir.",
      },
      antivirus: {
        significa:
          'Antivirüs, PHP ve hizmetlerin WolfCore Dev veri klasöründe okuduğu her dosyayı tarıyor; bu nedenle daha yavaş başlayabilirler.',
        arreglo:
          'Veri klasörünü gösterilen komutla antivirüs dışlamalarına ekleyin; WolfCore Dev bunu kendiliğinden yapmaz.',
      },
      fwReglas: {
        significa:
          'Windows, güvenlik duvarı uyarısı kabul edildiğinde WolfCore Dev programlarının (nginx, PHP veya veritabanları) ağdan bağlantı almasına izin veren kurallar oluşturdu: bu programlar diğer bilgisayarlara açıktır.',
        arreglo:
          'Düzeltmeyi kullanarak işaretlediğiniz kuralları tek tek kaldırın; yeniden oluşturabilmek için korumalı bir kopya kaydedilir ve diğer programlara ait kurallara asla dokunulmaz. Yönetici izni ister.',
      },
      fwNoComprobado: {
        significa:
          'Windows güvenlik duvarı kuralları okunamadı; bu nedenle herhangi bir WolfCore Dev programının ağa açık olup olmadığı bilinmiyor.',
        arreglo:
          "Yeniden denetleyin; değişmezse kuralları okumak için yönetici izni gerekebilir. Bu arada, kuralları Gelişmiş Güvenlik Özellikli Windows Defender Güvenlik Duvarı'nda görebilirsiniz.",
      },
      fwAjenas: {
        significa:
          "Başka programlara (FlyEnv, Laragon, XAMPP veya diğerleri) ait ve nginx, PHP veya veritabanları için tanımlı gelen kuralları var: bunlar WolfCore Dev'e ait değildir.",
        arreglo:
          "Yalnızca gösterilirler: WolfCore Dev bunları asla kaldırmaz. Gerekmiyorsa, Gelişmiş Güvenlik Özellikli Windows Defender Güvenlik Duvarı'ndan kendiniz kaldırın.",
      },
      fwAcotadas: {
        significa:
          'Bu WolfCore Dev kuralları yerel ağla sınırlıdır (özel profil, yerel alt ağ ve belirli bağlantı noktaları); uygulamanın bir siteyi paylaşmak için önerdiği kurallar gibidir.',
        arreglo:
          'Hiçbir şey yapmanız gerekmez: yalnızca gösterilirler. Paylaşımı durdurmak için paylaşım aracını kullanın.',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev daha önce güvenlik duvarı kurallarını kaldırdı ve korumalı bir kopya kaydetti: bir program ağdan bağlantı almayı bıraktıysa nedeni bu olabilir.',
        arreglo:
          'Düzeltmeyi kullanarak yalnızca işaretlediğiniz kuralları, gösterilen verilerle yeniden oluşturun; her şey çalışıyorsa hiçbir şey yapmanız gerekmez.',
      },
      servicio: {
        significa: 'Hizmet bir hatayla durdu ve projelerinize hizmet vermiyor.',
        arreglo:
          'Düzeltmeyi kullanarak yeniden başlatın; yine başarısız olursa günlüğünün sonu (yukarıda ve günlükler ekranında) nedenini söyler, örneğin dolu bir bağlantı noktası.',
      },
    },
    dialogo: {
      reglas: 'Etkilenen kurallar: dokunmak istemediklerinizin işaretini kaldırın.',
      sinSeleccion: 'Devam etmek için en az bir kural işaretleyin.',
      reglasNota:
        'Onayınız ve yönetici izni olmadan hiçbir şey değişmez. Bir kural gösterildikten sonra değiştiyse atlanır.',
    },
    reparaciones: {
      firewall:
        'Bu gelen trafik güvenlik duvarı kurallarını tek tek ve tam adlarıyla kaldırın. Yeniden oluşturulabilmeleri için önce HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos korumalı kayıt defteri anahtarının içine bir kopya kaydedilir. Diğer programların kurallarına asla dokunulmaz.',
      firewall_restaurar:
        'İşaretlediğiniz kuralları, korumalı kopyadan (etc/ içindeki dosyadan değil) gösterilenle aynı program, profil, protokol, bağlantı noktaları ve adreslerle yeniden oluşturun. Bu programlar yeniden ağ bağlantılarını kabul edebilecek.',
    },
  },
  versiones: {
    soloUltima: 'Composer her zaman en son sürümüyle kurulur.',
    parchePhp: {
      noBorrada: (version: string) =>
        `${version} kopyası silinemedi (belki bir dosya kullanımda): yama klasöründe yer kaplamaya devam ediyor.`,
      titulo: (rama: string, nueva: string) => `PHP ${rama} sürümünü ${nueva} sürümüne güncelle`,
      tituloVolver: (rama: string) => `PHP ${rama}: önceki sürüme dön`,
      cargando: 'Yama denetleniyor…',
      fallaPlan: 'PHP yaması denetlenemedi',
      versiones: (actual: string, nueva: string) =>
        `Geçerli sürüm ${actual}; kullanılabilir ${nueva}.`,
      preparaTexto: 'Parmak izi doğrulanarak indirilir ve yanına konur. Henüz hiçbir şey değişmez.',
      preparar: 'Hazırla',
      prepararFallo: 'Yama hazırlanamadı',
      preparado: (actual: string) =>
        `Yama yanına hazırlandı. Siz geçişi onaylayana kadar siteleriniz PHP ${actual} kullanmaya devam eder.`,
      copiaHecha:
        'Güncelleme hazırlanmadan önce php.ini dosyanızın ve uzantılarınızın bir kopyası alındı.',
      extensionesCopiadas: (lista: string) => `Üçüncü taraf uzantılar yamaya taşındı: ${lista}.`,
      avisosTitulo: 'Yüklenmeyebilecek uzantılar',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo}, ${api} için derlenmiş ve bu PHP ${apiPhp}: yüklenmeyebilir. Hiçbir şey kendiliğinden etkinleştirilmez veya devre dışı bırakılmaz.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Bu siteler PHP ${rama} kullanıyor ve yeniden başlatılacak: ${n}`,
      sitiosMas: (n: number) => `ve ${n} tane daha`,
      sinSitios: (rama: string) => `Hiçbir site PHP ${rama} kullanmıyor.`,
      enUso: 'PHP kullanımda: durdurulacak ve yeniden başlatılacak.',
      noEnUso: 'PHP kapalı: yeniden başlatılacak bir şey yok.',
      comprobacion:
        'Değiştirmeden önce bu sürümün hiçbir php.exe veya php-cgi.exe işleminin, bir projeye ait olanların bile çalışmadığı denetlenir; çalışan varsa hiçbir şey değiştirilmez.',
      unaAnterior: (version: string) =>
        `Yalnızca bir önceki sürüm saklanır: değiştirirken ${version} kopyası silinir.`,
      cambiar: (nueva: string) => `${nueva} sürümüne geç`,
      confirmarCambio: 'Geçişi onayla',
      deshacer:
        'Yarıda bir şey ters giderse her şey geri alınır ve geçerli sürüm çalışmaya devam eder.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} artık ${nueva}.`,
      volver: (anterior: string) => `Önceki sürüme dön (${anterior})`,
      confirmarVolver: 'Dönüşü onayla',
      cambioFallo: 'PHP değiştirilemedi',
      seccionTitulo: 'Önceki PHP sürümüne dön',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (geçerli ${actual})`,
    },
    avisoMaven:
      "WolfCore Dev, Maven'i doğrudan JDK ile başlatır ve güvenlik için .mvn/jvm.config dosyasını veya MAVEN_OPTS değişkenini okumaz. Projeniz bunlara ihtiyaç duyuyorsa Maven'i bir terminalden çalıştırın.",
    avisoRuby:
      'Ruby, Devkit (MSYS2) olmadan ve PATH\'inize veya Windows kayıt defterine dokunmadan yüklenir: bir yükleyici yoktur. Önceden derlenmiş ikili dosyası olmayan yerel uzantılı gem\'ler Devkit gerektirir. Bu elle yapılan bir adımdır: projeden bir terminal açın ve "ridk install" komutunu çalıştırın (bilgisayarınıza MSYS2 yükler ve internetten indirir).',
    avisoJdk:
      "Maven ve Gradle bir WolfCore Dev JDK'sı ile çalışır ve henüz hiçbiri yüklü değil. Hizmet listesinden Java'yı (Temurin) yükleyin.",
    avisoMeilisearch:
      "Her Meilisearch ikincil sürümünün kendi verisi vardır. Başka bir ikincil sürüme geçerseniz (örneğin 1.58'den 1.59'a), dizinleri ve MEILISEARCH_KEY yeni olur: yeniden dizinlemeniz ve projelerinizin .env dosyasını güncellemeniz gerekir.",
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n) => `Önceki yamalar (${n})`,
  },
  memoria: {
    subtitulos: {
      liviano: 'Yalnızca WolfCore Dev ve hizmetleri',
      moderado: 'Ayrıca açık olan kritik olmayan programlar',
      profundo: 'Ayrıca Windows dosya önbelleği',
    },
    etiqueta: 'Belleği boşalt',
    tituloEtiqueta: 'RAM belleğini boşalt',
    liberando: 'Boşaltılıyor…',
    niveles: {
      liviano: 'Hafif',
      moderado: 'Orta',
      profundo: 'Derin',
    },
    queHace: {
      liviano:
        'WolfCore Dev ve hizmetlerinin çalışma belleğini küçültür; Windows gerektiğinde yeniden yükler.',
      moderado:
        'Yukarıdakine ek olarak, açık ve kritik olmayan programların çalışma belleğini de küçültür; Windows gerektiğinde yeniden yükler. Hiçbirini kapatmaz.',
      profundo: 'Yukarıdakine ek olarak, Windows dosya önbelleğini ve bekleme listesini boşaltır.',
    },
    requiereAdmin: 'Yönetici izni ister',
    calculando: 'Hesaplanıyor…',
    noDisponible: 'Kullanılamıyor',
    sugerencia:
      'Ne yaptığını ve ne kadar boşaltacağını görmek için bir düzeyin üzerine gelin veya odaklanın.',
    liberaria: (cantidad: string) => `≈ ${cantidad} boşaltır`,
    liberariaHasta: (cantidad: string) => `En fazla ≈ ${cantidad} boşaltır`,
    procesosCifra: (cantidad: string) => `İşlemlerden ≈ ${cantidad}`,
    procesosCifraHasta: (cantidad: string) => `İşlemlerden en fazla ≈ ${cantidad}`,
    listaEsperaCifra: (cantidad: string) => `Bekleme listesi (${cantidad}) boş belleğe dönüşür`,
    avisoPantallaTitulo: 'Tam ekran algılandı',
    avisoPantalla:
      'Tam ekranda bir oyun veya uygulama çalışıyor: belleği boşaltmak takılmalara yol açabilir.',
    notaEstimacion:
      'Bu, şu anki belleğe göre bir tahmindir: gerçek değer farklı olabilir. Hiçbir program kapatılmaz ve hiçbir şey kaybolmaz.',
    notaProfundo:
      'Programlar bir sonraki kullanımda, ihtiyaç duyduklarını yeniden yüklerken biraz daha geç yanıt verebilir.',
    profundoTitulo: 'Belleği Derin modda boşalt',
    profundoTexto:
      'İşlemlerin belleği, bekleme listesi ve Windows dosya önbelleği boşaltılacak. Hiçbir program kapatılmaz ve hiçbir şey kaybolmaz.',
    confirmarUac:
      'Windows, devam etmek için kabul etmeniz gereken bir yönetici izni penceresi (UAC) gösterecek. İptal ederseniz yalnızca işlemler boşaltılır.',
    continuar: 'Devam',
    cancelar: 'İptal',
    aumentoTitulo: 'Şimdi ölçülen artış',
    nivelAplicado: (nivel: string) => `Uygulanan düzey: ${nivel}.`,
    antes: 'Önceki kullanılabilir bellek',
    despues: 'Sonraki kullanılabilir bellek',
    aumentoDisponible: 'Kullanılabilir bellekteki artış',
    aumentoLibre: 'Boş bellekteki artış',
    procesos: (vaciados: number, omitidos: number) =>
      `Boşaltılan işlemler: ${vaciados}. Atlanan: ${omitidos}.`,
    purga: {
      hecha: 'Bekleme listesi ve dosya önbelleği boşaltıldı.',
      cancelada: 'Yönetici izni iptal edildi: yalnızca işlemler boşaltıldı.',
      tiempo: 'Yönetici izni zamanında yanıtlanmadı: yalnızca işlemler boşaltıldı.',
      sinCache: 'Bekleme listesi boşaltıldı ancak Windows dosya önbelleğini boşaltamadı.',
      error: 'Bekleme listesi boşaltılamadı: yalnızca işlemler boşaltıldı.',
    },
    notaResultado:
      '“Kullanılabilir”, boş bellek ile Windows bekleme listesinin toplamıdır. Bu, şu anda ölçülen değerdir: Windows bu belleği hemen yeniden kullanır, bu yüzden başka bir program istediği anda yeniden düşebilir.',
    cerrar: 'Kapat',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Bağlantıya sahip herkes klasördeki her şeyi görür. Parola, anahtar veya .env dosyası içeren hiçbir şeyi paylaşmayın. Güvenli ve süreli bir paylaşım için Araçlar › Paylaş’ı kullanın.',
      ftpTitulo: 'Bir FTP sunucusunu açmak (TCP)',
      ftpTcp:
        'FTP web değildir: TCP kullanır. cloudflared’ın ücretsiz tüneli (trycloudflare.com) yalnızca HTTP iletir, bu yüzden FTP için UYGUN DEĞİLDİR. ngrok’ta TCP etkin bir hesap gerekir (doğrulama kartı istenebilir). cloudflared için kendi alan adınızda bir tünel ve diğer uçta cloudflared access tcp gerekir.',
      ftpClaro:
        'FTP şifrelenmez: kullanıcı adı ve parola İnternet’te açık metin olarak gider. Sonradan sileceğiniz bir test hesabı kullanın, gerçek sunucunuzunkini asla.',
      ftpPasivo:
        'Ayrıca FTP ayrı veri portları açar (pasif mod): tünelden tek bir port neredeyse hiç yetmez. Mümkünse SFTP kullanın veya klasörü web üzerinden paylaşın.',
      ftpEjemplo: 'ngrok ile örnek (test FTP’nizin 2121 portu):',
      titulo: 'Elle tüneller: araca göre komutlar',
      intro:
        'Aracı seçin ve ihtiyacınız olan durumun komutunu kopyalayın. Her komut bilgisayarınızdan bir şeyi İnternet’te yayınlar: yalnızca gerektiği kadar kullanın ve bitince kapatın. WolfCore Dev hiçbirini çalıştırmaz.',
      datos: 'Komut değerleri',
      puerto: 'Yerel port',
      sitio: 'Site (.test)',
      carpeta: 'Klasör',
      herramienta: 'Tünel aracı',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): hızlı tünel ücretsiz ve hesapsız; adres her seferinde değişir.',
        ngrok:
          'ngrok 3: ücretsiz bir hesap ve onun belirteci gerekir; istek denetçisi ve dosya sunucusu içerir.',
        expose: 'Expose (Beyond Code): PHP ve Laravel .test siteleri için; hesap gerekir.',
        tailscale:
          'Tailscale: «serve» yalnızca özel ağınızdaki cihazlarla paylaşır; «funnel» İnternet’te yayınlar.',
      },
      casos: {
        puerto: {
          titulo: 'Yerel bir portu paylaşma',
          texto:
            'Zaten 127.0.0.1’de dinleyen bir uygulama (Vite, artisan serve ile Laravel, Node…).',
        },
        sitio: {
          titulo: 'Bir .test sitesini paylaşma',
          texto:
            '.test alan adlı bir Apache veya Nginx sitesi: sunucunun o adı taşıyan Host başlığını alması gerekir.',
        },
        carpeta: {
          titulo: 'Bir klasör veya dosya paylaşma',
          texto:
            'Dosya indirtmek için. Salt okunur ve süreli paylaşım için Araçlar › Paylaş’ı kullanın.',
        },
        clave: {
          titulo: 'Parolayla',
          texto: 'Bağlantıyı açan kişi önce kimliğini doğrulamalı.',
        },
        prueba: {
          titulo: 'Hızlı bir test portu açma',
          texto: 'Tünelin çalıştığını denetlemek için küçük bir sunucu ve onun tüneli.',
        },
        estado: {
          titulo: 'Durumu veya denetçiyi görme',
          texto: 'Hangi tüneller açık ve hangi istekler geliyor.',
        },
        cerrar: {
          titulo: 'Kapatma',
          texto: 'Bitince tüneli kapatın; artık erişilemez olsun.',
        },
      },
      notas: {
        cfUrl: 'Her başlatmada değişen bir *.trycloudflare.com adresi yazdırır.',
        cfHost:
          '--http-host-header, Apache veya Nginx’in o siteyi sunması için Host başlığını yeniden yazar.',
        servidorLocal:
          '1. Klasörü yerel bir portta sunun (yalnızca 127.0.0.1; Node.js gerekir). 2. O porta tünel açın:',
        cfCorreo:
          'cloudflared’de temel parola yok: --allowed-mail ziyaretçiden o e-postaya gelen bir kodu ister.',
        claveServidor: 'Ya da parolayı yerel sunucunun kendisine koyun: tarayıcı soracaktır.',
        servidorPrueba: 'Python ile küçük sunucu (geçerli klasörü o portta sunar):',
        cfHola: 'Ya da cloudflared’in yerleşik test sunucusu:',
        cfMetricas: 'Tünel açıkken ölçümler http://127.0.0.1:20241/metrics adresinde.',
        cfNombre: 'Adlandırılmış tüneller için (Cloudflare hesabınızdakiler):',
        ctrlC: 'Çalıştığı konsolda basın:',
        ngrokToken: 'Bir kez: ngrok belirtecinizi kaydedin (dashboard.ngrok.com’da görünür).',
        ngrokArchivoPolitica: 'Bunu bir .yml dosyasına kaydedin (ngrok trafik politikası):',
        ngrokPolitica:
          'Ve tüneli bu politikayla açın (ngrok 3 --host-header ve --basic-auth’u eskimiş sayar):',
        ngrokArchivos:
          'ngrok’ta dosya sunucusu var: «file:» sonrasında iki eğik çizgi ve mutlak yol.',
        ngrokInspector:
          'ngrok web denetçisini açar: her istek yanıtıyla birlikte ve yinelemek için «Replay».',
        exposeInstalar: 'Bir kez: Expose hesabınızla oturum açın.',
        exposeSitio: 'Expose .test sitesini adıyla paylaşır.',
        exposeClave: 'Expose temel parolası (kullanıcı:parola):',
        exposePanel: 'İsteklerle Expose panelini açar (4040 portu, ngrok ile aynı).',
        tsFunnel:
          'https://<cihaz>.<ağ>.ts.net adresinde herkese açık (Funnel yalnızca 443, 8443 ve 10000 portlarını kullanır).',
        tsServe: 'Yalnızca Tailscale ağınızdaki cihazlar için:',
        tsHost:
          'Tailscale Host başlığını yeniden yazmaz: *.ts.net adını Apache veya Nginx’te sitenin takma adı olarak ekleyin ya da siteye ayrı bir port verin.',
        tsArchivos: 'Yönetici konsolunda ve mutlak yolla; klasör listesini gösterir.',
        tsSinClave:
          'Funnel herkese açıktır ve parolası yoktur: yalnızca ağınız içinde serve ile paylaşın…',
        tsEstado: 'Şu anda yayınlanan:',
        tsCerrar:
          '--bg ile yeniden başlatmadan sonra da açık kalır: reset ile kapatın (ya da komutu off ile yineleyin).',
      },
      probar: (url) => `${url} adresini HTTP istemcisinde dene`,
      nota: 'Komutlar Aralık 2026’da cloudflared, ngrok, Expose ve Tailscale’in resmî belgeleriyle denetlendi. Bir şey çalışmazsa belgelerine bakın: değişebilirler.',
      avisoPuerto:
        'Port 1 ile 65535 arasında bir tam sayı olmalı: düzeltene kadar komutlar 8080 kullanır.',
      avisoSitio:
        'Site yalnızca harf, rakam, nokta ve kısa çizgi içerebilir (örneğin miapp.test): düzeltene kadar komutlar miapp.test kullanır.',
      avisoCarpeta:
        'Klasör C:\\ruta\\carpeta gibi bir yol olmalı; tırnak ve $ ` % ! & | ; < > ^ karakterleri olmamalı: düzeltene kadar komutlar örnek yolu kullanır.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Uyarı: Tünel açık olduğu sürece bu bağlantı noktası internetten erişilebilir. İşiniz biter bitmez kapatın.',
        httpTitulo: 'Web sayfası (HTTP)',
        http: 'Bunu WolfCore Dev sizin yerinize yapar: sitenizi açın ve “Paylaş”ı kullanın. Her sağlayıcı olur; en kolayı Cloudflare hızlıdır.',
        tcpTitulo: 'Herhangi bir port (TCP)',
        tcp: 'Web olmayan kendi hizmetiniz için. Yalnızca TCP tüneli sunan sağlayıcılar bunu verir (ngrok, doğrulanmış hesap ve plana göre; Tailscale, özel ağınızda). 8080 yerine kendi portunuzu yazın.',
        ftpTitulo: 'Deneme FTP’si',
        ftp: 'FTP veri için ikinci bir kanal kullanır: TCP tüneli üzerinden yalnızca pasif modda ve sabit bir veri portuyla çalışır; parola şifresiz iletilir. Denemeler için boş bir site kullanın; mümkünse SFTP (SSH) tercih edin.',
        bdTitulo: 'Veritabanı',
        bd: 'Güvendiğiniz birine bir süreliğine veri göstermek için yararlıdır. İnternete açık bir veritabanı hemen erişim denemeleri alır: güçlü bir parola, salt okunur bir kullanıcı kullanın ve işiniz bitince tüneli kapatın. Özel bir ağ daha da iyidir.',
        sshTitulo: 'SSH',
        ssh: 'Dışarıdan bu bilgisayara girişe izin verir. Yalnızca anahtarlar veya güçlü parolalarla kullanın ve işiniz bitince tüneli kapatın. Cloudflare’de bağlanan kişinin cloudflared’e ihtiyacı vardır; ngrok’ta TCP için doğrulanmış hesap gerekir.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare hızlı: yalnızca HTTP/HTTPS ve hesapsız. Adres her kullanımda değişir ve erişilebilirlik garantisi yoktur. TCP, FTP, veritabanları veya SSH için uygun değildir.',
        cloudflareNombre:
          'Cloudflare adlandırılmış: Cloudflare’de hesap ve alan adı gerekir. HTTP yayımlar; SSH veya TCP için bağlanan kişi Cloudflare Access ile cloudflared (veya WARP) kullanmalıdır: her istemcinin açabileceği genel bir port değildir.',
        ngrok:
          'ngrok: HTTP ücretsiz hesapla çalışır. TCP tünelleri (SSH, veritabanı, FTP) doğrulanmış bir hesap ister ve sınırlar plana bağlıdır. Adres ve port değişebilir.',
        expose:
          'Expose: HTTP hesabınızla çalışır. TCP tünelleri plana bağlıdır: güvenmeden önce belgelerine bakın.',
        tailscale:
          'Tailscale: Serve yalnızca özel ağınızdaki cihazlarla paylaşır (diğer cihazda da Tailscale varsa SSH, veritabanları ve FTP için uygundur). Funnel internette yayımlar ve çoğunlukla HTTPS içindir.',
      },
      valores: {
        si: 'Evet',
        no: 'Hayır',
        cond: 'Koşullu',
      },
      titulo: 'Web sayfası olmayan bir şeyi paylaşma',
      ahora:
        'Bugün WolfCore Dev siteleriniz için HTTP tünelleri açar. TCP, FTP, veritabanları ve SSH için bu rehber, terminalinizde sizin çalıştıracağınız komutu verir: WolfCore Dev onu çalıştırmaz ve sizin yerinize hiçbir port açmaz.',
      matrizTitulo: 'Her sağlayıcı neye izin verir?',
      colProveedor: 'Sağlayıcı',
      colBd: 'Veritabanı',
      leyenda:
        'Koşullu: planınıza veya hesabınıza, ya da bağlanan kişinin de bir program kullanmasına veya özel ağınızda olmasına bağlıdır. Her sağlayıcının notunu okuyun.',
      comandoNota: 'Kendiniz terminalde çalıştırın; WolfCore Dev bunu başlatmaz.',
      seguridad:
        'Güçlü parolalar olmadan bir veritabanını, SSH’yi veya FTP’yi internete açmayın ve açık bırakmayın: işiniz bitince kapatın. Mümkünse Tailscale gibi özel bir ağ kullanın.',
    },
    tuneles: { titulo: 'Tünel kılavuzu', copiar: 'Komutu kopyala' },
    http: {
      buscar: 'Numaraya, ada veya metne göre ara',
      familia: 'Aile',
      todas: 'Tümü',
      verMetodos: 'Yöntemler',
      verCodigos: 'Durum kodları',
      resultados: (n) => `${n} sonuç`,
      vacio: 'Aramayla eşleşen bir şey yok.',
      seguro: 'Güvenli',
      noSeguro: 'Güvenli değil',
      idempotente: 'Eşgüçlü (idempotent)',
      noIdempotente: 'Eşgüçlü değil',
      noEstandar: 'Standart dışı',
      broma: 'Şaka kodu (RFC 2324)',
      causas: 'Yaygın nedenler',
      solucion: 'Nasıl düzeltilir',
      ejemplo: 'Örnek',
      copiarEjemplo: 'Örneği kopyala',
      probar: 'Dene',
      probarTitulo:
        "Bu örneği HTTP istemcisinde deneyin (Gönder'e basana kadar hiçbir şey gönderilmez)",
      servidorActivo: (puerto) =>
        `Kılavuzu veya HTTP istemcisini kullanırken örnek sunucu 127.0.0.1:${puerto} adresinde çalışıyor. Yalnızca bu bilgisayardan erişilebilir ve siz ayrıldığınızda ya da 10 dk kullanılmazsa durur.`,
      sinTraduccion: 'Bu dile çevrilmedi: İngilizce gösteriliyor.',
      familias: {
        '1xx': '1xx Bilgilendirme',
        '2xx': '2xx Başarı',
        '3xx': '3xx Yönlendirme',
        '4xx': '4xx İstemci hatası',
        '5xx': '5xx Sunucu hatası',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Boş bir depo oluşturun.',
          primerCommit:
            'İlk commit’inizi yapın: bir dosya oluşturun, git add ile hazırlayın ve git commit -m ile kaydedin.',
          rama: 'Yeni bir dal oluşturun ve ona geçin.',
          commitEnRama:
            'Yeni dalda bir commit yapın (başka bir dosya oluşturun, hazırlayın ve commit’leyin).',
          fusionar: 'main’e dönün ve yeni dalı git merge ile birleştirin.',
          deshacer:
            'main’deki son commit’i değişiklikleri koruyarak geri alın (git reset --soft HEAD~1).',
        },
        intro:
          'Git’i risksiz deneyin: bu simülatör yalnızca bellekte yaşar ve bilgisayarınızdaki hiçbir depoya ya da dosyaya dokunmaz. Bir komut yazın ve diyagramın nasıl değiştiğini izleyin.',
        prompt: 'Bir komut yazın, örneğin: git init',
        ejecutar: 'Çalıştır',
        reiniciar: 'Baştan başla',
        terminal: 'Alıştırma terminali',
        salidaVacia: 'git’in yazdıracakları burada görünür. git init’i deneyin.',
        ayudaTitulo: 'Anladığı komutlar',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status ve reset; ayrıca üzerinde çalışacak dosyalar için touch, echo metin > dosya, cat, ls ve rm. Listeyi görmek için help yazın.',
        diagrama: 'Commit ve dal diyagramı',
        diagramaVacio:
          'Henüz commit yok. Bir dosya oluşturun, git add ile hazırlayın ve ilk commit’inizi yapın.',
        diagramaAyuda:
          'Her daire bir commit’tir; etiketler dalları ve HEAD’in (üzerinde çalıştığınız nokta) nerede olduğunu gösterir.',
        retosTitulo: 'Rehberli görevler',
        retoNumero: 'Görev {n}/{total}',
        retoHecho: 'Görev tamamlandı!',
        todosHechos:
          'Tüm görevleri tamamladınız! Kendi başınıza denemeye devam edin veya baştan başlayın.',
        verPista: 'İpucunu göster',
        ocultarPista: 'İpucunu gizle',
        saltar: 'Bu görevi atla',
      },
      verSimulador: 'Simülatör',
      buscar: 'Bir konu veya komut ara',
      verGuia: 'Kılavuz',
      verLaboratorio: 'Laboratuvar',
      todos: 'Tümü',
      grupos: {
        basico: 'Temel bilgiler',
        ramas: 'Dallar',
        deshacer: 'Geri alma',
        remotos: 'Uzak depolar ve etiketler',
        github: 'GitHub',
      },
      resultados: (n) => `${n} konu`,
      vacio: 'Aramayla eşleşen bir şey yok.',
      ejemplo: 'Örnek',
      errores: 'Sık yapılan hatalar',
      copiarEjemplo: 'Örneği kopyala',
      peligroso: 'Tehlikeli',
      sinTraduccion: 'Bu dile çevrilmedi: İngilizce gösteriliyor.',
      avisoGithub:
        "Bu bölüm yalnızca açıklamadır: WolfCore Dev bu kılavuzdan hesap oluşturmaz, GitHub'da oturum açmaz veya belirteç kullanmaz. Örneklerdeki adlar ve değerler uydurmadır.",
      irLaboratorio: 'Laboratuvarda alıştırma yap',
      lab: {
        intro:
          "WolfCore Dev'e ait bir klasörde bir alıştırma deposu ve yerel bir “uzak depo”. İnterneti veya GitHub'ı kullanmaz, projelerinize veya git ayarlarınıza dokunmaz.",
        sinGit: {
          titulo: 'Git yüklü değil',
          texto:
            'Laboratuvar sisteminizin git’ini kullanır. Düğmeyle kurun (winget, yalnızca sizin kullanıcınız için); WolfCore Dev yeniden başlatılmadan algılanır.',
        },
        cargando: 'Laboratuvar hazırlanıyor…',
        reiniciar: 'Laboratuvarı sıfırla',
        reiniciarAyuda: 'Yalnızca alıştırma klasörünü siler ve yeni gibi bırakır.',
        reiniciado: 'Laboratuvar sıfırlandı.',
        version: (v) => `git ${v}`,
        ordenes: 'Komutlar',
        mensaje: 'Commit iletisi',
        mensajePorDefecto: 'Alıştırma değişikliği',
        rama: 'Dal',
        etiqueta: 'Etiket',
        archivo: 'Dosya',
        descripciones: {
          init: 'depoyu oluşturur',
          status: 'nelerin değiştiğini gösterir',
          add: 'o dosyayı commit için hazırlar',
          addTodo: 'tüm değişiklikleri hazırlar',
          commit: 'hazırlananları iletisiyle kaydeder',
          log: 'geçmişi ağaç biçiminde gösterir',
          diff: 'henüz hazırlanmamış değişiklikleri gösterir',
          diffStaged: 'önceden hazırlanmış değişiklikleri gösterir',
          branch: 'dalları listeler',
          branchN: 'dala geçmeden yeni bir dal oluşturur',
          switch: 'o dala geçer',
          switchC: 'dalı oluşturur ve ona geçer',
          merge: 'o dalı geçerli dalla birleştirir',
          mergeAbort: 'süren birleştirmeyi iptal eder',
          stash: 'değişiklikleri kaydetmeden kenara koyar',
          stashList: 'kenara konanları listeler',
          stashPop: 'en son kenara konanı geri getirir',
          restore: 'o dosyadaki değişiklikleri atar',
          restoreStaged: 'dosyayı hazırlananlardan çıkarır',
          resetSoft: 'son commit’i geri alır, değişiklikleri korur',
          revert: 'son commit’i iptal eden bir commit oluşturur',
          remoteAdd: 'yerel uzak depo “origin” bağlantısını kurar',
          remoteV: 'ayarlı uzak depoları gösterir',
          fetch: 'yenilikleri birleştirmeden indirir',
          pull: 'yenilikleri indirir ve birleştirir',
          push: 'dalı uzak depoya gönderir',
          pushTags: 'etiketleri uzak depoya gönderir',
          tag: 'etiketleri listeler',
          tagN: 'geçerli commit’i o etiketle işaretler',
        },
        grupos: {
          basico: 'Temel bilgiler',
          ramas: 'Dallar',
          guardar: 'Kaydetme ve geri alma',
          remoto: 'Yerel uzak depo',
        },
        archivos: {
          titulo: 'Alıştırma dosyaları',
          ayuda: 'Yalnızca bu dosyalar düzenlenebilir, en fazla 2000 karakterlik metinle.',
          guardar: 'Dosyayı kaydet',
          guardado: 'Dosya kaydedildi.',
          areaTexto: (n) => `${n} içeriği`,
        },
        salida: 'Çıktı',
        salidaVacia: "git'in yanıtını burada görmek için bir komuta basın.",
        codigo: (n) => (n === 0 ? 'Sorunsuz tamamlandı' : `${n} koduyla tamamlandı`),
        truncada: 'Çıktı kesildi.',
        historial: 'Geçmiş',
        historialVacio: 'Henüz commit yok: git init, git add ve git commit çalıştırın.',
        conflicto: {
          titulo: 'Yönlendirmeli alıştırma: bir çakışma',
          intro:
            'İki dal aynı satırı değiştirir. Çakışmanın nasıl göründüğünü ve nasıl çözüldüğünü göreceksiniz.',
          paso: (n, total) => `Adım ${n} / ${total}`,
          ejecutar: 'Bu adımı çalıştır',
          hecho: 'Tamam',
          reempezar: 'Baştan başla',
          esperado: 'Git çakışmayı bildirdi: bu adımda beklenen budur.',
          elegir: {
            mia: "main'dekini koru (yeşil)",
            otra: "rama-a'dakini koru (kırmızı)",
            ambas: 'İkisini de koru',
          },
          final: 'Tamam: bir çakışmayı çözdünüz. Geçmişe bakın.',
          pasos: [
            {
              titulo: 'Laboratuvarı hazırla',
              texto:
                'Laboratuvar sıfırlanır ve colores.txt (“color: azul”) ile ilk commit yapılır.',
            },
            {
              titulo: 'Satırı rama-a üzerinde değiştir',
              texto: 'rama-a dalı oluşturulur, satır “color: rojo” olur ve commit edilir.',
            },
            {
              titulo: 'Aynı satırı main üzerinde değiştir',
              texto: 'main dalına dönülür, satır “color: verde” olur ve commit edilir.',
            },
            {
              titulo: 'Birleştirmeyi dene',
              texto:
                'rama-a, main ile birleştirilir. Git hangi satırı koruyacağını bilemez ve bir çakışma bırakır.',
            },
            {
              titulo: 'Bir sürüm seç',
              texto:
                'Satırın hangi sürümünü koruyacağınızı seçin. colores.txt artık çakışma işaretlerini içerir.',
            },
            {
              titulo: 'Çözümü onayla',
              texto: 'colores.txt hazırlanır (add) ve birleştirmeyi kapatan commit yapılır.',
            },
          ],
          progreso: (n, total) => `${total} adımın ${n} tanesi tamam`,
          queHace: 'Ne yapar',
          porQueTitulo: 'Neden',
          porQue: [
            'Pratik için en az bir commit’i olan bir depo gerekir: iki dalın ortak başlangıç noktasıdır.',
            'Dal ayrı bir çalışma hattıdır: burada değiştirdikleriniz birleştirilene kadar main’e dokunmaz.',
            'Bu arada main de ilerler ve AYNI satırı değiştirir: çakışma böyle hazırlanır.',
            'git merge iki geçmişi birleştirmeye çalışır. İkisi de aynı satırı değiştirdiği için kendi başına karar veremez ve durur.',
            'Çakışmayı çözmek, dosyayı düzenleyip son metni bırakmaktır: <<<<<<<, ======= ve >>>>>>> işaretlerini kaldırmak.',
            'git add çakışmayı çözüldü olarak işaretler, commit birleştirmeyi bitirir: geçmiş iki dalı birleşmiş gösterir.',
          ],
          ordenes: 'Bu adımın komutları',
          escribe: (archivo, texto) => `${archivo} dosyasına yazar: «${texto}»`,
          reinicia: 'Laboratuvarı sıfırlar (yalnızca alıştırma klasörünü siler)',
          eligeAntes: 'Önce satırın bir sürümünü seçin.',
          resultado: 'git’in yanıtı',
          sinResultado:
            '«Bu adımı çalıştır» düğmesine basın; git’in yanıtı burada, adımın yanında görünür.',
          fallo:
            'Bir komut beklenmedik biçimde başarısız oldu: çıktıyı okuyup «Baştan başla»yı deneyin.',
          anterior: 'Önceki',
          siguiente: 'Sonraki',
        },
        modos: 'Laboratuvar modu',
        modoGuiado: 'Rehberli alıştırma',
        modoLibre: 'Serbest pratik',
      },
    },
    exportar: {
      boton: 'Dışa aktar',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Belge hazırlanıyor…',
      hecho: 'Kılavuz dışa aktarıldı',
      tituloHttp: 'HTTP durum kodları ve yöntemleri kılavuzu',
      tituloGit: 'Git ve GitHub kılavuzu',
    },
  },
  editorCodigo: {
    intro: (mb) =>
      `En fazla ${mb} MB'a kadar metin dosyaları için söz dizimi vurgulamalı hafif bir düzenleyici. Dosyayı sistem iletişim kutusunda seçin; kaydetme her zaman onay ister ve önce WolfCore Dev veri klasörüne bir kopya bırakır.`,
    abrir: 'Dosya aç…',
    abriendo: 'Açılıyor…',
    guardar: 'Kaydet',
    guardando: 'Kaydediliyor…',
    recargar: 'Diskten yeniden yükle',
    vacio: 'Düzenlemeye başlamak için bir dosya açın.',
    sinCambios: 'Değişiklik yok',
    conCambios: 'Kaydedilmemiş değişiklikler',
    posicion: (linea, columna) => `Satır ${linea}, sütun ${columna}`,
    areaTexto: (nombre) => `Kod düzenleyici: ${nombre}`,
    salirTeclado: "Düzenleyiciden klavyeyle çıkmak için Esc'e, ardından Tab'a basın.",
    guardado: 'Dosya kaydedildi.',
    copiaPrevia: (ruta) => `Yedek kopya: ${ruta}`,
    cancelar: 'İptal',
    enlaceDuro:
      'Bu dosyanın diskte birden fazla adı var (sabit bağlantı). Kaydetmek bu bağlantıyı koparır: diğer adlar eski içeriği korur.',
    saltosMixtos: {
      aviso: "Bu dosyada karışık satır sonları var. Kaydetmek hepsini LF'ye normalleştirir.",
      aceptar: 'Satır sonlarının normalleştirilmesini kabul ediyorum',
    },
    envGestor: {
      aviso:
        '.env dosyaları, gizli değer akışıyla birlikte proje değişkenlerinde düzenlenir. Düğme, projenin kök dizinindeki .env dosyasını açar; bu, açmaya çalıştığınız dosya olmayabilir.',
      boton: 'Projenin kök dizinindeki .env dosyasını aç',
    },
    huellaPerdida: 'Kaydedildi, ancak yeni parmak izi okunamadı: dosya yeniden yüklendi.',
    confirmarGuardar: {
      titulo: 'Değişiklikleri kaydet',
      texto: (nombre) =>
        `${nombre} yazılmak üzere. Önce, diskte şu an bulunanın bir kopyası WolfCore Dev veri klasörüne kaydedilir.`,
      boton: 'Yedek kopyayla kaydet',
    },
    refuerzo: {
      abrirTitulo: 'Hassas dosya',
      guardarTitulo: 'Hassas bir dosyayı kaydet',
      secreto:
        'Bu dosya gizli bilgiler (özel anahtarlar, belirteçler veya kimlik bilgileri) içeriyor gibi görünüyor. İçeriği ekranda gösterilecek.',
      datosReales:
        'Bu dosya, gerçek veri içerdiği işaretlenmiş bir siteye ait. Yanlış bir değişiklik gerçek bilgileri etkileyebilir.',
      instruccion: (nombre) => `Devam etmek için dosya adını yazın: ${nombre}`,
      etiqueta: 'Dosya adı',
      abrirBoton: 'Yine de aç',
      guardarBoton: 'Yine de kaydet',
    },
    cambioExterno: {
      titulo: 'Dosya düzenleyicinin dışında değişti',
      texto:
        'Siz açtığınızdan beri başka bir program onu değiştirdi, bu yüzden hiçbir şey kaydedilmedi. Yeniden yükleyebilirsiniz (değişiklikleriniz kaybolur) veya buradakilerle üzerine yazabilirsiniz.',
      recargar: 'Yeniden yükle ve değişikliklerimi at',
      sobrescribir: 'Üzerine yaz…',
      sobrescribirTitulo: 'Dosyanın üzerine yaz',
      sobrescribirTexto:
        'Diğer programın yaptığı değişiklikler kaybolacak. Şu anki içeriği yedek kopyada kalacak.',
      sobrescribirBoton: 'Evet, üzerine yaz',
      volver: 'Geri dön',
    },
    descartar: {
      titulo: 'Kaydedilmemiş değişiklikler',
      texto: 'Düzenleyicide kaydedilmemiş değişiklikler var. Devam ederseniz kaybolurlar.',
      confirmar: 'Değişiklikleri at',
      seguir: 'Düzenlemeye devam et',
    },
    cm: {
      'Control character': 'Denetim karakteri',
      'Selection deleted': 'Seçim silindi',
      'Go to line': 'Satıra git',
      go: 'git',
      Find: 'Bul',
      Replace: 'Değiştir',
      next: 'sonraki',
      previous: 'önceki',
      all: 'tümü',
      'match case': 'büyük/küçük harf',
      regexp: 'düzenli ifade',
      'by word': 'sözcüğe göre',
      replace: 'değiştir',
      'replace all': 'tümünü değiştir',
      close: 'kapat',
      'current match': 'geçerli eşleşme',
      'on line': 'satırda',
      'replaced match on line $': '$. satırdaki eşleşme değiştirildi',
      'replaced $ matches': '$ eşleşme değiştirildi',
      'folded code': 'katlanmış kod',
      unfold: 'katlamayı aç',
      to: '-',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      'Disk çözümleniyor: yarım dakika sürebilir. İstediğiniz zaman iptal edebilirsiniz.',
    nadaQueLiberar: 'İşaretlenenler alan açmaz (0 B): orada temizlenecek bir şey yok.',
    intro:
      'Önce çözümler ve her öğenin ne kadar yer kapladığını gösterir. Siz onaylayana kadar hiçbir şey silinmez ve kendiliğinden veya arka planda asla çalışmaz.',
    analizar: 'Çözümle',
    analizando: 'Çözümleniyor…',
    cancelarAnalisis: 'İptal',
    analisisCancelado: 'Analiz iptal edildi: yalnızca tamamlanan kategoriler gösteriliyor.',
    ilegibles: (n: number) => `Okunamayan öğeler atlandı (izin yok veya kullanımda): ${n}.`,
    vacio: 'Temizlenecek bir şey yok.',
    categorias: {
      temp: {
        nombre: 'Geçici dosyalar',
        ayuda:
          'TEMP klasörünüzdeki 24 saatten eski dosyalar. Kalıcı olarak silinir; kendiliğinden yeniden oluşurlar.',
      },
      'cache-chrome': {
        nombre: 'Google Chrome önbelleği',
        ayuda: 'Yalnızca her profilin önbellek klasörleri; çerezler, parolalar veya geçmiş asla.',
      },
      'cache-edge': {
        nombre: 'Microsoft Edge önbelleği',
        ayuda: 'Yalnızca her profilin önbellek klasörleri; çerezler, parolalar veya geçmiş asla.',
      },
      'cache-brave': {
        nombre: 'Brave önbelleği',
        ayuda: 'Yalnızca her profilin önbellek klasörleri; çerezler, parolalar veya geçmiş asla.',
      },
      'cache-firefox': {
        nombre: 'Firefox önbelleği',
        ayuda: 'Yalnızca her profilin cache2 klasörü; çerezler, parolalar veya geçmiş asla.',
      },
      'wolfcore-descargas': {
        nombre: 'WolfCore Dev önbelleğe alınmış indirmeleri',
        ayuda: 'Artık kullanılmayan başıboş arşivler. Geri dönüşüm kutusuna gönderilir.',
      },
      'wolfcore-registros': {
        nombre: 'WolfCore Dev günlükleri',
        ayuda: '30 günden eski günlükler. Geri dönüşüm kutusuna gönderilir.',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda:
          "İsteğe bağlı. Windows onu yeniden oluşturur, ancak WolfCore Dev'in yönetici olarak çalışmasını gerektirir.",
      },
      papelera: {
        nombre: 'Geri Dönüşüm Kutusu',
        ayuda: 'Tüm sürücülerdeki Geri Dönüşüm Kutusu’nu boşaltır. Geri alınamaz.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        "Tarayıcı açık veya arka planda çalışıyor: önbelleğini temizlemek için tamamen kapatın (Edge'de başlangıç hızlandırmasını ve arka plan uzantılarını da kapatın)",
      'requiere-admin': "WolfCore Dev'in yönetici olarak çalıştırılmasını gerektirir",
      'ruta-vetada': 'Korumalı yol: temizlenmedi',
      'temp-no-seguro':
        'TEMP değişkeni kullanıcının geçici klasörü olmayan bir klasöre işaret ediyor (Belgeler, bir sürücünün tamamı, bir ağ yolu…): temizlenmedi',
    },
    borradoDefinitivo: 'Kalıcı olarak silinir (kendiliğinden yeniden oluşurlar)',
    borradoPapeleraVaciar: 'Kalıcı olarak silinir: geri getirilemez',
    borradoPapelera: 'Sistem geri dönüşüm kutusuna gönderilir',
    archivos: (n) => (n === 1 ? '1 dosya' : `${n} dosya`),
    carpetas: 'Klasöre göre',
    truncado:
      'Analiz çok uzun sürmesin diye bir sınırda durdu (dosya, taranan klasör veya süre): gösterilenden daha fazlası var.',
    marcadas: (n, t) => `${t} kategoriden ${n} tanesi seçili`,
    total: (b) => `Yaklaşık ${b} boşaltılacak`,
    limpiando: 'Temizleniyor…',
    progresoArchivos: (a, b) => `${b} dosyanın ${a} tanesi işlendi`,
    progresoBytes: (a, b) => `Yaklaşık ${b} içinden ${a} boşaltıldı`,
    limpiar: 'Seçilenleri temizle',
    confirmarTitulo: 'Bu kategoriler temizlensin mi?',
    confirmarTexto: (n) => `${n} kategori temizlenecek.`,
    vaciarPapeleraAviso: 'Geri Dönüşüm Kutusu’nu boşaltmak geri alınamaz.',
    confirmarDefinitivo:
      'TEMP ve önbellekler kalıcı olarak silinir (kendiliğinden yeniden oluşurlar).',
    confirmarPapelera: 'WolfCore Dev günlükleri ve indirmeleri geri dönüşüm kutusuna gider.',
    confirmarPrefetch:
      'Prefetch: Windows onu yeniden oluşturur, ancak programların ilk açılışları biraz daha yavaş olabilir.',
    confirmar: 'Evet, temizle',
    cancelar: 'İptal',
    detener: 'Temizliği durdur',
    resultadoTitulo: 'Sonuç',
    liberado: (b) => `Boşaltılan: ${b}`,
    enPapelera: (b) =>
      `Bunun ${b} kadarı geri dönüşüm kutusunda (boşalttığınızda alan geri gelir).`,
    saltados: (n) => `${n} dosya atlandı`,
    cancelado: 'Temizlik iptal edildi: zaten silinenler silinmiş kalır.',
    topeEjecucion:
      'Bu çalıştırmanın bir sınırına ulaşıldı (dosya veya süre): devam etmek için yeniden analiz edip temizleyin.',
    registroFallido:
      'Temizlik günlüğü artık yazılamadı, bu yüzden temizlik durdu: silinenler o noktaya kadar günlüğe kaydedildi.',
    motivos: {
      'en-uso': 'Kullanımda',
      enlace: 'Bağlantı veya yeniden ayrıştırma noktası (izlenmedi)',
      protegido: 'Korumalı (.env, FlyEnv veya benzeri)',
      cambio: 'Çözümlemeden sonra değişti',
      'sin-papelera': 'Geri dönüşüm kutusu kullanılamıyor',
      ilegible: 'Okunamadı',
      error: 'Silinirken hata',
    },
    verRegistros: 'Günlükleri görüntüle',
    registroEn: (r) => `Bu temizliğin günlüğü: ${r}`,
    otraVez: 'Baştan başla',
    protegidas:
      'Asla dokunulmaz: veriler, yedekler, projeler, veritabanları veya .env dosyaları. Bağlantılar izlenmez ve bu listedeki yolların dışındaki hiçbir şeye dokunulmaz.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Çözümlenen kategoriler: ${total} içinden ${hechas}. Her biri tamamlanır tamamlanmaz aşağıda görünür.`,
  },
  temasUi: {
    modo: 'Tema nasıl seçilir',
    modoFijo: 'Bir tema seç',
    modoSistema: 'Sistemi izle',
    modoSistemaAyuda:
      'Tema, sisteminizin açık veya koyu moduyla birlikte değişir. Açık mod için açık bir temaya, koyu mod için koyu bir temaya tıklayın.',
    paraClaro: 'Açık mod',
    paraOscuro: 'Koyu mod',
    buscar: 'Tema ara',
    sinResultados: 'Aramayla eşleşen tema yok.',
    grupos: { claro: 'Açık', oscuro: 'Koyu', degradado: 'Geçişli' },
    grupoDegradadoAyuda:
      'Arka planda yumuşak bir renk geçişi, üstünde opak kartlar; metin net kalır.',
    nombres: {
      claro: 'WolfCore Açık',
      oscuro: 'WolfCore Koyu',
      aurora: 'Kutup ışığı',
      atardecer: 'Gün batımı',
      oceano: 'Okyanus',
      bosque: 'Orman',
      lavanda: 'Lavanta',
      medianoche: 'Gece yarısı',
    },
    elegir: (nombre: string) => `${nombre} temasını kullan`,
    activo: 'Kullanımda',
    origen: (nombre: string, licencia: string) => `${nombre} paleti · ${licencia}`,
    propio: 'WolfCore teması',
    acentoDelTema: 'Temadan',
    cristalSoloWolfcore: 'Yalnızca WolfCore Açık ve Koyu temalarında kullanılabilir.',
    masTemas: 'Daha fazla tema…',
    personalizar: 'Listeyi özelleştir',
    personalizarAyuda:
      'Görmek istediğiniz temaları işaretleyin. Gizlenen temalar galeriden ve menülerden kaybolur; istediğiniz zaman yeniden gösterebilirsiniz.',
    listo: 'Bitti',
    conteo: (visibles: number, total: number) => `${total} temadan ${visibles} tanesi görünür`,
    mostrarTodos: 'Tümünü göster',
    enLista: (nombre: string) => `${nombre} temasını listede göster`,
    oculto: 'Gizli',
    fijo: 'Sabit',
    fijoBase: 'WolfCore temel temaları her zaman gösterilir.',
    fijoActivo: 'Bu tema kullanımda olduğu için gizlenemez.',
    fijoSistema: '«Sistemi izle» için kullanıldığından gizlenemez.',
  },
  grabacionExtra: {
    resolucion: 'Çıkış çözünürlüğü',
    resoluciones: {
      original: 'Özgün',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'Sağ alt',
      'inf-izq': 'Sol alt',
      'sup-der': 'Sağ üst',
      'sup-izq': 'Sol üst',
    },
    tamanos: { pequena: 'Küçük', mediana: 'Orta', grande: 'Büyük' },
    agrandar: 'Kaynak küçükse büyüt',
    agrandarAyuda:
      'Bu kapalıyken seçilen çözünürlükten küçük bir kaynak kendi boyutunda kaydedilir (büyütmek ayrıntı eklemez).',
    estimacionSinOrigen: 'Dakikadaki tahmini boyutu görmek için neyi kaydedeceğinizi seçin.',
    formato: 'Biçim',
    mp4NoDisponible: 'MP4 bu bilgisayarda kullanılamıyor: WebM olarak kaydedilir.',
    formatoAyuda:
      'WebM (VP9 ve Opus) her zaman çalışır. MP4’ü (H.264 ve AAC) uygulamanın kendisi, harici program olmadan kodlar; neredeyse her oynatıcıda açılır.',
    camara: 'Web kamerası katmanı',
    camaraAyuda:
      'Varsayılan kamerayı kullanır; sistem izin isteyebilir. Yalnızca kayıt sırasında açıktır.',
    camaraEsquina: 'Kamera köşesi',
    camaraTamano: 'Kamera boyutu',
    soloWindows: 'Yalnızca Windows',
    windowsMac: 'Windows ve macOS',
    clicsNota:
      'Tıklamaları vurgulama ve tuşları gösterme kullanılamıyor: uygulamanın dışında sistem bunların ayrı bir program olmadan güvenilir biçimde okunmasına izin vermiyor.',
    formatoNota:
      'WebM olarak ya da bilgisayarınız destekliyorsa MP4 olarak kaydedilir. Önizlemede başı ve sonu kırpabilir, kısa bir GIF dışa aktarabilirsiniz. Her şey bu bilgisayarda olur: hiçbir şey yüklenmez.',
    alternativaNota: 'İsterseniz sisteminizin kendi kaydedicisi de var:',
    editar: 'Kırp ve dışa aktar',
    inicio: 'Başlangıç (sn)',
    fin: 'Bitiş (sn)',
    marcarInicio: 'Başlangıç burası',
    marcarFin: 'Bitiş burası',
    rangoInvalido: 'Bitişten önce, arada en az yarım saniye olan bir başlangıç seçin.',
    recortar: 'Kırp',
    recortarAyuda:
      'Seçilen bölüm yeniden kaydedilir (süresi kadar sürer) ve kaydedilmemiş kaydın yerini alır.',
    recortada: 'Tamam: kayıt kırpıldı.',
    cancelar: 'İptal',
    gif: 'GIF',
    gifFps: 'Saniyedeki kare',
    gifAncho: 'Genişlik',
    gifExportar: 'GIF olarak dışa aktar…',
    gifGuardado: 'GIF şuraya kaydedildi:',
    errorEdicion: 'Tamamlanamadı. Daha kısa bir bölüm deneyin.',
    vistaFormatoNota: 'WebM tarayıcılarda ve VLC’de, MP4 neredeyse her oynatıcıda açılır.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `Çıkış ${ancho}×${alto}, ${fps} fps: dakikada yaklaşık ${tamano}.`,
    recortando: (pct: number) => `Kırpılıyor… %${pct}`,
    gifAyuda: (max: number) => `Seçilen bölümden, en fazla ${max} sn ve sessiz.`,
    gifProgreso: (n: number, total: number) => `Kare ${n} / ${total}…`,
    gifRecortado: (max: number) =>
      `Bölüm ${max} sn’den uzun: GIF yalnızca ilk ${max} sn’yi kullanır.`,
  },
  preferencias: {
    efectoCristal: 'Cam efekti',
    efectoCristalAyuda:
      'Yumuşak geçişli bir arka plan ve hafif yarı saydam yüzeyler; metin net kalsın diye bulanıklık yok. Bilgisayarınız daha az saydamlık isterse kendiliğinden kapanır.',
    traduccionParcial: 'Kısmi çeviri',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: 'Karşılama turu',
    asistenteAyuda:
      'Ana ekranların turunu yeniden izleyin: hizmetler, projeler, veritabanları, araçlar ve Doctor.',
    asistenteAbrir: 'Turu izle',
    avanzadas: 'Gelişmiş bölümleri göster',
    avanzadasAyuda:
      'Kenar çubuğuna Kapsayıcılar gibi nadiren kullanılan ekranları ekler. Ctrl+K ile de erişilebilirler.',
    animacionInicio: 'Açılış animasyonu',
    animacionInicioAyuda:
      'Uygulama açılırken logoyu parlayan bir çizgiyle çizer. Tıklayarak atlanabilir. Windows hareketin azaltılmasını istiyorsa yalnızca kısa bir solma gösterilir.',
  },
  paleta: {
    irAServicio: (nombre) => `${nombre} hizmetine git`,
    irAProyecto: (nombre) => `${nombre} projesine git`,
    versionesDe: (nombre) => `${nombre} sürümleri`,
    asistente: 'Karşılama turunu izle',
  },
  env: { bloques: { meilisearch: 'Meilisearch (anahtarıyla birlikte)' } },
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Henüz veritabanı motoru yok',
      texto:
        'Projelerinizin veritabanlarını oluşturmak ve yönetmek için Hizmetler bölümünden MySQL, MariaDB, PostgreSQL veya MongoDB yükleyin.',
      accion: 'Hizmetlere git',
      externos: (n: string) =>
        `Bu bilgisayarda başka bir programa ait ${n} zaten var, ancak WolfCore Dev harici motorları yönetmez. Burada veritabanı oluşturmak, yedeklemek ve geri yüklemek için Hizmetler bölümünden kendi motorunu yükleyin.`,
    },
    serviciosVacio: {
      titulo: 'Henüz yüklü hizmet yok',
      texto:
        'Hizmetler (Nginx, PHP, veritabanları…) sitelerinizi çalıştıran şeylerdir. Nginx ve PHP ile veya bir veritabanıyla başlayın.',
      accion: 'Hizmet yükle',
    },
    registrosSinFuentes: {
      titulo: 'Henüz günlük yok',
      texto:
        'Bir hizmet, site veya işlem ilk satırını yazar yazmaz günlükler görünür. Bir hizmeti açın ve geri dönün.',
      accion: 'Hizmetlere git',
    },
    registrosElegir: {
      titulo: 'Bir günlük seçin',
      texto: 'Satırlarını canlı izlemek için yukarıdaki seçiciden bir kaynak seçin.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Henüz döküm gelmedi',
      texto:
        'Bir site dump(), dd() veya wd() çalıştırdığında döküm burada anında görünür. Sitenizi açın ve o kodu çalıştırın.',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'Yakalama kapalı',
      texto:
        'Yakalama açıkken sitelerinizin dump() ve dd() çağrıları tarayıcıya dokunmadan buraya ulaşır. Açın ve bir site başlatın.',
      accion: 'Yakalamayı aç',
    },
    depuracionElegir: {
      titulo: 'Bir döküm seçin',
      texto: "İçeriğini, dosyasını ve kaynak URL'sini görmek için listeden bir döküm seçin.",
      accion: '',
    },
    erroresVacio: {
      titulo: 'Günlüklerde hata yok',
      texto:
        'PHP, Nginx ve proje hataları yazılır yazılmaz burada gruplanmış olarak görünür. Boş liste iyi haberdir.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Bir hata seçin',
      texto: 'İzini görmek ve dosyayı düzenleyicide açmak için listeden bir hata seçin.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Henüz denetim yapılmadı',
      texto:
        'Doctor bağlantı noktalarını, hosts dosyasını, sertifikaları ve sürümleri denetler ve başarısız olanın nasıl düzeltileceğini söyler. İlk denetimi çalıştırın.',
      accion: 'Şimdi denetle',
    },
    doctorSinHallazgos: {
      titulo: 'Her şey yolunda',
      texto: 'Son denetimde sorun bulunmadı. Bir şey yanıt vermeyi bırakırsa yeniden denetleyin.',
      accion: 'Yeniden denetle',
    },
    contenedoresVacio: {
      titulo: 'Kapsayıcı yok',
      texto:
        "Bu bilgisayardaki Docker veya Podman kapsayıcıları burada görünür. docker run veya docker compose ile bir tane oluşturun ve Yenile'ye basın.",
      accion: 'Yenile',
    },
    avisos: {
      titulo: 'Bildirim yok',
      texto:
        'Hizmet kesintileri, meşgul bağlantı noktaları ve süresi dolmak üzere olan sertifikalar burada görünecek.',
      accion: '',
    },
    instantaneas: {
      titulo: 'Henüz anlık görüntü yok',
      texto:
        'Anlık görüntü, bir şeyler ters giderse geri dönebilmeniz için bu veritabanının durumunu kaydeder. İlkini yukarıdaki düğmeyle alın.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'Bu sunucunun kendine ait veritabanı yok',
      texto: 'Projeniz için bir veritabanı oluşturun veya mevcut bir dökümü içe aktarın.',
      accion: 'Veritabanı oluştur',
    },
    iaNube: {
      titulo: 'Henüz yapay zekâ sağlayıcısı yok',
      texto:
        'Bir sağlayıcı (OpenAI, Anthropic, OpenRouter ve diğerleri) ajanlarınızın bulut modellerini kullanmasını sağlar. Anahtar bu bilgisayarda şifreli olarak saklanır.',
      accion: 'Kendi sağlayıcınızı ekleyin',
    },
    iaSinModelos: {
      titulo: 'Henüz yerel model yok',
      texto: 'Çevrimdışı kullanmak için aşağıdaki listeden bir model indirin.',
      accion: '',
    },
    versiones: {
      titulo: 'Gösterilecek sürüm yok',
      texto: 'Liste resmî katalogdan indirilir. Bağlantınızı denetleyin ve listeyi yenileyin.',
      accion: 'Listeyi yenile',
    },
    buscar: {
      titulo: 'Eşleşme yok',
      texto:
        'Klasörde aramanızla eşleşen bir şey yok. Başka sözcükler deneyin, “Büyük/küçük harf” işaretini kaldırın veya dosya süzgeçlerini gözden geçirin.',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Uygulama açılırken logo animasyonunu istemiyorsanız Ayarlar › Görünüm bölümünden kapatın.',
    titulo: 'Karşılama turu',
    saltar: 'Atla',
    terminar: 'Başla',
    cerrar: 'Turu kapat',
    reabrir: "Çıkmak için Esc'e basın. Ayarlar › Görünüm bölümünden yeniden izleyebilirsiniz.",
    ir: (destino) => `${destino} bölümüne git`,
    pasos: {
      bienvenida: {
        titulo: "WolfCore Dev'e hoş geldiniz",
        texto:
          "Yerel geliştirme ortamınız tek bir pencerede: hizmetler, HTTPS'li .test siteleri, veritabanları, e-posta ve araçlar. Bu tur bir dakika sürer ve bilgisayarınızda hiçbir şeyi değiştirmez.",
      },
      servicios: {
        titulo: 'Hizmetler',
        texto:
          'Nginx, PHP ve veritabanlarını buradan bir anahtarla açın. Henüz yüklü değillerse Sürümler sekmesi onları doğrulanmış bir sağlama toplamıyla indirir.',
      },
      proyectos: {
        titulo: 'Projeler',
        texto:
          "Yeni bir proje oluşturun veya bir klasörü ya da depoyu içe aktarın. Her site HTTPS'li kendi .test adresini alır.",
      },
      bases: {
        titulo: 'Veritabanları',
        texto:
          'Uygulamadan çıkmadan veritabanları oluşturun, dökümleri içe ve dışa aktarın, yedekleyin ve geri yükleyin.',
      },
      herramientas: {
        titulo: 'Araçlar ve Ctrl+K',
        texto:
          "Düzenleyici, arama, karşılaştırma, parolalar, görüntüler ve daha fazlası, bölümlere göre gruplanmış. İhtiyacınız olana atlamak için herhangi bir ekranda Ctrl+K'ye basın.",
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Bağlantı noktalarını, hosts dosyasını, sertifikaları ve sürümleri denetler ve başarısız olanın nasıl düzeltileceğini önerir. Bir şey yanıt vermediğinde açın.',
      },
      listo: {
        titulo: 'Hepsi hazır',
        texto:
          'Bir hizmeti açarak veya ilk projenizi oluşturarak başlayın. Bu turu Ayarlar › Görünüm bölümünden yeniden izleyebilirsiniz.',
      },
    },
  },
  perfiles: {
    avisos: { instancia_no_incluida: p11cTr.ui.respaldo.instanciaNoIncluida },
    asistente: {
      versiones: { sustituida: (v) => `Artık katalogda yok: yerine ${v} yüklenecek.` },
      resultado: { sustituida: (v) => `Profildeki sürüm yerine ${v} yüklendi.` },
    },
    motivos: {
      version_sustituida:
        'Bu sürüm artık katalogda yok: aynı ikincil sürümün (örneğin 8.3) en yenisi yüklendi.',
    },
  },
  inspectorHttp: {
    intro:
      'Bu bilgisayardaki bir adrese gelen webhook’ları ve test isteklerini alın, anında görün. Her şey bellekte kalır: dışa aktarmadığınız sürece diske hiçbir şey yazılmaz.',
    control: 'Denetleyici kontrolü',
    escuchando: 'Yalnızca bu bilgisayarda dinleniyor (127.0.0.1)',
    detenido: 'Durduruldu',
    puerto: 'Port',
    puertoAuto: 'Otomatik',
    iniciar: 'Başlat',
    detener: 'Durdur',
    urlCubo: 'Şuraya gönderin',
    copiarUrl: 'Adresi kopyala',
    tunelActivo: 'İnternete açık:',
    tunel: 'Tünelle dışa aç',
    respuestaBoton: (codigo: number) => `Yanıt: ${codigo}`,
    exportar: 'Dışa aktar',
    exportarJson: 'JSON',
    exportarHar: 'HAR (tarayıcı geliştirici araçları)',
    exportado: 'Dosya kaydedildi. Hassas başlıklar gizlendi.',
    limpiar: 'Temizle',
    recuento: (n: number, tam: string) => `${n} istek · ${tam}`,
    tope: 'En fazla 200 istek veya 20 MB saklanır (en eskiler önce silinir) ve istek başına 1 MB gövde. Araç ya da uygulama kapatılınca durur.',
    vacioTitulo: 'Henüz bir şey gelmedi',
    vacioTextoActivo: 'Yukarıdaki adrese bir istek gönderin: burada anında görünür.',
    vacioTextoApagado: 'Yerel bir adreste istek almak için “Başlat”a basın.',
    ejemplo: 'Bir terminalden deneyin',
    lista: 'Alınan istekler',
    detalle: 'İstek ayrıntıları',
    seleccione: 'Ayrıntılarını görmek için bir istek seçin.',
    desde: (ip: string, hora: string) => `kaynak ${ip} · ${hora}`,
    copiarCurl: 'cURL olarak kopyala',
    curlCopiado: 'cURL kopyalandı; hassas değerler <secreto> olarak yer alır.',
    curlConSecretos: 'cURL, gösterdiğiniz hassas değerlerle birlikte kopyalandı.',
    pestanas: {
      cuerpo: 'Gövde',
      cabeceras: 'Başlıklar',
      consulta: 'Sorgu',
      firma: 'İmza',
      reenviar: 'Yeniden gönder',
    },
    sinCuerpo: 'İsteğin gövdesi yok.',
    sinConsulta: 'İsteğin sorgu parametresi yok.',
    verComo: 'Görünüm',
    vistas: { json: 'JSON', form: 'Form', texto: 'Metin', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Gövde kısaltıldı: ${tam} verinin ilk MB’ı saklandı.`,
    hexRecortado: (tam: string) => `İlk ${tam} gösteriliyor.`,
    oculta: 'Hassas olduğu için gizlendi',
    mostrar: 'Göster',
    ocultar: 'Gizle',
    firma: {
      esquema: 'İmza sağlayıcısı',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'İmzayı içeren başlık',
      secreto: 'Webhook gizli anahtarı',
      verificar: 'Doğrula',
      ayuda:
        'GitHub, X-Hub-Signature-256 başlığında; Stripe ise Stripe-Signature başlığında imzalar. Gizli anahtar yalnızca bu doğrulama için kullanılır: kaydedilmez ve günlüğe yazılmaz.',
      ok: 'İmza geçerli: gövde değiştirilmemiş ve gizli anahtarı bilen biri tarafından gönderilmiş.',
      noCoincide: 'İmza bu gizli anahtarla eşleşmiyor.',
      sinCabecera: (c: string) => `İstekte ${c} başlığı yok.`,
      truncado: 'Doğrulanamıyor: gövde kısaltılmış.',
      formato: 'İmza başlığı beklenen biçimde değil.',
      antigua: (s: number) =>
        `İmzalı zaman damgası ${s} sn önceye ait: Stripe 300 sn’den eski olanları reddeder.`,
    },
    reenviarAyuda:
      'Aynı yöntem, başlıklar ve gövdeyle yazdığınız URL’ye gönderilir (yalnızca http ve https; en fazla 10 sn).',
    incluirSensibles: (n: number) => `Hassas başlıkları ekle (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie ve imzalar olduğu gibi hedef URL’ye gidecek: bunu yalnızca adres size aitse yapın.',
    cabeceraNoValida: (n: string) =>
      `Geçersiz başlık: ${n}. Değer yalnızca Latin karakterleri kabul eder (“€”, “✓” veya emoji olmaz).`,
    noReenviable: 'Bu istek yeniden gönderilemez: gövdesi kısaltılmış veya ikili.',
    urlDestino: 'Hedef URL',
    urlDestinoEj: 'Örn.: http://localhost:8000/webhook',
    reenviar: 'Yeniden gönder',
    respuestaTitulo: 'Gönderene verilecek yanıt',
    respuestaAyuda: 'İsteği gönderenin aldığı: durum kodu, başlıklar ve gövde (en fazla 64 KB).',
    codigo: 'Durum kodu',
    cabeceras: 'Başlıklar',
    cuerpo: 'Gövde',
    guardarRespuesta: 'Yanıtı kaydet',
    respuestaGuardada: 'Yanıt kaydedildi.',
    tuneles: {
      titulo: 'Webhook denetleyicisi',
      inactivo:
        'Denetleyici dinlemiyor. Araçlar › HTTP istemcisi › Webhook denetleyicisi bölümünden başlatın ve “Tünelle dışa aç”a yeniden basın.',
      texto: (p: number) =>
        `Bu bilgisayarın ${p} portunda dinliyor. Tünel, GitHub, Stripe veya diğer hizmetlerden gerçek webhook’lar almak için ona herkese açık bir adres verir.`,
      puerto: 'Yerel port',
      publica: 'Herkese açık adres',
      proveedor: 'Sağlayıcı',
      abrir: 'Tüneli aç',
      abriendo: 'Açılıyor…',
      cerrar: 'Tüneli kapat',
      volver: 'Denetleyiciye dön',
      detener: 'Denetleyiciyi durdur',
      nota: 'Denetleyiciyi durdurduğunuzda veya uygulamayı kapattığınızda tünel kapanır.',
      confirmarTitulo: 'Denetleyici internete açılsın mı?',
      confirmarTexto: (p: number) =>
        `Adrese sahip herkes bu bilgisayarın ${p} portuna istek gönderebilir ve yapılandırılan yanıtı alır. Bilgisayardaki başka hiçbir şey dışa açılmaz.`,
    },
  },
  registroSql: {
    boton: 'Sorgu günlüğü',
    titulo: (nombre: string) => `Sorgu günlüğü · ${nombre}`,
    descripcion:
      'Sunucunun aldığı her sorguyu kaydeder; böylece uygulamanızın ne yaptığını canlı olarak görebilirsiniz. Tüm sunucuyu etkileyen bir değişikliktir ve yalnızca WolfCore Dev tarafından yönetilen sunucularda kullanılabilir.',
    cargando: 'Günlük durumu okunuyor…',
    estadoTitulo: 'Günlük durumu',
    estadoActivo: 'Tüm sorgular kaydediliyor',
    estadoApagado: 'Günlük kapalı',
    apagaEn: (min: number) => `${min} min sonra kendiliğinden kapanır.`,
    fines: {
      usuario: 'Siz kapattınız.',
      plazo: 'Süre dolunca kendiliğinden kapandı.',
      tope: 'Boyut sınırına ulaşınca kendiliğinden kapandı.',
      arranque: 'Kendiliğinden kapandı: önceki bir oturumdan açık kalmıştı.',
      cierre: 'Uygulama kapanırken kapatıldı.',
    },
    noGestionada:
      'Bu sunucu WolfCore Dev tarafından yönetilmiyor: günlüğünü açmak başka bir programın yapılandırmasını değiştirir, bu yüzden burada sunulmaz.',
    avisoSensible:
      'Günlük her sorguyu değerleriyle (e-postalar, karma parolalar, kişisel veriler) birlikte saklar ve hızla büyür: yalnızca ihtiyacınız olduğu sürece kullanın. Kendiliğinden kapanır, boyut sınırı vardır ve WolfCore Dev günlük klasöründe tutulur.',
    avisoSinValores:
      'Bu sunucuda gerçek veri içeren veritabanları var: sorgular değerleri olmadan gösterilir. Günlük kendiliğinden kapanır ve boyut sınırı vardır.',
    minutos: 'Şu süre sonra kapat (min)',
    activar: 'Günlüğü aç',
    desactivar: 'Günlüğü kapat',
    borrar: 'Günlüğü sil',
    tamano: (actual: string, tope: string) => `Dosya: ${actual} / en fazla ${tope}`,
    confirmarTitulo: 'Tüm sunucunun günlüğü değiştirilsin mi?',
    confirmarBorrarTitulo: 'Günlük dosyası silinsin mi?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre}, ${min} min boyunca tüm veritabanlarındaki tüm sorguları kaydedecek; ardından kendiliğinden kapanacak.`,
    confirmarDesactivar: (nombre: string) => `${nombre} sorguları kaydetmeyi bırakacak.`,
    confirmarBorrar: 'Kaydedilen sorguları içeren dosya silinecek. Bu işlem geri alınamaz.',
    confirmarBorrarPg:
      'PostgreSQL’de sorgular hizmetin kendi günlüğüne yazılır: başlangıç mesajları dahil tamamen boşaltılacak. Bu işlem geri alınamaz.',
    confirmarBoton: 'Evet, değiştir',
    activado: 'Günlük açıldı.',
    desactivado: 'Günlük kapatıldı.',
    borrado: 'Günlük dosyası silindi.',
    filtroTexto: 'Metne göre filtrele',
    filtroBase: 'Veritabanı',
    filtroTipo: 'Deyim türü',
    umbral: 'Yavaş eşiği (ms)',
    pausar: 'Duraklat',
    seguir: 'Devam et',
    limpiarVista: 'Görünümü temizle',
    sinDuracion:
      'MySQL ve MariaDB bu günlükte süreyi kaydetmez: yavaş sorgular için “Yavaş sorgular” aracını kullanın.',
    sinCoincidencias: 'Filtreyle eşleşen sorgu yok',
    vacioTitulo: 'Henüz sorgu yok',
    vacioActivo: 'Uygulamanızı kullanın: sorgular birkaç saniye içinde burada görünür.',
    vacioApagado: 'Sorguları canlı görmek için günlüğü açın.',
    columnas: { hora: 'Saat', base: 'Veritabanı', tipo: 'Tür', duracion: 'Süre', sql: 'SQL' },
    tipos: {
      select: 'Okuma',
      insert: 'Ekleme',
      update: 'Güncelleme',
      delete: 'Silme',
      ddl: 'Yapı',
      transaccion: 'İşlem',
      otra: 'Diğer',
    },
    lenta: 'Yavaş',
    sqlOculto: 'SQL gizli (değerler olmadan gösterilemez)',
  },
  consultasLentas: {
    boton: 'Yavaş sorgular',
    titulo: (motor) => `${motor} üzerindeki yavaş sorgular`,
    descripcion: 'Seçtiğiniz süreden uzun süren sorgular, en yavaştan en hızlıya.',
    cargando: 'Yavaş sorgular yükleniyor…',
    estadoTitulo: 'Günlük durumu',
    estadoActivo: (s) => `Günlük kaydı açık: ${s} sn'yi aşan sorgular kaydedilir.`,
    estadoApagado: 'Günlük kaydı kapalı.',
    noGestionada:
      'WolfCore Dev bu sunucuyu yönetmiyor (örneğin başka bir programın başlattığı): burada yalnızca görüntüleyebilir, değiştiremezsiniz.',
    umbral: 'Şundan uzun süren sorguları kaydet (saniye)',
    activar: 'Günlük kaydını aç',
    aplicarUmbral: 'Süreyi değiştir',
    desactivar: 'Günlük kaydını kapat',
    actualizar: 'Günlüğü yeniden oku',
    confirmarTitulo: 'Yavaş sorgu günlüğünü değiştir',
    confirmarActivar: (motor, s) =>
      `Günlük kaydı tüm ${motor} sunucusu için açılacak (${s} sn'yi aşan sorgular) ve yapılandırmasına kaydedilecek. Tüm veritabanlarını etkiler.`,
    confirmarDesactivar: (motor) =>
      `Günlük kaydı tüm ${motor} sunucusu için kapatılacak ve yapılandırmasına kaydedilecek. Daha önce kaydedilenler saklanır.`,
    confirmarBoton: 'Değişikliği onayla',
    cancelar: 'İptal',
    activado: 'Yavaş sorgu günlüğü açıldı',
    desactivado: 'Yavaş sorgu günlüğü kapatıldı',
    privacidad:
      'SQL, değerleri “?” ile değiştirilmiş olarak gösterilir, çünkü gerçek müşteri verileri içerebilir. Bunların hiçbiri bu bilgisayardan çıkmaz veya uygulama günlüklerine yazılmaz.',
    columnas: {
      duracion: 'Süre',
      filas: 'İncelenen satırlar',
      base: 'Veritabanı',
      fecha: 'Tarih',
      sql: 'Sorgu',
      acciones: 'İşlemler',
    },
    sinBase: 'Atfedilmedi',
    verLiteral: 'Değişmezi göster',
    ocultarLiteral: 'Değişmezi gizle',
    literalAviso: 'SQL olduğu gibi, değerleriyle',
    sqlOculto: 'SQL gizli',
    sqlOcultoAyuda:
      'Bu sorgu gerçek verileri riske atmadan gösterilemez: bu sunucuda gerçek veri içeren veritabanları var veya sorgu güvenle bir veritabanına atfedilemiyor.',
    copiar: 'Kopyala',
    copiado: 'Sorgu kopyalandı',
    truncado: (n) => `Günlüğün sonundan (son 5 MB) en fazla ${n} en yavaş sorgu gösteriliyor.`,
    vacioTitulo: 'Henüz yavaş sorgu kaydedilmedi',
    vacioTextoApagado:
      'Günlük kaydını açın ve sitelerinizi kullanın: seçilen süreden uzun süren sorgular burada görünecek.',
    vacioTextoActivo:
      'Şimdiye kadar hiçbir sorgu seçilen süreyi aşmadı. Sitelerinizi kullanın ve günlüğü yeniden okuyun.',
  },
  esquemaBd: {
    boton: 'Şemayı görüntüle',
    titulo: (base) => `${base} şeması`,
    descripcion:
      'Salt okunur: tablolar, sütunlar, anahtarlar ve ilişkiler. Tablolarınızdaki hiçbir veri okunmaz.',
    cargando: 'Şema okunuyor…',
    error: 'Veritabanı şeması okunamadı.',
    reintentar: 'Yeniden dene',
    buscar: 'Bir tablo ara',
    tablas: (n) => plural(n, 'tablo', 'tablo'),
    vista: 'görünüm',
    truncado: (n) => `Liste ${n} tabloya kısaltıldı: veritabanında daha fazlası var.`,
    sinResultados: 'Aramayla eşleşen tablo yok.',
    elegir: 'Sütunlarını, anahtarlarını ve ilişkilerini görmek için listeden bir tablo seçin.',
    columnas: 'Sütunlar',
    indices: 'Dizinler',
    sinIndices: 'Bu tablonun dizini yok.',
    relaciones: 'İlişkiler',
    sinRelaciones: 'Bu tablonun diğerleriyle ilişkisi yok.',
    salientes: 'Başvurduğu',
    entrantes: 'Başvurulan',
    alBorrar: 'Silindiğinde:',
    alActualizar: 'Güncellendiğinde:',
    irA: (tabla) => `${tabla} tablosuna git`,
    col: {
      nombre: 'Sütun',
      tipo: 'Tür',
      nulo: 'Boş olabilir',
      defecto: 'Varsayılan',
      clave: 'Anahtar',
    },
    si: 'Evet',
    no: 'Hayır',
    pk: 'PK',
    unico: 'benzersiz',
    vacioTitulo: 'Bu veritabanında tablo yok',
    vacioTexto: 'Tablolar oluşturduğunuzda (örneğin proje geçişlerinizle) burada görünecek.',
    volverAlDiagrama: 'Diyagrama dön',
  },
  asistentes: {
    soloConfiguracion: 'Yapılandırma bulundu; program algılanamadı',
    conectadoPuente: 'wolf mcp köprüsüyle bağlı: WolfCore Dev açık olduğu sürece çalışır',
    motivoSinCli:
      'wolf komutu gerekiyor: Ayarlar’dan (wolf komutu bölümü) PATH’e ekleyin ve yeniden algılayın.',
    notaPuente:
      '«wolf mcp» köprüsü üzerinden bağlanır: dosyada yalnızca onu başlatan komut bulunur, belirteç asla yer almaz ve programı ayrıca açsanız da çalışır. WolfCore Dev açık olmalı ve MCP sunucusu etkin olmalıdır.',
    pestana: 'Asistanları bağla',
    explicacion:
      'Bağlandığında yapay zekâ asistanınız (Claude, Codex…) WolfCore Dev hizmetlerinizi görebilir ve yönetebilir; hassas olan her şey için her zaman onayınız istenir.',
    alcance:
      'WolfCore Dev, her programın yapılandırmasına yalnızca kendi “wolfcore” girdisini ekler veya kaldırır, öncesinde tarihli bir kopya kaydeder ve belirtecinizi bu dosyalara asla yazmaz.',
    notaVariable:
      'Çalışması için asistanı WolfCore Dev üzerinden açın (Yapay Zekâ › Ajanlar › “Bir projede aç”).',
    recargar: 'Yeniden algıla',
    conectado: 'Bağlı: WolfCore Dev üzerinden açın (Yapay Zekâ › Ajanlar)',
    conectadoAppGrafica: 'Bağlanabilmesi için WolfCore Dev üzerinden açın (Yapay Zekâ › Ajanlar)',
    noSePudoLeer: 'Okunamadı',
    instalado: 'Yüklü, bağlı değil',
    noInstalado: 'Yüklü değil',
    noCompatible: 'Henüz desteklenmiyor',
    motivoLocales:
      'Belirtecin düz metin olarak kaydedilmesini gerektirirdi; güvenli bir köprüyle birlikte gelecektir.',
    motivoAppGrafica:
      'Grafik arayüzlü bir uygulamadır ve Yapay Zekâ › Ajanlar onu henüz belirteçle açamaz: mümkün olana kadar “Bağla” devre dışı kalır.',
    motivoIlegible: {
      invalido:
        'Yapılandırması geçerli değil; WolfCore Dev ona dokunmaz. Lütfen düzeltin veya bir kopyadan geri yükleyin.',
      demasiado_grande:
        'Dosya 5 MB’ı aşıyor ve bir yapılandırmaya benzemiyor; WolfCore Dev ona dokunmaz.',
      sin_acceso: 'Dosya açılamadı (izinler veya normal bir dosya değil).',
    },
    conectar: 'Bağla',
    quitar: 'Bağlantıyı kes',
    copiar: 'Yapılandırmayı kopyala',
    carpeta: 'Yapılandırma klasörünü aç',
    archivo: 'Yapılandırma dosyası',
    cambios: 'Dosyada şunlar değişecek:',
    omitidas: (n: number) => `… değişmeyen ${n} satır …`,
    titulo: (n: string) => `${n} bağla`,
    tituloQuitar: (n: string) => `${n} bağlantısını kaldır`,
    aceptarConectar: 'Bağla',
    aceptarQuitar: 'Bağlantıyı kaldır',
    preparando: 'Önizleme hazırlanıyor…',
    archivoNuevo: 'Dosya henüz yok: oluşturulacak.',
    sinCambios: 'Değiştirilecek bir şey yok: zaten böyle.',
    copiaPrevia:
      'Yazmadan önce dosyanın yanına tarihli bir kopya kaydedilir (son 5 kopya saklanır).',
    comentarios:
      'Dikkat: “wolfcore” girdisinin içindeki yorumlar kaybolacak. Dosyanın geri kalanı değişmez.',
    finalesMezclados:
      'Dikkat: dosyada satır sonları karışık (CRLF ve LF) ve dosya baştan yazıldığı için tek biçime getirilecek.',
    hConectado: (n: string) => `${n} bağlandı.`,
    hQuitado: (n: string) => `${n} bağlantısı kaldırıldı.`,
    hSinCambios: 'Hiçbir şey değişmedi.',
    hCopia: (n: string) => `Kopya kaydedildi: ${n}`,
    hTokenEscrito:
      'Dosyada belirteç düz metin olarak yazılıydı: kopya onu gizler ve dosyada artık yoktur.',
    hTokenSigue: (donde: string) =>
      `Belirteç dosyanın başka bir yerinde (“${donde}”) hâlâ düz metin olarak yazılı ve dokunulmadı: lütfen elle siliniz. Önceki kopya onu gizlenmiş (***) olarak saklar.`,
    hCopiada: 'Yapılandırma kopyalandı (belirteç olmadan).',
  },
  avisoPlegable: {
    verDetalles: 'Ayrıntıları göster',
    ocultarDetalles: 'Ayrıntıları gizle',
    tunelesRapidos: 'Hızlı tüneller nasıl çalışır',
    seguridadBuzones: 'Yakalayıcılar ve güvenlikle ilgili notlar',
    sinProveedores: 'Henüz uzak SMTP sağlayıcısı yok',
  },
  agentes: {
    conectado: 'Bağlı',
    desconectar: 'Bağlantıyı kes',
    notaMcpTitulo: 'Ajanlar MCP’de nasıl kimlik doğrular',
  },
  actualizaciones: {
    titulo: 'Güncellemeler',
    dialogoTitulo: 'WolfCore Dev için yeni bir sürüm var',
    versiones: (actual: string, nueva: string) => `Yüklü sürüm: ${actual}. Yeni sürüm: ${nueva}.`,
    notas: 'Yenilikler',
    smartscreen:
      'WolfCore Dev henüz bir kod imzalama sertifikasıyla imzalanmadığı için Windows bir SmartScreen uyarısı gösterebilir. İndirilen dosya, yüklenmeden önce bir sağlama toplamıyla (sha512) doğrulanır.',
    respaldoSinBases:
      'Yüklemeden önce ayarlarınızın bir yedeği kaydedilir. Yedek veritabanlarını ve parolaları içermez: gerekirse veritabanlarının kendi yedeğinizi alın. Onayınız olmadan hiçbir şey yüklenmez.',
    masTarde: 'Daha sonra',
    omitir: 'Bu sürümü atla',
    actualizarAhora: 'Şimdi güncelle',
    instalar: 'Yükle ve yeniden başlat',
    descargando: (porcentaje: number) => `İndiriliyor… %${porcentaje}`,
    lista:
      'Güncelleme indirildi ve doğrulandı. Kurulumda WolfCore Dev kapanır, sihirbaz olmadan kurulur (Windows yönetici izni isteyebilir) ve kendiliğinden yeniden açılır.',
    ajustes: {
      sinClave:
        'Güncellemeler kapalı: bu sürümde yapılandırılmış bir yayın anahtarı yok, bu yüzden yeni bir sürümün özgün olduğunu doğrulayamaz. GitHub’da yayımlanan sürümleri görebilir ve elle yükleyebilirsiniz.',
      abrirPagina: 'Sürümler sayfasını aç',
      reportar: 'Sorun bildir veya özellik iste',
      descripcion:
        "WolfCore Dev yeni sürümleri yalnızca GitHub'da resmî olarak yayımlananlar arasında arar ve onayınız olmadan hiçbirini yüklemez.",
      buscarAlAbrir: 'Açılışta güncellemeleri denetle',
      buscarAhora: 'Şimdi denetle',
      alDia: 'WolfCore Dev güncel.',
      ultima: (fecha: string) => `Son denetim: ${fecha}`,
      nunca: 'Henüz denetlenmedi.',
      omitida: (version: string) => `Atlanan sürüm: ${version}`,
      volverAvisar: 'Yeniden bildir',
    },
  },
  diagramaBd: {
    boton: 'Diyagramı göster',
    titulo: (base: string) => `${base} diyagramı`,
    descripcion:
      'Salt okunur: tablolar, anahtarlar ve ilişkiler yakınlaştırma ve sürükleme ile çizilir. Tablolarınızdaki hiçbir veri okunmaz.',
    ayuda:
      'Hareket etmek için arka planı sürükleyin, yakınlaştırmak veya uzaklaştırmak için fare tekerleğini kullanın. İlişkilerini vurgulamak için bir tabloya tıklayın.',
    calculando: 'Diyagram hesaplanıyor…',
    error: 'Veritabanı diyagramı çizilemedi.',
    recortado: (mostradas: number, total: number) =>
      `${total} tablonun ${mostradas} tanesi çiziliyor: seçilene en yakın olanlar. İlişkileriyle görmek için başka bir tablo seçin.`,
    fueraDeVista: (n: number) => `Görünümün dışındaki tablolarla ilişkiler: ${n}`,
    enfocar: 'Odak tablosu',
    buscar: 'Tablo ara…',
    acercar: 'Yakınlaştır',
    alejar: 'Uzaklaştır',
    ajustar: 'Pencereye sığdır',
    lienzo: 'Veritabanı tablolarının ve ilişkilerinin diyagramı',
    tabla: (nombre: string, columnas: number) => `${nombre} tablosu (${columnas} sütun)`,
    otrasColumnas: (n: number) => `Diğer sütunlar: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: birincil anahtar. FK: yabancı anahtar. Her çizgi bir alanı işaret ettiği alana bağlar; 1:N, hedef tablodaki bir satırın birçok ilişkili satırı olabileceği, 1:1 ise yalnızca bir tane olabileceği anlamına gelir.',
    esquema: 'Şema',
    todosEsquemas: 'Tüm şemalar',
    exportarSvg: 'SVG olarak dışa aktar',
    exportarPng: 'PNG olarak dışa aktar',
    exportado: 'Diyagram kaydedildi.',
    errorExportar: 'Diyagram dışa aktarılamadı.',
    topeAlcanzado: (n: number) =>
      `${n} tablo okuma sınırına ulaşıldı: veritabanında daha fazlası var ve diyagramda görünmüyor.`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Sohbette aç',
    abrirEnChatAyuda:
      'Zen-Pas yalnızca WolfCore Dev hakkında yanıt verir. Bu soruyu, programı ve projelerinizi görmeyen Sohbet’te sorabilirsiniz.',
    fijas: {
      saludo:
        'Merhaba! Ben Zen-Pas, WolfCore Dev asistanıyım. Uygulamanın nasıl kullanılacağını, bir hata veya uyarının ne anlama geldiğini açıklayabilir ve iyileştirmeler önerebilirim. Size nasıl yardımcı olabilirim?',
      gracias: 'Rica ederim! WolfCore Dev ile ilgili başka bir şeye ihtiyacınız olursa buradayım.',
      despedida: 'Görüşmek üzere! Bana ihtiyacınız olduğunda kurt simgesinden açabilirsiniz.',
      ayuda:
        "Ben Zen-Pas, WolfCore Dev'in asistanıyım. Benimle her şey hakkında konuşabilirsiniz: uygulama, programlama ya da aklınızdaki herhangi bir soru. Araçlarım yok: kendi başıma hiçbir şeyi değiştirmem veya çalıştırmam, yalnızca nasıl yapılacağını açıklarım.",
      sinModelo:
        "Yanıt verebilmem için bir yapay zekâ modeline ihtiyacım var ve şu an hiçbiri yok. Seçenek 1 (yerel ve özel): Hizmetler bölümünde Ollama'yı açın ve YZ › Yerel modeller bölümünden bir model kurun (örneğin llama3.2). Seçenek 2: Aşağıdaki seçiciden bir bulut sağlayıcısı seçin.",
    },
    titulo: 'Zen-Pas Asistanı',
    abrir: 'Asistan Zen-Pas’yu aç',
    cerrar: 'Zen-Pas’yu kapat',
    ayudaMover: 'Taşımak için sürükleyin veya ok tuşlarını kullanın; Esc paneli kapatır',
    soloLectura:
      'Salt okunur: Zen-Pas kılavuza ve uygulamanın durumuna bakar, ancak hiçbir şeyi değiştirmez veya çalıştırmaz.',
    conversacion: 'Zen-Pas ile sohbet',
    vacio:
      'Bana istediğinizi sorun: WolfCore Dev nasıl kullanılır, bir hata ne anlama gelir, bir programlama sorusu ya da başka herhangi bir şey.',
    rechazo:
      'Yalnızca WolfCore Dev konusunda yardımcı olabilirim. Uygulamayla ilgili bir soru deneyin.',
    irA: (pantalla: string) => `${pantalla} sayfasına git`,
    fuentes: 'Kılavuz kaynakları',
    viaLocal: (modelo: string) => `${modelo} bu bilgisayarda yanıtladı`,
    viaNube: (nombre: string) => `${nombre} yanıtladı (soru bilgisayardan çıktı)`,
    nuevaConversacion: 'Yeni sohbet',
    ocultar: {
      boton: 'Yardımcıyı gizle',
      ayuda: 'Zen-Pas’ı gizle. «Zen-Pas’tan yardım iste»ye dokununca ya da Ayarlar’dan geri gelir.',
      mostrar: 'Zen-Pas yardımcısını göster',
      descripcion:
        'Uygulamayı ve hatalarını açıklayan yüzen kurt. Görmek istemiyorsanız gizleyebilirsiniz; Zen-Pas’tan yardım istediğinizde ya da buradan açtığınızda geri gelir.',
    },
    pensando: 'Düşünüyor…',
    dondeSeProcesa: 'Nerede işlenir',
    local: 'Bu bilgisayarda (Ollama)',
    saleDelEquipo: 'bilgisayardan çıkar',
    sinModeloLocal:
      'Ollama’da kurulu model yok: Yapay Zekâ › Yerel modeller bölümünden bir tane kurun veya bir bulut sağlayıcısı seçin.',
    avisoNube: (nombre: string) =>
      `Sorunuz, kılavuzdan bazı parçalar ve adsız bir durum özeti bu bilgisayardan ${nombre} tarafına gidecek. Zen-Pas anahtarları ve .env dosyalarını asla göndermez.`,
    aceptoNube: 'Sorumun bu bilgisayardan çıktığını anlıyorum',
    pregunta: 'Sorunuz',
    ejemplo: 'Örneğin: veritabanı nasıl oluştururum?',
    cancelar: 'İptal',
    preguntar: 'Sor',
    enmascarado: 'Yanıtın bir kısmı gizli bir bilgiye benzediği için gizlendi.',
  },
  copias: {
    titulo: 'Yedekler',
    integra:
      'Yedek sağlam: her dosya SHA-256 parmak iziyle eşleşiyor. Şifresiz olduğu için kaynağı doğrulanamaz.',
    sinCifrarTitulo: 'Şifresiz yedek',
    sinCifrarTexto:
      'Şifresiz: kaynağı doğrulanamaz. Hedefe yazabilen herkes onu oraya bırakmış olabilir. Yalnızca sizin olduğunu biliyorsanız açın.',
    sinCifrarAbrir: 'Yine de aç',
    soloNube: (n: number) =>
      n === 1
        ? 'Yalnızca bulutta olan 1 dosya yedeklenmedi (OneDrive’da ama indirilmemiş).'
        : `Yalnızca bulutta olan ${n} dosya yedeklenmedi (OneDrive’da ama indirilmemiş).`,
    configuracion: 'Yapılandırma',
    descripcion:
      'Projelerinizin, WolfCore Dev veritabanlarının ve ayarlarınızın yedekleri; eşitlenen bir klasörde (OneDrive, Google Drive, Dropbox) veya S3 uyumlu depolamada. Yedekler hiçbir zaman .env, anahtar veya node_modules içermez.',
    sinConfigurar:
      'Henüz yedek ayarlanmadı. Nereye kaydedileceğini, neyin dahil edileceğini ve ne zaman alınacağını seçin.',
    configurar: 'Yedekleri ayarla',
    estados: {
      ok: 'Güncel',
      error: 'Sonuncusu başarısız',
      sin: 'Ayarlanmadı',
      curso: 'Yedekleniyor…',
      nunca: 'Henüz yedek yok',
    },
    estado: 'Durum',
    ultima: 'Son yedek',
    proxima: 'Sonraki yedek',
    nunca: 'Henüz yok',
    soloManual: 'Yalnızca siz istediğinizde',
    correcta: 'Başarılı',
    fallida: (motivo: string) => `Başarısız: ${motivo}`,
    hacerAhora: 'Şimdi yedekle',
    copiando: 'Yedek alınıyor…',
    hecha: (n: number) => `Yedek kaydedildi. ${n} yedek saklanıyor.`,
    omitidos: (n: number) => `${n} öğe dahil edilmedi (örneğin hizmeti durmuş bir veritabanı).`,
    destino: 'Hedef',
    incluir: 'Neler dahil',
    cuando: 'Ne zaman',
    cifrado: 'Şifreleme',
    cambiar: 'Değiştir',
    probar: 'Bağlantıyı test et',
    probarOk: 'Bağlantı sorunsuz: hedefe yazılabiliyor.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Başka klasör',
      s3: 'S3 uyumlu',
    },
    opciones: {
      proyectos: 'Projeler',
      git: 'Her projenin .git klasörü',
      bases: 'WolfCore Dev veritabanları',
      config: 'WolfCore Dev ayarları',
    },
    ayudas: {
      proyectos: 'node_modules ve vendor olmadan. Asla .env veya anahtar dosyaları.',
      git: 'Her projenin Git geçmişi (daha fazla yer kaplar).',
      bases:
        'Çalışan WolfCore Dev örneklerinin dökümleri. Başka bir programın MySQL veya PostgreSQL sunucusuna asla dokunulmaz.',
      config: 'Siteler, sürümler ve ayarlar; anahtar ve gizli bilgi olmadan.',
    },
    nadaIncluido: 'Hiçbir şey seçilmedi',
    frecuencias: { manual: 'Elle', diaria: 'Her gün', semanal: 'Her hafta' },
    frecuencia: 'Sıklık',
    hora: 'Saat',
    dia: 'Gün',
    dias: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
    conservar: 'Saklanacak yedek',
    conservarAyuda: 'Bu bilgisayarın en eski yedekleri kendiliğinden silinir (1 ile 100 arası).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} saat ${hora} · ${conservar} saklanır`,
    resumenManual: (conservar: number) => `Elle · ${conservar} saklanır`,
    programaAyuda: 'Yedek, WolfCore Dev açıkken alınır; o saatte kapalıysa açıldığında alınır.',
    cifrar: 'Parolayla şifrele',
    cifrarAyuda:
      'Parolanızdan türetilen bir anahtarla AES-256-GCM. Parola olmadan hiçbir şey geri yüklenemez: güvenli bir yerde saklayın.',
    sinCifrar: 'Şifresiz',
    cifradaRecordada: 'Şifreli · parola bu bilgisayarda hatırlanıyor',
    cifradaSinRecordar: 'Şifreli · parola her yedekte soruluyor',
    contrasena: 'Parola',
    contrasenaRepetir: 'Parolayı tekrarlayın',
    recordar: 'Bu bilgisayarda hatırla (sistem tarafından şifrelenir)',
    recordarAyuda: 'Zamanlanmış yedekler yalnızca hatırlanan parolayla alınabilir.',
    contrasenaGuardada: 'Parola hatırlanıyor ✓',
    olvidar: 'Unut',
    problemaCorta: (n: number) => `Parola en az ${n} karakter olmalıdır.`,
    problemaDistinta: 'İki parola eşleşmiyor.',
    pedirTitulo: 'Yedek parolası',
    pedirTexto: 'Yedekleri şifreleyen parolayı yazın. Yalnızca bu sefer kullanılır.',
    continuar: 'Devam',
    lista: 'Kaydedilen yedekler',
    listaVacia: 'Bu hedefte henüz yedek yok.',
    actualizar: 'Yenile',
    alcances: { completa: 'Tam', proyecto: 'Proje', base: 'Veritabanı' },
    cifradaEtiqueta: 'Şifreli',
    deOtroEquipo: 'Başka bilgisayardan',
    restaurar: 'Geri yükle…',
    asistente: {
      titulo: 'Yedekleri ayarla',
      pasos: ['Hedef', 'Neler dahil', 'Zaman ve şifreleme'],
      atras: 'Geri',
      siguiente: 'İleri',
      guardar: 'Kaydet',
      destinoAyuda:
        'WolfCore Dev her yedek için hedefe bir dosya yazar; eşitlenen klasörde bulut uygulaması onu yükler.',
      detectadas: 'Bu bilgisayarın eşitlenen klasörleri',
      otraCarpeta: 'Başka klasör…',
      carpetaElegida: 'Seçilen klasör',
      s3: 'S3 uyumlu depolama',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… Yalnızca HTTPS.',
      endpoint: 'Uç nokta',
      region: 'Bölge',
      bucket: 'Kova',
      prefijo: 'Önek (isteğe bağlı)',
      estiloRuta: 'Yol tarzı adresler',
      estiloRutaAyuda:
        'MinIO ve çoğu uyumlu hizmet için açık bırakın; sağlayıcınız bucket.alanadı istiyorsa kapatın.',
      clave: 'Erişim anahtarı',
      secreta: 'Gizli anahtar',
      guardada: 'Kaydedildi ✓',
      clavesAyuda: 'Sistem tarafından şifrelenerek saklanır ve bir daha gösterilmez.',
      ...r21Tr.nube.asistente,
      elegirDestino: 'Devam etmek için bir hedef seçin.',
      faltanClaves: 'Erişim anahtarını ve gizli anahtarı yazın.',
      incluirAyuda:
        'Asla dahil edilmez: .env, özel anahtarlar, araç kimlik bilgileri, node_modules ve vendor.',
      guardado: 'Yedekler ayarlandı.',
    },
    restaurarTitulo: (fecha: string) => `${fecha} tarihli yedeği geri yükle`,
    abrir: 'Yedeği aç',
    abriendo: 'Yedek indiriliyor ve doğrulanıyor…',
    contrasenaCopia: 'Bu yedek şifreli: parolasını yazın.',
    verificada: 'Yedek doğrulandı: her dosya SHA-256 parmak iziyle eşleşiyor.',
    proyectos: 'Projeler',
    archivos: (n: number, tamano: string) => `${n} dosya · ${tamano}`,
    bases: 'Veritabanları',
    baseReemplaza: 'Zaten var: değiştirilir (önce bir anlık görüntü kaydedilir).',
    baseNueva: 'Kendi WolfCore Dev örneğinde oluşturulur.',
    baseApagada: 'Geri yüklemek için WolfCore Dev örneğini başlatın.',
    config: 'WolfCore Dev ayarları',
    configAyuda:
      '.wolfperfil profili olarak kaydedilir: uygulamadan önce neyin değişeceğini görmek için Profiller’den içe aktarın.',
    carpeta: 'Geri yükleme klasörü',
    elegirCarpeta: 'Klasör seç…',
    sinCarpeta: 'Klasör seçilmedi',
    carpetaAyuda: 'Her proje yeni bir alt klasöre gider: hiçbir şeyin üzerine yazılmaz.',
    nadaElegido: 'Neyin geri yükleneceğini seçin.',
    confirmarTitulo: 'Şimdi geri yüklensin mi?',
    confirmarProyectos: (n: number) => `${n} proje yeni klasörlere gidecek.`,
    confirmarBases: (n: number) =>
      `${n} veritabanı kendi WolfCore Dev örneklerine geri yüklenir; mevcut olanların önce anlık görüntüsü kaydedilir.`,
    confirmarConfig: 'Ayarlar daha sonra içe aktarılmak üzere profil olarak kaydedilir.',
    confirmar: 'Geri yükle',
    restaurado: 'Geri yükleme tamamlandı.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `${base} veritabanı geri yüklendi.`,
    restauradoConfig: (archivo: string) => `Ayar profili: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Yedekler: sonuncusu ${hace}`,
      error: (hace: string) => `Yedekler: sonuncusu başarısız (${hace})`,
      nunca: 'Yedekler: henüz yok',
      curso: 'Yedekler: yedek alınıyor…',
      sin: 'Yedekler ayarlanmadı',
    },
    menuProyecto: 'Şimdi buluta yedekle',
    menuSinConfigurar: 'Önce Ayarlar’da yedekleri ayarlayın.',
    menuHecha: (nombre: string) => `${nombre} yedeği buluta kaydedildi.`,
    respaldarNube: 'Buluta da kaydet',
    respaldarNubeAyuda: (destino: string) =>
      `Ayrıca bu veritabanının bir yedeği şuraya: ${destino}`,
    respaldarNubeHecha: 'Bulut yedeği kaydedildi.',
    respaldarNubeFallo: 'Yerel yedek alındı ama bulut yedeği başarısız oldu.',
  },
  respaldoNube: {
    titulo: 'Buluta şifreli yedek',
    descripcion:
      'WolfCore Dev, Google Drive, OneDrive veya Dropbox tarafından eşitlenen bir klasöre şifreli bir dosya kaydeder. Hiçbir buluta oturum açmaz ve parolanızı saklamaz: parola olmadan kimse yedeği açamaz.',
    aviso: 'Parolayı güvenli bir yerde saklayın. Kaybederseniz yedek kurtarılamaz.',
    carpeta: 'Eşitlenen klasör',
    sinCarpeta: 'Henüz bir klasör seçmediniz.',
    elegir: 'Klasör seç…',
    sugeridas: 'Bulunan klasörler',
    copias: 'Saklanacak kopya sayısı',
    incluirBases: 'Veritabanlarını ekle',
    incluirCa: "CA'yı ve sertifikaları ekle",
    frase: 'Şifreleme parolası',
    fraseRepetida: 'Parolayı yineleyin',
    problemas: {
      frase_corta: (min: number) => `Parola en az ${min} karakter olmalıdır.`,
      distinta: 'İki parola birbiriyle eşleşmiyor.',
    },
    respaldar: 'Şimdi yedekle',
    hecho: (copias: number) =>
      `Yedek kaydedildi ve doğrulandı. Klasördeki kopya sayısı: ${copias}.`,
    listaTitulo: 'Klasördeki yedekler',
    vacia: 'Bu klasörde yedek yok.',
    verificar: 'Doğrula',
    restaurar: 'Geri yükle…',
    verificado: 'Yedek bu parolayla açılıyor ve bozulmamış.',
    pideFrase: 'Doğrulamak veya geri yüklemek için parolayı yazın.',
  },
  nav: {
    ayuda: 'Yardım',
    confianza: 'Sertifikalar',
  },
  barra: {
    contraerBuscador: 'Aramayı büyüteçe küçült',
    expandirBuscador: 'Tam aramayı göster',
    plegarMenu: 'Menüyü daralt',
    desplegarMenu: 'Menüyü genişlet',
    memoriaAyuda: 'Ne kadar olacağını seçin: hafif, orta veya derin',
    discoEtiqueta: 'Disk alanı aç',
    discoAyuda:
      'Silinebilecek geçici dosyaları ve önbellekleri bulur, hiçbir şey silmeden önce listeyi gösterir',
    atras: 'Geri (Alt+←)',
    adelante: 'İleri (Alt+→)',
    volverA: (pantalla: string) => `${pantalla} sayfasına dön`,
  },
  ayuda: {
    descripcion:
      'WolfCore Dev kılavuzu, aramalı. Herhangi bir ekranda F1’e basarak ilgili bölümü açın.',
    buscar: 'Kılavuzda arayın… (ör. “bağlantı noktasını değiştirme”, “veritabanı oluşturma”)',
    capitulos: 'Bölümler',
    resultados: (n: number) => `${n} sonuç`,
    sinResultados: (q: string) =>
      `Kılavuzda “${q}” bulunamadı. Başka sözcükler deneyin ya da Zen-Pas’ya sorun.`,
    preguntarLobo: 'Zen-Pas’ya sor',
    soloEspanol: 'Kılavuz şimdilik yalnızca İspanyolca olarak sunuluyor.',
    exportar: {
      boton: 'Dışa aktar',
      capituloPdf: 'Bu bölüm PDF olarak',
      capituloWord: 'Bu bölüm Word (.docx) olarak',
      completoPdf: 'Tüm kılavuz PDF olarak',
      completoWord: 'Tüm kılavuz Word (.docx) olarak',
      preparando: 'Belge hazırlanıyor…',
      hecho: 'Belge kaydedildi',
    },
    masEnManual: 'Kılavuzda daha fazlası →',
    capituloNoExiste: 'Bu bölüm yok. Listeden birini seçin.',
    grupoManual: 'Kılavuz',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `${dominio} için PHP seç →`,
  },
  selectorModelo: {
    vision: 'görsel',
    grupoCombos: 'Kombolar (yedekli birden fazla sağlayıcı)',
    comboEtiqueta: 'Kombo',
    etiqueta: 'Model',
    automatico: 'Otomatik (ilk kullanılabilir yerel model)',
    grupoLocal: 'Bu bilgisayarda',
    grupoNube: 'Bulut (soru bilgisayardan çıkar)',
    nubeEtiqueta: 'Bulut',
    local: 'yerel',
    nube: 'bulut',
    usando: 'Kullanılan: {modelo} ({donde})',
    ollamaApagado: 'Ollama çalışmıyor.',
    encender: 'Açılsın mı? (YZ › Yerel)',
    sinModelos: 'Yüklü yerel model yok.',
    instalar: 'Biri yüklensin mi? (YZ › Yerel)',
    buscar: 'Yeniden ara',
  },
  acercaDe: {
    queEs:
      "WolfCore Dev, Windows'taki yerel geliştirme ortamınızı yönetir: hizmetler, HTTPS'li .test siteleri, veritabanları, tüneller, araçlar ve yapay zekâ, hepsi tek uygulamada.",
    licenciaPrograma: 'WolfCore Dev, MIT lisansı altında dağıtılır.',
    notasTitulo: (v: string) => `${v} sürümündeki yenilikler`,
    sinNotas: 'Bu sürümün notu yok.',
    anteriores: 'Önceki sürümler',
    creditosTitulo: 'Teşekkürler ve üçüncü taraf lisansları',
    creditosTexto:
      'WolfCore Dev özgür yazılımlara dayanır. Bu liste, uygulamayla gelen üretim bağımlılıklarından ve her birinin lisansından oluşturulur.',
    verLicencias: (n: number) => `${n} bağımlılığın tümünü göster`,
    ocultarLicencias: 'Listeyi gizle',
    buscarLicencia: 'Bağımlılık ara…',
    sinCoincidencias: 'Eşleşme yok.',
    abrirManual: 'Kılavuzu aç',
    abrirRepositorio: 'Depo ve sürümler',
  },
  plantillas: {
    renombrar: {
      titulo: 'Şablonu yeniden adlandır',
      hecha: (nombre: string) => `Şablon “${nombre}” olarak yeniden adlandırıldı.`,
      error: 'Şablon yeniden adlandırılamadı',
    },
    carpeta: {
      titulo: 'Klasörden şablon',
      intro:
        'Bir proje klasörü seçin: dosyalarının bir kopyası, yeni projelere başlamak için şablon olarak kaydedilir. .env, vendor, node_modules, .git, anahtarlar ve sır içerebilecek dosyalar hiçbir zaman eklenmez.',
      elegir: 'Klasör seç',
      cambiar: 'Klasörü değiştir',
      sinElegir: 'Henüz bir klasör seçmediniz.',
    },
    lista: {
      desdeCarpeta: 'Klasörden oluştur',
      editarEtiqueta: (nombre: string) => `${nombre} şablonunu yeniden adlandır`,
    },
  },
  capacidadesModelo: {
    aria: 'Model yetenekleri',
    detalle: "Ollama'ya göre aile, boyut, nicemleme ve bağlam",
    segunOllama: "Ollama'ya göre.",
    estimada: 'Model adından tahmin edildi: Ollama bunu doğrulamıyor.',
    contexto: (n: string) => `${n} bağlam`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Görme',
      audio: 'Ses',
      herramientas: 'Araçlar',
      codigo: 'Kod',
      razonamiento: 'Akıl yürütme',
      embeddings: 'Gömmeler',
      contextoLargo: 'Uzun bağlam',
    },
    descripciones: {
      vision: 'görüntüleri anlar',
      audio: 'sesi anlar',
      herramientas: 'uygulamanızdaki araçları (işlevleri) çağırabilir',
      codigo: 'programlama ve kod tamamlama için tasarlandı',
      razonamiento: 'yanıtlamadan önce adım adım düşünür',
      embeddings: 'arama için metni vektörlere dönüştürür; sohbet için değildir',
      contextoLargo: 'uzun metinleri tek seferde kabul eder',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Güne ve sağlayıcıya göre token' : 'Güne ve sağlayıcıya göre tahmini maliyet',
    metrica: 'Göster',
    tokens: 'Token',
    coste: 'Maliyet',
    unidadTokens: 'token',
    dias90: '90 gün',
    totalPeriodo: (tokens: string, coste: string) => `Bu dönemde: ${tokens} · tahmini ${coste}`,
    otros: 'Diğerleri',
    sinUso: 'Bu gün istek yok',
    solicitudes: (n: number) => `${n} istek`,
    vacioTitulo: 'Bu dönemde kullanım yok',
    cargando: 'Kullanım geçmişi yükleniyor…',
  },
  panelDisco: {
    limpiezaCompleta: 'Daha fazla temizlik seçeneği',
    buscando: 'Temizlenebilecekler aranıyor…',
    nada: 'Şu anda güvenle temizlenebilecek bir şey yok.',
    recientes: '24 saatten yeni geçici dosyalara ve kullanımda olanlara dokunulmaz.',
    limpiarX: (x: string) => `${x} temizle`,
    todoEnUso:
      'Hiçbir şey boşaltılmadı: dosyalar kullanımda. Bu programları kapatıp tekrar deneyin.',
    soloPapelera: 'Her şey Geri Dönüşüm Kutusu’na gitti: boşalttığınızda yer geri döner.',
    ahoraLibres: (x: string) => `Şimdi ${x} boş.`,
    usados: (u: string, t: string) => `${t} içinde ${u} kullanımda`,
  },
  nuevoProyecto: {
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `“${nombre}” olarak oluşturulacak (aksansız, küçük harf, tire ile).`,
      irAVersiones: 'Sürümlere git',
    },
    terminal: {
      abrir: 'Bittiğinde klasörde bir terminal aç',
      cual: 'Terminal',
    },
    faltaRuntime: (n: string) => `${n} eksik: projeyi oluşturmadan önce Hizmetler’den yükleyin.`,
    categorias: {
      frontend: 'Ön yüz',
      backend: 'Arka uç',
      estatico: 'Statik',
    },
    tipos: {
      php: { nombre: 'PHP sayfası', descripcion: 'Hazır bir index.php, indirme yok.' },
      node: { nombre: 'Minimal Node.js', descripcion: 'İndirilecek paket olmadan bir server.js.' },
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
    pestana: 'Sohbet',
    lista: 'Konuşmalar',
    nueva: 'Yeni konuşma',
    listaVacia: 'Henüz konuşma yok. İlk iletinizi yazın.',
    sinTitulo: 'Başlıksız konuşma',
    renombrar: 'Yeniden adlandır',
    renombrarTitulo: 'Konuşmanın adı',
    borrar: 'Sil',
    borrarTitulo: 'Bu konuşma silinsin mi?',
    borrarTexto: '«{titulo}» bu bilgisayardan silinecek. Bu işlem geri alınamaz.',
    borrarTodo: 'Tümünü sil',
    borrarTodoTitulo: 'Tüm sohbet geçmişi silinsin mi?',
    borrarTodoTexto: 'Tüm konuşmalar bu bilgisayardan silinecek. Bu işlem geri alınamaz.',
    cancelar: 'İptal',
    cerrar: 'Kapat',
    exportar: '.md olarak dışa aktar',
    exportado: 'Konuşma dışa aktarıldı.',
    exportadoEl: 'WolfCore Dev’den dışa aktarıldı:',
    con: 'ile',
    usted: 'Siz',
    modelo: 'Model',
    sinAcceso:
      'Bu sohbet programınızı, projelerinizi veya dosyalarınızı göremez: yalnızca burada yazdığınızı, yapıştırdığınızı veya eklediğinizi görür. Dosya ve belge oluşturabilir, onayladığınız hatırlatıcıları veya notları hazırlayabilir.',
    vacioTitulo: 'İstediğiniz konuda konuşun',
    vacioTexto:
      'Yukarıdan bir model seçin ve iletinizi yazın. Metin yapıştırabilir veya bir belge (PDF, Word, Excel, metin ya da kod) ekleyebilirsiniz; görsel destekli bir modelle görsel de ekleyebilirsiniz.',
    sug1: 'Bir kavramı basit bir örnekle açıkla',
    sug2: 'Resmî bir e-posta yazmama yardım et',
    sug3: 'Bu metni gözden geçir ve geliştir:',
    sug4: 'Küçük bir proje için fikirler ver',
    escribir: 'İletinizi yazın…',
    enviar: 'Gönder',
    detener: 'Durdur',
    reintentar: 'Yeniden dene',
    copiar: 'Kopyala',
    copiado: 'Kopyalandı',
    copiarCodigo: 'Kodu kopyala',
    codigo: 'kod',
    atajo: 'Enter gönderir · Shift+Enter satır sonu ekler',
    pensando: 'Düşünüyor…',
    razonamiento: 'Modelin muhakemesi',
    incompleta: 'Yanıt bitmeden durduruldu.',
    cortada: 'Yanıt, sağlayıcının uzunluk sınırı nedeniyle kesildi.',
    respondioRespaldo: 'Kombonun yedeği yanıt verdi.',
    enEsteEquipo: 'Bu bilgisayarda',
    saleDelEquipo: 'Bulut: metin bilgisayardan çıkar',
    adjuntar: 'Görsel ekle',
    sinVision:
      'Bu model görselleri desteklemiyor. Görsel eklemek için «görsel» etiketli bir model seçin.',
    imagenTipo: 'Yalnızca PNG, JPEG, WebP veya GIF görselleri kabul edilir.',
    imagenTamano: 'Görsel {mb} MB’tan büyük.',
    imagenMaximo: 'Her iletiye en fazla {n} görsel eklenebilir.',
    imagenesMax: 'En fazla {n} görsel, her biri {mb} (PNG, JPEG, WebP veya GIF).',
    imagenesEnviadas: 'Gönderilen görsel: {n} (geçmişe kaydedilmez).',
    quitarImagen: 'Görseli kaldır',
    secretosTitulo: 'İletinizde anahtar veya gizli bilgi var gibi görünüyor',
    secretosTexto:
      'Bilgisayarınızdan çıkan bilgi geri alınamaz. Göndermeden önce iletiden kaldırabilir veya bilerek olduğu gibi gönderebilirsiniz.',
    secretosNota:
      'Yanlış alarm olabilir (örneğin uzun bir tanımlayıcı). Geçmiş hiçbir zaman anahtar saklamaz: kaydedilirken gizlenirler.',
    secretoClave: 'Anahtar veya belirteç',
    secretoRotulado: 'Parola veya gizli değer',
    secretoPrivada: 'Özel anahtar',
    secretoOpaca: 'Şüpheli uzun dizi',
    secretoLargo: '{n} karakter',
    quitarYEnviar: 'Kaldır ve gönder',
    enviarAsi: 'Olduğu gibi gönder',
    nubeTitulo: 'Bu ileti bilgisayarınızdan çıkacak',
    nubeTexto:
      'Bu sohbette yazdığınız her şey (ve görseller) internet üzerinden {proveedores} sağlayıcısına gönderilecek. Sağlayıcı bunları saklayabilir ve kullanım, planınıza göre ücretli olabilir. Bunu istemiyorsanız yerel bir model seçin.',
    nubeNota:
      'Her sağlayıcı için yalnızca bir kez sorulur. Uyarıyı istediğiniz zaman geri alabilirsiniz.',
    nubeAceptar: 'Anladım, devam et',
    nubeRevocar: 'Bulut uyarısını geri al',
  },
  grabadora: {
    vista: {
      titulo: 'Kayıt tamamlandı',
      recuperada: 'Bu kayıt, bitmeden kapanan önceki bir oturumdan kalmadır.',
      topeDuracion: 'Süre sınırında durdu.',
      topeTamano: 'Boyut sınırında durdu.',
      cortadaPorError: 'Bir hata nedeniyle kesildi; o ana kadar kaydedilenler korundu.',
      reproductor: 'Kayıt oynatıcısı',
      sinVideo: 'Video yüklenemedi.',
      duracion: 'Süre',
      tamano: 'Boyut',
      formato: 'Biçim',
      guardadaEn: 'Kaydedildi:',
      rutaCopiada: 'Yol kopyalandı.',
      errorAccion:
        'Tamamlanamadı. Kaydediyorsanız başka bir ad veya klasör seçin ve boş alanı kontrol edin.',
      confirmarDescartar: 'Kayıt atılsın mı? Silinir ve geri alınamaz.',
      descartarSi: 'Evet, at',
      no: 'Hayır',
      guardar: 'Farklı kaydet…',
      copiarRuta: 'Yolu kopyala',
      abrirCarpeta: 'Klasörü aç',
      descartar: 'At',
      cerrar: 'Kapat',
      formatoNota:
        'WebM tarayıcılarda ve VLC’de açılır. MP4’e dönüştürmek için ffmpeg gerekir; o henüz WolfCore Dev kataloğunda yok.',
    },
    titulo: 'Ekran kaydı',
    empiezaEn: 'Başlamasına',
    enPausa: 'Duraklatıldı',
    grabando: 'Kaydediliyor',
    guardando: 'Kaydediliyor…',
    preparando: 'Hazırlanıyor…',
    pausar: 'Duraklat',
    reanudar: 'Sürdür',
    detener: 'Durdur',
    cancelar: 'İptal',
    atajo: 'Durdurma kısayolu',
    atajoOcupado: 'Kısayol başka programda: Durdur’u kullanın',
    cercaDuracion: 'Süre sınırına yakın',
    cercaTamano: 'Boyut sınırına yakın',
    audioSistema: 'Sistem sesi',
    microfono: 'Mikrofon',
    pantalla: 'Ekran',
    ventana: 'Pencere',
    area: 'Alan',
  },
  iaUso: {
    titulo: 'Yapay zekâ kullanım geçmişi',
    descripcion:
      "WolfCore Dev'in bir modele yaptığı her istek: Zen-Pas, Sohbet, Telegram, testler ve commit mesajları.",
    privacidad:
      'Yalnızca bu bilgisayarda tutulur; sorularınızın ya da yanıtların metnini, anahtarları asla içermez. Buradan hiçbir şey dışarı çıkmaz.',
    periodo: 'Dönem',
    dias7: '7 gün',
    dias30: '30 gün',
    origen: 'Kaynak',
    origenTodos: 'Tüm kaynaklar',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Sohbet',
    origenTelegram: 'Telegram',
    origenCombo: 'Kombo testi',
    origenPrueba: 'Sağlayıcı testi',
    origenCommit: 'Commit mesajı',
    actualizar: 'Yenile',
    exportar: 'CSV olarak dışa aktar',
    borrar: 'Geçmişi sil',
    solicitudes: 'İstekler',
    conError: 'Hatalı: {n}',
    tokens: 'Token',
    tokensEntrada: 'Giriş',
    tokensSalida: 'Çıkış',
    tokensEstimados: '{n} istekte tahmini (token başına ≈ 4 karakter)',
    coste: 'Maliyet',
    costeEstimado: 'tahmini',
    sinPrecioN: 'Fiyat tablosunda yok: {n} (sayılmadı)',
    duracion: 'Ortalama süre',
    vacio: 'Bu dönemde henüz istek yok.',
    graficaTitulo: 'Günlük token',
    graficaAria: 'Günlük giriş ve çıkış token grafiği',
    graficaDia: '{dia}: {solicitudes} istek, {entrada} giriş, {salida} çıkış',
    tablaTitulo: 'Sağlayıcı ve modele göre',
    colProveedor: 'Sağlayıcı',
    colModelo: 'Model',
    colSolicitudes: 'İstekler',
    colErrores: 'Hatalar',
    colEntrada: 'Giriş',
    colSalida: 'Çıkış',
    colCoste: 'Tahmini maliyet',
    local: 'yerel',
    sinPrecio: 'fiyat yok',
    notaPrecios:
      'Maliyet, uygulamaya gömülü bir fiyat tablosuyla (tarih: {fecha}) yapılmış bir tahmindir; milyon token başına ABD doları. Fiyatlar değişebilir ve hesabınızın tarifeleri farklı olabilir: bu bir fatura değildir. Yerel modeller 0 maliyetlidir.',
    retencion: '{dias} gün saklanır; daha eskisi kendiliğinden silinir.',
    borrarTitulo: 'Yapay zekâ kullanım geçmişi silinsin mi?',
    borrarTexto: 'Kaydedilmiş tüm istekler silinir. Geri alınamaz.',
    borrarConfirmar: 'Geçmişi sil',
    borrado: 'Geçmiş silindi',
    exportado: 'CSV dosyası kaydedildi',
    errorLeer: 'Yapay zekâ kullanım geçmişi okunamadı',
  },
  contenedores: {
    errorDetectar: 'Docker veya Podman denetlenemedi',
    compose: {
      avisoMontajeFuera:
        'Dosya, bilgisayarınızda proje klasörünün dışında kalan bir klasörü bağlıyor: kapsayıcı bu dosyaları okuyabilir ve değiştirebilir.',
      avisoCapAdd:
        'Dosya sistem yetkileri ekliyor (cap_add): kapsayıcı bilgisayarınız üzerinde ek izinlere sahip olacak.',
      avisoDispositivos: 'Dosya, bilgisayarınızdaki aygıtlara erişim veriyor (devices).',
      avisoSecurityOpt:
        'Dosya kapsayıcı korumalarını kapatıyor (security_opt: unconfined, AppArmor veya seccomp).',
      avisoIpcHost: 'Dosya, bilgisayarınızın işlemler arası belleğini paylaşıyor (ipc: host).',
      avisoUsernsHost:
        'Dosya bilgisayarınızın kullanıcılarını kullanıyor (userns_mode: host): kapsayıcı onlardan yalıtılmıyor.',
      avisoBuildSsh: 'Derleme SSH aracınızı kullanıyor (build.ssh): anahtarlarınızı kullanabilir.',
      avisoBuildFuera:
        'Derleme, proje klasörünün dışındaki dosyaları kullanıyor (build.context veya ek bağlamlar).',
      avisoArchivoFuera:
        'Dosya, proje klasörünün dışındaki env_file, gizli bilgi veya yapılandırmaları okuyor.',
      bloqueadoProveedor:
        'Bu dosya bir sağlayıcı (provider) tanımlıyor: Compose, proje klasöründeki bir programı bilgisayarınızda çalıştırırdı. Güvenlik için buradan başlatılamaz veya durdurulamaz.',
      explicacion:
        'Docker Compose, bir projenin klasöründeki compose.yaml veya docker-compose.yml dosyasından birkaç kapsayıcıyı birden başlatır. «İndir» bu kapsayıcıları durdurup kaldırır, ancak birimleri (verilerini) asla silmez.',
      vacioTitulo: 'Hiçbir proje Compose kullanmıyor',
      vacioTexto:
        'Klasöründe compose.yaml veya docker-compose.yml dosyası bulunan WolfCore Dev projeleri burada görünür.',
      servicios: 'Hizmetler',
      estadoCorriendo: 'Çalışıyor',
      estadoDetenido: 'Durduruldu',
      estadoSinCrear: 'Oluşturulmadı',
      resumen: (en: number, total: number) => `${total} içinden ${en} çalışıyor`,
      levantar: 'Başlat',
      bajar: 'İndir',
      registros: 'Günlükler',
      archivo: (a: string) => `Dosya: ${a}`,
      sinCompose: (m: string) =>
        `${m} için Compose kullanılamıyor. Motorun Compose eklentisini kurun (Docker Desktop zaten içerir).`,
      errorArchivo: 'Compose dosyayı okuyamadı:',
      confirmarLevantarTitulo: 'Proje başlatılsın mı?',
      confirmarLevantar: (n: string, a: string) =>
        `«${n}» projesinin ${a} dosyasıyla «docker compose up -d» çalıştırılacak. Dosyada yazanı yapar: İnternetten imaj indirebilir ve kapsayıcı oluşturabilir. Dosyayı siz yazmadıysanız gözden geçirin.`,
      confirmarBajarTitulo: 'Proje indirilsin mi?',
      confirmarBajar: (n: string) =>
        `«${n}» projesinin kapsayıcıları durdurulup kaldırılacak («docker compose down»). Birimler ve imajlar silinmez: veriler korunur.`,
      avisoSocket:
        'Dosya Docker veya Podman soketini bağlıyor: bu kapsayıcı diğer tüm kapsayıcıları denetleyebilir.',
      avisoPrivilegiado:
        'Dosya ayrıcalıklı bir kapsayıcı (privileged) istiyor: bilgisayarınızla neredeyse aynı izinlere sahip olur.',
      avisoRedHost:
        'Dosya bilgisayarınızın ağını kullanıyor (network_mode: host): kapsayıcı ağdan yalıtılmaz.',
      avisoPidHost:
        'Dosya bilgisayarınızın işlemlerini paylaşıyor (pid: host): kapsayıcı diğer işlemleri görebilir.',
      hechoLevantar: (n: string) => `«${n}» projesi başlatıldı.`,
      hechoBajar: (n: string) => `«${n}» projesi indirildi.`,
    },
    volumenes: {
      aviso:
        'Birimler kapsayıcıların verilerini (örneğin bir veritabanı) saklar. Burada yalnızca listelenir: WolfCore Dev bunları asla silmez, böylece yanlışlıkla veri kaybetmezsiniz.',
      vacio: 'Birim yok.',
      columnaNombre: 'Ad',
      columnaDriver: 'Sürücü',
    },
    imagenes: {
      vacioTitulo: 'İmaj yok',
      vacioTexto:
        'İmajlar, kapsayıcıların oluşturulduğu şablonlardır. Docker veya Podman bir imaj indirdiğinde ya da oluşturduğunda burada görünür.',
      columnaNombre: 'Ad',
      columnaEtiqueta: 'Etiket',
      columnaTamano: 'Boyut',
      columnaEstado: 'Kullanım',
      enUso: 'Kullanımda',
      sinUso: 'Kullanılmıyor',
      sinNombre: '(adsız)',
      quitar: 'Kaldır',
      quitarEnUso: 'Bir kapsayıcı kullanıyor: kaldırılamaz',
      confirmarTitulo: 'İmaj kaldırılsın mı?',
      confirmar: (n: string) =>
        `«${n}» imajı bu bilgisayardan kaldırılacak. Yeniden gerekirse tekrar indirilmesi gerekir. Kapsayıcılara ve birimlere dokunulmaz.`,
      hecho: (n: string) => `«${n}» imajı kaldırıldı.`,
    },
    queSon:
      'Kapsayıcı, bilgisayarınızda yalıtılmış çalışan paketlenmiş bir uygulamadır (veritabanı, test sunucusu…). Kullanmak için Docker veya Podman gerekir.',
    pestanaContenedores: 'Kapsayıcılar',
    pestanaImagenes: 'İmajlar',
    pestanaVolumenes: 'Birimler',
    pestanaCompose: 'Compose',
    abrir: 'Aç',
    abrirEn: (u: string) => `${u} adresini tarayıcıda aç`,
    columnaUso: 'CPU ve bellek',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: 'Sil',
    borrarSoloDetenido: 'Yalnızca durdurulmuş bir kapsayıcı silinebilir',
    confirmarBorrarTitulo: 'Kapsayıcı silinsin mi?',
    confirmarBorrar: (n: string) =>
      `«${n}» kapsayıcısı silinecek. Birimlere (kayıtlı verilere) dokunulmaz. Bu işlem geri alınamaz.`,
    hechoBorrado: (n: string) => `«${n}» silindi.`,
    registroPausar: 'Duraklat',
    registroSeguir: 'Takip et',
    registroCopiar: 'Kopyala',
    registroCopiado: 'Günlük kopyalandı.',
    registroPausado: (n: number) => `Duraklatıldı: ${n} yeni satır bekliyor.`,
    registroTope: (n: number) => `En fazla son ${n} satır gösterilir.`,
  },
  multimedia: {
    pestana: 'Ses',
    adjuntar: 'Görsel ekle',
    sinVision:
      'Bu model görsel kabul etmiyor: görme yeteneği olan bir model seçin («görme» etiketi).',
    imagenesSinVision:
      'Seçilen model görsel kabul etmiyor: görme yeteneği olan bir model seçin ya da sormak için görselleri kaldırın.',
    imagenTipo: 'Bu dosya PNG, JPEG, WebP veya GIF görseli değil.',
    imagenTamano: 'Görsel {mb} MB’tan büyük.',
    imagenMaximo: 'Mesaj başına en fazla {n} görsel.',
    imagenPixeles: 'Görselde çok fazla piksel var ({mp} megapikselden fazla).',
    quitarImagen: 'Görseli kaldır',
    imagenAdjunta: 'Eklenen görsel',
    preguntaImagen: 'Bu görsel neyi gösteriyor ve WolfCore Dev’de ne anlama geliyor?',
    dictar: 'Mikrofonla dikte et',
    dictadoParar: 'Durdur ve yazıya dök',
    dictadoCancelar: 'Dikteyi iptal et',
    grabando: 'Kaydediliyor',
    transcribiendo: 'Yazıya dökülüyor…',
    muyCorto: 'Kayıt çok kısaydı.',
    sinMicrofono:
      'Mikrofon kullanılamadı. Takılı olduğunu ve Windows’un masaüstü uygulamalarına izin verdiğini denetleyin.',
    configurarVoz: 'Yapay Zekâ › Ses’te ayarla',
    motivos: {
      desactivado: 'Sesle dikte Yapay Zekâ › Ses’te kapalı.',
      sinMotor:
        'Yerel yazıya dökme programı eksik: Araçlar › Sesten metne’den kurun veya Yapay Zekâ › Ses’te bir sağlayıcı seçin.',
      sinModeloLocal: 'Bir yazıya dökme modeli eksik: Araçlar › Sesten metne’den kurun.',
      sinProveedor: 'Yazıya döken sağlayıcıyı Yapay Zekâ › Ses’te seçin.',
      proveedorSinAudio: 'Seçilen sağlayıcı ses yazıya dökme sunmuyor.',
      sinModelo: 'Sağlayıcının yazıya dökme modelini Yapay Zekâ › Ses’te girin.',
      sinClave: 'Seçilen sağlayıcının kayıtlı anahtarı yok: Yapay Zekâ › Bulut’ta ekleyin.',
      nubeSinAceptar:
        'Yapay Zekâ › Ses’te sesin bilgisayarınızdan o sağlayıcıya gittiğini kabul edin.',
      desconocido: 'Sesle dikte denetlenemedi.',
    },
    leer: 'Sesli oku',
    pausar: 'Duraklat',
    seguir: 'Sürdür',
    parar: 'Durdur',
    bloqueCodigo: 'Kod bloğu',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'bir yol', clave: 'bir anahtar' },
    ajustes: {
      titulo: 'Ses',
      intro:
        'Sorularınızı Zen-Pas’a ve Sohbet’e dikte edin, yanıtları dinleyin. Ses asla kaydedilmez.',
      dictadoTitulo: 'Sesle dikte',
      dictadoIntro:
        'Mikrofona söyledikleriniz nasıl metne dönüşür (Telegram botunun sesli mesajları da).',
      viaLocal: 'Bu bilgisayarda',
      viaProveedor: 'Bir sağlayıcıyla',
      viaNinguna: 'Kapalı',
      localExplica: 'whisper.cpp bilgisayarınızda yazıya döker: ses bilgisayardan çıkmaz.',
      faltaMotor:
        'Yazıya dökme programı (whisper.cpp) eksik. Resmî sağlama toplamıyla Araçlar › Sesten metne’den kurulur.',
      faltaModelo: 'Bir yazıya dökme modeli eksik. Araçlar › Sesten metne’den bir tane kurun.',
      abrirVozATexto: 'Sesten metne’yi aç',
      modeloLocal: 'Model',
      automatico: 'Otomatik (kurulu en iyisi)',
      proveedorExplica:
        'Yapay Zekâ › Bulut’tan sesi yazıya döken bir sağlayıcı (OpenAI, Groq veya başka uyumlu biri). Adresi bu bilgisayarda değilse ses bilgisayardan çıkar.',
      sinProveedores:
        'Sesi yazıya döken bir sağlayıcı yok. Yapay Zekâ › Bulut’ta OpenAI türünde veya uyumlu bir sağlayıcı ekleyin (örneğin Groq).',
      proveedor: 'Sağlayıcı',
      modelo: 'Yazıya dökme modeli',
      modeloEjemplo: 'örn. whisper-1',
      nube: 'bulut',
      enEsteEquipo: 'bu bilgisayarda',
      avisoNube:
        '{proveedor} ile dikte ettiğiniz ses ve Telegram botunun sesli mesajları bilgisayarınızdan o hizmete gider.',
      aceptoNube: 'Sesin bilgisayarımdan çıktığını anlıyorum',
      coste:
        'Sağlayıcı yazıya dökme için ücret alıyorsa her dikte Yapay Zekâ › Kullanım’da «fiyat yok» olarak görünür: uygulamanın tablosunda dakika başına ses fiyatı yok.',
      idioma: 'Dikte dili',
      idiomaApp: 'Uygulama dili ({idioma})',
      idiomaAuto: 'Algıla',
      listo: '{quien} ile dikteye hazır.',
      guardar: 'Kaydet',
      guardado: 'Ses ayarları kaydedildi',
      sinGuardar: 'Kaydedilmemiş değişiklikler var.',
      lecturaTitulo: 'Sesli okuma',
      lecturaIntroNatural:
        'Yanıtlar çevrimdışı olarak doğal veya sistem sesleriyle okunur. Kod blokları okunmaz.',
      lecturaIntro: 'Yanıtlar Windows sesleriyle, çevrimdışı okunur. Kod blokları okunmaz.',
      lecturaAuto: 'Yanıtları otomatik oku (Zen-Pas ve Sohbet)',
      voz: 'Ses',
      vocesNaturales: 'Doğal sesler',
      vocesSistema: 'Sistem sesleri',
      descargarNaturales: 'Doğal sesleri indir',
      naturalesAyuda:
        'Doğal sesler bu bilgisayarda üretilir ve sistem seslerinden çok daha iyi duyulur. Hiçbiri kurulu değilse sistem sesi kullanılır.',
      vozAutomatica: 'Otomatik (uygulama dili)',
      probar: 'Sesi dene',
      muestra: 'Merhaba, ben Zen-Pas. Yanıtlar böyle duyulacak.',
      sinVoces:
        'Windows’ta bu dil için ses yok: varsayılan ses kullanılacak. Sesleri Ayarlar › Saat ve dil › Konuşma’dan ekleyebilirsiniz.',
      sinSintesis: 'Bu bilgisayar konuşma sentezi sunmuyor.',
      comoTranscribe: 'Nasıl yazıya dökülür',
      agregarProveedor: 'Sağlayıcı ekle',
      guardarSinProveedor: 'Kaydedebilmek için bir sağlayıcı ekleyin.',
      guardarSinModelo: 'Kaydedebilmek için model adını yazın.',
      guardarSinAviso:
        'Kaydedebilmek için sesin bilgisayarınızdan çıktığını anladığınızı işaretleyin.',
      agregarAyudaDictado:
        'OpenAI ve Groq, Whisper ile yazıya döker: “Sağlayıcı ekle”de OpenAI’yi ya da Groq şablonuyla “Uyumlu”yu seçin.',
      sinAudioEtiqueta: 'ses yazıya dökmez',
      sinAudioNota: 'Ses yazıya dökmeyenler: {nombres}.',
      nubeLecturaTitulo: 'Bir sağlayıcının sesi (isteğe bağlı)',
      modeloVoz: 'Ses modeli',
      modeloVozEjemplo: 'örn. gpt-4o-mini-tts',
      vozNube: 'Sağlayıcının sesi',
      vozNubeEjemplo: 'örn. alloy',
      sinVozEtiqueta: 'ses yok',
      sinVozNota: 'Ses sunmayanlar: {nombres}.',
      avisoNubeLectura:
        '{proveedor} ile sesli okunan yanıtların metni bilgisayarınızdan çıkar ve bu hizmete gider: Zen-Pas ve Sohbet yanıtları, yerel bir model yazsa bile, ekli belgelerden alınan metin dahil. Yollar ve anahtara benzeyen her şey gönderilmez.',
      aceptoNubeLectura: 'Metnin bilgisayarımdan çıktığını anlıyorum',
      costeLectura: 'Sağlayıcı sesler için ücret alıyorsa her okuma YZ › Kullanım’a kaydedilir.',
      guardarVozNube: 'Sağlayıcının sesini kaydet',
      quitarVozNube: 'Sağlayıcının sesini kaldır',
      vozNubeGuardada: 'Sağlayıcının sesi kaydedildi',
      vozNubeQuitada: 'Sağlayıcının sesi kaldırıldı: yanıtlar bu bilgisayarda okunur.',
      vocesNube: 'Bir sağlayıcının sesi',
      listoLectura: '{quien} ile okumaya hazır.',
      motivosLectura: {
        sinConfigurar: 'Sağlayıcı sesi yok: yanıtlar bu bilgisayarda okunur.',
        sinProveedor: 'Seçilen sağlayıcı artık yok.',
        proveedorSinVoz: 'Seçilen sağlayıcı ses sunmuyor.',
        sinModelo: 'Sağlayıcının ses modelini girin.',
        sinVoz: 'Sağlayıcının sesini girin.',
        sinClave: 'Seçilen sağlayıcının kayıtlı anahtarı yok: YZ › Bulut’ta ekleyin.',
        nubeSinAceptar: 'Metnin bilgisayarınızdan bu sağlayıcıya gittiğini kabul edin.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Hareket etmek için arka planı sürükleyin, yakınlaştırmak için fare tekerleğini kullanın. Bir tabloyu ortalamak, ilişkilerini vurgulamak ve ayrıntılarını sağda görmek için ona tıklayın (veya arayın).',
    cerrar: 'Paneli kapat',
    clavePrimaria: 'Birincil anahtar',
    claveForanea: (destino: string) => `${destino} hedefli yabancı anahtar`,
    admiteNulo: 'NULL olabilir',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `varsayılan ${valor}`,
    referenciaA: 'Başvurduğu…',
    laReferencian: 'Ona başvuranlar…',
    ninguna: 'Yok.',
    verEnEsquema: 'Şemada göster',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman’ın makinesi yok',
    sinMaquina:
      'Windows’ta Podman, kapsayıcıları hafif bir sanal makine (WSL 2) içinde çalıştırır. Bu bilgisayarda henüz yok; bu yüzden Podman yanıt vermiyor.',
    avisoCrear:
      'Podman makinesinin resmî kalıbı indirilir (yaklaşık 1 GB) ve WSL 2 ile oluşturulur. WSL kurulu değilse Podman onu kurmayı dener; Windows yönetici izni veya yeniden başlatma isteyebilir.',
    crear: 'Podman makinesini oluştur ve başlat',
    confirmarCrearTitulo: 'Podman makinesi oluşturulsun mu?',
    confirmarCrear:
      'Podman’ın varsayılan ayarlarıyla “podman machine init --now” çalıştırılacak. Birkaç dakika sürebilir ve iptal edilebilir.',
    apagadaTitulo: (nombre: string) => `“${nombre}” Podman makinesi durdurulmuş`,
    apagada: 'Durduğu sürece Podman kapsayıcıları listeleyemez ve çalıştıramaz.',
    encender: 'Makineyi başlat',
    encendida: 'Makine çalışıyor',
    apagar: 'Makineyi durdur',
    confirmarApagarTitulo: 'Podman makinesi durdurulsun mu?',
    confirmarApagar: (nombre: string) =>
      `“${nombre}” makinesi, içinde çalışan tüm kapsayıcılarla birlikte durdurulacak.`,
    encendidaSinRespuesta:
      'Makine çalışıyor ama Podman henüz yanıt vermiyor. Birkaç saniye bekleyip “Yenile”ye tıklayın.',
    desconocidoTitulo: 'Podman makinesinin durumu okunamadı',
    desconocido:
      'Podman “podman machine list” komutuna yanıt vermedi. Kurulumu kontrol edip yeniden deneyin.',
    reintentar: 'Yeniden dene',
    cancelar: 'İptal',
    paciencia: 'İlk seferde yaklaşık 1 GB indirilir: birkaç dakika sürebilir.',
    operacion: {
      crear: 'Podman makinesi oluşturuluyor…',
      encender: 'Podman makinesi başlatılıyor…',
      apagar: 'Podman makinesi durduruluyor…',
    },
    hecho: {
      crear: 'Podman makinesi oluşturuldu ve başlatıldı.',
      encender: 'Podman makinesi başlatıldı.',
      apagar: 'Podman makinesi durduruldu.',
    },
    cpus: (n: number) => `${n} CPU`,
    memoria: (gb: number) => `${gb} GB bellek`,
    disco: (gb: number) => `${gb} GB disk`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: PHP’yi Apache modülü olarak yüklemek için. WolfCore Dev PHP’yi FastCGI (php-cgi) ile çalıştırır: emin değilseniz NTS’yi kurun. İkisi aynı klasöre kurulur: birini kurmak diğerinin yerini alır.',
        nts: 'Non Thread Safe: WolfCore Dev’in kullandığı derleme (php-cgi ile FastCGI). İkisi aynı klasöre kurulur: birini kurmak diğerinin yerini alır.',
      },
    },
    notas: {
      php74:
        'PHP 7.4, 28.11.2022’den beri güvenlik yaması almıyor. Windows’ta 64 bit Visual C++ 2015–2022 (VC15) kurulu olmalıdır. Yalnızca bu bilgisayarda eski bir projeyi sürdürmek için kullanın.',
    },
    mostrar: 'Eski sürümleri göster',
    aviso:
      'Desteği biten sürümler de gösterilir: artık güvenlik yaması almazlar. Yalnızca test için ya da onlara ihtiyaç duyan bir projeyi sürdürmek için kullanın, dışarıya açık hiçbir şeyde kullanmayın.',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `${puerto} bağlantı noktasını ${nombre} (PID ${pid}) kullanıyor: boşalana kadar Apache başlatılamaz.`,
    etiqueta: 'Web sunucusu',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (.htaccess ile, Nginx arkasında)',
    mostrar: 'Yapılandır',
    ocultar: 'Gizle',
    elegir: 'Sitenin web sunucusu',
    explicacionNginx: 'Nginx siteyi doğrudan sunar: en hızlı ve önerilen seçenek.',
    explicacionApache:
      'Apache projenin .htaccess dosyalarını okur. Nginx önde kalır: alan adı, HTTPS, alt alan adları ve bağlantı noktaları değişmez. Apache yalnızca bu bilgisayarda (127.0.0.1) dinler.',
    noInstalado:
      'Apache yüklü değil. Hizmetler › Yükle bölümünden yükleyin (Apache Lounge, resmi SHA-256 özetiyle doğrulanır; Microsoft Visual C++ Redistributable gerekir).',
    irAServicios: 'Hizmetlere git',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'çalışıyor',
    apagado: 'durduruldu',
    verVista: 'Apache yapılandırmasını göster',
    ocultarVista: 'Yapılandırmayı gizle',
    vistaAyuda: (ruta: string) =>
      `Yalnızca “httpd -t” kabul ederse ${ruta} dosyasına yazılır; öncekinin bir kopyası saklanır.`,
    copiar: 'Kopyala',
    copiado: 'Yapılandırma kopyalandı',
    aplicar: 'Uygula',
    confirmarTitulo: 'Web sunucusunu değiştir',
    confirmarApache: (dominio: string) =>
      `${dominio} artık Apache ile sunulacak ve .htaccess dosyaları uygulanmaya başlayacak. Nginx çalışıyorsa Apache da başlatılacak.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} yeniden yalnızca Nginx ile sunulacak ve .htaccess dosyaları artık uygulanmayacak.`,
    confirmar: 'Değiştir',
    cambiado: 'Web sunucusu değiştirildi.',
    falloApache: 'Apache yapılandırmayı kabul etmedi',
    errorCargar: 'Sitenin web sunucusu okunamadı',
  },
  pruebasSitio: {
    scripts: 'Çalıştırılan (package.json)',
    codigoRepo: 'Depodaki kod çalıştırılır: testler ve yükledikleri her şey.',
    corepack: 'İlk seferde corepack projenin paket yöneticisini indirebilir.',
    noConfiado: p12Tr.confianza.pruebas,
    etiqueta: 'Testler',
    sinEjecutar: 'Çalıştırılmadı',
    sinPruebas: 'Bulunamadı',
    enCurso: 'Çalışıyor…',
    mostrar: 'Göster',
    ocultar: 'Gizle',
    ejecutor: 'Çalıştırıcı',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'Komut',
    ayuda:
      'Proje klasöründe projenin PHP, Node veya Python’u ile çalışır. Düğmeye basana kadar hiçbir şey çalışmaz.',
    vacio:
      'Test bulunamadı. Pest ve PHPUnit (vendor/bin), php artisan test, package.json içindeki “test” betiği ve pytest aranır.',
    ejecutar: 'Testleri çalıştır',
    cancelar: 'İptal',
    salida: 'Test çıktısı',
    sinSalida: 'Henüz çıktı yok.',
    enmascarado: 'Parolalar ve belirteçler çıktıda gizlenir.',
    pasadas: (n: number) => `${n} başarılı`,
    fallidas: (n: number) => `${n} başarısız`,
    duracion: (d: string) => `Süre: ${d}`,
    ultimo: (fecha: string) => `Son: ${fecha}`,
    estado: {
      ok: 'Başarılı',
      fallo: 'Hatalı',
      cancelada: 'İptal edildi',
      error: 'Çalıştırılamadı',
    },
    errorCargar: 'Test durumu okunamadı',
  },
  insigniaCalidad: {
    baja: 'Düşük kalite',
    media: 'Orta kalite',
    alta: 'Yüksek kalite',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Kamu malı',
      'no-card': 'yayımlanmış kart yok',
      'see-card': 'sesin kartına bakın',
      'all-rights-reserved': 'Tüm hakları saklıdır',
    },
    retirada: 'katalogdan kaldırıldı',
    noComercial: 'yalnızca ticari olmayan kullanım',
    niveles: {
      natural: 'Doğal',
      alta: 'Yüksek',
      media: 'Orta',
      basica: 'Temel',
    },
    generos: {
      f: 'Kadın sesi',
      m: 'Erkek sesi',
    },
    licencia: 'Lisans: {licencia}',
    kokoroTitulo: 'Kokoro sesleri',
    masNatural: 'En doğal',
    kokoroNombre: 'Kokoro ses paketi',
    kokoroDetalle: '{idiomas} dillerinde {n} ses. Hepsi için tek indirme.',
    vocesIncluidas: 'Dahil olan sesler',
    piperTitulo: 'Piper sesleri',
    piperAyuda:
      'Her ses ayrı indirilir. Renkli etiket kaliteyi gösterir: yeşil yüksek, turuncu orta ve kırmızı düşük.',
    filtroIdioma: 'Seslerin dili',
    todos: 'Tüm diller',
  },
  exploradorIa: {
    nube: {
      gratis: 'Ücretsiz',
      creditos: 'Kredili',
      pago: 'Ücretli',
      urlBase: 'Adres',
      modelo: 'Model',
      crearClave: 'Anahtar oluştur',
      cuenta: 'Adresteki ID_DE_CUENTA yerine Cloudflare hesabınızın kimliğini yazın.',
      verificado: (fecha: string) => `Adres, resmî belgelerinde ${fecha} tarihinde doğrulandı.`,
      limites: {
        gemini:
          'AI Studio’da kartsız ücretsiz katman; dakika ve gün sınırları modele göre değişir.',
        groq: 'Ücretsiz plan; her model için dakika ve gün sınırları vardır, güncel sınırlar konsolunuzdadır.',
        openrouter:
          'Ücretsiz modeller (“openrouter/free” sizin için birini seçer): dakikada 20, günde 50 istek (en az 10 kredi alırsanız günde 1000).',
        mistral:
          'API’sinin artık ücretsiz kullanımı yok: anahtar yalnızca ön ödemeli krediyle veya Pro ya da Team planıyla çalışır.',
        cerebras:
          '30 gün sonra sona eren 5 USD deneme kredisi; önce doğrulanmış bir ödeme yöntemi eklemeniz gerekir.',
        huggingface:
          'Kullandıkça öde: ücretsiz hesaplar kredi satın alır; PRO ve ekip hesaplarında ayda 2 USD bulunur.',
        cloudflare:
          'Günde 10.000 ücretsiz nöron (00:00 UTC’de sıfırlanır); bazı modeller ödeme yöntemi ister.',
        nvidia:
          'NVIDIA Developer Program ile test ve prototipler için ücretsiz erişim; güncel sınırlar build.nvidia.com’dadır.',
      },
    },
    explorador: {
      equipo: 'Bilgisayarınız',
      libre: 'Modeller için boş',
      discoModelos: 'Model diski',
      discoLibre: '{libre} boş',
      queSignifica: 'Her etiket ne anlama gelir',
      significados: {
        conversar: 'Konuşabileceğiniz modeller: soru sorma, yazma, özetleme veya çeviri.',
        codigo: 'Programlama için eğitilmiş: kod yazar, açıklar ve düzeltir.',
        vision:
          'Metnin yanı sıra görüntüleri de anlar: fotoğraflar, ekran görüntüleri veya taranmış belgeler.',
        herramientas:
          'İşlevleri veya programları çağırabilir (arama, dosya okuma…); ajanlar buna ihtiyaç duyar.',
        razonamiento:
          'Yanıtlamadan önce adım adım düşünür: daha yavaştır ama zor sorunlarda daha doğrudur.',
        embeddings:
          'Sohbet etmez: metni, anlama göre aramak için sayılara dönüştürür (anlamsal arama, RAG).',
      },
      recomendados: 'Bilgisayarınız için önerilen',
      recomendadosAyuda:
        'Bilgisayarınızın belleğine rahatça sığar ve akıcı çalışır. Her türden bir tane.',
      campoOllama: 'Model adı',
      placeholderOllama: 'Bir ad yazın, örneğin llama3.2:3b',
      campoLmStudio: 'Hugging Face’te ara',
      placeholderLmStudio: 'Örneğin qwen3 veya gemma',
      autores: 'Yazarlar (virgülle ayrılmış)',
      ordenar: 'Sırala',
      orden: {
        popularidad: 'Popülerlik',
        tamano: 'Boyut',
      },
      filtrar: 'Modelleri süz',
      filtros: {
        conversar: 'Sohbet için',
        codigo: 'Kod',
        vision: 'Görüntü',
        herramientas: 'Araçlar',
        razonamiento: 'Akıl yürütme',
        embeddings: 'Embeddings',
        cabe: 'Bilgisayarıma sığar',
      },
      veredicto: {
        fluido: 'Akıcı çalışır',
        lento: 'Çalışır ama yavaş',
        no: 'Önerilmez',
        desconocido: 'Veri yok',
      },
      descripcionOriginal: 'Özgün açıklama (İngilizce)',
      tamanos: (n: number) => `${n} boyut`,
      sinTamano: 'Boyut bilinmiyor',
      aprox: '≈',
      cuantizacion: 'Nicemleme',
      descargar: 'İndir',
      confirmarGrande: (tam: string) => `Boyutu ${tam}: indirilsin mi?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Boyutu ${tam} ve yalnızca ${libre} boş kalır: indirilsin mi?`,
      mostrando: (n: number, total: number) => `${total} içinden ${n} gösteriliyor`,
      sinResultadosTitulo: 'Sonuç bulunamadı',
      sinResultados: 'Hiçbir model süzgeçlere uymuyor.',
      mostrarMas: 'Daha fazla göster',
      cargando: 'Katalog hazırlanıyor…',
      errorBusqueda: 'Hugging Face’te arama yapılamadı. Bağlantıyı denetleyip yeniden deneyin.',
      reintentar: 'Yeniden dene',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Uygulamayla gelen katalog, ${fecha} tarihinde alındı (${dias} gün önce).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Katalog ${fecha} tarihinde güncellendi (${dias} gün önce).`,
      actualizarCatalogo: 'Kataloğu güncelle',
      catalogoListo: 'Katalog güncellendi.',
      catalogoFallo: 'Katalog güncellenemedi.',
      archivoDescartado: 'Kayıtlı katalog geçerli değildi ve atıldı.',
    },
  },
  sugerenciasIa: {
    titulo: 'Öneriler',
    capacidades: 'Yetenekler',
    categorias: {
      general: 'Sohbet için',
      codigo: 'Programlama için',
      vision: 'Görüntüleri anlar',
      razonamiento: 'Adım adım akıl yürütür',
      embeddings: 'Gömme: arama ve RAG (sohbet etmez)',
    },
    datos: (tam: string, ram: string) => `İndirme ≈ ${tam} · Önerilen RAM ≈ ${ram}`,
    instalado: 'Yüklü',
    descargando: 'İndiriliyor…',
    elegir: 'Seç',
    elegirDe: (n: string) => `İndirmek için ${n} seç`,
    fueraDeLista: 'Bu model önerilerde yok: yetenekleri indirildikten sonra anlaşılacak.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Algılandı',
    apagado: 'Algılanmadı',
    local: 'Bu bilgisayarda',
    comprobar: 'Yeniden denetle',
    descripcionEncendido:
      'LM Studio yerel sunucusu 127.0.0.1:1234 adresinde yanıt veriyor. Modelleri Sohbet ve Zen-Pas içinde zaten kullanılabilir; kombolarda kullanmak için yerel sağlayıcı olarak ekleyin.',
    descripcionApagado: 'LM Studio yerel sunucusu 127.0.0.1:1234 üzerinde yanıt vermiyor.',
    sinModelos:
      'LM Studio’da kullanılabilir model yok: modelleri LM Studio’da indirin veya yükleyin.',
    modelos: (n: number) => `${n} LM Studio modeli`,
    embedding: 'Gömme',
    usarEnCombos: 'Kombolarda kullan',
    anadido: 'LM Studio yerel sağlayıcı olarak eklendi: artık Kombolar’da seçebilirsiniz.',
    yaEstaba: 'LM Studio zaten sağlayıcılarınız arasında.',
    irACombos: 'Kombolar’a git',
    soloLectura:
      'Modeller buradan LM Studio CLI’si (lms) ile indirilir; yüklemek veya silmek için LM Studio’yu kullanın.',
  },
  reglasIa: {
    explicacion:
      'WolfCore, projenize Claude veya Cursor gibi yapay zekâ asistanları için bir talimat bloğu ekler; kendi metniniz değişmez.',
    estado: 'Durum',
    estados: {
      sin: 'Kural yok',
      alDia: 'Kurallar güncel',
      nueva: 'Yeni bir sürüm var',
      rotas: 'İşaretler bozuk',
    },
    anadir: 'WolfCore kurallarını ekle',
    actualizar: 'Kuralları güncelle',
    quitar: 'WolfCore kurallarını kaldır',
    abrirEditor: 'Dosyayı düzenleyicide aç',
    cerrarEditor: 'Düzenleyiciyi kapat',
    ayudaAlDia: 'Bu dosyadaki kurallar zaten WolfCore Dev’in bu sürümüne ait.',
    ayudaRotas:
      'WolfCore Dev bloğunun işaretleri eksik veya yinelenmiş: kural eklemeden ya da kaldırmadan önce düzenleyicide düzeltin.',
  },
  terminalRemota: terminalRemotaTr.ui,
  agenda: agendaTr.ui.agenda,
  reloj: agendaTr.ui.reloj,
  editorPdf: editoresTr.pdf,
  editorCodigoExt: editoresTr.codigo,
  instalaciones: instalacionesTr.ui,
  exportarProyecto: exportarProyectoTr.ui,
  piezasTerminal: {
    ui: piezasTerminalTr.ui,
    piezas: piezasTerminalTr.piezas,
    integraciones: piezasTerminalTr.integraciones,
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · ana' : ''}`,
      pantallaAyuda:
        'Monitörün tamamı, üzerinde görünen her şeyle birlikte kaydedilir. Birden çok monitör varsa istediğinizi küçük resmine bakarak seçin.',
      ventanaAyuda:
        'Yalnızca seçilen pencere kaydedilir, masaüstünün geri kalanı dahil edilmez. Bir monitörün tamamını kaydetmek için tam ekran seçeneğini seçin.',
      sinMiniatura: 'Önizleme yok',
    },
    captura: {
      seleccionar: 'Seç',
      seleccionarAyuda: 'Seç: bir notu seçip taşıyın, boyutunu değiştirin veya silin',
      pincel: 'Fırça',
      pincelAyuda: 'Fırça: serbest elle çizin',
      resaltarZona: 'Alanı vurgula',
      eliminar: 'Seçili notu sil (Del)',
      ayudaSeleccion: 'Taşımak için sürükleyin · boyut için tutamaçlar · silmek için Del',
    },
    wsl: {
      reqHyperV: 'Hyper-V (WSL 2 için gerekmez)',
      reqHipervisor: 'Windows Hipervizör Platformu (WSL 2 için gerekmez)',
      guiaTitulo: 'İlk WSL kurulumu, adım adım',
      guiaPaso1:
        '«Linux için Windows Alt Sistemi» ve «Sanal Makine Platformu» kutularını işaretleyin: WSL 2 ikisine de ihtiyaç duyar.',
      guiaPaso2:
        'Hyper-V ve «Windows Hipervizör Platformu» WSL 2 için gerekmez: yalnızca Hyper-V’li Docker veya sanal makineler için kullanılır ve Windows Home’da Hyper-V yoktur.',
      guiaPaso3: 'Tamam’a tıklayın ve Windows isteyince bilgisayarı yeniden başlatın.',
      guiaUac:
        'Bu pencere açılırken Windows yönetici izni isteyecektir: bu normaldir ve WolfCore Dev değil Windows tarafından yönetilir.',
    },
    apariencia: {
      forzarTitulo: 'Windows’ta kapalı olsa bile animasyonları göster',
      forzarAyuda:
        'Varsayılan olarak Windows’un ayarına uyulur: «Animasyon efektleri» kapalıysa (Erişilebilirlik › Görsel efektler) açılış animasyonu yalnızca kısa bir geçiş olur. Yeni bilgisayarlarda ve uzak masaüstü ya da AnyDesk üzerinden bu sık görülür. Açılış animasyonunun tamamını görmek için etkinleştirin.',
    },
  },
  topologia: topologiaTr,
  q5b: q5bTr,
  q10: q10Tr,
  q8: q8Tr,
  q11: q11Tr,
  qa022: { ...qa022Tr, palabrasClave: { ...qa022Tr.palabrasClave, ...p8Tr.palabrasClave } },
  r11: r11Tr,
  p8: p8Tr,
  r17: r17Tr,
  r18: r18Tr,
  r19: r19Tr,
  traslado: trasladoTr,
  p10: p10Tr,
  p4voz: p4vozTr,
  p4: p4Tr,
  p5: p5Tr,
  p11a: p11aTr,
  p11d: p11dTr,
  r20: r20Tr,
  r21: r21Tr,
  p11c: p11cTr.ui,
  p2: p2Tr,
  p3: p3Tr,
  prepararIa: p6Tr,
  p7: p7Tr.ui,
  p11b: p11bTr,
  p11e: p11eTr,
  reporte: reporteTr,
  telegramPantalla: telegramPantallaTr,
  github: githubTr.ui,
  primerosPasos: {
    titulo: 'İlk adımlar sihirbazı',
    pasoDe: (n: number, total: number) => `Adım ${n} / ${total}`,
    etiquetas: {
      bienvenida: 'Hoş geldiniz',
      empezar: 'Başla',
      servidor: 'Web sunucusu',
      stack: 'Teknoloji',
      https: 'HTTPS',
      sitio: 'İlk site',
    },
    hecho: 'Tamam',
    atras: 'Geri',
    omitir: 'Bu adımı atla',
    luego: 'Sonra yapacağım',
    continuar: 'Devam',
    cerrar: 'Sihirbazı kapat',
    recomendado: 'Önerilen',
    tardaMas: 'Daha uzun sürer',
    yaHecho: 'Zaten yapıldı',
    salir: {
      titulo: 'Sihirbazdan çıkılsın mı?',
      texto:
        'Kurulanlar yerinde kalır. Sihirbazı Ayarlar › Genel bölümünden yeniden açabilirsiniz.',
      seguir: 'Burada kal',
      salir: 'Çık',
    },
    bienvenida: {
      titulo: 'WolfCore Dev’e hoş geldiniz',
      texto:
        'Birkaç dakika içinde bir web sunucunuz, dilleriniz ve isterseniz bir veritabanınız olacak; ilk siteniz de https://my-site.test adresinde açılacak. Herhangi bir adımı atlayabilirsiniz.',
      idioma: 'Dil',
      tema: 'Tema',
      nota: 'Her adımın düğmesine basmadan hiçbir şey kurulmaz veya değiştirilmez.',
      empezar: 'Başla',
    },
    empezar: {
      titulo: 'Nasıl başlamak istersiniz?',
      texto:
        'İlk projenizi nasıl başlatacağınızı seçin: sıfırdan, başka bir programdan içe aktararak veya bir profili geri yükleyerek.',
      cero: 'Sıfırdan başla',
      ceroTexto: 'Yalnızca seçtiklerinizi kurarız.',
      importar: 'Projelerimi getir',
      importarTexto:
        'Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay veya EnvKit içinden. Aktarmadan önce listeyi görürsünüz.',
      encontrado: (programa: string, n: number) => `Bulundu: ${programa} · ${n} proje`,
      ninguno:
        'Bu bilgisayarda Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay veya EnvKit bulunamadı.',
      abrirImportador: 'İçe aktarıcıyı aç',
      perfil: 'Profili geri yükle',
      perfilTexto: 'Başka bir bilgisayarda dışa aktarılmış bir .wolfperfil dosyası.',
      abrirPerfil: 'Profili seç',
      otraPila: (programa: string) =>
        `${programa} 80 ve 3306 numaralı bağlantı noktalarını kullanıyor olabilir. WolfCore Dev onu durdurmaz: kendiniz kapatın veya sonraki adımda başka bir bağlantı noktası kullanın.`,
    },
    servidor: {
      titulo: 'Web sunucusu',
      texto: '.test sitelerinizi sunar. Yalnızca bu bilgisayarı dinler (127.0.0.1).',
      nginx: 'Hızlı ve hafif. Çoğu projeye uygundur.',
      apache: '.htaccess kullanan siteler için. Nginx’in arkasında çalışır.',
      puertoOcupado: (puerto: number, programa: string) =>
        `${puerto} numaralı bağlantı noktasını ${programa} kullanıyor. WolfCore Dev onu durdurmaz.`,
      usarOtroPuerto: 'Başka bir bağlantı noktası kullan',
      sinArreglo: 'Otomatik çözüm yok: o programı kapatın veya Doctor’da kontrol edin.',
      puertoCambiado: 'Tamam: WolfCore Dev başka bir bağlantı noktası kullanacak.',
      carpeta: 'Projeler klasörü',
      cambiar: 'Değiştir…',
      vigilar: 'Bu klasördeki yeni projeleri otomatik ekle',
      instalar: (nombre: string) => `${nombre} kur`,
    },
    stack: {
      titulo: 'Teknolojinizi seçin',
      texto: 'Bir profil olağan seçimleri işaretler. Her kutuyu değiştirebilirsiniz.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Özel',
      },
      lenguajes: 'Diller ve araçlar',
      base: 'Veritabanı',
      ninguna: 'Yok',
      componentes: {
        php: 'Laravel, WordPress ve PHP',
        composer: 'PHP paketleri',
        node: 'JavaScript ve TypeScript',
        python: 'Betikler, Django ve FastAPI',
        go: 'Go ile sunucular ve araçlar',
        rust: 'Rust ile hızlı ve güvenli sunucular',
        mailpit: 'Test e-postası',
        redis: 'Önbellek ve kuyruklar',
      },
      bases: {
        mysql: 'En uyumlu olanı (8.4 LTS)',
        mariadb: 'MySQL ile uyumlu',
        postgresql: 'Karmaşık veriler için',
      },
      sinVersion: 'Resmi sağlama toplamı olan sürüm yok: sunulmuyor.',
      total: (tamano: string) =>
        `Resmi kaynaklardan yaklaşık ${tamano} indirilecek. Her dosya SHA-256 sağlama toplamıyla doğrulanır.`,
      totalSinTamano:
        'Resmi kaynaklardan indirilir. Her dosya SHA-256 sağlama toplamıyla doğrulanır.',
      nada: 'İşaretlenen her şey zaten kurulu.',
      instalar: (n: number) => `Kur (${n})`,
    },
    plan: {
      listo: 'Hazır',
      seInstalara: 'Kurulacak',
      cargando: 'Katalog okunuyor…',
    },
    progreso: {
      fases: {
        esperando: 'Bekleniyor',
        descargando: 'İndiriliyor',
        verificando: 'Sağlama toplamı doğrulanıyor',
        extrayendo: 'Çıkarılıyor',
        compilando: 'Derleniyor',
        listo: 'Hazır',
        error: 'Hata',
        cancelado: 'İptal edildi',
      },
      cancelar: 'İptal',
      reintentar: 'Yeniden dene',
      reintentarFallidos: 'Başarısız olanları yeniden dene',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: '.test alan adları ve HTTPS',
      texto:
        'WolfCore Dev, yalnızca bu bilgisayara özel ve .test adlarıyla sınırlı bir sertifika yetkilisi oluşturur.',
      instalada: 'Bu bilgisayarda güvenilir',
      noInstalada: 'Henüz güvenilir değil',
      instalar: 'Yerel yetkiliyi kur',
      confirmarTitulo: 'Yerel yetkiliyi kur',
      confirmarTexto:
        'Windows bir güvenlik uyarısı gösterecek: “WolfCore Dev” kaydına güvendiğinizi onaylayın. Yalnızca .test adları için geçerlidir.',
      firefox: 'Firefox’ta da (önce kapatın)',
      node: 'Node.js’te de (her terminalde)',
      hosts:
        'Her site, hosts dosyasına “127.0.0.1 ad.test” satırını ekler. Değişiklik olduğunda Windows yönetici izni ister.',
      omitido:
        'Bu olmadan siteler tarayıcı uyarısıyla açılır. Daha sonra Ayarlar › HTTPS bölümünden yapabilirsiniz.',
    },
    sitio: {
      titulo: 'İlk siteniz',
      texto: 'Şimdi oluşturur ve tarayıcınızda açarız.',
      opciones: {
        php: {
          titulo: 'PHP başlangıç sayfası',
          texto: 'PHP sürümünü gösteren bir index.php.',
          coste: 'İndirme yok · saniyeler',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Yeni bir Laravel uygulaması.',
          coste: 'Paket indirir · birkaç dakika',
        },
        node: {
          titulo: 'Node.js',
          texto: 'server.js içinde küçük bir sunucu.',
          coste: 'İndirme yok · saniyeler',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Vite ile bir React projesi.',
          coste: 'Paket indirir · birkaç dakika',
        },
      },
      existente: 'Zaten bir projem var',
      existenteTexto:
        'Klasörünü Projeler bölümünde seçin: olduğu yerden sunulur, hiçbir şey kopyalanmaz.',
      elegirCarpeta: 'Klasörümü seç',
      nombre: 'Ad',
      url: (url: string) => `${url} adresinde açılacak`,
      nombreInvalido: 'Küçük harf, rakam ve kısa çizgi kullanın (en çok 40).',
      nombreUsado: 'Bu adda bir site zaten var.',
      antes: 'Oluşturmadan önce',
      sinCarpeta: 'Önce Web sunucusu adımında projeler klasörünü seçin.',
      crear: (dominio: string) => `${dominio} oluştur`,
      creando: 'Site oluşturuluyor…',
      fallo: 'Site oluşturulamadı.',
      deshacer: 'Oluşturulanı geri al',
      deshacerTitulo: 'Oluşturulanı geri al',
      deshacerTexto:
        'Site ve hosts dosyasındaki satırı kaldırılacak. Klasörde yalnızca sihirbazın oluşturduğu şeyler varsa Geri Dönüşüm Kutusu’na gider.',
      deshecho: 'Site kaldırıldı.',
      deshechoCarpeta: 'Site kaldırıldı ve klasörü Geri Dönüşüm Kutusu’nda.',
    },
    final: {
      titulo: 'Her şey hazır',
      comprobando: 'Site denetleniyor…',
      ok: (url: string) => `${url} yanıt veriyor.`,
      abrir: 'Tarayıcıda aç',
      irProyectos: 'Projeler’e git',
      bloqueado: 'Bir şey sitenin açılmasını engelliyor:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} kapalı.`,
        puerto: (puerto: number, programa: string) =>
          `${puerto} numaralı bağlantı noktasını ${programa} kullanıyor.`,
        ca: 'Tarayıcı yerel yetkiliye henüz güvenmiyor.',
        noResponde: (puerto: number) => `${puerto} numaralı bağlantı noktasında yanıt veren yok.`,
      },
      encender: 'Aç',
      encenderTitulo: (nombre: string) => `${nombre} aç`,
      encenderTexto: 'Yalnızca bu bilgisayarda çalışır (127.0.0.1).',
      comprobar: 'Yeniden denetle',
      sinSitio: 'Site oluşturmadınız: istediğiniz zaman Projeler bölümünden yapabilirsiniz.',
      cambios: 'Bilgisayarınızda değişenler',
      sinCambios: 'Bilgisayarınızda hiçbir şey değişmedi.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, WolfCore Dev veri klasöründe`,
        phpDefecto: (rama: string) => `PHP ${rama} terminalin PHP sürümü`,
        carpeta: (ruta: string) => `Projeler klasörü: ${ruta}`,
        ca: 'Kullanıcınızın sertifikalarında yerel yetkili',
        firefox: 'Firefox yerel yetkiliye güveniyor',
        node: 'Kullanıcınızın NODE_EXTRA_CA_CERTS değişkeni',
        sitio: (dominio: string) => `${dominio} sitesi ve hosts dosyasındaki satırı`,
        puerto: 'Başka bir programla çakışmamak için bir WolfCore Dev bağlantı noktası değişti',
      },
      recorrido: 'Her şeyin nerede olduğunu gösterelim mi?',
      verRecorrido: 'Turu izle (1 dk)',
      terminar: 'Bitir',
    },
    reabrir: {
      ajustes: 'İlk adımlar sihirbazı',
      ajustesAyuda: 'Web sunucusunu, dilleri, HTTPS’i ve ilk siteyi kurar. Yapılanları işaretler.',
      abrir: 'Aç',
      paleta: 'İlk adımlar sihirbazını aç',
      vacio: 'İlk kez mi? Ortamınızı birkaç dakikada kurun.',
      vacioBoton: 'Ortamımı kur',
    },
  },
  adjuntos: {
    adjuntar: 'Görüntü veya belge ekle',
    adjuntarDocumentos: 'Belge ekle (bu model görüntü kabul etmiyor)',
    leyendo: 'Belge okunuyor…',
    quitar: 'Kaldır',
    paginasUsadas: '{total} sayfanın ilk {n} sayfası kullanıldı',
    caracteresUsados: 'İlk {n} karakter kullanıldı',
    maximo: 'İleti başına en fazla {n} belge ekleyebilirsiniz.',
    tipoNoAdmitido: '«{nombre}» eklenemez: PDF, DOCX, XLSX, metin veya kod kullanın.',
    grande: '«{nombre}» çok büyük: en fazla {tamano}.',
    ayuda: 'Belgeler: PDF, DOCX, XLSX, metin veya kod (en fazla {n}), bu bilgisayarda okunur.',
    soltar: 'Görüntülerinizi veya belgelerinizi buraya bırakın',
    enviados: 'Ekli belgeler',
    nubeTitulo: 'Belgeleri buluta gönder',
    nubeUno: '«{nombre}» içeriği {proveedor} hizmetine gönderilecek.',
    nubeVarios: 'Bu belgelerin içeriği {proveedor} hizmetine gönderilecek:',
    nubeNota:
      'Metin bu bilgisayarda çıkarıldı. Sağlayıcı onu alacak ve kendi koşullarına göre işleyecek.',
    recordar: 'Bu konuşmada seçimimi hatırla',
    enviar: 'Gönder',
    cancelar: 'İptal',
    preguntaDocumento: 'Bu belgeyi özetleyin.',
  },

  p12: p12Tr,
};
