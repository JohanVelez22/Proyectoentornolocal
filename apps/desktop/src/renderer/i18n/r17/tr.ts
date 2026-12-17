import type { TextosR17 } from './es';

export const r17Tr: TextosR17 = {
  zenpas: {
    ayuda:
      'Ben WolfCore Dev’in yardımcısı Zen-Pas. Benimle her konuda konuşabilir ve bir şeyler isteyebilirsiniz: “yarın 17.00’de Ana’yı aramayı hatırlat”, “10 dakikalık zamanlayıcı kur”, “kahve almayı not et”. Ben hazırlarım, siz bir düğmeyle onaylarsınız.',
    nota: 'Hatırlatıcı, alarm, not ve hizmetleri hazırlar; siz onaylamadan hiçbir şey yapılmaz.',
    listo: 'Hazır. Kontrol edip onaylayın:',
    grupo: 'Zen-Pas’ın önerdiği işlem',
    tipos: {
      recordatorio: 'Hatırlatıcı',
      evento: 'Takvim etkinliği',
      alarma: 'Alarm',
      temporizador: 'Zamanlayıcı',
      nota: 'Not',
      herramienta: 'Aracı aç',
      servicio: 'Hizmet',
    },
    hacer: {
      recordatorio: 'Hatırlatıcı oluştur',
      evento: 'Etkinlik oluştur',
      alarma: 'Alarm oluştur',
      temporizador: 'Zamanlayıcıyı başlat',
      nota: 'Notu kaydet',
      herramienta: 'Aç',
    },
    operaciones: {
      iniciar: 'Başlat',
      detener: 'Durdur',
      reiniciar: 'Yeniden başlat',
    },
    repite: {
      diaria: 'Her gün',
      semanal: 'Her hafta',
      mensual: 'Her ay',
    },
    proximaVez: 'Saat bir sonraki kez bu olduğunda bir kez çalar',
    duracion: (minutos: number) => `${minutos} dk`,
    haciendo: 'Bir saniye…',
    hecho: 'Tamam',
    estaEn: 'Yeri:',
    ver: 'Göster',
    descartar: 'Vazgeç',
    descartada: 'Vazgeçildi: hiçbir şey yapılmadı.',
    paso: 'Bu saat geçti. İleri bir saatle yeniden isteyin.',
    servicioAusente: 'Bu hizmet kurulu değil.',
    instalar: 'Kurulması gerekenleri gör',
  },
  sandbox: {
    windowsTexto:
      'Kendiniz açmak isterseniz Windows Özellikleri penceresini açın ve bu seçeneği işaretleyin:',
    guiaTitulo: 'Neyi işaretlemeli, adım adım',
    guiaMarque:
      '“Windows Korumalı Alanı”nı (İngilizce “Windows Sandbox”) bulup kutusunu işaretleyin. Başka bir şey işaretlemeniz gerekmez.',
    guiaSiGris: 'Kutu griyse önce bilgisayarın BIOS veya UEFI ayarlarında sanallaştırmayı açın.',
  },
  ia: {
    configurarPasos: 'Adım adım ayarla',
    ocultarPasos: 'Adımları gizle',
    pasosOmni: 'OmniRoute’u adım adım ayarlama',
    segunLmStudio: 'LM Studio’ya göre.',
    estimadoNombre: 'Model adından tahmin edildi.',
  },
  motores: {
    titulo: 'Konteyner motorları',
    descripcion: {
      docker: 'En yaygın ve en çok belgelenmiş olanı. Docker Desktop, Compose’u içerir.',
      podman: 'Özgür ve hafif. Ne hesap ne de sürekli açık bir hizmet ister.',
    },
    enUso: 'Kullandığınız bu',
    usar: (motor: string) => `${motor} kullan`,
    instalar: (motor: string) => `${motor} için adım adım kurulum`,
    ponerEnMarcha: 'Çalıştır',
  },
  inicio: {
    pasos: {
      servidor: 'Sayfalarınızı bu bilgisayarda gösteren program.',
      stack: 'Projelerinizin kullandığı dil ve veritabanı.',
      https: 'Tarayıcı kilidi, yerelde de.',
      sitio: 'Her şeyin çalıştığını görmek için size ait bir sayfa.',
    },
    siguiente: 'Sıradaki adım',
    pendiente: 'Bekliyor',
  },
  edicion: {
    titulo: 'Windows Home’dan Windows Pro’ya',
    actual: 'Şu anki sürümünüz',
    paraCasa: 'Evde kullanım için',
    paraTrabajar: 'Çalışmak ve programlamak için',
    queGana: 'Windows Pro ne ekler',
    yaTiene: 'Windows Pro ile şimdiden kullanabilecekleriniz',
    ventajas: {
      bitlocker: 'Diski şifreler: bilgisayar çalınsa da dosyalarınız okunamaz.',
      hyperv: 'Windows’a dahil sanal makineler.',
      sandbox: 'Programları risksiz denemek için tek kullanımlık Windows.',
      remoto: 'Bu bilgisayara başka bir bilgisayardan girin.',
    },
    pasoCambiar: 'Sürümü değiştir',
    pasoActivar: 'Windows Pro’yu etkinleştir',
  },
  telegramAgenda: 'Hatırlatıcılar, notlar ve alarmlar: oluşturma, değiştirme ve silme',
};
