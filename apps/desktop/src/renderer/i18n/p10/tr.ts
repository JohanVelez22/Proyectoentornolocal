import type { TextosP10 } from './es';

/** P10 (tr). Misma forma que `es.ts`. */
export const p10Tr: TextosP10 = {
  dominio: {
    etiqueta: 'Alan adı uzantısı',
    etiquetas: {
      reservado: 'önerilir, internette asla yoktur',
      loopback: 'her zaman bu bilgisayarda açılır',
      mdns: 'yerel ağ (yavaş olabilir)',
      hsts: 'yalnızca HTTPS, gerçek alan adını örter',
      publico: 'gerçek alan adı, internetteki siteyi örter',
    },
    avisos: {
      loopback:
        'Tarayıcılar .localhost’u her zaman bu bilgisayara yönlendirir: hosts dosyası başarısız olsa bile çalışır.',
      mdns: 'Windows ve macOS .local için önce ağa sorar (mDNS/Bonjour): ilk yükleme birkaç saniye sürebilir veya aynı adlı başka bir cihazla çakışabilir. Yavaş gelirse .test kullanın.',
      hsts: (dominio: string) =>
        `Tarayıcılar bu uzantıyı yalnızca HTTPS ile açar (HSTS ön yükleme listesi). Ayrıca internette de vardır: site var olduğu sürece ${dominio} bu bilgisayarda yerel kopyanızı açar.`,
      publico: (dominio: string) =>
        `Bu gerçek bir internet alan adıdır: bu site var olduğu sürece ${dominio} bu bilgisayarda gerçek site yerine yerel kopyanızı açar. Yalnızca bunu istiyorsanız kullanın.`,
      https:
        'HTTPS için WolfCore Dev bu alan adının tam kendisini (asla uzantının tamamını değil) sertifika yetkilisine ekler; Windows bir kez onay ister.',
    },
    confirmarPublico: (dominio: string) =>
      `${dominio} var olduğu sürece bu bilgisayarda gerçek siteyi örteceğini anlıyorum.`,
    ampliarTitulo: (dominio: string) => `${dominio} için HTTPS’in hazırlanması gerekiyor`,
    ampliarTexto:
      'Güvenlik için WolfCore Dev sertifika yetkilisi yalnızca .test, .localhost ve sizin tek tek onayladığınız alan adlarını imzalar. Bu arada site HTTP ile çalışır. Tıkladığınızda bu alan adını içeren yeni bir yetkili oluşturulur, Windows onay ister, sertifikalar yeniden verilir ve eskisi kaldırılır.',
    ampliar: 'Bu alan adı için HTTPS’i hazırla',
    caAmpliada: (dominio: string) => `${dominio} için HTTPS hazır.`,
    problemas: {
      vacio: 'Site için bir alan adı yazın.',
      largo: 'Alan adı çok uzun (en fazla 253 karakter).',
      etiqueta:
        'Yalnızca harf, rakam, tire ve nokta kullanın (aksan veya boşluk olmadan); noktalar arasındaki her bölüm 1 ile 63 karakter olmalı ve tireyle başlamamalı ya da bitmemelidir.',
      sinSufijo: (dominio: string) => `Uzantı eksik, örneğin ${dominio}.test.`,
      sufijoNumerico: 'Uzantı yalnızca rakamlardan oluşamaz.',
      reservado: (dominio: string) =>
        `${dominio} bilgisayarın kendisi tarafından kullanılıyor: başka bir ad seçin.`,
      confirmarPublico: (dominio: string) =>
        `${dominio} internette var: kullanmak için uzantının altındaki onayı işaretleyin.`,
    },
    ajustes: {
      titulo: 'Yeni sitelerin uzantısı',
      ayuda:
        'Proje oluştururken veya içe aktarırken önerilen uzantı. Her site düzenlenirken başka bir uzantı kullanabilir. Genel uzantılar (.com, .dev…) yalnızca site site ve onayla seçilir.',
      guardado: (sufijo: string) => `Yeni siteler .${sufijo} kullanacak.`,
    },
  },
  base: {
    titulo: 'Veritabanı',
    origen: (archivo: string) => `Projenin ${archivo} dosyasına göre (parola gösterilmez).`,
    servidor: (servidor: string, puerto: string) => `${servidor}, port ${puerto}`,
    tamano: (tamano: string) => `Boyut: ${tamano}`,
    estados: {
      existe: 'Var',
      noExiste: 'Yok',
      apagado: 'Sunucu kapalı',
      externa: 'Başka bir bilgisayarda',
      sinServidor: 'Sunucu yok',
    },
    explicaciones: {
      sinBase:
        'Bu proje veritabanı kullanmıyor: ne .env ne de bir wp-config.php veritabanı belirtiyor.',
      noExiste: (base: string) =>
        `Proje ${base} veritabanını gösteriyor ama sunucuda yok. Projenin bağlanabilmesi için oluşturun.`,
      apagado: 'Bu veritabanının sunucusu kapalı: kontrol etmek ve projeyi kullanmak için açın.',
      externa: (host: string) =>
        `Veritabanı başka bir bilgisayarda (${host}): WolfCore Dev onu yönetmez.`,
      sinServidor: (motor: string) =>
        `Projenin aradığı yerde WolfCore Dev’e ait bir ${motor} sunucusu yok. Hizmetler’den kurun veya .env’deki portu kontrol edin.`,
    },
    acciones: {
      abrir: 'Yöneticide aç',
      respaldar: 'Yedekle',
      encender: 'Sunucuyu aç',
      crear: 'Veritabanını oluştur',
      verEnBases: 'Veritabanları’nda gör',
    },
    creada: (base: string) => `${base} veritabanı oluşturuldu.`,
    columnaProyecto: 'Proje',
    sinProyecto: 'Proje yok',
    irAlProyecto: (proyecto: string) => `${proyecto} projesine git`,
    ayudaColumna: '.env veya wp-config.php dosyası bu veritabanını kullanan proje.',
  },
};
