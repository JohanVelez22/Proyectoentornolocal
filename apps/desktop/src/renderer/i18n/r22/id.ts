/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22Id: TextosR22 = {
  auditoria: {
    titulo: 'Audit keamanan',
    intro:
      'Memeriksa proyek lokal ini untuk masalah keamanan yang dikenal. Hanya membaca: tidak menjalankan apa pun, tidak menyentuh basis data, dan tidak pernah keluar dari komputer ini.',
    avisoLegal:
      'Hanya untuk proyek Anda sendiri, di komputer ini. Ini bantuan, bukan jaminan: periksa setiap temuan.',
    elegir: 'Pilih proyek',
    sinProyectos: 'Belum ada proyek.',
    opcionSondas: 'Uji juga situs yang berjalan',
    opcionSondasAyuda:
      'Meminta halaman dari situs lokal (hanya baca) untuk melihat berkas sensitif yang terlihat, header, cookie, dan cara menanggapi masukan dengan «<>» atau tanda kutip. Proyek harus menyala.',
    opcionCapturas: 'Simpan tangkapan layar sebagai bukti',
    opcionCapturasAyuda: 'Menyimpan gambar halaman depan situs untuk laporan. Bisa dihapus nanti.',
    auditar: 'Audit',
    auditando: 'Mengaudit…',
    cancelar: 'Batal',
    faseCodigo: 'Memeriksa kode…',
    faseSondas: 'Menguji situs…',
    faseCapturas: 'Menyimpan tangkapan layar…',
    sinHallazgos: 'Tidak ditemukan masalah yang dikenal.',
    sinHallazgosNota: 'Ini bukan jaminan aman: hanya mencakup masalah paling umum.',
    estadoSinProyecto: 'Proyek tidak dapat dibaca.',
    estadoNoAbre: 'Situs tidak menjawab; hanya kode yang diperiksa.',
    archivosMirados: 'berkas diperiksa',
    conSondas: 'Situs yang berjalan telah diuji.',
    donde: 'Di mana',
    evidencia: 'Yang terlihat',
    comoArreglar: 'Cara memperbaiki',
    casos: 'kasus',
    caso: 'kasus',
    copiarInforme: 'Salin laporan',
    guardarInforme: 'Simpan laporan',
    informeCopiado: 'Laporan disalin.',
    evidenciaTitulo: 'Bukti',
    personalizadosTitulo: 'Audit khusus proyek',
    arregloLabel: 'Cara memperbaiki',
    borrarCapturas: 'Hapus tangkapan layar',
    capturasBorradas: 'Tangkapan layar dihapus.',
    resumenTitulo: 'Hasil',
    ultima: 'Audit terakhir',
    verInforme: 'Lihat laporan',
    noLocalAviso: 'Situs hanya diaudit jika lokal (localhost atau domain .test/.localhost).',
    niveles: {
      critico: 'Kritis',
      alto: 'Tinggi',
      medio: 'Sedang',
      bajo: 'Rendah',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'Injeksi SQL',
        texto:
          'Kueri dibentuk dengan menempelkan data dari luar. Seseorang bisa membaca atau menghapus basis data. Gunakan prepared statement dengan parameter (? atau :nama); jangan pernah menempel teks.',
      },
      inyeccion_comandos: {
        titulo: 'Injeksi perintah',
        texto:
          'Sesuatu dijalankan di sistem dengan data luar. Perintah bisa dijalankan di mesin Anda. Hindari memanggil sistem dengan data pengguna; jika terpaksa, validasi dan escape dengan ketat.',
      },
      secreto_en_codigo: {
        titulo: 'Rahasia di dalam kode',
        texto:
          'Ada kunci, token, atau kata sandi yang ditulis di kode. Siapa pun yang melihat kode memilikinya. Pindahkan ke .env atau brankas rahasia dan ganti bila sudah bocor.',
      },
      env_versionado: {
        titulo: '.env di repositori',
        texto:
          '.env tidak ada di .gitignore: rahasianya bisa terunggah ke repositori. Tambahkan ke .gitignore dan ganti kunci yang sudah terunggah.',
      },
      depuracion_activa: {
        titulo: 'Mode debug aktif',
        texto:
          'Mode debug menampilkan galat, jalur, dan data internal kepada siapa saja. Matikan di produksi (APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: 'Keluaran tanpa escape (XSS)',
        texto:
          'Data dari luar dicetak ke halaman tanpa di-escape. Skrip bisa disisipkan. Selalu escape keluaran (htmlspecialchars, templat auto-escape; hindari v-html atau innerHTML dengan data pengguna).',
      },
      clave_insegura: {
        titulo: 'Kunci aplikasi tidak aman',
        texto:
          'Kunci aplikasi kosong atau kunci contoh. Buat kunci acak Anda sendiri (mis. php artisan key:generate).',
      },
      credencial_debil: {
        titulo: 'Kredensial lemah',
        texto:
          'Ada kata sandi kosong atau sangat umum (root, admin…). Tetapkan kata sandi yang kuat dan unik.',
      },
      cors_abierto: {
        titulo: 'CORS terbuka untuk semua',
        texto:
          'Akses diizinkan dari asal mana pun (Access-Control-Allow-Origin: *). Batasi ke asal yang benar-benar diperlukan.',
      },
      archivo_expuesto: {
        titulo: 'Berkas sensitif terlihat',
        texto:
          'Berkas privat bisa diunduh dari web (.env, .git, cadangan .sql…). Blokir di server atau keluarkan dari folder publik.',
      },
      xss_reflejado: {
        titulo: 'XSS terpantul',
        texto:
          'Situs mengembalikan tanda «<>» tanpa escape: rentan terhadap skrip yang disisipkan lewat alamat. Escape keluaran.',
      },
      sql_error: {
        titulo: 'Galat SQL terekspos',
        texto:
          'Menambahkan tanda kutip pada parameter membuat situs mengembalikan galat basis data: kemungkinan injeksi SQL. Gunakan prepared statement dan jangan tampilkan galat.',
      },
      sin_cabeceras: {
        titulo: 'Header keamanan hilang',
        texto:
          'Situs tidak mengirim header yang melindungi peramban (X-Content-Type-Options, X-Frame-Options atau CSP, Referrer-Policy…). Tambahkan di server.',
      },
      cookie_insegura: {
        titulo: 'Cookie tidak aman',
        texto:
          'Sebuah cookie tidak punya HttpOnly, Secure, atau SameSite, sehingga lebih mudah dicuri atau disalahgunakan. Tambahkan atribut tersebut.',
      },
      listado_directorios: {
        titulo: 'Daftar folder terbuka',
        texto: 'Server menampilkan isi folder (Index of /). Matikan daftar direktori.',
      },
      revela_version: {
        titulo: 'Versi server terlihat',
        texto:
          'Server menyebut versi persisnya (Server, X-Powered-By), yang membantu penyerang. Sembunyikan.',
      },
    },
  },
};
