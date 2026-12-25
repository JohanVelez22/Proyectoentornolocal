/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Tr: TextosR26 = {
  recorridos: {
    noMientrasCorre: 'Bir akış çalışırken silemezsiniz.',
    paraguas: {
      titulo: 'Projeyi denetle',
      funcionamiento: 'İşleyiş',
      seguridad: 'Güvenlik',
    },
    titulo: 'Senaryolar',
    intro:
      'Yerel sitenizi bir kişinin yapacağı gibi gezen testler: her adım bir ekran görüntüsü bırakır ve bir şey başarısız olursa hangi adımda olduğunu ve nasıl düzelteceğinizi size söyleriz.',
    aviso:
      'Yalnızca projenin yerel sitesine karşı çalıştırılır. Test kimlik bilgileri ayrı olarak şifrelenmiş biçimde saklanır, asla senaryo dosyasının içinde tutulmaz.',
    sinRecorridos: 'Bu projede henüz senaryo yok.',
    sinRecorridosNota:
      'Bir tane oluşturun ya da yapay zekâya anlatın. .wolfcore/recorridos içinde okunabilir .md dosyaları olarak kaydedilir; böylece projenizle birlikte sürümleyebilirsiniz.',
    paso: 'adım',
    pasos: 'adım',
    noSePudoLeer: 'Bu senaryo okunamadı',
    correr: 'Çalıştır',
    correrTodos: 'Tümünü çalıştır',
    nuevo: 'Yeni senaryo',
    generarIa: 'Yapay zekâ ile oluştur',
    probarIa: 'Yapay zekâ ile test et',
    ia: {
      describe: 'Test etmek istediğiniz akışı günlük dille anlatın',
      marcador:
        "Örneğin: /login'e git, e-posta ve parolayı yaz, «Giriş»e tıkla ve «Panel»in göründüğünü doğrula.",
      generar: 'Akış oluştur',
      generado: 'Akış oluşturuldu. İnceleyip deneyin.',
      errorGenerar: 'Akış oluşturulamadı. Daha ayrıntılı anlatmayı deneyin.',
      probar: 'Şimdi dene',
      probado: 'Akış test edilip kaydedildi. Gözden geçirin.',
      errorProbar: 'Test tamamlanamadı. Daha ayrıntılı açıklamayı deneyin.',
      avisoNubePaginas:
        'Yerel sayfalarınızın içeriği {proveedor} hizmetine gönderilecek. Devam edilsin mi?',
    },
    informeAgente: '«Yapay zekâ ile test» tarafından oluşturuldu',
    credenciales: {
      titulo: 'Projenin test kimlik bilgileri',
      descripcion:
        '«Yapay zekâ ile test» oturum açabilsin diye. Cihazınızda şifreli saklanır; yapay zekâ bunlara yalnızca adlarıyla başvurur, değeri asla görmez.',
      campo: 'Ad (örn. kullanıcı, parola)',
      valor: 'Değer',
      vacias: 'Henüz test kimlik bilgisi yok.',
    },
    detener: 'Durdur',
    borrar: 'Sil',
    confirmarBorrar: '«{nombre}» senaryosu silinsin mi? Test kimlik bilgileri de silinir.',
    corriendo: '«{nombre}» oynatılıyor…',
    pasoActual: 'Adım {n}',
    exito: 'Tüm adımlar geçti.',
    falloEn: '{n}. adımda başarısız oldu.',
    rechazado: 'Çalıştırılamadı: {motivo}',
    comoArreglar: 'Nasıl düzeltilir',
    descripcionPaso: {
      ir: '{ruta} adresine git',
      pulsar: '«{objetivo}» ögesine tıkla',
      escribir: '«{campo}» alanına yaz',
      escribirSecreto: '«{campo}» alanına bir test kimlik bilgisi yaz',
      verTexto: '«{texto}» ifadesinin göründüğünü doğrula',
      verEstado: 'Yanıt kodu {codigo} değerini doğrula',
      esperar: '{ms} ms bekle',
    },
    evidenciaTitulo: 'Ekran görüntüleri',
    borrarCapturas: 'Ekran görüntülerini sil',
    capturasBorradas: 'Ekran görüntüleri silindi.',
    copiarInforme: 'Raporu kopyala',
    informeCopiado: 'Rapor kopyalandı.',
    nombreNuevo: 'Yeni senaryo',
    nuevoCreado: 'Senaryo oluşturuldu. Adım eklemek için .wolfcore/recorridos içinde düzenleyin.',
    iaProximamente: 'Senaryolar için yapay zekâ yardımı tam da bu sürümde geliyor.',
  },
};
