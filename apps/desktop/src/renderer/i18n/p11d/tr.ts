import type { TextosP11d } from './es';

/** P11 (tr). Misma forma que `es.ts`. */
export const p11dTr: TextosP11d = {
  git: {
    pestana: 'Yenilikler',
    boton: (n: number): string => `Yenilikler (${n})`,
    botonAyuda:
      'Uzak depodaki yeni commit’ler ve GitHub bağlıysa yeni issue, pull request ve yorumlar.',
    descripcion:
      'Bu projenin uzak deposundaki yenilikler. Siz «Değişiklikleri getir» düğmesine basana kadar klasörünüzde hiçbir şey değişmez.',
    commitsTitulo: (rama: string): string => `${rama} üzerindeki yeni commit’ler`,
    commitsNinguno: 'Uzak depoda yeni commit yok.',
    sinRevisar:
      'Bu projenin uzak deposu henüz sorgulanmadı. Şimdi görmek için «Yenile» düğmesine basın.',
    sinRemoto: 'Bu dal hiçbir uzak dalı izlemiyor: getirilecek bir şey yok.',
    errorRemoto:
      'Uzak depo sorgulanamadı. Bağlantıyı ve Git’in depoya erişimini denetleyin (Terminal’de «git fetch» deneyin), sonra «Yenile» düğmesine basın.',
    yMas: (n: number): string => `…ve ${n} tane daha.`,
    traer: 'Değişiklikleri getir',
    consultado: (fecha: string): string => `Sorgulandı: ${fecha}`,
    actualizar: 'Yenile',
    githubTitulo: 'GitHub’da',
    githubNinguna: 'Yeni issue, pull request veya yorum yok.',
    githubSinSesion:
      'Bu deponun yeni issue, pull request ve yorumlarını burada görmek için GitHub hesabınızı bağlayın.',
    githubError:
      'GitHub sorgulanamadı. Bağlantıyı ve hesabınızın bu depoya erişimini denetleyin, sonra «Yenile» düğmesine basın.',
    githubLimite:
      'GitHub yeniden sorgulamadan önce beklenmesini istedi. Son görülen bilgiler gösteriliyor; daha sonra yeniden deneyin.',
    githubNota: 'Salt okunur: «Okundu olarak işaretle» GitHub’a değil, bu bilgisayara kaydedilir.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Yorum',
    abrir: 'Aç',
    marcarLeido: 'Okundu olarak işaretle',
    marcarTodo: 'Tümünü okundu olarak işaretle',
    nuevo: 'Yeni',
    errorAccion: 'İşlem tamamlanamadı',
    ajustesIndice: 'Geçmiş, Git ve e-posta',
  },
  remoto: {
    canalEtiqueta: 'Uzaktan kontrol kanalı',
    telegramResumen:
      'Ücretsiz. Bir Telegram hesabı ve @BotFather ile oluşturulmuş bir bot gerekir (yaklaşık iki dakika). Bildirim almak ve sohbetinizden komut vermek için kullanılır.',
    whatsappResumen:
      'Yalnızca bildirimler. Meta’nın resmî API’sini (WhatsApp Cloud API) kullanır: Meta geliştirici hesabı gerekir ve Meta teslim edilen her bildirim için ücret alır.',
    necesitaTitulo: 'Gerekenler',
    necesita1:
      'Bir Meta geliştirici hesabı ve WhatsApp ürünü eklenmiş bir uygulama. Oluşturmak ücretsizdir.',
    necesita2:
      'Bir işletme numarası. Meta, yalnızca izin verdiğiniz numaralara (en çok beş) yazabilen ücretsiz bir test numarası verir. Sürekli kullanım için WhatsApp uygulamasında kullanılmayan kendi numaranızı kaydedin.',
    necesita3: 'Kalıcı bir erişim belirteci ve Meta tarafından onaylanmış bir mesaj şablonu.',
    cuestaTitulo: 'Maliyeti',
    cuesta1:
      'Meta, teslim edilen her mesajı alıcı numaranın ülkesine göre ücretlendirir. Bildirimleri açmadan önce güncel tarifeye bakın.',
    cuesta2:
      'WolfCore Dev ücret almaz ve aracı kullanmaz: mesajlar bilgisayarınızdan Meta’ya gider. Fazla harcamamak için saatte en çok on bildirim gönderilir.',
    verTarifas: 'Meta tarifelerini gör',
    soloAvisos:
      'WhatsApp üzerinden yalnızca bildirim gönderilir. Komut almak için İnternet’te bir sunucu yayımlamak gerekirdi; telefondan komut vermek için Telegram’ı kullanın. WhatsApp Web’i otomatikleştiren programlar kullanılmaz: Meta bunu yapan numaraları engeller.',
    asistenteTitulo: 'WhatsApp bildirimlerini ayarla',
    p1Titulo: 'Meta’da uygulamayı oluşturun ve kimliklerini kopyalayın',
    p1Texto:
      'Meta for Developers’ta bir uygulama oluşturun ve WhatsApp ürününü ekleyin. «API Kurulumu» bölümünde telefon numarası kimliğini ve WhatsApp Business hesap kimliğini görürsünüz: buraya kopyalayın (yalnızca rakam; telefon numarası değildir).',
    abrirMeta: 'Meta for Developers’ı aç',
    idNumero: 'Telefon numarası kimliği',
    idCuenta: 'WhatsApp Business hesap kimliği',
    p2Titulo: 'Erişim belirtecini yapıştırın',
    p2Texto:
      'Paneldeki geçici belirtecin süresi birkaç saatte dolar. Sürekli bildirim için işletme ayarlarında bir sistem kullanıcısı oluşturun ve whatsapp_business_messaging ile whatsapp_business_management izinlerine sahip kalıcı bir belirteç üretin.',
    token: 'Erişim belirteci',
    tokenGuardado: (final: string): string =>
      `Belirteç kaydedildi (sonu ${final}). Bu bilgisayarda şifreli olarak saklanır.`,
    guardarComprobar: 'Kaydet ve denetle',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta tanıyor: ${telefono} · ${nombre}`,
    borrarToken: 'Belirteci sil',
    borrarTokenTexto:
      'WhatsApp belirteci bu bilgisayardan silinsin mi? WhatsApp bildirimleri kapatılır.',
    p3Titulo: 'WhatsApp numaranızı girin',
    p3Texto:
      'Bildirimleri alacak numaradır, ülke koduyla birlikte (örneğin 57 300 123 4567). Meta’nın test numarasını kullanıyorsanız önce API panelinde numaranızı alıcı listesine ekleyin.',
    destino: 'Bildirimleri alan numara',
    p4Titulo: 'Deneme mesajı gönderin',
    p4Texto:
      'Meta’nın her hesapla oluşturduğu «hello_world» şablonu gönderilir. Ulaşırsa belirteç, kimlikler ve numaranız doğrudur.',
    probar: 'Deneme mesajı gönder',
    probarTitulo: 'Deneme mesajı gönderilsin mi?',
    probarTexto: (numero: string): string =>
      `${numero} numarasına gerçek bir WhatsApp mesajı gönderilecek. Meta bunu tarifesine göre ücretlendirebilir.`,
    enviado: 'Mesaj gönderildi. WhatsApp’ınıza bakın.',
    p5Titulo: 'Bildirim şablonunu oluşturun',
    p5Texto:
      'Meta yalnızca onaylı şablonlarla bildirime izin verir (serbest mesajlar yalnızca numaraya yazmanızdan sonraki 24 saat geçerlidir). Bunu WhatsApp Yöneticisi › Mesaj şablonları bölümünde «Yardımcı» kategorisiyle oluşturun. İnceleme genellikle dakikalar, en çok bir gün sürer.',
    plantillaNombre: 'Şablon adı',
    plantillaIdioma: 'Dil kodu (es, tr, en_US…)',
    plantillaCuerpoTitulo: 'Şablon gövdesi (olduğu gibi kopyalayın)',
    plantillaCuerpo: 'WolfCore Dev bildirimi: {{1}}. Ayrıntı: {{2}}. Bilgisayarınızdan gönderildi.',
    plantillaEjemplos: 'Değişkenler için örnekler: {{1}} «Hizmet durdu» ve {{2}} «Nginx durdu».',
    comprobarPlantilla: 'Şablonu kaydet ve denetle',
    probarPlantilla: 'Bu şablonla dene',
    estadoAprobada: 'Meta tarafından onaylandı.',
    estadoPendiente: 'İncelemede: birkaç dakika sonra yeniden denetleyin.',
    estadoRechazada:
      'Meta reddetti veya duraklattı: nedenine WhatsApp Yöneticisi’nde bakın, düzeltin ve yeniden denetleyin.',
    estadoOtroIdioma: 'Şablon var ama dil kodu farklı: oluştururken seçtiğiniz kodu buraya yazın.',
    estadoNoExiste:
      'Bu hesapta bu adla bir şablon yok: tam aynı adla oluşturun ve yeniden denetleyin.',
    ejemploTitulo: 'Deneme mesajı',
    ejemploCuerpo: 'Bunu okuyorsanız WhatsApp bildirimleri çalışıyor',
    p6Titulo: 'Bildirimleri açın ve hangilerini istediğinizi seçin',
    p6Texto:
      'İşaretli her bildirim şablonunuzla gönderilir: aynı kaynaktan dakikada en çok bir, saatte en çok on.',
    activar: 'WhatsApp ile bildirim gönder',
    ultimoBien: (fecha: string): string => `Son gönderim: ${fecha}. Meta kabul etti.`,
    ultimoMal: (fecha: string, motivo: string): string =>
      `Son gönderim: ${fecha}. Başarısız: ${motivo}`,
    omitidos: (n: number): string => `Sıklık sınırı nedeniyle ${n} bildirim gönderilmedi.`,
    desvincular: 'WhatsApp’ı kaldır',
    desvincularTexto:
      'Belirteç ve tüm WhatsApp ayarları bu bilgisayardan silinsin mi? Meta tarafında hiçbir şey değişmez.',
  },
  ia: {
    avisoGratis:
      'Ücretsiz katmanların sık sık değişen sınırları vardır ve bazı sağlayıcılar gönderdiklerinizi modellerini geliştirmek için kullanır. Ücretsiz bir katman üzerinden anahtar, kişisel veri veya özel kod göndermeyin. Her zaman kendi anahtarınızı kullanın: başkalarının anahtarlarını dağıtan hizmetler güvenilir değildir ve burada sunulmaz.',
    entrena: 'Ücretsiz katmanı, gönderdiklerinizi modellerini geliştirmek için kullanabilir.',
    freeTexto:
      'Bilgisayarınıza kurduğunuz açık kaynaklı bir program (FreeLLMAPI); birkaç sağlayıcının ücretsiz katmanlarını tek adreste toplar. Kendi anahtarlarınızı eklersiniz; başkasının anahtarını kullanmaz. Anahtar olarak programın gösterdiği birleşik anahtarı yapıştırın.',
    freeAviso:
      'Kişisel denemeler içindir: her sağlayıcı kendi sınırlarını ve veri kullanım koşullarını korur. Yanıt vermesi için bilgisayarınızda çalışıyor olması gerekir.',
    freeRepositorio: 'Depoyu ve nasıl kurulacağını gör',
    enSuEquipo: 'Bilgisayarınızda',
  },
  codigos: {
    'whatsapp.argumento_invalido': 'Geçersiz değer: {campo}. Denetleyip yeniden deneyin.',
    'whatsapp.token_invalido':
      'Bu metin bir Meta erişim belirtecine benzemiyor. Uygulama panelinden boşluksuz ve eksiksiz kopyalayın.',
    'whatsapp.token_rechazado':
      'Meta belirteci reddetti: süresi dolmuş veya iptal edilmiş. Yeni bir belirteç üretin (tercihen sistem kullanıcısına ait kalıcı bir belirteç) ve 2. adıma yapıştırın.',
    'whatsapp.sin_permiso':
      'Belirtecin bu numara için izni yok. whatsapp_business_messaging ve whatsapp_business_management izinlerini verin ve WhatsApp hesabını sistem kullanıcısına atayın.',
    'whatsapp.destino_no_permitido':
      'Meta bu numaraya yazmaya izin vermiyor. Test numarasıyla, önce API panelinde alıcı listesine ekleyin.',
    'whatsapp.plantilla':
      'Meta şablonu kabul etmiyor: bu ad ve dille yok, onaylı değil veya değişkenleri uyuşmuyor. 5. adımda gözden geçirin.',
    'whatsapp.limite':
      'Meta gönderimleri şimdilik sınırladı. Yeniden denemeden önce birkaç dakika bekleyin.',
    'whatsapp.no_entregable':
      'Mesaj teslim edilemedi. Numarada WhatsApp olduğunu ve ülke kodunu içerdiğini denetleyin.',
    'whatsapp.pago':
      'Meta, WhatsApp Business hesabında geçerli bir ödeme yöntemi istiyor. İşletme ayarlarından ekleyin.',
    'whatsapp.dato_rechazado':
      'Meta bir değeri reddetti. 1. adımdaki kimlikleri ve hedef numarayı denetleyin.',
    'whatsapp.fallo': 'Meta bir hata döndürdü (kod {estado}). Daha sonra yeniden deneyin.',
    'whatsapp.sin_red': 'Meta’ya bağlanılamadı. İnternet bağlantınızı denetleyip yeniden deneyin.',
    'whatsapp.sin_confirmar': 'Devam etmeden önce iletişim kutusunda işlemi onaylayın.',
    'whatsapp.incompleto':
      'Kurulum eksik: sihirbazın önceki adımlarını tamamlayın (kimlik, belirteç ve hedef numara).',
  },
};
