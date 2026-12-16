import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (tr). Misma forma que `es.ts`. */
export const p3Tr: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `Adım ${n} / ${total}`,
    numero: (n: number) => `Adım ${n}: `,
    hechosDe: (n: number, total: number) => `${total} adımdan ${n} tanesi tamamlandı`,
    completo: 'Her şey hazır',
    comprobar: 'Yeniden denetle',
    progreso: 'Kılavuzun ilerlemesi',
    opcional: 'İsteğe bağlı',
    estados: {
      pendiente: 'Bekliyor',
      ahora: 'Sırada bu adım var',
      'en-curso': 'Sürüyor',
      hecho: 'Tamamlandı',
      error: 'Bir sorun var',
      reinicio: 'Yeniden başlatma gerekiyor',
    },
    motivoBloqueado: (n: number, titulo: string) => `Önce ${n}. adımı tamamlayın: ${titulo}.`,
    necesitaReinicio:
      'Bu adımı bitirmek için bilgisayarı yeniden başlatın. Döndüğünüzde bu kılavuz kaldığı yerden devam eder.',
    anuncio: (n: number, titulo: string, estado: string) => `Adım ${n}, ${titulo}: ${estado}.`,
    siguiente: (n: number, titulo: string) => `Şimdi ${n}. adım: ${titulo}.`,
  },
  wsl: {
    titulo: 'WSL kurulum kılavuzu',
    activar: {
      titulo: 'Windows’ta WSL’yi etkinleştirin',
      explicacion:
        'WSL, Windows’tan çıkmadan Linux kullanmanızı sağlayan Windows bileşenidir. Yalnızca bir kez etkinleştirilir ve Windows yönetici izni ister.',
      hecho: 'WSL, Windows’ta etkin.',
      requisitos: 'Bilgisayarınızda denetlenenler',
    },
    reiniciar: {
      titulo: 'Bilgisayarı yeniden başlatın',
      explicacion:
        'Windows, WSL’yi etkinleştirmeyi yeniden başlatmada tamamlar. Bilgisayar asla kendiliğinden yeniden başlamaz: ne zaman olacağına siz karar verirsiniz.',
      hecho: 'Yeniden başlatmaya gerek yok: WSL zaten yanıt veriyor.',
    },
    distro: {
      titulo: 'Bir Linux dağıtımı kurun',
      explicacion:
        'Dağıtım, kullanacağınız Linux’tur. Hangisini seçeceğinizi bilmiyorsanız en yaygını Ubuntu’dur.',
      hecho: (distro: string) => `Kuruldu: ${distro}.`,
      accion: 'Dağıtımı kur…',
      elija: 'Listeden bir dağıtım seçin.',
    },
    usuario: {
      titulo: 'Linux kullanıcınızı oluşturun',
      explicacion:
        'Linux ilk açıldığında sizden yeni bir kullanıcı adı ve parola ister. Windows’takilerle aynı olmaları gerekmez.',
      hecho: (distro: string) => `${distro} için kullanıcı zaten var.`,
      abrir: (distro: string) => `Kullanıcıyı oluşturmak için ${distro} dağıtımını aç`,
      pasos:
        'Bir terminal açılacak. Küçük harflerle bir kullanıcı adı yazın, Enter’a basın ve parolayı iki kez yazın: yazarken görünmez, bu normaldir. Sonra buraya dönüp “Yeniden denetle” düğmesine basın.',
      desconocido:
        'Kullanıcının zaten var olup olmadığı denetlenemedi. Terminal açıldığında bir kullanıcı oluşturmanızı istemiyorsa bu adım zaten tamamlanmıştır.',
    },
    comprobar: {
      titulo: 'Çalıştığını denetleyin',
      explicacion:
        'Yanıt verdiğini doğrulamak için bir Linux terminali açın. İstediğiniz zaman buradan açabilirsiniz.',
    },
  },
  sandbox: {
    titulo: 'Windows Sandbox kılavuzu',
    requisitos: {
      titulo: 'Bilgisayarınızı denetleyin',
      explicacion:
        'Windows Sandbox için Windows Pro, Enterprise veya Education ve açık işlemci sanallaştırması gerekir.',
      hecho: 'Bilgisayarınız Windows Sandbox’ı kullanabilir.',
      hechoProducto: (producto: string) => `${producto}, Windows Sandbox’ı kullanabilir.`,
    },
    activar: {
      titulo: 'Özelliği etkinleştirin',
      explicacion:
        'Windows’unuzda bulunur ama kapalıdır. Yalnızca bir kez açılır ve Windows yönetici izni ister.',
      hecho: 'Özellik etkin.',
      noActivable:
        'Windows sürümünüzün Windows Sandbox içerdiği doğrulanamadı; bu nedenle buradan etkinleştirme sunulmuyor. “Windows Özellikleri” penceresinde “Windows Korumalı Alanı” seçeneğini işaretleyerek kendiniz etkinleştirebilirsiniz.',
    },
    reiniciar: {
      titulo: 'Bilgisayarı yeniden başlatın',
      explicacion:
        'Windows, Windows Sandbox kurulumunu yeniden başlatmada tamamlar. Bilgisayar asla kendiliğinden yeniden başlamaz: ne zaman olacağına siz karar verirsiniz.',
      hecho: 'Yeniden başlatmaya gerek yok.',
    },
    abrir: {
      titulo: 'Windows Sandbox’ı açın',
      explicacion:
        'Boş bir Windows ya da bir klasörünüzü içeren bir Windows seçip açın. Kapattığınızda içeride olan her şey silinir.',
      hecho: 'Windows Sandbox açılmaya hazır.',
    },
  },
  ohMyPosh: {
    titulo: 'Terminali kişiselleştirme kılavuzu',
    politica: {
      titulo: 'PowerShell’in profilinizi yüklemesine izin verin',
      explicacion:
        'Profil, PowerShell’in açılırken okuduğu bir dosyadır; tema orada etkinleştirilir. Windows bu dosyayı okumayacak şekilde ayarlıdır: yalnızca kullanıcınız için bir kez izin vermeniz gerekir.',
      hecho: 'PowerShell artık profilinizi yükleyebilir.',
      desconocido:
        'Bu ayar okunamadı. Diğer adımlarla devam edin; sonunda temayı görmezseniz buraya dönün.',
    },
    programa: {
      titulo: 'Oh My Posh’u kurun',
      explicacion:
        'Terminal satırını renkler ve simgelerle çizen programdır. Resmî sayfasından indirilir ve kullanılmadan önce doğrulanır.',
    },
    fuente: {
      titulo: 'Simgeli bir yazı tipi kurun',
      explicacion:
        'Tema simgeleri “Nerd Font” türünde bir yazı tipi gerektirir. Bu olmadan simgeler yerine kutular görünür.',
    },
    perfil: {
      titulo: 'Bir tema seçip uygulayın',
      explicacion:
        'Bir tema seçin ve profilinize yazılacak tam değişikliği önceden görün. Geri dönmek isterseniz diye bir kopya saklanır.',
      hecho: (tema: string) => `Profilinize uygulanan tema: ${tema}.`,
    },
    resultado: {
      titulo: 'Sonucu görün',
      explicacion:
        'Temayı görmek için yeni bir terminal açın. Renkleri ve yazı tipini de buradan ayarlayabilirsiniz.',
      hecho: 'Her şey uygulandı: görmek için yeni bir terminal açın.',
    },
  },
  contenedores: {
    titulo: 'Kapsayıcılara başlangıç kılavuzu',
    abrirGuia: 'Kurulum kılavuzu',
    cerrarGuia: 'Kılavuzu gizle',
    motor: {
      titulo: 'Motoru seçin',
      explicacion: 'Motor, kapsayıcıları oluşturan ve çalıştıran programdır. Bir tane yeterlidir.',
      podmanTexto:
        'Ücretsiz ve açık kaynaklıdır, şirketlerde de. Hafiftir ve sürekli çalışan bir program bırakmaz.',
      dockerTexto:
        'En bilineni; kendi denetim penceresi vardır. Kişisel kullanım için ücretsizdir; büyük şirketlerin ücretli lisansa ihtiyacı vardır.',
      recomendado: 'Önerilen',
      yaInstalado: 'Zaten kurulu',
      recomendacionPodman: 'Docker Desktop’ınız yoksa Podman’ı öneririz.',
      recomendacionDocker: 'Docker Desktop zaten kurulu: en kolayı onunla devam etmektir.',
      hecho: (motor: string) => `Seçilen motor: ${motor}.`,
      elegir: (motor: string) => `${motor} kullan`,
    },
    instalar: {
      titulo: (motor: string) => `${motor} kurulumu`,
      tituloSinMotor: 'Motoru kurun',
      explicacion:
        'Windows’un resmî yükleyicisi winget ile kurulur; winget, indirilen dosyayı çalıştırmadan önce SHA-256 parmak izini doğrular. Windows yönetici izni ister.',
      hecho: (motor: string) => `${motor} kurulu.`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} kurulu.`,
      accion: (motor: string) => `${motor} kur`,
      despues:
        'Bittiğinde “Yeniden denetle” düğmesine basın. Hâlâ görünmüyorsa WolfCore Dev’i kapatıp yeniden açın.',
      paginaOficial: 'Resmî sayfayı aç',
    },
    maquina: {
      titulo: 'İlk makineyi oluşturun',
      tituloDocker: 'Docker Desktop’ı başlatın',
      explicacion:
        'Windows’ta kapsayıcılar Linux programlarıdır. Podman bunları bir “makine” içinde çalıştırır: bilgisayarınızda yaşayan küçük bir Linux. Yalnızca bir kez oluşturulur ve yaklaşık 1 GB indirir.',
      explicacionDocker:
        'Docker Desktop’ı Başlat menüsünden açın ve çalıştığını bildirene kadar bekleyin. İlk seferde koşullarını kabul etmenizi ister. Sonra “Yeniden denetle” düğmesine basın.',
      hecho: 'Podman makinesi açık.',
      hechoDocker: 'Docker Desktop çalışıyor.',
    },
    prueba: {
      titulo: 'Bir kapsayıcıyla deneyin',
      explicacion:
        'Selam verip kendini silen çok küçük bir sınama kapsayıcısı indirilir. Yanıt verirse her şey çalışıyor demektir.',
      accion: 'Sınama kapsayıcısını çalıştır',
      repetir: 'Sınamayı yinele',
      confirmarTitulo: 'Sınama kapsayıcısı çalıştırılsın mı?',
      confirmar: (imagen: string) =>
        `Resmî “${imagen}” görüntüsü indirilecek ve bir kez çalıştırılacak. Kapsayıcı bittiğinde kendini siler; görüntü bilgisayarınızda kalır ve çok az yer kaplar.`,
      hecho: 'Sınama kapsayıcısı yanıt verdi: her şey çalışıyor.',
      salida: 'Kapsayıcının söylediği:',
      fallo:
        'Sınama kapsayıcısı çalıştırılamadı. İnternet bağlantınızı denetleyip yeniden deneyin.',
      comando: 'Kendiniz çalıştırmayı tercih ederseniz eşdeğer komut:',
    },
  },
};
