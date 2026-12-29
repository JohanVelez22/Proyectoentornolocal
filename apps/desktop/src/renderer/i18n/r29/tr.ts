/** Textos de «Optimizar Windows» (R29) en turco. */
import type { TextosR29 } from './es';

export const r29Tr: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: 'Disk alanı aç',
    titulo: 'Windows’u optimize et',
    intro:
      'Geliştirme bilgisayarı için tasarlanmış, daha hafif ve daha gizli bir Windows sağlayan GERİ ALINABİLİR ayarlar. Herhangi bir şey uygulanmadan önce önceki durum kaydedilir ve size bir önizleme gösterilir; “Geri al” onu geri yükler.',
    noWindows: 'Bu araç yalnızca Windows içindir.',

    guiaTitulo: 'Nasıl çalışır ve nelere DOKUNMAZ',
    guia1:
      'İstediğiniz ayarları seçip “Uygula” düğmesine basın: WolfCore Dev önce önceki durumu kaydeder ve sizden, değişecek her şeyi LİSTELEYEN bir onay ister.',
    guia2:
      'Gizlilik ve görünüm ayarları yönetici izni istemez. Hizmet ve güç ayarları ister: hepsi TEK bir yönetici istemiyle birlikte uygulanır.',
    guia3:
      '“Geri al”, en son uygulamanızdan önceki durumu aynen geri yükler (özgün değer ve tür; önceden var olmayanlar silinir).',
    guia4:
      'Görünüm ve gizlilik değişiklikleri, Gezgin yeniden başlatıldığında veya oturum kapatıldığında tam olarak görünür. “Gezgin’i yeniden başlat” düğmesini istediğiniz zaman kullanabilirsiniz.',
    guia5:
      'Güvenliğe ASLA dokunmaz: ne Defender, ne Firewall, ne Kullanıcı Hesabı Denetimi (UAC), ne Windows Update, ne SmartScreen, ne çekirdek yalıtımı, ne BitLocker, ne de “hosts” dosyası.',

    cargando: 'Geçerli durum okunuyor…',
    catPrivacidad: 'Gizlilik',
    catVisual: 'Görsel performans',
    catServicios: 'Gerekli olmayan hizmetler',
    catEnergia: 'Güç',
    catRendimiento: 'Performans',
    catComodidad: 'Kolaylık',

    sinAdmin: 'Yönetici gerekmez',
    necesitaAdmin: 'Yönetici ister',
    yaAplicado: 'Zaten uygulanmış',
    noDisponible: 'Bu bilgisayarda kullanılamıyor',

    seleccionarTodo: 'Tümünü seç',
    seleccionarMinimo: 'Yalnızca en az',
    limpiar: 'Seçimi temizle',
    aplicar: 'Seçilenleri uygula',
    deshacer: 'Son değişikliği geri al',
    reiniciarExplorador: 'Gezgin’i yeniden başlat',

    reversibleNota:
      'Her şey geri alınabilir: önceki durum kaydedilir ve “Geri al” onu geri yükler. Onayınız olmadan hiçbir şey uygulanmaz.',
    reinicioNota:
      'Bazı görünüm değişiklikleri, Gezgin yeniden başlatıldığında veya oturum kapatıldığında tam olarak görünür.',
    nadaSeleccionado: 'En az bir ayar seçin.',
    aplicadoOk: 'Ayarlar uygulandı.',
    deshechoOk: 'Önceki durum geri yüklendi.',
    exploradorOk: 'Gezgin yeniden başlatıldı.',
    cancelado: 'İptal edildi; hiçbir şey değiştirilmedi.',
    denegado: 'Onay verilmediği için hiçbir şey değiştirilmedi.',
    aislado:
      'Engellendi: burası bir test verisi klasörü, bu yüzden gerçek hiçbir şey değiştirilmedi.',
    error: 'İşlem tamamlanamadı.',
    ignorados:
      'Kaydedilmiş bazı girdiler geçerli değildi ve olduğu gibi bırakıldı (liste dışında hiçbir şey değiştirilmedi).',

    minimoEtiqueta: '«Yalnızca en az» içinde',
    deshacerTitulo: 'Geri al: şunlar geri yüklenecek',
    deshacerNada: 'Henüz geri alınacak bir şey yok.',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: 'Reklam kimliği',
    ajPublicidadDetalle:
      'Uygulamaların reklamları kişiselleştirmek için kullandığı kimliği kapatır.',
    ajPublicidadRiesgo: 'Risk yok; reklamlar daha az kişiselleştirilir.',
    ajExperienciasNombre: 'Kişiselleştirilmiş deneyimler',
    ajExperienciasDetalle:
      'İpuçlarını ve reklamları kişiselleştirmek için tanılama verilerinin kullanılmasını kapatır. Güncelleştirmeleri etkilemez.',
    ajExperienciasRiesgo: 'Risk yok.',
    ajRegistroAppsNombre: 'Açılan uygulamaların izlenmesi',
    ajRegistroAppsDetalle:
      'Başlat menüsünde önermek için açtığınız uygulamaları kaydetmeyi durdurur.',
    ajRegistroAppsRiesgo: 'Risk yok; Başlat menüsü son uygulamaları önermeyi bırakır.',
    ajContenidoNombre: 'Önerilen içerik ve uygulamalar',
    ajContenidoDetalle:
      'Başlat menüsünden ve Ayarlar’dan önerilen içeriği ve tanıtılan uygulamaları kaldırır.',
    ajContenidoRiesgo: 'Risk yok.',
    ajTransparenciaNombre: 'Saydamlık efektleri',
    ajTransparenciaDetalle:
      'Görüntü birleştirmeyi hafifletmek için saydamlık efektlerini kaldırır.',
    ajTransparenciaRiesgo: 'Yalnızca görseldir.',
    ajAnimacionesNombre: 'Animasyonlar',
    ajAnimacionesDetalle:
      'Pencereleri simge durumuna küçültme/ekranı kaplama animasyonlarını ve görev çubuğu animasyonlarını kaldırır.',
    ajAnimacionesRiesgo: 'Yalnızca görseldir; arayüz daha hızlı hissedilir.',
    ajXboxNombre: 'Xbox hizmetleri',
    ajXboxDetalle:
      'Bir geliştirme ortamının arka planda ihtiyaç duymadığı Xbox hizmetlerini “El ile” olarak ayarlar.',
    ajXboxRiesgo: 'Risk yok: Xbox veya Game Bar kullanıyorsanız gerektiğinde başlatılır.',
    ajMapasNombre: 'Harita indirme',
    ajMapasDetalle: 'Çevrimdışı harita indirme hizmetini “El ile” olarak ayarlar.',
    ajMapasRiesgo: 'Çevrimdışı harita kullanmıyorsanız risk yok.',
    ajTelemetriaNombre: 'Telemetri (DiagTrack)',
    ajTelemetriaDetalle:
      'Windows telemetri hizmetini (Bağlı Kullanıcı Deneyimleri) «El ile» olarak ayarlar.',
    ajTelemetriaRiesgo:
      'Risk yok; Windows’un gerektirdiği en düşük telemetri açık kalır, tümden kapatılmaz.',
    ajFaxNombre: 'Faks hizmeti',
    ajFaxDetalle: 'Geliştirme ortamının kullanmadığı faks hizmetini «El ile» olarak ayarlar.',
    ajFaxRiesgo: 'Bu bilgisayardan faks göndermiyorsanız risk yoktur.',
    ajSysmainNombre: 'SysMain (Superfetch)',
    ajSysmainDetalle:
      'SysMain’i «El ile» olarak ayarlar. Yalnızca Windows diski SSD ise sunulur; orada ön yükleme pek işe yaramaz.',
    ajSysmainRiesgo: 'SSD’lerde risk yok; mekanik disklerde hiç sunulmaz.',
    ajUltimoAccesoNombre: 'NTFS son erişim damgası',
    ajUltimoAccesoDetalle:
      'NTFS «son erişim» damgasını kapatır: Windows, bir dosya her okunduğunda tarihi yazmayı bırakır.',
    ajUltimoAccesoRiesgo:
      'Normal kullanımda risk yok; bu tarihe dayanan bir yedekleme aracı bunu fark edebilir.',
    ajPolTelemetriaNombre: 'Windows telemetrisi en aza',
    ajPolTelemetriaDetalle:
      'Tanılama verisi ilkesini «Gerekli» düzeyine (temel düzey, Windows 11 Pro’daki en düşük) ayarlar. Kapatmaz: 0 düzeyi yalnızca Enterprise sürümleri içindir ve güncelleştirme dağıtımını etkiler.',
    ajPolTelemetriaRiesgo:
      'Güvenlik riski yok; güncelleştirmeleri asla kapatmaz. Bir ilke olduğu için Ayarlar «Bazı ayarlar kuruluşunuz tarafından yönetiliyor» gösterir.',
    ajCopilotNombre: 'Windows Copilot’u kaldır',
    ajCopilotDetalle:
      'Windows Copilot’u (yerleşik yapay zekâ asistanı) sistem genelinde kapatan ilkeyi uygular. Yeni derlemelerde (24H2/25H2) etkisi sınırlıdır: orada Copilot uygulaması ayrıca kaldırılır.',
    ajCopilotRiesgo:
      'Risk yok; yalnızca Copilot düğmesini ve bölmesini kaldırır. «Geri al» ile geri alınır.',
    ajRecallNombre: 'Recall analizini kapat',
    ajRecallDetalle:
      'DisableAIDataAnalysis uygular: Windows, Recall için anlık görüntüleri çözümlemeyi bırakır. Bileşeni kaldırmaz.',
    ajRecallRiesgo:
      'Risk yok; etkinliğinizi kaydeden bir yapay zekâ özelliği veri toplamayı bırakır. Geri alınabilir.',
    ajBusquedaWebNombre: 'Başlat menüsünde web araması yok',
    ajBusquedaWebDetalle:
      'Başlat menüsü arama kutusundan web ve Bing önerilerini kaldıran ilkeyi uygular.',
    ajBusquedaWebRiesgo:
      'Risk yok; yerel arama sürer, yalnızca web sorgusu durur. Geri alınabilir.',
    ajWidgetsNombre: 'Pencere Öğeleri ve Haberler’i kapat',
    ajWidgetsDetalle:
      'AllowNewsAndInterests=0 uygular: görev çubuğundan Pencere Öğeleri panosunu ve «Haberler ve ilgi alanları»nı gizler.',
    ajWidgetsRiesgo: 'Risk yok; yalnızca o panoyu kaldırır. «Geri al» ile geri alınır.',
    ajEdgeTelemetriaNombre: 'Edge telemetrisi en aza',
    ajEdgeTelemetriaDetalle:
      'Edge ilkelerini uygular: ölçüm gönderimini, tanılamaya dayalı kişiselleştirmeyi ve önerileri kapatır.',
    ajEdgeTelemetriaRiesgo:
      'Risk yok; SmartScreen’e veya tarayıcı güvenliğine dokunmaz. Geri alınabilir.',
    ajArranqueRapidoNombre: 'Hızlı başlatmayı kapat',
    ajArranqueRapidoDetalle:
      'HiberbootEnabled değerini 0 yapar. Windows çekirdeği hazırda bekletmek yerine tamamen kapanır; önyükleme biraz yavaş ama daha temiz olur, hazırda beklemeye dokunmadan.',
    ajArranqueRapidoRiesgo:
      'Risk yok; yarım kalan kapatmaları ve güncelleme sonrası sorunları çoğu kez düzeltir. «Geri al» ile geri alınır.',
    ajHibernacionNombre: 'Hazırda beklemeyi kapat',
    ajHibernacionDetalle:
      '«powercfg /hibernate off» çalıştırır: hiberfil.sys (birkaç GB) boşaltılır ve Hazırda Beklet seçeneği kaldırılır. Bu, hızlı başlatmayı da kapatır.',
    ajHibernacionRiesgo:
      'Dizüstünde hazırda bekleme olmadan hibrit uyku olmaz: uyku sırasında pil biterse kaydedilmemiş çalışma kaybolur. «Geri al» ile geri alınır.',
    ajEnergiaNombre: '“Yüksek performans” planı',
    ajEnergiaDetalle:
      'Derlemelerde ve hizmetlerde yavaşlamayı önlemek için “Yüksek performans” güç planını etkinleştirir.',
    ajEnergiaRiesgo: 'Dizüstü bilgisayarda daha fazla pil harcar; önceki plana dönülebilir.',
    ajAppsFondoNombre: 'Arka plan uygulamaları',
    ajAppsFondoDetalle:
      'Mağaza uygulamalarının hesabınızda arka planda çalışmasını engeller (Windows 11’de sınırlı etki, uygulama başına yönetilir).',
    ajAppsFondoRiesgo: 'Risk yok; her uygulama açtığınızda çalışır.',
    ajAnunciosBloqueoNombre: 'Kilit ekranı reklamları',
    ajAnunciosBloqueoDetalle:
      'Windows Spotlight bilgilerini, ipuçlarını ve reklamları kilit ekranından kaldırır.',
    ajAnunciosBloqueoRiesgo: 'Risk yok; artık tanıtım gösterilmez.',
    ajGrabacionNombre: 'Arka planda kayıt (Game Bar)',
    ajGrabacionDetalle: 'CPU ve disk kullanan Game Bar (Xbox DVR) arka plan kaydını kapatır.',
    ajGrabacionRiesgo: 'Risk yok; yine de elle kayıt yapabilirsiniz.',
    ajExtensionesNombre: 'Dosya uzantılarını göster',
    ajExtensionesDetalle: 'Dosya Gezgini’nde tüm dosyaların uzantısını (.exe, .txt…) gösterir.',
    ajExtensionesRiesgo: 'Risk yok; dosyaları tanımaya ve aldatmacayı önlemeye yardımcı olur.',
    crearPuntoEtiqueta: 'Uygulamadan önce bir geri yükleme noktası oluştur',
    crearPuntoNota:
      'Windows iki kez izin isteyecek: biri geri yükleme noktası, biri de değişiklikleri uygulamak için.',
    bateriaNota:
      'Pili korumak için “Yüksek performans” işaretlenmedi; bilgisayar prize takılıysa işaretleyin.',
    puntoRecienteTitulo: 'Zaten yakın tarihli bir geri yükleme noktası var',
    puntoRecienteMsg:
      'Windows son 24 saat içinde zaten bir geri yükleme noktası oluşturdu ve bu kadar kısa sürede bir yenisini oluşturmaz. Değişiklikleri yakın tarihli noktayı kullanarak uygulayabilirsiniz.',
    puntoUsarlo: 'Onu kullanarak uygula',
    puntoApagadaTitulo: 'Sistem Koruması kapalı',
    puntoApagadaMsg:
      'Sistem Koruması kapalı olduğundan geri yükleme noktası oluşturulamıyor. Bunu Windows’ta kendiniz açabilir veya değişiklikleri noktasız uygulayabilirsiniz.',
    puntoFalloTitulo: 'Geri yükleme noktası oluşturulamadı',
    puntoFalloMsg:
      'Windows geri yükleme noktasını oluşturamadı. Daha sonra tekrar deneyebilir veya değişiklikleri noktasız uygulayabilirsiniz.',
    aplicarSinPunto: 'Noktasız uygula',
  },
  inicio: {
    titulo: 'Başlangıç programları',
    intro:
      'Hesabınızda Windows ile birlikte başlayan programlar. Birini devre dışı bırakmak onu kaldırmaz veya silmez: Windows yalnızca onu başlatmayı bırakır ve «Geri al» eski haline döndürür.',
    guiaTitulo: 'Nasıl çalışır ve neye DOKUNMAZ',
    guia1:
      'Tüm bilgisayarın değil, SİZİN hesabınızın başlangıç programlarını görürsünüz. Her birini anahtarıyla devre dışı bırakın veya yeniden etkinleştirin.',
    guia2:
      'Yönetici izni gerektirmez: yalnızca kendi kullanıcı hesabınızın başlangıç durumunu değiştirir.',
    guia3:
      'Programı veya kısayolunu asla silmez: Görev Yöneticisi gibi, Windows’un onu başlatıp başlatmayacağını yalnızca işaretler.',
    guia4: '«Geri al», son değişikliğinizden hemen önceki durumu geri yükler.',
    guia5:
      'Güvenlik girdileri (antivirüs, Windows Güvenliği) devre dışı bırakılamaz. Aygıt sürücüleri (ses, tuşlar, dokunmatik yüzey) bir uyarıyla gösterilir.',
    cargando: 'Başlangıç programları okunuyor…',
    vacio: 'Hesabınızda başlangıç programı yok.',
    ubicRun: 'Hesap (kayıt defteri)',
    ubicRun32: 'Hesap (kayıt defteri, 32 bit)',
    ubicCarpeta: 'Başlangıç klasörü',
    estadoHabilitado: 'Etkin',
    estadoDeshabilitado: 'Devre dışı',
    etiquetaSeguridad: 'Güvenlik',
    etiquetaControlador: 'Sürücü',
    avisoSeguridad: 'Güvenlik girdisi: devre dışı bırakılamaz.',
    avisoOem:
      'Bu bir aygıt sürücüsüdür; devre dışı bırakmak sesi, tuşları veya dokunmatik yüzeyi etkileyebilir.',
    necesitaAdmin: 'Yönetici gerekir',
    deshabilitar: 'Devre dışı bırak',
    habilitar: 'Etkinleştir',
    deshacer: 'Geri al',
    recargar: 'Yenile',
    deshacerTitulo: 'Son değişikliği geri al',
    deshacerMensaje: 'Bu girdilerin önceki başlangıç durumu geri yüklenecek:',
    deshacerNada: 'Geri alınacak bir değişiklik yok.',
    hechoOk: 'Değişiklikler uygulandı.',
    deshechoOk: 'Önceki durum geri yüklendi.',
    omitidosNota:
      'Artık var olmayan, zaten o durumda olan veya güvenlik girdisi olan ögeler atlandı.',
    aislado: 'Yalıtılmış ortamda başlangıç programları salt okunurdur.',
    error: 'İşlem tamamlanamadı.',
  },
  fichaInicio: {
    nombre: 'Başlangıç programları',
    descripcion: 'Hesabınızda Windows ile başlayanları geri alınabilir şekilde devre dışı bırakın.',
  },
  apps: {
    titulo: 'Windows uygulamaları',
    intro:
      'Kullanmadığınız Microsoft Store uygulamalarını (örneğin Copilot) kendi hesabınızdan kaldırın. Yalnızca kullanıcınızı etkiler ve yönetici gerektirmez. Dikkat: geri alma yoktur; geri yüklemek için Microsoft Store üzerinden yeniden yükleyin.',
    guiaTitulo: 'Nasıl çalışır ve neye DOKUNMAZ',
    guia1:
      'Kaldırmak istediğiniz uygulamaları işaretleyin ve «Kaldır»a tıklayın. Başlangıçta hepsi işaretsizdir.',
    guia2: 'Yalnızca KENDİ kullanıcınızı etkiler (tüm bilgisayarı değil) ve yönetici İSTEMEZ.',
    guia3:
      'Yalnızca bilinen Microsoft Store uygulamaları sunulur. Asla Mağazanın kendisi, tarayıcı, sistem bileşenleri veya Windows’un kaldırılamaz işaretlediği şeyler.',
    guia4:
      'Otomatik geri alma YOKTUR: bir uygulamayı geri getirmek için Microsoft Store üzerinden yeniden yükleyin (biliniyorsa bağlantı vardır).',
    guia5:
      'Yalnızca hesabınızdaki kopyayı kaldırır: diğer hesaplara, sisteme veya güvenliğe dokunmaz.',
    cargando: 'Yüklü uygulamalar okunuyor…',
    vacio: 'Listedeki hiçbir uygulama hesabınızda yüklü değil.',
    desinstalar: 'Kaldır',
    recargar: 'Yenile',
    reinstalar: 'Microsoft Store’dan yeniden yükle',
    buscarTienda: 'Microsoft Store’da arayın',
    hechoOk: 'Uygulamalar kaldırıldı.',
    fallidasNota: 'Bazıları kaldırılamadı.',
    aislado: 'Yalıtılmış ortamda uygulamalar salt okunurdur.',
    error: 'İşlem tamamlanamadı.',
    ningunaSel: 'En az bir uygulama işaretleyin.',
  },
  fichaApps: {
    nombre: 'Windows uygulamaları',
    descripcion: 'Kullanmadığınız Store uygulamalarını hesabınızdan kaldırın, örneğin Copilot.',
  },
  servidoresDns: {
    titulo: 'DNS sunucuları',
    intro:
      'Bilgisayarınızın DNS sunucusunu tanınmış birine (Cloudflare, Google veya Quad9) değiştirin ya da otomatik bırakın. Bir sağlayıcı ve uygulanacak ağ bağlantılarını seçin. «Geri al» ile dönebilirsiniz.',
    guiaTitulo: 'Nasıl çalışır ve nelere dokunmaz',
    guia1:
      'Bir DNS sağlayıcısı seçin, kullanmak istediğiniz ağ bağlantılarını işaretleyin, sonra «Uygula»ya basın.',
    guia2:
      'DNS internetin adres defteri gibidir: adları (ornek.com) adreslere çevirir. Değiştirmek, gezinmeyi hızlandırabilir veya daha gizli hâle getirebilir.',
    guia3:
      'Yalnızca tanınmış sağlayıcılar ve sabit adresleri sunulur: hiçbir zaman elle adres yazmazsınız. Yalnızca gerçek ve etkin bağlantılar görünür; asla VPN veya sanal bağdaştırıcı değil.',
    guia4:
      '«Otomatik (DHCP)» yönlendiricinizin verdiği DNS’e döner. «Geri al» son değişiklikten hemen öncekini aynen geri yükler.',
    guia5:
      'Değişiklik bir Windows penceresinde yönetici izni ister. Geri alınabilmesi için önceki durum önce kaydedilir.',
    cargando: 'Ağ bağlantıları okunuyor…',
    vacio: 'Etkin fiziksel ağ bağlantısı yok.',
    proveedor: 'DNS sağlayıcısı',
    interfaces: 'Ağ bağlantıları',
    actual: 'Şu an:',
    personalizado: 'özel',
    aplicar: 'Uygula',
    deshacer: 'Geri al',
    recargar: 'Yenile',
    hechoOk: 'DNS sunucusu değiştirildi.',
    deshechoOk: 'DNS önceki duruma geri alındı.',
    aislado: 'Yalıtılmış ortamda DNS sunucuları salt okunurdur.',
    fallo: 'Değişiklik tamamlanamadı.',
    sinProveedor: 'Bir DNS sağlayıcısı seçin.',
    ningunaSel: 'En az bir ağ bağlantısı işaretleyin.',
    accesoAConsulta: 'Bir alan adının DNS’ini sorgula',
    accesoDesdeConsulta: 'Bilgisayarın DNS sunucularını değiştir',
  },
  ficha: {
    nombre: 'Windows’u optimize et',
    descripcion: '“Geri al” özellikli, geri alınabilir gizlilik, performans ve hizmet ayarları.',
  },
  fichaServidoresDns: {
    nombre: 'DNS sunucuları',
    descripcion: 'Bilgisayarın DNS’ini Cloudflare, Google veya Quad9 yapın ya da otomatik bırakın.',
  },
};
