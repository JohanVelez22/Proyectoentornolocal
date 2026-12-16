import type { TextosP6 } from './es';

/** “Yerel yapay zekâyı hazırla”, P6 (tr). `es.ts` ile aynı biçim. */
export const p6Tr: TextosP6 = {
  titulo: 'Yerel yapay zekâyı hazırlayın',
  intro:
    'Zen-Pas ve Sohbet, internete hiçbir şey göndermeden bilgisayarınızdan yanıt verebilir. Bu kılavuz Ollama’yı kurar, bilgisayarınıza uygun modelleri indirir ve kullanıma hazır bırakır. Siz istemeden hiçbir şey indirilmez.',
  abrir: 'Yerel yapay zekâyı hazırlayın',
  abrirDetalle:
    'Altı adımlı bir kılavuz: Ollama’yı kurun, bilgisayarınıza göre model seçin ve deneyin.',
  ahoraNo: 'Şimdi değil',
  ahoraNoDetalle: 'Bu kılavuza istediğiniz zaman YZ › Yerel modeller bölümünden dönebilirsiniz.',
  terminar: 'Bitir',
  cargando: 'Bilgisayarınız okunuyor…',
  errorLeer: 'Bilgisayarınız okunamadı. “Yeniden denetle” düğmesine basın.',
  completo:
    'Yerel yapay zekâ hazır. Zen-Pas ve Sohbet artık bilgisayarınızdan çıkmadan yanıt verebilir.',
  instalar: {
    titulo: 'Ollama’yı kurun',
    explicacion:
      'Ollama, modelleri bilgisayarınızda çalıştıran ücretsiz programdır. WolfCore Dev klasörüne kaydedilir ve başka hiçbir şeyi değiştirmez.',
    hecho: (version: string) => `Ollama ${version} kuruldu`,
    hechoSinVersion: 'Ollama kuruldu',
    hechoExterno: 'Bilgisayarınızda zaten bulunan Ollama kullanılıyor',
    accion: 'Ollama’yı kur',
    huella: (version: string) =>
      `Ollama ${version} resmî sayfasından indirilir ve kullanılmadan önce SHA-256 sağlama toplamı doğrulanır.`,
    sinHuella:
      'Şu anda SHA-256 sağlama toplamı yayımlanmış bir Ollama sürümü yok; bu nedenle bu kılavuzdan kurulmuyor. Bunu Hizmetler bölümünden kontrol edebilirsiniz.',
    irServicios: 'Hizmetler’i aç',
    fallo: 'Ollama kurulamadı. İnternet bağlantınızı kontrol edip yeniden deneyin.',
  },
  iniciar: {
    titulo: 'Ollama’yı başlatın',
    explicacion:
      'Model indirmek ve kullanmak için Ollama’nın açık olması gerekir. Yalnızca bu bilgisayarda dinler (127.0.0.1).',
    hecho: 'Ollama açık',
    hechoExterno: 'Ollama’nız zaten açık',
    accion: 'Ollama’yı başlat',
    fallo: 'Ollama başlamadı. Ne olduğunu görmek için Hizmetler’i açın ve yeniden deneyin.',
  },
  elegir: {
    titulo: 'Modelleri seçin',
    explicacion:
      'Bilgisayarınızın belleğine göre bir düzey önerilir. Düzeyi değiştirebilir veya istemediklerinizin işaretini kaldırabilirsiniz.',
    hecho: (n: number, tam: string) => `İndirilecek ${n} model · ${tam}`,
    hechoNada: 'Modeller zaten indirilmiş',
    niveles: {
      ligero: {
        nombre: 'Hafif',
        porQue: '8 GB RAM’li bilgisayarlar için: basit sorulara hızlı yanıt verir.',
      },
      equilibrado: {
        nombre: 'Dengeli',
        porQue: '16 GB RAM veya 8 GB’lık ekran kartı için: kalite ile hız arasında iyi bir denge.',
      },
      potente: {
        nombre: 'Güçlü',
        porQue:
          '32 GB RAM veya 16 GB’lık ekran kartı için: daha fazla alan karşılığında en iyi yanıtlar.',
      },
    },
    nivelesGrupo: 'Düzey',
    ocupa: (tam: string) => `${tam} yer kaplar.`,
    yaTodo: 'Zaten indirmişsiniz.',
    recomendado: 'Önerilen',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `${ram} GB RAM veya ${vram} GB’lık ekran kartı gerekir; bilgisayarınızda ${tiene} var.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `${ram} GB RAM gerekir; bilgisayarınızda ${tiene} var.`,
    ramDe: (ram: string) => `${ram} RAM`,
    ramYTarjeta: (ram: string, vram: string) => `${ram} RAM ve ${vram} ekran kartı`,
    memoriaDesconocida: 'okunamayan bir bellek',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `Ekran kartınızda ${vram} bellek olduğu için ${nivel} düzeyi önerilir.`,
      ram: (nivel: string, ram: string) =>
        `Bilgisayarınızda ${ram} RAM olduğu için ${nivel} düzeyi önerilir.`,
      insuficiente:
        'Bilgisayarınızda yerel bir modelin iyi yanıt vermesi için yeterli bellek yok: en az 8 GB RAM gerekir.',
      desconocido:
        'Bilgisayarınızın belleği okunamadı, bu yüzden hiçbir düzey önerilmiyor. Modelleri elle seçebilirsiniz.',
    },
    nube: 'Zen-Pas ve Sohbet’i bir bulut sağlayıcısıyla kullanabilirsiniz: yalnızca bir anahtar gerekir.',
    irNube: 'YZ › Bulut’u aç',
    modelos: 'Bu düzeyin modelleri',
    usos: { chat: 'Sohbet', codigo: 'Programlama', incrustaciones: 'Belgelerde arama' },
    idiomas: { multilingue: 'Birçok dil', ingles: 'En iyi İngilizcede' },
    alternativa: 'Başka seçenek',
    yaDescargado: 'Zaten indirildi',
    noCabeModelo: (ram: number) => `${ram} GB RAM ister: yavaş çalışır veya yüklenmez`,
    descarga: (tam: string, necesario: string) =>
      `İndirme: ${tam}. Gereken boş alan: ${necesario}.`,
    libre: (libre: string) => `Modellerin diskinde boş alan: ${libre}.`,
    libreDesconocido: 'Modellerin diskindeki boş alan okunamadı.',
    sinDisco: 'Yeterli alan yok. Bir modelin işaretini kaldırın veya diskte yer açın.',
    sinChat: 'Sohbet için en az bir model işaretleyin.',
    sinNivel: 'Önce bir düzey seçin.',
    confirmar: 'Bu seçimi kullan',
    cambiar: 'Seçimi değiştir',
    aMano: 'Modelleri elle seç',
    externo:
      'Yanıt veren Ollama, WolfCore Dev’inki değil ve modellerini o program yönetiyor. Buradan indirmek için Hizmetler bölümünde WolfCore Dev’in Ollama’sını kurup başlatın.',
  },
  descargar: {
    titulo: 'Modelleri indirin',
    explicacion:
      'Ollama’nın resmî kitaplığından birer birer indirilir. Bu sırada uygulamayı kullanmaya devam edebilirsiniz.',
    hecho: (n: number) => `${n} model hazır`,
    accion: (tam: string) => `${tam} indir`,
    continuar: 'İndirmeye devam et',
    cancelar: 'İndirmeyi iptal et',
    estados: {
      cola: 'Sırada',
      descargando: 'İndiriliyor',
      listo: 'İndirildi',
      cancelado: 'İptal edildi',
      error: 'İndirilemedi',
    },
    avance: (hecho: string, total: string) => `${hecho} / ${total}`,
    progresoDe: (modelo: string) => `${modelo} indirmesi`,
    fallo:
      'Bir indirme tamamlanmadı. İndirilenler korunur: kaldığı yerden devam etmek için yeniden deneyin.',
  },
  asignar: {
    titulo: 'Modelleri atayın',
    explicacion:
      'Uygulamanın her bölümünün hangi modeli kullanacağını seçin. Daha sonra her birinin model seçicisinden değiştirebilirsiniz.',
    zenpas: 'Zen-Pas (asistan)',
    chat: 'Sohbet',
    incrustaciones: 'Belgelerde arama',
    ninguno: 'Hiçbiri',
    notaIncrustaciones: 'Belgelerinizde arama için seçili kalır; sohbet etmek için kullanılamaz.',
    accion: 'Bu modelleri kullan',
    sinModelo: 'Zen-Pas için bir model ve Sohbet için bir model seçin.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · Sohbet: ${chat}`,
  },
  probar: {
    titulo: 'Deneyin',
    explicacion:
      'Modelin bilgisayarınızda yanıt verdiğini doğrulamak için kısa bir soru. Model belleğe yüklendiği için ilk seferde daha uzun sürer.',
    pregunta: 'Tek bir cümleyle yanıtlayın: web sunucusu nedir?',
    laPregunta: 'Soru',
    accion: 'Denemeyi yap',
    repetir: 'Denemeyi yinele',
    pensando: 'Model yanıtlıyor…',
    respuesta: 'Yanıt',
    hecho: (modelo: string, segundos: string) => `${modelo} ${segundos} sn içinde yanıt verdi`,
    fallo: 'Model yanıt vermedi. Ollama’nın hâlâ açık olduğunu kontrol edip yeniden deneyin.',
  },
  auto: {
    opcion: 'Yerel yapay zekâyı hazırlayın',
    detalle: (modelo: string, tam: string) =>
      `Bitirdiğinizde Ollama kurulur ve ${modelo} indirilir (${tam}). Zen-Pas ve Sohbet, internete hiçbir şey göndermeden bilgisayarınızdan yanıt verir.`,
    detalleYa: (modelo: string) =>
      `${modelo} zaten sizde var: bitirdiğinizde hiçbir şey indirilmeden Zen-Pas ve Sohbet’e atanır.`,
    cambiar:
      'İşareti şimdi kaldırabilir veya modeli daha sonra YZ › Yerel modeller bölümünden değiştirebilirsiniz.',
    titulo: 'Yerel yapay zekâ',
    fases: {
      instalar: 'Ollama kuruluyor…',
      iniciar: 'Ollama başlatılıyor…',
      descargar: 'Model indiriliyor…',
      asignar: 'Model atanıyor…',
    },
    lista: (modelo: string) => `Yerel yapay zekâ hazır: Zen-Pas ve Sohbet ${modelo} kullanıyor.`,
    cancelar: 'İptal',
    cancelada: 'Yerel yapay zekâ hazırlığı iptal edildi. İndirilenler korunur.',
    reintentar: 'Yeniden dene',
    despues: 'Bunu daha sonra YZ › Yerel modeller bölümünden de yapabilirsiniz.',
    sigue:
      'Bu pencereyi kapatabilirsiniz: hazırlık sürer ve ilerleme YZ › Yerel modeller bölümünde görünür.',
  },
};
