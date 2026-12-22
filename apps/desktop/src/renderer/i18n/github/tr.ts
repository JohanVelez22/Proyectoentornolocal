/** Textos del repositorio y de GitHub (P5) en turco; misma forma que es.ts. */
export const githubTr = {
  codigos: {
    'git.destino_invalido':
      'Uzak depo kontrolden sonra değişti: değişiklikleri çekmeden önce lütfen yeniden kontrol edin.',
    'git.sin_seguir_pisados':
      'Güncellemenin üzerine yazacağı izlenmeyen dosyalar var: değişiklikleri çekmeden önce bunları taşıyın veya silin. Hiçbir şey değiştirilmedi.',
    'git.subir_fallo': 'Gönderilemedi: {detalle}',
    'agente.ruta': 'Bu yol proje içinde geçerli değil: {ruta}',
    'agente.secreto': '“{ruta}” anahtar içeriyor: YZ onu okumaz ve değiştirmez.',
    'agente.grande': '“{ruta}” YZ ile düzenlemek için çok büyük.',
    'agente.binario': '“{ruta}” UTF-8 metin dosyası değil, olduğu gibi bırakılır.',
    'agente.no_existe': '“{ruta}” projede bulunamadı.',
    'agente.no_se_pudo_escribir':
      '“{ruta}” yazılamadı. Başka bir programda açık olmadığını ve izniniz olduğunu kontrol edin.',
    'agente.sesion_no_existe': 'Bu konuşma artık yok. Yenisini başlatın.',
    'agente.cambio_fuera':
      '“{ruta}” başka yerde değişti, üzerine yazılmadı. Değişikliği yeniden isteyin.',
    'agente.peticion_vacia': 'Neyi değiştirmek istediğinizi yazın.',
    'agente.ocupado': 'Bu projede zaten bir değişiklik sürüyor. Bitmesini bekleyin veya durdurun.',
    'agente.proyecto_grande':
      'Proje kopyalamak için çok büyük. Abonelik yerine bir YZ modeli kullanın.',
    'agente.asistente_cuota':
      '{agente}, abonelik kullanımınızın bittiğini söylüyor. Yenilenmesini bekleyin veya başkasını seçin.',
    'agente.asistente_sesion':
      '{agente} oturum açmanızı istiyor. YZ › Ajanlar bölümünde bir kez açıp oturum açın ve dönün.',
    'agente.asistente_fallo':
      '{agente} bitiremedi. YZ › Ajanlar bölümünde düzgün açıldığını kontrol edip yeniden deneyin.',
    'git.ruta_sin_cambios': 'Bu dosyada artık değişiklik yok: listeyi yenileyin.',
    'git.deshacer_sin_confirmar': 'Değişiklikleri geri almadan önce onaylayın.',
    'git.deshacer_sin_commits': 'Henüz dönülecek bir commit yok: önce bir commit kaydedin.',
    'git.deshacer_fallo': 'Değişiklikler geri alınamadı: {detalle}',
    'git.nada_que_recuperar': 'Kurtarılacak geri alınmış bir şey yok.',
    'git.recuperar_fallo': 'Geri alınan kurtarılamadı (kopya hâlâ saklanıyor): {detalle}',
    'github.repo_invalido': 'Depoyu sahip/ad biçiminde yazın veya github.com adresini yapıştırın.',
    'github.limite': 'GitHub biraz beklemenizi istiyor. Birkaç dakika sonra yeniden deneyin.',
    'github.repo_no_encontrado':
      'GitHub bu depoyu bulamıyor: adını veya hesabınızın görüp göremediğini kontrol edin.',
    'github.sin_permiso': 'GitHub bu depoda hesabınızın bunu yapmasına izin vermiyor.',
    'github.sin_respuesta':
      'GitHub yanıt vermedi. İnternet bağlantınızı kontrol edip yeniden deneyin.',
    'github.demasiados_repos':
      'Zaten en fazla sayı olan {maximo} depoyu takip ediyorsunuz: önce birini bırakın.',
    'github.respuesta_invalida': 'Yayımlamadan önce yanıtı yazın (en fazla 20.000 karakter).',
    'github.confirmar_respuesta': "Yanıtı GitHub'da yayımlamak istediğinizi onaylayın.",
    'github.gh_no_instalado': 'GitHub CLI (gh) kurulu değil: önce kurun.',
    'github.sesion_en_curso': 'Zaten devam eden bir GitHub girişi var.',
    'github.sesion_fallo': 'GitHub girişi tamamlanamadı. Lütfen yeniden deneyin.',
    'github.sesion_caducada': 'Kodun süresi, yetkilendirilmeden önce doldu. Yeni bir kod isteyin.',
    'github.sin_sesion': 'Önce GitHub’da oturum açın.',
    'github.cerrar_sesion_fallo': 'GitHub oturumu kapatılamadı.',
    'github.url_no_permitida': 'Yalnızca https://github.com adresleri açılır.',
    'github.hilo_invalido': 'GitHub bildirimi geçerli değil.',
    'github.marcar_fallo': 'GitHub’da okundu olarak işaretlenemedi.',
    'github.nombre_invalido': 'Depo adı yalnızca harf, rakam, “.”, “-” ve “_” içerebilir.',
    'github.ya_tiene_remoto': 'Projenin zaten bir uzak deposu var: yayımlamanız gerekmez.',
    'github.dentro_de_otro_repo':
      'Klasör başka bir git deposunun içinde: ana klasörden yayımlayın.',
    'github.remoto_no_vacio':
      '{nombre} deposu zaten var ve boş değil: hiçbir şey yüklenmedi. Başka bir ad seçin.',
    'github.publicar_bloqueado':
      '{cantidad} hassas dosya veya veri bulundu: hiçbir şey yüklenmedi.',
    'github.demasiados_archivos':
      '{maximo} dosyadan fazlası var: .gitignore dosyasını kontrol edin (node_modules veya vendor eksik olabilir mi?).',
    'github.sin_archivos': 'Yüklemek için en az bir dosya seçin.',
    'github.archivo_no_permitido':
      'Seçilen dosyalardan biri artık yüklenemiyor: yeniden kontrol edin.',
    'github.sin_identidad':
      'Git, commit’leri kimin imzaladığını bilmiyor: git’te adınızı ve e-postanızı ayarlayın (user.name ve user.email).',
    'github.confirmar_publico':
      'Kodu herkese açık yayımlamadan önce, herkesin görebileceğini onaylayın.',
    'github.publicar_fallo':
      'GitHub’da yayımlanamadı. Bağlantınızı kontrol edip yeniden deneyin; hiçbir şey zorlanmadı.',
    'github.publicar_en_curso': 'Zaten devam eden bir yayımlama var.',
  },
  tipoAviso: 'GitHub etkinliği (PR, yorumlar, issue’lar ve incelemeler)',
  ui: {
    conexion: {
      iniciarSesion: 'GitHub’da oturum aç',
      cerrarSesion: 'Oturumu kapat',
      conectadoComo: (usuario: string) => `@${usuario} olarak oturum açıldı`,
      preparando: 'Giriş hazırlanıyor…',
      codigoTitulo: 'Bu kodu GitHub’da girin',
      copiarYAbrir: 'Kodu kopyala ve GitHub’ı aç',
      codigoCopiado: 'Kod kopyalandı. GitHub sayfasına yapıştırın.',
      codigoAyuda:
        'github.com/login/device açılacak. Dilediğiniz yöntemle (parola, Google, geçiş anahtarı veya iki adımlı doğrulama) oturum açın ve kodu yapıştırın. Bu pencere kendiliğinden güncellenecek.',
      vence: (hora: string) => `Kodun süresi ${hora} saatinde dolacak.`,
      esperando: 'GitHub’da yetkilendirmeniz bekleniyor…',
      permisos: (lista: string) =>
        `GitHub CLI’ın istediği izinler: ${lista}. Token sistemin kimlik bilgisi deposunda kalır; WolfCore Dev onu hiçbir zaman görmez.`,
      cancelado: 'Giriş iptal edildi.',
      conectado: (usuario: string) => `Tamam: @${usuario} olarak oturum açıldı.`,
      cerrarTitulo: 'GitHub oturumu kapatılsın mı?',
      cerrarTexto:
        'GitHub CLI bu bilgisayardaki oturumunuzu unutacak. İstediğiniz zaman yeniden oturum açabilirsiniz.',
      sesionCerrada: 'GitHub oturumu kapatıldı.',
      alternativaToken:
        'GitHub CLI kullanmak istemezseniz bir token kaydedebilirsiniz (şifrelenmiş olarak saklanır).',
    },
    repositorio: {
      boton: 'Depoyu görüntüle',
      titulo: (nombre: string) => `${nombre} deposu`,
      pestanaGrafo: 'Dallar ve geçmiş',
      pestanaCambios: 'Değişiklikler',
      actualizar: 'Yenile',
      cargando: 'Depo okunuyor…',
      sinCommits: 'Bu depoda henüz commit yok.',
      truncado: (n: number) => `Son ${n} commit gösteriliyor.`,
      diagrama: 'Dal diyagramı',
      leyenda: {
        head: 'HEAD (bulunduğunuz yer)',
        local: 'Yerel dal',
        remota: 'Uzak dal',
        etiqueta: 'Etiket',
        fusion: 'Birleştirme',
      },
      ramasTitulo: 'Yerel dallar',
      sigueA: (upstream: string) => `${upstream} dalını izliyor`,
      sinUpstream: 'uzak dal yok',
      porSubir: (n: number) => `${n} commit gönderilecek`,
      porTraer: (n: number) => `${n} commit çekilecek`,
      desaparecida: 'uzak dal artık yok',
      actual: 'geçerli',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'Değişiklik yok: her şey kaydedildi.',
      zonas: {
        conflicto: 'Çakışmada',
        preparado: 'Commit için hazırlananlar',
        sinPreparar: 'Hazırlanmayanlar',
        sinSeguir: 'İzlenmeyenler (yeni)',
      },
      estados: {
        A: 'eklendi',
        M: 'değiştirildi',
        D: 'silindi',
        R: 'yeniden adlandırıldı',
        C: 'kopyalandı',
        T: 'tür değişti',
        '?': 'yeni',
        U: 'çakışmada',
      },
      cambiosTruncados: (n: number) => `İlk ${n} dosya gösteriliyor.`,
      elegirArchivo: 'Değişikliklerini görmek için bir dosya seçin.',
      binario: 'İkili dosya: gösterilemez.',
      sensible: 'Kimlik bilgisi içeren dosya: güvenlik nedeniyle içeriği gösterilmez.',
      diffTruncado: 'Değişiklik çok uzun: yalnızca başı gösteriliyor.',
      renombradoDesde: (origen: string) => `önceki ad: ${origen}`,
    },
    actualizar: {
      titulo: 'Depodan güncelle',
      comprobando: 'Uzak depo kontrol ediliyor…',
      alDia: (upstream: string) => `Zaten güncel: ${upstream} içinde yeni değişiklik yok.`,
      avance: (n: number, upstream: string) =>
        `${upstream} içinde ${n} yeni commit var. Dosyalarınıza dokunulmadan hızlı ileri sarma (fast-forward) ile çekilecekler.`,
      yMas: (n: number) => `ve ${n} tane daha`,
      divergida: (adelante: number, atras: number) =>
        `Dalınız ile uzak dalın commit’leri farklı (sizin ${adelante}, uzaktaki ${atras}). Birleştirmeden ilerlenemez: bunu git ile çözün. Hiçbir şey değiştirilmedi.`,
      cambiosLocales: (n: number) =>
        `${n} dosyada kaydedilmemiş değişiklik var. Değişiklikleri çekmeden önce bunları kaydedin (commit) veya silin. Hiçbir şey değiştirilmedi.`,
      sinUpstream: 'Bu dal hiçbir uzak dalı izlemiyor: değişikliklerin çekileceği bir yer yok.',
      sinRama: 'Depo bağımsız bir commit üzerinde (dal yok): çekilecek bir şey yok.',
      traer: (n: number) => `${n} commit çek`,
      nota: 'Hiçbir şey zorlanmaz: yalnızca çakışma yoksa ilerlenir.',
    },
    publicar: {
      sugerencia: 'Bu proje henüz GitHub’da değil.',
      boton: 'GitHub’da yayımla',
      titulo: 'GitHub’da yayımla',
      intro:
        'Bu projeyle GitHub’da bir depo oluşturun. Herhangi bir şey yüklenmeden önce parola, anahtar veya başka hassas veri olup olmadığı kontrol edilir.',
      conectarPrimero: 'Yayımlamak için önce GitHub hesabınızı bağlayın.',
      nombre: 'Depo adı',
      nombreAyuda: 'Harfler, rakamlar, “.”, “-” ve “_”.',
      visibilidad: 'Görünürlük',
      privado: 'Özel (önerilir)',
      privadoAyuda: 'Yalnızca siz ve davet ettiğiniz kişiler görebilir.',
      publico: 'Herkese açık',
      publicoAyuda: 'İnternetteki herkes kodu görebilir.',
      publicoTitulo: 'Kod herkese açık yayımlansın mı?',
      publicoTexto:
        'İnternetteki herkes yüklediğiniz tüm kodu görebilir, indirebilir ve kopyalayabilir. Özel veri olmadığından emin olun. Herkese açık olmasını gerçekten istiyor musunuz?',
      publicoSi: 'Evet, herkese açık yap',
      publicoNo: 'Özel kalsın',
      revisando: 'Proje kontrol ediliyor…',
      revisar: 'Yeniden kontrol et',
      archivosTitulo: 'Yüklenecek dosyalar',
      elegidos: (n: number, total: number) => `${total} dosyadan ${n} tanesi seçildi`,
      elegirTodo: 'Tümünü seç',
      quitarTodo: 'Seçimi temizle',
      conHistorial:
        'Projenin zaten bir geçmişi var: commit’leri olduğu gibi yüklenecek. Bir dosyayı geçmişten kaldırmak için, yayımlamadan önce bunu git ile yapın.',
      hallazgosTitulo: 'Hassas veri bulundu: yayımlanamaz',
      hallazgosTexto:
        'Bu dosyaların işaretini kaldırın (veya projeden silin) ve yeniden kontrol edin:',
      hallazgosHistorial:
        'Bu dosyalar git geçmişinde vardı: artık olmasalar bile yüklenirdi. Yayımlamadan önce geçmişi temizleyin.',
      omitidosTitulo: 'Güvenlik için işaretlenmeden bırakıldı',
      omitidosTexto:
        'Bu dosyalar hassas veri içeriyor gibi görünüyor ve yüklenmeyecek. İşaretlemeden önce içeriklerini kontrol edin.',
      motivos: {
        archivo_sensible: 'kimlik bilgisi veya anahtar içeren dosya',
        clave_privada: 'özel anahtar',
        token: 'olası token veya anahtar',
        volcado_sql: 'veritabanı dökümü',
        respaldo: 'yedek',
        historial: 'git geçmişinde vardı',
      },
      detectores: {
        privada: 'özel anahtar',
        github: 'GitHub token’ı',
        aws: 'AWS anahtarı',
        slack: 'Slack token’ı',
        stripe: 'Stripe anahtarı',
        anthropic: 'Anthropic anahtarı',
        openai: 'OpenAI anahtarı',
        google: 'Google anahtarı',
        gitlab: 'GitLab token’ı',
        npm: 'npm token’ı',
        huggingface: 'Hugging Face token’ı',
        telegram: 'Telegram token’ı',
        asignacion: 'gizli değer',
        url: 'adres içinde kullanıcı adı ve parola',
      } as Record<string, string>,
      linea: (n: number) => `satır ${n}`,
      gitignoreTitulo: 'Önerilen .gitignore',
      gitignoreAyuda:
        'Projede .gitignore yok. Bu, önerilen dosyadır ve düzenleyebilirsiniz. Gizli bilgiler, anahtarlar, bağımlılıklar (node_modules, vendor) ve yedekler her zaman dışarıda bırakılır.',
      bloqueos: {
        tiene_remoto: 'Bu projenin zaten bir uzak deposu var.',
        dentro_de_otro_repo: 'Klasör başka bir git deposunun içinde: ana klasörden yayımlayın.',
        cambios_locales: 'Kaydedilmemiş değişiklikler var: yayımlamadan önce commit yapın.',
        demasiados: (maximo: number) =>
          `${maximo} dosyadan fazlası var: .gitignore dosyasını kontrol edin (node_modules veya vendor eksik olabilir mi?).`,
      },
      siguiente: 'İleri',
      volver: 'Geri',
      confirmarTitulo: 'Yayımlamayı onayla',
      resumenRepo: (nombre: string, visibilidad: string) => `Depo: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) => `${n} dosya yüklenecek:`,
      resumenPush: (rama: string) =>
        `${rama} dalı için normal bir push yapılacak. Hiçbir şey zorlanmaz.`,
      visibilidades: { privado: 'özel', publico: 'herkese açık' },
      publicarAhora: 'Şimdi yayımla',
      pasos: {
        revisar: 'Dosyalar kontrol ediliyor…',
        preparar: 'İlk commit hazırlanıyor…',
        crear: 'GitHub’da depo oluşturuluyor…',
        subir: 'Dosyalar yükleniyor…',
      },
      hecho: 'GitHub’da yayımlandı',
      hechoTexto: (url: string) => `Proje artık ${url} adresinde.`,
      abrir: 'GitHub’da aç',
    },
    avisos: {
      titulo: 'GitHub bildirimleri',
      texto:
        'Pull request’lerinizdeki, yorumlarınızdaki, issue’larınızdaki ve incelemelerinizdeki gelişmeleri Bildirim Merkezi’nde gösterir. Yalnızca okur: GitHub CLI oturumunuzla birkaç dakikada bir GitHub’a bakar. Varsayılan olarak kapalıdır.',
      activar: 'GitHub bildirimlerini al',
      ultima: (hora: string) => `Son kontrol: ${hora}.`,
      cada: (n: number) => `Her ${n} dakikada bir kontrol edilir.`,
      sinSesion: 'Bildirim almak için GitHub’da oturum açın (Projeler › Proje ekle › GitHub).',
      fallo: 'GitHub kontrol edilemedi; daha sonra yeniden denenecek.',
      abrir: 'GitHub’da aç',
      marcarLeido: 'GitHub’da okundu olarak işaretle',
      marcado: 'GitHub’da okundu olarak işaretlendi.',
    },
  },
};
