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
    seguirAyuda:
      'Herhangi bir depoyu arayın: sahip/ad yazın, adresini ya da birkaç kelime yapıştırın ve hangisini takip edeceğinizi seçin.',
    dejar: 'Takibi bırak',
    siguiendo: 'Takip ediliyor',
    perdido: (repo: string): string =>
      `GitHub artık ${repo} deposunu bulamıyor: adı değişmiş, özel yapılmış veya silinmiş olabilir.`,
    vacio: 'Henüz depo yok. Projeler bölümünden bir proje yayımlayın veya birini takip edin.',
    volver: 'Tüm depolar',
    privado: 'Özel',
    publico: 'Herkese açık',
    sugerencias: {
      tema: (x: string): string =>
        `«${x}» bir GitHub konu sayfası, depo değil. Bu konunun en popüler depoları bunlar; takip etmek için birini seçin:`,
      cuenta: (x: string): string =>
        `«${x}» bir GitHub hesabı, depo değil. Hesabın depoları bunlar:`,
      busqueda: (x: string): string => `«${x}» bir depo değil. Aramayla eşleşenler bunlar:`,
      noEncontrado: (x: string): string =>
        `GitHub «${x}» deposunu bulamıyor: yok, adı değişmiş ya da özel ve hesabınız göremiyor. Belki bunlardan birini arıyordunuz:`,
      invalido: 'Bu bir GitHub deposu değil.',
      ninguno: 'Hiç depo çıkmadı.',
      ejemplos:
        'Geçerli biçimler: vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: 'Kapat',
      titulo: 'Depo değil',
    },
    visibilidad: {
      titulo: 'Göster',
      todos: 'Tümü',
      publicos: 'Herkese açık',
      privados: 'Özel',
      seguidos: 'Takip edilen',
    },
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
    cifraAyuda: {
      estrellas: 'Kimin yıldız verdiğini gör',
      descargas: 'Sürümleri ve indirmelerini gör',
      problemas: 'Açık sorunları gör',
      propuestas: 'Açık önerileri gör',
      copias: 'GitHub’da çatalları gör',
      observadores: 'GitHub’da izleyenleri gör',
      visitas: 'GitHub’da trafiği gör',
    },
    tipoFiltro: {
      titulo: 'Tür',
      todos: 'Tümü',
      problemas: 'Sorunlar',
      propuestas: 'Öneriler',
    },
    buscarRepo: 'Ara',
    encontrado: {
      titulo: 'Depo bulundu',
      texto: 'Depo bu. Listenize eklemek için «Takip et»e basın:',
      resultados: 'Sonuçlar',
    },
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
    reparar: 'Tümünü onar',
    repararAyuda:
      'Eksik sürümü kurar, projenin ihtiyaç duyduklarını açar ve işlemlerini yeniden başlatır.',
    errorComprobar: 'Proje kontrol edilemedi',
    reparando: 'Onarılıyor…',
    nadaQueReparar: 'Onarılacak bir şey yoktu: projede ihtiyaç duyduğu her şey var.',
    informe: {
      titulo: 'Onarım raporu',
      intro: '«Tümünü onar» işte bunları buldu ve adım adım şunları yaptı.',
      hecho: {
        instalar: (x: string) => `${x} eksikti: kuruldu.`,
        configuracion: 'Sitelerinizin Nginx yapılandırması yeniden oluşturuldu.',
        encender: (x: string) => `${x} kapalıydı: başlatıldı.`,
        proceso: (x: string) => `${x} durmuştu: yeniden başlatıldı.`,
      },
      fallo: {
        instalar: (x: string) => `${x} eksik ve kurulamadı.`,
        configuracion: 'Nginx yapılandırması yeniden oluşturulamadı.',
        encender: (x: string) => `${x} kapalı ve başlatılamadı.`,
        proceso: (x: string) => `${x} durmuş ve başlatılamadı.`,
      },
      abre: (x: string) => `Sonuç: proje artık ${x} adresinde açılıyor`,
      noAbre: 'Sonuç: açılmasını hâlâ engelleyen bir şey var:',
      puertoAjeno:
        'Onarım, WolfCore dışındaki programları kapatmaz: kendiniz kapatın ya da Ayarlar’dan bağlantı noktasını değiştirin.',
      entendido: 'Anladım',
      copiar: 'Raporu kopyala',
      copiado: 'Rapor kopyalandı',
    },
    hecho: 'Yapılanlar:',
    pasos: {
      instalar: 'Kuruldu',
      configuracion: 'Yapılandırma yeniden oluşturuldu',
      encender: 'Başlatıldı',
      proceso: 'Başlatıldı',
    },
    porReparar: {
      instalar: 'Kur',
      encender: 'Aç',
      iniciar: 'Başlat',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `Proje ${nombre} ${pide} istiyor, ancak kurulu değil.`,
    faltaPista: 'Yüklemek için sağdaki «Tümünü onar»a basın.',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `Proje ${nombre} ${pide} istiyor, ancak kurulu değil; bu arada ${usa} kullanılıyor.`,
    instalar: 'Kur',
    instalando: 'Kuruluyor…',
    sinVersion: (nombre: string, pide: string): string =>
      `Resmî sağlama toplamı olan bir ${nombre} ${pide} sürümü yok. Hizmetler › Sürümler’den başka birini seçin.`,
    noInstalado: 'Kurulu değil',
    sinProyecto: (dominio: string): string => `${dominio} alan adına sahip proje yok.`,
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
  revision: {
    titulo: (dominio: string): string => `${dominio} denetimi`,
    menu: 'Projeyi denetle',
    etiqueta: 'Denetim',
    sinHacer: 'Henüz denetlenmedi',
    intro:
      'WolfCore projenizi bir ziyaretçi gibi gezer, neyin çalışmadığını ve nasıl düzeltileceğini söyler. Bilinen sorunları izninizle düzeltir. Denetlerken form göndermez, hiçbir şeyi silmez.',
    limite:
      'Ödemeleri, hesaplamaları ve formları denetlemez: yayımlamadan önce bunları kendiniz deneyin.',
    paginas: 'Denetlenecek sayfalar',
    hasta: (n: number): string => `En çok ${n}`,
    externos: 'Başka sitelere giden bağlantıları da denetle',
    externosAyuda: 'O sitelere sayfanın var olup olmadığını sorar. İnternet gerekir.',
    capturas: 'Kanıt ekran görüntüleri kaydet',
    capturasAyuda: 'Ana sayfanın ve sorunlu sayfaların bir görüntüsü. Cihazınızda saklanır.',
    evidenciaTitulo: 'Kanıt',
    borrarCapturas: 'Ekran görüntülerini sil',
    capturasBorradas: 'Ekran görüntüleri silindi.',
    sesion: 'Denetlemeden önce oturum aç',
    sesionAyuda:
      'Oturum açmanız ve özel sayfaların da denetlenmesi için projenizin penceresi açılır. Oturum, bitince unutulur.',
    empezar: 'Şimdi denetle',
    otraVez: 'Yeniden denetle',
    detener: 'Durdur',
    continuar: 'Oturum açtım, devam et',
    ventanaSesion: 'Oturum açın ve denetimi başlatmak için bu pencereyi kapatın',
    esperandoSesion: 'Açılan pencerede oturum açın. Kapattığınızda denetim başlar.',
    mirando: (ruta: string): string => `${ruta} inceleniyor`,
    comprobando: 'Bağlantılar ve dosyalar denetleniyor…',
    bien: 'Her şey yolunda: düzeltilecek bir şey bulamadım.',
    nivel: {
      grave: 'Düzeltilecek',
      aviso: 'Bakmaya değer',
      sugerencia: 'İyileştirilebilir',
    },
    vistas: (n: number): string => `Denetlenen sayfa: ${n}`,
    ultima: (fecha: string): string => `Son denetim: ${fecha}`,
    resueltos: (n: number): string => `Geçen seferden beri düzeltilen: ${n}`,
    pendientes: (n: number): string =>
      `Sınır nedeniyle gezilmeyen sayfa: ${n}. Dahil etmek için daha fazla sayfa seçin.`,
    omitidos: (n: number): string =>
      `Silebileceği, gönderebileceği veya oturumu kapatabileceği için açmadığım bağlantılar: ${n}`,
    pidenSesion: (n: number): string =>
      `Oturum isteyen sayfa: ${n}. Dahil etmek için «Denetlemeden önce oturum aç»ı işaretleyin.`,
    cancelada: 'Denetim durduruldu: bu yalnızca bir kısmı.',
    verPaginas: 'Denetlenen sayfaları gör',
    mas: (n: number): string => `ve ${n} tane daha`,
    copiar: 'Raporu kopyala',
    copiado: 'Rapor kopyalandı',
    abrir: 'Sayfayı aç',
    sinProblemas: 'Sorun yok',
    tipo: {
      no_abre: 'Sayfa açılmıyor',
      error_servidor: 'Sayfa içeriden hata veriyor',
      error_visible: 'Sayfada bir hata görünüyor',
      archivo_expuesto: 'Özel bir dosya web’den görünüyor',
      enlace_roto: 'Hiçbir yere gitmeyen bağlantı',
      pagina_vacia: 'Sayfa boş geliyor',
      recurso_falta: 'Sayfanın gereksindiği bir dosya eksik',
      imagen_rota: 'Görünmeyen görsel',
      error_js: 'JavaScript hatası',
      lenta: 'Yüklenmesi çok uzun sürüyor',
      movil_desborda: 'Telefonda ekrandan taşıyor',
      movil_sin_ajuste: 'Telefona uyarlanmamış',
      contenido_mixto: 'Güvenli sayfada güvensiz içerik',
      certificado: 'Tarayıcı kilide güvenmiyor',
      externo_roto: 'Artık var olmayan başka site bağlantısı',
      pesada: 'Çok ağır dosyalar',
      sin_titulo: 'Başlıksız sayfa',
      imagen_sin_texto: 'Açıklamasız görsel',
      sin_nombre: 'Adsız alan veya düğme',
      sin_idioma: 'Dili belirtilmemiş',
    },
    ayuda: {
      no_abre:
        'Proje gerektiği gibi yanıt vermedi. Hizmetler bölümünde çalıştıklarını denetleyin ya da nedeni Doctor bulsun.',
      error_servidor:
        'Projenin kodu hatayla durdu ve ziyaretçi sayfayı göremiyor. Kayıtlara bakın: ilk satır neyin eksik olduğunu söyler, çoğu zaman veritabanı ya da .env içindeki bir değerdir.',
      error_visible:
        'Sayfa açılıyor ama kod hatası gösteriyor. Sorunun dosyasını ve satırını yazıyor: orada düzeltin.',
      archivo_expuesto:
        'O adresi açan herkes iç verileri, hatta anahtarları görür. Yalnızca genel klasörü sunun (Laravel’de public) ve düzeltmeden yayımlamayın.',
      enlace_roto:
        'Tıklayan «bulunamadı» görür. O sayfadaki adresi düzeltin ya da eksik sayfayı oluşturun.',
      pagina_vacia:
        'Yanıt verdi ama bir şey göstermiyor. Genelde JavaScript hatası ya da eksik derlemedir: npm run build çalıştırın veya geliştirme sürecini başlatın.',
      recurso_falta:
        'Onsuz sayfa biçimsiz görünebilir ya da çalışmayabilir. Dosya adını denetleyin; Vite kullanıyorsanız npm run build çalıştırın.',
      imagen_rota:
        'Dosyanın var olduğunu ve adının büyük harfler dahil eşleştiğini denetleyin. Laravel’de kullanıcı yüklediyse php artisan storage:link çalıştırın.',
      error_js:
        'İlk bakışta belli olmaz ama bir düğme, menü veya liste yanıt vermeyebilir. İleti neyin başarısız olduğunu söyler.',
      lenta:
        'İkinci denemede de 3 saniyeyi aştı. Genelde sayfalara bölünmemiş uzun liste, çok sayıda sorgu ya da ağır görsellerdir.',
      movil_desborda:
        'Okumak için yana kaydırmak gerekiyor. Ayrıntıda hangi parça olduğu yazıyor: en fazla %100 genişlik verin ya da tabloysa kaydırılabilir bir kutuya koyun.',
      movil_sin_ajuste:
        'Telefonda çok küçük görünür. <head> içine ekleyin: <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'Tarayıcı engelleyebilir. O adreste http:// yerine https:// yazın; Laravel’de APP_URL’yi de denetleyin.',
      certificado:
        'Proje açılınca «güvenli değil» yazar. HTTPS bölümüne gidip WolfCore’un yerel sertifikasını kurun.',
      externo_roto: 'Hedef sayfa yok. Adresi güncelleyin ya da bağlantıyı kaldırın.',
      pesada:
        'Yavaş bağlantıda uzun sürer. Görsellerse Araçlar › Görseller’de küçültün ya da WebP’ye çevirin.',
      sin_titulo: 'Sekmede ve Google’da görünen addır. <head> içindeki <title> etiketine yazın.',
      imagen_sin_texto:
        'Görme engelliler ve Google ne gösterdiğini bilemez. alt="görünen şey" ekleyin, yalnızca süsse alt="" yazın.',
      sin_nombre:
        'Ne istediği ya da ne yaptığı belli değil. Alana <label> verin, düğmede yalnızca simge varsa aria-label="ne yaptığı" ekleyin.',
      sin_idioma: 'Tarayıcılar yanlış çeviri önerebilir. Dili en başa yazın: <html lang="tr">',
    },
    reales:
      'Bu proje gerçek veri kullanıyor. Denetim yalnızca sayfa açar; yine de açılınca veri değiştiren bir sayfa olabilir diye önce veritabanını yedekleyin.',
    arreglo: {
      encender_base: 'Veritabanını başlat',
      dependencias: 'Eksikleri yükle',
      clave_app: 'Proje anahtarı oluştur',
      base: 'Veritabanı oluştur',
      tablas: 'Eksik tabloları oluştur',
      compilar: 'Stilleri derle',
      imagenes: 'Yüklenen görselleri bağla',
    },
    arreglarTodo: (n: number): string => `Mümkün olanı düzelt (${n})`,
    arreglar: 'Düzelt',
    confirmar: (nombre: string): string => `${nombre} düzeltilsin mi?`,
    seHara: 'Projenizde yapılacaklar bunlar. Kodunuz değişmez.',
    conCopia: 'Önce veritabanının kopyası alınır. Kopya başarısız olursa hiçbir şey değişmez.',
    arreglando: 'Düzeltiliyor… Birkaç dakika sürebilir.',
    hecho: 'Düzeltme uygulandı. Doğrulamak için yeniden denetleniyor.',
    sinArreglar: 'Düzeltme tamamlanamadı.',
    copiaEn: (ruta: string): string => `Veritabanı kopyası: ${ruta}`,
    preguntarTodo: 'Hepsini Zen-Pas’a sor',
    pregunta: (nombre: string): string =>
      `${nombre} projemi denetledim, sonuç bu. Önce neyi, nasıl düzeltmeliyim, adım adım?`,
    doctorTitulo: 'Düzeltilecek projeler',
    verYArreglar: 'Gör ve düzelt',
    aplicado: 'Düzeltme uygulandı.',
  },
  temas: {
    propios: 'Temalarınız',
    crear: 'Tema oluştur',
    editar: (nombre: string): string => `“${nombre}” temasını düzenle`,
    tituloNuevo: 'Yeni tema',
    tituloEditar: 'Temayı düzenle',
    ayuda: 'Renkleri değiştirin ve sonucu hemen görün. Kaydedene kadar hiçbir şey uygulanmaz.',
    nombre: 'Tema adı',
    nombreInicial: 'Temam',
    nombreFalta: 'Tema için bir ad yazın.',
    partir: 'Şu temanın renklerinden başla',
    fondo: 'Arka plan',
    degradado: 'Degradeli arka plan',
    fondo2: 'Arka planın ikinci rengi',
    tarjeta: 'Kartlar ve menü',
    acento: 'Ana renk',
    texto: 'Metin',
    vista: 'Böyle görünecek',
    modoClaro: 'Açık tema',
    modoOscuro: 'Koyu tema',
    legible: 'Bu renklerle her şey rahat okunuyor.',
    ajustado: (colores: string): string =>
      `Her şey rahat okunsun diye gösterirken biraz ayarlanır: ${colores}.`,
    guardar: 'Kaydet ve kullan',
    borrar: 'Temayı sil',
    borrarAviso: (nombre: string): string =>
      `“${nombre}” silinsin mi? Geri getirilemez. Kullanıyorsanız WolfCore teması geri gelir.`,
    lleno: (max: number): string =>
      `Bu türde zaten ${max} temanız var. Başka bir tane kaydetmek için birini silin.`,
    creado: 'Siz oluşturdunuz',
    acentoAqui: 'Bu tema kendi ana rengini kullanır: düzenleyerek değiştirebilirsiniz.',
  },
  avance: {
    corregir: (nombre: string): string =>
      `İncelemenin “${nombre}” kodunda bulduğu şu hataları düzeltin, başka hiçbir şeyi değiştirmeyin:`,
    restante: (x: string): string => `Yaklaşık ${x} kaldı`,
    paso: (a: number, b: number): string => `Adım ${a}/${b}`,
    memoria: {
      medir: 'Bellek ölçülüyor',
      elegir: 'Programlar seçiliyor',
      vaciar: (n: number): string => `${n} programın belleği boşaltılıyor`,
      cache: 'Önbellek boşaltılıyor: Windows iznini onaylayın',
      comprobar: 'Sonuç denetleniyor',
    },
  },
  revisarFicha: {
    nombre: 'Projeyi denetle',
    descripcion:
      'Projenizi bir ziyaretçi gibi test eder: bozuk sayfaları, hataları ve güvenlik sorunlarını bulur, nasıl düzeltileceğini söyler.',
  },
  revisarHerr: {
    elegir: 'Test etmek istediğiniz projeyi seçin.',
    sinProyectos: 'Henüz projeniz yok. Bir tane ekleyin ve denetlemek için geri dönün.',
    revisar: 'Denetle',
    irProyectos: 'Projelere git',
  },
  gitRepo: {
    nota: 'Neyin değiştiğini görün, commit ile kaydedin ve buradan gönderin. Siz onaylamadan hiçbir şey gönderilmez.',
    botonAyuda: 'Bu projenin değişiklikleri, commitleri, dalları ve etkinliği',
    subir: 'Gönder',
    subirTitulo: 'Commitleriniz gönderilsin mi?',
    subirTexto: (rama: string): string =>
      `“${rama}” dalındaki commitler uzak depoya gönderilecek. Orada zaten bulunanlar silinmez veya değiştirilmez.`,
    subido: (n: number, destino: string): string => `${destino} hedefine gönderilen commit: ${n}`,
    alDia: 'Her şey zaten gönderilmişti.',
    traerPrimero:
      'Hiçbir şey gönderilmedi: uzak depoda sizde olmayan commitler var. Değişiklikleri alın ve yeniden gönderin.',
    sinRemoto: "Bu proje henüz GitHub'da değil. Kartından yayımlayın.",
    sinCommits:
      'Hiçbir şey gönderilmedi: bu projede henüz hiç commit yok. En az bir tane yapıp yeniden gönderin.',
    nadaQueSubir: 'Gönderilecek yeni bir şey yok.',
    bloqueadoSubir:
      'Hiçbir şey gönderilmedi: bu dosyalarda görünür hâle gelecek anahtarlar veya özel veriler var.',
    bloqueadoPreparar:
      'Güvenlik için dışarıda bırakıldı: anahtar veya veri kopyası içeriyor gibi görünüyorlar.',
    consejoClaves:
      "Anahtarları .env dosyasında tutun ve dosyayı .gitignore'a ekleyin. Bir anahtar daha önce gönderildiyse değiştirin.",
    incluir: (ruta: string): string => `${ruta} dosyasını commite ekle`,
    ejemplo: 'Neyin değiştiğini yazın, örn.: İletişim formunu düzelt',
    seGuardan: (n: number): string => `Kaydedilecek dosya: ${n}`,
    marque: 'Kaydetmek istediğiniz dosyaları işaretleyin.',
    firmaTitulo: 'Değişikliklerinizi hangi adla imzalıyorsunuz?',
    firmaTexto:
      'Git her commit için bir ad ve e-posta ister. Yalnızca bu projede saklanır. Yayımlarsanız depoyu görenler e-postayı görebilir.',
    firmaNombre: 'Ad',
    firmaCorreo: 'E-posta',
    actividad: 'Etkinlik',
    actividadAyuda:
      'Bu projede olanlar, en yeniden eskiye: commitler, gönderimler, GitHub, hatalar ve denetimler.',
    filtroTodo: 'Tümü',
    filtroCambios: 'Değişiklikler',
    filtroErrores: 'Hatalar ve denetim',
    subida: (destino: string): string => `Değişiklikler ${destino} hedefine gönderildi`,
    recibido: (destino: string): string => `${destino} kaynağından değişiklikler alındı`,
    veces: (n: number): string => `${n} kez görüldü`,
    revisionBien: 'Proje denetimi: her şey yolunda',
    revisionMal: (n: number): string => `Proje denetimi: düzeltilecek ${n}`,
    sinActividad: 'Burada henüz gösterilecek bir şey yok.',
    copiar: 'Raporu kopyala',
    deshacer: 'Geri al',
    deshacerArchivo: (r: string): string => `${r} değişikliklerini geri al`,
    deshacerGrupo: 'Tümünü geri al',
    deshacerGrupoAyuda: "Bu dosyaları son commit'teki hâline döndürür",
    deshacerTitulo: 'Değişiklikler geri alınsın mı?',
    deshacerTexto: (n: number, l: string): string =>
      `Son commit'teki hâline dönerler; yeni bir dosya varsa kaldırılır. Dosyalar: ${n} (${l}). Önce bir kopya saklanır; «Geri alınanı kurtar» ile geri alabilirsiniz.`,
    deshecho: (n: number): string => `Geri alınan değişiklik: ${n}`,
    recuperar: (n: number): string => `Geri alınanı kurtar (${n})`,
    recuperarAyuda: 'Geri alınan değişiklikler bir kopyada saklanıyor.',
    recuperado: 'Geri alınan kurtarıldı.',
  },
  crearImagenesFicha: {
    nombre: 'Görsel oluştur',
    descripcion:
      'Bir açıklamadan yapay zekâ ile görsel üretin ya da yüklediğiniz bir görseli düzenleyin; Gemini, OpenAI veya yerel bir sunucuyla.',
  },
  editarIaFicha: {
    nombre: 'YZ ile düzenle',
    descripcion:
      'Projenizde bir değişiklik isteyin; kabul etmeden önce kırmızı ve yeşil olarak görün, yanında canlı sayfa olsun.',
  },
  editarIa: {
    proyecto: 'Proje',
    quien: 'Değişikliği kim yapacak',
    conModelo: 'YZ modeli',
    conAsistente: 'Abonelik',
    elegirAsistente: 'Bir asistan seçin',
    sinInstalar: 'yüklü değil',
    sinAsistentes:
      'Aboneliğinizi kullanmak için önce bu asistanlardan birini yükleyip oturum açın.',
    irAgentes: 'Asistan yükle',
    notaAsistente:
      '.env ve anahtarlar olmadan projenin bir kopyası üzerinde çalışır. Kodunuz abonelik sağlayıcınıza gider.',
    vacioTitulo: 'Neyi değiştirmek istiyorsunuz?',
    vacioTexto:
      'Kendi sözlerinizle isteyin. Siz kabul edene kadar projeye hiçbir şey yazılmaz ve her zaman geri alabilirsiniz.',
    ejemplo1: 'Ana düğmenin rengini değiştir ve köşelerini yuvarla',
    ejemplo2: 'Ad, e-posta ve mesaj içeren bir iletişim formu ekle',
    ejemplo3: 'Koddaki hataları bul ve düzelt',
    pedir: 'İstediğiniz değişikliği yazın…',
    seguir: 'Başka bir ayar isteyin…',
    archivos: 'Odaklanılacak dosyalar (isteğe bağlı)',
    enviar: 'Değişiklik öner',
    detener: 'Durdur',
    trabajando: 'Projenizde çalışıyor…',
    fasePensando: 'Düşünüyor…',
    faseEscribiendo: 'Yanıtı yazıyor…',
    faseEditando: (archivo: string): string => `${archivo} düzenleniyor…`,
    faseRevisando: 'Yapılanı kontrol ediyor…',
    plan: 'Plan',
    sinPropuesta: 'Hiçbir dosya değişikliği önermedi.',
    sinPropuestaPista:
      'Çok küçük modeller bazen bir şeyi değiştirmeden değiştirdiğini söyler: daha büyük bir model ya da abonelikli bir asistan deneyin.',
    editar: 'Düzenle',
    editarAyuda: 'Kabul etmeden önce öneriyi elle düzeltin (bir metin, bir emoji…).',
    guardarEdicion: 'Değişiklikleri kaydet',
    editado: 'Kaydedildi: kontrol edin ve projeye yazmak için kabul edin.',
    descartado: 'Değişiklik reddedildi: dosya olduğu gibi kalıyor.',
    proponiendo: 'Öneriyor…',
    faseLeyendo: 'Dosyayı okuyor…',
    nueva: 'Yeni konuşma',
    cambios: 'Değişiklikler',
    vista: 'Canlı görünüm',
    historial: 'Geçmiş',
    pasos: (n: number): string => `Adım: ${n}`,
    pasoLeer: 'Okudu:',
    pasoBuscar: 'Aradı:',
    pasoEditar: 'Değiştirmeyi öneriyor:',
    pasoCrear: 'Oluşturmayı öneriyor:',
    pasoBorrar: 'Silmeyi öneriyor:',
    pasoCorregir: 'Önerisini düzeltiyor:',
    pasoOmitir: 'Paylaşılmadı:',
    sinCambios: 'Önerilen her değişiklik burada görünür: kırmızı çıkan, yeşil eklenen.',
    aMedias: 'Bitirmeden durdu. Devam etmesini isteyebilirsiniz.',
    nada: 'Değişikliği öneremedi. Daha ayrıntılı isteyin veya daha güçlü bir model seçin.',
    aceptar: 'Kabul et',
    rechazar: 'Reddet',
    deshacer: 'Geri al',
    aceptarTodo: 'Tümünü kabul et',
    rechazarTodo: 'Tümünü reddet',
    deshacerTodo: 'Tümünü geri al',
    aceptado: 'Kabul edildi',
    rechazado: 'Reddedildi',
    nuevo: 'Yeni',
    seBorra: 'Silinecek',
    quedan: (n: number): string => `Karar bekleyen: ${n}`,
    decidido: 'Hepsi kararlaştırıldı',
    iguales: (n: number): string => `Değişmeyen satır: ${n}`,
    seQuita: 'Çıkarılan',
    sePone: 'Eklenen',
    ajeno: 'Bu dosya başka bir yerde değişti. Üzerine yazmamak için değişikliği yeniden isteyin.',
    fallos: (lista: string): string => `Başka yerde değiştiği için yazılmadı: ${lista}`,
    enProyecto: 'Artık projenizde',
    historialVacio:
      'Bu projeyle ilgili konuşmalarınız burada kalır; başka gün sürdürebilir veya bir değişikliği geri alabilirsiniz.',
    resumen: (n: number, a: number, p: number): string =>
      `Dosya: ${n} · Kabul: ${a} · Bekleyen: ${p}`,
    abrir: 'Aç',
    borrar: 'Sil',
    borrarTexto:
      'Bu konuşma silinir ve değişiklikleri artık buradan geri alınamaz. Proje dosyalarına dokunulmaz.',
    movil: 'Telefon',
    tableta: 'Tablet',
    escritorio: 'Tam',
    ancho: 'Sayfa genişliği',
    atras: 'Geri',
    recargar: 'Yenile',
    navegador: 'Tarayıcıda aç',
    vistaFallo: 'Sayfa açılmadı. Neyin eksik olduğunu burada kontrol edin:',
    errores: (n: number): string => `Sayfadaki hata: ${n}`,
    sinErrores: 'Sayfada hata yok',
    corregir: 'Düzeltmesini iste',
    corregirTexto: (url: string): string =>
      `${url} sayfası bu hataları gösteriyor. Nedenini bul ve düzelt:`,
    sinProyectos: 'Henüz projeniz yok. Bir tane ekleyip YZ ile düzenlemek için dönün.',
    secretos: 'Mesajınızdaki anahtara benzeyen bir şey gönderilmeden önce çıkarıldı.',
    origen: 'YZ ile düzenle',
  },
  versiones: {
    titulo: 'Sürümler',
    cambiar: 'Değiştir',
    ocultar: 'Gizle',
    verResumen: 'PHP, Python, Node…',
    resumenVacio: 'Sürüm seçilmedi',
    explicacion:
      'Bu proje için her dilin sürümünü seçin. Uygulayınca yapılandırma güncellenir, süreçleri yeniden başlatılır ve gerekenler başlatılır.',
    ninguna: 'Bu proje sürümü seçilebilen dil kullanmıyor.',
    automatica: 'Otomatik (projenin istediği)',
    elegir: (n: string): string => `${n} sürümü`,
    sinInstaladas: (n: string): string => `Kurulu ${n} sürümü yok`,
    instalarOtra: 'Başka sürüm kur',
    aplicar: 'Uygula',
    elijaOtra: 'Uygulamak için listeden başka bir sürüm seçin.',
    aplicado: 'Sürümler değiştirildi.',
    fallo: 'Sürüm değiştirilemedi',
    falta: (n: string, v: string): string => `${n} ${v} (kurulu değil)`,
    puertosPhp: 'PHP’ye özel (FastCGI), sürüme göre sabit',
  },
};
