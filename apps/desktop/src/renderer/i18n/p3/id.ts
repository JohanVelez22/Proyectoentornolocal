import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (id). Misma forma que `es.ts`. */
export const p3Id: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `Langkah ${n} dari ${total}`,
    numero: (n: number) => `Langkah ${n}: `,
    hechosDe: (n: number, total: number) => `${n} dari ${total} langkah selesai`,
    completo: 'Semua siap',
    comprobar: 'Periksa lagi',
    progreso: 'Kemajuan panduan',
    opcional: 'Opsional',
    estados: {
      pendiente: 'Menunggu',
      ahora: 'Sekarang giliran ini',
      'en-curso': 'Sedang berjalan',
      hecho: 'Selesai',
      error: 'Ada masalah',
      reinicio: 'Perlu mulai ulang',
    },
    motivoBloqueado: (n: number, titulo: string) => `Selesaikan dulu langkah ${n}: ${titulo}.`,
    necesitaReinicio:
      'Mulai ulang komputer untuk menyelesaikan langkah ini. Saat Anda kembali, panduan ini berlanjut dari tempat terakhir.',
    anuncio: (n: number, titulo: string, estado: string) => `Langkah ${n}, ${titulo}: ${estado}.`,
    siguiente: (n: number, titulo: string) => `Sekarang giliran langkah ${n}: ${titulo}.`,
  },
  wsl: {
    titulo: 'Panduan memasang WSL',
    activar: {
      titulo: 'Aktifkan WSL di Windows',
      explicacion:
        'WSL adalah bagian Windows yang memungkinkan Anda memakai Linux tanpa keluar dari Windows. Diaktifkan sekali saja, dan Windows akan meminta izin administrator.',
      hecho: 'WSL sudah aktif di Windows.',
      requisitos: 'Yang diperiksa di komputer Anda',
    },
    reiniciar: {
      titulo: 'Mulai ulang komputer',
      explicacion:
        'Windows menyelesaikan pengaktifan WSL saat mulai ulang. Komputer tidak pernah mulai ulang sendiri: Anda yang menentukan kapan.',
      hecho: 'Tidak perlu mulai ulang: WSL sudah merespons.',
    },
    distro: {
      titulo: 'Pasang distribusi Linux',
      explicacion:
        'Distribusi adalah Linux yang akan Anda pakai. Jika tidak tahu harus memilih yang mana, Ubuntu adalah yang paling umum.',
      hecho: (distro: string) => `Terpasang: ${distro}.`,
      accion: 'Pasang distribusi…',
      elija: 'Pilih distribusi dari daftar.',
    },
    usuario: {
      titulo: 'Buat pengguna Linux Anda',
      explicacion:
        'Saat pertama kali dibuka, Linux meminta nama pengguna dan kata sandi baru. Tidak harus sama dengan yang di Windows.',
      hecho: (distro: string) => `${distro} sudah punya pengguna.`,
      abrir: (distro: string) => `Buka ${distro} untuk membuat pengguna`,
      pasos:
        'Sebuah terminal akan terbuka. Ketik nama pengguna dengan huruf kecil, tekan Enter, lalu ketik kata sandi dua kali: kata sandi tidak terlihat saat diketik, itu normal. Setelah itu kembali ke sini dan tekan “Periksa lagi”.',
      desconocido:
        'Tidak dapat memeriksa apakah pengguna sudah ada. Jika terminal tidak meminta Anda membuatnya saat dibuka, langkah ini sudah selesai.',
    },
    comprobar: {
      titulo: 'Periksa apakah berfungsi',
      explicacion:
        'Buka terminal Linux untuk memastikan ia merespons. Dari sini Anda dapat membukanya kapan saja.',
    },
  },
  sandbox: {
    titulo: 'Panduan Windows Sandbox',
    requisitos: {
      titulo: 'Periksa komputer Anda',
      explicacion:
        'Windows Sandbox memerlukan Windows Pro, Enterprise, atau Education dan virtualisasi prosesor yang menyala.',
      hecho: 'Komputer Anda dapat memakai Windows Sandbox.',
      hechoProducto: (producto: string) => `${producto} dapat memakai Windows Sandbox.`,
    },
    activar: {
      titulo: 'Aktifkan fiturnya',
      explicacion:
        'Fitur ini sudah termasuk dalam Windows Anda, tetapi dimatikan. Dinyalakan sekali saja, dan Windows akan meminta izin administrator.',
      hecho: 'Fitur sudah aktif.',
      noActivable:
        'Tidak dapat memastikan bahwa edisi Windows Anda menyertakan Windows Sandbox, jadi pengaktifan dari sini tidak ditawarkan. Anda dapat mengaktifkannya sendiri di “Fitur Windows” dengan mencentang “Windows Sandbox”.',
    },
    reiniciar: {
      titulo: 'Mulai ulang komputer',
      explicacion:
        'Windows menyelesaikan pemasangan Windows Sandbox saat mulai ulang. Komputer tidak pernah mulai ulang sendiri: Anda yang menentukan kapan.',
      hecho: 'Tidak perlu mulai ulang.',
    },
    abrir: {
      titulo: 'Buka Windows Sandbox',
      explicacion:
        'Pilih Windows kosong atau yang berisi salah satu folder Anda, lalu buka. Saat ditutup, semua yang terjadi di dalamnya dihapus.',
      hecho: 'Windows Sandbox siap dibuka.',
    },
  },
  ohMyPosh: {
    titulo: 'Panduan menyesuaikan terminal',
    politica: {
      titulo: 'Izinkan PowerShell memuat profil Anda',
      explicacion:
        'Profil adalah berkas yang dibaca PowerShell saat dibuka; di situlah tema diaktifkan. Windows diatur agar tidak membacanya: Anda perlu mengizinkannya sekali, hanya untuk pengguna Anda.',
      hecho: 'PowerShell kini dapat memuat profil Anda.',
      desconocido:
        'Pengaturan ini tidak dapat dibaca. Lanjutkan dengan langkah lain; jika pada akhirnya tema tidak terlihat, kembali ke sini.',
    },
    programa: {
      titulo: 'Pasang Oh My Posh',
      explicacion:
        'Ini adalah program yang menggambar baris terminal dengan warna dan ikon. Diunduh dari halaman resminya dan diperiksa sebelum dipakai.',
    },
    fuente: {
      titulo: 'Pasang fon dengan ikon',
      explicacion:
        'Ikon tema memerlukan fon berjenis “Nerd Font”. Tanpa fon itu, yang terlihat adalah kotak, bukan ikon.',
    },
    perfil: {
      titulo: 'Pilih tema dan terapkan',
      explicacion:
        'Pilih tema dan lihat dulu perubahan persis yang akan ditulis ke profil Anda. Salinan disimpan jika Anda ingin kembali.',
      hecho: (tema: string) => `Tema diterapkan di profil Anda: ${tema}.`,
    },
    resultado: {
      titulo: 'Lihat hasilnya',
      explicacion:
        'Buka terminal baru untuk melihat tema. Di sini Anda juga dapat mengatur warna dan huruf.',
      hecho: 'Semua sudah diterapkan: buka terminal baru untuk melihatnya.',
    },
  },
  contenedores: {
    titulo: 'Panduan memulai dengan kontainer',
    abrirGuia: 'Panduan pemasangan',
    cerrarGuia: 'Sembunyikan panduan',
    motor: {
      titulo: 'Pilih mesin',
      explicacion: 'Mesin adalah program yang membuat kontainer dan menjalankannya. Cukup satu.',
      podmanTexto:
        'Gratis dan sumber terbuka, juga untuk perusahaan. Ringan dan tidak meninggalkan program yang terus berjalan.',
      dockerTexto:
        'Yang paling dikenal, dengan jendela kendalinya sendiri. Gratis untuk pemakaian pribadi; perusahaan besar memerlukan lisensi berbayar.',
      recomendado: 'Disarankan',
      yaInstalado: 'Sudah terpasang',
      recomendacionPodman: 'Jika Anda tidak punya Docker Desktop, kami menyarankan Podman.',
      recomendacionDocker:
        'Anda sudah punya Docker Desktop: paling mudah adalah melanjutkan dengannya.',
      hecho: (motor: string) => `Mesin yang dipilih: ${motor}.`,
      elegir: (motor: string) => `Pakai ${motor}`,
    },
    instalar: {
      titulo: (motor: string) => `Pasang ${motor}`,
      tituloSinMotor: 'Pasang mesin',
      explicacion:
        'Dipasang dengan winget, pemasang resmi Windows, yang memeriksa sidik SHA-256 unduhan sebelum menjalankannya. Windows akan meminta izin administrator.',
      hecho: (motor: string) => `${motor} sudah terpasang.`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} sudah terpasang.`,
      accion: (motor: string) => `Pasang ${motor}`,
      despues:
        'Setelah selesai, tekan “Periksa lagi”. Jika masih belum muncul, tutup WolfCore Dev lalu buka kembali.',
      paginaOficial: 'Buka halaman resmi',
    },
    maquina: {
      titulo: 'Buat mesin pertama',
      tituloDocker: 'Nyalakan Docker Desktop',
      explicacion:
        'Di Windows, kontainer adalah program Linux. Podman menjalankannya di dalam sebuah “mesin”: Linux kecil yang hidup di komputer Anda. Dibuat sekali saja dan mengunduh sekitar 1 GB.',
      explicacionDocker:
        'Buka Docker Desktop dari menu Mulai dan tunggu sampai ia menyatakan sedang berjalan. Pertama kali, Anda akan diminta menyetujui ketentuannya. Setelah itu tekan “Periksa lagi”.',
      hecho: 'Mesin Podman sudah menyala.',
      hechoDocker: 'Docker Desktop sedang berjalan.',
    },
    prueba: {
      titulo: 'Coba dengan sebuah kontainer',
      explicacion:
        'Kontainer uji yang sangat kecil diunduh; ia menyapa lalu menghapus dirinya sendiri. Jika ia merespons, semuanya berfungsi.',
      accion: 'Jalankan kontainer uji',
      repetir: 'Ulangi uji',
      confirmarTitulo: 'Jalankan kontainer uji?',
      confirmar: (imagen: string) =>
        `Image resmi “${imagen}” akan diunduh dan dijalankan satu kali. Kontainer menghapus dirinya sendiri setelah selesai; image tetap ada di komputer Anda dan memakan ruang sangat sedikit.`,
      hecho: 'Kontainer uji merespons: semuanya berfungsi.',
      salida: 'Ini yang dikatakan kontainer:',
      fallo: 'Kontainer uji tidak dapat dijalankan. Periksa koneksi internet Anda dan coba lagi.',
      comando: 'Perintah yang setara, jika Anda lebih suka menjalankannya sendiri:',
    },
  },
};
