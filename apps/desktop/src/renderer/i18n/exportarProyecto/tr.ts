import type { TextosExportarProyecto } from './es';

export const exportarProyectoTr: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido':
      '.wolfcore dosyasını nereye kaydedeceğinizi iletişim kutusundan seçin.',
    'portable.sin_carpeta': 'Proje klasörü artık mevcut değil.',
    'portable.clave_requerida':
      'Bir parola gerekli: .env ve şifreli veritabanı yalnızca bu parolayla taşınabilir veya açılabilir.',
    'portable.clave_incorrecta':
      'Parola bu dosyaya ait değil. Bu bilgisayarda hiçbir şey değiştirilmedi.',
    'portable.no_existe': 'Dosya artık seçildiği yerde değil.',
    'portable.danado':
      'Dosya geçerli bir WolfCore Dev projesi değil veya hasarlı. Hiçbir şey değiştirilmedi.',
    'portable.version_no_soportada':
      'Dosya WolfCore Dev’in daha yeni bir sürümüyle oluşturulmuş (biçim {version}). İçe aktarmak için uygulamayı güncelleyin.',
    'portable.demasiado_grande': 'Proje izin verilen en büyük boyutu aşıyor ({maximo}).',
    'portable.demasiados_archivos': 'Projede çok fazla dosya var (en fazla {maximo}).',
    'portable.sin_confirmar': 'İçe aktarmanın onaylanması gerekiyor.',
    'portable.dominio_ocupado':
      '{dominio} alan adı başka bir proje tarafından kullanılıyor: başka birini seçin.',
    'portable.origen_invalido': 'Bu dosya, dosyaların bu şekilde alınmasına izin vermiyor.',
    'portable.carpeta_invalida':
      'Bu klasör uygun değil: sistem klasörü olmayan başka bir klasör ve eğik çizgi içermeyen, sonunda nokta bulunmayan bir ad seçin.',
    'portable.carpeta_en_uso': 'Bu klasör zaten başka bir projeye ait.',
    'portable.carpeta_no_vacia':
      'Hedef klasör zaten var ve boş değil: başka bir ad veya başka bir klasör seçin.',
    'portable.sin_puerto': 'Proje bir bağlantı noktasına ihtiyaç duyuyor, ancak dosyada yok.',
    'portable.base_invalida': 'Veritabanı adı geçerli değil.',
    'portable.base_existe':
      '{nombre} adında bir veritabanı zaten var: üzerine yazmamak için başka bir ad girin.',
    'portable.en_curso': 'Devam eden bir proje dışa veya içe aktarma işlemi zaten var.',
  },
  ui: {
    menu: 'Projeyi dışa aktar…',
    exportar: {
      titulo: (nombre: string) => `“${nombre}” dışa aktarılıyor`,
      intro:
        'Bu projeyi başka bir bilgisayarda WolfCore Dev ile açmak için tek bir .wolfcore dosyası kaydedilir.',
      siempre: 'Her zaman eklenenler',
      siempreTexto:
        'Ad, alan adı ve uzantı; tür ve framework; PHP ve Node sürümü ile PHP eklentileri; web sunucusu, herkese açık klasör ve site seçenekleri (HTTPS, alt alan adları, Xdebug, özel php.ini); veritabanı motoru ve sürümü.',
      nunca: 'WolfCore Dev anahtarları, belirteçleri ve hizmetlerinin parolaları asla eklenmez.',
      opcional: 'Başka nelerin ekleneceğini seçin',
      base: 'Veritabanı dökümü',
      baseDetalle: (nombre: string, tamano: string) => `${nombre} veritabanı (${tamano}).`,
      baseApagada:
        'Veritabanı, çalışan bir WolfCore Dev sunucusunda değil: eklemek için sunucuyu başlatın.',
      sinBase: 'Bu projenin ilişkili bir veritabanı yok.',
      archivos: 'Proje dosyaları',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `${total} dosya (${tamano}). ${fuera} öğe dışarıda kalır: vendor, node_modules, önbellekler, günlükler ve gizli bilgi içeren dosyalar.`,
      gitConRepositorio: 'Uzak bir Git deposu yok: .git klasörü dosyalarla birlikte taşınır.',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `.git klasörü taşınmaz: uzak depo adresi (${remoto}) ve dal (${rama}) kaydedilir.`,
      env: '.env dosyası, parolayla şifrelenmiş',
      envAviso:
        '.env parolalar ve anahtarlar içerebilir. Yalnızca burada yazacağınız parolayla şifrelenerek taşınır; dosyayı alan kişinin bu parolaya ihtiyacı olacaktır.',
      envSinMarcar: {
        archivo: 'İşaretlenmezse .env.example şablonu dışa aktarılır.',
        claves: 'İşaretlenmezse yalnızca değişken adları, değerleri olmadan dışa aktarılır.',
        ninguno: 'Bu projede .env yok.',
      },
      clave: 'Parola',
      claveOpcional: 'Parola (isteğe bağlı)',
      claveRepetir: 'Parolayı tekrar yazın',
      claveAyuda:
        'En az 10 karakter. Hiçbir yere kaydedilmez: unutursanız şifrelenen veriler kurtarılamaz.',
      claveBase: 'Parola varsa veritabanı dökümü de şifrelenerek taşınır.',
      claveCorta: 'Parola en az 10 karakter olmalıdır.',
      claveDistinta: 'İki parola birbiriyle eşleşmiyor.',
      vista: 'Önizleme',
      calculando: 'Hesaplanıyor…',
      tamano: (tamano: string) => `Yaklaşık boyut: sıkıştırılmadan ${tamano}.`,
      entra: {
        datos: 'Projenin verileri ve yapılandırması',
        base: 'Veritabanı dökümü',
        baseCifrada: 'Veritabanı dökümü (şifreli)',
        archivos: (total: number) => `${total} proje dosyası`,
        repositorio: '.git klasörü',
        envCifrado: 'Şifreli .env',
        envEjemplo: 'Gizli bilgi içermeyen .env şablonu',
      },
      exportarBoton: 'Dışa aktar…',
      exportando: 'Dışa aktarılıyor…',
      fases: {
        archivos: 'Dosyalar toplanıyor…',
        base: 'Veritabanı dökülüyor…',
        empaquetar: 'Dosya oluşturuluyor…',
      },
      hecho: (archivo: string, tamano: string) =>
        `Proje ${archivo} dosyasına aktarıldı (${tamano}).`,
      avisos: {
        base_no_incluida: 'Veritabanı eklenmedi: erişilebilir değildi.',
        base_fallo: 'Veritabanı dökülemedi; dosya onsuz oluşturuldu.',
        env_no_incluido: '.env eklenmedi: projede yok.',
      },
    },
    importar: {
      boton: 'WolfCore projesini içe aktar…',
      titulo: 'WolfCore projesini içe aktar',
      soltar: 'İçe aktarmak için .wolfcore dosyasını buraya bırakın',
      pasos: {
        archivo: 'Dosya',
        archivos: 'Dosyalar',
        dominio: 'Alan adı',
        requisitos: 'Gereksinimler',
        opciones: 'Seçenekler',
        resumen: 'Özet',
      },
      archivo: {
        texto:
          'Başka bir bilgisayarda dışa aktarılmış .wolfcore dosyasını seçin. Herhangi bir değişiklik yapılmadan önce dosya baştan sona denetlenir ve içindekilerin hiçbiri çalıştırılmaz.',
        elegir: 'Dosya seç…',
        cambiar: 'Başka bir dosya seç',
        ninguno: 'Dosya seçilmedi.',
        leyendo: 'Dosya okunuyor ve denetleniyor…',
        origen: (fecha: string, version: string) =>
          `${fecha} tarihinde WolfCore Dev ${version} ile dışa aktarıldı.`,
        ignoradas: (n: number) => `Dosyadaki, bir projeye ait olmayan ${n} öğe yok sayılacak.`,
        trae: 'İçeriği',
        proyecto: (nombre: string, tipo: string) => `${nombre} projesi (${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `${nombre} veritabanı (${motor})`,
        baseSinVolcado: 'döküm yok',
        baseCifrada: 'şifreli döküm',
        baseEnClaro: 'dökümlü',
        archivos: (total: number, tamano: string) => `${total} dosya (${tamano})`,
        sinArchivos: 'Proje dosyalarını içermiyor.',
        remoto: (remoto: string) => `Uzak Git deposu: ${remoto}`,
        env: {
          cifrado: 'Parolayla şifrelenmiş .env',
          ejemplo: 'Gizli bilgi içermeyen .env şablonu',
          ninguno: '.env yok',
        },
      },
      archivos: {
        titulo: 'Proje dosyaları nereden alınsın?',
        origenes: {
          paquete: 'Dosyadan çıkarılsın',
          clonar: 'Kayıtlı uzak Git deposundan klonlansın',
          carpeta: 'Bu bilgisayarda zaten bir klasörde var',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto} (${rama} dalı)`,
        carpetaPadre: 'Projenin oluşturulacağı klasör',
        carpetaExistente: 'Proje klasörü',
        elegirCarpeta: 'Klasör seç…',
        sinCarpeta: 'Klasör seçilmedi.',
        nombre: 'Yeni klasörün adı',
        nombreInvalido:
          'Eğik çizgi, iki nokta üst üste ve sonunda nokta içermeyen bir klasör adı yazın.',
        destino: (ruta: string) => `${ruta} oluşturulacak.`,
        noSeToca: 'O klasörde zaten bulunan hiçbir dosya silinmez veya üzerine yazılmaz.',
      },
      dominio: {
        titulo: 'Bu bilgisayardaki alan adı',
        nombre: 'Ad',
        ocupado: (original: string) =>
          `${original} bu bilgisayardaki başka bir proje tarafından kullanılıyor: başka bir ad öneriliyor.`,
        resultado: (dominio: string) => `Proje ${dominio} adresinde açılacak.`,
        invalido: 'Harf, rakam veya tire içeren bir ad yazın.',
        faltaConfirmar: 'Bu uzantıyı onaylamak için kutuyu işaretleyin.',
      },
      requisitos: {
        texto:
          'Projenin bu bilgisayarda ihtiyaç duyduğu şeyler aşağıda. Eksikleri şimdi kurabilir veya devam edip daha sonra Hizmetler bölümünden kurabilirsiniz.',
        seguirSin:
          'Kurulması gereken bir şey var: proje oluşturulur, ancak kurulum yapılana kadar açılmaz.',
      },
      opciones: {
        titulo: 'İçe aktarırken ne yapılsın',
        base: 'Veritabanı geri yüklensin',
        baseNombre: 'Bu bilgisayardaki veritabanının adı',
        baseNoSePisa: 'Var olan bir veritabanının üzerine asla yazılmaz.',
        baseNombreInvalido: 'Yalnızca harf, rakam, tire ve alt çizgi kullanın (en fazla 64).',
        env: 'Dosyadaki .env kullanılsın',
        envAjuste:
          '.env bu bilgisayara göre ayarlanır (site adresi ile veritabanı sunucusu ve bağlantı noktası); zaten varsa önce bir kopyası alınır.',
        envEjemplo:
          'Dosyadaki .env kullanılmazsa şablon kullanılır ve değerlerini sizin doldurmanız gerekir.',
        clave: 'Dosyanın parolası',
        claveAyuda: 'Dışa aktarırken yazılan parola. .env ve şifreli veritabanı için gereklidir.',
        composer: 'composer install çalıştırılsın',
        npm: 'npm install çalıştırılsın',
        sinScripts:
          'Güvenlik nedeniyle bağımlılıklar, projenin betikleri çalıştırılmadan kurulur. Koda güveniyorsanız önce inceleyin ve betikleri kendiniz çalıştırın.',
        confirmar: 'Projenin, dosyanın içerdikleriyle bu bilgisayarda oluşturulacağını anlıyorum.',
        importarBoton: 'Projeyi içe aktar',
        faltaClave: 'Dosyanın parolasını yazın veya .env ile veritabanının işaretini kaldırın.',
        faltaConfirmar: 'Onay kutusunu işaretleyin.',
      },
      progreso: {
        titulo: 'Proje içe aktarılıyor…',
        noCierre: 'İşlem bitene kadar WolfCore Dev’i kapatmayın.',
        fases: {
          validar: 'Dosya denetleniyor…',
          archivos: 'Dosyalar hazırlanıyor…',
          env: '.env hazırlanıyor…',
          sitio: 'Site oluşturuluyor…',
          base: 'Veritabanı geri yükleniyor…',
          dependencias: 'Bağımlılıklar kuruluyor…',
        },
      },
      resumen: {
        listo: (dominio: string) => `Proje ${dominio} adresine aktarıldı.`,
        parcial: 'İçe aktarma tamamlandı, ancak gözden geçirilecek noktalar var.',
        sinSitio: 'Dosyalar kendi klasörlerine yerleşti, ancak site oluşturulamadı.',
        carpeta: (ruta: string) => `Klasör: ${ruta}`,
        copiaEnv: (ruta: string) => `Önceki .env’in kopyası: ${ruta}`,
        hecho: 'Hazır olanlar',
        falta: 'Yapılması gerekenler',
        nadaPendiente: 'Bekleyen bir şey kalmadı.',
        pasos: {
          archivos: 'Proje dosyaları',
          env: '.env dosyası',
          sitio: 'Site ve alan adı',
          base: 'Veritabanı',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: 'Tamam', omitido: 'Yapılmadı', fallo: 'Başarısız' },
        motivos: {
          no_pedido: 'istenmedi',
          no_viene: 'dosyada yok',
          sin_servidor: 'bu motorun kurulu bir sunucusu yok',
          base_existe: 'bu adda bir veritabanı zaten vardı ve dokunulmadı',
          sin_sitio: 'site oluşturulmadı',
          sin_env: 'projede .env yok',
          ya_habia_env: 'klasörde zaten bir .env vardı ve korundu',
          sin_composer_json: 'composer.json yok',
          sin_package_json: 'package.json yok',
          error: 'bir hata oluştu',
        },
        pendientes: {
          confiar:
            'Proje başka bir bilgisayardan geldi ve güvenilir olarak işaretlenmedi: kodunu inceleyin ve komutlarını ile süreçlerini kullanmak için güvenilir olarak işaretleyin.',
          subdominios: 'Alt alan adları oluşturulmadı: bunları Projeyi düzenle bölümünden ekleyin.',
          extensiones_php: (lista: string) =>
            `Projenin kullandığı şu PHP eklentilerini etkinleştirin: ${lista}.`,
          php_ini:
            'Dosyadaki bazı php.ini ayarları güvenlik nedeniyle uygulanmadı: bunları Projeyi düzenle bölümünden gözden geçirin.',
          xdebug: 'Xdebug kapalı olarak geldi: gerekirse Projeyi düzenle bölümünden etkinleştirin.',
          apache: 'Proje, kurulu olmayan Apache’yi kullanıyordu: Nginx ile oluşturuldu.',
          env_revisar: '.env değerlerini doldurun: dosya şablondan oluşturuldu.',
          wp_config: 'wp-config.php içindeki veritabanı bilgilerini gözden geçirin.',
          dependencias: 'Projenin bağımlılıklarını kurun (Composer veya npm).',
          sin_scripts:
            'Bağımlılıklar betikler çalıştırılmadan kuruldu: projeye güveniyorsanız betikleri kendiniz çalıştırın.',
          usuario_bd:
            'Veritabanının kendi kullanıcısı oluşturulamadı: .env önceki kullanıcıyı koruyor.',
          repositorio_sin_remoto:
            'Git deposu uzak depo ve kancalar olmadan geldi: gerekirse uzak depoyu yapılandırın.',
        },
        abrir: 'Siteyi aç',
      },
      siguiente: 'İleri',
      atras: 'Geri',
    },
  },
};
