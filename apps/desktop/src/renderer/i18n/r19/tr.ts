/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19Tr: TextosR19 = {
  avisos: {
    filtrar: 'Bildirimleri filtrele',
    todos: 'Tümü',
    error: 'Hatalar',
    aviso: 'Uyarılar',
    info: 'Bilgi',
    sinLeer: 'Okunmamış',
    nada: 'Bu türde bildirim yok.',
  },
  tonos: {
    elegir: 'Zil sesini seç',
    fuerte: 'yüksek',
    probar: 'Dinle',
    detener: 'Durdur',
  },
  hora: {
    formato: 'Saat biçimi',
    formatoAyuda: 'Programın tamamında saatlerin gösterimi: 5:00 PM veya 17:00.',
    automatico: 'Otomatik',
    doce: '12 saat',
    veinticuatro: '24 saat',
    horas: 'Saat',
    minutos: 'Dakika',
  },
  cercanos: {
    titulo: 'Yaklaşanlar',
    ver: 'Ajandada gör',
    tarde: 'Sonra hatırlat',
    hora: 'Zamanı gelene dek gizle',
    insistir: 'Önceden hatırlat',
    insistirAyuda:
      'Önceki iki gün boyunca program açıldığında ve yalnızca gündüz dört saatte bir, siz yanıtlayana veya zamanı gelene dek gösterilir.',
    evento: 'Bu etkinliği hatırlat',
    eventoAyuda: 'Önceki iki gün ve saati varsa ayrıca 1 saat ve 10 dakika önce.',
  },
  bot: {
    reservado:
      "Projenin bütünlüğüne saygı gereği bu bilgiye izin verilmiyor. WolfCore Dev'in herhangi bir bölümünü nasıl kullanacağınızı memnuniyetle açıklarım.",
    esto: 'Kayıtlı olanlar şunlar:',
    nada: 'Şimdilik kayıtlı bir şey yok.',
    mas: (n: number): string => `ve ${n} tane daha`,
    abrir: 'Aç',
    apagada: 'kapalı',
    yaTieneAntes: 'Oluşturmadan önce elinizdekilere baktım, çok benzer bir şey var:',
    yaTiene: 'Zaten var',
    deTodosModos: 'Yine de oluştur',
    yaEnMarcha: 'Zaten çalışıyor.',
    yaDetenido: 'Zaten durdurulmuş.',
    alModelo: 'Bunu kastetmedim: modele gönder',
  },
  chat: {
    guardarTodos: (n: number): string => `${n} dosyayı kaydet`,
    guardarTodosAyuda: 'Bir klasör seçin: hepsi kendi adıyla kaydedilir, hiçbir şey değiştirilmez.',
    guardados: (n: number): string => `${n} dosya kaydedildi`,
    guardarRespuesta: 'Farklı kaydet…',
    guardado: 'Kaydedildi',
    formatos: {
      docx: 'Word belgesi',
      pdf: 'PDF',
      xlsx: 'Excel (tablolar)',
      html: 'Web sayfası (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'Siteyi açmadan depolarınızın yıldızları, bildirilen sorunları, yorumları, değişiklikleri, dalları ve indirmeleri.',
  },
  github: {
    conectar:
      'Depolarınızın durumunu görmek için hesabınızı bağlayın. Yalnızca okunur: onayınız olmadan hiçbir şey yayımlanmaz.',
    buscar: 'Depolarda ara',
    seguir: 'Takip et',
    seguirAyuda: 'Herhangi bir depoyu takip edin: sahip/ad yazın veya adresini yapıştırın.',
    dejar: 'Takibi bırak',
    siguiendo: 'Takip ediliyor',
    perdido: (repo: string): string =>
      `GitHub artık ${repo} deposunu bulamıyor: adı değişmiş, özel yapılmış veya silinmiş olabilir.`,
    vacio: 'Henüz depo yok. Projeler bölümünden bir proje yayımlayın veya birini takip edin.',
    volver: 'Tüm depolar',
    privado: 'Özel',
    publico: 'Herkese açık',
    abrir: "GitHub'da aç",
    consultado: (cuando: string): string => `Kontrol: ${cuando}`,
    cifras: {
      estrellas: 'Yıldız',
      descargas: 'İndirme',
      problemas: 'Açık sorunlar',
      propuestas: 'Açık öneriler',
      copias: 'Kopyalar (fork)',
      observadores: 'İzleyenler',
      visitas: 'Ziyaret (14 gün)',
    },
    visitantes: (n: number): string => `${n} farklı kişi`,
    pestanas: {
      conversaciones: 'Sorunlar ve öneriler',
      cambios: 'Değişiklikler',
      ramas: 'Dallar',
      versiones: 'Sürümler',
      estrellas: 'Son yıldızlar',
    },
    filtro: {
      titulo: 'Ne gösterilsin',
      abiertos: 'Açık',
      cerrados: 'Kapalı',
      todos: 'Tümü',
    },
    tipo: {
      problema: 'Sorun',
      propuesta: 'Öneri',
    },
    estado: {
      abierto: 'Açık',
      cerrado: 'Kapalı',
      fusionado: 'Birleştirildi',
    },
    sinConversaciones: 'Burada bir şey yok: kimse böyle bir şey bildirmedi.',
    sinVersiones: 'Bu depo hiç sürüm yayımlamadı.',
    sinEstrellas: 'Henüz kimse yıldız vermedi ya da GitHub kimin verdiğini göstermiyor.',
    principal: 'Ana',
    previa: 'Ön sürüm',
    descargas: (n: string): string => `${n} indirme`,
    comentarios: (n: number): string => `${n} yorum`,
    anteriores: (n: number): string => `${n} önceki yorum var: GitHub'da görün.`,
    sinTexto: 'Açıklama yok.',
    responder: 'Yanıtınız',
    publicar: 'Yanıtı yayımla',
    confirmar: (repo: string, usuario: string): string =>
      `${repo} üzerinde hesabınızla (${usuario}) yayımlanacak ve depoyu görebilen herkes görebilecek.`,
    publicada: 'Yanıt yayımlandı',
    bloqueada: 'Bu konuşma yorumlara kapalı.',
    verTodo: 'Yıldızları, dalları ve sürümleri gör',
    deOtros:
      "Başkalarının GitHub'da yazdıkları olduğu gibi gösterilir; kendiliğinden hiçbir şey açılmaz.",
    archivos: 'Dosyalar',
  },
  ia: {
    pensar: 'Daha çok düşün',
    pensarSi:
      'Daha çok düşün açık: model yanıtlamadan önce akıl yürütür ve daha uzun sürer. Doğrudan yanıt için tıklayın.',
    pensarNo:
      'Model doğrudan yanıtlar (en hızlısı). Zor sorularda daha çok düşünmesi için tıklayın.',
    masModelos: 'Daha fazla model',
    claveGratis: 'Ücretsiz anahtar kullan…',
    respaldo: (p: string): string =>
      `${p} yanıt veremediği için bu bilgisayardaki model yanıtladı.`,
    suscripcion: (donde: string): string =>
      `Claude, ChatGPT veya Gemini için zaten ödeme mi yapıyorsunuz? Bu abonelikler ${donde} bölümündeki resmi programlarıyla kullanılır. Sohbet ve asistan API anahtarlarını (ücretsizleri var) veya bu bilgisayardaki bir modeli kullanır.`,
    supertonic: (i: string): string =>
      `4 ses, diller: ${i}. Kokoro'nun yarısından küçük ve daha hızlı.`,
    geminiGratis:
      'Google AI Studio anahtarıyla çok doğal sesler ücretsizdir; günlük sınır vardır. Ücretsiz katmanda Google, metinleri ürünlerini geliştirmek için kullanabilir.',
    lecturaIntro:
      'Varsayılan olarak yanıtlar bu bilgisayarda okunur. Google Gemini (anahtarınızla ücretsiz), OpenAI veya başka uyumlu bir sağlayıcının sesini tercih ederseniz burada seçin. Telegram botu bu bilgisayarın sesleriyle yanıt vermeye devam eder.',
    lecturaSinProveedor:
      'Sesi olan bir sağlayıcı yok. Google Gemini (AI Studio anahtarıyla ücretsiz), OpenAI veya /audio/speech sunan uyumlu bir sağlayıcı ekleyin.',
    lecturaAgregar:
      "Google Gemini'de ücretsiz sesler var, OpenAI de kendi seslerini (gpt-4o-mini-tts) sunuyor: «Sağlayıcı ekle» bölümünde ikisinden birini seçin.",
  },
  raiz: {
    etiqueta: 'Tarayıcıda açılan klasör',
    misma: 'Proje klasörü',
    ayuda: 'Kendiliğinden tanınır. Yalnızca sayfa boşsa veya 404 veriyorsa değiştirin.',
    subio: (carpeta: string): string =>
      `Projenin genel klasörünü seçtiniz. Tüm projenin klasörü kullanılıyor: ${carpeta}`,
    bajo: (carpeta: string): string => `Proje, seçilen klasörün içinde. Kullanılan: ${carpeta}`,
  },
  permiso: {
    titulo: 'Alan adları izni',
    dado: 'Windows artık sormuyor',
    falta: 'Windows her seferinde soruyor',
    dar: 'Bir daha sorma',
    quitar: 'Yeniden sor',
    ayuda:
      'Alan adı eklenirken Windows izin ister. Bir kez kabul edin, sonraki siteler pencere açılmadan oluşturulur. Yalnızca .test gibi yerel alan adları için geçerlidir.',
    hecho: 'Tamam: sonraki siteler Windows penceresi açılmadan oluşturulur.',
    retirado: 'Alan adı eklenirken Windows yeniden izin isteyecek.',
    fallo: 'İzin verilmedi. Sorun değil: gerektiğinde Windows sorar.',
  },
  abre: {
    menu: 'Açılıyor mu denetle',
    titulo: (sitio: string): string => `${sitio} açılıyor mu?`,
    codigo: (codigo: number): string => `Tarayıcı ${codigo} hatasını gösteriyor.`,
    causas: {
      carpeta: 'Seçilen klasörde ana sayfa yok. Proje klasörünü veya genel klasörünü seçin.',
      sitio_desconocido:
        'Web sunucusu bu siteyi henüz tanımıyor. Düzenle ile açıp kaydederek yeniden tanımlayın.',
      host_rechazado:
        "Proje bu alan adını kabul etmiyor. Ayarlarındaki izinli ana bilgisayarlara .test ekleyin (Django'da settings.py içindeki ALLOWED_HOSTS).",
      proceso: 'Projenin sunucusu kapalı veya hâlâ başlıyor. Açın ve yeniden denetleyin.',
      php: 'PHP yanıt vermiyor. Hizmetler bölümünden yeniden başlatın.',
      dependencias: 'Projenin bağımlılıkları eksik. Yüklemek için hazırlığı yineleyin.',
      clave_app: 'Uygulama anahtarı (APP_KEY) eksik. Oluşturmak için hazırlığı yineleyin.',
      base_apagada:
        "Veritabanı kapalı veya başka bir bağlantı noktası kullanıyor. Hizmetler'den açın ve .env içindeki DB_PORT değerini denetleyin.",
      base_falta:
        '.env içindeki veritabanı yok. Hazırlığı yineleyin: onu oluşturur veya yedeğinizi geri yükler.',
      base_clave:
        'Veritabanı kullanıcıyı veya parolayı reddediyor. .env içindeki DB_USERNAME ve DB_PASSWORD değerlerini denetleyin.',
      base_tablas:
        'Veritabanında tablolar eksik. Hazırlığı yineleyin: tabloları oluşturur veya yedeğinizi geri yükler.',
      base_controlador:
        "PHP'de bu veritabanının uzantısı eksik. Hizmetler'deki PHP ayarlarından açın.",
      compilar: 'Derlenmiş stiller ve betikler eksik. Derlemek için hazırlığı yineleyin.',
      sin_portada:
        'Proje çalışıyor ama ana adreste sayfası yok. /admin veya /api gibi başka bir adresini deneyin.',
      tarda:
        'Proje çok geç yanıt veriyor. İlk seferde bu normal olabilir: bir dakika bekleyip yeniden denetleyin.',
      error_proyecto: 'Sunucu çalışıyor ama projenin kodu hata veriyor. Kesin neden günlüklerde.',
    },
    acciones: {
      editar: 'Siteyi düzenle',
      preparar: 'Hazırlığı yinele',
      env: '.env dosyasını aç',
      registros: 'Günlükleri gör',
      servicios: "Hizmetler'e git",
    },
  },
  doctor: {
    buscarCausa: 'Nedeni Doctor ile bul',
  },
  red: {
    sinConexion:
      'Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edip yeniden deneyin. Bağlantınız iyiyse biraz bekleyin: hizmet kapalı olabilir veya bir antivirüs, VPN ya da proxy engelliyor olabilir.',
  },
};
