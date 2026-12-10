import type { TextosP10 } from './es';

/** P10 (id). Misma forma que `es.ts`. */
export const p10Id: TextosP10 = {
  dominio: {
    etiqueta: 'Ekstensi domain',
    etiquetas: {
      reservado: 'disarankan, tidak pernah ada di internet',
      loopback: 'selalu dibuka di komputer ini',
      mdns: 'jaringan lokal (bisa lambat)',
      hsts: 'hanya HTTPS, menutupi domain asli',
      publico: 'domain asli, menutupi situs di internet',
    },
    avisos: {
      loopback:
        'Peramban selalu mengirim .localhost ke komputer ini: tetap berfungsi meski file hosts gagal.',
      mdns: 'Windows dan macOS menanyakan .local ke jaringan lebih dulu (mDNS/Bonjour): pemuatan pertama bisa memakan beberapa detik atau bentrok dengan perangkat lain bernama sama. Jika terasa lambat, gunakan .test.',
      hsts: (dominio: string) =>
        `Peramban hanya membuka ekstensi ini dengan HTTPS (daftar pramuat HSTS). Ekstensi ini juga ada di internet: selama situs ada, ${dominio} akan membuka salinan lokal Anda di komputer ini.`,
      publico: (dominio: string) =>
        `Ini domain asli di internet: selama situs ini ada, ${dominio} akan membuka salinan lokal Anda di komputer ini, bukan situs aslinya. Gunakan hanya jika memang itu yang Anda inginkan.`,
      https:
        'Untuk HTTPS, WolfCore Dev menambahkan domain persis ini (bukan seluruh ekstensi) ke otoritas sertifikatnya; Windows akan meminta konfirmasi sekali.',
    },
    confirmarPublico: (dominio: string) =>
      `Saya mengerti bahwa ${dominio} akan menutupi situs asli di komputer ini selama masih ada.`,
    ampliarTitulo: (dominio: string) => `HTTPS untuk ${dominio} belum disiapkan`,
    ampliarTexto:
      'Demi keamanan, otoritas sertifikat WolfCore Dev hanya menandatangani .test, .localhost, dan domain yang Anda setujui satu per satu. Sementara itu situs berjalan dengan HTTP. Saat diklik, otoritas baru yang mencakup domain ini dibuat, Windows meminta konfirmasi, sertifikat diterbitkan ulang, dan yang lama dihapus.',
    ampliar: 'Siapkan HTTPS untuk domain ini',
    caAmpliada: (dominio: string) => `HTTPS untuk ${dominio} siap.`,
    problemas: {
      vacio: 'Tulis domain untuk situs.',
      largo: 'Domain terlalu panjang (maksimal 253 karakter).',
      etiqueta:
        'Gunakan hanya huruf, angka, tanda hubung, dan titik (tanpa aksen atau spasi); setiap bagian di antara titik 1 sampai 63 karakter dan tidak diawali atau diakhiri tanda hubung.',
      sinSufijo: (dominio: string) => `Ekstensi tidak ada, misalnya ${dominio}.test.`,
      sufijoNumerico: 'Ekstensi tidak boleh hanya berupa angka.',
      reservado: (dominio: string) =>
        `${dominio} dipakai oleh komputer itu sendiri: pilih nama lain.`,
      confirmarPublico: (dominio: string) =>
        `${dominio} ada di internet: centang konfirmasi di bawah ekstensi untuk memakainya.`,
    },
    ajustes: {
      titulo: 'Ekstensi situs baru',
      ayuda:
        'Ekstensi yang disarankan saat membuat atau mengimpor proyek. Setiap situs bisa memakai ekstensi lain saat diedit. Ekstensi publik (.com, .dev…) hanya dipilih per situs, dengan konfirmasi.',
      guardado: (sufijo: string) => `Situs baru akan memakai .${sufijo}.`,
    },
  },
  base: {
    titulo: 'Basis data',
    origen: (archivo: string) => `Menurut ${archivo} proyek (kata sandi tidak ditampilkan).`,
    servidor: (servidor: string, puerto: string) => `${servidor}, port ${puerto}`,
    tamano: (tamano: string) => `Ukuran: ${tamano}`,
    estados: {
      existe: 'Ada',
      noExiste: 'Tidak ada',
      apagado: 'Server mati',
      externa: 'Di komputer lain',
      sinServidor: 'Tanpa server',
    },
    explicaciones: {
      sinBase:
        'Proyek ini tidak memakai basis data: baik .env maupun wp-config.php tidak menyatakannya.',
      noExiste: (base: string) =>
        `Proyek menunjuk ke basis data ${base}, tetapi tidak ada di server. Buatlah agar proyek dapat terhubung.`,
      apagado: 'Server basis data ini mati: nyalakan untuk memeriksanya dan memakai proyek.',
      externa: (host: string) =>
        `Basis data ada di komputer lain (${host}): WolfCore Dev tidak mengelolanya.`,
      sinServidor: (motor: string) =>
        `Tidak ada server ${motor} WolfCore Dev di tempat proyek mencarinya. Pasang di Layanan atau periksa port di .env.`,
    },
    acciones: {
      abrir: 'Buka di pengelola',
      respaldar: 'Cadangkan',
      encender: 'Nyalakan server',
      crear: 'Buat basis data',
      verEnBases: 'Lihat di Basis data',
    },
    creada: (base: string) => `Basis data ${base} telah dibuat.`,
    columnaProyecto: 'Proyek',
    sinProyecto: 'Tanpa proyek',
    irAlProyecto: (proyecto: string) => `Ke proyek ${proyecto}`,
    ayudaColumna: 'Proyek yang .env atau wp-config.php-nya memakai basis data ini.',
  },
};
