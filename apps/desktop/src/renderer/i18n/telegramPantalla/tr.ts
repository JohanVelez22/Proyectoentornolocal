import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en tr. Misma forma que `es.ts`. */
export const telegramPantallaTr: TextosTelegramPantalla = {
  descripcion:
    'Telegram botunuz: bağlantı, konuşma, yanıtlayan model, olaylar, izin verilen komutlar ve güvenlik PIN’i.',
  etiquetaPestanas: 'Telegram bölümleri',
  pestanas: {
    conexion: 'Bağlantı',
    conversacion: 'Sohbet',
    modelo: 'Model',
    eventos: 'Olaylar',
    comandos: 'Komutlar ve izinler',
    seguridad: 'Güvenlik (PIN)',
  },
  tarjetaAjustes: {
    texto: "Telegram'ın kendi ekranı var: bağlantı, sohbet, yanıt veren model ve olaylar.",
    abrir: "Telegram'ı aç",
  },
  modelo: {
    titulo: 'Yanıt veren model',
    ayuda:
      'Sohbetteki serbest metni Zen-Pas burada seçtiğiniz modelle yanıtlar: bu bilgisayardaki bir model ya da YZ bölümünde ayarlı herhangi bir sağlayıcı.',
    responde: 'Yanıtlayan: {modelo}',
    sinModelo: 'Şu anda kullanılabilir model yok: bot sohbette yanıt veremediğini bildirecek.',
    nube: 'Telegram sohbet mesajları {proveedor} sağlayıcısına gönderilecek.',
    nubeAyuda:
      'Bot ilk seferde sizi sohbette uyaracak ve «Evet» yanıtınızı bekleyecek. Gizli bilgi koruması açık kalır: anahtar içeren mesaj gönderilmez.',
    ultima: 'Son yanıt: {modelo}, {segundos} sn.',
    lentaTitulo: 'Yerel model geç yanıt veriyor',
    lenta:
      'Son yanıt {segundos} sn sürdü. Daha hafif bir yerel model ya da bulut modeli deneyin (bu durumda sohbet metni bilgisayarınızdan çıkar).',
    irIa: "YZ'de modelleri gör",
    escribiendo: 'Model düşünürken sohbette «yazıyor…» görünür.',
  },
  conversacion: {
    titulo: 'Sohbet',
    ayuda:
      'Bağlı sohbetin aldığı ve gönderdiği her şey; belirteç ve anahtarlar olmadan. Yalnızca bu bilgisayarda saklanır.',
    verComoChat: 'Sohbet olarak göster',
    mensajeRecibido: '{hora} saatinde alınan mesaj',
    mensajeEnviado: '{hora} saatinde gönderilen mesaj',
    sistema: 'Sistem',
  },
  eventos: {
    titulo: 'Olaylar',
    ayuda:
      'Botun her mesajı, komutu ve yanıtı; kimliği, sohbeti, sonucu ve süresiyle. Belirteç veya anahtar asla içermez.',
    tope: 'Son {n} olay saklanır.',
    vacio: 'Henüz olay yok.',
    columnas: {
      id: 'Kimlik',
      hora: 'Saat',
      chat: 'Sohbet',
      usuario: 'Kullanıcı',
      tipo: 'Tür',
      resumen: 'Özet',
      resultado: 'Sonuç',
      duracion: 'Süre',
    },
    tipos: {
      mensaje: 'Mesaj',
      comando: 'Komut',
      respuesta: 'Yanıt',
      pin: 'PIN',
      seguridad: 'Güvenlik',
    },
    resultados: {
      ok: 'Başarılı',
      error: 'Hata',
      ignorado: 'Yoksayıldı',
      limitado: 'Sınır',
      pendiente: 'Sürüyor',
    },
    pin: {
      correcto: 'PIN doğru',
      incorrecto: 'PIN yanlış',
    },
    exportar: 'CSV olarak dışa aktar',
    exportado: 'CSV kaydedildi.',
    verEnRegistros: 'Günlüklerde gör',
    borrar: 'Olayları sil',
    borrarTitulo: 'Telegram olayları silinsin mi?',
    borrarTexto: "Bu bilgisayardaki olay listesini siler. Telegram'da hiçbir şey değişmez.",
    errorExportar: 'CSV dışa aktarılamadı',
  },
  conexionPin: {
    texto:
      'Sohbetten yapılan işlemler (açma, kapatma, yeniden başlatma veya durdurma) başlangıçta kapalıdır ve her zaman burada, uygulamada oluşturulan bir PIN ister.',
    comandos: 'Komutlar ve izinler',
    seguridad: 'Güvenlik (PIN)',
  },
  indicador: {
    notificacionTitulo: 'Telegram uzaktan işlemleri kilitlendi',
    notificacion:
      '5 kez yanlış PIN girildi. Sohbetten işlemler {hora} saatine kadar kilitli. Telegram’a da bildirildi.',
  },
  comandos: {
    marcadores: { servicio: 'servis', id: 'id', proyecto: 'proje' },
    titulo: 'Komutlar ve izinler',
    ayuda:
      'Bot yalnızca bu kapalı komut listesini kabul eder. Asla serbest komut çalıştırmaz: serbest metni hiçbir şeyi değiştiremeyen Zen-Pas yanıtlar.',
    consultasTitulo: 'Sorgular (PIN’siz)',
    accionesTitulo: 'İşlemler (PIN ister)',
    accionesAyuda:
      'Bu bilgisayarda bir şeyi değiştirirler. Başlangıçta kapalıdırlar: yalnızca ihtiyacınız olanları açın. Her biri PIN’inizi ister ve yalnızca var olan hizmet veya işlemleri kabul eder.',
    sinPin: 'İşlemleri açmak için önce bir PIN oluşturun.',
    irSeguridad: 'Güvenlik (PIN) bölümüne git',
    limite: 'Dakikada en fazla {n} işlem. Her komut ve PIN sonucu Olaylar’da kalır.',
    errorGuardar: 'İzinler kaydedilemedi',
    consultas: {
      estado: 'Hizmetlerin durumu',
      servicios: 'id’leriyle hizmetler ve işlemler',
      disco: 'Boş disk alanı',
      eventos: 'Botun son olayları',
      ayuda: 'Komut listesi',
      recuperar_pin: 'Kurtarma e-postanıza bir kod gönderir (asla sohbete değil)',
    },
    acciones: {
      encender: 'Bir hizmeti aç',
      apagar: 'Bir hizmeti kapat',
      reiniciar: 'Bir hizmeti yeniden başlat',
      detener_proceso: 'Bir proje işlemini durdur',
    },
  },
  seguridad: {
    pinTitulo: 'Uzaktan işlemlerin PIN’i',
    pinAyuda:
      'Telegram / WhatsApp’dan yapılan işlemler bu PIN’i ister. Yalnızca burada oluşturulur ve değiştirilir, asla sohbetten değil. Yalnızca şifreli bir parmak izi (scrypt) saklanır: kimse okuyamaz.',
    sinPin: 'Henüz PIN yok: uzaktan işlemler kullanılamaz.',
    conPin: 'PIN oluşturuldu. Kilitlenmeden önce {n} deneme hakkınız var.',
    pinNuevo: 'Yeni PIN',
    pinRepetir: 'PIN’i tekrar girin',
    pinActual: 'Mevcut PIN',
    pinFormato: '6 ile 12 rakam.',
    pinCorto: '8 veya daha fazla rakam önerilir: kısa bir PIN daha kolay tahmin edilir.',
    noCoinciden: 'PIN’ler eşleşmiyor.',
    crear: 'PIN oluştur',
    cambiar: 'PIN’i değiştir',
    quitar: 'PIN’i kaldır',
    quitarTitulo: 'PIN kaldırılsın mı?',
    quitarTexto: 'Uzaktan işlemler kapatılacak. Onaylamak için mevcut PIN’i girin.',
    creado: 'PIN oluşturuldu.',
    cambiado: 'PIN değiştirildi.',
    quitado: 'PIN kaldırıldı. Uzaktan işlemler kapatıldı.',
    error: 'PIN işlemi tamamlanamadı',
    bloqueoTitulo: 'Uzaktan işlemler kilitli',
    bloqueo:
      '5 kez yanlış PIN girildi. Sohbetten işlemler {hora} saatine kadar kilitli. Bir sonraki kilit daha uzun sürecek.',
    comoFunciona:
      '5 yanlış PIN’den sonra işlemler {minutos} dk kilitlenir (her seferinde iki katı). PIN içeren mesaj gelir gelmez sohbetten silinir.',
    olvidoTitulo: 'PIN’i mi unuttunuz?',
    olvidoConCorreo: '{correo} adresine bir kod gönderilecek. Yeni PIN ile birlikte buraya yazın.',
    enviarCodigo: 'Kodu gönder',
    codigo: 'E-postadaki kod',
    restablecer: 'PIN’i sıfırla',
    restablecerTitulo: 'PIN sıfırlansın mı?',
    restablecerTexto:
      'Eski PIN geçersiz olacak, kilit kaldırılacak ve Telegram / WhatsApp’a bildirilecek.',
    restablecido: 'PIN sıfırlandı.',
    codigoEnviado: 'Kod gönderildi. E-postanızı kontrol edin: 10 dakika geçerlidir.',
    correoTitulo: 'Kurtarma e-postası (isteğe bağlı)',
    correoAyuda:
      'PIN’i unutursanız sıfırlama kodu buraya gelir. E-posta bölümündeki bir SMTP sağlayıcısıyla şifreli bağlantı (TLS) üzerinden gönderilir; parolası bu bilgisayarda şifreli kalır.',
    correoVinculado: 'Bağlı: {correo} ({proveedor} ile).',
    sinProveedores: 'Önce E-posta bölümünde parolasıyla bir e-posta sağlayıcısı ayarlayın.',
    irCorreo: 'E-postayı aç',
    direccion: 'E-posta adresi',
    proveedor: 'SMTP sağlayıcısı',
    enviarVerificacion: 'Doğrulama kodu gönder',
    verificar: 'Doğrula',
    vincularTitulo: '{correo} adresine kod gönderilsin mi?',
    vincularTexto: '{proveedor} ile gerçek bir e-posta gönderilecek. Saatte en fazla 3 kod.',
    vinculado: 'Kurtarma e-postası bağlandı.',
    cambiarCorreo: 'E-postayı değiştir',
    quitarCorreo: 'E-postayı kaldır',
    quitarCorreoTitulo: 'Kurtarma e-postası kaldırılsın mı?',
    restantes: 'Bu saat içinde {n} kod daha isteyebilirsiniz.',
    autorizarAyuda:
      'E-postayı değiştirmek veya kaldırmak için mevcut PIN’inizi ya da {correo} adresine gönderilecek kodu yazın.',
    enviarCodigoActual: 'Mevcut e-postama kod gönder',
    codigoActual: 'Mevcut e-postadaki kod',
    cancelar: 'İptal',
  },
  q9: {
    pasos: {
      titulo: 'Başlarken',
      hecho: 'Tamam',
      pendiente: 'Bekliyor',
      token: 'Bot belirtecini yapıştırın',
      tokenSiguiente: '@BotFather’dan /newbot ile alın ve aşağıya yapıştırın.',
      encender: 'Botu açın',
      encenderSiguiente:
        '«{interruptor}» seçeneğini açın ve durum «{conectado}» olana kadar bekleyin.',
      start: '{bot} adresine /start gönderin',
      startSiguiente: 'Telegram’da botun sohbetini açın ve /start gönderin.',
      confirmar: 'Sohbeti uygulamada onaylayın',
      confirmarSiguiente: 'Aşağıda çıkan istekte «{aprobar}»ya tıklayın.',
      listo: 'Her şey hazır: bot yalnızca sizin sohbetinize yanıt verir.',
      abrirTelegram: 'Telegram’da aç',
      copiarStart: '/start kopyala',
      copiado: '/start kopyalandı',
      suBot: 'botunuz',
    },
    ignorado: '{usuario} kullanıcısından /start olmayan bir mesaj geldi: /start gönderin.',
    webhook: {
      titulo: 'Bu botun etkin bir webhook’u var',
      texto:
        'Telegram bu botun mesajlarını başka bir adrese teslim ediyor, bu yüzden WolfCore Dev onları okuyamıyor. Bot yalnızca WolfCore Dev içinse webhook’u kaldırın.',
      quitar: 'Webhook’u kaldır',
      confirmarTitulo: 'Webhook kaldırılsın mı?',
      confirmarTexto:
        'Bu webhook’u kullanan program veya hizmet artık bu botun mesajlarını almayacak. Bekleyen mesajlar silinmez.',
      quitado: 'Webhook kaldırıldı: bot yeniden dinliyor.',
    },
    comprobarToken: 'Belirteci denetle',
    enviarPrueba: 'Test mesajı gönder',
    pruebaEnviada: 'Test mesajı sohbetinize gönderildi.',
    pruebaSinChat: 'Test mesajı göndermek için bir sohbet eşleyin.',
    nube: {
      ayuda:
        'Güvenlik için, sohbet mesajlarının buluta gitmesine izin yalnızca burada verilir, asla Telegram’dan değil. Gizli bilgi koruması açık kalır.',
      permitir: 'Gönderime izin ver',
      retirar: 'İzni geri al',
      confirmarTitulo: 'Sohbet mesajları {proveedor} hizmetine gönderilsin mi?',
      confirmarTexto:
        'Telegram’da yazdıklarınız veya söyledikleriniz bilgisayarınızdan bu sağlayıcıya gider. İzni istediğiniz zaman geri alabilirsiniz.',
      pendiente: 'Siz izin verene kadar bot sohbette bunun uygulamada kabul edildiğini yanıtlar.',
    },
    voz: {
      titulo: 'Sesle yanıtla',
      ayuda:
        'Bot, metnin yanında yanıtı Yapay Zekâ › Ses bölümünde seçilen doğal sesle bu bilgisayarda oluşturulan sesli mesaj olarak da gönderebilir.',
      modos: {
        nunca: 'Asla',
        voz: 'Sesli mesajla yazıldığında',
        siempre: 'Her zaman',
      },
      usa: 'Ses: {voz}',
      sinNeuronal:
        'Yapay Zekâ › Ses bölümünde seçilen okuma sesi doğal bir ses değil: bot yalnızca metinle yanıt verir.',
      irVoz: 'Sesi Yapay Zekâ › Ses bölümünde seçin',
    },
    chat: {
      hoy: 'Bugün',
      ayer: 'Dün',
      entregado: 'Teslim edildi',
      notaVoz: 'Sesli mesaj',
      transcripcion: 'Döküm',
      sinAudio: 'Ses saklanmaz: yalnızca dökümü.',
      respuestaVoz: 'Sesli yanıt',
      avatar: 'Zen-Pas',
    },
    eventos: {
      copiarId: 'Id’yi kopyala',
      idCopiado: 'Id kopyalandı',
    },
  },
};
