import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (tr). Misma forma que `es.ts`. */
export const r11Tr: TextosR11 = {
  pdf: {
    pistaEditar:
      'Metni düzenlemek için çift tıklayın, Enter’a basın veya seçili öğeye bir kez tıklayın',
    editarTexto: 'Metni düzenle',
    editarTextoAyuda: 'Seçili metne veya nota yazın (çift tıklama ya da Enter ile de olur)',
    cambiadoTitulo: 'PDF düzenleyicinin dışında değişti',
    cambiadoTexto: (nombre: string) =>
      `Burada açtığınızdan beri başka bir program ${nombre} dosyasını değiştirdi, taşıdı veya sildi. Henüz hiçbir şey kaydedilmedi: şimdi değiştirirseniz o değişiklik kaybolur.`,
    cambiadoOpciones:
      'En güvenlisi, çalışmanızı kopya olarak kaydetmektir. «Yeniden yükle», şu anda diskte olanı getirir ve burada düzenlediklerinizi atar. «Yine de değiştir», önce şu anda diskte olanın bir kopyasını kaydeder.',
    cambiadoCopia: 'Kopya olarak kaydet…',
    cambiadoRecargar: 'Yeniden yükle',
    cambiadoReemplazar: 'Yine de değiştir',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'Kablo', otro: 'Başka ağ' },
    recomendada: 'önerilen',
    sinSalida: 'internet erişimi yok',
    elegir: 'Bu bilgisayar birden fazla ağa bağlı. Telefonun da bağlı olduğu ağı seçin.',
    consejo:
      'Telefon bu bilgisayarla aynı Wi-Fi ağında olmalıdır (mobil veride veya misafir ağında değil). VPN adresleri sunulmaz: telefon onlara ulaşamaz.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `${total} kategoriden ${hechas} tanesi denetlendi`,
    encontrado: (x: string) => `Şimdiye kadar bulunan: ${x}`,
    detenerYVer: 'Durdur ve bulunanları göster',
    incompleto:
      'Arama tamamlanmadı: şimdiye kadar bulunanlar gösteriliyor. «Daha fazla temizlik seçeneği» her şeyi denetler.',
  },
  sandbox: {
    intro:
      'Windows Sandbox, bilgisayarınızın içinde tek kullanımlık bir Windows’tur: bir yükleyiciyi, betiği veya şüpheli bir dosyayı deneyin; kapattığınızda içeride olan her şey silinir.',
    comprobar: 'Yeniden denetle',
    comprobando: 'Windows Sandbox denetleniyor…',
    estados: {
      disponible: 'Kullanıma hazır',
      'no-activada': 'Etkinleştirilmedi',
      'reinicio-pendiente': 'Yeniden başlatma gerekiyor',
      'virtualizacion-apagada': 'Sanallaştırma kapalı',
      'edicion-home': 'Windows Home’da yok',
      'no-windows': 'Yalnızca Windows’ta',
    },
    motivos: {
      'no-windows': 'Windows Sandbox yalnızca Windows’ta bulunur.',
      'edicion-home':
        'Windows Sandbox yalnızca Windows Pro, Enterprise ve Education sürümlerinde bulunur. Bilgisayarınızda Windows Home var, bu yüzden burada etkinleştirilemez.',
      'no-activada':
        'Windows Sandbox Windows’unuzda var, ancak özellik etkin değil. Araçlar › Windows Sandbox bölümünden etkinleştirebilirsiniz.',
      'reinicio-pendiente':
        'Windows Sandbox zaten etkin: kullanabilmek için bilgisayarı yeniden başlatmanız gerekiyor.',
      'virtualizacion-apagada':
        'İşlemci sanallaştırması BIOS/UEFI’de kapalı ve Windows Sandbox buna ihtiyaç duyar.',
    },
    irActivar: 'Araçlar’da etkinleştir',
    homeTitulo: 'Windows Home, Windows Sandbox içermez',
    homeTexto:
      'Microsoft bunu yalnızca Windows Pro, Enterprise ve Education sürümlerine ekler. Home’da etkinleştirilecek bir şey yok: kullanmak için Windows Pro’ya geçmeniz gerekir.',
    verHomeAPro: '«Home’dan Pro’ya» aracını gör',
    activarTitulo: 'Windows Sandbox’ı etkinleştir',
    activarIntro:
      'Windows’unuz bunu içeriyor, ancak kapalı. WolfCore Dev, Windows’un resmî aracı olan DISM ile etkinleştirir: Windows bir kez yönetici izni isteyecek, ardından yeniden başlatmanız gerekecek.',
    activar: 'Windows Sandbox’ı etkinleştir',
    activando: 'Özellik etkinleştiriliyor (birkaç dakika sürebilir)…',
    dlgTitulo: 'Windows Sandbox etkinleştirilsin mi?',
    dlgOrden: 'Yönetici izniyle şu çalıştırılacak:',
    dlgEfecto:
      'Yalnızca «Windows Korumalı Alan» özelliğini etkinleştirir; başka hiçbir şeyi değiştirmez. Kullanmak için bilgisayarı yeniden başlatmak gerekir ve yeniden başlatma asla otomatik değildir.',
    dlgEntiendo: 'Windows’un yönetici izni isteyeceğini anlıyorum',
    dlgBoton: 'Etkinleştir',
    resActivado:
      'Windows Sandbox etkinleştirildi. Kullanmaya başlamak için bilgisayarı yeniden başlatın.',
    resCancelado: 'Yönetici izni iptal edildi. Hiçbir şey değiştirilmedi.',
    resTiempo: 'Yönetici izni isteğine zamanında yanıt verilmedi. Hiçbir şey değiştirilmedi.',
    resFallo: 'Windows özelliği etkinleştiremedi. Aşağıdaki adımlar ne olduğunu açıklıyor.',
    reinicioTitulo: 'Bilgisayarı yeniden başlat',
    reinicioTexto:
      'Windows, Windows Sandbox kurulumunu yeniden başlatma sırasında tamamlar. Önce çalışmanızı kaydedin; sonra buraya dönün: otomatik olarak algılanır.',
    reiniciarAhora: 'Şimdi yeniden başlat…',
    masTarde: 'Daha sonra yeniden başlat',
    recordatorio:
      'Yeniden başlattıktan sonra bu araca dönün: Windows Sandbox kullanıma hazır olacak.',
    programado: 'Bilgisayar bir dakika içinde yeniden başlatılacak.',
    horaReinicio: 'Yeniden başlatma saati:',
    cancelarReinicio: 'Yeniden başlatmayı iptal et',
    reinicioCancelado: 'Yeniden başlatma iptal edildi.',
    dlgReinicioTitulo: 'Bilgisayar şimdi yeniden başlatılsın mı?',
    dlgReinicioTexto:
      'Bilgisayar 60 saniye içinde yeniden başlatılacak. Çalışmanızı kaydedin; bu gerçekleşmeden önce buradan iptal edebilirsiniz.',
    dlgReinicioBoton: '60 saniye içinde yeniden başlat',
    virtTexto:
      'Bilgisayarın BIOS/UEFI ayarlarında sanallaştırmayı etkinleştirin (genellikle Intel VT-x, AMD-V veya SVM adını taşır) ve yeniden denetleyin.',
    usarTitulo: 'Ne açmak istiyorsunuz?',
    vacio: 'Boş bir Windows',
    vacioAyuda: 'Sizin hiçbir klasörünüz olmadan: sıfırdan bir şey indirip denemek için.',
    conCarpeta: 'Sizin bir klasörünüzle',
    conCarpetaAyuda: 'Klasör Sandbox içinde görünür; varsayılan olarak salt okunur.',
    elegirCarpeta: 'Klasör seç…',
    cambiarCarpeta: 'Değiştir…',
    escritura: 'Sandbox’ın klasörü değiştirmesine izin ver',
    avisoEscritura:
      'Yazma izniyle, içeride çalıştırdığınız şey bilgisayarınızdaki o klasörün dosyalarını değiştirebilir veya silebilir. Gerekmedikçe salt okunur bırakın.',
    dondeEsta:
      'İçeride klasör Masaüstü’nde «Carpeta» adıyla görünür (Sandbox’taki klasörün adı budur).',
    abrir: 'Windows Sandbox’ı aç',
    faltaCarpeta: 'Önce klasörü seçin.',
    confirmarVacio: 'Sizin hiçbir klasörünüz olmadan tek kullanımlık bir Windows açılacak.',
    confirmarCarpeta: (carpeta: string) =>
      `«${carpeta}» klasörü salt okunur olarak, tek kullanımlık bir Windows açılacak.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `«${carpeta}» klasörü YAZMA İZNİYLE, tek kullanımlık bir Windows açılacak: içeride çalıştırdığınız şey klasörü değiştirebilecek.`,
  },
  chat: {
    irAlFinal: 'Sona git',
    irAlFinalNuevos: (n: number) => `Sona git: ${n} yeni ileti`,
  },
};
