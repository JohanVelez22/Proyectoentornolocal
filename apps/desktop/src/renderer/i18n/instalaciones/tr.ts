import type { TextosInstalaciones } from './es';

export const instalacionesTr: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada': 'Yönetici izni iptal edildi: hiçbir şey kurulmadı.',
    'ia.lmstudio_sin_cli':
      'LM Studio’nun lms aracı bulunamadı: LM Studio’yu bir kez açın ve yeniden deneyin.',
    'ia.catalogo_sin_red':
      'Çevrimiçi katalog okunamadı: uygulamada zaten bulunan katalog kullanılmaya devam ediyor.',
    'ia.catalogo_invalido':
      'Çevrimiçi katalog yanıtı geçersiz veya çok büyük: atıldı ve uygulamada zaten bulunan katalog kullanılmaya devam ediyor.',
    'ia.lmstudio_descarga_fallo': 'LM Studio modeli indiremedi (kod {codigo}).',
    'ia.explorador_nombre': 'Model adı geçerli değil.',
    'ia.servidor_imagen':
      'Yerel görsel sunucusuna bağlanılamadı. ComfyUI veya Stable Diffusion WebUI’nin çalıştığından emin olup yeniden deneyin.',
    'ia.respuesta_grande':
      'Sağlayıcı çok büyük bir görsel döndürdü. Daha küçük bir boyut veya başka bir sağlayıcı deneyin.',
    'ia.imagen_no_generada': 'Sağlayıcı hiçbir görsel döndürmedi.',
    'ia.sin_modelo_imagen':
      'Bu sağlayıcıda görsel üreten bir model yok: başka birini seçin veya görselleri destekleyen bir model kurun.',
    'ia.lmstudio_servidor_fallo': 'LM Studio sunucusu başlatılamadı (kod {codigo}).',
    'ia.lmstudio_sin_app': 'LM Studio bu bilgisayarda bulunamadı.',
  },
  ui: {
    winget: {
      instalar: 'Kur',
      actualizar: 'Güncelle',
      seEjecutara: 'WolfCore Dev tam olarak bu komutu çalıştıracak:',
      confirmar: 'Evet, kur',
      ejecutando: (s: number) =>
        `Kuruluyor… (${s} sn). Birkaç dakika sürebilir: WolfCore Dev’i kapatmayın.`,
      hecho: 'Kurulum tamamlandı.',
      yaEstaba: 'Zaten kurulu ve güncel.',
      fallo: 'Kurulum düzgün bitmedi: ayrıntıların olduğu bildirime bakın.',
      verSalida: 'Kurulum programının çıktısını göster',
      sinWinget: 'Bu bilgisayarda winget (Uygulama Yükleyicisi) yok: Microsoft Store’dan kurun.',
      instalado: 'Kurulu',
      noInstalado: 'Kurulu değil',
      paginaOficial: 'Resmî sayfa',
    },
    progreso: {
      fases: {
        preparando: 'Hazırlanıyor…',
        descargando: 'İndiriliyor…',
        verificando: 'İndirme doğrulanıyor…',
        instalando: 'Yükleniyor…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Kurulum ilerlemesi',
      aviso: 'Birkaç dakika sürebilir: WolfCore Dev’i kapatmayın.',
      desinstalar: {
        fases: {
          deteniendo: 'Durduruluyor…',
          quitando: 'Dosyalar kaldırılıyor…',
          limpiando: 'Temizleniyor…',
        },
        etiqueta: 'Kaldırma ilerlemesi',
        aviso: "Biraz sürebilir: WolfCore Dev'i kapatmayın.",
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'PowerShell’in modern sürümü. Windows, Windows PowerShell 5.1 ile gelir; bu sayfadaki bazı parçalar (CompletionPredictor gibi) PowerShell 7 ister.',
      instalada: (v: string) => `Kurulu: ${v}`,
      instaladaSinVersion: 'Kurulu',
      noInstalada: 'Kurulu değil',
      ultima: (v: string) => `En son yayın: ${v}`,
      sinUltima: 'En son sürüm sorgulanamadı (bağlantı yok).',
      desactualizada: 'Daha yeni bir sürüm var',
      alDia: 'Güncel',
      instalar: 'PowerShell 7’yi kur',
      actualizar: 'PowerShell 7’yi güncelle',
      viaWinget:
        'winget ile, yalnızca sizin kullanıcınız için ve yönetici izni olmadan kurulur. Şu komut çalıştırılacak:',
      viaMsi:
        'Bu bilgisayarda winget yok: PowerShell’in resmî MSI kurulum programı kullanılacak. Adımlar:',
      pasoDescargar: 'Resmî MSI’ı github.com/PowerShell/PowerShell yayınından indirmek.',
      pasoHuella:
        'SHA-256 değerini aynı yayının hashes.sha256 dosyasıyla doğrulamak. Parmak izi yoksa hiçbir şey kurulmaz.',
      pasoMsiexec:
        'msiexec /package <MSI> /quiet /norestart komutunu yönetici izniyle çalıştırmak (Windows bir kez soracak).',
      hecho: 'Hazır. PowerShell 7’yi kullanmak için yeni bir terminal açın.',
      hechoMsi: (v: string) => `PowerShell ${v} kuruldu. Kullanmak için yeni bir terminal açın.`,
    },
    pasos: {
      titulo: 'Eksik olan her şeyi kur',
      ayuda:
        'Komutları gözden geçirin: onayladığınızda WolfCore Dev bunları yönetici izni olmadan sırayla çalıştırır ve her birinin durumunu gösterir.',
      boton: (n: number) => `Eksikleri kur (${n})`,
      nada: 'Buradan kurulabilecek eksik bir şey yok.',
      confirmar: 'Evet, komutları çalıştır',
      progreso: (i: number, n: number) => `Adım ${i} / ${n}`,
      estado: {
        pendiente: 'Bekliyor',
        enCurso: 'Çalışıyor…',
        ok: 'Tamam',
        fallo: 'Başarısız',
      },
      terminado: (ok: number, n: number) => `Bitti: ${n} öğeden ${ok} tanesi kuruldu.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Bu bilgisayar ${sistema} değil: WolfCore Dev yalnızca açık olduğu sisteme kurar. ${sistema} bilgisayarınızda yukarıdaki kılavuzun komutlarını kullanın.`,
      linuxSinWsl:
        'Bu bilgisayardan Linux’a kurmak için bir WSL dağıtımı gerekir: WSL aracıyla oluşturun.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio kurulu değil. winget ile (ElementLabs.LMStudio), yalnızca sizin kullanıcınız için kurulur:',
      sinCli:
        'LM Studio yüklü, ancak lms aracını henüz oluşturmadı. Buradan açın; WolfCore Dev bunu kendisi denetler.',
      iniciar: 'Sunucuyu başlat',
      iniciarAyuda:
        'LM Studio sunucusunu yalnızca 127.0.0.1:1234 üzerinde başlatır (diğer bilgisayarlardan görünmez). Çalıştırılacak:',
      iniciando: (s: number) => `Sunucu başlatılıyor… (${s} sn)`,
      iniciado: 'LM Studio sunucusu 127.0.0.1:1234 üzerinde başlatıldı.',
      abrir: 'LM Studio’yu aç',
      abriendo: 'LM Studio açılıyor…',
      esperandoCli: (s: number) => `LM Studio’nun hazırlanmayı bitirmesi bekleniyor… (${s} sn)`,
      noAparecio:
        'LM Studio lms aracını henüz oluşturmadı. Yüklenmesini bitirmesine izin verin ve «Yeniden denetle»ye basın.',
      abrirFallo: 'LM Studio açılamadı.',
      listo: 'Tamam: lms aracı artık kullanılabilir.',
    },
    agentes: {
      grupoCli: 'Konsol (CLI)',
      grupoCliAyuda:
        'Terminalden kullanılır. npm paketleri WolfCore Dev’in Node’u ile, Antigravity CLI ise winget ile kurulur.',
      grupoGui: 'Arayüzlü (GUI)',
      grupoGuiAyuda:
        'Masaüstü uygulamaları. Parmak izi doğrulanan resmî paketlerinden winget ile kurulurlar.',
      sinHermes:
        'Hermes Agent’ın winget’te masaüstü uygulaması yok ve kurulum programı, parmak izi yayımlanmamış bir betik: WolfCore Dev onu çalıştırmaz. Resmî kılavuzunu izleyin.',
    },
    locales: {
      puerto: 'Bağlantı noktası',
      guardarPuerto: 'Bağlantı noktasını kaydet',
      puertoGuardado: (p: number) =>
        `${p} bağlantı noktası kaydedildi: bir sonraki başlatmada kullanılır.`,
      autoIniciar: 'WolfCore Dev başlarken aç',
      ayuda:
        'Her zaman yalnızca 127.0.0.1 üzerinde (diğer bilgisayarlardan görünmez). Bağlantı noktası 1024 ile 65535 arasında ve boş olmalıdır.',
    },
    omni: {
      instalar: 'OmniRoute’u kur',
      instalarAyuda:
        'WolfCore Dev’in Node’u ile kendi klasörüne kurulur (genel npm’inize dokunulmaz). Ardından kendiliğinden denetlenir.',
      instalado: 'Denetlendi: OmniRoute kurulu. Artık başlatabilirsiniz.',
    },
  },
};
