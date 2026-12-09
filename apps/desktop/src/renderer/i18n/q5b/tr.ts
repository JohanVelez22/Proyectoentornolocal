import type { TextosQ5b } from './es';

/** Ronda Q5b (tr): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bTr: TextosQ5b = {
  agregar: {
    titulo: 'Hizmet ekle',
    descripcion: 'Burada henüz kurmadığınız hizmetler var. Bir sürüm seçin ve Kur’a basın.',
    otraVersion: 'Başka bir sürüm mü, sürümü değiştirmek mi?',
    irVersiones: 'Sürümlere git',
    todoInstalado: 'Kullanılabilir tüm hizmetler zaten kurulu.',
    paraQue: {
      nginx: 'Sitelerinizi tarayıcıda gösterir. Önerilen web sunucusudur.',
      php: 'Laravel veya WordPress gibi PHP ile yazılmış projeleri çalıştırır.',
      apache: 'Başka bir web sunucusu; projeniz .htaccess dosyaları kullanıyorsa işe yarar.',
      mysql: 'Projelerinizin verilerini saklar; PHP ile en çok kullanılan veritabanıdır.',
      mariadb: 'MySQL’in özgür alternatifi; neredeyse aynı projeler için uygundur.',
      postgresql: 'Gelişmiş veritabanı; Laravel, Django ve Node ile çok kullanılır.',
      redis: 'Önbellek, oturumlar ve iş kuyrukları için hızlı bellek.',
      mongodb: 'JSON benzeri veri saklayan projeler için belge veritabanı.',
      mongosh: 'MongoDB’yi sorgulamak ve yönetmek için terminal.',
      mailpit: 'Projenizin e-postalarını gerçekten göndermeden yakalar. Önerilir.',
      smtp4dev: 'Projenizin e-postaları için kendi penceresi olan test gelen kutusu.',
      inbucket: 'Projenizin e-postaları için tarayıcıdan kullanılan test gelen kutusu.',
      papercut: 'Projenizin e-postaları için Windows’a özel test gelen kutusu.',
      ollama: 'Yapay zekâ modellerini internet ve hesap olmadan bilgisayarınızda çalıştırır.',
      meilisearch: 'Projeniz için hızlı arama (örneğin Laravel Scout ile).',
      cloudflared: 'Projeyi başkalarına göstermek için geçici bir genel adres verir.',
      ngrok: 'Aynısı ngrok hesabınızla: denemek veya paylaşmak için genel adres.',
    },
  },
  pma: {
    abrir: 'phpMyAdmin’i aç',
    encenderMotor: 'phpMyAdmin’i açmak için MySQL veya MariaDB’yi açın.',
    sinProyectos: 'Henüz hiçbir proje MySQL veya MariaDB veritabanı kullanmıyor.',
  },
  iaLocal: {
    cualUso: 'Hangisini kullanayım?',
    cualUsoOllama: 'Ollama en basitidir: arka planda çalışır ve başlamak için önerilir.',
    cualUsoLmStudio:
      'LM Studio, kendi penceresi olan ve Hugging Face’ten GGUF modelleri kullanan bir uygulamadır.',
    motores: 'Yerel yapay zekâ motoru',
    estados: { encendido: 'Açık', apagado: 'Kapalı', noInstalado: 'Kurulu değil' },
    irAOllama: 'YZ › Yerel › Ollama’ya git',
    irALmStudio: 'YZ › Yerel › LM Studio’ya git',
  },
};
