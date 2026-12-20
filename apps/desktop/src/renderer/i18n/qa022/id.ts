import { r21Id } from '../r21/id';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (id). Misma forma que `es.ts`. */
export const qa022Id: TextosQa022 = {
  soltar: {
    enHerramienta: 'Lepaskan untuk memakainya di “{nombre}”',
    noAdmite: '“{nombre}” tidak menerima file yang dilepas. Gunakan tombolnya untuk memilih file.',
  },
  vozATexto: {
    cargando: 'Memeriksa program dan model yang terpasang…',
    falloEstado: 'Tidak dapat memeriksa apa yang terpasang.',
  },
  listaComas: {
    escaparSinComillas:
      'Hanya berlaku jika hasilnya memakai tanda kutip. Pilih di daftar tanda kutip.',
  },
  palabrasClave: {
    editorPdf: 'gabung gabungkan pisah pisahkan putar tanda tangan anotasi sorot halaman',
    conversor: 'konversi ubah ekspor gabung pisah putar word excel dokumen spreadsheet',
    captura: 'rekam rekaman layar video tangkap tangkapan potong',
    cripto: 'enkripsi enkode dekode ringkasan hash pengenal token',
    infoArchivo: 'checksum verifikasi ukuran jenis properti hash',
    contrasenas: 'buat kata sandi aman kekuatan acak',
    miRed: 'jaringan kecepatan perangkat komputer koneksi router',
    puertos: 'port sibuk proses hentikan tutup akhiri mendengarkan',
    imagenes:
      'gambar foto ubah ukuran skala kompres perkecil konversi ikon favicon vektorisasi tingkatkan',
    comprimir: 'kompres kemas perkecil optimalkan',
    descomprimir: 'ekstrak buka kemasan dekompresi arsip',
    vozATexto: 'transkripsi tulis suara dikte audio rekaman subtitel',
    textoAVoz: 'bacakan narasi bicara suara audio',
    imagenATexto: 'kenali teks pindai ekstrak baca foto dokumen',
    buscar: 'cari temukan ganti teks file',
    diff: 'bandingkan perbedaan perubahan versi',
    qr: 'kode buat tautan pindai ponsel',
    entorno: 'variabel lingkungan jalur versi terpasang',
    limpiezaDisco: 'kosongkan ruang hapus sementara sampah cache',
    usoDisco: 'ruang terpakai folder besar',
    tiempo: 'tanggal waktu stempel waktu konversi zona waktu',
    agenda: 'kalender acara pengingat janji rapat tugas',
    terminalRemota: 'server sambung jarak jauh konsol',
    compartir: 'bagikan kirim tautan publik transfer file',
    editor: 'sunting edit buka file teks kode',
    grabadorTerminal: r21Id.terminal.claves,
    grabadorVoz: r21Id.voz.claves,
  },
  servicios: {
    integrado: 'bawaan WolfCore Dev',
    nadaEncendido: 'Tidak ada layanan atau tunnel yang berjalan.',
  },
  fortaleza: {
    porQue: 'Alasannya',
    comoMejorar: 'Cara memperkuatnya',
    tiempo: 'Perkiraan waktu untuk membobolnya jika basis data yang memuatnya bocor: {tiempo}.',
    menosDeUnSegundo: 'kurang dari satu detik',
    siglos: 'berabad-abad',
  },
  analizadorUrl: {
    dominioReal: 'Domain sebenarnya',
    avisoImitacion: 'Hati-hati: domain sebenarnya {dominio}, tetapi tampaknya meniru {marca}.',
    motivos: {
      marcaEnSubdominio: 'Nama merek ada di depan, sebagai subdomain dari domain lain.',
      cifrasPorLetras: 'Memakai angka sebagai ganti huruf (1 untuk l, 0 untuk o…).',
      marcaEnOtroDominio: 'Domain mencampur merek dengan kata lain dan bukan domain resmi.',
    },
    avisoTld:
      'Domain berakhiran .{tld}, akhiran yang sering dipakai di tautan menipu. Pastikan memang situs yang dimaksud.',
  },
  descomprimir: {
    archivos: {
      one: '{n} berkas',
      few: '{n} berkas',
      many: '{n} berkas',
      other: '{n} berkas',
    },
    carpetas: {
      one: '{n} folder',
      few: '{n} folder',
      many: '{n} folder',
      other: '{n} folder',
    },
    resumen: '{archivos} dan {carpetas}',
    cancelado: 'Dibatalkan. Yang sudah diekstrak tetap di {ruta} ({archivos}, {bytes}).',
    listo: 'Diekstrak ke {ruta}: {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: 'Belum ada layanan terpasang · Pasang satu',
  },
  areaJuego: {
    cargarEjemplo: 'Muat contoh',
    elijaUno: 'Pilih salah satu…',
    instaleRuntime: 'Pasang {lenguaje} di Layanan › Versi agar bisa menjalankan.',
  },
  websocket: {
    noConecta:
      'Tidak dapat terhubung. Periksa alamat, port, dan pastikan server menyala (kode {codigo}).',
    perdida:
      'Koneksi terputus tanpa ditutup dengan benar. Pastikan server masih menyala (kode {codigo}).',
  },
  cripto: {
    ayudaHash:
      'Hash adalah sidik jari teks: selalu sama untuk teks yang sama dan teks tidak bisa dipulihkan darinya. Gunakan untuk memastikan berkas atau data tidak berubah.',
    ayudaBcrypt:
      'bcrypt adalah hash untuk menyimpan kata sandi: sengaja lambat dan selalu berbeda. Biaya menentukan lamanya (biasanya 10–12).',
    ayudaCodificar:
      'Base64 dan pengodean URL hanya mengubah cara penulisan teks, tidak melindunginya: siapa pun bisa membaliknya.',
    ayudaGenerar:
      'Pengenal unik (UUID) untuk basis data dan pengujian, serta kata sandi acak cepat.',
    ayudaJwt:
      'JWT adalah tiket bertanda tangan yang dipakai banyak API. Di sini isinya dibaca; tanda tangan tidak diperiksa.',
    masContrasenas: 'Perlu mengukur kekuatan atau opsi lain?',
    abrirContrasenas: 'Buka Kata Sandi',
  },
  ocr: {
    sinImagen: 'Pilih, tempel, atau letakkan gambar terlebih dahulu.',
    sinIdiomaElegido: 'Centang setidaknya satu bahasa untuk dibaca.',
    masIdiomas: 'Bahasa lain…',
  },
  idioma: {
    parcialDetalle:
      'Sekitar {porcentaje} diterjemahkan; yang belum ditampilkan dalam bahasa Inggris.',
  },
  versiones: {
    finProximo: 'Dukungan berakhir {cuando}',
    noRecomendada:
      'Seri ini segera berhenti menerima patch keamanan: tidak disarankan untuk proyek baru.',
  },
  agentes: {
    detalles: 'Detail',
    programa: 'Program',
    configuracion: 'Berkas konfigurasi',
  },
  diff: {
    marcadorOriginal: 'Tempel teks asli di sini…',
    marcadorModificado: 'Tempel versi yang diubah di sini…',
  },
  clienteHttp: {
    escribaUrl: 'Tulis URL untuk mengirim permintaan.',
  },
};
