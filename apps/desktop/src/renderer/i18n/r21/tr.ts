import type { TextosR21 } from './es';

export const r21Tr: TextosR21 = {
  terminal: {
    lista: {
      nombre: 'Terminal kaydı',
      descripcion:
        'Bu bilgisayardaki bir konsolda yaptıklarınızı kaydedin, saklayın ve asciinema bağlantısıyla paylaşın.',
    },
    claves: 'kaydet kayıt konsol eğitim gösterim bağlantı paylaş video',
    pestanas: {
      grabar: 'Kaydet',
      mias: 'Kayıtlarım',
      reproductor: 'Oynatıcı',
      cuenta: 'Hesap',
    },
    consola: 'Konsol',
    titulo: 'Başlık (isteğe bağlı)',
    tituloEjemplo: 'Adım adım Laravel kurulumu',
    donde: 'Açılacak yer',
    lugares: { inicio: 'Klasörüm', proyecto: 'Bir proje', otra: 'Başka klasör' },
    elegirCarpeta: 'Klasör seç…',
    faltaConsola: 'Bir konsol seçin.',
    faltaProyecto: 'Bir proje seçin.',
    faltaCarpeta: 'Bir klasör seçin.',
    faltaNombre: 'Bir ad yazın.',
    aviso:
      'Ekrana yazılan anahtarlar dâhil, konsolda görünen her şey kaydedilir. Kayıt bu bilgisayarda kalır: yalnızca “asciinema’ya yükle” düğmesine basarsanız yayımlanır.',
    empezar: 'Aç ve kaydet',
    abriendo: 'Konsol açılıyor…',
    grabandoAyuda:
      'Komutlarınızı yazın. “Durdur ve kaydet” düğmesine bastığınızda veya exit yazdığınızda kayıt kendiliğinden saklanır.',
    detener: 'Durdur ve kaydet',
    guardando: 'Kayıt saklanıyor…',
    guardada: 'Kayıt saklandı',
    vacia: 'Hiçbir şey saklanmadı: konsol hiç metin göstermedi.',
    reintentar: 'Yeniden dene',
    otra: 'Yeni kayıt',
    importar: '.cast içe aktar',
    abrirCarpeta: 'Klasörü aç',
    sinGrabaciones: 'Henüz kayıt yok. “Kaydet” bölümünde yaptıklarınız burada görünür.',
    origenes: { local: 'Bu bilgisayar', remota: 'Sunucu', importada: 'İçe aktarılan' },
    exportar: 'Kopya kaydet',
    renombrar: 'Yeniden adlandır',
    borrar: 'Sil',
    borrarTitulo: 'Bu kayıt silinsin mi?',
    borrarTexto: (n) =>
      `“${n}” bu bilgisayardan silinecek. asciinema’ya yüklediyseniz orada yayında kalır.`,
    pegarTexto: (n) =>
      `${n} satır yapıştıracaksınız. Her satır sonu bu bilgisayarda bir komut çalıştırabilir.`,
    guardarEnMias: 'Kayıtlarıma sakla',
    cuentaTexto:
      'Hesap olmadan kaydedip saklayabilirsiniz. Süresi dolmayan bağlantılar yayımlamak ve bunları asciinema’da yönetmek isterseniz hesabınızı bağlayın.',
    cuentaPasos: [
      '“Hesabıma bağla” düğmesine basın: asciinema tarayıcınızda açılır.',
      'E-postanızla girin; asciinema parola istemeden bir bağlantı gönderir.',
      'Buraya dönün: bu bilgisayardan yükledikleriniz hesabınızda olur.',
    ],
    cuentaNota:
      'WolfCore Dev e-postanızı veya oturumunuzu görmez: yalnızca bu bilgisayarın kimliğini şifreli saklar. Bağlantıyı kaldırmak için asciinema hesap ayarlarınızdan silin.',
  },
  voz: {
    lista: {
      nombre: 'Ses kaydedici',
      descripcion:
        'Sesinizi kaydedin veya bir ses dosyası açın, kesin, gürültüyü giderin, ekolayzırı ayarlayın ve saklayın. Hepsi bu bilgisayarda.',
    },
    claves: 'kaydet kayıt ses mikrofon ekolayzır kes gürültü not podcast seslendirme',
    nombreInicial: 'Kaydım',
    grabar: 'Kaydet',
    detener: 'Durdur',
    pausar: 'Duraklat',
    seguir: 'Sürdür',
    abrir: 'Ses aç',
    microfono: 'Mikrofon',
    microfonoSistema: 'Sistemin mikrofonu',
    limpiarAlGrabar: 'Kaydederken yankıyı ve gürültüyü azalt',
    nivel: 'Mikrofon düzeyi',
    ayuda: '20 dakikaya kadar. Buraya bir ses dosyası da bırakabilirsiniz.',
    grabandoAyuda: 'Çubuk yeşilken konuşun. Kırmızı olursa mikrofondan biraz uzaklaşın.',
    sinPermiso:
      'Sistem mikrofonun kullanılmasına izin vermiyor. Bilgisayarın gizlilik ayarlarından açıp yeniden deneyin.',
    sinMicrofono: 'Mikrofon bulunamadı. Bir tane bağlayıp yeniden deneyin.',
    falloMicrofono: 'Mikrofon açılamadı. Başka bir programın kullanmadığından emin olun.',
    falloAudio: 'Bu dosya açılabilecek bir ses değil.',
    archivoGrande: 'Dosya 200 MB’ı aşıyor.',
    abriendo: 'Ses açılıyor…',
    limpiando: 'Gürültü gideriliyor…',
    sinRuido: 'Giderilecek arka plan gürültüsü bulunamadı.',
    onda: 'Sesin dalga biçimi',
    seleccion: 'Seçili bölüm',
    elegido: (a, b) => `Seçili: ${a} – ${b}`,
    comoElegir: 'Bir bölüm seçmek için dalganın üzerinde sürükleyin.',
    sinSeleccion: 'Önce dalganın bir bölümünü seçin.',
    mientrasGraba: 'Önce kaydı durdurun.',
    escuchar: 'Dinle',
    parar: 'Durdur',
    recortar: 'Yalnızca bunu bırak',
    quitar: 'Bunu çıkar',
    silenciar: 'Sessize al',
    fundidoEntrada: 'Yumuşak giriş',
    fundidoSalida: 'Yumuşak çıkış',
    quitarRuido: 'Arka plan gürültüsünü gider',
    normalizar: 'Ses düzeyini ayarla',
    deshacer: 'Geri al',
    rehacer: 'Yinele',
    nadaQueDeshacer: 'Geri alınacak değişiklik yok.',
    nadaQueRehacer: 'Yinelenecek değişiklik yok.',
    descartar: 'At',
    descartarTitulo: 'Bu ses atılsın mı?',
    descartarTexto: 'Kaydetmedikleriniz kaybolur.',
    ecualizador: 'Ekolayzır',
    ecualizadorAyuda: 'Dinlerken ayarlayın: duyduğunuz neyse o saklanır.',
    preajuste: 'Stil',
    propio: 'Özel',
    preajustes: {
      natural: 'Doğal',
      clara: 'Net ses',
      podcast: 'Podcast',
      radio: 'Radyo',
      calida: 'Sıcak',
      telefono: 'Telefon',
    },
    bandas: ['Bas', 'Gövde', 'Orta', 'Belirginlik', 'Parlaklık', 'Hava'],
    cortarGraves: 'Vuruntu ve uğultuyu gider',
    nivelar: 'Dengeli ses',
    volumen: 'Ses düzeyi',
    nombre: 'Dosya adı',
    formato: 'Biçim',
    formatoWav: 'WAV: kayıpsız, düzenlemeyi sürdürmek için uygun. Dakikada yaklaşık 6 MB.',
    formatoOgg: 'OGG (Opus): yaklaşık sekiz kat küçük, sohbetten göndermek için uygun.',
    guardar: 'Sakla…',
    guardado: (ruta) => `Saklandı: ${ruta}`,
  },
  acciones: {
    pinTitulo: "PIN'inizi yazın",
    pinTexto: "Uzak bir eylemi açmak için burada da PIN'iniz gerekir.",
    pinCampo: 'PIN',
    activar: 'Aç',
  },
  nube: {
    asistente: {
      nubeComo: 'Nasıl yüklensin',
      nubeDirecta: 'Doğrudan',
      nubeDirectaAyuda:
        'WolfCore Dev her yedeği hesabınızla doğrudan bulutunuza yükler; başka bir şey kurmanız gerekmez.',
      nubeApp: 'Uygulamayla',
      nubeAppAyuda:
        'WolfCore Dev her yedeği, hizmetin uygulamasının bulutla eşitlediği klasöre koyar.',
      nubeAppEncontrada: (s: string): string => `${s} uygulaması bulundu`,
      nubeAppFalta: (s: string): string =>
        `Bu bilgisayarda ${s} uygulaması bulunamadı. Resmî sayfasından indirin, oturum açıp yeniden arayın ya da klasörünü seçin.`,
      nubeAppDescargar: (s: string): string => `${s} indir`,
      nubeAppBuscar: 'Yeniden ara',
      nubeAppElegir: 'Klasörünü seç…',
      nube: 'Buluta yükle',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud veya Box: doğrudan hesabınızla ya da masaüstü uygulamasıyla.',
      nubeServicio: 'Hizmet',
      nubeCarpeta: 'Buluttaki klasör',
      nubePrograma:
        'Doğrudan buluta yüklemek için ücretsiz ve açık kaynaklı rclone programı (yaklaşık 30 MB) gerekir. Resmî sayfasından indirilir ve kullanılmadan önce parmak izi doğrulanır.',
      nubeProgramaAlterado:
        'rclone programı indirildikten sonra değişti ve kullanılmıyor. Yeniden indirin.',
      nubeInstalar: 'rclone indir',
      nubeReinstalar: 'Yeniden indir',
      nubeCuentaLista: (s: string): string => `${s} hesabı bağlı`,
      nubeDesconectar: 'Bağlantıyı kes',
      nubeCorreo: 'Hesabın e-postası',
      nubeClave: 'Parola',
      nubeAyudaClave:
        'Kaydedilmeden önce doğrulanır ve sistem tarafından şifrelenir. İki adımlı doğrulama kullanan bir MEGA hesabı bu yolla bağlanamaz.',
      nubeAyudaNavegador: (s: string): string =>
        `Oturum açıp izin vermeniz için ${s} tarayıcınızda açılacak. WolfCore Dev parolanızı görmez; oturum bu bilgisayarda şifreli kalır.`,
      nubeConectar: (s: string): string => `${s} bağla`,
      nubeCancelar: 'İptal',
      nubeEsperando:
        'Tarayıcıda oturum açmayı bitirin; bu pencere ardından kendiliğinden devam eder.',
      nubeFaltaClave: 'E-postayı ve parolayı yazın.',
      nubeConectada: (s: string): string => `${s} bağlandı.`,
      nubeNota: 'MediaFire ve TeleDrive kullanılamaz: rclone’un desteklediği bir bağlantıları yok.',
      ningunaDetectada:
        'Bu bilgisayarda OneDrive, Google Drive veya Dropbox bulunamadı. «Kendi hesabınızla bulut», başka bir klasör veya S3 depolama seçin.',
    },
    descripcion:
      'Projelerinizin, WolfCore Dev veritabanlarının ve ayarlarınızın yedekleri; eşitlenen bir klasörde, doğrudan bulutunuzda (Google Drive, OneDrive, Dropbox, MEGA, pCloud veya Box) ya da S3 uyumlu depolamada. Asla .env, anahtar veya node_modules içermez.',
  },
  portapapeles: {
    lista: {
      nombre: 'Pano',
      descripcion:
        'Kopyaladıklarınızın (metin ve görsel) geçmişi; kısayolla yeniden yapıştırmak için. Windows, Linux ve macOS’ta.',
    },
    nombre: 'Pano',
    cerrar: 'Kapat',
    contador: (n: number): string => `${n} / 15`,
    inactivo: 'Geçmiş kapalı. Araçlar › Pano bölümünden açın.',
    vacio: 'Henüz bir şey yok. Bir metin veya görsel kopyalayın, burada görünür.',
    imagen: (a: number, b: number): string => `Görsel ${a} × ${b}`,
    eliminar: 'Sil',
    arrastrar: 'Sırayı değiştirmek için sürükleyin (küçük pencerede Alt+↑ ve Alt+↓ da olur)',
    pie: (p: string): string => `Oklar ve Enter ile seçin: kopyalanır, ${p} ile yapıştırırsınız.`,
    activar: 'Kopyaladıklarımı sakla',
    activarAyuda: (n: number, a: string): string =>
      `Herhangi bir programda kopyaladığınız son ${n} metin ve görseli saklar. ${a} ile açıp yeniden yapıştırmak için birini seçin.`,
    atajoOcupado: (a: string): string =>
      `${a} kısayolunu başka bir program kullanıyor: geçmişi buradaki düğmeyle açın.`,
    noPersistente: 'Sistem şifrelemesi yok: WolfCore Dev kapanınca geçmiş silinir.',
    privacidad:
      'Bu bilgisayarda şifreli saklanır ve dışarı çıkmaz. Parola yöneticisinin gizli işaretlediği içerik saklanmaz.',
    abrirVentana: 'Küçük pencereyi aç',
    copiar: 'Kopyala',
    copiado: (p: string): string => `Kopyalandı. ${p} ile yapıştırın.`,
    vaciar: 'Tümünü temizle',
    vaciarTitulo: 'Geçmiş temizlensin mi?',
    vaciarTexto: 'Kaydedilen tüm geçmiş silinir. Şu an kopyalı olan panoda kalır.',
    caracteres: (n: number): string => `${n} karakter`,
  },
  certificadosVista: {
    descripcion: 'Projelerinizdeki https:// kilidi: nedir, ne işe yarar ve nerede güvenilir.',
    queEsTitulo: 'Nedir?',
    queEs:
      'HTTPS açıkken WolfCore Dev bu bilgisayarda kendi sertifika yetkilisini oluşturur ve her projenin sertifikasını (örneğin magaza.test) onunla imzalar. Tarayıcı kilidi yalnızca bu yetkiliye güvenirse gösterir.',
    porQueTitulo: 'Ne işe yarar?',
    porQue:
      'Güven olmadan “Bağlantınız gizli değil” görünür ve HTTPS isteyen şeyler çalışmaz: Google girişi, güvenli çerezler, kamera, bildirimler veya test ödemeleri.',
    seguroTitulo: 'Güvenli mi?',
    seguro:
      'Evet. Yetkili yalnızca bu bilgisayarda bulunur, özel anahtarı dışarı çıkmaz ve yalnızca yerel alan adlarını imzalar. Ayarlar’dan istediğiniz zaman kaldırabilirsiniz.',
    dondeTitulo: 'Nerede güvenilir?',
    donde:
      'Sistem (ve onunla Chrome ile Edge) oluşturulduğunda güvenir. Firefox, Node.js ve Python kendi listesini kullanır: yalnızca projeleriniz kullanıyorsa burada açın.',
    falta:
      'Kilit simgesi henüz çalışmıyor: sistemin WolfCore Dev yetkilisine güvenmesi gerekiyor. Etkinleştirdiğinizde sistem onay ister.',
    activar: 'Sertifikayı etkinleştir',
    listo: 'Yetkili oluşturuldu ve sistem ona güveniyor.',
    revisar: 'Doktorla denetle',
  },
  letsEncrypt: {
    titulo: 'Kendi alan adınız için sertifika (Let’s Encrypt)',
    descripcion:
      'Bir internet alan adınız varsa, buradan Let’s Encrypt’ten gerçek bir joker sertifika *.alanadiniz alın; her tarayıcıda geçerli, elle (DNS sağlayıcınızın anahtarlarını vermeden).',
    queEs:
      'Yukarıdaki yerel makam bu bilgisayardaki .test alan adları içindir. Gerçek bir internet alan adı, Let’s Encrypt gibi genel bir makamdan sertifika gerektirir.',
    comodinNota:
      'Bir joker *.alanadiniz (ve alanadiniz) istenir, böylece tek bir sertifika tüm alt alan adlarınızı kapsar.',
    pruebas: 'Test ortamı (ilk seferde önerilir)',
    pruebasNota:
      'Let’s Encrypt test ortamının sınırı yoktur, ancak tarayıcılar sertifikalarına güvenmez. Prova için kullanın, kesin sertifika için kapatın.',
    dominio: 'Alan adınız',
    pedir: 'Sertifika iste',
    aceptoTerminos: 'Let’s Encrypt koşullarını kabul ediyorum',
    verTerminos: 'Koşulları oku',
    paso1: '1. adım: bu kaydı alan adınızın DNS’inde oluşturun',
    paso1Nota:
      'Alan adınızı yönettiğiniz paneli açın ve belirtilen TXT kaydını oluşturun. Yayılması birkaç dakika sürebilir.',
    nombre: 'Ad',
    valor: 'Değer',
    paso2: '2. adım: doğrulayın ve verin',
    paso2Nota:
      'Kayıt DNS’inizde oluşturulunca, Let’s Encrypt’in doğrulayıp sertifikayı vermesi için tıklayın.',
    emitir: 'Doğrula ve ver',
    emitido: 'Sertifika verildi ve bu bilgisayara kaydedildi.',
    guardados: 'Kayıtlı sertifikalar',
    sinGuardados: 'Henüz Let’s Encrypt sertifikası yok.',
    caducado: 'Süresi doldu',
    renovarPronto: 'Yakında yenileyin',
    vencePronto: (dias: number) => `${dias} gün içinde doluyor — şimdi yenileyin`,
    borrarConfirma:
      'Bu sertifikanın kayıtlı kopyası silinsin mi? Alan adınızı veya Let’s Encrypt’i etkilemez; yalnızca bu bilgisayardaki kopyayı kaldırır.',
    claveNota: 'Sertifikanın özel anahtarı bu bilgisayarda saklanır ve asla dışarı çıkmaz.',
    guiaTitulo: 'Nasıl çalışır',
    guia1:
      'Kendi internet alan adınız (örneğin alanim.com) ve DNS’inin yönetildiği panele erişiminiz gerekir.',
    guia2:
      'WolfCore Dev sertifikayı Let’s Encrypt’ten ister ve DNS’inizde oluşturduğunuz bir «_acme-challenge» TXT kaydı gösterir; böylece Let’s Encrypt alan adının sizin olduğunu doğrular.',
    guia3:
      'Doğruladıktan sonra her tarayıcıda geçerli bir joker sertifika *.alanadiniz verir ve yenilemeniz için süresi dolmadan uyarır.',
    caducaEn: (dias: number) => `${dias} gün sonra sona erer`,
  },
  doctorAyuda: {
    antivirusAbrir: 'Dışlamaları aç',
    antivirusNota:
      'WolfCore Dev’in kendi antivirüsü yoktur ve gerekmez: bilgisayarınızdakinden söz ediyoruz (Windows’ta Microsoft Defender). WolfCore Dev klasörünü hariç tutmak PHP ve veritabanlarını daha hızlı başlatır.',
    antivirusPasos: 'Açılan pencerede “Dışlama ekle” › “Klasör”e basın ve şunu seçin:',
    antivirusCarpeta: 'Klasörü kopyala',
    recomprobar: 'Yeniden denetle',
  },
  reglasEditor: {
    suyas: 'Sizin tarafınızdan özelleştirildi',
    titulo: 'Dosyanın içeriği',
    ayuda:
      'Yapay zekânın bu proje hakkında bilmesi gerekenleri buraya yazın. Kaydederken nelerin değiştiğini görürsünüz ve öncekinin kopyası kalır.',
    ejemplo: 'Dosya henüz yok: “Proje bilgisi ekle”ye basın veya kurallarınızı yazın.',
    avisoSuyas:
      'WolfCore Dev kurallarını değiştirdiniz. Kaydettiğinizde sizin olurlar ve WolfCore Dev artık güncellemez.',
    ficha: 'Proje bilgisi ekle',
    descartar: 'Değişiklikleri at',
    releer: 'Yeniden oku',
  },
  habilidades: {
    pestana: 'Beceriler',
    intro:
      'Yapay zekânın sorunuza göre izlediği rehberler; yöntemli yanıt verir ve uydurmaz. Sohbet bunları kullanır.',
    nueva: 'Yeni beceri',
    importar: 'SKILL.md içe aktar',
    descubrir: 'GitHub’da keşfet',
    siempre: 'Her zaman kullan',
    incluida: 'Dahil',
    nombre: 'Ad',
    cuando: 'Ne zaman kullanılır',
    instrucciones: 'Talimatlar',
    copiar: 'Kopyala ve düzenle',
    borrarTitulo: 'Bu beceri silinsin mi?',
    importada: 'Kaydetmeden önce metni gözden geçirin: yapay zekâ onu harfiyen izler.',
    contexto: 'Paylaşılan bağlam',
    contextoAyuda:
      'Yapay zekânın her zaman bilmesini istedikleriniz. Sohbet ve Zen-Pas okur. Bulut modelinde o sağlayıcıya gönderilir: anahtar yazmayın.',
    contextoEjemplo: 'Laravel ve MySQL ile çalışıyorum. Örnekli kısa yanıtları tercih ederim.',
    guardado: 'Kaydedildi.',
    conectar: 'MCP araçları',
    conectarAyuda:
      'Claude Code, Codex, Cursor ve diğerlerini WolfCore Dev projelerinize ve hizmetlerinize bağlayın.',
    conectarBoton: 'Bağlantıları gör',
    editarTitulo: 'Beceriyi düzenle',
    incluidas: {
      'wc-sin-inventar': { nombre: 'Uydurmadan', descripcion: 'Tüm yanıtlarda.' },
      'wc-programar': {
        nombre: 'Programlama',
        descripcion: 'Kod, betik ve web sayfası yazma veya değiştirme.',
      },
      'wc-depurar': { nombre: 'Hata bulma', descripcion: 'Hata iletileri ve çalışmayan şeyler.' },
      'wc-sql': {
        nombre: 'Veritabanları',
        descripcion: 'SQL sorguları, tablolar ve veri tasarımı.',
      },
      'wc-redactar': {
        nombre: 'Yazma ve düzeltme',
        descripcion: 'E-posta, mektup, rapor ve metin düzeltme.',
      },
      'wc-explicar': { nombre: 'Kolay anlatım', descripcion: 'Bir konuyu sıfırdan anlama.' },
    },
  },
  extensiones: {
    plugins: 'Eklentiler',
    pluginsAyuda:
      'Becerileri ve kancaları Claude Code biçiminde bir araya getirir. Kurmadan önce içindeki her şeyi görürsünüz.',
    pluginsVacio: 'Henüz eklenti yok.',
    deCarpeta: 'Klasör aç',
    deGithub: 'GitHub’dan',
    repoAyuda:
      'Bakmanız için bir kopya indirilir. Siz karar verene kadar hiçbir şey kurulmaz veya çalıştırılmaz.',
    elegirUno: 'Bu depoda birden çok eklenti var. Birini seçin.',
    verContenido: 'İçeriği gör',
    trae: (h: number, g: number): string => `Beceriler: ${h} · Kancalar: ${g}`,
    noSirve: 'Desteklenmiyor',
    mcp: (x: string): string =>
      `MCP sunucuları bildiriyor (${x}). Bunlar buradan değil, Claude Code veya başka bir aracıdan kullanılır.`,
    instalado: 'Eklenti kuruldu.',
    instaladoHooks: 'Eklenti kuruldu. Kancaları izninizi bekliyor.',
    alterado: 'Dosyalar değişmiş: durduruldu',
    quitarPlugin: 'Bu eklenti kaldırılsın mı?',
    quitarHook: 'Bu kanca kaldırılsın mı?',
    hooks: 'Kancalar',
    hooksAyuda:
      'Sohbetin veya YZ ile düzenlemenin bir anında kendiliğinden çalışan programlar. Her biri izninizi ister ve bu bilgisayarda sizin yapabildiğiniz her şeyi yapabilir: yalnızca anladığınızı onaylayın.',
    hooksVacio: 'Henüz kanca yok.',
    encender: 'Kancalara izin ver',
    nuevo: 'Kanca ekle',
    archivo: 'Bir .js, .php veya .py dosyası seçin',
    cambioNota: 'Kanca dosyayı değiştirirse bu değişiklik YZ ile düzenlemeden geri alınamaz.',
    revisar: 'İncele ve onayla',
    retirar: 'İzni kaldır',
    aprobar: 'Onayla',
    aprobarTitulo: 'Çalıştırılacak olan bu',
    aprobarNota:
      'Onaylamadan önce okuyun. Dosya sonradan değişirse çalışmayı bırakır ve size yeniden sorulur.',
    ultimaBien: 'Son çalışma sorunsuz bitti',
    ultimaMal: (s: string): string => `Son çalışma başarısız: ${s}`,
    cuando: {
      pregunta: 'Sohbette bir soru gönderilmeden önce',
      respuesta: 'Sohbet yanıtı bittiğinde',
      cambio: 'YZ ile düzenlemeden bir değişiklik kabul edildiğinde',
    },
    permiso: {
      pendiente: 'İzin yok',
      aprobado: 'Onaylandı',
      cambio: 'Değişti: inceleyin',
      falta: 'Bulunamadı',
    },
  },
  revisionArreglo: {
    conIa: 'Yapay zekâ ile düzelt',
    guia: 'WolfCore Dev bildiği sorunları (hizmetler, bağımlılıklar, veritabanı) tek tıkla düzeltir. Koddakileri yapay zekâ önerir: her değişikliği gösterir, kararı siz verirsiniz.',
  },
  pruebasProyecto: {
    que: 'Projedeki testleri (kodun çalıştığını denetleyen dosya ve komutları) bulur ve sizin için çalıştırır.',
    archivosTxt: (n: number): string => `${n} test dosyası`,
    vacioTitulo: 'Bu projede henüz test yok',
    vacio:
      'Test, bir şeyin çalıştığını denetleyen küçük bir dosyadır. Testler sayesinde bir değişikliğin bir şeyi bozup bozmadığını hemen bilirsiniz.',
    faltaComposer: 'PHP bağımlılıkları (Composer) eksik: testleri çalıştırmak için kurun.',
    faltaNode: 'Node bağımlılıkları eksik: testleri çalıştırmak için kurun.',
    instalar: 'Bağımlılıkları kur',
    memoria:
      'Verileriniz güvende: testler bellekte geçici bir veritabanı kullanır, projeninkini asla kullanmaz.',
    bloqueada:
      'Çalıştırılamaz: gerçek veritabanını kullanır ve boşaltabilir. Yapılandırma önbelleğini temizleyin (php artisan config:clear) veya phpunit.xml içinde başka bir veritabanı belirtin.',
    crear: 'Örnek test oluştur',
    creada: (x: string): string => `Test oluşturuldu: ${x}. Artık çalıştırabilirsiniz.`,
    crearIa: 'Yapay zekâ ile test oluştur',
    encargoCrear:
      'Bu projenin en önemli bölümleri için zaten kullandığı araçla otomatik testler oluştur. Mevcut kodu değiştirme, test verisi kullan ve gerçek veritabanına dokunma.',
    fallaron: 'Başarısız testler',
    corregirIa: 'Yapay zekâ ile düzelt',
    encargoCorregir:
      'Testleri silmeden veya zayıflatmadan, şu testler geçecek şekilde projeyi düzelt:',
    verMas: (n: number): string => `ve ${n} tane daha`,
  },
  buscadorServicios: {
    buscar: 'Hizmet veya dil ara',
    nada: (x: string): string => `“${x}” ile eşleşen bir şey yok.`,
  },
  gitTarjeta: {
    guardarSubir: 'Kaydet ve gönder',
    guardarSubirAyuda: 'Değişiklikleri görün, commit ile kaydedin ve depoya gönderin',
    alDia: 'Depo ile güncel',
    comprobado: (x: string): string => `Denetlendi: ${x}`,
    traerAyuda: 'Depoya ne geldiğini görün ve bu klasöre alın',
    unir: {
      abrir: 'İkisini birleştir…',
      titulo: 'Değişikliklerinizi depoyla birleştirin',
      mirando: 'Birleştirilebilir mi, bakılıyor…',
      limpia: (a: number, b: number): string =>
        `Kendiliğinden birleşiyorlar: buradan ${a}, depodan ${b}. Hiçbir taraftan bir şey kaybolmaz.`,
      sinGuardar:
        'Bu bilgisayarda kaydedilmemiş değişiklikler var. Önce bir commit ile kaydedin, sonra yeniden birleştirin.',
      choques: (n: number): string =>
        `İki taraf ${n} dosyada aynı satırları değiştirdi. Her biri için hangisinin kalacağını seçin.`,
      todoMio: 'Hepsi benimki',
      todoSuyo: 'Hepsi depodaki',
      mio: 'Benimki',
      suyo: 'Depodaki',
      nota: 'Yalnızca çakışan yerlere karar verirsiniz: iki tarafın diğer değişiklikleri korunur. Bir şey başarısız olursa her şey eski hâline döner.',
      faltan: (n: number): string => `Seçilecek: ${n}`,
      boton: 'Birleştir',
      hecho: 'Değişiklikler birleştirildi. Artık depoya gönderebilirsiniz.',
    },
    ramas: {
      cambiar: 'Geç',
      nueva: 'Dal oluştur',
      ejemplo: 'Yeni dalın adı, örneğin payment-fix',
    },
    falsas: {
      boton: 'Bunlar gerçek anahtar değil…',
      titulo: 'Anahtar olmadıklarından emin misiniz?',
      texto: (r: string): string =>
        `Devam etmeden önce şu dosyaları kontrol edin: ${r}. Gerçek bir anahtar varsa depoyu gören herkes kullanabilir.`,
      si: 'Kontrol ettim, ekle',
    },
  },
  desechable: {
    nombre: 'Tek kullanımlık makine',
    intro:
      'Bir pencere içinde eksiksiz bir Linux: bir yükleyiciyi, betiği veya şüpheli bir dosyayı deneyin; kapattığınızda içeride olan her şey silinir.',
    pasos: {
      equipo: {
        titulo: 'Bilgisayarı denetle',
        explicacion: 'Makine, işlemcinin sanallaştırmasını kullanır ve en az 6 GB bellek ister.',
        hecho: 'Bu bilgisayar uygun.',
      },
      programa: {
        titulo: 'QEMU’yu yükle',
        explicacion: 'Makineyi çalıştıran özgür programdır. Yalnızca bir kez yüklenir.',
        hecho: 'QEMU yüklü.',
      },
      imagen: {
        titulo: 'Sistemi seç',
        explicacion: 'Resmî siteden bir kez indirilir ve kimsenin değiştirmediği denetlenir.',
      },
      abrir: {
        titulo: 'Aç',
        explicacion:
          'İçeride bir klasörünüzün görünüp görünmeyeceğini ve ağ erişimi olup olmayacağını seçin.',
      },
    },
    sinKvm:
      'Bu sistem, Linux sanallaştırması olan KVM’yi sunmuyor. Çekirdeği güncelleyin veya BIOS/UEFI’de açıp yeniden denetleyin.',
    sinPermiso:
      'Kullanıcınızın henüz sanallaştırma izni yok. Bu komutu terminale yapıştırın, oturumu kapatıp yeniden açın:',
    sinOrden: 'QEMU’yu dağıtımınızın yazılım yöneticisinden yükleyip yeniden denetleyin.',
    noArm: 'Bu bilgisayarın işlemcisi için görüntü yayımlamıyor.',
    verificar: 'Görüntünün resmî olduğu denetleniyor…',
    seguir: 'İndirmeyi sürdür',
    descargada: 'İndirildi',
    borrar: 'Bu görüntü silinsin mi? Alan boşalır ve yeniden indirebilirsiniz.',
    vacia: 'Hiçbir klasörünüz olmadan',
    carpetaAyuda:
      'İçeride salt okunur bir USB bellek olarak görünür: node_modules, vendor ve .git olmadan bir kopya, en çok 450 MB.',
    redAyuda:
      'Ağ açıkken bu bilgisayarın sunduğu her şey içeride http://10.0.2.2 adresinde görünür.',
    abierta: 'Makine başka bir pencerede açık. Silmek için kapatın.',
    mostrar: 'Dosyayı göster',
    otros: 'Diğer sanal makine programları',
    proyecto: 'Tek kullanımlık makinede aç',
    incorporada: 'PHP’ye dahil',
    memoria: (gb: number): string => `Bu bilgisayarda ${gb} GB bellek var; 6 GB gerekiyor.`,
    descargar: (tam: string): string => `İndir (${tam})`,
    sistemas: {
      fedora: 'En güncel yazılımlarla GNOME masaüstü.',
      ubuntu: 'En bilineni, uzun süreli destek sürümü.',
      debian: 'Kararlı ve sade, GNOME masaüstüyle.',
      arch: 'Yalnızca konsol: Linux’u zaten bilenler için.',
    },
    utm: {
      titulo: 'UTM ile kullan',
      pasos: [
        'Görüntüyü buradan indirin ve “Dosyayı göster”e basın.',
        'UTM’de “Yeni sanal makine oluştur”, “Sanallaştır” ve “Linux”u seçin.',
        '“Önyükleme ISO görüntüsü”nde indirilen dosyayı seçin, bellek 4 GB olsun.',
        'Hiçbir şey kaydedilmesin diye “Değişiklikleri kaydetmeden çalıştır” ile açın.',
      ],
    },
  },
  unix: {
    terminalAbierta:
      'Komutun yazılı olduğu bir terminal açıldı. Parolanızı orada yazın ve bitince «{boton}» düğmesine basın.',
    sinPaquete: 'Bu sistemde buradan kurulacak bir paket yok. Resmî sayfasından indirin:',
    noDisponibles: '{sistema} için resmî sürüm yok: {nombres}.',
    pgIncluido:
      'PostgreSQL ile birlikte gelir. Sürümünüzde yoksa Hizmetler › Sürümler bölümünden daha yenisini kurun.',
    hosts:
      'Bir terminal açın, bu komutu yapıştırın ve Enter tuşuna basın. Parolanızı isteyecektir.',
    terminalSistema: 'Sistemin varsayılanı',
    terminalAyuda:
      'Projelerde «Terminal» düğmesinin açtığı terminal; her projenin PHP’si ve değişkenleriyle.',
    cortafuegos:
      'WolfCore Dev güvenlik duvarını değiştirmez. Sizinki bağlantıyı engelliyorsa bu komutu bir terminalde çalıştırın: yalnızca bu bağlantı noktasını açar.',
    cli: 'WolfCore Dev’i terminalden yönetin: wolf status, wolf use php@8.4, wolf share, wolf logs. Yalnızca uygulama açıkken çalışır.',
    fuenteTerm:
      'Terminaller yazı tipini kendiliğinden değiştirmez. Burada VS Code ayarlarında tek bir anahtar değiştirilir. Kendi terminalinizde tercihlerden seçin.',
    descomprimir:
      'ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 ve tar.xz açılır. Linux’ta 7z ve RAR için «bsdtar» gerekir: paket Debian ve Ubuntu’da libarchive-tools, Fedora’da bsdtar, Arch’ta libarchive adını taşır.',
    ruby: 'Ruby kendi klasörüne kurulur, PATH’e dokunmaz. Yerel uzantılı gem’ler sisteminizin derleme araçlarını gerektirir.',
    podmanSin:
      'Podman konteynerleri hafif bir sanal makinede çalıştırır. Bu bilgisayarda henüz yok; bu yüzden Podman yanıt vermiyor.',
    podmanCrear:
      'Podman makinesinin resmî imajı indirilir (yaklaşık 1 GB) ve yalnızca bir kez oluşturulur.',
    gestor: 'Sisteminizin paket yöneticisiyle kurulur. Önce tam komutu görürsünüz.',
    hermes:
      'Hermes Agent’ın masaüstü uygulaması yok ve kurucusu özeti yayımlanmamış bir betik: WolfCore Dev onu çalıştırmaz. Resmî kılavuzunu izleyin.',
    posh: 'Oh My Posh, Bash ve Zsh’de renkli ve Git bilgili bir istem gösterir. WolfCore Dev onu özeti doğrulanmış olarak indirir ve başlangıç dosyanıza yalnızca işaretli bir blok yazar; önizleme ve kopya vardır.',
    poshPerfil: 'Kabuğunuzun başlangıç dosyası',
    poshFuente:
      'Elle yapmak isterseniz bu komutu bir terminalde çalıştırın veya nerdfonts.com’dan bir yazı tipi indirin. Sonra terminalinizin tercihlerinden seçin.',
    poshLista: 'Bash ve Zsh için Nerd Font yazı tipi ve Oh My Posh teması.',
  },
  codigos: {
    'desechable.no_cumple':
      'Makine açılmadan önce eksik bir adım var. Araçlar › Tek kullanımlık makine bölümünde yeniden denetleyin.',
    'desechable.ocupada': 'Bu makine açık veya indiriliyor. Kapatın ya da bitmesini bekleyin.',
    'desechable.sin_espacio': 'Görüntü için yer yok: {necesarios} GB gerekiyor, {libres} GB kaldı.',
    'desechable.carpeta_grande':
      'Klasör, makinenin kabul ettiği en fazla {maximo} MB sınırını aşıyor. Daha küçük birini seçin.',
    'desechable.no_abrio': 'Makine açılamadı. {detalle}',
    'extensiones.no_valido':
      'Bu klasör kullanılabilir bir eklenti değil: beceri, kanca veya MCP sunucusu içermiyor.',
    'extensiones.con_enlaces':
      'Eklentide klasörünün dışını gösterebilecek bir bağlantı ({ruta}) var. Açılmadı.',
    'extensiones.muy_grande': 'Eklenti çok büyük (en fazla {archivos} dosya ve {megas} MB).',
    'extensiones.sin_confirmar': 'Devam etmeden önce onaylayın.',
    'extensiones.cambio': 'İçerik değişti. Onaylamadan önce yeniden inceleyin.',
    'extensiones.bloqueado': '“{nombre}” kancası soruyu durdurdu. {detalle}',
    'git.unir_fallo': 'Birleştirilemedi. Proje olduğu gibi kaldı. {detalle}',
    'git.sin_identidad':
      'Önce commit’leri kimin imzaladığını belirtin: Depoyu gör › Değişiklikler bölümünde ad ve e-posta yazın.',
    'git.rama_invalida': 'Bu dal adı geçerli değil: harf, rakam, tire veya / kullanın.',
    'git.rama_existe': 'Bu adda bir dal zaten var.',
    'git.rama_fallo': 'Dal değiştirilemedi. {detalle}',
    'pruebas.base_real': 'Testler gerçek veritabanını kullanıp boşaltabilirdi: çalıştırılmadı.',
    'copias.nube_sin_programa':
      'Buluta yükleyen program rclone eksik. Yedekler › Ayarla › Kendi hesabınızla bulut bölümünden indirin.',
    'copias.nube_sin_cuenta': 'Önce Yedekler › Ayarla bölümünde bulut hesabınızı bağlayın.',
    'copias.nube_sesion':
      'Bulut oturumu reddetti (süresi doldu, izin kaldırıldı veya parola yanlış). Hesabı yeniden bağlayın.',
    'copias.nube_sin_espacio':
      'Bulutunuzda yedek için yer yok. Yer açın veya daha az yedek saklayın.',
    'copias.nube_red': 'Buluta bağlanılamadı. İnternet bağlantısını kontrol edip yeniden deneyin.',
    'copias.nube_fallo': 'Bulut bir hata döndürdü. Birkaç dakika sonra yeniden deneyin.',
    'copias.nube_sin_respuesta':
      'Tarayıcıda oturum açma 5 dakika içinde tamamlanmadı. Yeniden Bağlan’a basın ve açılan sayfada izni kabul edin.',
    'ia.bloqueada':
      'Sağlayıcı, içerik filtreleriyle yanıtı engelledi. İsteği farklı yazın veya başka bir model kullanın.',
    'escritorio.sin_cliente':
      "Bu bilgisayarda Uzak Masaüstü programı yok. Linux'ta FreeRDP veya Remmina'yı, Mac'te App Store'dan “Windows App”i kurun. Ardından yeniden Bağlan'a basın.",
    'escritorio.no_abrio':
      'Uzak Masaüstü hemen kapandı: kullanıcı adını ve parolayı, ayrıca bu kullanıcının Uzak Masaüstü ile girebildiğini denetleyin.',
    'sftp.nombre_invalido':
      'Bu ad sunucuda geçerli değil: eğik çizgi kullanmayın ve boş bırakmayın.',
    'sftp.cancelado': 'Aktarım iptal edildi.',
    'sftp.no_existe': 'Bu artık sunucuda yok: klasörü yeniden okuyun.',
    'sftp.sin_permiso':
      'Kullanıcınızın sunucuda buna izni yok. Kişisel klasörünüzde deneyin veya başka bir kullanıcıyla girin.',
    'sftp.disco_lleno': 'Diskte yer kalmadı: yer açıp yeniden deneyin.',
    'sftp.fallo': 'Sunucu işlemi tamamlayamadı. Klasörü yeniden okuyup tekrar deneyin.',
    'sftp.solo_archivos':
      'Yalnızca tek tek dosyalar aktarılabilir. Tümünü aktarmak için klasörü sıkıştırın.',
    'sftp.ya_existe': 'Sunucuda “{nombre}” adında bir şey zaten var: başka bir ad seçin.',
    'sftp.no_reemplazable': '“{nombre}” sunucuda bir klasör ve bir dosyayla değiştirilemez.',
    'sftp.carpeta_no_vacia': 'Klasör boş değil: önce içindekileri silin.',
    'sftp.no_disponible':
      'Bu sunucu dosyalarını SSH üzerinden göstermiyor (SFTP kapalı). Terminal çalışmaya devam eder.',
    'sftp.ocupado': 'Zaten süren bir aktarım var: bitmesini bekleyin veya iptal edin.',
    'proyectos.destino_no_elegido':
      'Proje klasörünüze veya “Klasör seç” ile seçtiğiniz bir klasöre klonlayın.',
    'copias.nube_cancelada': 'Oturum açma iptal edildi.',
    'copias.nube_carpeta':
      'Bulut klasörünün adı geçersiz: harf, rakam, boşluk, nokta, kısa çizgi veya parantez kullanın.',
    'cast.no_existe': 'Bu kayıt artık klasörde değil.',
    'cast.no_guardada':
      'Kayıt saklanamadı. Boş alanı ve veri klasörünün izinlerini denetleyip “Yeniden dene” düğmesine basın.',
    'telegram.cambio_no_guardado':
      'Değişiklik diske kaydedilemedi: her şey olduğu gibi kaldı. Veri klasörünün alanını ve izinlerini denetleyip yeniden deneyin.',
    'telegram.espera_sin_aviso':
      '24 saatlik bekleme için uyarılacak biri gerekir: önce bir Telegram veya WhatsApp sohbeti bağlayın ya da kurtarma kodunu veya e-posta kodunu kullanın.',
  },
};
