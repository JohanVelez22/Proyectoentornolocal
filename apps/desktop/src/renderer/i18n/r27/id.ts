import type { TextosR27 } from './es';

export const r27Id: TextosR27 = {
  solucionar: {
    solucionar: 'Perbaiki',
    todo: (n: number): string => `Perbaiki semua (${n})`,
    env: 'Buka variabel (.env)',
    encargo: (x: string): string =>
      `Perbaiki masalah ini dalam kode proyek ${x}. Ubah hanya yang perlu dan sebutkan apa yang diubah:`,
    encargoRecorrido: (x: string): string =>
      `Alur “${x}” gagal di situs. Perbaiki kode proyek agar berfungsi:`,
    queHara:
      'Membuka “Edit dengan AI” dengan berkas yang tepat: Anda melihat setiap perubahan sebelum menyimpannya.',
    claveLocal:
      'Berkas itu berisi kunci, jadi tidak dikirim ke internet. Pilih model di komputer ini lalu tekan Kirim.',
    envNota:
      '.env ditambahkan ke .gitignore. Jika .env sudah masuk ke repositori, keluarkan dengan “git rm --cached .env” dan ganti kuncinya.',
    historial: 'Perbaikan dari sini',
    historialNota: 'Periksa lagi untuk memastikan tidak muncul lagi.',
    verCambios: 'Lihat perubahan',
    pendiente: (n: number): string => `${n} perlu diputuskan`,
    aplicado: 'Diterapkan',
    resuelto: 'Terbukti: tidak muncul lagi',
    sigue: 'Diterapkan, tetapi masih muncul',
    sinCambios: 'Tanpa perubahan',
    volver: 'Periksa lagi',
    vieneDe: (x: string): string => `Memperbaiki: ${x}`,
    enCurso: 'Sudah ada perubahan yang berjalan di proyek ini. Setelah selesai, tekan Kirim.',
  },
  permiso: {
    titulo: 'WolfCore Dev memerlukan izin Anda',
    motivos: {
      hosts:
        'Menulis domain proyek Anda ke berkas hosts komputer, agar bisa dibuka dengan namanya.',
      cortafuegos:
        'Mengubah aturan firewall yang mengizinkan koneksi masuk ke program WolfCore Dev.',
      servicio: 'Menghentikan layanan sistem.',
      proceso: 'Menutup proses yang dilindungi sistem.',
      memoria: 'Mengosongkan memori yang disimpan sistem dalam keadaan siaga.',
      variables: 'Mengubah variabel lingkungan untuk seluruh komputer.',
      sistema: 'Memasang atau mengaktifkan komponen sistem.',
      general: 'Melakukan perubahan sistem yang baru saja Anda minta.',
    },
    windows:
      'Saat Anda menekan “Izinkan”, Windows akan membuka jendela keamanannya untuk konfirmasi. Di sana tertulis “Windows PowerShell”: itu alat Windows yang dipakai WolfCore Dev untuk melakukan perubahan tanpa membuka konsol. Tekan “Ya”.',
    unix: 'Saat Anda menekan “Izinkan”, sistem akan membuka jendelanya sendiri dan meminta kata sandi. WolfCore Dev tidak pernah melihatnya.',
    permitir: 'Izinkan',
  },
  comprobado: { resuelto: 'Diperiksa: sudah teratasi', sigue: 'Diperiksa: tidak ada perubahan' },
  editorIa: {
    ia: 'AI',
    mostrar: 'Tampilkan panel AI',
    ocultar: 'Sembunyikan panel AI',
    cambios: 'Perubahan AI',
    abrir: 'Buka di editor',
    sinGuardar: (x: string): string =>
      `Ada perubahan yang belum disimpan di ${x}. AI membaca versi yang tersimpan: simpan dahulu sebelum bertanya tentangnya.`,
    pista:
      'AI melihat berkas yang terbuka. Pilih beberapa baris lalu tekan Ctrl+L untuk bertanya hanya tentang baris itu.',
  },
  conexion: {
    mejoraClasica:
      'Diperbesar dengan metode klasik (Lanczos): tajam dan di komputer Anda, tanpa mengarang detail.',
    tipo: 'Anda terhubung ke apa?',
    ssh: 'Linux atau VPS (SSH)',
    rdp: 'Windows (desktop)',
    buscar: 'Cari server…',
    sinResultados: 'Tidak ada server yang cocok.',
    grupo: 'Grup (opsional)',
    grupoEjemplo: 'Klien, Produksi…',
    guardarYRecordar: 'Simpan server ini dan ingat kata sandinya (terenkripsi)',
    pantalla: 'Layar',
    pantallas: {
      completa: 'Layar penuh',
      monitores: 'Semua monitor',
      ventana: (x: string): string => `Jendela ${x}`,
    },
    administrar: 'Masuk ke sesi administrasi server',
    rdpAyuda:
      'Desktop Jarak Jauh sistem Anda terbuka di jendelanya sendiri, dengan papan klip bersama. Desktop Jarak Jauh harus aktif di server.',
    abierto: {
      puesta: 'Desktop Jarak Jauh terbuka: masuk dengan pengguna dan kata sandi Anda.',
      sistema:
        'Desktop Jarak Jauh terbuka: Windows memakai kata sandi yang sudah Anda simpan untuk server ini. Untuk mengubahnya, buka Pengelola Kredensial Windows.',
      pedira: 'Desktop Jarak Jauh terbuka: ketik kata sandi di jendela yang muncul.',
    },
    faltan: 'Isi server dan pengguna.',
    archivos: {
      motivoSinCarpeta: 'Buka folder dulu.',
      motivoSinNombre: 'Ketik sebuah nama.',
      motivoSinRuta: 'Ketik alamat sumber daya.',
      boton: 'Berkas',
      titulo: 'Berkas server',
      carpeta: 'Folder server',
      arriba: 'Folder induk',
      recargar: 'Baca ulang',
      nueva: 'Folder baru',
      subir: 'Unggah berkas',
      bajar: 'Unduh',
      renombrar: 'Ganti nama',
      nombre: 'Nama',
      vacia: 'Folder ini kosong.',
      leyendo: 'Membaca folder…',
      recortada: (x: number): string => `Masih ada berkas lain: ditampilkan ${x} yang pertama.`,
      subidos: (x: number): string => `Berkas terunggah: ${x}`,
      existe: (x: string): string => `“${x}” sudah ada di server. Ganti?`,
      reemplazar: 'Ganti',
      omitir: 'Lewati',
      borrarTitulo: (x: string): string => `Hapus “${x}” dari server`,
      borrarTexto:
        'Dihapus dari server dan tidak dapat dibatalkan. Folder hanya dihapus jika kosong.',
      dosPaneles: {
        paneles: 'Dua panel',
        esteEquipo: 'Komputer ini',
        servidor: 'Server',
        alServidor: 'Salin ke server',
        aqui: 'Salin ke sini',
        copiados: 'Tersalin',
        elige: 'Pilih berkas untuk disalin.',
        unidades: 'Drive',
        aPapelera: 'Masuk ke Recycle Bin; bisa dipulihkan dari sana.',
        recursoRed: 'Berbagi jaringan',
        quitar: 'Hapus',
        conectar: 'Hubungkan dengan Windows',
        smbPista: 'Ketik alamat berbagi; sistem akan meminta login Anda. Jangan aktifkan SMB1.',
      },
    },
  },
  google: {
    agendaVacia: 'Agenda Anda belum memiliki acara sendiri untuk dikirim.',
  },
};
