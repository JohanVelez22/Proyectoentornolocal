/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22Tr: TextosR22 = {
  auditoria: {
    titulo: 'Güvenlik denetimi',
    intro:
      'Bu yerel projeyi bilinen güvenlik sorunlarına karşı denetler. Yalnızca okur: hiçbir şey çalıştırmaz, veritabanına dokunmaz ve asla bu bilgisayardan çıkmaz.',
    avisoLegal:
      'Yalnızca bu bilgisayardaki kendi projeleriniz için. Bir garanti değil, bir yardımdır: her bulguyu inceleyin.',
    elegir: 'Bir proje seçin',
    sinProyectos: 'Henüz proje yok.',
    opcionSondas: 'Çalışan siteyi de dene',
    opcionSondasAyuda:
      'Yerel siteden sayfa ister (salt okunur): görünen hassas dosyaları, başlıkları, çerezleri ve «<>» ya da tırnak içeren girdiye nasıl yanıt verdiğini görür. Projenin açık olması gerekir.',
    opcionCapturas: 'Kanıt ekran görüntüsü kaydet',
    opcionCapturasAyuda:
      'Rapor için sitenin ana sayfasının bir görüntüsünü kaydeder. Sonra silebilirsiniz.',
    auditar: 'Denetle',
    auditando: 'Denetleniyor…',
    cancelar: 'İptal',
    faseCodigo: 'Kod inceleniyor…',
    faseSondas: 'Site deneniyor…',
    faseCapturas: 'Ekran görüntüsü kaydediliyor…',
    sinHallazgos: 'Bilinen bir sorun bulunamadı.',
    sinHallazgosNota: 'Bu, güvenli olduğunun garantisi değildir: en yaygın sorunları kapsar.',
    estadoSinProyecto: 'Proje okunamadı.',
    estadoNoAbre: 'Site yanıt vermedi; yalnızca kod incelendi.',
    archivosMirados: 'dosya incelendi',
    conSondas: 'Çalışan site denendi.',
    donde: 'Nerede',
    evidencia: 'Ne görüldü',
    comoArreglar: 'Nasıl düzeltilir',
    casos: 'örnek',
    caso: 'örnek',
    copiarInforme: 'Raporu kopyala',
    guardarInforme: 'Raporu kaydet',
    informeCopiado: 'Rapor kopyalandı.',
    evidenciaTitulo: 'Kanıt',
    personalizadosTitulo: 'Projeye özel denetimler',
    arregloLabel: 'Nasıl düzeltilir',
    borrarCapturas: 'Ekran görüntülerini sil',
    capturasBorradas: 'Ekran görüntüleri silindi.',
    resumenTitulo: 'Sonuç',
    ultima: 'Son denetim',
    verInforme: 'Raporu gör',
    noLocalAviso: 'Site yalnızca yerelse denetlenir (localhost ya da .test/.localhost alan adı).',
    niveles: {
      critico: 'Kritik',
      alto: 'Yüksek',
      medio: 'Orta',
      bajo: 'Düşük',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'SQL enjeksiyonu',
        texto:
          'Bir sorgu, dışarıdan gelen verileri yapıştırarak oluşturuluyor. Biri veritabanını okuyabilir veya silebilir. Parametreli hazır ifadeler (? veya :ad) kullanın; asla metin yapıştırmayın.',
      },
      inyeccion_comandos: {
        titulo: 'Komut enjeksiyonu',
        texto:
          'Dış verilerle sistemde bir şey çalıştırılıyor. Makinenizde komut çalıştırılabilir. Sistemi kullanıcı verisiyle çağırmayın; kaçınılmazsa katı biçimde doğrulayın ve kaçışlayın.',
      },
      secreto_en_codigo: {
        titulo: 'Kodda gizli bilgi',
        texto:
          'Kodda bir anahtar, jeton veya parola yazılı. Kodu gören onu alır. Bir .env dosyasına ya da gizli kasaya taşıyın ve sızdıysa değiştirin.',
      },
      env_versionado: {
        titulo: '.env depoda',
        texto:
          '.env, .gitignore içinde değil: gizli bilgileri depoya gidebilir. .gitignore’a ekleyin ve gönderilmiş anahtarları değiştirin.',
      },
      depuracion_activa: {
        titulo: 'Hata ayıklama açık',
        texto:
          'Hata ayıklama modu herkese hataları, yolları ve iç verileri gösterir. Üretimde kapatın (APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: 'Kaçışsız çıktı (XSS)',
        texto:
          'Dışarıdan gelen veri sayfaya kaçışlanmadan yazdırılıyor. Betik enjekte edilebilir. Çıktıyı her zaman kaçışlayın (htmlspecialchars, otomatik kaçışlı şablonlar; kullanıcı verisinde v-html veya innerHTML kullanmayın).',
      },
      clave_insegura: {
        titulo: 'Güvensiz uygulama anahtarı',
        texto:
          'Uygulama anahtarı boş ya da örnek olanı. Kendi rastgele anahtarınızı üretin (ör. php artisan key:generate).',
      },
      credencial_debil: {
        titulo: 'Zayıf kimlik bilgisi',
        texto:
          'Boş ya da çok yaygın bir parola var (root, admin…). Güçlü ve benzersiz bir parola belirleyin.',
      },
      cors_abierto: {
        titulo: 'CORS herkese açık',
        texto:
          'Her kökenden erişime izin veriliyor (Access-Control-Allow-Origin: *). Gerçekten gereken kökenlerle sınırlayın.',
      },
      archivo_expuesto: {
        titulo: 'Hassas dosya görünür',
        texto:
          'Özel bir dosya web’den indirilebiliyor (.env, .git, .sql yedekleri…). Sunucuda engelleyin veya genel klasörden çıkarın.',
      },
      xss_reflejado: {
        titulo: 'Yansıyan XSS',
        texto:
          'Site «<>» işaretini kaçışlamadan döndürdü: adres üzerinden enjekte edilen betiklere karşı savunmasız. Çıktıyı kaçışlayın.',
      },
      sql_error: {
        titulo: 'Açığa çıkan SQL hatası',
        texto:
          'Bir parametreye tırnak eklenince site bir veritabanı hatası döndürdü: olası SQL enjeksiyonu. Hazır ifadeler kullanın ve hataları göstermeyin.',
      },
      sin_cabeceras: {
        titulo: 'Eksik güvenlik başlıkları',
        texto:
          'Site, tarayıcıyı koruyan başlıkları göndermiyor (X-Content-Type-Options, X-Frame-Options ya da CSP, Referrer-Policy…). Bunları sunucuda ekleyin.',
      },
      cookie_insegura: {
        titulo: 'Güvensiz çerez',
        texto:
          'Bir çerezde HttpOnly, Secure veya SameSite yok; çalınması ya da kötüye kullanılması kolaylaşır. Bu öznitelikleri ekleyin.',
      },
      listado_directorios: {
        titulo: 'Dizin listesi açık',
        texto: 'Sunucu bir klasörün içeriğini gösteriyor (Index of /). Dizin listelemeyi kapatın.',
      },
      revela_version: {
        titulo: 'Sunucu sürümü görünür',
        texto:
          'Sunucu tam sürümünü belirtiyor (Server, X-Powered-By); bu saldırgana yardımcı olur. Gizleyin.',
      },
    },
  },
};
