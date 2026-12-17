import type { TextosR18 } from './es';

export const r18Tr: TextosR18 = {
  sinInstalar: {
    ayuda:
      'İhtiyaç duyduğunuzda ekleyebilecekleriniz. “En yenisini kur” onu burada indirir ve ilerlemeyi gösterir; “Sürüm seç” sizi tam listeye götürür.',
    ultima: 'En yenisini kur',
    elegir: 'Sürüm seç',
    buscando: 'En yeni sürüm aranıyor…',
    hecha: (v: string): string => `${v} sürümü kuruldu.`,
    sinHuella:
      'Yeni sürümlerin hiçbirinde güvenli bir sağlama toplamı yok: lütfen sürümü listeden kendiniz seçin.',
  },
  remoto: {
    texto:
      'Telefonunuzdan bildirim alın ve WolfCore Dev’i yönetin. Burada her kanalın bağlı olup olmadığını bir bakışta görürsünüz; ayarları Uzaktan kontrol ekranındadır.',
    telegram: 'Sohbetinizden bildirimler ve komutlar. Ücretsiz.',
    whatsapp: 'Yalnızca bildirimler, şirketinizin Meta hesabıyla.',
    waActivo: 'Bildirimler gönderiliyor',
    waApagado: 'Ayarlandı, bildirimler kapalı',
    waSinConfigurar: 'Ayarlanmadı',
    abrirWhatsapp: 'WhatsApp’ı aç',
  },
  edicion: {
    comparar: 'Her birinin neler içerdiğini karşılaştırmak için bir sürüm seçin.',
    incluyeHome: 'Windows Home neler içerir',
    teniaHome: 'Önceden Windows Home ile neleriniz vardı',
    si: 'Var',
    parte: 'Kısmen',
    no: 'Yok',
    home: {
      bitlocker: 'Yalnızca temel cihaz şifrelemesi; o da her bilgisayarda yok.',
      hyperv: 'Windows’un kendi sanal makineleri yok.',
      sandbox: 'Denemeler için kullan-at Windows yok.',
      remoto: 'Başka bilgisayarlara bağlanabilirsiniz ama bu bilgisayara kimse bağlanamaz.',
    },
  },
  temas: {
    ultimo: 'En az bir favori kalmalı',
    ayuda:
      'En fazla 5 temayı yıldızla işaretleyin: tema düğmesinde “Sistemi izle” ile birlikte görünürler.',
    conteo: (n: number, max: number): string => `Favoriler: ${n}/${max}`,
  },
  aislado: {
    nombre: 'Sanal makineler',
    descripcion: 'Kendi sisteminizi riske atmadan ayrı bir sistemde deneme yapmak için programlar.',
    intro:
      'Windows Sandbox yalnızca Windows’ta bulunur. Bu bilgisayarda aynısını bir sanal makineyle yapabilirsiniz: programları deneyip sonra silebileceğiniz ayrı bir sistem.',
    recomendado: 'Önerilen',
    web: 'Resmî site',
    comando: 'Kurmak için bu komutu terminale yapıştırın:',
    programas: {
      cajas: 'Linux’taki en kolay seçenek: sistemi indirir ve makineyi sizin için oluşturur.',
      virtManager: 'QEMU ve KVM için grafik yönetici; makine üzerinde daha fazla denetim sağlar.',
      virtualbox: 'Ücretsiz; Linux, macOS ve Windows’ta aynı şekilde çalışır.',
      utm: 'Ücretsiz ve basit; QEMU ile Apple’ın sanallaştırmasını kullanır.',
      parallels: 'Ücretli; macOS ile çok iyi bütünleşir.',
      vmware: 'Ücretsiz; indirmek için Broadcom hesabı ister.',
    },
  },
};
