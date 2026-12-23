import type { TextosR20 } from './es';

export const r20Tr: TextosR20 = {
  pin: {
    recTitulo: 'Kurtarma kodu',
    recTexto:
      "Bu bilgisayarın dışında saklayın: kâğıtta ya da parola yöneticinizde. Yalnızca bir kez gösterilir ve geçerli PIN'i unutursanız yeni PIN oluşturmanızı sağlar.",
    recGuardado: 'Sakladım',
    recHay: 'Kayıtlı bir kurtarma kodunuz var.',
    recFalta: 'Henüz bir kurtarma kodunuz yok.',
    recCrear: 'Yeni kod oluştur',
    recCrearTexto: "Önceki kod geçersiz olur. Geçerli PIN'inizi yazın.",
    olvidoAyuda:
      'Yalnızca bu bilgisayarda ve siz olduğunuzu kanıtlayarak sıfırlanır. Sohbetlerinize bildirim gider.',
    como: 'Siz olduğunuzu nasıl kanıtlarsınız',
    porCodigo: 'Kurtarma kodu',
    porCorreo: 'E-posta kodu',
    porEspera: '24 saat bekle',
    esperaTexto:
      'Kodunuz da e-postanız da yoksa 24 saatlik bekleme isteyin. Sohbetlerinize bildirim gider ve başkası istediyse oradan /cancelar_espera ile iptal edilebilir. Süre bitince yeni PIN oluşturabilirsiniz; uzaktan eylemler kapalı kalır.',
    esperaPedir: 'Beklemeyi başlat',
    esperaCancelar: 'Beklemeyi iptal et',
    esperaHasta: '{fecha} tarihinden itibaren yeni PIN oluşturabilirsiniz.',
    esperaLista: 'Bekleme bitti: artık yeni PIN oluşturabilirsiniz.',
    correoPin: "E-postayı bağlamak için geçerli PIN'inizi yazın.",
    correoCuales:
      "Kod, Outlook veya Hotmail dahil her adrese gelebilir. Göndermek için uygulama parolasıyla Gmail uygundur; Microsoft artık Outlook ve Hotmail'den parolayla göndermeye izin vermiyor.",
    quitarCorreoTexto:
      "PIN'i unutursanız yalnızca kurtarma koduyla ya da 24 saat bekleyerek sıfırlayabilirsiniz.",
    sinProveedorGuia:
      'Size kodu göndermek için uygulamanın e-posta gönderen bir hesaba ihtiyacı var. En kolayı Gmail’inizdir: bir dakikada kurulur. Kod, Outlook veya Hotmail dahil her adrese gelebilir.',
    configurarGmail: 'Gmail ile ayarla',
  },
  gmail: {
    titulo: 'Gmail ile nasıl gönderilir',
    paso1: 'Henüz yapmadıysanız Google hesabınızda 2 Adımlı Doğrulama’yı açın.',
    paso2:
      'Bir uygulama şifresi oluşturun (16 harf). Hesap şifreniz değildir ve istediğiniz zaman silebilirsiniz.',
    paso3:
      'Aşağıya kullanıcı olarak Gmail adresinizi yazın ve o uygulama şifresini yapıştırın. Gönderen kendiliğinden dolar.',
    boton: 'Uygulama şifresi oluştur',
  },
  comandos: {
    proyectos: 'Projeleriniz ve açık olup olmadıkları',
    cancelar_espera: "PIN'i sıfırlamak için başlatılan 24 saatlik beklemeyi durdurur",
    git: "Dal, commit edilmemiş değişiklikler ve son commit'ler",
    captura: 'Bu bilgisayarın ekran görüntüsü',
    tunel: 'Bir projenin herkese açık bağlantısını açma veya kapatma',
    compartidas: 'Bu komutlar, izinler ve PIN WhatsApp için de geçerlidir.',
  },
  wa: {
    resumen:
      "WhatsApp'tan bildirim alın ve bilgisayarınızla konuşun. İki yol var: QR koduyla bağlanan WAHA ve Meta'nın resmî yolu.",
    titulo: 'WhatsApp ile konuşma',
    texto:
      "Telegram'dakilerin aynısını isteyin: hizmetlerin durumu, projeler, ekran görüntüleri, herkese açık bağlantılar, Git değişiklikleri ve Zen-Pas'a sorular; sesli notla da olur. Aynı PIN ve izinler kullanılır.",
    permisos: 'İzinler ve PIN',
    via: 'Nasıl bağlanılır',
    viaWaha: 'QR kodu (WAHA)',
    viaMeta: "Meta'nın resmî yolu",
    wahaTexto:
      'Ücretsiz ve Meta hesabı gerektirmez. Açık kaynaklı WAHA, bu bilgisayardaki bir Docker veya Podman kapsayıcısında çalışır ve WhatsApp Web gibi bağlanır.',
    wahaRiesgo:
      'WAHA, Meta\'nın resmi bir yolu değildir: WhatsApp numarayı askıya alabilir. Uygulamanın önlemleriyle risk düşüktür: yalnızca sizin numaranıza yanıt verir, asla ilk yazmaz ve başkalarına yazmaz, toplu mesaj göndermez ve insan hızında yanıt verir (okundu işaretler, "yazıyor…" gösterir ve yanıtlar arasında ara verir). En güvenlisi ikinci bir numara bağlamaktır.',
    metaTexto:
      'Numaranızı riske atmaz. Aşağıdaki bildirim yardımcısının 1. ve 2. adımları ile App Secret gerekir. Meta yalnızca son mesajınızdan sonraki 24 saat içinde yanıt vermeye izin verir.',
    telefono: 'WhatsApp numaranız',
    telefonoAyuda:
      'Ülke koduyla (örneğin 57 300 123 4567). Uygulama yalnızca bu numaraya yanıt verir.',
    motor: 'Kapsayıcı',
    tunel: 'Herkese açık bağlantı',
    encender: 'Aç',
    apagar: 'Kapat',
    encenderTitulo: 'WhatsApp konuşması açılsın mı?',
    encenderBaja:
      'WAHA indirilecek (yaklaşık {mb} MB, yalnızca ilk kez) ve bu bilgisayarda başlatılacak.',
    encenderWaha: 'WAHA bu bilgisayarda başlatılacak.',
    encenderMeta:
      "Yalnızca Meta'nın imzaladığı mesajları kabul eden herkese açık bir bağlantı açılacak.",
    fases: {
      apagado: 'Kapalı',
      descargando: 'WAHA indiriliyor…',
      arrancando: 'Başlatılıyor…',
      qr: 'Kodu taramanız bekleniyor',
      telefono: 'Bağlantıyı telefonunuzda onaylayın',
      conectado: 'Bağlı',
      tunel: 'Bağlantı açılıyor…',
      registrando: "Adres Meta'ya gönderiliyor…",
      error: 'Bağlanılamadı',
    },
    qrTexto:
      "Telefonunuzda WhatsApp › Bağlı cihazlar › Cihaz bağla'yı açın ve bu kodu tarayın. Birkaç saniyede bir değişir.",
    qrAlt: "WhatsApp'ı bağlamak için QR kodu",
    otroQr: 'Başka kod oluştur',
    vinculadoOtro: "Bağlı: +{numero}. WhatsApp'ınızdan ona /ayuda yazın.",
    vinculadoPropio: 'Kendi numaranız bağlı: kendinizle olan sohbete /ayuda yazın.',
    listoMeta: 'Meta hesabınızın numarasına /ayuda yazın.',
    secreto: 'Meta App Secret',
    secretoAyuda:
      "Meta uygulamanızda: Ayarlar › Temel › App Secret (uygulama gizli anahtarı). Her mesajın Meta'dan geldiğini doğrulamak için kullanılır. Şifreli saklanır.",
    secretoHay: 'App Secret kaydedildi.',
    webhookTexto:
      "Yalnızca ilk kez: Meta'da WhatsApp › Yapılandırma'yı açın, bu iki değeri yapıştırın, “Doğrula ve kaydet”e basın ve “messages” alanını açın.",
    url: "Geri çağırma URL'si",
    verificacion: 'Doğrulama belirteci',
    webhookBien: 'Meta mesajları iletmeye başladı.',
    avisos: 'Uygulamanın bildirimlerini de bu sohbete gönder',
    desvincular: 'Bağlantıyı kaldır',
    desvincularTitulo: 'WhatsApp bağlantısı kaldırılsın mı?',
    desvincularTexto: 'Oturum kapatılır ve bu konuşmadan saklananlar bu bilgisayardan silinir.',
  },
  salir: {
    detalle: 'Açık bırakırsanız projeleriniz uygulama kapalıyken de çalışır.',
  },
  aislado: {
    titulo: 'Yalıtılmış ortam',
    texto:
      'Tek kullanımlık bir kapsayıcıda konsol açar: proje klasörünü salt okunur görür, bağlantısı yoktur ve çıkınca silinir. Bu komutu terminale yapıştırın.',
    nota: "Sistem çekirdeğini paylaştığı için sanal makineden daha az yalıtır. Güvenmediğiniz programlar için Araçlar › Sanal makineler'i kullanın.",
    requiere: 'Docker veya Podman gerekir.',
  },
  codigos: {
    'telegram.prueba_requerida':
      'Yeni PIN oluşturmak için kurtarma kodu, e-posta kodu ya da 24 saatlik beklemenin bitmesi gerekir.',
    'telegram.recuperacion_incorrecta':
      'Kurtarma kodu doğru değil. Her harfi ve rakamı kontrol edin.',
    'whatsapp.waha_fallo':
      "WAHA yanıt vermedi ya da bağlanamadı. Docker veya Podman'ın çalıştığını kontrol edip “Aç”a basın.",
    'whatsapp.waha_puerto':
      'WAHA için boş bağlantı noktası yok. Bir program kapatıp yeniden deneyin.',
    'whatsapp.secreto_invalido':
      'App Secret geçerli değil: rakamlar ve a ile f arasındaki harflerden oluşan 32 karakterdir.',
    'whatsapp.webhook_rechazado':
      "Meta adresi kabul etmedi. App Secret'ı ve belirteç izinlerini kontrol edip yeniden açın.",
  },
};
