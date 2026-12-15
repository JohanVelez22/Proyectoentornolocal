import type { TextosP11a } from './es';

/** P11a (id). Misma forma que `es.ts`. */
export const p11aId: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Buka lokasi',
    mas: 'Tindakan lainnya',
    copiarRuta: 'Salin jalur',
    rutaCopiada: 'Jalur disalin',
    abrirTerminal: 'Buka terminal di sini',
    comprimir: 'Kompres…',
    descomprimir: 'Ekstrak…',
    atajos:
      '↑ ↓ untuk berpindah; Enter membuka berkas di editor atau menampilkan folder di penjelajah berkas; Esc membatalkan atau kembali ke teks.',
    filtrosActivos:
      'Ada filter aktif (hanya berkas atau lewati juga): filter itu mungkin menyingkirkan yang Anda cari.',
    buscarSinFiltros: 'Cari tanpa filter',
  },
  comprimir: {
    titulo: 'Kompres berkas dan folder',
    ayuda:
      'Arsip selalu berupa berkas baru: berkas yang sudah ada tidak pernah ditimpa dan tautan tidak diikuti.',
    pasos: {
      origen: 'Yang dikompres',
      opciones: 'Opsi',
      crear: 'Buat',
    },
    zona: 'Letakkan berkas atau folder di sini',
    faltaOrigen: 'Tambahkan setidaknya satu berkas atau folder.',
    formato: 'Format',
    noDisponible: 'tidak tersedia di komputer ini',
    nivel: 'Tingkat kompresi',
    niveles: {
      sin: 'Tanpa kompresi (hanya kemas)',
      rapido: 'Cepat',
      normal: 'Normal',
      maximo: 'Maksimum (lebih lambat)',
    },
    contrasena: 'Kata sandi (opsional)',
    repetir: 'Ulangi kata sandi',
    noCoinciden: 'Kata sandi tidak cocok.',
    contrasenaAyuda:
      'Enkripsi AES-256. Kata sandi tidak disimpan di mana pun: jika Anda lupa, isinya tidak dapat dipulihkan. Nama berkas tetap terlihat.',
    contrasenaSoloZip: 'Kata sandi hanya tersedia untuk ZIP.',
    partes: 'Bagi menjadi beberapa bagian',
    sinDividir: 'Jangan dibagi',
    personalizado: 'Ukuran lain…',
    tamParte: 'Ukuran tiap bagian (MB)',
    partesAyuda:
      'Berkas .001, .002… dibuat. Untuk membukanya, pilih salah satunya di Ekstrak: semuanya digabung otomatis.',
    excluir: 'Kecualikan (opsional)',
    excluirAyuda: 'Nama atau pola yang dipisahkan koma. Contoh: node_modules, *.log',
    atras: 'Kembali',
    siguiente: 'Lanjut',
    crear: 'Kompres…',
    comprimiendo: 'Mengompres…',
    cancelar: 'Batal',
    resumenElementos: 'Item',
    resumenContrasena: 'Kata sandi',
    si: 'Ya (AES-256)',
    no: 'Tidak',
    progreso: '{hechos} dari {total} berkas · {bytes} dari {totalBytes}',
    dividiendo: 'Membagi menjadi beberapa bagian…',
    listo: 'Arsip dibuat: {archivo}',
    listoPartes: 'Dibuat dalam {n} bagian. Yang pertama adalah {archivo}',
    excluidos: 'Dikecualikan oleh pola Anda: {n}.',
    cancelado: 'Dibatalkan. Tidak ada berkas yang dibuat.',
    abrirCarpeta: 'Buka folder',
    otro: 'Kompres yang lain',
  },
  ayuda: {
    errorTitulo: 'Tidak dapat diselesaikan',
    pedir: 'Minta bantuan Zen-Pas',
    pregunta:
      'Saat memakai “{herramienta}” di WolfCore Dev muncul galat ini: “{error}”. Apa artinya dan bagaimana cara memperbaikinya?',
  },
  descomprimir: {
    ayuda:
      'Pilih arsip atau letakkan di sini. Sebelum mengekstrak, Anda dapat melihat isinya, menandai yang akan dikeluarkan, dan menguji bahwa arsip tidak rusak. Tidak ada yang ditulis di luar folder tujuan.',
    formatos:
      'Membuka ZIP (juga yang berkata sandi), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz, dan tar.zst, serta arsip yang terbagi (.001, .002…). 7z dan RAR berkata sandi tidak dapat dibuka di sini.',
    pasos: {
      archivo: 'Arsip',
      contenido: 'Isi dan opsi',
      extraer: 'Ekstrak',
    },
    cifradas:
      'Ada entri yang dilindungi kata sandi: masukkan kata sandi untuk mengekstrak atau menguji.',
    contrasena: 'Kata sandi',
    faltaContrasena: 'Masukkan kata sandi arsip.',
    conCandado: 'berkata sandi',
    soloMarcado: 'Ekstrak hanya yang ditandai',
    marcados: 'Ditandai: {n}',
    marcarTodo: 'Tandai semua',
    desmarcarTodo: 'Hapus tanda',
    faltaSeleccion: 'Tandai setidaknya satu item.',
    colMarca: 'Ekstrak',
    probar: 'Uji',
    probando: 'Menguji…',
    pruebaOk: 'Tanpa galat: {archivos} diperiksa ({bytes}).',
    pruebaMal: 'Arsip rusak. Entri yang bermasalah: {n}.',
    pruebaCancelada: 'Pengujian dibatalkan.',
    conflictos: 'Jika berkas sudah ada',
    politica: {
      preguntar: 'Tanya sebelum menimpa',
      sobrescribir: 'Timpa',
      renombrar: 'Simpan keduanya (ganti nama yang baru)',
      omitir: 'Lewati yang sudah ada',
    },
    renombrados: 'Diganti namanya agar tidak menimpa apa pun: {n}.',
    saltados: 'Dilewati karena sudah ada: {n}.',
    abrirCarpeta: 'Buka folder',
    nombresTar:
      'Pada 7z, RAR, dan tar, huruf beraksen mungkin tampak salah di daftar ini; saat diekstrak, namanya benar.',
  },
  origen: {
    sinMarca:
      'Berkas ini ditandai sebagai unduhan dari internet, tetapi folder tujuan tidak mendukung tanda tersebut (terjadi pada drive FAT, exFAT, atau jaringan): {n} berkas tidak mendapat tanda itu dan Windows tidak akan memperingatkan saat berkas dibuka. Periksa dahulu sebelum membuka atau menjalankannya.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'Kata sandi tidak benar.',
    'herramientas.descomprimir_falta_contrasena':
      'Arsip dilindungi kata sandi: masukkan kata sandi untuk melanjutkan.',
    'herramientas.descomprimir_partes': 'Ada bagian arsip yang hilang: {nombre}.',
    'herramientas.descomprimir_seleccion': 'Tidak ada yang ditandai untuk diekstrak.',
    'herramientas.comprimir_formato': 'Komputer ini tidak dapat membuat arsip {formato}.',
    'herramientas.comprimir_sin_confirmar': 'Kompresi belum dikonfirmasi.',
    'herramientas.comprimir_invalido': 'Ada opsi kompresi yang tidak valid.',
    'herramientas.comprimir_contrasena_formato': 'Kata sandi hanya didukung untuk ZIP.',
    'herramientas.comprimir_partes':
      'Akan ada lebih dari {maximo} bagian: pilih ukuran bagian yang lebih besar.',
    'herramientas.comprimir_fallo': 'Arsip tidak dapat dibuat: {detalle}',
    'herramientas.comprimir_ocupado': 'Sudah ada kompresi yang sedang berjalan.',
  },
};
