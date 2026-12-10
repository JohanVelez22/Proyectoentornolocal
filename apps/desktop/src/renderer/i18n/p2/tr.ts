import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (tr). Misma forma que `es.ts`. */
export const p2Tr: TextosP2 = {
  motivos: {
    sinCambios: 'Kaydedilecek değişiklik yok.',
  },
  agentes: {
    quitarRegistro: 'Kaydı kaldır',
    estados: {
      huerfano:
        'WolfCore Dev, önceki bir kurulumdan kalma olarak hâlâ yapılandırmasında kayıtlı. Kullanmak için kurun ya da kaydı kaldırın.',
      instalable: "WolfCore Dev'in Node'u ile npm üzerinden kurulur.",
      winget: "Windows'un resmi yükleyicisi winget ile kurulur.",
      manual: 'Elle kurulur: rehber nasıl yapılacağını anlatır.',
      sinConectar: 'WolfCore Dev araçlarını kullanması için bağlayın.',
      conectado: 'Bağlı: WolfCore Dev araçlarını kullanıyor.',
    },
  },
  gestor: {
    compatibles:
      "SQL veritabanları Adminer ile açılır (MySQL, MariaDB ve PostgreSQL). Hizmetler'deki phpMyAdmin yalnızca MySQL ve MariaDB'yi açar.",
    sinGestor:
      'MongoDB bir web yöneticisinde açılmaz: Adminer ve phpMyAdmin yalnızca SQL veritabanlarıyla çalışır. mongosh veya MongoDB Compass kullanın.',
    instalarAdminer: "Adminer'ı kur",
    instalarPhp: "PHP'yi kur",
    encenderPhp: "PHP'yi başlat",
    encenderMotor: (m: string) => `${m} başlat`,
    motivos: {
      faltaPhp: 'Adminer PHP ile çalışır: veritabanlarını buradan açmak için bir PHP sürümü kurun.',
      noInstalado:
        "Veritabanlarını buradan açmak için Adminer'ı kurun: tek bir dosyadır ve ayar gerektirmez.",
      phpApagado: "Adminer PHP ile çalışır: veritabanlarını açmak için PHP'yi başlatın.",
    },
  },
  ftp: {
    redLocalSi: 'Açık: FTP sunucusu çalıştığı sürece ağınızdaki diğer cihazlar bağlanabilir.',
    redLocalNo: 'Kapalı: yalnızca bu bilgisayar bağlanabilir (127.0.0.1).',
    porProyecto: "Her proje erişimini Projeler'de açar.",
  },
  carga: {
    cargando: 'Yükleniyor…',
    tarde: 'Bu, normalden uzun sürüyor. Bekleyebilir veya iptal edebilirsiniz.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} dolu (%${p})`,
  },
};
