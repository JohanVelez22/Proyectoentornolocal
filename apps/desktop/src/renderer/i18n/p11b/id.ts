import type { TextosP11b } from './es';

/** P11b (id). Misma forma que `es.ts`. */
export const p11bId: TextosP11b = {
  servicios: {
    titulo: 'Layanan',
    ayuda: 'Program yang tetap berjalan: server web, PHP, basis data, dan surel.',
    enMarcha: (n: number, total: number) => `Berjalan: ${n} dari ${total}`,
    conError: (n: number) => `Bermasalah: ${n}`,
    conErrorAyuda:
      'Setiap kartu yang bermasalah menjelaskan apa yang terjadi dan menyediakan tombol untuk memperbaiki atau mencoba lagi.',
  },
  lenguajes: {
    titulo: 'Bahasa dan alat',
    ayuda:
      'Tidak perlu dinyalakan atau dihentikan: siap dipakai setelah dipasang dan proyek Anda menggunakannya sendiri.',
    contador: (n: number) => `Terpasang: ${n}`,
    vacioTitulo: 'Belum ada bahasa yang terpasang',
    vacioTexto:
      'Jika proyek Anda memakai Node.js, Python, Go, atau bahasa lain, pasang dari “Belum terpasang”.',
    listo: 'Siap dipakai',
    versionActiva: 'Versi aktif',
    versionActivaAyuda: 'Versi yang dipakai proyek baru.',
    instaladas: (n: number) => `Versi terpasang: ${n}`,
    cambiar: 'Ganti versi',
    errorCarga: 'Tidak dapat membaca bahasa dan alat apa saja yang terpasang.',
    enSistema: 'Terpasang di sistem',
    versionSistema: 'Versi sistem',
    versionDesconocida: 'versi tidak diketahui',
    ruta: 'Lokasi',
    instalarGestionada: 'Pasang versi terkelola',
    notaSistema:
      'WolfCore Dev mendeteksinya, tetapi tidak memasang atau mengubahnya. Versi terkelola berjalan berdampingan dengan versi sistem.',
  },
  sinInstalar: {
    titulo: 'Belum terpasang',
    ayuda: 'Yang dapat Anda tambahkan saat diperlukan. “Pasang” membawa Anda ke pemilihan versi.',
    contador: (n: number) => `Tersedia: ${n}`,
    lenguajes: 'Bahasa dan alat',
    instalando: (porcentaje: number) => `Memasang… ${porcentaje}%`,
    fallo: 'Pemasangan tidak selesai.',
    dialogo: (nombre: string) => `Pasang ${nombre}`,
    paraQue: {
      node: 'Menjalankan proyek JavaScript: Vite, React, Vue, Next, dan alat-alatnya.',
      python: 'Menjalankan proyek Python seperti Django, Flask, atau FastAPI.',
      java: 'Menjalankan proyek Java seperti Spring Boot. Maven dan Gradle membutuhkannya.',
      dotnet: 'Menjalankan dan mengompilasi proyek .NET seperti ASP.NET Core.',
      go: 'Mengompilasi dan menjalankan proyek yang ditulis dengan Go.',
      rust: 'Mengompilasi proyek Rust dengan cargo dan rustup.',
      bun: 'Alternatif cepat untuk Node.js guna menjalankan dan memasang paket JavaScript.',
      deno: 'Menjalankan JavaScript dan TypeScript tanpa konfigurasi.',
      zig: 'Mengompilasi proyek Zig; juga berfungsi sebagai kompiler C.',
      kotlin: 'Mengompilasi proyek Kotlin. Membutuhkan Java.',
      dart: 'Menjalankan dan mengompilasi proyek Dart.',
      ruby: 'Menjalankan proyek Ruby seperti Rails atau Jekyll.',
      maven: 'Membangun proyek Java yang memiliki berkas pom.xml.',
      gradle: 'Membangun proyek Java dan Kotlin yang memakai Gradle.',
      composer:
        'Memasang paket PHP yang dibutuhkan proyek Anda (Laravel, Symfony…). Membutuhkan PHP.',
    },
  },
};
