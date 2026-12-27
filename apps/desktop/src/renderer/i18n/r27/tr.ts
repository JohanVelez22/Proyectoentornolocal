import type { TextosR27 } from './es';

export const r27Tr: TextosR27 = {
  solucionar: {
    solucionar: 'Çöz',
    todo: (n: number): string => `Tümünü çöz (${n})`,
    env: 'Değişkenleri aç (.env)',
    encargo: (x: string): string =>
      `${x} projesinin kodundaki bu sorunları düzeltin. Yalnızca gerekeni değiştirin ve neyi değiştirdiğinizi söyleyin:`,
    encargoRecorrido: (x: string): string =>
      `“${x}” akışı sitede başarısız oluyor. Çalışması için projenin kodunu düzeltin:`,
    queHara:
      'Tam ilgili dosyalarla “Yapay zekâ ile düzenle”yi açar: kaydetmeden önce her değişikliği görürsünüz.',
    claveLocal:
      "O dosyada yazılı bir anahtar var, bu yüzden internete gönderilmez. Bu bilgisayardaki bir modeli seçip Gönder'e basın.",
    envNota:
      '.env, .gitignore dosyasına eklenir. .env zaten depoya gönderildiyse “git rm --cached .env” ile çıkarın ve anahtarlarını değiştirin.',
    historial: 'Buradan yapılan düzeltmeler',
    historialNota: 'Artık görünmediklerini doğrulamak için yeniden inceleyin.',
    verCambios: 'Değişiklikleri gör',
    pendiente: (n: number): string => `Karar bekleyen: ${n}`,
    aplicado: 'Uygulandı',
    resuelto: 'Doğrulandı: artık görünmüyor',
    sigue: 'Uygulandı ama hâlâ görünüyor',
    sinCambios: 'Değişiklik yok',
    volver: 'Yeniden incele',
    vieneDe: (x: string): string => `Düzeltiliyor: ${x}`,
    enCurso: "Bu projede zaten süren bir değişiklik var. Bitince Gönder'e basın.",
  },
  permiso: {
    titulo: 'WolfCore Dev izninizi istiyor',
    motivos: {
      hosts:
        'Projelerinizi adlarıyla açabilmeniz için alan adlarını bilgisayarın hosts dosyasına yazmak.',
      cortafuegos:
        'WolfCore Dev programlarına bağlantıya izin veren güvenlik duvarı kurallarını değiştirmek.',
      servicio: 'Bir sistem hizmetini durdurmak.',
      proceso: 'Sistemin koruduğu bir işlemi kapatmak.',
      memoria: 'Sistemin beklemede tuttuğu belleği boşaltmak.',
      variables: 'Tüm bilgisayarın ortam değişkenlerini değiştirmek.',
      sistema: 'Bir sistem bileşenini yüklemek veya etkinleştirmek.',
      general: 'Az önce istediğiniz sistem değişikliğini yapmak.',
    },
    windows:
      '“İzin ver” düğmesine bastığınızda Windows onay için kendi güvenlik penceresini açar. Orada “Windows PowerShell” adını görürsünüz: WolfCore Dev’in konsol açmadan değişikliği yaptığı Windows aracıdır. “Evet”e basın.',
    unix: '“İzin ver” düğmesine bastığınızda sistem kendi penceresini açıp parolanızı ister. WolfCore Dev parolayı asla görmez.',
    permitir: 'İzin ver',
  },
  comprobado: { resuelto: 'Denetlendi: çözüldü', sigue: 'Denetlendi: değişiklik yok' },
  editorIa: {
    ia: 'YZ',
    mostrar: 'Yapay zekâ panelini göster',
    ocultar: 'Yapay zekâ panelini gizle',
    cambios: 'Yapay zekânın değişiklikleri',
    abrir: 'Düzenleyicide aç',
    sinGuardar: (x: string): string =>
      `${x} dosyasında kaydedilmemiş değişiklikler var. Yapay zekâ kayıtlı hâli okur: sormadan önce kaydedin.`,
    pista:
      'Yapay zekâ açık dosyayı görür. Yalnızca birkaç satırı sormak için onları seçip Ctrl+L tuşlarına basın.',
  },
  conexion: {
    mejoraClasica:
      'Klasik yöntemle (Lanczos) büyütülür: net ve bilgisayarınızda, ayrıntı uydurmadan.',
    tipo: 'Neye bağlanıyorsunuz?',
    ssh: 'Linux veya VPS (SSH)',
    rdp: 'Windows (masaüstü)',
    buscar: 'Sunucu ara…',
    sinResultados: 'Eşleşen sunucu yok.',
    grupo: 'Grup (isteğe bağlı)',
    grupoEjemplo: 'Müşteriler, Üretim…',
    guardarYRecordar: 'Bu sunucuyu kaydet ve parolayı hatırla (şifreli)',
    pantalla: 'Ekran',
    pantallas: {
      completa: 'Tam ekran',
      monitores: 'Tüm monitörler',
      ventana: (x: string): string => `${x} pencere`,
    },
    administrar: 'Sunucunun yönetim oturumuna gir',
    rdpAyuda:
      'Sisteminizin Uzak Masaüstü kendi penceresinde açılır; pano paylaşılır. Sunucuda Uzak Masaüstü açık olmalıdır.',
    abierto: {
      puesta: 'Uzak Masaüstü açıldı: kullanıcı adınız ve parolanızla oturum açar.',
      sistema:
        "Uzak Masaüstü açıldı: Windows bu sunucu için daha önce kaydettiğiniz parolayı kullanıyor. Değiştirmek için Windows Kimlik Bilgileri Yöneticisi'ni açın.",
      pedira: 'Uzak Masaüstü açıldı: parolayı beliren pencereye yazın.',
    },
    faltan: 'Sunucuyu ve kullanıcıyı yazın.',
    archivos: {
      motivoSinCarpeta: 'Önce bir klasör açın.',
      motivoSinNombre: 'Bir ad yazın.',
      motivoSinRuta: 'Paylaşım adresini yazın.',
      boton: 'Dosyalar',
      titulo: 'Sunucudaki dosyalar',
      carpeta: 'Sunucudaki klasör',
      arriba: 'Üst klasör',
      recargar: 'Yeniden oku',
      nueva: 'Yeni klasör',
      subir: 'Dosya yükle',
      bajar: 'İndir',
      renombrar: 'Yeniden adlandır',
      nombre: 'Ad',
      vacia: 'Bu klasör boş.',
      leyendo: 'Klasör okunuyor…',
      recortada: (x: number): string => `Daha fazla dosya var: ilk ${x} tanesi gösteriliyor.`,
      subidos: (x: number): string => `Yüklenen dosya: ${x}`,
      existe: (x: string): string => `“${x}” sunucuda zaten var. Değiştirilsin mi?`,
      reemplazar: 'Değiştir',
      omitir: 'Atla',
      borrarTitulo: (x: string): string => `“${x}” sunucudan silinsin`,
      borrarTexto: 'Sunucudan silinir ve geri alınamaz. Bir klasör yalnızca boşsa silinir.',
      dosPaneles: {
        paneles: 'İki panel',
        esteEquipo: 'Bu bilgisayar',
        servidor: 'Sunucu',
        alServidor: 'Sunucuya kopyala',
        aqui: 'Buraya kopyala',
        copiados: 'Kopyalandı',
        elige: 'Kopyalanacak dosyaları seçin.',
        unidades: 'Sürücüler',
        aPapelera: 'Geri dönüşüm kutusuna gider; oradan geri alabilirsiniz.',
        recursoRed: 'Ağ paylaşımı',
        quitar: 'Kaldır',
        conectar: 'Windows ile bağlan',
        smbPista: 'Paylaşım adresini yazın; sistem oturum açmanızı ister. SMB1’i etkinleştirmeyin.',
      },
    },
  },
  google: {
    agendaVacia: 'Ajandanızda henüz gönderilecek kendi etkinliğiniz yok.',
  },
};
