import type { TextosP11b } from './es';

/** P11b (tr). Misma forma que `es.ts`. */
export const p11bTr: TextosP11b = {
  servicios: {
    titulo: 'Hizmetler',
    ayuda: 'Çalışmaya devam eden programlar: web sunucusu, PHP, veritabanları ve e-posta.',
    enMarcha: (n: number, total: number) => `Çalışan: ${n} / ${total}`,
    conError: (n: number) => `Sorunlu: ${n}`,
    conErrorAyuda:
      'Sorunlu her kart ne olduğunu söyler ve düzeltme ya da yeniden deneme düğmesini içerir.',
  },
  lenguajes: {
    titulo: 'Diller ve araçlar',
    ayuda:
      'Başlatılmaz veya durdurulmazlar: kurulunca hazırdırlar ve projeleriniz onları kendiliğinden kullanır.',
    contador: (n: number) => `Kurulu: ${n}`,
    vacioTitulo: 'Henüz kurulu dil yok',
    vacioTexto:
      'Projeniz Node.js, Python, Go veya başka bir dil kullanıyorsa onu “Kurulu değil” bölümünden kurun.',
    listo: 'Kullanıma hazır',
    versionActiva: 'Etkin sürüm',
    versionActivaAyuda: 'Yeni projelerin kullandığı sürüm.',
    instaladas: (n: number) => `Kurulu sürümler: ${n}`,
    cambiar: 'Sürümü değiştir',
    errorCarga: 'Hangi dillerin ve araçların kurulu olduğu okunamadı.',
    enSistema: 'Sistemde kurulu',
    versionSistema: 'Sistem sürümü',
    versionDesconocida: 'bilinmeyen sürüm',
    ruta: 'Yol',
    instalarGestionada: 'Yönetilen sürümü kur',
    notaSistema:
      'WolfCore Dev bunu algılar ama kurmaz veya değiştirmez. Yönetilen sürüm, sistemdekiyle yan yana durur.',
  },
  sinInstalar: {
    titulo: 'Kurulu değil',
    ayuda: 'İhtiyaç duyduğunuzda ekleyebilecekleriniz. “Kur” sizi sürüm seçimine götürür.',
    contador: (n: number) => `Kullanılabilir: ${n}`,
    lenguajes: 'Diller ve araçlar',
    instalando: (porcentaje: number) => `Kuruluyor… %${porcentaje}`,
    fallo: 'Kurulum tamamlanmadı.',
    dialogo: (nombre: string) => `${nombre} kur`,
    paraQue: {
      node: 'JavaScript projelerini çalıştırır: Vite, React, Vue, Next ve araçları.',
      python: 'Django, Flask veya FastAPI gibi Python projelerini çalıştırır.',
      java: 'Spring Boot gibi Java projelerini çalıştırır. Maven ve Gradle buna ihtiyaç duyar.',
      dotnet: 'ASP.NET Core gibi .NET projelerini çalıştırır ve derler.',
      go: 'Go ile yazılmış projeleri derler ve çalıştırır.',
      rust: 'Rust projelerini cargo ve rustup ile derler.',
      bun: 'JavaScript paketlerini çalıştırmak ve kurmak için Node.js’e hızlı bir alternatif.',
      deno: 'JavaScript ve TypeScript’i ön ayar gerektirmeden çalıştırır.',
      zig: 'Zig projelerini derler; C derleyicisi olarak da kullanılır.',
      kotlin: 'Kotlin projelerini derler. Java gerektirir.',
      dart: 'Dart projelerini çalıştırır ve derler.',
      ruby: 'Rails veya Jekyll gibi Ruby projelerini çalıştırır.',
      maven: 'pom.xml dosyası olan Java projelerini derler.',
      gradle: 'Gradle kullanan Java ve Kotlin projelerini derler.',
      composer:
        'Projelerinizin ihtiyaç duyduğu PHP paketlerini kurar (Laravel, Symfony…). PHP gerektirir.',
    },
  },
};
