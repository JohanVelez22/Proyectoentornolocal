import type { TextosP6 } from './es';

/** “Siapkan AI lokal”, P6 (id). Bentuk yang sama dengan `es.ts`. */
export const p6Id: TextosP6 = {
  titulo: 'Siapkan AI lokal',
  intro:
    'Zen-Pas dan Chat dapat menjawab dari komputer Anda, tanpa mengirim apa pun ke internet. Panduan ini memasang Ollama, mengunduh model yang cocok untuk komputer Anda, dan menyiapkannya. Tidak ada yang diunduh sampai Anda memintanya.',
  abrir: 'Siapkan AI lokal',
  abrirDetalle: 'Panduan enam langkah: pasang Ollama, pilih model sesuai komputer Anda, lalu uji.',
  ahoraNo: 'Jangan sekarang',
  ahoraNoDetalle: 'Anda dapat kembali ke panduan ini kapan saja di AI › Model lokal.',
  terminar: 'Selesai',
  cargando: 'Membaca komputer Anda…',
  errorLeer: 'Komputer Anda tidak dapat dibaca. Tekan “Periksa lagi”.',
  completo:
    'AI lokal sudah siap. Zen-Pas dan Chat kini dapat menjawab tanpa keluar dari komputer Anda.',
  instalar: {
    titulo: 'Pasang Ollama',
    explicacion:
      'Ollama adalah program gratis yang menjalankan model di komputer Anda. Program ini disimpan di folder WolfCore Dev dan tidak mengubah hal lain.',
    hecho: (version: string) => `Ollama ${version} terpasang`,
    hechoSinVersion: 'Ollama terpasang',
    hechoExterno: 'Ollama yang sudah ada di komputer Anda digunakan',
    accion: 'Pasang Ollama',
    huella: (version: string) =>
      `Ollama ${version} diunduh dari halaman resminya dan checksum SHA-256-nya diperiksa sebelum digunakan.`,
    sinHuella:
      'Saat ini tidak ada versi Ollama dengan checksum SHA-256 yang dipublikasikan, sehingga tidak dipasang dari panduan ini. Anda dapat memeriksanya di Layanan.',
    irServicios: 'Buka Layanan',
    fallo: 'Ollama tidak dapat dipasang. Periksa koneksi internet Anda dan coba lagi.',
  },
  iniciar: {
    titulo: 'Jalankan Ollama',
    explicacion:
      'Ollama harus menyala untuk mengunduh dan menggunakan model. Ollama hanya mendengarkan di komputer ini (127.0.0.1).',
    hecho: 'Ollama menyala',
    hechoExterno: 'Ollama Anda sudah menyala',
    accion: 'Jalankan Ollama',
    fallo: 'Ollama tidak mau menyala. Buka Layanan untuk melihat apa yang terjadi dan coba lagi.',
  },
  elegir: {
    titulo: 'Pilih model',
    explicacion:
      'Sebuah tingkat disarankan berdasarkan memori komputer Anda. Anda dapat mengganti tingkat atau menghapus centang yang tidak Anda inginkan.',
    hecho: (n: number, tam: string) => `${n} model untuk diunduh · ${tam}`,
    hechoNada: 'Model sudah diunduh',
    niveles: {
      ligero: {
        nombre: 'Ringan',
        porQue: 'Untuk komputer dengan RAM 8 GB: menjawab cepat pertanyaan sederhana.',
      },
      equilibrado: {
        nombre: 'Seimbang',
        porQue:
          'Untuk RAM 16 GB atau kartu grafis 8 GB: keseimbangan yang baik antara kualitas dan kecepatan.',
      },
      potente: {
        nombre: 'Bertenaga',
        porQue:
          'Untuk RAM 32 GB atau kartu grafis 16 GB: jawaban terbaik, dengan ruang yang lebih besar.',
      },
    },
    nivelesGrupo: 'Tingkat',
    ocupa: (tam: string) => `Memakai ${tam}.`,
    yaTodo: 'Anda sudah mengunduhnya.',
    recomendado: 'Disarankan',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `Memerlukan RAM ${ram} GB atau kartu grafis ${vram} GB; komputer Anda memiliki ${tiene}.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `Memerlukan RAM ${ram} GB; komputer Anda memiliki ${tiene}.`,
    ramDe: (ram: string) => `RAM ${ram}`,
    ramYTarjeta: (ram: string, vram: string) => `RAM ${ram} dan kartu grafis ${vram}`,
    memoriaDesconocida: 'memori yang tidak dapat dibaca',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `Tingkat ${nivel} disarankan karena kartu grafis Anda memiliki memori ${vram}.`,
      ram: (nivel: string, ram: string) =>
        `Tingkat ${nivel} disarankan karena komputer Anda memiliki RAM ${ram}.`,
      insuficiente:
        'Komputer Anda tidak memiliki cukup memori agar model lokal menjawab dengan baik: diperlukan RAM minimal 8 GB.',
      desconocido:
        'Memori komputer Anda tidak dapat dibaca, sehingga tidak ada tingkat yang disarankan. Anda dapat memilih model secara manual.',
    },
    nube: 'Anda dapat menggunakan Zen-Pas dan Chat dengan penyedia cloud: hanya perlu sebuah kunci.',
    irNube: 'Buka AI › Cloud',
    modelos: 'Model pada tingkat ini',
    usos: { chat: 'Bercakap', codigo: 'Pemrograman', incrustaciones: 'Mencari di dokumen' },
    idiomas: { multilingue: 'Banyak bahasa', ingles: 'Paling baik dalam bahasa Inggris' },
    alternativa: 'Pilihan lain',
    yaDescargado: 'Sudah diunduh',
    noCabeModelo: (ram: number) => `Meminta RAM ${ram} GB: akan lambat atau tidak dapat dimuat`,
    descarga: (tam: string, necesario: string) =>
      `Unduhan: ${tam}. Ruang kosong yang diperlukan: ${necesario}.`,
    libre: (libre: string) => `Kosong di disk model: ${libre}.`,
    libreDesconocido: 'Ruang kosong di disk model tidak dapat dibaca.',
    sinDisco: 'Ruang tidak cukup. Hapus centang salah satu model atau kosongkan ruang disk.',
    sinChat: 'Centang setidaknya satu model untuk bercakap.',
    sinNivel: 'Pilih tingkat terlebih dahulu.',
    confirmar: 'Gunakan pilihan ini',
    cambiar: 'Ubah pilihan',
    aMano: 'Pilih model secara manual',
    externo:
      'Ollama yang merespons bukan milik WolfCore Dev dan modelnya dikelola oleh program tersebut. Untuk mengunduh dari sini, pasang dan jalankan Ollama milik WolfCore Dev di Layanan.',
  },
  descargar: {
    titulo: 'Unduh model',
    explicacion:
      'Model diunduh satu per satu dari pustaka resmi Ollama. Sementara itu Anda dapat terus menggunakan aplikasi.',
    hecho: (n: number) => `${n} model siap`,
    accion: (tam: string) => `Unduh ${tam}`,
    continuar: 'Lanjutkan unduhan',
    cancelar: 'Batalkan unduhan',
    estados: {
      cola: 'Dalam antrean',
      descargando: 'Mengunduh',
      listo: 'Terunduh',
      cancelado: 'Dibatalkan',
      error: 'Tidak dapat diunduh',
    },
    avance: (hecho: string, total: string) => `${hecho} dari ${total}`,
    progresoDe: (modelo: string) => `Unduhan ${modelo}`,
    fallo:
      'Ada unduhan yang tidak selesai. Yang sudah diunduh tetap disimpan: coba lagi untuk melanjutkan dari titik terakhir.',
  },
  asignar: {
    titulo: 'Tetapkan model',
    explicacion:
      'Pilih model yang digunakan setiap bagian aplikasi. Anda dapat mengubahnya nanti di pemilih model masing-masing.',
    zenpas: 'Zen-Pas (asisten)',
    chat: 'Chat',
    incrustaciones: 'Pencarian di dokumen',
    ninguno: 'Tidak ada',
    notaIncrustaciones:
      'Tetap dipilih untuk pencarian di dokumen Anda; tidak dapat dipakai untuk bercakap.',
    accion: 'Gunakan model ini',
    sinModelo: 'Pilih satu model untuk Zen-Pas dan satu lagi untuk Chat.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · Chat: ${chat}`,
  },
  probar: {
    titulo: 'Uji',
    explicacion:
      'Pertanyaan singkat untuk memastikan model menjawab di komputer Anda. Pertama kali lebih lama karena model dimuat ke memori.',
    pregunta: 'Jawab dalam satu kalimat: apa itu server web?',
    laPregunta: 'Pertanyaan',
    accion: 'Jalankan uji',
    repetir: 'Ulangi uji',
    pensando: 'Model sedang menjawab…',
    respuesta: 'Jawaban',
    hecho: (modelo: string, segundos: string) => `${modelo} menjawab dalam ${segundos} dtk`,
    fallo: 'Model tidak menjawab. Pastikan Ollama masih menyala dan coba lagi.',
  },
  auto: {
    opcion: 'Siapkan AI lokal',
    detalle: (modelo: string, tam: string) =>
      `Setelah selesai, Ollama dipasang dan ${modelo} diunduh (${tam}). Zen-Pas dan Chat akan menjawab dari komputer Anda, tanpa mengirim apa pun ke internet.`,
    detalleYa: (modelo: string) =>
      `Anda sudah memiliki ${modelo}: setelah selesai, model itu ditetapkan ke Zen-Pas dan Chat tanpa mengunduh apa pun.`,
    cambiar:
      'Anda dapat menghapus centangnya sekarang, atau mengganti model nanti di AI › Model lokal.',
    titulo: 'AI lokal',
    fases: {
      instalar: 'Memasang Ollama…',
      iniciar: 'Menjalankan Ollama…',
      descargar: 'Mengunduh model…',
      asignar: 'Menetapkan model…',
    },
    lista: (modelo: string) => `AI lokal sudah siap: Zen-Pas dan Chat menggunakan ${modelo}.`,
    cancelar: 'Batal',
    cancelada: 'Penyiapan AI lokal dibatalkan. Yang sudah diunduh tetap disimpan.',
    reintentar: 'Coba lagi',
    despues: 'Anda juga dapat melakukannya nanti di AI › Model lokal.',
    sigue:
      'Anda dapat menutup jendela ini: penyiapan tetap berjalan dan kemajuannya terlihat di AI › Model lokal.',
  },
};
