import type { TextosR17 } from './es';

export const r17Id: TextosR17 = {
  zenpas: {
    ayuda:
      'Saya Zen-Pas, asisten WolfCore Dev. Anda bisa mengobrol tentang apa saja dan meminta sesuatu: “ingatkan saya menelepon Ana besok pukul 5”, “pasang timer 10 menit”, “catat beli kopi”. Saya menyiapkannya dan Anda mengonfirmasi dengan sebuah tombol.',
    nota: 'Menyiapkan pengingat, alarm, catatan, dan layanan; tidak ada yang dijalankan tanpa konfirmasi Anda.',
    listo: 'Sudah siap. Periksa lalu konfirmasi:',
    grupo: 'Tindakan yang diusulkan Zen-Pas',
    tipos: {
      recordatorio: 'Pengingat',
      evento: 'Acara kalender',
      alarma: 'Alarm',
      temporizador: 'Timer',
      nota: 'Catatan',
      herramienta: 'Buka alat',
      servicio: 'Layanan',
    },
    hacer: {
      recordatorio: 'Buat pengingat',
      evento: 'Buat acara',
      alarma: 'Buat alarm',
      temporizador: 'Mulai timer',
      nota: 'Simpan catatan',
      herramienta: 'Buka',
    },
    operaciones: {
      iniciar: 'Mulai',
      detener: 'Hentikan',
      reiniciar: 'Mulai ulang',
    },
    repite: {
      diaria: 'Setiap hari',
      semanal: 'Setiap minggu',
      mensual: 'Setiap bulan',
    },
    proximaVez: 'Berbunyi sekali, saat jam itu tiba berikutnya',
    duracion: (minutos: number) => `${minutos} mnt`,
    haciendo: 'Sebentar…',
    hecho: 'Selesai',
    estaEn: 'Ada di',
    ver: 'Lihat',
    descartar: 'Abaikan',
    descartada: 'Diabaikan: tidak ada yang dilakukan.',
    paso: 'Waktu itu sudah lewat. Minta lagi dengan waktu yang akan datang.',
    servicioAusente: 'Layanan itu belum terpasang.',
    instalar: 'Lihat apa yang belum terpasang',
  },
  sandbox: {
    windowsTexto:
      'Jika ingin mengaktifkannya sendiri, buka jendela Fitur Windows dan centang opsi ini:',
    guiaTitulo: 'Apa yang dicentang, langkah demi langkah',
    guiaMarque: 'Cari “Windows Sandbox” lalu centang kotaknya. Tidak perlu mencentang yang lain.',
    guiaSiGris: 'Jika kotaknya abu-abu, aktifkan dulu virtualisasi di BIOS atau UEFI komputer.',
  },
  ia: {
    configurarPasos: 'Atur langkah demi langkah',
    ocultarPasos: 'Sembunyikan langkah',
    pasosOmni: 'Mengatur OmniRoute, langkah demi langkah',
    segunLmStudio: 'Menurut LM Studio.',
    estimadoNombre: 'Diperkirakan dari nama model.',
  },
  motores: {
    titulo: 'Mesin kontainer',
    descripcion: {
      docker:
        'Paling banyak dipakai dan paling lengkap dokumentasinya. Docker Desktop sudah menyertakan Compose.',
      podman: 'Bebas dan ringan. Tidak perlu akun maupun layanan yang selalu aktif.',
    },
    enUso: 'Yang sedang Anda pakai',
    usar: (motor: string) => `Pakai ${motor}`,
    instalar: (motor: string) => `Pasang ${motor} langkah demi langkah`,
    ponerEnMarcha: 'Jalankan',
  },
  inicio: {
    pasos: {
      servidor: 'Program yang menampilkan halaman Anda di komputer ini.',
      stack: 'Bahasa dan basis data yang dipakai proyek Anda.',
      https: 'Gembok peramban, juga di lokal.',
      sitio: 'Halaman milik Anda untuk memastikan semuanya berfungsi.',
    },
    siguiente: 'Langkah berikutnya',
    pendiente: 'Tertunda',
  },
  edicion: {
    titulo: 'Dari Windows Home ke Windows Pro',
    actual: 'Yang Anda miliki sekarang',
    paraCasa: 'Untuk di rumah',
    paraTrabajar: 'Untuk bekerja dan memprogram',
    queGana: 'Yang ditambahkan Windows Pro',
    yaTiene: 'Yang sudah bisa Anda pakai dengan Windows Pro',
    ventajas: {
      bitlocker: 'Mengenkripsi disk: jika komputer dicuri, berkas Anda tidak terbaca.',
      hyperv: 'Mesin virtual yang disertakan di Windows.',
      sandbox: 'Windows sekali pakai untuk mencoba program tanpa risiko.',
      remoto: 'Masuk ke komputer ini dari komputer lain.',
    },
    pasoCambiar: 'Ubah edisi',
    pasoActivar: 'Aktifkan Windows Pro',
  },
  telegramAgenda: 'Pengingat, catatan, dan alarm: membuat, mengubah, dan menghapus',
};
